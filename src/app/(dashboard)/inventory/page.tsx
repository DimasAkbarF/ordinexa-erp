import type { Metadata } from "next";
import { InventoryWorkspace } from "@/components/inventory/inventory-workspace";

export const metadata: Metadata = {
  title: "Persediaan & Gudang",
};

export default function InventoryPage() {
  return <InventoryWorkspace />;
}
