"use client";

import { IconBuildingBank, IconBuildingSkyscraper, IconHash, IconPlus } from "@tabler/icons-react";
import * as React from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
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
import { Textarea } from "@/components/ui/textarea";
import { formatDocumentNumber } from "@/modules/numbering/format";

interface BranchRow {
  id: string;
  code: string;
  name: string;
  phone: string;
  isHeadquarters: boolean;
  status: "ACTIVE" | "INACTIVE";
}

interface BankRow {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  currency: string;
  status: "ACTIVE" | "INACTIVE";
}

const INITIAL_BRANCHES: BranchRow[] = [
  {
    id: "br-1",
    code: "HQ-JKT",
    name: "Kantor Pusat — Jakarta",
    phone: "021-5550-1200",
    isHeadquarters: true,
    status: "ACTIVE",
  },
  {
    id: "br-2",
    code: "CAB-SBY",
    name: "Cabang Surabaya",
    phone: "031-7320-440",
    isHeadquarters: false,
    status: "ACTIVE",
  },
];

const INITIAL_BANKS: BankRow[] = [
  {
    id: "bnk-1",
    bankName: "Bank Central Asia (BCA)",
    accountNumber: "5420-8891-0021",
    accountHolder: "PT Nusantara Maju Bersama",
    currency: "IDR",
    status: "ACTIVE",
  },
  {
    id: "bnk-2",
    bankName: "Bank Mandiri",
    accountNumber: "124-00-0988712-4",
    accountHolder: "PT Nusantara Maju Bersama",
    currency: "IDR",
    status: "ACTIVE",
  },
];

const INITIAL_SEQUENCES = [
  { docType: "INV", label: "Faktur Penjualan", prefix: "INV", pattern: "{PREFIX}/{BRANCH}/{YYYY}/{MM}/{SEQ:5}" },
  { docType: "SO", label: "Pesanan Penjualan", prefix: "SO", pattern: "{PREFIX}/{BRANCH}/{YYYY}/{MM}/{SEQ:5}" },
  { docType: "PO", label: "Pesanan Pembelian", prefix: "PO", pattern: "{PREFIX}/{BRANCH}/{YYYY}/{MM}/{SEQ:5}" },
  { docType: "DO", label: "Surat Jalan / Pengiriman", prefix: "DO", pattern: "{PREFIX}/{BRANCH}/{YYYY}/{MM}/{SEQ:5}" },
  { docType: "JV", label: "Jurnal Umum", prefix: "JV", pattern: "{PREFIX}/{YYYY}/{MM}/{SEQ:5}" },
];

export function CompanyWorkspace() {
  const [companyName, setCompanyName] = React.useState("PT Nusantara Maju Bersama");
  const [npwp, setNpwp] = React.useState("01.234.567.8-012.000");
  const [isPkp, setIsPkp] = React.useState(true);
  const [timezone, setTimezone] = React.useState("Asia/Jakarta");
  const [branches, setBranches] = React.useState<BranchRow[]>(INITIAL_BRANCHES);
  const [branchSheetOpen, setBranchSheetOpen] = React.useState(false);
  const [newBranchCode, setNewBranchCode] = React.useState("");
  const [newBranchName, setNewBranchName] = React.useState("");
  const [newBranchPhone, setNewBranchPhone] = React.useState("");

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Profil perusahaan disimpan.");
  };

  const handleAddBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBranchCode.trim() || !newBranchName.trim()) return;
    setBranches((prev) => [
      ...prev,
      {
        id: `br-${prev.length + 1}`,
        code: newBranchCode.trim().toUpperCase(),
        name: newBranchName.trim(),
        phone: newBranchPhone.trim() || "-",
        isHeadquarters: false,
        status: "ACTIVE",
      },
    ]);
    setNewBranchCode("");
    setNewBranchName("");
    setNewBranchPhone("");
    setBranchSheetOpen(false);
    toast.success("Cabang baru ditambahkan.");
  };

  const previewDate = new Date("2026-11-28T00:00:00Z");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Perusahaan & Cabang"
        description="Kelola identitas perusahaan, legalitas pajak (NPWP/PKP), cabang operasional, rekening bank, dan format penomoran dokumen."
      />

      <Tabs defaultValue="profile" className="space-y-4">
        <TabsList>
          <TabsTrigger value="profile">Profil &amp; Legalitas</TabsTrigger>
          <TabsTrigger value="branches">Cabang ({branches.length})</TabsTrigger>
          <TabsTrigger value="banks">Rekening Bank ({INITIAL_BANKS.length})</TabsTrigger>
          <TabsTrigger value="numbering">Penomoran Otomatis</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Identitas, Perpajakan &amp; Tahun Buku</CardTitle>
              <CardDescription>
                Data ini digunakan otomatis pada kop faktur penjualan, PO, dan laporan keuangan.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-5">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Nama Perusahaan</Label>
                    <Input id="companyName" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="npwp">NPWP Perusahaan</Label>
                    <Input
                      id="npwp"
                      className="font-mono tabular-nums"
                      value={npwp}
                      onChange={(e) => setNpwp(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Mata Uang Dasar</Label>
                    <Select defaultValue="IDR">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="IDR">IDR — Rupiah Indonesia</SelectItem>
                        <SelectItem value="USD">USD — US Dollar</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Zona Waktu</Label>
                    <Select value={timezone} onValueChange={setTimezone}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Asia/Jakarta">WIB (Asia/Jakarta, UTC+7)</SelectItem>
                        <SelectItem value="Asia/Makassar">WITA (Asia/Makassar, UTC+8)</SelectItem>
                        <SelectItem value="Asia/Jayapura">WIT (Asia/Jayapura, UTC+9)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Alamat Resmi Perusahaan</Label>
                  <Textarea
                    id="address"
                    rows={2}
                    defaultValue="Jl. Jend. Sudirman Kav. 45, Jakarta Selatan 12930"
                  />
                </div>

                <div className="flex items-center justify-between rounded-md border border-border bg-muted/30 p-3.5">
                  <div>
                    <div className="text-sm font-medium">Pengusaha Kena Pajak (PKP)</div>
                    <div className="text-xs text-muted-foreground">
                      Aktifkan pencatatan PPN Keluaran/Masukan dan referensi Nomor Seri Faktur Pajak (NSFP).
                    </div>
                  </div>
                  <Switch checked={isPkp} onCheckedChange={setIsPkp} />
                </div>

                <div className="flex justify-end">
                  <Button type="submit" className="bg-nexora-primary-gradient text-primary-foreground hover:opacity-95">
                    Simpan Perubahan
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="branches">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base">Daftar Cabang Operasional</CardTitle>
                <CardDescription>Setiap transaksi dan hak akses pengguna disaring berdasarkan cabang.</CardDescription>
              </div>
              <Sheet open={branchSheetOpen} onOpenChange={setBranchSheetOpen}>
                <SheetTrigger asChild>
                  <Button size="sm" className="bg-nexora-primary-gradient text-primary-foreground hover:opacity-95">
                    <IconPlus className="mr-1.5 size-4" stroke={2} />
                    Tambah Cabang
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>Tambah Cabang Baru</SheetTitle>
                    <SheetDescription>Kode cabang digunakan dalam pola penomoran dokumen otomatis.</SheetDescription>
                  </SheetHeader>
                  <form onSubmit={handleAddBranch} className="mt-6 space-y-4 px-1">
                    <div className="space-y-2">
                      <Label htmlFor="branchCode">Kode Cabang</Label>
                      <Input
                        id="branchCode"
                        placeholder="CAB-BDG"
                        className="font-mono uppercase"
                        value={newBranchCode}
                        onChange={(e) => setNewBranchCode(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="branchName">Nama Cabang</Label>
                      <Input
                        id="branchName"
                        placeholder="Cabang Bandung"
                        value={newBranchName}
                        onChange={(e) => setNewBranchName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="branchPhone">Telepon</Label>
                      <Input
                        id="branchPhone"
                        placeholder="022-4210-880"
                        value={newBranchPhone}
                        onChange={(e) => setNewBranchPhone(e.target.value)}
                      />
                    </div>
                    <SheetFooter className="pt-4">
                      <Button type="submit" className="bg-nexora-primary-gradient w-full text-primary-foreground">
                        Simpan Cabang
                      </Button>
                    </SheetFooter>
                  </form>
                </SheetContent>
              </Sheet>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-md border border-border/80">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead>Kode</TableHead>
                      <TableHead>Nama Cabang</TableHead>
                      <TableHead>Telepon</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {branches.map((branch) => (
                      <TableRow key={branch.id}>
                        <TableCell className="font-mono text-xs font-semibold text-primary">{branch.code}</TableCell>
                        <TableCell className="font-medium">
                          <span className="flex items-center gap-2">
                            <IconBuildingSkyscraper className="size-4 text-muted-foreground" stroke={1.75} />
                            {branch.name}
                          </span>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">{branch.phone}</TableCell>
                        <TableCell>
                          <StatusBadge status={branch.status} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="banks">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Rekening Bank Perusahaan</CardTitle>
              <CardDescription>Terhubung ke Modul Kas &amp; Bank serta informasi transfer pada faktur.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-md border border-border/80">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead>Bank</TableHead>
                      <TableHead>Nomor Rekening</TableHead>
                      <TableHead>Atas Nama</TableHead>
                      <TableHead>Mata Uang</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {INITIAL_BANKS.map((bank) => (
                      <TableRow key={bank.id}>
                        <TableCell className="font-medium">
                          <span className="flex items-center gap-2">
                            <IconBuildingBank className="size-4 text-primary" stroke={1.75} />
                            {bank.bankName}
                          </span>
                        </TableCell>
                        <TableCell className="font-mono text-xs tabular-nums">{bank.accountNumber}</TableCell>
                        <TableCell>{bank.accountHolder}</TableCell>
                        <TableCell className="font-mono text-xs">{bank.currency}</TableCell>
                        <TableCell>
                          <StatusBadge status={bank.status} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="numbering">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Format Penomoran Otomatis Dokumen</CardTitle>
              <CardDescription>
                Dihasilkan secara atomik (race-safe) per cabang dan periode bulanan.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-md border border-border/80">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead>Jenis Dokumen</TableHead>
                      <TableHead>Pola Format</TableHead>
                      <TableHead>Pratinjau Nomor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {INITIAL_SEQUENCES.map((seq) => (
                      <TableRow key={seq.docType}>
                        <TableCell className="font-medium">
                          <span className="flex items-center gap-2">
                            <IconHash className="size-4 text-muted-foreground" stroke={1.75} />
                            {seq.label}
                          </span>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">{seq.pattern}</TableCell>
                        <TableCell className="font-mono text-xs font-semibold text-primary tabular-nums">
                          {formatDocumentNumber({
                            pattern: seq.pattern,
                            prefix: seq.prefix,
                            branchCode: "HQ-JKT",
                            date: previewDate,
                            sequence: 1,
                          })}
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
