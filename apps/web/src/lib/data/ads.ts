import { ads as mockAds } from "@/lib/mocks";
import type { Ad, AdFilters, PaginatedResult } from "@/types";

/** Tomorrow: query Supabase with RLS. Today: filter mocks. */
export async function listAds(
  filters: AdFilters = {},
): Promise<PaginatedResult<Ad>> {
  await Promise.resolve();
  let items = [...mockAds];

  const q = filters.q?.trim().toLowerCase();
  if (q) {
    items = items.filter(
      (a) =>
        a.headline.toLowerCase().includes(q) ||
        a.primaryText.toLowerCase().includes(q) ||
        a.pageName.toLowerCase().includes(q),
    );
  }
  if (filters.country && filters.country !== "all") {
    items = items.filter((a) => a.country === filters.country);
  }
  const platform = filters.platform;
  if (platform && platform !== "all") {
    items = items.filter((a) => a.platforms.includes(platform));
  }
  if (filters.format && filters.format !== "all") {
    items = items.filter((a) => a.format === filters.format);
  }
  if (filters.niche && filters.niche !== "all") {
    items = items.filter((a) => a.niche === filters.niche);
  }
  if (filters.cta && filters.cta !== "all") {
    items = items.filter((a) => a.cta === filters.cta);
  }
  if (typeof filters.daysMin === "number") {
    items = items.filter((a) => a.daysActive >= filters.daysMin!);
  }
  if (typeof filters.daysMax === "number") {
    items = items.filter((a) => a.daysActive <= filters.daysMax!);
  }
  if (filters.dateFrom) {
    items = items.filter((a) => a.firstSeenAt >= filters.dateFrom!);
  }
  if (filters.dateTo) {
    items = items.filter((a) => a.firstSeenAt <= filters.dateTo!);
  }

  const sort = filters.sort ?? "days_active";
  items.sort((a, b) => {
    if (sort === "engagement") return b.engagementScore - a.engagementScore;
    if (sort === "recent") return b.lastSeenAt.localeCompare(a.lastSeenAt);
    return b.daysActive - a.daysActive;
  });

  const page = Math.max(1, filters.page ?? 1);
  const pageSize = filters.pageSize ?? 12;
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const start = (page - 1) * pageSize;

  return {
    items: items.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    pageCount,
  };
}

export async function getAdById(id: string): Promise<Ad | null> {
  await Promise.resolve();
  return mockAds.find((a) => a.id === id) ?? null;
}

export async function listAdsByAdvertiser(
  advertiserId: string,
  excludeAdId?: string,
): Promise<Ad[]> {
  await Promise.resolve();
  return mockAds.filter(
    (a) => a.advertiserId === advertiserId && a.id !== excludeAdId,
  );
}
