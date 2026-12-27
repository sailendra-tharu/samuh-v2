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
import { displayDateValue } from "@/lib/date";
import { useCreateLoan, useDeleteLoan, useGetLoans, useUpdateLoan } from "@/hook/loans";
import { useGetMembers } from "@/hook/members";
import type { LoanPayload } from "@/api/loans";
import { usePagePermissions } from "@/lib/usePagePermissions";
import { createLoanColumns } from "@/pages/loan/usecolumns";

const loanFields: FormField[] = [
  { name: "member", label: "Member", type: "select", required: true },
  { name: "date", label: "Date", type: "date" },
  { name: "term", label: "Term (years)", placeholder: "e.g. 1" },
  {
    name: "status",
    label: "Status",
    type: "select",
    options: [
      { label: "Active", value: "active" },
      { label: "Paid", value: "completed" },
      { label: "Overdue", value: "defaulted" },
    ],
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
];

function toLoanPayload(
  values: Record<string, string | number | boolean>,
  memberId: number,
): LoanPayload {
  const rawTerm = String(values.term ?? "").trim().toLowerCase();
  const termValue = Number.parseFloat(rawTerm);
  const term = /\b(month|months|mo|mos)\b/.test(rawTerm)
    ? Math.round((termValue / 12) * 100) / 100
    : Math.round(termValue);
  const rawStatus = String(values.status ?? "active").toLowerCase();

  return {
    member_id: memberId,
    date: String(values.date ?? ""),
    term,
    status: rawStatus === "paid" ? "completed" : rawStatus === "overdue" ? "defaulted" : rawStatus as LoanPayload["status"],
    renewal: Number(values.renewal) || 0,
    renewal_paid: Number(values.renewalPaid) || 0,
    description: String(values.description ?? ""),
    principal_amount: Number(values.principal) || 0,
    fine: Number(values.fine) || 0,
    fine_paid: Number(values.finePaid) || 0,
    interest: Number(values.interest) || 0,
    emi: Number.parseFloat(String(values.emi ?? "")) || 0,
    paid_principal: Number(values.paidPrincipal) || 0,
    remaining_principal: Number(values.remainingPrincipal) || 0,
  };
}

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

void createColumns;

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
  const loansQuery = useGetLoans();
  const membersQuery = useGetMembers();
  const createLoanMutation = useCreateLoan();
  const updateLoanMutation = useUpdateLoan();
  const deleteLoanMutation = useDeleteLoan();
  const memberRecords = membersQuery.data ?? [];
  const memberLoans = (loansQuery.data ?? []).map((loan) => {
    const member = memberRecords.find((record) => record.id === loan.memberId);
    return member ? { ...loan, member: member.name } : loan;
  });
  const loanRows = Array.from(
    memberLoans.reduce((latestByMember, loan) => {
      const memberKey = loan.memberId ?? loan.member.trim().toLocaleLowerCase();
      const existing = latestByMember.get(memberKey);
      const loanDate = new Date(loan.date).getTime();
      const existingDate = existing ? new Date(existing.date).getTime() : Number.NEGATIVE_INFINITY;

      if (!existing || loanDate >= existingDate) {
        latestByMember.set(memberKey, loan);
      }

      return latestByMember;
    }, new Map<number | string, Loan>()).values(),
  ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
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
  const saveLoan = (values: Record<string, string | number | boolean>) => {
    const memberId = Number(values.member);
    const memberExists = memberRecords.some((member) => member.id === memberId);
    if (!Number.isInteger(memberId) || memberId <= 0 || !memberExists) {
      showToast("Select a valid member.", "error");
      return;
    }
    const loanData = toLoanPayload(values, memberId);
    if (editingLoan) {
      if (!permissions.canEdit) return;
      updateLoanMutation.mutate(
        { id: editingLoan.id, loanData },
        {
          onSuccess: () => {
            showToast("Loan updated successfully.");
            setEditingLoan(null);
            setModalOpen(false);
          },
          onError: (error) => showToast(error.message || "Unable to update loan.", "error"),
        },
      );
      return;
    }
    if (!permissions.canAdd) return;
    createLoanMutation.mutate(loanData, {
      onSuccess: () => {
        showToast("Loan added successfully.");
        setModalOpen(false);
      },
      onError: (error) => showToast(error.message || "Unable to add loan.", "error"),
    });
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
        onDataChange={(rows) => {
          const payloads = rows.map((row) => {
            const matchedMember = memberRecords.find(
              (member) => member.name.toLocaleLowerCase() === row.member.toLocaleLowerCase(),
            );
            return {
              row,
              memberId: row.memberId ?? matchedMember?.id ?? 0,
            };
          });
          if (payloads.some(({ memberId }) => memberId <= 0)) {
            showToast("Import contains a member that could not be matched.", "error");
            return;
          }
          void Promise.all(
            payloads.map(({ row, memberId }) =>
              createLoanMutation.mutateAsync(toLoanPayload(row as unknown as Record<string, string | number | boolean>, memberId)),
            ),
          )
            .then(() => showToast("Loans imported successfully."))
            .catch((error: Error) => showToast(error.message || "Unable to import loans.", "error"));
        }}
        columns={createLoanColumns((loan) => {
          setEditingLoan(loan);
          setModalOpen(true);
        }, setDeletingLoan, permissions.canEdit, permissions.canDelete)}
        getRowId={(loan) => loan.id}
        searchKeys={["id", "member", "term", "status", "description"]}
        searchPlaceholder="Search loans..."
        emptyMessage={loansQuery.isLoading ? "Loading loans..." : "No loan records found."}
        onRowClick={(loan) => navigate(`/loans/${loan.id}`)}
        toolbarAction={permissions.canAdd && memberRecords.length > 0 ? (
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
      {permissions.canAdd && !membersQuery.isLoading && memberRecords.length === 0 && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800" role="status">
          Add a member before creating a loan.
        </p>
      )}
      <FormModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingLoan ? "Edit loan" : "Add loan"}
        description="Enter the loan details below."
        fields={loanFields.map((field) =>
          field.name === "member"
            ? {
                ...field,
                options: memberRecords.map((member) => ({ label: member.name, value: String(member.id) })),
              }
            : field,
        )}
        initialValues={editingLoan
          ? {
              ...editingLoan,
              member: String(editingLoan.memberId ?? ""),
              status: editingLoan.status === "Paid"
                ? "completed"
                : editingLoan.status === "Overdue"
                  ? "defaulted"
                  : "active",
              term: String(Number.parseFloat(editingLoan.term) || ""),
            }
          : undefined}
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
          deleteLoanMutation.mutate(deletingLoan.id, {
            onSuccess: () => {
              showToast("Loan deleted successfully.");
              setDeletingLoan(null);
            },
            onError: (error) => showToast(error.message || "Unable to delete loan.", "error"),
          });
        }}
      />
      {loansQuery.isError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          <span>{loansQuery.error.message || "Unable to load loans."}</span>
          <Button type="button" variant="outline" onClick={() => loansQuery.refetch()}>
            Try again
          </Button>
        </div>
      )}
    </section>
  );
}

export default LoanPage;
