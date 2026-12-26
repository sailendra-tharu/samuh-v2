
import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { z } from "zod";

import { Button } from "@/components/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type FormValue = string | number | boolean;

export type FormField = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "date" | "number" | "select" | "textarea";
  placeholder?: string;
  required?: boolean;
  options?: { label: string; value: string }[];
};

type FormModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  fields: FormField[];
  initialValues?: Record<string, FormValue>;
  submitLabel: string;
  onSubmit: (values: Record<string, FormValue>) => void;
  onFieldChange?: (name: string, value: string, form: HTMLFormElement) => void;
  schema?: z.ZodType;
};

function FormModal({
  open,
  onOpenChange,
  title,
  description,
  fields,
  initialValues,
  submitLabel,
  onSubmit,
  onFieldChange,
  schema,
}: FormModalProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Clear errors when opening a new form or editing another member
  useEffect(() => {
    setErrors({});
  }, [open, initialValues]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const parsedValues = Object.fromEntries(
      fields.map((field) => {
        const value = String(formData.get(field.name) ?? "");

        return [
          field.name,
          field.type === "number" ? Number(value) || 0 : value,
        ];
      }),
    );

    // Zod validation
    if (schema) {
      const result = schema.safeParse(parsedValues);

      if (!result.success) {
        const fieldErrors: Record<string, string> = {};

        result.error.issues.forEach((issue) => {
          const fieldName = String(issue.path[0] ?? "");

          if (fieldName && !fieldErrors[fieldName]) {
            fieldErrors[fieldName] = issue.message;
          }
        });

        setErrors(fieldErrors);
        return;
      }

      setErrors({});
      onSubmit(result.data as Record<string, FormValue>);
    } else {
      // Fallback when no schema is provided
      const missingFields: Record<string, string> = {};

      fields.forEach((field) => {
        if (
          field.required &&
          !String(parsedValues[field.name] ?? "").trim()
        ) {
          missingFields[field.name] = `${field.label} is required`;
        }
      });

      if (Object.keys(missingFields).length > 0) {
        setErrors(missingFields);
        return;
      }

      onSubmit(parsedValues);
    }

    onOpenChange(false);
  };

  const handleFieldChange = (
    name: string,
    value: string,
    form: HTMLFormElement,
  ) => {
    setErrors((previous) => {
      const updated = { ...previous };
      delete updated[name];
      return updated;
    });

    onFieldChange?.(name, value, form);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="!max-h-[75vh] !max-w-lg !gap-3 !p-4 sm:!p-5">
        <DialogHeader className="-mx-4 -mt-4 rounded-t-2xl bg-emerald-600 px-4 py-3 text-white sm:-mx-5 sm:-mt-5 sm:px-5">
          <DialogTitle className="!text-white">{title}</DialogTitle>
          <DialogDescription className="!text-white">
            {description}
          </DialogDescription>
        </DialogHeader>

        <form
          key={JSON.stringify(initialValues ?? {})}
          onSubmit={handleSubmit}
          onChange={(event) => {
            const target = event.target;

            if (
              target instanceof HTMLInputElement ||
              target instanceof HTMLTextAreaElement ||
              target instanceof HTMLSelectElement
            ) {
              handleFieldChange(
                target.name,
                target.value,
                event.currentTarget,
              );
            }
          }}
          className="hide-scrollbar min-h-0 space-y-3 overflow-y-auto"
        >
          <div className="grid min-w-0 grid-cols-1 gap-2.5 sm:grid-cols-2">
            {fields.map((field) => (
              <label
                key={field.name}
                className={`flex min-w-0 flex-col gap-1.5 text-sm font-medium text-slate-700 ${
                  field.type === "textarea" ? "sm:col-span-2" : ""
                }`}
              >
                {field.label}

                {field.type === "select" ? (
                  <Select
                    name={field.name}
                    defaultValue={String(initialValues?.[field.name] ?? "")}
                    aria-invalid={!!errors[field.name]}
                    className="min-w-0 max-w-full"
                  >
                    <option value="">
                      Select {field.label.toLowerCase()}
                    </option>

                    {field.options?.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                ) : field.type === "textarea" ? (
                  <textarea
                    name={field.name}
                    defaultValue={String(initialValues?.[field.name] ?? "")}
                    aria-invalid={!!errors[field.name]}
                    className="min-h-20 w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
                  />
                ) : (
                  <Input
                    name={field.name}
                    type={field.type ?? "text"}
                    defaultValue={String(initialValues?.[field.name] ?? "")}
                    placeholder={field.placeholder}
                    aria-invalid={!!errors[field.name]}
                  />
                )}

                {errors[field.name] && (
                  <span className="text-xs font-normal text-red-500">
                    {errors[field.name]}
                  </span>
                )}
              </label>
            ))}
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="!border-red-600 !bg-red-600 !px-4 !py-2 text-sm !text-white hover:!border-red-700 hover:!bg-red-700"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              className="!bg-emerald-600 !px-4 !py-2 text-sm text-white hover:!bg-emerald-700"
            >
              {submitLabel}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default FormModal;
