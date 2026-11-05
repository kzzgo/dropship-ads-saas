/** Planes que /login acepta en ?plan= (hoy solo la lista de espera de la landing). */
export const SIGNUP_PLANS = ["waitlist"] as const;
export type SignupPlan = (typeof SIGNUP_PLANS)[number];

export function parseSignupPlan(v: string | null | undefined): SignupPlan | null {
  return SIGNUP_PLANS.find((p) => p === v) ?? null;
}

/** URL de /auth/callback que conserva el plan (y `next`) para magic link y Google. */
export function authCallbackUrl(
  origin: string,
  opts: { plan?: SignupPlan | null; next?: string | null } = {},
): string {
  const url = new URL("/auth/callback", origin);
  if (opts.plan) url.searchParams.set("plan", opts.plan);
  if (opts.next) url.searchParams.set("next", opts.next);
  return url.toString();
}
