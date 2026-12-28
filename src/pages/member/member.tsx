
import { UsersRound } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router";

import { Button } from "@/components/button";
import DashboardStatCard from "@/components/dashboardStatCard";
import Modal from "@/components/form-modal";
import { ControllerField } from "@/components/controller";
import DeleteConfirmModal from "@/components/delete-confirm-modal";
import { useToast } from "@/components/use-toast";

import { DataTable } from "@/components/ui/data-table";
import { Select } from "@/components/ui/select";

import { createMemberColumns } from "@/pages/member/usecolumns";
import { MemberSchema, type MemberDisplay, type Members } from "@/schema/members";

import {
  useCreateMember,
  useDeleteMember,
  useGetMembers,
  useUpdateMember,
} from "@/hook/members";

type MemberFormValues = Members;

const defaultValues: MemberFormValues = {
  name: "",
  email: "",
  phone: "",
  dob: "",
  join_date: "",
  group: "",
};

function MemberPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const {
    data: memberRecords = [],
    isLoading,
    isError,
    error: queryError,
    refetch,
  } = useGetMembers();

  const { mutate: createMember, isPending: isCreating } =
    useCreateMember();

  const { mutate: updateMember, isPending: isUpdating } =
    useUpdateMember();

  const { mutate: deleteMember } = useDeleteMember();

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [editingMember, setEditingMember] =
    useState<MemberDisplay | null>(null);

  const [deletingMemberId, setDeletingMemberId] =
    useState<number | null>(null);

  const {
    control,
    handleSubmit,
    reset,
  } = useForm<MemberFormValues>({
    resolver: zodResolver(MemberSchema),
    defaultValues,
    mode: "onChange",
  });

  const members: MemberDisplay[] = useMemo(
    () =>
      memberRecords.map((member) => ({
        ...member,
        id: String(member.id),
        dob: member.dob?.slice(0, 10) ?? "",
        joined: member.join_date?.slice(0, 10) ?? "",
      })),
    [memberRecords]
  );

  const memberStats = useMemo(() => {
    const currentDate = new Date();

    return {
      total: members.length,

      incoming: members.filter((member) => {
        const joinDate = new Date(member.joined);

        return (
          joinDate.getMonth() === currentDate.getMonth() &&
          joinDate.getFullYear() === currentDate.getFullYear()
        );
      }).length,
    };
  }, [members]);

  const isSaving = isCreating || isUpdating;

  const error = isError
    ? queryError?.message || "Unable to load members."
    : null;

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingMember(null);
    reset(defaultValues);
  };

  const openAddModal = () => {
    setEditingMember(null);
    reset(defaultValues);
    setIsModalOpen(true);
  };

  const openEditModal = useCallback((member: MemberDisplay) => {
    setEditingMember(member);

    reset({
      name: member.name,
      email: member.email,
      phone: member.phone,
      dob: member.dob,
      join_date: member.joined,
      group: member.group,
    });

    setIsModalOpen(true);
  }, [reset]);

  const handleSaveMember = (values: MemberFormValues) => {
    const memberData = {
      ...values,
    };

    if (editingMember) {
      updateMember(
        {
          id: Number(editingMember.id),
          memberData,
        },
        {
          onSuccess: () => {
            closeModal();
            showToast("Member updated successfully", "success");
          },
          onError: () => {
            showToast("Failed to update member", "error");
          },
        }
      );

      return;
    }

    createMember(memberData, {
      onSuccess: () => {
        closeModal();
        showToast("Member created successfully", "success");
      },
      onError: () => {
        showToast("Failed to create member", "error");
      },
    });
  };

  const handleDeleteMember = () => {
    if (deletingMemberId === null) return;

    deleteMember(deletingMemberId, {
      onSuccess: () => {
        setDeletingMemberId(null);
        showToast("Member deleted successfully", "success");
      },
      onError: () => {
        showToast("Failed to delete member", "error");
      },
    });
  };

  const memberColumns = useMemo(
    () =>
      createMemberColumns({
        onEdit: openEditModal,
        onDelete: (member: MemberDisplay) =>
          setDeletingMemberId(Number(member.id)),
      }),
    [openEditModal]
  );

  return (
    <section className="space-y-6 text-left" aria-label="Members">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <DashboardStatCard
          icon={UsersRound}
          value={memberStats.total}
          label="Total members"
        />

        <DashboardStatCard
          icon={UsersRound}
          value={memberStats.incoming}
          label="New members this month"
        />
      </div>

      <DataTable
        data={members}
        columns={memberColumns}
        getRowId={(member) => member.id}
        searchKeys={["id", "name", "email", "phone", "group"]}
        searchPlaceholder="Search members..."
        emptyMessage="No members found."
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        showImport
        onRowClick={(member) =>
          navigate(`/members/${member.id}`)
        }
        toolbarAction={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              onClick={openAddModal}
              className="!bg-green-600 !px-4 !py-2 text-sm text-white hover:!bg-green-700"
            >
              Add Member
            </Button>
          </div>
        }
        tableClassName="min-w-[1050px]"
      />

      <Modal
        open={isModalOpen}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
        title={editingMember ? "Edit Member" : "Add Member"}
        description="Enter the member details below."
      >
        <form
          onSubmit={handleSubmit(handleSaveMember)}
          className="space-y-3"
        >
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <ControllerField
              name="name"
              label="Name"
              control={control}
              placeholder="Enter name"
            />

            <ControllerField
              name="email"
              label="Email"
              type="email"
              control={control}
              placeholder="Enter email"
            />

            <ControllerField
              name="phone"
              label="Phone"
              type="tel"
              control={control}
              placeholder="Enter phone"
            />

            <ControllerField
              name="dob"
              label="Date of birth"
              type="date"
              control={control}
            />

            <ControllerField
              name="join_date"
              label="Join date"
              type="date"
              control={control}
            />

            <Controller
              name="group"
              control={control}
              render={({ field, fieldState }) => (
                <div className="mb-3 min-w-0">
                  <label className="mb-2 block text-sm font-semibold text-primary">
                    Group
                  </label>

                  <Select
                    {...field}
                    className="min-h-[48px] w-full"
                  >
                    <option value="">Select group</option>
                    <option value="Primary">Primary</option>
                    <option value="Secondary">Secondary</option>
                  </Select>

                  {fieldState.error && (
                    <p className="mt-1 text-sm text-red-600">
                      {fieldState.error.message}
                    </p>
                  )}
                </div>
              )}
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={closeModal}
              disabled={isSaving}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={isSaving}
              className="bg-emerald-600 text-white hover:bg-emerald-700"
            >
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </div>
        </form>
      </Modal>

      <DeleteConfirmModal
        open={deletingMemberId !== null}
        itemName="this member"
        onConfirm={handleDeleteMember}
        onOpenChange={(open) => {
          if (!open) setDeletingMemberId(null);
        }}
      />
    </section>
  );
}

export default MemberPage;
