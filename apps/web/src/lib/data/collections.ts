import { collections as mockCollections } from "@/lib/mocks";
import type { Collection } from "@/types";

export async function listCollections(): Promise<Collection[]> {
  await Promise.resolve();
  return mockCollections;
}

export async function getCollectionById(
  id: string,
): Promise<Collection | null> {
  await Promise.resolve();
  return mockCollections.find((c) => c.id === id) ?? null;
}
