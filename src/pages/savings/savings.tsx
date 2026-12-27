import type { ColumnDef } from "@tanstack/react-table";
import { HandCoins, Pencil, Plus, Trash2, UsersRound, WalletCards } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

import { Button } from "@/components/button";
import DashboardStatCard from "@/components/dashboardStatCard";
import FormModal, { type FormField } from "@/components/form-modal";
import DeleteConfirmModal from "@/components/delete-confirm-modal";
import { useToast } from "@/components/use-toast";
import { DataTable } from "@/components/ui/data-table";
import { displayDateValue } from "@/lib/date";
import type { Saving } from "@/data/savings";
import {
  useCreateSaving,
  useDeleteSaving,
  useGetSavings,
  useUpdateSaving,
} from "@/hook/savings";
import { useGetMembers } from "@/hook/members";
import type { SavingPayload } from "@/api/savings";
import { usePagePermissions } from "@/lib/usePagePermissions";

const savingFields: FormField[] = [
  { name: "member", label: "Name", type: "select", required: true },
  { name: "date", label: "Date", type: "date" },
  {
    name: "newMember",
    label: "New members",
    type: "number",
  },
  { name: "payment", label: "Payment", type: "number" },
  {
    name: "description",
    label: "Description",
    type: "textarea",
  },
  { name: "fine", label: "Fine", type: "number" },
  { name: "finePaid", label: "Fine paid", type: "number" },
  { name: "interest", label: "Interest", type: "number" },
];

function toSavingPayload(values: Record<string, string | number | boolean>): SavingPayload {
  return {
    member_id: Number(values.member),
    date: String(values.date ?? ""),
    new_member: Number(values.newMember) || 0,
    description: String(values.description ?? ""),
    fine: Number(values.fine) || 0,
    fine_paid: Number(values.finePaid) || 0,
    payment: Number(values.payment) || 0,
    interest: Number(values.interest) || 0,
  };
}

const createColumns = (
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
    cell: ({ row }) => displayDateValue(row.original.date),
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
          className="!size-10 p-0 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900"
          onClick={(event) => {
            event.stopPropagation();
            onEdit(row.original);
          }}
        >
          <Pencil className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>}

        {canDelete && <Button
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
        </Button>}
      </div>
    ),
  },
];

function SavingsPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const permissions = usePagePermissions("savings");

  const savingsQuery = useGetSavings();
  const membersQuery = useGetMembers();
  const createSavingMutation = useCreateSaving();
  const updateSavingMutation = useUpdateSaving();
  const deleteSavingMutation = useDeleteSaving();
  const memberRecords = membersQuery.data ?? [];
  const memberSavings = (savingsQuery.data ?? []).map((saving) => {
    const member = memberRecords.find((record) => record.id === saving.memberId);
    return member
      ? { ...saving, member: member.name, group: member.group }
      : saving;
  });
  const savingRows = Array.from(
    memberSavings.reduce((latestByMember, saving) => {
      const memberKey = saving.memberId ?? saving.member.trim().toLocaleLowerCase();
      const existing = latestByMember.get(memberKey);
      const savingDate = new Date(saving.date).getTime();
      const existingDate = existing ? new Date(existing.date).getTime() : Number.NEGATIVE_INFINITY;

      if (!existing || savingDate >= existingDate) {
        latestByMember.set(memberKey, saving);
      }

      return latestByMember;
    }, new Map<number | string, Saving>()).values(),
  ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const [editingSaving, setEditingSaving] = useState<Saving | null>(null);
  const [deletingSaving, setDeletingSaving] = useState<Saving | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const saveSaving = (values: Record<string, string | number | boolean>) => {
    if (editingSaving ? !permissions.canEdit : !permissions.canAdd) return;
    const savingData = toSavingPayload(values);
    if (!Number.isInteger(savingData.member_id) || savingData.member_id <= 0) {
      showToast("Select a valid member.", "error");
      return;
    }

    if (editingSaving) {
      updateSavingMutation.mutate(
        { id: editingSaving.id, savingData },
        {
          onSuccess: () => {
            showToast("Saving record updated successfully.");
            setEditingSaving(null);
            setModalOpen(false);
          },
          onError: (error) => showToast(error.message || "Unable to update saving record.", "error"),
        },
      );
      return;
    }

    createSavingMutation.mutate(savingData, {
      onSuccess: () => {
        showToast("Saving record added successfully.");
        setModalOpen(false);
      },
      onError: (error) => showToast(error.message || "Unable to add saving record.", "error"),
    });
  };
  return (
    <section className="space-y-6 text-left" aria-label="Savings">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard icon={WalletCards} value={savingRows.length} label="Total Savings" />

        <DashboardStatCard
          icon={HandCoins}
          value={savingRows.reduce((total, saving) => total + saving.fine, 0).toLocaleString()}
          label="Total fines"
          iconContainerClassName="bg-amber-100 text-amber-700"
        />

        <DashboardStatCard
          icon={HandCoins}
          value={savingRows.reduce((total, saving) => total + saving.finePaid, 0).toLocaleString()}
          label="Fines paid"
        />

        <DashboardStatCard
          icon={UsersRound}
          value={savingRows.reduce((total, saving) => total + saving.newMember, 0).toLocaleString()}
          label="New Member"
          iconContainerClassName="bg-sky-100 text-sky-700"
        />
      </div>

      <DataTable
        data={savingRows}
        showImport={permissions.canAdd || permissions.canEdit}
        onDataChange={(rows) => {
          const payloads = rows.map((row) => {
            const matchedMember = memberRecords.find(
              (member) => member.name.toLocaleLowerCase() === row.member.toLocaleLowerCase(),
            );
            return {
              member_id: row.memberId ?? matchedMember?.id ?? 0,
              date: row.date,
              new_member: Number(row.newMember) || 0,
              description: row.description,
              fine: Number(row.fine) || 0,
              fine_paid: Number(row.finePaid) || 0,
              payment: Number(row.payment) || 0,
              interest: Number(row.interest) || 0,
            } satisfies SavingPayload;
          });
          if (payloads.some((payload) => payload.member_id <= 0)) {
            showToast("Import contains a member that could not be matched.", "error");
            return;
          }

          void Promise.all(
            payloads.map((payload) => createSavingMutation.mutateAsync(payload)),
          )
            .then(() => showToast("Savings imported successfully."))
            .catch((error: Error) =>
              showToast(error.message || "Unable to import savings.", "error"),
            );
        }}
        columns={createColumns((saving) => {
          setEditingSaving(saving);
          setModalOpen(true);
        }, setDeletingSaving, permissions.canEdit, permissions.canDelete)}
        getRowId={(saving) => saving.id}
        searchKeys={["member", "group", "description"]}
        searchPlaceholder="Search savings..."
        emptyMessage={savingsQuery.isLoading ? "Loading savings..." : "No savings records found."}
        onRowClick={(saving) => navigate(`/savings/${saving.id}`)}
        toolbarAction={permissions.canAdd ? (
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
        ) : null}
        tableClassName="min-w-[1490px] table-fixed"
      />

      <FormModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingSaving ? "Edit saving" : "Add saving"}
        description="Enter the savings record details below."
        fields={savingFields
          .filter((field) => editingSaving || field.name !== "interest")
          .map((field) =>
          field.name === "member"
            ? {
                ...field,
                options: memberRecords.map((member) => ({
                  label: member.name,
                  value: String(member.id),
                })),
              }
            : field,
          )}
        initialValues={
          editingSaving
            ? {
                ...editingSaving,
                member: String(editingSaving.memberId ?? ""),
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
          if (!deletingSaving || !permissions.canDelete) return;
          deleteSavingMutation.mutate(deletingSaving.id, {
            onSuccess: () => {
              showToast("Saving record deleted successfully.");
              setDeletingSaving(null);
            },
            onError: (error) => showToast(error.message || "Unable to delete saving record.", "error"),
          });
        }}
      />
      {savingsQuery.isError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          <span>{savingsQuery.error.message || "Unable to load savings."}</span>
          <Button type="button" variant="outline" onClick={() => savingsQuery.refetch()}>
            Try again
          </Button>
        </div>
      )}
    </section>
  );
}

export default SavingsPage;
