"use client";

import { IconShieldCheck, IconShieldOff, IconUserPlus } from "@tabler/icons-react";
import type { ColumnDef } from "@tanstack/react-table";
import * as React from "react";
import { toast } from "sonner";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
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

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  branches: string[];
  twoFactorEnabled: boolean;
  status: "ACTIVE" | "INACTIVE";
}

const INITIAL_USERS: UserRow[] = [
  {
    id: "u-1",
    name: "Budi Santoso",
    email: "budi.santoso@nusantara.co.id",
    role: "SUPER_ADMIN",
    branches: ["HQ-JKT", "CAB-SBY"],
    twoFactorEnabled: true,
    status: "ACTIVE",
  },
  {
    id: "u-2",
    name: "Siti Rahmawati",
    email: "siti.rahma@nusantara.co.id",
    role: "FINANCE_MANAGER",
    branches: ["HQ-JKT", "CAB-SBY"],
    twoFactorEnabled: true,
    status: "ACTIVE",
  },
  {
    id: "u-3",
    name: "Andi Pratama",
    email: "andi.pratama@nusantara.co.id",
    role: "WAREHOUSE_MANAGER",
    branches: ["CAB-SBY"],
    twoFactorEnabled: false,
    status: "ACTIVE",
  },
];

const RBAC_MATRIX = [
  { module: "Perusahaan & Cabang", menu: "company:branches", view: true, create: true, edit: true, approve: false },
  { module: "Pengguna & Akses", menu: "users:accounts", view: true, create: true, edit: true, approve: false },
  { module: "Penjualan", menu: "sales:invoices", view: true, create: true, edit: true, approve: true },
  { module: "Pembelian", menu: "purchasing:orders", view: true, create: true, edit: true, approve: true },
  { module: "Akuntansi", menu: "accounting:journals", view: true, create: true, edit: false, approve: true },
  { module: "HRM & Payroll", menu: "hrm:payroll", view: false, create: false, edit: false, approve: false },
];

const LOGIN_HISTORY = [
  {
    id: "lh-1",
    email: "budi.santoso@nusantara.co.id",
    ip: "103.47.132.18",
    device: "Chrome 134 / Linux",
    status: "APPROVED" as const,
    time: "28 Nov 2026, 08:14 WIB",
  },
  {
    id: "lh-2",
    email: "andi.pratama@nusantara.co.id",
    ip: "182.253.88.104",
    device: "Edge 134 / Windows",
    status: "REJECTED" as const,
    time: "28 Nov 2026, 07:52 WIB",
  },
];

const userColumns: ColumnDef<UserRow>[] = [
  {
    accessorKey: "name",
    header: "Nama Pengguna",
    cell: ({ row }) => (
      <div>
        <div className="font-medium text-foreground">{row.original.name}</div>
        <div className="text-xs text-muted-foreground">{row.original.email}</div>
      </div>
    ),
  },
  {
    accessorKey: "role",
    header: "Role",
    cell: ({ row }) => (
      <Badge variant="secondary" className="font-mono text-[11px]">
        {row.original.role}
      </Badge>
    ),
  },
  {
    accessorKey: "branches",
    header: "Akses Cabang",
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-1">
        {row.original.branches.map((code) => (
          <Badge key={code} variant="outline" className="font-mono text-[10px]">
            {code}
          </Badge>
        ))}
      </div>
    ),
  },
  {
    accessorKey: "twoFactorEnabled",
    header: "2FA",
    cell: ({ row }) =>
      row.original.twoFactorEnabled ? (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
          <IconShieldCheck className="size-4" stroke={1.75} />
          Aktif
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <IconShieldOff className="size-4" stroke={1.75} />
          Belum
        </span>
      ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
];

export function UsersWorkspace() {
  const [users, setUsers] = React.useState<UserRow[]>(INITIAL_USERS);
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [newName, setNewName] = React.useState("");
  const [newEmail, setNewEmail] = React.useState("");
  const [newRole, setNewRole] = React.useState("ACCOUNTANT");
  const [selectedRole, setSelectedRole] = React.useState("FINANCE_MANAGER");

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    setUsers((prev) => [
      ...prev,
      {
        id: `u-${prev.length + 1}`,
        name: newName.trim(),
        email: newEmail.trim().toLowerCase(),
        role: newRole,
        branches: ["HQ-JKT"],
        twoFactorEnabled: false,
        status: "ACTIVE",
      },
    ]);
    setNewName("");
    setNewEmail("");
    setSheetOpen(false);
    toast.success("Pengguna baru berhasil ditambahkan.");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pengguna & Hak Akses (RBAC)"
        description="Kelola akun pengguna, pembatasan data cabang, matriks izin 3 tingkat, status 2FA, dan riwayat login."
        actions={
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger asChild>
              <Button className="bg-nexora-primary-gradient text-primary-foreground shadow-xs hover:opacity-95">
                <IconUserPlus className="mr-1.5 size-4" stroke={1.75} />
                Tambah Pengguna
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Tambah Pengguna Baru</SheetTitle>
                <SheetDescription>Tetapkan role dan cabang operasional untuk pengguna.</SheetDescription>
              </SheetHeader>
              <form onSubmit={handleCreateUser} className="mt-6 space-y-4 px-1">
                <div className="space-y-2">
                  <Label htmlFor="userName">Nama Lengkap</Label>
                  <Input
                    id="userName"
                    placeholder="Dewi Lestari"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="userEmail">Email Perusahaan</Label>
                  <Input
                    id="userEmail"
                    type="email"
                    placeholder="dewi@nusantara.co.id"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Role Default</Label>
                  <Select value={newRole} onValueChange={setNewRole}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="FINANCE_MANAGER">FINANCE_MANAGER</SelectItem>
                      <SelectItem value="ACCOUNTANT">ACCOUNTANT</SelectItem>
                      <SelectItem value="SALES_STAFF">SALES_STAFF</SelectItem>
                      <SelectItem value="PROCUREMENT_STAFF">PROCUREMENT_STAFF</SelectItem>
                      <SelectItem value="WAREHOUSE_MANAGER">WAREHOUSE_MANAGER</SelectItem>
                      <SelectItem value="HR_PAYROLL">HR_PAYROLL</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <SheetFooter className="pt-4">
                  <Button type="submit" className="bg-nexora-primary-gradient w-full text-primary-foreground">
                    Simpan Pengguna
                  </Button>
                </SheetFooter>
              </form>
            </SheetContent>
          </Sheet>
        }
      />

      <Tabs defaultValue="users" className="space-y-4">
        <TabsList>
          <TabsTrigger value="users">Daftar Pengguna ({users.length})</TabsTrigger>
          <TabsTrigger value="roles">Matriks Role &amp; Permission</TabsTrigger>
          <TabsTrigger value="security">Riwayat Login</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <DataTable columns={userColumns} data={users} />
        </TabsContent>

        <TabsContent value="roles">
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-base">Matriks Izin 3 Tingkat (Modul → Menu → Tindakan)</CardTitle>
                <CardDescription>Diterapkan di server melalui wrapper createProtectedAction.</CardDescription>
              </div>
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger className="w-56 font-mono text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SUPER_ADMIN">SUPER_ADMIN</SelectItem>
                  <SelectItem value="FINANCE_MANAGER">FINANCE_MANAGER</SelectItem>
                  <SelectItem value="ACCOUNTANT">ACCOUNTANT</SelectItem>
                  <SelectItem value="WAREHOUSE_MANAGER">WAREHOUSE_MANAGER</SelectItem>
                </SelectContent>
              </Select>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-md border border-border/80">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead>Modul</TableHead>
                      <TableHead>Key Menu</TableHead>
                      <TableHead className="text-center">View</TableHead>
                      <TableHead className="text-center">Create</TableHead>
                      <TableHead className="text-center">Edit</TableHead>
                      <TableHead className="text-center">Approve</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {RBAC_MATRIX.map((row) => (
                      <TableRow key={row.menu}>
                        <TableCell className="font-medium">{row.module}</TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">{row.menu}</TableCell>
                        <TableCell className="text-center">
                          <Checkbox defaultChecked={row.view} aria-label={`${row.menu} view`} />
                        </TableCell>
                        <TableCell className="text-center">
                          <Checkbox defaultChecked={row.create} aria-label={`${row.menu} create`} />
                        </TableCell>
                        <TableCell className="text-center">
                          <Checkbox defaultChecked={row.edit} aria-label={`${row.menu} edit`} />
                        </TableCell>
                        <TableCell className="text-center">
                          <Checkbox defaultChecked={row.approve} aria-label={`${row.menu} approve`} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Riwayat Login &amp; Keamanan Akun</CardTitle>
              <CardDescription>
                Akun terkunci otomatis 30 menit setelah 5 percobaan gagal berturut-turut.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-md border border-border/80">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead>Email</TableHead>
                      <TableHead>Alamat IP</TableHead>
                      <TableHead>Perangkat</TableHead>
                      <TableHead>Waktu</TableHead>
                      <TableHead>Hasil</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {LOGIN_HISTORY.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.email}</TableCell>
                        <TableCell className="font-mono text-xs tabular-nums">{item.ip}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{item.device}</TableCell>
                        <TableCell className="font-mono text-xs tabular-nums">{item.time}</TableCell>
                        <TableCell>
                          <StatusBadge status={item.status} />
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
