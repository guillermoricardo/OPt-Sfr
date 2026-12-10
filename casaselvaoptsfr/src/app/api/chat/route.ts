import { NextRequest } from "next/server";
import { loadAgentInstructions, runtimeContext } from "@/lib/agent";

export const runtime = "nodejs";
export const maxDuration = 60;

const MODEL = process.env.CHACHA_MODEL ?? "claude-sonnet-5";
const MAX_MESSAGES = 30;
const MAX_CHARS = 2000;

// Límite sencillo por IP (en memoria; protege de abuso casual, no de ataques).
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 30;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_REQUESTS;
}

type ChatMessage = { role: "user" | "assistant"; content: string };

// Subconjunto de eventos SSE de la API de Claude que nos interesa.
type StreamEvent = {
  type?: string;
  content_block?: { type?: string; is_error?: boolean; content?: unknown };
  delta?: { type?: string; text?: string };
  error?: unknown;
};

function parseMessages(body: unknown): ChatMessage[] | null {
  const raw = (body as { messages?: unknown })?.messages;
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const messages: ChatMessage[] = [];
  for (const m of raw.slice(-MAX_MESSAGES)) {
    if (
      !m ||
      (m.role !== "user" && m.role !== "assistant") ||
      typeof m.content !== "string" ||
      m.content.trim() === ""
    ) {
      return null;
    }
    messages.push({ role: m.role, content: m.content.slice(0, MAX_CHARS) });
  }
  // La API exige que empiece y termine con el usuario.
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== "user") return null;
  return messages;
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error("[chat] Falta ANTHROPIC_API_KEY");
    return Response.json({ error: "not_configured" }, { status: 503 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (rateLimited(ip)) {
    return Response.json({ error: "rate_limited" }, { status: 429 });
  }

  let messages: ChatMessage[] | null;
  try {
    messages = parseMessages(await req.json());
  } catch {
    messages = null;
  }
  if (!messages) {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }

  const mcpUrl = process.env.COMPOSIO_MCP_URL;
  const mcpToken = process.env.COMPOSIO_MCP_TOKEN;

  const payload = {
    model: MODEL,
    max_tokens: 1500,
    stream: true,
    system: [
      // Bloque grande y estable: se cachea para abaratar cada mensaje.
      { type: "text", text: await loadAgentInstructions(), cache_control: { type: "ephemeral" } },
      { type: "text", text: runtimeContext() },
    ],
    messages,
    // Herramientas (Calendar, Sheets, Gmail, Stripe) vía el servidor MCP de Composio.
    // Sin COMPOSIO_MCP_URL el agente funciona solo como asesor (sin reservar).
    ...(mcpUrl
      ? {
          mcp_servers: [
            {
              type: "url",
              url: mcpUrl,
              name: "composio",
              ...(mcpToken ? { authorization_token: mcpToken } : {}),
            },
          ],
          tools: [{ type: "mcp_toolset", mcp_server_name: "composio" }],
        }
      : {}),
  };

  const upstream = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      ...(mcpUrl ? { "anthropic-beta": "mcp-client-2025-11-20" } : {}),
    },
    body: JSON.stringify(payload),
  });

  if (!upstream.ok || !upstream.body) {
    console.error("[chat] Error de la API de Claude", upstream.status, await upstream.text());
    return Response.json({ error: "upstream_error" }, { status: 502 });
  }

  // Convierte el stream SSE de Claude en texto plano para el navegador.
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  const reader = upstream.body.getReader();
  let buffer = "";
  let emitted = false;

  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { done, value } = await reader.read();
      if (done) {
        controller.close();
        return;
      }
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        let event: StreamEvent;
        try {
          event = JSON.parse(line.slice(5).trim());
        } catch {
          continue;
        }
        if (event.type === "content_block_start") {
          const block = event.content_block;
          if (block?.type === "text" && emitted) {
            controller.enqueue(encoder.encode("\n\n")); // separa texto antes/después de una herramienta
          }
          if (block?.type === "mcp_tool_result" && block.is_error) {
            console.error("[chat] Error en herramienta MCP", JSON.stringify(block.content));
          }
        } else if (event.type === "content_block_delta" && event.delta?.type === "text_delta") {
          emitted = true;
          controller.enqueue(encoder.encode(event.delta.text ?? ""));
        } else if (event.type === "error") {
          console.error("[chat] Error en el stream", JSON.stringify(event.error));
        }
      }
    },
    cancel() {
      reader.cancel();
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
