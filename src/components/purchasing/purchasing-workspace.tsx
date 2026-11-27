"use client";

import {
  IconCheck,
  IconClipboardList,
  IconFileInvoice,
  IconPlus,
  IconShoppingCart,
  IconTruckDelivery,
} from "@tabler/icons-react";
import * as React from "react";
import { toast } from "sonner";
import { CurrencyInput } from "@/components/shared/currency-input";
import { PageHeader } from "@/components/shared/page-header";
import { type ErpStatus, StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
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
import { sumMoney } from "@/lib/decimal";
import { formatIDR } from "@/lib/format";
import { calculateDocumentTotals } from "@/modules/commercial/calculator";

interface PurchaseOrderRow {
  id: string;
  poNo: string;
  supplier: string;
  poDate: string;
  dpp: string;
  ppnInput: string;
  pph23: string;
  netPayable: string;
  status: ErpStatus;
}

const INITIAL_POS: PurchaseOrderRow[] = [
  {
    id: "po-1",
    poNo: "PO/HQ-JKT/2026/11/00021",
    supplier: "CV Sumber Logistik Makmur",
    poDate: "18 Nov 2026",
    dpp: "32000000.00",
    ppnInput: "3520000.00",
    pph23: "0.00",
    netPayable: "35520000.00",
    status: "APPROVED",
  },
  {
    id: "po-2",
    poNo: "PO/HQ-JKT/2026/11/00022",
    supplier: "PT Mitra Jasa Ekspedisi",
    poDate: "24 Nov 2026",
    dpp: "12000000.00",
    ppnInput: "1320000.00",
    pph23: "240000.00",
    netPayable: "13080000.00",
    status: "PENDING_APPROVAL",
  },
];

const RFQ_COMPARISON = [
  {
    supplier: "CV Sumber Logistik Makmur",
    quotedTotal: "31500000.00",
    leadTime: "3 hari",
    terms: "NET 45",
    rating: "4.6",
    recommended: true,
  },
  {
    supplier: "PT Kertas Prima Mandiri",
    quotedTotal: "33200000.00",
    leadTime: "5 hari",
    terms: "NET 30",
    rating: "4.3",
    recommended: false,
  },
  {
    supplier: "UD Grosir Timur Jaya",
    quotedTotal: "31900000.00",
    leadTime: "7 hari",
    terms: "COD",
    rating: "3.9",
    recommended: false,
  },
];

export function PurchasingWorkspace() {
  const [orders, setOrders] = React.useState<PurchaseOrderRow[]>(INITIAL_POS);
  const [poSheetOpen, setPoSheetOpen] = React.useState(false);

  const [supplier, setSupplier] = React.useState("CV Sumber Logistik Makmur");
  const [qty, setQty] = React.useState("50");
  const [unitCost, setUnitCost] = React.useState("48000");
  const [pph23Pct, setPph23Pct] = React.useState("0");

  const previewCalc = React.useMemo(() => {
    try {
      return calculateDocumentTotals({
        items: [{ qty: qty || "0", unitPrice: unitCost || "0" }],
        ppnRatePct: "11",
        pph23RatePct: pph23Pct || "0",
      });
    } catch {
      return null;
    }
  }, [qty, unitCost, pph23Pct]);

  const totalPoAmount = React.useMemo(() => sumMoney(orders.map((o) => o.netPayable)), [orders]);
  const pendingCount = React.useMemo(() => orders.filter((o) => o.status === "PENDING_APPROVAL").length, [orders]);

  const handleCreatePo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!previewCalc) return;
    const seq = String(23 + orders.length - INITIAL_POS.length).padStart(5, "0");
    setOrders((prev) => [
      {
        id: `po-${prev.length + 1}`,
        poNo: `PO/HQ-JKT/2026/11/${seq}`,
        supplier,
        poDate: "28 Nov 2026",
        dpp: previewCalc.dppAmount,
        ppnInput: previewCalc.ppnAmount,
        pph23: previewCalc.pph23Withholding,
        netPayable: previewCalc.netPayable,
        status: "PENDING_APPROVAL",
      },
      ...prev,
    ]);
    setPoSheetOpen(false);
    toast.success(`Purchase Order dibuat (${formatIDR(previewCalc.netPayable)} net payable).`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Pembelian"
        description="Alur pengadaan Purchase Requisition (PR), perbandingan penawaran pemasok (RFQ), PO, Goods Receipt, dan Utang Pemasok."
        actions={
          <Sheet open={poSheetOpen} onOpenChange={setPoSheetOpen}>
            <SheetTrigger asChild>
              <Button className="bg-nexora-primary-gradient text-primary-foreground shadow-xs hover:opacity-95">
                <IconPlus className="mr-1.5 size-4" stroke={2} />
                Buat Purchase Order
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Buat Purchase Order (PO)</SheetTitle>
                <SheetDescription>Otomatis menghitung PPN Masukan (11%) dan potongan PPh 23 bila berlaku.</SheetDescription>
              </SheetHeader>
              <form onSubmit={handleCreatePo} className="mt-6 space-y-4 px-1">
                <div className="space-y-2">
                  <Label>Pemasok</Label>
                  <Select value={supplier} onValueChange={setSupplier}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CV Sumber Logistik Makmur">CV Sumber Logistik Makmur</SelectItem>
                      <SelectItem value="PT Mitra Jasa Ekspedisi">PT Mitra Jasa Ekspedisi</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="poQty">Kuantitas</Label>
                    <Input
                      id="poQty"
                      type="number"
                      className="text-right font-mono tabular-nums"
                      value={qty}
                      onChange={(e) => setQty(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="poPph">PPh 23 (%)</Label>
                    <Input
                      id="poPph"
                      type="number"
                      className="text-right font-mono tabular-nums"
                      value={pph23Pct}
                      onChange={(e) => setPph23Pct(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="poCost">Harga Beli Satuan</Label>
                  <CurrencyInput id="poCost" value={unitCost} onValueChange={setUnitCost} />
                </div>
                {previewCalc ? (
                  <div className="space-y-1.5 rounded-md border border-border bg-muted/30 p-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">DPP Pembelian</span>
                      <span className="font-mono tabular-nums">{formatIDR(previewCalc.dppAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">PPN Masukan (11%)</span>
                      <span className="font-mono tabular-nums">{formatIDR(previewCalc.ppnAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Potongan PPh 23</span>
                      <span className="font-mono text-destructive tabular-nums">
                        ({formatIDR(previewCalc.pph23Withholding)})
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-border pt-1.5 font-semibold text-foreground">
                      <span>Net Dibayar ke Pemasok</span>
                      <span className="font-mono text-primary tabular-nums">{formatIDR(previewCalc.netPayable)}</span>
                    </div>
                  </div>
                ) : null}
                <SheetFooter className="pt-2">
                  <Button type="submit" className="bg-nexora-primary-gradient w-full text-primary-foreground">
                    Ajukan PO
                  </Button>
                </SheetFooter>
              </form>
            </SheetContent>
          </Sheet>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Total Nilai PO Aktif</CardTitle>
            <IconShoppingCart className="size-4 text-primary" stroke={1.75} />
          </CardHeader>
          <CardContent className="text-right font-mono text-xl font-semibold tabular-nums">
            {formatIDR(totalPoAmount, { decimals: 0 })}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Menunggu Persetujuan</CardTitle>
            <IconClipboardList className="size-4 text-amber-600 dark:text-amber-400" stroke={1.75} />
          </CardHeader>
          <CardContent className="text-right font-mono text-xl font-semibold tabular-nums">{pendingCount}</CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">RFQ Aktif</CardTitle>
            <IconFileInvoice className="size-4 text-primary" stroke={1.75} />
          </CardHeader>
          <CardContent className="text-right font-mono text-xl font-semibold tabular-nums">1</CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Goods Receipt Bulan Ini</CardTitle>
            <IconTruckDelivery className="size-4 text-primary" stroke={1.75} />
          </CardHeader>
          <CardContent className="text-right font-mono text-xl font-semibold tabular-nums">18</CardContent>
        </Card>
      </div>

      <Tabs defaultValue="orders" className="space-y-4">
        <TabsList>
          <TabsTrigger value="orders">Purchase Order ({orders.length})</TabsTrigger>
          <TabsTrigger value="rfq">Perbandingan Penawaran (RFQ)</TabsTrigger>
        </TabsList>

        <TabsContent value="orders">
          <div className="overflow-x-auto rounded-lg border border-border/80 bg-card shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead>No. PO</TableHead>
                  <TableHead>Pemasok</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead className="text-right">DPP</TableHead>
                  <TableHead className="text-right">PPN Masukan</TableHead>
                  <TableHead className="text-right">PPh 23</TableHead>
                  <TableHead className="text-right">Net Payable</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((po) => (
                  <TableRow key={po.id}>
                    <TableCell className="font-mono text-xs font-semibold text-primary">{po.poNo}</TableCell>
                    <TableCell className="font-medium">{po.supplier}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{po.poDate}</TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums">
                      {formatIDR(po.dpp, { decimals: 0 })}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums">
                      {formatIDR(po.ppnInput, { decimals: 0 })}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs text-muted-foreground tabular-nums">
                      {po.pph23 === "0.00" ? "-" : formatIDR(po.pph23, { decimals: 0 })}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-semibold tabular-nums">
                      {formatIDR(po.netPayable, { decimals: 0 })}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={po.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="rfq">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Matriks Perbandingan Penawaran — RFQ/HQ-JKT/2026/11/00009</CardTitle>
              <CardDescription>Bandingkan harga, waktu kirim, termin pembayaran, dan skor evaluasi pemasok.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-md border border-border/80">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead>Pemasok</TableHead>
                      <TableHead className="text-right">Total Penawaran</TableHead>
                      <TableHead>Lead Time</TableHead>
                      <TableHead>Termin</TableHead>
                      <TableHead className="text-right">Skor Vendor</TableHead>
                      <TableHead>Rekomendasi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {RFQ_COMPARISON.map((q) => (
                      <TableRow key={q.supplier}>
                        <TableCell className="font-medium">{q.supplier}</TableCell>
                        <TableCell className="text-right font-mono text-xs font-semibold tabular-nums">
                          {formatIDR(q.quotedTotal, { decimals: 0 })}
                        </TableCell>
                        <TableCell className="font-mono text-xs">{q.leadTime}</TableCell>
                        <TableCell className="font-mono text-xs">{q.terms}</TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums">{q.rating} / 5.0</TableCell>
                        <TableCell>
                          {q.recommended ? (
                            <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">
                              <IconCheck className="mr-1 size-3" stroke={2} />
                              Terbaik
                            </Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">Alternatif</span>
                          )}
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
