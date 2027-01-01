import { ArrowLeft } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";

import { Button } from "@/components/button";
import Text from "@/components/text";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import FormModal from "@/components/form-modal";
import DeleteConfirmModal from "@/components/delete-confirm-modal";
import { useToast } from "@/components/use-toast";
import { useDeleteLoan, useGetAllLoans, useUpdateLoan } from "@/hook/loans";
import { useGetAllMembers } from "@/hook/members";
import type { LoanPayload } from "@/api/loans";
import { usePagePermissions } from "@/lib/usePagePermissions";
import type { Loan } from "@/data/loans";
import { createPreviousLoanColumns } from "@/pages/loan/usecolumns";

const _historyFields = [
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

function LoanDetailPage() {
  const { loanId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { canEdit, canDelete } = usePagePermissions("loans");
  const {
    data: loanData,
    isLoading: isLoansLoading,
    isError: isLoansError,
    error: loansError,
    refetch: refetchLoans,
  } = useGetAllLoans();
  const loans = loanData ?? [];
  const {
    data: memberRecords,
    isLoading: isMembersLoading,
    isError: isMembersError,
    error: membersError,
    refetch: refetchMembers,
  } = useGetAllMembers();
  const members = memberRecords ?? [];
  const { mutate: updateLoanRecord } = useUpdateLoan();
  const { mutate: deleteLoanRecord } = useDeleteLoan();
  const [editingLoan, setEditingLoan] = useState<Loan | null>(null);
  const [deletingLoan, setDeletingLoan] = useState<Loan | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const loanRecord = loans.find((item) => item.id === loanId);
  const loanMember = members.find((item) => item.id === loanRecord?.memberId);
  const loan = loanRecord
    ? { ...loanRecord, member: loanMember?.name ?? loanRecord.member }
    : undefined;
  const previousLoans = useMemo(() => {
    if (!loan) return [];
    return loans
      .filter((item) =>
        item.id !== loan.id &&
        (loan.memberId !== undefined && item.memberId !== undefined
          ? item.memberId === loan.memberId
          : item.member.trim().toLocaleLowerCase() === loan.member.trim().toLocaleLowerCase()),
      )
      .map((item) => {
        const member = members.find((record) => record.id === item.memberId);
        return member ? { ...item, member: member.name } : item;
      })
      .sort((a, b) => {
        const dateDifference = b.date.localeCompare(a.date);
        if (dateDifference !== 0) return dateDifference;
        return Number(b.id) - Number(a.id);
      });
  }, [loan, loans, members]);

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
            {isLoansLoading ? "Loading loan" : "Loan not found"}
          </Text>
          <Text className="mt-2 text-slate-500">
            {isLoansLoading
              ? "Loading loan record..."
              : loansError?.message || "This loan record may have been removed or the link is invalid."}
          </Text>
          {isLoansError && (
            <Button type="button" variant="outline" className="mt-4" onClick={() => refetchLoans()}>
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
  const historyColumns = createPreviousLoanColumns(
    (record) => {
      setEditingLoan(record);
      setModalOpen(true);
    },
    setDeletingLoan,
    canEdit,
    canDelete,
  );
  const historyData = previousLoans;
  const isLoading = isLoansLoading || isMembersLoading;
  const error = isLoansError
    ? loansError.message || "Unable to load loans."
    : isMembersError
      ? membersError.message || "Unable to load members."
      : null;
  const refetch = () => {
    void refetchLoans();
    void refetchMembers();
  };

  const updateLoan = (updatedLoan: Loan) => {
    if (!canEdit) return;
    const memberId = members.find(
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
    updateLoanRecord(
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
    if (!canDelete) return;
    deleteLoanRecord(record.id, {
      onSuccess: () => {
        showToast("Loan deleted successfully.");
        setDeletingLoan(null);
      },
      onError: (error) => showToast(error.message || "Unable to delete loan.", "error"),
    });
  };

  const handleDelete = () => {
    if (deletingLoan) {
      deleteLoan(deletingLoan);
    }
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
        data={historyData}
        columns={historyColumns}
        getRowId={(record) => record.id}
        emptyMessage="No previous loans found for this member."
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        tableClassName="min-w-[1900px] table-fixed"
        showImport={false}
      />
      {canEdit && <FormModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title="Edit loan"
        description="Update the loan details below."
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!editingLoan) return;
            const form = new FormData(event.currentTarget);
            updateLoan({
              ...editingLoan,
              date: String(form.get("date") ?? editingLoan.date),
              term: String(form.get("term") ?? editingLoan.term),
              status: String(form.get("status") ?? editingLoan.status) as Loan["status"],
              description: String(form.get("description") ?? ""),
              renewal: Number(form.get("renewal") ?? 0),
              renewalPaid: Number(form.get("renewalPaid") ?? 0),
              principal: Number(form.get("principal") ?? 0),
              fine: Number(form.get("fine") ?? 0),
              finePaid: Number(form.get("finePaid") ?? 0),
              interest: Number(form.get("interest") ?? 0),
              emi: Number(form.get("emi") ?? 0),
              paidPrincipal: Number(form.get("paidPrincipal") ?? 0),
              remainingPrincipal: Number(form.get("remainingPrincipal") ?? 0),
            });
          }}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          <label className="flex flex-col gap-1 text-sm font-medium">Date<input name="date" type="date" defaultValue={editingLoan?.date.slice(0, 10)} className="h-10 rounded-lg border px-3" /></label>
          <label className="flex flex-col gap-1 text-sm font-medium">Term<input name="term" defaultValue={editingLoan?.term} className="h-10 rounded-lg border px-3" /></label>
          <label className="flex flex-col gap-1 text-sm font-medium">Status<select name="status" defaultValue={editingLoan?.status} className="h-10 rounded-lg border px-3"><option>Active</option><option>Paid</option><option>Overdue</option></select></label>
          <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">Description<textarea name="description" defaultValue={editingLoan?.description} className="min-h-20 rounded-lg border px-3 py-2" /></label>
          {[["renewal","Renewal"],["renewalPaid","Renewal paid"],["principal","Principal"],["fine","Fine"],["finePaid","Fine paid"],["interest","Interest"],["emi","EMI"],["paidPrincipal","Paid principal"],["remainingPrincipal","Remaining principal"]].map(([name,label]) => (
            <label key={name} className="flex flex-col gap-1 text-sm font-medium">{label}<input name={name} type="number" defaultValue={Number(editingLoan?.[name as keyof Loan] ?? 0)} className="h-10 rounded-lg border px-3" /></label>
          ))}
          <div className="flex justify-end gap-2 border-t pt-3 sm:col-span-2"><Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button><Button type="submit" className="bg-emerald-600 text-white">Save</Button></div>
        </form>
      </FormModal>}
      {canDelete && <DeleteConfirmModal
        open={deletingLoan !== null}
        itemName={deletingLoan?.id ?? "this loan"}
        onConfirm={handleDelete}
        onOpenChange={(open) => {
          if (!open) {
            setDeletingLoan(null);
          }
        }}
      />}
    </section>
  );
}

export default LoanDetailPage;

void _historyFields;
