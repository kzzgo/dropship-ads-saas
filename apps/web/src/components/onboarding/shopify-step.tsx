"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  buildInstallUrl,
  validateShopInput,
  type ShopifyStepState,
} from "@/lib/onboarding/shopify-step";

export function ShopifyStep({
  state,
  busy,
  onContinue,
  onSkip,
}: {
  state: ShopifyStepState;
  busy: boolean;
  onContinue: () => void;
  onSkip: () => void;
}) {
  const [shop, setShop] = useState(state.kind === "uninstalled" ? state.shop : "");
  const [fieldError, setFieldError] = useState<string | null>(null);

  function connect() {
    const v = validateShopInput(shop);
    if (!v.ok) {
      setFieldError(v.error);
      return;
    }
    setFieldError(null);
    window.location.assign(buildInstallUrl(v.shop));
  }

  if (state.kind === "connected") {
    return (
      <div className="space-y-3">
        <div className="glass flex items-center gap-2 rounded-xl p-4 text-sm">
          <Check className="size-4" aria-hidden />
          <span className="font-medium">{state.shop}</span>
          <span className="text-muted-foreground">conectada</span>
        </div>
        <Button variant="action" className="w-full" type="button" onClick={onContinue} disabled={busy}>
          Continuar
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {state.kind === "uninstalled" && (
        <p role="alert" className="text-sm text-muted-foreground">
          {state.shop} se desinstaló. Reconéctala para recuperar los datos.
        </p>
      )}
      {state.kind === "error" && (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      )}
      <div className="space-y-1.5">
        <label htmlFor="shop-domain" className="text-sm font-medium">
          Dominio de tu tienda
        </label>
        <Input
          id="shop-domain"
          placeholder="tu-tienda.myshopify.com"
          autoComplete="off"
          value={shop}
          aria-invalid={fieldError ? true : undefined}
          onChange={(e) => setShop(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") connect();
          }}
        />
        {fieldError && <p className="text-xs text-destructive">{fieldError}</p>}
      </div>
      <Button variant="action" className="w-full" type="button" onClick={connect} disabled={busy}>
        {state.kind === "uninstalled" ? "Reconectar" : state.kind === "error" ? "Reintentar" : "Conectar Shopify"}
      </Button>
      <Button variant="ghost" className="w-full" type="button" onClick={onSkip} disabled={busy}>
        Saltar por ahora
      </Button>
    </div>
  );
}
