import type { ColumnDef } from "@tanstack/react-table";
import { Download, Pencil, Plus, Trash2, UsersRound } from "lucide-react";
import { Button } from "@/components/button";
import DashboardStatCard from "@/components/dashboardStatCard";
import { DataTable } from "@/components/ui/data-table";

type MemberStatus = "Active" | "Pending";

type Member = {
	id: string;
	name: string;
	email: string;
	phone: string;
	dob: string;
	joined: string;
	group: string;
	status: MemberStatus;
};

const members: Member[] = [
	{ id: "M-001", name: "Aarav Sharma", email: "aarav.sharma@example.com", phone: "+977 9841 234567", dob: "1992-04-15", joined: "Jan 12, 2024", group: "Everest Group", status: "Active" },
	{ id: "M-002", name: "Sita Karki", email: "sita.karki@example.com", phone: "+977 9851 765432", dob: "1988-09-22", joined: "Feb 03, 2024", group: "Himalaya Group", status: "Active" },
	{ id: "M-003", name: "Rohan Thapa", email: "rohan.thapa@example.com", phone: "+977 9860 123456", dob: "1995-01-08", joined: "Mar 18, 2024", group: "Everest Group", status: "Pending" },
	{ id: "M-004", name: "Nisha Gurung", email: "nisha.gurung@example.com", phone: "+977 9801 456789", dob: "1990-06-30", joined: "Apr 07, 2024", group: "Annapurna Group", status: "Active" },
	{ id: "M-005", name: "Bibek Rai", email: "bibek.rai@example.com", phone: "+977 9812 345678", dob: "1993-11-12", joined: "May 21, 2024", group: "Himalaya Group", status: "Active" },
	{ id: "M-006", name: "Anita Basnet", email: "anita.basnet@example.com", phone: "+977 9822 112233", dob: "1991-03-19", joined: "Jun 14, 2024", group: "Annapurna Group", status: "Active" },
	{ id: "M-007", name: "Suman Adhikari", email: "suman.adhikari@example.com", phone: "+977 9802 223344", dob: "1987-12-05", joined: "Jul 02, 2024", group: "Everest Group", status: "Pending" },
	{ id: "M-008", name: "Puja Tamang", email: "puja.tamang@example.com", phone: "+977 9842 334455", dob: "1996-07-27", joined: "Aug 19, 2024", group: "Himalaya Group", status: "Active" },
	{ id: "M-009", name: "Kiran Shrestha", email: "kiran.shrestha@example.com", phone: "+977 9852 445566", dob: "1989-02-14", joined: "Sep 11, 2024", group: "Annapurna Group", status: "Active" },
	{ id: "M-010", name: "Mina Lama", email: "mina.lama@example.com", phone: "+977 9862 556677", dob: "1994-10-03", joined: "Oct 05, 2024", group: "Everest Group", status: "Active" },
	{ id: "M-011", name: "Deepak Bhandari", email: "deepak.bhandari@example.com", phone: "+977 9803 667788", dob: "1986-05-21", joined: "Nov 23, 2024", group: "Himalaya Group", status: "Pending" },
	{ id: "M-012", name: "Rita KC", email: "rita.kc@example.com", phone: "+977 9813 778899", dob: "1997-08-16", joined: "Dec 09, 2024", group: "Annapurna Group", status: "Active" },
	{ id: "M-013", name: "Prakash Poudel", email: "prakash.poudel@example.com", phone: "+977 9823 889900", dob: "1990-01-25", joined: "Jan 17, 2025", group: "Everest Group", status: "Active" },
	{ id: "M-014", name: "Sabina Rai", email: "sabina.rai@example.com", phone: "+977 9833 990011", dob: "1992-06-11", joined: "Feb 28, 2025", group: "Himalaya Group", status: "Active" },
	{ id: "M-015", name: "Manoj Joshi", email: "manoj.joshi@example.com", phone: "+977 9843 101112", dob: "1985-09-09", joined: "Mar 10, 2025", group: "Annapurna Group", status: "Pending" },
];


const memberColumns: ColumnDef<Member, unknown>[] = [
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
		cell: ({ row }) => new Date(row.original.joined).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
	},
	{ accessorKey: "group", header: "Group", meta: { className: "whitespace-nowrap text-gray-700" } },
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
				>
					<Pencil className="!size-5" strokeWidth={2.25} aria-hidden="true" />
				</Button>
				<Button
					type="button"
					variant="ghost"
					size="sm"
					aria-label={`Delete ${row.original.name}`}
					className="!size-10 p-0 text-red-600 hover:bg-red-50 hover:text-red-700"
				>
					<Trash2 className="!size-5" strokeWidth={2.25} aria-hidden="true" />
				</Button>
			</div>
		),
	},
];

function MemberPage() {
	return (
		<section className="space-y-6 text-left" aria-label="Members">
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
				<DashboardStatCard icon={UsersRound} value={members.length} label="Total members" />
				<DashboardStatCard icon={UsersRound} value={members.filter((member) => new Date(member.joined).getMonth() === new Date().getMonth()).length} label="Incoming members" />
				<DashboardStatCard icon={UsersRound} value={members.filter((member) => member.status === "Pending").length} label="Outgoing members" iconContainerClassName="bg-amber-100 text-amber-700" />
			</div>
			<DataTable
				data={members}
				columns={memberColumns}
				getRowId={(member) => member.id}
				searchKeys={["id", "name", "email", "phone", "group"]}
				searchPlaceholder="Search members..."
				emptyMessage="No members found."
				toolbarAction={(
					<div className="flex flex-wrap items-center justify-end gap-2">
						<Button variant="outline" className="!px-4 !py-2 text-sm">
							<Download className="mr-2 size-4" aria-hidden="true" />
							Export
						</Button>
						<Button className="!bg-green-600 !px-4 !py-2 text-sm text-white hover:!bg-green-700">
							<Plus className="mr-2 size-4" aria-hidden="true" />
							Add Member
						</Button>
					</div>
				)}
				tableClassName="min-w-[1050px]"
			/>
		</section>
	);
}

export default MemberPage;
