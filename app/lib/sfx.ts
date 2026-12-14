"use client";

export type SfxName =
  | "hover"
  | "hoverBracket"
  | "hoverSecondary"
  | "click"
  | "clickSoft"
  | "clickSpecial"
  | "mainTransition";

const SFX_FILES: Record<SfxName, string> = {
  hover: "/assets/audios/sfx/UISFX_Hover_Normal.wav",
  hoverBracket: "/assets/audios/sfx/UISFX_Hover_Brackets.wav",
  hoverSecondary: "/assets/audios/sfx/UISFX_Hover_Secondary.wav",
  click: "/assets/audios/sfx/UISFX_Click_1.wav",
  clickSoft: "/assets/audios/sfx/UISFX_Click_Soft.wav",
  clickSpecial: "/assets/audios/sfx/UISFX_Click_Special.wav",
  mainTransition: "/assets/audios/sfx/UISFX_Main_Transition.wav",
};

class SfxEngine {
  private ctx: AudioContext | null = null;
  private gain: GainNode | null = null;
  private buffers = new Map<SfxName, AudioBuffer>();
  private lastPlayed = new Map<SfxName, number>();
  private elementThrottle = new WeakMap<EventTarget, number>();
  private muted = true;
  private volume = 0.5;
  private initialized = false;

  init() {
    if (this.initialized || typeof window === "undefined") return;
    this.initialized = true;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.gain = this.ctx.createGain();
    this.gain.gain.value = this.volume;
    this.gain.connect(this.ctx.destination);

    Object.entries(SFX_FILES).forEach(async ([key, url]) => {
      try {
        const res = await fetch(url);
        const arr = await res.arrayBuffer();
        if (this.ctx) {
          const decoded = await this.ctx.decodeAudioData(arr);
          this.buffers.set(key as SfxName, decoded);
        }
      } catch {
        // Ignore audio preload failures
      }
    });

    const unlock = () => {
      if (this.ctx?.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (!muted && this.ctx?.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  play(name: SfxName, minInterval = 60) {
    if (this.muted || !this.ctx || !this.gain) return;
    const now = performance.now();
    if (now - (this.lastPlayed.get(name) ?? 0) < minInterval) return;
    this.lastPlayed.set(name, now);

    const buf = this.buffers.get(name);
    if (!buf) return;
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    this.gain.gain.value = Math.min(Math.max(this.volume, 0), 1);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.connect(this.gain);
    src.start(this.ctx.currentTime);
  }

  playForTarget(name: SfxName, target?: EventTarget | null) {
    if (!target) {
      this.play(name);
      return;
    }
    const now = performance.now();
    const prev = this.elementThrottle.get(target) ?? -Infinity;
    this.elementThrottle.set(target, now);
    if (now - prev >= 300) {
      this.play(name);
    }
  }
}

export const sfx = new SfxEngine();
