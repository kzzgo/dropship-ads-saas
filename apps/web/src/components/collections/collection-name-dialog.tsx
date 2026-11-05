"use client";

import { useState, useTransition, type FormEvent, type ReactNode } from "react";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  createCollectionAction,
  renameCollectionAction,
} from "@/app/(app)/collections/actions";
import { COLLECTION_NAME_MAX } from "@/lib/collections-config";

type Props = {
  mode: "create" | "rename";
  collection?: { id: string; name: string };
  /** Si se pasa, el diálogo es no controlado y se abre con este elemento. */
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

function NameForm({
  mode,
  collection,
  onDone,
}: {
  mode: "create" | "rename";
  collection?: { id: string; name: string };
  onDone: () => void;
}) {
  const router = useRouter();
  const [name, setName] = useState(collection?.name ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const title = mode === "create" ? "Nueva colección" : "Renombrar colección";

  function submit(e: FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Escribe un nombre");
      return;
    }
    startTransition(async () => {
      const res =
        mode === "create"
          ? await createCollectionAction(trimmed)
          : await renameCollectionAction(collection!.id, trimmed);
      if (!res.ok) {
        setError(
          res.code === "name_taken"
            ? "Ya tienes una colección con ese nombre"
            : "El nombre debe tener entre 1 y 60 caracteres",
        );
        return;
      }
      toast.success(mode === "create" ? `Colección «${trimmed}» creada` : "Colección renombrada");
      onDone();
      if (mode === "create" && "id" in res) router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription className="sr-only">
          Escribe el nombre de la colección (máximo {COLLECTION_NAME_MAX} caracteres).
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-1.5">
        <Input
          autoFocus
          value={name}
          maxLength={COLLECTION_NAME_MAX}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          placeholder="Nombre de la colección"
          aria-label="Nombre de la colección"
          aria-invalid={error ? true : undefined}
        />
        <div className="flex items-start justify-between gap-2">
          <p role="alert" className="text-xs text-destructive">
            {error}
          </p>
          <span className="shrink-0 text-2xs text-muted-foreground tabular">
            {name.length}/{COLLECTION_NAME_MAX}
          </span>
        </div>
      </div>
      <DialogFooter>
        <Button type="button" variant="ghost" onClick={onDone}>
          Cancelar
        </Button>
        <Button type="submit" variant="action" loading={pending}>
          Guardar
        </Button>
      </DialogFooter>
    </form>
  );
}

export function CollectionNameDialog({ mode, collection, trigger, open, onOpenChange }: Props) {
  const [inner, setInner] = useState(false);
  const controlled = open !== undefined;
  const isOpen = controlled ? open : inner;
  const setOpen = (v: boolean) => {
    if (!controlled) setInner(v);
    onOpenChange?.(v);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      {trigger ? <DialogTrigger asChild>{trigger}</DialogTrigger> : null}
      <DialogContent className="sm:max-w-md">
        {/* Se remonta al abrir para reiniciar el estado del formulario. */}
        {isOpen ? <NameForm mode={mode} collection={collection} onDone={() => setOpen(false)} /> : null}
      </DialogContent>
    </Dialog>
  );
}
