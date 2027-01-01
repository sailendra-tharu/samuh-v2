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
import { useGetDashboard, useGetDashboardCharts } from "@/hook/dashboard";
import { useGetAllSavings } from "@/hook/savings";

function Dashboard() {
  const { data: summary } = useGetDashboard();
  const { data: chartData = [] } = useGetDashboardCharts(12);
  const { data: allSavings = [] } = useGetAllSavings();
  const totalMembers = summary?.totalMembers ?? 0;
  const totalSavings = summary?.totalSaving ?? 0;
  const totalLoanIssued = summary?.totalLoanIssued ?? 0;
  const outstandingBalance = summary?.remainingLoan ?? 0;
  const paidLoan = summary?.paidLoan ?? 0;
  const activeLoans = summary?.activeLoan ?? 0;
  const totalProfit = summary?.totalProfit ?? 0;
  const investmentFunds = summary?.investmentFunds ?? 0;
  const totalLoss = summary?.totalLoss ?? 0;
  const today = new Date();
  const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
  const currentMonthProfit = chartData.find((entry) => entry.month === currentMonth)?.profit ?? 0;
  const totalCollection = totalProfit + totalSavings;
  const chartMonths = chartData.map((entry) => {
    const [yearText, monthText] = entry.month.split("-");
    const year = Number(yearText);
    const monthNumber = Number(monthText);
    const monthDate =
      Number.isFinite(year) && Number.isFinite(monthNumber)
        ? new Date(year, monthNumber - 1, 1)
        : null;

    return {
      key: entry.month,
      month: monthDate
        ? monthDate.toLocaleDateString("en-US", { month: "short" })
        : entry.month,
      savings: entry.saving,
      loans: 0,
      collection: entry.totalCollection,
      profit: entry.profit,
    };
  });

  const topContributors = Array.from(
    allSavings.reduce((rankings, saving) => {
      const name = saving.member?.trim();
      const payment = Number(saving.payment) || 0;
      if (!name || payment <= 0) return rankings;

      const memberKey = saving.memberId ?? name;
      const current = rankings.get(memberKey) ?? {
        name,
        contributions: 0,
        total: 0,
      };

      rankings.set(memberKey, {
        name,
        contributions: current.contributions + 1,
        total: current.total + payment,
      });
      return rankings;
    }, new Map<number | string, { name: string; contributions: number; total: number }>()).values(),
  )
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
          <DashboardStatCard icon={UsersRound} value={totalMembers.toLocaleString()} label="Total members" />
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
            value={activeLoans.toLocaleString()}
            label="Active Loan"
            iconContainerClassName="bg-red-50 text-red-700"
          />
          <DashboardStatCard
            icon={Landmark}
            value={investmentFunds.toLocaleString()}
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
          <ChartPieSavingsLoans
            paid={paidLoan}
            outstanding={outstandingBalance}
            totalIssued={totalLoanIssued}
            activeLoans={activeLoans}
          />
          <ChartBarMultiple data={chartMonths} />
        </div>
        <div className="mt-6 grid items-stretch gap-4 lg:grid-cols-2">
          <DashboardMetricsLineChart data={chartMonths} />
          <TopContributorsCard contributors={topContributors} />
        </div>
      </section>
    </>
  );
}

export default Dashboard;
