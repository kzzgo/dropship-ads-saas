"use server";

import { revalidatePath } from "next/cache";
import {
  addAdToCollections,
  createCollection,
  deleteCollection,
  removeAdFromCollection,
  renameCollection,
  type CollectionErrorCode,
} from "@/lib/data";

export type ActionResult<T = object> =
  | ({ ok: true } & T)
  | { ok: false; code: CollectionErrorCode };

function refresh() {
  revalidatePath("/collections");
  revalidatePath("/collections/[id]", "page");
  revalidatePath("/ads");
  revalidatePath("/ads/[id]", "page");
}

export async function createCollectionAction(
  name: string,
): Promise<ActionResult<{ id: string }>> {
  const res = await createCollection(String(name ?? ""));
  if (res.ok) refresh();
  return res;
}

export async function renameCollectionAction(id: string, name: string): Promise<ActionResult> {
  const res = await renameCollection(String(id), String(name ?? ""));
  if (res.ok) refresh();
  return res;
}

export async function deleteCollectionAction(id: string): Promise<ActionResult> {
  const res = await deleteCollection(String(id));
  if (res.ok) refresh();
  return res;
}

/** Deja el ad exactamente en `collectionIds`: añade las nuevas y quita las desmarcadas. */
export async function saveAdToCollectionsAction(
  adId: string,
  collectionIds: string[],
  removeFrom: string[] = [],
): Promise<ActionResult> {
  const res = await addAdToCollections(adId, collectionIds);
  if (!res.ok) return res;
  for (const id of removeFrom) await removeAdFromCollection(id, adId);
  refresh();
  return { ok: true };
}

export async function addAdToCollectionAction(
  collectionId: string,
  adId: string,
): Promise<ActionResult> {
  const res = await addAdToCollections(adId, [collectionId]);
  if (res.ok) refresh();
  return res;
}

export async function removeAdFromCollectionAction(
  collectionId: string,
  adId: string,
): Promise<ActionResult> {
  const res = await removeAdFromCollection(collectionId, adId);
  if (res.ok) refresh();
  return res;
}
