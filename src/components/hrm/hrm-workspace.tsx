"use client";

import {
  IconCalculator,
  IconCalendarEvent,
  IconIdBadge2,
  IconMapPinCheck,
  IconReceiptTax,
  IconUsers,
} from "@tabler/icons-react";
import * as React from "react";
import { CurrencyInput } from "@/components/shared/currency-input";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { sumMoney } from "@/lib/decimal";
import { formatIDR } from "@/lib/format";
import { calculateIndonesianPayroll, type PtkpStatus } from "@/modules/hrm/payroll";

interface EmployeeRow {
  empNo: string;
  name: string;
  department: string;
  jobTitle: string;
  contract: "PKWTT" | "PKWT";
  ptkp: PtkpStatus;
  baseSalary: string;
  allowances: string;
}

const EMPLOYEES: EmployeeRow[] = [
  {
    empNo: "EMP-001",
    name: "Siti Rahmawati",
    department: "Keuangan & Akuntansi",
    jobTitle: "Manajer Keuangan",
    contract: "PKWTT",
    ptkp: "K/1",
    baseSalary: "14500000",
    allowances: "1500000",
  },
  {
    empNo: "EMP-002",
    name: "Rizky Hidayat",
    department: "Penjualan & CRM",
    jobTitle: "Senior Account Executive",
    contract: "PKWTT",
    ptkp: "TK/0",
    baseSalary: "8500000",
    allowances: "1000000",
  },
  {
    empNo: "EMP-003",
    name: "Andi Pratama",
    department: "Operasional & Gudang",
    jobTitle: "Kepala Gudang Surabaya",
    contract: "PKWT",
    ptkp: "K/2",
    baseSalary: "7500000",
    allowances: "750000",
  },
];

const ATTENDANCE_TODAY = [
  { name: "Siti Rahmawati", method: "GPS Geofence", clockIn: "08:02 WIB", late: "0 mnt", status: "APPROVED" as const },
  { name: "Rizky Hidayat", method: "QR Dinamis", clockIn: "08:18 WIB", late: "18 mnt", status: "PENDING_APPROVAL" as const },
  { name: "Andi Pratama", method: "GPS Geofence", clockIn: "07:55 WIB", late: "0 mnt", status: "APPROVED" as const },
];

export function HrmWorkspace() {
  const [simBase, setSimBase] = React.useState("12000000");
  const [simAllow, setSimAllow] = React.useState("1000000");
  const [simPtkp, setSimPtkp] = React.useState<PtkpStatus>("K/1");

  const payrollRows = React.useMemo(
    () =>
      EMPLOYEES.map((emp) => ({
        ...emp,
        calc: calculateIndonesianPayroll({
          baseSalary: emp.baseSalary,
          allowances: emp.allowances,
          ptkpStatus: emp.ptkp,
        }),
      })),
    [],
  );

  const simResult = React.useMemo(
    () =>
      calculateIndonesianPayroll({
        baseSalary: simBase || "0",
        allowances: simAllow || "0",
        ptkpStatus: simPtkp,
      }),
    [simBase, simAllow, simPtkp],
  );

  const totalGross = sumMoney(payrollRows.map((r) => r.calc.grossCashIncome));
  const totalPph21 = sumMoney(payrollRows.map((r) => r.calc.pph21Amount));
  const totalNet = sumMoney(payrollRows.map((r) => r.calc.netSalary));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Human Resource Management (HRM & Payroll)"
        description="Database karyawan, kehadiran GPS/QR, cuti, serta kalkulasi otomatis BPJS Kesehatan/TK dan PPh 21 TER (PP 58/2023)."
        actions={
          <Sheet>
            <SheetTrigger asChild>
              <Button className="bg-nexora-primary-gradient text-primary-foreground shadow-xs hover:opacity-95">
                <IconCalculator className="mr-1.5 size-4" stroke={1.75} />
                Simulasi Slip Gaji
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Simulasi BPJS &amp; PPh 21 TER</SheetTitle>
                <SheetDescription>Perhitungan presisi decimal.js sesuai batas upah BPJS &amp; PTKP.</SheetDescription>
              </SheetHeader>
              <div className="mt-6 space-y-4 px-1">
                <div className="space-y-2">
                  <Label htmlFor="simBase">Gaji Pokok</Label>
                  <CurrencyInput id="simBase" value={simBase} onValueChange={setSimBase} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="simAllow">Tunjangan Tetap</Label>
                  <CurrencyInput id="simAllow" value={simAllow} onValueChange={setSimAllow} />
                </div>
                <div className="space-y-2">
                  <Label>Status PTKP</Label>
                  <Select value={simPtkp} onValueChange={(v) => setSimPtkp(v as PtkpStatus)}>
                    <SelectTrigger className="font-mono text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(["TK/0", "TK/1", "TK/2", "K/0", "K/1", "K/2", "K/3"] as const).map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5 rounded-md border border-border bg-muted/30 p-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Penghasilan Bruto Kas</span>
                    <span className="font-mono tabular-nums">{formatIDR(simResult.grossCashIncome, { decimals: 0 })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">BPJS Perusahaan (Kes/JHT/JKK/JKM/JP)</span>
                    <span className="font-mono tabular-nums">{formatIDR(simResult.totalBpjsCompany, { decimals: 0 })}</span>
                  </div>
                  <div className="flex justify-between text-destructive">
                    <span>Potongan BPJS Karyawan</span>
                    <span className="font-mono tabular-nums">
                      ({formatIDR(simResult.totalBpjsEmployee, { decimals: 0 })})
                    </span>
                  </div>
                  <div className="flex justify-between text-destructive">
                    <span>
                      PPh 21 TER {simResult.terCategory} ({simResult.terRatePct}%)
                    </span>
                    <span className="font-mono tabular-nums">({formatIDR(simResult.pph21Amount, { decimals: 0 })})</span>
                  </div>
                  <div className="flex justify-between border-t border-border pt-1.5 font-semibold text-primary">
                    <span>Take-Home Pay (Net)</span>
                    <span className="font-mono tabular-nums">{formatIDR(simResult.netSalary, { decimals: 0 })}</span>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Karyawan Aktif</CardTitle>
            <IconUsers className="size-4 text-primary" stroke={1.75} />
          </CardHeader>
          <CardContent className="text-right font-mono text-xl font-semibold tabular-nums">{EMPLOYEES.length}</CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Total Gaji Bruto / Bln</CardTitle>
            <IconIdBadge2 className="size-4 text-primary" stroke={1.75} />
          </CardHeader>
          <CardContent className="text-right font-mono text-xl font-semibold tabular-nums">
            {formatIDR(totalGross, { decimals: 0 })}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Total PPh 21 TER</CardTitle>
            <IconReceiptTax className="size-4 text-muted-foreground" stroke={1.75} />
          </CardHeader>
          <CardContent className="text-right font-mono text-xl font-semibold tabular-nums">
            {formatIDR(totalPph21, { decimals: 0 })}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Total Take-Home Pay</CardTitle>
            <IconCalendarEvent className="size-4 text-primary" stroke={1.75} />
          </CardHeader>
          <CardContent className="text-right font-mono text-xl font-semibold text-primary tabular-nums">
            {formatIDR(totalNet, { decimals: 0 })}
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="payroll" className="space-y-4">
        <TabsList>
          <TabsTrigger value="payroll">Penggajian (BPJS &amp; PPh 21 TER)</TabsTrigger>
          <TabsTrigger value="attendance">Kehadiran GPS / QR</TabsTrigger>
        </TabsList>

        <TabsContent value="payroll">
          <div className="overflow-x-auto rounded-lg border border-border/80 bg-card shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead>NIP &amp; Karyawan</TableHead>
                  <TableHead>PTKP / TER</TableHead>
                  <TableHead className="text-right">Bruto Kas</TableHead>
                  <TableHead className="text-right">BPJS Kary.</TableHead>
                  <TableHead className="text-right">PPh 21</TableHead>
                  <TableHead className="text-right">Take-Home Pay</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payrollRows.map((row) => (
                  <TableRow key={row.empNo}>
                    <TableCell>
                      <div className="font-medium">{row.name}</div>
                      <div className="text-xs text-muted-foreground">
                        <span className="font-mono text-primary">{row.empNo}</span> &middot; {row.jobTitle} ({row.contract})
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="font-mono text-[11px]">
                        {row.ptkp} · TER {row.calc.terCategory} ({row.calc.terRatePct}%)
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums">
                      {formatIDR(row.calc.grossCashIncome, { decimals: 0 })}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs text-destructive tabular-nums">
                      ({formatIDR(row.calc.totalBpjsEmployee, { decimals: 0 })})
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs text-destructive tabular-nums">
                      ({formatIDR(row.calc.pph21Amount, { decimals: 0 })})
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-semibold text-primary tabular-nums">
                      {formatIDR(row.calc.netSalary, { decimals: 0 })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="attendance">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Log Kehadiran Harian (28 Nov 2026)</CardTitle>
              <CardDescription>Absensi berbasis lokasi GPS Geofence &amp; QR dinamis per cabang.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-md border border-border/80">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead>Karyawan</TableHead>
                      <TableHead>Metode</TableHead>
                      <TableHead>Jam Masuk</TableHead>
                      <TableHead className="text-right">Keterlambatan</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ATTENDANCE_TODAY.map((att) => (
                      <TableRow key={att.name}>
                        <TableCell className="font-medium">{att.name}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <IconMapPinCheck className="size-3.5 text-primary" stroke={1.75} />
                            {att.method}
                          </span>
                        </TableCell>
                        <TableCell className="font-mono text-xs tabular-nums">{att.clockIn}</TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums">{att.late}</TableCell>
                        <TableCell>
                          <StatusBadge status={att.status} />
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
