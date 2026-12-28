import type { ColumnDef } from "@tanstack/react-table";
import { Banknote, Pencil, TrendingUp, Trash2, UsersRound } from "lucide-react";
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

type Investment = {
  id: string;
  date: string;
  investor: string;
  group: string;
  amount: number;
  returnAmount: number;
  description: string;
};

const investments: Investment[] = [
  {
    id: "INV-001",
    date: "2025-01-15",
    investor: "Aarav Sharma",
    group: "Everest Group",
    amount: 50000,
    returnAmount: 5000,
    description: "Small business investment",
  },
  {
    id: "INV-002",
    date: "2025-02-08",
    investor: "Sita Karki",
    group: "Himalaya Group",
    amount: 35000,
    returnAmount: 3500,
    description: "Agriculture investment",
  },
  {
    id: "INV-003",
    date: "2025-03-20",
    investor: "Nisha Gurung",
    group: "Annapurna Group",
    amount: 75000,
    returnAmount: 7500,
    description: "Community shop investment",
  },
  {
    id: "INV-004",
    date: "2025-04-04",
    investor: "Bibek Rai",
    group: "Himalaya Group",
    amount: 40000,
    returnAmount: 4000,
    description: "Small business investment",
  },
  {
    id: "INV-005",
    date: "2025-05-12",
    investor: "Anita Basnet",
    group: "Annapurna Group",
    amount: 60000,
    returnAmount: 6000,
    description: "Agriculture investment",
  },
  {
    id: "INV-006",
    date: "2025-06-02",
    investor: "Puja Tamang",
    group: "Himalaya Group",
    amount: 25000,
    returnAmount: 2500,
    description: "Community shop investment",
  },
  {
    id: "INV-007",
    date: "2025-07-18",
    investor: "Kiran Shrestha",
    group: "Annapurna Group",
    amount: 45000,
    returnAmount: 4500,
    description: "Small business investment",
  },
  {
    id: "INV-008",
    date: "2025-08-09",
    investor: "Mina Lama",
    group: "Everest Group",
    amount: 30000,
    returnAmount: 3000,
    description: "Agriculture investment",
  },
  {
    id: "INV-009",
    date: "2025-09-11",
    investor: "Deepak Bhandari",
    group: "Himalaya Group",
    amount: 55000,
    returnAmount: 5500,
    description: "Community shop investment",
  },
  {
    id: "INV-010",
    date: "2025-10-05",
    investor: "Rita KC",
    group: "Annapurna Group",
    amount: 20000,
    returnAmount: 2000,
    description: "Small business investment",
  },
];

const InvestmentSchema = z.object({
  date: z.string().min(1, "Date is required"),
  investor: z.string().min(1, "Investor is required"),
  group: z.string().min(1, "Group is required"),
  amount: z.string().refine((value) => Number(value) > 0, "Investment amount is required"),
  returnAmount: z.string().refine((value) => Number(value) >= 0, "Return amount is required"),
  description: z.string().min(1, "Description is required"),
});

type InvestmentFormValues = z.infer<typeof InvestmentSchema>;

const investmentDefaults: InvestmentFormValues = {
  date: "",
  investor: "",
  group: "",
  amount: "",
  returnAmount: "",
  description: "",
};

const createColumns = (
  onEdit: (investment: Investment) => void,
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
    cell: ({ row }) =>
      new Date(`${row.original.date}T00:00:00`).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
  },
  {
    accessorKey: "investor",
    header: "Investor",
    meta: { className: "w-[190px] whitespace-nowrap" },
  },
  {
    accessorKey: "group",
    header: "Group",
    meta: { className: "w-[170px] whitespace-nowrap text-gray-700" },
  },
  {
    accessorKey: "amount",
    header: "Investment Amount",
    meta: {
      className: "w-[180px] whitespace-nowrap text-right font-medium tabular-nums text-heading",
    },
    cell: ({ row }) => row.original.amount.toLocaleString(),
  },
  {
    accessorKey: "returnAmount",
    header: "Return",
    meta: { className: "w-[140px] whitespace-nowrap text-right tabular-nums text-gray-700" },
    cell: ({ row }) => row.original.returnAmount.toLocaleString(),
  },
  {
    accessorKey: "description",
    header: "Description",
    meta: { className: "w-[260px] whitespace-nowrap text-gray-700" },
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
  const [investmentRows, setInvestmentRows] = useState(investments);
  const [editingInvestment, setEditingInvestment] = useState<Investment | null>(null);
  const [deletingInvestment, setDeletingInvestment] = useState<Investment | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const { control, handleSubmit, reset } = useForm<InvestmentFormValues>({
    resolver: zodResolver(InvestmentSchema),
    defaultValues: investmentDefaults,
    mode: "onChange",
  });

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingInvestment(null);
    reset(investmentDefaults);
  };

  const openAddModal = () => {
    setEditingInvestment(null);
    reset(investmentDefaults);
    setModalOpen(true);
  };

  const openEditModal = (investment: Investment) => {
    setEditingInvestment(investment);
    reset({
      date: investment.date,
      investor: investment.investor,
      group: investment.group,
      amount: String(investment.amount),
      returnAmount: String(investment.returnAmount),
      description: investment.description,
    });
    setModalOpen(true);
  };

  const totalInvested = investmentRows.reduce((total, investment) => total + investment.amount, 0);
  const totalReturn = investmentRows.reduce(
    (total, investment) => total + investment.returnAmount,
    0,
  );
  const investorCount = new Set(investmentRows.map((investment) => investment.investor)).size;
  const saveInvestment = (values: InvestmentFormValues) => {
    if (editingInvestment ? !canEdit : !canAdd) return;
    const investmentValues = {
      ...values,
      amount: Number(values.amount),
      returnAmount: Number(values.returnAmount),
    };
    if (editingInvestment) {
      setInvestmentRows((rows) =>
        rows.map((investment) =>
          investment.id === editingInvestment.id
            ? ({ ...investment, ...investmentValues } as Investment)
            : investment,
        ),
      );
      showToast("Investment updated successfully.");
      handleCloseModal();
      return;
    }
    setInvestmentRows((rows) => [
      ...rows,
      { ...investmentValues, id: `INV-${String(Date.now()).slice(-6)}` } as Investment,
    ]);
    showToast("Investment added successfully.");
    handleCloseModal();
  };

  const handleDelete = () => {
    if (!deletingInvestment || !canDelete) return;

    setInvestmentRows((rows) =>
      rows.filter((investment) => investment.id !== deletingInvestment.id),
    );
    showToast("Investment deleted successfully.");
    setDeletingInvestment(null);
  };

  const investmentColumns = createColumns(
    openEditModal,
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
        showImport={canAdd || canEdit}
        columns={investmentColumns}
        getRowId={(investment) => investment.id}
        searchKeys={["id", "investor", "group", "description"]}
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
        tableClassName="min-w-[1250px] table-fixed"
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
            <ControllerField name="group" label="Group" control={control} />
            <ControllerField name="amount" label="Investment amount" type="number" control={control} />
            <ControllerField name="returnAmount" label="Return amount" type="number" control={control} />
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
            <Button type="submit" className="bg-emerald-600 text-white hover:bg-emerald-700">
              Save
            </Button>
          </div>
        </form>
      </FormModal>
      <DeleteConfirmModal
        open={deletingInvestment !== null}
        itemName={deletingInvestment?.id ?? "this investment"}
        onConfirm={handleDelete}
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
