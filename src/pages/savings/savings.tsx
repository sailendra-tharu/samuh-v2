import type { ColumnDef } from "@tanstack/react-table";
import {
  HandCoins,
  Pencil,
  Plus,
  Trash2,
  UsersRound,
  WalletCards,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

import { Button } from "@/components/button";
import DashboardStatCard from "@/components/dashboardStatCard";
import FormModal, { type FormField } from "@/components/form-modal";
import DeleteConfirmModal from "@/components/delete-confirm-modal";
import { useToast } from "@/components/use-toast";
import { DataTable } from "@/components/ui/data-table";
import { useSavings } from "@/context/savingcontext";
import { displayDateValue } from "@/lib/date";
import type { Saving } from "@/data/savings";

const savingFields: FormField[] = [
  { name: "member", label: "Member", required: true },
  { name: "group", label: "Group", required: true },
  { name: "date", label: "Date", type: "date", required: true },
  {
    name: "newMember",
    label: "New member",
    type: "select",
    required: true,
    options: [
      { label: "Yes", value: "true" },
      { label: "No", value: "false" },
    ],
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
    required: true,
  },
  { name: "fine", label: "Fine", type: "number", required: true },
  { name: "finePaid", label: "Fine paid", type: "number", required: true },
  { name: "payment", label: "Payment", type: "number", required: true },
  { name: "interest", label: "Interest", type: "number", required: true },
];

const createColumns = (
  onEdit: (saving: Saving) => void,
  onDelete: (saving: Saving) => void
): ColumnDef<Saving, unknown>[] => [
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
  {
    accessorKey: "member",
    header: "Member",
    meta: { className: "w-[170px] whitespace-nowrap" },
  },
  {
    accessorKey: "group",
    header: "Group",
    meta: { className: "w-[160px] whitespace-nowrap text-gray-700" },
  },
  {
    accessorKey: "newMember",
    header: "New Member",
    meta: { className: "w-[130px] whitespace-nowrap" },
    cell: ({ row }) => (row.original.newMember ? "Yes" : "No"),
  },
  {
    accessorKey: "description",
    header: "Description",
    meta: { className: "w-[260px] whitespace-nowrap text-gray-700" },
  },
  {
    accessorKey: "fine",
    header: "Fine",
    meta: {
      className:
        "w-[140px] whitespace-nowrap text-right tabular-nums text-gray-700",
    },
    cell: ({ row }) => row.original.fine.toLocaleString(),
  },
  {
    accessorKey: "finePaid",
    header: "Fine paid",
    meta: {
      className:
        "w-[140px] whitespace-nowrap text-right tabular-nums text-gray-700",
    },
    cell: ({ row }) => row.original.finePaid.toLocaleString(),
  },
  {
    accessorKey: "payment",
    header: "Payment",
    meta: {
      className:
        "w-[150px] whitespace-nowrap text-right tabular-nums text-gray-700",
    },
    cell: ({ row }) => row.original.payment.toLocaleString(),
  },
  {
    accessorKey: "interest",
    header: "Interest",
    meta: {
      className:
        "w-[150px] whitespace-nowrap text-right tabular-nums text-gray-700",
    },
    cell: ({ row }) => row.original.interest.toLocaleString(),
  },
  {
    id: "actions",
    header: () => <div className="text-center">Action</div>,
    meta: { className: "w-[120px] whitespace-nowrap !px-0" },
    cell: ({ row }) => (
      <div className="flex items-center justify-center -space-x-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Edit savings for ${row.original.member}`}
          className="!size-10 p-0 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900"
          onClick={(event) => {
            event.stopPropagation();
            onEdit(row.original);
          }}
        >
          <Pencil className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Delete savings for ${row.original.member}`}
          className="!size-10 p-0 text-red-600 hover:bg-red-50 hover:text-red-700"
          onClick={(event) => {
            event.stopPropagation();
            onDelete(row.original);
          }}
        >
          <Trash2 className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>
      </div>
    ),
  },
];

function SavingsPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const {
    savingRows,
    setSavingRows,
    setPreviousSavingRows,
  } = useSavings();

  const [editingSaving, setEditingSaving] = useState<Saving | null>(null);
  const [deletingSaving, setDeletingSaving] = useState<Saving | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Preserve the currently displayed records before replacing them
  // with records imported from a new file.
  const handleSavingsImport = (previousCurrentRows: Saving[], newRows: Saving[]) => {
    if (previousCurrentRows.length === 0) return;

    const batchId = `sav-import-${Date.now()}`;
    const archivedRows = previousCurrentRows.map((record) =>
      record._historyBatch ? record : { ...record, _historyBatch: batchId }
    );

    setPreviousSavingRows((previous) => {
      const combined = [...previous, ...archivedRows];
      return Array.from(
        new Map(
          combined.map((record) => [
            record._historyBatch
              ? `${record._historyBatch}|${record.id}|${record.member}|${record.date}|${record.description}`
              : `${record.id}|${record.member}|${record.date}|${record.description}`,
            record,
          ])
        ).values()
      );
    });

    void newRows;
  };

  const saveSaving = (values: Record<string, string | number | boolean>) => {
    const savingValues = {
      ...values,
      newMember: values.newMember === "true",
    };

    if (editingSaving) {
      setSavingRows((rows) =>
        rows.map((saving) =>
          saving.id === editingSaving.id
            ? { ...saving, ...savingValues } as Saving
            : saving
        )
      );

      showToast("Saving record updated successfully.");
      setEditingSaving(null);
      return;
    }

    setSavingRows((rows) => [
      ...rows,
      {
        ...savingValues,
        id: `SAV-${String(Date.now()).slice(-6)}`,
      } as Saving,
    ]);

    showToast("Saving record added successfully.");
  };
  return (
    <section className="space-y-6 text-left" aria-label="Savings">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          icon={WalletCards}
          value={savingRows.length}
          label="Total Savings"
        />

        <DashboardStatCard
          icon={HandCoins}
          value={savingRows
            .reduce((total, saving) => total + saving.fine, 0)
            .toLocaleString()}
          label="Total fines"
          iconContainerClassName="bg-amber-100 text-amber-700"
        />

        <DashboardStatCard
          icon={HandCoins}
          value={savingRows
            .reduce((total, saving) => total + saving.finePaid, 0)
            .toLocaleString()}
          label="Fines paid"
        />

        <DashboardStatCard
          icon={UsersRound}
          value={savingRows.filter((saving) => saving.newMember).length}
          label="New Member"
          iconContainerClassName="bg-sky-100 text-sky-700"
        />
      </div>

      <DataTable
        data={savingRows}
        onDataChange={setSavingRows}
        onImport={handleSavingsImport}
        columns={createColumns(
          (saving) => {
            setEditingSaving(saving);
            setModalOpen(true);
          },
          setDeletingSaving
        )}
        getRowId={(saving) => saving.id}
        searchKeys={["member", "group", "description"]}
        searchPlaceholder="Search savings..."
        emptyMessage="No savings records found."
        onRowClick={(saving) => navigate(`/savings/${saving.id}`)}
        toolbarAction={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              onClick={() => {
                setEditingSaving(null);
                setModalOpen(true);
              }}
              className="!bg-green-600 !px-4 !py-2 text-sm text-white hover:!bg-green-700"
            >
              <Plus className="mr-2 size-4" aria-hidden="true" />
              Add Saving
            </Button>
          </div>
        }
        tableClassName="min-w-[1490px] table-fixed"
      />

      <FormModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingSaving ? "Edit saving" : "Add saving"}
        description="Enter the savings record details below."
        fields={savingFields}
        initialValues={
          editingSaving
            ? {
                ...editingSaving,
                newMember: String(editingSaving.newMember),
              }
            : undefined
        }
        submitLabel={editingSaving ? "Save changes" : "Add saving"}
        onSubmit={saveSaving}
      />

      <DeleteConfirmModal
        open={deletingSaving !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingSaving(null);
        }}
        itemName={deletingSaving?.member ?? "this saving record"}
        onConfirm={() => {
          if (!deletingSaving) return;

          setSavingRows((rows) =>
            rows.filter((saving) => saving.id !== deletingSaving.id)
          );

          showToast("Saving record deleted successfully.");
          setDeletingSaving(null);
        }}
      />
    </section>
  );
}

export default SavingsPage;
