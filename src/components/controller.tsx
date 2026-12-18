import { Controller, type Control, type FieldPath, type RegisterOptions } from "react-hook-form";
import { Plus, type LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";
import type { User } from "@/schema/auth";

type ControllerFieldProps = Omit<
  ComponentProps<"input">,
  "name" | "value" | "defaultValue" | "onChange" | "onBlur"
> & {
  name: FieldPath<User>;
  control: Control<User>;
  label?: string;
  rules?: RegisterOptions<User, FieldPath<User>>;
  icon?: LucideIcon;
  rightIcon?: LucideIcon;
  onRightIconClick?: () => void;
};

export function ControllerField({
  name,
  control,
  label,
  rules = {},
  icon: Icon = Plus,
  rightIcon: RightIcon,
  onRightIconClick = () => {},
  ...props
}: ControllerFieldProps) {
  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState: { error } }) => (
        <div className="mb-5">
          {label && (
            <label htmlFor={name} className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary">
              {Icon && <Icon size={17} className="text-brand-accent" />}
              {label}
            </label>
          )}

          <div className="relative">
            <input
              {...field}
              {...props}
              id={name}
              className={`w-full min-h-[52px] rounded-lg border bg-white px-4 py-3 pr-12 text-base text-gray-900 caret-brand-accent [color-scheme:light] outline-none transition placeholder:text-gray-400 focus:ring-2 focus:ring-brand-accent/20 ${error ? "border-red-500 focus:border-red-500" : "border-gray-300 focus:border-brand-accent"}`}
            />

            {RightIcon && (
              <button
                type="button"
                onClick={onRightIconClick}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-brand-accent"
                aria-label="Toggle password visibility"
              >
                <RightIcon size={18} />
              </button>
            )}
          </div>

          {error && (
            <span className="mt-1 block text-xs text-red-500">
              {error.message || "This field is required"}
            </span>
          )}
        </div>
      )}
    />
  );
}
