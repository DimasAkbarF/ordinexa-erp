"use client";

import { IconDownload, IconFileSpreadsheet, IconFileTypePdf } from "@tabler/icons-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatIDR } from "@/lib/format";

const PRODUCT_PROFITABILITY = [
  { sku: "SKU-KRT-001", name: "Kertas HVS A4 80gr (Rim)", revenue: "184000000", cogs: "116400000", marginPct: "36.74%" },
  { sku: "SKU-TNR-014", name: "Toner Printer LaserJet Black", revenue: "142500000", cogs: "97500000", marginPct: "31.58%" },
  { sku: "SKU-KMS-205", name: "Kardus Packing Double Wall", revenue: "96000000", cogs: "55800000", marginPct: "41.88%" },
];

const SCHEDULED_REPORTS = [
  { name: "Ringkasan Laba Rugi & Kas Mingguan", format: "PDF", schedule: "Setiap Senin, 07:00 WIB", target: "direktur@nusantara.co.id" },
  { name: "Laporan Umur Piutang & Jatuh Tempo", format: "XLSX", schedule: "Setiap Tanggal 1 & 15", target: "keuangan@nusantara.co.id" },
];

export function ReportsWorkspace() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Reporting & Analytics"
        description="Analisis profitabilitas produk & pelanggan, pembuat laporan kustom, penjadwalan otomatis, serta ekspor PDF/XLSX/CSV."
        actions={
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => toast.success("Ekspor XLSX dimulai.")}>
              <IconFileSpreadsheet className="mr-1.5 size-4 text-primary" stroke={1.75} />
              Ekspor XLSX
            </Button>
            <Button
              className="bg-nexora-primary-gradient text-primary-foreground shadow-xs hover:opacity-95"
              onClick={() => toast.success("Laporan PDF eksekutif siap diunduh.")}
            >
              <IconFileTypePdf className="mr-1.5 size-4" stroke={1.75} />
              Ekspor PDF
            </Button>
          </div>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Analisis Profitabilitas per Produk (Nov 2026)</CardTitle>
          <CardDescription>Perbandingan omzet bersih terhadap HPP Moving Weighted Average.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-md border border-border/80">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead>SKU</TableHead>
                  <TableHead>Nama Produk</TableHead>
                  <TableHead className="text-right">Pendapatan</TableHead>
                  <TableHead className="text-right">HPP (MWA)</TableHead>
                  <TableHead className="text-right">Margin Kotor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {PRODUCT_PROFITABILITY.map((row) => (
                  <TableRow key={row.sku}>
                    <TableCell className="font-mono text-xs font-semibold text-primary">{row.sku}</TableCell>
                    <TableCell className="font-medium">{row.name}</TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums">
                      {formatIDR(row.revenue, { decimals: 0 })}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs text-muted-foreground tabular-nums">
                      {formatIDR(row.cogs, { decimals: 0 })}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-semibold text-primary tabular-nums">
                      {row.marginPct}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Penjadwalan Laporan Otomatis</CardTitle>
          <CardDescription>Pengiriman laporan berkala ke manajemen melalui SMTP perusahaan.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-md border border-border/80">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead>Nama Laporan</TableHead>
                  <TableHead>Format</TableHead>
                  <TableHead>Jadwal</TableHead>
                  <TableHead>Penerima</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {SCHEDULED_REPORTS.map((r) => (
                  <TableRow key={r.name}>
                    <TableCell className="font-medium">{r.name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="font-mono text-[10px]">
                        {r.format}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{r.schedule}</TableCell>
                    <TableCell className="font-mono text-xs">{r.target}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs"
                        onClick={() => toast.info(`Menjalankan ${r.name}...`)}
                      >
                        <IconDownload className="mr-1 size-3.5" stroke={1.75} />
                        Jalankan
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
