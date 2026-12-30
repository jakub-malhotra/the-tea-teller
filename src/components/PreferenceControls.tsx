import { Flame, Snowflake } from 'lucide-react';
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
      <span className="mb-1.5 block px-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-cocoa">
        {label}
      </span>
      <div
        role="radiogroup"
        aria-label={label}
        className="flex gap-1 rounded-2xl bg-blush/75 p-1"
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
              className={`flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-xl px-2 text-xs font-semibold transition-all duration-150 active:scale-[0.97] ${
                active
                  ? 'bg-espresso text-parlor shadow-[var(--shadow-pill)]'
                  : 'text-espresso/75 hover:bg-parlor/60 hover:text-espresso'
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
        label="Temperature"
        value={tempPref}
        onChange={onChangeTemp}
        options={[
          { value: 'hot', label: 'Hot', icon: <Flame className="h-3.5 w-3.5" /> },
          { value: 'auto', label: 'Auto' },
          {
            value: 'iced',
            label: 'Iced',
            icon: <Snowflake className="h-3.5 w-3.5" />,
          },
        ]}
      />

      <SegmentedRow<CaffeinePref>
        label="Caffeine"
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
        label="Source"
        value={mode}
        onChange={onChangeMode}
        options={[
          { value: 'shelf', label: `My Shelf (${shelfCount})` },
          { value: 'explore', label: 'Explore All' },
        ]}
      />

      {mode === 'shelf' && shelfCount === 0 && (
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-blush-soft px-3.5 py-2.5">
          <p className="text-xs leading-relaxed text-espresso/85">
            Your shelf is empty. Add teas you have at home to pick from them.
          </p>
          <button
            type="button"
            onClick={onOpenBrowse}
            className="min-h-[44px] shrink-0 rounded-xl bg-terracotta px-3.5 text-xs font-semibold text-parlor transition hover:bg-terracotta-dark active:scale-95"
          >
            Add teas
          </button>
        </div>
      )}
    </section>
  );
}
