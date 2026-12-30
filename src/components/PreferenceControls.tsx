import { Coffee, Flame, Leaf, Snowflake, Sparkles, BookOpen } from 'lucide-react';
import type {
  CaffeinePref,
  SourceMode,
  TempPref,
} from '../shared/schemas.ts';

interface PreferenceControlsProps {
  tempPref: TempPref;
  caffeinePref: CaffeinePref;
  mode: SourceMode;
  shelfCount: number;
  onChangeTemp: (val: TempPref) => void;
  onChangeCaffeine: (val: CaffeinePref) => void;
  onChangeMode: (val: SourceMode) => void;
  onOpenBrowse: () => void;
}

function SegmentedRow<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Array<{
    value: T;
    label: string;
    icon?: React.ReactNode;
  }>;
  value: T;
  onChange: (val: T) => void;
}) {
  return (
    <div>
      <span className="mb-1.5 block px-1 text-[11px] font-bold uppercase tracking-[0.14em] text-cocoa">
        {label}
      </span>
      <div
        role="radiogroup"
        aria-label={label}
        className="flex gap-1.5 rounded-2xl border-[1.5px] border-border-warm bg-blush-soft/90 p-1"
      >
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(opt.value)}
              className={`flex min-h-[42px] flex-1 items-center justify-center gap-1 rounded-xl px-2 text-xs font-semibold transition-all duration-150 active:scale-[0.97] ${
                active
                  ? 'bg-espresso text-parlor shadow-[var(--shadow-pill)]'
                  : 'text-espresso/75 hover:bg-parlor/70 hover:text-espresso'
              }`}
            >
              {opt.icon}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function PreferenceControls({
  tempPref,
  caffeinePref,
  mode,
  shelfCount,
  onChangeTemp,
  onChangeCaffeine,
  onChangeMode,
  onOpenBrowse,
}: PreferenceControlsProps) {
  return (
    <section
      className="parlor-card space-y-3.5 rounded-3xl p-4"
      aria-label="Tea preferences"
    >
      <SegmentedRow<TempPref>
        label="Serving Temperature"
        value={tempPref}
        onChange={onChangeTemp}
        options={[
          { value: 'hot', label: 'Hot', icon: <Flame className="h-3.5 w-3.5" /> },
          {
            value: 'auto',
            label: 'Auto',
            icon: <Sparkles className="h-3.5 w-3.5" />,
          },
          {
            value: 'iced',
            label: 'Iced',
            icon: <Snowflake className="h-3.5 w-3.5" />,
          },
        ]}
      />

      <SegmentedRow<CaffeinePref>
        label="Caffeine Mood"
        value={caffeinePref}
        onChange={onChangeCaffeine}
        options={[
          { value: 'herbal', label: 'Herbal' },
          { value: 'light', label: 'Light' },
          { value: 'full', label: 'Full' },
          { value: 'auto', label: 'Auto' },
        ]}
      />

      <SegmentedRow<SourceMode>
        label="Where to Pour From"
        value={mode}
        onChange={onChangeMode}
        options={[
          {
            value: 'shelf',
            label: `My Shelf (${shelfCount})`,
            icon: <BookOpen className="h-3.5 w-3.5" />,
          },
          {
            value: 'explore',
            label: 'Explore All',
            icon: <Coffee className="h-3.5 w-3.5" />,
          },
        ]}
      />

      {mode === 'shelf' && shelfCount === 0 && (
        <div className="parlor-paper-inset flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5">
          <div className="flex items-start gap-2">
            <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
            <p className="text-xs leading-relaxed text-espresso/85">
              Your tea shelf is empty right now. Add a few favorites to pour
              strictly from home!
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenBrowse}
            className="shrink-0 rounded-xl bg-terracotta px-3 py-1.5 text-[11px] font-semibold text-parlor transition hover:bg-terracotta-dark"
          >
            Add Teas
          </button>
        </div>
      )}
    </section>
  );
}
