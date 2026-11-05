import type { Collection } from "@/types";

export type CollectionRow = {
  id: string;
  name: string;
  created_at: string;
  updated_at?: string | null;
};
export type SavedAdRow = { collection_id: string | null; ad_id: number | string };

/** Filas de `collections` + `saved_ads` → contrato `Collection` (solo name + adIds). */
export function mapCollectionRows(cols: CollectionRow[], saved: SavedAdRow[]): Collection[] {
  const byCol = new Map<string, string[]>();
  for (const s of saved) {
    if (!s.collection_id) continue;
    const list = byCol.get(s.collection_id) ?? [];
    const id = String(s.ad_id);
    if (!list.includes(id)) list.push(id);
    byCol.set(s.collection_id, list);
  }
  return cols.map((c) => ({
    id: c.id,
    name: c.name,
    adIds: byCol.get(c.id) ?? [],
    createdAt: c.created_at.slice(0, 10),
    updatedAt: (c.updated_at ?? c.created_at).slice(0, 10),
  }));
}
