import { describe, expect, it } from "vitest";
import { authCallbackUrl, parseSignupPlan } from "@/lib/signup-plan";

describe("signup plan", () => {
  it("solo acepta planes conocidos", () => {
    expect(parseSignupPlan("waitlist")).toBe("waitlist");
    expect(parseSignupPlan("pro")).toBeNull();
    expect(parseSignupPlan(null)).toBeNull();
  });
  it("conserva plan y next en el callback", () => {
    expect(authCallbackUrl("https://app.test", { plan: "waitlist", next: "/ads" })).toBe(
      "https://app.test/auth/callback?plan=waitlist&next=%2Fads",
    );
    expect(authCallbackUrl("https://app.test")).toBe("https://app.test/auth/callback");
  });
});
