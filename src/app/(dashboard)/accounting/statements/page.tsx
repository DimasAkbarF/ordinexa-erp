import type { Metadata } from "next";
import { AccountingWorkspace } from "@/components/accounting/accounting-workspace";

export const metadata: Metadata = { title: "Laporan Keuangan" };

export default function StatementsPage() {
  return <AccountingWorkspace initialTab="statements" />;
}
