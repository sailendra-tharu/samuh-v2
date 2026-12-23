import type { ColumnDef } from "@tanstack/react-table";
import { Banknote, HandCoins, Pencil, Plus, ReceiptText, Trash2, Wallet } from "lucide-react";
import { useNavigate } from "react-router";
import { useState } from "react";

import { Button } from "@/components/button";
import DashboardStatCard from "@/components/dashboardStatCard";
import { DataTable } from "@/components/ui/data-table";
import { type Loan } from "@/data/loans";
import FormModal, { type FormField } from "@/components/form-modal";
import DeleteConfirmModal from "@/components/delete-confirm-modal";
import { useToast } from "@/components/use-toast";
import { useLoans } from "@/context/loancontext";
import { displayDateValue } from "@/lib/date";
import { usePagePermissions } from "@/lib/usePagePermissions";

const loanFields: FormField[] = [
  { name: "member", label: "Member" },
  { name: "date", label: "Date", type: "date" },
  { name: "term", label: "Term (years)", placeholder: "e.g. 1" },
  {
    name: "status",
    label: "Status",
    type: "select",
    options: ["Active", "Paid", "Overdue"].map((value) => ({ label: value, value })),
  },
  { name: "description", label: "Description", type: "textarea" },
  { name: "principal", label: "Principal amount", type: "number" },
  { name: "renewal", label: "Renewal", type: "number" },
  { name: "renewalPaid", label: "Renewal paid", type: "number" },
  { name: "fine", label: "Fine", type: "number" },
  { name: "finePaid", label: "Fine paid", type: "number" },
  { name: "interest", label: "Interest", type: "number" },
  { name: "emi", label: "EMI", type: "number" },
  { name: "paidPrincipal", label: "Paid principal", type: "number" },
  { name: "remainingPrincipal", label: "Remaining principal", type: "number" },
  { name: "lastPaymentDate", label: "Last payment date", type: "date" },
];

const createColumns = (
  onEdit: (loan: Loan) => void,
  onDelete: (loan: Loan) => void,
  canEdit: boolean,
  canDelete: boolean,
): ColumnDef<Loan, unknown>[] => [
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
      return (
        <span
          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles[row.original.status]}`}
        >
          {row.original.status}
        </span>
      );
    },
  },
  {
    accessorKey: "renewal",
    header: "Renewal",
    meta: { className: "w-[100px] whitespace-nowrap text-right tabular-nums" },
  },
  {
    accessorKey: "renewalPaid",
    header: "Renewal Paid",
    meta: { className: "w-[130px] whitespace-nowrap text-right tabular-nums" },
  },
  {
    accessorKey: "description",
    header: "Description",
    meta: { className: "w-[220px] whitespace-nowrap text-gray-700" },
  },
  {
    accessorKey: "principal",
    header: "Principal Amount",
    meta: {
      className: "w-[160px] whitespace-nowrap text-right font-medium tabular-nums text-heading",
    },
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
    meta: {
      className: "w-[180px] whitespace-nowrap text-right font-medium tabular-nums text-heading",
    },
    cell: ({ row }) => row.original.remainingPrincipal.toLocaleString(),
  },
  {
    id: "actions",
    header: () => <div className="text-center">Action</div>,
    meta: { className: "w-[120px] whitespace-nowrap !px-0" },
    cell: ({ row }) => (
      <div className="flex items-center justify-center -space-x-2">
        {canEdit && <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Edit loan ${row.original.id}`}
          className="!size-10 p-0 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900"
          onClick={() => onEdit(row.original)}
        >
          <Pencil className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>}
        {canDelete && <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Delete loan ${row.original.id}`}
          className="!size-10 p-0 text-red-600 hover:bg-red-50 hover:text-red-700"
          onClick={(event) => {
            event.stopPropagation();
            onDelete(row.original);
          }}
        >
          <Trash2 className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>}
      </div>
    ),
  },
];

const getTermInMonths = (term: string) => {
  const normalizedTerm = term.trim().toLowerCase();
  const termValue = Number.parseFloat(normalizedTerm);
  if (!Number.isFinite(termValue) || termValue <= 0) return 0;
  if (/\b(month|months|mo|mos)\b/.test(normalizedTerm)) return termValue;
  return termValue * 12;
};

function LoanPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const permissions = usePagePermissions("loans");
  const { loanRows, setLoanRows, setPreviousLoanRows } = useLoans();
  const [editingLoan, setEditingLoan] = useState<Loan | null>(null);
  const [deletingLoan, setDeletingLoan] = useState<Loan | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const updateLoanCalculations = (name: string, _value: string, form: HTMLFormElement) => {
    if (name !== "principal" && name !== "term" && name !== "paidPrincipal") return;

    const principalField = form.elements.namedItem("principal");
    const termField = form.elements.namedItem("term");
    const interestField = form.elements.namedItem("interest");
    const emiField = form.elements.namedItem("emi");
    const paidPrincipalField = form.elements.namedItem("paidPrincipal");
    const remainingPrincipalField = form.elements.namedItem("remainingPrincipal");
    if (
      !(principalField instanceof HTMLInputElement) ||
      !(termField instanceof HTMLInputElement) ||
      !(interestField instanceof HTMLInputElement) ||
      !(emiField instanceof HTMLInputElement) ||
      !(paidPrincipalField instanceof HTMLInputElement) ||
      !(remainingPrincipalField instanceof HTMLInputElement)
    ) {
      return;
    }

    const principal = Number(principalField.value) || 0;
    const paidPrincipal = Number(paidPrincipalField.value) || 0;
    const termMonths = getTermInMonths(termField.value);
    const interest =
      principal <= 50_000
        ? principal * 0.0075
        : 50_000 * 0.0075 + (principal - 50_000) * 0.01;

    interestField.value = String(Math.round(interest));
    emiField.value =
      principal > 0 && termMonths > 0 ? (principal / termMonths).toFixed(2) : "";
    remainingPrincipalField.value =
      principal > 0 ? String(Math.max(principal - paidPrincipal, 0)) : "";
  };
  const archivePreviousLoans = (previousRows: Loan[], newRows: Loan[]) => {
    if (previousRows.length === 0) return;

    const batchId = `ln-import-${Date.now()}`;
    const archivedRows = previousRows.map((record) =>
      record._historyBatch ? record : { ...record, _historyBatch: batchId },
    );

    setPreviousLoanRows((history) => {
      const combined = [...history, ...archivedRows];
      return Array.from(
        new Map(
          combined.map((record) => [
            record._historyBatch
              ? `${record._historyBatch}|${record.id}|${record.member}|${record.date}|${record.description}`
              : `${record.id}|${record.member}|${record.date}|${record.description}`,
            record,
          ]),
        ).values(),
      );
    });

    void newRows;
  };

  const saveLoan = (values: Record<string, string | number | boolean>) => {
    if (editingLoan) {
      if (!permissions.canEdit) return;
      setLoanRows((rows) =>
        rows.map((loan) => (loan.id === editingLoan.id ? ({ ...loan, ...values } as Loan) : loan)),
      );
      showToast("Loan updated successfully.");
      return;
    }
    if (!permissions.canAdd) return;
    setLoanRows((rows) => [
      ...rows,
      { ...values, id: `LN-${String(Date.now()).slice(-6)}` } as Loan,
    ]);
    showToast("Loan added successfully.");
  };

  return (
    <section className="space-y-6 text-left" aria-label="Loans">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard icon={Banknote} value={loanRows.length} label="Total loans" />
        <DashboardStatCard
          icon={HandCoins}
          value={loanRows.filter((loan) => loan.status === "Active").length}
          label="Active loans"
        />
        <DashboardStatCard
          icon={HandCoins}
          value={loanRows.filter((loan) => loan.status === "Paid").length}
          label="Paid loans"
          iconContainerClassName="bg-sky-100 text-sky-700"
        />
        <DashboardStatCard
          icon={Wallet}
          value={loanRows
            .reduce((total, loan) => total + loan.remainingPrincipal, 0)
            .toLocaleString()}
          label="Remaining principal"
        />
        <DashboardStatCard
          icon={ReceiptText}
          value={loanRows.reduce((total, loan) => total + loan.renewalPaid, 0).toLocaleString()}
          label="Renewal Paid"
        />
        <DashboardStatCard
          icon={HandCoins}
          value={loanRows.reduce((total, loan) => total + loan.finePaid, 0).toLocaleString()}
          label="Fine Paid"
          iconContainerClassName="bg-amber-100 text-amber-700"
        />
        <DashboardStatCard
          icon={Banknote}
          value={loanRows.reduce((total, loan) => total + loan.interest, 0).toLocaleString()}
          label="Interest"
        />
      </div>
      <DataTable
        data={loanRows}
        showImport={permissions.canAdd || permissions.canEdit}
        onDataChange={setLoanRows}
        onImport={archivePreviousLoans}
        columns={createColumns((loan) => {
          setEditingLoan(loan);
          setModalOpen(true);
        }, setDeletingLoan, permissions.canEdit, permissions.canDelete)}
        getRowId={(loan) => loan.id}
        searchKeys={["id", "member", "term", "status", "description"]}
        searchPlaceholder="Search loans..."
        emptyMessage="No loan records found."
        onRowClick={(loan) => navigate(`/loans/${loan.id}`)}
        toolbarAction={permissions.canAdd ? (
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              onClick={() => {
                setEditingLoan(null);
                setModalOpen(true);
              }}
              className="!bg-green-600 !px-4 !py-2 text-sm text-white hover:!bg-green-700"
            >
              <Plus className="mr-2 size-4" aria-hidden="true" />
              Add Loan
            </Button>
          </div>
        ) : null}
        tableClassName="min-w-[1900px] table-fixed"
      />
      <FormModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingLoan ? "Edit loan" : "Add loan"}
        description="Enter the loan details below."
        fields={loanFields}
        initialValues={editingLoan ?? undefined}
        submitLabel={editingLoan ? "Save changes" : "Add loan"}
        onSubmit={saveLoan}
        onFieldChange={editingLoan ? undefined : updateLoanCalculations}
      />
      <DeleteConfirmModal
        open={deletingLoan !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingLoan(null);
        }}
        itemName={deletingLoan?.id ?? "this loan"}
        onConfirm={() => {
          if (!deletingLoan || !permissions.canDelete) return;
          setLoanRows((rows) => rows.filter((loan) => loan.id !== deletingLoan.id));
          showToast("Loan deleted successfully.");
          setDeletingLoan(null);
        }}
      />
    </section>
  );
}

export default LoanPage;
