import { COLLECTION_NAME_MAX } from "@/lib/collections-config";
import { collections as mockCollections } from "@/lib/mocks";
import type { Collection } from "@/types";
import { shouldUseMocks } from "@/lib/data/source";
import { createClient } from "@/lib/supabase/server";
import { mapCollectionRows, type CollectionRow, type SavedAdRow } from "@/lib/data/collections-db";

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
  if (!shouldUseMocks()) return dbList();
  // INTEGRATION(/api/collections): GET
  return store.map(clone);
}

export async function getCollectionById(id: string): Promise<Collection | null> {
  if (!shouldUseMocks()) return (await dbList()).find((c) => c.id === id) ?? null;
  const found = store.find((c) => c.id === id);
  return found ? clone(found) : null;
}

export async function listCollectionsForAd(adId: string): Promise<Collection[]> {
  if (!shouldUseMocks()) return (await dbList()).filter((c) => c.adIds.includes(adId));
  // INTEGRATION(/api/saved-ads): GET ?ad_id=
  return store.filter((c) => c.adIds.includes(adId)).map(clone);
}

export async function createCollection(
  name: string,
): Promise<CollectionResult<{ id: string }>> {
  if (!shouldUseMocks()) return dbCreate(name);
  // INTEGRATION(/api/collections): POST
  const v = validateName(name);
  if (!v.ok) return v;
  const now = today();
  const id = `col-${Date.now().toString(36)}-${store.length + 1}`;
  store.push({ id, name: v.name, adIds: [], createdAt: now, updatedAt: now });
  return { ok: true, id };
}

export async function renameCollection(id: string, name: string): Promise<CollectionResult> {
  if (!shouldUseMocks()) return dbRename(id, name);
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
  if (!shouldUseMocks()) return dbDelete(id);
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
  if (!shouldUseMocks()) return dbAdd(adId, collectionIds);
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
  if (!shouldUseMocks()) return dbRemove(collectionId, adId);
  // INTEGRATION(/api/saved-ads): DELETE
  const col = store.find((c) => c.id === collectionId);
  if (!col) return { ok: false, code: "invalid" };
  col.adIds = col.adIds.filter((x) => x !== adId);
  col.updatedAt = today();
  return { ok: true };
}

// ===== Supabase (0005 + 0009). RLS: cada usuario solo ve/escribe lo suyo. =====

async function authed() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, userId: user?.id ?? null };
}

async function dbList(): Promise<Collection[]> {
  const { supabase, userId } = await authed();
  if (!userId) return [];
  const [cols, saved] = await Promise.all([
    supabase
      .from("collections")
      .select("id,name,created_at,updated_at")
      .order("created_at", { ascending: true }),
    supabase.from("saved_ads").select("collection_id,ad_id").not("collection_id", "is", null),
  ]);
  if (cols.error) throw new Error(`collections: ${cols.error.message}`);
  if (saved.error) throw new Error(`saved_ads: ${saved.error.message}`);
  return mapCollectionRows(
    (cols.data ?? []) as CollectionRow[],
    (saved.data ?? []) as SavedAdRow[],
  );
}

const isUniqueViolation = (code?: string) => code === "23505";
const isNumericId = (id: string) => /^\d+$/.test(id);

async function dbCreate(name: string): Promise<CollectionResult<{ id: string }>> {
  const trimmed = name.trim();
  if (trimmed.length < 1 || trimmed.length > COLLECTION_NAME_MAX) return { ok: false, code: "invalid" };
  const { supabase, userId } = await authed();
  if (!userId) return { ok: false, code: "invalid" };
  const { data, error } = await supabase
    .from("collections")
    .insert({ user_id: userId, name: trimmed })
    .select("id")
    .single();
  if (error) {
    if (isUniqueViolation(error.code)) return { ok: false, code: "name_taken" };
    throw new Error(`collections: ${error.message}`);
  }
  return { ok: true, id: String(data.id) };
}

async function dbRename(id: string, name: string): Promise<CollectionResult> {
  const trimmed = name.trim();
  if (trimmed.length < 1 || trimmed.length > COLLECTION_NAME_MAX) return { ok: false, code: "invalid" };
  const { supabase } = await authed();
  const { data, error } = await supabase
    .from("collections")
    .update({ name: trimmed })
    .eq("id", id)
    .select("id");
  if (error) {
    if (isUniqueViolation(error.code)) return { ok: false, code: "name_taken" };
    throw new Error(`collections: ${error.message}`);
  }
  return data?.length ? { ok: true } : { ok: false, code: "invalid" };
}

async function dbDelete(id: string): Promise<CollectionResult> {
  const { supabase } = await authed();
  // saved_ads.collection_id es ON DELETE SET NULL: borramos antes los guardados de esa colección.
  const del = await supabase.from("saved_ads").delete().eq("collection_id", id);
  if (del.error) throw new Error(`saved_ads: ${del.error.message}`);
  const { data, error } = await supabase.from("collections").delete().eq("id", id).select("id");
  if (error) throw new Error(`collections: ${error.message}`);
  return data?.length ? { ok: true } : { ok: false, code: "invalid" };
}

async function dbAdd(adId: string, collectionIds: string[]): Promise<CollectionResult> {
  if (!isNumericId(adId)) return { ok: false, code: "invalid" };
  const { supabase, userId } = await authed();
  if (!userId) return { ok: false, code: "invalid" };
  const all = await dbList();
  const ids = [...new Set(collectionIds)];
  const targets = all.filter((c) => ids.includes(c.id));
  if (targets.length !== ids.length) return { ok: false, code: "invalid" };
  // INTEGRATION(plan_limits.saved_ads_max): límite real por plan.
  if (targets.some((c) => !c.adIds.includes(adId) && c.adIds.length >= SAVED_ADS_MAX_PER_COLLECTION)) {
    return { ok: false, code: "quota_exceeded" };
  }
  const rows = targets
    .filter((c) => !c.adIds.includes(adId))
    .map((c) => ({ user_id: userId, collection_id: c.id, ad_id: Number(adId) }));
  if (!rows.length) return { ok: true };
  const { error } = await supabase.from("saved_ads").insert(rows);
  if (error && !isUniqueViolation(error.code)) throw new Error(`saved_ads: ${error.message}`);
  return { ok: true };
}

async function dbRemove(collectionId: string, adId: string): Promise<CollectionResult> {
  if (!isNumericId(adId)) return { ok: false, code: "invalid" };
  const { supabase } = await authed();
  const { error } = await supabase
    .from("saved_ads")
    .delete()
    .eq("collection_id", collectionId)
    .eq("ad_id", Number(adId));
  if (error) throw new Error(`saved_ads: ${error.message}`);
  return { ok: true };
}
