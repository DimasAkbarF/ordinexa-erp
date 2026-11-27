import type { Metadata } from "next";
import { AccountingWorkspace } from "@/components/accounting/accounting-workspace";

export const metadata: Metadata = { title: "Akuntansi Umum" };

export default function AccountingPage() {
  return <AccountingWorkspace initialTab="journals" />;
}
