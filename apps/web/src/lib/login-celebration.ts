import { safeNextPath } from "@/lib/password-login";

export const CELEBRATE_KEY = "ws:login-celebrate";
export const WELCOME_PARAM = "welcome";

type StorageLike = Pick<Storage, "getItem" | "removeItem">;

/**
 * Lee el flag de "celebrar login" (sessionStorage o ?welcome=1), lo limpia y
 * devuelve si hay que celebrar. Una segunda llamada devuelve false.
 * `cleanedSearch` es la query sin `welcome` (null si no había nada que quitar).
 */
export function consumeLoginCelebration(
  storage: StorageLike | null,
  search: string,
): { celebrate: boolean; cleanedSearch: string | null } {
  let celebrate = false;
  try {
    if (storage?.getItem(CELEBRATE_KEY) === "1") celebrate = true;
    storage?.removeItem(CELEBRATE_KEY);
  } catch {
    // sessionStorage no disponible (modo privado estricto): solo query
  }

  const params = new URLSearchParams(search);
  let cleanedSearch: string | null = null;
  if (params.has(WELCOME_PARAM)) {
    if (params.get(WELCOME_PARAM) === "1") celebrate = true;
    params.delete(WELCOME_PARAM);
    const rest = params.toString();
    cleanedSearch = rest ? `?${rest}` : "";
  }
  return { celebrate, cleanedSearch };
}

/** Redirect final de /auth/callback: respeta `next` y añade `welcome=1`. */
export function welcomeRedirectUrl(origin: string, next: string | null): string {
  const url = new URL(safeNextPath(next), origin);
  if (url.origin !== origin) return welcomeRedirectUrl(origin, null);
  url.searchParams.set(WELCOME_PARAM, "1");
  return url.toString();
}
