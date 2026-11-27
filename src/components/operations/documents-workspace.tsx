import { IconAlertTriangle, IconFiles } from "@tabler/icons-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const DOCUMENTS = [
  {
    docNo: "DOC-CTR-012",
    title: "Kontrak Distribusi Tahunan — PT Karya Sentosa Abadi",
    category: "CONTRACT",
    version: "v2",
    expiresAt: "15 Des 2026",
    expiringSoon: true,
    status: "APPROVED" as const,
  },
  {
    docNo: "DOC-SOP-004",
    title: "SOP Stock Opname & Penanganan Barang Rusak",
    category: "SOP",
    version: "v3",
    expiresAt: "-",
    expiringSoon: false,
    status: "APPROVED" as const,
  },
  {
    docNo: "DOC-LGL-001",
    title: "Surat Pengukuhan PKP & NPWP Perusahaan",
    category: "LEGAL",
    version: "v1",
    expiresAt: "-",
    expiringSoon: false,
    status: "APPROVED" as const,
  },
];

export function DocumentsWorkspace() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Dokumen & Kontrak"
        description="Repositori dokumen terpusat dengan kontrol versi, hak akses, arsip digital, dan pengingat masa berlaku kontrak."
      />
      <div className="overflow-x-auto rounded-lg border border-border/80 bg-card shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead>No. Dokumen</TableHead>
              <TableHead>Judul Dokumen</TableHead>
              <TableHead>Kategori</TableHead>
              <TableHead>Versi</TableHead>
              <TableHead>Masa Berlaku</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {DOCUMENTS.map((doc) => (
              <TableRow key={doc.docNo}>
                <TableCell className="font-mono text-xs font-semibold text-primary">{doc.docNo}</TableCell>
                <TableCell className="font-medium">
                  <span className="flex items-center gap-2">
                    <IconFiles className="size-4 text-muted-foreground" stroke={1.75} />
                    {doc.title}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="font-mono text-[10px]">
                    {doc.category}
                  </Badge>
                </TableCell>
                <TableCell className="font-mono text-xs">{doc.version}</TableCell>
                <TableCell className="font-mono text-xs">
                  {doc.expiringSoon ? (
                    <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                      <IconAlertTriangle className="size-3.5" stroke={2} />
                      {doc.expiresAt}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">{doc.expiresAt}</span>
                  )}
                </TableCell>
                <TableCell>
                  <StatusBadge status={doc.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
