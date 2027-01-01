import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import Text from "@/components/text";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

export const description = "Total savings and profit";

type MonthlyData = { key: string; month: string; savings: number; profit: number };

const chartConfig = {
  savings: {
    label: "Savings",
    color: "var(--color-brand-accent)",
  },
  profit: {
    label: "Profit",
    color: "var(--color-red-600)",
  },
} satisfies ChartConfig;

export function ChartBarMultiple({ data }: { data: MonthlyData[] }) {
  return (
    <Card className="h-full gap-0">
      <CardHeader className="pb-2">
        <CardTitle>
          <Text as="span" size="base" weight="medium">
            Savings and Profit
          </Text>
        </CardTitle>
        <CardDescription>
          <Text as="span" size="sm" className="text-muted-foreground">
            Total savings collected and total profit earned
          </Text>
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-4">
        <ChartContainer config={chartConfig} className="h-[260px] min-h-[260px] w-full aspect-auto">
          <BarChart accessibilityLayer data={data}>
            <CartesianGrid vertical={false} />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={72}
              tickFormatter={(value: number) => `Rs ${value.toLocaleString()}`}
            />
            <XAxis
              dataKey="month"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => value.slice(0, 3)}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
            <Bar dataKey="savings" fill="var(--color-brand-accent)" radius={4} />
            <Bar dataKey="profit" fill="var(--color-red-600)" radius={4} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
