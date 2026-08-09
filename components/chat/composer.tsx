"use client";

import { useRef, useCallback, KeyboardEvent, useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ArrowUp, Plus, ChevronDown, Paperclip, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { FileUploadDialog, type UploadedFile } from "./file-upload-dialog";
import { ModelSelectorDialog, MODELS } from "./model-selector-dialog";

interface ComposerProps {
  onSend: (text: string) => void;
  isStreaming: boolean;
  onNewChat: () => void;
  value: string;
  onChange: (v: string) => void;
}

export function Composer({
  onSend,
  isStreaming,
  onNewChat,
  value,
  onChange,
}: ComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [selectedModel, setSelectedModel] = useState("valium-pro");

  const currentModel = MODELS.find((m) => m.id === selectedModel) ?? MODELS[1];

  const handleSend = useCallback(() => {
    if (!value.trim() || isStreaming) return;
    onSend(value);
    onChange("");
    setFiles([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }, [value, isStreaming, onSend, onChange]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  const handleInput = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      onChange(e.target.value);
      const el = e.target;
      el.style.height = "auto";
      el.style.height = Math.min(el.scrollHeight, 200) + "px";
    },
    [onChange]
  );

  const canSend = value.trim().length > 0 && !isStreaming;

  return (
    <>
      {/* ── Dialogs ── */}
      <FileUploadDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        files={files}
        onFilesChange={setFiles}
      />
      <ModelSelectorDialog
        open={modelOpen}
        onOpenChange={setModelOpen}
        selectedId={selectedModel}
        onSelect={setSelectedModel}
      />

      {/* ── Composer bar ── */}
      <div className="relative pb-safe">
        {/*
          Progressive gradient blur overlay — 6 stacked layers.
          Each layer covers 1/6 of the fade zone with increasing blur and
          a gradient alpha mask so they blend seamlessly. The topmost layer
          has 0 blur, the bottommost has the strongest, creating the effect
          seen in the reference where text "dissolves" into the input box.
        */}
        {[
          { blur: "0px",   opacity: "0%",  top: "0%"   },
          { blur: "2px",   opacity: "20%", top: "16%"  },
          { blur: "5px",   opacity: "40%", top: "33%"  },
          { blur: "10px",  opacity: "60%", top: "50%"  },
          { blur: "18px",  opacity: "80%", top: "67%"  },
          { blur: "28px",  opacity: "100%",top: "80%"  },
        ].map(({ blur, opacity, top }, i) => (
          <div
            key={i}
            className="absolute inset-x-0 bottom-0 pointer-events-none"
            style={{
              top,
              backdropFilter: `blur(${blur})`,
              WebkitBackdropFilter: `blur(${blur})`,
              maskImage: `linear-gradient(to bottom, transparent 0%, black ${opacity})`,
              WebkitMaskImage: `linear-gradient(to bottom, transparent 0%, black ${opacity})`,
              zIndex: i,
            }}
          />
        ))}
        {/* Solid bg fade so the composer box itself sits on opaque background */}
        <div
          className="absolute inset-x-0 -top-16 bottom-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(to bottom, transparent 0%, oklch(from var(--background) l c h / 0) 0%, var(--background) 70%)",
            zIndex: 6,
          }}
        />

        <div className="relative max-w-3xl mx-auto px-4 pb-3 pt-2" style={{ zIndex: 10 }}>
          {/* Attached file chips */}
          {files.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-2">
              {files.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center gap-1.5 rounded-full bg-muted/80 border border-border/60 px-3 py-1 text-xs text-muted-foreground"
                >
                  <Paperclip className="h-3 w-3" />
                  <span className="max-w-[120px] truncate">{f.name}</span>
                  <button
                    onClick={() =>
                      setFiles((prev) => prev.filter((x) => x.id !== f.id))
                    }
                    className="hover:text-destructive transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Main input card — glassmorphism */}
          <div
            className={cn(
              "flex flex-col rounded-2xl border border-border/60 shadow-xl transition-all duration-200",
              "bg-card/70 backdrop-blur-xl",
              "focus-within:border-primary/40 focus-within:shadow-primary/10 focus-within:shadow-2xl"
            )}
          >
            {/* Textarea row */}
            <div className="flex items-end gap-2 px-3 pt-3 pb-2">
              <Textarea
                ref={textareaRef}
                value={value}
                onChange={handleInput}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything…"
                rows={1}
                className="flex-1 resize-none border-0 bg-transparent p-0 text-sm focus-visible:ring-0 focus-visible:ring-offset-0 min-h-[36px] max-h-[200px] leading-relaxed placeholder:text-muted-foreground/50"
              />

              {/* Send */}
              <Button
                size="icon"
                disabled={!canSend}
                onClick={handleSend}
                className={cn(
                  "h-8 w-8 flex-shrink-0 rounded-xl mb-0.5 transition-all duration-200",
                  canSend
                    ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-md shadow-primary/25"
                    : "bg-muted/60 text-muted-foreground"
                )}
              >
                <ArrowUp className="h-4 w-4" />
              </Button>
            </div>

            {/* Bottom toolbar */}
            <div className="flex items-center gap-1 px-2 pb-2">
              {/* + Upload */}
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 rounded-full text-muted-foreground hover:text-foreground hover:bg-accent/60 relative"
                onClick={() => setUploadOpen(true)}
                title="Attach files"
              >
                <Plus className="h-4 w-4" />
                {files.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-primary text-[9px] font-bold text-primary-foreground flex items-center justify-center">
                    {files.length}
                  </span>
                )}
              </Button>

              <div className="flex-1" />

              {/* Model selector pill */}
              <button
                onClick={() => setModelOpen(true)}
                className="flex items-center gap-1.5 rounded-full border border-border/50 bg-muted/50 hover:bg-accent/60 hover:border-border transition-all duration-150 px-2.5 py-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <span>{currentModel.name}</span>
                <ChevronDown className="h-3 w-3 opacity-60" />
              </button>
            </div>
          </div>

          <p className="text-center text-[10px] text-muted-foreground/40 mt-1.5">
            Shift+Enter for new line · Valium can make mistakes
          </p>
        </div>
      </div>
    </>
  );
}
