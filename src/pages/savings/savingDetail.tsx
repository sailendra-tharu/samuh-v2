import { ArrowLeft } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";

import { Button } from "@/components/button";
import DeleteConfirmModal from "@/components/delete-confirm-modal";
import FormModal from "@/components/form-modal";
import Text from "@/components/text";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { useToast } from "@/components/use-toast";
import type { SavingPayload } from "@/api/savings";
import type { Saving } from "@/data/savings";
import { useDeleteSaving, useGetAllSavings, useUpdateSaving } from "@/hook/savings";
import { useGetAllMembers } from "@/hook/members";
import { usePagePermissions } from "@/lib/usePagePermissions";
import { createSavingColumns } from "@/pages/savings/usecolumns";

export const _historyFields: unknown[] = [];

function SavingDetailPage() {
  const { savingId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { canEdit, canDelete } = usePagePermissions("savings");
  const {
    data: savingsData,
    isLoading: isSavingsLoading,
    isError: isSavingsError,
    error: savingsError,
    refetch: refetchSavings,
  } = useGetAllSavings();
  const savings = savingsData ?? [];
  const {
    data: memberRecords,
    isLoading: isMembersLoading,
    isError: isMembersError,
    error: membersError,
    refetch: refetchMembers,
  } = useGetAllMembers();
  const members = memberRecords ?? [];
  const { mutate: updateSavingRecord } = useUpdateSaving();
  const { mutate: deleteSavingRecord } = useDeleteSaving();
  const [editingSaving, setEditingSaving] = useState<Saving | null>(null);
  const [deletingSaving, setDeletingSaving] = useState<Saving | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const savingRecord = savings.find((item) => item.id === savingId);
  const member = members.find((item) => item.id === savingRecord?.memberId);
  const saving = savingRecord
    ? { ...savingRecord, member: member?.name ?? savingRecord.member, group: member?.group ?? savingRecord.group }
    : undefined;
  const memberSavings = useMemo(() => {
    if (!saving) return [];
    return savings
      .filter((item) =>
        item.id !== saving.id &&
        (saving.memberId !== undefined && item.memberId !== undefined
          ? item.memberId === saving.memberId
          : item.member.trim().toLocaleLowerCase() === saving.member.trim().toLocaleLowerCase()),
      )
      .map((item) => {
        const recordMember = members.find((record) => record.id === item.memberId);
        return recordMember
          ? { ...item, member: recordMember.name, group: recordMember.group }
          : item;
      })
      .sort((a, b) => {
        const dateDifference = b.date.localeCompare(a.date);
        if (dateDifference !== 0) return dateDifference;
        return Number(b.id) - Number(a.id);
      });
  }, [saving, savings, members]);

  const updateSaving = (record: Saving) => {
    if (!canEdit) return;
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
    updateSavingRecord(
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

  const handleDelete = () => {
    if (!deletingSaving || !canDelete) return;

    deleteSavingRecord(deletingSaving.id, {
      onSuccess: () => {
        showToast("Saving record deleted successfully.");
        setDeletingSaving(null);
      },
      onError: (error) =>
        showToast(error.message || "Unable to delete saving record.", "error"),
    });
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
            {isSavingsLoading ? "Loading saving" : "Saving not found"}
          </Text>
          <Text className="mt-2 text-slate-500">
            {isSavingsLoading
              ? "Loading saving record..."
              : savingsError?.message || "This saving record may have been removed or the link is invalid."}
          </Text>
          {isSavingsError && (
            <Button type="button" variant="outline" className="mt-4" onClick={() => refetchSavings()}>
              Try again
            </Button>
          )}
        </Card>
      </section>
    );
  }

  const initials = saving.member.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const historyColumns = createSavingColumns(
    (record) => {
      setEditingSaving(record);
      setModalOpen(true);
    },
    setDeletingSaving,
    canEdit,
    canDelete,
    false,
  );
  const historyData = memberSavings;
  const isLoading = isSavingsLoading || isMembersLoading;
  const error = isSavingsError
    ? savingsError.message || "Unable to load savings."
    : isMembersError
      ? membersError.message || "Unable to load members."
      : null;
  const refetch = () => {
    void refetchSavings();
    void refetchMembers();
  };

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
        data={historyData}
        columns={historyColumns}
        getRowId={(record) => record.id}
        emptyMessage="No previous savings records found for this member."
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        tableClassName="min-w-[1490px] table-fixed"
        showImport={false}
      />
      {canEdit && (
        <FormModal
          open={modalOpen}
          onOpenChange={setModalOpen}
          title="Edit saving"
          description="Update the savings record details below."
        >
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!editingSaving) return;
              const form = new FormData(event.currentTarget);
              updateSaving({
                ...editingSaving,
                date: String(form.get("date") ?? editingSaving.date),
                newMember: Number(form.get("newMember") ?? 0),
                description: String(form.get("description") ?? ""),
                fine: Number(form.get("fine") ?? 0),
                finePaid: Number(form.get("finePaid") ?? 0),
                payment: Number(form.get("payment") ?? 0),
                interest: Number(form.get("interest") ?? 0),
              });
            }}
            className="grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            <label className="flex flex-col gap-1 text-sm font-medium">Date<input name="date" type="date" defaultValue={editingSaving?.date.slice(0, 10)} className="h-10 rounded-lg border px-3" /></label>
            <label className="flex flex-col gap-1 text-sm font-medium">New members<input name="newMember" type="number" defaultValue={editingSaving?.newMember} className="h-10 rounded-lg border px-3" /></label>
            <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">Description<textarea name="description" defaultValue={editingSaving?.description} className="min-h-20 rounded-lg border px-3 py-2" /></label>
            <label className="flex flex-col gap-1 text-sm font-medium">Fine<input name="fine" type="number" defaultValue={editingSaving?.fine} className="h-10 rounded-lg border px-3" /></label>
            <label className="flex flex-col gap-1 text-sm font-medium">Fine paid<input name="finePaid" type="number" defaultValue={editingSaving?.finePaid} className="h-10 rounded-lg border px-3" /></label>
            <label className="flex flex-col gap-1 text-sm font-medium">Payment<input name="payment" type="number" defaultValue={editingSaving?.payment} className="h-10 rounded-lg border px-3" /></label>
            <label className="flex flex-col gap-1 text-sm font-medium">Interest<input name="interest" type="number" defaultValue={editingSaving?.interest} className="h-10 rounded-lg border px-3" /></label>
            <div className="flex justify-end gap-2 border-t pt-3 sm:col-span-2"><Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button><Button type="submit" className="bg-emerald-600 text-white">Save</Button></div>
          </form>
        </FormModal>
      )}
      {canDelete && (
        <DeleteConfirmModal
          open={deletingSaving !== null}
          itemName={deletingSaving?.member ?? "this saving record"}
          onConfirm={handleDelete}
          onOpenChange={(open) => {
            if (!open) {
              setDeletingSaving(null);
            }
          }}
        />
      )}
    </section>
  );
}

export default SavingDetailPage;