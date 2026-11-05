const LOCALE = "es-ES";

const MONTHS = [
  "ene", "feb", "mar", "abr", "may", "jun",
  "jul", "ago", "sep", "oct", "nov", "dic",
];

const DAY_MS = 86_400_000;

/** 1234 → "1,2 mil", 3_400_000 → "3,4 M". */
export function formatCompact(n: number): string {
  return new Intl.NumberFormat(LOCALE, {
    notation: "compact",
    compactDisplay: "short",
    maximumFractionDigits: 1,
  }).format(n);
}

/** 1279 → "1.279" (el separador de miles se fuerza: es-ES lo omite en 4 cifras). */
export function formatNumber(n: number): string {
  return new Intl.NumberFormat(LOCALE, { useGrouping: "always" }).format(n);
}

export function formatCurrency(n: number, currency = "EUR"): string {
  return new Intl.NumberFormat(LOCALE, { style: "currency", currency }).format(n);
}

/** 12 → "12 %" (recibe el porcentaje ya expresado en 0–100). */
export function formatPercent(n: number): string {
  return `${new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 }).format(n)} %`;
}

function parseDate(d: string | Date): Date {
  return d instanceof Date ? d : new Date(d);
}

/** "2026-01-24" → "24 ene 2026" (en UTC para evitar desfases de zona horaria). */
export function formatDate(iso: string | Date): string {
  const d = parseDate(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

function sameUtcDay(a: Date, b: Date): boolean {
  return (
    a.getUTCFullYear() === b.getUTCFullYear() &&
    a.getUTCMonth() === b.getUTCMonth() &&
    a.getUTCDate() === b.getUTCDate()
  );
}

/** "24 ene 2026 – Hoy" si `to` es el día de `today`. */
export function formatDateRange(
  from: string | Date,
  to: string | Date,
  today: Date = new Date(),
): string {
  const end = parseDate(to);
  const endLabel = sameUtcDay(end, today) ? "Hoy" : formatDate(end);
  return `${formatDate(from)} – ${endLabel}`;
}

/** Días naturales entre dos fechas (valor absoluto, truncado en UTC). */
export function daysBetween(a: string | Date, b: string | Date): number {
  const da = parseDate(a);
  const db = parseDate(b);
  const ua = Date.UTC(da.getUTCFullYear(), da.getUTCMonth(), da.getUTCDate());
  const ub = Date.UTC(db.getUTCFullYear(), db.getUTCMonth(), db.getUTCDate());
  return Math.abs(Math.round((ub - ua) / DAY_MS));
}
