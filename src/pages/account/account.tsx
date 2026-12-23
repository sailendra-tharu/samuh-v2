import { useMemo, useState, type FormEvent } from "react";
import { AtSign, BadgeCheck, CircleUserRound, Save, ShieldCheck, TrendingUp, Wallet } from "lucide-react";

import { Button } from "@/components/button";
import DashboardStatCard from "@/components/dashboardStatCard";
import Text from "@/components/text";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/use-toast";
import { useAuth } from "@/provider/useAuth";
import { readLossEntries, readProfitEntries } from "@/data/profitEntries";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-NP", { maximumFractionDigits: 2 }).format(value);
}

function AccountPage() {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();
  const email = typeof user?.email === "string" ? user.email : "";
  const name = typeof user?.name === "string" ? user.name : "";
  const [displayName, setDisplayName] = useState(name);
  const [accountEmail, setAccountEmail] = useState(email);
  const selectedYear = new Date().getFullYear();
  const profitEntries = useMemo(() => readProfitEntries(), []);
  const lossEntries = useMemo(() => readLossEntries(), []);

  const annualProfit = profitEntries
    .filter((entry) => Number(entry.date.slice(0, 4)) === selectedYear)
    .reduce((total, entry) => total + entry.amount, 0);
  const annualLoss = lossEntries
    .filter((entry) => Number(entry.date.slice(0, 4)) === selectedYear)
    .reduce((total, entry) => total + entry.amount, 0);
  const annualNetProfit = Math.max(0, annualProfit - annualLoss);
  const currentMonth = new Date().toISOString().slice(0, 7);
  const monthlyProfit = profitEntries
    .filter((entry) => entry.date.startsWith(currentMonth))
    .reduce((total, entry) => total + entry.amount, 0);
  const monthlyLoss = lossEntries
    .filter((entry) => entry.date.startsWith(currentMonth))
    .reduce((total, entry) => total + entry.amount, 0);
  const monthlyNetProfit = monthlyProfit - monthlyLoss;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateUser({ ...user, name: displayName.trim(), email: accountEmail.trim() });
    showToast("Account profile updated.");
  };

  const accountLabel = displayName.trim() || accountEmail.split("@")[0] || "Admin";

  return (
    <section className="mx-auto w-full space-y-6 text-left" aria-label="Account">
        <div className="grid gap-4 sm:grid-cols-2">
          <DashboardStatCard
            icon={TrendingUp}
            value={`Rs. ${formatCurrency(annualNetProfit)}`}
            label="Total profit"
            iconContainerClassName="bg-emerald-100 text-emerald-700"
          />
          <DashboardStatCard
            icon={Wallet}
            value={`Rs. ${formatCurrency(monthlyNetProfit)}`}
            label="Monthly profit"
            iconContainerClassName="bg-sky-100 text-sky-700"
          />
        </div>

      <Card className="overflow-hidden rounded-2xl border border-slate-200 bg-white !p-0 shadow-sm">
        <div className="flex items-center gap-4 bg-gradient-to-r from-emerald-700 to-emerald-600 px-6 py-7 text-white sm:px-8">
          <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-white/15 text-2xl font-bold ring-1 ring-white/20">
            {accountLabel.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0">
            <Text as="h3" size="xl" weight="semibold" className="truncate !text-white">
              {accountLabel}
            </Text>
            <Text className="mt-1 truncate !text-emerald-50/85">
              {accountEmail || "No email added"}
            </Text>
          </div>
          <BadgeCheck className="ml-auto hidden size-7 shrink-0 text-emerald-100 sm:block" aria-hidden="true" />
        </div>

        <CardHeader className="px-6 pt-6 sm:px-8">
          <CardTitle>Personal information</CardTitle>
          <CardDescription>Update the name and email shown for this account.</CardDescription>
        </CardHeader>
        <CardContent className="px-6 pb-7 sm:px-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <label className="block space-y-2 text-sm font-medium text-slate-700">
              <span className="inline-flex items-center gap-2"><CircleUserRound size={16} /> Display name</span>
              <Input
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="Enter your name"
                autoComplete="name"
              />
            </label>
            <label className="block space-y-2 text-sm font-medium text-slate-700">
              <span className="inline-flex items-center gap-2"><AtSign size={16} /> Email address</span>
              <Input
                type="email"
                value={accountEmail}
                onChange={(event) => setAccountEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </label>
            <div className="flex justify-end border-t border-slate-100 pt-4">
              <Button type="submit" className="gap-2 !bg-emerald-600 text-white hover:!bg-emerald-700">
                <Save size={16} aria-hidden="true" /> Save profile
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </section>
  );
}

export default AccountPage;
