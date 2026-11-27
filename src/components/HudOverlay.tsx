import type { HudSnapshot, TouchPreference } from '../types/game';

interface HudOverlayProps {
  hud: HudSnapshot;
  touchPref: TouchPreference;
  soundEnabled: boolean;
  onPause: () => void;
  onCycleTouch: () => void;
  onToggleSound: () => void;
}

export function HudOverlay({
  hud,
  touchPref,
  soundEnabled,
  onPause,
  onCycleTouch,
  onToggleSound
}: HudOverlayProps) {
  const secs = Math.max(0, Math.ceil(hud.gameClock));
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  const clockStr = `${hud.overtime ? 'OT ' : ''}${mins}:${rem < 10 ? '0' : ''}${rem}`;
  const shotStr = Math.max(0, Math.ceil(hud.shotClock));

  return (
    <>
      <header className="pointer-events-none absolute top-2 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 px-2">
        <button
          type="button"
          onClick={onPause}
          className="pointer-events-auto min-h-[40px] shrink-0 whitespace-nowrap rounded-xl border-2 border-slate-950 bg-slate-800 px-3.5 py-1.5 text-xs font-bold tracking-wide text-slate-100 shadow-[0_3px_0_#020617] transition-transform hover:bg-slate-700 active:translate-y-0.5"
        >
          Menu
        </button>

        <div className="flex items-center gap-3 rounded-2xl border-2 border-slate-950 bg-slate-950/92 px-3.5 py-1.5 shadow-[0_4px_0_#020617] sm:gap-4 sm:px-4">
          <div className="flex items-center gap-2">
            <span
              className="inline-block h-3 w-1.5 rounded-sm"
              style={{ backgroundColor: hud.p1Color }}
              aria-hidden="true"
            />
            <span className="max-w-[76px] truncate text-xs font-extrabold tracking-wide text-slate-100 sm:text-sm">
              {hud.p1Name}
            </span>
            <span className="font-mono-num min-w-[26px] text-center text-xl font-bold text-amber-400 sm:text-2xl">
              {hud.p1Score}
            </span>
          </div>

          <div className="flex min-w-[74px] flex-col items-center rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 py-0.5">
            <span className="font-mono-num text-sm font-bold leading-tight text-white sm:text-base">
              {clockStr}
            </span>
            <span
              className={`font-mono-num text-[11px] font-bold leading-tight ${
                shotStr <= 5 ? 'text-rose-400' : 'text-amber-300'
              }`}
            >
              SC: {shotStr}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono-num min-w-[26px] text-center text-xl font-bold text-amber-400 sm:text-2xl">
              {hud.p2Score}
            </span>
            <span className="max-w-[84px] truncate text-xs font-extrabold tracking-wide text-slate-100 sm:text-sm">
              {hud.p2Name}
            </span>
            <span
              className="inline-block h-3 w-1.5 rounded-sm"
              style={{ backgroundColor: hud.p2Color }}
              aria-hidden="true"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onCycleTouch}
          className="pointer-events-auto hidden min-h-[40px] shrink-0 whitespace-nowrap rounded-xl border-2 border-slate-950 bg-cyan-400 px-3 py-1.5 text-xs font-extrabold tracking-wide text-slate-950 shadow-[0_3px_0_#020617] transition-transform hover:bg-cyan-300 active:translate-y-0.5 sm:inline-flex sm:items-center"
        >
          Touch: {touchPref.toUpperCase()}
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          className="pointer-events-auto min-h-[40px] shrink-0 whitespace-nowrap rounded-xl border-2 border-slate-950 bg-slate-800 px-3 py-1.5 text-xs font-bold tracking-wide text-slate-100 shadow-[0_3px_0_#020617] transition-transform hover:bg-slate-700 active:translate-y-0.5"
        >
          {soundEnabled ? 'SFX: On' : 'SFX: Off'}
        </button>
      </header>

      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none absolute top-[62px] left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-lg border border-amber-400/80 bg-slate-950/85 px-3.5 py-1 text-xs font-bold tracking-wider text-slate-100 shadow-md"
      >
        {hud.bannerText}
      </div>
    </>
  );
}
