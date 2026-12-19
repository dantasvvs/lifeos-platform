"use client";
import { createClient } from "@/lib/supabase/client";

/** Uploads a file straight to the user's private folder in Supabase Storage (RLS enforces the folder). */
export async function uploadToStorage(bucket: "documents" | "device-images", userId: string, file: File) {
  const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8);
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const supabase = createClient();
  const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(error.message.includes("size") ? "Arquivo maior que o permitido." : "Falha no envio do arquivo.");
  return path;
}
