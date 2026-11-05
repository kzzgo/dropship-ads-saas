"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronsUpDown, CreditCard, LogOut, Settings, User } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { NAV_FOOTER, NAV_SECTIONS, type NavItem } from "@/components/layout/nav-config";
import { PlanUsageCard } from "@/components/layout/plan-usage-card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import type { AccountSummary } from "@/lib/data/account";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const { href, label, icon: Icon, badge, disabled } = item;
  const active = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : undefined}
      className={cn(
        "flex h-9 items-center gap-2.5 rounded-lg px-2 text-sm font-medium text-sidebar-foreground/80 outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring",
        active && "bg-sidebar-accent text-sidebar-foreground",
        disabled && "pointer-events-none opacity-50",
      )}
    >
      <Icon className="size-[18px] shrink-0" aria-hidden />
      <span className="flex-1 truncate">{label}</span>
      {badge === "new" ? (
        <Badge variant="brand" size="sm">
          Nuevo
        </Badge>
      ) : null}
      {badge === "soon" ? (
        <Badge variant="soon" size="sm">
          Pronto
        </Badge>
      ) : null}
    </Link>
  );
}

function initialsOf(name: string) {
  return name.trim().slice(0, 2).toUpperCase() || "AR";
}

export function AppSidebar({
  account,
  className,
}: {
  account: AccountSummary;
  className?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function onSignOut() {
    await createClient().auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <aside
      className={cn(
        "flex h-full w-60 shrink-0 flex-col bg-sidebar px-3 py-4 text-sidebar-foreground",
        className,
      )}
    >
      <div className="mb-2 flex h-10 items-center px-1">
        <Logo variant="dark" />
      </div>

      <nav aria-label="Principal" className="flex-1 overflow-y-auto">
        {NAV_SECTIONS.map((section) => (
          <div key={section.title}>
            <p className="px-2 pt-4 pb-1 text-xs font-medium text-sidebar-muted-foreground">
              {section.title}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => (
                <NavLink key={item.href} item={item} pathname={pathname} />
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="mt-auto space-y-2 pt-4">
        <PlanUsageCard account={account} />
        <div className="space-y-0.5">
          {NAV_FOOTER.map((item) => (
            <NavLink key={item.href} item={item} pathname={pathname} />
          ))}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex h-12 w-full items-center gap-2.5 rounded-lg px-2 text-left outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring"
            >
              <Avatar className="size-8 rounded-lg">
                {account.avatarUrl ? (
                  <AvatarImage src={account.avatarUrl} alt="" className="rounded-lg" />
                ) : null}
                <AvatarFallback className="rounded-lg bg-primary text-xs text-primary-foreground">
                  {initialsOf(account.name)}
                </AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{account.name}</span>
                <span className="block truncate text-2xs text-sidebar-muted-foreground">
                  {account.email}
                </span>
              </span>
              <ChevronsUpDown
                className="size-4 shrink-0 text-sidebar-muted-foreground"
                aria-hidden
              />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" side="top" className="w-56">
            <DropdownMenuLabel className="truncate">{account.email}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push("/billing")}>
              <CreditCard /> Planes
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/settings/profile")}>
              <User /> Perfil
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/settings/keys")}>
              <Settings /> API keys
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onSignOut}>
              <LogOut /> Cerrar sesión
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {process.env.NODE_ENV !== "production" ? (
          <p className="px-2 text-2xs text-sidebar-muted-foreground">MVP · datos mock</p>
        ) : null}
      </div>
    </aside>
  );
}

export function SidebarSkeleton({ className }: { className?: string }) {
  return (
    <aside
      aria-hidden
      className={cn("h-full w-60 shrink-0 flex-col gap-3 bg-sidebar px-3 py-4", className)}
    >
      <Skeleton className="h-10 w-full bg-sidebar-accent" />
      <Skeleton className="mt-4 h-9 w-full bg-sidebar-accent" />
      <Skeleton className="h-9 w-full bg-sidebar-accent" />
      <Skeleton className="h-9 w-full bg-sidebar-accent" />
    </aside>
  );
}
