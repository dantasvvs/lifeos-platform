import { NextResponse, type NextRequest } from "next/server";
import { getUserOrNull } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const auth = await getUserOrNull();
  if (!auth) return NextResponse.redirect(new URL("/login", request.url));
  const id = request.nextUrl.searchParams.get("id") ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "id inválido" }, { status: 400 });
  // RLS guarantees only the owner's row is visible.
  const { data } = await auth.supabase.from("documents").select("storage_path").eq("id", id).maybeSingle();
  if (!data) return NextResponse.json({ error: "Documento não encontrado" }, { status: 404 });
  const { data: signed } = await auth.supabase.storage.from("documents").createSignedUrl(data.storage_path, 120);
  if (!signed?.signedUrl) return NextResponse.json({ error: "Falha ao gerar link" }, { status: 500 });
  return NextResponse.redirect(signed.signedUrl);
}
