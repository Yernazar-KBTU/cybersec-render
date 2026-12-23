import {Easing, spring} from 'remotion';

export const FPS = 30;
export const W = 1920;
export const H = 1080;
export const FLOOR = 968;

export const NAVY = '#21293F';
export const COL = {
  blue: '#4085FF', yellow: '#FFC940', coral: '#FF736E', teal: '#29BDAD', purple: '#9475EB',
  green: '#73C75C', cream: '#FFFBF2', navy: NAVY, grey: '#5D6A85', red: '#F2545B', white: '#FFFFFF',
};

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const sec = (s: number) => Math.round(s * FPS);

export type TL = {
  cues: Record<string, number>;
  lines: {id: string; who: string; scene: string; start: number; end: number; text: string; words: {w: string; s: number; e: number}[]}[];
  scenes: {id: string; startF: number; endF: number}[];
  durationInFrames: number;
  mouth: Record<string, {shape: string; open: number[]}>;
};
let T: TL = {cues: {}, lines: [], scenes: [], durationInFrames: 1, mouth: {}};
let DIR = 'l1';
let MANI: Record<string, [number, number]> = {};
/** called by <Lecture> before anything renders: selects timeline + this lecture's own asset folder */
export const setLecture = (tl: unknown, dir: string, man: Record<string, [number, number]>) => {
  T = tl as TL;
  DIR = dir;
  MANI = man;
};
export const getTL = () => T;
export const lecDir = () => DIR;
export const lecMan = () => MANI;

/** frame of a cue like "b02.spec" (+ optional offset in frames) */
export const C = (name: string, off = 0): number => {
  const v = T.cues[name];
  if (v === undefined) throw new Error('missing cue ' + name);
  return Math.round(v * FPS) + off;
};
/** start / end frame of a line */
export const LS = (id: string) => Math.round(T.lines.find((l) => l.id === id)!.start * FPS);
export const LE = (id: string) => Math.round(T.lines.find((l) => l.id === id)!.end * FPS);
export const scene = (id: string) => T.scenes.find((s) => s.id === id)!;

const ease = Easing.bezier(0.45, 0, 0.2, 1);
/** eased 0..1 progress starting at frame a, lasting d frames */
export const prog = (f: number, a: number, d: number, e: (x: number) => number = ease) => e(clamp01((f - a) / d));
export const lin = (f: number, a: number, d: number) => clamp01((f - a) / d);

/** springy pop 0..1 (overshoots a little) */
export const pop = (f: number, a: number, stiff = 170, damp = 11) =>
  f < a ? 0 : spring({frame: f - a, fps: FPS, config: {damping: damp, stiffness: stiff, mass: 0.7}});
/** soft spring without much overshoot */
export const soft = (f: number, a: number, stiff = 110) =>
  f < a ? 0 : spring({frame: f - a, fps: FPS, config: {damping: 20, stiffness: stiff, mass: 0.9}});

export const fadeIn = (f: number, a: number, d = 8) => clamp01((f - a) / d);
export const fadeOut = (f: number, a: number, d = 8) => 1 - clamp01((f - a) / d);
/** visible window with fade in/out */
export const win = (f: number, a: number, b: number, d = 8) => Math.min(fadeIn(f, a, d), fadeOut(f, b, d));

export const osc = (f: number, periodSec: number, amp = 1, phase = 0) =>
  Math.sin(((f / FPS) / periodSec) * 2 * Math.PI + phase) * amp;

/** pick the value whose key frame is the latest <= f */
export function at<T>(f: number, keys: [number, T][]): T {
  let v = keys[0][1];
  for (const [k, val] of keys) if (f >= k) v = val;
  return v;
}

/** deterministic pseudo random */
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** count-up number */
export const countUp = (f: number, a: number, d: number, to: number) => Math.round(to * prog(f, a, d));
