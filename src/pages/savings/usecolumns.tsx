import type { ColumnDef } from "@tanstack/react-table";
import { Pencil, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/button";
import type { Saving } from "@/data/savings";
import { displayDateValue } from "@/lib/date";

export const createSavingColumns = (
  onEdit: (saving: Saving) => void,
  onDelete: (saving: Saving) => void,
  canEdit: boolean,
  canDelete: boolean,
  stopPropagation = true,
  onAdd?: (saving: Saving) => void,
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
    meta: { className: "w-[170px] max-w-[170px] whitespace-normal break-words" },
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
    meta: { className: "w-[260px] max-w-[260px] whitespace-normal break-words text-gray-700" },
  },
  ...(
    ["fine", "finePaid", "payment", "interest"] as const
  ).map((key) => ({
    accessorKey: key,
    header: {
      fine: "Fine",
      finePaid: "Fine paid",
      payment: "Payment",
      interest: "Interest",
    }[key],
    meta: {
      className: "w-[140px] whitespace-nowrap text-right tabular-nums text-gray-700",
    },
    cell: ({ row }: { row: { original: Saving } }) =>
      row.original[key].toLocaleString(),
  })),
  {
    id: "actions",
    header: () => <div className="text-center">Action</div>,
    meta: { className: "w-[120px] whitespace-nowrap !px-0" },
    cell: ({ row }) => (
      <div className="flex items-center justify-center -space-x-2">
        {onAdd && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={`Add saving for ${row.original.member}`}
            className="!size-10 p-0 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900"
            onClick={(event) => {
              if (stopPropagation) event.stopPropagation();
              onAdd(row.original);
            }}
          >
            <Plus className="!size-5" strokeWidth={2.25} aria-hidden="true" />
          </Button>
        )}
        {canEdit && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={`Edit savings for ${row.original.member}`}
            className="!size-10 p-0 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900"
            onClick={(event) => {
              if (stopPropagation) event.stopPropagation();
              onEdit(row.original);
            }}
          >
            <Pencil className="!size-5" strokeWidth={2.25} />
          </Button>
        )}

        {canDelete && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={`Delete savings for ${row.original.member}`}
            className="!size-10 p-0 text-red-600 hover:bg-red-50 hover:text-red-700"
            onClick={(event) => {
              if (stopPropagation) event.stopPropagation();
              onDelete(row.original);
            }}
          >
            <Trash2 className="!size-5" strokeWidth={2.25} />
          </Button>
        )}
      </div>
    ),
  },
];