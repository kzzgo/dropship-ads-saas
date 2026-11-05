import { Fragment } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type StepperStep = { id: string; label: string; optional?: boolean };

export function Stepper({
  steps,
  current,
}: {
  steps: StepperStep[];
  current: number;
}) {
  return (
    <ol className="flex items-center gap-2" aria-label="Progreso">
      {steps.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <Fragment key={s.id}>
            <li
              className="flex items-center gap-2"
              aria-current={active ? "step" : undefined}
            >
              <span
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-full border-2 text-xs font-semibold",
                  done && "border-primary bg-primary text-primary-foreground",
                  active && "border-primary text-primary",
                  !done && !active && "border-border text-muted-foreground",
                )}
              >
                {done ? <Check className="size-3.5" aria-hidden /> : i + 1}
              </span>
              <span className="hidden text-xs font-medium sm:inline">
                {s.label}
                {s.optional && (
                  <span className="text-muted-foreground"> (opcional)</span>
                )}
              </span>
            </li>
            {i < steps.length - 1 && (
              <li
                aria-hidden
                className={cn(
                  "h-0.5 flex-1",
                  done ? "bg-primary" : "bg-border",
                )}
              />
            )}
          </Fragment>
        );
      })}
    </ol>
  );
}
