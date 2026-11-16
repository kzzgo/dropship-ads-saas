import { TextReveal } from "@/components/amicro/text-reveal";
import { Rise } from "./rise";

/**
 * Scaffold de sección (grid de 12 columnas): texto en 4 columnas, visual en 8 (layout asimétrico),
 * separador horizontal fino arriba. Label en mayúscula pequeña, titular editorial ligero, texto y enlace.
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
      <div className="mx-auto grid w-(--ws-frame) gap-x-8 gap-y-12 pt-14 pb-14 md:pt-[2.6rem] md:pb-[3.125rem] lg:grid-cols-12">
        <div className="lg:col-span-4 lg:pr-6">
          <Rise y={16}>
            <span className="text-[0.6875rem] tracking-[0.22em] text-muted-foreground uppercase">{label}</span>
          </Rise>
          <TextReveal
            lines={lines}
            className="mt-6 text-[clamp(2.25rem,4.4vw,3.9rem)] leading-[1.02] font-light tracking-[-0.04em]"
          />
          <Rise delay={0.15} className="mt-6 max-w-[22rem] text-[1rem] leading-[1.6] text-muted-foreground">
            {body}
          </Rise>
          {link ? <Rise delay={0.25}>{link}</Rise> : null}
        </div>
        <div className="min-w-0 lg:col-span-8">{children}</div>
      </div>
    </section>
  );
}

/** Etiqueta inequívoca de datos de demostración. */
export function SampleTag({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center border border-border px-1.5 py-0.5 text-[0.625rem] tracking-[0.16em] text-muted-foreground uppercase ${className}`}>
      Example data
    </span>
  );
}
