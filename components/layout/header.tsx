"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useTheme } from "next-themes";
import {
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Menu,
} from "lucide-react";
import { toggleMute, isMuted } from "@/lib/sound/sound-manager";
import { cn } from "@/lib/utils";

interface HeaderProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onToggleMobileSidebar: () => void;
}

export function Header({
  sidebarOpen,
  onToggleSidebar,
  onToggleMobileSidebar,
}: HeaderProps) {
  const { theme, setTheme } = useTheme();
  const [muted, setMuted] = useState(false);

  const handleMuteToggle = () => {
    const newMuted = toggleMute();
    setMuted(newMuted);
  };

  return (
    <header className="flex items-center gap-2 px-3 py-2 border-b border-border/50 bg-background/80 backdrop-blur-sm h-12 flex-shrink-0">
      {/* Mobile menu */}
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden h-8 w-8 rounded-lg"
        onClick={onToggleMobileSidebar}
      >
        <Menu className="h-4 w-4" />
      </Button>

      {/* Desktop sidebar toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="hidden md:flex h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
        onClick={onToggleSidebar}
        title={sidebarOpen ? "Close sidebar" : "Open sidebar"}
      >
        {sidebarOpen ? (
          <PanelLeftClose className="h-4 w-4" />
        ) : (
          <PanelLeftOpen className="h-4 w-4" />
        )}
      </Button>

      {/* Title */}
      <div className="flex-1 flex items-center">
        <span className="text-sm font-medium text-foreground/80">Valium</span>
        <span className="ml-2 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
          Beta
        </span>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
          onClick={handleMuteToggle}
          title={muted ? "Unmute sounds" : "Mute sounds"}
        >
          {muted ? (
            <VolumeX className="h-4 w-4" />
          ) : (
            <Volume2 className="h-4 w-4" />
          )}
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          title="Toggle theme"
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </Button>
      </div>
    </header>
  );
}
