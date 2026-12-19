import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { daysUntil } from "@/lib/utils";
import type { AlertItem } from "@/components/app/alerts-list";

/** User alerts plus computed warranty-expiry alerts within the user's threshold. */
export async function getAlerts(supabase: SupabaseClient, threshold: number): Promise<AlertItem[]> {
  const [{ data: alerts }, { data: warranties }] = await Promise.all([
    supabase.from("alerts").select("id,title,body,due_on,source").eq("dismissed", false).order("due_on", { ascending: true, nullsFirst: false }).limit(50),
    supabase.from("warranties").select("id,provider,ends_on,device:devices(id,name)"),
  ]);
  const computed: AlertItem[] = (warranties ?? [])
    .filter((w) => { const d = daysUntil(w.ends_on); return d >= 0 && d <= threshold; })
    .map((w) => {
      const dev = w.device as unknown as { id: string; name: string } | null;
      return {
        id: w.id, kind: "warranty", source: "system", due_on: w.ends_on,
        title: `Garantia ${dev ? `de ${dev.name}` : ""} (${w.provider}) vence em breve`,
        href: dev ? `/dashboard/dispositivos/${dev.id}` : "/dashboard/garantias",
      };
    });
  return [...computed, ...((alerts ?? []) as AlertItem[]).map((a) => ({ ...a, kind: "alert" as const }))]
    .sort((a, b) => (a.due_on ?? "9999").localeCompare(b.due_on ?? "9999"));
}
