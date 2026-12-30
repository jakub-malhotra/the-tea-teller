import { stripControlChars } from '../shared/schemas.ts';
import type { Coordinates } from './weather.ts';

export const TEMP_UNIT_STORAGE_KEY = 'tea-teller:unit:v1';
export const MANUAL_CITY_STORAGE_KEY = 'tea-teller:city:v1';

export type TempUnit = 'C' | 'F';

export function loadTempUnit(): TempUnit {
  if (typeof window === 'undefined') return 'C';
  try {
    const raw = window.localStorage.getItem(TEMP_UNIT_STORAGE_KEY);
    return raw === 'F' ? 'F' : 'C';
  } catch {
    return 'C';
  }
}

export function saveTempUnit(unit: TempUnit): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TEMP_UNIT_STORAGE_KEY, unit);
  } catch {
    // Ignore storage quota errors
  }
}

export function loadManualCoords(): Coordinates | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(MANUAL_CITY_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;

    const record = parsed as Record<string, unknown>;
    const latitude = record.latitude;
    const longitude = record.longitude;
    const rawName = record.locationName;

    if (
      typeof latitude !== 'number' ||
      !Number.isFinite(latitude) ||
      latitude < -90 ||
      latitude > 90
    ) {
      return null;
    }
    if (
      typeof longitude !== 'number' ||
      !Number.isFinite(longitude) ||
      longitude < -180 ||
      longitude > 180
    ) {
      return null;
    }
    if (typeof rawName !== 'string') return null;

    const locationName = stripControlChars(rawName);
    if (!locationName || locationName.length > 60 || /[<>]/.test(locationName)) {
      return null;
    }

    return {
      latitude,
      longitude,
      locationName,
      usedFallback: false,
    };
  } catch {
    return null;
  }
}

export function saveManualCoords(coords: Coordinates | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!coords) {
      window.localStorage.removeItem(MANUAL_CITY_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(
      MANUAL_CITY_STORAGE_KEY,
      JSON.stringify({
        latitude: coords.latitude,
        longitude: coords.longitude,
        locationName: coords.locationName,
      }),
    );
  } catch {
    // Ignore storage quota errors
  }
}
