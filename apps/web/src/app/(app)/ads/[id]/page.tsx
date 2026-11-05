import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { AdCard } from "@/components/ads/ad-card";
import { SaveToCollection } from "@/components/ads/save-to-collection";
import { AdBackButton } from "@/components/ads/ad-detail/ad-back-button";
import { AdHistoryChart } from "@/components/ads/ad-detail/ad-history-chart";
import { AdInsight } from "@/components/ads/ad-detail/ad-insight";
import { AdKpis } from "@/components/ads/ad-detail/ad-kpis";
import { AdMedia } from "@/components/ads/ad-detail/ad-media";
import { AdMeta } from "@/components/ads/ad-detail/ad-meta";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getAdById,
  getAdSnapshots,
  getAdvertiserById,
  listAdsByAdvertiser,
  listCollections,
} from "@/lib/data";
import { CTA_LABELS } from "@/lib/labels";
import AdDetailLoading from "./loading";

async function AdDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ad = await getAdById(id);
  if (!ad) notFound();

  const [advertiser, related, snapshots, collections] = await Promise.all([
    getAdvertiserById(ad.page_id, ad.platform),
    listAdsByAdvertiser(ad.page_id, ad.id),
    getAdSnapshots(ad.id),
    listCollections(),
  ]);
  const saved = collections.some((c) => c.adIds.includes(ad.id));

  return (
    <>
      <PageHeader
        back={<AdBackButton />}
        title={advertiser?.name ?? ad.advertiser}
        actions={
          <>
            <SaveToCollection adId={ad.id} collections={collections} saved={saved} />
            <Button variant="outline" size="sm" asChild>
              <a href={ad.landing_url} target="_blank" rel="noopener noreferrer">
                Abrir landing <ExternalLink />
              </a>
            </Button>
            <Button variant="action" size="sm" asChild>
              <Link href={`/generator?source_ad_id=${ad.id}`}>✨ Generar variante</Link>
            </Button>
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="self-start lg:sticky lg:top-0 lg:col-span-5">
          <AdMedia ad={ad} />
        </div>
        <div className="space-y-6 lg:col-span-7">
          <AdMeta ad={ad} />
          <AdKpis ad={ad} />
          <AdInsight ad={ad} />
          <Tabs defaultValue="summary">
            <TabsList variant="underline">
              <TabsTrigger value="summary">Resumen</TabsTrigger>
              {snapshots.length ? (
                <TabsTrigger value="history">Histórico</TabsTrigger>
              ) : null}
            </TabsList>
            <TabsContent value="summary" className="space-y-4 pt-4">
              <h2 className="text-md font-semibold">{ad.headline}</h2>
              {ad.body ? <p className="text-sm whitespace-pre-line">{ad.body}</p> : null}
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <Badge variant="outline" size="md">
                  {CTA_LABELS[ad.cta]}
                </Badge>
                <a
                  href={ad.landing_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-w-0 truncate text-info underline"
                >
                  {ad.landing_url}
                </a>
              </div>
              <div className="flex items-center gap-3 rounded-xl border p-3">
                <Avatar className="size-10 ring-1 ring-border">
                  {advertiser?.logoUrl ? <AvatarImage src={advertiser.logoUrl} alt="" /> : null}
                  <AvatarFallback>{ad.advertiser.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{advertiser?.name ?? ad.advertiser}</p>
                  {advertiser ? (
                    <p className="text-xs text-muted-foreground">{advertiser.activeAds} ads activos</p>
                  ) : null}
                </div>
                {advertiser?.storeUrl ? (
                  <Button variant="outline" size="sm" asChild>
                    <a href={advertiser.storeUrl} target="_blank" rel="noopener noreferrer">
                      Ver tienda <ExternalLink />
                    </a>
                  </Button>
                ) : null}
              </div>
            </TabsContent>
            {snapshots.length ? (
              <TabsContent value="history" className="pt-4">
                <AdHistoryChart snapshots={snapshots} />
              </TabsContent>
            ) : null}
          </Tabs>
        </div>
      </div>
      {related.length ? (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-semibold">Más de este anunciante</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
            {related.slice(0, 8).map((r) => (
              <AdCard
                key={r.id}
                ad={r}
                advertiser={advertiser}
                collections={collections}
                saved={collections.some((c) => c.adIds.includes(r.id))}
                density="compact"
              />
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}

export default function AdDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<AdDetailLoading />}>
      <AdDetail params={params} />
    </Suspense>
  );
}
