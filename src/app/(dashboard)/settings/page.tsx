import type { Metadata } from "next";
import { SettingsWorkspace } from "@/components/platform/settings-workspace";

export const metadata: Metadata = { title: "Administrasi Sistem" };

export default function SettingsPage() {
  return <SettingsWorkspace />;
}
