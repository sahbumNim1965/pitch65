import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { WimpelGraphic } from '../components/WimpelGraphic';
import { WimpelDetailModal } from '../components/WimpelDetailModal';
import type { WimpelStatus } from '../types';

export function WimpelView() {
  const { wimpels, showToast } = useApp();
  const [selected, setSelected] = useState<WimpelStatus | null>(null);
  const unlockedCount = wimpels.filter((w) => w.unlocked).length;

  return (
    <div className="pt-safe pb-safe-nav mx-auto flex min-h-full w-full max-w-[480px] flex-col bg-black">
      <header className="rule-b flex items-end justify-between px-4 pb-3">
        <h1 className="font-display text-[28px] leading-none font-black tracking-[0.04em] text-white uppercase">
          Wimpelraum
        </h1>
        <span className="font-display tabular text-[14px] font-black text-[#888]">
          {unlockedCount} / {wimpels.length}
        </span>
      </header>

      {/* Real photorealistic dark timber/slate clubhouse wall (full-bleed, ZERO UI boxes!) */}
      <div
        className="relative flex-1 px-2 py-7"
        style={{
          backgroundImage: 'url(./art/clubhouse-wall.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'top center',
        }}
      >
        <div className="grid grid-cols-3 gap-x-1 gap-y-7">
          {wimpels.map((w) => (
            <button
              key={w.definition.id}
              type="button"
              onClick={() => setSelected(w)}
              className="flex flex-col items-center py-0.5 active:scale-95"
            >
              <WimpelGraphic definition={w.definition} unlocked={w.unlocked} size="md" />
            </button>
          ))}
        </div>
      </div>

      <WimpelDetailModal
        status={selected}
        onClose={() => setSelected(null)}
        onToast={showToast}
      />
    </div>
  );
}
