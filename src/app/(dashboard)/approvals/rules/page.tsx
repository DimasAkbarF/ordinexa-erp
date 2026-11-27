import type { Metadata } from "next";
import { ApprovalsWorkspace } from "@/components/workflow/approvals-workspace";

export const metadata: Metadata = { title: "Aturan Persetujuan" };

export default function ApprovalRulesPage() {
  return <ApprovalsWorkspace initialTab="rules" />;
}
