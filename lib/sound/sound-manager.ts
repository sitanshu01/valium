/**
 * Sound Manager — Web Audio API based click sound system.
 * Singleton: preload once, play on demand with low latency.
 */

const MAX_CONCURRENT_VOICES = 4;
const PLAYBACK_RATE_VARIANCE = 0.05;

let audioCtx: AudioContext | null = null;
let clickBuffer: AudioBuffer | null = null;
let muted = false;
let activeVoices = 0;
let initialized = false;

/** Generate a tiny synthesized click sound as an AudioBuffer */
async function generateClickBuffer(ctx: AudioContext): Promise<AudioBuffer> {
  const sampleRate = ctx.sampleRate;
  const duration = 0.06; // 60ms
  const frameCount = Math.floor(sampleRate * duration);
  const buffer = ctx.createBuffer(1, frameCount, sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < frameCount; i++) {
    const t = i / sampleRate;
    // Short transient: exponential decay noise burst
    const envelope = Math.exp(-t * 60);
    data[i] = (Math.random() * 2 - 1) * envelope * 0.15;
  }

  return buffer;
}

export async function initSoundManager(): Promise<void> {
  if (initialized) return;
  initialized = true;

  const stored = localStorage.getItem("valium-muted");
  if (stored !== null) {
    muted = stored === "true";
  }

  try {
    audioCtx = new AudioContext();
    if (audioCtx.state === "suspended") {
      // Will be resumed on first user interaction
    }
    clickBuffer = await generateClickBuffer(audioCtx);
  } catch {
    // AudioContext not available (SSR guard)
  }
}

export async function resumeAudioContext(): Promise<void> {
  if (audioCtx && audioCtx.state === "suspended") {
    await audioCtx.resume();
  }
}

export function playClickSound(): void {
  if (muted || !audioCtx || !clickBuffer) return;
  if (activeVoices >= MAX_CONCURRENT_VOICES) return;

  try {
    const source = audioCtx.createBufferSource();
    source.buffer = clickBuffer;
    // Randomize pitch ±5% to avoid robotic repetition
    source.playbackRate.value = 1 + (Math.random() * 2 - 1) * PLAYBACK_RATE_VARIANCE;

    const gainNode = audioCtx.createGain();
    gainNode.gain.value = 0.4;

    source.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    activeVoices++;
    source.onended = () => {
      activeVoices--;
    };

    source.start(0);
  } catch {
    // Swallow — never block interaction
  }
}

export function toggleMute(): boolean {
  muted = !muted;
  localStorage.setItem("valium-muted", String(muted));
  return muted;
}

export function isMuted(): boolean {
  return muted;
}
