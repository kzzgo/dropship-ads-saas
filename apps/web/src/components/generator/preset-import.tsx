"use client";

import { useRef, useState } from "react";

export function PresetImport({
  onImport,
  error,
}: {
  /** Handler de importación existente (recibe el input con el fichero). */
  onImport: (input: HTMLInputElement) => void | Promise<void>;
  error?: string | null;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setOver(false);
    const file = e.dataTransfer.files?.[0];
    const input = ref.current;
    if (!file || !input) return;
    const dt = new DataTransfer();
    dt.items.add(file);
    input.files = dt.files;
    void onImport(input);
  }

  return (
    <div className="space-y-1.5">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={`rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground hover:bg-muted/40 ${over ? "bg-muted/40" : ""}`}
      >
        Arrastra un preset .md o{" "}
        <label
          htmlFor="preset-file"
          className="cursor-pointer font-semibold text-foreground underline-offset-2 hover:underline"
        >
          selecciona archivo
        </label>
        <input
          ref={ref}
          id="preset-file"
          type="file"
          accept=".md"
          className="sr-only"
          onChange={(e) => void onImport(e.currentTarget)}
        />
      </div>
      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
