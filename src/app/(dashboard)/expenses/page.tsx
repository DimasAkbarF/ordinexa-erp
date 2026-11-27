import type { Metadata } from "next";
import { ExpensesWorkspace } from "@/components/finance/expenses-workspace";

export const metadata: Metadata = { title: "Manajemen Pengeluaran" };

export default function ExpensesPage() {
  return <ExpensesWorkspace />;
}
