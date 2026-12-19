import type { ColumnDef } from "@tanstack/react-table";
import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/button";
import Text from "@/components/text";
import { DataTable } from "@/components/ui/data-table";

type LoanStatus = "Active" | "Paid" | "Overdue";

type Loan = {
  id: string;
  member: string;
  date: string;
  term: string;
  status: LoanStatus;
  renewal: number;
  renewalPaid: number;
  description: string;
  principal: number;
  fine: number;
  finePaid: number;
  interestEmi: number;
  paidPrincipal: number;
  remainingPrincipal: number;
};

const loans: Loan[] = [
  { id: "LN-001", member: "Aarav Sharma", date: "2025-02-12", term: "12 months", status: "Active", renewal: 0, renewalPaid: 0, description: "Emergency loan", principal: 50000, fine: 0, finePaid: 0, interestEmi: 1250, paidPrincipal: 17500, remainingPrincipal: 32500 },
  { id: "LN-002", member: "Sita Karki", date: "2025-03-03", term: "10 months", status: "Active", renewal: 1, renewalPaid: 1, description: "Education loan", principal: 30000, fine: 0, finePaid: 0, interestEmi: 750, paidPrincipal: 15000, remainingPrincipal: 15000 },
  { id: "LN-003", member: "Rohan Thapa", date: "2025-01-18", term: "8 months", status: "Overdue", renewal: 0, renewalPaid: 0, description: "Medical loan", principal: 20000, fine: 500, finePaid: 250, interestEmi: 600, paidPrincipal: 2000, remainingPrincipal: 18000 },
  { id: "LN-004", member: "Nisha Gurung", date: "2024-12-07", term: "12 months", status: "Active", renewal: 0, renewalPaid: 0, description: "Home improvement loan", principal: 75000, fine: 0, finePaid: 0, interestEmi: 1875, paidPrincipal: 50000, remainingPrincipal: 25000 },
  { id: "LN-005", member: "Bibek Rai", date: "2024-05-21", term: "6 months", status: "Paid", renewal: 0, renewalPaid: 0, description: "Small business loan", principal: 25000, fine: 0, finePaid: 0, interestEmi: 0, paidPrincipal: 25000, remainingPrincipal: 0 },
  { id: "LN-006", member: "Anita Basnet", date: "2025-06-14", term: "12 months", status: "Active", renewal: 1, renewalPaid: 0, description: "Agriculture loan", principal: 40000, fine: 0, finePaid: 0, interestEmi: 1000, paidPrincipal: 12000, remainingPrincipal: 28000 },
  { id: "LN-007", member: "Suman Adhikari", date: "2025-04-02", term: "6 months", status: "Overdue", renewal: 0, renewalPaid: 0, description: "Personal loan", principal: 15000, fine: 300, finePaid: 0, interestEmi: 450, paidPrincipal: 6000, remainingPrincipal: 9000 },
  { id: "LN-008", member: "Puja Tamang", date: "2024-08-19", term: "12 months", status: "Paid", renewal: 0, renewalPaid: 0, description: "Education loan", principal: 35000, fine: 0, finePaid: 0, interestEmi: 0, paidPrincipal: 35000, remainingPrincipal: 0 },
  { id: "LN-009", member: "Kiran Shrestha", date: "2025-09-11", term: "15 months", status: "Active", renewal: 0, renewalPaid: 0, description: "Home repair loan", principal: 60000, fine: 0, finePaid: 0, interestEmi: 1500, paidPrincipal: 20000, remainingPrincipal: 40000 },
  { id: "LN-010", member: "Mina Lama", date: "2025-10-05", term: "10 months", status: "Active", renewal: 0, renewalPaid: 0, description: "Business loan", principal: 25000, fine: 0, finePaid: 0, interestEmi: 625, paidPrincipal: 12500, remainingPrincipal: 12500 },
  { id: "LN-011", member: "Deepak Bhandari", date: "2024-11-23", term: "8 months", status: "Overdue", renewal: 1, renewalPaid: 0, description: "Medical loan", principal: 20000, fine: 400, finePaid: 200, interestEmi: 500, paidPrincipal: 15000, remainingPrincipal: 5000 },
  { id: "LN-012", member: "Rita KC", date: "2025-12-09", term: "12 months", status: "Active", renewal: 0, renewalPaid: 0, description: "Household loan", principal: 45000, fine: 0, finePaid: 0, interestEmi: 1125, paidPrincipal: 15000, remainingPrincipal: 30000 },
];

const columns: ColumnDef<Loan, unknown>[] = [
  { id: "serial", header: "SN", meta: { className: "w-[72px] whitespace-nowrap" }, cell: ({ row }) => row.index + 1 },
  {
    accessorKey: "date",
    header: "Date",
    meta: { className: "w-[140px] whitespace-nowrap text-gray-700" },
    cell: ({ row }) => new Date(`${row.original.date}T00:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
  },
  { accessorKey: "member", header: "Name", meta: { className: "w-[170px] whitespace-nowrap" } },
  { accessorKey: "term", header: "Term", meta: { className: "w-[110px] whitespace-nowrap" } },
  {
    accessorKey: "status",
    header: "Status",
    meta: { className: "w-[110px] whitespace-nowrap" },
    cell: ({ row }) => {
      const styles = {
        Active: "bg-emerald-100 text-emerald-800",
        Paid: "bg-sky-100 text-sky-800",
        Overdue: "bg-amber-100 text-amber-800",
      };
      return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles[row.original.status]}`}>{row.original.status}</span>;
    },
  },
  { accessorKey: "renewal", header: "Renewal", meta: { className: "w-[100px] whitespace-nowrap text-right tabular-nums" } },
  { accessorKey: "renewalPaid", header: "Renewal Paid", meta: { className: "w-[130px] whitespace-nowrap text-right tabular-nums" } },
  { accessorKey: "description", header: "Description", meta: { className: "w-[220px] whitespace-nowrap text-gray-700" } },
  {
    accessorKey: "principal",
    header: "Principal Amount",
    meta: { className: "w-[160px] whitespace-nowrap text-right font-medium tabular-nums text-heading" },
    cell: ({ row }) => `Rs. ${row.original.principal.toLocaleString()}`,
  },
  {
    accessorKey: "fine",
    header: "Fine",
    meta: { className: "w-[130px] whitespace-nowrap text-right tabular-nums text-gray-700" },
    cell: ({ row }) => `Rs. ${row.original.fine.toLocaleString()}`,
  },
  {
    accessorKey: "finePaid",
    header: "Fine paid",
    meta: { className: "w-[130px] whitespace-nowrap text-right tabular-nums text-gray-700" },
    cell: ({ row }) => `Rs. ${row.original.finePaid.toLocaleString()}`,
  },
  {
    accessorKey: "interestEmi",
    header: "Interest EMI",
    meta: { className: "w-[140px] whitespace-nowrap text-right tabular-nums text-gray-700" },
    cell: ({ row }) => `Rs. ${row.original.interestEmi.toLocaleString()}`,
  },
  {
    accessorKey: "paidPrincipal",
    header: "Paid Principal",
    meta: { className: "w-[150px] whitespace-nowrap text-right tabular-nums text-gray-700" },
    cell: ({ row }) => `Rs. ${row.original.paidPrincipal.toLocaleString()}`,
  },
  {
    accessorKey: "remainingPrincipal",
    header: "Remaining Principal",
    meta: { className: "w-[180px] whitespace-nowrap text-right font-medium tabular-nums text-heading" },
    cell: ({ row }) => `Rs. ${row.original.remainingPrincipal.toLocaleString()}`,
  },
  {
    id: "actions",
    header: "Action",
    meta: { className: "w-[120px] whitespace-nowrap" },
    cell: ({ row }) => (
      <div className="flex items-center">
        <Button type="button" variant="ghost" size="sm" aria-label={`Edit loan ${row.original.id}`} className="!size-10 p-0 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900">
          <Pencil className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>
        <Button type="button" variant="ghost" size="sm" aria-label={`Delete loan ${row.original.id}`} className="!size-10 p-0 text-red-600 hover:bg-red-50 hover:text-red-700">
          <Trash2 className="!size-5" strokeWidth={2.25} aria-hidden="true" />
        </Button>
      </div>
    ),
  },
];

function LoanPage() {
  return (
    <section className="space-y-6 text-left" aria-label="Loans">
      <DataTable
        data={loans}
        columns={columns}
        getRowId={(loan) => loan.id}
        searchKeys={["id", "member", "term", "status", "description"]}
        searchPlaceholder="Search loans..."
        emptyMessage="No loan records found."
        tableClassName="min-w-[1900px] table-fixed"
      />
    </section>
  );
}

export default LoanPage;
