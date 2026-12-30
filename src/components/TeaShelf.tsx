import { useState } from 'react';
import { BookOpen, Plus, Trash2 } from 'lucide-react';
import { MAX_SHELF_SIZE, type ShelfTea } from '../lib/shelf.ts';

interface TeaShelfProps {
  shelf: ShelfTea[];
  shelfError: string | null;
  onAddCustomTea: (name: string) => boolean;
  onRemoveTea: (id: string) => void;
  onOpenBrowse: () => void;
  onRecommendFromShelf: () => void;
}

export function TeaShelf({
  shelf,
  shelfError,
  onAddCustomTea,
  onRemoveTea,
  onOpenBrowse,
  onRecommendFromShelf,
}: TeaShelfProps) {
  const [customName, setCustomName] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const ok = onAddCustomTea(customName);
    if (ok) {
      setCustomName('');
    }
  }

  return (
    <div className="space-y-3.5 pb-4">
      <section className="parlor-card rounded-3xl p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-espresso">
              My Shelf
            </h2>
            <p className="text-xs text-cocoa">
              Save teas you have at home for picks from your shelf.
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-blush px-2.5 py-1 text-xs font-bold text-espresso">
            {shelf.length} / {MAX_SHELF_SIZE}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-3.5 space-y-2">
          <label
            htmlFor="custom-tea-input"
            className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-cocoa"
          >
            Add a tea
          </label>
          <div className="flex gap-2">
            <input
              id="custom-tea-input"
              type="text"
              maxLength={60}
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="e.g., Maple Fig Black Tea"
              className="min-h-[44px] flex-1 rounded-2xl border border-border-warm bg-cream px-3.5 py-2 text-base text-espresso placeholder:text-cocoa/55 focus:border-terracotta focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-2xl bg-terracotta px-4 text-xs font-semibold text-parlor shadow-xs transition hover:bg-terracotta-dark active:scale-95"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </div>
          {shelfError && (
            <p className="text-xs font-medium text-terracotta-dark">
              {shelfError}
            </p>
          )}
        </form>
      </section>

      {shelf.length === 0 ? (
        <section className="parlor-card rounded-3xl p-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blush">
            <BookOpen className="h-6 w-6 text-rose-deep" />
          </div>
          <h3 className="font-display text-lg font-semibold text-espresso">
            No teas saved yet
          </h3>
          <p className="mx-auto mt-1 max-w-[260px] text-xs leading-relaxed text-cocoa">
            Pick teas from Browse or type your own above.
          </p>
          <button
            type="button"
            onClick={onOpenBrowse}
            className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-2xl bg-espresso px-5 text-sm font-semibold text-parlor transition hover:bg-terracotta"
          >
            Browse teas
          </button>
        </section>
      ) : (
        <>
          <div className="flex justify-end px-1">
            <button
              type="button"
              onClick={onRecommendFromShelf}
              className="inline-flex min-h-[44px] items-center rounded-2xl bg-blush px-4 text-xs font-semibold text-terracotta-dark transition hover:bg-terracotta hover:text-parlor active:scale-95"
            >
              Pick from shelf
            </button>
          </div>

          <ul className="space-y-2">
            {shelf.map((tea) => (
              <li
                key={tea.id}
                className="parlor-card flex items-center justify-between gap-3 rounded-2xl px-4 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate font-display text-[15px] font-semibold text-espresso">
                    {tea.name}
                  </p>
                  {(tea.category || tea.isCustom) && (
                    <p className="mt-0.5 text-[11px] font-medium text-cocoa">
                      {tea.category ?? 'Custom'}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveTea(tea.id)}
                  aria-label={`Remove ${tea.name} from shelf`}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-cocoa/75 transition hover:bg-blush hover:text-terracotta-dark active:scale-95"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
