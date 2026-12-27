import { ArrowLeft } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";

import { Button } from "@/components/button";
import DeleteConfirmModal from "@/components/delete-confirm-modal";
import FormModal, { type FormField } from "@/components/form-modal";
import Text from "@/components/text";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { useToast } from "@/components/use-toast";
import type { SavingPayload } from "@/api/savings";
import type { Saving } from "@/data/savings";
import { useDeleteSaving, useGetSavings, useUpdateSaving } from "@/hook/savings";
import { useGetMembers } from "@/hook/members";
import { usePagePermissions } from "@/lib/usePagePermissions";
import { createSavingColumns } from "@/pages/savings/usecolumns";

const historyFields: FormField[] = [
  { name: "member", label: "Name" },
  { name: "group", label: "Group" },
  { name: "date", label: "Date", type: "date" },
  { name: "newMember", label: "New members", type: "number" },
  { name: "description", label: "Description", type: "textarea" },
  { name: "fine", label: "Fine", type: "number" },
  { name: "finePaid", label: "Fine paid", type: "number" },
  { name: "payment", label: "Payment", type: "number" },
  { name: "interest", label: "Interest", type: "number" },
];

function SavingDetailPage() {
  const { savingId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const permissions = usePagePermissions("savings");
  const savingsQuery = useGetSavings();
  const membersQuery = useGetMembers();
  const updateSavingMutation = useUpdateSaving();
  const deleteSavingMutation = useDeleteSaving();
  const [editingSaving, setEditingSaving] = useState<Saving | null>(null);
  const [deletingSaving, setDeletingSaving] = useState<Saving | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const savingRecord = savingsQuery.data?.find((item) => item.id === savingId);
  const member = membersQuery.data?.find((item) => item.id === savingRecord?.memberId);
  const saving = savingRecord
    ? { ...savingRecord, member: member?.name ?? savingRecord.member, group: member?.group ?? savingRecord.group }
    : undefined;
  const previousSavings = useMemo(() => {
    if (!saving) return [];
    return (savingsQuery.data ?? [])
      .filter((item) =>
        item.id !== saving.id &&
        (saving.memberId !== undefined && item.memberId !== undefined
          ? item.memberId === saving.memberId
          : item.member.trim().toLocaleLowerCase() === saving.member.trim().toLocaleLowerCase()) &&
        item.date.slice(0, 10) < saving.date.slice(0, 10),
      )
      .map((item) => {
        const recordMember = membersQuery.data?.find((record) => record.id === item.memberId);
        return recordMember
          ? { ...item, member: recordMember.name, group: recordMember.group }
          : item;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [saving, savingsQuery.data, membersQuery.data]);

  const updateSaving = (record: Saving) => {
    if (!permissions.canEdit) return;
    const savingData: SavingPayload = {
      member_id: record.memberId ?? 0,
      date: record.date,
      new_member: record.newMember,
      description: record.description,
      fine: record.fine,
      fine_paid: record.finePaid,
      payment: record.payment,
      interest: record.interest,
    };
    updateSavingMutation.mutate(
      { id: record.id, savingData },
      {
        onSuccess: () => {
          showToast("Saving record updated successfully.");
          setEditingSaving(null);
          setModalOpen(false);
        },
        onError: (error) => showToast(error.message || "Unable to update saving record.", "error"),
      },
    );
  };

  if (!saving) {
    return (
      <section className="space-y-5" aria-label="Saving details">
        <Button type="button" variant="outline" onClick={() => navigate("/savings")} className="gap-2">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Savings
        </Button>
        <Card className="p-8 text-center">
          <Text as="h2" size="xl" weight="semibold" className="text-heading">
            {savingsQuery.isLoading ? "Loading saving" : "Saving not found"}
          </Text>
          <Text className="mt-2 text-slate-500">
            {savingsQuery.isLoading
              ? "Loading saving record..."
              : savingsQuery.error?.message || "This saving record may have been removed or the link is invalid."}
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

  const initials = saving.member.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  return (
    <section className="space-y-4 text-left" aria-label={`${saving.member} saving details`}>
      <Button type="button" variant="outline" onClick={() => navigate("/savings")} className="gap-2">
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
      <DataTable
        data={previousSavings}
        columns={createSavingColumns(
          (record) => {
            setEditingSaving(record);
            setModalOpen(true);
          },
          setDeletingSaving,
          permissions.canEdit,
          permissions.canDelete,
          false,
        )}
        getRowId={(record) => record.id}
        emptyMessage="No previous savings records found for this member."
        tableClassName="min-w-[1490px] table-fixed"
        showImport={false}
      />
      {permissions.canEdit && (
        <FormModal
          open={modalOpen}
          onOpenChange={setModalOpen}
          title="Edit saving"
          description="Update the savings record details below."
          fields={historyFields}
          initialValues={editingSaving ?? undefined}
          submitLabel="Save changes"
          onSubmit={(values) => {
            if (!editingSaving) return;
            updateSaving({
              ...editingSaving,
              ...values,
              newMember: Number(values.newMember) || 0,
              fine: Number(values.fine) || 0,
              finePaid: Number(values.finePaid) || 0,
              payment: Number(values.payment) || 0,
              interest: Number(values.interest) || 0,
            } as Saving);
          }}
        />
      )}
      {permissions.canDelete && (
        <DeleteConfirmModal
          open={deletingSaving !== null}
          onOpenChange={(open) => {
            if (!open) setDeletingSaving(null);
          }}
          itemName={deletingSaving?.member ?? "this saving record"}
          onConfirm={() => {
            if (!deletingSaving) return;
            deleteSavingMutation.mutate(deletingSaving.id, {
              onSuccess: () => {
                showToast("Saving record deleted successfully.");
                setDeletingSaving(null);
              },
              onError: (error) => showToast(error.message || "Unable to delete saving record.", "error"),
            });
          }}
        />
      )}
    </section>
  );
}

export default SavingDetailPage;