import {
  BookmarkCheck,
  BookmarkPlus,
  Flame,
  RefreshCw,
  Snowflake,
} from 'lucide-react';
import type { SourceMode, TeaRecommendation } from '../shared/schemas.ts';
import { SteepTimer } from './SteepTimer.tsx';

interface RecommendationCardProps {
  recommendation: TeaRecommendation;
  fallbackUsed: boolean;
  mode: SourceMode;
  tempUnit?: 'C' | 'F';
  isOnShelf: boolean;
  isPickingAnother: boolean;
  onPickAnother: () => void;
  onAddToShelf: () => void;
}

export function RecommendationCard({
  recommendation,
  fallbackUsed,
  mode,
  tempUnit = 'C',
  isOnShelf,
  isPickingAnother,
  onPickAnother,
  onAddToShelf,
}: RecommendationCardProps) {
  const isIced = recommendation.servingTemperature === 'Iced';
  const caffeineLabel =
    recommendation.caffeineLevel === 'None'
      ? 'Caffeine-free'
      : `${recommendation.caffeineLevel} caffeine`;

  return (
    <article
      className={`parlor-card-elevated animate-card-in overflow-hidden rounded-[28px] transition-opacity duration-200 ${
        isPickingAnother ? 'opacity-65' : 'opacity-100'
      }`}
      aria-label={`Recommended tea: ${recommendation.teaName}`}
      aria-busy={isPickingAnother}
    >
      <div className="border-b border-border-soft bg-gradient-to-br from-blush via-blush-soft to-parlor px-5 pt-5 pb-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-cocoa">
            {recommendation.category} · {caffeineLabel}
          </p>

          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
              isIced
                ? 'border-ice-border bg-ice-soft text-ice-text'
                : 'border-honey/40 bg-honey-soft text-espresso'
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

        <h2 className="mt-2 font-display text-[1.65rem] leading-tight font-semibold text-espresso">
          {recommendation.teaName}
        </h2>

        <p className="mt-1 text-sm font-medium text-terracotta-dark">
          {recommendation.servingMethod}
        </p>

        {fallbackUsed && (
          <p className="mt-2 text-[11px] text-cocoa">
            Offline pick · from the built-in tea catalog
          </p>
        )}
      </div>

      <div className="space-y-4 p-5">
        <p className="text-[14px] leading-relaxed text-espresso/90">
          {recommendation.whyItFits}
        </p>

        <SteepTimer
          waterTempC={recommendation.waterTempC}
          waterTempF={recommendation.waterTempF}
          steepSeconds={recommendation.steepSeconds}
          teaName={recommendation.teaName}
          tempUnit={tempUnit}
        />

        <div>
          <h3 className="font-display text-sm font-semibold text-espresso">
            Preparation
          </h3>
          <ol className="mt-2 space-y-2">
            {recommendation.prepSteps.map((step, index) => (
              <li
                key={`${index}-${step.slice(0, 16)}`}
                className="flex items-start gap-2.5 text-[13px] leading-snug text-espresso/90"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blush text-[11px] font-bold text-espresso">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          {recommendation.brewNote && (
            <p className="mt-2.5 text-xs text-cocoa">
              <span className="font-semibold text-espresso">Tip:</span>{' '}
              {recommendation.brewNote}
            </p>
          )}
        </div>

        {(recommendation.addIns.length > 0 ||
          recommendation.pairings.length > 0) && (
          <>
            <hr className="border-border-soft" />
            <div className="space-y-3">
              {recommendation.addIns.length > 0 && (
                <div>
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-cocoa">
                    Add-ins
                  </p>
                  <p className="text-[13px] leading-relaxed text-espresso/90">
                    {recommendation.addIns.join(' · ')}
                  </p>
                </div>
              )}

              {recommendation.pairings.length > 0 && (
                <div>
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-cocoa">
                    Pairs well with
                  </p>
                  <p className="text-[13px] leading-relaxed text-espresso/90">
                    {recommendation.pairings.join(' · ')}
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        <div className="flex flex-col gap-2 pt-2 sm:flex-row">
          <button
            type="button"
            onClick={onPickAnother}
            disabled={isPickingAnother}
            className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-2xl bg-espresso px-4 text-sm font-semibold text-parlor shadow-[var(--shadow-pill)] transition hover:bg-terracotta active:scale-[0.98] disabled:opacity-70"
          >
            <RefreshCw
              className={`h-4 w-4 ${isPickingAnother ? 'animate-spin' : ''}`}
            />
            {isPickingAnother ? 'Finding another...' : 'Pick another'}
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
                  On my shelf
                </>
              ) : (
                <>
                  <BookmarkPlus className="h-4 w-4" />
                  Add to shelf
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
