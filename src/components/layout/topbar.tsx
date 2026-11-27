"use client";

import { IconBell, IconMoon, IconSearch, IconSun } from "@tabler/icons-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import * as React from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

// bundle-dynamic-imports: hanya dimuat saat user membuka pencarian Ctrl+K
const GlobalCommandMenu = dynamic(
  () => import("./global-command-menu").then((m) => m.GlobalCommandMenu),
  { ssr: false },
);

// js-index-maps / rendering-hoist-jsx: hoisted di module level, 0 alokasi ulang per render
const PAGE_LABELS: Record<string, string> = {
  "/company": "Perusahaan & Cabang",
  "/users": "Pengguna & Hak Akses",
  "/crm": "CRM & Manajemen Relasi",
  "/inventory": "Persediaan & Gudang",
  "/sales": "Manajemen Penjualan",
  "/purchasing": "Manajemen Pembelian",
  "/accounting": "Akuntansi Umum",
  "/accounting/receivables": "Piutang & Utang (AR/AP)",
  "/accounting/cash-bank": "Kas & Bank",
  "/accounting/statements": "Laporan Keuangan",
  "/accounting/fixed-assets": "Aset Tetap & Penyusutan",
  "/tax": "Manajemen Pajak",
  "/approvals": "Approval Inbox",
  "/approvals/rules": "Alur Persetujuan",
  "/expenses": "Manajemen Pengeluaran",
  "/budgets": "Manajemen Anggaran",
  "/hrm": "HRM & Payroll",
  "/projects": "Manajemen Proyek",
  "/documents": "Manajemen Dokumen",
  "/assets": "Aset Operasional",
  "/reports": "Laporan & Analitik",
  "/notifications": "Notifikasi & Pengingat",
  "/settings": "Administrasi Sistem",
  "/settings/license": "Manajemen Lisensi",
  "/settings/api-keys": "Integrasi & API",
};

export function Topbar() {
  const { resolvedTheme, setTheme } = useTheme();
  const pathname = usePathname();
  const [commandOpen, setCommandOpen] = React.useState(false);

  const pageLabel = PAGE_LABELS[pathname] ?? "Dashboard Eksekutif";

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-background/95 px-4 backdrop-blur-xs">
      <div className="flex items-center gap-2">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbPage className="font-medium">{pageLabel}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCommandOpen(true)}
          className="h-8 w-44 justify-between text-xs text-muted-foreground sm:w-64"
        >
          <span className="flex items-center gap-2">
            <IconSearch className="size-3.5" stroke={1.75} />
            <span>Cari menu atau modul...</span>
          </span>
          <kbd className="pointer-events-none hidden rounded border border-border bg-muted px-1.5 font-mono text-[10px] font-medium sm:inline-block">
            Ctrl K
          </kbd>
        </Button>

        <Button variant="ghost" size="icon" asChild className="relative size-8" aria-label="Notifikasi">
          <Link href="/notifications">
            <IconBell className="size-4" stroke={1.75} />
            <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-primary" />
          </Link>
        </Button>

        <Button
          variant="ghost"
          size="icon"
          aria-label="Ubah tema warna"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          className="size-8"
        >
          <IconSun className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" stroke={1.75} />
          <IconMoon
            className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100"
            stroke={1.75}
          />
        </Button>
      </div>

      {commandOpen ? <GlobalCommandMenu open={commandOpen} onOpenChange={setCommandOpen} /> : null}
    </header>
  );
}
