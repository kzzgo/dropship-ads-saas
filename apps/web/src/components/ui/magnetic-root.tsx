"use client"

import * as React from "react"
import { Slot } from "radix-ui"

type Props = React.ComponentProps<"button"> & { asChild?: boolean; magnetic?: boolean }

/**
 * Raíz de `Button` para `action`/`lime`. Monta el tirón magnético solo si hay puntero fino,
 * sin reduced-motion y `magnetic` (no disabled/loading); `motion` se descarga con `import()`
 * en ese momento, así que ninguna otra variante lo arrastra.
 */
export function MagneticRoot({ asChild, magnetic, ref, ...props }: Props) {
  const local = React.useRef<HTMLElement | null>(null)

  React.useEffect(() => {
    const el = local.current
    if (!magnetic || !el) return
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)")
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    let off: (() => void) | undefined
    let gen = 0
    const sync = () => {
      const want = fine.matches && !reduce.matches
      if (!want) {
        gen++
        off?.()
        off = undefined
        return
      }
      if (off) return
      const mine = ++gen
      import("@/components/amicro/magnetic-button").then((m) => {
        if (mine === gen && !off) off = m.attachMagnetic(el)
      })
    }
    sync()
    fine.addEventListener("change", sync)
    reduce.addEventListener("change", sync)
    return () => {
      gen++
      fine.removeEventListener("change", sync)
      reduce.removeEventListener("change", sync)
      off?.()
    }
  }, [magnetic])

  const setRef = React.useCallback(
    (node: HTMLElement | null) => {
      local.current = node
      if (typeof ref === "function") ref(node as HTMLButtonElement | null)
      else if (ref) (ref as React.RefObject<HTMLButtonElement | null>).current = node as HTMLButtonElement | null
    },
    [ref],
  )

  const Comp = asChild ? Slot.Root : "button"
  return <Comp ref={setRef} {...props} />
}
