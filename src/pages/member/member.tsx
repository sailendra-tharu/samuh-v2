import type { ColumnDef } from "@tanstack/react-table";
import { Pencil, Plus, Trash2, UsersRound } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

import { Button } from "@/components/button";
import DashboardStatCard from "@/components/dashboardStatCard";
import FormModal, { type FormField } from "@/components/form-modal";
import DeleteConfirmModal from "@/components/delete-confirm-modal";
import { useToast } from "@/components/use-toast";
import { DataTable } from "@/components/ui/data-table";
import { members, type Member } from "@/data/members";
import { usePagePermissions } from "@/lib/usePagePermissions";

const memberFields: FormField[] = [
  { name: "name", label: "Full name", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "phone", label: "Phone", type: "tel", required: true },
  { name: "dob", label: "Date of birth", type: "date", required: true },
  { name: "group", label: "Group", required: true },
  { name: "citizenshipNumber", label: "Citizenship number" },
  {
    name: "status",
    label: "Status",
    type: "select",
    required: true,
    options: [
      { label: "Active", value: "Active" },
      { label: "Pending", value: "Pending" },
    ],
  },
];

const createMemberColumns = (
  onEdit: (member: Member) => void,
  onDelete: (member: Member) => void,
  canEdit: boolean,
  canDelete: boolean,
): ColumnDef<Member, unknown>[] => [
  {
    id: "serialNumber",
    header: "SN",
    cell: ({ row }) => row.index + 1,
  },
  {
    accessorKey: "name",
    header: "Name",
  },
  { accessorKey: "email", header: "Email", meta: { className: "whitespace-nowrap text-gray-700" } },
  { accessorKey: "phone", header: "Phone", meta: { className: "whitespace-nowrap text-gray-700" } },
  {
    accessorKey: "dob",
    header: "DOB",
    meta: { className: "whitespace-nowrap text-gray-700" },
    cell: ({ row }) => new Date(`${row.original.dob}T00:00:00`).toLocaleDateString("en-GB"),
  },
  {
    accessorKey: "joined",
    header: "Join date",
    meta: { className: "whitespace-nowrap text-gray-700" },
    cell: ({ row }) =>
      new Date(row.original.joined).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
  },
  { accessorKey: "group", header: "Group", meta: { className: "whitespace-nowrap text-gray-700" } },
  {
    id: "actions",
    header: () => <div className="text-center">Action</div>,
    meta: { className: "!px-0" },
    cell: ({ row }) => (
      <div className="flex items-center justify-center -space-x-2">
        {canEdit && <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Edit ${row.original.name}`}
          className="!size-10 p-0 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900"
          onClick={() => onEdit(row.original)}
        >
          <Pencil className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>}
        {canDelete && <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Delete ${row.original.name}`}
          className="!size-10 p-0 text-red-600 hover:bg-red-50 hover:text-red-700"
          onClick={() => onDelete(row.original)}
        >
          <Trash2 className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>}
      </div>
    ),
  },
];

function MemberPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const permissions = usePagePermissions("members");
  const [memberRows, setMemberRows] = useState(members);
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
      setMemberRows((rows) =>
        rows.map((member) =>
          member.id === editingMember.id ? ({ ...member, ...values } as Member) : member,
        ),
      );
      showToast("Member updated successfully.");
      return;
    }
    if (!permissions.canAdd) return;
    const nextId = `M-${String(Date.now()).slice(-6)}`;
    setMemberRows((rows) => [
      ...rows,
      { ...values, id: nextId, joined: new Date().toISOString().slice(0, 10) } as Member,
    ]);
    showToast("Member added successfully.");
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
        emptyMessage="No members found."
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
          setMemberRows((rows) => rows.filter((member) => member.id !== deletingMember.id));
          showToast("Member deleted successfully.");
          setDeletingMember(null);
        }}
      />
    </section>
  );
}

export default MemberPage;
