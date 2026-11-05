"use client";

import { useState } from "react";
import { ArrowLeftRight, Check } from "lucide-react";
import { PulseMark } from "@/components/layout/logo";
import { PlatformBadge } from "@/components/ads/platform-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const SLUG_RE = /^[a-z0-9][a-z0-9-]*$/;
const BENEFITS = [
  "Ventas, pedidos y ticket medio de 7 y 30 días",
  "Tus productos más vendidos",
  "Sin acceso a datos de clientes",
];

export function ConnectShopifyCard() {
  const [slug, setSlug] = useState("");
  const [touched, setTouched] = useState(false);
  const clean = slug.trim().toLowerCase();
  const invalid = !SLUG_RE.test(clean);

  function connect(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (invalid) return;
    window.location.href = `/api/shopify/install?shop=${encodeURIComponent(`${clean}.myshopify.com`)}`;
  }

  return (
    <Card className="mx-auto mt-8 max-w-xl space-y-6 rounded-2xl p-8">
      <ol className="flex items-center justify-center gap-2 text-xs text-muted-foreground" aria-label="Pasos">
        <li className="font-medium text-foreground">1 Dominio</li>
        <li aria-hidden>→</li>
        <li>2 Autorizar</li>
        <li aria-hidden>→</li>
        <li>3 Listo</li>
      </ol>
      <div className="flex items-center justify-center gap-4">
        <span className="grid size-8 place-items-center rounded-lg bg-logo-gradient text-foreground">
          <PulseMark className="h-[18px] w-5" />
        </span>
        <ArrowLeftRight className="text-muted-foreground" aria-hidden />
        <PlatformBadge platform="shopify" size="md" />
      </div>
      <h2 className="text-center text-xl font-semibold">Conecta tu tienda Shopify</h2>
      <ul className="space-y-2 text-sm">
        {BENEFITS.map((b) => (
          <li key={b} className="flex items-center gap-2">
            <Check className="size-4 text-primary" aria-hidden />
            {b}
          </li>
        ))}
      </ul>
      <form onSubmit={connect} className="space-y-3" noValidate>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              onBlur={() => setTouched(true)}
              placeholder="mitienda"
              aria-label="Dominio de la tienda"
              aria-invalid={touched && invalid}
              autoComplete="off"
            />
            <span className="shrink-0 text-sm text-muted-foreground">.myshopify.com</span>
          </div>
          {touched && invalid ? (
            <p role="alert" className="text-xs text-danger">
              Usa solo letras minúsculas, números y guiones.
            </p>
          ) : null}
        </div>
        <Button
          type="submit"
          size="lg"
          variant="action"
          className="w-full"
        >
          Conectar con Shopify
        </Button>
      </form>
      <details className="text-sm">
        <summary className="cursor-pointer font-medium">Permisos que pedimos</summary>
        <ul className="mt-2 space-y-1 text-muted-foreground">
          <li><code>read_products</code></li>
          <li><code>read_orders</code></li>
          <li className="text-xs">Solo los últimos 60 días de pedidos</li>
        </ul>
      </details>
    </Card>
  );
}
