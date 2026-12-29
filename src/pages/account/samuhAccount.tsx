import { useMemo, useState } from "react";
import {
  HeartPulse,
  PiggyBank,
  Search,
  UsersRound,
} from "lucide-react";

import DashboardStatCard from "@/components/dashboardStatCard";
import { useSavings } from "@/context/savingcontext";
import { useGetSavings } from "@/hook/savings";
import { useGetMembers } from "@/hook/members";
import { readDepartedMemberIds, writeDepartedMemberIds } from "@/lib/departedMembers";

type FundTransaction = {
  id: string;
  date: string;
  type: "deposit" | "withdrawal";
  amount: number;
  note: string;
};

const EMERGENCY_FUND_KEY = "samuh-emergency-fund-transactions";
const SAMUH_RESERVE_RATE = 0.05;

function readFundTransactions(): FundTransaction[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(EMERGENCY_FUND_KEY) ?? "[]");
    return Array.isArray(parsed) ? (parsed as FundTransaction[]) : [];
  } catch {
    return [];
  }
}

function formatAmount(value: number) {
  return new Intl.NumberFormat("en-NP", { maximumFractionDigits: 2 }).format(value);
}

function SamuhAccountPage() {
  const { previousSavingRows } = useSavings();
  const { data: paginatedSavings } = useGetSavings(1, 1000);
  const { data: paginatedMembers } = useGetMembers(1, 1000);
  const savingRows = paginatedSavings?.data ?? [];
  const memberRecords = paginatedMembers?.data ?? [];
  const [transactions] = useState<FundTransaction[]>(readFundTransactions);
  const [departedMemberIds, setDepartedMemberIds] = useState<string[]>(readDepartedMemberIds);
  const [memberSearch, setMemberSearch] = useState("");

  const allSavings = useMemo(
    () => [...savingRows, ...previousSavingRows],
    [savingRows, previousSavingRows],
  );
  const totalMemberSavings = allSavings.reduce((sum, row) => sum + (Number(row.payment) || 0), 0);
  const samuhSavingShare = totalMemberSavings * SAMUH_RESERVE_RATE;
  const fundActivity = transactions.reduce(
    (sum, transaction) =>
      sum + (transaction.type === "deposit" ? transaction.amount : -transaction.amount),
    0,
  );
  const emergencyFundBalance = samuhSavingShare + fundActivity;
  const normalizedSearch = memberSearch.trim().toLocaleLowerCase();
  const filteredMembers = memberRecords.filter((member) => {
    if (!normalizedSearch) return true;
    return [member.name, member.email, member.phone, member.id, member.group]
      .some((value) => String(value ?? "").toLocaleLowerCase().includes(normalizedSearch));
  });

  const toggleDepartedMember = (memberId: string, isDeparted: boolean) => {
    const nextIds = isDeparted
      ? [...departedMemberIds, memberId]
      : departedMemberIds.filter((id) => id !== memberId);
    setDepartedMemberIds(nextIds);
    writeDepartedMemberIds(nextIds);
  };

  return (
    <section className="mx-auto w-full max-w-6xl space-y-6 text-left" aria-label="Samuh account">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <DashboardStatCard
          icon={HeartPulse}
          value={`Rs. ${formatAmount(emergencyFundBalance)}`}
          label="Emergency fund balance"
          iconContainerClassName="bg-emerald-100 text-emerald-700"
        />
        <DashboardStatCard
          icon={PiggyBank}
          value={`Rs. ${formatAmount(samuhSavingShare)}`}
          label="Samuh saving reserve"
          iconContainerClassName="bg-sky-100 text-sky-700"
        />
        <DashboardStatCard
          icon={UsersRound}
          value={departedMemberIds.length}
          label="Members left"
          iconContainerClassName="bg-amber-100 text-amber-700"
        />
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 space-y-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Member status</h2>
          </div>
          <label className="relative block">
            <span className="sr-only">Search members</span>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={memberSearch}
              onChange={(event) => setMemberSearch(event.target.value)}
              placeholder="Search member name, ID, group, email or phone..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </label>
        </div>
        <ul className="divide-y divide-slate-100">
          {filteredMembers.map((member) => {
             const memberId = String(member.id);
             const isDeparted = departedMemberIds.includes(memberId);
             return (
              <li key={memberId} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800">{member.name}</p>
                  <p className="text-xs text-slate-500">{member.group}</p>
                </div>
                <label className="flex shrink-0 items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={isDeparted}
                    onChange={(event) => toggleDepartedMember(memberId, event.target.checked)}
                    className="size-4 accent-emerald-600"
                    aria-label={`${member.name} has left Samuh`}
                  />
                  Left Samuh
                </label>
              </li>
             );
           })}
          {filteredMembers.length === 0 && (
            <li className="py-8 text-center text-sm text-slate-500">
              No members found.
            </li>
          )}
         </ul>
      </div>
    </section>
  );
}

export default SamuhAccountPage;
