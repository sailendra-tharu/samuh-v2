import type { ColumnDef } from "@tanstack/react-table";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";

import { Button } from "@/components/button";
import Text from "@/components/text";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import FormModal, { type FormField } from "@/components/form-modal";
import DeleteConfirmModal from "@/components/delete-confirm-modal";
import { useToast } from "@/components/use-toast";
import { displayDateValue } from "@/lib/date";
import { useDeleteLoan, useGetLoans, useUpdateLoan } from "@/hook/loans";
import { useGetMembers } from "@/hook/members";
import type { LoanPayload } from "@/api/loans";
import { usePagePermissions } from "@/lib/usePagePermissions";
import type { Loan } from "@/data/loans";
import { createPreviousLoanColumns as createPreviousLoanColumnsFromModule } from "@/pages/loan/usecolumns";

function formatDate(value: string) {
  return displayDateValue(value);
}

const historyFields: FormField[] = [
  { name: "member", label: "Member" },
  { name: "date", label: "Date", type: "date" },
  { name: "term", label: "Term" },
  {
    name: "status",
    label: "Status",
    type: "select",
    options: ["Active", "Paid", "Overdue"].map((value) => ({ label: value, value })),
  },
  { name: "description", label: "Description", type: "textarea" },
  ...[
    "renewal",
    "renewalPaid",
    "principal",
    "fine",
    "finePaid",
    "interest",
    "emi",
    "paidPrincipal",
    "remainingPrincipal",
  ].map((name) => ({
    name,
    label: name.replace(/([A-Z])/g, " $1"),
    type: "number" as const,
  })),
];

const createPreviousLoanColumns = (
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
    cell: ({ row }) => formatDate(row.original.date),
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
            onClick={() => onDelete(row.original)}
            className="!size-10 p-0 text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="!size-5" strokeWidth={2.25} aria-hidden="true" />
          </Button>
        )}
      </div>
    ),
  },
];

void createPreviousLoanColumns;

function LoanDetailPage() {
  const { loanId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const permissions = usePagePermissions("loans");
  const loansQuery = useGetLoans();
  const membersQuery = useGetMembers();
  const updateLoanMutation = useUpdateLoan();
  const deleteLoanMutation = useDeleteLoan();
  const [editingLoan, setEditingLoan] = useState<Loan | null>(null);
  const [deletingLoan, setDeletingLoan] = useState<Loan | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const loanRecord = loansQuery.data?.find((item) => item.id === loanId);
  const loanMember = membersQuery.data?.find((item) => item.id === loanRecord?.memberId);
  const loan = loanRecord
    ? { ...loanRecord, member: loanMember?.name ?? loanRecord.member }
    : undefined;
  const previousLoans = useMemo(() => {
    if (!loan) return [];
    return (loansQuery.data ?? [])
      .filter((item) =>
        item.id !== loan.id &&
        (loan.memberId !== undefined && item.memberId !== undefined
          ? item.memberId === loan.memberId
          : item.member.trim().toLocaleLowerCase() === loan.member.trim().toLocaleLowerCase()) &&
        item.date.slice(0, 10) < loan.date.slice(0, 10),
      )
      .map((item) => {
        const member = membersQuery.data?.find((record) => record.id === item.memberId);
        return member ? { ...item, member: member.name } : item;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [loan, loansQuery.data, membersQuery.data]);

  if (!loan) {
    return (
      <section className="space-y-5" aria-label="Loan not found">
        <Button
          type="button"
          variant="outline"
          onClick={() => navigate("/loans")}
          className="gap-2"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Loans
        </Button>
        <Card className="p-8 text-center">
          <Text as="h2" size="xl" weight="semibold" className="text-heading">
            {loansQuery.isLoading ? "Loading loan" : "Loan not found"}
          </Text>
          <Text className="mt-2 text-slate-500">
            {loansQuery.isLoading
              ? "Loading loan record..."
              : loansQuery.error?.message || "This loan record may have been removed or the link is invalid."}
          </Text>
          {loansQuery.isError && (
            <Button type="button" variant="outline" className="mt-4" onClick={() => loansQuery.refetch()}>
              Try again
            </Button>
          )}
        </Card>
      </section>
    );
  }

  const initials = loan.member
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const updateLoan = (updatedLoan: Loan) => {
    if (!permissions.canEdit) return;
    const memberId = membersQuery.data?.find(
      (member) => member.name.toLocaleLowerCase() === updatedLoan.member.trim().toLocaleLowerCase(),
    )?.id ?? updatedLoan.memberId;
    if (!memberId) {
      showToast("Select a valid member.", "error");
      return;
    }
    const loanData: LoanPayload = {
      member_id: memberId,
      date: updatedLoan.date,
      term: Math.round(Number.parseFloat(updatedLoan.term)),
      status: updatedLoan.status === "Paid"
        ? "completed"
        : updatedLoan.status === "Overdue"
          ? "defaulted"
          : "active",
      renewal: updatedLoan.renewal,
      renewal_paid: updatedLoan.renewalPaid,
      description: updatedLoan.description,
      principal_amount: updatedLoan.principal,
      fine: updatedLoan.fine,
      fine_paid: updatedLoan.finePaid,
      interest: updatedLoan.interest,
      emi: updatedLoan.emi,
      paid_principal: updatedLoan.paidPrincipal,
      remaining_principal: updatedLoan.remainingPrincipal,
    };
    updateLoanMutation.mutate(
      { id: updatedLoan.id, loanData },
      {
        onSuccess: () => {
          showToast("Loan updated successfully.");
          setEditingLoan(null);
          setModalOpen(false);
        },
        onError: (error) => showToast(error.message || "Unable to update loan.", "error"),
      },
    );
  };

  const deleteLoan = (record: Loan) => {
    if (!permissions.canDelete) return;
    deleteLoanMutation.mutate(record.id, {
      onSuccess: () => {
        showToast("Loan deleted successfully.");
        setDeletingLoan(null);
      },
      onError: (error) => showToast(error.message || "Unable to delete loan.", "error"),
    });
  };

  return (
    <section className="space-y-4 text-left" aria-label={`${loan.member} loan details`}>
      <Button
        type="button"
        variant="outline"
        onClick={() => navigate("/loans")}
        className="gap-2 rounded-xl border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50"
      >
        <ArrowLeft size={17} aria-hidden="true" />
        Back
      </Button>

      <div className="flex items-center gap-5 px-2 pb-1 sm:px-4">
        <div className="grid size-24 shrink-0 place-items-center rounded-full bg-emerald-600 text-3xl font-semibold text-white shadow-md sm:size-28">
          {initials}
        </div>
        <div className="min-w-0">
          <Text as="h1" size="3xl" weight="bold" className="truncate text-slate-900">
            {loan.member}
          </Text>
        </div>
      </div>

      <DataTable
        data={previousLoans}
        columns={createPreviousLoanColumnsFromModule(
          (record) => {
            setEditingLoan(record);
            setModalOpen(true);
          },
          setDeletingLoan,
          permissions.canEdit,
          permissions.canDelete,
        )}
        getRowId={(record) => record.id}
        emptyMessage="No previous loans found for this member."
        tableClassName="min-w-[1900px] table-fixed"
        showImport={false}
      />
      {permissions.canEdit && <FormModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title="Edit loan"
        description="Update the loan details below."
        fields={historyFields}
        initialValues={editingLoan ?? undefined}
        submitLabel="Save changes"
        onSubmit={(values) => {
          if (!editingLoan) return;
          updateLoan({
            ...editingLoan,
            ...values,
            renewal: Number(values.renewal),
            renewalPaid: Number(values.renewalPaid),
            principal: Number(values.principal),
            fine: Number(values.fine),
            finePaid: Number(values.finePaid),
            interest: Number(values.interest),
            emi: Number(values.emi),
            paidPrincipal: Number(values.paidPrincipal),
            remainingPrincipal: Number(values.remainingPrincipal),
          } as Loan);
        }}
      />}
      {permissions.canDelete && <DeleteConfirmModal
        open={deletingLoan !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingLoan(null);
        }}
        itemName={deletingLoan?.id ?? "this loan"}
        onConfirm={() => {
          if (!deletingLoan) return;
          deleteLoan(deletingLoan);
        }}
      />}
    </section>
  );
}

export default LoanDetailPage;
