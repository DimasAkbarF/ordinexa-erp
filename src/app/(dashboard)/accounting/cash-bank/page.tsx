import type { Metadata } from "next";
import { AccountingWorkspace } from "@/components/accounting/accounting-workspace";

export const metadata: Metadata = { title: "Kas & Bank" };

export default function CashBankPage() {
  return <AccountingWorkspace initialTab="cashbank" />;
}
