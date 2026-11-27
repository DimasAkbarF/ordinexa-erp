import type { Metadata } from "next";
import { NotificationsWorkspace } from "@/components/platform/notifications-workspace";

export const metadata: Metadata = { title: "Notifikasi & Pengingat" };

export default function NotificationsPage() {
  return <NotificationsWorkspace />;
}
