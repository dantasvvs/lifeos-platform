"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowUp, Check, ThumbsDown, ThumbsUp, X } from "lucide-react";
import { Markdown } from "@/components/app/markdown";
import { LumiAvatar } from "@/components/lumi/lumi-tip";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { setFeedback } from "./actions";

export interface ChatMsg { id: string; role: "user" | "assistant"; content: string; tools?: string[] | null; model?: string | null; feedback?: number | null; error?: boolean }
export interface PendingAction { id: string; action: string; summary: string; status: string }

const SUGGESTIONS = [
  "Quero trocar minha placa de vídeo. Qual você recomenda?",
  "Quais garantias vencem nos próximos 60 dias?",
  "Faça um resumo do meu patrimônio tecnológico.",
  "Meu notebook está lento. Por onde começo?",
];

export function Chat({
  conversationId, initialMessages, initialPending, toolLabels, configured, initialPrompt,
}: {
  conversationId: string | null; initialMessages: ChatMsg[]; initialPending: PendingAction[];
  toolLabels: Record<string, string>; configured: boolean; initialPrompt?: string;
}) {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMsg[]>(initialMessages);
  const [pending, setPending] = useState<PendingAction[]>(initialPending);
  const [input, setInput] = useState(initialPrompt ?? "");
  const [busy, setBusy] = useState(false);
  const [convId, setConvId] = useState(conversationId);
  const [, startTransition] = useTransition();
  const endRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const seq = useRef(0);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, busy]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    setInput("");
    setBusy(true);
    const tempId = `tmp-${++seq.current}`;
    setMessages((m) => [...m, { id: tempId, role: "user", content }]);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: convId ?? undefined, message: content }),
      });
      const j = await res.json();
      if (j.conversationId && j.conversationId !== convId) {
        setConvId(j.conversationId);
        window.history.replaceState(null, "", `/dashboard/ai?c=${j.conversationId}`);
      }
      if (!res.ok) {
        setMessages((m) => [...m, { id: `err-${++seq.current}`, role: "assistant", content: j.error ?? "Falha ao obter resposta.", error: true }]);
      } else {
        setMessages((m) => [...m.map((x) => (x.id === tempId ? { ...x, id: j.userMessageId } : x)), { id: j.message.id, role: "assistant", content: j.message.content, tools: j.message.tools, model: j.message.model }]);
        if (j.pendingActions?.length) setPending((p) => [...p, ...j.pendingActions]);
      }
      startTransition(() => router.refresh());
    } catch {
      setMessages((m) => [...m, { id: `err-${++seq.current}`, role: "assistant", content: "Falha de conexão. Verifique sua internet e tente novamente.", error: true }]);
    } finally {
      setBusy(false);
      taRef.current?.focus();
    }
  }

  async function decide(id: string, decision: "confirm" | "reject") {
    const res = await fetch("/api/ai/actions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, decision }) });
    const j = await res.json();
    setPending((p) => p.map((a) => (a.id === id ? { ...a, status: res.ok ? (decision === "confirm" ? "confirmed" : "rejected") : a.status } : a)));
    if (!res.ok) alert(j.error ?? "Não foi possível concluir.");
    else startTransition(() => router.refresh());
  }

  return (
    <div className="flex min-h-[calc(100dvh-14rem)] flex-col">
      <div className="flex-1 space-y-6 pb-6" aria-live="polite">
        {messages.length === 0 && (
          <div className="py-8">
            <div className="flex items-end gap-5">
              <LumiAvatar pose="wave" size={96} float />
              <h2 className="pb-2 font-display text-2xl font-semibold tracking-tight">Oi, eu sou o Lumi. Como posso ajudar?</h2>
            </div>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-fg-muted">Consulto seus equipamentos, garantias, documentos, compras e diagnósticos antes de responder. Mostro o que consultei em cada resposta.</p>
            {configured && (
              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => send(s)} className="rounded-xl border border-line bg-ink-900/60 px-4 py-3 text-left text-sm text-fg-muted transition-colors hover:border-emerald-line hover:text-fg">{s}</button>
                ))}
              </div>
            )}
          </div>
        )}
        {messages.map((m) => (
          <div key={m.id} className={cn("flex", m.role === "user" && "justify-end")}>
            {m.role === "user" ? (
              <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-ink-800 px-4 py-2.5 text-sm text-fg">{m.content}</div>
            ) : (
              <div className="flex w-full max-w-[92%] items-start gap-3">
              <LumiAvatar pose={m.error ? "think" : "idle"} size={36} className="mt-0.5" />
              <div className="min-w-0 flex-1">
                {m.tools && m.tools.length > 0 && (
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {Array.from(new Set(m.tools)).map((t) => (
                      <span key={t} className="rounded-full border border-ink-700 px-2 py-0.5 text-xs text-fg-subtle" title={t}>{toolLabels[t] ?? t}</span>
                    ))}
                  </div>
                )}
                <div className={cn("text-sm leading-relaxed", m.error ? "rounded-md border border-danger/30 bg-danger-soft px-4 py-2.5 text-danger" : "text-fg-muted")}>
                  {m.error ? m.content : <Markdown text={m.content} />}
                </div>
                {!m.error && !m.id.startsWith("tmp") && <Feedback id={m.id} initial={m.feedback ?? null} model={m.model ?? null} />}
              </div>
              </div>
            )}
          </div>
        ))}
        {pending.filter((a) => a.status === "pending").map((a) => (
          <div key={a.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-amber/30 bg-amber-soft px-4 py-3">
            <p className="flex-1 text-sm text-amber"><span className="font-medium">Ação proposta pela IA:</span> {a.summary}</p>
            <Button size="sm" variant="primary" onClick={() => decide(a.id, "confirm")}><Check className="size-3.5" /> Confirmar</Button>
            <Button size="sm" variant="ghost" onClick={() => decide(a.id, "reject")}><X className="size-3.5" /> Recusar</Button>
          </div>
        ))}
        {busy && (
          <div className="flex items-center gap-3 text-sm text-fg-subtle" role="status">
            <LumiAvatar pose="think" size={36} float />
            <span className="flex items-center gap-2"><span className="size-1.5 animate-pulse-soft rounded-full bg-emerald" aria-hidden /> Consultando seus dados e preparando a resposta…</span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        className="sticky bottom-0 border-t border-line bg-ink-950 pb-2 pt-4"
        onSubmit={(e) => { e.preventDefault(); send(input); }}
      >
        <div className="flex items-end gap-2 rounded-md border border-ink-700 bg-ink-900 p-2 focus-within:border-emerald">
          <label htmlFor="chat-input" className="sr-only">Mensagem para o LIFEOS AI</label>
          <textarea
            id="chat-input"
            ref={taRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
            rows={Math.min(6, Math.max(1, input.split("\n").length))}
            maxLength={6000}
            disabled={!configured}
            placeholder={configured ? "Pergunte sobre seus equipamentos, compras, garantias…" : "IA não configurada neste ambiente"}
            className="max-h-40 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-fg placeholder:text-fg-faint focus:outline-none"
          />
          <Button type="submit" variant="primary" size="sm" className="size-8 px-0" disabled={!configured || busy || !input.trim()} aria-label="Enviar">
            <ArrowUp className="size-4" />
          </Button>
        </div>
        <p className="mt-2 text-xs text-fg-faint">Enter envia · Shift+Enter quebra linha · A IA pode errar: confira informações importantes.</p>
      </form>
    </div>
  );
}

function Feedback({ id, initial, model }: { id: string; initial: number | null; model: string | null }) {
  const [v, setV] = useState<number | null>(initial);
  const give = (val: 1 | -1) => { setV(val); setFeedback(id, val); };
  return (
    <div className="mt-2 flex items-center gap-1 text-fg-faint">
      <button onClick={() => give(1)} aria-label="Resposta útil" aria-pressed={v === 1} className={cn("grid size-6 place-items-center rounded-sm hover:bg-ink-800 hover:text-fg", v === 1 && "text-emerald")}><ThumbsUp className="size-3.5" /></button>
      <button onClick={() => give(-1)} aria-label="Resposta não útil" aria-pressed={v === -1} className={cn("grid size-6 place-items-center rounded-sm hover:bg-ink-800 hover:text-fg", v === -1 && "text-danger")}><ThumbsDown className="size-3.5" /></button>
      {model && <span className="ml-1 font-mono text-xs">{model}</span>}
    </div>
  );
}
