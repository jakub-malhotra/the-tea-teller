import { describe, expect, it } from 'vitest';
import {
  cToF,
  formatSeasonLabel,
  formatSteepDuration,
  formatTimeOfDayLabel,
} from '../src/shared/format.ts';

describe('shared format helpers', () => {
  it('converts Celsius to Fahrenheit rounded to nearest degree', () => {
    expect(cToF(0)).toBe(32);
    expect(cToF(100)).toBe(212);
    expect(cToF(20)).toBe(68);
  });

  it('formats season and time-of-day labels', () => {
    expect(formatSeasonLabel('autumn')).toBe('Autumn');
    expect(formatTimeOfDayLabel('late_night')).toBe('Late Night');
    expect(formatTimeOfDayLabel('morning')).toBe('Morning');
  });

  it('formats steep durations accurately including fractional minutes', () => {
    expect(formatSteepDuration(45, 'compact')).toBe('45s');
    expect(formatSteepDuration(45, 'prose')).toBe('45 sec');
    expect(formatSteepDuration(75, 'compact')).toBe('1m 15s');
    expect(formatSteepDuration(75, 'prose')).toBe('1 min 15 sec');
    expect(formatSteepDuration(150, 'compact')).toBe('2m 30s');
    expect(formatSteepDuration(240, 'compact')).toBe('4m');
    expect(formatSteepDuration(240, 'prose')).toBe('4 min');
    expect(formatSteepDuration(3600, 'compact')).toBe('1h');
    expect(formatSteepDuration(5400, 'prose')).toBe('1 hr 30 min');
  });
});
