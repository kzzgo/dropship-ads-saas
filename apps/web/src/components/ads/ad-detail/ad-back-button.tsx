"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Vuelve con `router.back()` si hay historial (conserva filtros de /ads); si no, a /ads. */
export function AdBackButton() {
  const router = useRouter();
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label="Volver"
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/ads"))}
    >
      <ArrowLeft />
    </Button>
  );
}
