import {
  BookmarkCheck,
  BookmarkPlus,
  Coffee,
  Cookie,
  RefreshCw,
  Snowflake,
  Sparkles,
  Flame,
} from 'lucide-react';
import type { SourceMode, TeaRecommendation } from '../shared/schemas.ts';
import { OrnamentalDivider } from './OrnamentalDivider.tsx';
import { SteepTimer } from './SteepTimer.tsx';

interface RecommendationCardProps {
  recommendation: TeaRecommendation;
  fallbackUsed: boolean;
  mode: SourceMode;
  isOnShelf: boolean;
  isPickingAnother: boolean;
  onPickAnother: () => void;
  onAddToShelf: () => void;
}

export function RecommendationCard({
  recommendation,
  fallbackUsed,
  mode,
  isOnShelf,
  isPickingAnother,
  onPickAnother,
  onAddToShelf,
}: RecommendationCardProps) {
  const isIced = recommendation.servingTemperature === 'Iced';

  return (
    <article
      key={`${recommendation.teaName}-${recommendation.servingMethod}`}
      className="parlor-card-elevated animate-card-in overflow-hidden rounded-[28px]"
      aria-label={`Recommended tea: ${recommendation.teaName}`}
    >
      {/* Warm blush header ribbon */}
      <div className="border-b border-border-warm bg-gradient-to-br from-blush via-blush-soft to-parlor px-5 pt-5 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full border border-rose/40 bg-parlor/90 px-2.5 py-0.5 text-[11px] font-semibold text-espresso">
              {recommendation.category}
            </span>
            <span className="rounded-full border border-sage/35 bg-sage-soft px-2.5 py-0.5 text-[11px] font-semibold text-espresso">
              {recommendation.caffeineLevel === 'None'
                ? 'Caffeine-Free'
                : `${recommendation.caffeineLevel} Caffeine`}
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              isIced
                ? 'bg-[#e3edf2] text-[#2c4a57] border border-[#b8d0db]'
                : 'bg-honey-soft text-espresso border border-honey/45'
            }`}
          >
            {isIced ? (
              <Snowflake className="h-3 w-3" />
            ) : (
              <Flame className="h-3 w-3 text-terracotta" />
            )}
            {recommendation.servingTemperature}
          </span>
        </div>

        <h2 className="mt-3 font-display text-[1.65rem] leading-tight font-semibold text-espresso">
          {recommendation.teaName}
        </h2>

        <div className="mt-2 inline-flex items-center gap-1.5 rounded-xl border border-border-warm bg-parlor px-3 py-1.5 text-xs font-semibold text-terracotta-dark shadow-xs">
          <Coffee className="h-3.5 w-3.5" />
          <span>{recommendation.servingMethod}</span>
        </div>

        {fallbackUsed && (
          <p className="mt-2 text-[11px] italic text-cocoa/85">
            House parlor pick · crafted from our curated seasonal cellar
          </p>
        )}
      </div>

      {/* Body content */}
      <div className="space-y-4 p-5">
        {/* Why it fits right now */}
        <div className="parlor-paper-inset rounded-2xl p-3.5">
          <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-rose-deep">
            <Sparkles className="h-3.5 w-3.5" />
            Why it fits right now
          </p>
          <p className="text-[13.5px] leading-relaxed text-espresso/90">
            {recommendation.whyItFits}
          </p>
        </div>

        {/* Interactive steep timer */}
        <SteepTimer
          waterTempC={recommendation.waterTempC}
          waterTempF={recommendation.waterTempF}
          steepSeconds={recommendation.steepSeconds}
          teaName={recommendation.teaName}
        />

        {/* Preparation steps */}
        <div>
          <h3 className="font-display text-sm font-semibold text-espresso">
            How to serve it best
          </h3>
          <ol className="mt-2 space-y-2">
            {recommendation.prepSteps.map((step, index) => (
              <li
                key={`${index}-${step.slice(0, 16)}`}
                className="flex items-start gap-2.5 text-[13px] leading-snug text-espresso/90"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-rose/40 bg-blush text-[11px] font-bold text-espresso">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          {recommendation.brewNote && (
            <p className="mt-2.5 text-xs italic text-cocoa">
              Parlor tip: {recommendation.brewNote}
            </p>
          )}
        </div>

        <OrnamentalDivider />

        {/* Add-ins & Pairings */}
        <div className="grid grid-cols-1 gap-3">
          {recommendation.addIns.length > 0 && (
            <div>
              <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-cocoa">
                Lovely Add-Ins
              </p>
              <div className="flex flex-wrap gap-1.5">
                {recommendation.addIns.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-border-warm bg-cream px-2.5 py-1 text-xs font-medium text-espresso"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}

          {recommendation.pairings.length > 0 && (
            <div>
              <p className="mb-1.5 flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.12em] text-cocoa">
                <Cookie className="h-3.5 w-3.5 text-honey" />
                Sweet Pairings
              </p>
              <div className="flex flex-wrap gap-1.5">
                {recommendation.pairings.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-honey/40 bg-honey-soft px-2.5 py-1 text-xs font-medium text-espresso"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex flex-col gap-2 pt-2 sm:flex-row">
          <button
            type="button"
            onClick={onPickAnother}
            disabled={isPickingAnother}
            className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-2xl bg-espresso px-4 text-sm font-semibold text-parlor shadow-[var(--shadow-pill)] transition hover:bg-terracotta active:scale-[0.98] disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${isPickingAnother ? 'animate-spin' : ''}`}
            />
            {isPickingAnother ? 'Steeping a fresh pick...' : 'Pick Another'}
          </button>

          {mode === 'explore' && (
            <button
              type="button"
              onClick={onAddToShelf}
              disabled={isOnShelf}
              className={`flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border-[1.5px] px-4 text-sm font-semibold transition active:scale-[0.98] ${
                isOnShelf
                  ? 'border-sage/40 bg-sage-soft text-espresso'
                  : 'border-terracotta bg-parlor text-terracotta-dark hover:bg-blush'
              }`}
            >
              {isOnShelf ? (
                <>
                  <BookmarkCheck className="h-4 w-4 text-sage" />
                  On My Shelf
                </>
              ) : (
                <>
                  <BookmarkPlus className="h-4 w-4" />
                  Add to My Shelf
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
