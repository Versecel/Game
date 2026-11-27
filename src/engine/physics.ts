import { Sound } from '../audio/sound';
import { CHARACTERS, COURT } from '../data/roster';
import type {
  BallEntity,
  CharacterDef,
  GameState,
  PlayerEntity
} from '../types/game';

export interface TouchPadState {
  mx: number;
  my: number;
  shoot: boolean;
  cross: boolean;
  spin: boolean;
}

export type TouchInputs = Record<1 | 2, TouchPadState>;

export interface EngineContext {
  state: GameState;
  ball: BallEntity;
  p1: PlayerEntity;
  p2: PlayerEntity;
  keys: Set<string>;
  touchState: TouchInputs;
  botMem: {
    decisionTimer: number;
    wantsDrive: boolean;
    strafeDir: number;
    shootHoldTimer: number;
    wantChargeShoot: boolean;
  };
  onGameOver: () => void;
}

export function createPlayer(
  id: 1 | 2,
  charData: CharacterDef,
  startX: number,
  facing: 1 | -1
): PlayerEntity {
  return {
    id,
    char: charData,
    x: startX,
    y: COURT.centerY,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    facing,
    dribblePhase: 0,
    dribbleHand: 1,
    stamina: 100,
    crossTimer: 0,
    spinTimer: 0,
    invulnSteal: 0,
    stumbleTimer: 0,
    stealCooldown: 0,
    stealAnim: 0,
    blockCooldown: 0,
    pumpFakeTimer: 0,
    jumpWindowTimer: 0,
    dunkAnim: null,
    shotCharge: 0,
    chargingShot: false,
    shotReleaseShow: 0,
    shotReleaseText: '',
    fireStreak: 0,
    reachFoulsInRow: 0,
    input: {
      mx: 0,
      my: 0,
      shoot: false,
      cross: false,
      spin: false,
      shootJust: false,
      shootReleased: false,
      crossJust: false,
      spinJust: false
    }
  };
}

export function createInitialEngineContext(onGameOver: () => void): EngineContext {
  const state: GameState = {
    mode: 'bot',
    botDiff: 'pro',
    p1CharIdx: 0,
    p2CharIdx: 3,
    phase: 'menu',
    touchPreference: 'auto',
    gameClock: 120,
    overtime: false,
    shotClock: 24,
    backcourtClock: 8,
    crossedHalf: false,
    offenseSide: 1,
    playState: 'tipoff',
    deadTimer: 0,
    ftState: null,
    cameraX: 700,
    shakeTime: 0,
    shakePower: 0,
    bannerText: 'TIP-OFF!',
    bannerTimer: 2,
    popups: [],
    particles: [],
    rimShakeL: 0,
    rimShakeR: 0,
    netSwishL: 0,
    netSwishR: 0,
    stats: {
      p1: { pts: 0, threes: 0, dunks: 0, ankles: 0, blocks: 0, steals: 0 },
      p2: { pts: 0, threes: 0, dunks: 0, ankles: 0, blocks: 0, steals: 0 }
    }
  };

  const ball: BallEntity = {
    x: COURT.midX,
    y: COURT.centerY,
    z: 80,
    vx: 0,
    vy: 0,
    vz: 0,
    spin: 0,
    owner: null,
    state: 'tipoff',
    shooter: null,
    shotValue: 2,
    hitRim: false,
    scored: false,
    wasBlocked: false,
    fouledOnShot: false,
    noPickupTimer: 0,
    trail: []
  };

  return {
    state,
    ball,
    p1: createPlayer(1, CHARACTERS[0], COURT.midX - 55, 1),
    p2: createPlayer(2, CHARACTERS[3], COURT.midX + 55, -1),
    keys: new Set<string>(),
    touchState: {
      1: { mx: 0, my: 0, shoot: false, cross: false, spin: false },
      2: { mx: 0, my: 0, shoot: false, cross: false, spin: false }
    },
    botMem: {
      decisionTimer: 0,
      wantsDrive: false,
      strafeDir: 1,
      shootHoldTimer: 0,
      wantChargeShoot: false
    },
    onGameOver
  };
}

export function startNewMatch(engine: EngineContext): void {
  const { state, ball, botMem } = engine;
  engine.p1 = createPlayer(1, CHARACTERS[state.p1CharIdx], COURT.midX - 28, 1);
  engine.p2 = createPlayer(2, CHARACTERS[state.p2CharIdx], COURT.midX + 28, -1);

  state.gameClock = 120;
  state.overtime = false;
  state.shotClock = 24;
  state.backcourtClock = 8;
  state.crossedHalf = false;
  state.offenseSide = 1;
  state.ftState = null;
  state.popups = [];
  state.particles = [];
  state.rimShakeL = 0;
  state.rimShakeR = 0;
  state.netSwishL = 0;
  state.netSwishR = 0;
  state.shakeTime = 0;
  state.cameraX = COURT.midX;
  state.stats = {
    p1: { pts: 0, threes: 0, dunks: 0, ankles: 0, blocks: 0, steals: 0 },
    p2: { pts: 0, threes: 0, dunks: 0, ankles: 0, blocks: 0, steals: 0 }
  };

  botMem.decisionTimer = 0;
  botMem.wantsDrive = false;
  botMem.strafeDir = 1;
  botMem.shootHoldTimer = 0;
  botMem.wantChargeShoot = false;

  state.playState = 'tipoff';
  ball.owner = null;
  ball.state = 'tipoff';
  ball.shooter = null;
  ball.x = COURT.midX;
  ball.y = COURT.centerY;
  ball.z = 55;
  ball.vx = 0;
  ball.vy = 0;
  ball.vz = 470;
  ball.fouledOnShot = false;
  ball.hitRim = false;
  ball.scored = false;
  ball.wasBlocked = false;
  ball.noPickupTimer = 0.28;
  ball.trail = [];

  showBanner(state, 'JUMP BALL TIP-OFF! JUMP FOR THE BALL!', 2.4);
  state.phase = 'playing';
}

function showBanner(state: GameState, text: string, dur = 1.8): void {
  state.bannerText = text;
  state.bannerTimer = dur;
}

function addPopup(
  state: GameState,
  x: number,
  y: number,
  z: number,
  text: string,
  color = '#ffb703',
  scale = 1
): void {
  state.popups.push({ x, y, z, text, color, scale, life: 1.15, maxLife: 1.15 });
}

function burstParticles(
  state: GameState,
  x: number,
  y: number,
  z: number,
  color: string,
  count = 14,
  speed = 170
): void {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = (0.35 + Math.random() * 0.75) * speed;
    state.particles.push({
      x,
      y,
      z,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp * 0.45,
      vz: 80 + Math.random() * 220,
      color,
      size: 3 + Math.random() * 4,
      life: 0.45 + Math.random() * 0.35
    });
  }
}

export function getTargetHoop(player: PlayerEntity) {
  return player.id === 1
    ? { x: COURT.hoopRightX, y: COURT.centerY, z: COURT.rimZ, side: 'right' as const }
    : { x: COURT.hoopLeftX, y: COURT.centerY, z: COURT.rimZ, side: 'left' as const };
}

export function isThreePointer(x: number, y: number, shooter: PlayerEntity): boolean {
  const hoop = getTargetHoop(shooter);
  const dx = Math.abs(x - hoop.x);
  const dy = (y - hoop.y) * 1.45;
  const dist = Math.hypot(dx, dy);
  const pastCorner = shooter.id === 1 ? x < hoop.x - 135 : x > hoop.x + 135;
  if (!pastCorner) return Math.abs(y - COURT.centerY) > 88;
  return dist > COURT.threePtRadius;
}

function givePossession(
  engine: EngineContext,
  player: PlayerEntity,
  inbound = false,
  message: string | null = null
): void {
  const { state, ball, p1, p2 } = engine;
  p1.chargingShot = false;
  p1.shotCharge = 0;
  p1.dunkAnim = null;
  p2.chargingShot = false;
  p2.shotCharge = 0;
  p2.dunkAnim = null;
  p1.stumbleTimer = 0;
  p2.stumbleTimer = 0;

  state.offenseSide = player.id;
  state.shotClock = 24;
  state.backcourtClock = 8;
  state.crossedHalf = false;

  if (inbound) {
    state.playState = 'inbound';
    state.deadTimer = 0.85;
    if (player.id === 1) {
      p1.x = COURT.leftX + 55;
      p1.y = COURT.centerY;
      p1.facing = 1;
      p2.x = COURT.midX + 35;
      p2.y = COURT.centerY;
      p2.facing = -1;
    } else {
      p2.x = COURT.rightX - 55;
      p2.y = COURT.centerY;
      p2.facing = -1;
      p1.x = COURT.midX - 35;
      p1.y = COURT.centerY;
      p1.facing = 1;
    }
    p1.vx = p1.vy = p1.vz = p1.z = 0;
    p2.vx = p2.vy = p2.vz = p2.z = 0;
    ball.owner = player;
    ball.state = 'held';
    ball.trail = [];
  } else {
    state.playState = 'live';
    ball.owner = player;
    ball.state = 'held';
    state.crossedHalf = player.id === 1 ? player.x > COURT.midX : player.x < COURT.midX;
  }

  if (message) showBanner(state, message, 1.8);
}

function startFreeThrows(
  engine: EngineContext,
  shooter: PlayerEntity,
  count: number,
  andOne = false
): void {
  const { state, ball, p1, p2 } = engine;
  const defender = shooter.id === 1 ? p2 : p1;
  const hoop = getTargetHoop(shooter);
  state.playState = 'freethrow';
  state.offenseSide = shooter.id;
  state.shotClock = 24;

  p1.chargingShot = false;
  p1.shotCharge = 0;
  p1.dunkAnim = null;
  p2.chargingShot = false;
  p2.shotCharge = 0;
  p2.dunkAnim = null;
  p1.vx = p1.vy = p1.vz = p1.z = 0;
  p2.vx = p2.vy = p2.vz = p2.z = 0;

  shooter.x = shooter.id === 1 ? hoop.x - COURT.ftOffset : hoop.x + COURT.ftOffset;
  shooter.y = COURT.centerY;
  shooter.facing = shooter.id === 1 ? 1 : -1;

  defender.x = shooter.id === 1 ? hoop.x - 110 : hoop.x + 110;
  defender.y = COURT.centerY - 62;
  defender.facing = shooter.facing;

  ball.owner = shooter;
  ball.state = 'held';
  ball.fouledOnShot = false;
  ball.trail = [];

  state.ftState = {
    shooter,
    remaining: count,
    total: count,
    andOne,
    aiTimer: 0.75
  };
  Sound.whistle();
  showBanner(
    state,
    `${andOne ? 'AND-ONE! ' : 'SHOOTING FOUL! '}${shooter.char.name.toUpperCase()} — ${count} FT`,
    2.2
  );
}

function gatherHumanInput(engine: EngineContext, player: PlayerEntity): void {
  const { keys, touchState } = engine;
  const prevShoot = player.input.shoot;
  const prevCross = player.input.cross;
  const prevSpin = player.input.spin;

  let mx = 0;
  let my = 0;
  let shoot = false;
  let cross = false;
  let spin = false;

  if (player.id === 1) {
    if (keys.has('KeyA') || keys.has('key:a')) mx -= 1;
    if (keys.has('KeyD') || keys.has('key:d')) mx += 1;
    if (keys.has('KeyW') || keys.has('key:w')) my -= 1;
    if (keys.has('KeyS') || keys.has('key:s')) my += 1;
    if (engine.state.mode === 'bot') {
      if (keys.has('ArrowLeft')) mx -= 1;
      if (keys.has('ArrowRight')) mx += 1;
      if (keys.has('ArrowUp')) my -= 1;
      if (keys.has('ArrowDown')) my += 1;
    }
    shoot = keys.has('KeyF') || keys.has('key:f') || keys.has('Space') || keys.has('key: ');
    cross = keys.has('KeyG') || keys.has('key:g');
    spin = keys.has('KeyH') || keys.has('key:h');
  } else {
    if (keys.has('ArrowLeft')) mx -= 1;
    if (keys.has('ArrowRight')) mx += 1;
    if (keys.has('ArrowUp')) my -= 1;
    if (keys.has('ArrowDown')) my += 1;
    shoot = keys.has('KeyJ') || keys.has('key:j') || keys.has('Comma') || keys.has('key:,');
    cross = keys.has('KeyK') || keys.has('key:k') || keys.has('Period') || keys.has('key:.');
    spin = keys.has('KeyL') || keys.has('key:l') || keys.has('Slash') || keys.has('key:/');
  }

  const ts = touchState[player.id];
  if (Math.abs(ts.mx) > 0.08 || Math.abs(ts.my) > 0.08) {
    mx = ts.mx;
    my = ts.my;
  }
  shoot = shoot || ts.shoot;
  cross = cross || ts.cross;
  spin = spin || ts.spin;

  const mag = Math.hypot(mx, my);
  if (mag > 1) {
    mx /= mag;
    my /= mag;
  }

  player.input = {
    mx,
    my,
    shoot,
    cross,
    spin,
    shootJust: shoot && !prevShoot,
    shootReleased: !shoot && prevShoot,
    crossJust: cross && !prevCross,
    spinJust: spin && !prevSpin
  };
}

function gatherBotInput(engine: EngineContext, bot: PlayerEntity, opp: PlayerEntity, dt: number): void {
  const { state, ball, botMem } = engine;
  const prevShoot = bot.input.shoot;
  const prevCross = bot.input.cross;
  const prevSpin = bot.input.spin;

  const diffMult = state.botDiff === 'legend' ? 1.0 : state.botDiff === 'pro' ? 0.8 : 0.56;
  let mx = 0;
  let my = 0;
  let shoot = false;
  let cross = false;
  let spin = false;

  const hoop = getTargetHoop(bot);
  const distToHoop = Math.hypot(bot.x - hoop.x, (bot.y - hoop.y) * 1.4);
  const distToOpp = Math.hypot(bot.x - opp.x, bot.y - opp.y);

  botMem.decisionTimer -= dt;
  if (botMem.decisionTimer <= 0) {
    botMem.decisionTimer = 0.35 + Math.random() * 0.4;
    botMem.strafeDir = Math.random() < 0.5 ? -1 : 1;
    botMem.wantsDrive =
      bot.char.stats.dunk + bot.char.stats.layup > bot.char.stats.shoot * 1.65 ||
      Math.random() < 0.48;
  }

  if (state.playState === 'tipoff') {
    if (ball.z < 145 && ball.vz < 80 && Math.random() < diffMult) shoot = true;
  } else if (state.playState === 'freethrow') {
    if (state.ftState && state.ftState.shooter === bot) {
      if (!bot.chargingShot && state.ftState.aiTimer <= 0 && !botMem.wantChargeShoot) {
        botMem.wantChargeShoot = true;
        botMem.shootHoldTimer = 0.68 + (Math.random() - 0.5) * (0.28 * (1.25 - diffMult));
      }
      if (botMem.wantChargeShoot) {
        shoot = true;
        botMem.shootHoldTimer -= dt;
        if (botMem.shootHoldTimer <= 0) {
          shoot = false;
          botMem.wantChargeShoot = false;
        }
      }
    }
  } else if (ball.owner === bot) {
    if (botMem.wantChargeShoot) {
      shoot = true;
      botMem.shootHoldTimer -= dt;
      if (botMem.shootHoldTimer <= 0) {
        shoot = false;
        botMem.wantChargeShoot = false;
      }
    } else {
      if (!state.crossedHalf) {
        mx = -1;
        my = (COURT.centerY - bot.y) * 0.015;
        spin = bot.stamina > 35;
      } else {
        const is3 = isThreePointer(bot.x, bot.y, bot);
        const shooterPref = bot.char.stats.shoot;
        const dunkPref = bot.char.stats.dunk;

        if (distToHoop < 128 && (dunkPref > 65 || bot.char.stats.layup > 78)) {
          shoot = true;
        } else if (
          ((is3 && shooterPref >= 78 && distToOpp > 95) ||
            (!is3 && shooterPref >= 62 && distToOpp > 105) ||
            state.shotClock < 3.5) &&
          bot.x < COURT.midX - 50
        ) {
          botMem.wantChargeShoot = true;
          botMem.shootHoldTimer = 0.72 + (Math.random() - 0.5) * (0.24 * (1.25 - diffMult));
          shoot = true;
        } else {
          const tx = botMem.wantsDrive ? hoop.x + 85 : hoop.x + 255;
          const ty = COURT.centerY + botMem.strafeDir * 68;
          const dx = tx - bot.x;
          const dy = ty - bot.y;
          const d = Math.hypot(dx, dy) || 1;
          mx = dx / d;
          my = dy / d;

          if (
            distToOpp < 115 &&
            bot.crossTimer <= 0 &&
            bot.spinTimer <= 0 &&
            Math.random() < 0.045 * diffMult
          ) {
            if (bot.char.stats.dribble >= 75 && Math.random() < 0.65) cross = true;
            else spin = true;
          }
        }
      }
    }
  } else if (ball.owner === opp) {
    const oppHoop = getTargetHoop(opp);
    const guardX = opp.x + (oppHoop.x - opp.x) * 0.28;
    const guardY = opp.y + (oppHoop.y - opp.y) * 0.22;
    const biasX = bot.char.stats.block > 88 ? Math.min(guardX, oppHoop.x - 140) : guardX;
    const dx = biasX - bot.x;
    const dy = guardY - bot.y;
    const d = Math.hypot(dx, dy);
    if (d > 14) {
      mx = dx / d;
      my = dy / d;
    }
    if (d > 140 && bot.stamina > 30) spin = true;

    if (
      (opp.z > 18 || opp.dunkAnim || (opp.chargingShot && opp.shotCharge > 0.68)) &&
      distToOpp < 140 &&
      Math.random() < 0.16 * diffMult
    ) {
      shoot = true;
    }
    if (
      distToOpp < 72 &&
      opp.invulnSteal <= 0 &&
      bot.stealCooldown <= 0 &&
      Math.random() < 0.025 * diffMult
    ) {
      cross = true;
    }
  } else {
    const dx = ball.x - bot.x;
    const dy = ball.y - bot.y;
    const d = Math.hypot(dx, dy) || 1;
    mx = dx / d;
    my = dy / d;
    if (ball.z > 90 && d < 85 && bot.z === 0 && Math.random() < 0.12 * diffMult) shoot = true;
  }

  bot.input = {
    mx,
    my,
    shoot,
    cross,
    spin,
    shootJust: shoot && !prevShoot,
    shootReleased: !shoot && prevShoot,
    crossJust: cross && !prevCross,
    spinJust: spin && !prevSpin
  };
}

function triggerAnkleBreaker(
  state: GameState,
  attacker: PlayerEntity,
  defender: PlayerEntity,
  reasonText = 'ANKLE BREAKER!'
): void {
  const oppKey = attacker.id === 1 ? 'p1' : 'p2';
  state.stats[oppKey].ankles++;
  defender.stumbleTimer = 1.65;
  defender.vx = (defender.x < attacker.x ? -1 : 1) * 165;
  defender.vy = (Math.random() - 0.5) * 90;
  attacker.stamina = Math.min(100, attacker.stamina + 20);
  Sound.ankle();
  addPopup(state, defender.x, defender.y, 125, reasonText, '#00e5ff', 1.25);
  burstParticles(state, defender.x, defender.y, 40, '#00e5ff', 18, 210);
}

function attemptAnkleBreaker(
  state: GameState,
  attacker: PlayerEntity,
  defender: PlayerEntity,
  bonus = 0
): void {
  if (defender.stumbleTimer > 0 || defender.z > 20) return;
  const dist = Math.hypot(attacker.x - defender.x, (attacker.y - defender.y) * 1.3);
  if (dist > 135) return;

  const dribbleFactor = (attacker.char.stats.dribble - 45) / 55;
  const defenderMovingFast = Math.hypot(defender.vx, defender.vy) > 150 ? 0.18 : 0;
  const defenderReaching = defender.stealAnim > 0 ? 0.35 : 0;
  const chance = Math.min(
    0.88,
    Math.max(0.08, 0.14 + dribbleFactor * 0.42 + defenderMovingFast + defenderReaching + bonus)
  );

  if (Math.random() < chance) {
    triggerAnkleBreaker(state, attacker, defender, bonus > 0.1 ? 'SPIN CYCLE!' : 'ANKLE BREAKER!');
  }
}

function computeContest(shooter: PlayerEntity, defender: PlayerEntity): number {
  const d = Math.hypot(shooter.x - defender.x, (shooter.y - defender.y) * 1.35);
  if (d > 155 || defender.stumbleTimer > 0) return 0;
  let c = (155 - d) / 155;
  if (defender.z > 15) c += 0.32;
  c *= 0.75 + defender.char.heightScale * 0.25;
  return Math.min(1, c);
}

function fireBallAtHoop(
  engine: EngineContext,
  shooter: PlayerEntity,
  hoop: ReturnType<typeof getTargetHoop>,
  ptsValue: number,
  willMake: boolean,
  flightTime: number,
  fouled = false
): void {
  const { ball } = engine;
  ball.owner = null;
  ball.state = 'shot';
  ball.shooter = shooter;
  ball.shotValue = ptsValue;
  ball.hitRim = false;
  ball.scored = false;
  ball.wasBlocked = false;
  ball.fouledOnShot = fouled;
  ball.trail = [];

  const startZ = shooter.z + 92 * shooter.char.heightScale;
  ball.x = shooter.x + shooter.facing * 18;
  ball.y = shooter.y;
  ball.z = startZ;

  const missOffsetX = willMake ? 0 : Math.random() < 0.5 ? -20 : 20;
  const missOffsetY = willMake ? 0 : (Math.random() - 0.5) * 16;

  const tx = hoop.x + missOffsetX;
  const ty = hoop.y + missOffsetY;
  const tz = COURT.rimZ + 8;

  ball.vx = (tx - ball.x) / flightTime;
  ball.vy = (ty - ball.y) / flightTime;
  ball.vz = (tz - ball.z + 0.5 * COURT.gravity * flightTime * flightTime) / flightTime;
}

function launchLayup(engine: EngineContext, player: PlayerEntity, opp: PlayerEntity): void {
  const { state } = engine;
  const hoop = getTargetHoop(player);
  const contest = computeContest(player, opp);
  const layupStat = player.char.stats.layup;
  let makeProb = 0.48 + (layupStat - 50) * 0.0085 - contest * 0.28;
  makeProb = Math.max(0.2, Math.min(0.95, makeProb));

  const dOpp = Math.hypot(player.x - opp.x, player.y - opp.y);
  const fouled =
    dOpp < 72 &&
    (opp.stealAnim > 0 || (opp.z > 10 && contest > 0.55 && Math.random() < 0.28));

  player.vz = 320;
  player.z = 6;
  const willMake = Math.random() < makeProb;
  fireBallAtHoop(engine, player, hoop, 2, willMake, 0.55, fouled);
  addPopup(state, player.x, player.y, 118, layupStat > 90 ? 'JELLY LAYUP!' : 'LAYUP!', '#4cc9f0', 0.9);
}

function launchJumpShot(
  engine: EngineContext,
  player: PlayerEntity,
  opp: PlayerEntity,
  chargeRatio: number,
  isFT: boolean
): void {
  const { state } = engine;
  const hoop = getTargetHoop(player);
  const is3 = !isFT && isThreePointer(player.x, player.y, player);
  const shootStat = player.char.stats.shoot;

  const greenHalf = 0.045 + (shootStat / 100) * 0.075;
  const distFromGreen = Math.abs(chargeRatio - 0.78);
  const isGreen = distFromGreen <= greenHalf;
  const contest = isFT ? 0 : computeContest(player, opp);

  let makeProb = 0.22 + (shootStat / 100) * 0.56 - (is3 ? 0.11 : 0) - contest * 0.34;
  if (isGreen) {
    makeProb += 0.34;
    Sound.green();
    player.shotReleaseText = 'GREEN!';
    player.shotReleaseShow = 0.9;
    burstParticles(state, player.x, player.y, 90, '#38e54d', 12, 130);
  } else if (distFromGreen < greenHalf * 2.1) {
    makeProb += 0.08;
    player.shotReleaseText = 'GOOD';
    player.shotReleaseShow = 0.7;
  } else {
    makeProb -= 0.18;
    player.shotReleaseText = chargeRatio < 0.78 ? 'EARLY' : 'LATE';
    player.shotReleaseShow = 0.7;
  }

  if (player.fireStreak >= 2) makeProb += 0.1;
  makeProb = Math.max(0.08, Math.min(0.98, makeProb));

  const dOpp = Math.hypot(player.x - opp.x, player.y - opp.y);
  const fouled = !isFT && dOpp < 75 && (opp.stealAnim > 0 || (opp.z > 12 && Math.random() < 0.18));

  if (!isFT) {
    player.vz = 300;
    player.z = 5;
  }
  const willMake = Math.random() < makeProb;
  const flightTime = isFT ? 0.65 : 0.62 + Math.min(0.45, Math.abs(hoop.x - player.x) / 950);
  fireBallAtHoop(engine, player, hoop, isFT ? 1 : is3 ? 3 : 2, willMake, flightTime, fouled);
}

function performShotOrDunk(
  engine: EngineContext,
  player: PlayerEntity,
  opp: PlayerEntity,
  chargeRatio: number
): void {
  const { state } = engine;
  const hoop = getTargetHoop(player);
  const distToHoop = Math.hypot(player.x - hoop.x, (player.y - hoop.y) * 1.35);

  if (state.playState === 'freethrow') {
    launchJumpShot(engine, player, opp, chargeRatio, true);
    return;
  }

  const canDunk =
    (distToHoop < 165 && player.char.stats.dunk >= 75) ||
    (distToHoop < 118 && player.char.stats.dunk >= 42);
  const movingTowardHoop =
    (player.id === 1 && player.vx >= -20) || (player.id === 2 && player.vx <= 20);

  if (canDunk && movingTowardHoop && chargeRatio < 0.38) {
    player.dunkAnim = {
      startX: player.x,
      startY: player.y,
      targetX: hoop.x + (player.id === 1 ? -16 : 16),
      targetY: hoop.y,
      t: 0,
      dur: 0.44
    };
    player.chargingShot = false;
    player.shotCharge = 0;
    return;
  }

  if (distToHoop < 200 && chargeRatio < 0.32) {
    player.chargingShot = false;
    player.shotCharge = 0;
    launchLayup(engine, player, opp);
    return;
  }

  if (chargeRatio < 0.17 && player.z === 0) {
    player.pumpFakeTimer = 0.28;
    player.chargingShot = false;
    player.shotCharge = 0;
    addPopup(state, player.x, player.y, 110, 'PUMP FAKE!', '#ffffff', 0.85);
    return;
  }

  launchJumpShot(engine, player, opp, chargeRatio, false);
}

function scoreBasket(engine: EngineContext, scorer: PlayerEntity, pts: number, isFT = false): void {
  const { state, ball, p1, p2 } = engine;
  const k = scorer.id === 1 ? 'p1' : 'p2';
  state.stats[k].pts += pts;
  if (pts === 3) state.stats[k].threes++;
  Sound.swish();

  if (scorer.id === 1) state.netSwishR = 0.55;
  else state.netSwishL = 0.55;

  if (isFT && state.ftState) {
    state.ftState.remaining--;
    if (state.ftState.remaining > 0) {
      ball.owner = scorer;
      ball.state = 'held';
      ball.x = scorer.x;
      ball.y = scorer.y;
      ball.z = 90;
      state.ftState.aiTimer = 0.75;
      showBanner(state, `MADE FT! ${state.ftState.remaining} LEFT`, 1.4);
    } else {
      state.ftState = null;
      const other = scorer.id === 1 ? p2 : p1;
      givePossession(engine, other, true, 'INBOUND BALL');
    }
    return;
  }

  if (ball.fouledOnShot) {
    ball.fouledOnShot = false;
    startFreeThrows(engine, scorer, 1, true);
    return;
  }

  const other = scorer.id === 1 ? p2 : p1;
  const msg = pts === 3 ? 'FROM DOWNTOWN! +3!' : 'BUCKET! +2!';
  givePossession(engine, other, true, msg);
}

function clampPlayerCourt(p: PlayerEntity, allowEdgeMargin: boolean): void {
  const padX = allowEdgeMargin ? 24 : -10;
  const padY = allowEdgeMargin ? 18 : -10;
  p.x = Math.max(COURT.leftX - padX, Math.min(COURT.rightX + padX, p.x));
  p.y = Math.max(COURT.topY - padY, Math.min(COURT.bottomY + padY, p.y));
}

function updatePlayer(engine: EngineContext, p: PlayerEntity, opp: PlayerEntity, dt: number): void {
  const { state, ball } = engine;

  if (state.mode === 'bot' && p.id === 2) gatherBotInput(engine, p, opp, dt);
  else gatherHumanInput(engine, p);

  p.crossTimer = Math.max(0, p.crossTimer - dt);
  p.spinTimer = Math.max(0, p.spinTimer - dt);
  p.invulnSteal = Math.max(0, p.invulnSteal - dt);
  p.stumbleTimer = Math.max(0, p.stumbleTimer - dt);
  p.stealCooldown = Math.max(0, p.stealCooldown - dt);
  p.stealAnim = Math.max(0, p.stealAnim - dt);
  p.blockCooldown = Math.max(0, p.blockCooldown - dt);
  p.pumpFakeTimer = Math.max(0, p.pumpFakeTimer - dt);
  p.jumpWindowTimer = Math.max(0, p.jumpWindowTimer - dt);
  p.shotReleaseShow = Math.max(0, p.shotReleaseShow - dt);

  if (state.playState === 'tipoff') {
    p.vx = p.input.mx * 210;
    p.vy = p.input.my * 160;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    clampPlayerCourt(p, false);
    if (Math.abs(p.vx) > 15) p.facing = p.vx > 0 ? 1 : -1;

    if (p.input.shootJust && p.z === 0) {
      p.vz = 430 + p.char.heightScale * 40;
      p.z = 2;
    }
    if (p.z > 0 || p.vz > 0) {
      p.z += p.vz * dt;
      p.vz -= COURT.gravity * dt;
      if (p.z <= 0) {
        p.z = 0;
        p.vz = 0;
      }
    }
    return;
  }

  if (state.playState === 'freethrow') {
    if (state.ftState && state.ftState.shooter === p && ball.owner === p) {
      if (p.input.shootJust && !p.chargingShot) p.chargingShot = true;
      if (p.chargingShot) {
        p.shotCharge += dt * 1.25;
        if (p.input.shootReleased || p.shotCharge >= 1.05) {
          const c = Math.min(1, p.shotCharge);
          p.chargingShot = false;
          p.shotCharge = 0;
          launchJumpShot(engine, p, opp, c, true);
        }
      }
    }
    return;
  }

  if (state.playState !== 'live') return;

  if (p.dunkAnim) {
    const da = p.dunkAnim;
    da.t += dt;
    const prog = Math.min(1, da.t / da.dur);
    p.x = da.startX + (da.targetX - da.startX) * prog;
    p.y = da.startY + (da.targetY - da.startY) * prog;
    p.z = Math.sin(prog * Math.PI) * 95 + prog * 38;
    p.facing = p.id === 1 ? 1 : -1;

    if (ball.owner === p) {
      ball.x = p.x + p.facing * 16;
      ball.y = p.y;
      ball.z = p.z + 95 * p.char.heightScale;
    }

    if (prog >= 1) {
      p.dunkAnim = null;
      const hoop = getTargetHoop(p);
      const oppDist = Math.hypot(opp.x - hoop.x, opp.y - hoop.y);
      const oppBlocking = opp.z > 22 && oppDist < 120;

      let blockedDunk = false;
      if (oppBlocking) {
        const atkPower = p.char.stats.dunk + Math.random() * 24;
        const defPower =
          opp.char.stats.block +
          (opp.char.heightScale - p.char.heightScale) * 45 +
          Math.random() * 22;
        if (defPower > atkPower + 8) {
          blockedDunk = true;
        } else {
          opp.stumbleTimer = 1.4;
          opp.vx = (p.id === 1 ? 1 : -1) * 240;
          opp.vz = 140;
          addPopup(state, opp.x, opp.y, 130, 'POSTERIZED!!', '#ff3b5c', 1.35);
        }
      }

      if (blockedDunk) {
        Sound.block();
        ball.owner = null;
        ball.state = 'loose';
        ball.vx = (p.id === 1 ? -1 : 1) * 240;
        ball.vy = (Math.random() - 0.5) * 140;
        ball.vz = 260;
        ball.noPickupTimer = 0.3;
        const k = opp.id === 1 ? 'p1' : 'p2';
        state.stats[k].blocks++;
        addPopup(state, hoop.x, hoop.y, 165, 'REJECTED!', '#c77dff', 1.25);
        burstParticles(state, hoop.x, hoop.y, 145, '#c77dff', 16, 180);
      } else {
        Sound.dunk();
        state.shakeTime = 0.28;
        state.shakePower = 11;
        if (p.id === 1) state.rimShakeR = 0.4;
        else state.rimShakeL = 0.4;
        const k = p.id === 1 ? 'p1' : 'p2';
        state.stats[k].dunks++;
        p.fireStreak++;
        addPopup(
          state,
          hoop.x,
          hoop.y,
          175,
          p.char.stats.dunk > 90 ? 'BOOM! POSTER DUNK!' : 'SLAM DUNK!',
          '#fb5607',
          1.25
        );
        burstParticles(state, hoop.x, hoop.y, 140, '#ffb703', 22, 240);
        scoreBasket(engine, p, 2, false);
      }
    }
    return;
  }

  if (p.stumbleTimer > 0) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.9;
    p.vy *= 0.9;
    if (p.z > 0) {
      p.z += p.vz * dt;
      p.vz -= COURT.gravity * dt;
      if (p.z <= 0) {
        p.z = 0;
        p.vz = 0;
      }
    }
    clampPlayerCourt(p, false);
    return;
  }

  const hasBall = ball.owner === p;
  const sprinting = !hasBall && p.input.spin && p.stamina > 5;
  if (sprinting) p.stamina = Math.max(0, p.stamina - 28 * dt);
  else p.stamina = Math.min(100, p.stamina + 16 * dt);

  let baseSpeed = 245;
  if (hasBall) baseSpeed = 215 + (p.char.stats.dribble - 50) * 0.72;
  else if (sprinting) baseSpeed = 325;
  else baseSpeed = 258 - (p.char.bulkScale - 1) * 35;

  if (p.spinTimer > 0) baseSpeed *= 1.48;
  else if (p.crossTimer > 0) baseSpeed *= 1.32;

  if (p.chargingShot && p.z === 0) baseSpeed *= 0.25;

  p.vx = p.input.mx * baseSpeed;
  p.vy = p.input.my * baseSpeed * 0.72;

  if (hasBall && p.input.spinJust && p.spinTimer <= 0 && p.z === 0 && p.stamina >= 15) {
    p.spinTimer = 0.42;
    p.invulnSteal = 0.46;
    p.stamina -= 16;
    Sound.squeak();
    attemptAnkleBreaker(state, p, opp, 0.14);
  }

  if (p.input.crossJust && p.z === 0) {
    if (hasBall && p.crossTimer <= 0) {
      p.crossTimer = 0.34;
      p.dribbleHand = p.dribbleHand === 1 ? -1 : 1;
      p.invulnSteal = 0.28;
      Sound.squeak();
      attemptAnkleBreaker(state, p, opp, 0);
    } else if (!hasBall && p.stealCooldown <= 0 && ball.owner === opp) {
      p.stealCooldown = 0.72;
      p.stealAnim = 0.26;
      const d = Math.hypot(p.x - opp.x, (p.y - opp.y) * 1.3);
      if (d < 85 && opp.invulnSteal <= 0) {
        const stealChance = 0.34 - (opp.char.stats.dribble - 50) * 0.0048;
        if (Math.random() < Math.max(0.08, stealChance)) {
          Sound.block();
          ball.owner = p;
          ball.state = 'held';
          state.offenseSide = p.id;
          state.shotClock = 24;
          state.crossedHalf = p.id === 1 ? p.x > COURT.midX : p.x < COURT.midX;
          p.reachFoulsInRow = 0;
          const k = p.id === 1 ? 'p1' : 'p2';
          state.stats[k].steals++;
          addPopup(state, p.x, p.y, 115, 'STEAL!', '#00e5ff', 1.1);
        } else {
          p.reachFoulsInRow++;
          if (p.reachFoulsInRow >= 3) {
            p.reachFoulsInRow = 0;
            Sound.whistle();
            showBanner(state, `REACH-IN FOUL ON ${p.char.name.toUpperCase()}!`, 1.8);
            state.shotClock = 24;
          }
        }
      }
    }
  }

  if (hasBall) {
    if (p.input.shootJust && p.z === 0) {
      p.chargingShot = true;
      p.shotCharge = 0;
    }
    if (p.chargingShot) {
      p.shotCharge += dt * 1.32;
      const hoop = getTargetHoop(p);
      const dHoop = Math.hypot(p.x - hoop.x, (p.y - hoop.y) * 1.35);
      if (dHoop < 130 && p.shotCharge > 0.14 && p.char.stats.dunk > 70) {
        performShotOrDunk(engine, p, opp, 0.15);
      } else if (p.input.shootReleased || p.shotCharge >= 1.06) {
        const c = Math.min(1, p.shotCharge);
        p.chargingShot = false;
        p.shotCharge = 0;
        performShotOrDunk(engine, p, opp, c);
      }
    }
  } else {
    if (p.input.shootJust && p.z === 0 && p.blockCooldown <= 0) {
      p.vz = 420 + (p.char.stats.block - 50) * 1.5;
      p.z = 2;
      p.blockCooldown = 0.55;
      p.jumpWindowTimer = 0.5;
      if (opp.pumpFakeTimer > 0 && Math.hypot(p.x - opp.x, p.y - opp.y) < 150) {
        addPopup(state, opp.x, opp.y, 125, 'BAITED!', '#38e54d', 1.1);
      }
    }
  }

  p.x += p.vx * dt;
  p.y += p.vy * dt;
  if (p.z > 0 || p.vz !== 0) {
    p.z += p.vz * dt;
    p.vz -= COURT.gravity * dt;
    if (p.z <= 0) {
      p.z = 0;
      p.vz = 0;
    }
  }

  if (hasBall) {
    p.facing = p.id === 1 ? 1 : -1;
  } else if (Math.abs(p.vx) > 25) {
    p.facing = p.vx > 0 ? 1 : -1;
  } else {
    p.facing = opp.x >= p.x ? 1 : -1;
  }

  if (hasBall && p.z === 0) {
    p.dribblePhase += dt * (Math.hypot(p.vx, p.vy) > 20 ? 12 : 7);
    if (Math.sin(p.dribblePhase) < -0.96 && Math.random() < 0.35) Sound.bounce();
  }

  if (hasBall) {
    if (p.x < COURT.leftX || p.x > COURT.rightX || p.y < COURT.topY || p.y > COURT.bottomY) {
      Sound.whistle();
      addPopup(state, p.x, p.y, 120, 'OUT OF BOUNDS!', '#ff3b5c', 1.15);
      givePossession(engine, opp, true, 'OUT OF BOUNDS — TURNOVER!');
      return;
    }

    const inFrontcourt = p.id === 1 ? p.x > COURT.midX + 6 : p.x < COURT.midX - 6;
    const inBackcourt = p.id === 1 ? p.x < COURT.midX - 6 : p.x > COURT.midX + 6;
    if (!state.crossedHalf && inFrontcourt) {
      state.crossedHalf = true;
    } else if (state.crossedHalf && inBackcourt) {
      Sound.whistle();
      addPopup(state, p.x, p.y, 120, 'BACKCOURT VIOLATION!', '#ff3b5c', 1.15);
      givePossession(engine, opp, true, 'BACKCOURT VIOLATION — TURNOVER!');
      return;
    }
  }

  clampPlayerCourt(p, !hasBall);
}

function updateBall(engine: EngineContext, dt: number): void {
  const { state, ball, p1, p2 } = engine;
  ball.noPickupTimer = Math.max(0, ball.noPickupTimer - dt);

  if (ball.state === 'held' && ball.owner) {
    const o = ball.owner;
    const bounce = o.z === 0 ? Math.abs(Math.sin(o.dribblePhase)) * 42 : 78;
    const handOffset = o.crossTimer > 0 ? o.dribbleHand * 16 : o.dribbleHand * 12;
    ball.x = o.x + o.facing * 20;
    ball.y = o.y + handOffset * 0.45;
    ball.z = o.z + (o.chargingShot ? 94 * o.char.heightScale : Math.max(12, 62 - bounce));
    return;
  }

  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z += ball.vz * dt;
  ball.vz -= COURT.gravity * dt;
  ball.spin += ball.vx * 0.03 * dt;

  if (ball.state === 'shot' && ball.shooter) {
    ball.trail.push({ x: ball.x, y: ball.y, z: ball.z });
    if (ball.trail.length > 10) ball.trail.shift();

    const hoop = getTargetHoop(ball.shooter);
    const defender = ball.shooter.id === 1 ? p2 : p1;

    if (!ball.wasBlocked && !ball.scored && state.playState === 'live') {
      const defReachZ = defender.z + 115 * defender.char.heightScale;
      const dx = Math.abs(ball.x - defender.x);
      const dy = Math.abs(ball.y - defender.y);
      const blockRad = 32 + (defender.char.stats.block - 50) * 0.52;

      if (defender.z > 14 && dx < blockRad && dy < 38 && Math.abs(ball.z - defReachZ) < 42) {
        const nearRim = Math.hypot(ball.x - hoop.x, ball.y - hoop.y) < 95;
        if (ball.vz < -40 && nearRim) {
          Sound.whistle();
          addPopup(state, ball.x, ball.y, ball.z + 25, 'GOALTENDING!', '#ff3b5c', 1.2);
          ball.scored = true;
          scoreBasket(engine, ball.shooter, ball.shotValue, false);
          return;
        }
        ball.wasBlocked = true;
        ball.state = 'loose';
        ball.vx = (defender.x < ball.x ? 1 : -1) * 230 + (Math.random() - 0.5) * 90;
        ball.vy = (Math.random() - 0.5) * 160;
        ball.vz = 175;
        ball.noPickupTimer = 0.25;
        Sound.block();
        const k = defender.id === 1 ? 'p1' : 'p2';
        state.stats[k].blocks++;
        addPopup(state, ball.x, ball.y, ball.z + 20, 'BLOCKED!!', '#c77dff', 1.25);
        burstParticles(state, ball.x, ball.y, ball.z, '#c77dff', 14, 180);
        return;
      }
    }

    if (!ball.scored) {
      const distRim = Math.hypot(ball.x - hoop.x, (ball.y - hoop.y) * 1.25);
      if (distRim < 18 && Math.abs(ball.z - COURT.rimZ) < 16 && ball.vz < 0) {
        ball.scored = true;
        ball.vx *= 0.15;
        ball.vy *= 0.15;
        ball.vz = -140;
        ball.shooter.fireStreak++;
        burstParticles(state, hoop.x, hoop.y, COURT.rimZ, '#38e54d', 16, 170);
        addPopup(
          state,
          hoop.x,
          hoop.y,
          COURT.rimZ + 35,
          ball.shotValue === 3 ? 'SPLASH! +3!' : ball.shotValue === 1 ? 'SWISH! +1' : 'SWISH! +2',
          '#38e54d',
          1.15
        );
        scoreBasket(engine, ball.shooter, ball.shotValue, state.playState === 'freethrow');
        return;
      } else if (distRim >= 18 && distRim < 32 && Math.abs(ball.z - COURT.rimZ) < 14 && !ball.hitRim) {
        ball.hitRim = true;
        Sound.clank();
        if (hoop.side === 'left') state.rimShakeL = 0.25;
        else state.rimShakeR = 0.25;
        ball.vx = (ball.x - hoop.x) * 6 + (Math.random() - 0.5) * 90;
        ball.vy = (Math.random() - 0.5) * 110;
        ball.vz = 190 + Math.random() * 80;
        ball.shooter.fireStreak = 0;

        if (ball.fouledOnShot) {
          ball.fouledOnShot = false;
          const fts = ball.shotValue === 3 ? 3 : 2;
          startFreeThrows(engine, ball.shooter, fts, false);
          return;
        }

        if (state.playState === 'freethrow' && state.ftState) {
          state.ftState.remaining--;
          if (state.ftState.remaining > 0) {
            ball.owner = ball.shooter;
            ball.state = 'held';
            state.ftState.aiTimer = 0.75;
            showBanner(state, `MISSED FT! ${state.ftState.remaining} LEFT`, 1.4);
            return;
          } else {
            state.ftState = null;
            state.playState = 'live';
            ball.state = 'loose';
            showBanner(state, 'MISSED FT — LIVE REBOUND!', 1.5);
            return;
          }
        }

        ball.state = 'loose';
        ball.noPickupTimer = 0.22;
      }
    }
  }

  if (ball.z <= 12) {
    ball.z = 12;
    if (Math.abs(ball.vz) > 85) {
      ball.vz = -ball.vz * 0.62;
      ball.vx *= 0.84;
      ball.vy *= 0.84;
      Sound.bounce();
    } else {
      ball.vz = 0;
      ball.vx *= 0.92;
      ball.vy *= 0.92;
    }

    if (ball.state === 'tipoff') {
      ball.state = 'loose';
      state.playState = 'live';
      showBanner(state, 'LIVE BALL! GRAB THE ROCK!', 1.4);
    }

    if (ball.state === 'shot' && !ball.scored && ball.shooter) {
      if (ball.fouledOnShot) {
        ball.fouledOnShot = false;
        startFreeThrows(engine, ball.shooter, ball.shotValue === 3 ? 3 : 2, false);
        return;
      }
      if (state.playState === 'freethrow' && state.ftState) {
        state.ftState.remaining--;
        if (state.ftState.remaining > 0) {
          ball.owner = ball.shooter;
          ball.state = 'held';
          state.ftState.aiTimer = 0.75;
          return;
        } else {
          state.ftState = null;
          state.playState = 'live';
        }
      }
      ball.state = 'loose';
    }
  }

  if (
    ball.state === 'loose' &&
    (ball.x < COURT.leftX - 15 ||
      ball.x > COURT.rightX + 15 ||
      ball.y < COURT.topY - 15 ||
      ball.y > COURT.bottomY + 15)
  ) {
    Sound.whistle();
    const winner = ball.shooter && ball.shooter.id === 1 ? p2 : p1;
    givePossession(engine, winner, true, 'OUT OF BOUNDS — INBOUND BALL');
    return;
  }

  if ((ball.state === 'tipoff' || ball.state === 'loose') && ball.noPickupTimer <= 0) {
    const candidates = [p1, p2].filter((pl) => {
      if (pl.stumbleTimer > 0) return false;
      const reachZ = pl.z + 102 * pl.char.heightScale;
      const d = Math.hypot(pl.x - ball.x, (pl.y - ball.y) * 1.25);
      return d < 46 && ball.z <= reachZ + 22 && ball.z >= pl.z - 10;
    });
    if (candidates.length > 0) {
      candidates.sort((a, b) => b.z + b.char.heightScale * 60 - (a.z + a.char.heightScale * 60));
      const winner = candidates[0];
      const wasTip = ball.state === 'tipoff';
      const sameTeam = winner.id === state.offenseSide;
      givePossession(
        engine,
        winner,
        false,
        wasTip
          ? `${winner.char.name.toUpperCase()} WINS TIP-OFF!`
          : sameTeam
            ? 'OFFENSIVE REBOUND!'
            : 'REBOUND!'
      );
      if (!wasTip && sameTeam && ball.hitRim) state.shotClock = 14;
    }
  }
}

export function stepEngine(engine: EngineContext, dt: number): void {
  const { state, ball, p1, p2 } = engine;
  if (state.phase !== 'playing') return;

  state.shakeTime = Math.max(0, state.shakeTime - dt);
  state.rimShakeL = Math.max(0, state.rimShakeL - dt);
  state.rimShakeR = Math.max(0, state.rimShakeR - dt);
  state.netSwishL = Math.max(0, state.netSwishL - dt);
  state.netSwishR = Math.max(0, state.netSwishR - dt);

  if (state.bannerTimer > 0) {
    state.bannerTimer -= dt;
    if (state.bannerTimer <= 0) {
      state.bannerText = state.overtime ? 'OVERTIME!' : 'LIVE PLAY';
    }
  }

  state.popups = state.popups.filter((pop) => {
    pop.life -= dt;
    pop.z += 38 * dt;
    return pop.life > 0;
  });

  state.particles = state.particles.filter((pt) => {
    pt.life -= dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.z += pt.vz * dt;
    pt.vz -= 680 * dt;
    if (pt.z < 0) {
      pt.z = 0;
      pt.vz *= -0.4;
    }
    return pt.life > 0;
  });

  if (state.playState === 'inbound') {
    state.deadTimer -= dt;
    updateBall(engine, dt);
    if (state.deadTimer <= 0) {
      state.playState = 'live';
      showBanner(state, 'CHECK BALL — LIVE!', 1.0);
    }
    updateCamera(engine, dt);
    return;
  }

  if (state.playState === 'freethrow' && state.ftState) {
    state.ftState.aiTimer = Math.max(0, state.ftState.aiTimer - dt);
  }

  if (state.playState === 'live') {
    state.gameClock = Math.max(0, state.gameClock - dt);

    if (ball.state === 'held') {
      state.shotClock -= dt;
      if (state.shotClock <= 0) {
        Sound.whistle();
        const other = state.offenseSide === 1 ? p2 : p1;
        givePossession(engine, other, true, '24s SHOT CLOCK VIOLATION!');
        return;
      }
      if (!state.crossedHalf) {
        state.backcourtClock -= dt;
        if (state.backcourtClock <= 0) {
          Sound.whistle();
          const other = state.offenseSide === 1 ? p2 : p1;
          givePossession(engine, other, true, '8s BACKCOURT VIOLATION!');
          return;
        }
      }
    }

    if (state.gameClock <= 0 && ball.state !== 'shot') {
      if (state.stats.p1.pts === state.stats.p2.pts) {
        state.overtime = true;
        state.gameClock = 20;
        Sound.whistle();
        showBanner(state, 'TIED! 20s OVERTIME!', 2.2);
      } else {
        state.phase = 'gameover';
        Sound.buzzer();
        engine.onGameOver();
        return;
      }
    }
  }

  updatePlayer(engine, p1, p2, dt);
  updatePlayer(engine, p2, p1, dt);

  // Subtle body collision separation when both players are on the floor and not mid-move
  if (
    state.playState === 'live' &&
    p1.z < 12 &&
    p2.z < 12 &&
    !p1.dunkAnim &&
    !p2.dunkAnim &&
    p1.crossTimer <= 0 &&
    p2.crossTimer <= 0 &&
    p1.spinTimer <= 0 &&
    p2.spinTimer <= 0
  ) {
    const dx = p2.x - p1.x;
    const dy = (p2.y - p1.y) * 1.4;
    const dist = Math.hypot(dx, dy);
    const minDist = 30;
    if (dist > 0.01 && dist < minDist) {
      const push = (minDist - dist) * 0.35;
      const nx = dx / dist;
      const ny = dy / dist;
      p1.x -= nx * push;
      p1.y -= ny * push * 0.7;
      p2.x += nx * push;
      p2.y += ny * push * 0.7;
    }
  }

  updateBall(engine, dt);
  updateCamera(engine, dt);
}

function updateCamera(engine: EngineContext, dt: number): void {
  const { state, ball, p1, p2 } = engine;
  const focusX = ball.owner
    ? ball.owner.x * 0.65 + (p1.x + p2.x) * 0.175
    : ball.x * 0.6 + (p1.x + p2.x) * 0.2;
  state.cameraX += (focusX - state.cameraX) * Math.min(1, dt * 6);
}
