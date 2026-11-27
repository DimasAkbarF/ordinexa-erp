"use client";

import { IconBan, IconCalendarClock, IconPlus, IconStarFilled } from "@tabler/icons-react";
import type { ColumnDef } from "@tanstack/react-table";
import * as React from "react";
import { toast } from "sonner";
import { CurrencyInput } from "@/components/shared/currency-input";
import { DataTable } from "@/components/shared/data-table";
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatIDR } from "@/lib/format";

type PartnerType = "CUSTOMER" | "LEAD" | "SUPPLIER";

interface PartnerRow {
  id: string;
  code: string;
  name: string;
  type: PartnerType;
  segment: string;
  phone: string;
  creditLimit: string;
  paymentTermDays: number;
  rating: string;
  isBlocked: boolean;
}

const INITIAL_PARTNERS: PartnerRow[] = [
  {
    id: "p-1",
    code: "CUST-001",
    name: "PT Karya Sentosa Abadi",
    type: "CUSTOMER",
    segment: "Distributor Utama",
    phone: "021-8890-1122",
    creditLimit: "250000000",
    paymentTermDays: 30,
    rating: "4.8",
    isBlocked: false,
  },
  {
    id: "p-2",
    code: "SUP-001",
    name: "CV Sumber Logistik Makmur",
    type: "SUPPLIER",
    segment: "Pemasok Bahan Baku",
    phone: "031-5521-900",
    creditLimit: "0",
    paymentTermDays: 45,
    rating: "4.6",
    isBlocked: false,
  },
  {
    id: "p-3",
    code: "LEAD-014",
    name: "PT Prima Retail Nusantara",
    type: "LEAD",
    segment: "Prospek Enterprise",
    phone: "022-7741-330",
    creditLimit: "100000000",
    paymentTermDays: 14,
    rating: "0.0",
    isBlocked: false,
  },
  {
    id: "p-4",
    code: "CUST-009",
    name: "UD Maju Jaya Mandiri",
    type: "CUSTOMER",
    segment: "Grosir Regional",
    phone: "024-3510-221",
    creditLimit: "50000000",
    paymentTermDays: 14,
    rating: "2.1",
    isBlocked: true,
  },
];

const FOLLOW_UPS = [
  {
    id: "fu-1",
    partner: "PT Prima Retail Nusantara",
    type: "FOLLOW_UP",
    subject: "Kirim penawaran harga paket distribusi Q1 2027",
    owner: "Rizky Hidayat",
    dueDate: "30 Nov 2026",
    status: "PENDING_APPROVAL" as const,
  },
  {
    id: "fu-2",
    partner: "PT Karya Sentosa Abadi",
    type: "MEETING",
    subject: "Review batas kredit dan perpanjangan kontrak tahunan",
    owner: "Siti Rahmawati",
    dueDate: "02 Des 2026",
    status: "APPROVED" as const,
  },
];

const TYPE_LABELS: Record<PartnerType, string> = {
  CUSTOMER: "Pelanggan",
  LEAD: "Lead",
  SUPPLIER: "Pemasok",
};

const partnerColumns: ColumnDef<PartnerRow>[] = [
  {
    accessorKey: "code",
    header: "Kode",
    cell: ({ row }) => <span className="font-mono text-xs font-semibold text-primary">{row.original.code}</span>,
  },
  {
    accessorKey: "name",
    header: "Nama Relasi",
    cell: ({ row }) => (
      <div>
        <div className="font-medium text-foreground">{row.original.name}</div>
        <div className="text-xs text-muted-foreground">
          {row.original.segment} &middot; {row.original.phone}
        </div>
      </div>
    ),
  },
  {
    accessorKey: "type",
    header: "Tipe",
    cell: ({ row }) => (
      <Badge variant="secondary" className="text-xs">
        {TYPE_LABELS[row.original.type]}
      </Badge>
    ),
  },
  {
    accessorKey: "creditLimit",
    header: () => <div className="text-right">Batas Kredit</div>,
    cell: ({ row }) => (
      <div className="text-right font-mono text-xs tabular-nums">
        {row.original.type === "SUPPLIER" ? "-" : formatIDR(row.original.creditLimit, { decimals: 0 })}
      </div>
    ),
  },
  {
    accessorKey: "paymentTermDays",
    header: () => <div className="text-right">Termin</div>,
    cell: ({ row }) => <div className="text-right font-mono text-xs tabular-nums">{row.original.paymentTermDays} hr</div>,
  },
  {
    accessorKey: "rating",
    header: "Evaluasi",
    cell: ({ row }) =>
      row.original.rating !== "0.0" ? (
        <span className="inline-flex items-center gap-1 font-mono text-xs tabular-nums">
          <IconStarFilled className="size-3.5 text-amber-500" />
          {row.original.rating}
        </span>
      ) : (
        <span className="text-xs text-muted-foreground">-</span>
      ),
  },
  {
    accessorKey: "isBlocked",
    header: "Status",
    cell: ({ row }) =>
      row.original.isBlocked ? (
        <Badge variant="outline" className="border-destructive/30 bg-destructive/10 text-destructive">
          <IconBan className="mr-1 size-3" stroke={2} />
          Diblokir
        </Badge>
      ) : (
        <StatusBadge status="ACTIVE" />
      ),
  },
];

export function CrmWorkspace() {
  const [partners, setPartners] = React.useState<PartnerRow[]>(INITIAL_PARTNERS);
  const [typeFilter, setTypeFilter] = React.useState<"ALL" | PartnerType | "BLOCKED">("ALL");
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [type, setType] = React.useState<PartnerType>("CUSTOMER");
  const [segment, setSegment] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [creditLimit, setCreditLimit] = React.useState("50000000");

  const filteredPartners = React.useMemo(() => {
    if (typeFilter === "ALL") return partners;
    if (typeFilter === "BLOCKED") return partners.filter((p) => p.isBlocked);
    return partners.filter((p) => p.type === typeFilter);
  }, [partners, typeFilter]);

  const handleAddPartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const prefix = type === "CUSTOMER" ? "CUST" : type === "SUPPLIER" ? "SUP" : "LEAD";
    setPartners((prev) => [
      {
        id: `p-${prev.length + 1}`,
        code: `${prefix}-${String(prev.length + 10).padStart(3, "0")}`,
        name: name.trim(),
        type,
        segment: segment.trim() || "Umum",
        phone: phone.trim() || "-",
        creditLimit: type === "SUPPLIER" ? "0" : creditLimit || "0",
        paymentTermDays: 30,
        rating: "0.0",
        isBlocked: false,
      },
      ...prev,
    ]);
    setName("");
    setSegment("");
    setPhone("");
    setSheetOpen(false);
    toast.success("Data relasi baru berhasil ditambahkan.");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="CRM & Manajemen Relasi"
        description="Kelola database pelanggan, prospek (lead), pemasok, batas kredit, jadwal follow-up, evaluasi, dan daftar blokir."
        actions={
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger asChild>
              <Button className="bg-nexora-primary-gradient text-primary-foreground shadow-xs hover:opacity-95">
                <IconPlus className="mr-1.5 size-4" stroke={2} />
                Tambah Relasi
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Tambah Relasi Baru</SheetTitle>
                <SheetDescription>Tambahkan pelanggan, calon pelanggan (lead), atau pemasok.</SheetDescription>
              </SheetHeader>
              <form onSubmit={handleAddPartner} className="mt-6 space-y-4 px-1">
                <div className="space-y-2">
                  <Label>Tipe Relasi</Label>
                  <Select value={type} onValueChange={(v) => setType(v as PartnerType)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CUSTOMER">Pelanggan</SelectItem>
                      <SelectItem value="LEAD">Calon Pelanggan (Lead)</SelectItem>
                      <SelectItem value="SUPPLIER">Pemasok (Supplier)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="partnerName">Nama Perusahaan / Perorangan</Label>
                  <Input
                    id="partnerName"
                    placeholder="PT Sinar Abadi"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="partnerSegment">Kategori / Segmen</Label>
                  <Input
                    id="partnerSegment"
                    placeholder="Distributor Regional"
                    value={segment}
                    onChange={(e) => setSegment(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="partnerPhone">Nomor Telepon</Label>
                  <Input
                    id="partnerPhone"
                    placeholder="021-555-0199"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                {type !== "SUPPLIER" ? (
                  <div className="space-y-2">
                    <Label htmlFor="creditLimit">Batas Kredit</Label>
                    <CurrencyInput id="creditLimit" value={creditLimit} onValueChange={setCreditLimit} />
                  </div>
                ) : null}
                <SheetFooter className="pt-4">
                  <Button type="submit" className="bg-nexora-primary-gradient w-full text-primary-foreground">
                    Simpan Relasi
                  </Button>
                </SheetFooter>
              </form>
            </SheetContent>
          </Sheet>
        }
      />

      <Tabs defaultValue="directory" className="space-y-4">
        <TabsList>
          <TabsTrigger value="directory">Direktori Relasi ({partners.length})</TabsTrigger>
          <TabsTrigger value="followups">Jadwal Follow-up ({FOLLOW_UPS.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="directory" className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: "ALL", label: "Semua" },
                { key: "CUSTOMER", label: "Pelanggan" },
                { key: "LEAD", label: "Lead" },
                { key: "SUPPLIER", label: "Pemasok" },
                { key: "BLOCKED", label: "Diblokir" },
              ] as const
            ).map((f) => (
              <Button
                key={f.key}
                size="sm"
                variant={typeFilter === f.key ? "default" : "outline"}
                onClick={() => setTypeFilter(f.key)}
                className="h-8 text-xs"
              >
                {f.label}
              </Button>
            ))}
          </div>

          <DataTable columns={partnerColumns} data={filteredPartners} />
        </TabsContent>

        <TabsContent value="followups">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Jadwal Tindak Lanjut &amp; Pengingat CRM</CardTitle>
              <CardDescription>Pengingat otomatis dikirim melalui notifikasi aplikasi dan email.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-md border border-border/80">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead>Relasi</TableHead>
                      <TableHead>Agenda Tindak Lanjut</TableHead>
                      <TableHead>PIC</TableHead>
                      <TableHead>Tenggat</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {FOLLOW_UPS.map((fu) => (
                      <TableRow key={fu.id}>
                        <TableCell className="font-medium">{fu.partner}</TableCell>
                        <TableCell>{fu.subject}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{fu.owner}</TableCell>
                        <TableCell className="font-mono text-xs tabular-nums">
                          <span className="inline-flex items-center gap-1.5">
                            <IconCalendarClock className="size-3.5 text-primary" stroke={1.75} />
                            {fu.dueDate}
                          </span>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={fu.status} />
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
