/** Un único listener de scroll/resize (pasivo) + un rAF que reparte a todos los suscriptores. */
type Fn = (vh: number) => void;

const subs = new Set<Fn>();
let raf = 0;
let bound = false;

function run() {
  raf = 0;
  const vh = window.innerHeight;
  subs.forEach((f) => f(vh));
}
function request() {
  if (!raf) raf = requestAnimationFrame(run);
}

export function subscribeScroll(fn: Fn): () => void {
  subs.add(fn);
  if (!bound) {
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request, { passive: true });
    bound = true;
  }
  request();
  return () => {
    subs.delete(fn);
    if (!subs.size && bound) {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      cancelAnimationFrame(raf);
      raf = 0;
      bound = false;
    }
  };
}

export function motionAllowed(): boolean {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const forced = new URLSearchParams(window.location.search).get("reveal") === "1";
  return !reduced && !forced;
}
