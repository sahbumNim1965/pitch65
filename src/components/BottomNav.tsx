import { Award, BookOpen, Home, Map as MapIcon, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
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

export function BottomNav({ activeTab, onChangeTab, onOpenQuickAdd }: BottomNavProps) {
  const renderTab = (tab: { id: AppTab; label: string; icon: typeof Home }) => {
    const Icon = tab.icon;
    const isActive = activeTab === tab.id;
    return (
      <button
        key={tab.id}
        type="button"
        onClick={() => onChangeTab(tab.id)}
        className="relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl py-2 transition-colors active:scale-95"
      >
        {isActive && (
          <motion.span
            layoutId="nav-active-pill"
            transition={{ type: 'spring', stiffness: 460, damping: 34 }}
            className="absolute inset-x-1 inset-y-0.5 rounded-xl bg-[#f2efe9]/[0.1] ring-1 ring-[#eab308]/35"
          />
        )}
        <Icon
          className={`relative z-10 h-[20px] w-[20px] transition-colors ${
            isActive ? 'text-[#eab308]' : 'text-[#9aa39d]'
          }`}
          strokeWidth={isActive ? 2.3 : 1.9}
        />
        <span
          className={`font-display relative z-10 text-[11px] font-bold tracking-[0.06em] uppercase transition-colors ${
            isActive ? 'text-[#f2efe9]' : 'text-[#8c968f]'
          }`}
        >
          {tab.label}
        </span>
      </button>
    );
  };

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3.5"
      style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 12px)' }}
    >
      <nav
        aria-label="Hauptnavigation"
        className="stadium-bar pointer-events-auto flex w-full max-w-[430px] items-center justify-between gap-1 rounded-[22px] px-2 py-1.5"
      >
        {LEFT_TABS.map(renderTab)}

        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={onOpenQuickAdd}
          aria-label="Neuen Eintrag hinzufügen"
          className="relative mx-1 flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-2xl bg-[#22a055] text-[#f2efe9] shadow-[0_6px_18px_rgba(34,160,85,0.42),inset_0_1px_0_rgba(255,255,255,0.3)] ring-1 ring-[#f2efe9]/20"
        >
          <Plus className="h-6 w-6" strokeWidth={2.75} />
        </motion.button>

        {RIGHT_TABS.map(renderTab)}
      </nav>
    </div>
  );
}
