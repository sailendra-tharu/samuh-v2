import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import Text from "@/components/text";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const chartData = [
  { month: "Jan", collection: 18500, profit: 4200, savings: 12000 },
  { month: "Feb", collection: 22300, profit: 5100, savings: 14800 },
  { month: "Mar", collection: 19800, profit: 4600, savings: 13200 },
  { month: "Apr", collection: 26700, profit: 6300, savings: 17600 },
  { month: "May", collection: 24100, profit: 5700, savings: 15900 },
  { month: "Jun", collection: 31200, profit: 7800, savings: 21100 },
];

const chartConfig = {
  collection: {
    label: "Total collection",
    color: "var(--color-brand-accent)",
  },
  profit: {
    label: "Total profit",
    color: "var(--color-loan-health)",
  },
  savings: {
    label: "Total savings",
    color: "var(--color-red-600)",
  },
} satisfies ChartConfig;

function DashboardMetricsLineChart() {
  return (
    <Card className="h-full gap-0">
      <CardHeader className="pb-2">
        <CardTitle><Text as="span" size="base" weight="medium">Financial overview</Text></CardTitle>
        <CardDescription><Text as="span" size="sm" className="text-muted-foreground">Monthly collection, profit, and savings</Text></CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-4">
        <ChartContainer
          config={chartConfig}
          className="h-[260px] min-h-[260px] w-full aspect-auto"
        >
          <LineChart
            accessibilityLayer
            data={chartData}
            margin={{ left: 12, right: 12, top: 12 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={64}
              tickFormatter={(value: number) => `Rs ${value.toLocaleString()}`}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  indicator="dot"
                  className="min-w-[220px]"
                />
              }
            />
            <Line
              type="monotone"
              dataKey="collection"
              stroke="var(--color-collection)"
              strokeWidth={2.5}
              dot={{ r: 5, fill: "var(--color-collection)", strokeWidth: 0 }}
              activeDot={{ r: 7, fill: "var(--color-collection)" }}
            />
            <Line
              type="monotone"
              dataKey="profit"
              stroke="var(--color-profit)"
              strokeWidth={2.5}
              dot={{ r: 5, fill: "var(--color-profit)", strokeWidth: 0 }}
              activeDot={{ r: 7, fill: "var(--color-profit)" }}
            />
            <Line
              type="monotone"
              dataKey="savings"
              stroke="var(--color-savings)"
              strokeWidth={2.5}
              dot={{ r: 5, fill: "var(--color-savings)", strokeWidth: 0 }}
              activeDot={{ r: 7, fill: "var(--color-savings)" }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

export default DashboardMetricsLineChart;
