import type { Metadata } from "next";
import { CrmWorkspace } from "@/components/crm/crm-workspace";

export const metadata: Metadata = {
  title: "CRM & Manajemen Relasi",
};

export default function CrmPage() {
  return <CrmWorkspace />;
}
