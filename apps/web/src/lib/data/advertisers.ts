import { advertisers as mockAdvertisers } from "@/lib/mocks";
import type { Advertiser } from "@/types";

export async function listAdvertisers(): Promise<Advertiser[]> {
  await Promise.resolve();
  return mockAdvertisers;
}

export async function getAdvertiserById(
  id: string,
): Promise<Advertiser | null> {
  await Promise.resolve();
  return mockAdvertisers.find((a) => a.id === id) ?? null;
}
