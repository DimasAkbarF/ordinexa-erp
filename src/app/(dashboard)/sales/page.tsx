import type { Metadata } from "next";
import { SalesWorkspace } from "@/components/sales/sales-workspace";

export const metadata: Metadata = {
  title: "Manajemen Penjualan",
};

export default function SalesPage() {
  return <SalesWorkspace />;
}
