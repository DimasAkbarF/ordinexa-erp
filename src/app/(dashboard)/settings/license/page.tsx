import type { Metadata } from "next";
import { LicenseWorkspace } from "@/components/platform/license-workspace";

export const metadata: Metadata = { title: "Manajemen Lisensi" };

export default function LicensePage() {
  return <LicenseWorkspace />;
}
