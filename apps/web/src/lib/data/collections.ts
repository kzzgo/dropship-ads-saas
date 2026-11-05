import { COLLECTION_NAME_MAX } from "@/lib/collections-config";
import { collections as mockCollections } from "@/lib/mocks";
import type { Collection } from "@/types";

export { COLLECTION_NAME_MAX };

/** INTEGRATION(plan_limits.saved_ads_max): el límite real viene del plan del usuario. */
export const SAVED_ADS_MAX_PER_COLLECTION = 200;

export type CollectionErrorCode = "name_taken" | "quota_exceeded" | "invalid";
export type CollectionResult<T = object> =
  | ({ ok: true } & T)
  | { ok: false; code: CollectionErrorCode };

// INTEGRATION(/api/collections | /api/saved-ads): estado en memoria del módulo (mock).
const store: Collection[] = mockCollections.map((c) => ({ ...c, adIds: [...c.adIds] }));

const today = () => new Date().toISOString().slice(0, 10);
const clone = (c: Collection): Collection => ({ ...c, adIds: [...c.adIds] });

function validateName(name: string, ignoreId?: string): CollectionResult<{ name: string }> {
  const trimmed = name.trim();
  if (trimmed.length < 1 || trimmed.length > COLLECTION_NAME_MAX) {
    return { ok: false, code: "invalid" };
  }
  const key = trimmed.toLocaleLowerCase("es-ES");
  const taken = store.some(
    (c) => c.id !== ignoreId && c.name.trim().toLocaleLowerCase("es-ES") === key,
  );
  return taken ? { ok: false, code: "name_taken" } : { ok: true, name: trimmed };
}

export async function listCollections(): Promise<Collection[]> {
  await Promise.resolve();
  // INTEGRATION(/api/collections): GET
  return store.map(clone);
}

export async function getCollectionById(id: string): Promise<Collection | null> {
  await Promise.resolve();
  const found = store.find((c) => c.id === id);
  return found ? clone(found) : null;
}

export async function listCollectionsForAd(adId: string): Promise<Collection[]> {
  await Promise.resolve();
  // INTEGRATION(/api/saved-ads): GET ?ad_id=
  return store.filter((c) => c.adIds.includes(adId)).map(clone);
}

export async function createCollection(
  name: string,
): Promise<CollectionResult<{ id: string }>> {
  await Promise.resolve();
  // INTEGRATION(/api/collections): POST
  const v = validateName(name);
  if (!v.ok) return v;
  const now = today();
  const id = `col-${Date.now().toString(36)}-${store.length + 1}`;
  store.push({ id, name: v.name, adIds: [], createdAt: now, updatedAt: now });
  return { ok: true, id };
}

export async function renameCollection(id: string, name: string): Promise<CollectionResult> {
  await Promise.resolve();
  // INTEGRATION(/api/collections): PATCH /:id
  const col = store.find((c) => c.id === id);
  if (!col) return { ok: false, code: "invalid" };
  const v = validateName(name, id);
  if (!v.ok) return v;
  col.name = v.name;
  col.updatedAt = today();
  return { ok: true };
}

export async function deleteCollection(id: string): Promise<CollectionResult> {
  await Promise.resolve();
  // INTEGRATION(/api/collections): DELETE /:id
  const i = store.findIndex((c) => c.id === id);
  if (i === -1) return { ok: false, code: "invalid" };
  store.splice(i, 1);
  return { ok: true };
}

export async function addAdToCollections(
  adId: string,
  collectionIds: string[],
): Promise<CollectionResult> {
  await Promise.resolve();
  // INTEGRATION(/api/saved-ads): POST
  const targets = store.filter((c) => collectionIds.includes(c.id));
  if (targets.length !== new Set(collectionIds).size) return { ok: false, code: "invalid" };
  // INTEGRATION(plan_limits.saved_ads_max): el backend responde 402 al superar el límite
  if (targets.some((c) => !c.adIds.includes(adId) && c.adIds.length >= SAVED_ADS_MAX_PER_COLLECTION)) {
    return { ok: false, code: "quota_exceeded" };
  }
  const now = today();
  for (const c of targets) {
    if (!c.adIds.includes(adId)) {
      c.adIds.push(adId);
      c.updatedAt = now;
    }
  }
  return { ok: true };
}

export async function removeAdFromCollection(
  collectionId: string,
  adId: string,
): Promise<CollectionResult> {
  await Promise.resolve();
  // INTEGRATION(/api/saved-ads): DELETE
  const col = store.find((c) => c.id === collectionId);
  if (!col) return { ok: false, code: "invalid" };
  col.adIds = col.adIds.filter((x) => x !== adId);
  col.updatedAt = today();
  return { ok: true };
}
