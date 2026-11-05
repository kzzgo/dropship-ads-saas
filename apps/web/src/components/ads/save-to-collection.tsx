"use client";

import { Bookmark, BookmarkCheck } from "lucide-react";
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
import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import type { Collection } from "@/types";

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
  collections: Pick<Collection, "id" | "name" | "adIds">[];
  saved?: boolean;
  variant?: "outline" | "default" | "secondary" | "ghost";
  size?: "sm" | "default" | "lg" | "icon";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);

  function toggle(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function save() {
    toast.success(
      selected.length
        ? `Guardado en ${selected.length} colección(es) (mock)`
        : "Selecciona al menos una colección",
    );
    if (selected.length) setOpen(false);
  }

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
      <DialogContent
        onClick={(e) => e.stopPropagation()}
        className="sm:max-w-md"
      >
        <DialogHeader>
          <DialogTitle>Guardar en colección</DialogTitle>
          <DialogDescription>
            Ad <code className="text-xs">{adId}</code> — UI mock, sin persistencia.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2">
          {collections.map((c) => (
            <label
              key={c.id}
              className="flex cursor-pointer items-center gap-3 rounded-lg border border-border px-3 py-2 hover:bg-muted/40"
            >
              <Checkbox
                checked={selected.includes(c.id)}
                onCheckedChange={() => toggle(c.id)}
              />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium">{c.name}</div>
                <div className="truncate text-xs text-muted-foreground">
                  {c.adIds.length} ads
                </div>
              </div>
            </label>
          ))}
        </div>
        <DialogFooter>
          <Button onClick={save}>Guardar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
