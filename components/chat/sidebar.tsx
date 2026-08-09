"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { SidebarItem } from "./sidebar-item";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { PenSquare } from "lucide-react";
import type { Conversation } from "@/types/chat";

interface SidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  isOpen: boolean;
  isMobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
  onSelect: (id: string) => void;
  onNewChat: () => void;
  onDelete: (id: string) => void;
}

function SidebarContent({
  conversations,
  activeId,
  onSelect,
  onNewChat,
  onDelete,
}: Omit<SidebarProps, "isOpen" | "isMobileOpen" | "onMobileOpenChange">) {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5">
        <span className="font-semibold text-sm tracking-tight">Valium</span>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent/60"
          onClick={onNewChat}
          title="New chat"
        >
          <PenSquare className="h-4 w-4" />
        </Button>
      </div>

      {/* Conversation list */}
      <ScrollArea className="flex-1 px-2 pb-2">
        {conversations.length === 0 ? (
          <p className="text-xs text-muted-foreground/60 text-center py-10 px-4">
            No conversations yet
          </p>
        ) : (
          <div className="flex flex-col gap-0.5">
            {conversations.map((c) => (
              <SidebarItem
                key={c.id}
                conversation={c}
                isActive={c.id === activeId}
                onSelect={onSelect}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-border/30">
        <p className="text-[10px] text-muted-foreground/40">Valium AI · Mock Mode</p>
      </div>
    </div>
  );
}

export function Sidebar({
  conversations,
  activeId,
  isOpen,
  isMobileOpen,
  onMobileOpenChange,
  onSelect,
  onNewChat,
  onDelete,
}: SidebarProps) {
  const sidebarRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!sidebarRef.current) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reduced) {
        gsap.set(sidebarRef.current, { opacity: isOpen ? 1 : 0 });
        return;
      }

      gsap.to(sidebarRef.current, {
        opacity: isOpen ? 1 : 0,
        x: isOpen ? 0 : -8,
        duration: 0.22,
        ease: "power2.inOut",
      });
    },
    { dependencies: [isOpen], scope: sidebarRef }
  );

  const sharedProps = { conversations, activeId, onSelect, onNewChat, onDelete };

  return (
    <>
      {/* Desktop sidebar — rounded, floating style with a gap from edges */}
      <div
        ref={sidebarRef}
        className={cn(
          "hidden md:flex flex-col overflow-hidden transition-[width,opacity] duration-200 ease-in-out flex-shrink-0",
          isOpen ? "w-60 pl-2 py-2" : "w-0 p-0"
        )}
        style={{ opacity: isOpen ? 1 : 0 }}
      >
        {/* The actual panel with rounded corners */}
        <div className="flex flex-col h-full rounded-2xl border border-border/40 bg-card/50 backdrop-blur-sm overflow-hidden">
          <SidebarContent {...sharedProps} />
        </div>
      </div>

      {/* Mobile sheet */}
      <Sheet open={isMobileOpen} onOpenChange={onMobileOpenChange}>
        <SheetContent side="left" className="w-72 p-0 border-r border-border/40">
          <SheetHeader className="sr-only">
            <SheetTitle>Conversations</SheetTitle>
          </SheetHeader>
          <SidebarContent {...sharedProps} />
        </SheetContent>
      </Sheet>
    </>
  );
}
