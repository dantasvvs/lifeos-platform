"use client";
import { useState, useTransition } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MarkdownClient } from "@/components/app/markdown-client";
import { analyzeComparison } from "../actions";

export function AIAnalysis({ ids, budget, comparisonId, initial }: { ids: string[]; budget: number | null; comparisonId: string | null; initial: string | null }) {
  const [text, setText] = useState<string | null>(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <div className="rounded-md border border-line p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-medium"><Sparkles className="size-4 text-emerald" /> Análise da IA</h2>
        <Button size="sm" disabled={pending} onClick={() => start(async () => {
          setError(null);
          const r = await analyzeComparison(ids, budget, comparisonId);
          if (r.error) setError(r.error); else setText(r.text ?? "");
        })}>
          {pending ? "Analisando…" : text ? "Analisar novamente" : "Analisar compatibilidade e custo-benefício"}
        </Button>
      </div>
      {error && <p role="alert" className="text-[13px] text-danger">{error}</p>}
      {pending && <div className="space-y-2" aria-hidden><div className="h-3 w-3/4 animate-pulse-soft rounded bg-ink-800" /><div className="h-3 w-2/3 animate-pulse-soft rounded bg-ink-800" /><div className="h-3 w-1/2 animate-pulse-soft rounded bg-ink-800" /></div>}
      {!pending && text && <div className="text-sm leading-relaxed text-fg-muted"><MarkdownClient text={text} /></div>}
      {!pending && !text && !error && <p className="text-[13px] text-fg-subtle">A IA usa somente os dados desta comparação e do equipamento-alvo. {comparisonId ? "O resultado fica salvo nesta comparação." : "Salve a comparação para guardar a análise."}</p>}
    </div>
  );
}
