import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

export function ownsPath(userId: string, path: string | null | undefined) {
  return !!path && path.startsWith(`${userId}/`) && !path.includes("..") && path.length < 400;
}

export async function signedUrl(supabase: SupabaseClient, bucket: string, path: string | null, seconds = 300) {
  if (!path) return null;
  const { data } = await supabase.storage.from(bucket).createSignedUrl(path, seconds);
  return data?.signedUrl ?? null;
}

export async function signedUrls(supabase: SupabaseClient, bucket: string, paths: string[], seconds = 300) {
  if (paths.length === 0) return new Map<string, string>();
  const { data } = await supabase.storage.from(bucket).createSignedUrls(paths, seconds);
  return new Map((data ?? []).filter((d) => d.signedUrl && d.path).map((d) => [d.path as string, d.signedUrl]));
}
