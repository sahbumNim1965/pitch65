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

  // Pick the closest locked wimpel as motivating "Nächster Meilenstein"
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
            <h1 className="text-[24px] font-black tracking-tight text-white">Wimpelraum</h1>
            <p className="text-[12px] text-slate-400">
              {unlockedCount} / {wimpels.length} Erfolge gesammelt
            </p>
          </div>
          <span className="glass-subtle flex h-10 w-10 items-center justify-center rounded-2xl text-amber-300">
            <Award className="h-5 w-5" />
          </span>
        </div>

        {/* Next milestone bar */}
        {nextMilestone && (
          <button
            type="button"
            onClick={() => setSelected(nextMilestone)}
            className="glass-panel mt-3.5 block w-full rounded-[22px] p-3.5 text-left active:scale-[0.98]"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
                <span className="text-[11px] font-bold tracking-wider text-emerald-300 uppercase">
                  Nächster Wimpel
                </span>
              </div>
              <span className="tabular text-[11.5px] font-bold text-white">
                {formatNumber(nextMilestone.progress)} / {formatNumber(nextMilestone.target)}
              </span>
            </div>
            <p className="mt-1 text-[13.5px] font-bold text-white">
              {nextMilestone.definition.title} · {nextMilestone.definition.subtitle}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-400 transition-all"
                style={{
                  width: `${Math.min(100, (nextMilestone.progress / nextMilestone.target) * 100)}%`,
                }}
              />
            </div>
          </button>
        )}
      </header>

      {/* Gallery wall with horizontal hanging rails */}
      <div className="glass-panel relative overflow-hidden rounded-[28px] px-3 py-5">
        <div
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            background:
              'radial-gradient(65% 40% at 50% 0%, rgba(56,189,248,0.16), transparent 70%), repeating-linear-gradient(180deg, transparent 0px, transparent 186px, rgba(255,255,255,0.04) 186px, rgba(255,255,255,0.04) 188px)',
          }}
        />
        <div className="relative z-10 grid grid-cols-3 gap-x-2 gap-y-5">
          {wimpels.map((w) => (
            <button
              key={w.definition.id}
              type="button"
              onClick={() => setSelected(w)}
              className="flex flex-col items-center rounded-2xl py-1 transition active:scale-95"
            >
              <WimpelGraphic definition={w.definition} unlocked={w.unlocked} size="md" />
              <p
                className={`mt-1.5 line-clamp-1 text-center text-[11px] font-bold ${
                  w.unlocked ? 'text-white' : 'text-slate-500'
                }`}
              >
                {w.definition.title}
              </p>
              <p className="line-clamp-1 text-center text-[9.5px] text-slate-500">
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
