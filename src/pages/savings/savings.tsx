import { HandCoins, UsersRound, WalletCards } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router";

import { Button } from "@/components/button";
import DashboardStatCard from "@/components/dashboardStatCard";
import FormModal from "@/components/form-modal";
import DeleteConfirmModal from "@/components/delete-confirm-modal";
import { useToast } from "@/components/use-toast";
import { DataTable } from "@/components/ui/data-table";
import { Select } from "@/components/ui/select";
import { ControllerField } from "@/components/controller";
import type { SavingPayload } from "@/api/savings";
import {
  useCreateSaving,
  useDeleteSaving,
  useGetSavings,
  useUpdateSaving,
} from "@/hook/savings";
import { useGetMembers } from "@/hook/members";
import { createSavingColumns } from "@/pages/savings/usecolumns";
import type { Saving } from "@/data/savings";

const SavingFormSchema = z.object({
  member: z.string().min(1, "Member is required"),
  date: z.string().optional(),
  newMember: z.string(),
  payment: z.string(),
  description: z.string().optional(),
  fine: z.string(),
  finePaid: z.string(),
  interest: z.string().optional(),
});

type SavingFormValues = z.infer<typeof SavingFormSchema>;

const savingDefaults: SavingFormValues = {
  member: "",
  date: "",
  newMember: "0",
  payment: "0",
  description: "",
  fine: "0",
  finePaid: "0",
  interest: "0",
};

function toSavingPayload(values: SavingFormValues): SavingPayload {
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

function SavingsPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const {
    data: paginatedSavings,
    isLoading: isSavingsLoading,
    isError: isSavingsError,
    error: savingsError,
    refetch: refetchSavings,
  } = useGetSavings(pageIndex + 1, pageSize);
  const savingsData = paginatedSavings?.data ?? [];
  const savingRowCount =
    paginatedSavings?.pagination?.totalItems ??
    paginatedSavings?.pagination?.rowCount ??
    savingsData.length;

  const {
    data: paginatedMembers,
    isLoading: isMembersLoading,
    isError: isMembersError,
    error: membersError,
    refetch: refetchMembers,
  } = useGetMembers(1, 1000);
  const memberRecords = paginatedMembers?.data ?? [];
  const { mutate: createSaving, mutateAsync: createSavingAsync } = useCreateSaving();
  const { mutate: updateSaving } = useUpdateSaving();
  const { mutate: deleteSaving } = useDeleteSaving();
  const memberSavings = savingsData.map((saving) => {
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
  const { control, handleSubmit, reset } = useForm<SavingFormValues>({
    resolver: zodResolver(SavingFormSchema),
    defaultValues: savingDefaults,
    mode: "onChange",
  });

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingSaving(null);
    reset(savingDefaults);
  };

  const openAddModal = () => {
    setEditingSaving(null);
    reset(savingDefaults);
    setModalOpen(true);
  };

  const openEditModal = (saving: Saving) => {
    setEditingSaving(saving);
    reset({
      member: String(saving.memberId ?? ""),
      date: saving.date,
      newMember: String(saving.newMember),
      payment: String(saving.payment),
      description: saving.description,
      fine: String(saving.fine),
      finePaid: String(saving.finePaid),
      interest: String(saving.interest),
    });
    setModalOpen(true);
  };

  const handleDelete = () => {
    if (!deletingSaving) return;

    deleteSaving(deletingSaving.id, {
      onSuccess: () => {
        showToast("Saving record deleted successfully.");
        setDeletingSaving(null);
      },
      onError: (error) =>
        showToast(error.message || "Unable to delete saving record.", "error"),
    });
  };

  const saveSaving = (values: SavingFormValues) => {
    const savingData = toSavingPayload(values);
    if (!Number.isInteger(savingData.member_id) || savingData.member_id <= 0) {
      showToast("Select a valid member.", "error");
      return;
    }

    if (editingSaving) {
      updateSaving(
        { id: editingSaving.id, savingData },
        {
          onSuccess: () => {
            showToast("Saving record updated successfully.");
            setEditingSaving(null);
            handleCloseModal();
          },
          onError: (error) => showToast(error.message || "Unable to update saving record.", "error"),
        },
      );
      return;
    }

    createSaving(savingData, {
      onSuccess: () => {
        showToast("Saving record added successfully.");
        handleCloseModal();
      },
      onError: (error) => showToast(error.message || "Unable to add saving record.", "error"),
    });
  };

  const savingColumns = createSavingColumns(
    openEditModal,
    setDeletingSaving,
    true,
    true,
  );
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
        showImport={true}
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
            payloads.map((payload) => createSavingAsync(payload)),
          )
            .then(() => showToast("Savings imported successfully."))
            .catch((error: Error) =>
              showToast(error.message || "Unable to import savings.", "error"),
            );
        }}
        columns={savingColumns}
        getRowId={(saving) => saving.id}
        searchKeys={["member", "group", "description"]}
        searchPlaceholder="Search savings..."
        emptyMessage="No savings records found."
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        pagination={{
          pageIndex,
          pageSize,
          rowCount: savingRowCount,
          onPaginationChange: ({ pageIndex: nextPageIndex, pageSize: nextPageSize }) => {
            setPageIndex(nextPageIndex);
            setPageSize(nextPageSize);
          },
        }}
        onRowClick={(saving) => navigate(`/savings/${saving.id}`)}
        toolbarAction={(
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              onClick={openAddModal}
              className="!bg-green-600 !px-4 !py-2 text-sm text-white hover:!bg-green-700"
            >
              Add Saving
            </Button>
          </div>
        )}
        tableClassName="min-w-[1490px] table-fixed"
      />

      <FormModal
        open={modalOpen}
        onOpenChange={(open) => open ? setModalOpen(true) : handleCloseModal()}
        title={editingSaving ? "Edit saving" : "Add saving"}
        description="Enter the savings record details below."
      >
        <form onSubmit={handleSubmit(saveSaving)} className="space-y-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Controller
              name="member"
              control={control}
              render={({ field, fieldState }) => (
                <div className="mb-3 min-w-0">
                  <label className="mb-2 block text-sm font-semibold text-primary">Name</label>
                  <Select {...field} className="min-h-[48px] w-full">
                    <option value="">Select member</option>
                    {memberRecords.map((member) => <option key={member.id} value={String(member.id)}>{member.name}</option>)}
                  </Select>
                  {fieldState.error && <p className="mt-1 text-xs text-red-600">{fieldState.error.message}</p>}
                </div>
              )}
            />
            <ControllerField name="date" label="Date" type="date" control={control} />
            <ControllerField name="newMember" label="New members" type="number" control={control} />
            <ControllerField name="payment" label="Payment" type="number" control={control} />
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
            <ControllerField name="fine" label="Fine" type="number" control={control} />
            <ControllerField name="finePaid" label="Fine paid" type="number" control={control} />
            {editingSaving && <ControllerField name="interest" label="Interest" type="number" control={control} />}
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
        open={deletingSaving !== null}
        itemName={deletingSaving?.member ?? "this saving record"}
        onConfirm={handleDelete}
        onOpenChange={(open) => {
          if (!open) {
            setDeletingSaving(null);
          }
        }}
      />
      {isSavingsError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          <span>{savingsError.message || "Unable to load savings."}</span>
          <Button type="button" variant="outline" onClick={() => refetchSavings()}>
            Try again
          </Button>
        </div>
      )}
    </section>
  );
}

export default SavingsPage;
