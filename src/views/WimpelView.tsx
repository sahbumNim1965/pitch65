import { useMemo, useState } from 'react';
import { Award, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WimpelGraphic } from '../components/WimpelGraphic';
import { WimpelDetailModal } from '../components/WimpelDetailModal';
import { formatNumber } from '../utils/format';
import type { WimpelStatus } from '../types';

export function WimpelView() {
  const { wimpels, showToast } = useApp();
  const [selected, setSelected] = useState<WimpelStatus | null>(null);

  const unlockedCount = wimpels.filter((w) => w.unlocked).length;

  const nextMilestone = useMemo(() => {
    const locked = wimpels.filter((w) => !w.unlocked && w.target > 0);
    if (!locked.length) return null;
    return locked.sort((a, b) => b.progress / b.target - a.progress / a.target)[0];
  }, [wimpels]);

  return (
    <div className="pt-safe pb-safe-nav mx-auto w-full max-w-[460px] px-4">
      <header className="mb-4 pt-1">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-[30px] leading-none font-black tracking-wide text-[#f2efe9] uppercase">
              Wimpelraum
            </h1>
            <p className="mt-1 text-[12px] text-[#9aa39d]">
              {unlockedCount} / {wimpels.length} an deiner Clubhaus-Wand
            </p>
          </div>
          <span className="stadium-subtle flex h-10 w-10 items-center justify-center rounded-xl text-[#eab308]">
            <Award className="h-5 w-5" />
          </span>
        </div>

        {nextMilestone && (
          <button
            type="button"
            onClick={() => setSelected(nextMilestone)}
            className="stadium-card mt-3.5 block w-full rounded-[20px] p-3.5 text-left active:scale-[0.98]"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#eab308]" />
                <span className="font-display text-[11.5px] font-extrabold tracking-[0.14em] text-[#eab308] uppercase">
                  Nächster Wimpel
                </span>
              </div>
              <span className="font-display tabular text-[14px] font-black text-[#f2efe9]">
                {formatNumber(nextMilestone.progress)} / {formatNumber(nextMilestone.target)}
              </span>
            </div>
            <p className="mt-1 text-[13.5px] font-bold text-[#f2efe9]">
              {nextMilestone.definition.title} · {nextMilestone.definition.subtitle}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full bg-[#eab308] transition-all"
                style={{
                  width: `${Math.min(100, (nextMilestone.progress / nextMilestone.target) * 100)}%`,
                }}
              />
            </div>
          </button>
        )}
      </header>

      {/* Authentic Clubhouse Timber / Slate Wall */}
      <div className="clubhouse-wall relative overflow-hidden rounded-[22px] px-3 py-6">
        {/* Top wooden shelf rail / spotlight molding */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-2 bg-gradient-to-b from-[#3d2e20] to-transparent" />

        <div className="relative z-10 grid grid-cols-3 gap-x-2 gap-y-6">
          {wimpels.map((w) => (
            <button
              key={w.definition.id}
              type="button"
              onClick={() => setSelected(w)}
              className="flex flex-col items-center rounded-xl py-1 transition active:scale-95"
            >
              <WimpelGraphic definition={w.definition} unlocked={w.unlocked} size="md" />
              <p
                className={`font-display mt-2 line-clamp-1 text-center text-[13px] font-extrabold tracking-wide uppercase ${
                  w.unlocked ? 'text-[#f2efe9]' : 'text-[#6e6459]'
                }`}
              >
                {w.definition.title}
              </p>
              <p className="line-clamp-1 text-center text-[9.5px] text-[#8f8375]">
                {w.definition.subtitle}
              </p>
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
