import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type ErpStatus =
  | "DRAFT"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "POSTED"
  | "UNPAID"
  | "PARTIAL_PAID"
  | "PAID"
  | "OVERDUE"
  | "REJECTED"
  | "VOID"
  | "ACTIVE"
  | "INACTIVE";

const STATUS_STYLES: Record<ErpStatus, { label: string; className: string }> = {
  DRAFT: { label: "Draft", className: "bg-muted text-muted-foreground border-border" },
  PENDING_APPROVAL: {
    label: "Menunggu Persetujuan",
    className: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30",
  },
  APPROVED: {
    label: "Disetujui",
    className: "bg-primary/10 text-primary border-primary/25",
  },
  POSTED: {
    label: "Diposting",
    className: "bg-primary/12 text-primary border-primary/30",
  },
  UNPAID: {
    label: "Belum Dibayar",
    className: "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/30",
  },
  PARTIAL_PAID: {
    label: "Dibayar Sebagian",
    className: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30",
  },
  PAID: {
    label: "Lunas",
    className: "bg-primary/12 text-primary border-primary/30",
  },
  OVERDUE: {
    label: "Jatuh Tempo",
    className: "bg-destructive/10 text-destructive border-destructive/30",
  },
  REJECTED: {
    label: "Ditolak",
    className: "bg-destructive/10 text-destructive border-destructive/30",
  },
  VOID: {
    label: "Dibatalkan",
    className: "bg-muted text-muted-foreground line-through border-border",
  },
  ACTIVE: {
    label: "Aktif",
    className: "bg-primary/12 text-primary border-primary/30",
  },
  INACTIVE: {
    label: "Nonaktif",
    className: "bg-muted text-muted-foreground border-border",
  },
};

interface StatusBadgeProps {
  status: ErpStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const cfg = STATUS_STYLES[status];
  return (
    <Badge variant="outline" className={cn("font-medium", cfg.className, className)}>
      {cfg.label}
    </Badge>
  );
}
