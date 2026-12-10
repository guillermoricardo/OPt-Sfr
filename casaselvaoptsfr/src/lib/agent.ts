import { readFile } from "node:fs/promises";
import path from "node:path";

// El prompt del agente y la base de conocimiento viven en assets/agent/
// (se editan como texto, sin tocar código).
const AGENT_DIR = path.join(process.cwd(), "assets", "agent");

let cache: string | null = null;

export async function loadAgentInstructions(): Promise<string> {
  if (cache) return cache;
  const [prompt, knowledge] = await Promise.all([
    readFile(path.join(AGENT_DIR, "Chacha_prompt.md"), "utf8"),
    readFile(path.join(AGENT_DIR, "Antecedentes_CSS.md"), "utf8"),
  ]);
  cache = [
    prompt,
    "---",
    "# BASE DE CONOCIMIENTO (consúltala antes de responder; tarifas, políticas y datos del hotel salen de aquí)",
    knowledge,
  ].join("\n\n");
  return cache;
}

// Parte dinámica del contexto (no se cachea): fecha actual y canal.
export function runtimeContext(): string {
  const now = new Date();
  const tz = "America/Mexico_City";
  const fechaLarga = new Intl.DateTimeFormat("es-MX", {
    timeZone: tz,
    dateStyle: "full",
    timeStyle: "short",
  }).format(now);
  const fechaCorta = new Intl.DateTimeFormat("en-GB", {
    timeZone: tz,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(now);

  return [
    "# CONTEXTO DE ESTA CONVERSACIÓN",
    `- Fecha y hora actuales (Sayulita): ${fechaLarga}. Para la columna "fecha reserva" de Sheets usa ${fechaCorta} (DD/MM/AAAA).`,
    "- Canal: chat web del sitio casaselvasayulita.com. El chat muestra texto plano: NO uses Markdown (nada de **negritas**, #títulos ni tablas). Usa párrafos cortos y, si hace falta, listas con guiones.",
    "- Las tarifas de la base de conocimiento son en MXN. Calcula la cotización con la temporada que corresponda a las fechas de la estancia y muestra el desglose (noches × tarifa).",
    "- No pidas ni aceptes datos de tarjeta en el chat. Para pagos, comparte únicamente el enlace oficial que generen las herramientas.",
    "- Si una herramienta falla, no inventes el resultado: dilo con naturalidad y ofrece WhatsApp +52 322 244 1794 o info@casaselvasayulita.com.",
  ].join("\n");
}
