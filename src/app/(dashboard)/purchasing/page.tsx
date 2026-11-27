import type { Metadata } from "next";
import { PurchasingWorkspace } from "@/components/purchasing/purchasing-workspace";

export const metadata: Metadata = {
  title: "Manajemen Pembelian",
};

export default function PurchasingPage() {
  return <PurchasingWorkspace />;
}
