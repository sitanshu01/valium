"use client";

import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { animateMessageEntrance } from "@/lib/gsap/animations";
import type { Message } from "@/types/chat";
import { Bot } from "lucide-react";

interface MessageBubbleProps {
  message: Message;
  isNew?: boolean;
}

export function MessageBubble({ message, isNew }: MessageBubbleProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isUser = message.role === "user";

  useGSAP(
    () => {
      if (isNew && ref.current) {
        animateMessageEntrance(ref.current);
      }
    },
    { dependencies: [isNew], scope: ref }
  );

  return (
    <div
      ref={ref}
      data-message
      className={cn(
        "flex gap-3 px-4 py-2 group",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      {!isUser && (
        <div className="flex-shrink-0 mt-0.5">
          <Avatar className="w-8 h-8 border border-border/60">
            <AvatarFallback className="bg-primary/10 text-primary text-xs">
              <Bot className="w-4 h-4" />
            </AvatarFallback>
          </Avatar>
        </div>
      )}

      <div
        className={cn(
          "relative max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
          isUser
            ? "bg-primary text-primary-foreground rounded-tr-sm"
            : "bg-muted text-foreground rounded-tl-sm"
        )}
      >
        {/* Render content with basic markdown-like formatting */}
        <MessageContent content={message.content} isStreaming={message.isStreaming} />
      </div>

      {isUser && (
        <div className="flex-shrink-0 mt-0.5">
          <Avatar className="w-8 h-8 border border-border/60">
            <AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-semibold">
              U
            </AvatarFallback>
          </Avatar>
        </div>
      )}
    </div>
  );
}

function MessageContent({
  content,
  isStreaming,
}: {
  content: string;
  isStreaming?: boolean;
}) {
  // Simple code block renderer — split on ``` fences
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="whitespace-pre-wrap break-words">
      {parts.map((part, i) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          const lines = part.slice(3, -3).split("\n");
          const lang = lines[0];
          const code = lines.slice(1).join("\n");
          return (
            <pre
              key={i}
              className="mt-2 mb-2 rounded-lg bg-black/20 dark:bg-white/10 p-3 text-xs overflow-x-auto font-mono"
            >
              <code>{code}</code>
            </pre>
          );
        }
        return <span key={i}>{part}</span>;
      })}
      {isStreaming && (
        <span className="inline-block w-0.5 h-4 bg-current align-middle ml-0.5 animate-[blink_1s_step-end_infinite]" />
      )}
    </div>
  );
}
