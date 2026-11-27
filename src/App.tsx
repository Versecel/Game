import { useCallback, useEffect, useRef, useState } from 'react';
import { Sound } from './audio/sound';
import { CharacterSelectModal } from './components/CharacterSelectModal';
import { GameOverModal, PauseModal } from './components/GameModals';
import { HudOverlay } from './components/HudOverlay';
import { TouchControls } from './components/TouchControls';
import {
  CHARACTERS,
  DEFAULT_LAYOUT_1P,
  DEFAULT_LAYOUT_2P,
  LAYOUT_STORAGE_KEY
} from './data/roster';
import {
  createInitialEngineContext,
  startNewMatch,
  stepEngine,
  type EngineContext
} from './engine/physics';
import { renderGameCanvas } from './engine/renderer';
import type {
  BotDifficulty,
  GameMode,
  GamePhase,
  HudSnapshot,
  TouchLayouts,
  TouchPreference,
  TouchWidgetConfig
} from './types/game';

function loadTouchLayouts(): TouchLayouts {
  try {
    const raw = localStorage.getItem(LAYOUT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as TouchLayouts;
      if (parsed && parsed.m1 && parsed.m2) return parsed;
    }
  } catch {
    // ignore storage failures
  }
  return {
    m1: JSON.parse(JSON.stringify(DEFAULT_LAYOUT_1P)) as TouchLayouts['m1'],
    m2: JSON.parse(JSON.stringify(DEFAULT_LAYOUT_2P)) as TouchLayouts['m2']
  };
}

function saveTouchLayouts(layouts: TouchLayouts): void {
  try {
    localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(layouts));
  } catch {
    // ignore storage failures
  }
}

function detectTouchCapable(): boolean {
  return (
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    window.innerWidth <= 920
  );
}

const DIFF_ORDER: BotDifficulty[] = ['rookie', 'pro', 'legend'];
const TOUCH_ORDER: TouchPreference[] = ['auto', 'on', 'off'];

function buildHudSnapshot(engine: EngineContext): HudSnapshot {
  const { state, p1, p2 } = engine;
  return {
    p1Name: p1.char.name.split(' ')[0],
    p2Name: (state.mode === 'bot' ? 'BOT ' : '') + p2.char.name.split(' ')[0],
    p1Color: p1.char.primary,
    p2Color: p2.char.primary,
    p1Score: state.stats.p1.pts,
    p2Score: state.stats.p2.pts,
    gameClock: state.gameClock,
    shotClock: state.shotClock,
    overtime: state.overtime,
    bannerText: state.bannerText,
    stats: {
      p1: { ...state.stats.p1 },
      p2: { ...state.stats.p2 }
    }
  };
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<EngineContext | null>(null);

  const [phase, setPhase] = useState<GamePhase>('menu');
  const [mode, setMode] = useState<GameMode>('bot');
  const [botDiff, setBotDiff] = useState<BotDifficulty>('pro');
  const [p1CharIdx, setP1CharIdx] = useState<number>(0);
  const [p2CharIdx, setP2CharIdx] = useState<number>(3);
  const [touchPref, setTouchPref] = useState<TouchPreference>('auto');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isCustomizing, setIsCustomizing] = useState<boolean>(false);
  const [customReturnPhase, setCustomReturnPhase] = useState<'menu' | 'paused'>('menu');
  const [layouts, setLayouts] = useState<TouchLayouts>(() => loadTouchLayouts());
  const [touchCapable, setTouchCapable] = useState<boolean>(() => detectTouchCapable());

  if (!engineRef.current) {
    engineRef.current = createInitialEngineContext(() => {
      setPhase('gameover');
      if (engineRef.current) {
        setHud(buildHudSnapshot(engineRef.current));
      }
    });
  }

  const [hud, setHud] = useState<HudSnapshot>(() => buildHudSnapshot(engineRef.current!));

  const syncHud = useCallback(() => {
    if (engineRef.current) {
      setHud(buildHudSnapshot(engineRef.current));
    }
  }, []);

  const handleStartMatch = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    canvasRef.current?.focus();
    engine.keys.clear();
    engine.state.mode = mode;
    engine.state.botDiff = botDiff;
    engine.state.p1CharIdx = p1CharIdx;
    engine.state.p2CharIdx = p2CharIdx;
    startNewMatch(engine);
    setPhase('playing');
    setIsCustomizing(false);
    setHud({
      p1Name: CHARACTERS[p1CharIdx].name.split(' ')[0],
      p2Name: (mode === 'bot' ? 'BOT ' : '') + CHARACTERS[p2CharIdx].name.split(' ')[0],
      p1Color: CHARACTERS[p1CharIdx].primary,
      p2Color: CHARACTERS[p2CharIdx].primary,
      p1Score: 0,
      p2Score: 0,
      gameClock: engine.state.gameClock,
      shotClock: engine.state.shotClock,
      overtime: false,
      bannerText: engine.state.bannerText,
      stats: {
        p1: { ...engine.state.stats.p1 },
        p2: { ...engine.state.stats.p2 }
      }
    });
  }, [mode, botDiff, p1CharIdx, p2CharIdx]);

  const handlePause = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || engine.state.phase !== 'playing') return;
    engine.state.phase = 'paused';
    setPhase('paused');
  }, []);

  const handleResume = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    canvasRef.current?.focus();
    engine.keys.clear();
    engine.state.phase = 'playing';
    setPhase('playing');
  }, []);

  const handleQuitToMenu = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.state.phase = 'menu';
    setPhase('menu');
  }, []);

  const handleCycleDiff = useCallback(() => {
    setBotDiff((prev) => {
      const next = DIFF_ORDER[(DIFF_ORDER.indexOf(prev) + 1) % DIFF_ORDER.length];
      if (engineRef.current) engineRef.current.state.botDiff = next;
      return next;
    });
  }, []);

  const handleCycleTouch = useCallback(() => {
    setTouchPref((prev) => {
      const next = TOUCH_ORDER[(TOUCH_ORDER.indexOf(prev) + 1) % TOUCH_ORDER.length];
      if (engineRef.current) engineRef.current.state.touchPreference = next;
      return next;
    });
  }, []);

  const handleToggleSound = useCallback(() => {
    const enabled = Sound.toggle();
    setSoundEnabled(enabled);
  }, []);

  const layoutKey = mode === 'local' ? 'm2' : 'm1';

  const handleUpdateWidget = useCallback(
    (id: string, patch: Partial<TouchWidgetConfig>) => {
      setLayouts((prev) => ({
        ...prev,
        [layoutKey]: {
          ...prev[layoutKey],
          [id]: { ...prev[layoutKey][id], ...patch }
        }
      }));
    },
    [layoutKey]
  );

  const handleResetLayout = useCallback(() => {
    setLayouts((prev) => ({
      ...prev,
      [layoutKey]: JSON.parse(
        JSON.stringify(layoutKey === 'm2' ? DEFAULT_LAYOUT_2P : DEFAULT_LAYOUT_1P)
      ) as Record<string, TouchWidgetConfig>
    }));
  }, [layoutKey]);

  const handleSaveLayout = useCallback(() => {
    setLayouts((prev) => {
      saveTouchLayouts(prev);
      return prev;
    });
    setIsCustomizing(false);
    setPhase(customReturnPhase);
  }, [customReturnPhase]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'Escape') {
        const engine = engineRef.current;
        if (!engine) return;
        if (engine.state.phase === 'playing') {
          engine.state.phase = 'paused';
          setPhase('paused');
        } else if (engine.state.phase === 'paused' && !isCustomizing) {
          engine.state.phase = 'playing';
          setPhase('playing');
        }
        return;
      }
      if (e.code) engineRef.current?.keys.add(e.code);
      if (e.key) engineRef.current?.keys.add(`key:${e.key.toLowerCase()}`);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code) engineRef.current?.keys.delete(e.code);
      if (e.key) engineRef.current?.keys.delete(`key:${e.key.toLowerCase()}`);
    };

    const onWindowBlur = () => {
      engineRef.current?.keys.clear();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
    };
  }, [isCustomizing]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      setTouchCapable(detectTouchCapable());
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let lastTime = performance.now();
    let hudAccumulator = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const engine = engineRef.current!;
      stepEngine(engine, dt);
      renderGameCanvas(ctx, canvas.width, canvas.height, engine);

      hudAccumulator += dt;
      if (hudAccumulator >= 0.08 && engine.state.phase === 'playing') {
        hudAccumulator = 0;
        syncHud();
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [syncHud]);

  const showTouchControls =
    isCustomizing ||
    (phase === 'playing' &&
      (touchPref === 'on' || (touchPref === 'auto' && touchCapable)));

  return (
    <main className="relative h-[100dvh] w-screen overflow-hidden bg-[#0d101d]">
      <canvas
        ref={canvasRef}
        tabIndex={0}
        onPointerDown={() => canvasRef.current?.focus()}
        className="block h-full w-full outline-none"
      />

      {phase !== 'menu' && (
        <HudOverlay
          hud={hud}
          touchPref={touchPref}
          soundEnabled={soundEnabled}
          onPause={handlePause}
          onCycleTouch={handleCycleTouch}
          onToggleSound={handleToggleSound}
        />
      )}

      <TouchControls
        visible={showTouchControls}
        isCustomizing={isCustomizing}
        layoutKey={layoutKey}
        layouts={layouts}
        touchState={engineRef.current.touchState}
        onUpdateWidget={handleUpdateWidget}
        onResetLayout={handleResetLayout}
        onSaveLayout={handleSaveLayout}
      />

      <CharacterSelectModal
        visible={phase === 'menu' && !isCustomizing}
        mode={mode}
        botDiff={botDiff}
        touchPref={touchPref}
        p1CharIdx={p1CharIdx}
        p2CharIdx={p2CharIdx}
        onChangeMode={(nextMode) => {
          setMode(nextMode);
          if (engineRef.current) engineRef.current.state.mode = nextMode;
        }}
        onCycleDiff={handleCycleDiff}
        onCycleTouch={handleCycleTouch}
        onSelectP1={setP1CharIdx}
        onSelectP2={setP2CharIdx}
        onStartMatch={handleStartMatch}
        onOpenCustomizer={() => {
          setCustomReturnPhase('menu');
          setIsCustomizing(true);
        }}
      />

      <PauseModal
        visible={phase === 'paused' && !isCustomizing}
        onResume={handleResume}
        onCustomizeTouch={() => {
          setCustomReturnPhase('paused');
          setIsCustomizing(true);
        }}
        onRestart={handleStartMatch}
        onQuitToMenu={handleQuitToMenu}
      />

      <GameOverModal
        visible={phase === 'gameover'}
        mode={mode}
        hud={hud}
        onRematch={handleStartMatch}
        onBackToMenu={handleQuitToMenu}
      />
    </main>
  );
}
