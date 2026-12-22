let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType,
  gainPeak: number,
  endFreq?: number,
  delay = 0,
): void {
  const ctx = getContext();
  if (!ctx) return;

  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + duration);
  }

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(gainPeak, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export type SoundEvent =
  | 'tap'
  | 'quick'
  | 'charm'
  | 'guard'
  | 'block'
  | 'special'
  | 'victory'
  | 'start';

export function playSound(event: SoundEvent, muted: boolean): void {
  if (muted) return;
  try {
    switch (event) {
      case 'tap':
        playTone(520, 0.06, 'triangle', 0.06, 620);
        break;
      case 'start':
        playTone(392, 0.12, 'triangle', 0.09, 523);
        playTone(523, 0.14, 'triangle', 0.09, 659, 0.09);
        playTone(784, 0.2, 'sine', 0.1, 784, 0.18);
        break;
      case 'quick':
        playTone(220, 0.11, 'square', 0.07, 92);
        playTone(520, 0.08, 'triangle', 0.08, 280, 0.02);
        break;
      case 'charm':
        playTone(523, 0.12, 'sine', 0.08, 523);
        playTone(659, 0.12, 'sine', 0.08, 659, 0.07);
        playTone(784, 0.16, 'sine', 0.08, 1046, 0.14);
        break;
      case 'guard':
        playTone(330, 0.14, 'triangle', 0.08, 494);
        playTone(659, 0.16, 'sine', 0.06, 659, 0.05);
        break;
      case 'block':
        playTone(680, 0.09, 'square', 0.06, 360);
        playTone(900, 0.12, 'triangle', 0.07, 540, 0.03);
        break;
      case 'special':
        playTone(180, 0.25, 'sawtooth', 0.08, 62);
        playTone(440, 0.14, 'triangle', 0.09, 660, 0.08);
        playTone(659, 0.16, 'triangle', 0.09, 880, 0.16);
        playTone(880, 0.34, 'sine', 0.11, 1174, 0.24);
        break;
      case 'victory':
        playTone(523, 0.16, 'triangle', 0.1, 523);
        playTone(659, 0.16, 'triangle', 0.1, 659, 0.12);
        playTone(784, 0.18, 'triangle', 0.1, 784, 0.24);
        playTone(1046, 0.42, 'sine', 0.12, 1046, 0.36);
        break;
    }
  } catch {
    // Ignore audio context blocks on strict autoplay browsers
  }
}
