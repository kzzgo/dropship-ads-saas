"use client";

import { readApiError } from "@/lib/api-client";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Provider = "claude" | "kie";
type KeyMeta = {
  provider: Provider;
  last4: string;
  key_version: number;
  updated_at: string;
};

const PROVIDERS: { id: Provider; label: string }[] = [
  { id: "claude", label: "Claude (Anthropic)" },
  { id: "kie", label: "kie.ai" },
];

export default function KeysSettingsPage() {
  const [keys, setKeys] = useState<KeyMeta[]>([]);
  const [values, setValues] = useState<Record<Provider, string>>({
    claude: "",
    kie: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [busy, setBusy] = useState<Provider | "load" | null>(null);

  const load = useCallback(async () => {
    setBusy("load");
    setError(null);
    try {
      const res = await fetch("/api/keys");
      if (!res.ok) throw new Error((await readApiError(res, "Error al cargar")).message);
      const data = await res.json();
      setKeys(data.keys ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al cargar");
    } finally {
      setBusy(null);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function onSave(e: FormEvent, provider: Provider) {
    e.preventDefault();
    setBusy(provider);
    setError(null);
    setOk(null);
    try {
      const res = await fetch("/api/keys", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, apiKey: values[provider] }),
      });
      if (!res.ok) throw new Error((await readApiError(res, "Error al guardar")).message);
      const data = await res.json();
      setValues((v) => ({ ...v, [provider]: "" }));
      setOk(`Guardada ${provider} (…${data.last4})`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar");
    } finally {
      setBusy(null);
    }
  }

  async function onDelete(provider: Provider) {
    setBusy(provider);
    setError(null);
    setOk(null);
    try {
      const res = await fetch(`/api/keys?provider=${provider}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error((await readApiError(res, "Error al borrar")).message);
      setOk(`Eliminada ${provider}`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al borrar");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 p-6">
      <div>
        <h1 className="text-xl font-semibold">API keys</h1>
        <p className="text-sm text-muted-foreground">
          Se cifran en el servidor (AES-256-GCM). Solo verás los últimos 4
          caracteres. Claude y kie.ai solo hacen falta para el generador. <Link href="/onboarding" className="underline">Volver a la configuración inicial</Link>.
        </p>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {ok && <p className="text-sm text-emerald-600">{ok}</p>}

      {PROVIDERS.map(({ id, label }) => {
        const meta = keys.find((k) => k.provider === id);
        return (
          <Card key={id}>
            <CardHeader>
              <CardTitle>{label}</CardTitle>
              <CardDescription>
                {meta
                  ? `Guardada · …${meta.last4} · v${meta.key_version} · ${new Date(meta.updated_at).toLocaleDateString()}`
                  : "Sin clave"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={(e) => onSave(e, id)} className="space-y-3">
                <Input
                  id={`key-${id}`}
                  type="password"
                  autoComplete="off"
                  aria-label={`Nueva clave ${label}`}
                  value={values[id]}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, [id]: e.target.value }))
                  }
                  placeholder="Nueva clave"
                />
                <div className="flex gap-2">
                  <Button type="submit" variant="action" disabled={busy === id || !values[id]}>
                    {busy === id ? "Guardando…" : meta ? "Actualizar" : "Guardar"}
                  </Button>
                  {meta && (
                    <Button
                      type="button"
                      variant="destructive"
                      disabled={busy === id}
                      onClick={() => onDelete(id)}
                    >
                      Borrar
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
