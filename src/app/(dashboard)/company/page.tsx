import type { Metadata } from "next";
import { CompanyWorkspace } from "@/components/company/company-workspace";

export const metadata: Metadata = {
  title: "Perusahaan & Cabang",
};

export default function CompanyPage() {
  return <CompanyWorkspace />;
}
