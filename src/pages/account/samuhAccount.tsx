import { useMemo, useState } from "react";
import {
  HeartPulse,
  PiggyBank,
  UsersRound,
} from "lucide-react";

import DashboardStatCard from "@/components/dashboardStatCard";
import { useSavings } from "@/context/savingcontext";
import { members } from "@/data/members";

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

function normalizeName(name: string) {
  return name.trim().replace(/\s+/g, " ").toLocaleLowerCase();
}

function SamuhAccountPage() {
  const { savingRows, previousSavingRows } = useSavings();
  const [transactions] = useState<FundTransaction[]>(readFundTransactions);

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

  const savingsBreaks = useMemo(
    () =>
      members
        .map((member) => {
          const unpaidRecords = allSavings.filter(
            (saving) =>
              normalizeName(saving.member) === normalizeName(member.name) &&
              Number(saving.payment) <= 0 &&
              saving.description.toLowerCase().includes("not paid"),
          );
          return { ...member, breakCount: unpaidRecords.length, unpaidRecords };
        })
        .filter((member) => member.breakCount > 0),
    [allSavings],
  );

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
          value={members.filter((member) => member.status === "Pending").length}
          label="Members left"
          iconContainerClassName="bg-amber-100 text-amber-700"
        />
      </div>
    </section>
  );
}

export default SamuhAccountPage;
