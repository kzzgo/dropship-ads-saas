"use client";

import { Sparkles } from "lucide-react";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { generationErrorMessage } from "@/lib/ai/error-codes";
import { readApiError } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/layout/empty-state";
import { GeneratorForm, type GeneratorErrors, type GeneratorValues } from "@/components/generator/generator-form";
import { MissingKeysBanner } from "@/components/generator/missing-keys-banner";
import { PresetImport } from "@/components/generator/preset-import";
import { PresetPicker, type PresetRow } from "@/components/generator/preset-picker";
import { RunCard, type RunView } from "@/components/generator/run-card";
import { SourceAdCard } from "@/components/generator/source-ad-card";
import { fieldErrors, parseGeneratorFields } from "@/lib/ai/schemas";
import type { Generation, GenerationStatus } from "@/lib/ai/types";
import type { Ad } from "@/types";

const TERMINAL: GenerationStatus[] = ["success", "fail"];
const POLL_MS = 4000;

export function GeneratorClient({ sourceAd = null }: { sourceAd?: Ad | null }) {
  const [presets, setPresets] = useState<PresetRow[]>([]);
  const [runs, setRuns] = useState<RunView[]>([]);
  const [presetId, setPresetId] = useState("");
  const [productName, setProductName] = useState("");
  const [brief, setBrief] = useState("");
  const [productUrl, setProductUrl] = useState("");
  const [aspectRatio, setAspectRatio] = useState("1:1");
  const [source, setSource] = useState<Ad | null>(sourceAd);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrs, setFieldErrs] = useState<GeneratorErrors>({});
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

  // Toasts en las transiciones de estado (solo presentación; no altera el polling).
  const seenStatus = useRef<Map<string, GenerationStatus>>(new Map());
  useEffect(() => {
    for (const r of runs) {
      const prev = seenStatus.current.get(r.id);
      seenStatus.current.set(r.id, r.status);
      if (!prev || prev === r.status) continue;
      if (r.status === "success") toast.success("Imagen lista");
      if (r.status === "fail") toast.error(generationErrorMessage(r.error));
    }
  }, [runs]);

  const values: GeneratorValues = { productName, productUrl, brief, aspectRatio };
  function patchValues(p: Partial<GeneratorValues>) {
    if (p.productName !== undefined) setProductName(p.productName);
    if (p.productUrl !== undefined) setProductUrl(p.productUrl);
    if (p.brief !== undefined) setBrief(p.brief);
    if (p.aspectRatio !== undefined) setAspectRatio(p.aspectRatio);
  }
  function reuse(input: Record<string, unknown>) {
    setProductName(String(input.product_name ?? ""));
    setBrief(String(input.brief ?? ""));
    setProductUrl(String(input.product_url ?? ""));
    if (typeof input.aspect_ratio === "string") setAspectRatio(input.aspect_ratio);
  }
  const selectedPreset = presets.find((p) => p.id === presetId);
  const presetName = (id: string) => presets.find((p) => p.id === id)?.name;

  async function onImport(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;
    setError(null);
    const form = new FormData();
    form.set("file", file);
    const res = await fetch("/api/generator/presets", { method: "POST", body: form });
    input.value = "";
    if (!res.ok) {
      const info = await readApiError(res, "No se pudo importar el preset");
      setError(info.message);
      return;
    }
    const { preset } = (await res.json()) as { preset: PresetRow };
    await loadPresets();
    setPresetId(preset.id);
  }

  async function onGenerate(e: FormEvent) {
    e.preventDefault();
    const parsed = parseGeneratorFields({ product_url: productUrl, format: aspectRatio });
    if (!parsed.success) {
      setFieldErrs(fieldErrors(parsed.error));
      return;
    }
    setFieldErrs({});
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/generator/runs", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          presetId,
          kind: "static",
          ...(source ? { source_ad_id: source.id } : {}),
          input: {
            product_name: productName,
            brief,
            product_url: parsed.data.product_url,
            format: parsed.data.format,
          },
        }),
      });
      const j = (await res.json()) as {
        error?: string;
        code?: string;
        fields?: GeneratorErrors;
        generation?: RunView;
      };
      if (res.status === 400 && j.code === "validation_failed") {
        setFieldErrs(j.fields ?? {});
        return;
      }
      if (res.status === 400 && j.code === "missing_keys") {
        setMissingKeys(true);
        return;
      }
      if (!res.ok || !j.generation) {
        setError(j.error ?? "No se pudo lanzar la generación");
        return;
      }
      setRuns((cur) => [j.generation!, ...cur]);
      toast.success("Generación en marcha");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Generador IA"
        description="Crea creatividades estáticas a partir de tus presets"
      />
      <div className="grid items-start gap-6 lg:grid-cols-[400px_1fr]">
        <Card className="space-y-5 rounded-2xl p-5 lg:sticky lg:top-0">
          <form onSubmit={onGenerate} className="space-y-5">
            {missingKeys && <MissingKeysBanner />}
            {source && (
              <SourceAdCard ad={source} onRemove={() => setSource(null)} />
            )}
            <div className="space-y-2">
              <h2 className="text-sm font-medium">Preset</h2>
              <PresetPicker presets={presets} value={presetId} onChange={setPresetId} />
              <PresetImport onImport={onImport} error={error} />
            </div>
            <GeneratorForm values={values} onChange={patchValues} errors={fieldErrs} />
            <Button
              type="submit"
              variant="action"
              size="lg"
              className="w-full"
              loading={busy}
              disabled={missingKeys || !presetId}
            >
              <Sparkles /> Generar imagen
            </Button>
          </form>
        </Card>

        <Tabs defaultValue="history">
          <TabsList variant="underline">
            <TabsTrigger value="history">Historial</TabsTrigger>
            <TabsTrigger value="presets">Presets</TabsTrigger>
          </TabsList>
          <TabsContent value="history" className="pt-4">
            {runs.length === 0 ? (
              <EmptyState
                icon={Sparkles}
                title="Genera tu primera creatividad"
                description="Elige un preset, rellena el producto y pulsa Generar"
              />
            ) : (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
                {runs.map((r) => (
                  <RunCard
                    key={r.id}
                    generation={r}
                    presetName={presetName(r.preset_id)}
                    onReuse={reuse}
                  />
                ))}
              </div>
            )}
          </TabsContent>
          <TabsContent value="presets" className="pt-4">
            {selectedPreset ? (
              <pre className="whitespace-pre-wrap rounded-lg bg-muted p-4 font-mono text-xs">
                {JSON.stringify(selectedPreset.frontmatter ?? { name: selectedPreset.name }, null, 2)}
              </pre>
            ) : (
              <p className="text-sm text-muted-foreground">Selecciona un preset.</p>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
