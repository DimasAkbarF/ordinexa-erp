import { IconAlertTriangle, IconCheck } from "@tabler/icons-react";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatIDR } from "@/lib/format";
import { computeBudgetVariance } from "@/modules/accounting/engine";

const BUDGET_ITEMS = [
  {
    name: "Anggaran Operasional Kantor Pusat",
    scope: "OPERATIONAL · 2026",
    allocated: "180000000",
    actual: "156400000",
    threshold: 85,
  },
  {
    name: "Anggaran Pembelian Persediaan Q4",
    scope: "PURCHASING · Q4 2026",
    allocated: "450000000",
    actual: "312000000",
    threshold: 85,
  },
  {
    name: "Anggaran Pemasaran & Promosi",
    scope: "SALES · 2026",
    allocated: "60000000",
    actual: "63500000",
    threshold: 85,
  },
];

export function BudgetsWorkspace() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Anggaran (Budget vs Actual)"
        description="Pemantauan realisasi anggaran per departemen, proyek, operasional, dan peringatan batas anggaran."
      />

      <div className="overflow-x-auto rounded-lg border border-border/80 bg-card shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead>Pos Anggaran</TableHead>
              <TableHead className="text-right">Alokasi</TableHead>
              <TableHead className="text-right">Realisasi</TableHead>
              <TableHead className="text-right">Sisa / Selisih</TableHead>
              <TableHead className="text-right">Serapan</TableHead>
              <TableHead>Status Kontrol</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {BUDGET_ITEMS.map((b) => {
              const v = computeBudgetVariance(b.allocated, b.actual, b.threshold);
              return (
                <TableRow key={b.name}>
                  <TableCell>
                    <div className="font-medium">{b.name}</div>
                    <div className="font-mono text-[11px] text-muted-foreground">{b.scope}</div>
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs tabular-nums">
                    {formatIDR(b.allocated, { decimals: 0 })}
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs tabular-nums">
                    {formatIDR(b.actual, { decimals: 0 })}
                  </TableCell>
                  <TableCell
                    className={`text-right font-mono text-xs font-semibold tabular-nums ${
                      v.isOverBudget ? "text-destructive" : "text-primary"
                    }`}
                  >
                    {formatIDR(v.varianceAmount, { accounting: true, decimals: 0 })}
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs tabular-nums">{v.utilizationPct}%</TableCell>
                  <TableCell>
                    {v.isOverBudget ? (
                      <Badge variant="outline" className="border-destructive/30 bg-destructive/10 text-destructive">
                        <IconAlertTriangle className="mr-1 size-3" stroke={2} />
                        Melebihi Anggaran
                      </Badge>
                    ) : v.isOverAlertThreshold ? (
                      <Badge
                        variant="outline"
                        className="border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                      >
                        <IconAlertTriangle className="mr-1 size-3" stroke={2} />
                        Mendekati Batas
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">
                        <IconCheck className="mr-1 size-3" stroke={2} />
                        Aman
                      </Badge>
                    )}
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
