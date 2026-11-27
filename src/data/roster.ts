import type { CharacterDef, TouchLayouts } from '../types/game';

export const CHARACTERS: CharacterDef[] = [
  {
    id: 'lebron',
    name: 'Lebron Cakra',
    heightLabel: '6\'9"',
    heightScale: 1.07,
    bulkScale: 1.08,
    jerseyNum: '23',
    primary: '#c1121f',
    secondary: '#ffb703',
    skin: '#8d5524',
    hair: '#1a1412',
    style: 'lebron',
    tag: 'Poster Dunker · Elite Finisher',
    stats: {
      layup: 92,
      dunk: 96,
      shoot: 62,
      dribble: 65,
      block: 78
    }
  },
  {
    id: 'kyrie',
    name: 'Kyrie Rainer',
    heightLabel: '6\'2"',
    heightScale: 0.94,
    bulkScale: 0.94,
    jerseyNum: '11',
    primary: '#0077b6',
    secondary: '#90e0ef',
    skin: '#a56941',
    hair: '#16161a',
    style: 'kyrie',
    tag: 'Ankle Breaker · Jelly Layups',
    stats: {
      layup: 94,
      dunk: 48,
      shoot: 82,
      dribble: 98,
      block: 56
    }
  },
  {
    id: 'stephen',
    name: 'Stephen Seanan',
    heightLabel: '6\'2"',
    heightScale: 0.94,
    bulkScale: 0.90,
    jerseyNum: '30',
    primary: '#1d4ed8',
    secondary: '#facc15',
    skin: '#d9a077',
    hair: '#3a2618',
    style: 'stephen',
    tag: 'Deep 3PT Sniper · Quick Handle',
    stats: {
      layup: 82,
      dunk: 42,
      shoot: 99,
      dribble: 83,
      block: 52
    }
  },
  {
    id: 'shaq',
    name: 'Shaquille O-Ryu',
    heightLabel: '6\'11"',
    heightScale: 1.18,
    bulkScale: 1.24,
    jerseyNum: '34',
    primary: '#7209b7',
    secondary: '#f9c74f',
    skin: '#6f4022',
    hair: '#111111',
    style: 'shaq',
    tag: '6\'11" Paint Beast · Rim Wrecker',
    stats: {
      layup: 76,
      dunk: 98,
      shoot: 40,
      dribble: 52,
      block: 97
    }
  }
];

export const COURT = {
  worldW: 1400,
  worldH: 600,
  leftX: 110,
  rightX: 1290,
  midX: 700,
  topY: 285,
  bottomY: 515,
  centerY: 400,
  hoopLeftX: 162,
  hoopRightX: 1238,
  rimZ: 138,
  rimRadius: 18,
  threePtRadius: 235,
  ftOffset: 195,
  paintHalfH: 58,
  gravity: 1180
} as const;

export const LAYOUT_STORAGE_KEY = 'cartoonBall_btnLayout_v1';

export const DEFAULT_LAYOUT_1P: TouchLayouts['m1'] = {
  joy1:   { id: 'joy1',   p: 1, type: 'joy',   label: 'MOVE',       x: 14, y: 76, size: 1.0,  alpha: 0.88 },
  shoot1: { id: 'shoot1', p: 1, type: 'shoot', label: 'SHOOT\nBLK', x: 88, y: 78, size: 1.05, alpha: 0.92, bg: '#ffb703' },
  cross1: { id: 'cross1', p: 1, type: 'cross', label: 'CROSS\nSTL', x: 75, y: 84, size: 0.92, alpha: 0.90, bg: '#00e5ff' },
  spin1:  { id: 'spin1',  p: 1, type: 'spin',  label: 'SPIN\nRUN',  x: 84, y: 58, size: 0.90, alpha: 0.90, bg: '#38e54d' }
};

export const DEFAULT_LAYOUT_2P: TouchLayouts['m2'] = {
  joy1:   { id: 'joy1',   p: 1, type: 'joy',   label: 'P1 MOVE',     x: 11, y: 78, size: 0.88, alpha: 0.85 },
  shoot1: { id: 'shoot1', p: 1, type: 'shoot', label: 'P1\nSHT/BLK', x: 35, y: 81, size: 0.85, alpha: 0.90, bg: '#ffb703' },
  cross1: { id: 'cross1', p: 1, type: 'cross', label: 'P1\nCRS/STL', x: 25, y: 85, size: 0.78, alpha: 0.90, bg: '#00e5ff' },
  spin1:  { id: 'spin1',  p: 1, type: 'spin',  label: 'P1\nSPN/RUN', x: 31, y: 63, size: 0.78, alpha: 0.90, bg: '#38e54d' },

  joy2:   { id: 'joy2',   p: 2, type: 'joy',   label: 'P2 MOVE',     x: 64, y: 78, size: 0.88, alpha: 0.85 },
  shoot2: { id: 'shoot2', p: 2, type: 'shoot', label: 'P2\nSHT/BLK', x: 90, y: 81, size: 0.85, alpha: 0.90, bg: '#fb5607' },
  cross2: { id: 'cross2', p: 2, type: 'cross', label: 'P2\nCRS/STL', x: 80, y: 85, size: 0.78, alpha: 0.90, bg: '#ff006e' },
  spin2:  { id: 'spin2',  p: 2, type: 'spin',  label: 'P2\nSPN/RUN', x: 86, y: 63, size: 0.78, alpha: 0.90, bg: '#8338ec' }
};
