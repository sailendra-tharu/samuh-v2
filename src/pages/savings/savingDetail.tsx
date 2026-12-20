import type { ColumnDef } from "@tanstack/react-table";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { useNavigate, useParams } from "react-router";

import { Button } from "@/components/button";
import Text from "@/components/text";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { savings, type Saving } from "@/data/savings";

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
}

const previousSavingColumns: ColumnDef<Saving, unknown>[] = [
  { id: "serial", header: "SN", meta: { className: "w-[72px] whitespace-nowrap" }, cell: ({ row }) => row.index + 1 },
  { accessorKey: "date", header: "Date", meta: { className: "w-[140px] whitespace-nowrap text-gray-700" }, cell: ({ row }) => formatDate(row.original.date) },
  { accessorKey: "member", header: "Member", meta: { className: "w-[170px] whitespace-nowrap" } },
  { accessorKey: "group", header: "Group", meta: { className: "w-[160px] whitespace-nowrap text-gray-700" } },
  { accessorKey: "newMember", header: "New Member", meta: { className: "w-[130px] whitespace-nowrap" }, cell: ({ row }) => row.original.newMember ? "Yes" : "No" },
  { accessorKey: "description", header: "Description", meta: { className: "w-[260px] whitespace-nowrap text-gray-700" } },
  { accessorKey: "fine", header: "Fine", meta: { className: "w-[140px] whitespace-nowrap text-right tabular-nums text-gray-700" }, cell: ({ row }) => row.original.fine.toLocaleString() },
  { accessorKey: "finePaid", header: "Fine paid", meta: { className: "w-[140px] whitespace-nowrap text-right tabular-nums text-gray-700" }, cell: ({ row }) => row.original.finePaid.toLocaleString() },
  { accessorKey: "paymentInterest", header: "Payment Interest", meta: { className: "w-[150px] whitespace-nowrap text-right tabular-nums text-gray-700" }, cell: ({ row }) => row.original.paymentInterest.toLocaleString() },
  {
    id: "actions",
    header: () => <div className="text-center">Action</div>,
    meta: { className: "w-[120px] whitespace-nowrap !px-0" },
    cell: ({ row }) => (
      <div className="flex items-center justify-center -space-x-2">
        <Button type="button" variant="ghost" size="sm" aria-label={`Edit savings for ${row.original.member}`} className="!size-10 p-0 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900">
          <Pencil className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>
        <Button type="button" variant="ghost" size="sm" aria-label={`Delete savings for ${row.original.member}`} className="!size-10 p-0 text-red-600 hover:bg-red-50 hover:text-red-700">
          <Trash2 className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>
      </div>
    ),
  },
];

function SavingDetailPage() {
  const { savingId } = useParams();
  const navigate = useNavigate();
  const saving = savings.find((item) => item.id === savingId);

  if (!saving) {
    return (
      <section className="space-y-5" aria-label="Saving not found">
        <Button type="button" variant="outline" onClick={() => navigate("/savings")} className="gap-2">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Savings
        </Button>
        <Card className="p-8 text-center">
          <Text as="h2" size="xl" weight="semibold" className="text-heading">Saving not found</Text>
          <Text className="mt-2 text-slate-500">This savings record may have been removed or the link is invalid.</Text>
        </Card>
      </section>
    );
  }

  const initials = saving.member.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const previousSavings = savings
    .filter((item) => item.member === saving.member && item.id !== saving.id && item.date < saving.date)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section className="space-y-4 text-left" aria-label={`${saving.member} saving details`}>
      <Button type="button" variant="outline" onClick={() => navigate("/savings")} className="gap-2 rounded-xl border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50">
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

      <div className="space-y-3">
        <DataTable
          data={previousSavings}
          columns={previousSavingColumns}
          getRowId={(record) => record.id}
          emptyMessage="No previous savings records found for this member."
          tableClassName="min-w-[1490px] table-fixed"
        />
      </div>
    </section>
  );
}

export default SavingDetailPage;
