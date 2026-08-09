"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Check, Zap, Brain, Gauge } from "lucide-react";

export interface AIModel {
  id: string;
  name: string;
  description: string;
  badge?: string;
  icon: React.ReactNode;
  speed: "fast" | "balanced" | "powerful";
}

const MODELS: AIModel[] = [
  {
    id: "valium-flash",
    name: "Valium Flash",
    description: "Fastest responses. Great for quick questions and everyday tasks.",
    badge: "Fastest",
    icon: <Zap className="h-4 w-4" />,
    speed: "fast",
  },
  {
    id: "valium-pro",
    name: "Valium Pro",
    description: "Balanced performance. Handles complex reasoning and long context.",
    badge: "Default",
    icon: <Gauge className="h-4 w-4" />,
    speed: "balanced",
  },
  {
    id: "valium-ultra",
    name: "Valium Ultra",
    description: "Most capable. Best for research, coding, and deep analysis.",
    badge: "Most Capable",
    icon: <Brain className="h-4 w-4" />,
    speed: "powerful",
  },
];

const SPEED_COLOR: Record<AIModel["speed"], string> = {
  fast: "text-emerald-400",
  balanced: "text-blue-400",
  powerful: "text-violet-400",
};

interface ModelSelectorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedId: string;
  onSelect: (id: string) => void;
}

export function ModelSelectorDialog({
  open,
  onOpenChange,
  selectedId,
  onSelect,
}: ModelSelectorDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 overflow-hidden rounded-2xl border border-border/60 bg-card/95 backdrop-blur-xl shadow-2xl">
        <DialogHeader className="px-5 pt-5 pb-3 border-b border-border/40">
          <DialogTitle className="text-base font-semibold">Select Model</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-1.5 p-3">
          {MODELS.map((model) => {
            const isSelected = model.id === selectedId;
            return (
              <button
                key={model.id}
                onClick={() => {
                  onSelect(model.id);
                  onOpenChange(false);
                }}
                className={cn(
                  "flex items-start gap-3 rounded-xl px-4 py-3 text-left transition-all duration-150 group",
                  isSelected
                    ? "bg-primary/10 border border-primary/30"
                    : "hover:bg-accent border border-transparent"
                )}
              >
                {/* Icon */}
                <div
                  className={cn(
                    "flex-shrink-0 mt-0.5 rounded-lg p-1.5",
                    isSelected ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground group-hover:text-foreground"
                  )}
                >
                  {model.icon}
                </div>

                {/* Text */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{model.name}</span>
                    {model.badge && (
                      <span className={cn("text-[10px] font-semibold uppercase tracking-wide", SPEED_COLOR[model.speed])}>
                        {model.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                    {model.description}
                  </p>
                </div>

                {/* Check */}
                {isSelected && (
                  <Check className="h-4 w-4 flex-shrink-0 text-primary mt-0.5" />
                )}
              </button>
            );
          })}
        </div>

        <div className="px-5 pb-4 pt-1">
          <p className="text-[10px] text-muted-foreground/50 text-center">
            Model selection affects response quality and speed.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export { MODELS };
