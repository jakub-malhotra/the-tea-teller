import { useState } from 'react';
import {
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
  onToggleUnit: () => void;
  onRefresh: () => void;
  onSelectCity: (coords: Coordinates) => void;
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
  onToggleUnit,
  onRefresh,
  onSelectCity,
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
      className="parlor-card rounded-3xl p-4"
      aria-label="Current weather and parlor context"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-border-soft bg-blush/80">
            {isLoading ? (
              <Loader2 className="h-4.5 w-4.5 animate-spin text-terracotta" />
            ) : (
              <WeatherGlyph mood={weather?.weatherMood ?? 'cloud'} />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCityPickerOpen((open) => !open)}
                className="inline-flex items-center gap-1 text-left text-sm font-semibold text-espresso underline decoration-rose/50 decoration-dotted underline-offset-4 transition hover:text-terracotta"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-rose-deep" />
                <span className="truncate max-w-[155px]">
                  {weather?.coordinates.locationName ?? 'Detecting parlor...'}
                </span>
              </button>
              {weather?.coordinates.usedFallback && (
                <span className="rounded-full bg-honey-soft px-2 py-0.5 text-[10px] font-semibold text-espresso/80 border border-honey/40">
                  Default
                </span>
              )}
            </div>

            <p className="mt-0.5 text-xs text-cocoa">
              {isLoading && 'Peeking outside the parlor window...'}
              {isError && 'Weather unavailable — using cozy seasonal defaults.'}
              {!isLoading && !isError && weather && (
                <>
                  {weather.context.weatherDescription}
                  {typeof weather.context.humidity === 'number' && (
                    <span className="text-cocoa/70">
                      {' '}
                      · {weather.context.humidity}% humidity
                    </span>
                  )}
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
            className="rounded-xl border border-border-warm bg-cream px-2.5 py-1.5 font-display text-base font-semibold text-espresso transition hover:bg-blush active:scale-95"
          >
            {displayTemp}
          </button>
          <button
            type="button"
            onClick={onRefresh}
            disabled={isFetching}
            aria-label="Refresh live weather"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-warm bg-cream text-cocoa transition hover:bg-blush hover:text-espresso active:scale-95 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`}
            />
          </button>
        </div>
      </div>

      {/* Season & Time of Day Pills */}
      {weather && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-border-soft pt-3">
          <span className="inline-flex items-center gap-1 rounded-full border border-border-warm bg-blush-soft px-2.5 py-1 text-[11px] font-semibold text-espresso">
            {formatSeasonLabel(weather.context.season)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-border-warm bg-sage-soft px-2.5 py-1 text-[11px] font-semibold text-espresso">
            {formatTimeOfDayLabel(weather.context.timeOfDay)}
          </span>
          <button
            type="button"
            onClick={() => setCityPickerOpen((open) => !open)}
            className="ml-auto rounded-full px-2 py-1 text-[11px] font-semibold text-terracotta transition hover:bg-blush"
          >
            {cityPickerOpen ? 'Close' : 'Change city'}
          </button>
        </div>
      )}

      {/* Manual City Override Drawer */}
      {cityPickerOpen && (
        <div className="mt-3 rounded-2xl border border-border-warm bg-cream/90 p-3 animate-card-in">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-espresso">
              Choose a city for weather
            </span>
            <button
              type="button"
              onClick={() => setCityPickerOpen(false)}
              className="rounded-lg p-1 text-cocoa hover:bg-blush"
              aria-label="Close city search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-cocoa/60" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g., Kyoto, London, Montreal"
                className="w-full rounded-xl border border-border-warm bg-parlor py-2 pr-3 pl-8 text-xs text-espresso placeholder:text-cocoa/50 focus:border-terracotta focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="rounded-xl bg-espresso px-3 py-2 text-xs font-semibold text-parlor transition hover:bg-terracotta disabled:opacity-60"
            >
              {searching ? '...' : 'Find'}
            </button>
          </form>

          {searchError && (
            <p className="mt-2 text-[11px] font-medium text-terracotta-dark">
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
                    className="flex w-full items-center justify-between rounded-xl border border-transparent bg-parlor px-3 py-2 text-left text-xs font-medium text-espresso transition hover:border-border-warm hover:bg-blush-soft"
                  >
                    <span>{city.label}</span>
                    <span className="text-[10px] text-cocoa">Select</span>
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
