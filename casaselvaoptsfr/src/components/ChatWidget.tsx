"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";

const AVATAR = "/images/brand/chacha-avatar.webp";

type Message = { role: "user" | "assistant"; content: string };

export default function ChatWidget() {
  const t = useTranslations("chat");
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, open]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const history: Message[] = [...messages, { role: "user", content: text }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setError(false);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      if (!res.ok || !res.body) throw new Error(`status ${res.status}`);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let reply = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        setMessages([...history, { role: "assistant", content: reply }]);
      }
      if (!reply.trim()) throw new Error("empty reply");
    } catch {
      // Quita la burbuja vacía del asistente y muestra el aviso de error.
      setMessages(history);
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div
          className="flex h-[32rem] max-h-[calc(100vh-7rem)] w-[22rem] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-arena bg-crema text-azul-noche shadow-xl"
          role="dialog"
          aria-label={t("nombre")}
        >
          <div className="flex items-center gap-3 border-b border-arena px-4 py-3">
            <Image src={AVATAR} alt="" width={56} height={56} className="h-14 w-14 rounded-full" />
            <div>
              <p className="font-display text-sm tracking-wider text-terracota">{t("nombre")}</p>
              <p className="text-xs opacity-70">{t("subtitulo")}</p>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3 text-sm leading-relaxed" aria-live="polite">
            <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-bl-sm bg-white px-3 py-2">
              {t("bienvenida", { nombre: t("nombre") })}
            </div>

            {messages.map((m, i) =>
              m.role === "user" ? (
                <div
                  key={i}
                  className="ml-auto max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-terracota px-3 py-2 text-crema"
                >
                  {m.content}
                </div>
              ) : (
                <div
                  key={i}
                  className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-bl-sm bg-white px-3 py-2"
                >
                  {m.content || <span className="opacity-60">{t("escribiendo")}</span>}
                </div>
              ),
            )}

            {error && <p className="text-xs text-terracota">{t("error")}</p>}
            <div ref={endRef} />
          </div>

          <form onSubmit={send} className="flex gap-2 border-t border-arena p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={2000}
              placeholder={t("inputPlaceholder")}
              className="min-w-0 flex-1 rounded-full border border-arena bg-white px-4 py-2 text-sm outline-none focus:border-terracota"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-full bg-terracota px-4 py-2 text-sm text-crema transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {t("enviar")}
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-crema bg-terracota text-crema shadow-lg transition-transform hover:scale-105"
        aria-label={t("nombre")}
        aria-expanded={open}
      >
        {open ? (
          <span className="font-display text-2xl leading-none">×</span>
        ) : (
          <Image src={AVATAR} alt="" width={80} height={80} className="h-full w-full object-cover" priority />
        )}
      </button>
    </div>
  );
}
