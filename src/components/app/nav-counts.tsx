import { createClient } from "@/lib/supabase/server";
import { SetNavCounts } from "./nav-counts-store";

/** Fetches the numbers shown in the menu. Rendered inside Suspense by the dashboard layout. */
export async function NavCounts() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const today = new Date();
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const soon = new Date(today.getTime() + 30 * 864e5);
  const head = { count: "exact" as const, head: true };
  const [devices, products, diagnostics, waiting, documents, warranties, warrantiesSoon] = await Promise.all([
    supabase.from("devices").select("id", head).is("parent_id", null),
    supabase.from("products").select("id", head).in("status", ["considering", "wishlist"]),
    supabase.from("diagnostics").select("id", head).in("status", ["open", "waiting_user"]),
    supabase.from("diagnostics").select("id", head).eq("status", "waiting_user"),
    supabase.from("documents").select("id", head),
    supabase.from("warranties").select("id", head).gte("ends_on", iso(today)),
    supabase.from("warranties").select("id", head).gte("ends_on", iso(today)).lte("ends_on", iso(soon)),
  ]);
  return (
    <SetNavCounts
      value={{
        devices: devices.count ?? 0, products: products.count ?? 0, diagnostics: diagnostics.count ?? 0,
        diagnosticsWaiting: waiting.count ?? 0, documents: documents.count ?? 0,
        warranties: warranties.count ?? 0, warrantiesSoon: warrantiesSoon.count ?? 0,
      }}
    />
  );
}
