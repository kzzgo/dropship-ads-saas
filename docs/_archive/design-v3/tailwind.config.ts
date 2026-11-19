import type { Config } from "tailwindcss";
import { fontFamily } from "tailwindcss/defaultTheme";

/**
 * Tailwind v3 (shadcn/ui "new-york"). Todos los colores salen de tokens.css.
 * Tailwind v4: ver README §10 (bloque @theme inline equivalente).
 * Fuentes: cargar con next/font → variables --font-geist-sans / --font-geist-mono.
 */
const hsl = (v: string) => `hsl(var(--${v}) / <alpha-value>)`;
// Tokens que ya llevan alfa en la variable (hairlines blancas del brief v3): sin <alpha-value>.
const hslA = (v: string) => `hsl(var(--${v}))`;

const config: Config = {
  darkMode: ["class"], // sin uso: dark es :root (no se añade clase .dark)
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: "1.5rem", screens: { "2xl": "1440px" } },
    extend: {
      colors: {
        border: hslA("border"),
        input: hslA("input"),
        ring: hsl("ring"),
        background: hsl("background"),
        foreground: hsl("foreground"),
        canvas: hsl("canvas"),
        primary: { DEFAULT: hsl("primary"), foreground: hsl("primary-foreground") },
        secondary: { DEFAULT: hsl("secondary"), foreground: hsl("secondary-foreground") },
        destructive: { DEFAULT: hsl("destructive"), foreground: hsl("destructive-foreground") },
        muted: { DEFAULT: hsl("muted"), foreground: hsl("muted-foreground") },
        accent: { DEFAULT: hsl("accent"), foreground: hsl("accent-foreground") },
        popover: { DEFAULT: hsl("popover"), foreground: hsl("popover-foreground") },
        card: { DEFAULT: hsl("card"), foreground: hsl("card-foreground") },
        inverse: { DEFAULT: hsl("inverse"), foreground: hsl("inverse-foreground") },
        action: {
          face: hsl("action-face"), mid: hsl("action-mid"), highlight: hsl("action-highlight"),
          foreground: hsl("action-foreground"), border: hslA("action-border"), glow: hslA("action-glow"),
        },
        "border-strong": hslA("border-strong"),
        "ink-secondary": hsl("ink-secondary"),
        brand: {
          DEFAULT: hsl("brand"),
          foreground: hsl("brand-foreground"),
          hover: hsl("brand-hover"),
          lime: hsl("brand-lime"),
          "lime-foreground": hsl("brand-lime-foreground"),
          bright: hsl("brand-bright"),
          neon: hsl("brand-neon"),
          soft: hsl("brand-soft"),
          subtle: hsl("brand-subtle"),
        },
        success: { DEFAULT: hsl("success"), foreground: hsl("success-foreground"), subtle: hsl("success-subtle"), strong: hsl("success-strong") },
        danger: { DEFAULT: hsl("danger"), subtle: hsl("danger-subtle") },
        warning: { DEFAULT: hsl("warning"), subtle: hsl("warning-subtle") },
        info: { DEFAULT: hsl("info"), subtle: hsl("info-subtle") },
        promo: hsl("promo"),
        platform: {
          meta: hsl("platform-meta"),
          "tiktok-red": hsl("platform-tiktok-red"),
          "tiktok-cyan": hsl("platform-tiktok-cyan"),
          google: hsl("platform-google"),
          shopify: hsl("platform-shopify"),
          pinterest: hsl("platform-pinterest"),
        },
        chart: {
          1: hsl("chart-1"), 2: hsl("chart-2"), 3: hsl("chart-3"), 4: hsl("chart-4"), 5: hsl("chart-5"),
          up: hsl("chart-up"), down: hsl("chart-down"),
        },
        sidebar: {
          DEFAULT: hsl("sidebar-background"),
          foreground: hsl("sidebar-foreground"),
          muted: hsl("sidebar-muted-foreground"),
          primary: hsl("sidebar-primary"),
          "primary-foreground": hsl("sidebar-primary-foreground"),
          accent: hsl("sidebar-accent"),
          "accent-foreground": hsl("sidebar-accent-foreground"),
          border: "hsl(var(--sidebar-border))",
          ring: hsl("sidebar-ring"),
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "Geist", ...fontFamily.sans],
        display: ["var(--font-geist-sans)", "Geist", "Satoshi", ...fontFamily.sans],
        mono: ["var(--font-geist-mono)", "Geist Mono", ...fontFamily.mono],
      },
      fontSize: {
        // [nombre]: [size, { lineHeight, fontWeight? }]  — escala de app densa (13px base)
        "2xs": ["0.6875rem", { lineHeight: "1rem" }],      // 11px — badges, meta
        xs: ["0.75rem", { lineHeight: "1rem" }],           // 12px — labels tabla, chips
        sm: ["0.8125rem", { lineHeight: "1.25rem" }],      // 13px — cuerpo app (default)
        base: ["0.875rem", { lineHeight: "1.375rem" }],    // 14px — inputs, botones md
        md: ["1rem", { lineHeight: "1.5rem" }],            // 16px
        lg: ["1.125rem", { lineHeight: "1.625rem" }],      // 18px — títulos card
        xl: ["1.25rem", { lineHeight: "1.75rem" }],        // 20px — título drawer
        "2xl": ["1.5rem", { lineHeight: "2rem", letterSpacing: "-0.01em" }],     // 24px — título página
        "3xl": ["1.875rem", { lineHeight: "2.25rem", letterSpacing: "-0.015em" }], // 30px — KPI grande
        "4xl": ["2.375rem", { lineHeight: "1.1", letterSpacing: "-0.02em" }],     // 38px — h1 auth/pricing [V] web mobile
      },
      borderRadius: {
        "3xl": "1.5rem",                       // [V] radius-3xl
        "2xl": "1rem",                         // [V] radius-2xl — panel contenido, modales
        xl: "0.75rem",                         // [V] radius-xl — ad card, store card
        lg: "var(--radius)",                   // 8px [V] — botones, inputs
        md: "calc(var(--radius) - 2px)",       // 6px
        sm: "calc(var(--radius) - 4px)",       // 4px
        pill: "999px",                         // [V] chips y tabs-pill (web usa 999em)
      },
      boxShadow: {
        xs: "var(--shadow-xs)",
        card: "var(--shadow-card)",
        pop: "var(--shadow-pop)",
        "glow-brand": "var(--shadow-glow-brand)",
        "glow-white": "var(--shadow-glow-white)",
        action: "var(--shadow-action)",
        "action-hover": "var(--shadow-action-hover)",
      },
      spacing: {
        sidebar: "var(--sidebar-width)",
        "sidebar-collapsed": "var(--sidebar-width-collapsed)",
        topbar: "var(--topbar-height)",
        inset: "var(--content-inset)",
      },
      backgroundImage: {
        action: "var(--action)",
        "brand-gradient": "linear-gradient(90deg, hsl(var(--brand-gradient-from)), hsl(var(--brand-gradient-to)))",
        "logo-gradient": "linear-gradient(180deg, hsl(var(--brand-gradient-from)), hsl(var(--brand-gradient-to)))",
        "chart-fill": "linear-gradient(180deg, hsl(var(--chart-1) / 0.25), hsl(var(--chart-1) / 0))",
      },
      keyframes: {
        "accordion-down": { from: { height: "0" }, to: { height: "var(--radix-accordion-content-height)" } },
        "accordion-up": { from: { height: "var(--radix-accordion-content-height)" }, to: { height: "0" } },
        shimmer: { "100%": { transform: "translateX(100%)" } },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        shimmer: "shimmer 1.4s infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
