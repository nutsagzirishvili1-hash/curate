export type AudioCue = 'attach' | 'sync' | 'station' | 'victory';

let audioCtx: AudioContext | null = null;
let unlocked = false;

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!audioCtx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      audioCtx = new AudioCtor();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export function unlockAudio(): void {
  if (unlocked) return;
  const ctx = ensureContext();
  if (!ctx) return;
  try {
    // Silent tiny buffer unlocks Web Audio on first user gesture
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.01);
    unlocked = true;
  } catch {
    // Ignore audio errors
  }
}

function scheduleTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  volume: number,
  type: OscillatorType = 'sine',
): void {
  const start = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);

  // Very soft attack and exponential release for a calm UI feel
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playCue(cue: AudioCue, muted: boolean): void {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;

  if (cue === 'attach') {
    // Gentle soft tap-chime for attaching a PDF or dose entry
    scheduleTone(ctx, 440, 0, 0.14, 0.045, 'triangle');
    scheduleTone(ctx, 587.33, 0.055, 0.16, 0.035, 'sine');
  } else if (cue === 'sync') {
    // Calm ascending fifth for cross-clinic sync or brief opening
    scheduleTone(ctx, 392.0, 0, 0.18, 0.038, 'sine');
    scheduleTone(ctx, 587.33, 0.08, 0.24, 0.035, 'sine');
  } else if (cue === 'station') {
    // Serene 3-note pentatonic chime for completing a game station
    scheduleTone(ctx, 523.25, 0, 0.18, 0.042, 'sine');
    scheduleTone(ctx, 659.25, 0.09, 0.2, 0.038, 'sine');
    scheduleTone(ctx, 783.99, 0.18, 0.28, 0.034, 'sine');
  } else {
    // Gentle resolved chord when finishing all 7 stations
    scheduleTone(ctx, 523.25, 0, 0.24, 0.04, 'sine');
    scheduleTone(ctx, 659.25, 0.08, 0.24, 0.035, 'sine');
    scheduleTone(ctx, 783.99, 0.16, 0.28, 0.035, 'sine');
    scheduleTone(ctx, 1046.5, 0.26, 0.42, 0.032, 'sine');
  }
}
