import { BookOpen, Compass, Sparkles } from 'lucide-react';

export type AppTab = 'recommend' | 'shelf' | 'browse';

interface BottomNavProps {
  activeTab: AppTab;
  shelfCount: number;
  onChangeTab: (tab: AppTab) => void;
}

export function BottomNav({
  activeTab,
  shelfCount,
  onChangeTab,
}: BottomNavProps) {
  const items: Array<{
    id: AppTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    {
      id: 'recommend',
      label: 'Tell Me',
      icon: <Sparkles className="h-5 w-5" />,
    },
    {
      id: 'shelf',
      label: 'My Shelf',
      icon: <BookOpen className="h-5 w-5" />,
      badge: shelfCount > 0 ? shelfCount : undefined,
    },
    {
      id: 'browse',
      label: 'Browse',
      icon: <Compass className="h-5 w-5" />,
    },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="pb-safe sticky bottom-0 z-30 border-t-[1.5px] border-border-warm bg-parlor/95 px-3 pt-2 backdrop-blur-md"
    >
      <div className="mx-auto grid max-w-[430px] grid-cols-3 gap-1.5">
        {items.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-1.5 text-[11px] font-semibold transition active:scale-95 ${
                active
                  ? 'bg-blush text-espresso shadow-xs border border-rose/40'
                  : 'text-cocoa hover:bg-cream hover:text-espresso border border-transparent'
              }`}
            >
              <span className="relative">
                {item.icon}
                {item.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-terracotta px-1 text-[9px] font-bold text-parlor">
                    {item.badge}
                  </span>
                )}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
