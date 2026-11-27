import type { Metadata } from "next";
import { AccountingWorkspace } from "@/components/accounting/accounting-workspace";

export const metadata: Metadata = { title: "Aset Tetap & Penyusutan" };

export default function FixedAssetsPage() {
  return <AccountingWorkspace initialTab="assets" />;
}
