"use client";

import { IconKey, IconShieldCheck, IconUpload } from "@tabler/icons-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function LicenseWorkspace() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Lisensi (Ed25519 Online & Offline)"
        description="Aktivasi online maupun file lisensi bertanda tangan digital Ed25519, batas pengguna, hak fitur edisi, dan masa dukungan."
        actions={
          <Button
            className="bg-nexora-primary-gradient text-primary-foreground shadow-xs hover:opacity-95"
            onClick={() => toast.info("Pilih file .nexoralic bertanda tangan Ed25519 untuk aktivasi offline.")}
          >
            <IconUpload className="mr-1.5 size-4" stroke={1.75} />
            Unggah File Lisensi (.nexoralic)
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="bg-nexora-surface-wash lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <IconShieldCheck className="size-5 text-primary" stroke={1.75} />
                NEXORA ERP — Enterprise Edition
              </CardTitle>
              <CardDescription>Terverifikasi kriptografi asimetris Ed25519 (Offline-Capable)</CardDescription>
            </div>
            <StatusBadge status="ACTIVE" />
          </CardHeader>
          <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-md border border-border bg-card p-3">
              <div className="text-xs text-muted-foreground">ID Lisensi</div>
              <div className="mt-1 font-mono text-sm font-semibold text-primary">LIC-2026-00089</div>
            </div>
            <div className="rounded-md border border-border bg-card p-3">
              <div className="text-xs text-muted-foreground">Identitas Instalasi (Fingerprint)</div>
              <div className="mt-1 font-mono text-xs font-medium">inst-jkt-001-sha256</div>
            </div>
            <div className="rounded-md border border-border bg-card p-3">
              <div className="text-xs text-muted-foreground">Kuota Pengguna Aktif</div>
              <div className="mt-1 font-mono text-sm font-semibold tabular-nums">3 / 50 Pengguna</div>
            </div>
            <div className="rounded-md border border-border bg-card p-3">
              <div className="text-xs text-muted-foreground">Berlaku &amp; Dukungan Hingga</div>
              <div className="mt-1 font-mono text-sm font-semibold tabular-nums">28 Nov 2027 (Grace 14 hr)</div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <IconKey className="size-4 text-primary" stroke={1.75} />
              Hak Fitur Modul Edisi Aktif
            </CardTitle>
            <CardDescription>Seluruh 21 modul inti aktif pada edisi Enterprise.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-1.5">
            {[
              "Dashboard",
              "Multi-Cabang",
              "RBAC & 2FA",
              "CRM",
              "Penjualan",
              "Pembelian",
              "Persediaan MWA",
              "Akuntansi Double-Entry",
              "Pajak PPN/PPh",
              "HRM & Payroll",
              "Proyek",
              "Dokumen",
              "Aset Operasional",
              "Approval Workflow",
              "Pengeluaran & Anggaran",
              "REST API & Webhook",
            ].map((mod) => (
              <Badge key={mod} variant="secondary" className="text-xs">
                {mod}
              </Badge>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
