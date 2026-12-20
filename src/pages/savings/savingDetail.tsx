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
import { useSavings } from "@/context/savingcontext";
import type { Saving } from "@/data/savings";
import { displayDateValue } from "@/lib/date";

function formatDate(value: string) {
  return displayDateValue(value);
}

const historyFields: FormField[] = [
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

const createPreviousSavingColumns = (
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
    cell: ({ row }) => formatDate(row.original.date),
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
          onClick={() => onEdit(row.original)}
          className="!size-10 p-0 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900"
        >
          <Pencil className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Delete savings for ${row.original.member}`}
          onClick={() => onDelete(row.original)}
          className="!size-10 p-0 text-red-600 hover:bg-red-50 hover:text-red-700"
        >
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

  const {
    savingRows,
    setSavingRows,
    previousSavingRows,
    setPreviousSavingRows,
  } = useSavings();

  const [editingSaving, setEditingSaving] = useState<Saving | null>(null);
  const [deletingSaving, setDeletingSaving] = useState<Saving | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Find the selected current saving record.
  const saving = savingRows.find((item) => item.id === savingId);
  const normalizeMember = (member: string) =>
    member.trim().replace(/\s+/g, " ").toLocaleLowerCase();
  const memberMatches = (a: string, b: string) => {
    const left = normalizeMember(a);
    const right = normalizeMember(b);
    if (!left || !right) return false;
    if (left === right || left.includes(right) || right.includes(left)) return true;

    const leftWords = left.split(" ");
    const rightWords = right.split(" ");
    return leftWords[0] === rightWords[0] ||
      (leftWords.length > 1 && rightWords.length > 1 &&
        leftWords[leftWords.length - 1] === rightWords[rightWords.length - 1]);
  };
  const previousSavings = useMemo(
    () => {
      if (!saving) return [];

      const selectedMember = normalizeMember(saving.member);
      return previousSavingRows
        .filter((record) => memberMatches(record.member, selectedMember))
        .sort((a, b) => b.date.localeCompare(a.date));
    },
    [saving, previousSavingRows]
  );

  if (!saving) {
    return (
      <section className="space-y-5" aria-label="Saving not found">
        <Button
          type="button"
          variant="outline"
          onClick={() => navigate("/savings")}
          className="gap-2"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Savings
        </Button>

        <Card className="p-8 text-center">
          <Text as="h2" size="xl" weight="semibold" className="text-heading">
            Saving not found
          </Text>
          <Text className="mt-2 text-slate-500">
            This savings record may have been removed or the link is invalid.
          </Text>
        </Card>
      </section>
    );
  }

  const initials = saving.member
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const updateSaving = (updatedSaving: Saving) => {
    const isHistorical = previousSavingRows.some(
      (item) =>
        item.id === updatedSaving.id &&
        item.member === updatedSaving.member &&
        item._historyBatch === updatedSaving._historyBatch
    );

    if (isHistorical) {
      setPreviousSavingRows((rows) =>
        rows.map((row) =>
          row.id === updatedSaving.id &&
          row.member === updatedSaving.member &&
          row._historyBatch === updatedSaving._historyBatch
            ? updatedSaving
            : row
        )
      );
    } else {
      setSavingRows((rows) =>
        rows.map((row) =>
          row.id === updatedSaving.id &&
          row.member === updatedSaving.member
            ? updatedSaving
            : row
        )
      );
    }
  };

  const deleteSaving = (record: Saving) => {
    const isHistorical = previousSavingRows.some(
      (item) =>
        item.id === record.id &&
        item.member === record.member &&
        item._historyBatch === record._historyBatch
    );

    if (isHistorical) {
      setPreviousSavingRows((rows) =>
        rows.filter(
          (item) =>
            !(item.id === record.id &&
              item.member === record.member &&
              item._historyBatch === record._historyBatch)
        )
      );
    } else {
      setSavingRows((rows) =>
        rows.filter(
          (item) =>
            !(item.id === record.id && item.member === record.member)
        )
      );
    }
  };

  return (
    <section
      className="space-y-4 text-left"
      aria-label={`${saving.member} saving details`}
    >
      <Button
        type="button"
        variant="outline"
        onClick={() => navigate("/savings")}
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
          <Text
            as="h1"
            size="3xl"
            weight="bold"
            className="truncate text-slate-900"
          >
            {saving.member}
          </Text>
        </div>
      </div>

      <div className="space-y-3">
        <Text as="h2" size="lg" weight="semibold" className="px-2 text-slate-900">
          Previous uploaded savings
        </Text>
        <DataTable
          data={previousSavings}
          columns={createPreviousSavingColumns(
            (record) => {
              setEditingSaving(record);
              setModalOpen(true);
            },
            setDeletingSaving
          )}
          getRowId={(record) => record.id}
          emptyMessage="No previous savings records found for this member."
          tableClassName="min-w-[1490px] table-fixed"
          showImport={false}
        />
      </div>

      <FormModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title="Edit saving"
        description="Update the savings record details below."
        fields={historyFields}
        initialValues={
          editingSaving
            ? {
                ...editingSaving,
                newMember: String(editingSaving.newMember),
              }
            : undefined
        }
        submitLabel="Save changes"
        onSubmit={(values) => {
          if (!editingSaving) return;

          const updatedSaving = {
            ...editingSaving,
            ...values,
            newMember: values.newMember === "true",
            fine: Number(values.fine),
            finePaid: Number(values.finePaid),
            payment: Number(values.payment),
            interest: Number(values.interest),
          } as Saving;

          updateSaving(updatedSaving);

          showToast("Saving record updated successfully.");
          setEditingSaving(null);
          setModalOpen(false);
        }}
      />

      <DeleteConfirmModal
        open={deletingSaving !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingSaving(null);
        }}
        itemName={deletingSaving?.member ?? "this saving record"}
        onConfirm={() => {
          if (!deletingSaving) return;

          deleteSaving(deletingSaving);

          showToast("Saving record deleted successfully.");
          setDeletingSaving(null);
        }}
      />
    </section>
  );
}

export default SavingDetailPage;
