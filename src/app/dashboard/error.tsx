"use client";
import { Button } from "@/components/ui/button";

export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="max-w-lg rounded-md border border-danger/30 bg-danger-soft p-6">
      <p className="font-medium text-fg">Não foi possível carregar esta página.</p>
      <p className="mt-1.5 text-sm text-fg-muted">Tente novamente. Se o problema continuar, entre em contato com o suporte{error.digest ? ` informando o código ${error.digest}` : ""}.</p>
      <Button className="mt-4" onClick={reset}>Tentar novamente</Button>
    </div>
  );
}
