import { useState } from 'react';
import { BookOpen, Plus, Sparkles, Trash2 } from 'lucide-react';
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
              My Tea Shelf
            </h2>
            <p className="text-xs text-cocoa">
              Stock the tins in your cupboard for personalized home pours.
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-border-warm bg-blush px-2.5 py-1 text-xs font-bold text-espresso">
            {shelf.length} / {MAX_SHELF_SIZE}
          </span>
        </div>

        {/* Add Custom Tea form */}
        <form onSubmit={handleSubmit} className="mt-3.5 space-y-2">
          <label
            htmlFor="custom-tea-input"
            className="block text-[11px] font-bold uppercase tracking-[0.12em] text-cocoa"
          >
            Add a Custom Tea or Local Blend
          </label>
          <div className="flex gap-2">
            <input
              id="custom-tea-input"
              type="text"
              maxLength={60}
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="e.g., Maple Fig Black Tea"
              className="flex-1 rounded-2xl border-[1.5px] border-border-warm bg-cream px-3.5 py-2.5 text-sm text-espresso placeholder:text-cocoa/55 focus:border-terracotta focus:outline-none"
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
            Your cupboard is waiting
          </h3>
          <p className="mx-auto mt-1 max-w-[260px] text-xs leading-relaxed text-cocoa">
            Add your favorite tins from our curated catalog of teas, or type any
            special blend above.
          </p>
          <button
            type="button"
            onClick={onOpenBrowse}
            className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-2xl bg-espresso px-5 text-sm font-semibold text-parlor transition hover:bg-terracotta"
          >
            Browse All Teas
          </button>
        </section>
      ) : (
        <>
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold text-cocoa">
              {shelf.length} saved {shelf.length === 1 ? 'tea' : 'teas'}
            </span>
            <button
              type="button"
              onClick={onRecommendFromShelf}
              className="inline-flex items-center gap-1 rounded-full bg-blush px-3 py-1 text-xs font-semibold text-terracotta-dark transition hover:bg-terracotta hover:text-parlor"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Pour from shelf
            </button>
          </div>

          <ul className="space-y-2">
            {shelf.map((tea) => (
              <li
                key={tea.id}
                className="parlor-card flex items-center justify-between gap-3 rounded-2xl px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-display text-[15px] font-semibold text-espresso">
                    {tea.name}
                  </p>
                  <div className="mt-0.5 flex items-center gap-1.5">
                    {tea.category && (
                      <span className="rounded-full bg-blush-soft px-2 py-0.5 text-[10px] font-semibold text-cocoa">
                        {tea.category}
                      </span>
                    )}
                    {tea.isCustom && (
                      <span className="rounded-full bg-honey-soft px-2 py-0.5 text-[10px] font-semibold text-espresso/80">
                        Custom Blend
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveTea(tea.id)}
                  aria-label={`Remove ${tea.name} from shelf`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-transparent text-cocoa/70 transition hover:border-border-warm hover:bg-blush hover:text-terracotta-dark active:scale-95"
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
