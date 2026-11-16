import Link from "next/link";
import { BRAND_NAME, BRAND_SUPPORT_EMAIL } from "@/lib/brand";

const YEAR = 2026; // fijo: new Date() rompe el prerender (Next 16)
const link = "transition-colors duration-200 hover:text-[#F5F5F5]";

/** Footer mínimo de marketing (landing y páginas legales): separador fino, texto pequeño, sin lima. */
export function SiteFooter() {
  return (
    <footer className="border-t border-[rgba(255,255,255,0.12)] text-[0.75rem] font-light text-[#929292]">
      <div className="mx-auto flex w-(--ws-frame) flex-wrap items-baseline justify-between gap-x-8 gap-y-3 py-6">
        <p>© {YEAR} {BRAND_NAME}</p>
        <nav aria-label="Footer" className="flex gap-6">
          <Link className={link} href="/privacy">Privacy</Link>
          <Link className={link} href="/terms">Terms</Link>
          <a className={link} href={`mailto:${BRAND_SUPPORT_EMAIL}`}>Support</a>
        </nav>
      </div>
    </footer>
  );
}
