import { Plus, UsersRound } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

import { Button } from "@/components/button";
import DashboardStatCard from "@/components/dashboardStatCard";
import FormModal, { type FormField } from "@/components/form-modal";
import DeleteConfirmModal from "@/components/delete-confirm-modal";
import { useToast } from "@/components/use-toast";
import { DataTable } from "@/components/ui/data-table";
import type { Member } from "@/data/members";
import { createMemberColumns } from "@/pages/member/usecolumns";
import {
  useCreateMember,
  useDeleteMember,
  useGetMembers,
  useUpdateMember,
} from "@/hook/members";
import { usePagePermissions } from "@/lib/usePagePermissions";

const memberFields: FormField[] = [
  { name: "name", label: "Name", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "phone", label: "Phone", type: "tel", required: true },
  { name: "dob", label: "Date of birth", type: "date", required: true },
  { name: "joined", label: "Join date", type: "date", required: true },
  {
    name: "group",
    label: "Group",
    type: "select",
    required: true,
    options: [
      { label: "Primary", value: "Primary" },
      { label: "Secondary", value: "Secondary" },
    ],
  },
];

function MemberPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const permissions = usePagePermissions("members");

  const membersQuery = useGetMembers();
  const createMemberMutation = useCreateMember();
  const updateMemberMutation = useUpdateMember();
  const deleteMemberMutation = useDeleteMember();

  const memberRows: Member[] = (membersQuery.data ?? []).map((member) => ({
    ...member,
    id: String(member.id),
    dob: member.dob.slice(0, 10),
    joined: member.join_date.slice(0, 10),
    status: "Active",
  }));
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [deletingMember, setDeletingMember] = useState<Member | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const openAddModal = () => {
    setEditingMember(null);
    setModalOpen(true);
  };
  const saveMember = (values: Record<string, string | number | boolean>) => {
    if (editingMember) {
      if (!permissions.canEdit) return;
      const id = Number(editingMember.id);
      if (!Number.isFinite(id)) {
        showToast("Unable to update member: invalid member ID.", "error");
        return;
      }
      updateMemberMutation.mutate(
        {
          id,
          memberData: {
            name: String(values.name ?? ""),
            email: String(values.email ?? ""),
            phone: String(values.phone ?? ""),
            dob: String(values.dob ?? ""),
            join_date: String(values.joined ?? ""),
            group: String(values.group ?? ""),
          },
        },
        {
          onSuccess: () => showToast("Member updated successfully."),
          onError: (error) =>
            showToast(error.message || "Unable to update member.", "error"),
        },
      );
      return;
    }
    if (!permissions.canAdd) return;
    createMemberMutation.mutate(
      {
        name: String(values.name ?? ""),
        email: String(values.email ?? ""),
        phone: String(values.phone ?? ""),
        dob: String(values.dob ?? ""),
        join_date: String(values.joined ?? ""),
        group: String(values.group ?? ""),
      },
      {
        onSuccess: () => showToast("Member added successfully."),
        onError: (error) =>
          showToast(error.message || "Unable to add member.", "error"),
      },
    );
  };

  return (
    <section className="space-y-6 text-left" aria-label="Members">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <DashboardStatCard icon={UsersRound} value={memberRows.length} label="Total members" />
        <DashboardStatCard
          icon={UsersRound}
          value={
            memberRows.filter(
              (member) => new Date(member.joined).getMonth() === new Date().getMonth(),
            ).length
          }
          label="Incoming members"
        />
        <DashboardStatCard
          icon={UsersRound}
          value={memberRows.filter((member) => member.status === "Pending").length}
          label="Outgoing members"
          iconContainerClassName="bg-amber-100 text-amber-700"
        />
      </div>

      <DataTable
        data={memberRows}
        showImport={permissions.canAdd || permissions.canEdit}
        columns={createMemberColumns((member) => {
          setEditingMember(member);
          setModalOpen(true);
        }, setDeletingMember, permissions.canEdit, permissions.canDelete)}
        getRowId={(member) => member.id}
        searchKeys={["id", "name", "email", "phone", "group"]}
        searchPlaceholder="Search members..."
        emptyMessage={membersQuery.isLoading ? "Loading members..." : "No members found."}
        onRowClick={(member) => navigate(`/members/${member.id}`)}
        toolbarAction={permissions.canAdd ? (
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              onClick={openAddModal}
              className="!bg-green-600 !px-4 !py-2 text-sm text-white hover:!bg-green-700"
            >
              <Plus className="mr-2 size-4" aria-hidden="true" />
              Add Member
            </Button>
          </div>
        ) : null}
        tableClassName="min-w-[1050px]"
      />
      {membersQuery.isError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          <span>{membersQuery.error.message || "Unable to load members."}</span>
          <Button type="button" variant="outline" onClick={() => membersQuery.refetch()}>
            Try again
          </Button>
        </div>
      )}
      
      <FormModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingMember ? "Edit member" : "Add member"}
        description="Enter the member details below."
        fields={memberFields}
        initialValues={editingMember ?? undefined}
        submitLabel={editingMember ? "Save changes" : "Add member"}
        onSubmit={saveMember}
      />

      <DeleteConfirmModal
        open={deletingMember !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingMember(null);
        }}
        itemName={deletingMember?.name ?? "this member"}
        onConfirm={() => {
          if (!deletingMember || !permissions.canDelete) return;
          const id = Number(deletingMember.id);
          if (!Number.isFinite(id)) {
            showToast("Unable to delete member: invalid member ID.", "error");
            return;
          }
          deleteMemberMutation.mutate(id, {
            onSuccess: () => {
              showToast("Member deleted successfully.");
              setDeletingMember(null);
            },
            onError: (error) =>
              showToast(error.message || "Unable to delete member.", "error"),
          });
        }}
      />
    </section>
  );
}

export default MemberPage;
