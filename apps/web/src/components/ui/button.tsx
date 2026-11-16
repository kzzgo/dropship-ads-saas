"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"
import { PulseDots } from "@/components/amicro/pulse-dots"
import { useMagnetic } from "@/components/amicro/magnetic-button"

const ACTION =
  "bg-action border-action-border text-action-foreground font-semibold shadow-action " +
  "relative overflow-hidden transition-[filter,box-shadow,translate,scale] duration-200 " +
  "motion-safe:hover:-translate-y-px motion-safe:active:scale-[0.98] " +
  "before:pointer-events-none before:absolute before:inset-0 before:-translate-x-full " +
  "before:bg-[linear-gradient(110deg,transparent_30%,oklch(1_0_0/0.4)_50%,transparent_70%)] " +
  "motion-safe:before:transition-transform motion-safe:before:duration-200 " +
  "motion-safe:hover:before:translate-x-full " +
  "hover:brightness-106 hover:shadow-action-hover " +
  "active:brightness-95 active:shadow-action " +
  "focus-visible:border-action-border focus-visible:ring-ring/50 " +
  "disabled:brightness-75 disabled:saturate-50 disabled:shadow-none " +
  "aria-expanded:brightness-106 [&_svg]:text-action-foreground"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        action: ACTION,
        // alias de `action` (no borrar: evita romper usos existentes)
        lime: ACTION,
        inverse: "bg-inverse text-inverse-foreground hover:bg-inverse/90",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90 focus-visible:ring-destructive/30",
        link: "text-foreground underline-offset-4 hover:underline",
      },
      size: {
        xs: "h-6 gap-1 rounded-md px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 px-3 text-sm [&_svg:not([class*='size-'])]:size-3.5",
        default: "h-9 gap-2 px-4 text-base",
        lg: "h-10 gap-2 px-5 text-base",
        icon: "size-8",
        "icon-xs": "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-7",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  loading = false,
  disabled,
  children,
  ref,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    loading?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"
  // Tirón magnético solo en `action` (y su alias `lime`); sin wrapper, así que `asChild`,
  // foco, teclado y layout no cambian. Apagado con disabled/loading.
  const localRef = React.useRef<HTMLElement | null>(null)
  const magnetic = (variant === "action" || variant === "lime") && !disabled && !loading
  useMagnetic(localRef, magnetic)
  const setRef = React.useCallback(
    (node: HTMLElement | null) => {
      localRef.current = node
      if (typeof ref === "function") ref(node as HTMLButtonElement | null)
      else if (ref) (ref as React.RefObject<HTMLButtonElement | null>).current = node as HTMLButtonElement | null
    },
    [ref],
  )

  return (
    <Comp
      ref={setRef}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading ? <PulseDots /> : null}
          {children}
        </>
      )}
    </Comp>
  )
}

export { Button, buttonVariants }
