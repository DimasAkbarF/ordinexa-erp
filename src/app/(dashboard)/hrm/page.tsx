import type { Metadata } from "next";
import { HrmWorkspace } from "@/components/hrm/hrm-workspace";

export const metadata: Metadata = { title: "HRM & Payroll" };

export default function HrmPage() {
  return <HrmWorkspace />;
}
