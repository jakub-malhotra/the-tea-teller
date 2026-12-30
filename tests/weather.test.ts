import { describe, expect, it, vi } from 'vitest';
import {
  describeWeatherCode,
  detectUserCoordinates,
  fetchLiveWeather,
  getSeason,
  getTimeOfDay,
  OTTAWA_FALLBACK,
} from '../src/lib/weather.ts';

describe('getSeason (hemisphere-aware meteorological seasons)', () => {
  it('computes Northern hemisphere seasons accurately', () => {
    expect(getSeason(new Date('2026-04-15T12:00:00Z'), 45.42)).toBe('spring');
    expect(getSeason(new Date('2026-07-15T12:00:00Z'), 45.42)).toBe('summer');
    expect(getSeason(new Date('2026-10-15T12:00:00Z'), 45.42)).toBe('autumn');
    expect(getSeason(new Date('2026-12-20T12:00:00Z'), 45.42)).toBe('winter');
  });

  it('inverts seasons for the Southern hemisphere', () => {
    expect(getSeason(new Date('2026-04-15T12:00:00Z'), -33.86)).toBe('autumn');
    expect(getSeason(new Date('2026-07-15T12:00:00Z'), -33.86)).toBe('winter');
    expect(getSeason(new Date('2026-10-15T12:00:00Z'), -33.86)).toBe('spring');
    expect(getSeason(new Date('2026-12-20T12:00:00Z'), -33.86)).toBe('summer');
  });
});

describe('getTimeOfDay', () => {
  it('maps every hour bucket accurately', () => {
    expect(getTimeOfDay(5)).toBe('morning');
    expect(getTimeOfDay(10)).toBe('morning');
    expect(getTimeOfDay(11)).toBe('midday');
    expect(getTimeOfDay(13)).toBe('midday');
    expect(getTimeOfDay(14)).toBe('afternoon');
    expect(getTimeOfDay(16)).toBe('afternoon');
    expect(getTimeOfDay(17)).toBe('evening');
    expect(getTimeOfDay(21)).toBe('evening');
    expect(getTimeOfDay(22)).toBe('late_night');
    expect(getTimeOfDay(2)).toBe('late_night');
  });
});

describe('describeWeatherCode', () => {
  it('maps WMO codes to cozy descriptions and icon moods', () => {
    expect(describeWeatherCode(0)).toEqual({
      description: 'Clear skies',
      mood: 'sun',
    });
    expect(describeWeatherCode(63)).toEqual({
      description: 'Steady rain',
      mood: 'rain',
    });
    expect(describeWeatherCode(73)).toEqual({
      description: 'Snow flurries',
      mood: 'snow',
    });
    expect(describeWeatherCode(95)).toEqual({
      description: 'Thunderstorm',
      mood: 'storm',
    });
  });
});

describe('detectUserCoordinates', () => {
  it('falls back to Ottawa when geolocation is unavailable', async () => {
    const coords = await detectUserCoordinates(null);
    expect(coords).toEqual({
      ...OTTAWA_FALLBACK,
      usedFallback: true,
    });
  });

  it('falls back to Ottawa when geolocation permission is denied', async () => {
    const deniedGeo = {
      getCurrentPosition: (
        _success: (pos: { coords: { latitude: number; longitude: number } }) => void,
        error: (err: unknown) => void,
      ) => {
        error(new Error('Permission denied'));
      },
    };
    const coords = await detectUserCoordinates(deniedGeo);
    expect(coords.latitude).toBe(45.4215);
    expect(coords.longitude).toBe(-75.6972);
    expect(coords.locationName).toBe('Ottawa, ON');
    expect(coords.usedFallback).toBe(true);
  });

  it('uses detected coordinates when geolocation succeeds', async () => {
    const okGeo = {
      getCurrentPosition: (
        success: (pos: { coords: { latitude: number; longitude: number } }) => void,
      ) => {
        success({ coords: { latitude: 43.653226, longitude: -79.383184 } });
      },
    };
    const coords = await detectUserCoordinates(okGeo);
    expect(coords.latitude).toBe(43.6532);
    expect(coords.longitude).toBe(-79.3832);
    expect(coords.usedFallback).toBe(false);
  });
});

describe('fetchLiveWeather', () => {
  it('parses Open-Meteo response into WeatherContext', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        current: {
          temperature_2m: 26.4,
          apparent_temperature: 28.1,
          relative_humidity_2m: 58,
          is_day: 1,
          weather_code: 0,
        },
      }),
    });

    const data = await fetchLiveWeather(
      { ...OTTAWA_FALLBACK, usedFallback: true },
      new Date('2026-07-10T15:00:00'),
      mockFetch as unknown as typeof fetch,
    );

    expect(mockFetch).toHaveBeenCalledOnce();
    expect(data.context.temperatureC).toBe(26.4);
    expect(data.context.humidity).toBe(58);
    expect(data.context.season).toBe('summer');
    expect(data.context.timeOfDay).toBe('afternoon');
    expect(data.context.weatherDescription).toBe('Clear skies');
    expect(data.weatherMood).toBe('sun');
  });

  it('uses Open-Meteo current.time local hour for remote cities when provided', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        current: {
          time: '2026-07-11T08:15',
          temperature_2m: 22.0,
          weather_code: 3,
        },
      }),
    });

    const data = await fetchLiveWeather(
      {
        latitude: 35.6762,
        longitude: 139.6503,
        locationName: 'Tokyo, Japan',
        usedFallback: false,
      },
      new Date('2026-07-10T20:15:00'),
      mockFetch as unknown as typeof fetch,
    );

    expect(data.context.timeOfDay).toBe('morning');
    expect(data.context.weatherDescription).toBe('Overcast');
  });
});
