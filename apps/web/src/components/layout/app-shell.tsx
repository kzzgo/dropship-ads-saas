import { Suspense } from "react";
import { AppSidebar, SidebarSkeleton } from "@/components/layout/app-sidebar";
import { AppTopbar } from "@/components/layout/app-topbar";
import { getAccountSummary } from "@/lib/data";

async function SidebarWithAccount() {
  const account = await getAccountSummary();
  return <AppSidebar account={account} className="hidden md:flex" />;
}

async function TopbarWithAccount() {
  const account = await getAccountSummary();
  return <AppTopbar account={account} />;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-dvh bg-sidebar text-foreground">
      <Suspense fallback={<SidebarSkeleton className="hidden md:flex" />}>
        <SidebarWithAccount />
      </Suspense>
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-background md:my-2 md:mr-2 md:rounded-2xl">
        <Suspense
          fallback={<div className="h-14 shrink-0 border-b border-border bg-background" />}
        >
          <TopbarWithAccount />
        </Suspense>
        <main className="flex-1 overflow-y-auto px-4 py-4 md:px-6">{children}</main>
      </div>
    </div>
  );
}
