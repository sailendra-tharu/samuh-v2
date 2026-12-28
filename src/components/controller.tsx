import { Controller, type Control, type FieldPath, type FieldValues, type RegisterOptions } from "react-hook-form";
import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { Button } from "@/components/button";
import { Input } from "@/components/ui/input";
import Text from "@/components/text";

type ControllerFieldProps<TFieldValues extends FieldValues> = Omit<
  ComponentProps<"input">,
  "name" | "value" | "defaultValue" | "onChange" | "onBlur"
> & {
  name: FieldPath<TFieldValues>;
  control: Control<TFieldValues>;
  label?: string;
  rules?: RegisterOptions<TFieldValues, FieldPath<TFieldValues>>;
  icon?: LucideIcon;
  rightIcon?: LucideIcon;
  onRightIconClick?: () => void;
};

export function ControllerField<TFieldValues extends FieldValues>({
  name,
  control,
  label,
  rules = {},
  icon: Icon,
  rightIcon: RightIcon,
  onRightIconClick = () => {},
  ...props
}: ControllerFieldProps<TFieldValues>) {
  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState: { error } }) => (
        <div className="mb-5">
          {label && (
            <label
              htmlFor={name}
              className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary"
            >
              {Icon && <Icon size={17} className="text-brand-accent" />}
              <Text as="span" size="sm" weight="semibold">
                {label}
              </Text>
            </label>
          )}

          <div className="relative">
            <Input
              {...field}
              {...props}
              id={name}
              className={`w-full min-h-[52px] rounded-lg border bg-white px-4 py-3 pr-12 text-base text-gray-900  outline-none transition placeholder:text-gray-400 placeholder:text-gray-400
                          placeholder:font-normal placeholder:text-sm focus:ring-2 focus:ring-brand-accent/20 ${error ? "border-red-500 focus:border-red-500" : "border-gray-300 focus:border-brand-accent"}`}
            />

            {RightIcon && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onRightIconClick}
                className="absolute right-3 top-1/2 -translate-y-1/2 !h-auto !w-auto !rounded-none !p-0 text-gray-500 hover:text-brand-accent"
                aria-label="Toggle password visibility"
              >
                <RightIcon size={18} />
              </Button>
            )}
          </div>

          {error && (
            <Text size="xs" className="mt-1 block text-red-500">
              {error.message || "This field is required"}
            </Text>
          )}
        </div>
      )}
    />
  );
}
