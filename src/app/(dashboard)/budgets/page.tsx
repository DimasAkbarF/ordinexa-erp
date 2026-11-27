import type { Metadata } from "next";
import { BudgetsWorkspace } from "@/components/finance/budgets-workspace";

export const metadata: Metadata = { title: "Manajemen Anggaran" };

export default function BudgetsPage() {
  return <BudgetsWorkspace />;
}
