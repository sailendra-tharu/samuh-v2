import type { ColumnDef } from "@tanstack/react-table";
import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/button";
import type { MemberDisplay } from "@/schema/members";

type MemberColumnOptions = {
  onEdit: (member: MemberDisplay) => void;
  onDelete: (member: MemberDisplay) => void;
};

export const createMemberColumns = ({
  onEdit,
  onDelete,
}: MemberColumnOptions): ColumnDef<MemberDisplay, unknown>[] => [
  {
    id: "serialNumber",
    header: "SN",
    cell: ({ row }) => row.index + 1,
  },
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    accessorKey: "email",
    header: "Email",
    meta: { className: "whitespace-nowrap text-gray-700" },
  },
  {
    accessorKey: "phone",
    header: "Phone",
    meta: { className: "whitespace-nowrap text-gray-700" },
  },
  {
    accessorKey: "dob",
    header: "DOB",
    meta: { className: "whitespace-nowrap text-gray-700" },
    cell: ({ row }) =>
      new Date(`${row.original.dob}T00:00:00`).toLocaleDateString("en-GB"),
  },
  {
    accessorKey: "joined",
    header: "Join date",
    meta: { className: "whitespace-nowrap text-gray-700" },
    cell: ({ row }) =>
      new Date(`${row.original.joined}T00:00:00`).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
  },
  {
    accessorKey: "group",
    header: "Group",
    meta: { className: "whitespace-nowrap text-gray-700" },
  },
  {
    id: "actions",
    header: () => <div className="text-center">Action</div>,
    meta: { className: "!px-0" },
    cell: ({ row }) => (
      <div className="flex items-center justify-center -space-x-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Edit ${row.original.name}`}
          className="!size-10 p-0 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900"
          onClick={(e) => {
            e.stopPropagation();
            onEdit(row.original);
          }}
        >
          <Pencil className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Delete ${row.original.name}`}
          className="!size-10 p-0 text-red-600 hover:bg-red-50 hover:text-red-700"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(row.original);
          }}
        >
          <Trash2 className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>
      </div>
    ),
  },
];