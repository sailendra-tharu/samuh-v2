import type { ColumnDef } from "@tanstack/react-table";
import { Banknote, Pencil, RotateCcw, TrendingUp, Trash2, UsersRound } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button } from "@/components/button";
import DashboardStatCard from "@/components/dashboardStatCard";
import FormModal from "@/components/form-modal";
import { ControllerField } from "@/components/controller";
import DeleteConfirmModal from "@/components/delete-confirm-modal";
import { useToast } from "@/components/use-toast";
import { usePagePermissions } from "@/lib/usePagePermissions";
import { DataTable } from "@/components/ui/data-table";
import type { InvestmentRecord } from "@/api/investments";
import {
  useCreateInvestment,
  useDeleteInvestment,
  useGetInvestments,
  useUpdateInvestment,
} from "@/hook/investments";
import { useCreateLoss, useCreateProfit } from "@/hook/profit-loss";

type Investment = InvestmentRecord;

const InvestmentSchema = z.object({
  date: z.string().min(1, "Date is required"),
  investor: z.string().min(1, "Investor is required"),
  investmentAmount: z.string().refine((value) => Number(value) > 0, "Investment amount is required"),
  returnAmount: z.string().refine((value) => Number(value) >= 0, "Return amount is required"),
  description: z.string().optional(),
  charge: z.string(),
  status: z.string().min(1, "Status is required").max(20, "Status must be 20 characters or fewer"),
});

const ReturnSchema = z.object({
  date: z.string().min(1, "Date is required"),
  amount: z.string().refine((value) => Number(value) > 0, "Return amount must be greater than zero"),
});

const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

type InvestmentFormValues = z.infer<typeof InvestmentSchema>;
type ReturnFormValues = z.infer<typeof ReturnSchema>;

const investmentDefaults: InvestmentFormValues = {
  date: getTodayDate(),
  investor: "",
  investmentAmount: "",
  returnAmount: "",
  description: "",
  charge: "0",
  status: "pending",
};

const createColumns = (
  onEdit: (investment: Investment) => void,
  onReturn: (investment: Investment) => void,
  onDelete: (investment: Investment) => void,
  canEdit: boolean,
  canDelete: boolean,
): ColumnDef<Investment, unknown>[] => [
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
    cell: ({ row }) => {
      const date = row.original.date.slice(0, 10);
      const [year, month, day] = date.split("-");
      return year && month && day ? `${day}-${month}-${year}` : date;
    },
  },
  {
    accessorKey: "investor",
    header: "Investor",
    meta: { className: "w-[190px] max-w-[190px] break-words text-gray-700" },
  },
  {
    accessorKey: "investmentAmount",
    header: "Investment Amount",
    meta: {
      className: "w-[180px] whitespace-nowrap text-right font-medium tabular-nums text-heading",
    },
    cell: ({ row }) => row.original.investmentAmount.toLocaleString(),
  },
  {
    accessorKey: "returnAmount",
    header: "Return",
    meta: { className: "w-[140px] whitespace-nowrap text-right tabular-nums text-gray-700" },
    cell: ({ row }) => row.original.returnAmount.toLocaleString(),
  },
  {
    accessorKey: "charge",
    header: "Charge",
    meta: { className: "w-[140px] whitespace-nowrap text-right tabular-nums text-gray-700" },
    cell: ({ row }) => row.original.charge.toLocaleString(),
  },
  {
    accessorKey: "status",
    header: "Status",
    meta: { className: "w-[130px] whitespace-nowrap" },
    cell: ({ row }) => (
      <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold capitalize text-amber-800">
        {row.original.status}
      </span>
    ),
  },
  {
    accessorKey: "description",
    header: "Description",
    meta: { className: "w-[260px] max-w-[260px] whitespace-normal break-words text-gray-700" },
  },
  {
    id: "actions",
    header: () => <div className="text-center">Action</div>,
    meta: { className: "w-[160px] whitespace-nowrap !px-0" },
    cell: ({ row }) => (
      <div className="flex items-center justify-center -space-x-2">
        {canEdit && <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Record return for investment ${row.original.id}`}
          title="Record return"
          onClick={() => onReturn(row.original)}
          className="!size-10 p-0 text-sky-700 hover:bg-sky-50 hover:text-sky-900"
        >
          <RotateCcw className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>}
        {canEdit && <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Edit investment ${row.original.id}`}
          onClick={() => onEdit(row.original)}
          className="!size-10 p-0 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900"
        >
          <Pencil className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>}
        {canDelete && <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Delete investment ${row.original.id}`}
          onClick={() => onDelete(row.original)}
          className="!size-10 p-0 text-red-600 hover:bg-red-50 hover:text-red-700"
        >
          <Trash2 className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>}
      </div>
    ),
  },
];

function InvestmentPage() {
  const { showToast } = useToast();
  const { canAdd, canEdit, canDelete } = usePagePermissions("investment");
  const {
    data: fetchedInvestmentRows = [],
    isLoading,
    error,
    refetch,
  } = useGetInvestments();
  const investmentRows = [...fetchedInvestmentRows].sort((a, b) => {
    const dateDifference =
      new Date(b.date).getTime() - new Date(a.date).getTime();
    if (dateDifference !== 0) return dateDifference;
    return Number(b.id) - Number(a.id);
  });
  const { mutateAsync: createInvestment, isPending: isCreating } = useCreateInvestment();
  const { mutateAsync: updateInvestment, isPending: isUpdating } = useUpdateInvestment();
  const { mutateAsync: deleteInvestment, isPending: isDeleting } = useDeleteInvestment();
  const { mutateAsync: createProfit, isPending: isRecordingProfit } = useCreateProfit();
  const { mutateAsync: createLoss, isPending: isRecordingLoss } = useCreateLoss();
  const isRecordingReturn = isRecordingProfit || isRecordingLoss;
  const [editingInvestment, setEditingInvestment] = useState<Investment | null>(null);
  const [deletingInvestment, setDeletingInvestment] = useState<Investment | null>(null);
  const [returningInvestment, setReturningInvestment] = useState<Investment | null>(null);
  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const { control, handleSubmit, reset } = useForm<InvestmentFormValues>({
    resolver: zodResolver(InvestmentSchema),
    defaultValues: investmentDefaults,
    mode: "onChange",
  });
  const {
    control: returnControl,
    handleSubmit: handleReturnSubmit,
    reset: resetReturn,
  } = useForm<ReturnFormValues>({
    resolver: zodResolver(ReturnSchema),
    defaultValues: { date: getTodayDate(), amount: "" },
    mode: "onChange",
  });

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingInvestment(null);
    reset(investmentDefaults);
  };

  const openAddModal = () => {
    setEditingInvestment(null);
    reset({ ...investmentDefaults, date: getTodayDate() });
    setModalOpen(true);
  };

  const openEditModal = (investment: Investment) => {
    setEditingInvestment(investment);
    reset({
      date: investment.date,
      investor: investment.investor,
      investmentAmount: String(investment.investmentAmount),
      returnAmount: String(investment.returnAmount),
      description: investment.description,
      charge: String(investment.charge),
      status: investment.status,
    });
    setModalOpen(true);
  };

  const openReturnModal = (investment: Investment) => {
    setReturningInvestment(investment);
    resetReturn({
      date: getTodayDate(),
      amount: String(investment.returnAmount || ""),
    });
    setReturnModalOpen(true);
  };

  const closeReturnModal = () => {
    setReturnModalOpen(false);
    setReturningInvestment(null);
    resetReturn({ date: getTodayDate(), amount: "" });
  };

  const totalInvested = investmentRows.reduce(
    (total, investment) => total + investment.investmentAmount,
    0,
  );
  const totalReturn = investmentRows.reduce(
    (total, investment) => total + investment.returnAmount,
    0,
  );
  const investorCount = new Set(investmentRows.map((investment) => investment.investor)).size;
  const saveInvestment = async (values: InvestmentFormValues) => {
    if (editingInvestment ? !canEdit : !canAdd) return;
    const payload = {
      date: values.date,
      investor: values.investor,
      investment_amount: Number(values.investmentAmount),
      return: Number(values.returnAmount),
      description: values.description ?? "",
      charge: Number(values.charge) || 0,
      status: values.status,
    };
    try {
      if (editingInvestment) {
        await updateInvestment({ id: editingInvestment.id, payload });
        showToast("Investment updated successfully.");
      } else {
        await createInvestment(payload);
        showToast("Investment added successfully.");
      }
      handleCloseModal();
    } catch (saveError) {
      showToast(
        saveError instanceof Error ? saveError.message : "Unable to save investment.",
        "error",
      );
    }
  };

  const handleReturn = (values: ReturnFormValues) => saveReturn(values);

  const saveReturn = async (values: ReturnFormValues) => {
    if (!returningInvestment || !canEdit) return;

    const amount = Number(values.amount);
    const payload = {
      date: values.date,
      description: `Investment return - ${returningInvestment.investor}${returningInvestment.description ? ` (${returningInvestment.description})` : ""}`,
      amount,
    };

    try {
      await updateInvestment({
        id: returningInvestment.id,
        payload: {
          date: returningInvestment.date,
          investor: returningInvestment.investor,
          investment_amount: returningInvestment.investmentAmount,
          return: amount,
          description: returningInvestment.description,
          charge: returningInvestment.charge,
          status: "alloted",
        },
      });
      await createProfit(payload);

      if (returningInvestment.charge > 0) {
        await createLoss({
          date: values.date,
          description: `Investment return charge - ${returningInvestment.investor}${returningInvestment.description ? ` (${returningInvestment.description})` : ""}`,
          amount: returningInvestment.charge,
        });
      }

      closeReturnModal();
      showToast(
        returningInvestment.charge > 0
          ? "Investment return recorded in Profit and charge recorded in Loss."
          : "Investment return recorded and added to Profit.",
      );
    } catch (returnError) {
      showToast(
        returnError instanceof Error ? returnError.message : "Unable to record investment return.",
        "error",
      );
    }
  };

  const handleDelete = async () => {
    if (!deletingInvestment || !canDelete) return;

    try {
      await deleteInvestment(deletingInvestment.id);
      showToast("Investment deleted successfully.");
      setDeletingInvestment(null);
    } catch (deleteError) {
      showToast(
        deleteError instanceof Error ? deleteError.message : "Unable to delete investment.",
        "error",
      );
      throw deleteError;
    }
  };

  const investmentColumns = createColumns(
    openEditModal,
    openReturnModal,
    setDeletingInvestment,
    canEdit,
    canDelete,
  );

  return (
    <section className="space-y-6 text-left" aria-label="Investments">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <DashboardStatCard
          icon={Banknote}
          value={totalInvested.toLocaleString()}
          label="Total investment"
        />
        <DashboardStatCard
          icon={TrendingUp}
          value={totalReturn.toLocaleString()}
          label="Total return"
          iconContainerClassName="bg-sky-100 text-sky-700"
        />
        <DashboardStatCard icon={UsersRound} value={investorCount} label="Investors" />
      </div>
      <DataTable
        data={investmentRows}
        isLoading={isLoading}
        error={error?.message ?? null}
        onRetry={() => void refetch()}
        showImport={canAdd || canEdit}
        columns={investmentColumns}
        getRowId={(investment) => investment.id}
        searchKeys={["id", "investor", "description"]}
        searchPlaceholder="Search investments..."
        emptyMessage="No investment records found."
        toolbarAction={canAdd ? (
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              onClick={openAddModal}
              className="!bg-green-600 !px-4 !py-2 text-sm text-white hover:!bg-green-700"
            >
              Add Investment
            </Button>
          </div>
        ) : null}
        tableClassName="min-w-[1450px]"
      />
      <FormModal
        open={modalOpen}
        onOpenChange={(open) => open ? setModalOpen(true) : handleCloseModal()}
        title={editingInvestment ? "Edit investment" : "Add investment"}
        description="Enter the investment details below."
      >
        <form onSubmit={handleSubmit(saveInvestment)} className="space-y-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <ControllerField name="date" label="Date" type="date" control={control} />
            <ControllerField name="investor" label="Investor" control={control} />
            <ControllerField name="investmentAmount" label="Investment amount" type="number" control={control} />
            <ControllerField name="returnAmount" label="Return amount" type="number" control={control} />
            <ControllerField name="charge" label="Charge" type="number" control={control} />
            <Controller
              name="status"
              control={control}
              render={({ field, fieldState }) => (
                <div className="mb-3 min-w-0">
                  <label className="mb-2 block text-sm font-semibold text-primary">
                    Status
                  </label>
                  <select
                    {...field}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
                  >
                    <option value="pending">Pending</option>
                    <option value="alloted">Alloted</option>
                    <option value="not alloted">Not Alloted</option>
                  </select>
                  {fieldState.error && (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldState.error.message}
                    </p>
                  )}
                </div>
              )}
            />
            <Controller
              name="description"
              control={control}
              render={({ field, fieldState }) => (
                <div className="mb-3 min-w-0 sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-primary">Description</label>
                  <textarea {...field} className="min-h-20 w-full resize-y rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                  {fieldState.error && <p className="mt-1 text-xs text-red-600">{fieldState.error.message}</p>}
                </div>
              )}
            />
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <Button type="button" variant="outline" onClick={handleCloseModal}>Cancel</Button>
            <Button type="submit" disabled={isCreating || isUpdating} className="bg-emerald-600 text-white hover:bg-emerald-700">
              {isCreating || isUpdating ? "Saving…" : "Save"}
            </Button>
          </div>
        </form>
      </FormModal>
      <FormModal
        open={returnModalOpen}
        onOpenChange={(open) => open ? setReturnModalOpen(true) : closeReturnModal()}
        title="Record Investment Return"
        description="Enter the return details below."
      >
        <form onSubmit={handleReturnSubmit(handleReturn)} className="space-y-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <ControllerField name="date" label="Date" type="date" control={returnControl} />
            <ControllerField name="amount" label="Return Amount" type="number" control={returnControl} />
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <Button type="button" variant="outline" onClick={closeReturnModal}>Cancel</Button>
            <Button type="submit" disabled={isUpdating || isRecordingReturn} className="bg-emerald-600 text-white hover:bg-emerald-700">
              {isUpdating || isRecordingReturn ? "Saving…" : "Save Return"}
            </Button>
          </div>
        </form>
      </FormModal>
      <DeleteConfirmModal
        open={deletingInvestment !== null}
        itemName={deletingInvestment?.id ?? "this investment"}
        onConfirm={handleDelete}
        isLoading={isDeleting}
        onOpenChange={(open) => {
          if (!open) {
            setDeletingInvestment(null);
          }
        }}
      />
    </section>
  );
}

export default InvestmentPage;
