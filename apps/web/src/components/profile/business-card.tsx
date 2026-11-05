import { Globe, Link2, Store } from "lucide-react";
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

const SOCIAL_LABELS: Record<SocialKey, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  x: "X",
  youtube: "YouTube",
};

function initials(name: string) {
  return name.trim().slice(0, 2).toUpperCase() || "WS";
}

function hostOf(url: string) {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

/** Business card de cristal con borde de gradiente plateado. */
export function BusinessCard({
  data,
  className,
}: {
  data: BusinessCardData;
  className?: string;
}) {
  const socials = (Object.keys(SOCIAL_LABELS) as SocialKey[]).filter((k) => data.socials[k]);
  const links = [
    data.website ? { icon: Globe, label: hostOf(data.website), href: data.website } : null,
    data.storeUrl ? { icon: Store, label: hostOf(data.storeUrl), href: data.storeUrl } : null,
  ].filter((l): l is NonNullable<typeof l> => l !== null);

  return (
    <div
      className={cn(
        "rounded-2xl bg-[linear-gradient(135deg,var(--foreground),var(--muted-foreground)_35%,var(--border-strong)_60%,var(--foreground))] p-px shadow-lg",
        className,
      )}
    >
      <div className="relative overflow-hidden rounded-[calc(var(--radius-2xl,1rem)-1px)] border border-white/10 bg-card/60 p-6 backdrop-blur-xl">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/50 to-transparent"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-linear-to-b from-white/[0.06] to-transparent"
        />
        <div className="relative flex items-center gap-4">
          <div className="size-20 shrink-0 overflow-hidden rounded-xl border border-border-strong bg-muted">
            {data.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- URL pública dinámica y blob: de preview
              <img src={data.avatarUrl} alt="" className="size-full object-cover" />
            ) : (
              <span className="flex size-full items-center justify-center text-xl font-medium text-muted-foreground">
                {initials(data.displayName)}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold">{data.displayName || "Tu nombre"}</p>
            <p className="truncate text-sm text-muted-foreground">
              @{data.username || "usuario"}
            </p>
          </div>
        </div>
        {data.bio ? (
          <p className="relative mt-4 text-sm whitespace-pre-line text-foreground/90">{data.bio}</p>
        ) : null}
        {links.length > 0 ? (
          <ul className="relative mt-4 space-y-1.5">
            {links.map(({ icon: Icon, label, href }) => (
              <li key={href}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex max-w-full items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                >
                  <Icon className="size-4 shrink-0" aria-hidden />
                  <span className="truncate">{label}</span>
                </a>
              </li>
            ))}
          </ul>
        ) : null}
        {socials.length > 0 ? (
          <ul className="relative mt-4 flex flex-wrap gap-2">
            {socials.map((k) => (
              <li
                key={k}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white/5 px-2.5 py-1 text-xs text-muted-foreground"
              >
                <Link2 className="size-3" aria-hidden />
                {SOCIAL_LABELS[k]} · @{data.socials[k]}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
