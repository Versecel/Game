import { CHARACTERS } from '../data/roster';
import type { BotDifficulty, GameMode, TouchPreference } from '../types/game';

interface CharacterSelectModalProps {
  visible: boolean;
  mode: GameMode;
  botDiff: BotDifficulty;
  touchPref: TouchPreference;
  p1CharIdx: number;
  p2CharIdx: number;
  onChangeMode: (mode: GameMode) => void;
  onCycleDiff: () => void;
  onCycleTouch: () => void;
  onSelectP1: (idx: number) => void;
  onSelectP2: (idx: number) => void;
  onStartMatch: () => void;
  onOpenCustomizer: () => void;
}

const STAT_ROWS: Array<{ key: keyof (typeof CHARACTERS)[0]['stats']; label: string; color: string }> = [
  { key: 'layup', label: 'LAY', color: '#38bdf8' },
  { key: 'dunk', label: 'DNK', color: '#fb5607' },
  { key: 'shoot', label: 'SHT', color: '#38e54d' },
  { key: 'dribble', label: 'DRB', color: '#ffb703' },
  { key: 'block', label: 'BLK', color: '#c084fc' }
];

export function CharacterSelectModal({
  visible,
  mode,
  botDiff,
  touchPref,
  p1CharIdx,
  p2CharIdx,
  onChangeMode,
  onCycleDiff,
  onCycleTouch,
  onSelectP1,
  onSelectP2,
  onStartMatch,
  onOpenCustomizer
}: CharacterSelectModalProps) {
  if (!visible) return null;

  const renderPicker = (
    title: string,
    directionLabel: string,
    directionClass: string,
    selectedIdx: number,
    onSelect: (idx: number) => void,
    isP1: boolean
  ) => (
    <section className="rounded-xl border border-slate-700/70 bg-slate-900/75 p-3">
      <div className="mb-2.5 flex items-center justify-between">
        <h2 className="font-display text-lg font-extrabold tracking-wide text-amber-400">
          {title}
        </h2>
        <span className={`text-xs font-bold tracking-wide ${directionClass}`}>
          {directionLabel}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {CHARACTERS.map((c, idx) => {
          const active = selectedIdx === idx;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelect(idx)}
              className={`rounded-xl border-2 p-2.5 text-left transition-transform hover:-translate-y-0.5 ${
                active
                  ? isP1
                    ? 'border-cyan-400 bg-slate-800/95 shadow-[0_0_0_1px_#22d3ee]'
                    : 'border-orange-500 bg-slate-800/95 shadow-[0_0_0_1px_#f97316]'
                  : 'border-slate-950 bg-slate-950/75 hover:border-slate-700'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate text-sm font-extrabold" style={{ color: c.secondary }}>
                  {c.name}
                </span>
                <span className="font-mono-num shrink-0 text-xs font-bold text-slate-300">
                  #{c.jerseyNum} · {c.heightLabel}
                </span>
              </div>
              <p className="mt-0.5 mb-2 truncate text-[11px] font-medium text-slate-400">
                {c.tag}
              </p>

              <div className="space-y-1">
                {STAT_ROWS.map((row) => (
                  <div key={row.key} className="flex items-center gap-1.5 text-[10px] font-bold">
                    <span className="w-7 text-slate-300">{row.label}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-sm border border-slate-950 bg-slate-950">
                      <div
                        className="h-full rounded-sm"
                        style={{
                          width: `${c.stats[row.key]}%`,
                          backgroundColor: row.color
                        }}
                      />
                    </div>
                    <span className="font-mono-num w-5 text-right text-slate-400">
                      {c.stats[row.key]}
                    </span>
                  </div>
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center overflow-y-auto bg-slate-950/85 p-3 backdrop-blur-xs sm:p-4">
      <div className="w-full max-w-[920px] max-h-[95dvh] overflow-y-auto rounded-2xl border-2 border-slate-700/80 bg-[#151b33] p-4 shadow-2xl sm:p-5">
        <div className="mb-3.5 text-center">
          <h1 className="font-display text-3xl font-extrabold tracking-wide text-amber-400 sm:text-4xl">
            CARTOON HOOPS 1v1
          </h1>
          <p className="mt-1 text-xs font-medium text-slate-300 sm:text-sm">
            Ankle Breakers · Spin Moves · Poster Dunks · Street &amp; Pro Basketball Rules
          </p>
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 p-1">
            <button
              type="button"
              onClick={() => onChangeMode('bot')}
              className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
                mode === 'bot'
                  ? 'bg-cyan-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              1P vs Bot
            </button>
            <button
              type="button"
              onClick={() => onChangeMode('local')}
              className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
                mode === 'local'
                  ? 'bg-cyan-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              2P Same Device
            </button>
          </div>

          {mode === 'bot' && (
            <button
              type="button"
              onClick={onCycleDiff}
              className="min-h-[42px] shrink-0 whitespace-nowrap rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-extrabold text-amber-300 transition-colors hover:border-amber-400"
            >
              Bot: {botDiff[0].toUpperCase() + botDiff.slice(1)}
            </button>
          )}

          <button
            type="button"
            onClick={onCycleTouch}
            className="min-h-[42px] shrink-0 whitespace-nowrap rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-extrabold text-slate-200 transition-colors hover:border-slate-500"
          >
            Touch: {touchPref.toUpperCase()}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {renderPicker('PLAYER 1', 'ATTACKS RIGHT →', 'text-cyan-400', p1CharIdx, onSelectP1, true)}
          {renderPicker(
            mode === 'bot' ? 'BOT OPPONENT' : 'PLAYER 2',
            '← ATTACKS LEFT',
            'text-orange-400',
            p2CharIdx,
            onSelectP2,
            false
          )}
        </div>

        <div className="mt-3.5 rounded-xl border border-slate-800 bg-slate-950/75 px-3.5 py-2.5 text-xs leading-relaxed text-slate-300">
          <div>
            <span className="font-bold text-cyan-300">P1 Keyboard:</span>{' '}
            <span className="font-semibold text-white">W A S D</span> Move ·{' '}
            <span className="font-semibold text-white">F / Space</span> Shoot (Hold for Meter, Tap for Pump Fake) or Block ·{' '}
            <span className="font-semibold text-white">G</span> Crossover or Steal ·{' '}
            <span className="font-semibold text-white">H</span> Spin Move or Sprint
          </div>
          <div className="mt-1">
            <span className="font-bold text-orange-300">P2 Keyboard (2P):</span>{' '}
            <span className="font-semibold text-white">Arrows</span> Move ·{' '}
            <span className="font-semibold text-white">J / ,</span> Shoot or Block ·{' '}
            <span className="font-semibold text-white">K / .</span> Crossover or Steal ·{' '}
            <span className="font-semibold text-white">L / /</span> Spin Move or Sprint
          </div>
          <div className="mt-1 text-slate-400">
            Rules: 2pt &amp; 3pt lines · 24s Shot Clock · 8s Backcourt · Out of Bounds · Goaltending · Shooting Fouls &amp; Free Throws
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onStartMatch}
            className="min-h-[46px] shrink-0 whitespace-nowrap rounded-xl border-2 border-slate-950 bg-emerald-400 px-7 py-2.5 text-base font-black tracking-wide text-slate-950 shadow-[0_4px_0_#020617] transition-transform hover:bg-emerald-300 active:translate-y-0.5"
          >
            Start Match
          </button>
          <button
            type="button"
            onClick={onOpenCustomizer}
            className="min-h-[46px] shrink-0 whitespace-nowrap rounded-xl border-2 border-slate-950 bg-cyan-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-[0_4px_0_#020617] transition-transform hover:bg-cyan-300 active:translate-y-0.5"
          >
            Customize Touch Buttons
          </button>
        </div>
      </div>
    </div>
  );
}
