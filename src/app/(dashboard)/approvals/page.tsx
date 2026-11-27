import type { Metadata } from "next";
import { ApprovalsWorkspace } from "@/components/workflow/approvals-workspace";

export const metadata: Metadata = { title: "Approval Inbox" };

export default function ApprovalsPage() {
  return <ApprovalsWorkspace initialTab="inbox" />;
}
