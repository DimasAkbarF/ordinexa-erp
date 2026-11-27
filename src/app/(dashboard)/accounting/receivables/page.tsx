import type { Metadata } from "next";
import { AccountingWorkspace } from "@/components/accounting/accounting-workspace";

export const metadata: Metadata = { title: "Piutang & Utang (AR/AP)" };

export default function ReceivablesPage() {
  return <AccountingWorkspace initialTab="arap" />;
}
