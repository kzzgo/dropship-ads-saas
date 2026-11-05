"use client";

import { useState } from "react";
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

const STEPS = ["Nicho", "País", "Shopify"] as const;

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [niche, setNiche] = useState<Niche | "">("");
  const [country, setCountry] = useState<CountryCode | "">("");
  const [shop, setShop] = useState("");

  function next() {
    if (step < STEPS.length - 1) setStep((s) => s + 1);
    else router.push("/ads");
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
          {step === 2 && (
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
          <Button onClick={next}>
            {step === STEPS.length - 1 ? "Ir al dashboard" : "Siguiente"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
