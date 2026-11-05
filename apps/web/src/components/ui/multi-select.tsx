"use client"

import * as React from "react"
import { Check, ChevronDown } from "lucide-react"
import { cn } from "cn"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export type MultiSelectOption = {
  value: string
  label: string
  icon?: React.ReactNode
  disabled?: boolean
  /** Elemento a la derecha de la etiqueta (p. ej. un Badge "soon"). */
  badge?: React.ReactNode
}

export type MultiSelectProps = {
  options: MultiSelectOption[]
  value: string[]
  onChange: (value: string[]) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  className?: string
}

function summarize(labels: string[], max = 2) {
  if (labels.length <= max) return labels.join(", ")
  return `${labels.slice(0, max).join(", ")} +${labels.length - max}`
}

function MultiSelect({
  options,
  value,
  onChange,
  placeholder = "Seleccionar",
  searchPlaceholder = "Buscar…",
  emptyText = "Sin resultados",
  className,
}: MultiSelectProps) {
  const [open, setOpen] = React.useState(false)
  const listId = React.useId()
  const selectedLabels = options
    .filter((o) => value.includes(o.value))
    .map((o) => o.label)

  function toggle(v: string) {
    onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v])
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          data-slot="multi-select-trigger"
          className={cn(
            "flex h-9 w-full items-center justify-between gap-1.5 rounded-lg border border-input bg-background py-2 pr-2 pl-3 text-base whitespace-nowrap shadow-xs transition-colors outline-none select-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-50",
            className
          )}
        >
          <span
            className={cn(
              "truncate",
              selectedLabels.length === 0 && "text-muted-foreground"
            )}
          >
            {selectedLabels.length ? summarize(selectedLabels) : placeholder}
          </span>
          <ChevronDown
            aria-hidden
            className="pointer-events-none size-4 shrink-0 text-muted-foreground"
          />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-(--radix-popover-trigger-width) min-w-52 p-0 shadow-pop"
      >
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList id={listId}>
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
              {options.map((o) => {
                const selected = value.includes(o.value)
                return (
                  <CommandItem
                    key={o.value}
                    value={o.label}
                    disabled={o.disabled}
                    onSelect={() => toggle(o.value)}
                    className="h-8 rounded-md text-sm"
                  >
                    {o.icon}
                    <span className="flex-1 truncate">{o.label}</span>
                    {o.badge}
                    <Check
                      className={cn(
                        "size-4 text-primary",
                        selected ? "opacity-100" : "opacity-0"
                      )}
                    />
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </CommandList>
          <CommandSeparator />
          <div className="flex justify-end p-1">
            <button
              type="button"
              disabled={value.length === 0}
              onClick={() => onChange([])}
              className="rounded-md px-2 py-1 text-xs font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
            >
              Limpiar
            </button>
          </div>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

export { MultiSelect }
