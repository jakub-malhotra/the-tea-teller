/**
 * Plays a gentle two-tone porcelain tea-bell chime using the Web Audio API.
 * Works offline in PWA mode with zero external audio assets.
 */
export function playTeaChime(): void {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;

  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [
      { freq: 659.25, start: 0, duration: 0.9, gain: 0.12 }, // E5
      { freq: 987.77, start: 0.18, duration: 1.35, gain: 0.09 }, // B5
    ];

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, now + note.start);

      gain.gain.setValueAtTime(0.0001, now + note.start);
      gain.gain.exponentialRampToValueAtTime(
        note.gain,
        now + note.start + 0.025,
      );
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + note.start + note.duration,
      );

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + note.start);
      osc.stop(now + note.start + note.duration + 0.05);
    }

    // Close context gently after chime finishes
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 2000);
  } catch {
    // Gracefully ignore audio autoplay restrictions
  }
}
