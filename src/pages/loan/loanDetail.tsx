import type { ColumnDef } from "@tanstack/react-table";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router";

import { Button } from "@/components/button";
import Text from "@/components/text";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import FormModal, { type FormField } from "@/components/form-modal";
import DeleteConfirmModal from "@/components/delete-confirm-modal";
import { useToast } from "@/components/use-toast";
import { loans, type Loan } from "@/data/loans";

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

const historyFields: FormField[] = [
  { name: "member", label: "Member", required: true },
  { name: "date", label: "Date", type: "date", required: true },
  { name: "term", label: "Term", required: true },
  { name: "status", label: "Status", type: "select", required: true, options: ["Active", "Paid", "Overdue"].map((value) => ({ label: value, value })) },
  { name: "description", label: "Description", type: "textarea", required: true },
  ...["renewal", "renewalPaid", "principal", "fine", "finePaid", "interest", "emi", "paidPrincipal", "remainingPrincipal"].map((name) => ({ name, label: name.replace(/([A-Z])/g, " $1"), type: "number" as const, required: true })),
];

const createPreviousLoanColumns = (onEdit: (loan: Loan) => void, onDelete: (loan: Loan) => void): ColumnDef<Loan, unknown>[] => [
  { id: "serial", header: "SN", meta: { className: "w-[72px] whitespace-nowrap" }, cell: ({ row }) => row.index + 1 },
  { accessorKey: "date", header: "Date", meta: { className: "w-[140px] whitespace-nowrap text-gray-700" }, cell: ({ row }) => formatDate(row.original.date) },
  { accessorKey: "member", header: "Name", meta: { className: "w-[170px] whitespace-nowrap" } },
  { accessorKey: "term", header: "Term", meta: { className: "w-[110px] whitespace-nowrap" } },
  {
    accessorKey: "status",
    header: "Status",
    meta: { className: "w-[110px] whitespace-nowrap" },
    cell: ({ row }) => {
      const styles = {
        Active: "bg-emerald-100 text-emerald-800",
        Paid: "bg-sky-100 text-sky-800",
        Overdue: "bg-amber-100 text-amber-800",
      };
      return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles[row.original.status]}`}>{row.original.status}</span>;
    },
  },
  { accessorKey: "renewal", header: "Renewal", meta: { className: "w-[100px] whitespace-nowrap text-right tabular-nums" } },
  { accessorKey: "renewalPaid", header: "Renewal Paid", meta: { className: "w-[130px] whitespace-nowrap text-right tabular-nums" } },
  { accessorKey: "description", header: "Description", meta: { className: "w-[220px] whitespace-nowrap text-gray-700" } },
  { accessorKey: "principal", header: "Principal Amount", meta: { className: "w-[160px] whitespace-nowrap text-right font-medium tabular-nums text-heading" }, cell: ({ row }) => row.original.principal.toLocaleString() },
  { accessorKey: "fine", header: "Fine", meta: { className: "w-[130px] whitespace-nowrap text-right tabular-nums text-gray-700" }, cell: ({ row }) => row.original.fine.toLocaleString() },
  { accessorKey: "finePaid", header: "Fine paid", meta: { className: "w-[130px] whitespace-nowrap text-right tabular-nums text-gray-700" }, cell: ({ row }) => row.original.finePaid.toLocaleString() },
  { accessorKey: "interest", header: "Interest", meta: { className: "w-[140px] whitespace-nowrap text-right tabular-nums text-gray-700" }, cell: ({ row }) => row.original.interest.toLocaleString() },
  { accessorKey: "emi", header: "EMI", meta: { className: "w-[130px] whitespace-nowrap text-right tabular-nums text-gray-700" }, cell: ({ row }) => row.original.emi.toLocaleString() },
  { accessorKey: "paidPrincipal", header: "Paid Principal", meta: { className: "w-[150px] whitespace-nowrap text-right tabular-nums text-gray-700" }, cell: ({ row }) => row.original.paidPrincipal.toLocaleString() },
  { accessorKey: "remainingPrincipal", header: "Remaining Principal", meta: { className: "w-[180px] whitespace-nowrap text-right font-medium tabular-nums text-heading" }, cell: ({ row }) => row.original.remainingPrincipal.toLocaleString() },
  {
    id: "actions",
    header: () => <div className="text-center">Action</div>,
    meta: { className: "w-[120px] whitespace-nowrap !px-0" },
    cell: ({ row }) => (
      <div className="flex items-center justify-center -space-x-2">
        <Button type="button" variant="ghost" size="sm" aria-label={`Edit loan ${row.original.id}`} onClick={() => onEdit(row.original)} className="!size-10 p-0 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900">
          <Pencil className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>
        <Button type="button" variant="ghost" size="sm" aria-label={`Delete loan ${row.original.id}`} onClick={() => onDelete(row.original)} className="!size-10 p-0 text-red-600 hover:bg-red-50 hover:text-red-700">
          <Trash2 className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>
      </div>
    ),
  },
];

function LoanDetailPage() {
  const { loanId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [historyRows, setHistoryRows] = useState(loans);
  const [editingLoan, setEditingLoan] = useState<Loan | null>(null);
  const [deletingLoan, setDeletingLoan] = useState<Loan | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const loan = loans.find((item) => item.id === loanId);

  if (!loan) {
    return (
      <section className="space-y-5" aria-label="Loan not found">
        <Button type="button" variant="outline" onClick={() => navigate("/loans")} className="gap-2">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Loans
        </Button>
        <Card className="p-8 text-center">
          <Text as="h2" size="xl" weight="semibold" className="text-heading">Loan not found</Text>
          <Text className="mt-2 text-slate-500">This loan record may have been removed or the link is invalid.</Text>
        </Card>
      </section>
    );
  }

  const initials = loan.member.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const previousLoans = historyRows
    .filter((item) => item.member === loan.member && item.id !== loan.id && item.date < loan.date)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section className="space-y-4 text-left" aria-label={`${loan.member} loan details`}>
      <Button type="button" variant="outline" onClick={() => navigate("/loans")} className="gap-2 rounded-xl border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50">
        <ArrowLeft size={17} aria-hidden="true" />
        Back
      </Button>

      <div className="flex items-center gap-5 px-2 pb-1 sm:px-4">
        <div className="grid size-24 shrink-0 place-items-center rounded-full bg-emerald-600 text-3xl font-semibold text-white shadow-md sm:size-28">
          {initials}
        </div>
        <div className="min-w-0">
          <Text as="h1" size="3xl" weight="bold" className="truncate text-slate-900">{loan.member}</Text>
        </div>
      </div>

      <DataTable
        data={previousLoans}
        columns={createPreviousLoanColumns((record) => { setEditingLoan(record); setModalOpen(true); }, setDeletingLoan)}
        getRowId={(record) => record.id}
        emptyMessage="No previous loans found for this member."
        tableClassName="min-w-[1900px] table-fixed"
      />
      <FormModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title="Edit loan"
        description="Update the loan details below."
        fields={historyFields}
        initialValues={editingLoan ?? undefined}
        submitLabel="Save changes"
        onSubmit={(values) => {
          if (!editingLoan) return;
          setHistoryRows((rows) => rows.map((row) => row.id === editingLoan.id ? { ...row, ...values } as Loan : row));
          showToast("Loan updated successfully.");
        }}
      />
      <DeleteConfirmModal
        open={deletingLoan !== null}
        onOpenChange={(open) => { if (!open) setDeletingLoan(null); }}
        itemName={deletingLoan?.id ?? "this loan"}
        onConfirm={() => {
          if (!deletingLoan) return;
          setHistoryRows((rows) => rows.filter((row) => row.id !== deletingLoan.id));
          showToast("Loan deleted successfully.");
          setDeletingLoan(null);
        }}
      />
    </section>
  );
}

export default LoanDetailPage;
