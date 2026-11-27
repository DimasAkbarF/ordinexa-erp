import type { Metadata } from "next";
import { IntegrationsWorkspace } from "@/components/platform/integrations-workspace";

export const metadata: Metadata = { title: "Integrasi & API" };

export default function ApiKeysPage() {
  return <IntegrationsWorkspace />;
}
