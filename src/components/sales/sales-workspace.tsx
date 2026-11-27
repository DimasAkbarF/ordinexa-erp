"use client";

import {
  IconAlertCircle,
  IconCash,
  IconFileInvoice,
  IconPlus,
  IconReceipt2,
  IconUsers,
} from "@tabler/icons-react";
import * as React from "react";
import { toast } from "sonner";
import { CurrencyInput } from "@/components/shared/currency-input";
import { PageHeader } from "@/components/shared/page-header";
import { type ErpStatus, StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
import { subMoney, sumMoney } from "@/lib/decimal";
import { formatIDR } from "@/lib/format";
import {
  allocatePaymentToInvoices,
  calculateDocumentTotals,
  calculateSalesCommission,
} from "@/modules/commercial/calculator";

interface SalesInvoiceRow {
  id: string;
  invoiceNo: string;
  customerName: string;
  salesperson: string;
  invoiceDate: string;
  dueDate: string;
  totalAmount: string;
  paidAmount: string;
  status: ErpStatus;
}

const INITIAL_INVOICES: SalesInvoiceRow[] = [
  {
    id: "inv-1",
    invoiceNo: "INV/HQ-JKT/2026/11/00041",
    customerName: "PT Karya Sentosa Abadi",
    salesperson: "Rizky Hidayat",
    invoiceDate: "12 Nov 2026",
    dueDate: "12 Des 2026",
    totalAmount: "44400000.00",
    paidAmount: "44400000.00",
    status: "PAID",
  },
  {
    id: "inv-2",
    invoiceNo: "INV/HQ-JKT/2026/11/00042",
    customerName: "PT Karya Sentosa Abadi",
    salesperson: "Rizky Hidayat",
    invoiceDate: "20 Nov 2026",
    dueDate: "20 Des 2026",
    totalAmount: "27750000.00",
    paidAmount: "10000000.00",
    status: "PARTIAL_PAID",
  },
  {
    id: "inv-3",
    invoiceNo: "INV/HQ-JKT/2026/10/00038",
    customerName: "UD Maju Jaya Mandiri",
    salesperson: "Nadia Putri",
    invoiceDate: "15 Okt 2026",
    dueDate: "14 Nov 2026",
    totalAmount: "16650000.00",
    paidAmount: "0.00",
    status: "OVERDUE",
  },
];

const PIPELINE_ORDERS = [
  {
    id: "so-1",
    docNo: "SO/HQ-JKT/2026/11/00019",
    stage: "Sales Order",
    customer: "PT Karya Sentosa Abadi",
    total: "38850000.00",
    status: "APPROVED" as const,
  },
  {
    id: "qt-1",
    docNo: "QT/HQ-JKT/2026/11/00027",
    stage: "Quotation",
    customer: "PT Prima Retail Nusantara",
    total: "66600000.00",
    status: "PENDING_APPROVAL" as const,
  },
];

const SALESPERSONS = [
  { name: "Rizky Hidayat", target: "150000000", realized: "118500000", ratePct: "2.5" },
  { name: "Nadia Putri", target: "100000000", realized: "82000000", ratePct: "2.0" },
];

export function SalesWorkspace() {
  const [invoices, setInvoices] = React.useState<SalesInvoiceRow[]>(INITIAL_INVOICES);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [payOpen, setPayOpen] = React.useState(false);

  // Create invoice live calculator state
  const [customer, setCustomer] = React.useState("PT Karya Sentosa Abadi");
  const [qty, setQty] = React.useState("100");
  const [unitPrice, setUnitPrice] = React.useState("55000");
  const [discPct, setDiscPct] = React.useState("5");
  const [ppnPct, setPpnPct] = React.useState("11");

  // Partial payment allocation state
  const [paymentAmount, setPaymentAmount] = React.useState("15000000");

  const previewCalc = React.useMemo(() => {
    try {
      return calculateDocumentTotals({
        items: [{ qty: qty || "0", unitPrice: unitPrice || "0", discountPct: discPct || "0" }],
        ppnRatePct: ppnPct || "0",
      });
    } catch {
      return null;
    }
  }, [qty, unitPrice, discPct, ppnPct]);

  const totalSales = React.useMemo(() => sumMoney(invoices.map((i) => i.totalAmount)), [invoices]);
  const totalOutstanding = React.useMemo(
    () => sumMoney(invoices.map((i) => subMoney(i.totalAmount, i.paidAmount))),
    [invoices],
  );
  const overdueCount = React.useMemo(() => invoices.filter((i) => i.status === "OVERDUE").length, [invoices]);
  const totalCommission = React.useMemo(
    () => sumMoney(SALESPERSONS.map((s) => calculateSalesCommission(s.realized, s.ratePct))),
    [],
  );

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!previewCalc) return;
    const nextSeq = String(43 + invoices.length - INITIAL_INVOICES.length).padStart(5, "0");
    setInvoices((prev) => [
      {
        id: `inv-${prev.length + 1}`,
        invoiceNo: `INV/HQ-JKT/2026/11/${nextSeq}`,
        customerName: customer,
        salesperson: "Rizky Hidayat",
        invoiceDate: "28 Nov 2026",
        dueDate: "28 Des 2026",
        totalAmount: previewCalc.grandTotal,
        paidAmount: "0.00",
        status: "UNPAID",
      },
      ...prev,
    ]);
    setCreateOpen(false);
    toast.success(`Faktur penjualan dibuat (${formatIDR(previewCalc.grandTotal)} termasuk PPN).`);
  };

  const handleApplyPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const openInvoices = invoices.filter((i) => i.status !== "PAID" && i.status !== "VOID");
    if (openInvoices.length === 0) {
      toast.info("Seluruh faktur sudah lunas.");
      return;
    }
    try {
      const result = allocatePaymentToInvoices(paymentAmount, openInvoices);
      const allocMap = new Map(result.allocations.map((a) => [a.id, a]));
      setInvoices((prev) =>
        prev.map((inv) => {
          const updated = allocMap.get(inv.id);
          if (!updated) return inv;
          return { ...inv, paidAmount: updated.newPaidAmount, status: updated.newStatus };
        }),
      );
      setPayOpen(false);
      toast.success(
        `Pembayaran ${formatIDR(result.totalAllocated)} dialokasikan ke ${result.allocations.length} faktur.`,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal mengalokasikan pembayaran.");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Penjualan"
        description="Siklus Quotation, Sales Order, Delivery Order, Faktur Penjualan (PPN), Partial Payment, dan Komisi Sales."
        actions={
          <div className="flex items-center gap-2">
            <Sheet open={payOpen} onOpenChange={setPayOpen}>
              <SheetTrigger asChild>
                <Button variant="outline">
                  <IconCash className="mr-1.5 size-4 text-primary" stroke={1.75} />
                  Terima Pembayaran
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Penerimaan Pembayaran (Partial / Multi-Faktur)</SheetTitle>
                  <SheetDescription>
                    Nominal dialokasikan otomatis secara FIFO ke faktur yang masih terbuka.
                  </SheetDescription>
                </SheetHeader>
                <form onSubmit={handleApplyPayment} className="mt-6 space-y-4 px-1">
                  <div className="space-y-2">
                    <Label htmlFor="payAmt">Nominal Pembayaran Diterima</Label>
                    <CurrencyInput id="payAmt" value={paymentAmount} onValueChange={setPaymentAmount} />
                  </div>
                  <div className="rounded-md border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
                    Total piutang terbuka saat ini:{" "}
                    <span className="font-mono font-semibold text-foreground tabular-nums">
                      {formatIDR(totalOutstanding)}
                    </span>
                  </div>
                  <SheetFooter className="pt-4">
                    <Button type="submit" className="bg-nexora-primary-gradient w-full text-primary-foreground">
                      Alokasikan Pembayaran
                    </Button>
                  </SheetFooter>
                </form>
              </SheetContent>
            </Sheet>

            <Sheet open={createOpen} onOpenChange={setCreateOpen}>
              <SheetTrigger asChild>
                <Button className="bg-nexora-primary-gradient text-primary-foreground shadow-xs hover:opacity-95">
                  <IconPlus className="mr-1.5 size-4" stroke={2} />
                  Buat Faktur
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Buat Faktur Penjualan</SheetTitle>
                  <SheetDescription>Kalkulasi diskon &amp; PPN menggunakan presisi decimal.js.</SheetDescription>
                </SheetHeader>
                <form onSubmit={handleCreateInvoice} className="mt-6 space-y-4 px-1">
                  <div className="space-y-2">
                    <Label>Pelanggan</Label>
                    <Select value={customer} onValueChange={setCustomer}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PT Karya Sentosa Abadi">PT Karya Sentosa Abadi</SelectItem>
                        <SelectItem value="PT Prima Retail Nusantara">PT Prima Retail Nusantara</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label htmlFor="invQty">Kuantitas</Label>
                      <Input
                        id="invQty"
                        type="number"
                        className="text-right font-mono tabular-nums"
                        value={qty}
                        onChange={(e) => setQty(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="invDisc">Diskon (%)</Label>
                      <Input
                        id="invDisc"
                        type="number"
                        className="text-right font-mono tabular-nums"
                        value={discPct}
                        onChange={(e) => setDiscPct(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="invPrice">Harga Satuan</Label>
                    <CurrencyInput id="invPrice" value={unitPrice} onValueChange={setUnitPrice} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="invPpn">Tarif PPN (%)</Label>
                    <Input
                      id="invPpn"
                      type="number"
                      className="text-right font-mono tabular-nums"
                      value={ppnPct}
                      onChange={(e) => setPpnPct(e.target.value)}
                    />
                  </div>
                  {previewCalc ? (
                    <div className="space-y-1.5 rounded-md border border-border bg-muted/30 p-3 text-xs">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">DPP</span>
                        <span className="font-mono tabular-nums">{formatIDR(previewCalc.dppAmount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">PPN ({ppnPct}%)</span>
                        <span className="font-mono tabular-nums">{formatIDR(previewCalc.ppnAmount)}</span>
                      </div>
                      <div className="flex justify-between border-t border-border pt-1.5 font-semibold text-foreground">
                        <span>Total Faktur</span>
                        <span className="font-mono text-primary tabular-nums">{formatIDR(previewCalc.grandTotal)}</span>
                      </div>
                    </div>
                  ) : null}
                  <SheetFooter className="pt-2">
                    <Button type="submit" className="bg-nexora-primary-gradient w-full text-primary-foreground">
                      Terbitkan Faktur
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
            <CardTitle className="text-xs font-medium text-muted-foreground">Total Penjualan</CardTitle>
            <IconReceipt2 className="size-4 text-primary" stroke={1.75} />
          </CardHeader>
          <CardContent className="text-right font-mono text-xl font-semibold tabular-nums">
            {formatIDR(totalSales, { decimals: 0 })}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Piutang Terbuka (AR)</CardTitle>
            <IconFileInvoice className="size-4 text-primary" stroke={1.75} />
          </CardHeader>
          <CardContent className="text-right font-mono text-xl font-semibold tabular-nums">
            {formatIDR(totalOutstanding, { decimals: 0 })}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Faktur Jatuh Tempo</CardTitle>
            <IconAlertCircle className="size-4 text-destructive" stroke={1.75} />
          </CardHeader>
          <CardContent className="text-right font-mono text-xl font-semibold tabular-nums">{overdueCount}</CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Estimasi Komisi Sales</CardTitle>
            <IconUsers className="size-4 text-primary" stroke={1.75} />
          </CardHeader>
          <CardContent className="text-right font-mono text-xl font-semibold tabular-nums">
            {formatIDR(totalCommission, { decimals: 0 })}
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="invoices" className="space-y-4">
        <TabsList>
          <TabsTrigger value="invoices">Faktur Penjualan ({invoices.length})</TabsTrigger>
          <TabsTrigger value="pipeline">Quotation &amp; Sales Order ({PIPELINE_ORDERS.length})</TabsTrigger>
          <TabsTrigger value="commissions">Target &amp; Komisi Sales</TabsTrigger>
        </TabsList>

        <TabsContent value="invoices">
          <div className="overflow-x-auto rounded-lg border border-border/80 bg-card shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead>No. Faktur</TableHead>
                  <TableHead>Pelanggan</TableHead>
                  <TableHead>Jatuh Tempo</TableHead>
                  <TableHead className="text-right">Total Faktur</TableHead>
                  <TableHead className="text-right">Terbayar</TableHead>
                  <TableHead className="text-right">Sisa Piutang</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.map((inv) => {
                  const balance = subMoney(inv.totalAmount, inv.paidAmount);
                  return (
                    <TableRow key={inv.id}>
                      <TableCell className="font-mono text-xs font-semibold text-primary">{inv.invoiceNo}</TableCell>
                      <TableCell>
                        <div className="font-medium">{inv.customerName}</div>
                        <div className="text-xs text-muted-foreground">Sales: {inv.salesperson}</div>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground tabular-nums">
                        {inv.dueDate}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums">
                        {formatIDR(inv.totalAmount, { decimals: 0 })}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-primary tabular-nums">
                        {formatIDR(inv.paidAmount, { decimals: 0 })}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-semibold tabular-nums">
                        {formatIDR(balance, { decimals: 0 })}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={inv.status} />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="pipeline">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Quotation &amp; Sales Order Aktif</CardTitle>
              <CardDescription>Sales Order yang disetujui otomatis mereservasi stok di gudang.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-md border border-border/80">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead>No. Dokumen</TableHead>
                      <TableHead>Tahap</TableHead>
                      <TableHead>Pelanggan</TableHead>
                      <TableHead className="text-right">Nilai Transaksi</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {PIPELINE_ORDERS.map((doc) => (
                      <TableRow key={doc.id}>
                        <TableCell className="font-mono text-xs font-semibold text-primary">{doc.docNo}</TableCell>
                        <TableCell className="text-xs">{doc.stage}</TableCell>
                        <TableCell className="font-medium">{doc.customer}</TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums">
                          {formatIDR(doc.total, { decimals: 0 })}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={doc.status} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="commissions">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Target &amp; Komisi Tenaga Penjual</CardTitle>
              <CardDescription>Komisi dihitung otomatis dari realisasi penjualan bersih.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-md border border-border/80">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead>Tenaga Penjual</TableHead>
                      <TableHead className="text-right">Target Bulanan</TableHead>
                      <TableHead className="text-right">Realisasi</TableHead>
                      <TableHead className="text-right">Tarif Komisi</TableHead>
                      <TableHead className="text-right">Komisi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {SALESPERSONS.map((sp) => (
                      <TableRow key={sp.name}>
                        <TableCell className="font-medium">{sp.name}</TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums">
                          {formatIDR(sp.target, { decimals: 0 })}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums">
                          {formatIDR(sp.realized, { decimals: 0 })}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums">{sp.ratePct}%</TableCell>
                        <TableCell className="text-right font-mono text-xs font-semibold text-primary tabular-nums">
                          {formatIDR(calculateSalesCommission(sp.realized, sp.ratePct), { decimals: 0 })}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
