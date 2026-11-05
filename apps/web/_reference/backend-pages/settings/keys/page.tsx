"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";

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
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al cargar");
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

  function metaFor(provider: Provider) {
    return keys.find((k) => k.provider === provider);
  }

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
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al guardar");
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
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al borrar");
      setOk(`Eliminada ${provider}`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al borrar");
    } finally {
      setBusy(null);
    }
  }

  return (
    <main>
      <nav className="nav">
        <Link href="/dashboard">Dashboard</Link>
        <Link href="/settings/keys">API keys</Link>
      </nav>
      <h1>API keys</h1>
      <p className="muted">
        Se cifran en el servidor (AES-256-GCM). Solo verás los últimos 4
        caracteres.
      </p>
      {error && <p className="err">{error}</p>}
      {ok && <p className="ok">{ok}</p>}

      {PROVIDERS.map(({ id, label }) => {
        const meta = metaFor(id);
        return (
          <div className="card" key={id}>
            <h2 style={{ marginTop: 0, fontSize: "1.1rem" }}>{label}</h2>
            {meta ? (
              <p className="muted mono">
                Guardada · …{meta.last4} · v{meta.key_version}
              </p>
            ) : (
              <p className="muted">Sin clave</p>
            )}
            <form onSubmit={(e) => onSave(e, id)}>
              <label htmlFor={`key-${id}`}>Nueva clave</label>
              <input
                id={`key-${id}`}
                type="password"
                autoComplete="off"
                value={values[id]}
                onChange={(e) =>
                  setValues((v) => ({ ...v, [id]: e.target.value }))
                }
                placeholder="sk-…"
              />
              <div className="row">
                <button type="submit" disabled={busy === id || !values[id]}>
                  {busy === id ? "Guardando…" : "Guardar"}
                </button>
                {meta && (
                  <button
                    type="button"
                    className="danger"
                    disabled={busy === id}
                    onClick={() => onDelete(id)}
                  >
                    Borrar
                  </button>
                )}
              </div>
            </form>
          </div>
        );
      })}
    </main>
  );
}
