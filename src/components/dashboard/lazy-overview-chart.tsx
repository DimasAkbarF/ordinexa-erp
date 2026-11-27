"use client";

import dynamic from "next/dynamic";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const OverviewChartInner = dynamic(() => import("./overview-chart").then((m) => m.OverviewChart), {
  ssr: false,
  loading: () => (
    <Card className="col-span-1 border-border/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-4">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold tracking-tight">Arus Pendapatan vs Pengeluaran</CardTitle>
        <CardDescription className="text-xs">Memuat grafik performa keuangan...</CardDescription>
      </CardHeader>
      <CardContent>
        <Skeleton className="h-64 w-full rounded-md" />
      </CardContent>
    </Card>
  ),
});

export function LazyOverviewChart() {
  return <OverviewChartInner />;
}
