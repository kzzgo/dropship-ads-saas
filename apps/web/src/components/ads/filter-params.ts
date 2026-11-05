/** Helpers de query params compartidos por el panel de filtros y los chips. */
export function csv(value: string | null | undefined): string[] {
  return (value ?? "").split(",").map((x) => x.trim()).filter(Boolean);
}
