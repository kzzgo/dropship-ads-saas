"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { BusinessCard } from "@/components/profile/business-card";
import {
  SOCIAL_KEYS,
  USERNAME_RE,
  validateAvatarFile,
  type Profile,
  type SocialKey,
} from "@/lib/profile/schema";
import { createClient } from "@/lib/supabase/client";

type Availability = "idle" | "checking" | "available" | "taken" | "invalid";
type FieldErrors = Record<string, string>;

const SOCIAL_LABELS: Record<SocialKey, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  x: "X",
  youtube: "YouTube",
};

function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="text-sm font-medium">
          {label}
        </label>
        {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
      </div>
      {children}
      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function ProfileForm({
  initial,
  userId,
  avatarBaseUrl,
}: {
  initial: Profile;
  userId: string | null;
  /** URL pública del bucket (sin path final), p. ej. https://x.supabase.co/storage/v1/object/public/avatars */
  avatarBaseUrl: string | null;
}) {
  const [username, setUsername] = useState(initial.username ?? "");
  const [displayName, setDisplayName] = useState(initial.display_name);
  const [bio, setBio] = useState(initial.bio ?? "");
  const [website, setWebsite] = useState(initial.website ?? "");
  const [storeUrl, setStoreUrl] = useState(initial.store_url ?? "");
  const [socials, setSocials] = useState<Record<SocialKey, string>>({
    instagram: initial.socials.instagram ?? "",
    tiktok: initial.socials.tiktok ?? "",
    x: initial.socials.x ?? "",
    youtube: initial.socials.youtube ?? "",
  });
  const [avatarPath, setAvatarPath] = useState(initial.avatar_path);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [avail, setAvail] = useState<Availability>("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [savedUsername, setSavedUsername] = useState((initial.username ?? "").toLowerCase());

  const normalized = username.trim().toLowerCase();

  // Disponibilidad con debounce ~400 ms.
  useEffect(() => {
    if (!normalized || normalized === savedUsername) return;
    if (!USERNAME_RE.test(normalized)) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setAvail("checking");
      try {
        const res = await fetch(`/api/profile/username?u=${encodeURIComponent(normalized)}`, {
          signal: ctrl.signal,
        });
        if (!res.ok) return setAvail("invalid");
        const data = (await res.json()) as { available: boolean };
        setAvail(data.available ? "available" : "taken");
      } catch {
        // abortado o sin red: se vuelve a comprobar al guardar (409)
      }
    }, 400);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [normalized, savedUsername]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const usernameState: Availability =
    !normalized || normalized === savedUsername
      ? "idle"
      : !USERNAME_RE.test(normalized)
        ? "invalid"
        : avail;

  const usernameMsg: Record<Availability, string | null> = {
    idle: null,
    checking: "Comprobando…",
    available: "Disponible",
    taken: "Ese usuario ya está cogido",
    invalid: "Usa 3–30 caracteres: minúsculas, números o _",
  };

  function onPickFile(f: File | undefined) {
    if (!f) return;
    const err = validateAvatarFile(f);
    if (err) {
      setErrors((e) => ({ ...e, avatar: err }));
      return;
    }
    setErrors((e) => ({ ...e, avatar: "" }));
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  const avatarUrl =
    preview ?? (avatarPath && avatarBaseUrl ? `${avatarBaseUrl}/${avatarPath}` : null);

  async function uploadAvatar(): Promise<string | null> {
    if (!file || !userId) return avatarPath;
    const err = validateAvatarFile(file);
    if (err) throw new Error(err);
    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const path = `${userId}/avatar-${Date.now()}.${ext}`;
    const supabase = createClient();
    const { error } = await supabase.storage
      .from("avatars")
      .upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw new Error("No se pudo subir la imagen");
    return path;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const newPath = await uploadAvatar();
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          display_name: displayName,
          bio,
          website,
          store_url: storeUrl,
          socials,
          avatar_path: newPath,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 409) {
        setErrors({ username: "Ese usuario ya está cogido" });
        setAvail("taken");
        toast.error("Ese usuario ya está cogido");
        return;
      }
      if (res.status === 400 && data.fields) {
        const mapped: FieldErrors = {};
        for (const [k, v] of Object.entries(data.fields as FieldErrors)) {
          mapped[k.startsWith("socials.") ? "socials" : k] = v;
        }
        setErrors(mapped);
        toast.error("Revisa los campos marcados");
        return;
      }
      if (!res.ok) {
        toast.error(data.error ?? "No se pudo guardar el perfil");
        return;
      }
      // Borra el avatar anterior si es posible (best-effort).
      if (file && avatarPath && avatarPath !== newPath) {
        void createClient().storage.from("avatars").remove([avatarPath]);
      }
      setSavedUsername(normalized);
      setAvatarPath(newPath);
      setFile(null);
      setPreview(null);
      toast.success("Perfil guardado");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo guardar el perfil");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        <div className="flex items-center gap-4">
          <div className="size-20 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- blob: de preview y URL pública dinámica
              <img src={avatarUrl} alt="Avatar" className="aspect-square size-full object-cover" />
            ) : (
              <span className="flex size-full items-center justify-center text-xl text-muted-foreground">
                {displayName.trim().slice(0, 2).toUpperCase() || "WS"}
              </span>
            )}
          </div>
          <div className="space-y-1">
            <input
              ref={fileRef}
              id="avatar"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={(e) => {
                onPickFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
              <Camera /> Cambiar avatar
            </Button>
            <p className="text-xs text-muted-foreground">PNG, JPG o WebP · máx. 2 MB</p>
            {errors.avatar ? (
              <p role="alert" className="text-xs text-destructive">
                {errors.avatar}
              </p>
            ) : null}
          </div>
        </div>

        <Field
          label="Usuario"
          htmlFor="username"
          error={errors.username ?? (usernameState === "taken" || usernameState === "invalid" ? usernameMsg[usernameState]! : undefined)}
          hint={
            usernameState === "available" || usernameState === "checking" ? (
              <span aria-live="polite">{usernameMsg[usernameState]}</span>
            ) : null
          }
        >
          <Input
            id="username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setAvail("idle");
            }}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="tu_usuario"
            aria-invalid={Boolean(errors.username) || usernameState === "taken" || usernameState === "invalid"}
          />
        </Field>

        <Field label="Nombre visible" htmlFor="display_name" error={errors.display_name}>
          <Input
            id="display_name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            maxLength={80}
            aria-invalid={Boolean(errors.display_name)}
          />
        </Field>

        <Field label="Bio" htmlFor="bio" error={errors.bio} hint={`${bio.length}/280`}>
          <Textarea
            id="bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            aria-invalid={Boolean(errors.bio) || bio.length > 280}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Web" htmlFor="website" error={errors.website}>
            <Input
              id="website"
              type="url"
              inputMode="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://"
              aria-invalid={Boolean(errors.website)}
            />
          </Field>
          <Field label="Tienda" htmlFor="store_url" error={errors.store_url}>
            <Input
              id="store_url"
              type="url"
              inputMode="url"
              value={storeUrl}
              onChange={(e) => setStoreUrl(e.target.value)}
              placeholder="https://"
              aria-invalid={Boolean(errors.store_url)}
            />
          </Field>
        </div>

        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">Redes</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {SOCIAL_KEYS.map((k) => (
              <Input
                key={k}
                aria-label={SOCIAL_LABELS[k]}
                placeholder={`${SOCIAL_LABELS[k]} (sin @)`}
                value={socials[k]}
                onChange={(e) => setSocials((s) => ({ ...s, [k]: e.target.value }))}
              />
            ))}
          </div>
          {errors.socials ? (
            <p role="alert" className="text-xs text-destructive">
              {errors.socials}
            </p>
          ) : null}
        </fieldset>

        <Button type="submit" variant="action" disabled={saving}>
          {saving ? "Guardando…" : "Guardar"}
        </Button>
      </form>

      <div className="lg:sticky lg:top-4 lg:self-start">
        <p className="mb-3 text-sm font-medium text-muted-foreground">Vista previa</p>
        <BusinessCard
          isOwner
          data={{
            displayName,
            username: normalized,
            bio,
            website,
            storeUrl,
            socials,
            avatarUrl,
          }}
        />
      </div>
    </div>
  );
}
