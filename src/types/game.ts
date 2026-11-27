export type CharacterStyle = 'lebron' | 'kyrie' | 'stephen' | 'shaq';

export interface CharacterStats {
  layup: number;
  dunk: number;
  shoot: number;
  dribble: number;
  block: number;
}

export interface CharacterDef {
  id: string;
  name: string;
  heightLabel: string;
  heightScale: number;
  bulkScale: number;
  jerseyNum: string;
  primary: string;
  secondary: string;
  skin: string;
  hair: string;
  style: CharacterStyle;
  tag: string;
  stats: CharacterStats;
}

export type GameMode = 'bot' | 'local';
export type BotDifficulty = 'rookie' | 'pro' | 'legend';
export type GamePhase = 'menu' | 'playing' | 'paused' | 'gameover';
export type PlayState = 'tipoff' | 'live' | 'inbound' | 'freethrow' | 'deadball';
export type TouchPreference = 'auto' | 'on' | 'off';

export interface PlayerStats {
  pts: number;
  threes: number;
  dunks: number;
  ankles: number;
  blocks: number;
  steals: number;
}

export interface PlayerInput {
  mx: number;
  my: number;
  shoot: boolean;
  cross: boolean;
  spin: boolean;
  shootJust: boolean;
  shootReleased: boolean;
  crossJust: boolean;
  spinJust: boolean;
}

export interface DunkAnim {
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  t: number;
  dur: number;
}

export interface PlayerEntity {
  id: 1 | 2;
  char: CharacterDef;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  facing: 1 | -1;
  dribblePhase: number;
  dribbleHand: 1 | -1;
  stamina: number;
  crossTimer: number;
  spinTimer: number;
  invulnSteal: number;
  stumbleTimer: number;
  stealCooldown: number;
  stealAnim: number;
  blockCooldown: number;
  pumpFakeTimer: number;
  jumpWindowTimer: number;
  dunkAnim: DunkAnim | null;
  shotCharge: number;
  chargingShot: boolean;
  shotReleaseShow: number;
  shotReleaseText: string;
  fireStreak: number;
  reachFoulsInRow: number;
  input: PlayerInput;
}

export interface BallEntity {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  spin: number;
  owner: PlayerEntity | null;
  state: 'tipoff' | 'held' | 'shot' | 'loose';
  shooter: PlayerEntity | null;
  shotValue: number;
  hitRim: boolean;
  scored: boolean;
  wasBlocked: boolean;
  fouledOnShot: boolean;
  noPickupTimer: number;
  trail: Array<{ x: number; y: number; z: number }>;
}

export interface FreeThrowState {
  shooter: PlayerEntity;
  remaining: number;
  total: number;
  andOne: boolean;
  aiTimer: number;
}

export interface FloatingPopup {
  x: number;
  y: number;
  z: number;
  text: string;
  color: string;
  scale: number;
  life: number;
  maxLife: number;
}

export interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  color: string;
  size: number;
  life: number;
}

export interface GameState {
  mode: GameMode;
  botDiff: BotDifficulty;
  p1CharIdx: number;
  p2CharIdx: number;
  phase: GamePhase;
  touchPreference: TouchPreference;
  gameClock: number;
  overtime: boolean;
  shotClock: number;
  backcourtClock: number;
  crossedHalf: boolean;
  offenseSide: 1 | 2;
  playState: PlayState;
  deadTimer: number;
  ftState: FreeThrowState | null;
  cameraX: number;
  shakeTime: number;
  shakePower: number;
  bannerText: string;
  bannerTimer: number;
  popups: FloatingPopup[];
  particles: Particle[];
  rimShakeL: number;
  rimShakeR: number;
  netSwishL: number;
  netSwishR: number;
  stats: {
    p1: PlayerStats;
    p2: PlayerStats;
  };
}

export interface HudSnapshot {
  p1Name: string;
  p2Name: string;
  p1Color: string;
  p2Color: string;
  p1Score: number;
  p2Score: number;
  gameClock: number;
  shotClock: number;
  overtime: boolean;
  bannerText: string;
  stats: {
    p1: PlayerStats;
    p2: PlayerStats;
  };
}

export interface TouchWidgetConfig {
  id: string;
  p: 1 | 2;
  type: 'joy' | 'shoot' | 'cross' | 'spin';
  label: string;
  x: number;
  y: number;
  size: number;
  alpha: number;
  bg?: string;
}

export interface TouchLayouts {
  m1: Record<string, TouchWidgetConfig>;
  m2: Record<string, TouchWidgetConfig>;
}
