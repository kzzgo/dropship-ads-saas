/** Mocks si falta env de Supabase o NEXT_PUBLIC_USE_MOCKS=true. */
export function shouldUseMocks(): boolean {
  return (
    process.env.NEXT_PUBLIC_USE_MOCKS === "true" ||
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
