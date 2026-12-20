"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/supabase/server";

export async function setFeedback(messageId: string, value: 1 | -1) {
  const { supabase } = await requireUser();
  if (value !== 1 && value !== -1) return;
  await supabase.from("messages").update({ feedback: value }).eq("id", messageId).eq("role", "assistant");
}

export async function deleteConversation(id: string) {
  const { supabase } = await requireUser();
  await supabase.from("conversations").delete().eq("id", id);
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/ai");
}
