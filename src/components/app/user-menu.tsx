import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export async function UserMenu() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const name = (user.user_metadata?.full_name as string | undefined) || user.email?.split("@")[0] || "Conta";
  const initials = name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className="flex items-center gap-2.5 px-2 py-1">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-emerald-soft text-xs font-semibold text-emerald" aria-hidden>{initials}</span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-fg">{name}</p>
        <p className="truncate text-xs text-fg-subtle">{user.email}</p>
      </div>
      <form action="/auth/signout" method="post">
        <button type="submit" className="grid size-7 place-items-center rounded-sm text-fg-subtle hover:bg-ink-800 hover:text-fg" aria-label="Sair da conta" title="Sair">
          <LogOut className="size-3.5" />
        </button>
      </form>
    </div>
  );
}
