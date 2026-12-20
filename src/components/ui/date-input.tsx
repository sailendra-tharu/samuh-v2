import * as React from "react";
import clsx from "clsx";
import { CalendarDays } from "lucide-react";

type DateInputProps = Omit<React.ComponentProps<"input">, "type" | "onChange"> & {
  onChange?: (value: string) => void;
};

function DateInput({ className, onChange, ...props }: DateInputProps) {
  return (
    <div className="relative min-w-0 flex-1">
      <CalendarDays
        size={16}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
        aria-hidden="true"
      />
      <input
        type="date"
        data-slot="date-input"
        className={clsx(
          "h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-800 outline-none transition",
          "focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15",
          "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        onChange={(event) => onChange?.(event.target.value)}
        {...props}
      />
    </div>
  );
}

export { DateInput };
