import type { FormEvent } from "react";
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
}: FormModalProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const parsedValues = Object.fromEntries(
      fields.map((field) => {
        const value = String(formData.get(field.name) ?? "");
        return [field.name, field.type === "number" ? Number(value) || 0 : value];
      }),
    );
    onSubmit(parsedValues);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="!max-h-[75vh] !max-w-lg !gap-3 !p-4 sm:!p-5">
        <DialogHeader className="-mx-4 -mt-4 rounded-t-2xl bg-emerald-600 px-4 py-3 text-white sm:-mx-5 sm:-mt-5 sm:px-5">
          <DialogTitle className="!text-white">{title}</DialogTitle>
          <DialogDescription className="!text-white">{description}</DialogDescription>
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
              onFieldChange?.(target.name, target.value, event.currentTarget);
            }
          }}
          className="hide-scrollbar min-h-0 space-y-3 overflow-y-auto"
        >
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {fields.map((field) => (
              <label
                key={field.name}
                className={`flex flex-col gap-1.5 text-sm font-medium text-slate-700 ${field.type === "textarea" ? "sm:col-span-2" : ""}`}
              >
                {field.label}
                {field.type === "select" ? (
                  <Select
                    name={field.name}
                    defaultValue={String(initialValues?.[field.name] ?? "")}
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
                    className="min-h-20 w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
                  />
                ) : (
                  <Input
                    name={field.name}
                    type={field.type ?? "text"}
                    defaultValue={String(initialValues?.[field.name] ?? "")}
                    placeholder={field.placeholder}
                  />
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
