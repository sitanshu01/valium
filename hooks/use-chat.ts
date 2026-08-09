"use client";

import { useCallback, useState, useEffect } from "react";
import type { Conversation, Message } from "@/types/chat";
import { generateId } from "@/lib/utils";

const MOCK_RESPONSES = [
  "I'd be happy to help you with that! Let me think through this carefully.\n\nThe key insight here is that we need to break this down into manageable steps. First, let's establish the core requirements, then we can build out from there.",
  "That's a great question. Here's what I think:\n\n1. **Understand the problem** — Before jumping to solutions, make sure we're solving the right thing.\n2. **Explore options** — There are usually multiple approaches worth considering.\n3. **Pick the simplest one** — Complexity is the enemy of reliability.\n\nWould you like me to dive deeper into any of these points?",
  "Absolutely! Here's a quick rundown:\n\n```typescript\nconst greet = (name: string) => `Hello, ${name}!`;\nconsole.log(greet(\"World\"));\n```\n\nThis pattern is clean, type-safe, and easy to extend. Let me know if you'd like variations.",
  "I understand what you're looking for. This is actually a well-studied problem in the field, and there are several established approaches depending on your constraints.\n\nFor most use cases, the pragmatic solution is straightforward — but if you're operating at scale, there are additional considerations worth discussing.",
  "Great point! I completely agree. The nuance here is subtle but important — let me explain why this matters and what it means in practice for your specific situation.",
];

function pickMockResponse(): string {
  return MOCK_RESPONSES[Math.floor(Math.random() * MOCK_RESPONSES.length)];
}

const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: "c1",
    title: "Getting started with Next.js",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    messages: [],
  },
  {
    id: "c2",
    title: "Tailwind CSS tips and tricks",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    messages: [],
  },
  {
    id: "c3",
    title: "GSAP animation patterns",
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
    messages: [],
  },
];

export function useChat() {
  const [conversations, setConversations] =
    useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);

  const activeConversation = conversations.find((c) => c.id === activeId) ?? null;
  const messages = activeConversation?.messages ?? [];

  const newConversation = useCallback(() => {
    const id = generateId();
    const now = new Date().toISOString();
    const convo: Conversation = {
      id,
      title: "New conversation",
      createdAt: now,
      updatedAt: now,
      messages: [],
    };
    setConversations((prev) => [convo, ...prev]);
    setActiveId(id);
    return id;
  }, []);

  const selectConversation = useCallback((id: string) => {
    setActiveId(id);
  }, []);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isStreaming) return;

      // Ensure we have an active conversation
      let currentId = activeId;
      if (!currentId) {
        currentId = generateId();
        const now = new Date().toISOString();
        const convo: Conversation = {
          id: currentId,
          title: content.slice(0, 40) || "New conversation",
          createdAt: now,
          updatedAt: now,
          messages: [],
        };
        setConversations((prev) => [convo, ...prev]);
        setActiveId(currentId);
      }

      const userMsg: Message = {
        id: generateId(),
        role: "user",
        content: content.trim(),
        createdAt: new Date().toISOString(),
      };

      // Update title from first message
      setConversations((prev) =>
        prev.map((c) =>
          c.id === currentId
            ? {
                ...c,
                title: c.messages.length === 0 ? content.slice(0, 50) : c.title,
                updatedAt: new Date().toISOString(),
                messages: [...c.messages, userMsg],
              }
            : c
        )
      );

      // Start streaming assistant response
      setIsStreaming(true);
      const assistantId = generateId();
      const assistantMsg: Message = {
        id: assistantId,
        role: "assistant",
        content: "",
        createdAt: new Date().toISOString(),
        isStreaming: true,
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === currentId
            ? { ...c, messages: [...c.messages, assistantMsg] }
            : c
        )
      );

      // Simulate streaming character-by-character
      const fullResponse = pickMockResponse();
      let charIndex = 0;

      const interval = setInterval(() => {
        charIndex += Math.floor(Math.random() * 4) + 1; // 1–4 chars per tick
        const chunk = fullResponse.slice(0, charIndex);
        const done = charIndex >= fullResponse.length;

        setConversations((prev) =>
          prev.map((c) =>
            c.id === currentId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === assistantId
                      ? { ...m, content: chunk, isStreaming: !done }
                      : m
                  ),
                }
              : c
          )
        );

        if (done) {
          clearInterval(interval);
          setIsStreaming(false);
        }
      }, 20);
    },
    [activeId, isStreaming]
  );

  const deleteConversation = useCallback(
    (id: string) => {
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeId === id) setActiveId(null);
    },
    [activeId]
  );

  return {
    conversations,
    activeConversation,
    activeId,
    messages,
    isStreaming,
    newConversation,
    selectConversation,
    sendMessage,
    deleteConversation,
  };
}
