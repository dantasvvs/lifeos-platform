import { NextResponse } from "next/server";
import { getUserOrNull } from "@/lib/supabase/server";

const TABLES = ["devices", "maintenance_logs", "documents", "warranties", "products", "budgets", "comparisons", "diagnostics", "diagnostic_steps", "alerts", "conversations", "messages", "memories", "ai_usage", "activity_logs"] as const;

export async function GET() {
  const auth = await getUserOrNull();
  if (!auth) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  const { supabase, user } = auth;
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  const out: Record<string, unknown> = { exported_at: new Date().toISOString(), account: { id: user.id, email: user.email, created_at: user.created_at }, profile };
  for (const t of TABLES) {
    const { data } = await supabase.from(t).select("*").limit(10000);
    out[t] = data ?? [];
  }
  return new NextResponse(JSON.stringify(out, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="tecnario-export-${new Date().toISOString().slice(0, 10)}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
