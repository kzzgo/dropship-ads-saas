import { Suspense } from "react";
import Link from "next/link";
import { Bookmark, Plus } from "lucide-react";
import { CollectionCard } from "@/components/collections/collection-card";
import { CollectionNameDialog } from "@/components/collections/collection-name-dialog";
import { EmptyState } from "@/components/layout/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { getAdById, listCollections } from "@/lib/data";
import CollectionsLoading from "./loading";

async function Collections() {
  const collections = await listCollections();
  const covers = await Promise.all(
    collections.map(async (c) =>
      (await Promise.all(c.adIds.slice(0, 4).map((id) => getAdById(id)))).filter(
        (a): a is NonNullable<typeof a> => a !== null,
      ),
    ),
  );

  const newButton = (
    <Button size="sm">
      <Plus /> Nueva colección
    </Button>
  );

  return (
    <>
      <PageHeader
        title="Colecciones"
        count={collections.length}
        actions={<CollectionNameDialog mode="create" trigger={newButton} />}
      />
      {collections.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="Aún no tienes colecciones"
          description="Guarda anuncios ganadores para verlos luego"
          action={
            <div className="flex gap-2">
              <CollectionNameDialog mode="create" trigger={newButton} />
              <Button asChild variant="outline" size="sm">
                <Link href="/ads">Explorar anuncios</Link>
              </Button>
            </div>
          }
        />
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
          {collections.map((c, i) => (
            <CollectionCard key={c.id} collection={c} coverAds={covers[i]} />
          ))}
        </div>
      )}
    </>
  );
}

export default function CollectionsPage() {
  return (
    <Suspense fallback={<CollectionsLoading />}>
      <Collections />
    </Suspense>
  );
}
