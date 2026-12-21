import { ChevronRight, UsersRound } from "lucide-react";
import { Link } from "react-router";

import Text from "@/components/text";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const contributors = [
  {
    name: "Arbind Prasad Adhikari",
    contributions: 14,
    amount: "Rs 35,000",
    initials: "AR",
    tone: "amber",
  },
  { name: "Amit Das Tharu", contributions: 14, amount: "Rs 35,000", initials: "AM", tone: "mint" },
  {
    name: "Sailendra Das Tharu",
    contributions: 14,
    amount: "Rs 35,000",
    initials: "SA",
    tone: "mint",
  },
  { name: "Shreekani Devi", contributions: 14, amount: "Rs 35,000", initials: "SH", tone: "mint" },
  {
    name: "Ramesh Chaudhary",
    contributions: 14,
    amount: "Rs 34,000",
    initials: "RA",
    tone: "mint",
  },
] as const;

function TopContributorsCard() {
  return (
    <Card className="h-full gap-0 rounded-2xl border border-slate-200 bg-white py-0 antialiased shadow-[0_4px_16px_rgba(15,23,42,0.04)]">
      <CardHeader className="grid grid-cols-[1fr_auto] items-start px-5 pt-5 pb-3 text-left sm:px-6 sm:pt-6">
        <div className="min-w-0">
          <CardTitle className="text-base font-semibold leading-5 text-slate-900">
            <Text as="span" size="base" weight="medium" className="leading-5 text-slate-900">
              Top contributors
            </Text>
          </CardTitle>
          <Text size="sm" className="mt-1 text-left leading-5 text-slate-500">
            Members with the highest savings
          </Text>
        </div>
        <UsersRound aria-hidden="true" className="mt-0.5 size-5 text-slate-300" />
      </CardHeader>

      <CardContent className="px-5 pb-4 sm:px-6">
        <ul className="divide-y divide-slate-100">
          {contributors.map((contributor) => (
            <li key={contributor.name} className="flex min-w-0 items-center gap-3 py-3">
              <span
                className={`grid size-9 shrink-0 place-items-center rounded-xl text-xs font-semibold ${
                  contributor.tone === "amber"
                    ? "bg-amber-100 text-amber-700"
                    : "bg-emerald-100 text-emerald-700"
                }`}
              >
                <Text as="span" size="xs" weight="semibold" className="text-inherit">
                  {contributor.initials}
                </Text>
              </span>
              <div className="min-w-0 flex-1 text-left">
                <Text
                  size="sm"
                  weight="medium"
                  className="truncate text-left leading-5 text-slate-800"
                >
                  {contributor.name}
                </Text>
                <Text size="xs" className="mt-0.5 text-left leading-4 text-slate-500">
                  {contributor.contributions} contributions
                </Text>
              </div>
              <Text
                size="sm"
                weight="semibold"
                className="shrink-0 whitespace-nowrap text-right text-emerald-700"
              >
                {contributor.amount}
              </Text>
            </li>
          ))}
        </ul>

        <Link
          to="/members"
          className="mt-1 flex min-h-11 items-center justify-between border-t border-slate-100 pt-2 text-left text-sm font-semibold text-emerald-700 transition-colors hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          <Text as="span" size="sm" weight="semibold" className="text-emerald-700">
            View all members
          </Text>
          <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      </CardContent>
    </Card>
  );
}

export default TopContributorsCard;
