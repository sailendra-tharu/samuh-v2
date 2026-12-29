import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import Text from "@/components/text";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

type MonthlyData = {
  key: string;
  month: string;
  collection: number;
  profit: number;
  savings: number;
};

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
    color: "var(--color-blue-600)",
  },
} satisfies ChartConfig;

function DashboardMetricsLineChart({ data }: { data: MonthlyData[] }) {
  return (
    <Card className="h-full gap-0">
      <CardHeader className="pb-2">
        <CardTitle>
          <Text as="span" size="base" weight="medium">
            Financial overview
          </Text>
        </CardTitle>
        <CardDescription>
          <Text as="span" size="sm" className="text-muted-foreground">
            Total collection, profit, and savings
          </Text>
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-4">
        <ChartContainer config={chartConfig} className="h-[260px] min-h-[260px] w-full aspect-auto">
          <LineChart accessibilityLayer data={data} margin={{ left: 12, right: 12, top: 12 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={64}
              tickFormatter={(value: number) => `Rs ${value.toLocaleString()}`}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="dot" className="min-w-[100px]" />}
            />
            <Line
              type="monotone"
              dataKey="collection"
              stroke="var(--color-collection)"
              strokeWidth={2.5}
              dot={data.length === 1 ? { r: 5, fill: "var(--color-collection)", strokeWidth: 0 } : false}
              connectNulls
              activeDot={{ r: 7, fill: "var(--color-collection)" }}
            />
            <Line
              type="monotone"
              dataKey="profit"
              stroke="var(--color-profit)"
              strokeWidth={2.5}
              dot={data.length === 1 ? { r: 5, fill: "var(--color-profit)", strokeWidth: 0 } : false}
              connectNulls
              activeDot={{ r: 7, fill: "var(--color-profit)" }}
            />
            <Line
              type="monotone"
              dataKey="savings"
              stroke="var(--color-savings)"
              strokeWidth={2.5}
              dot={data.length === 1 ? { r: 5, fill: "var(--color-savings)", strokeWidth: 0 } : false}
              connectNulls
              activeDot={{ r: 7, fill: "var(--color-savings)" }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

export default DashboardMetricsLineChart;
