import { describe, expect, it, vi } from "vitest";

const update = vi.fn(() => ({ eq: async () => ({ error: null }) }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { getUser: async () => ({ data: { user: { id: "u1" } }, error: null }) },
    from: () => ({ update }),
  }),
}));
const listUserProviderKeys = vi.fn(async () => []);
vi.mock("@/lib/user-keys", () => ({ listUserProviderKeys }));

describe("POST /api/onboarding/complete (keys opcionales)", () => {
  it("marca onboarded_at sin keys guardadas", async () => {
    const { POST } = await import("@/app/api/onboarding/complete/route");
    const res = await POST();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(update).toHaveBeenCalledOnce();
    expect(listUserProviderKeys).not.toHaveBeenCalled();
  });
});
