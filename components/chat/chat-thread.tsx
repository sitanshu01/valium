"use client";

import { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageBubble } from "./message-bubble";
import { TypingIndicator } from "./typing-indicator";
import { EmptyState } from "./empty-state";
import type { Message } from "@/types/chat";

interface ChatThreadProps {
  messages: Message[];
  isStreaming: boolean;
  onSuggestion: (text: string) => void;
}

export function ChatThread({
  messages,
  isStreaming,
  onSuggestion,
}: ChatThreadProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const prevLengthRef = useRef(0);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isStreaming]);

  const isEmpty = messages.length === 0;

  return (
    <div className="flex-1 overflow-hidden">
      <ScrollArea className="h-full">
        <div className="flex flex-col min-h-full">
          {isEmpty ? (
            <EmptyState onSuggestion={onSuggestion} />
          ) : (
            <div className="flex flex-col gap-1 py-4 max-w-3xl mx-auto w-full">
              {messages.map((msg, i) => (
                <MessageBubble
                  key={msg.id}
                  message={msg}
                  isNew={i >= prevLengthRef.current}
                />
              ))}
              {isStreaming &&
                messages[messages.length - 1]?.role === "user" && (
                  <TypingIndicator />
                )}
            </div>
          )}
          <div ref={bottomRef} className="h-4" />
        </div>
      </ScrollArea>
    </div>
  );
}
