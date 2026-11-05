import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bookmark } from "lucide-react";
import { AdCard } from "@/components/ads/ad-card";
import { CollectionDetailActions } from "@/components/collections/collection-detail-actions";
import { EmptyState } from "@/components/layout/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { getAdById, getCollectionById, listAdvertisersByPageIds, listCollections } from "@/lib/data";
import CollectionsLoading from "../loading";

async function CollectionDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const collection = await getCollectionById(id);
  if (!collection) notFound();

  const [ads, collections] = await Promise.all([
    Promise.all(collection.adIds.map((adId) => getAdById(adId))),
    listCollections(),
  ]);
  const items = ads.filter((a): a is NonNullable<typeof a> => a !== null);
  const advertisers = await listAdvertisersByPageIds(items.map((a) => a.page_id));
  const advertiserById = new Map(advertisers.map((a) => [a.id, a]));

  return (
    <>
      <PageHeader
        backHref="/collections"
        title={collection.name}
        count={items.length}
        actions={<CollectionDetailActions collection={collection} />}
      />
      {items.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="Esta colección está vacía"
          description="Guarda anuncios desde el buscador para verlos aquí."
          action={
            <Button asChild size="sm">
              <Link href="/ads">Explorar anuncios</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
          {items.map((ad) => (
            <AdCard
              key={ad.id}
              ad={ad}
              advertiser={advertiserById.get(ad.page_id)}
              collections={collections}
              saved
              removeFromCollection={{ id: collection.id, name: collection.name }}
            />
          ))}
        </div>
      )}
    </>
  );
}

export default function CollectionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<CollectionsLoading />}>
      <CollectionDetail params={params} />
    </Suspense>
  );
}
