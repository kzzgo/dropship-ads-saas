"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Generation, GenerationStatus } from "@/lib/ai/types";

type PresetRow = { id: string; name: string; source_filename: string | null };
type RunView = Generation & { signed_urls?: string[] };

const TERMINAL: GenerationStatus[] = ["success", "fail"];
const POLL_MS = 4000;

export function GeneratorClient() {
  const [presets, setPresets] = useState<PresetRow[]>([]);
  const [runs, setRuns] = useState<RunView[]>([]);
  const [presetId, setPresetId] = useState("");
  const [productName, setProductName] = useState("");
  const [brief, setBrief] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [missingKeys, setMissingKeys] = useState(false);
  const runsRef = useRef<RunView[]>([]);
  runsRef.current = runs;

  const loadPresets = useCallback(async () => {
    const res = await fetch("/api/generator/presets");
    if (!res.ok) return;
    const { presets } = (await res.json()) as { presets: PresetRow[] };
    setPresets(presets);
    setPresetId((cur) => cur || presets[0]?.id || "");
  }, []);

  const loadRuns = useCallback(async () => {
    const res = await fetch("/api/generator/runs");
    if (!res.ok) return;
    const { generations } = (await res.json()) as { generations: RunView[] };
    setRuns(generations);
  }, []);

  useEffect(() => {
    void loadPresets();
    void loadRuns();
  }, [loadPresets, loadRuns]);

  // Poll non-terminal runs via GET /runs/[id] (also refreshes from kie).
  useEffect(() => {
    const t = setInterval(async () => {
      const pending = runsRef.current.filter((r) => !TERMINAL.includes(r.status));
      if (pending.length === 0) return;
      const updates = await Promise.all(
        pending.map(async (r) => {
          const res = await fetch(`/api/generator/runs/${r.id}`);
          if (!res.ok) return null;
          const { generation, signed_urls } = (await res.json()) as {
            generation: Generation;
            signed_urls?: string[];
          };
          return { ...generation, signed_urls } as RunView;
        }),
      );
      setRuns((cur) =>
        cur.map((r) => updates.find((u) => u?.id === r.id) ?? r),
      );
    }, POLL_MS);
    return () => clearInterval(t);
  }, []);

  // Terminal runs from the list have no signed URLs yet: fetch them once.
  useEffect(() => {
    const need = runs.filter(
      (r) => r.status === "success" && r.signed_urls === undefined,
    );
    if (need.length === 0) return;
    void Promise.all(
      need.map(async (r) => {
        const res = await fetch(`/api/generator/runs/${r.id}`);
        if (!res.ok) return;
        const { signed_urls } = (await res.json()) as { signed_urls?: string[] };
        setRuns((cur) =>
          cur.map((x) =>
            x.id === r.id ? { ...x, signed_urls: signed_urls ?? [] } : x,
          ),
        );
      }),
    );
  }, [runs]);

  async function onImport(e: FormEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setError(null);
    const form = new FormData();
    form.set("file", file);
    const res = await fetch("/api/generator/presets", { method: "POST", body: form });
    input.value = "";
    if (!res.ok) {
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      setError(j.error ?? "No se pudo importar el preset");
      return;
    }
    const { preset } = (await res.json()) as { preset: PresetRow };
    await loadPresets();
    setPresetId(preset.id);
  }

  async function onGenerate(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/generator/runs", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          presetId,
          kind: "static",
          input: { product_name: productName, brief },
        }),
      });
      const j = (await res.json()) as { error?: string; generation?: RunView };
      if (res.status === 400 && j.error === "missing_keys") {
        setMissingKeys(true);
        return;
      }
      if (!res.ok || !j.generation) {
        setError(j.error ?? "No se pudo lanzar la generación");
        return;
      }
      setRuns((cur) => [j.generation!, ...cur]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Generador IA (static)</CardTitle>
          <CardDescription>
            Importa un preset .md y lanza una creatividad estática.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium" htmlFor="preset-file">
              Importar preset (.md)
            </label>
            <Input
              id="preset-file"
              type="file"
              accept=".md"
              onChange={(e) => void onImport(e)}
            />
          </div>

          {missingKeys && (
            <p role="alert" className="text-sm text-destructive">
              missing_keys: faltan las API keys de Claude y/o kie.ai.{" "}
              <Link href="/settings/keys" className="underline">
                Configurarlas en Ajustes → Keys
              </Link>
            </p>
          )}

          <form onSubmit={onGenerate} className="space-y-3">
            <select
              aria-label="Preset"
              className="h-9 w-full rounded-md border bg-background px-3 text-sm"
              value={presetId}
              onChange={(e) => setPresetId(e.target.value)}
            >
              {presets.length === 0 && <option value="">Sin presets</option>}
              {presets.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <Input
              placeholder="Nombre del producto"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              required
            />
            <Input
              placeholder="Brief"
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
            />
            <Button type="submit" disabled={busy || missingKeys || !presetId}>
              {busy ? "Lanzando…" : "Generar"}
            </Button>
            <p className="text-xs text-muted-foreground">
              Vídeo: próximamente.
            </p>
          </form>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Historial</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {runs.length === 0 && (
            <p className="text-sm text-muted-foreground">Sin generaciones aún.</p>
          )}
          {runs.map((r) => (
            <div key={r.id} className="rounded-md border p-3 text-sm">
              <div className="flex justify-between">
                <span>
                  {String(r.input?.product_name ?? r.kind)} · {r.kind}
                </span>
                <span data-testid="run-status">{r.status}</span>
              </div>
              {r.error && <p className="text-destructive">{r.error}</p>}
              {r.signed_urls?.map((u) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={u} src={u} alt="Resultado" className="mt-2 max-h-64 rounded" />
              ))}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
