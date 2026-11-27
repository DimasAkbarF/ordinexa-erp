"use client";

import {
  IconAlertTriangle,
  IconArrowDownLeft,
  IconArrowUpRight,
  IconBuildingWarehouse,
  IconPackages,
  IconPlus,
  IconScale,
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
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { mulMoney, sumMoney } from "@/lib/decimal";
import { formatIDR } from "@/lib/format";
import {
  calculateMovingWeightedAverage,
  calculateOpnameVariance,
  calculateStockIssue,
  evaluateReorderRecommendation,
} from "@/modules/inventory/valuation";

interface ProductStockRow {
  id: string;
  sku: string;
  name: string;
  category: string;
  warehouse: string;
  uom: string;
  qtyAvailable: string;
  qtyReserved: string;
  qtyDamaged: string;
  minStock: string;
  maxStock: string;
  avgUnitCost: string;
  trackBatch: boolean;
  trackExpiry: boolean;
}

interface StockMovementRow {
  id: string;
  time: string;
  sku: string;
  type: "IN" | "OUT";
  qtyDelta: string;
  unitCost: string;
  avgCostAfter: string;
  notes: string;
}

const INITIAL_STOCKS: ProductStockRow[] = [
  {
    id: "prd-1",
    sku: "SKU-KRT-001",
    name: "Kertas HVS A4 80gr (Rim)",
    category: "ATK & Kertas",
    warehouse: "GDG-JKT-01",
    uom: "RIM",
    qtyAvailable: "120.0000",
    qtyReserved: "15.0000",
    qtyDamaged: "2.0000",
    minStock: "50.0000",
    maxStock: "300.0000",
    avgUnitCost: "48500.0000",
    trackBatch: false,
    trackExpiry: false,
  },
  {
    id: "prd-2",
    sku: "SKU-TNR-014",
    name: "Toner Printer LaserJet Black",
    category: "Komputer & Cetak",
    warehouse: "GDG-JKT-01",
    uom: "PCS",
    qtyAvailable: "8.0000",
    qtyReserved: "2.0000",
    qtyDamaged: "0.0000",
    minStock: "10.0000",
    maxStock: "40.0000",
    avgUnitCost: "325000.0000",
    trackBatch: true,
    trackExpiry: false,
  },
  {
    id: "prd-3",
    sku: "SKU-KMS-205",
    name: "Kardus Packing Double Wall 40x30",
    category: "Kemasan",
    warehouse: "GDG-SBY-01",
    uom: "PCS",
    qtyAvailable: "450.0000",
    qtyReserved: "50.0000",
    qtyDamaged: "5.0000",
    minStock: "200.0000",
    maxStock: "1000.0000",
    avgUnitCost: "6200.0000",
    trackBatch: false,
    trackExpiry: false,
  },
];

const INITIAL_MOVEMENTS: StockMovementRow[] = [
  {
    id: "mv-1",
    time: "28 Nov 2026, 09:10",
    sku: "SKU-KRT-001",
    type: "IN",
    qtyDelta: "+40.0000",
    unitCost: "49000.0000",
    avgCostAfter: "48500.0000",
    notes: "GR/HQ-JKT/2026/11/00018 — Penerimaan PO",
  },
  {
    id: "mv-2",
    time: "28 Nov 2026, 10:25",
    sku: "SKU-TNR-014",
    type: "OUT",
    qtyDelta: "-4.0000",
    unitCost: "325000.0000",
    avgCostAfter: "325000.0000",
    notes: "DO/HQ-JKT/2026/11/00031 — Pengiriman SO",
  },
];

export function InventoryWorkspace() {
  const [stocks, setStocks] = React.useState<ProductStockRow[]>(INITIAL_STOCKS);
  const [movements, setMovements] = React.useState<StockMovementRow[]>(INITIAL_MOVEMENTS);
  const [sheetOpen, setSheetOpen] = React.useState(false);

  // Form tambah produk
  const [newSku, setNewSku] = React.useState("");
  const [newName, setNewName] = React.useState("");
  const [newCost, setNewCost] = React.useState("50000");
  const [trackBatch, setTrackBatch] = React.useState(false);

  // Simulasi Mutasi MWA langsung memakai engine valuation.ts
  const [selectedSku, setSelectedSku] = React.useState(INITIAL_STOCKS[0].sku);
  const [moveType, setMoveType] = React.useState<"IN" | "OUT">("IN");
  const [moveQty, setMoveQty] = React.useState("20");
  const [moveUnitCost, setMoveUnitCost] = React.useState("52000");

  // Opname input state
  const [countedMap, setCountedMap] = React.useState<Record<string, string>>({
    "SKU-KRT-001": "118",
    "SKU-TNR-014": "8",
    "SKU-KMS-205": "455",
  });

  const totalValuation = React.useMemo(() => {
    const vals = stocks.map((s) => mulMoney(s.qtyAvailable, s.avgUnitCost));
    return sumMoney(vals);
  }, [stocks]);

  const lowStockCount = React.useMemo(
    () =>
      stocks.filter((s) => evaluateReorderRecommendation(s.qtyAvailable, s.minStock, s.maxStock).needsReorder).length,
    [stocks],
  );

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSku.trim() || !newName.trim()) return;
    setStocks((prev) => [
      {
        id: `prd-${prev.length + 1}`,
        sku: newSku.trim().toUpperCase(),
        name: newName.trim(),
        category: "Umum",
        warehouse: "GDG-JKT-01",
        uom: "PCS",
        qtyAvailable: "0.0000",
        qtyReserved: "0.0000",
        qtyDamaged: "0.0000",
        minStock: "10.0000",
        maxStock: "100.0000",
        avgUnitCost: newCost || "0",
        trackBatch,
        trackExpiry: false,
      },
      ...prev,
    ]);
    setNewSku("");
    setNewName("");
    setSheetOpen(false);
    toast.success("Produk baru ditambahkan ke katalog.");
  };

  const handleExecuteMovement = (e: React.FormEvent) => {
    e.preventDefault();
    const target = stocks.find((s) => s.sku === selectedSku);
    if (!target) return;

    try {
      if (moveType === "IN") {
        const res = calculateMovingWeightedAverage({
          currentQty: target.qtyAvailable,
          currentAvgCost: target.avgUnitCost,
          incomingQty: moveQty,
          incomingUnitCost: moveUnitCost,
        });
        setStocks((prev) =>
          prev.map((s) =>
            s.sku === selectedSku ? { ...s, qtyAvailable: res.newQty, avgUnitCost: res.newAvgCost } : s,
          ),
        );
        setMovements((prev) => [
          {
            id: `mv-${prev.length + 1}`,
            time: "Baru saja",
            sku: selectedSku,
            type: "IN",
            qtyDelta: `+${Number(moveQty).toFixed(4)}`,
            unitCost: moveUnitCost,
            avgCostAfter: res.newAvgCost,
            notes: "Penerimaan stok — MWA dihitung ulang otomatis",
          },
          ...prev,
        ]);
        toast.success(`Stok masuk dicatat. Avg Cost baru: ${formatIDR(res.newAvgCost)}`);
      } else {
        const res = calculateStockIssue({
          currentQtyAvailable: target.qtyAvailable,
          currentAvgCost: target.avgUnitCost,
          outgoingQty: moveQty,
        });
        setStocks((prev) =>
          prev.map((s) => (s.sku === selectedSku ? { ...s, qtyAvailable: res.remainingQty } : s)),
        );
        setMovements((prev) => [
          {
            id: `mv-${prev.length + 1}`,
            time: "Baru saja",
            sku: selectedSku,
            type: "OUT",
            qtyDelta: `-${Number(moveQty).toFixed(4)}`,
            unitCost: res.avgCostAfter,
            avgCostAfter: res.avgCostAfter,
            notes: `Pengeluaran stok — HPP ${formatIDR(res.cogsAmount)}`,
          },
          ...prev,
        ]);
        toast.success(`Stok keluar dicatat. HPP: ${formatIDR(res.cogsAmount)}`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Mutasi stok gagal.";
      toast.error(msg === "INSUFFICIENT_STOCK" ? "Stok tersedia tidak mencukupi (stok minus dilarang)." : msg);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Persediaan & Gudang"
        description="Katalog produk, multi-gudang, valuasi Moving Weighted Average (MWA), kartu stok immutable, dan stock opname."
        actions={
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger asChild>
              <Button className="bg-nexora-primary-gradient text-primary-foreground shadow-xs hover:opacity-95">
                <IconPlus className="mr-1.5 size-4" stroke={2} />
                Tambah Produk
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Tambah Produk Baru</SheetTitle>
                <SheetDescription>Daftarkan SKU baru ke katalog persediaan perusahaan.</SheetDescription>
              </SheetHeader>
              <form onSubmit={handleAddProduct} className="mt-6 space-y-4 px-1">
                <div className="space-y-2">
                  <Label htmlFor="sku">Kode SKU</Label>
                  <Input
                    id="sku"
                    placeholder="SKU-BRG-099"
                    className="font-mono uppercase"
                    value={newSku}
                    onChange={(e) => setNewSku(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="prodName">Nama Produk</Label>
                  <Input
                    id="prodName"
                    placeholder="Lakban Bening 48mm"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="initCost">Harga Beli Awal</Label>
                  <CurrencyInput id="initCost" value={newCost} onValueChange={setNewCost} />
                </div>
                <div className="flex items-center justify-between rounded-md border border-border p-3">
                  <div>
                    <div className="text-xs font-medium">Lacak Batch / Lot</div>
                    <div className="text-[11px] text-muted-foreground">Wajibkan nomor batch saat penerimaan</div>
                  </div>
                  <Switch checked={trackBatch} onCheckedChange={setTrackBatch} />
                </div>
                <SheetFooter className="pt-4">
                  <Button type="submit" className="bg-nexora-primary-gradient w-full text-primary-foreground">
                    Simpan Produk
                  </Button>
                </SheetFooter>
              </form>
            </SheetContent>
          </Sheet>
        }
      />

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Total SKU Aktif</CardTitle>
            <IconPackages className="size-4 text-primary" stroke={1.75} />
          </CardHeader>
          <CardContent className="text-right font-mono text-xl font-semibold tabular-nums">{stocks.length}</CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Valuasi Persediaan (MWA)</CardTitle>
            <IconScale className="size-4 text-primary" stroke={1.75} />
          </CardHeader>
          <CardContent className="text-right font-mono text-xl font-semibold tabular-nums">
            {formatIDR(totalValuation, { decimals: 0 })}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Perlu Reorder (Stok Min)</CardTitle>
            <IconAlertTriangle className="size-4 text-amber-600 dark:text-amber-400" stroke={1.75} />
          </CardHeader>
          <CardContent className="text-right font-mono text-xl font-semibold tabular-nums">{lowStockCount}</CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Gudang Aktif</CardTitle>
            <IconBuildingWarehouse className="size-4 text-primary" stroke={1.75} />
          </CardHeader>
          <CardContent className="text-right font-mono text-xl font-semibold tabular-nums">2</CardContent>
        </Card>
      </div>

      <Tabs defaultValue="catalog" className="space-y-4">
        <TabsList>
          <TabsTrigger value="catalog">Katalog &amp; Saldo Stok</TabsTrigger>
          <TabsTrigger value="movements">Mutasi &amp; Kartu Stok (MWA)</TabsTrigger>
          <TabsTrigger value="opname">Stock Opname</TabsTrigger>
        </TabsList>

        <TabsContent value="catalog">
          <div className="overflow-x-auto rounded-lg border border-border/80 bg-card shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead>SKU</TableHead>
                  <TableHead>Produk &amp; Gudang</TableHead>
                  <TableHead className="text-right">Tersedia</TableHead>
                  <TableHead className="text-right">Dipesan</TableHead>
                  <TableHead className="text-right">Avg Cost (MWA)</TableHead>
                  <TableHead className="text-right">Nilai Stok</TableHead>
                  <TableHead>Reorder</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stocks.map((item) => {
                  const reorder = evaluateReorderRecommendation(item.qtyAvailable, item.minStock, item.maxStock);
                  const value = mulMoney(item.qtyAvailable, item.avgUnitCost);
                  return (
                    <TableRow key={item.id}>
                      <TableCell className="font-mono text-xs font-semibold text-primary">{item.sku}</TableCell>
                      <TableCell>
                        <div className="font-medium">{item.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {item.category} &middot; <span className="font-mono">{item.warehouse}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums">
                        {Number(item.qtyAvailable).toLocaleString("id-ID")} {item.uom}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-muted-foreground tabular-nums">
                        {Number(item.qtyReserved).toLocaleString("id-ID")}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums">
                        {formatIDR(item.avgUnitCost)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-semibold tabular-nums">
                        {formatIDR(value, { decimals: 0 })}
                      </TableCell>
                      <TableCell>
                        {reorder.needsReorder ? (
                          <Badge
                            variant="outline"
                            className="border-amber-500/30 bg-amber-500/10 font-mono text-[11px] text-amber-700 dark:text-amber-400"
                          >
                            Order +{Number(reorder.recommendedQty).toLocaleString("id-ID")}
                          </Badge>
                        ) : (
                          <StatusBadge status="ACTIVE" />
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="movements" className="grid gap-4 lg:grid-cols-12">
          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle className="text-base">Catat Mutasi Stok (Live MWA)</CardTitle>
              <CardDescription>
                Penerimaan menghitung ulang Moving Weighted Average secara atomik; pengeluaran menjaga avg cost tetap.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleExecuteMovement} className="space-y-4">
                <div className="space-y-2">
                  <Label>Pilih SKU</Label>
                  <Select value={selectedSku} onValueChange={setSelectedSku}>
                    <SelectTrigger className="font-mono text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {stocks.map((s) => (
                        <SelectItem key={s.sku} value={s.sku}>
                          {s.sku} — {s.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Jenis Mutasi</Label>
                  <Select value={moveType} onValueChange={(v) => setMoveType(v as "IN" | "OUT")}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="IN">Penerimaan Stok (IN)</SelectItem>
                      <SelectItem value="OUT">Pengeluaran Stok (OUT)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="moveQty">Kuantitas</Label>
                  <Input
                    id="moveQty"
                    type="number"
                    min="1"
                    step="1"
                    className="text-right font-mono tabular-nums"
                    value={moveQty}
                    onChange={(e) => setMoveQty(e.target.value)}
                    required
                  />
                </div>
                {moveType === "IN" ? (
                  <div className="space-y-2">
                    <Label htmlFor="moveCost">Harga Beli Satuan</Label>
                    <CurrencyInput id="moveCost" value={moveUnitCost} onValueChange={setMoveUnitCost} />
                  </div>
                ) : null}
                <Button type="submit" className="bg-nexora-primary-gradient w-full text-primary-foreground">
                  Posting Mutasi Stok
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-8">
            <CardHeader>
              <CardTitle className="text-base">Kartu Stok (Immutable Ledger)</CardTitle>
              <CardDescription>Riwayat pergerakan stok beserta perubahan Avg Cost setelah transaksi.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-md border border-border/80">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead>Waktu</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>Tipe</TableHead>
                      <TableHead className="text-right">Delta Qty</TableHead>
                      <TableHead className="text-right">Avg Cost Setelah</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {movements.map((mv) => (
                      <TableRow key={mv.id}>
                        <TableCell className="font-mono text-xs text-muted-foreground">{mv.time}</TableCell>
                        <TableCell>
                          <div className="font-mono text-xs font-semibold text-primary">{mv.sku}</div>
                          <div className="text-[11px] text-muted-foreground">{mv.notes}</div>
                        </TableCell>
                        <TableCell>
                          {mv.type === "IN" ? (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                              <IconArrowDownLeft className="size-3.5" stroke={2} />
                              Masuk
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400">
                              <IconArrowUpRight className="size-3.5" stroke={2} />
                              Keluar
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums">{mv.qtyDelta}</TableCell>
                        <TableCell className="text-right font-mono text-xs font-semibold tabular-nums">
                          {formatIDR(mv.avgCostAfter)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="opname">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Lembar Kerja Stock Opname</CardTitle>
              <CardDescription>
                Masukkan hasil hitung fisik; selisih kuantitas dan nilai jurnal penyesuaian dihitung otomatis.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-md border border-border/80">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead>SKU</TableHead>
                      <TableHead>Produk</TableHead>
                      <TableHead className="text-right">Stok Sistem</TableHead>
                      <TableHead className="w-36 text-right">Hitung Fisik</TableHead>
                      <TableHead className="text-right">Selisih Qty</TableHead>
                      <TableHead className="text-right">Dampak Nilai</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stocks.map((s) => {
                      const counted = countedMap[s.sku] ?? String(Number(s.qtyAvailable));
                      const variance = calculateOpnameVariance(s.qtyAvailable, counted || "0", s.avgUnitCost);
                      return (
                        <TableRow key={s.id}>
                          <TableCell className="font-mono text-xs font-semibold text-primary">{s.sku}</TableCell>
                          <TableCell className="font-medium">{s.name}</TableCell>
                          <TableCell className="text-right font-mono text-xs tabular-nums">
                            {Number(s.qtyAvailable).toLocaleString("id-ID")}
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              className="h-8 text-right font-mono text-xs tabular-nums"
                              value={counted}
                              onChange={(e) => setCountedMap((prev) => ({ ...prev, [s.sku]: e.target.value }))}
                            />
                          </TableCell>
                          <TableCell className="text-right font-mono text-xs tabular-nums">
                            {Number(variance.varianceQty).toLocaleString("id-ID")}
                          </TableCell>
                          <TableCell
                            className={`text-right font-mono text-xs font-semibold tabular-nums ${
                              variance.direction === "SHORTAGE"
                                ? "text-destructive"
                                : variance.direction === "SURPLUS"
                                  ? "text-primary"
                                  : "text-muted-foreground"
                            }`}
                          >
                            {formatIDR(variance.varianceValue, { accounting: true, decimals: 0 })}
                          </TableCell>
                        </TableRow>
                      );
                    })}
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
