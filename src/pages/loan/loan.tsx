import { Banknote, HandCoins, ReceiptText, Wallet } from "lucide-react";
import { useNavigate } from "react-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button } from "@/components/button";
import DashboardStatCard from "@/components/dashboardStatCard";
import { DataTable } from "@/components/ui/data-table";
import FormModal from "@/components/form-modal";
import { ControllerField } from "@/components/controller";
import DeleteConfirmModal from "@/components/delete-confirm-modal";
import { useToast } from "@/components/use-toast";
import { Select } from "@/components/ui/select";

import type { Loan } from "@/data/loans";
import type { LoanPayload } from "@/api/loans";

import {
  useCreateLoan,
  useDeleteLoan,
  useGetLoans,
  useUpdateLoan,
} from "@/hook/loans";
import { useGetMembers } from "@/hook/members";
import { createLoanColumns } from "@/pages/loan/usecolumns";

const LoanFormSchema = z.object({
  member: z.string().min(1, "Member is required"),
  date: z.string().optional(),
  term: z.string().min(1, "Term is required"),
  status: z.enum(["active", "completed", "defaulted"]),
  description: z.string().optional(),
  principal: z.string(),
  renewal: z.string(),
  renewalPaid: z.string(),
  fine: z.string(),
  finePaid: z.string(),
  interest: z.string(),
  emi: z.string(),
  paidPrincipal: z.string(),
  remainingPrincipal: z.string(),
});

type LoanFormValues = z.infer<typeof LoanFormSchema>;

const loanDefaults: LoanFormValues = {
  member: "",
  date: "",
  term: "",
  status: "active",
  description: "",
  principal: "0",
  renewal: "0",
  renewalPaid: "0",
  fine: "0",
  finePaid: "0",
  interest: "0",
  emi: "0",
  paidPrincipal: "0",
  remainingPrincipal: "0",
};

function toLoanPayload(
  values: LoanFormValues | Record<string, string | number | boolean>,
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
    status:
      rawStatus === "paid"
        ? "completed"
        : rawStatus === "overdue"
          ? "defaulted"
          : (rawStatus as LoanPayload["status"]),
    renewal: Number(values.renewal) || 0,
    renewal_paid: Number(values.renewalPaid) || 0,
    description: String(values.description ?? ""),
    principal_amount: Number(values.principal) || 0,
    fine: Number(values.fine) || 0,
    fine_paid: Number(values.finePaid) || 0,
    interest: Number(values.interest) || 0,
    emi: Number(values.emi) || 0,
    paid_principal: Number(values.paidPrincipal) || 0,
    remaining_principal: Number(values.remainingPrincipal) || 0,
  };
}

function LoanPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // DataTable uses 0-based pageIndex; API uses 1-based page.
  const {
    data: paginatedLoans,
    isLoading: isLoansLoading,
    isError: isLoansError,
    error: loansError,
    refetch: refetchLoans,
  } = useGetLoans(pageIndex * pageSize, pageSize);

  const loanData = paginatedLoans?.data ?? [];
  const loanRowCount =
    paginatedLoans?.pagination?.rowCount ??
    paginatedLoans?.pagination?.totalItems ??
    loanData.length;

  const {
    data: paginatedMembers,
    isLoading: isMembersLoading,
    isError: isMembersError,
    error: membersError,
    refetch: refetchMembers,
  } = useGetMembers(1, 1000);
  const memberRecords = paginatedMembers?.data ?? [];

  const { mutate: createLoan, mutateAsync: createLoanAsync } = useCreateLoan();
  const { mutate: updateLoan } = useUpdateLoan();
  const { mutate: deleteLoan } = useDeleteLoan();

  const [editingLoan, setEditingLoan] = useState<Loan | null>(null);
  const [deletingLoan, setDeletingLoan] = useState<Loan | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const { control, handleSubmit, reset } = useForm<LoanFormValues>({
    resolver: zodResolver(LoanFormSchema),
    defaultValues: loanDefaults,
    mode: "onChange",
  });

  // Attach member names to loans.
  const loanRows = loanData.map((loan) => {
    const member = memberRecords.find(
      (record) => Number(record.id) === Number(loan.memberId),
    );

    return member ? { ...loan, member: member.name } : loan;
  });

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingLoan(null);
    reset(loanDefaults);
  };

  const openAddModal = () => {
    setEditingLoan(null);
    reset(loanDefaults);
    setModalOpen(true);
  };

  const openEditModal = (loan: Loan) => {
    setEditingLoan(loan);

    reset({
      member: String(loan.memberId ?? ""),
      date: loan.date,
      term: String(Number.parseFloat(loan.term) || ""),
      status:
        loan.status === "Paid"
          ? "completed"
          : loan.status === "Overdue"
            ? "defaulted"
            : "active",
      description: loan.description,
      principal: String(loan.principal),
      renewal: String(loan.renewal),
      renewalPaid: String(loan.renewalPaid),
      fine: String(loan.fine),
      finePaid: String(loan.finePaid),
      interest: String(loan.interest),
      emi: String(loan.emi),
      paidPrincipal: String(loan.paidPrincipal),
      remainingPrincipal: String(loan.remainingPrincipal),
    });

    setModalOpen(true);
  };

  const handleDelete = () => {
    if (!deletingLoan) return;

    deleteLoan(deletingLoan.id, {
      onSuccess: () => {
        showToast("Loan deleted successfully.");
        setDeletingLoan(null);
      },
      onError: (error) => {
        showToast(error.message || "Unable to delete loan.", "error");
      },
    });
  };

  const saveLoan = (values: LoanFormValues) => {
    const memberId = Number(values.member);

    const memberExists = memberRecords.some(
      (member) => Number(member.id) === memberId,
    );

    if (!Number.isInteger(memberId) || memberId <= 0 || !memberExists) {
      showToast("Select a valid member.", "error");
      return;
    }

    const loanData = toLoanPayload(values, memberId);

    if (editingLoan) {
      updateLoan(
        { id: editingLoan.id, loanData },
        {
          onSuccess: () => {
            showToast("Loan updated successfully.");
            handleCloseModal();
          },
          onError: (error) => {
            showToast(error.message || "Unable to update loan.", "error");
          },
        },
      );

      return;
    }

    createLoan(loanData, {
      onSuccess: () => {
        showToast("Loan added successfully.");
        handleCloseModal();
      },
      onError: (error) => {
        showToast(error.message || "Unable to add loan.", "error");
      },
    });
  };

  const handleImport = async (
    rows: Loan[],
  ) => {
    const payloads = rows.map((row) => {
      const matchedMember = memberRecords.find(
        (member) =>
          member.name.toLowerCase() === row.member.toLowerCase(),
      );

      return {
        row,
        memberId: row.memberId ?? matchedMember?.id ?? 0,
      };
    });

    if (payloads.some(({ memberId }) => Number(memberId) <= 0)) {
      showToast("Import contains a member that could not be matched.", "error");
      return;
    }

    try {
      await Promise.all(
        payloads.map(({ row, memberId }) =>
          createLoanAsync(
            toLoanPayload(
              row as unknown as Record<string, string | number | boolean>,
              Number(memberId),
            ),
          ),
        ),
      );

      showToast("Loans imported successfully.");
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Unable to import loans.",
        "error",
      );
    }
  };

  const loanColumns = createLoanColumns(
    openEditModal,
    setDeletingLoan,
    true,
    true,
  );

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

  return (
    <section className="space-y-6 text-left" aria-label="Loans">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          icon={Banknote}
          value={loanRowCount}
          label="Total loans"
        />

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
          value={loanRows
            .reduce((total, loan) => total + loan.renewalPaid, 0)
            .toLocaleString()}
          label="Renewal Paid"
        />

        <DashboardStatCard
          icon={HandCoins}
          value={loanRows
            .reduce((total, loan) => total + loan.finePaid, 0)
            .toLocaleString()}
          label="Fine Paid"
          iconContainerClassName="bg-amber-100 text-amber-700"
        />

        <DashboardStatCard
          icon={Banknote}
          value={loanRows
            .reduce((total, loan) => total + loan.interest, 0)
            .toLocaleString()}
          label="Interest"
        />
      </div>

      <DataTable
        data={loanRows}
        columns={loanColumns}
        getRowId={(loan) => loan.id}
        searchKeys={["id", "member", "term", "status", "description"]}
        searchPlaceholder="Search loans..."
        emptyMessage="No loan records found."
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        showImport
        onDataChange={handleImport}
        pagination={{
          pageIndex,
          pageSize,
          rowCount: loanRowCount,
          onPaginationChange: ({
            pageIndex: nextPageIndex,
            pageSize: nextPageSize,
          }) => {
            setPageIndex(nextPageIndex);
            setPageSize(nextPageSize);
          },
        }}
        onRowClick={(loan) => navigate(`/loans/${loan.id}`)}
        toolbarAction={
          memberRecords.length > 0 ? (
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button
                onClick={openAddModal}
                className="!bg-green-600 !px-4 !py-2 text-sm text-white hover:!bg-green-700"
              >
                Add Loan
              </Button>
            </div>
          ) : null
        }
        tableClassName="min-w-[1900px] table-fixed"
      />

      {!isMembersLoading && memberRecords.length === 0 && (
        <p
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
          role="status"
        >
          Add a member before creating a loan.
        </p>
      )}

      <FormModal
        open={modalOpen}
        onOpenChange={(open) =>
          open ? setModalOpen(true) : handleCloseModal()
        }
        title={editingLoan ? "Edit loan" : "Add loan"}
        description="Enter the loan details below."
      >
        <form onSubmit={handleSubmit(saveLoan)} className="space-y-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Controller
              name="member"
              control={control}
              render={({ field, fieldState }) => (
                <div className="mb-3 min-w-0">
                  <label className="mb-2 block text-sm font-semibold text-primary">
                    Member
                  </label>

                  <Select {...field} className="min-h-[48px] w-full">
                    <option value="">Select member</option>
                    {memberRecords.map((member) => (
                      <option key={member.id} value={String(member.id)}>
                        {member.name}
                      </option>
                    ))}
                  </Select>

                  {fieldState.error && (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldState.error.message}
                    </p>
                  )}
                </div>
              )}
            />

            <ControllerField
              name="date"
              label="Date"
              type="date"
              control={control}
            />

            <ControllerField
              name="term"
              label="Term (years)"
              control={control}
            />

            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <div className="mb-3 min-w-0">
                  <label className="mb-2 block text-sm font-semibold text-primary">
                    Status
                  </label>

                  <Select {...field} className="min-h-[48px] w-full">
                    <option value="active">Active</option>
                    <option value="completed">Paid</option>
                    <option value="defaulted">Overdue</option>
                  </Select>
                </div>
              )}
            />

            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <div className="mb-3 min-w-0 sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-primary">
                    Description
                  </label>

                  <textarea
                    {...field}
                    className="min-h-20 w-full resize-y rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              )}
            />

            <ControllerField
              name="principal"
              label="Principal amount"
              type="number"
              control={control}
            />
            <ControllerField
              name="renewal"
              label="Renewal"
              type="number"
              control={control}
            />
            <ControllerField
              name="renewalPaid"
              label="Renewal paid"
              type="number"
              control={control}
            />
            <ControllerField
              name="fine"
              label="Fine"
              type="number"
              control={control}
            />
            <ControllerField
              name="finePaid"
              label="Fine paid"
              type="number"
              control={control}
            />
            <ControllerField
              name="interest"
              label="Interest"
              type="number"
              control={control}
            />
            <ControllerField
              name="emi"
              label="EMI"
              type="number"
              control={control}
            />
            <ControllerField
              name="paidPrincipal"
              label="Paid principal"
              type="number"
              control={control}
            />
            <ControllerField
              name="remainingPrincipal"
              label="Remaining principal"
              type="number"
              control={control}
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleCloseModal}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              className="bg-emerald-600 text-white hover:bg-emerald-700"
            >
              Save
            </Button>
          </div>
        </form>
      </FormModal>

      <DeleteConfirmModal
        open={deletingLoan !== null}
        itemName={deletingLoan?.id ?? "this loan"}
        onConfirm={handleDelete}
        onOpenChange={(open) => {
          if (!open) setDeletingLoan(null);
        }}
      />
    </section>
  );
}

export default LoanPage;
