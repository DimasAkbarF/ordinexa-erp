"use client";

import { IconFileSpreadsheet, IconReceiptTax } from "@tabler/icons-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { subMoney } from "@/lib/decimal";
import { formatIDR } from "@/lib/format";

const TAX_TRANSACTIONS = [
  {
    id: "tx-1",
    nsfp: "010.004-26.44100291",
    direction: "OUTPUT" as const,
    partner: "PT Karya Sentosa Abadi",
    date: "20 Nov 2026",
    dpp: "25000000.00",
    taxAmount: "2750000.00",
    reconciled: true,
  },
  {
    id: "tx-2",
    nsfp: "010.002-26.99812014",
    direction: "INPUT" as const,
    partner: "CV Sumber Logistik Makmur",
    date: "18 Nov 2026",
    dpp: "32000000.00",
    taxAmount: "3520000.00",
    reconciled: true,
  },
];

export function TaxWorkspace() {
  const ppnOutput = "64200000";
  const ppnInput = "38900000";
  const ppnNetPayable = subMoney(ppnOutput, ppnInput);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Pajak (PPN & PPh)"
        description="Rekapitulasi Pajak Masukan & Keluaran, referensi Nomor Seri Faktur Pajak (NSFP), dan ekspor siap e-Faktur / Coretax."
        actions={
          <Button
            className="bg-nexora-primary-gradient text-primary-foreground shadow-xs hover:opacity-95"
            onClick={() => toast.success("File CSV rekap e-Faktur siap diunduh.")}
          >
            <IconFileSpreadsheet className="mr-1.5 size-4" stroke={1.75} />
            Ekspor e-Faktur CSV
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">PPN Keluaran (Penjualan)</CardTitle>
            <IconReceiptTax className="size-4 text-primary" stroke={1.75} />
          </CardHeader>
          <CardContent className="text-right font-mono text-xl font-semibold tabular-nums">
            {formatIDR(ppnOutput, { decimals: 0 })}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">PPN Masukan (Pembelian)</CardTitle>
            <IconReceiptTax className="size-4 text-muted-foreground" stroke={1.75} />
          </CardHeader>
          <CardContent className="text-right font-mono text-xl font-semibold tabular-nums">
            {formatIDR(ppnInput, { decimals: 0 })}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">PPN Kurang Bayar (Neto)</CardTitle>
            <IconReceiptTax className="size-4 text-amber-600 dark:text-amber-400" stroke={1.75} />
          </CardHeader>
          <CardContent className="text-right font-mono text-xl font-semibold text-primary tabular-nums">
            {formatIDR(ppnNetPayable, { decimals: 0 })}
          </CardContent>
        </Card>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border/80 bg-card shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead>No. Faktur Pajak (NSFP)</TableHead>
              <TableHead>Jenis</TableHead>
              <TableHead>Lawan Transaksi</TableHead>
              <TableHead>Tanggal</TableHead>
              <TableHead className="text-right">DPP</TableHead>
              <TableHead className="text-right">PPN (11%)</TableHead>
              <TableHead>Rekonsiliasi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {TAX_TRANSACTIONS.map((tx) => (
              <TableRow key={tx.id}>
                <TableCell className="font-mono text-xs font-semibold text-primary">{tx.nsfp}</TableCell>
                <TableCell>
                  <Badge variant="secondary" className="text-xs">
                    {tx.direction === "OUTPUT" ? "Pajak Keluaran" : "Pajak Masukan"}
                  </Badge>
                </TableCell>
                <TableCell className="font-medium">{tx.partner}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">{tx.date}</TableCell>
                <TableCell className="text-right font-mono text-xs tabular-nums">
                  {formatIDR(tx.dpp, { decimals: 0 })}
                </TableCell>
                <TableCell className="text-right font-mono text-xs font-semibold tabular-nums">
                  {formatIDR(tx.taxAmount, { decimals: 0 })}
                </TableCell>
                <TableCell>
                  <StatusBadge status={tx.reconciled ? "APPROVED" : "PENDING_APPROVAL"} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
