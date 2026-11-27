"use client";

import { useRouter } from "next/navigation";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { NEXORA_NAV_GROUPS } from "@/config/navigation";

interface GlobalCommandMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Dipisah ke chunk terpisah (bundle-dynamic-imports) agar cmdk tidak membebani
 * initial JS payload di setiap halaman sebelum user menekan Ctrl+K.
 */
export function GlobalCommandMenu({ open, onOpenChange }: GlobalCommandMenuProps) {
  const router = useRouter();

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Ketik nama modul NEXORA ERP..." />
      <CommandList>
        <CommandEmpty>Modul tidak ditemukan.</CommandEmpty>
        {NEXORA_NAV_GROUPS.map((group) => (
          <CommandGroup key={group.label} heading={group.label}>
            {group.items.map((item) => {
              const IconComponent = item.icon;
              return (
                <CommandItem
                  key={item.href}
                  onSelect={() => {
                    router.push(item.href);
                    onOpenChange(false);
                  }}
                >
                  <IconComponent className="mr-2 size-4" stroke={1.75} />
                  <span>{item.title}</span>
                </CommandItem>
              );
            })}
          </CommandGroup>
        ))}
      </CommandList>
    </CommandDialog>
  );
}
