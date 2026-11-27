"use client";

import {
  IconBook2,
  IconBuildingBank,
  IconBuildingFactory2,
  IconCheck,
  IconLock,
  IconLockOpen,
  IconPlus,
  IconReportMoney,
} from "@tabler/icons-react";
import * as React from "react";
import { toast } from "sonner";
import { CurrencyInput } from "@/components/shared/currency-input";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatIDR } from "@/lib/format";
import {
  type AccountingPeriodStatus,
  calculateMonthlyDepreciation,
  isBalanceSheetBalanced,
  validateJournalForPosting,
} from "@/modules/accounting/engine";

export type AccountingTab = "journals" | "coa" | "statements" | "assets" | "cashbank" | "arap";

const DEFAULT_COA = [
  { code: "1-1000", name: "Kas Kecil & Kas Tunai", type: "ASSET", normal: "DEBIT", balance: "42500000" },
  { code: "1-1100", name: "Bank BCA & Mandiri", type: "ASSET", normal: "DEBIT", balance: "800000000" },
  { code: "1-1200", name: "Piutang Usaha (AR)", type: "ASSET", normal: "DEBIT", balance: "194800000" },
  { code: "1-1300", name: "Persediaan Barang Dagang", type: "ASSET", normal: "DEBIT", balance: "518900000" },
  { code: "1-2100", name: "Aset Tetap (Neto)", type: "ASSET", normal: "DEBIT", balance: "343800000" },
  { code: "2-1100", name: "Utang Usaha (AP)", type: "LIABILITY", normal: "CREDIT", balance: "185000000" },
  { code: "2-1200", name: "PPN Keluaran", type: "LIABILITY", normal: "CREDIT", balance: "64200000" },
  { code: "3-1000", name: "Modal Disetor", type: "EQUITY", normal: "CREDIT", balance: "1200000000" },
  { code: "3-2000", name: "Laba Ditahan & Tahun Berjalan", type: "EQUITY", normal: "CREDIT", balance: "450800000" },
  { code: "4-1000", name: "Pendapatan Penjualan", type: "REVENUE", normal: "CREDIT", balance: "640250000" },
  { code: "5-1000", name: "Harga Pokok Penjualan (HPP)", type: "COGS", normal: "DEBIT", balance: "312000000" },
  { code: "6-1000", name: "Beban Gaji, Operasional & Penyusutan", type: "EXPENSE", normal: "DEBIT", balance: "148500000" },
];

const INITIAL_JOURNALS = [
  {
    id: "jv-1",
    journalNo: "JV/HQ-JKT/2026/11/00108",
    date: "28 Nov 2026",
    source: "AUTO · Sales Invoice",
    description: "Posting Faktur INV/HQ-JKT/2026/11/00042 (PPN 11%)",
    debit: "27750000.00",
    credit: "27750000.00",
    status: "POSTED" as const,
  },
  {
    id: "jv-2",
    journalNo: "JV/HQ-JKT/2026/11/00107",
    date: "27 Nov 2026",
    source: "AUTO · Penyusutan Aset",
    description: "Penyusutan Bulanan Aset Tetap Periode Nov 2026",
    debit: "6250000.00",
    credit: "6250000.00",
    status: "POSTED" as const,
  },
];

const FIXED_ASSETS = [
  {
    code: "AST-001",
    name: "Kendaraan Operasional Box (2 Unit)",
    method: "STRAIGHT_LINE" as const,
    cost: "280000000",
    salvage: "40000000",
    lifeMonths: 60,
    accumulated: "48000000",
  },
  {
    code: "AST-002",
    name: "Server & Perangkat IT Kantor Pusat",
    method: "DECLINING_BALANCE" as const,
    cost: "96000000",
    salvage: "6000000",
    lifeMonths: 48,
    accumulated: "24000000",
  },
];

const AR_AP_AGING = [
  { partner: "PT Karya Sentosa Abadi", type: "Piutang (AR)", d0_30: "17750000", d31_60: "0", d61_90: "0", gt90: "0" },
  { partner: "UD Maju Jaya Mandiri", type: "Piutang (AR)", d0_30: "0", d31_60: "16650000", d61_90: "0", gt90: "0" },
  { partner: "CV Sumber Logistik Makmur", type: "Utang (AP)", d0_30: "35520000", d31_60: "0", d61_90: "0", gt90: "0" },
];

export function AccountingWorkspace({ initialTab = "journals" }: { initialTab?: AccountingTab }) {
  const [periodStatus, setPeriodStatus] = React.useState<AccountingPeriodStatus>("OPEN");
  const [journals, setJournals] = React.useState(INITIAL_JOURNALS);
  const [sheetOpen, setSheetOpen] = React.useState(false);

  const [memo, setMemo] = React.useState("");
  const [debitAmt, setDebitAmt] = React.useState("5000000");
  const [creditAmt, setCreditAmt] = React.useState("5000000");

  const totalAssets = "1900000000";
  const totalLiabilities = "249200000";
  const totalEquity = "1650800000";
  const balanced = isBalanceSheetBalanced(totalAssets, totalLiabilities, totalEquity);

  const handlePostManualJournal = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const summary = validateJournalForPosting({
        periodStatus,
        lines: [
          { coaCode: "6-2000", coaName: "Beban Operasional", debit: debitAmt || "0", credit: "0" },
          { coaCode: "1-1100", coaName: "Bank BCA", debit: "0", credit: creditAmt || "0" },
        ],
      });
      const seq = String(109 + journals.length - INITIAL_JOURNALS.length).padStart(5, "0");
      setJournals((prev) => [
        {
          id: `jv-${prev.length + 1}`,
          journalNo: `JV/HQ-JKT/2026/11/${seq}`,
          date: "28 Nov 2026",
          source: "MANUAL",
          description: memo.trim() || "Jurnal Penyesuaian Manual",
          debit: summary.totalDebit,
          credit: summary.totalCredit,
          status: "POSTED",
        },
        ...prev,
      ]);
      setMemo("");
      setSheetOpen(false);
      toast.success(`Jurnal diposting seimbang (${formatIDR(summary.totalDebit)}).`);
    } catch (err) {
      const code = err instanceof Error ? err.message : "";
      if (code === "PERIOD_LOCKED") {
        toast.error("Periode akuntansi Nov 2026 sedang DIKUNCI. Buka kunci periode terlebih dahulu.");
      } else if (code === "UNBALANCED_JOURNAL") {
        toast.error("Jurnal tidak seimbang: Total Debit wajib sama persis dengan Total Kredit.");
      } else {
        toast.error(code || "Gagal memposting jurnal.");
      }
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Akuntansi & Keuangan (Double-Entry)"
        description="Bagan Akun SAK EMKM, jurnal otomatis & manual, kunci periode, rekonsiliasi kas/bank, aging AR/AP, laporan keuangan, dan penyusutan aset tetap."
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => {
                const next = periodStatus === "OPEN" ? "LOCKED" : "OPEN";
                setPeriodStatus(next);
                toast.info(next === "LOCKED" ? "Periode Nov 2026 dikunci (Period Lock aktif)." : "Periode Nov 2026 dibuka.");
              }}
            >
              {periodStatus === "OPEN" ? (
                <>
                  <IconLockOpen className="mr-1.5 size-4 text-primary" stroke={1.75} />
                  Periode: OPEN
                </>
              ) : (
                <>
                  <IconLock className="mr-1.5 size-4 text-destructive" stroke={1.75} />
                  Periode: LOCKED
                </>
              )}
            </Button>

            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <SheetTrigger asChild>
                <Button className="bg-nexora-primary-gradient text-primary-foreground shadow-xs hover:opacity-95">
                  <IconPlus className="mr-1.5 size-4" stroke={2} />
                  Jurnal Manual
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Posting Jurnal Umum Manual</SheetTitle>
                  <SheetDescription>
                    Sistem menolak jurnal jika periode terkunci atau SUM(Debit) ≠ SUM(Kredit).
                  </SheetDescription>
                </SheetHeader>
                <form onSubmit={handlePostManualJournal} className="mt-6 space-y-4 px-1">
                  <div className="space-y-2">
                    <Label htmlFor="jvMemo">Keterangan Jurnal</Label>
                    <Input
                      id="jvMemo"
                      placeholder="Biaya listrik & internet kantor Nov 2026"
                      value={memo}
                      onChange={(e) => setMemo(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="jvDebit">Debit (6-2000 Beban Operasional)</Label>
                    <CurrencyInput id="jvDebit" value={debitAmt} onValueChange={setDebitAmt} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="jvCredit">Kredit (1-1100 Bank BCA)</Label>
                    <CurrencyInput id="jvCredit" value={creditAmt} onValueChange={setCreditAmt} />
                  </div>
                  <SheetFooter className="pt-4">
                    <Button type="submit" className="bg-nexora-primary-gradient w-full text-primary-foreground">
                      Posting Jurnal
                    </Button>
                  </SheetFooter>
                </form>
              </SheetContent>
            </Sheet>
          </div>
        }
      />

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Total Aset</CardTitle>
            <IconBuildingBank className="size-4 text-primary" stroke={1.75} />
          </CardHeader>
          <CardContent className="text-right font-mono text-xl font-semibold tabular-nums">
            {formatIDR(totalAssets, { decimals: 0 })}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Total Liabilitas</CardTitle>
            <IconBook2 className="size-4 text-muted-foreground" stroke={1.75} />
          </CardHeader>
          <CardContent className="text-right font-mono text-xl font-semibold tabular-nums">
            {formatIDR(totalLiabilities, { decimals: 0 })}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Total Ekuitas</CardTitle>
            <IconReportMoney className="size-4 text-primary" stroke={1.75} />
          </CardHeader>
          <CardContent className="text-right font-mono text-xl font-semibold tabular-nums">
            {formatIDR(totalEquity, { decimals: 0 })}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Integritas Neraca</CardTitle>
            <IconBuildingFactory2 className="size-4 text-primary" stroke={1.75} />
          </CardHeader>
          <CardContent className="flex items-center justify-end">
            <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">
              <IconCheck className="mr-1 size-3.5" stroke={2} />
              {balanced ? "Seimbang (A = L + E)" : "Tidak Seimbang"}
            </Badge>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue={initialTab} className="space-y-4">
        <TabsList className="flex-wrap">
          <TabsTrigger value="journals">Jurnal &amp; Buku Besar</TabsTrigger>
          <TabsTrigger value="coa">Bagan Akun (COA)</TabsTrigger>
          <TabsTrigger value="statements">Laporan Keuangan</TabsTrigger>
          <TabsTrigger value="arap">Umur Piutang &amp; Utang</TabsTrigger>
          <TabsTrigger value="cashbank">Kas &amp; Bank</TabsTrigger>
          <TabsTrigger value="assets">Aset Tetap &amp; Penyusutan</TabsTrigger>
        </TabsList>

        <TabsContent value="journals">
          <div className="overflow-x-auto rounded-lg border border-border/80 bg-card shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead>No. Jurnal</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Keterangan &amp; Sumber</TableHead>
                  <TableHead className="text-right">Debit</TableHead>
                  <TableHead className="text-right">Kredit</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {journals.map((jv) => (
                  <TableRow key={jv.id}>
                    <TableCell className="font-mono text-xs font-semibold text-primary">{jv.journalNo}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{jv.date}</TableCell>
                    <TableCell>
                      <div className="font-medium">{jv.description}</div>
                      <div className="font-mono text-[11px] text-muted-foreground">{jv.source}</div>
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums">
                      {formatIDR(jv.debit, { decimals: 0 })}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums">
                      {formatIDR(jv.credit, { decimals: 0 })}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={jv.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="coa">
          <div className="overflow-x-auto rounded-lg border border-border/80 bg-card shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead>Kode Akun</TableHead>
                  <TableHead>Nama Akun (SAK EMKM)</TableHead>
                  <TableHead>Tipe</TableHead>
                  <TableHead>Saldo Normal</TableHead>
                  <TableHead className="text-right">Saldo Berjalan</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {DEFAULT_COA.map((acc) => (
                  <TableRow key={acc.code}>
                    <TableCell className="font-mono text-xs font-semibold text-primary">{acc.code}</TableCell>
                    <TableCell className="font-medium">{acc.name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="font-mono text-[10px]">
                        {acc.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{acc.normal}</TableCell>
                    <TableCell className="text-right font-mono text-xs font-semibold tabular-nums">
                      {formatIDR(acc.balance, { decimals: 0 })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="statements" className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Laporan Laba Rugi (Nov 2026)</CardTitle>
              <CardDescription>Standar SAK EMKM — Konsolidasi Cabang</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between py-1">
                <span>Pendapatan Penjualan</span>
                <span className="font-mono tabular-nums">{formatIDR("640250000", { decimals: 0 })}</span>
              </div>
              <div className="flex justify-between py-1 text-destructive">
                <span>Harga Pokok Penjualan (HPP)</span>
                <span className="font-mono tabular-nums">{formatIDR("-312000000", { accounting: true, decimals: 0 })}</span>
              </div>
              <div className="flex justify-between border-y border-border py-1.5 font-semibold">
                <span>Laba Kotor</span>
                <span className="font-mono tabular-nums">{formatIDR("328250000", { decimals: 0 })}</span>
              </div>
              <div className="flex justify-between py-1 text-destructive">
                <span>Beban Gaji, Operasional &amp; Penyusutan</span>
                <span className="font-mono tabular-nums">{formatIDR("-148500000", { accounting: true, decimals: 0 })}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-2 font-semibold text-primary">
                <span>Laba Bersih Sebelum Pajak</span>
                <span className="font-mono tabular-nums">{formatIDR("179750000", { decimals: 0 })}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Neraca / Posisi Keuangan</CardTitle>
              <CardDescription>Per 28 Nov 2026 — Terverifikasi Seimbang</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between py-1">
                <span>Aset Lancar (Kas, Bank, Piutang, Persediaan)</span>
                <span className="font-mono tabular-nums">{formatIDR("1556200000", { decimals: 0 })}</span>
              </div>
              <div className="flex justify-between py-1">
                <span>Aset Tetap (Neto setelah Akum. Penyusutan)</span>
                <span className="font-mono tabular-nums">{formatIDR("343800000", { decimals: 0 })}</span>
              </div>
              <div className="flex justify-between border-y border-border py-1.5 font-semibold text-primary">
                <span>Total Aset</span>
                <span className="font-mono tabular-nums">{formatIDR(totalAssets, { decimals: 0 })}</span>
              </div>
              <div className="flex justify-between py-1">
                <span>Total Liabilitas (Utang Usaha &amp; Pajak)</span>
                <span className="font-mono tabular-nums">{formatIDR(totalLiabilities, { decimals: 0 })}</span>
              </div>
              <div className="flex justify-between py-1">
                <span>Total Ekuitas (Modal &amp; Laba Ditahan)</span>
                <span className="font-mono tabular-nums">{formatIDR(totalEquity, { decimals: 0 })}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-2 font-semibold">
                <span>Total Liabilitas + Ekuitas</span>
                <span className="font-mono tabular-nums">{formatIDR("1900000000", { decimals: 0 })}</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="arap">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Analisis Umur Piutang &amp; Utang (Aging)</CardTitle>
              <CardDescription>Pengelompokan 0–30, 31–60, 61–90, dan &gt;90 hari.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-md border border-border/80">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead>Relasi</TableHead>
                      <TableHead>Jenis</TableHead>
                      <TableHead className="text-right">0–30 Hari</TableHead>
                      <TableHead className="text-right">31–60 Hari</TableHead>
                      <TableHead className="text-right">61–90 Hari</TableHead>
                      <TableHead className="text-right">&gt;90 Hari</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {AR_AP_AGING.map((r) => (
                      <TableRow key={r.partner}>
                        <TableCell className="font-medium">{r.partner}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{r.type}</TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums">
                          {formatIDR(r.d0_30, { decimals: 0 })}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs text-amber-700 dark:text-amber-400 tabular-nums">
                          {formatIDR(r.d31_60, { decimals: 0 })}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums">
                          {formatIDR(r.d61_90, { decimals: 0 })}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums">
                          {formatIDR(r.gt90, { decimals: 0 })}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cashbank">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Kas, Rekening Bank &amp; Rekonsiliasi</CardTitle>
              <CardDescription>Mendukung impor mutasi BCA, Mandiri, BRI, dan format MT940.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="rounded-md border border-border p-4">
                <div className="text-xs font-medium text-muted-foreground">Bank Central Asia (BCA) — 5420-8891-0021</div>
                <div className="mt-2 text-right font-mono text-2xl font-semibold text-primary tabular-nums">
                  {formatIDR("540000000", { decimals: 0 })}
                </div>
                <div className="mt-2 text-xs text-muted-foreground">Status rekonsiliasi: 100% cocok per 28 Nov 2026</div>
              </div>
              <div className="rounded-md border border-border p-4">
                <div className="text-xs font-medium text-muted-foreground">Bank Mandiri — 124-00-0988712-4</div>
                <div className="mt-2 text-right font-mono text-2xl font-semibold text-primary tabular-nums">
                  {formatIDR("260000000", { decimals: 0 })}
                </div>
                <div className="mt-2 text-xs text-muted-foreground">Status rekonsiliasi: 2 mutasi menunggu pencocokan</div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="assets">
          <div className="overflow-x-auto rounded-lg border border-border/80 bg-card shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead>Kode</TableHead>
                  <TableHead>Nama Aset Tetap</TableHead>
                  <TableHead>Metode</TableHead>
                  <TableHead className="text-right">Nilai Perolehan</TableHead>
                  <TableHead className="text-right">Penyusutan / Bln</TableHead>
                  <TableHead className="text-right">Nilai Buku Setelah</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {FIXED_ASSETS.map((a) => {
                  const dep = calculateMonthlyDepreciation({
                    acquisitionCost: a.cost,
                    salvageValue: a.salvage,
                    usefulLifeMonths: a.lifeMonths,
                    accumulatedDepreciation: a.accumulated,
                    method: a.method,
                  });
                  return (
                    <TableRow key={a.code}>
                      <TableCell className="font-mono text-xs font-semibold text-primary">{a.code}</TableCell>
                      <TableCell className="font-medium">{a.name}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="font-mono text-[10px]">
                          {a.method === "STRAIGHT_LINE" ? "Garis Lurus" : "Saldo Menurun"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums">
                        {formatIDR(a.cost, { decimals: 0 })}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-destructive tabular-nums">
                        {formatIDR(dep.monthlyExpense, { decimals: 0 })}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-semibold tabular-nums">
                        {formatIDR(dep.bookValueAfter, { decimals: 0 })}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
