import { Award, BookOpen, Home, Map as MapIcon, Plus } from 'lucide-react';
import type { AppTab } from '../types';

interface BottomNavProps {
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
  onOpenQuickAdd: () => void;
}

const LEFT_TABS: Array<{ id: AppTab; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'map', label: 'Karte', icon: MapIcon },
];

const RIGHT_TABS: Array<{ id: AppTab; label: string; icon: typeof Home }> = [
  { id: 'album', label: 'Album', icon: BookOpen },
  { id: 'wimpel', label: 'Wimpel', icon: Award },
];

/**
 * Edge-to-edge sharp monochrome bottom navigation (zero floating AI pills!).
 */
export function BottomNav({ activeTab, onChangeTab, onOpenQuickAdd }: BottomNavProps) {
  const renderTab = (tab: { id: AppTab; label: string; icon: typeof Home }) => {
    const Icon = tab.icon;
    const isActive = activeTab === tab.id;
    return (
      <button
        key={tab.id}
        type="button"
        onClick={() => onChangeTab(tab.id)}
        className="relative flex flex-1 flex-col items-center justify-center gap-1 py-2.5 transition-colors active:opacity-70"
      >
        {isActive && (
          <span className="absolute inset-x-3 top-0 h-[2px] bg-white" />
        )}
        <Icon
          className={`h-[19px] w-[19px] ${isActive ? 'text-white' : 'text-[#666666]'}`}
          strokeWidth={isActive ? 2.4 : 1.8}
        />
        <span
          className={`font-display text-[10.5px] leading-none font-bold tracking-[0.1em] uppercase ${
            isActive ? 'text-white' : 'text-[#666666]'
          }`}
        >
          {tab.label}
        </span>
      </button>
    );
  };

  return (
    <nav
      aria-label="Hauptnavigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#242424] bg-black"
      style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 6px)' }}
    >
      <div className="mx-auto flex w-full max-w-[520px] items-stretch justify-between px-1">
        {LEFT_TABS.map(renderTab)}

        <button
          type="button"
          onClick={onOpenQuickAdd}
          aria-label="Neu eintragen"
          className="flex flex-1 items-center justify-center py-2 active:opacity-80"
        >
          <span className="flex h-[38px] w-[50px] items-center justify-center rounded-[2px] bg-white text-black">
            <Plus className="h-5 w-5" strokeWidth={2.8} />
          </span>
        </button>

        {RIGHT_TABS.map(renderTab)}
      </div>
    </nav>
  );
}
