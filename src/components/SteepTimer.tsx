import { useEffect, useState } from 'react';
import { BellRing, Pause, Play, RotateCcw, Thermometer } from 'lucide-react';
import { playTeaChime } from '../lib/chime.ts';

interface SteepTimerProps {
  waterTempC: number;
  waterTempF: number;
  steepSeconds: number;
  teaName: string;
}

function formatDuration(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;

  const pad = (n: number) => String(n).padStart(2, '0');
  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
}

export function SteepTimer({
  waterTempC,
  waterTempF,
  steepSeconds,
  teaName,
}: SteepTimerProps) {
  const [remaining, setRemaining] = useState(steepSeconds);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);

  // Reset cleanly whenever a new tea recommendation is loaded
  useEffect(() => {
    setRemaining(steepSeconds);
    setRunning(false);
    setFinished(false);
  }, [steepSeconds, teaName]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setRunning(false);
          setFinished(true);
          playTeaChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const progress =
    steepSeconds > 0
      ? Math.min(100, Math.max(0, ((steepSeconds - remaining) / steepSeconds) * 100))
      : 0;

  function handleToggle() {
    if (finished) {
      setRemaining(steepSeconds);
      setFinished(false);
      setRunning(true);
      return;
    }
    setRunning((prev) => !prev);
  }

  function handleReset() {
    setRunning(false);
    setFinished(false);
    setRemaining(steepSeconds);
  }

  return (
    <div
      className={`rounded-2xl border-[1.5px] p-3.5 transition-colors ${
        finished
          ? 'border-terracotta bg-blush animate-timer-done'
          : 'border-border-warm bg-cream/90'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-espresso">
          <Thermometer className="h-4 w-4 text-terracotta" />
          <span>
            {waterTempC}°C <span className="text-cocoa/70">/</span> {waterTempF}°F
          </span>
        </div>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-cocoa">
          {finished ? 'Ready to pour!' : 'Steep Timer'}
        </span>
      </div>

      {/* Countdown readout & progress bar */}
      <div className="mt-2.5 flex items-center justify-between gap-3">
        <div className="font-display text-3xl font-semibold tabular-nums tracking-tight text-espresso">
          {formatDuration(remaining)}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggle}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-terracotta px-3.5 text-xs font-semibold text-parlor shadow-xs transition hover:bg-terracotta-dark active:scale-95"
          >
            {running ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                {finished ? 'Steep Again' : remaining < steepSeconds ? 'Resume' : 'Start'}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset steep timer"
            className="flex h-[40px] w-[40px] items-center justify-center rounded-xl border border-border-warm bg-parlor text-cocoa transition hover:bg-blush hover:text-espresso active:scale-95"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-border-soft">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            finished ? 'bg-sage' : 'bg-terracotta'
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>

      {finished && (
        <div className="mt-2.5 flex items-center gap-2 rounded-xl bg-parlor/90 px-3 py-2 text-xs font-semibold text-espresso">
          <BellRing className="h-4 w-4 shrink-0 text-terracotta" />
          <span>Your {teaName} is perfectly steeped — enjoy every sip!</span>
        </div>
      )}
    </div>
  );
}
