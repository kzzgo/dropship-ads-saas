"use client";

import { AlertTriangle } from "lucide-react";
import { EmptyState } from "@/components/layout/empty-state";
import { Button } from "@/components/ui/button";

export default function AdsError({ reset }: { error: Error; reset: () => void }) {
  return (
    <EmptyState
      variant="error"
      icon={AlertTriangle}
      title="No pudimos cargar los anuncios"
      description="Ha ocurrido un error inesperado. Inténtalo de nuevo."
      action={<Button onClick={() => reset()}>Reintentar</Button>}
    />
  );
}
