import type { Metadata } from "next";
import { TaxWorkspace } from "@/components/tax/tax-workspace";

export const metadata: Metadata = { title: "Manajemen Pajak" };

export default function TaxPage() {
  return <TaxWorkspace />;
}
