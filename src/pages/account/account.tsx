import { useState, type FormEvent } from "react";
import { AtSign, BadgeCheck, CircleUserRound, Save, ShieldCheck } from "lucide-react";

import { Button } from "@/components/button";
import Text from "@/components/text";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/use-toast";
import { useAuth } from "@/provider/useAuth";

function AccountPage() {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();
  const email = typeof user?.email === "string" ? user.email : "";
  const name = typeof user?.name === "string" ? user.name : "";
  const [displayName, setDisplayName] = useState(name);
  const [accountEmail, setAccountEmail] = useState(email);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateUser({ ...user, name: displayName.trim(), email: accountEmail.trim() });
    showToast("Account profile updated.");
  };

  const accountLabel = displayName.trim() || accountEmail.split("@")[0] || "Admin";

  return (
    <section className="mx-auto w-full max-w-4xl space-y-6 text-left" aria-label="Account">
      <div>
        <Text as="h2" size="2xl" weight="bold" className="text-heading">
          Account settings
        </Text>
        <Text className="mt-1 text-slate-500">
          Manage your profile information and review your sign-in details.
        </Text>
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
                required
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
                required
              />
            </label>
            <div className="flex flex-col gap-3 rounded-xl border border-emerald-100 bg-emerald-50/70 p-4 text-sm text-emerald-900 sm:flex-row sm:items-center">
              <ShieldCheck className="size-5 shrink-0" aria-hidden="true" />
              <p>Password and authentication are managed by the sign-in provider. This page does not change your password.</p>
            </div>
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
