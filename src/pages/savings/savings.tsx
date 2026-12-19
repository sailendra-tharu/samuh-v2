import type { ColumnDef } from "@tanstack/react-table";
import { Download, HandCoins, Pencil, Plus, Trash2, Upload, UsersRound, WalletCards } from "lucide-react";

import { Button } from "@/components/button";
import DashboardStatCard from "@/components/dashboardStatCard";
import { DataTable } from "@/components/ui/data-table";

type Saving = {
  id: string;
  member: string;
  group: string;
  newMember: boolean;
  date: string;
  description: string;
  fine: number;
  finePaid: number;
  paymentInterest: number;
};

const savings: Saving[] = [
  { id: "SAV-001", member: "Aarav Sharma", group: "Everest Group", newMember: true, date: "2025-11-12", description: "Monthly savings contribution", fine: 0, finePaid: 0, paymentInterest: 0 },
  { id: "SAV-002", member: "Sita Karki", group: "Himalaya Group", newMember: false, date: "2025-11-03", description: "Monthly savings contribution", fine: 0, finePaid: 0, paymentInterest: 0 },
  { id: "SAV-003", member: "Rohan Thapa", group: "Everest Group", newMember: false, date: "2025-10-18", description: "Late monthly contribution", fine: 250, finePaid: 250, paymentInterest: 0 },
  { id: "SAV-004", member: "Nisha Gurung", group: "Annapurna Group", newMember: true, date: "2025-11-07", description: "Monthly savings contribution", fine: 0, finePaid: 0, paymentInterest: 0 },
  { id: "SAV-005", member: "Bibek Rai", group: "Himalaya Group", newMember: false, date: "2025-11-21", description: "Monthly savings contribution", fine: 0, finePaid: 0, paymentInterest: 0 },
  { id: "SAV-006", member: "Anita Basnet", group: "Annapurna Group", newMember: false, date: "2025-11-14", description: "Monthly savings contribution", fine: 0, finePaid: 0, paymentInterest: 0 },
  { id: "SAV-007", member: "Suman Adhikari", group: "Everest Group", newMember: false, date: "2025-10-02", description: "Missed contribution fine", fine: 300, finePaid: 0, paymentInterest: 0 },
  { id: "SAV-008", member: "Puja Tamang", group: "Himalaya Group", newMember: true, date: "2025-11-19", description: "Monthly savings contribution", fine: 0, finePaid: 0, paymentInterest: 0 },
  { id: "SAV-009", member: "Kiran Shrestha", group: "Annapurna Group", newMember: false, date: "2025-11-11", description: "Monthly savings contribution", fine: 0, finePaid: 0, paymentInterest: 0 },
  { id: "SAV-010", member: "Mina Lama", group: "Everest Group", newMember: false, date: "2025-11-05", description: "Monthly savings contribution", fine: 0, finePaid: 0, paymentInterest: 0 },
  { id: "SAV-011", member: "Deepak Bhandari", group: "Himalaya Group", newMember: false, date: "2025-10-23", description: "Late monthly contribution", fine: 200, finePaid: 100, paymentInterest: 25 },
  { id: "SAV-012", member: "Rita KC", group: "Annapurna Group", newMember: true, date: "2025-11-09", description: "Monthly savings contribution", fine: 0, finePaid: 0, paymentInterest: 0 },
];

const columns: ColumnDef<Saving, unknown>[] = [
  { id: "serial", header: "SN", meta: { className: "w-[72px] whitespace-nowrap" }, cell: ({ row }) => row.index + 1 },
  {
    accessorKey: "date",
    header: "Date",
    meta: { className: "w-[140px] whitespace-nowrap text-gray-700" },
    cell: ({ row }) => new Date(`${row.original.date}T00:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
  },
  { accessorKey: "member", header: "Member", meta: { className: "w-[170px] whitespace-nowrap" } },
  { accessorKey: "group", header: "Group", meta: { className: "w-[160px] whitespace-nowrap text-gray-700" } },
  {
    accessorKey: "newMember",
    header: "New Member",
    meta: { className: "w-[130px] whitespace-nowrap" },
    cell: ({ row }) => row.original.newMember ? "Yes" : "No",
  },
  { accessorKey: "description", header: "Description", meta: { className: "w-[260px] whitespace-nowrap text-gray-700" } },
  {
    accessorKey: "fine",
    header: "Fine",
    meta: { className: "w-[140px] whitespace-nowrap text-right tabular-nums text-gray-700" },
    cell: ({ row }) => row.original.fine.toLocaleString(),
  },
  {
    accessorKey: "finePaid",
    header: "Fine paid",
    meta: { className: "w-[140px] whitespace-nowrap text-right tabular-nums text-gray-700" },
    cell: ({ row }) => row.original.finePaid.toLocaleString(),
  },
  {
    accessorKey: "paymentInterest",
    header: "Payment Interest",
    meta: { className: "w-[150px] whitespace-nowrap text-right tabular-nums text-gray-700" },
    cell: ({ row }) => row.original.paymentInterest.toLocaleString(),
  },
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

function SavingsPage() {
  return (
    <section className="space-y-6 text-left" aria-label="Savings">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard icon={WalletCards} value={savings.length} label="Total Savings" />
        <DashboardStatCard icon={HandCoins} value={savings.reduce((total, saving) => total + saving.fine, 0).toLocaleString()} label="Total fines" iconContainerClassName="bg-amber-100 text-amber-700" />
        <DashboardStatCard icon={HandCoins} value={savings.reduce((total, saving) => total + saving.finePaid, 0).toLocaleString()} label="Fines paid" />
        <DashboardStatCard icon={UsersRound} value={savings.filter((saving) => saving.newMember).length} label="New Member" iconContainerClassName="bg-sky-100 text-sky-700" />
      </div>
      <DataTable
        data={savings}
        columns={columns}
        getRowId={(saving) => saving.id}
        searchKeys={["member", "group", "description"]}
        searchPlaceholder="Search savings..."
        emptyMessage="No savings records found."
        toolbarAction={(
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button variant="outline" className="!px-4 !py-2 text-sm">
              <Upload className="mr-2 size-4" aria-hidden="true" />
              Import
            </Button>
            <Button variant="outline" className="!px-4 !py-2 text-sm">
              <Download className="mr-2 size-4" aria-hidden="true" />
              Export
            </Button>
            <Button className="!bg-green-600 !px-4 !py-2 text-sm text-white hover:!bg-green-700">
              <Plus className="mr-2 size-4" aria-hidden="true" />
              Add Saving
            </Button>
          </div>
        )}
        tableClassName="min-w-[1490px] table-fixed"
      />
    </section>
  );
}

export default SavingsPage;
