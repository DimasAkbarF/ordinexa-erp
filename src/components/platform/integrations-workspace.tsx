"use client";

import { IconKey, IconPlugConnected, IconPlus, IconWebhook } from "@tabler/icons-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const API_KEYS = [
  {
    name: "Integrasi ERP Mobile & Warehouse Scanner",
    prefix: "nxr_live_8f3a••••",
    scopes: ["inventory:read", "inventory:write", "sales:read"],
    rateLimit: "120 req/mnt",
    status: "ACTIVE" as const,
  },
  {
    name: "Sinkronisasi E-Commerce Webhook",
    prefix: "nxr_live_2c91••••",
    scopes: ["sales:write", "partners:read"],
    rateLimit: "120 req/mnt",
    status: "ACTIVE" as const,
  },
];

const WEBHOOKS = [
  {
    name: "Notifikasi Pembayaran Lunas ke WhatsApp Bot",
    url: "https://hooks.nusantara.co.id/nexora/payment",
    events: "sales.invoice.paid, approval.requested",
    signing: "HMAC-SHA256",
    status: "ACTIVE" as const,
  },
];

export function IntegrationsWorkspace() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Integrasi, Public REST API & Webhook"
        description="Kelola API Key ter-hash SHA-256, outbound webhook HMAC-SHA256, serta konektor WhatsApp dan Payment Gateway."
        actions={
          <Button
            className="bg-nexora-primary-gradient text-primary-foreground shadow-xs hover:opacity-95"
            onClick={() => toast.success("API Key baru dihasilkan (disimpan sebagai hash SHA-256).")}
          >
            <IconPlus className="mr-1.5 size-4" stroke={2} />
            Buat API Key
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <IconKey className="size-4 text-primary" stroke={1.75} />
            API Keys
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs font-normal text-muted-foreground">
              /api/v1/*
            </code>
          </CardTitle>
          <CardDescription>
            Endpoint health publik tersedia di{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">/api/v1/health</code>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-md border border-border/80">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead>Nama Key</TableHead>
                  <TableHead>Prefix</TableHead>
                  <TableHead>Scopes</TableHead>
                  <TableHead>Rate Limit</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {API_KEYS.map((k) => (
                  <TableRow key={k.prefix}>
                    <TableCell className="font-medium">{k.name}</TableCell>
                    <TableCell className="font-mono text-xs text-primary">{k.prefix}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {k.scopes.map((s) => (
                          <Badge key={s} variant="secondary" className="font-mono text-[10px]">
                            {s}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{k.rateLimit}</TableCell>
                    <TableCell>
                      <StatusBadge status={k.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <IconWebhook className="size-4 text-primary" stroke={1.75} />
            Outbound Webhooks &amp; Konektor Eksternal
          </CardTitle>
          <CardDescription>
            Setiap payload ditandatangani melalui header{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
              X-Nexora-Signature
            </code>{" "}
            (HMAC-SHA256).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="overflow-x-auto rounded-md border border-border/80">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead>Webhook</TableHead>
                  <TableHead>Target URL</TableHead>
                  <TableHead>Events</TableHead>
                  <TableHead>Keamanan</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {WEBHOOKS.map((wh) => (
                  <TableRow key={wh.url}>
                    <TableCell className="font-medium">{wh.name}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{wh.url}</TableCell>
                    <TableCell className="font-mono text-xs">{wh.events}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {wh.signing}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={wh.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { name: "WhatsApp Cloud API / Fonnte", status: "Siap Dikonfigurasi" },
              { name: "Payment Gateway (Midtrans / Xendit)", status: "Siap Dikonfigurasi" },
              { name: "Impor Massal CSV / XLSX & Mutasi Bank", status: "Aktif" },
            ].map((conn) => (
              <div key={conn.name} className="flex items-center justify-between rounded-md border border-border p-3">
                <span className="flex items-center gap-2 text-xs font-medium">
                  <IconPlugConnected className="size-4 text-primary" stroke={1.75} />
                  {conn.name}
                </span>
                <Badge variant="secondary" className="text-[10px]">
                  {conn.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
