import { IconFolders } from "@tabler/icons-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatIDR } from "@/lib/format";
import { computeBudgetVariance } from "@/modules/accounting/engine";

const PROJECTS = [
  {
    code: "PRJ-2026-01",
    name: "Renovasi Gudang Distribusi Surabaya",
    pm: "Andi Pratama",
    targetEnd: "20 Des 2026",
    budget: "220000000",
    actual: "164500000",
    progress: 75,
    status: "ACTIVE" as const,
  },
  {
    code: "PRJ-2026-02",
    name: "Implementasi Barcode & Rak Multi-Gudang",
    pm: "Budi Santoso",
    targetEnd: "15 Jan 2027",
    budget: "85000000",
    actual: "38000000",
    progress: 45,
    status: "ACTIVE" as const,
  },
];

export function ProjectsWorkspace() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Proyek"
        description="Pemantauan tim proyek, milestone, progres pekerjaan, serta kontrol anggaran vs biaya aktual proyek."
      />
      <div className="overflow-x-auto rounded-lg border border-border/80 bg-card shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead>Kode</TableHead>
              <TableHead>Nama Proyek &amp; PM</TableHead>
              <TableHead>Tenggat</TableHead>
              <TableHead className="text-right">Anggaran</TableHead>
              <TableHead className="text-right">Biaya Aktual</TableHead>
              <TableHead className="text-right">Progres</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {PROJECTS.map((p) => {
              const v = computeBudgetVariance(p.budget, p.actual);
              return (
                <TableRow key={p.code}>
                  <TableCell className="font-mono text-xs font-semibold text-primary">{p.code}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 font-medium">
                      <IconFolders className="size-4 text-primary" stroke={1.75} />
                      {p.name}
                    </div>
                    <div className="text-xs text-muted-foreground">PM: {p.pm}</div>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{p.targetEnd}</TableCell>
                  <TableCell className="text-right font-mono text-xs tabular-nums">
                    {formatIDR(p.budget, { decimals: 0 })}
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs tabular-nums">
                    <div>{formatIDR(p.actual, { decimals: 0 })}</div>
                    <div className="text-[11px] text-muted-foreground">Serapan {v.utilizationPct}%</div>
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs font-semibold text-primary tabular-nums">
                    {p.progress}%
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={p.status} />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
