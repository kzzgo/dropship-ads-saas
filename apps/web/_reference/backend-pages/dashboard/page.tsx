import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("email, display_name, plan")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <main>
      <nav className="nav">
        <Link href="/dashboard">Dashboard</Link>
        <Link href="/settings/keys">API keys</Link>
      </nav>
      <h1>Dashboard</h1>
      <div className="card">
        <p>
          Hola{profile?.display_name ? `, ${profile.display_name}` : ""}.
        </p>
        <p className="muted">
          {profile?.email ?? user.email} · plan{" "}
          <span className="mono">{profile?.plan ?? "free"}</span>
        </p>
        <p className="muted">Placeholder post-login (fase 1).</p>
      </div>
    </main>
  );
}
