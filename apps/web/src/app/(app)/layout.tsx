import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { createClient } from "@/lib/supabase/server";
import { listUserProviderKeys } from "@/lib/user-keys";

async function AppGate({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("onboarded_at")
    .eq("id", user.id)
    .maybeSingle();
  const providers = (await listUserProviderKeys(user.id)).map((k) => k.provider);
  const hasKeys = providers.includes("claude") && providers.includes("kie");
  if (!profile?.onboarded_at || !hasKeys) redirect("/onboarding");

  return <AppShell>{children}</AppShell>;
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
