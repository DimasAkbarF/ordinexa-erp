import { IconTool } from "@tabler/icons-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const OP_ASSETS = [
  {
    tag: "OP-VEH-001",
    name: "Mobil Box Mitsubishi L300 (B 9120 KXA)",
    location: "Gudang Jakarta (HQ-JKT)",
    custodian: "Tim Logistik Jakarta",
    fixedAssetRef: "AST-001",
    nextMaintenance: "10 Des 2026",
    condition: "GOOD",
  },
  {
    tag: "OP-IT-014",
    name: "Rack Server Dell PowerEdge R550",
    location: "Ruang Server HQ-JKT",
    custodian: "Budi Santoso",
    fixedAssetRef: "AST-002",
    nextMaintenance: "01 Jan 2027",
    condition: "GOOD",
  },
  {
    tag: "OP-WH-008",
    name: "Hand Pallet Hydraulic 3 Ton",
    location: "Gudang Surabaya (CAB-SBY)",
    custodian: "Andi Pratama",
    fixedAssetRef: "-",
    nextMaintenance: "30 Nov 2026",
    condition: "NEEDS_SERVICE",
  },
];

export function AssetsWorkspace() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Aset Operasional"
        description="Registrasi aset, penempatan lokasi & penanggung jawab, jadwal pemeliharaan, dan sinkronisasi dengan Aset Tetap Akuntansi."
      />
      <div className="overflow-x-auto rounded-lg border border-border/80 bg-card shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead>Tag Aset</TableHead>
              <TableHead>Nama Aset &amp; Lokasi</TableHead>
              <TableHead>Penanggung Jawab</TableHead>
              <TableHead>Ref. Aset Tetap</TableHead>
              <TableHead>Jadwal Servis</TableHead>
              <TableHead>Kondisi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {OP_ASSETS.map((a) => (
              <TableRow key={a.tag}>
                <TableCell className="font-mono text-xs font-semibold text-primary">{a.tag}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 font-medium">
                    <IconTool className="size-4 text-muted-foreground" stroke={1.75} />
                    {a.name}
                  </div>
                  <div className="text-xs text-muted-foreground">{a.location}</div>
                </TableCell>
                <TableCell className="text-xs">{a.custodian}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="font-mono text-[10px]">
                    {a.fixedAssetRef}
                  </Badge>
                </TableCell>
                <TableCell className="font-mono text-xs tabular-nums">{a.nextMaintenance}</TableCell>
                <TableCell>
                  <StatusBadge status={a.condition === "GOOD" ? "ACTIVE" : "PENDING_APPROVAL"} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
