"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { deleteCollectionAction } from "@/app/(app)/collections/actions";

export function DeleteCollectionDialog({
  collection,
  open,
  onOpenChange,
  redirectTo,
}: {
  collection: { id: string; name: string };
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Ruta a la que ir tras eliminar (p. ej. desde el detalle). */
  redirectTo?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function confirm() {
    startTransition(async () => {
      const res = await deleteCollectionAction(collection.id);
      if (!res.ok) {
        toast.error("No se pudo eliminar la colección");
        return;
      }
      toast.success(`Colección «${collection.name}» eliminada`);
      onOpenChange(false);
      if (redirectTo) router.push(redirectTo);
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>¿Eliminar «{collection.name}»?</DialogTitle>
          <DialogDescription>
            Los anuncios no se borran, solo se quitan de esta colección.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button variant="destructive" loading={pending} onClick={confirm}>
            Eliminar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
