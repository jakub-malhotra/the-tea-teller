import { useState } from 'react';
import {
  ChevronDown,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  Sun,
  X,
} from 'lucide-react';
import {
  cToF,
  type CitySearchResult,
  type Coordinates,
  formatSeasonLabel,
  formatTimeOfDayLabel,
  type LiveWeatherData,
  searchCities,
} from '../lib/weather.ts';

interface ContextBannerProps {
  weather: LiveWeatherData | undefined;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  tempUnit: 'C' | 'F';
  hasManualCity?: boolean;
  onToggleUnit: () => void;
  onRefresh: () => void;
  onSelectCity: (coords: Coordinates) => void;
  onResetCity?: () => void;
}

function WeatherGlyph({ mood }: { mood: LiveWeatherData['weatherMood'] }) {
  const cls = 'h-5 w-5 text-terracotta';
  switch (mood) {
    case 'sun':
      return <Sun className={cls} />;
    case 'rain':
      return <CloudRain className={cls} />;
    case 'snow':
      return <CloudSnow className={cls} />;
    case 'storm':
      return <CloudLightning className={cls} />;
    case 'fog':
      return <CloudFog className={cls} />;
    default:
      return <Cloud className={cls} />;
  }
}

export function ContextBanner({
  weather,
  isLoading,
  isFetching,
  isError,
  tempUnit,
  hasManualCity = false,
  onToggleUnit,
  onRefresh,
  onSelectCity,
  onResetCity,
}: ContextBannerProps) {
  const [cityPickerOpen, setCityPickerOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CitySearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim().length < 2) {
      setSearchError('Enter at least 2 letters to search.');
      return;
    }
    setSearching(true);
    setSearchError(null);
    try {
      const cities = await searchCities(query);
      setResults(cities);
      if (cities.length === 0) {
        setSearchError('No matching cities found — try another spelling.');
      }
    } catch {
      setSearchError('Could not search cities right now.');
    } finally {
      setSearching(false);
    }
  }

  function pickCity(city: CitySearchResult) {
    onSelectCity({
      latitude: city.latitude,
      longitude: city.longitude,
      locationName: city.label.slice(0, 60),
      usedFallback: false,
    });
    setCityPickerOpen(false);
    setQuery('');
    setResults([]);
    setSearchError(null);
  }

  const displayTemp = weather
    ? tempUnit === 'C'
      ? `${Math.round(weather.context.temperatureC)}°C`
      : `${cToF(weather.context.temperatureC)}°F`
    : '--';

  return (
    <section
      className="parlor-card rounded-3xl px-4 py-3"
      aria-label="Current weather"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blush/80">
            {isLoading ? (
              <Loader2 className="h-4.5 w-4.5 animate-spin text-terracotta" />
            ) : (
              <WeatherGlyph mood={weather?.weatherMood ?? 'cloud'} />
            )}
          </div>

          <div className="min-w-0">
            <button
              type="button"
              onClick={() => setCityPickerOpen((open) => !open)}
              aria-expanded={cityPickerOpen}
              className="flex min-h-[44px] max-w-full items-center gap-1 py-1 text-left text-sm font-semibold text-espresso transition hover:text-terracotta"
            >
              <MapPin className="h-3.5 w-3.5 shrink-0 text-rose-deep" />
              <span className="truncate">
                {weather?.coordinates.locationName ?? 'Finding location...'}
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 text-cocoa transition-transform ${
                  cityPickerOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <p className="-mt-1 text-xs text-cocoa">
              {isLoading && 'Checking weather...'}
              {isError && 'Weather unavailable — using seasonal defaults.'}
              {!isLoading && !isError && weather && (
                <>
                  {weather.context.weatherDescription}
                  {' · '}
                  {formatSeasonLabel(weather.context.season)}{' '}
                  {formatTimeOfDayLabel(weather.context.timeOfDay).toLowerCase()}
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleUnit}
            aria-label={`Switch temperature to ${tempUnit === 'C' ? 'Fahrenheit' : 'Celsius'}`}
            className="flex min-h-[44px] min-w-[56px] items-center justify-center rounded-xl bg-blush/70 px-2.5 font-display text-base font-semibold text-espresso transition hover:bg-blush active:scale-95"
          >
            {displayTemp}
          </button>
          <button
            type="button"
            onClick={onRefresh}
            disabled={isFetching}
            aria-label="Refresh live weather"
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-blush/50 text-cocoa transition hover:bg-blush hover:text-espresso active:scale-95 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
            />
          </button>
        </div>
      </div>

      {cityPickerOpen && (
        <div className="animate-card-in mt-3 border-t border-border-soft pt-3">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-espresso">
              Choose a city
            </span>
            <div className="flex items-center gap-1">
              {hasManualCity && onResetCity && (
                <button
                  type="button"
                  onClick={() => {
                    onResetCity();
                    setCityPickerOpen(false);
                    setQuery('');
                    setResults([]);
                    setSearchError(null);
                  }}
                  className="min-h-[44px] rounded-lg px-2 text-xs font-semibold text-terracotta transition hover:bg-blush"
                >
                  Use my location
                </button>
              )}
              <button
                type="button"
                onClick={() => setCityPickerOpen(false)}
                className="flex h-11 w-11 items-center justify-center rounded-xl text-cocoa hover:bg-blush"
                aria-label="Close city search"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-cocoa/60" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g., Kyoto, London, Montreal"
                aria-label="City name"
                className="min-h-[44px] w-full rounded-xl border border-border-warm bg-cream py-2 pr-3 pl-9 text-base text-espresso placeholder:text-cocoa/50 focus:border-terracotta focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="min-h-[44px] shrink-0 rounded-xl bg-espresso px-4 text-xs font-semibold text-parlor transition hover:bg-terracotta disabled:opacity-60"
            >
              {searching ? '...' : 'Find'}
            </button>
          </form>

          {searchError && (
            <p className="mt-2 text-xs font-medium text-terracotta-dark">
              {searchError}
            </p>
          )}

          {results.length > 0 && (
            <ul className="mt-2 space-y-1">
              {results.map((city) => (
                <li key={city.id}>
                  <button
                    type="button"
                    onClick={() => pickCity(city)}
                    className="flex min-h-[44px] w-full items-center justify-between rounded-xl bg-cream px-3 py-2 text-left text-xs font-medium text-espresso transition hover:bg-blush-soft"
                  >
                    <span>{city.label}</span>
                    <span className="text-[11px] text-cocoa">Select</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
