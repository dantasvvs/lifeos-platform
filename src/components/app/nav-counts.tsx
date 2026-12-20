import { getRequestUser } from "@/lib/supabase/server";
import { todayISO } from "@/lib/utils";
import { SetNavCounts, type NavCountMap } from "./nav-counts-store";

type CountResult = { count: number | null; error: { code?: string; message: string } | null };

/** A failed query is "unknown" (no badge), never a misleading zero. */
function n(label: string, r: CountResult) {
  if (r.error) { console.warn(`[nav-counts] ${label}:`, r.error.code ?? r.error.message); return undefined; }
  return r.count ?? 0;
}

/** Fetches the numbers shown in the menu. Rendered inside Suspense by the dashboard layout. */
export async function NavCounts() {
  const session = await getRequestUser();
  if (!session) return <SetNavCounts value={{}} />;
  const { supabase, user } = session;
  // Same alert window the overview and Protect use.
  const { data: profile } = await supabase.from("profiles").select("alert_days_before").eq("id", user.id).single();
  const today = todayISO();
  const soon = todayISO(profile?.alert_days_before ?? 30);
  const head = { count: "exact" as const, head: true };
  const [devices, products, diagnostics, waiting, documents, warranties, warrantiesSoon] = await Promise.all([
    supabase.from("devices").select("id", head),
    supabase.from("products").select("id", head).in("status", ["considering", "wishlist"]),
    supabase.from("diagnostics").select("id", head).in("status", ["open", "waiting_user"]),
    supabase.from("diagnostics").select("id", head).eq("status", "waiting_user"),
    supabase.from("documents").select("id", head),
    supabase.from("warranties").select("id", head).gte("ends_on", today),
    supabase.from("warranties").select("id", head).gte("ends_on", today).lte("ends_on", soon),
  ]);
  const value: NavCountMap = {
    devices: n("devices", devices), products: n("products", products), diagnostics: n("diagnostics", diagnostics),
    diagnosticsWaiting: n("waiting", waiting), documents: n("documents", documents),
    warranties: n("warranties", warranties), warrantiesSoon: n("warrantiesSoon", warrantiesSoon),
  };
  return <SetNavCounts value={value} />;
}
