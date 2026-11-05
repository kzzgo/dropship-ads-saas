import { notFound } from "next/navigation";
import { DesignDemo } from "./design-demo";

const SWATCHES = [
  "bg-primary",
  "bg-brand-lime",
  "bg-brand-subtle",
  "bg-inverse",
  "bg-canvas",
  "bg-sidebar",
  "bg-success",
  "bg-danger",
  "bg-warning",
  "bg-info",
  "bg-platform-facebook",
  "bg-platform-instagram",
];

const TYPE_SCALE = [
  "text-2xs",
  "text-xs",
  "text-sm",
  "text-base",
  "text-md",
  "text-lg",
  "text-xl",
  "text-2xl",
  "text-3xl",
  "text-4xl",
];

export default function DesignPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className="mx-auto max-w-5xl space-y-10 p-8">
      <h1 className="text-3xl font-semibold tracking-tight">Design tokens</h1>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Colores</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SWATCHES.map((cls) => (
            <div key={cls} className="space-y-1.5">
              <div className={`h-14 rounded-lg shadow-card ${cls}`} />
              <p className="text-xs text-muted-foreground">{cls}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Tipografía</h2>
        {TYPE_SCALE.map((cls) => (
          <p key={cls} className={cls}>
            {cls} — Encuentra los anuncios que están ganando
          </p>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Gradientes y sombras</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="h-14 rounded-lg bg-brand-gradient" />
          <div className="h-14 rounded-lg bg-logo-gradient" />
          <div className="grid h-14 place-items-center rounded-xl bg-background text-xs shadow-card">
            shadow-card
          </div>
          <div className="grid h-14 place-items-center rounded-xl bg-background text-xs shadow-pop">
            shadow-pop
          </div>
        </div>
      </section>

      <DesignDemo />
    </main>
  );
}
