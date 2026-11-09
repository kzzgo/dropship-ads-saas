"use client";

import { readApiError } from "@/lib/api-client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { Stepper } from "@/components/onboarding/stepper";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BRAND_NAME } from "@/lib/brand";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ShopifyStep } from "@/components/onboarding/shopify-step";
import { completeOnboarding, type ShopifyStepState } from "@/lib/onboarding/shopify-step";
import { Eye, EyeOff } from "lucide-react";

const STEPS = ["API keys", "Shopify"] as const;
const STEPPER_STEPS = [
  { id: "keys", label: "API keys" },
  { id: "shopify", label: "Shopify", optional: true },
];
const KEY_STEP = 0;
const KEY_PROVIDERS = [
  { id: "claude", label: "Claude (Anthropic)" },
  { id: "kie", label: "kie.ai" },
] as const;
type KeyProvider = (typeof KEY_PROVIDERS)[number]["id"];

export function OnboardingFlow({
  initialStep,
  shopifyState,
}: {
  initialStep: number;
  shopifyState: ShopifyStepState;
}) {
  const router = useRouter();
  const [step, setStep] = useState(initialStep);
  const [saved, setSaved] = useState<Record<KeyProvider, string | null>>({
    claude: null,
    kie: null,
  });
  const [inputs, setInputs] = useState<Record<KeyProvider, string>>({
    claude: "",
    kie: "",
  });
  const [showKey, setShowKey] = useState<Record<KeyProvider, boolean>>({
    claude: false,
    kie: false,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);


  const loadKeys = useCallback(async () => {
    try {
      const res = await fetch("/api/keys");
      if (!res.ok) throw new Error((await readApiError(res, "Error al cargar keys")).message);
      const data = await res.json();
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
        if (!res.ok) throw new Error((await readApiError(res, `Error al guardar ${id}`)).message);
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
      await completeOnboarding();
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

  const nextDisabled = busy;

  async function onNext() {
    if (step === KEY_STEP && (inputs.claude.trim() || inputs.kie.trim())) {
      await saveKeys();
    }
    next();
  }

  return (
    <AuthShell>
      <Card className="glass w-full rounded-2xl p-6">
        <CardHeader className="px-0">
          <CardTitle>Configura {BRAND_NAME}</CardTitle>
          <CardDescription>
            Paso {step + 1} de {STEPS.length}: {STEPS[step]}
          </CardDescription>
          <div className="mt-3">
            <Stepper steps={STEPPER_STEPS} current={step} />
          </div>
        </CardHeader>
        <CardContent className="space-y-4 px-0">
          {step === KEY_STEP && (
            <div className="space-y-4">
              <p className="text-xs text-muted-foreground">
                Opcionales: solo hacen falta para el generador. Se cifran en el servidor; solo verás los últimos 4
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
                  <div className="relative">
                  <Input
                    className="pr-10"
                    type={showKey[id] ? "text" : "password"}
                    autoComplete="off"
                    aria-label={`API key ${label}`}
                    placeholder={saved[id] ? "Reemplazar clave (opcional)" : "Pega tu clave"}
                    value={inputs[id]}
                    onChange={(e) =>
                      setInputs((v) => ({ ...v, [id]: e.target.value }))
                    }
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute top-0 right-0"
                    aria-label={showKey[id] ? `Ocultar API key ${label}` : `Mostrar API key ${label}`}
                    onClick={() => setShowKey((v) => ({ ...v, [id]: !v[id] }))}
                  >
                    {showKey[id] ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
          {error && <p className="text-sm text-destructive">{error}</p>}
          {step === 1 && (
            <ShopifyStep
              state={shopifyState}
              busy={busy}
              onContinue={() => void finish()}
              onSkip={() => void finish()}
            />
          )}
        </CardContent>
        <CardFooter className="justify-between gap-2 px-0">
          <Button
            variant="ghost"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            Atrás
          </Button>
          {step < STEPS.length - 1 && (
            <Button variant="action" onClick={onNext} disabled={nextDisabled}>
              Siguiente
            </Button>
          )}
        </CardFooter>
      </Card>
    </AuthShell>
  );
}
