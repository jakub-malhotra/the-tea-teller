import { Leaf } from 'lucide-react';

interface OrnamentalDividerProps {
  label?: string;
}

export function OrnamentalDivider({ label }: OrnamentalDividerProps) {
  return (
    <div className="my-4 flex items-center gap-3" aria-hidden="true">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border-warm to-rose/60" />
      {label ? (
        <span className="font-display text-xs italic tracking-wide text-cocoa/80">
          {label}
        </span>
      ) : (
        <span className="flex items-center gap-1 text-rose">
          <span className="h-1 w-1 rounded-full bg-rose/70" />
          <Leaf className="h-3.5 w-3.5 text-sage" />
          <span className="h-1 w-1 rounded-full bg-rose/70" />
        </span>
      )}
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-border-warm to-rose/60" />
    </div>
  );
}
