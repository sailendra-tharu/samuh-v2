import type { ColumnDef } from "@tanstack/react-table";
import { Banknote, Pencil, Trash2, TrendingDown, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  LOSS_ENTRIES_KEY,
  PROFIT_ENTRIES_KEY,
  readLossEntries,
  readProfitEntries,
  type ProfitEntry,
} from "@/data/profitEntries";

type Entry = ProfitEntry;

const EntrySchema = z.object({
  date: z.string().min(1, "Date is required"),
  category: z.string().min(1, "Category is required"),
  description: z.string().min(1, "Description is required"),
  amount: z.string().refine((value) => Number(value) > 0, "Amount must be greater than zero"),
});

type EntryFormValues = z.infer<typeof EntrySchema>;

const entryDefaults: EntryFormValues = {
  date: "",
  category: "",
  description: "",
  amount: "",
};

const createColumns = (
  onEdit: (entry: Entry) => void,
  onDelete: (entry: Entry) => void,
  canEdit: boolean,
  canDelete: boolean,
): ColumnDef<Entry, unknown>[] => [
  {
    id: "serial",
    header: "SN",
    meta: { className: "w-[72px] whitespace-nowrap" },
    cell: ({ row }) => row.index + 1,
  },
  {
    accessorKey: "date",
    header: "Date",
    meta: { className: "w-[150px] whitespace-nowrap text-gray-700" },
    cell: ({ row }) =>
      new Date(`${row.original.date}T00:00:00`).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
  },
  {
    accessorKey: "category",
    header: "Category",
    meta: { className: "w-[220px] whitespace-nowrap" },
  },
  {
    accessorKey: "description",
    header: "Description",
    meta: { className: "whitespace-nowrap text-gray-700" },
  },
  {
    accessorKey: "amount",
    header: "Amount",
    meta: {
      className: "w-[170px] whitespace-nowrap text-right font-medium tabular-nums text-heading",
    },
    cell: ({ row }) => row.original.amount.toLocaleString(),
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
          aria-label={`Edit ${row.original.id}`}
          className="!size-10 p-0 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900"
          onClick={() => onEdit(row.original)}
        >
          <Pencil className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>}
        {canDelete && <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Delete ${row.original.id}`}
          className="!size-10 p-0 text-red-600 hover:bg-red-50 hover:text-red-700"
          onClick={() => onDelete(row.original)}
        >
          <Trash2 className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>}
      </div>
    ),
  },
];

function ProfitLossPage() {
  const { showToast } = useToast();
  const { canAdd, canEdit, canDelete } = usePagePermissions("profit-loss");
  const [profitRows, setProfitRows] = useState<ProfitEntry[]>(readProfitEntries);
  const [lossRows, setLossRows] = useState<ProfitEntry[]>(readLossEntries);
  const [activeTab, setActiveTab] = useState<"profit" | "loss">("profit");
  const [editingEntry, setEditingEntry] = useState<Entry | null>(null);
  const [deletingEntry, setDeletingEntry] = useState<Entry | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const { control, handleSubmit, reset } = useForm<EntryFormValues>({
    resolver: zodResolver(EntrySchema),
    defaultValues: entryDefaults,
    mode: "onChange",
  });

  useEffect(() => {
    localStorage.setItem(PROFIT_ENTRIES_KEY, JSON.stringify(profitRows));
  }, [profitRows]);
  useEffect(() => {
    localStorage.setItem(LOSS_ENTRIES_KEY, JSON.stringify(lossRows));
  }, [lossRows]);
  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingEntry(null);
    reset(entryDefaults);
  };

  const openAddModal = (tab: "profit" | "loss") => {
    setActiveTab(tab);
    setEditingEntry(null);
    reset(entryDefaults);
    setModalOpen(true);
  };

  const openEditModal = (entry: Entry, tab: "profit" | "loss") => {
    setActiveTab(tab);
    setEditingEntry(entry);
    reset({
      date: entry.date,
      category: entry.category,
      description: entry.description,
      amount: String(entry.amount),
    });
    setModalOpen(true);
  };

  const saveEntry = (values: EntryFormValues) => {
    if (editingEntry ? !canEdit : !canAdd) return;
    const entryValues = { ...values, amount: Number(values.amount) };
    const updateRows = activeTab === "profit" ? setProfitRows : setLossRows;
    if (editingEntry) {
      updateRows((rows) =>
        rows.map((entry) =>
          entry.id === editingEntry.id ? ({ ...entry, ...entryValues } as Entry) : entry,
        ),
      );
      showToast(`${activeTab === "profit" ? "Profit" : "Loss"} entry updated successfully.`);
      handleCloseModal();
      return;
    }
    const id = `${activeTab === "profit" ? "P" : "L"}-${String(Date.now()).slice(-6)}`;
    updateRows((rows) => [...rows, { ...entryValues, id } as Entry]);
    showToast(`${activeTab === "profit" ? "Profit" : "Loss"} entry added successfully.`);
    handleCloseModal();
  };

  const handleDelete = () => {
    if (!deletingEntry || !canDelete) return;

    const updateRows = activeTab === "profit" ? setProfitRows : setLossRows;
    updateRows((rows) => rows.filter((entry) => entry.id !== deletingEntry.id));
    showToast(`${activeTab === "profit" ? "Profit" : "Loss"} entry deleted successfully.`);
    setDeletingEntry(null);
  };

  return (
    <section className="space-y-6 text-left" aria-label="Profit and Loss">
      <Tabs defaultValue="profit">
        <TabsList aria-label="Profit and loss records">
          <TabsTrigger value="profit">Profit</TabsTrigger>
          <TabsTrigger value="loss">Loss</TabsTrigger>
        </TabsList>

        {(["profit", "loss"] as const).map((tab) => {
          const entries = tab === "profit" ? profitRows : lossRows;
          const total = entries.reduce((sum, entry) => sum + entry.amount, 0);
          const title = tab === "profit" ? "Profit" : "Loss";
          const tableColumns = createColumns(
            (entry) => openEditModal(entry, tab),
            (entry) => {
              setActiveTab(tab);
              setDeletingEntry(entry);
            },
            canEdit,
            canDelete,
          );
          const searchKeys: (keyof Entry)[] = ["id", "category", "description"];
          const searchPlaceholder = `Search ${title.toLowerCase()}...`;
          const emptyMessage = `No ${title.toLowerCase()} entries found.`;
          const toolbarAction = canAdd ? (
            <Button
              onClick={() => openAddModal(tab)}
              className="!bg-green-600 !px-4 !py-2 text-sm text-white hover:!bg-green-700"
            >
              Add {title}
            </Button>
          ) : null;

          return (
            <TabsContent key={tab} value={tab}>
              <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <DashboardStatCard
                  icon={tab === "profit" ? TrendingUp : TrendingDown}
                  value={total.toLocaleString()}
                  label={`Total ${title.toLowerCase()}`}
                  iconContainerClassName={
                    tab === "profit" ? "bg-emerald-100 text-emerald-700" : "bg-red-50 text-red-700"
                  }
                />
                <DashboardStatCard
                  icon={Banknote}
                  value={entries.length}
                  label={`${title} entries`}
                />
              </div>
              <DataTable
                data={entries}
                showImport={canAdd || canEdit}
                columns={tableColumns}
                getRowId={(entry) => entry.id}
                searchKeys={searchKeys}
                searchPlaceholder={searchPlaceholder}
                emptyMessage={emptyMessage}
                toolbarAction={toolbarAction}
                tableClassName="min-w-[1020px] table-fixed"
              />
            </TabsContent>
          );
        })}
      </Tabs>
      <FormModal
        open={modalOpen}
        onOpenChange={(open) => open ? setModalOpen(true) : handleCloseModal()}
        title={`${editingEntry ? "Edit" : "Add"} ${activeTab}`}
        description={`Enter the ${activeTab} entry details below.`}
      >
        <form onSubmit={handleSubmit(saveEntry)} className="space-y-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <ControllerField name="date" label="Date" type="date" control={control} />
            <ControllerField name="category" label="Category" control={control} />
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
            <ControllerField name="amount" label="Amount" type="number" control={control} />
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
        open={deletingEntry !== null}
        itemName={deletingEntry?.id ?? `this ${activeTab} entry`}
        onConfirm={handleDelete}
        onOpenChange={(open) => {
          if (!open) {
            setDeletingEntry(null);
          }
        }}
      />
    </section>
  );
}

export default ProfitLossPage;
