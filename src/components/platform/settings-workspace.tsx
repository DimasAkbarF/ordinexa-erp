"use client";

import { IconDatabaseExport, IconHeartbeat, IconMailCog, IconTool } from "@tabler/icons-react";
import * as React from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export function SettingsWorkspace() {
  const [maintenanceMode, setMaintenanceMode] = React.useState(false);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Administrasi Sistem"
        description="Pengaturan SMTP, backup & restore database Neon, pemantauan kesehatan layanan, dan mode pemeliharaan."
        actions={
          <Button
            className="bg-nexora-primary-gradient text-primary-foreground shadow-xs hover:opacity-95"
            onClick={() => toast.success("Backup snapshot Neon PostgreSQL dijadwalkan.")}
          >
            <IconDatabaseExport className="mr-1.5 size-4" stroke={1.75} />
            Backup Database Sekarang
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <IconHeartbeat className="size-4 text-primary" stroke={1.75} />
              Kesehatan Layanan &amp; Penyimpanan
            </CardTitle>
            <CardDescription>Status komponen runtime NEXORA ERP.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <span>Next.js App Runtime &amp; API v1</span>
              <StatusBadge status="ACTIVE" />
            </div>
            <div className="flex items-center justify-between border-b border-border pb-2">
              <span>Neon PostgreSQL (Serverless Pooled)</span>
              <StatusBadge status="ACTIVE" />
            </div>
            <div className="flex items-center justify-between">
              <span>Backup Terakhir (Terjadwal Harian 02:00 WIB)</span>
              <span className="font-mono text-xs text-muted-foreground">28 Nov 2026</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <IconMailCog className="size-4 text-primary" stroke={1.75} />
              Konfigurasi SMTP &amp; Mode Pemeliharaan
            </CardTitle>
            <CardDescription>Kredensial SMTP dienkripsi AES-256-GCM sebelum disimpan.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="smtpHost">SMTP Host</Label>
                <Input id="smtpHost" defaultValue="smtp.resend.com" className="font-mono text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="smtpPort">Port</Label>
                <Input id="smtpPort" defaultValue="587" className="font-mono text-xs" />
              </div>
            </div>
            <div className="flex items-center justify-between rounded-md border border-border bg-muted/30 p-3">
              <div className="flex items-center gap-2">
                <IconTool className="size-4 text-amber-600 dark:text-amber-400" stroke={1.75} />
                <div>
                  <div className="text-xs font-medium">Mode Pemeliharaan (Maintenance Mode)</div>
                  <div className="text-[11px] text-muted-foreground">Hanya Super Admin yang dapat mengakses sistem</div>
                </div>
              </div>
              <Switch
                checked={maintenanceMode}
                onCheckedChange={(v) => {
                  setMaintenanceMode(v);
                  toast.info(v ? "Maintenance mode diaktifkan." : "Maintenance mode dinonaktifkan.");
                }}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
