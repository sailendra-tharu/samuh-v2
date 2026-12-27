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
import { useDeleteSaving, useGetSavings, useUpdateSaving } from "@/hook/savings";
import { useGetMembers } from "@/hook/members";
import { usePagePermissions } from "@/lib/usePagePermissions";

function formatDate(value: string) {
  return displayDateValue(value);
}

function normalizeMember(member: string) {
  return member.trim().replace(/\s+/g, " ").toLocaleLowerCase();
}

function savingFingerprint(record: Saving) {
  const memberKey = record.memberId ?? normalizeMember(record.member);
  const dateKey = record.date.slice(0, 10);
  return [
    memberKey,
    dateKey,
    record.newMember,
    record.description.trim().toLocaleLowerCase(),
    record.fine,
    record.finePaid,
    record.payment,
    record.interest,
  ].join("|");
}

function memberMatches(a: string, b: string) {
  const left = normalizeMember(a);
  const right = normalizeMember(b);
  if (!left || !right) return false;
  if (left === right || left.includes(right) || right.includes(left)) return true;

  const leftWords = left.split(" ");
  const rightWords = right.split(" ");
  return (
    leftWords[0] === rightWords[0] ||
    (leftWords.length > 1 &&
      rightWords.length > 1 &&
      leftWords[leftWords.length - 1] === rightWords[rightWords.length - 1])
  );
}

const historyFields: FormField[] = [
  { name: "member", label: "Name" },
  { name: "group", label: "Group" },
  { name: "date", label: "Date", type: "date" },
  {
    name: "newMember",
    label: "New members",
    type: "number",
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
  },
  { name: "fine", label: "Fine", type: "number" },
  { name: "finePaid", label: "Fine paid", type: "number" },
  { name: "payment", label: "Payment", type: "number" },
  { name: "interest", label: "Interest", type: "number" },
];

const createPreviousSavingColumns = (
  onEdit: (saving: Saving) => void,
  onDelete: (saving: Saving) => void,
  canEdit: boolean,
  canDelete: boolean,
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
    header: "Name",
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
    cell: ({ row }) => row.original.newMember.toLocaleString(),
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
      className: "w-[140px] whitespace-nowrap text-right tabular-nums text-gray-700",
    },
    cell: ({ row }) => row.original.fine.toLocaleString(),
  },
  {
    accessorKey: "finePaid",
    header: "Fine paid",
    meta: {
      className: "w-[140px] whitespace-nowrap text-right tabular-nums text-gray-700",
    },
    cell: ({ row }) => row.original.finePaid.toLocaleString(),
  },
  {
    accessorKey: "payment",
    header: "Payment",
    meta: {
      className: "w-[150px] whitespace-nowrap text-right tabular-nums text-gray-700",
    },
    cell: ({ row }) => row.original.payment.toLocaleString(),
  },
  {
    accessorKey: "interest",
    header: "Interest",
    meta: {
      className: "w-[150px] whitespace-nowrap text-right tabular-nums text-gray-700",
    },
    cell: ({ row }) => row.original.interest.toLocaleString(),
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
          aria-label={`Edit savings for ${row.original.member}`}
          onClick={() => onEdit(row.original)}
          className="!size-10 p-0 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900"
        >
          <Pencil className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>}

        {canDelete && <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Delete savings for ${row.original.member}`}
          onClick={() => onDelete(row.original)}
          className="!size-10 p-0 text-red-600 hover:bg-red-50 hover:text-red-700"
        >
          <Trash2 className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>}
      </div>
    ),
  },
];

function SavingDetailPage() {
  const { savingId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const permissions = usePagePermissions("savings");

  const { previousSavingRows, setPreviousSavingRows } = useSavings();
  const savingsQuery = useGetSavings();
  const membersQuery = useGetMembers();
  const updateSavingMutation = useUpdateSaving();
  const deleteSavingMutation = useDeleteSaving();

  const [editingSaving, setEditingSaving] = useState<Saving | null>(null);
  const [deletingSaving, setDeletingSaving] = useState<Saving | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Find the selected current saving record.
  const savingRecord = savingsQuery.data?.find((item) => item.id === savingId);
  const savingMember = membersQuery.data?.find((item) => item.id === savingRecord?.memberId);
  const saving = savingRecord
    ? {
        ...savingRecord,
        member: savingMember?.name ?? savingRecord.member,
        group: savingMember?.group ?? savingRecord.group,
      }
    : undefined;
  const previousSavings = useMemo(() => {
    if (!saving) return [];

    const selectedMember = normalizeMember(saving.member);
    const members = membersQuery.data ?? [];
    const apiHistory = (savingsQuery.data ?? [])
      .filter((record) => record.id !== saving.id)
      .map((record) => {
        const member = members.find((item) => item.id === record.memberId);
        return member
          ? { ...record, member: member.name, group: member.group }
          : record;
      });
    const combined = [...previousSavingRows, ...apiHistory].filter((record) =>
      {
        const sameMember =
          record.memberId !== undefined && saving.memberId !== undefined
            ? record.memberId === saving.memberId
            : memberMatches(record.member, selectedMember);
        return sameMember && record.date.slice(0, 10) < saving.date.slice(0, 10);
      },
    );
    const uniqueRecords = new Map<string, Saving>();
    const selectedFingerprint = savingFingerprint(saving);

    for (const record of combined) {
      const key = savingFingerprint(record);
      if (key === selectedFingerprint) continue;
      if (!uniqueRecords.has(key)) uniqueRecords.set(key, record);
    }

    return Array.from(uniqueRecords.values()).sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
  }, [saving, previousSavingRows, savingsQuery.data, membersQuery.data]);

  if (!saving) {
    const message = savingsQuery.isLoading
      ? "Loading saving record..."
      : savingsQuery.isError
        ? savingsQuery.error.message || "Unable to load savings."
        : "This savings record may have been removed or the link is invalid.";
    return (
      <section className="space-y-5" aria-label="Saving details">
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
            {savingsQuery.isLoading ? "Loading saving" : "Saving not found"}
          </Text>
          <Text className="mt-2 text-slate-500">
            {message}
          </Text>
          {savingsQuery.isError && (
            <Button type="button" variant="outline" className="mt-4" onClick={() => savingsQuery.refetch()}>
              Try again
            </Button>
          )}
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
    if (!permissions.canEdit) return;
    const isHistorical = previousSavingRows.some(
      (item) =>
        item.id === editingSaving?.id &&
        item.member === editingSaving.member &&
        item._historyBatch === editingSaving._historyBatch,
    );

    if (isHistorical) {
      setPreviousSavingRows((rows) =>
        rows.map((row) =>
          row.id === editingSaving?.id &&
          row.member === editingSaving.member &&
          row._historyBatch === editingSaving._historyBatch
            ? updatedSaving
            : row,
        ),
      );
      showToast("Saving record updated successfully.");
      setEditingSaving(null);
      setModalOpen(false);
    } else {
      updateSavingMutation.mutate(
        {
          id: updatedSaving.id,
          savingData: {
            member_id: updatedSaving.memberId ?? 0,
            date: updatedSaving.date,
            new_member: updatedSaving.newMember,
            description: updatedSaving.description,
            fine: updatedSaving.fine,
            fine_paid: updatedSaving.finePaid,
            payment: updatedSaving.payment,
            interest: updatedSaving.interest,
          },
        },
        {
          onSuccess: () => {
            showToast("Saving record updated successfully.");
            setEditingSaving(null);
            setModalOpen(false);
          },
          onError: (error) => showToast(error.message || "Unable to update saving record.", "error"),
        },
      );
    }
  };

  const deleteSaving = (record: Saving) => {
    if (!permissions.canDelete) return;
    const isHistorical = previousSavingRows.some(
      (item) =>
        item.id === record.id &&
        item.member === record.member &&
        item._historyBatch === record._historyBatch,
    );

    if (isHistorical) {
      setPreviousSavingRows((rows) =>
        rows.filter(
          (item) =>
            !(
              item.id === record.id &&
              item.member === record.member &&
              item._historyBatch === record._historyBatch
            ),
        ),
      );
      showToast("Saving record deleted successfully.");
      setDeletingSaving(null);
    } else {
      deleteSavingMutation.mutate(record.id, {
        onSuccess: () => {
          showToast("Saving record deleted successfully.");
          setDeletingSaving(null);
        },
        onError: (error) => showToast(error.message || "Unable to delete saving record.", "error"),
      });
    }
  };

  return (
    <section className="space-y-4 text-left" aria-label={`${saving.member} saving details`}>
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
          <Text as="h1" size="3xl" weight="bold" className="truncate text-slate-900">
            {saving.member}
          </Text>
        </div>
      </div>

      <div className="space-y-3">
        <DataTable
          data={previousSavings}
          columns={createPreviousSavingColumns((record) => {
            setEditingSaving(record);
            setModalOpen(true);
          }, setDeletingSaving, permissions.canEdit, permissions.canDelete)}
          getRowId={(record) => record.id}
          emptyMessage="No previous savings records found for this member."
          tableClassName="min-w-[1490px] table-fixed"
          showImport={false}
        />
      </div>

      {permissions.canEdit && <FormModal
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
            newMember: Number(values.newMember) || 0,
            fine: Number(values.fine),
            finePaid: Number(values.finePaid),
            payment: Number(values.payment),
            interest: Number(values.interest),
          } as Saving;

          updateSaving(updatedSaving);
        }}
      />}

      {permissions.canDelete && <DeleteConfirmModal
        open={deletingSaving !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingSaving(null);
        }}
        itemName={deletingSaving?.member ?? "this saving record"}
        onConfirm={() => {
          if (!deletingSaving) return;

          deleteSaving(deletingSaving);
        }}
      />}
    </section>
  );
}

export default SavingDetailPage;
