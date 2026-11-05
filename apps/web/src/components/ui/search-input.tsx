"use client"

import * as React from "react"
import { Search, X } from "lucide-react"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type SearchInputProps = Omit<
  React.ComponentProps<"input">,
  "value" | "defaultValue" | "onChange" | "type"
> & {
  value?: string
  defaultValue?: string
  variant?: "default" | "filled"
  /** Se llama al pulsar Enter. */
  onSearch?: (value: string) => void
  onClear?: () => void
  onValueChange?: (value: string) => void
}

function SearchInput({
  value,
  defaultValue = "",
  variant = "default",
  onSearch,
  onClear,
  onValueChange,
  onKeyDown,
  className,
  ...props
}: SearchInputProps) {
  const controlled = value !== undefined
  const [inner, setInner] = React.useState(defaultValue)
  const current = controlled ? value : inner
  const inputRef = React.useRef<HTMLInputElement>(null)

  function update(next: string) {
    if (!controlled) setInner(next)
    onValueChange?.(next)
  }

  return (
    <div data-slot="search-input" className={cn("relative", className)}>
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        ref={inputRef}
        type="search"
        value={current}
        onChange={(e) => update(e.target.value)}
        onKeyDown={(e) => {
          onKeyDown?.(e)
          if (e.key === "Enter" && !e.defaultPrevented) {
            onSearch?.(e.currentTarget.value)
          }
        }}
        className={cn(
          "pl-9 [&::-webkit-search-cancel-button]:appearance-none",
          current && "pr-9",
          variant === "filled" && "border-transparent bg-muted shadow-none"
        )}
        {...props}
      />
      {current ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label="Limpiar búsqueda"
          className="absolute top-1/2 right-2 -translate-y-1/2"
          onClick={() => {
            update("")
            onClear?.()
            inputRef.current?.focus()
          }}
        >
          <X />
        </Button>
      ) : null}
    </div>
  )
}

export { SearchInput }
