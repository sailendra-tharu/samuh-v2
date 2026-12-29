import {
  Banknote,
  ChartNoAxesCombined,
  HandCoins,
  Landmark,
  ReceiptText,
  TrendingDown,
  UsersRound,
  Wallet,
  WalletCards,
} from "lucide-react";

import DashboardStatCard from "@/components/dashboardStatCard";
import Text from "@/components/text";
import { ChartBarMultiple } from "@/pages/dashboard/barcharts";
import DashboardMetricsLineChart from "@/pages/dashboard/financialLineChart";
import { ChartPieSavingsLoans } from "@/pages/dashboard/piecharts";
import TopContributorsCard from "@/pages/dashboard/topContributorsCard";
import { readLossEntries, readProfitEntries } from "@/data/profitEntries";
import { useGetMembers } from "@/hook/members";
import { useGetSavings } from "@/hook/savings";
import { useGetLoans } from "@/hook/loans";

function Dashboard() {
  const { data: paginatedMembers } = useGetMembers(1, 1000);
  const { data: paginatedSavings } = useGetSavings(1, 1000);
  const { data: paginatedLoans } = useGetLoans(0, 1000);
  const members = paginatedMembers?.data ?? [];
  const savings = paginatedSavings?.data ?? [];
  const loans = paginatedLoans?.data ?? [];
  const profitEntries = readProfitEntries();
  const lossEntries = readLossEntries();
  const today = new Date();
  const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
  const currentMonthProfit = profitEntries
    .filter((entry) => entry.date.slice(0, 7) === currentMonth)
    .reduce((total, entry) => total + entry.amount, 0);
  const totalProfit = profitEntries.reduce((total, entry) => total + entry.amount, 0);
  const totalSavings = savings.reduce((total, saving) => total + saving.payment, 0);
  const savingsFinesPaid = savings.reduce((total, saving) => total + saving.finePaid, 0);
  const totalLoanIssued = loans.reduce((total, loan) => total + loan.principal, 0);
  const outstandingBalance = loans.reduce((total, loan) => total + loan.remainingPrincipal, 0);
  const loanRepayments = loans.reduce(
    (total, loan) => total + loan.paidPrincipal + loan.renewalPaid + loan.finePaid,
    0,
  );
  const totalCollection = totalSavings + savingsFinesPaid + loanRepayments;
  const totalLoss = lossEntries.reduce((total, entry) => total + entry.amount, 0);
  const chartMonths = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth() - (5 - index), 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    return {
      key,
      month: date.toLocaleDateString("en", { month: "short" }),
      savings: savings
        .filter((saving) => saving.date.slice(0, 7) === key)
        .reduce((total, saving) => total + saving.payment, 0),
      loans: loans
        .filter((loan) => loan.date.slice(0, 7) === key)
        .reduce((total, loan) => total + loan.principal, 0),
      collection: savings
        .filter((saving) => saving.date.slice(0, 7) === key)
        .reduce((total, saving) => total + saving.payment + saving.finePaid, 0) +
        loans
          .filter((loan) => loan.date.slice(0, 7) === key)
          .reduce((total, loan) => total + loan.paidPrincipal + loan.renewalPaid + loan.finePaid, 0),
      profit: profitEntries
        .filter((entry) => entry.date.slice(0, 7) === key)
        .reduce((total, entry) => total + entry.amount, 0),
    };
  });
  const contributors = members
    .map((member) => {
      const memberSavings = savings.filter((saving) => saving.memberId === member.id);
      return {
        name: member.name,
        contributions: memberSavings.length,
        total: memberSavings.reduce((sum, saving) => sum + saving.payment, 0),
      };
    })
    .filter((contributor) => contributor.contributions > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  return (
    <>
      <section className="relative overflow-hidden rounded-2xl bg-brand-dark px-4 py-5 text-left text-white shadow-[0_18px_45px_-24px_rgba(16,63,52,0.8)] sm:rounded-[28px] sm:px-8 sm:py-8">
        <div className="relative z-10 flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-emerald-50">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-bright" />
              <Text as="span" size="xs" weight="medium" className="text-emerald-50">
                Group overview
              </Text>
            </div>
            <Text
              as="h2"
              size="2xl"
              weight="semibold"
              className="max-w-xl !text-white tracking-[-0.04em] sm:text-4xl"
            >
              Welcome back,{" "}
              <Text
                as="span"
                size="2xl"
                weight="semibold"
                className="!text-white !text-inherit !tracking-inherit"
              >
                John Doe
              </Text>
            </Text>
            <Text size="sm" className="mt-3 max-w-lg leading-6 text-emerald-100/75 sm:text-base">
              Keep your community moving forward with a clear view of every contribution and loan.
            </Text>
          </div>

          <div className="flex flex-col items-start gap-4 lg:items-end">
            <div className="flex items-center gap-3 text-lg text-white sm:text-xl">
              <ChartNoAxesCombined className="h-6 w-6 text-white" />
              <Text as="span" size="lg" className="!text-white sm:!text-xl">
                This month's profit: {currentMonthProfit.toLocaleString()}
              </Text>
            </div>
          </div>
        </div>

        <div className="absolute -right-16 -top-28 h-72 w-72 rounded-full border-[30px] border-white/5" />
        <div className="absolute -bottom-36 right-24 h-72 w-72 rounded-full border-[30px] border-brand-bright/10" />
        <div className="absolute bottom-0 left-1/2 h-px w-1/3 bg-white/10" />
      </section>
      <section className="min-h-full py-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
          <DashboardStatCard icon={UsersRound} value={members.length} label="Total members" />
          <DashboardStatCard icon={HandCoins} value={totalCollection.toLocaleString()} label="Total collection" />
          <DashboardStatCard
            icon={ChartNoAxesCombined}
            value={totalProfit.toLocaleString()}
            label="Total profit"
          />
          <DashboardStatCard icon={WalletCards} value={totalSavings.toLocaleString()} label="Total savings" />
          <DashboardStatCard icon={Wallet} value={(totalCollection - totalLoss).toLocaleString()} label="Net collection" />
          <DashboardStatCard
            icon={ReceiptText}
            value={outstandingBalance.toLocaleString()}
            label="Outstanding balance"
            iconContainerClassName="bg-red-50 text-red-700"
          />
          <DashboardStatCard
            icon={Banknote}
            value={totalLoanIssued.toLocaleString()}
            label="Total loan issued"
            iconContainerClassName="bg-red-50 text-red-700"
          />
          <DashboardStatCard
            icon={HandCoins}
            value={loans.filter((loan) => loan.status === "Active").length}
            label="Active Loan"
            iconContainerClassName="bg-red-50 text-red-700"
          />
          <DashboardStatCard
            icon={Landmark}
            value="—"
            label="Investment funds"
            iconContainerClassName="bg-red-50 text-red-700"
          />
          <DashboardStatCard
            icon={TrendingDown}
            value={totalLoss.toLocaleString()}
            label="Loss"
            iconContainerClassName="bg-red-50 text-red-700"
          />
        </div>
        <div className="mt-6 grid items-stretch gap-4 lg:grid-cols-2">
          <ChartBarMultiple data={chartMonths} />
          <ChartPieSavingsLoans
            paid={loans.reduce((total, loan) => total + loan.paidPrincipal, 0)}
            outstanding={outstandingBalance}
            totalIssued={totalLoanIssued}
            activeLoans={loans.filter((loan) => loan.status === "Active").length}
          />
        </div>
        <div className="mt-6 grid items-stretch gap-4 lg:grid-cols-2">
          <DashboardMetricsLineChart data={chartMonths} />
          <TopContributorsCard contributors={contributors} />
        </div>
      </section>
    </>
  );
}

export default Dashboard;
