import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { ProfileForm } from "@/components/profile/profile-form";
import { getMyProfile } from "@/lib/data/profile";
import { shouldUseMocks } from "@/lib/data/source";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Perfil" };

export default async function ProfileSettingsPage() {
  const profile = await getMyProfile();
  if (!profile) redirect("/login");

  let userId: string | null = null;
  let avatarBaseUrl: string | null = null;
  if (!shouldUseMocks()) {
    const supabase = await createClient();
    userId = (await supabase.auth.getUser()).data.user?.id ?? null;
    avatarBaseUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL!.replace(/\/$/, "")}/storage/v1/object/public/avatars`;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader title="Perfil" description="Tu business card pública en WinSignal." />
      <ProfileForm initial={profile} userId={userId} avatarBaseUrl={avatarBaseUrl} />
    </div>
  );
}
