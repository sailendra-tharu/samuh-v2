import { BriefcaseBusiness } from "lucide-react";
import { Pie, PieChart } from "recharts";

import Text from "@/components/text";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const chartConfig = {
  paid: {
    label: "Paid principal",
    color: "var(--color-loan-health)",
  },
  outstanding: {
    label: "Outstanding",
    color: "var(--color-loan-health-light)",
  },
} satisfies ChartConfig;

export function ChartPieSavingsLoans({
  paid,
  outstanding,
  totalIssued,
  activeLoans,
}: {
  paid: number;
  outstanding: number;
  totalIssued: number;
  activeLoans: number;
}) {
  const chartData = [
    { name: "paid", value: paid, fill: "var(--color-paid)" },
    { name: "outstanding", value: outstanding, fill: "var(--color-outstanding)" },
  ];
  const collectedPercentage = totalIssued > 0
    ? Math.round((paid / totalIssued) * 100)
    : 0;
  return (
    <Card className="h-full gap-0">
      <CardHeader className="relative pb-2">
        <CardTitle>
          <Text as="span" size="base" weight="medium">
            Loan health
          </Text>
        </CardTitle>
        <CardDescription>
          <Text as="span" size="sm" className="text-muted-foreground">
            Your group’s repayment picture
          </Text>
        </CardDescription>
        <BriefcaseBusiness
          aria-hidden="true"
          className="absolute right-(--card-spacing) top-4 size-5 text-loan-health"
        />
      </CardHeader>

      <CardContent className="pb-2">
        <div className="grid items-center gap-3 sm:grid-cols-[150px_1fr]">
          <div className="relative mx-auto size-[160px]">
            <ChartContainer
              config={chartConfig}
              className="size-[160px] min-h-0 [&_.recharts-surface]:overflow-visible"
            >
              <PieChart>
                <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  startAngle={90}
                  endAngle={-270}
                  innerRadius={58}
                  outerRadius={78}
                  strokeWidth={6}
                  cornerRadius={6}
                  paddingAngle={2}
                />
              </PieChart>
            </ChartContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <Text as="span" size="2xl" weight="semibold" className="text-heading">
                {collectedPercentage}%
              </Text>
              <Text
                as="span"
                size="xs"
                weight="medium"
                className="mt-1 text-[10px] tracking-[0.08em] text-muted-foreground"
              >
                COLLECTED
              </Text>
            </div>
          </div>

          <div className="grid gap-3 text-sm">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <span className="size-2 rounded-full bg-loan-health" />
                <Text as="span" size="sm">
                  Paid principal
                </Text>
              </div>
              <Text
                as="span"
                size="sm"
                weight="semibold"
                className="whitespace-nowrap text-heading"
              >
                Rs {paid.toLocaleString()}
              </Text>
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <span className="size-2 rounded-full bg-loan-health-light"></span>
                <Text as="span" size="sm">
                  Outstanding
                </Text>
              </div>
              <Text
                as="span"
                size="sm"
                weight="semibold"
                className="whitespace-nowrap text-heading"
              >
                Rs {outstanding.toLocaleString()}
              </Text>
            </div>
          </div>
        </div>
      </CardContent>

      <CardFooter className="grid grid-cols-2 gap-4 border-t border-slate-200 bg-white py-4 text-sm">
        <div>
          <Text size="sm" className="text-slate-500">
            Total issued
          </Text>
          <Text size="sm" weight="semibold" className="mt-1 text-heading">
            Rs {totalIssued.toLocaleString()}
          </Text>
        </div>
        <div>
          <Text size="sm" className="text-slate-500">
            Active loans
          </Text>
          <Text size="sm" weight="semibold" className="mt-1 text-heading">
            {activeLoans}
          </Text>
        </div>
      </CardFooter>
    </Card>
  );
}
