import { Suspense } from "react";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppTopbar } from "@/components/layout/app-topbar";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-canvas text-foreground">
      <AppSidebar className="sticky top-0 hidden h-screen md:flex" />
      <div className="flex min-w-0 flex-1 flex-col">
        <Suspense
          fallback={<div className="h-14 border-b border-border bg-background" />}
        >
          <AppTopbar />
        </Suspense>
        <main className="flex-1 overflow-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
