import "server-only";
import { cacheLife } from "next/cache";
import { publicEnv } from "@/lib/env";

/**
 * Which social sign-ins are switched on in Supabase Auth (public settings
 * endpoint). Cached for a few minutes so the button appears by itself once
 * the provider is enabled in the dashboard, and never shows while it is off.
 */
export async function enabledProviders(): Promise<{ google: boolean }> {
  "use cache";
  cacheLife("minutes");
  if (!publicEnv.supabaseUrl || !publicEnv.supabaseKey) return { google: false };
  try {
    const res = await fetch(`${publicEnv.supabaseUrl}/auth/v1/settings`, { headers: { apikey: publicEnv.supabaseKey } });
    if (!res.ok) return { google: false };
    const j = (await res.json()) as { external?: Record<string, boolean> };
    return { google: !!j.external?.google };
  } catch {
    return { google: false };
  }
}
