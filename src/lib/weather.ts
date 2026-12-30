import {
  cToF,
  formatSeasonLabel,
  formatTimeOfDayLabel,
} from '../shared/format.ts';
import {
  type Season,
  type TimeOfDay,
  type WeatherContext,
} from '../shared/schemas.ts';

export { cToF, formatSeasonLabel, formatTimeOfDayLabel };

export interface Coordinates {
  latitude: number;
  longitude: number;
  locationName: string;
  usedFallback: boolean;
}

export interface CitySearchResult {
  id: number;
  name: string;
  region?: string;
  country?: string;
  latitude: number;
  longitude: number;
  label: string;
}

export interface LiveWeatherData {
  context: WeatherContext;
  coordinates: Coordinates;
  fetchedAt: string;
  weatherMood: 'sun' | 'cloud' | 'rain' | 'snow' | 'storm' | 'fog';
}

export const OTTAWA_FALLBACK: Readonly<{
  latitude: number;
  longitude: number;
  locationName: string;
}> = {
  latitude: 45.4215,
  longitude: -75.6972,
  locationName: 'Ottawa, ON',
};

const WEATHER_TIMEOUT_MS = 10_000;

/**
 * Meteorological season based on month and hemisphere (latitude).
 */
export function getSeason(date: Date, latitude: number): Season {
  const month = date.getMonth(); // 0 = Jan .. 11 = Dec
  let northSeason: Season;
  if (month >= 2 && month <= 4) {
    northSeason = 'spring';
  } else if (month >= 5 && month <= 7) {
    northSeason = 'summer';
  } else if (month >= 8 && month <= 10) {
    northSeason = 'autumn';
  } else {
    northSeason = 'winter';
  }

  if (latitude >= 0) {
    return northSeason;
  }

  switch (northSeason) {
    case 'spring':
      return 'autumn';
    case 'summer':
      return 'winter';
    case 'autumn':
      return 'spring';
    case 'winter':
      return 'summer';
  }
}

export function getTimeOfDay(hour: number): TimeOfDay {
  const normalizedHour = ((Math.floor(hour) % 24) + 24) % 24;
  if (normalizedHour >= 5 && normalizedHour <= 10) return 'morning';
  if (normalizedHour >= 11 && normalizedHour <= 13) return 'midday';
  if (normalizedHour >= 14 && normalizedHour <= 16) return 'afternoon';
  if (normalizedHour >= 17 && normalizedHour <= 21) return 'evening';
  return 'late_night';
}

export function describeWeatherCode(code: number): {
  description: string;
  mood: LiveWeatherData['weatherMood'];
} {
  if (code === 0) return { description: 'Clear skies', mood: 'sun' };
  if (code === 1) return { description: 'Mainly clear', mood: 'sun' };
  if (code === 2) return { description: 'Partly cloudy', mood: 'cloud' };
  if (code === 3) return { description: 'Overcast', mood: 'cloud' };
  if (code === 45 || code === 48) return { description: 'Foggy', mood: 'fog' };
  if (code >= 51 && code <= 57) return { description: 'Light drizzle', mood: 'rain' };
  if (code >= 61 && code <= 67) return { description: 'Steady rain', mood: 'rain' };
  if (code >= 71 && code <= 77) return { description: 'Snow flurries', mood: 'snow' };
  if (code >= 80 && code <= 82) return { description: 'Passing showers', mood: 'rain' };
  if (code === 85 || code === 86) return { description: 'Snow showers', mood: 'snow' };
  if (code >= 95 && code <= 99) return { description: 'Thunderstorm', mood: 'storm' };
  return { description: 'Mild skies', mood: 'cloud' };
}

interface GeolocationLike {
  getCurrentPosition: (
    success: (pos: { coords: { latitude: number; longitude: number } }) => void,
    error: (err: unknown) => void,
    options?: PositionOptions,
  ) => void;
}

export function detectUserCoordinates(
  geo?: GeolocationLike | null,
): Promise<Coordinates> {
  const provider =
    geo !== undefined
      ? geo
      : typeof navigator !== 'undefined' && navigator.geolocation
        ? navigator.geolocation
        : null;

  if (!provider) {
    return Promise.resolve({
      ...OTTAWA_FALLBACK,
      usedFallback: true,
    });
  }

  return new Promise((resolve) => {
    provider.getCurrentPosition(
      (position) => {
        resolve({
          latitude: Number(position.coords.latitude.toFixed(4)),
          longitude: Number(position.coords.longitude.toFixed(4)),
          locationName: 'Your location',
          usedFallback: false,
        });
      },
      () => {
        resolve({
          ...OTTAWA_FALLBACK,
          usedFallback: true,
        });
      },
      {
        enableHighAccuracy: false,
        timeout: 6000,
        maximumAge: 10 * 60 * 1000,
      },
    );
  });
}

interface OpenMeteoForecastResponse {
  current?: {
    time?: string;
    temperature_2m?: number;
    apparent_temperature?: number;
    relative_humidity_2m?: number;
    is_day?: number;
    weather_code?: number;
  };
}

function parseLocalHour(currentTime: string | undefined, fallbackDate: Date): number {
  if (typeof currentTime === 'string') {
    const match = currentTime.match(/T(\d{2}):/);
    if (match) {
      const hour = Number(match[1]);
      if (Number.isInteger(hour) && hour >= 0 && hour <= 23) {
        return hour;
      }
    }
  }
  return fallbackDate.getHours();
}

export async function fetchLiveWeather(
  coordinates: Coordinates,
  now: Date = new Date(),
  fetchImpl: typeof fetch = fetch,
): Promise<LiveWeatherData> {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(coordinates.latitude));
  url.searchParams.set('longitude', String(coordinates.longitude));
  url.searchParams.set(
    'current',
    'temperature_2m,apparent_temperature,relative_humidity_2m,is_day,weather_code',
  );
  url.searchParams.set('timezone', 'auto');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), WEATHER_TIMEOUT_MS);

  let data: OpenMeteoForecastResponse;
  try {
    const response = await fetchImpl(url.toString(), {
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Open-Meteo weather request failed (${response.status})`);
    }
    data = (await response.json()) as OpenMeteoForecastResponse;
  } finally {
    clearTimeout(timeout);
  }

  const current = data.current;
  if (!current || typeof current.temperature_2m !== 'number') {
    throw new Error('Open-Meteo returned incomplete weather data');
  }

  const weatherCode =
    typeof current.weather_code === 'number' ? current.weather_code : 2;
  const { description, mood } = describeWeatherCode(weatherCode);
  const localHour = parseLocalHour(current.time, now);

  const context: WeatherContext = {
    season: getSeason(now, coordinates.latitude),
    timeOfDay: getTimeOfDay(localHour),
    temperatureC: Math.round(current.temperature_2m * 10) / 10,
    feelsLikeC:
      typeof current.apparent_temperature === 'number'
        ? Math.round(current.apparent_temperature * 10) / 10
        : undefined,
    humidity:
      typeof current.relative_humidity_2m === 'number'
        ? Math.round(current.relative_humidity_2m)
        : undefined,
    isDay:
      typeof current.is_day === 'number' ? current.is_day === 1 : undefined,
    weatherCode,
    weatherDescription: description,
    locationName: coordinates.locationName,
  };

  return {
    context,
    coordinates,
    fetchedAt: now.toISOString(),
    weatherMood: mood,
  };
}

interface OpenMeteoGeocodingResponse {
  results?: Array<{
    id: number;
    name: string;
    admin1?: string;
    country?: string;
    latitude: number;
    longitude: number;
  }>;
}

export async function searchCities(
  query: string,
  fetchImpl: typeof fetch = fetch,
): Promise<CitySearchResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.searchParams.set('name', trimmed);
  url.searchParams.set('count', '5');
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), WEATHER_TIMEOUT_MS);

  let data: OpenMeteoGeocodingResponse;
  try {
    const response = await fetchImpl(url.toString(), {
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`City search failed (${response.status})`);
    }
    data = (await response.json()) as OpenMeteoGeocodingResponse;
  } finally {
    clearTimeout(timeout);
  }
  return (data.results ?? []).map((item) => {
    const parts = [item.name];
    if (item.admin1) parts.push(item.admin1);
    else if (item.country) parts.push(item.country);
    return {
      id: item.id,
      name: item.name,
      region: item.admin1,
      country: item.country,
      latitude: item.latitude,
      longitude: item.longitude,
      label: parts.join(', '),
    };
  });
}
