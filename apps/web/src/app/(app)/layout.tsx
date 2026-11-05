import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { LoginCelebration } from "@/components/auth/login-celebration";
import { createClient } from "@/lib/supabase/server";

async function AppGate({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");


  return (
    <AppShell>
      <LoginCelebration />
      {children}
    </AppShell>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={null}>
      <AppGate>{children}</AppGate>
    </Suspense>
  );
}
