import { IconBell, IconBrandWhatsapp, IconMail } from "@tabler/icons-react";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";

const NOTIFICATIONS = [
  {
    id: "n-1",
    category: "LOW_STOCK",
    title: "Stok Minimum Tercapai — SKU-TNR-014",
    message: "Toner Printer LaserJet Black tersisa 8 PCS (batas min 10 PCS). Rekomendasi order +32 PCS.",
    channel: "IN_APP + WHATSAPP",
    time: "15 menit lalu",
  },
  {
    id: "n-2",
    category: "INVOICE_DUE",
    title: "Faktur Terlambat — INV/HQ-JKT/2026/10/00038",
    message: "UD Maju Jaya Mandiri melewati jatuh tempo 14 hari (Rp 16.650.000).",
    channel: "IN_APP + EMAIL",
    time: "2 jam lalu",
  },
  {
    id: "n-3",
    category: "CONTRACT_EXPIRY",
    title: "Kontrak Mendekati Masa Berakhir",
    message: "DOC-CTR-012 (PT Karya Sentosa Abadi) berakhir pada 15 Des 2026.",
    channel: "EMAIL",
    time: "Hari ini, 08:00",
  },
];

export function NotificationsWorkspace() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifikasi & Pengingat"
        description="Pusat peringatan stok minimum, faktur jatuh tempo, persetujuan, masa berlaku kontrak, serta preferensi Email & WhatsApp."
      />

      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader>
            <CardTitle className="text-base">Notifikasi Terbaru</CardTitle>
            <CardDescription>Pemicu otomatis dari seluruh modul operasional.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {NOTIFICATIONS.map((n) => (
              <div key={n.id} className="rounded-md border border-border p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-medium">
                    <IconBell className="size-4 text-primary" stroke={1.75} />
                    {n.title}
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">{n.time}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{n.message}</p>
                <div className="mt-2">
                  <Badge variant="secondary" className="font-mono text-[10px]">
                    {n.channel}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-base">Channel Pengiriman</CardTitle>
            <CardDescription>Preferensi notifikasi akun aktif.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <IconBell className="size-4 text-primary" stroke={1.75} />
                Dalam Aplikasi
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <IconMail className="size-4 text-primary" stroke={1.75} />
                Email (SMTP)
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <IconBrandWhatsapp className="size-4 text-primary" stroke={1.75} />
                WhatsApp Gateway
              </div>
              <Switch defaultChecked />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
