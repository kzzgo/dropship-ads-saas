import Link from "next/link";
import { SearchX } from "lucide-react";
import { EmptyState } from "@/components/layout/empty-state";
import { Button } from "@/components/ui/button";

export default function AdNotFound() {
  return (
    <EmptyState
      icon={SearchX}
      title="Anuncio no encontrado"
      description="Puede que el anuncio ya no esté disponible o que el enlace sea incorrecto."
      action={
        <Button asChild>
          <Link href="/ads">Volver a anuncios</Link>
        </Button>
      }
    />
  );
}
