"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bookmark,
  CreditCard,
  KeyRound,
  LayoutGrid,
  Package,
  ShoppingBag,
  Sparkles,
  Store,
} from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";

const NAV = [
  { href: "/ads", label: "Ads", icon: LayoutGrid },
  { href: "/products", label: "Productos", icon: Package },
  { href: "/collections", label: "Colecciones", icon: Bookmark },
  { href: "/shopify", label: "Shopify", icon: ShoppingBag },
  { href: "/generator", label: "Generador IA", icon: Sparkles },
  { href: "/billing", label: "Billing", icon: CreditCard },
  { href: "/settings/keys", label: "API keys", icon: KeyRound },
] as const;

export function AppSidebar({ className }: { className?: string }) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "flex h-full w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground",
        className,
      )}
    >
      <div className="flex h-14 items-center px-4">
        <Logo />
      </div>
      <Separator />
      <nav className="flex flex-1 flex-col gap-1 p-3">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active =
            pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                  : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
              )}
            >
              <Icon className="size-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="p-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-2 rounded-lg border border-dashed border-border px-3 py-2">
          <Store className="size-3.5" />
          MVP · datos mock
        </div>
      </div>
    </aside>
  );
}
