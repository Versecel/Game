import type { GameMode, HudSnapshot } from '../types/game';

interface PauseModalProps {
  visible: boolean;
  onResume: () => void;
  onCustomizeTouch: () => void;
  onRestart: () => void;
  onQuitToMenu: () => void;
}

export function PauseModal({
  visible,
  onResume,
  onCustomizeTouch,
  onRestart,
  onQuitToMenu
}: PauseModalProps) {
  if (!visible) return null;

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-xs">
      <div className="w-full max-w-[400px] rounded-2xl border-2 border-slate-700/80 bg-[#151b33] p-6 text-center shadow-2xl">
        <h2 className="font-display text-3xl font-extrabold tracking-wide text-amber-400">
          GAME PAUSED
        </h2>
        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="min-h-[44px] shrink-0 whitespace-nowrap rounded-xl border-2 border-slate-950 bg-emerald-400 px-5 py-2.5 text-sm font-black text-slate-950 shadow-[0_4px_0_#020617] active:translate-y-0.5"
          >
            Resume Match
          </button>
          <button
            type="button"
            onClick={onCustomizeTouch}
            className="min-h-[44px] shrink-0 whitespace-nowrap rounded-xl border-2 border-slate-950 bg-cyan-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-[0_4px_0_#020617] active:translate-y-0.5"
          >
            Customize Touch Buttons
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="min-h-[44px] shrink-0 whitespace-nowrap rounded-xl border-2 border-slate-950 bg-amber-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-[0_4px_0_#020617] active:translate-y-0.5"
          >
            Restart Match
          </button>
          <button
            type="button"
            onClick={onQuitToMenu}
            className="min-h-[44px] shrink-0 whitespace-nowrap rounded-xl border-2 border-slate-950 bg-rose-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-[0_4px_0_#020617] active:translate-y-0.5"
          >
            Quit to Character Select
          </button>
        </div>
      </div>
    </div>
  );
}

interface GameOverModalProps {
  visible: boolean;
  mode: GameMode;
  hud: HudSnapshot;
  onRematch: () => void;
  onBackToMenu: () => void;
}

export function GameOverModal({
  visible,
  mode,
  hud,
  onRematch,
  onBackToMenu
}: GameOverModalProps) {
  if (!visible) return null;

  const s1 = hud.stats.p1.pts;
  const s2 = hud.stats.p2.pts;
  const winnerLabel = s1 > s2 ? `${hud.p1Name} Wins!` : `${hud.p2Name} Wins!`;

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-xs">
      <div className="w-full max-w-[480px] rounded-2xl border-2 border-slate-700/80 bg-[#151b33] p-6 text-center shadow-2xl">
        <p className="text-xs font-bold tracking-widest text-slate-400 uppercase">Final Buzzer</p>
        <h2 className="font-display mt-1 text-4xl font-extrabold tracking-wide text-amber-400">
          {winnerLabel}
        </h2>
        <div className="font-mono-num my-3 text-3xl font-bold text-white">
          {s1} — {s2}
        </div>

        <div className="mb-5 space-y-1.5 rounded-xl border border-slate-800 bg-slate-950/75 p-3 text-xs text-slate-300">
          <div className="font-mono-num">
            <span className="font-bold text-cyan-300">{hud.p1Name}:</span> {s1} PTS ·{' '}
            {hud.stats.p1.threes} 3PM · {hud.stats.p1.dunks} Dunks · {hud.stats.p1.ankles} Ankles ·{' '}
            {hud.stats.p1.blocks} Blks · {hud.stats.p1.steals} Stls
          </div>
          <div className="font-mono-num">
            <span className="font-bold text-orange-300">{hud.p2Name}:</span> {s2} PTS ·{' '}
            {hud.stats.p2.threes} 3PM · {hud.stats.p2.dunks} Dunks · {hud.stats.p2.ankles} Ankles ·{' '}
            {hud.stats.p2.blocks} Blks · {hud.stats.p2.steals} Stls
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onRematch}
            className="min-h-[44px] shrink-0 whitespace-nowrap rounded-xl border-2 border-slate-950 bg-emerald-400 px-6 py-2.5 text-sm font-black text-slate-950 shadow-[0_4px_0_#020617] active:translate-y-0.5"
          >
            Rematch
          </button>
          <button
            type="button"
            onClick={onBackToMenu}
            className="min-h-[44px] shrink-0 whitespace-nowrap rounded-xl border-2 border-slate-950 bg-cyan-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-[0_4px_0_#020617] active:translate-y-0.5"
          >
            Change Players
          </button>
        </div>
      </div>
    </div>
  );
}
