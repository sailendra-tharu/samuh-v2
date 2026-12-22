import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { DateInput } from "@/components/ui/date-input";
import type { Loan } from "@/data/loans";
import type { Saving } from "@/data/savings";

export type SavingField = keyof Saving;
export type LoanField = keyof Loan;

export function SavingEditor({
  records,
  onChange,
}: {
  records: Saving[];
  onChange: (index: number, field: SavingField, value: string) => void;
}) {
  const fields: { key: SavingField; label: string }[] = [
    { key: "id", label: "ID" },
    { key: "date", label: "Date" },
    { key: "member", label: "Member" },
    { key: "group", label: "Group" },
    { key: "newMember", label: "New member" },
    { key: "description", label: "Description" },
    { key: "fine", label: "Fine" },
    { key: "finePaid", label: "Fine paid" },
    { key: "payment", label: "Payment" },
    { key: "interest", label: "Interest" },
  ];

  return (
    <div className="max-h-[520px] space-y-3 overflow-y-auto border-b border-slate-100 bg-slate-50 p-4">
      {records.map((record, index) => (
        <div
          key={`${record.id}-${index}`}
          className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          {fields.map(({ key, label }) => (
            <label key={key} className="space-y-1 text-xs font-medium text-slate-600">
              <span>{label}</span>
              {key === "newMember" ? (
                <Select
                  value={String(record[key])}
                  onChange={(event) => onChange(index, key, event.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
                >
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </Select>
              ) : key === "date" ? (
                <DateInput
                  value={String(record[key])}
                  onChange={(value) => onChange(index, key, value)}
                  className="h-10 w-full"
                />
              ) : (
                <Input
                  type={typeof record[key] === "number" ? "number" : "text"}
                  min={typeof record[key] === "number" ? 0 : undefined}
                  value={String(record[key])}
                  onChange={(event) => onChange(index, key, event.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
                />
              )}
            </label>
          ))}
        </div>
      ))}
    </div>
  );
}

export function LoanEditor({
  records,
  onChange,
}: {
  records: Loan[];
  onChange: (index: number, field: LoanField, value: string) => void;
}) {
  const fields: { key: LoanField; label: string }[] = [
    { key: "id", label: "ID" },
    { key: "date", label: "Date" },
    { key: "member", label: "Member" },
    { key: "term", label: "Term" },
    { key: "status", label: "Status" },
    { key: "renewal", label: "Renewal" },
    { key: "renewalPaid", label: "Renewal paid" },
    { key: "description", label: "Description" },
    { key: "principal", label: "Principal" },
    { key: "fine", label: "Fine" },
    { key: "finePaid", label: "Fine paid" },
    { key: "interest", label: "Interest" },
    { key: "emi", label: "EMI" },
    { key: "paidPrincipal", label: "Paid principal" },
    { key: "remainingPrincipal", label: "Remaining principal" },
  ];

  return (
    <div className="max-h-[520px] space-y-3 overflow-y-auto border-b border-slate-100 bg-slate-50 p-4">
      {records.map((record, index) => (
        <div
          key={`${record.id}-${index}`}
          className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          {fields.map(({ key, label }) => (
            <label key={key} className="space-y-1 text-xs font-medium text-slate-600">
              <span>{label}</span>
              {key === "status" ? (
                <Select
                  value={record.status}
                  onChange={(event) => onChange(index, key, event.target.value)}
                >
                  <option>Active</option>
                  <option>Paid</option>
                  <option>Overdue</option>
                </Select>
              ) : key === "date" ? (
                <DateInput
                  value={String(record[key])}
                  onChange={(value) => onChange(index, key, value)}
                  className="h-10 w-full"
                />
              ) : (
                <Input
                  type={typeof record[key] === "number" ? "number" : "text"}
                  min={typeof record[key] === "number" ? 0 : undefined}
                  value={String(record[key])}
                  onChange={(event) => onChange(index, key, event.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
                />
              )}
            </label>
          ))}
        </div>
      ))}
    </div>
  );
}
