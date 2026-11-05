import {
  Bookmark,
  CreditCard,
  Megaphone,
  Package,
  Settings,
  ShoppingBag,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: "new" | "soon";
  disabled?: boolean;
};

export const NAV_SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: "Descubrir",
    items: [
      { href: "/ads", label: "Anuncios", icon: Megaphone },
      { href: "/products", label: "Productos", icon: Package, badge: "soon", disabled: true },
    ],
  },
  {
    title: "Mi espacio",
    items: [
      { href: "/collections", label: "Colecciones", icon: Bookmark },
      { href: "/generator", label: "Generador IA", icon: Sparkles, badge: "new" },
    ],
  },
  {
    title: "Tienda",
    items: [{ href: "/shopify", label: "Shopify", icon: ShoppingBag }],
  },
];

export const NAV_FOOTER: NavItem[] = [
  { href: "/billing", label: "Planes", icon: CreditCard },
  { href: "/settings/keys", label: "Ajustes", icon: Settings },
];
