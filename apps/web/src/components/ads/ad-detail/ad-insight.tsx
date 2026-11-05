import { Lightbulb } from "lucide-react";
import type { Ad } from "@/types";
import { getAdInsight } from "@/lib/ad-insight";

export function AdInsight({ ad }: { ad: Ad }) {
  const text = getAdInsight(ad);
  if (!text) return null;
  return (
    <div className="flex gap-3 rounded-xl border border-primary/30 bg-brand-subtle p-4">
      <Lightbulb className="size-5 shrink-0 text-primary" aria-hidden />
      <p className="text-sm">{text}</p>
    </div>
  );
}
