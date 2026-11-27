import {
  IconArrowDownRight,
  IconArrowRight,
  IconArrowUpRight,
  IconBuildingBank,
  IconFileInvoice,
  IconPackages,
  IconTrendingUp,
} from "@tabler/icons-react";
import Link from "next/link";
import { LazyOverviewChart } from "@/components/dashboard/lazy-overview-chart";
import { PageHeader } from "@/components/shared/page-header";
import { type ErpStatus, StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatIDR } from "@/lib/format";

const KPI_CARDS = [
  {
    title: "Saldo Kas & Bank",
    value: formatIDR("842500000", { decimals: 0 }),
    delta: "+8,4% dibanding bulan lalu",
    positive: true,
    icon: IconBuildingBank,
    href: "/accounting/cash-bank",
  },
  {
    title: "Pendapatan Bulan Ini",
    value: formatIDR("640250000", { decimals: 0 }),
    delta: "+12,1% di atas target",
    positive: true,
    icon: IconTrendingUp,
    href: "/sales",
  },
  {
    title: "Piutang Usaha (AR)",
    value: formatIDR("194800000", { decimals: 0 }),
    delta: "4 faktur mendekati jatuh tempo",
    positive: false,
    icon: IconFileInvoice,
    href: "/accounting/receivables",
  },
  {
    title: "Nilai Persediaan (MWA)",
    value: formatIDR("518900000", { decimals: 0 }),
    delta: "3 SKU di bawah stok minimum",
    positive: false,
    icon: IconPackages,
    href: "/inventory",
  },
];

const RECENT_OPERATIONS: Array<{
  docNo: string;
  summary: string;
  amount: string;
  status: ErpStatus;
  href: string;
}> = [
  {
    docNo: "PO/HQ-JKT/2026/11/00022",
    summary: "Persetujuan Pembelian — PT Mitra Jasa Ekspedisi",
    amount: formatIDR("13080000", { decimals: 0 }),
    status: "PENDING_APPROVAL",
    href: "/approvals",
  },
  {
    docNo: "INV/HQ-JKT/2026/11/00042",
    summary: "Faktur Penjualan — PT Karya Sentosa Abadi",
    amount: formatIDR("27750000", { decimals: 0 }),
    status: "PARTIAL_PAID",
    href: "/sales",
  },
  {
    docNo: "INV/HQ-JKT/2026/10/00038",
    summary: "Faktur Jatuh Tempo — UD Maju Jaya Mandiri",
    amount: formatIDR("16650000", { decimals: 0 }),
    status: "OVERDUE",
    href: "/sales",
  },
  {
    docNo: "JV/HQ-JKT/2026/11/00108",
    summary: "Auto-Journal Penjualan & PPN Keluaran 11%",
    amount: formatIDR("27750000", { decimals: 0 }),
    status: "POSTED",
    href: "/accounting",
  },
  {
    docNo: "SKU-TNR-014",
    summary: "Toner Printer LaserJet — Stok tersisa 8 PCS",
    amount: "Order +32",
    status: "PENDING_APPROVAL",
    href: "/inventory",
  },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="bg-nexora-surface-wash rounded-lg border border-border/80 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <PageHeader
          title="Ringkasan Eksekutif"
          description="Pantau posisi kas, arus pendapatan, piutang usaha, valuasi persediaan, dan antrean persetujuan secara real-time."
          actions={
            <div className="flex items-center gap-2">
              <Button variant="outline" asChild className="h-9 text-xs">
                <Link href="/accounting/statements">Laporan Keuangan</Link>
              </Button>
              <Button
                asChild
                className="bg-nexora-primary-gradient h-9 text-xs text-primary-foreground hover:opacity-95"
              >
                <Link href="/sales">Buat Faktur Penjualan</Link>
              </Button>
            </div>
          }
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPI_CARDS.map((card) => {
          const IconComponent = card.icon;
          return (
            <Link key={card.title} href={card.href} className="group block">
              <Card className="h-full border-border/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors group-hover:border-primary/40">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                  <CardTitle className="text-xs font-medium text-muted-foreground">{card.title}</CardTitle>
                  <div className="flex size-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <IconComponent className="size-4" stroke={1.75} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-right font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                    {card.value}
                  </div>
                  <p className="mt-2 flex items-center justify-end gap-1 text-xs text-muted-foreground">
                    {card.positive ? (
                      <IconArrowUpRight className="size-3.5 text-primary" stroke={2} />
                    ) : (
                      <IconArrowDownRight className="size-3.5 text-amber-600 dark:text-amber-400" stroke={2} />
                    )}
                    <span>{card.delta}</span>
                  </p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-7">
        <LazyOverviewChart />

        <Card className="col-span-1 border-border/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base font-semibold tracking-tight">Aktivitas &amp; Tindak Lanjut</CardTitle>
              <CardDescription className="text-xs">Transaksi terbaru lintas modul operasional</CardDescription>
            </div>
            <Link
              href="/approvals"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Semua
              <IconArrowRight className="size-3.5" stroke={2} />
            </Link>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {RECENT_OPERATIONS.map((item) => (
              <Link
                key={item.docNo}
                href={item.href}
                className="flex items-center justify-between gap-3 rounded-md border border-border/70 px-3 py-2.5 transition-colors hover:border-primary/35 hover:bg-muted/30"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-primary">{item.docNo}</span>
                    <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{item.amount}</span>
                  </div>
                  <div className="truncate text-xs text-muted-foreground">{item.summary}</div>
                </div>
                <StatusBadge status={item.status} className="shrink-0 text-[10px]" />
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
