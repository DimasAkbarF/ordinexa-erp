import type { Metadata } from "next";
import { DocumentsWorkspace } from "@/components/operations/documents-workspace";

export const metadata: Metadata = { title: "Manajemen Dokumen" };

export default function DocumentsPage() {
  return <DocumentsWorkspace />;
}
