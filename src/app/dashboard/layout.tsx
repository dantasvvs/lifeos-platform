import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/app/sidebar";
import { UserMenu } from "@/components/app/user-menu";
import { NavCounts } from "@/components/app/nav-counts";
import { Skeleton } from "@/components/ui/misc";

export const metadata: Metadata = {
  title: { default: "Painel", template: "%s · Tecnário" },
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <AppShell countsSlot={<Suspense fallback={null}><NavCounts /></Suspense>} userSlot={<Suspense fallback={<Skeleton className="h-9 w-full" />}><UserMenu /></Suspense>}>
      {children}
    </AppShell>
  );
}
