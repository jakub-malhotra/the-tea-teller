export function Header() {
  return (
    <header className="pt-safe px-4 pb-2">
      <div className="flex items-center gap-2.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-warm bg-blush">
          <svg
            viewBox="0 0 48 48"
            className="h-8 w-8 overflow-visible"
            aria-hidden="true"
          >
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
            <path
              d="M35 23 C41 23, 41 32, 34 32"
              fill="none"
              stroke="#3D2522"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <ellipse
              cx="24"
              cy="37.5"
              rx="14"
              ry="3"
              fill="#FFF9F3"
              stroke="#3D2522"
              strokeWidth="2"
            />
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

        <h1 className="font-display text-[1.45rem] leading-tight font-semibold tracking-tight text-espresso">
          The Tea Teller
        </h1>
      </div>
    </header>
  );
}
