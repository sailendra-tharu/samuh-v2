import { useState } from "react";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { DateInput } from "@/components/ui/date-input";
import type { Loan } from "@/data/loans";
import type { Saving } from "@/data/savings";

export type SavingField = keyof Saving;
export type LoanField = keyof Loan;

function matchesSearch(record: { id: string; member: string }, query: string) {
  const search = query.trim().toLowerCase();
  return !search || record.id.toLowerCase().includes(search) || record.member.toLowerCase().includes(search);
}

export function SavingEditor({
  records,
  onChange,
}: {
  records: Saving[];
  onChange: (index: number, field: SavingField, value: string) => void;
}) {
  const [query, setQuery] = useState("");
  const fields: { key: SavingField; label: string }[] = [
    { key: "id", label: "ID" },
    { key: "date", label: "Date" },
    { key: "member", label: "Name" },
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
      <label className="relative block max-w-md">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by member or ID..."
          aria-label="Search savings records by member or ID"
          className="pl-9"
        />
      </label>
      {records.map((record, index) => matchesSearch(record, query) && (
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
      {!records.some((record) => matchesSearch(record, query)) && (
        <p className="py-6 text-center text-sm text-slate-500">No savings records match your search.</p>
      )}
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
  const [query, setQuery] = useState("");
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
      <label className="relative block max-w-md">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by member or ID..."
          aria-label="Search loan records by member or ID"
          className="pl-9"
        />
      </label>
      {records.map((record, index) => matchesSearch(record, query) && (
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
      {!records.some((record) => matchesSearch(record, query)) && (
        <p className="py-6 text-center text-sm text-slate-500">No loan records match your search.</p>
      )}
    </div>
  );
}
