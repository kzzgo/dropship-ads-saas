import Link from "next/link";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";

export function MissingKeysBanner() {
  return (
    <div
      role="alert"
      className="flex gap-3 rounded-xl border bg-warning-subtle p-3 text-sm"
    >
      <KeyRound className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
      <div className="space-y-2">
        <p>Conecta tus API keys de Claude y kie.ai para generar</p>
        <Button size="xs" asChild>
          <Link href="/settings/keys">Conecta tus API keys</Link>
        </Button>
      </div>
    </div>
  );
}
