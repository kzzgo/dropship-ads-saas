"use client";

import { useState } from "react";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CollectionNameDialog } from "@/components/collections/collection-name-dialog";
import { DeleteCollectionDialog } from "@/components/collections/delete-collection-dialog";

export function CollectionDetailActions({ collection }: { collection: { id: string; name: string } }) {
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setRenaming(true)}>
        <Pencil /> Renombrar
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" aria-label="Más acciones">
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem variant="destructive" onSelect={() => setDeleting(true)}>
            <Trash2 /> Eliminar
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <CollectionNameDialog
        mode="rename"
        collection={collection}
        open={renaming}
        onOpenChange={setRenaming}
      />
      <DeleteCollectionDialog
        collection={collection}
        open={deleting}
        onOpenChange={setDeleting}
        redirectTo="/collections"
      />
    </>
  );
}
