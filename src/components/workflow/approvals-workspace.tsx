"use client";

import { IconCheck, IconX } from "@tabler/icons-react";
import * as React from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { type ErpStatus, StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatIDR } from "@/lib/format";
import { authorizeApprovalActor } from "@/modules/workflow/engine";

interface ApprovalItem {
  id: string;
  docNo: string;
  module: string;
  requesterId: string;
  requesterName: string;
  amount: string;
  step: string;
  status: ErpStatus;
}

const INITIAL_QUEUE: ApprovalItem[] = [
  {
    id: "apr-1",
    docNo: "PO/HQ-JKT/2026/11/00022",
    module: "Pembelian",
    requesterId: "u-proc-1",
    requesterName: "Rama Wijaya",
    amount: "13080000",
    step: "Level 1 · FINANCE_MANAGER",
    status: "PENDING_APPROVAL",
  },
  {
    id: "apr-2",
    docNo: "EXP/HQ-JKT/2026/11/00045",
    module: "Pengeluaran",
    requesterId: "u-sales-1",
    requesterName: "Rizky Hidayat",
    amount: "4250000",
    step: "Level 1 · FINANCE_MANAGER",
    status: "PENDING_APPROVAL",
  },
];

const APPROVAL_RULES = [
  { module: "Pembelian (PO)", threshold: "Rp 10.000.000 – Rp 50.000.000", approver: "FINANCE_MANAGER", level: 1 },
  { module: "Pembelian (PO)", threshold: "> Rp 50.000.000", approver: "OWNER_DIRECTOR", level: 2 },
  { module: "Pengeluaran & Reimbursement", threshold: "> Rp 2.500.000", approver: "FINANCE_MANAGER", level: 1 },
  { module: "Jurnal Manual", threshold: "Semua nominal", approver: "FINANCE_MANAGER", level: 1 },
];

export function ApprovalsWorkspace({ initialTab = "inbox" }: { initialTab?: "inbox" | "rules" }) {
  const [queue, setQueue] = React.useState<ApprovalItem[]>(INITIAL_QUEUE);
  const currentActorId = "u-fin-mgr";

  const handleDecision = (item: ApprovalItem, decision: "APPROVED" | "REJECTED") => {
    const auth = authorizeApprovalActor({
      requesterId: item.requesterId,
      actorId: currentActorId,
      assignedApproverId: currentActorId,
    });
    if (!auth.allowed) {
      toast.error(auth.reason ?? "Tidak diizinkan menyetujui dokumen ini.");
      return;
    }
    setQueue((prev) => prev.map((q) => (q.id === item.id ? { ...q, status: decision } : q)));
    toast.success(`${item.docNo} ${decision === "APPROVED" ? "disetujui" : "ditolak"}.`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Workflow & Persetujuan Bertingkat"
        description="Approval Inbox terpusat dengan Segregation of Duties, aturan batas nominal, dan delegasi approver."
      />

      <Tabs defaultValue={initialTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="inbox">
            Approval Inbox ({queue.filter((q) => q.status === "PENDING_APPROVAL").length})
          </TabsTrigger>
          <TabsTrigger value="rules">Aturan &amp; Delegasi</TabsTrigger>
        </TabsList>

        <TabsContent value="inbox">
          <div className="overflow-x-auto rounded-lg border border-border/80 bg-card shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead>No. Dokumen</TableHead>
                  <TableHead>Modul</TableHead>
                  <TableHead>Pemohon</TableHead>
                  <TableHead className="text-right">Nominal</TableHead>
                  <TableHead>Tahap</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Tindakan</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {queue.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-mono text-xs font-semibold text-primary">{item.docNo}</TableCell>
                    <TableCell className="text-xs">{item.module}</TableCell>
                    <TableCell className="font-medium">{item.requesterName}</TableCell>
                    <TableCell className="text-right font-mono text-xs font-semibold tabular-nums">
                      {formatIDR(item.amount, { decimals: 0 })}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{item.step}</TableCell>
                    <TableCell>
                      <StatusBadge status={item.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      {item.status === "PENDING_APPROVAL" ? (
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-xs text-destructive"
                            onClick={() => handleDecision(item, "REJECTED")}
                          >
                            <IconX className="mr-1 size-3.5" stroke={2} />
                            Tolak
                          </Button>
                          <Button
                            size="sm"
                            className="bg-nexora-primary-gradient h-7 px-2.5 text-xs text-primary-foreground"
                            onClick={() => handleDecision(item, "APPROVED")}
                          >
                            <IconCheck className="mr-1 size-3.5" stroke={2} />
                            Setujui
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">Selesai</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="rules">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Matriks Aturan Persetujuan Bertingkat</CardTitle>
              <CardDescription>Pembuat dokumen dilarang menyetujui transaksinya sendiri secara otomatis.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-md border border-border/80">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead>Modul</TableHead>
                      <TableHead>Batas Nominal</TableHead>
                      <TableHead>Level</TableHead>
                      <TableHead>Role Approver</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {APPROVAL_RULES.map((r) => (
                      <TableRow key={`${r.module}-${r.level}`}>
                        <TableCell className="font-medium">{r.module}</TableCell>
                        <TableCell className="font-mono text-xs tabular-nums">{r.threshold}</TableCell>
                        <TableCell className="font-mono text-xs">Level {r.level}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="font-mono text-[11px]">
                            {r.approver}
                          </Badge>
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
