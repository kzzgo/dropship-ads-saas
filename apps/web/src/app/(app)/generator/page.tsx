import { GeneratorClient } from "@/components/generator/generator-client";
import Link from "next/link";
import { KeyRound } from "lucide-react";
import { EmptyState } from "@/components/layout/empty-state";
import { Button } from "@/components/ui/button";
import { getAdById } from "@/lib/data/ads";
import { createClient } from "@/lib/supabase/server";
import { listUserProviderKeys } from "@/lib/user-keys";

async function hasGeneratorKeys(): Promise<boolean> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;
  const providers = (await listUserProviderKeys(user.id)).map((k) => k.provider);
  return providers.includes("claude") && providers.includes("kie");
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ source_ad_id?: string | string[] }>;
}) {
  if (!(await hasGeneratorKeys())) {
    return (
      <EmptyState
        icon={KeyRound}
        title="Conecta tus API keys"
        description="El generador usa tu cuenta de Claude y de kie.ai. Añádelas para empezar a crear anuncios."
        action={
          <Button asChild>
            <Link href="/settings/keys">Conecta tus API keys</Link>
          </Button>
        }
      />
    );
  }
  const { source_ad_id } = await searchParams;
  const id = Array.isArray(source_ad_id) ? source_ad_id[0] : source_ad_id;
  const sourceAd = id ? await getAdById(id) : null;
  return <GeneratorClient sourceAd={sourceAd} />;
}
