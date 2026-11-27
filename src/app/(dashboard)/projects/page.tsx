import type { Metadata } from "next";
import { ProjectsWorkspace } from "@/components/operations/projects-workspace";

export const metadata: Metadata = { title: "Manajemen Proyek" };

export default function ProjectsPage() {
  return <ProjectsWorkspace />;
}
