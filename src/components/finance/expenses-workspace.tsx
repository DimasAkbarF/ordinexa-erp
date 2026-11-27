"use client";

import { IconPlus, IconWallet } from "@tabler/icons-react";
import * as React from "react";
import { toast } from "sonner";
import { CurrencyInput } from "@/components/shared/currency-input";
import { PageHeader } from "@/components/shared/page-header";
import { type ErpStatus, StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { formatIDR } from "@/lib/format";

interface ExpenseRow {
  id: string;
  expenseNo: string;
  type: "OPERATIONAL" | "REIMBURSEMENT" | "PETTY_CASH";
  category: string;
  description: string;
  date: string;
  amount: string;
  status: ErpStatus;
}

const INITIAL_EXPENSES: ExpenseRow[] = [
  {
    id: "exp-1",
    expenseNo: "EXP/HQ-JKT/2026/11/00044",
    type: "OPERATIONAL",
    category: "Utilitas & Internet",
    description: "Tagihan Listrik & Fiber Kantor Pusat Nov 2026",
    date: "22 Nov 2026",
    amount: "6850000",
    status: "PAID",
  },
  {
    id: "exp-2",
    expenseNo: "EXP/HQ-JKT/2026/11/00045",
    type: "REIMBURSEMENT",
    category: "Perjalanan Dinas",
    description: "Reimbursement kunjungan klien Surabaya — Rizky Hidayat",
    date: "26 Nov 2026",
    amount: "4250000",
    status: "PENDING_APPROVAL",
  },
  {
    id: "exp-3",
    expenseNo: "EXP/HQ-JKT/2026/11/00046",
    type: "PETTY_CASH",
    category: "Konsumsi & ATK",
    description: "Pengisian kas kecil operasional gudang",
    date: "27 Nov 2026",
    amount: "1500000",
    status: "APPROVED",
  },
];

export function ExpensesWorkspace() {
  const [expenses, setExpenses] = React.useState<ExpenseRow[]>(INITIAL_EXPENSES);
  const [open, setOpen] = React.useState(false);
  const [type, setType] = React.useState<ExpenseRow["type"]>("OPERATIONAL");
  const [desc, setDesc] = React.useState("");
  const [amount, setAmount] = React.useState("1000000");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!desc.trim()) return;
    setExpenses((prev) => [
      {
        id: `exp-${prev.length + 1}`,
        expenseNo: `EXP/HQ-JKT/2026/11/${String(47 + prev.length - INITIAL_EXPENSES.length).padStart(5, "0")}`,
        type,
        category: type === "PETTY_CASH" ? "Kas Kecil" : "Operasional",
        description: desc.trim(),
        date: "28 Nov 2026",
        amount: amount || "0",
        status: "PENDING_APPROVAL",
      },
      ...prev,
    ]);
    setDesc("");
    setOpen(false);
    toast.success("Pengeluaran dicatat dan dikirim ke alur persetujuan.");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Pengeluaran & Petty Cash"
        description="Pencatatan biaya operasional, pengajuan reimbursement karyawan, kas kecil, dan pengendalian anggaran."
        actions={
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button className="bg-nexora-primary-gradient text-primary-foreground shadow-xs hover:opacity-95">
                <IconPlus className="mr-1.5 size-4" stroke={2} />
                Catat Pengeluaran
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Catat Pengeluaran Baru</SheetTitle>
                <SheetDescription>Pengeluaran di atas Rp 2,5 Jt otomatis masuk Approval Inbox.</SheetDescription>
              </SheetHeader>
              <form onSubmit={handleCreate} className="mt-6 space-y-4 px-1">
                <div className="space-y-2">
                  <Label>Jenis Pengeluaran</Label>
                  <Select value={type} onValueChange={(v) => setType(v as ExpenseRow["type"])}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="OPERATIONAL">Biaya Operasional</SelectItem>
                      <SelectItem value="REIMBURSEMENT">Reimbursement Karyawan</SelectItem>
                      <SelectItem value="PETTY_CASH">Petty Cash (Kas Kecil)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expDesc">Deskripsi</Label>
                  <Input
                    id="expDesc"
                    placeholder="Pembelian perlengkapan kantor"
                    value={desc}
                    onChange={(e) => setDesc(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expAmt">Nominal</Label>
                  <CurrencyInput id="expAmt" value={amount} onValueChange={setAmount} />
                </div>
                <SheetFooter className="pt-4">
                  <Button type="submit" className="bg-nexora-primary-gradient w-full text-primary-foreground">
                    Ajukan Pengeluaran
                  </Button>
                </SheetFooter>
              </form>
            </SheetContent>
          </Sheet>
        }
      />

      <div className="overflow-x-auto rounded-lg border border-border/80 bg-card shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead>No. Pengeluaran</TableHead>
              <TableHead>Jenis</TableHead>
              <TableHead>Deskripsi</TableHead>
              <TableHead>Tanggal</TableHead>
              <TableHead className="text-right">Nominal</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {expenses.map((exp) => (
              <TableRow key={exp.id}>
                <TableCell className="font-mono text-xs font-semibold text-primary">{exp.expenseNo}</TableCell>
                <TableCell>
                  <Badge variant="secondary" className="text-xs">
                    <IconWallet className="mr-1 size-3" stroke={1.75} />
                    {exp.type}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="font-medium">{exp.description}</div>
                  <div className="text-xs text-muted-foreground">{exp.category}</div>
                </TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">{exp.date}</TableCell>
                <TableCell className="text-right font-mono text-xs font-semibold tabular-nums">
                  {formatIDR(exp.amount, { decimals: 0 })}
                </TableCell>
                <TableCell>
                  <StatusBadge status={exp.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
