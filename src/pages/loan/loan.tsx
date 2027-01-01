import { Banknote, HandCoins, ReceiptText, Wallet } from "lucide-react";
import { useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button } from "@/components/button";
import DashboardStatCard from "@/components/dashboardStatCard";
import { DataTable } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import FormModal from "@/components/form-modal";
import { ControllerField } from "@/components/controller";
import DeleteConfirmModal from "@/components/delete-confirm-modal";
import { useToast } from "@/components/use-toast";
import { useGetAllMembers } from "@/hook/members";

import type { Loan } from "@/data/loans";
import type { LoanPayload } from "@/api/loans";

import {
  useCreateLoan,
  useDeleteLoan,
  useGetAllLoans,
  useUpdateLoan,
} from "@/hook/loans";

import { createLoanColumns } from "@/pages/loan/usecolumns";
import { getLocalDateInputValue } from "@/lib/date";

const LoanFormSchema = z.object({
  member: z.string().min(1, "Select a registered member"),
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
  const { data: members = [], isLoading: isMembersLoading } = useGetAllMembers();
  const {
    data: allLoans = [],
    isLoading: isLoansLoading,
    isError: isLoansError,
    error: loansError,
    refetch: refetchLoans,
  } = useGetAllLoans();

  const loanRowCount = allLoans.length;

  // Loan mutations
  const { mutate: createLoan, mutateAsync: createLoanAsync } =
    useCreateLoan();

  const { mutate: updateLoan } = useUpdateLoan();
  const { mutate: deleteLoan } = useDeleteLoan();

  const [editingLoan, setEditingLoan] = useState<Loan | null>(null);
  const [deletingLoan, setDeletingLoan] = useState<Loan | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const { control, handleSubmit, reset, setValue } = useForm<LoanFormValues>({
    resolver: zodResolver(LoanFormSchema),
    defaultValues: loanDefaults,
    mode: "onChange",
  });
  const selectedMemberId = useWatch({ control, name: "member" });
  const watchedTerm = useWatch({ control, name: "term" });
  const watchedPrincipal = useWatch({ control, name: "principal" });
  const watchedPaidPrincipal = useWatch({ control, name: "paidPrincipal" });

  useEffect(() => {
    if (editingLoan || !selectedMemberId) return;

    const memberId = Number(selectedMemberId);
    const outstandingFine = allLoans
      .filter((loan) => loan.memberId === memberId)
      .reduce((balance, loan) => balance + loan.fine - loan.finePaid, 0);

    setValue("finePaid", String(Math.max(outstandingFine, 0)), {
      shouldValidate: true,
    });
  }, [allLoans, editingLoan, selectedMemberId, setValue]);

  useEffect(() => {
    const principal = Number(watchedPrincipal) || 0;
    const paidPrincipal = Number(watchedPaidPrincipal) || 0;
    const remainingPrincipal = Math.max(principal - paidPrincipal, 0);

    setValue("remainingPrincipal", String(remainingPrincipal), {
      shouldValidate: true,
    });
  }, [setValue, watchedPaidPrincipal, watchedPrincipal]);

  useEffect(() => {
    const principal = Number(watchedPrincipal) || 0;
    const baseTierPrincipal = Math.min(Math.max(principal, 0), 50_000);
    const excessPrincipal = Math.max(principal - 50_000, 0);
    const interest = baseTierPrincipal * 0.0075 + excessPrincipal * 0.01;

    setValue("interest", interest > 0 ? String(Math.round(interest)) : "0", {
      shouldValidate: true,
    });
  }, [setValue, watchedPrincipal]);

  useEffect(() => {
    const rawTerm = String(watchedTerm ?? "").trim().toLowerCase();
    const termValue = Number.parseFloat(rawTerm);
    const termMonths = /\b(month|months|mo|mos)\b/.test(rawTerm)
      ? termValue
      : termValue * 12;
    const principal = Number(watchedPrincipal) || 0;
    const emi = termMonths > 0 ? principal / termMonths : 0;

    setValue("emi", emi > 0 ? String(Math.round(emi)) : "0", {
      shouldValidate: true,
    });
  }, [setValue, watchedPrincipal, watchedTerm]);

  // Use member names returned directly by the Loan API.
  const loanRows = Array.from(
    allLoans.reduce((latestByMember, loan) => {
      const memberKey =
        loan.memberId ?? loan.member.trim().toLocaleLowerCase();
      const currentLatest = latestByMember.get(memberKey);

      if (
        !currentLatest ||
        new Date(loan.date).getTime() > new Date(currentLatest.date).getTime() ||
        (new Date(loan.date).getTime() === new Date(currentLatest.date).getTime() &&
          Number(loan.id) > Number(currentLatest.id))
      ) {
        latestByMember.set(memberKey, loan);
      }

      return latestByMember;
    }, new Map<number | string, Loan>()).values(),
  ).sort((a, b) => {
    const dateDifference = new Date(b.date).getTime() - new Date(a.date).getTime();
    if (dateDifference !== 0) return dateDifference;
    return Number(b.id) - Number(a.id);
  });

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingLoan(null);
    reset(loanDefaults);
  };

  const openAddModal = () => {
    setEditingLoan(null);
    reset({ ...loanDefaults, date: getLocalDateInputValue() });
    setModalOpen(true);
  };

  const openAddForMember = (loan: Loan) => {
    const previousLoan = allLoans
      .filter((record) => record.memberId === loan.memberId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];

    setEditingLoan(null);
    reset({
      ...loanDefaults,
      member: String(loan.memberId ?? ""),
      date: getLocalDateInputValue(),
      term: previousLoan ? String(Number.parseFloat(previousLoan.term) || "") : "",
      principal: previousLoan ? String(previousLoan.principal) : loanDefaults.principal,
      paidPrincipal: previousLoan
        ? String(
            Math.min(
              previousLoan.principal,
              (previousLoan.paidPrincipal ||
                Math.max(previousLoan.principal - previousLoan.remainingPrincipal, 0)) +
                previousLoan.emi,
            ),
          )
        : loanDefaults.paidPrincipal,
    });
    setModalOpen(true);
  };

  const openEditModal = (loan: Loan) => {
    setEditingLoan(loan);

    reset({
      member: String(loan.memberId ?? ""),
      date: loan.date.slice(0, 10),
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

    if (!Number.isInteger(memberId) || memberId <= 0) {
      showToast("Enter a valid member ID.", "error");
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

  // Import loans using memberId from the imported row.
  const handleImport = async (rows: Loan[]) => {
    const payloads = rows.map((row) => ({
      row,
      memberId: Number(row.memberId) || 0,
    }));

    if (payloads.some(({ memberId }) => memberId <= 0)) {
      showToast("Import contains an invalid member ID.", "error");
      return;
    }

    try {
      await Promise.all(
        payloads.map(({ row, memberId }) =>
          createLoanAsync(
            toLoanPayload(
              row as unknown as Record<
                string,
                string | number | boolean
              >,
              memberId,
            ),
          ),
        ),
      );

      showToast("Loans imported successfully.");
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : "Unable to import loans.",
        "error",
      );
    }
  };

  const loanColumns = createLoanColumns(
    openEditModal,
    setDeletingLoan,
    true,
    true,
    openAddForMember,
  );

  const isLoading = isLoansLoading;

  const error = isLoansError
    ? loansError.message || "Unable to load loans."
    : null;

  const refetch = () => {
    void refetchLoans();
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
            .reduce(
              (total, loan) => total + loan.remainingPrincipal,
              0,
            )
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
        onRowClick={(loan) => navigate(`/loans/${loan.id}`)}
        toolbarAction={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              onClick={openAddModal}
              className="!bg-green-600 !px-4 !py-2 text-sm text-white hover:!bg-green-700"
            >
              Add Loan
            </Button>
          </div>
        }
        tableClassName="min-w-[1900px] table-fixed"
      />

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
                    Member Name
                  </label>
                  <Select {...field} disabled={isMembersLoading}>
                    <option value="">
                      {isMembersLoading ? "Loading members..." : "Select a member"}
                    </option>
                    {editingLoan?.memberId &&
                      !members.some((member) => member.id === editingLoan.memberId) && (
                        <option value={String(editingLoan.memberId)}>
                          {editingLoan.member} (not in registered members)
                        </option>
                      )}
                    {members.map((member) => (
                      <option key={member.id} value={String(member.id)}>
                        {member.name}
                      </option>
                    ))}
                  </Select>
                  {fieldState.error && (
                    <p className="mt-1 text-xs text-red-600">{fieldState.error.message}</p>
                  )}
                </div>
              )}
            />

            <Controller
              name="date"
              control={control}
              render={({ field, fieldState }) => (
                <div className="mb-3 min-w-0">
                  <label
                    htmlFor="loan-date"
                    className="mb-2 block text-sm font-semibold text-primary"
                  >
                    Date
                  </label>
                  <Input
                    id="loan-date"
                    name={field.name}
                    type="date"
                    value={field.value ?? ""}
                    onBlur={field.onBlur}
                    onChange={(event) => field.onChange(event.currentTarget.value)}
                    ref={field.ref}
                    className="w-full"
                  />
                  {fieldState.error && (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldState.error.message}
                    </p>
                  )}
                </div>
              )}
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

                  <select
                    {...field}
                    className="min-h-[48px] w-full rounded-lg border border-slate-200 px-3"
                  >
                    <option value="active">Active</option>
                    <option value="completed">Paid</option>
                    <option value="defaulted">Overdue</option>
                  </select>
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
              readOnly
              control={control}
            />

            <ControllerField
              name="emi"
              label="EMI"
              type="number"
              control={control}
            />

            <ControllerField
              name="remainingPrincipal"
              label="Remaining Principal"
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
