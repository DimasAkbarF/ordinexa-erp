import type { Metadata } from "next";
import { AssetsWorkspace } from "@/components/operations/assets-workspace";

export const metadata: Metadata = { title: "Aset Operasional" };

export default function AssetsPage() {
  return <AssetsWorkspace />;
}
