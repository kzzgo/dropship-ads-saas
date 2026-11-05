import { Suspense } from "react";
import Link from "next/link";
import { DatabaseZap, SearchX } from "lucide-react";
import { EmptyState } from "@/components/layout/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { ActiveFilterChips } from "@/components/ads/active-filter-chips";
import { AdCard } from "@/components/ads/ad-card";
import { AdFiltersPanel } from "@/components/ads/ad-filters";
import { AdsMobileFilters } from "@/components/ads/ads-mobile-filters";
import { AdsPagination } from "@/components/ads/ads-pagination";
import { Button } from "@/components/ui/button";
import { listAdvertisersByPageIds, listAds, listCollections, parseAdFilters } from "@/lib/data";
import AdsLoading from "./loading";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const FILTER_KEYS = ["q", "countries", "platforms", "format", "niche", "cta", "score_min", "datePreset", "daysMin", "daysMax"];

async function AdsExplorer({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const filters = parseAdFilters(params);
  const [result, collections] = await Promise.all([listAds(filters), listCollections()]);
  const advertisers = await listAdvertisersByPageIds(result.items.map((a) => a.page_id));
  const advertiserById = new Map(advertisers.map((a) => [a.id, a]));
  const activeCount = FILTER_KEYS.filter((k) => {
    const v = params[k];
    return Array.isArray(v) ? v.length > 0 : Boolean(v);
  }).length;
  const savedAdIds = new Set(collections.flatMap((c) => c.adIds));

  return (
    <>
      <PageHeader
        title="Anuncios"
        count={result.total}
        actions={<AdsMobileFilters count={activeCount} />}
      />
      <div className="flex items-start gap-6">
        <aside className="hidden w-72 shrink-0 lg:sticky lg:top-0 lg:block">
          <AdFiltersPanel />
        </aside>
        <section className="min-w-0 flex-1">
          <ActiveFilterChips total={result.total} />
          {filters.platforms?.includes("tiktok") ? (
            <div className="mb-4 rounded-xl border bg-info-subtle p-3 text-sm">
              TikTok llegará pronto. Por ahora mostramos solo anuncios de Meta (UE y UK).
            </div>
          ) : null}
          {result.quotaExceeded ? (
            // INTEGRATION(ad-search): 402 quota_exceeded
            <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-primary/30 bg-brand-subtle p-3 text-sm">
              <span>Has alcanzado tus 20 búsquedas de hoy</span>
              <Button asChild variant="action" size="sm">
                <Link href="/billing">Mejorar plan</Link>
              </Button>
            </div>
          ) : null}
          {result.catalogEmpty ? (
            <EmptyState
              icon={DatabaseZap}
              title="Aún no hay ads: el worker está cargando datos"
              description="En cuanto el worker importe anuncios de la Biblioteca de anuncios de Meta aparecerán aquí."
            />
          ) : result.items.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="Sin resultados con estos filtros"
              description="Prueba a quitar algún filtro o a ampliar el rango de fechas."
              action={
                <Button asChild variant="outline" size="sm">
                  <Link href="/ads">Limpiar filtros</Link>
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
                {result.items.map((ad) => (
                  <AdCard
                    key={ad.id}
                    ad={ad}
                    advertiser={advertiserById.get(ad.page_id)}
                    collections={collections}
                    saved={savedAdIds.has(ad.id)}
                  />
                ))}
              </div>
              <AdsPagination
                page={result.page}
                pageCount={result.pageCount}
                total={result.total}
                params={params}
              />
            </>
          )}
        </section>
      </div>
    </>
  );
}

export default function AdsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<AdsLoading />}>
      <AdsExplorer searchParams={searchParams} />
    </Suspense>
  );
}
