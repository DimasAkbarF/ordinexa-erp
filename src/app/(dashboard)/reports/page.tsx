import type { Metadata } from "next";
import { ReportsWorkspace } from "@/components/platform/reports-workspace";

export const metadata: Metadata = { title: "Laporan & Analitik" };

export default function ReportsPage() {
  return <ReportsWorkspace />;
}
