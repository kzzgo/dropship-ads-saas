import { Check, Clock, X } from "lucide-react";
import { IOSSpinner } from "@/components/amicro/ios-spinner";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import type { GenerationStatus } from "@/lib/ai/types";

type Variant = "neutral" | "info" | "success" | "danger";

export const RUN_STATUS_MAP: Record<
  GenerationStatus,
  { variant: Variant; label: string; icon: ReactNode }
> = {
  waiting: { variant: "neutral", label: "En cola", icon: <Clock aria-hidden /> },
  queuing: { variant: "neutral", label: "En cola", icon: <Clock aria-hidden /> },
  generating: {
    variant: "info",
    label: "Generando",
    icon: <IOSSpinner className="size-3.5" />,
  },
  success: { variant: "success", label: "Listo", icon: <Check aria-hidden /> },
  fail: { variant: "danger", label: "Error", icon: <X aria-hidden /> },
};

export function RunStatusBadge({ status }: { status: GenerationStatus }) {
  const s = RUN_STATUS_MAP[status];
  return (
    <Badge variant={s.variant} data-testid="run-status" data-status={status}>
      {s.icon}
      {s.label}
    </Badge>
  );
}
