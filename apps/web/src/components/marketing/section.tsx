import { TextReveal } from "@/components/amicro/text-reveal";
import { Rise } from "./rise";

/**
 * Scaffold de sección (referencia a 1440): texto a la izquierda (~459 px), visual a la derecha (~830 px),
 * alineados al centro vertical; separador fino de ancho completo arriba. Label en versales pequeñas,
 * titular editorial ligero, párrafo y enlace.
 */
export function Section({
  id,
  label,
  lines,
  body,
  link,
  children,
}: {
  id: string;
  label: string;
  lines: string[];
  body: React.ReactNode;
  link?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-16 border-t border-border">
      <div className="mx-auto grid w-(--ws-frame) items-center gap-x-10 gap-y-10 py-14 lg:grid-cols-[minmax(0,459fr)_minmax(0,826fr)] lg:py-[38px]">
        <div>
          <Rise y={16}>
            <span className="text-[0.75rem] tracking-[0.24em] text-muted-foreground uppercase">{label}</span>
          </Rise>
          <TextReveal
            lines={lines}
            className="mt-5 text-[clamp(2.5rem,5.1vw,4.55rem)] leading-[0.98] font-light tracking-[-0.045em] lg:w-[calc(100%+2.5rem)] lg:whitespace-nowrap"
          />
          <Rise delay={0.15} className="mt-7 text-[1.25rem] leading-[1.35] font-normal text-[#9a9a9a] lg:whitespace-nowrap">
            {body}
          </Rise>
          {link ? <Rise delay={0.25}>{link}</Rise> : null}
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}

/** Nota discreta bajo cada dashboard/mockup (sustituye a la insignia dentro de la UI). */
export function Illustrative() {
  return <p className="mt-2.5 text-[0.6875rem] leading-none text-[#8a8a8a]">Illustrative data</p>;
}
