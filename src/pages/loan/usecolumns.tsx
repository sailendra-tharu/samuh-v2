import type { ColumnDef } from "@tanstack/react-table";
import { Pencil, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/button";
import type { Loan } from "@/data/loans";
import { displayDateValue } from "@/lib/date";

const statusStyles: Record<Loan["status"], string> = {
  Active: "bg-emerald-100 text-emerald-800",
  Paid: "bg-sky-100 text-sky-800",
  Overdue: "bg-amber-100 text-amber-800",
};

const createBaseLoanColumns = (): ColumnDef<Loan, unknown>[] => [
  {
    id: "serial",
    header: "SN",
    meta: { className: "w-[72px] whitespace-nowrap" },
    cell: ({ row }) => row.index + 1,
  },
  {
    accessorKey: "date",
    header: "Date",
    meta: { className: "w-[140px] whitespace-nowrap text-gray-700" },
    cell: ({ row }) => displayDateValue(row.original.date),
  },
  { accessorKey: "member", header: "Name", meta: { className: "w-[170px] max-w-[170px] whitespace-normal break-words" } },
  { accessorKey: "term", header: "Term", meta: { className: "w-[110px] whitespace-nowrap" } },
  {
    accessorKey: "status",
    header: "Status",
    meta: { className: "w-[110px] whitespace-nowrap" },
    cell: ({ row }) => (
      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[row.original.status]}`}>
        {row.original.status}
      </span>
    ),
  },
  { accessorKey: "renewal", header: "Renewal", meta: { className: "w-[100px] whitespace-nowrap text-right tabular-nums" } },
  { accessorKey: "renewalPaid", header: "Renewal Paid", meta: { className: "w-[130px] whitespace-nowrap text-right tabular-nums" } },
  { accessorKey: "description", header: "Description", meta: { className: "w-[220px] max-w-[220px] whitespace-normal break-words text-gray-700" } },
  {
    accessorKey: "principal",
    header: "Principal Amount",
    meta: { className: "w-[160px] whitespace-nowrap text-right font-medium tabular-nums text-heading" },
    cell: ({ row }) => row.original.principal.toLocaleString(),
  },
  {
    accessorKey: "fine",
    header: "Fine",
    meta: { className: "w-[130px] whitespace-nowrap text-right tabular-nums text-gray-700" },
    cell: ({ row }) => row.original.fine.toLocaleString(),
  },
  {
    accessorKey: "finePaid",
    header: "Fine paid",
    meta: { className: "w-[130px] whitespace-nowrap text-right tabular-nums text-gray-700" },
    cell: ({ row }) => row.original.finePaid.toLocaleString(),
  },
  {
    accessorKey: "interest",
    header: "Interest",
    meta: { className: "w-[140px] whitespace-nowrap text-right tabular-nums text-gray-700" },
    cell: ({ row }) => row.original.interest.toLocaleString(),
  },
  {
    accessorKey: "emi",
    header: "EMI",
    meta: { className: "w-[130px] whitespace-nowrap text-right tabular-nums text-gray-700" },
    cell: ({ row }) => row.original.emi.toLocaleString(),
  },
  {
    accessorKey: "paidPrincipal",
    header: "Paid Principal",
    meta: { className: "w-[150px] whitespace-nowrap text-right tabular-nums text-gray-700" },
    cell: ({ row }) => row.original.paidPrincipal.toLocaleString(),
  },
  {
    accessorKey: "remainingPrincipal",
    header: "Remaining Principal",
    meta: { className: "w-[180px] whitespace-nowrap text-right font-medium tabular-nums text-heading" },
    cell: ({ row }) => row.original.remainingPrincipal.toLocaleString(),
  },
];

const createActionColumn = (
  onEdit: (loan: Loan) => void,
  onDelete: (loan: Loan) => void,
  canEdit: boolean,
  canDelete: boolean,
  onAdd?: (loan: Loan) => void,
  stopPropagation = false,
): ColumnDef<Loan, unknown> => ({
  id: "actions",
  header: () => <div className="text-center">Action</div>,
  meta: { className: "w-[120px] whitespace-nowrap !px-0" },
  cell: ({ row }) => (
    <div className="flex items-center justify-center -space-x-2">
      {onAdd && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Add loan for ${row.original.member}`}
          onClick={(event) => {
            if (stopPropagation) event.stopPropagation();
            onAdd(row.original);
          }}
          className="!size-10 p-0 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900"
        >
          <Plus className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>
      )}
      {canEdit && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Edit loan ${row.original.id}`}
          onClick={() => onEdit(row.original)}
          className="!size-10 p-0 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900"
        >
          <Pencil className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>
      )}
      {canDelete && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Delete loan ${row.original.id}`}
          onClick={(event) => {
            if (stopPropagation) event.stopPropagation();
            onDelete(row.original);
          }}
          className="!size-10 p-0 text-red-600 hover:bg-red-50 hover:text-red-700"
        >
          <Trash2 className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>
      )}
    </div>
  ),
});

export const createLoanColumns = (
  onEdit: (loan: Loan) => void,
  onDelete: (loan: Loan) => void,
  canEdit: boolean,
  canDelete: boolean,
  onAdd: (loan: Loan) => void,
): ColumnDef<Loan, unknown>[] => [
  ...createBaseLoanColumns(),
  createActionColumn(onEdit, onDelete, canEdit, canDelete, onAdd, true),
];

export const createPreviousLoanColumns = (
  onEdit: (loan: Loan) => void,
  onDelete: (loan: Loan) => void,
  canEdit: boolean,
  canDelete: boolean,
): ColumnDef<Loan, unknown>[] => [
  ...createBaseLoanColumns(),
  createActionColumn(onEdit, onDelete, canEdit, canDelete),
];
