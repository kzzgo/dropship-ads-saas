"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Bookmark, BookmarkCheck, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
  saveAdToCollectionsAction,
} from "@/app/(app)/collections/actions";
import { COLLECTION_NAME_MAX } from "@/lib/collections-config";
import type { Collection } from "@/types";

type Item = Pick<Collection, "id" | "name" | "adIds">;

export function SaveToCollection({
  adId,
  collections,
  saved = false,
  variant = "outline",
  size = "sm",
  className,
}: {
  adId: string;
  /** Colecciones del usuario (solo `name`). */
  collections: Item[];
  saved?: boolean;
  variant?: "outline" | "default" | "secondary" | "ghost";
  size?: "sm" | "default" | "lg" | "icon";
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant={saved ? "default" : variant}
          size={size}
          className={className}
          onClick={(e) => e.stopPropagation()}
        >
          {saved ? <BookmarkCheck /> : <Bookmark />}
          {saved ? "Guardado" : "Guardar en colección"}
        </Button>
      </DialogTrigger>
      <DialogContent onClick={(e) => e.stopPropagation()} className="sm:max-w-md">
        {open ? (
          <SaveForm adId={adId} collections={collections} onDone={() => setOpen(false)} />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function SaveForm({
  adId,
  collections,
  onDone,
}: {
  adId: string;
  collections: Item[];
  onDone: () => void;
}) {
  // Estado inicial = colecciones que ya contienen el ad (equivale a `listCollectionsForAd`).
  const initial = collections.filter((c) => c.adIds.includes(adId)).map((c) => c.id);
  const [selected, setSelected] = useState<string[]>(initial);
  const [created, setCreated] = useState<{ id: string; name: string }[]>([]);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [quota, setQuota] = useState(false);
  const [pending, startTransition] = useTransition();

  const rows: (Item & { isNew?: boolean })[] = [
    ...collections,
    ...created.map((c) => ({ ...c, adIds: [], isNew: true })),
  ];

  function toggle(id: string) {
    setQuota(false);
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function createInline() {
    const name = newName.trim();
    if (!name) return;
    startTransition(async () => {
      const res = await createCollectionAction(name);
      if (!res.ok) {
        setNameError(
          res.code === "name_taken"
            ? "Ya tienes una colección con ese nombre"
            : "El nombre debe tener entre 1 y 60 caracteres",
        );
        return;
      }
      setCreated((prev) => [...prev, { id: res.id, name }]);
      setSelected((prev) => [...prev, res.id]);
      setNewName("");
      setNameError(null);
      setCreating(false);
    });
  }

  function save() {
    const removeFrom = initial.filter((id) => !selected.includes(id));
    const toAdd = selected.filter((id) => !initial.includes(id));
    if (!toAdd.length && !removeFrom.length) {
      onDone();
      return;
    }
    startTransition(async () => {
      const res = await saveAdToCollectionsAction(adId, selected, removeFrom);
      if (!res.ok) {
        if (res.code === "quota_exceeded") setQuota(true);
        else toast.error("No se pudo guardar el anuncio");
        return;
      }
      if (selected.length === 1) {
        const name = rows.find((c) => c.id === selected[0])?.name;
        toast.success(`Guardado en «${name}»`);
      } else if (selected.length > 1) {
        toast.success(`Guardado en ${selected.length} colecciones`);
      } else {
        toast.success("Quitado de las colecciones");
      }
      onDone();
    });
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Guardar en colección</DialogTitle>
        <DialogDescription>Elige dónde quieres guardar este anuncio.</DialogDescription>
      </DialogHeader>

      {quota ? (
        // INTEGRATION(plan_limits.saved_ads_max): 402 quota_exceeded
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-primary/30 bg-brand-subtle p-3 text-sm"
        >
          <span>Has llegado al límite de anuncios guardados de tu plan</span>
          <Button asChild variant="action" size="sm">
            <Link href="/billing">Mejorar plan</Link>
          </Button>
        </div>
      ) : null}

      <div className="max-h-72 space-y-0.5 overflow-y-auto py-1">
        {rows.map((c) => (
          <label
            key={c.id}
            className="flex h-10 cursor-pointer items-center gap-3 rounded-lg px-3 hover:bg-muted/50"
          >
            <Checkbox checked={selected.includes(c.id)} onCheckedChange={() => toggle(c.id)} />
            <span className="min-w-0 flex-1 truncate text-sm font-medium">{c.name}</span>
            <span className="text-xs text-muted-foreground tabular">{c.adIds.length}</span>
          </label>
        ))}
        {creating ? (
          <div className="px-3 py-1">
            <Input
              autoFocus
              value={newName}
              maxLength={COLLECTION_NAME_MAX}
              placeholder="Nombre y pulsa Enter"
              aria-label="Nombre de la nueva colección"
              aria-invalid={nameError ? true : undefined}
              disabled={pending}
              onChange={(e) => {
                setNewName(e.target.value);
                setNameError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  createInline();
                } else if (e.key === "Escape") {
                  e.stopPropagation();
                  setCreating(false);
                  setNewName("");
                  setNameError(null);
                }
              }}
            />
            {nameError ? (
              <p role="alert" className="mt-1 text-xs text-destructive">
                {nameError}
              </p>
            ) : null}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted-foreground outline-none hover:bg-muted/50 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Plus className="size-4" aria-hidden /> Nueva colección
          </button>
        )}
      </div>

      <DialogFooter>
        <Button variant="action" onClick={save} loading={pending}>
          Guardar
        </Button>
      </DialogFooter>
    </>
  );
}
