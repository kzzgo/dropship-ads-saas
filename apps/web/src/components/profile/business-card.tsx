"use client";

import { ArrowUpRight, Pencil, Share2, Store, User } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { InstagramIcon, TikTokIcon, XIcon, YouTubeIcon } from "@/components/icons/brand-icons";
import { EmptyState } from "@/components/layout/empty-state";
import { useTilt } from "@/hooks/use-tilt";
import { cn } from "@/lib/utils";
import type { SocialKey } from "@/lib/profile/schema";

export type BusinessCardData = {
  displayName: string;
  username: string;
  bio: string;
  website: string;
  storeUrl: string;
  socials: Partial<Record<SocialKey, string | null | undefined>>;
  avatarUrl: string | null;
};

type IconType = ComponentType<SVGProps<SVGSVGElement> & { className?: string }>;

const SOCIALS: Record<SocialKey, { label: string; icon: IconType; url: (h: string) => string }> = {
  instagram: { label: "Instagram", icon: InstagramIcon, url: (h) => `https://instagram.com/${h}` },
  tiktok: { label: "TikTok", icon: TikTokIcon, url: (h) => `https://www.tiktok.com/@${h}` },
  x: { label: "X", icon: XIcon, url: (h) => `https://x.com/${h}` },
  youtube: { label: "YouTube", icon: YouTubeIcon, url: (h) => `https://www.youtube.com/@${h}` },
};

/** Normaliza a https:// y devuelve null si no es una URL http(s) válida. */
export function normalizeUrl(raw: string): URL | null {
  const v = raw.trim();
  if (!v) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(v) ? v : `https://${v}`);
    return u.protocol === "http:" || u.protocol === "https:" ? u : null;
  } catch {
    return null;
  }
}

function initialsOf(name: string, username: string) {
  const base = name.trim() || username.trim();
  return base ? base.slice(0, 2).toUpperCase() : "";
}

async function defaultShare(url: string, title: string) {
  try {
    if (typeof navigator.share === "function") {
      await navigator.share({ title, url });
      return;
    }
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") return;
  }
  try {
    await navigator.clipboard.writeText(url);
    toast.success("Enlace copiado");
  } catch {
    toast.error("No se pudo copiar el enlace");
  }
}

const shell =
  "glass-metal relative flex w-full max-w-[360px] min-h-[220px] flex-col gap-3 rounded-2xl p-5 text-foreground";

function CardSkeleton({ className }: { className?: string }) {
  return (
    <div aria-busy="true" className={cn(shell, className)}>
      <div className="flex items-center gap-4">
        <Skeleton className="size-16 rounded-full bg-white/5" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-36 bg-white/5" />
          <Skeleton className="h-3 w-24 bg-white/5" />
        </div>
      </div>
      <div className="space-y-2">
        <Skeleton className="h-3 w-full bg-white/5" />
        <Skeleton className="h-3 w-11/12 bg-white/5" />
        <Skeleton className="h-3 w-2/3 bg-white/5" />
      </div>
      <Skeleton className="h-8 w-full bg-white/5" />
    </div>
  );
}

type Props = {
  data: BusinessCardData;
  className?: string;
  isOwner?: boolean;
  loading?: boolean;
  /** Tilt + glare: solo en la vista pública, nunca en /settings/profile. */
  tilt?: boolean;
  /** URL pública a compartir (por defecto, la de la página actual). Sin ella ni `onShare` no hay botón. */
  shareUrl?: string;
  onEdit?: () => void;
  onShare?: () => void;
};

/** Business card de cristal con borde metal plata (glass.md §d). */
export function BusinessCard({ data, className, isOwner = false, loading = false, tilt = false, shareUrl, onEdit, onShare }: Props) {
  const tiltProps = useTilt<HTMLElement>();
  if (loading) return <CardSkeleton className={className} />;

  const name = data.displayName.trim();
  const username = data.username.trim();
  const bio = data.bio.trim();
  const storeSrc = data.storeUrl.trim() || data.website.trim();
  const storeUrl = storeSrc ? normalizeUrl(storeSrc) : null;
  const socials = (Object.keys(SOCIALS) as SocialKey[]).flatMap((k) => {
    const handle = data.socials[k]?.trim().replace(/^@+/, "");
    if (!handle) return [];
    const url = normalizeUrl(SOCIALS[k].url(encodeURIComponent(handle)));
    return url ? [{ key: k, href: url.toString() }] : [];
  });
  const isEmpty = !name && !username && !bio && !storeUrl && socials.length === 0 && !data.avatarUrl;

  if (isEmpty && !isOwner) {
    return <EmptyState icon={User} title="Este perfil aún no tiene datos" description="Vuelve más tarde." />;
  }

  const initials = initialsOf(name, username);
  const canShare = !isEmpty && (Boolean(onShare) || Boolean(shareUrl));
  const handleShare = () =>
    onShare ? onShare() : void defaultShare(shareUrl ?? window.location.href, name || username || "WinSignal");
  const showFooter = (isOwner && Boolean(onEdit)) || canShare;

  return (
    <article
      {...(tilt ? tiltProps : null)}
      className={cn(shell, tilt && "glass-tilt", className)}
    >
      <header className="flex items-center gap-4">
        <Avatar className="size-16 ring-1 ring-white/20 ring-offset-2 ring-offset-black">
          {data.avatarUrl ? <AvatarImage src={data.avatarUrl} alt="" /> : null}
          <AvatarFallback className="bg-secondary text-lg font-semibold text-foreground">
            {initials || <User className="size-6 text-muted-foreground" aria-hidden />}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h3 className={cn("truncate text-md font-semibold tracking-tight", !name && "text-muted-foreground")}>
            {name || "Tu nombre"}
          </h3>
          {username ? <p className="truncate text-sm text-muted-foreground">@{username}</p> : null}
        </div>
      </header>

      {bio ? (
        <p title={bio} className="line-clamp-3 text-sm leading-5 whitespace-pre-line text-ink-secondary">
          {bio}
        </p>
      ) : isEmpty ? (
        <p className="text-sm text-muted-foreground italic">Añade una bio corta (máx. 160 caracteres).</p>
      ) : null}

      {storeUrl || socials.length > 0 ? (
        <div className="flex items-center justify-between gap-3">
          {storeUrl ? (
            <a
              href={storeUrl.toString()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-w-0 items-center gap-1.5 rounded-sm text-sm text-foreground underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <Store className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span className="truncate">{storeUrl.host}</span>
              <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
            </a>
          ) : null}
          {socials.length > 0 ? (
            <ul className="ml-auto flex items-center gap-1">
              {socials.map(({ key, href }) => {
                const Icon = SOCIALS[key].icon;
                return (
                  <li key={key}>
                    <a
                      href={href}
                      aria-label={SOCIALS[key].label}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                    >
                      <Icon className="size-4" aria-hidden />
                    </a>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
      ) : null}

      {showFooter ? (
        <footer className="mt-auto flex items-center justify-between border-t border-glass-border pt-3">
          {isEmpty ? (
            <Button variant="action" size="sm" onClick={onEdit}>
              Completar perfil
            </Button>
          ) : (
            <>
              {isOwner && onEdit ? (
                <Button variant="outline" size="sm" onClick={onEdit}>
                  <Pencil />
                  Editar
                </Button>
              ) : null}
              {canShare ? (
                <Button variant="inverse" size="sm" className="ml-auto" onClick={handleShare}>
                  <Share2 />
                  Compartir
                </Button>
              ) : null}
            </>
          )}
        </footer>
      ) : null}
    </article>
  );
}
