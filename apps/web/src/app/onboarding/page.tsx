"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { COUNTRY_LABELS, NICHE_LABELS } from "@/lib/labels";
import type { CountryCode, Niche } from "@/types";
import { Check } from "lucide-react";

const STEPS = ["Nicho", "País", "API keys", "Shopify"] as const;
const KEY_STEP = 2;
const KEY_PROVIDERS = [
  { id: "claude", label: "Claude (Anthropic)" },
  { id: "kie", label: "kie.ai" },
] as const;
type KeyProvider = (typeof KEY_PROVIDERS)[number]["id"];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [niche, setNiche] = useState<Niche | "">("");
  const [country, setCountry] = useState<CountryCode | "">("");
  const [shop, setShop] = useState("");
  const [saved, setSaved] = useState<Record<KeyProvider, string | null>>({
    claude: null,
    kie: null,
  });
  const [inputs, setInputs] = useState<Record<KeyProvider, string>>({
    claude: "",
    kie: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasKeys = !!saved.claude && !!saved.kie;

  const loadKeys = useCallback(async () => {
    try {
      const res = await fetch("/api/keys");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al cargar keys");
      const next: Record<KeyProvider, string | null> = { claude: null, kie: null };
      for (const k of data.keys ?? []) {
        if (k.provider in next) next[k.provider as KeyProvider] = k.last4;
      }
      setSaved(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al cargar keys");
    }
  }, []);

  useEffect(() => {
    void loadKeys();
  }, [loadKeys]);

  async function saveKeys() {
    setBusy(true);
    setError(null);
    try {
      for (const { id } of KEY_PROVIDERS) {
        if (!inputs[id].trim()) continue;
        const res = await fetch("/api/keys", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ provider: id, apiKey: inputs[id] }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || `Error al guardar ${id}`);
      }
      setInputs({ claude: "", kie: "" });
      await loadKeys();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al guardar");
    } finally {
      setBusy(false);
    }
  }

  async function finish() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/onboarding/complete", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || "Error");
      router.push("/ads");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al finalizar");
      setBusy(false);
    }
  }

  function next() {
    if (step < STEPS.length - 1) setStep((s) => s + 1);
    else void finish();
  }

  const keysReady =
    hasKeys || (!!(saved.claude || inputs.claude.trim()) && !!(saved.kie || inputs.kie.trim()));
  const nextDisabled = busy || (step === KEY_STEP && !keysReady);

  async function onNext() {
    if (step === KEY_STEP && (inputs.claude.trim() || inputs.kie.trim())) {
      await saveKeys();
      // loadKeys updated state; re-check via fresh fetch result below
      const res = await fetch("/api/keys");
      const data = await res.json().catch(() => ({}));
      const p: string[] = (data.keys ?? []).map((k: { provider: string }) => k.provider);
      if (!p.includes("claude") || !p.includes("kie")) return;
    }
    next();
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="mb-8">
        <Logo href="/onboarding" />
      </div>
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Configura AdRadar</CardTitle>
          <CardDescription>
            Paso {step + 1} de {STEPS.length}: {STEPS[step]}
          </CardDescription>
          <div className="mt-3 flex gap-2">
            {STEPS.map((label, i) => (
              <div
                key={label}
                className={`h-1.5 flex-1 rounded-full ${
                  i <= step ? "bg-primary" : "bg-muted"
                }`}
              />
            ))}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {step === 0 && (
            <div className="space-y-2">
              <div className="text-sm font-medium">¿Cuál es tu nicho principal?</div>
              <Select
                value={niche || undefined}
                onValueChange={(v) => setNiche(v as Niche)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Elige un nicho" />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(NICHE_LABELS) as Niche[]).map((n) => (
                    <SelectItem key={n} value={n}>
                      {NICHE_LABELS[n]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          {step === 1 && (
            <div className="space-y-2">
              <div className="text-sm font-medium">Mercado objetivo</div>
              <Select
                value={country || undefined}
                onValueChange={(v) => setCountry(v as CountryCode)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Elige un país" />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(COUNTRY_LABELS) as CountryCode[]).map((c) => (
                    <SelectItem key={c} value={c}>
                      {COUNTRY_LABELS[c]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          {step === KEY_STEP && (
            <div className="space-y-4">
              <p className="text-xs text-muted-foreground">
                Obligatorias. Se cifran en el servidor; solo verás los últimos 4
                caracteres.
              </p>
              {KEY_PROVIDERS.map(({ id, label }) => (
                <div key={id} className="space-y-1.5">
                  <div className="text-sm font-medium">
                    {label}
                    {saved[id] && (
                      <span className="ml-2 text-xs font-normal text-muted-foreground">
                        Guardada · …{saved[id]}
                      </span>
                    )}
                  </div>
                  <Input
                    type="password"
                    autoComplete="off"
                    aria-label={`API key ${label}`}
                    placeholder={saved[id] ? "Reemplazar clave (opcional)" : "Pega tu clave"}
                    value={inputs[id]}
                    onChange={(e) =>
                      setInputs((v) => ({ ...v, [id]: e.target.value }))
                    }
                  />
                </div>
              ))}
            </div>
          )}
          {error && <p className="text-sm text-destructive">{error}</p>}
          {step === 3 && (
            <div className="space-y-3">
              <div className="text-sm font-medium">Conectar Shopify (placeholder)</div>
              <Input
                placeholder="tu-tienda.myshopify.com"
                value={shop}
                onChange={(e) => setShop(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Más adelante OAuth con Shopify. Puedes saltar este paso.
              </p>
              <Button variant="outline" className="w-full" type="button">
                <Check className="size-4" />
                Conectar tienda (mock)
              </Button>
            </div>
          )}
        </CardContent>
        <CardFooter className="justify-between gap-2">
          <Button
            variant="ghost"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            Atrás
          </Button>
          <Button onClick={onNext} disabled={nextDisabled}>
            {step === STEPS.length - 1 ? "Ir al dashboard" : "Siguiente"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
