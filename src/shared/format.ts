import type { Season, TimeOfDay } from './schemas.js';

export function cToF(celsius: number): number {
  return Math.round((celsius * 9) / 5 + 32);
}

export function formatSeasonLabel(season: Season): string {
  return season.charAt(0).toUpperCase() + season.slice(1);
}

export function formatTimeOfDayLabel(timeOfDay: TimeOfDay): string {
  switch (timeOfDay) {
    case 'morning':
      return 'Morning';
    case 'midday':
      return 'Midday';
    case 'afternoon':
      return 'Afternoon';
    case 'evening':
      return 'Evening';
    case 'late_night':
      return 'Late Night';
  }
}

export function formatSteepDuration(
  totalSeconds: number,
  style: 'compact' | 'prose' = 'compact',
): string {
  const clamped = Math.max(0, Math.round(totalSeconds));
  const minUnit = style === 'prose' ? ' min' : 'm';
  const secUnit = style === 'prose' ? ' sec' : 's';
  const hrUnit = style === 'prose' ? ' hr' : 'h';

  if (clamped < 60) {
    return `${clamped}${secUnit}`;
  }

  if (clamped < 3600) {
    const minutes = Math.floor(clamped / 60);
    const seconds = clamped % 60;
    if (seconds === 0) {
      return `${minutes}${minUnit}`;
    }
    return `${minutes}${minUnit} ${seconds}${secUnit}`;
  }

  const hours = Math.floor(clamped / 3600);
  const remainingMinutes = Math.round((clamped % 3600) / 60);
  if (remainingMinutes === 0) {
    return `${hours}${hrUnit}`;
  }
  return `${hours}${hrUnit} ${remainingMinutes}${minUnit}`;
}
