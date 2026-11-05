"use client";

import { HelpCircle, Menu } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { AccountSummary } from "@/lib/data/account";

export function AppTopbar({
  account,
  actions,
}: {
  account: AccountSummary;
  actions?: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  // El menú móvil guarda la ruta en la que se abrió: al navegar deja de coincidir y se cierra.
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const menuOpen = openedAt === pathname;

  function onSearch(value: string) {
    const params = new URLSearchParams(
      pathname.startsWith("/ads") ? searchParams.toString() : "",
    );
    if (value) params.set("q", value);
    else params.delete("q");
    params.delete("page");
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/ads?${qs}` : "/ads");
    });
  }

  return (
    <header className="flex h-14 shrink-0 items-center gap-4 border-b bg-background px-4 md:px-6">
      <Sheet open={menuOpen} onOpenChange={(o) => setOpenedAt(o ? pathname : null)}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="md:hidden" aria-label="Abrir menú">
            <Menu className="size-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-60 gap-0 border-0 bg-sidebar p-0" showCloseButton={false}>
          <SheetTitle className="sr-only">Menú</SheetTitle>
          <SheetDescription className="sr-only">Navegación principal</SheetDescription>
          <AppSidebar account={account} className="w-full" />
        </SheetContent>
      </Sheet>

      <SearchInput
        key={searchParams.get("q") ?? ""}
        variant="filled"
        defaultValue={searchParams.get("q") ?? ""}
        placeholder="Buscar anuncios, anunciantes…"
        aria-label="Buscar anuncios"
        onSearch={onSearch}
        onClear={() => {
          if (searchParams.get("q")) onSearch("");
        }}
        className="mx-auto w-full max-w-[400px]"
      />

      <div className="ml-auto flex items-center gap-2">
        {actions}
        <Button variant="ghost" size="icon" aria-label="Ayuda">
          <HelpCircle className="size-[18px]" />
        </Button>
      </div>
    </header>
  );
}
