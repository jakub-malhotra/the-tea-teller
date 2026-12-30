import { useMemo, useState } from 'react';
import { Check, Plus, Search, X } from 'lucide-react';
import catalogData from '../data/teas.json';
import { hasTeaOnShelf, MAX_SHELF_SIZE, type ShelfTea } from '../lib/shelf.ts';
import { cToF, formatSteepDuration } from '../shared/format.ts';
import {
  type CaffeineLevel,
  type CatalogTea,
  TEA_CATEGORIES,
  type TeaCategory,
} from '../shared/schemas.ts';

const CATALOG = catalogData as CatalogTea[];

interface BrowseTeasProps {
  shelf: ShelfTea[];
  tempUnit: 'C' | 'F';
  onToggleShelfTea: (tea: CatalogTea) => void;
  shelfError: string | null;
}

const CAFFEINE_FILTERS: Array<{ value: 'All' | CaffeineLevel; label: string }> = [
  { value: 'All', label: 'All caffeine' },
  { value: 'None', label: 'Caffeine-free' },
  { value: 'Light', label: 'Light' },
  { value: 'Moderate', label: 'Moderate' },
  { value: 'Full', label: 'Full' },
];

export function BrowseTeas({
  shelf,
  tempUnit,
  onToggleShelfTea,
  shelfError,
}: BrowseTeasProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | TeaCategory>('All');
  const [caffeine, setCaffeine] = useState<'All' | CaffeineLevel>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CATALOG.filter((tea) => {
      if (category !== 'All' && tea.category !== category) return false;
      if (caffeine !== 'All' && tea.caffeineLevel !== caffeine) return false;
      if (!q) return true;
      return (
        tea.name.toLowerCase().includes(q) ||
        tea.category.toLowerCase().includes(q) ||
        (tea.origin?.toLowerCase().includes(q) ?? false) ||
        tea.flavorNotes.some((note) => note.toLowerCase().includes(q)) ||
        tea.description.toLowerCase().includes(q)
      );
    });
  }, [search, category, caffeine]);

  return (
    <div className="space-y-3.5 pb-4">
      <div className="parlor-card rounded-3xl p-4">
        <h2 className="font-display text-xl font-semibold text-espresso">
          Browse Teas
        </h2>
        <p className="text-xs text-cocoa">
          {CATALOG.length} teas · {shelf.length}/{MAX_SHELF_SIZE} on shelf
        </p>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-cocoa/60" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, flavor, or origin..."
            aria-label="Search teas"
            className="min-h-[44px] w-full rounded-2xl border border-border-warm bg-cream py-2 pr-11 pl-9 text-base text-espresso placeholder:text-cocoa/55 focus:border-terracotta focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-0.5 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-cocoa hover:bg-blush"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="scrollbar-none mt-3 flex gap-1.5 overflow-x-auto pb-1">
          {(['All', ...TEA_CATEGORIES] as const).map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[38px] shrink-0 rounded-full px-3.5 text-xs font-semibold transition active:scale-95 ${
                  active
                    ? 'bg-espresso text-parlor shadow-xs'
                    : 'bg-blush-soft text-espresso/80 hover:bg-blush'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="scrollbar-none mt-2 flex gap-1.5 overflow-x-auto pb-0.5">
          {CAFFEINE_FILTERS.map((item) => {
            const active = caffeine === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setCaffeine(item.value)}
                className={`min-h-[36px] shrink-0 rounded-full px-3 text-[11px] font-semibold transition active:scale-95 ${
                  active
                    ? 'bg-sage text-parlor'
                    : 'bg-cream text-cocoa hover:bg-sage-soft'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {shelfError && (
          <p className="mt-2.5 rounded-xl bg-blush px-3 py-2 text-xs font-medium text-terracotta-dark">
            {shelfError}
          </p>
        )}
      </div>

      <div className="flex min-h-[32px] items-center justify-between px-1">
        <span className="text-xs font-semibold text-cocoa">
          {filtered.length} {filtered.length === 1 ? 'tea' : 'teas'}
        </span>
        {(category !== 'All' || caffeine !== 'All' || search) && (
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('All');
              setCaffeine('All');
            }}
            className="min-h-[44px] px-2 text-xs font-semibold text-terracotta hover:underline"
          >
            Reset filters
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="parlor-card rounded-3xl p-6 text-center">
          <p className="font-display text-base font-semibold text-espresso">
            No matching teas
          </p>
          <p className="mt-1 text-xs text-cocoa">
            Try another search, or add your own tea in My Shelf.
          </p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {filtered.map((tea) => {
            const onShelf = hasTeaOnShelf(shelf, tea.name);
            const brewTemp =
              tempUnit === 'F'
                ? `${cToF(tea.defaultBrew.waterTempC)}°F`
                : `${tea.defaultBrew.waterTempC}°C`;
            return (
              <li
                key={tea.id}
                className="parlor-card flex items-start justify-between gap-3 rounded-2xl p-3.5 transition hover:border-rose/60"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <h3 className="font-display text-[15px] font-semibold text-espresso">
                      {tea.name}
                    </h3>
                    <span className="text-[11px] font-medium text-rose-deep">
                      {tea.category}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-cocoa">
                    {tea.description}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-[11px]">
                    <span className="text-espresso/75">
                      {tea.flavorNotes.join(' · ')}
                    </span>
                    <span className="shrink-0 font-medium text-cocoa">
                      {brewTemp} · {formatSteepDuration(tea.defaultBrew.steepSeconds, 'compact')}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleShelfTea(tea)}
                  aria-label={
                    onShelf
                      ? `Remove ${tea.name} from My Shelf`
                      : `Add ${tea.name} to My Shelf`
                  }
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition active:scale-90 ${
                    onShelf
                      ? 'border-sage bg-sage text-parlor shadow-xs'
                      : 'border-terracotta/50 bg-blush-soft text-terracotta-dark hover:bg-terracotta hover:text-parlor'
                  }`}
                >
                  {onShelf ? (
                    <Check className="h-4.5 w-4.5" />
                  ) : (
                    <Plus className="h-4.5 w-4.5" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
