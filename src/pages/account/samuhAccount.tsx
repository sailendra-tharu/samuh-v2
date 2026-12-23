import { useMemo, useState } from "react";
import {
  HeartPulse,
  PiggyBank,
  UsersRound,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import DashboardStatCard from "@/components/dashboardStatCard";
import Text from "@/components/text";
import { useLoans } from "@/context/loancontext";
import { useSavings } from "@/context/savingcontext";
import { members } from "@/data/members";
import type { Loan } from "@/data/loans";
import type { Saving } from "@/data/savings";

type FundTransaction = {
  id: string;
  date: string;
  type: "deposit" | "withdrawal";
  amount: number;
  note: string;
};

const EMERGENCY_FUND_KEY = "samuh-emergency-fund-transactions";
const SAMUH_RESERVE_RATE = 0.05;
const PAYMENT_FOLLOW_UP_DAYS = 30;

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

function sumSavings(savings: Saving[], name: string) {
  const normalizedName = normalizeName(name);
  return savings
    .filter((saving) => normalizeName(saving.member) === normalizedName)
    .reduce((sum, saving) => sum + (Number(saving.payment) || 0), 0);
}

function latestSavingsPaymentDate(savings: Saving[], name: string) {
  const normalizedName = normalizeName(name);
  return savings
    .filter(
      (saving) =>
        normalizeName(saving.member) === normalizedName && Number(saving.payment) > 0,
    )
    .map((saving) => saving.date)
    .filter(Boolean)
    .sort((a, b) => b.localeCompare(a))[0];
}

function latestSavingsRecordDate(savings: Saving[], name: string) {
  const normalizedName = normalizeName(name);
  return savings
    .filter((saving) => normalizeName(saving.member) === normalizedName && Boolean(saving.date))
    .map((saving) => saving.date)
    .sort((a, b) => b.localeCompare(a))[0];
}

function daysSince(dateValue?: string) {
  if (!dateValue) return null;
  const date = new Date(dateValue.includes("-") ? `${dateValue.slice(0, 10)}T00:00:00` : dateValue);
  if (Number.isNaN(date.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);
  return Math.max(0, Math.floor((today.getTime() - date.getTime()) / 86_400_000));
}

function formatElapsedDays(days: number | null) {
  if (days === null) return "Date not recorded";
  if (days === 0) return "Today";
  if (days < 30) return `${days} day${days === 1 ? "" : "s"}`;
  const months = Math.floor(days / 30);
  const remainingDays = days % 30;
  return remainingDays
    ? `${months} month${months === 1 ? "" : "s"}, ${remainingDays} day${remainingDays === 1 ? "" : "s"}`
    : `${months} month${months === 1 ? "" : "s"}`;
}

function matchingLoans(loans: Loan[], name: string) {
  const normalizedName = normalizeName(name);
  return loans.filter((loan) => normalizeName(loan.member) === normalizedName);
}

function SamuhAccountPage() {
  const { savingRows, previousSavingRows } = useSavings();
  const { loanRows, previousLoanRows } = useLoans();
  const [transactions] = useState<FundTransaction[]>(readFundTransactions);

  const allSavings = useMemo(
    () => [...savingRows, ...previousSavingRows],
    [savingRows, previousSavingRows],
  );
  const allLoans = useMemo(() => [...loanRows, ...previousLoanRows], [loanRows, previousLoanRows]);
  const totalMemberSavings = allSavings.reduce((sum, row) => sum + (Number(row.payment) || 0), 0);
  const samuhSavingShare = totalMemberSavings * SAMUH_RESERVE_RATE;
  const fundActivity = transactions.reduce(
    (sum, transaction) =>
      sum + (transaction.type === "deposit" ? transaction.amount : -transaction.amount),
    0,
  );
  const emergencyFundBalance = samuhSavingShare + fundActivity;

  const memberPerformance = useMemo(
    () =>
      members.map((member) => {
        const savingsTotal = sumSavings(allSavings, member.name);
        const lastSavingsPaymentDate = latestSavingsPaymentDate(allSavings, member.name);
        const savingsBreakStartDate =
          lastSavingsPaymentDate ?? latestSavingsRecordDate(allSavings, member.name);
        const savingsUnpaidDays = daysSince(savingsBreakStartDate);
        const memberLoans = matchingLoans(allLoans, member.name);
        const outstanding = memberLoans.reduce(
          (sum, loan) => sum + Math.max(0, Number(loan.remainingPrincipal) || 0),
          0,
        );
        const outstandingLoans = memberLoans.filter(
          (loan) => loan.remainingPrincipal > 0 && loan.status !== "Paid",
        );
        const hasOverdueLoan = outstandingLoans.some((loan) => loan.status === "Overdue");
        const loanPaymentDurations = outstandingLoans.map((loan) =>
          daysSince(loan.lastPaymentDate ?? (loan.paidPrincipal <= 0 ? loan.date : undefined)),
        );
        const loanUnpaidDays = loanPaymentDurations.some((days) => days === null)
          ? null
          : Math.max(0, ...loanPaymentDurations.filter((days): days is number => days !== null));
        const activeLoans = outstandingLoans.filter((loan) => loan.status === "Active");
        const loanStatus = hasOverdueLoan
          ? "Overdue"
          : activeLoans.length > 0
            ? loanUnpaidDays === null
              ? "Date not recorded"
              : loanUnpaidDays >= PAYMENT_FOLLOW_UP_DAYS
                ? "Payment overdue"
                : "Paying"
            : memberLoans.some((loan) => loan.status === "Paid")
              ? "Paid off"
              : "No loan";
        return {
          ...member,
          savingsTotal,
          outstanding,
          loanStatus,
          lastSavingsPaymentDate,
          savingsUnpaidDays,
          loanUnpaidDays,
        };
      }),
    [allLoans, allSavings],
  );
  const membersNeedingAttention = memberPerformance.filter(
    (member) =>
      (member.savingsUnpaidDays ?? 0) >= PAYMENT_FOLLOW_UP_DAYS ||
      member.loanStatus === "Overdue" ||
      member.loanStatus === "Payment overdue",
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

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" aria-label="Member performance">
          <div>
            <Text as="h3" size="lg" weight="semibold" className="text-slate-900">Members needing payment follow-up</Text>
          </div>
          <div>
            {membersNeedingAttention.length > 0 && (
              <div className="mb-5 h-64 w-full" aria-label="Days since last payment bar chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={membersNeedingAttention.map((member) => ({
                      name: member.name,
                      savingsDays: member.savingsUnpaidDays ?? 0,
                      loanDays: member.loanStatus === "No loan" || member.loanStatus === "Paid off"
                        ? 0
                        : member.loanUnpaidDays ?? 0,
                    }))}
                    margin={{ top: 8, right: 12, left: 0, bottom: 8 }}
                  >
                    <CartesianGrid vertical={false} strokeDasharray="3 3" />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                    <YAxis
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      width={42}
                      label={{ value: "Days unpaid", angle: -90, position: "insideLeft", style: { textAnchor: "middle" } }}
                    />
                    <Tooltip formatter={(value) => [`${value} days`, ""]} />
                    <Legend />
                    <Bar dataKey="savingsDays" name="Savings" fill="#059669" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="loanDays" name="Loan" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[620px] text-sm">
                <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                  <tr><th className="px-3 py-3">Member</th><th className="px-3 py-3">Savings break</th><th className="px-3 py-3">Loan break</th></tr>
                </thead>
                <tbody>
                  {membersNeedingAttention.length > 0 ? (
                    membersNeedingAttention.map((member) => (
                      <tr key={member.id} className="border-t border-slate-100">
                        <td className="px-3 py-3"><Text weight="medium" className="text-slate-800">{member.name}</Text><Text size="xs" className="text-slate-500">{member.group}</Text></td>
                        <td className="px-3 py-3">{formatElapsedDays(member.savingsUnpaidDays)}</td>
                        <td className="px-3 py-3">{member.loanStatus === "No loan" || member.loanStatus === "Paid off" ? "—" : formatElapsedDays(member.loanUnpaidDays)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr className="border-t border-slate-100">
                      <td colSpan={3} className="px-3 py-8 text-center text-slate-500">
                        No members currently need payment follow-up.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </section>
  );
}

export default SamuhAccountPage;
