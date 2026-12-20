"use client";
import { useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowUp, Check, CornerDownLeft, ThumbsDown, ThumbsUp, X } from "lucide-react";
import { Markdown } from "@/components/app/markdown";
import { LumiAvatar } from "@/components/lumi/lumi-tip";
import { pulseLumiMood, setLumiMood, useLumiMoodOverride } from "@/components/lumi/lumi-bus";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { setFeedback } from "./actions";

export interface ChatMsg { id: string; role: "user" | "assistant"; content: string; tools?: string[] | null; model?: string | null; feedback?: number | null; error?: boolean }
export interface PendingAction { id: string; action: string; summary: string; status: string }

/** A message on screen: `k` keeps the React key stable when the server id replaces the temporary one; `fresh` marks messages added in this visit (they animate in). */
type Row = ChatMsg & { k?: string; fresh?: boolean };

const SUGGESTIONS = [
  "Quero trocar minha placa de vídeo. Qual você recomenda?",
  "Quais garantias vencem nos próximos 60 dias?",
  "Faça um resumo do meu patrimônio tecnológico.",
  "Meu notebook está lento. Por onde começo?",
];

const MAX_CHARS = 6000;
const ENTER = "motion-safe:animate-[rise-in_0.45s_cubic-bezier(.16,1,.3,1)_both]";

export function Chat({
  conversationId, initialMessages, initialPending, toolLabels, configured, initialPrompt,
}: {
  conversationId: string | null; initialMessages: ChatMsg[]; initialPending: PendingAction[];
  toolLabels: Record<string, string>; configured: boolean; initialPrompt?: string;
}) {
  const router = useRouter();
  const [messages, setMessages] = useState<Row[]>(initialMessages);
  const [pending, setPending] = useState<PendingAction[]>(initialPending);
  const [input, setInput] = useState(initialPrompt ?? "");
  const [busy, setBusy] = useState(false);
  const [convId, setConvId] = useState(conversationId);
  const [, startTransition] = useTransition();
  const endRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const seq = useRef(0);
  const busyRef = useRef(false);
  const listening = useRef(false);
  const mood = useLumiMoodOverride();

  // The page's Lumi goes back to its own mood when the chat leaves the screen.
  useEffect(() => () => setLumiMood(null), []);

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    endRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "end" });
  }, [messages, busy]);

  // The composer grows with the text, up to about eight lines.
  useLayoutEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 208)}px`;
  }, [input]);

  /** Lumi listens while the person writes; never interrupts the wait for an answer. */
  function listen(on: boolean) {
    if (busyRef.current || listening.current === on) return;
    listening.current = on;
    setLumiMood(on ? "listening" : null);
  }

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy || !configured) return;
    setInput("");
    setBusy(true);
    busyRef.current = true;
    listening.current = false;
    setLumiMood("thinking");
    const tempId = `tmp-${++seq.current}`;
    setMessages((m) => [...m, { id: tempId, k: tempId, role: "user", content, fresh: true }]);
    let failed = false;
    let usedTools = false;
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
        failed = true;
        setMessages((m) => [...m, { id: `err-${++seq.current}`, role: "assistant", content: j.error ?? "Falha ao obter resposta.", error: true, fresh: true }]);
      } else {
        usedTools = Array.isArray(j.message.tools) && j.message.tools.length > 0;
        setMessages((m) => [...m.map((x) => (x.id === tempId ? { ...x, id: j.userMessageId } : x)), { id: j.message.id, role: "assistant", content: j.message.content, tools: j.message.tools, model: j.message.model, fresh: true }]);
        if (j.pendingActions?.length) setPending((p) => [...p, ...j.pendingActions]);
      }
      startTransition(() => router.refresh());
    } catch {
      failed = true;
      setMessages((m) => [...m, { id: `err-${++seq.current}`, role: "assistant", content: "Falha de conexão. Verifique sua internet e tente novamente.", error: true, fresh: true }]);
    } finally {
      busyRef.current = false;
      setBusy(false);
      pulseLumiMood(failed ? "confused" : usedTools ? "pointing" : "happy");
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

  function pick(s: string) {
    setInput(s);
    listen(true);
    const ta = taRef.current;
    if (!ta) return;
    ta.focus();
    requestAnimationFrame(() => ta.setSelectionRange(s.length, s.length));
  }

  const empty = messages.length === 0;
  const near = input.length > MAX_CHARS - 500;

  return (
    <div className="flex min-h-[calc(100dvh-14rem)] flex-col" data-lumi-mood={mood ?? "page"}>
      <div role="log" aria-live="polite" aria-relevant="additions" aria-label="Conversa com o Lumi" className="flex-1 space-y-7 pb-8">
        {empty && (
          <section aria-labelledby="chat-welcome" className={cn("relative overflow-hidden rounded-[1.5rem] border border-line bg-ink-900/60 p-5 sm:p-7", ENTER)}>
            <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[radial-gradient(closest-side,var(--color-emerald-soft),transparent)]" aria-hidden />
            <div className="relative flex items-center gap-4 sm:gap-5">
              <LumiAvatar pose="wave" size={84} float />
              <div className="min-w-0">
                <h2 id="chat-welcome" className="font-display text-xl font-semibold tracking-tight sm:text-2xl">Oi, eu sou o Lumi.</h2>
                <p className="mt-1 text-[15px] text-fg-muted">Como posso ajudar hoje?</p>
              </div>
            </div>
            <p className="relative mt-5 max-w-xl text-sm leading-relaxed text-fg-muted">
              Antes de responder, consulto seus equipamentos, garantias, documentos, compras e diagnósticos. Em cada resposta mostro o que consultei, e só altero algo depois que você confirmar.
            </p>
            {configured ? (
              <div className="relative mt-6">
                <p className="label mb-2.5">Para começar</p>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {SUGGESTIONS.map((s) => (
                    <li key={s}>
                      <button
                        type="button"
                        onClick={() => pick(s)}
                        className="group flex h-full w-full items-start justify-between gap-3 rounded-xl border border-line bg-ink-950/60 px-4 py-3 text-left text-sm text-fg-muted transition-[border-color,color,background-color,transform] duration-200 hover:border-emerald-line hover:bg-ink-850 hover:text-fg motion-safe:active:scale-[0.99]"
                      >
                        <span>{s}</span>
                        <CornerDownLeft className="mt-0.5 size-3.5 shrink-0 text-fg-faint transition-colors group-hover:text-emerald" aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="mt-2.5 text-xs text-fg-faint">A sugestão vai para a caixa de mensagem, para você ajustar antes de enviar.</p>
              </div>
            ) : (
              <p className="relative mt-6 rounded-xl border border-line bg-ink-950/60 px-4 py-3 text-sm text-fg-subtle">
                Ainda não consigo conversar neste ambiente: falta configurar um provedor de IA. Assim que estiver configurado, você poderá me perguntar por aqui.
              </p>
            )}
          </section>
        )}

        {messages.map((m) => (
          <div key={m.k ?? m.id} className={cn("flex", m.role === "user" && "justify-end", m.fresh && ENTER)}>
            {m.role === "user" ? (
              <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md border border-ink-700 bg-ink-800 px-4 py-2.5 text-sm leading-relaxed text-fg sm:max-w-[75%]">
                <span className="sr-only">Você: </span>{m.content}
              </div>
            ) : (
              <div className="flex w-full min-w-0 max-w-full items-start gap-2.5 sm:max-w-[92%] sm:gap-3">
                <LumiAvatar pose={m.error ? "think" : m.tools?.length ? "scan" : "idle"} size={36} className="mt-0.5" />
                <div className="min-w-0 flex-1">
                  <p className="mb-1.5 font-display text-xs font-semibold text-emerald">Lumi</p>
                  {m.tools && m.tools.length > 0 && (
                    <div className="mb-2 flex flex-wrap items-center gap-1.5">
                      <span className="text-xs text-fg-faint">Consultou</span>
                      {Array.from(new Set(m.tools)).map((t) => (
                        <span key={t} className="inline-flex items-center gap-1.5 rounded-full border border-ink-700 bg-ink-900 px-2 py-0.5 text-xs text-fg-subtle" title={t}>
                          <span className="size-1 rounded-full bg-emerald" aria-hidden />
                          {toolLabels[t] ?? t}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className={cn(
                    "break-words rounded-2xl rounded-tl-md px-4 py-3 text-sm leading-relaxed",
                    m.error ? "border border-danger/30 bg-danger-soft text-danger" : "border border-line bg-ink-900/70 text-fg-muted",
                  )}>
                    {m.error ? <p>{m.content}</p> : <Markdown text={m.content} />}
                  </div>
                  {!m.error && !m.id.startsWith("tmp") && <Feedback id={m.id} initial={m.feedback ?? null} model={m.model ?? null} />}
                </div>
              </div>
            )}
          </div>
        ))}

        {pending.filter((a) => a.status === "pending").map((a) => (
          <div key={a.id} className={cn("flex flex-wrap items-center gap-3 rounded-xl border border-amber/30 bg-amber-soft px-4 py-3", ENTER)}>
            <p className="min-w-0 flex-1 basis-56 text-sm text-amber"><span className="font-medium">O Lumi quer fazer uma alteração:</span> {a.summary}</p>
            <div className="flex gap-2">
              <Button size="sm" variant="primary" onClick={() => decide(a.id, "confirm")}><Check className="size-3.5" /> Confirmar</Button>
              <Button size="sm" variant="ghost" onClick={() => decide(a.id, "reject")}><X className="size-3.5" /> Recusar</Button>
            </div>
          </div>
        ))}

        {busy && (
          <div className={cn("flex items-start gap-2.5 sm:gap-3", ENTER)} role="status">
            <LumiAvatar pose="think" size={36} float className="mt-0.5" />
            <div>
              <p className="mb-1.5 font-display text-xs font-semibold text-emerald">Lumi</p>
              <div className="inline-flex items-center gap-3 rounded-2xl rounded-tl-md border border-line bg-ink-900/70 px-4 py-3">
                <span className="flex items-center gap-1" aria-hidden>
                  {[0, 180, 360].map((d) => (
                    <span key={d} className="size-1.5 rounded-full bg-emerald motion-safe:animate-pulse-soft" style={{ animationDelay: `${d}ms` }} />
                  ))}
                </span>
                <span className="text-sm text-fg-subtle">Consultando seus dados</span>
                <span className="sr-only">Lumi está pensando</span>
              </div>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        className="sticky bottom-0 z-10 bg-ink-950 pb-3 pt-3 before:pointer-events-none before:absolute before:inset-x-0 before:-top-6 before:h-6 before:bg-linear-to-t before:from-ink-950 before:to-transparent"
        onSubmit={(e) => { e.preventDefault(); send(input); }}
      >
        <div className={cn(
          "flex items-end gap-2 rounded-2xl border bg-ink-900 p-2 pl-3 transition-colors",
          configured ? "border-ink-700 focus-within:border-emerald-line focus-within:shadow-[0_0_0_3px_var(--color-emerald-soft)]" : "border-line opacity-80",
        )}>
          <label htmlFor="chat-input" className="sr-only">Mensagem para o Lumi</label>
          <textarea
            id="chat-input"
            ref={taRef}
            value={input}
            onChange={(e) => { setInput(e.target.value); listen(e.target.value.trim().length > 0); }}
            onFocus={() => listen(input.trim().length > 0)}
            onBlur={() => listen(false)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(input); } }}
            rows={1}
            maxLength={MAX_CHARS}
            disabled={!configured}
            aria-describedby="chat-hint"
            placeholder={configured ? "Pergunte ao Lumi sobre seus equipamentos, compras, garantias…" : "Indisponível: a IA ainda não foi configurada neste ambiente"}
            className="max-h-52 min-h-9 flex-1 resize-none bg-transparent py-2 text-[15px] leading-6 text-fg placeholder:text-fg-faint focus:outline-none focus-visible:outline-none disabled:cursor-not-allowed sm:text-sm"
          />
          <Button
            type="submit"
            variant="primary"
            size="sm"
            className="size-9 shrink-0 rounded-xl px-0 transition-[opacity,transform] motion-safe:active:scale-95"
            disabled={!configured || busy || !input.trim()}
            aria-label={busy ? "Aguardando a resposta do Lumi" : "Enviar mensagem"}
          >
            <ArrowUp className="size-4" aria-hidden />
          </Button>
        </div>
        <div id="chat-hint" className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-fg-faint">
          <p><span className="hidden sm:inline">Enter envia · Shift+Enter quebra linha · </span>O Lumi pode errar: confira informações importantes.</p>
          {near && <p className="font-mono" aria-live="polite">{input.length}/{MAX_CHARS}</p>}
        </div>
      </form>
    </div>
  );
}

function Feedback({ id, initial, model }: { id: string; initial: number | null; model: string | null }) {
  const [v, setV] = useState<number | null>(initial);
  const give = (val: 1 | -1) => { setV(val); setFeedback(id, val); };
  return (
    <div className="mt-1.5 flex items-center gap-1 text-fg-faint">
      <button type="button" onClick={() => give(1)} aria-label="Resposta útil" aria-pressed={v === 1} title="Resposta útil" className={cn("grid size-7 place-items-center rounded-sm transition-colors hover:bg-ink-800 hover:text-fg", v === 1 && "text-emerald")}><ThumbsUp className="size-3.5" aria-hidden /></button>
      <button type="button" onClick={() => give(-1)} aria-label="Resposta não útil" aria-pressed={v === -1} title="Resposta não útil" className={cn("grid size-7 place-items-center rounded-sm transition-colors hover:bg-ink-800 hover:text-fg", v === -1 && "text-danger")}><ThumbsDown className="size-3.5" aria-hidden /></button>
      {model && <span className="ml-1 truncate font-mono text-xs">{model}</span>}
    </div>
  );
}
