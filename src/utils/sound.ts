let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return null;
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType,
  volume: number,
  delaySeconds = 0
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime + delaySeconds;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio context errors when browser blocks autoplay
  }
}

export function playCorrectSound(): void {
  playTone(523.25, 0.14, 'triangle', 0.08, 0);
  playTone(659.25, 0.22, 'triangle', 0.09, 0.08);
}

export function playWrongSound(): void {
  playTone(240, 0.16, 'sine', 0.08, 0);
  playTone(190, 0.22, 'sine', 0.07, 0.1);
}

export function playTickSound(): void {
  playTone(880, 0.045, 'sine', 0.035, 0);
}

export function playFinishSound(): void {
  playTone(523.25, 0.12, 'triangle', 0.07, 0);
  playTone(659.25, 0.12, 'triangle', 0.07, 0.09);
  playTone(783.99, 0.28, 'triangle', 0.085, 0.18);
}
