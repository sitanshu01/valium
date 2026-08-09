"use client";

import { useRef, useState, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Upload, X, FileText, Image, File } from "lucide-react";
import { cn } from "@/lib/utils";

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  file: File;
}

function fileIcon(type: string) {
  if (type.startsWith("image/")) return <Image className="h-4 w-4" />;
  if (type === "application/pdf" || type.startsWith("text/"))
    return <FileText className="h-4 w-4" />;
  return <File className="h-4 w-4" />;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

interface FileUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  files: UploadedFile[];
  onFilesChange: (files: UploadedFile[]) => void;
}

export function FileUploadDialog({
  open,
  onOpenChange,
  files,
  onFilesChange,
}: FileUploadDialogProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const addFiles = useCallback(
    (incoming: FileList | null) => {
      if (!incoming) return;
      const newFiles: UploadedFile[] = Array.from(incoming).map((f) => ({
        id: Math.random().toString(36).slice(2),
        name: f.name,
        size: f.size,
        type: f.type,
        file: f,
      }));
      onFilesChange([...files, ...newFiles]);
    },
    [files, onFilesChange]
  );

  const removeFile = useCallback(
    (id: string) => {
      onFilesChange(files.filter((f) => f.id !== id));
    },
    [files, onFilesChange]
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 overflow-hidden rounded-2xl border border-border/60 bg-card/95 backdrop-blur-xl shadow-2xl">
        <DialogHeader className="px-5 pt-5 pb-3 border-b border-border/40">
          <DialogTitle className="text-base font-semibold">Attach Files</DialogTitle>
        </DialogHeader>

        <div className="p-4 flex flex-col gap-3">
          {/* Drop zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className={cn(
              "relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed cursor-pointer transition-all duration-200 py-10 px-6 select-none",
              isDragging
                ? "border-primary bg-primary/10 scale-[1.01]"
                : "border-border/60 hover:border-primary/50 hover:bg-accent/40"
            )}
          >
            <div className={cn(
              "flex items-center justify-center w-12 h-12 rounded-full transition-colors duration-200",
              isDragging ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
            )}>
              <Upload className="h-5 w-5" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium">
                {isDragging ? "Drop to attach" : "Drag & drop files here"}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                or <span className="text-primary underline underline-offset-2">browse files</span>
              </p>
            </div>
            <p className="text-[10px] text-muted-foreground/50">
              Images, PDFs, text files — up to 20 MB each
            </p>
          </div>

          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => addFiles(e.target.files)}
          />

          {/* File list */}
          {files.length > 0 && (
            <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto">
              {files.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center gap-3 rounded-xl bg-muted/50 px-3 py-2.5"
                >
                  <div className="text-muted-foreground flex-shrink-0">
                    {fileIcon(f.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{f.name}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {formatBytes(f.size)}
                    </p>
                  </div>
                  <button
                    onClick={() => removeFile(f.id)}
                    className="flex-shrink-0 text-muted-foreground hover:text-destructive transition-colors duration-100 p-0.5 rounded"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Action */}
          <Button
            className="w-full rounded-xl"
            disabled={files.length === 0}
            onClick={() => onOpenChange(false)}
          >
            Attach {files.length > 0 ? `${files.length} file${files.length > 1 ? "s" : ""}` : "files"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
