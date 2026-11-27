import { useRef, useState } from 'react';
import type { TouchInputs } from '../engine/physics';
import type { TouchLayouts, TouchWidgetConfig } from '../types/game';

interface TouchControlsProps {
  visible: boolean;
  isCustomizing: boolean;
  layoutKey: 'm1' | 'm2';
  layouts: TouchLayouts;
  touchState: TouchInputs;
  onUpdateWidget: (id: string, patch: Partial<TouchWidgetConfig>) => void;
  onResetLayout: () => void;
  onSaveLayout: () => void;
}

export function TouchControls({
  visible,
  isCustomizing,
  layoutKey,
  layouts,
  touchState,
  onUpdateWidget,
  onResetLayout,
  onSaveLayout
}: TouchControlsProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pressedMap, setPressedMap] = useState<Record<string, boolean>>({});
  const knobRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const activeJoyPointers = useRef<Record<string, number | null>>({});
  const dragPointer = useRef<{ id: string; pointerId: number } | null>(null);

  if (!visible) return null;

  const layout = layouts[layoutKey];
  const selectedWidget = selectedId ? layout[selectedId] : null;

  const setKnobOffset = (id: string, dx: number, dy: number) => {
    const el = knobRefs.current[id];
    if (el) {
      el.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    }
  };

  return (
    <>
      <div className="pointer-events-none absolute inset-0 z-30">
        {Object.values(layout).map((cfg) => {
          const isSelected = isCustomizing && selectedId === cfg.id;
          const isPressed = !!pressedMap[cfg.id];

          return (
            <div
              key={cfg.id}
              onPointerDown={(e) => {
                e.preventDefault();
                e.currentTarget.setPointerCapture(e.pointerId);

                if (isCustomizing) {
                  dragPointer.current = { id: cfg.id, pointerId: e.pointerId };
                  setSelectedId(cfg.id);
                  return;
                }

                if (cfg.type === 'joy') {
                  activeJoyPointers.current[cfg.id] = e.pointerId;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const cx = rect.left + rect.width / 2;
                  const cy = rect.top + rect.height / 2;
                  const maxR = 42;
                  let dx = (e.clientX - cx) / cfg.size;
                  let dy = (e.clientY - cy) / cfg.size;
                  const d = Math.hypot(dx, dy);
                  if (d > maxR) {
                    dx = (dx / d) * maxR;
                    dy = (dy / d) * maxR;
                  }
                  setKnobOffset(cfg.id, dx, dy);
                  touchState[cfg.p].mx = dx / maxR;
                  touchState[cfg.p].my = dy / maxR;
                } else {
                  setPressedMap((prev) => ({ ...prev, [cfg.id]: true }));
                  touchState[cfg.p][cfg.type] = true;
                }
              }}
              onPointerMove={(e) => {
                if (isCustomizing) {
                  if (
                    !dragPointer.current ||
                    dragPointer.current.id !== cfg.id ||
                    dragPointer.current.pointerId !== e.pointerId
                  ) {
                    return;
                  }
                  const xPct = Math.max(6, Math.min(94, (e.clientX / window.innerWidth) * 100));
                  const yPct = Math.max(12, Math.min(92, (e.clientY / window.innerHeight) * 100));
                  onUpdateWidget(cfg.id, {
                    x: Math.round(xPct * 10) / 10,
                    y: Math.round(yPct * 10) / 10
                  });
                  return;
                }

                if (cfg.type === 'joy' && activeJoyPointers.current[cfg.id] === e.pointerId) {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const cx = rect.left + rect.width / 2;
                  const cy = rect.top + rect.height / 2;
                  const maxR = 42;
                  let dx = (e.clientX - cx) / cfg.size;
                  let dy = (e.clientY - cy) / cfg.size;
                  const d = Math.hypot(dx, dy);
                  if (d > maxR) {
                    dx = (dx / d) * maxR;
                    dy = (dy / d) * maxR;
                  }
                  setKnobOffset(cfg.id, dx, dy);
                  touchState[cfg.p].mx = dx / maxR;
                  touchState[cfg.p].my = dy / maxR;
                }
              }}
              onPointerUp={(e) => {
                if (isCustomizing) {
                  if (dragPointer.current?.pointerId === e.pointerId) {
                    dragPointer.current = null;
                  }
                  return;
                }

                if (cfg.type === 'joy' && activeJoyPointers.current[cfg.id] === e.pointerId) {
                  activeJoyPointers.current[cfg.id] = null;
                  setKnobOffset(cfg.id, 0, 0);
                  touchState[cfg.p].mx = 0;
                  touchState[cfg.p].my = 0;
                } else if (cfg.type !== 'joy') {
                  setPressedMap((prev) => ({ ...prev, [cfg.id]: false }));
                  touchState[cfg.p][cfg.type] = false;
                }
              }}
              onPointerCancel={(e) => {
                if (isCustomizing) {
                  if (dragPointer.current?.pointerId === e.pointerId) {
                    dragPointer.current = null;
                  }
                  return;
                }

                if (cfg.type === 'joy') {
                  activeJoyPointers.current[cfg.id] = null;
                  setKnobOffset(cfg.id, 0, 0);
                  touchState[cfg.p].mx = 0;
                  touchState[cfg.p].my = 0;
                } else {
                  setPressedMap((prev) => ({ ...prev, [cfg.id]: false }));
                  touchState[cfg.p][cfg.type] = false;
                }
              }}
              style={{
                left: `${cfg.x}%`,
                top: `${cfg.y}%`,
                opacity: cfg.alpha,
                transform: `translate(-50%, -50%) scale(${cfg.size})`,
                touchAction: 'none'
              }}
              className={`pointer-events-auto absolute select-none ${
                isCustomizing
                  ? isSelected
                    ? 'cursor-grab rounded-full outline-4 outline-amber-400 outline-offset-4'
                    : 'cursor-grab rounded-full outline-2 outline-dashed outline-cyan-400 outline-offset-4'
                  : ''
              }`}
            >
              {cfg.type === 'joy' ? (
                <div className="relative h-[120px] w-[120px] rounded-full border-4 border-white/45 bg-white/15 shadow-lg">
                  <div
                    ref={(el) => {
                      knobRefs.current[cfg.id] = el;
                    }}
                    className="pointer-events-none absolute top-1/2 left-1/2 h-[50px] w-[50px] -translate-x-1/2 -translate-y-1/2 rounded-full border-3 border-slate-950 bg-amber-400"
                  />
                </div>
              ) : (
                <button
                  type="button"
                  tabIndex={-1}
                  style={{
                    backgroundColor: cfg.bg || '#ffb703',
                    color: cfg.p === 2 && cfg.type !== 'shoot' ? '#ffffff' : '#0f172a'
                  }}
                  className={`flex h-[74px] w-[74px] flex-col items-center justify-center rounded-full border-4 border-slate-950 text-center text-[11px] font-black leading-tight whitespace-pre-line shadow-[0_5px_0_#020617] transition-transform ${
                    isPressed ? 'translate-y-0.5 scale-90' : ''
                  }`}
                >
                  {cfg.label}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {isCustomizing && (
        <div className="absolute top-14 left-1/2 z-50 flex w-[min(94vw,660px)] -translate-x-1/2 flex-wrap items-center justify-center gap-3 rounded-2xl border-2 border-cyan-400 bg-slate-900/95 px-4 py-3 shadow-2xl">
          <div className="w-full text-center text-xs font-extrabold tracking-wide text-cyan-300">
            Drag any button to reposition · Tap to select and resize
          </div>

          <span className="text-xs font-bold text-amber-300">
            Selected: {selectedWidget ? selectedWidget.label.replace('\n', ' ') : 'None'}
          </span>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            Size
            <input
              type="range"
              min="0.6"
              max="1.6"
              step="0.05"
              disabled={!selectedWidget}
              value={selectedWidget ? selectedWidget.size : 1}
              onChange={(e) => {
                if (selectedId) onUpdateWidget(selectedId, { size: parseFloat(e.target.value) });
              }}
              className="accent-cyan-400"
            />
          </label>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            Opacity
            <input
              type="range"
              min="0.3"
              max="1"
              step="0.05"
              disabled={!selectedWidget}
              value={selectedWidget ? selectedWidget.alpha : 0.9}
              onChange={(e) => {
                if (selectedId) onUpdateWidget(selectedId, { alpha: parseFloat(e.target.value) });
              }}
              className="accent-cyan-400"
            />
          </label>

          <button
            type="button"
            onClick={() => {
              setSelectedId(null);
              onResetLayout();
            }}
            className="min-h-[40px] shrink-0 whitespace-nowrap rounded-xl border-2 border-slate-950 bg-rose-600 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-[0_3px_0_#020617] active:translate-y-0.5"
          >
            Reset
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedId(null);
              onSaveLayout();
            }}
            className="min-h-[40px] shrink-0 whitespace-nowrap rounded-xl border-2 border-slate-950 bg-emerald-500 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 shadow-[0_3px_0_#020617] active:translate-y-0.5"
          >
            Save &amp; Done
          </button>
        </div>
      )}
    </>
  );
}
