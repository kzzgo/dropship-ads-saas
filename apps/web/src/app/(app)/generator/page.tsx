import { GeneratorClient } from "@/components/generator/generator-client";
import { getAdById } from "@/lib/data/ads";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ source_ad_id?: string | string[] }>;
}) {
  const { source_ad_id } = await searchParams;
  const id = Array.isArray(source_ad_id) ? source_ad_id[0] : source_ad_id;
  const sourceAd = id ? await getAdById(id) : null;
  return <GeneratorClient sourceAd={sourceAd} />;
}
