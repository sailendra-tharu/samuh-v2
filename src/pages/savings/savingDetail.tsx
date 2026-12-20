import type { ColumnDef } from "@tanstack/react-table";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router";

import { Button } from "@/components/button";
import Text from "@/components/text";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import FormModal, { type FormField } from "@/components/form-modal";
import DeleteConfirmModal from "@/components/delete-confirm-modal";
import { useToast } from "@/components/use-toast";
import { savings, type Saving } from "@/data/savings";

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
}

const historyFields: FormField[] = [
  { name: "member", label: "Member", required: true },
  { name: "group", label: "Group", required: true },
  { name: "date", label: "Date", type: "date", required: true },
  { name: "newMember", label: "New member", type: "select", required: true, options: [{ label: "Yes", value: "true" }, { label: "No", value: "false" }] },
  { name: "description", label: "Description", type: "textarea", required: true },
  { name: "fine", label: "Fine", type: "number", required: true },
  { name: "finePaid", label: "Fine paid", type: "number", required: true },
  { name: "payment", label: "Payment", type: "number", required: true },
  { name: "interest", label: "Interest", type: "number", required: true },
];

const createPreviousSavingColumns = (onEdit: (saving: Saving) => void, onDelete: (saving: Saving) => void): ColumnDef<Saving, unknown>[] => [
  { id: "serial", header: "SN", meta: { className: "w-[72px] whitespace-nowrap" }, cell: ({ row }) => row.index + 1 },
  { accessorKey: "date", header: "Date", meta: { className: "w-[140px] whitespace-nowrap text-gray-700" }, cell: ({ row }) => formatDate(row.original.date) },
  { accessorKey: "member", header: "Member", meta: { className: "w-[170px] whitespace-nowrap" } },
  { accessorKey: "group", header: "Group", meta: { className: "w-[160px] whitespace-nowrap text-gray-700" } },
  { accessorKey: "newMember", header: "New Member", meta: { className: "w-[130px] whitespace-nowrap" }, cell: ({ row }) => row.original.newMember ? "Yes" : "No" },
  { accessorKey: "description", header: "Description", meta: { className: "w-[260px] whitespace-nowrap text-gray-700" } },
  { accessorKey: "fine", header: "Fine", meta: { className: "w-[140px] whitespace-nowrap text-right tabular-nums text-gray-700" }, cell: ({ row }) => row.original.fine.toLocaleString() },
  { accessorKey: "finePaid", header: "Fine paid", meta: { className: "w-[140px] whitespace-nowrap text-right tabular-nums text-gray-700" }, cell: ({ row }) => row.original.finePaid.toLocaleString() },
  { accessorKey: "payment", header: "Payment", meta: { className: "w-[150px] whitespace-nowrap text-right tabular-nums text-gray-700" }, cell: ({ row }) => row.original.payment.toLocaleString() },
  { accessorKey: "interest", header: "Interest", meta: { className: "w-[150px] whitespace-nowrap text-right tabular-nums text-gray-700" }, cell: ({ row }) => row.original.interest.toLocaleString() },
  {
    id: "actions",
    header: () => <div className="text-center">Action</div>,
    meta: { className: "w-[120px] whitespace-nowrap !px-0" },
    cell: ({ row }) => (
      <div className="flex items-center justify-center -space-x-2">
        <Button type="button" variant="ghost" size="sm" aria-label={`Edit savings for ${row.original.member}`} onClick={() => onEdit(row.original)} className="!size-10 p-0 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900">
          <Pencil className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>
        <Button type="button" variant="ghost" size="sm" aria-label={`Delete savings for ${row.original.member}`} onClick={() => onDelete(row.original)} className="!size-10 p-0 text-red-600 hover:bg-red-50 hover:text-red-700">
          <Trash2 className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>
      </div>
    ),
  },
];

function SavingDetailPage() {
  const { savingId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [historyRows, setHistoryRows] = useState(savings);
  const [editingSaving, setEditingSaving] = useState<Saving | null>(null);
  const [deletingSaving, setDeletingSaving] = useState<Saving | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const saving = savings.find((item) => item.id === savingId);

  if (!saving) {
    return (
      <section className="space-y-5" aria-label="Saving not found">
        <Button type="button" variant="outline" onClick={() => navigate("/savings")} className="gap-2">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Savings
        </Button>
        <Card className="p-8 text-center">
          <Text as="h2" size="xl" weight="semibold" className="text-heading">Saving not found</Text>
          <Text className="mt-2 text-slate-500">This savings record may have been removed or the link is invalid.</Text>
        </Card>
      </section>
    );
  }

  const initials = saving.member.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const previousSavings = historyRows
    .filter((item) => item.member === saving.member && item.id !== saving.id && item.date < saving.date)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section className="space-y-4 text-left" aria-label={`${saving.member} saving details`}>
      <Button type="button" variant="outline" onClick={() => navigate("/savings")} className="gap-2 rounded-xl border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50">
        <ArrowLeft size={17} aria-hidden="true" />
        Back
      </Button>

      <div className="flex items-center gap-5 px-2 pb-1 sm:px-4">
        <div className="grid size-24 shrink-0 place-items-center rounded-full bg-emerald-600 text-3xl font-semibold text-white shadow-md sm:size-28">
          {initials}
        </div>
        <div className="min-w-0">
          <Text as="h1" size="3xl" weight="bold" className="truncate text-slate-900">{saving.member}</Text>
        </div>
      </div>

      <div className="space-y-3">
        <DataTable
          data={previousSavings}
          columns={createPreviousSavingColumns((record) => { setEditingSaving(record); setModalOpen(true); }, setDeletingSaving)}
          getRowId={(record) => record.id}
          emptyMessage="No previous savings records found for this member."
          tableClassName="min-w-[1490px] table-fixed"
        />
      </div>
      <FormModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title="Edit saving"
        description="Update the savings record details below."
        fields={historyFields}
        initialValues={editingSaving ? { ...editingSaving, newMember: String(editingSaving.newMember) } : undefined}
        submitLabel="Save changes"
        onSubmit={(values) => {
          if (!editingSaving) return;
          setHistoryRows((rows) => rows.map((row) => row.id === editingSaving.id ? { ...row, ...values, newMember: values.newMember === "true" } as Saving : row));
          showToast("Saving record updated successfully.");
        }}
      />
      <DeleteConfirmModal
        open={deletingSaving !== null}
        onOpenChange={(open) => { if (!open) setDeletingSaving(null); }}
        itemName={deletingSaving?.member ?? "this saving record"}
        onConfirm={() => {
          if (!deletingSaving) return;
          setHistoryRows((rows) => rows.filter((row) => row.id !== deletingSaving.id));
          showToast("Saving record deleted successfully.");
          setDeletingSaving(null);
        }}
      />
    </section>
  );
}

export default SavingDetailPage;
