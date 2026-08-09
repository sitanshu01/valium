"use client";

import { useEffect } from "react";
import {
  initSoundManager,
  playClickSound,
  resumeAudioContext,
} from "@/lib/sound/sound-manager";

let lastPlayTime = 0;
const MIN_INTERVAL_MS = 30; // throttle: max ~33 clicks/sec

export function SoundProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Init sound manager on mount
    initSoundManager();

    const handlePointerDown = async (e: PointerEvent) => {
      // Ignore right-clicks
      if (e.button !== 0) return;

      // Resume AudioContext on first interaction (browser autoplay policy)
      await resumeAudioContext();

      const now = Date.now();
      if (now - lastPlayTime < MIN_INTERVAL_MS) return;
      lastPlayTime = now;

      playClickSound();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  return <>{children}</>;
}
