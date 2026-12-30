import { useCallback, useEffect, useRef, useState } from 'react';
import { BellRing, Pause, Play, RotateCcw, Thermometer } from 'lucide-react';
import { playTeaChime, unlockTeaChime } from '../lib/chime.ts';

interface SteepTimerProps {
  waterTempC: number;
  waterTempF: number;
  steepSeconds: number;
  teaName: string;
  tempUnit?: 'C' | 'F';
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
  tempUnit = 'C',
}: SteepTimerProps) {
  const [remaining, setRemaining] = useState(steepSeconds);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);

  const endTimeRef = useRef<number | null>(null);
  const chimePlayedRef = useRef(false);

  useEffect(() => {
    endTimeRef.current = null;
    chimePlayedRef.current = false;
    setRemaining(steepSeconds);
    setRunning(false);
    setFinished(false);
  }, [steepSeconds, teaName]);

  const syncRemaining = useCallback(() => {
    const endTime = endTimeRef.current;
    if (endTime === null) return;

    const nextSeconds = Math.ceil((endTime - Date.now()) / 1000);
    if (nextSeconds <= 0) {
      endTimeRef.current = null;
      setRemaining(0);
      setRunning(false);
      setFinished(true);
      if (!chimePlayedRef.current) {
        chimePlayedRef.current = true;
        playTeaChime();
      }
      return;
    }

    setRemaining(nextSeconds);
  }, []);

  useEffect(() => {
    if (!running) return;
    syncRemaining();

    const intervalId = window.setInterval(syncRemaining, 250);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncRemaining();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [running, syncRemaining]);

  const progress =
    steepSeconds > 0
      ? Math.min(100, Math.max(0, ((steepSeconds - remaining) / steepSeconds) * 100))
      : 0;

  function handleToggle() {
    if (finished) {
      unlockTeaChime();
      chimePlayedRef.current = false;
      endTimeRef.current = Date.now() + steepSeconds * 1000;
      setRemaining(steepSeconds);
      setFinished(false);
      setRunning(true);
      return;
    }

    if (running) {
      if (endTimeRef.current !== null) {
        const pausedRemaining = Math.max(
          0,
          Math.ceil((endTimeRef.current - Date.now()) / 1000),
        );
        setRemaining(pausedRemaining);
      }
      endTimeRef.current = null;
      setRunning(false);
      return;
    }

    unlockTeaChime();
    chimePlayedRef.current = false;
    endTimeRef.current = Date.now() + remaining * 1000;
    setRunning(true);
  }

  function handleReset() {
    endTimeRef.current = null;
    chimePlayedRef.current = false;
    setRunning(false);
    setFinished(false);
    setRemaining(steepSeconds);
  }

  return (
    <div
      className={`rounded-2xl border p-3.5 transition-colors ${
        finished
          ? 'animate-timer-done border-terracotta bg-blush'
          : 'border-border-warm bg-cream/90'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-espresso">
          <Thermometer className="h-4 w-4 text-terracotta" />
          <span>
            {tempUnit === 'F' ? (
              <>
                {waterTempF}°F <span className="text-cocoa/70">· {waterTempC}°C</span>
              </>
            ) : (
              <>
                {waterTempC}°C <span className="text-cocoa/70">· {waterTempF}°F</span>
              </>
            )}
          </span>
        </div>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-cocoa">
          {finished ? 'Done' : 'Steep timer'}
        </span>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-3">
        <div className="font-display text-3xl font-semibold tabular-nums tracking-tight text-espresso">
          {formatDuration(remaining)}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggle}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-terracotta px-4 text-xs font-semibold text-parlor shadow-xs transition hover:bg-terracotta-dark active:scale-95"
          >
            {running ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                {finished ? 'Steep again' : remaining < steepSeconds ? 'Resume' : 'Start'}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset steep timer"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-border-warm bg-parlor text-cocoa transition hover:bg-blush hover:text-espresso active:scale-95"
          >
            <RotateCcw className="h-4 w-4" />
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
        <div className="mt-2.5 flex items-center gap-2 text-xs font-semibold text-espresso">
          <BellRing className="h-4 w-4 shrink-0 text-terracotta" />
          <span>{teaName} is ready.</span>
        </div>
      )}
    </div>
  );
}
