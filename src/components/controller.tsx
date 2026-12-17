import { Controller } from "react-hook-form";
import { Plus } from "lucide-react";

export function ControllerField({
    name,
    control,
    label,
    rules = {},
    icon: Icon = Plus,
    rightIcon: RightIcon = null,
    onRightIconClick = () => { },
    ...props
}) {
    return (
        <Controller
            name={name}
            control={control}
            rules={rules}
            render={({ field, fieldState: { error } }) => (
                <div className="mb-5">
                    {label && (
                        <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary">
                            {Icon && (
                                <Icon size={17} className="text-brand-accent" />
                            )}
                            {label}
                        </label>
                    )}

                    <div className="relative">
                        <input
                            {...field}
                            {...props}
                            className={`w-full min-h-[52px] rounded-lg border bg-white px-4 py-3 pr-12 text-base outline-none transition placeholder:text-gray-400 focus:ring-2 focus:ring-brand-accent/20 ${error ? "border-red-500 focus:border-red-500" : "border-gray-300 focus:border-brand-accent"}`}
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
