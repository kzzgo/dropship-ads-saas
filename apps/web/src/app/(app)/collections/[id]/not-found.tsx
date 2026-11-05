import Link from "next/link";
import { Bookmark } from "lucide-react";
import { EmptyState } from "@/components/layout/empty-state";
import { Button } from "@/components/ui/button";

export default function CollectionNotFound() {
  return (
    <EmptyState
      icon={Bookmark}
      title="Colección no encontrada"
      description="Puede que la colección se haya eliminado o que el enlace sea incorrecto."
      action={
        <Button asChild>
          <Link href="/collections">Volver a colecciones</Link>
        </Button>
      }
    />
  );
}
