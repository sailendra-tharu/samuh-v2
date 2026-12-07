import { Check, ChevronDown } from 'lucide-react'
import { Select as SelectPrimitive } from '@base-ui/react/select'
import { cn } from '@/lib/utils'

export type SelectOption = {
  label: string
  value: string
  dotClassName?: string
}

type SelectProps = {
  value: string
  onValueChange: (value: string) => void
  options: SelectOption[]
  className?: string
  ariaLabel?: string
}

export function Select({
  value,
  onValueChange,
  options,
  className,
  ariaLabel,
}: SelectProps) {
  const selectedOption = options.find((option) => option.value === value)

  return (
    <SelectPrimitive.Root
      items={options}
      value={value}
      onValueChange={(nextValue) => {
        if (typeof nextValue === 'string') onValueChange(nextValue)
      }}
    >
      <SelectPrimitive.Trigger
        aria-label={ariaLabel}
        className={cn(
          'flex h-11 w-full min-w-0 items-center justify-between gap-3 rounded-lg border border-samuh-border bg-white px-3 text-sm font-medium text-samuh-navy shadow-xs transition-colors hover:bg-samuh-app-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-samuh-green/30 sm:min-w-36 sm:px-4',
          className
        )}
      >
        <span className="flex items-center gap-2">
          {selectedOption?.dotClassName && (
            <span
              className={cn(
                'block h-2.5 w-2.5 rounded-full',
                selectedOption.dotClassName
              )}
            />
          )}
          <span>{selectedOption?.label ?? value}</span>
        </span>
        <SelectPrimitive.Icon>
          <ChevronDown className="size-4 shrink-0 text-samuh-muted transition-transform data-[popup-open]:rotate-180" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Positioner
          className="z-[100] outline-none"
          side="bottom"
          align="start"
          sideOffset={8}
          alignItemWithTrigger={false}
          collisionAvoidance={{
            side: 'none',
            align: 'shift',
            fallbackAxisSide: 'none',
          }}
        >
          <SelectPrimitive.Popup className="w-[var(--anchor-width)] max-w-[calc(100vw-2rem)] rounded-xl border border-samuh-border bg-white p-1.5 shadow-lg">
            <SelectPrimitive.List className="max-h-[min(15rem,var(--available-height))] overflow-y-auto">
              {options.map((option) => (
                <SelectPrimitive.Item
                  key={option.value}
                  value={option.value}
                  className="flex cursor-default items-center justify-between rounded-lg px-3 py-2.5 text-sm text-samuh-navy outline-none transition-colors data-highlighted:bg-samuh-app-bg"
                >
                  <div className="flex items-center gap-2">
                    {option.dotClassName && (
                      <span
                        className={cn(
                          'block h-2.5 w-2.5 rounded-full',
                          option.dotClassName
                        )}
                      />
                    )}
                    <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                  </div>
                  <SelectPrimitive.ItemIndicator>
                    <Check className="size-4 text-samuh-green" />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.List>
          </SelectPrimitive.Popup>
        </SelectPrimitive.Positioner>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}
