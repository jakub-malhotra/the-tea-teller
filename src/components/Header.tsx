export function Header() {
  return (
    <header className="px-5 pt-5 pb-2">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {/* Charming animated teacup emblem */}
          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-[1.5px] border-border-warm bg-blush shadow-[var(--shadow-card)]">
            <svg
              viewBox="0 0 48 48"
              className="h-9 w-9 overflow-visible"
              aria-hidden="true"
            >
              {/* Steam wisps */}
              <path
                d="M17 16 C15 12, 19 10, 17 6"
                fill="none"
                stroke="#C88A8A"
                strokeWidth="2"
                strokeLinecap="round"
                className="animate-steam-1"
              />
              <path
                d="M24 14 C22 10, 26 8, 24 4"
                fill="none"
                stroke="#C46A4A"
                strokeWidth="2"
                strokeLinecap="round"
                className="animate-steam-2"
              />
              <path
                d="M31 16 C29 12, 33 10, 31 6"
                fill="none"
                stroke="#C88A8A"
                strokeWidth="2"
                strokeLinecap="round"
                className="animate-steam-3"
              />
              {/* Handle */}
              <path
                d="M35 23 C41 23, 41 32, 34 32"
                fill="none"
                stroke="#3D2522"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              {/* Saucer */}
              <ellipse
                cx="24"
                cy="37.5"
                rx="14"
                ry="3"
                fill="#FFF9F3"
                stroke="#3D2522"
                strokeWidth="2"
              />
              {/* Cup body */}
              <path
                d="M12 20 H36 V26 C36 33, 31 37, 24 37 C17 37, 12 33, 12 26 Z"
                fill="#FFF9F3"
                stroke="#3D2522"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M13 26 Q24 29 35 26"
                fill="none"
                stroke="#C46A4A"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <ellipse
                cx="24"
                cy="20"
                rx="12"
                ry="2.6"
                fill="#B56E70"
                stroke="#3D2522"
                strokeWidth="1.8"
              />
            </svg>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-rose-deep">
              Vintage Parlor Companion
            </p>
            <h1 className="font-display text-[1.6rem] leading-tight font-semibold tracking-tight text-espresso">
              The Tea Teller
            </h1>
          </div>
        </div>

        <span className="rounded-full border border-border-warm bg-parlor/90 px-2.5 py-1 text-[11px] font-medium text-cocoa shadow-xs">
          Steep &amp; Sip
        </span>
      </div>
    </header>
  );
}
