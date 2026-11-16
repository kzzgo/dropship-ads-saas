import { BRAND_SUPPORT_EMAIL } from "@/lib/brand";

/** Holding honesto: no hay texto legal vigente todavía. */
export function LegalHolding({ title }: { title: string }) {
  return (
    <main className="mx-auto w-(--ws-frame) py-[clamp(5rem,12vw,10rem)]">
      <h1 className="text-[clamp(2.5rem,6vw,5rem)] leading-[1] font-light tracking-[-0.045em]">{title}</h1>
      <p className="mt-8 max-w-[32rem] text-[#929292]">
        The legal text for this page will be published here. Questions in the meantime:{" "}
        <a className="text-[#F5F5F5] underline underline-offset-4" href={`mailto:${BRAND_SUPPORT_EMAIL}`}>{BRAND_SUPPORT_EMAIL}</a>.
      </p>
    </main>
  );
}
