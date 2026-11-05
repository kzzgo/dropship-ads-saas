import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { BRAND_NAME } from "@/lib/brand";

const BULLETS = [
  "Anuncios de Meta en UE y UK con score 0–100",
  "Guarda en colecciones",
  "Genera variantes con IA",
];

function DefaultAside() {
  return (
    <>
      <div className="space-y-8">
        <h2 className="text-4xl font-semibold tracking-tight">
          Encuentra los anuncios que están{" "}
          <span className="text-brand-lime">ganando</span>
        </h2>
        <ul className="space-y-3 text-base">
          {BULLETS.map((b) => (
            <li key={b} className="flex items-center gap-2">
              <Check className="size-4 shrink-0 text-brand-lime" aria-hidden />
              {b}
            </li>
          ))}
        </ul>
      </div>
      <div
        className="mx-auto w-64 rotate-[-3deg] rounded-xl bg-card p-3 text-card-foreground shadow-pop"
        aria-hidden
      >
        <div className="mb-2 flex items-center gap-2">
          <span className="size-6 rounded-full bg-muted" />
          <span className="text-xs font-medium">{BRAND_NAME} · Meta</span>
          <span className="ml-auto rounded-full bg-brand-lime px-2 py-0.5 text-xs font-semibold text-brand-lime-foreground">
            92
          </span>
        </div>
        <div className="mb-2 h-32 rounded-lg bg-muted" />
        <div className="mb-1 h-2 w-3/4 rounded bg-muted" />
        <div className="h-2 w-1/2 rounded bg-muted" />
      </div>
    </>
  );
}

export function AuthShell({
  children,
  aside,
}: {
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="grid min-h-dvh bg-background lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 lg:px-16">
        <Logo variant="light" href="/login" />
        <div className="mx-auto my-auto w-full max-w-[400px] py-8">
          {children}
        </div>
      </div>
      <aside className="m-2 hidden flex-col justify-between overflow-hidden rounded-2xl bg-sidebar p-12 text-sidebar-foreground lg:flex">
        {aside ?? <DefaultAside />}
      </aside>
    </div>
  );
}
