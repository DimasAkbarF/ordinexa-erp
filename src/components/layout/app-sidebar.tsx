"use client";

import { IconBuilding, IconCheck, IconChevronDown, IconHexagonLetterN } from "@tabler/icons-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { NEXORA_NAV_GROUPS } from "@/config/navigation";

const DEMO_BRANCHES = [
  { id: "hq", code: "HQ-JKT", name: "Kantor Pusat — Jakarta" },
  { id: "sby", code: "CAB-SBY", name: "Cabang Surabaya" },
  { id: "bdg", code: "CAB-BDG", name: "Cabang Bandung" },
];

export function AppSidebar() {
  const pathname = usePathname();
  const [activeBranch, setActiveBranch] = React.useState(DEMO_BRANCHES[0]);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center gap-2.5 px-2 py-1.5">
              <div className="bg-nexora-primary-gradient flex size-8 shrink-0 items-center justify-center rounded-md text-primary-foreground shadow-xs">
                <IconHexagonLetterN className="size-5" stroke={2} />
              </div>
              <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate text-sm font-semibold tracking-tight text-foreground">NEXORA ERP</span>
                <span className="truncate text-[11px] text-muted-foreground">Enterprise UKM Suite</span>
              </div>
            </div>
          </SidebarMenuItem>

          <SidebarMenuItem className="pt-1">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton size="sm" className="w-full justify-between border border-sidebar-border bg-card">
                  <span className="flex items-center gap-2 truncate">
                    <IconBuilding className="size-4 shrink-0 text-primary" stroke={1.75} />
                    <span className="truncate text-xs font-medium">{activeBranch.name}</span>
                  </span>
                  <IconChevronDown className="size-3.5 shrink-0 text-muted-foreground" stroke={1.75} />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-60">
                <DropdownMenuLabel className="text-xs text-muted-foreground">Pilih Cabang Aktif</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {DEMO_BRANCHES.map((branch) => (
                  <DropdownMenuItem
                    key={branch.id}
                    onClick={() => setActiveBranch(branch)}
                    className="flex items-center justify-between text-xs"
                  >
                    <div className="flex flex-col">
                      <span className="font-medium">{branch.name}</span>
                      <span className="font-mono text-[10px] text-muted-foreground">{branch.code}</span>
                    </div>
                    {activeBranch.id === branch.id ? (
                      <IconCheck className="size-4 text-primary" stroke={2} />
                    ) : null}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {NEXORA_NAV_GROUPS.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const isActive = pathname === item.href;
                  const isReady = item.phase <= 6;
                  const IconComponent = item.icon;

                  return (
                    <SidebarMenuItem key={item.href}>
                      {isReady ? (
                        <SidebarMenuButton asChild isActive={isActive} tooltip={item.title}>
                          <Link href={item.href} prefetch={false}>
                            <IconComponent className="size-4 shrink-0" stroke={1.75} />
                            <span>{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      ) : (
                        <SidebarMenuButton
                          tooltip={`${item.title} (Phase ${item.phase})`}
                          className="cursor-not-allowed opacity-55 hover:bg-transparent"
                          aria-disabled="true"
                        >
                          <IconComponent className="size-4 shrink-0" stroke={1.75} />
                          <span>{item.title}</span>
                        </SidebarMenuButton>
                      )}
                      {!isReady ? (
                        <SidebarMenuBadge className="font-mono text-[10px] text-muted-foreground">
                          P{item.phase}
                        </SidebarMenuBadge>
                      ) : null}
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-2.5">
        <Link
          href="/login"
          className="flex items-center gap-2.5 rounded-md p-1.5 transition-colors hover:bg-sidebar-accent"
        >
          <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/12 font-mono text-xs font-semibold text-primary">
            BS
          </div>
          <div className="min-w-0 flex-1 leading-tight group-data-[collapsible=icon]:hidden">
            <div className="truncate text-xs font-semibold text-foreground">Budi Santoso</div>
            <div className="truncate text-[11px] text-muted-foreground">Super Administrator</div>
          </div>
        </Link>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
