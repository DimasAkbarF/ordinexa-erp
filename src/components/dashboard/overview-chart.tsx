"use client";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const CASHFLOW_PREVIEW = [
  { bulan: "Jun", pendapatan: 420, pengeluaran: 290 },
  { bulan: "Jul", pendapatan: 465, pengeluaran: 310 },
  { bulan: "Agu", pendapatan: 490, pengeluaran: 325 },
  { bulan: "Sep", pendapatan: 530, pengeluaran: 340 },
  { bulan: "Okt", pendapatan: 585, pengeluaran: 360 },
  { bulan: "Nov", pendapatan: 640, pengeluaran: 375 },
];

const chartConfig = {
  pendapatan: {
    label: "Pendapatan (Juta Rp)",
    color: "var(--chart-1)",
  },
  pengeluaran: {
    label: "Pengeluaran (Juta Rp)",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

export function OverviewChart() {
  return (
    <Card className="col-span-1 border-border/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-4">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base font-semibold tracking-tight">Arus Pendapatan vs Pengeluaran</CardTitle>
            <CardDescription className="text-xs">
              Tren pendapatan operasional terhadap total pengeluaran 6 bulan terakhir (dalam Juta IDR)
            </CardDescription>
          </div>
          <div className="hidden items-center gap-4 text-xs text-muted-foreground sm:flex">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-primary" />
              Pendapatan
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-slate-500" />
              Pengeluaran
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-64 w-full">
          <AreaChart data={CASHFLOW_PREVIEW} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
            <defs>
              <linearGradient id="fillPendapatan" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-pendapatan)" stopOpacity={0.28} />
                <stop offset="95%" stopColor="var(--color-pendapatan)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-border" />
            <XAxis dataKey="bulan" tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />
            <YAxis tickLine={false} axisLine={false} tickMargin={8} fontSize={12} width={40} />
            <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
            <Area
              dataKey="pendapatan"
              type="monotone"
              fill="url(#fillPendapatan)"
              stroke="var(--color-pendapatan)"
              strokeWidth={2}
              isAnimationActive={false}
            />
            <Area
              dataKey="pengeluaran"
              type="monotone"
              fill="transparent"
              stroke="var(--color-pengeluaran)"
              strokeWidth={1.75}
              strokeDasharray="4 4"
              isAnimationActive={false}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
