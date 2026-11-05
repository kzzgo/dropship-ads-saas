/** Países del buscador: solo UE + UK. Defaults de búsqueda/worker: ES, GB, FR, DE, IT. */
export const DEFAULT_COUNTRIES = ["ES", "GB", "FR", "DE", "IT"] as const;

export type EuCountry = { code: string; name: string; flag: string };

export const EU_UK_COUNTRIES: EuCountry[] = [
  { code: "DE", name: "Alemania", flag: "🇩🇪" },
  { code: "AT", name: "Austria", flag: "🇦🇹" },
  { code: "BE", name: "Bélgica", flag: "🇧🇪" },
  { code: "BG", name: "Bulgaria", flag: "🇧🇬" },
  { code: "CY", name: "Chipre", flag: "🇨🇾" },
  { code: "HR", name: "Croacia", flag: "🇭🇷" },
  { code: "DK", name: "Dinamarca", flag: "🇩🇰" },
  { code: "SK", name: "Eslovaquia", flag: "🇸🇰" },
  { code: "SI", name: "Eslovenia", flag: "🇸🇮" },
  { code: "ES", name: "España", flag: "🇪🇸" },
  { code: "EE", name: "Estonia", flag: "🇪🇪" },
  { code: "FI", name: "Finlandia", flag: "🇫🇮" },
  { code: "FR", name: "Francia", flag: "🇫🇷" },
  { code: "GR", name: "Grecia", flag: "🇬🇷" },
  { code: "HU", name: "Hungría", flag: "🇭🇺" },
  { code: "IE", name: "Irlanda", flag: "🇮🇪" },
  { code: "IT", name: "Italia", flag: "🇮🇹" },
  { code: "LV", name: "Letonia", flag: "🇱🇻" },
  { code: "LT", name: "Lituania", flag: "🇱🇹" },
  { code: "LU", name: "Luxemburgo", flag: "🇱🇺" },
  { code: "MT", name: "Malta", flag: "🇲🇹" },
  { code: "NL", name: "Países Bajos", flag: "🇳🇱" },
  { code: "PL", name: "Polonia", flag: "🇵🇱" },
  { code: "PT", name: "Portugal", flag: "🇵🇹" },
  { code: "GB", name: "Reino Unido", flag: "🇬🇧" },
  { code: "CZ", name: "Chequia", flag: "🇨🇿" },
  { code: "RO", name: "Rumanía", flag: "🇷🇴" },
  { code: "SE", name: "Suecia", flag: "🇸🇪" },
];

const BY_CODE = new Map(EU_UK_COUNTRIES.map((c) => [c.code, c]));

export function isEuUkCountry(code: string): boolean {
  return BY_CODE.has(code);
}

export function countryName(code: string): string {
  return BY_CODE.get(code)?.name ?? code;
}

export function countryFlag(code: string): string {
  return BY_CODE.get(code)?.flag ?? "🏳️";
}
