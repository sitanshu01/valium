"use client";

import { useState } from "react";
import { registerGSAP } from "@/lib/gsap/register";
import { Sidebar } from "@/components/chat/sidebar";
import { ChatThread } from "@/components/chat/chat-thread";
import { Composer } from "@/components/chat/composer";
import { Header } from "@/components/layout/header";
import { useChat } from "@/hooks/use-chat";

// Register GSAP plugins once, client-side
registerGSAP();

export default function HomePage() {
  const {
    conversations,
    activeId,
    messages,
    isStreaming,
    newConversation,
    selectConversation,
    sendMessage,
    deleteConversation,
  } = useChat();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [composerValue, setComposerValue] = useState("");

  const handleSend = (text: string) => {
    sendMessage(text);
  };

  const handleSuggestion = (text: string) => {
    setComposerValue(text);
  };

  const handleNewChat = () => {
    newConversation();
    setMobileSidebarOpen(false);
  };

  return (
    <div className="flex h-full w-full overflow-hidden bg-background">
      {/* Sidebar */}
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        isOpen={sidebarOpen}
        isMobileOpen={mobileSidebarOpen}
        onMobileOpenChange={setMobileSidebarOpen}
        onSelect={(id) => {
          selectConversation(id);
          setMobileSidebarOpen(false);
        }}
        onNewChat={handleNewChat}
        onDelete={deleteConversation}
      />

      {/* Main content */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((o) => !o)}
          onToggleMobileSidebar={() => setMobileSidebarOpen((o) => !o)}
        />

        <ChatThread
          messages={messages}
          isStreaming={isStreaming}
          onSuggestion={handleSuggestion}
        />

        <Composer
          onSend={handleSend}
          isStreaming={isStreaming}
          onNewChat={handleNewChat}
          value={composerValue}
          onChange={setComposerValue}
        />
      </div>
    </div>
  );
}
