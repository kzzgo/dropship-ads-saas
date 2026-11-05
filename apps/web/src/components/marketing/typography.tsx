import { cn } from "@/lib/utils";

export function Label({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-block font-mono text-[clamp(0.6875rem,0.78vw,0.8125rem)] tracking-[0.16em] text-muted-foreground uppercase",
        className,
      )}
      {...props}
    />
  );
}

export function Display({
  as: Tag = "h1",
  className,
  ...props
}: React.ComponentProps<"h1"> & { as?: "h1" | "h2" }) {
  return (
    <Tag
      className={cn(
        "mt-3.5 max-w-[14ch] text-[clamp(2.5rem,5.2vw,4.75rem)] leading-[1.05] font-medium tracking-[-0.03em]",
        className,
      )}
      {...props}
    />
  );
}

export function H2({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2
      className={cn(
        "mt-3.5 max-w-[18ch] text-[clamp(1.75rem,3.2vw,3.35rem)] leading-[1.1] font-medium tracking-[-0.025em]",
        className,
      )}
      {...props}
    />
  );
}

export function Lede({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      className={cn(
        "mt-5 max-w-2xl text-[clamp(1rem,1.15vw,1.2rem)] leading-[1.55] text-ink-secondary",
        className,
      )}
      {...props}
    />
  );
}
