"use client";

import { cn } from "@/lib/utils";
import { MessageSquare, Trash2 } from "lucide-react";
import type { Conversation } from "@/types/chat";

interface SidebarItemProps {
  conversation: Conversation;
  isActive: boolean;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

export function SidebarItem({
  conversation,
  isActive,
  onSelect,
  onDelete,
}: SidebarItemProps) {
  return (
    <div
      className={cn(
        "group flex items-center gap-2 rounded-lg px-3 py-2 cursor-pointer transition-all duration-150 select-none",
        isActive
          ? "bg-accent text-accent-foreground"
          : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
      )}
      onClick={() => onSelect(conversation.id)}
    >
      <MessageSquare className="h-3.5 w-3.5 flex-shrink-0 opacity-60" />
      <span className="flex-1 text-sm truncate">{conversation.title}</span>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete(conversation.id);
        }}
        className={cn(
          "h-5 w-5 flex-shrink-0 flex items-center justify-center rounded opacity-0 group-hover:opacity-100 transition-opacity duration-100 hover:text-destructive"
        )}
        title="Delete conversation"
      >
        <Trash2 className="h-3 w-3" />
      </button>
    </div>
  );
}
