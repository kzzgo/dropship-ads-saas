import { describe, expect, it } from "vitest";
import { mapCollectionRows } from "@/lib/data/collections-db";

describe("mapCollectionRows", () => {
  it("agrupa saved_ads por colección y deduplica", () => {
    const cols = mapCollectionRows(
      [
        { id: "c1", name: "Top", created_at: "2026-11-01T10:00:00Z", updated_at: "2026-11-03T10:00:00Z" },
        { id: "c2", name: "Vacía", created_at: "2026-11-02T10:00:00Z" },
      ],
      [
        { collection_id: "c1", ad_id: 42 },
        { collection_id: "c1", ad_id: "42" },
        { collection_id: "c1", ad_id: 7 },
        { collection_id: null, ad_id: 9 },
      ],
    );
    expect(cols).toEqual([
      { id: "c1", name: "Top", adIds: ["42", "7"], createdAt: "2026-11-01", updatedAt: "2026-11-03" },
      { id: "c2", name: "Vacía", adIds: [], createdAt: "2026-11-02", updatedAt: "2026-11-02" },
    ]);
  });
});
