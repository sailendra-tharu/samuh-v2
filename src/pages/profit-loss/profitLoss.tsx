import type { ColumnDef } from "@tanstack/react-table";
import { Banknote, Pencil, Plus, Trash2, TrendingDown, TrendingUp } from "lucide-react";

import { Button } from "@/components/button";
import DashboardStatCard from "@/components/dashboardStatCard";
import { DataTable } from "@/components/ui/data-table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Entry = {
  id: string;
  date: string;
  category: string;
  description: string;
  amount: number;
};

const profits: Entry[] = [
  { id: "P-001", date: "2025-11-12", category: "Loan interest", description: "Interest received from loan repayments", amount: 1250 },
  { id: "P-002", date: "2025-11-19", category: "Investment return", description: "Quarterly return from community investment", amount: 5000 },
  { id: "P-003", date: "2025-11-21", category: "Service fee", description: "Account service fees collected", amount: 750 },
  { id: "P-004", date: "2025-11-25", category: "Loan interest", description: "Interest received from loan repayments", amount: 2250 },
];

const losses: Entry[] = [
  { id: "L-001", date: "2025-11-08", category: "Operating expense", description: "Office supplies and stationery", amount: 1200 },
  { id: "L-002", date: "2025-11-14", category: "Administrative expense", description: "Monthly administrative costs", amount: 3500 },
  { id: "L-003", date: "2025-11-22", category: "Maintenance", description: "Office equipment maintenance", amount: 1800 },
];

const columns: ColumnDef<Entry, unknown>[] = [
  { id: "serial", header: "SN", meta: { className: "w-[72px] whitespace-nowrap" }, cell: ({ row }) => row.index + 1 },
  {
    accessorKey: "date",
    header: "Date",
    meta: { className: "w-[150px] whitespace-nowrap text-gray-700" },
    cell: ({ row }) => new Date(`${row.original.date}T00:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
  },
  { accessorKey: "category", header: "Category", meta: { className: "w-[220px] whitespace-nowrap" } },
  { accessorKey: "description", header: "Description", meta: { className: "whitespace-nowrap text-gray-700" } },
  {
    accessorKey: "amount",
    header: "Amount",
    meta: { className: "w-[170px] whitespace-nowrap text-right font-medium tabular-nums text-heading" },
    cell: ({ row }) => row.original.amount.toLocaleString(),
  },
  {
    id: "actions",
    header: () => <div className="text-center">Action</div>,
    meta: { className: "w-[120px] whitespace-nowrap !px-0" },
    cell: ({ row }) => (
      <div className="flex items-center justify-center -space-x-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Edit ${row.original.id}`}
          className="!size-10 p-0 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900"
        >
          <Pencil className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Delete ${row.original.id}`}
          className="!size-10 p-0 text-red-600 hover:bg-red-50 hover:text-red-700"
        >
          <Trash2 className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>
      </div>
    ),
  },
];

function ProfitLossPage() {
  return (
    <section className="space-y-6 text-left" aria-label="Profit and Loss">
      <Tabs defaultValue="profit">
        <TabsList aria-label="Profit and loss records">
          <TabsTrigger value="profit">Profit</TabsTrigger>
          <TabsTrigger value="loss">Loss</TabsTrigger>
        </TabsList>

        {(["profit", "loss"] as const).map((tab) => {
          const entries = tab === "profit" ? profits : losses;
          const total = entries.reduce((sum, entry) => sum + entry.amount, 0);
          const title = tab === "profit" ? "Profit" : "Loss";

          return (
            <TabsContent key={tab} value={tab}>
              <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <DashboardStatCard
                  icon={tab === "profit" ? TrendingUp : TrendingDown}
                  value={total.toLocaleString()}
                  label={`Total ${title.toLowerCase()}`}
                  iconContainerClassName={tab === "profit" ? "bg-emerald-100 text-emerald-700" : "bg-red-50 text-red-700"}
                />
                <DashboardStatCard icon={Banknote} value={entries.length} label={`${title} entries`} />
              </div>
              <DataTable
                data={entries}
                columns={columns}
                getRowId={(entry) => entry.id}
                searchKeys={["id", "category", "description"]}
                searchPlaceholder={`Search ${title.toLowerCase()}...`}
                emptyMessage={`No ${title.toLowerCase()} entries found.`}
                toolbarAction={(
                  <Button className="!bg-green-600 !px-4 !py-2 text-sm text-white hover:!bg-green-700">
                    <Plus className="mr-2 size-4" aria-hidden="true" />
                    Add {title}
                  </Button>
                )}
                tableClassName="min-w-[1020px] table-fixed"
              />
            </TabsContent>
          );
        })}
      </Tabs>
    </section>
  );
}

export default ProfitLossPage;
