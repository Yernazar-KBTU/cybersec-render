/* Part 7 of the main video: Principles and Defense in Depth. 13 scenes, one big metaphor each. */
import React from 'react';
import {Img, staticFile} from 'remotion';
import SIZES from '../data/img_sizes.json';
import TLJ from '../data/lp07_timeline.json';
import {C, COL, LE, LS, NAVY, at, clamp01, fadeIn, getTL, lerp, osc, pop, prog, rnd, scene, soft} from '../lib/anim';
import {BigText, Burst, FONT, HL, HText, StampX} from '../lib/ui';
import {Ic, Pic, Win, shake} from '../lib/kit';
import {Emo} from '../lib/Char';
import {B, BOT_EYE, LectureDef, S, STU_EYE, SceneDef} from '../scenes/common';

/* ------------------------------------------------------------------ helpers */
type P2 = [number, number];
const SZ = SIZES as unknown as Record<string, [number, number]>;
const GR = '#66728C';
const ar = (src: string) => (SZ[src] ? SZ[src][0] / SZ[src][1] : 1);
const wOf = (src: string, h: number) => h * ar(src);
const L = (n: string) => 'lp07/' + n;
const K = (n: string) => 'cast/' + n;
const PO = (n: string) => 'pool/' + n;
const gz = (f: number, k: [number, P2][]): P2 => at<P2>(f, k);
const ps = (f: number, k: [number, string][]): string => at<string>(f, k);
const em = (f: number, k: [number, Emo][]): Emo => at<Emo>(f, k);
const outF = (f: number, b: number, d = 8) => 1 - clamp01((f - b) / d);
const vis = (f: number, a: number, b = 1e9, d = 8) => (f < a ? 0 : Math.min(clamp01((f - a) / d), outF(f, b, d)));
const hop = (f: number, a: number, d = 14, h = 30) => (f >= a && f < a + d ? -h * Math.sin(((f - a) / d) * Math.PI) : 0);
const pulse = (f: number, a: number, n = 2, per = 14) => (f >= a && f < a + n * per ? Math.sin(((f - a) / per) * Math.PI) ** 2 : 0);
const glowF = (c: string, k: number) => (k > 0.02 ? `drop-shadow(0 0 ${3 + 11 * k}px ${c}) drop-shadow(0 0 ${2 + 5 * k}px ${c})` : undefined);
const arcPt = (t: number, x1: number, y1: number, x2: number, y2: number, hgt: number): P2 => [lerp(x1, x2, t), lerp(y1, y2, t) - hgt * Math.sin(Math.PI * clamp01(t))];
const rotP = (p: P2, c: P2, deg: number): P2 => {
  const a = (deg * Math.PI) / 180, dx = p[0] - c[0], dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};
const gravity = (x: number) => x * x;
const ss = (id: string) => scene(id).startF;
/** start frame of the first word of line `id` that starts with `w` (falls back to the line start) */
const wd = (id: string, w: string, off = 0): number => {
  const l = getTL().lines.find((x) => x.id === id);
  if (!l) return 0;
  const norm = (s: string) => s.toLowerCase().replace(/[^a-zа-яё0-9]/gi, '');
  const k = (l.words ?? []).find((x) => norm(x.w).startsWith(norm(w)));
  return Math.round((k ? k.s : l.start) * 30) + off;
};
/** jagged crack from (x1, y1) to (x2, y2), drawn to progress p */
const crack = (x1: number, y1: number, x2: number, y2: number, p: number, seed: number, amp = 8, n = 7) => {
  if (p <= 0) return '';
  const pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    if (t > p) {
      pts.push([lerp(x1, x2, p), lerp(y1, y2, p)]);
      break;
    }
    const j = i === 0 || i === n ? 0 : (rnd(seed + i * 7.3) - 0.5) * 2 * amp;
    pts.push([lerp(x1, x2, t) + j, lerp(y1, y2, t)]);
  }
  return pts.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ');
};
/** quadratic curve path drawn to progress p */
const qPath = (x1: number, y1: number, cx: number, cy: number, x2: number, y2: number, p = 1, n = 30) => {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * clamp01(p);
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
    d += (i ? ' L ' : 'M ') + x.toFixed(1) + ' ' + y.toFixed(1);
  }
  return d;
};

const Svg: React.FC<{op?: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({op = 1, children, style}) =>
  op <= 0 ? null : <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: Math.min(1, op), ...style}}>{children}</svg>;
/** full-stage group: transform around (ox, oy) */
const Grp: React.FC<{sc?: number; op?: number; ox?: number; oy?: number; rot?: number; dx?: number; dy?: number; filter?: string; children?: React.ReactNode}> = ({sc = 1, op = 1, ox = 960, oy = 540, rot = 0, dx = 0, dy = 0, filter, children}) =>
  op <= 0.001 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: Math.min(1, op), transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${sc})`, transformOrigin: `${ox}px ${oy}px`, filter}}>{children}</div>
  );
/** picture by path with free size (w and h both given = stretched) */
function Pc({src, x, y, h, w, rot = 0, sc = 1, op = 1, flip = false, bottom = false, filter, clip, ox}: {src: string; x: number; y: number; h: number; w?: number; rot?: number; sc?: number; op?: number; flip?: boolean; bottom?: boolean; filter?: string; clip?: string; ox?: string}) {
  if (op <= 0.001 || sc <= 0.001) return null;
  const ww = w ?? wOf(src, h);
  return <Img src={staticFile(src + '.png')} style={{position: 'absolute', left: x - ww / 2, top: bottom ? y - h : y - h / 2, width: ww, height: h, opacity: Math.min(1, op), transformOrigin: ox ?? (bottom ? '50% 100%' : '50% 50%'), transform: `rotate(${rot}deg) scale(${sc * (flip ? -1 : 1)}, ${sc})`, filter, clipPath: clip}} />;
}

/** label chip centred at (x, y): EN bold over a small RU line */
function Chip({f, a, out, x, y, en, ru, dot, g = 0, gc = COL.yellow, w, size = 28, bg = '#fff', op = 1, mark}: {f: number; a: number; out?: number; x: number; y: number; en: string; ru?: string; dot?: string; g?: number; gc?: string; w?: number; size?: number; bg?: string; op?: number; mark?: React.ReactNode}) {
  if (f < a) return null;
  const p = pop(f, a, 180, 13);
  const o = (out !== undefined ? outF(f, out) : 1) * op;
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p * (1 + 0.07 * g)})`, opacity: o * clamp01(p * 2), fontFamily: FONT, whiteSpace: 'nowrap'}}>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, width: w, boxSizing: 'border-box', background: bg, border: `3px solid ${NAVY}`, borderRadius: 16, padding: '4px 18px 6px', boxShadow: `0 0 0 ${7 * g}px ${gc}99, 0 5px 0 rgba(33,41,63,0.10)`}}>
        {dot && <div style={{width: 18, height: 18, borderRadius: 9, background: dot, border: `3px solid ${NAVY}`, flex: 'none'}} />}
        <div style={{textAlign: 'center'}}>
          <div style={{fontSize: size, fontWeight: 800, color: NAVY, lineHeight: 1.08}}>{en}</div>
          {ru && <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.15}}>{ru}</div>}
        </div>
        {mark}
      </div>
    </div>
  );
}

/** compact term card at the top (y 18 to at most ~213): term, slide definition, RU line */
function TC({f, a, out, term, def, ru, hl = [], small}: {f: number; a: number; out?: number; term: string; def?: string; ru?: string; hl?: string[]; small?: boolean}) {
  if (f < a - 1) return null;
  const pin = pop(f, a, 150, 15);
  const op = Math.min(fadeIn(f, a, 7), out !== undefined ? outF(f, out, 7) : 1);
  if (op <= 0) return null;
  const H: HL[] = hl.map((s) => [s, a + 12]);
  return (
    <div style={{position: 'absolute', left: 260, top: 18, width: 1400, display: 'flex', justifyContent: 'center', opacity: op, transform: `translateY(${(1 - pin) * 22}px) scale(${0.96 + 0.04 * pin})`, transformOrigin: '50% 0%'}}>
      <div style={{background: 'rgba(255,255,255,0.95)', border: `4px solid ${NAVY}`, borderRadius: 24, padding: small ? '9px 30px 10px' : '11px 34px 12px', boxShadow: '0 8px 0 rgba(33,41,63,0.10)', fontFamily: FONT, color: NAVY, textAlign: 'center', maxWidth: 1360}}>
        <div style={{fontSize: small ? 38 : 46, fontWeight: 800, lineHeight: 1.08, letterSpacing: -0.5}}>{term}</div>
        {def && (
          <div style={{fontSize: 29, fontWeight: 500, lineHeight: 1.25, marginTop: 5}}>
            <HText text={def} hl={H} f={f} />
          </div>
        )}
        {ru && <div style={{fontSize: 22, fontWeight: 500, color: GR, marginTop: 5, lineHeight: 1.2}}>{ru}</div>}
      </div>
    </div>
  );
}

/** thought cloud centred at (x, y); small circles lead to (tx, ty); children in stage coordinates */
function Thought({f, a, out, x, y, w, h, tx, ty, children, ring = 0}: {f: number; a: number; out?: number; x: number; y: number; w: number; h: number; tx: number; ty: number; children?: React.ReactNode; ring?: number}) {
  if (f < a) return null;
  const p = pop(f, a, 190, 12);
  const op = out !== undefined ? outF(f, out, 8) : 1;
  if (op <= 0) return null;
  const ex = lerp(x, tx, 0.35), ey = ty > y ? y + h / 2 : y - h / 2;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: op, transform: `scale(${p})`, transformOrigin: `${tx}px ${ty}px`}}>
      <Svg>
        <circle cx={lerp(ex, tx, 0.4)} cy={lerp(ey, ty, 0.4)} r={11} fill="#fff" stroke={NAVY} strokeWidth={3.5} />
        <circle cx={lerp(ex, tx, 0.8)} cy={lerp(ey, ty, 0.8)} r={7} fill="#fff" stroke={NAVY} strokeWidth={3} />
      </Svg>
      <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, background: '#fff', border: `4px solid ${ring > 0.02 ? COL.red : NAVY}`, borderRadius: h / 2, boxSizing: 'border-box', boxShadow: `0 0 0 ${6 * ring}px ${COL.red}66, 0 6px 0 rgba(33,41,63,0.10)`}} />
      {children}
    </div>
  );
}

/** smoke / dust puff (svg) */
const Puff: React.FC<{x: number; y: number; r: number; op?: number; col?: string}> = ({x, y, r, op = 1, col = '#fff'}) => {
  if (op <= 0 || r <= 0) return null;
  const c: [number, number, number][] = [[-0.62, 0.14, 0.68], [0, -0.22, 0.92], [0.6, 0.1, 0.7]];
  return (
    <g opacity={op}>
      {c.map(([dx, dy, k], i) => <circle key={'s' + i} cx={x + dx * r} cy={y + dy * r} r={r * k + 3} fill={NAVY} />)}
      {c.map(([dx, dy, k], i) => <circle key={'f' + i} cx={x + dx * r} cy={y + dy * r} r={r * k} fill={col} />)}
    </g>
  );
};

/** camera over stage art: keyframes [frame, scale, dx, dy] eased over d frames, around (ox, oy) */
function Cam7({f, k, ox, oy, d = 18, children}: {f: number; k: [number, number, number?, number?][]; ox: number; oy: number; d?: number; children?: React.ReactNode}) {
  let s = 1, x = 0, y = 0;
  for (const [a, v, dx, dy] of k) {
    const t = prog(f, a, d);
    if (t <= 0) break;
    s = lerp(s, v, t);
    x = lerp(x, dx ?? 0, t);
    y = lerp(y, dy ?? 0, t);
  }
  return <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${x}px, ${y}px) scale(${s})`, transformOrigin: `${ox}px ${oy}px`}}>{children}</div>;
}

/** green check badge / red no-sign with pop and fade-out */
function Ok({f, a, x, y, s = 60, out}: {f: number; a: number; x: number; y: number; s?: number; out?: number}) {
  if (f < a) return null;
  const p = pop(f, a, 220, 12);
  const op = out !== undefined ? outF(f, out) : 1;
  if (op <= 0) return null;
  return (
    <svg width={s} height={s} viewBox="0 0 40 40" style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', opacity: op, transform: `scale(${p})`}}>
      <circle cx={20} cy={20} r={17} fill={COL.green} stroke={NAVY} strokeWidth={3.5} />
      <path d="M11 20.5 L17.5 27 L29 13" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function No({f, a, x, y, s = 70, out}: {f: number; a: number; x: number; y: number; s?: number; out?: number}) {
  if (f < a) return null;
  const p = pop(f, a, 220, 12);
  const op = out !== undefined ? outF(f, out) : 1;
  if (op <= 0) return null;
  return (
    <svg width={s} height={s} viewBox="0 0 40 40" style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', opacity: op, transform: `scale(${p})`}}>
      <circle cx={20} cy={20} r={16} fill="#fff" stroke={COL.red} strokeWidth={5.5} />
      <line x1={9} y1={31} x2={31} y2={9} stroke={COL.red} strokeWidth={5.5} strokeLinecap="round" />
      <circle cx={20} cy={20} r={19} fill="none" stroke={NAVY} strokeWidth={1.5} />
    </svg>
  );
}

/** simple laptop (svg), centred at (x, y), w wide */
function Laptop({x, y, w, scr = '#CFE3FF', op = 1, sc = 1, rot = 0, lines = 0, face = false}: {x: number; y: number; w: number; scr?: string; op?: number; sc?: number; rot?: number; lines?: number; face?: boolean}) {
  if (op <= 0 || sc <= 0.001) return null;
  const h = w * 0.68;
  return (
    <svg width={w} height={h} viewBox="0 0 100 68" style={{position: 'absolute', left: x - w / 2, top: y - h / 2, overflow: 'visible', opacity: op, transform: `rotate(${rot}deg) scale(${sc})`}}>
      <rect x={12} y={2} width={76} height={50} rx={5} fill="#fff" stroke={NAVY} strokeWidth={3} />
      <rect x={17} y={7} width={66} height={40} rx={2} fill={scr} stroke={NAVY} strokeWidth={2} />
      {lines > 0 && [0, 1, 2].map((i) => <rect key={i} x={22} y={14 + i * 10} width={(i === 1 ? 40 : 52) * clamp01(lines * 3 - i)} height={4.5} rx={2} fill={NAVY} opacity={0.55} />)}
      {face && (
        <g>
          <circle cx={40} cy={24} r={3} fill={NAVY} />
          <circle cx={60} cy={24} r={3} fill={NAVY} />
          <path d="M42 33 Q50 39 58 33" stroke={NAVY} strokeWidth={3} fill="none" strokeLinecap="round" />
        </g>
      )}
      <path d="M2 56 L98 56 L92 65 L8 65 Z" fill="#E4E9F2" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
      <rect x={42} y={57.5} width={16} height={3} rx={1.5} fill={NAVY} opacity={0.4} />
    </svg>
  );
}

/** white card with an icon (data record) */
function DataCard({x, y, n, w = 96, h = 66, rot = 0, sc = 1, op = 1}: {x: number; y: number; n: string; w?: number; h?: number; rot?: number; sc?: number; op?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, background: '#fff', border: `3.5px solid ${NAVY}`, borderRadius: 12, boxSizing: 'border-box', opacity: op, transform: `rotate(${rot}deg) scale(${sc})`, boxShadow: '0 4px 0 rgba(33,41,63,0.12)'}}>
      <Ic n={n} x={w / 2 - 3} y={h / 2 - 3} s={h * 0.78} />
    </div>
  );
}

/* ================================================================== 1 · cia: the three-legged stool */
const STX = 960, STB = 850, STH = 320;
const STW = wOf(L('stool'), STH);
const stP = (fx: number, fy: number): P2 => [STX - STW / 2 + fx * STW, STB - STH + fy * STH];
const LEG: [number, number, number, number][] = [[0.25, 0.36, 0.125, 0.95], [0.5, 0.38, 0.5, 0.86], [0.75, 0.36, 0.875, 0.95]];
const LEGC = [COL.blue, COL.yellow, COL.green];
const SEAT = STB - STH + 0.14 * STH;
const PIV: P2 = [stP(0.875, 1)[0], STB];
const CHH = 140;
const CUT_A = 'polygon(0 0, 100% 0, 100% 84%, 70% 84%, 70% 100%, 0 100%)';
const CUT_B = 'polygon(70% 84%, 100% 84%, 100% 100%, 70% 100%)';
const SCAT: P2[] = [[1165, 840], [1228, 846], [1290, 838], [1346, 845]];

function StoolArt({glow, crM, crR, cut}: {glow: number[]; crM: number; crR: number; cut: boolean}) {
  const ln = (i: number) => {
    const a = stP(LEG[i][0], LEG[i][1]), b = stP(LEG[i][2], LEG[i][3]);
    return {x1: a[0], y1: a[1], x2: b[0], y2: b[1]};
  };
  const m0 = stP(0.5, 0.45), m1 = stP(0.5, 0.82), r0 = stP(0.79, 0.5), r1 = stP(0.855, 0.83);
  return (
    <>
      <Svg style={{filter: 'blur(7px)'}}>{glow.map((g, i) => (g > 0.02 ? <line key={i} {...ln(i)} stroke={LEGC[i]} strokeWidth={78} strokeLinecap="round" opacity={0.8 * Math.min(1, g)} /> : null))}</Svg>
      <Img src={staticFile(L('stool') + '.png')} style={{position: 'absolute', left: STX - STW / 2, top: STB - STH, width: STW, height: STH, clipPath: cut ? CUT_A : undefined}} />
      <Svg>
        {glow.map((g, i) => (g > 0.02 ? <line key={i} {...ln(i)} stroke={LEGC[i]} strokeWidth={30} strokeLinecap="round" opacity={0.45 * Math.min(1, g)} /> : null))}
        {crM > 0 && <path d={crack(m0[0], m0[1], m1[0], m1[1], crM, 3, 9)} stroke={NAVY} strokeWidth={5} fill="none" strokeLinejoin="round" strokeLinecap="round" />}
        {crR > 0 && <path d={crack(r0[0], r0[1], r1[0], r1[1], crR, 9, 9)} stroke={NAVY} strokeWidth={5} fill="none" strokeLinejoin="round" strokeLinecap="round" />}
      </Svg>
    </>
  );
}

const cia: SceneDef = {
  id: 'cia',
  tint: ['#EEF4FF', '#D6E4FA'],
  Stage: ({f}) => {
    const db = C('b01.db'), ask = C('b01.ask'), base = C('b01.base'), st = C('b02.stool'), c = C('b02.c'), only = C('b02.only'), i = C('b03.i'), pr = C('b03.price'), a = C('b04.a'), dd = C('b04.ddos'), sw = C('b05.saw'), fl = C('b05.fall'), cia = C('b05.cia');
    const wN = wd('b01', 'имена'), wA = wd('b01', 'адреса'), wK = wd('b01', 'номера'), wSv = wd('b02', 'свои');
    // devices of the last part
    const devOut = prog(f, ask, 10);
    const dev: [number, number][] = [[680, 600], [960, 600], [1240, 600]];
    // fall + rewind
    const back = prog(f, cia, 14);
    const ft = clamp01((f - fl) / 16);
    let ang = f < fl ? 0 : 72 * gravity(ft);
    if (f >= fl + 16 && f < fl + 24) ang = 72 - 7 * Math.sin(((f - fl - 16) / 8) * Math.PI);
    ang *= 1 - back;
    const wob = f >= pr + 22 && f < pr + 52 ? 2.2 * Math.sin(((f - pr - 22) / 15) * 2 * Math.PI) : 0;
    const bump = shake(f, dd + 26, 14, 7);
    const sawing = f >= sw + 6 && f < fl;
    const cut = f >= fl && back < 0.98;
    const quake = shake(f, fl + 16, 10, 9);
    // leg glows
    const g0 = Math.max(pulse(f, c + 2, 3, 16), f >= c + 24 ? 0.5 : 0);
    const g1 = Math.max(pulse(f, i + 2, 3, 16), f >= i + 24 ? 0.5 : 0);
    const g2 = Math.max(pulse(f, a + 2, 3, 16), f >= a + 24 ? 0.5 : 0);
    const gAll = f >= cia + 8 ? 0.75 + 0.25 * Math.sin((f - cia) / 7) : 0;
    const dim = f >= fl + 8 && f < cia + 6 ? 0.5 : 1;
    const glow = [Math.max(g0, gAll) * dim, Math.max(g1, gAll) * dim, Math.max(g2, gAll) * dim];
    const crM = prog(f, pr + 16, 10) * (1 - back);
    const crR = prog(f, dd + 26, 10) * (1 - back);
    // stool appears
    const rise = soft(f, st, 120);
    // chest: on the floor (b01) → onto the seat (b02.stool)
    const lift = prog(f, st + 4, 18);
    const chH = lerp(200, CHH, lift);
    const chDrop = f < base + 16 ? -110 * (1 - gravity(prog(f, base + 4, 12, (x) => x))) : 0;
    const chSq = f >= base + 16 && f < base + 24 ? 1 - 0.08 * Math.sin(((f - base - 16) / 8) * Math.PI) : 1;
    const chShut = shake(f, wSv + 10, 12, 5);
    const det = fl + 6;
    const detached = f >= det && back < 1;
    const a0 = 72 * gravity(6 / 16);
    const startP = rotP([STX, SEAT], PIV, a0);
    const landT = prog(f, det, 14, gravity);
    let chP: P2 = arcPt(landT, startP[0], startP[1], 1462, 850, 50);
    let chR = lerp(a0, 14, landT);
    if (back > 0) {
      const home = rotP([STX, SEAT], PIV, ang);
      chP = [lerp(1462, home[0], back), lerp(850, home[1], back) - 60 * Math.sin(Math.PI * back)];
      chR = lerp(14, ang, back);
    }
    // scattered cards
    const scT = prog(f, det + 4, 14, gravity) * (1 - back);
    // price tag (b03)
    const tagIn = vis(f, pr, a, 8);
    const tagDrop = f < pr + 12 ? -90 * (1 - prog(f, pr, 12, gravity)) : 0;
    const tagSw = osc(f, 1.6, 3);
    const scrib = prog(f, pr + 14, 10);
    // zombies (b04.ddos)
    const zOp = vis(f, dd, sw, 8);
    // saw
    const sawOp = vis(f, sw, fl + 4, 6);
    const sawX = sawing ? 24 * Math.sin(((f - sw - 6) / 12) * 2 * Math.PI) : 0;
    return (
      <>
        {/* devices of part 6 */}
        {devOut < 1 && f >= db - 12 && (
          <>
            <Laptop x={dev[0][0]} y={dev[0][1]} w={170 * (1 - 0.4 * devOut)} sc={pop(f, db - 12)} op={1 - devOut} lines={1} />
            <Ic n="phone" x={dev[1][0]} y={dev[1][1] + osc(f, 1.4, 2)} s={140 * (1 - 0.4 * devOut)} sc={pop(f, db - 6)} op={1 - devOut} />
            <Ic n="server" x={dev[2][0]} y={dev[2][1] + osc(f, 1.6, 2, 1)} s={140 * (1 - 0.4 * devOut)} sc={pop(f, db)} op={1 - devOut} />
            {devOut < 0.5 && dev.map(([x, y], k) => <Ok key={k} f={f} a={db + 8 + k * 6} x={x + 62} y={y - 58} s={50} />)}
          </>
        )}
        <BigText f={f} at={ask + 4} x={960} y={560 + osc(f, 0.8, 4)} text="?" size={130} color={COL.coral} out={base - 4} rot={osc(f, 0.9, 7)} />
        {/* data cards jump out of the chest */}
        {f >= base && f < st + 10 &&
          ([[wN, 'user', 760, 560], [wA, 'building', 960, 505], [wK, 'card', 1160, 560]] as [number, string, number, number][]).map(([t0, n, x, y], k) => {
            const up = prog(f, t0, 12), dn = prog(f, st - 6, 12, gravity);
            if (up <= 0) return null;
            const p = arcPt(up, 960, 760, x, y, 80);
            const q: P2 = [lerp(p[0], 960, dn), lerp(p[1], 760, dn)];
            return <DataCard key={k} x={q[0]} y={q[1] + osc(f, 1.2, 3, k)} n={n} sc={0.4 + 0.6 * up} op={1 - dn} rot={(k - 1) * 6} />;
          })}
        <Chip f={f} a={base + 14} out={st} x={960} y={372} en="Customer database" ru="база клиентов" w={360} />
        {/* stool + chest */}
        <Grp dx={bump + quake} op={1}>
          <Grp rot={ang + wob} ox={ang !== 0 ? PIV[0] : STX} oy={STB}>
            {f >= st && (
              <Grp dy={(1 - rise) * 90} op={clamp01((f - st) / 6)}>
                <StoolArt glow={glow} crM={crM} crR={crR} cut={cut} />
              </Grp>
            )}
            {f >= base + 4 && !detached && <Pc src={L('chest_cards')} x={STX} y={lerp(850, SEAT, lift) + chDrop} h={chH * chSq} w={wOf(L('chest_cards'), chH)} bottom rot={chShut * 0.6} />}
          </Grp>
          {cut && <Img src={staticFile(L('stool') + '.png')} style={{position: 'absolute', left: STX - STW / 2, top: STB - STH, width: STW, height: STH, clipPath: CUT_B}} />}
          {detached && <Pc src={L('chest_cards')} x={chP[0]} y={chP[1]} h={CHH} bottom rot={chR} />}
          {scT > 0 && SCAT.map(([x, y], k) => {
            const p = arcPt(scT, chP[0], chP[1] - 60, x, y, 70 + k * 15);
            return <DataCard key={k} x={p[0]} y={p[1]} n={['user', 'card', 'building', 'card'][k]} w={58} h={40} rot={lerp(0, (k % 2 ? 1 : -1) * 70, scT)} op={clamp01(scT * 3)} />;
          })}
        </Grp>
        {/* sawdust */}
        {sawing && (
          <Svg>
            {[0, 1, 2, 3, 4, 5].map((k) => {
              const t = (((f - sw) / 14 + k / 6) % 1 + 1) % 1;
              return <circle key={k} cx={1080 + (rnd(k) - 0.5) * 40 + t * 10} cy={808 + t * 40} r={4} fill="#E9B26A" stroke={NAVY} strokeWidth={1.5} opacity={1 - t} />;
            })}
          </Svg>
        )}
        {sawOp > 0 && <Pc src={L('saw')} x={1150 + sawX} y={792} h={70} flip op={sawOp} sc={pop(f, sw, 200, 13)} />}
        {/* Olga sees the data, the hacker does not */}
        {f >= only && <Pc src={K('olga')} x={1248} y={850} h={230} bottom op={vis(f, only, i, 8)} />}
        {f >= only + 4 && f < i + 8 && (
          <Svg op={outF(f, i, 8)}>
            <path d={qPath(1050, 470, 1160, 430, 1238, 588, prog(f, only + 4, 10))} stroke={COL.green} strokeWidth={6} strokeDasharray="14 10" strokeDashoffset={-f * 0.8} fill="none" strokeLinecap="round" />
          </Svg>
        )}
        <Ok f={f} a={only + 14} x={1252} y={562} s={56} out={i} />
        {f >= only + 22 && <Pc src={K('hacker')} x={1448} y={850} h={230} bottom op={vis(f, only + 22, a, 8)} rot={f < i ? -5 * prog(f, only + 22, 12) : 0} />}
        <No f={f} a={wSv + 8} x={1448} y={556} s={66} out={i} />
        {/* the price tag on its string */}
        {tagIn > 0 && (
          <Grp op={tagIn} dy={tagDrop}>
            <Svg>
              <path d={`M 1040 500 Q 1090 ${470 + tagSw} 1128 ${462 + tagSw}`} stroke={NAVY} strokeWidth={3} fill="none" />
            </Svg>
            <div style={{position: 'absolute', left: 1128, top: 418 + tagSw, width: 176, height: 88, transform: `rotate(${-6 + tagSw}deg)`, transformOrigin: '0% 50%', background: '#FFF6D8', border: `4px solid ${NAVY}`, borderRadius: '14px 22px 22px 14px', boxSizing: 'border-box', fontFamily: FONT}}>
              <div style={{position: 'absolute', left: 8, top: 31, width: 14, height: 14, borderRadius: 7, border: `3px solid ${NAVY}`, background: '#fff'}} />
              <Img src={staticFile(K('donut') + '.png')} style={{position: 'absolute', left: 28, top: 16, width: 50, height: 50}} />
              <div style={{position: 'absolute', left: 84, top: 12, fontSize: 44, fontWeight: 900, color: NAVY}}>120</div>
              {scrib > 0 && (
                <svg width={90} height={60} style={{position: 'absolute', left: 82, top: 14, overflow: 'visible'}}>
                  <path d={crack(0, 30, 86, 26, scrib, 21, 16, 9)} stroke={COL.red} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>
            {f >= pr + 24 && <div style={{position: 'absolute', left: 1268, top: 352 + tagSw, transform: `scale(${pop(f, pr + 24)})`, fontFamily: FONT, fontSize: 52, fontWeight: 900, color: COL.red}}>0</div>}
          </Grp>
        )}
        {f >= pr + 8 && f < a + 8 && (
          <Svg op={vis(f, pr + 8, a, 8)}>
            <path d={qPath(1408, 720, 1330, 600, 1262, 520, prog(f, pr + 8, 10))} stroke={COL.red} strokeWidth={5} strokeDasharray="10 9" strokeDashoffset={-f * 0.9} fill="none" strokeLinecap="round" />
          </Svg>
        )}
        {/* DDoS zombies */}
        {zOp > 0 &&
          [1190, 1290, 1390, 1490].map((x, k) => {
            const t0 = dd + k * 5;
            if (f < t0) return null;
            const up = soft(f, t0, 140);
            const walk = 50 * (1 - prog(f, t0 + 6, 20));
            return <Pc key={k} src="lp01/zombie_pc" x={x + walk + osc(f, 0.7, 3, k)} y={850 + (1 - up) * 60} h={100} bottom op={Math.min(zOp, clamp01((f - t0) / 5))} rot={osc(f, 0.5, 5, k * 1.3)} />;
          })}
        {/* legend chips */}
        <Chip f={f} a={c + 6} x={560} y={330} w={320} dot={COL.blue} en="Confidentiality" ru="видят только свои" op={dim} g={pulse(f, cia + 8, 2, 14)} gc={COL.blue} />
        <Chip f={f} a={i + 6} x={560} y={420} w={320} dot={COL.yellow} en="Integrity" ru="верные, не испорчены" op={dim} g={pulse(f, cia + 12, 2, 14)} />
        <Chip f={f} a={a + 6} x={560} y={510} w={320} dot={COL.green} en="Availability" ru="есть, когда нужны" op={dim} g={pulse(f, cia + 16, 2, 14)} gc={COL.green} />
        {/* all three together */}
        {f >= cia + 12 && (
          <div style={{position: 'absolute', left: 1365, top: 470, transform: `translate(-50%,-50%) scale(${pop(f, cia + 12, 170, 12)})`, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 22, padding: '8px 26px 10px', fontFamily: FONT, textAlign: 'center', whiteSpace: 'nowrap', boxShadow: '0 6px 0 rgba(33,41,63,0.10)'}}>
            <div style={{fontSize: 52, fontWeight: 900, lineHeight: 1.05, letterSpacing: 1}}>
              <span style={{color: COL.blue}}>C</span>
              <span style={{color: '#E0A400'}}>I</span>
              <span style={{color: COL.green}}>A</span>
              <span style={{color: NAVY}}> triad</span>
            </div>
            <div style={{fontSize: 22, fontWeight: 600, color: GR, marginTop: 2}}>три главных принципа</div>
          </div>
        )}
        <TC f={f} a={c} out={i - 6} term="Confidentiality" def="Prevents the disclosure of information to unauthorized people, resources or processes." hl={['disclosure', 'unauthorized']} ru="конфиденциальность: данные видят только свои" />
        <TC f={f} a={i} out={a - 6} term="Integrity" def="The accuracy, consistency and trustworthiness of data." hl={['accuracy, consistency and trustworthiness']} ru="целостность: данные верные, не испорчены" />
        <TC f={f} a={a} out={cia - 4} term="Availability" def="Information is accessible by authorized users when needed." hl={['accessible by authorized users when needed']} ru="доступность: данные есть, когда нужны" />
      </>
    );
  },
  bot: (f) => {
    const db = C('b01.db'), ask = C('b01.ask'), base = C('b01.base'), st = C('b02.stool'), c = C('b02.c'), only = C('b02.only'), i = C('b03.i'), pr = C('b03.price'), a = C('b04.a'), dd = C('b04.ddos'), fl = C('b05.fall'), cia = C('b05.cia');
    return B({
      pose: ps(f, [[0, 'explain'], [ask, 'think'], [base, 'point'], [st, 'explain'], [c, 'point'], [only + 10, 'explain'], [i, 'point'], [pr + 30, 'explain'], [a, 'point'], [dd + 30, 'explain'], [fl, 'think'], [cia, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [db, 'happy'], [ask, 'think'], [base, 'neutral'], [pr, 'worried'], [a, 'neutral'], [dd, 'worried'], [fl, 'surprised'], [cia, 'happy']]),
      gaze: gz(f, [[0, [960, 600]], [base, [960, 720]], [st, [960, 650]], [c, [850, 740]], [only, [1250, 700]], [i, [960, 740]], [pr, [1200, 480]], [a, [1080, 740]], [dd, [1300, 790]], [fl, [1250, 720]], [cia + 12, [1360, 470]]]),
    });
  },
  stu: (f) => {
    const ask = C('b01.ask'), st = C('b02.stool'), only = C('b02.only'), pr = C('b03.price'), a = C('b04.a'), dd = C('b04.ddos'), fl = C('b05.fall'), cia = C('b05.cia');
    return S({
      pose: ps(f, [[0, 'idle'], [ask, 'think'], [st, 'idle'], [only, 'thumb'], [only + 50, 'idle'], [pr, 'shrug'], [a, 'idle'], [fl, 'panic'], [cia + 6, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [ask, 'think'], [st, 'neutral'], [only, 'happy'], [pr, 'worried'], [a, 'neutral'], [dd, 'surprised'], [fl, 'worried'], [cia + 6, 'happy']]),
      gaze: gz(f, [[0, [960, 600]], [st, [960, 650]], [only, [1250, 700]], [pr, [1200, 480]], [dd, [1300, 790]], [fl, [1250, 720]], [cia + 12, [1360, 470]]]),
      jump: hop(f, cia + 8, 14, 26) + hop(f, fl + 2, 10, 16),
    });
  },
};

/* ================================================================== 2 · guard: C ≠ I, tokenization, hashing */
function Eye({x, y, w, look = 0, op = 1, sc = 1}: {x: number; y: number; w: number; look?: number; op?: number; sc?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  const h = w * 0.62;
  return (
    <svg width={w} height={h} viewBox="-50 -31 100 62" style={{position: 'absolute', left: x - w / 2, top: y - h / 2, overflow: 'visible', opacity: op, transform: `scale(${sc})`}}>
      <path d="M -46 0 Q 0 -40 46 0 Q 0 40 -46 0 Z" fill="#fff" stroke={NAVY} strokeWidth={4.5} strokeLinejoin="round" />
      <circle cx={look * 14} cy={0} r={15} fill={COL.blue} stroke={NAVY} strokeWidth={3.5} />
      <circle cx={look * 14} cy={0} r={6.5} fill={NAVY} />
      <circle cx={look * 14 - 5} cy={-5} r={3.5} fill="#fff" />
    </svg>
  );
}
/** document page with optional price; border colour can flash */
function PriceDoc({x, y, w = 190, h = 240, op = 1, sc = 1, price = '120', border = NAVY, scrib = 0, newPrice = 0}: {x: number; y: number; w?: number; h?: number; op?: number; sc?: number; price?: string; border?: string; scrib?: number; newPrice?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: op, transform: `scale(${sc})`, background: '#fff', border: `4px solid ${border}`, borderRadius: 14, boxSizing: 'border-box', fontFamily: FONT, textAlign: 'center', boxShadow: border === NAVY ? '0 6px 0 rgba(33,41,63,0.10)' : `0 0 0 6px ${border}55`}}>
      <Img src={staticFile(K('donut') + '.png')} style={{position: 'absolute', left: w / 2 - 38, top: 14, width: 76, height: 76}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 96, fontSize: 26, fontWeight: 800, color: NAVY}}>Price</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 126, fontSize: 20, fontWeight: 600, color: GR}}>цена</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 158, fontSize: 48, fontWeight: 900, color: NAVY}}>{price}</div>
      {scrib > 0 && (
        <svg width={w} height={h} style={{position: 'absolute', left: -4, top: -4, overflow: 'visible'}}>
          <path d={crack(w / 2 - 50, 192, w / 2 + 50, 186, scrib, 33, 14, 9)} stroke={COL.red} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {newPrice > 0 && <div style={{position: 'absolute', right: 6, top: 150, fontSize: 46, fontWeight: 900, color: COL.red, transform: `scale(${newPrice})`}}>0</div>}
    </div>
  );
}
function Finger({x, y, s = 120, col = COL.blue, seed = 0, op = 1, sq = 1}: {x: number; y: number; s?: number; col?: string; seed?: number; op?: number; sq?: number}) {
  if (op <= 0) return null;
  const arcs: string[] = [];
  for (let i = 0; i < 6; i++) {
    const r = 7 + i * 7.2;
    const gap = 0.6 + rnd(seed * 11 + i) * 1.5;
    const st = -Math.PI / 2 + (rnd(seed * 23 + i * 3) - 0.5) * 2.4 + gap / 2;
    const en = st + 2 * Math.PI - gap;
    const p0 = [r * Math.cos(st), r * 1.28 * Math.sin(st)], p1 = [r * Math.cos(en), r * 1.28 * Math.sin(en)];
    arcs.push(`M ${p0[0].toFixed(1)} ${p0[1].toFixed(1)} A ${r} ${r * 1.28} 0 1 1 ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`);
  }
  return (
    <svg width={s} height={s * 1.2} viewBox="-50 -60 100 120" style={{position: 'absolute', left: x - s / 2, top: y - s * 0.6, overflow: 'visible', opacity: op, transform: `scale(${1 / sq}, ${sq})`, transformOrigin: '50% 100%'}}>
      <ellipse cx={0} cy={0} rx={48} ry={58} fill="#fff" stroke={NAVY} strokeWidth={3.5} />
      {arcs.map((d, i) => <path key={i} d={d} stroke={col} strokeWidth={4.2} fill="none" strokeLinecap="round" />)}
    </svg>
  );
}
function Token({x, y, s = 74, rot = 0, op = 1, sc = 1, grey = 0}: {x: number; y: number; s?: number; rot?: number; op?: number; sc?: number; grey?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  return (
    <svg width={s} height={s * 1.1} viewBox="-40 -44 80 88" style={{position: 'absolute', left: x - s / 2, top: y - s * 0.55, overflow: 'visible', opacity: op, transform: `rotate(${rot}deg) scale(${sc})`, filter: grey > 0 ? `grayscale(${grey}) brightness(${1 - 0.15 * grey})` : undefined}}>
      <circle cx={0} cy={4} r={36} fill="#E2A93B" stroke={NAVY} strokeWidth={4} />
      <circle cx={0} cy={4} r={28} fill="none" stroke="#B9801E" strokeWidth={3} />
      <circle cx={0} cy={-22} r={6} fill="#fff" stroke={NAVY} strokeWidth={3} />
      <path d="M -22 -10 Q -14 -22 0 -24" stroke="#FFE7A8" strokeWidth={4} fill="none" strokeLinecap="round" />
      <text x={0} y={20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={NAVY}>17</text>
    </svg>
  );
}
const CARDNUM = '4276 1234 5678 9012', SCRAM = '#k9! Q@x$ 7&%Z ?r2*';
const CLX = 700, CLB = 840, CLH = 300;
const guard: SceneDef = {
  id: 'guard',
  tint: ['#F3EFFC', '#E0D8F5'],
  Stage: ({f}) => {
    const s0 = ss('guard'), gs = C('s01.guess'), no = C('b06.no'), fx = C('b06.fix'), enc = C('b07.enc'), tok = C('b07.tok'), clk = C('b08.cloak'), out = C('b08.out'), hs = C('b09.hash'), chg = C('b09.chg');
    const tc1 = Math.max(gs, s0 + 66);
    const wV = Math.max(tok + 8, wd('b07', 'вместо')), wJ = Math.max(wV + 30, wd('b07', 'жетон'));
    // part 1
    const p1 = outF(f, enc, 10);
    const eyT = prog(f, no, 16);
    const eP = arcPt(eyT, 1385, 382, 700, 500, 110);
    const eW = lerp(64, 240, eyT);
    const scr = prog(f, fx + 10, 12);
    const penT = prog(f, fx + 6, 16);
    // part 2
    const encOut = prog(f, tok, 10);
    const lockT = prog(f, enc + 4, 10, gravity);
    const clRise = soft(f, tok + 4, 120);
    const p2 = outF(f, hs, 10);
    const cardFly = prog(f, wV, 14);
    const cP = arcPt(cardFly, 1000, 620, 820, 650, 90);
    const tokT = prog(f, wJ, 16);
    const tP0 = arcPt(tokT, 790, 668, 1000, 620, 80);
    const tokHand = prog(f, out + 8, 14);
    const tDrop = prog(f, out + 52, 12, gravity);
    let tP: P2 = tokHand > 0 ? arcPt(tokHand, 1000, 620, 1262, 706, 70) : tP0;
    if (tDrop > 0) tP = [1262 - 75 * tDrop, lerp(706, 818, tDrop)];
    const tokRot = tokT < 1 ? 720 * tokT : tokHand > 0 && tokHand < 1 ? 360 * tokHand : tDrop > 0 ? 200 * tDrop : osc(f, 1.4, 6);
    const hOp = vis(f, out + 2, hs, 8);
    const shrug = f >= out + 36 && f < out + 60 ? 6 * Math.sin(((f - out - 36) / 24) * 2 * Math.PI) : 0;
    // part 3
    const bT = prog(f, hs + 26, 16);
    const bx = lerp(640, 1220, bT);
    const flash = pulse(f, chg + 22, 2, 10);
    return (
      <>
        {/* part 1: the student's guess, eye vs spoiled page */}
        <Thought f={f} a={gs + 4} out={no + 6} x={1420} y={382} w={220} h={130} tx={1652} ty={470}>
          <div style={{position: 'absolute', left: 1440, top: 344, fontFamily: FONT, fontSize: 64, fontWeight: 900, color: COL.coral}}>?</div>
        </Thought>
        {f >= gs + 4 && p1 > 0 && <Eye x={eP[0]} y={eP[1] + (eyT >= 1 ? osc(f, 1.5, 3) : 0)} w={eW} look={eyT >= 1 ? Math.sin((f - no) / 16) : 0} op={p1} sc={eyT > 0 ? 1 : pop(f, gs + 8)} />}
        <Chip f={f} a={no + 14} out={enc} x={700} y={690} w={360} en="Confidentiality" ru="чужой не увидел" dot={COL.blue} />
        {f >= fx && p1 > 0 && (
          <div style={{position: 'absolute', left: 1080, top: 380, width: 200, height: 250, opacity: p1, transform: `scale(${pop(f, fx)})`, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 12, boxSizing: 'border-box', boxShadow: '0 6px 0 rgba(33,41,63,0.10)'}}>
            {[0, 1, 2, 3].map((k) => <div key={k} style={{position: 'absolute', left: 22, top: 36 + k * 48, width: k === 3 ? 90 : 150, height: 14, borderRadius: 7, background: '#B9C2D3'}} />)}
            <svg width={200} height={250} style={{position: 'absolute', left: -4, top: -4, overflow: 'visible'}}>
              {scr > 0 && <path d={crack(22, 92, 176, 88, scr, 5, 14, 11)} stroke={COL.red} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            </svg>
          </div>
        )}
        {f >= fx + 6 && f < fx + 30 && p1 > 0 && (
          <Svg op={1 - prog(f, fx + 24, 6)}>
            <g transform={`translate(${1102 + 156 * penT} ${470}) rotate(35)`}>
              <rect x={-7} y={-62} width={14} height={56} rx={4} fill={COL.red} stroke={NAVY} strokeWidth={3} />
              <path d="M -7 -6 L 0 8 L 7 -6 Z" fill="#FFE0B8" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
            </g>
          </Svg>
        )}
        <Chip f={f} a={fx + 14} out={enc} x={1180} y={690} w={340} en="Integrity" ru="ничего не испортили" dot={COL.yellow} />
        {/* part 2a: encryption row */}
        {f >= enc && encOut < 1 && (
          <Grp op={1 - encOut} dy={-20 * encOut}>
            <div style={{position: 'absolute', left: 420, top: 450, width: 450, height: 100, transform: `scale(${pop(f, enc)})`, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Menlo, "DejaVu Sans Mono", monospace', fontSize: 34, fontWeight: 800, color: NAVY, whiteSpace: 'pre'}}>
              {CARDNUM.split('').map((ch, k) => (f >= enc + 14 + k * 0.7 ? <span key={k} style={{color: COL.purple}}>{SCRAM[k]}</span> : <span key={k}>{ch}</span>))}
            </div>
            <Ic n="lock" x={970} y={500 - 60 * (1 - lockT)} s={140} op={clamp01((f - enc - 4) / 4)} />
            <Burst f={f} at={enc + 14} x={970} y={500} r={85} color={COL.purple} />
            <Chip f={f} a={enc + 16} x={1250} y={500} w={300} en="Encryption" ru="шифрование" />
          </Grp>
        )}
        {/* part 2b: the cloakroom */}
        <Cam7 f={f} k={[[clk, 1.15], [out, 1]]} ox={720} oy={660}>
          {f >= tok + 4 && p2 > 0 && <Pc src={L('cloakroom')} x={CLX} y={CLB + (1 - clRise) * 70} h={CLH} bottom op={Math.min(p2, clamp01((f - tok - 4) / 6))} />}
          {f >= tok + 10 && p2 > 0 && (cardFly < 1 ? <Ic n="card" x={cP[0]} y={cP[1]} s={lerp(110, 62, cardFly)} sc={pop(f, tok + 10)} op={p2} rot={cardFly * 10} /> : (
            <Grp op={p2} rot={osc(f, 1.3, 4)} ox={820} oy={622}>
              <Svg>
                <line x1={820} y1={622} x2={820} y2={632} stroke={NAVY} strokeWidth={3} />
              </Svg>
              <Ic n="card" x={820} y={652} s={62} />
              <div style={{position: 'absolute', left: 838, top: 664, width: 36, height: 24, borderRadius: 6, background: '#E2A93B', border: `3px solid ${NAVY}`, fontFamily: FONT, fontSize: 15, fontWeight: 900, color: NAVY, textAlign: 'center', lineHeight: '19px', boxShadow: `0 0 ${16 * pulse(f, clk + 6, 3, 12)}px ${COL.yellow}`}}>17</div>
            </Grp>
          ))}
          {f >= wJ && p2 > 0 && <Token x={tP[0]} y={tP[1] + (tokT >= 1 && tokHand <= 0 ? osc(f, 1.2, 4) : 0)} rot={tokRot} sc={pop(f, wJ)} op={p2} grey={prog(f, out + 30, 10)} />}
          {f >= clk && f < clk + 20 && <Burst f={f} at={clk + 4} x={1000} y={620} r={70} />}
        </Cam7>
        {f >= out && hOp > 0 && <Pc src={K('hacker')} x={1300} y={840} h={260} bottom op={hOp} rot={shrug} />}
        <BigText f={f} at={out + 26} x={1300} y={522 + osc(f, 0.8, 3)} text="?" size={80} color={COL.coral} out={hs} />
        <Chip f={f} a={Math.max(tok + 20, wJ + 10)} out={out} x={1230} y={470} w={360} en="Tokenization" ru="жетон вместо номера" />
        {/* part 3: fingerprints */}
        {f >= hs + 4 && (
          <>
            <PriceDoc x={640} y={470} sc={1.17 * pop(f, hs + 4)} />
            <Finger x={640} y={730} s={150} col={COL.blue} seed={1} sq={f < hs + 22 ? 1 + 0.25 * Math.sin(((f - hs - 14) / 8) * Math.PI) * (f >= hs + 14 ? 1 : 0) : 1} op={clamp01((f - hs - 14) / 3)} />
            {f >= hs + 26 && <PriceDoc x={bx} y={470 + 75 * Math.sin(Math.PI * bT)} sc={1.17} price="120" border={flash > 0.05 ? COL.red : NAVY} scrib={prog(f, chg + 2, 10)} newPrice={pop(f, chg + 12)} />}
            {f >= hs + 44 && (f < chg + 16 ? <Finger x={1220} y={730} s={150} col={COL.blue} seed={1} op={clamp01((f - hs - 44) / 3)} /> : <Finger x={1220} y={730} s={150} col={COL.red} seed={4} sq={f < chg + 24 ? 1 + 0.25 * Math.sin(((f - chg - 16) / 8) * Math.PI) : 1} />)}
            <BigText f={f} at={hs + 52} x={930} y={725} text="=" size={110} color={COL.green} out={chg + 20} />
            <BigText f={f} at={chg + 22} x={930} y={725} text="≠" size={110} color={COL.red} />
            <Burst f={f} at={chg + 22} x={1220} y={470} r={140} color={COL.red} />
          </>
        )}
        <Chip f={f} a={hs + 10} x={930} y={330} w={300} en="Hashing" ru="отпечаток данных" />
        <TC f={f} a={tc1} out={tok - 6} term="Confidentiality ≠ Integrity" def="Confidentiality: nobody unauthorized sees it. Integrity: nobody spoiled it." hl={['nobody unauthorized sees', 'nobody spoiled']} ru="не увидели — конфиденциальность; не испортили — целостность" />
        <TC f={f} a={tok} out={hs - 6} term="Tokenization" def="Confidentiality without encryption: a random token replaces the original data." hl={['without encryption', 'random token']} ru="в базе вместо номера карты — жетон" />
        <TC f={f} a={hs} term="Integrity: methods" def="Hashing, data validation checks, data consistency checks, access controls." hl={['Hashing', 'access controls']} ru="отпечаток данных (подробно в части 11), проверка ввода, контроль доступа" />
      </>
    );
  },
  bot: (f) => {
    const gs = LS('s01'), no = C('b06.no'), fx = C('b06.fix'), enc = C('b07.enc'), tok = C('b07.tok'), clk = C('b08.cloak'), out = C('b08.out'), hs = C('b09.hash'), chg = C('b09.chg');
    return B({
      pose: ps(f, [[0, 'idle'], [no, 'explain'], [fx, 'point'], [enc, 'point'], [tok, 'point'], [clk, 'explain'], [out + 30, 'cheer'], [hs, 'explain'], [chg, 'point']]),
      emo: em(f, [[0, 'neutral'], [gs, 'think'], [no, 'neutral'], [clk, 'happy'], [hs, 'neutral'], [chg, 'surprised'], [chg + 40, 'neutral']]),
      gaze: gz(f, [[0, STU_EYE()], [no, [700, 520]], [fx, [1180, 520]], [enc, [960, 330]], [tok, [760, 660]], [clk, [1000, 620]], [out, [1300, 700]], [hs, [650, 560]], [chg, [1200, 600]]]),
    });
  },
  stu: (f) => {
    const gs = C('s01.guess'), no = C('b06.no'), tok = C('b07.tok'), out = C('b08.out'), chg = C('b09.chg');
    return S({
      pose: ps(f, [[0, 'idle'], [gs, 'hand'], [no, 'shrug'], [no + 50, 'idle'], [tok, 'think'], [out + 30, 'thumb'], [out + 80, 'idle'], [chg + 20, 'think']]),
      emo: em(f, [[0, 'neutral'], [gs, 'think'], [no, 'surprised'], [no + 50, 'neutral'], [out + 30, 'happy'], [chg, 'surprised']]),
      gaze: gz(f, [[0, BOT_EYE()], [no, [700, 520]], [tok, [760, 660]], [out, [1300, 700]], [C('b09.hash'), [925, 600]]]),
      jump: hop(f, out + 30, 14, 22),
    });
  },
};

/* ================================================================== 3 · bridge: single point of failure, N+1 */
const DK = {x0: 540, x1: 1260, y: 640, h: 40};
function DeckPart({x0, x1, rot, ox, oy}: {x0: number; x1: number; rot: number; ox: number; oy: number}) {
  const y = DK.y, n = Math.max(1, Math.round((x1 - x0) / 40));
  return (
    <g transform={`rotate(${rot} ${ox} ${oy})`}>
      <rect x={x0} y={y} width={x1 - x0} height={DK.h} fill="#C98A4B" stroke={NAVY} strokeWidth={4} />
      {Array.from({length: n - 1}).map((_, k) => <line key={k} x1={x0 + ((k + 1) * (x1 - x0)) / n} y1={y + 3} x2={x0 + ((k + 1) * (x1 - x0)) / n} y2={y + DK.h - 3} stroke="#8E5A2B" strokeWidth={3} />)}
      <rect x={x0} y={y + 4} width={x1 - x0} height={6} fill="#E2A96B" />
      <line x1={x0 + 6} y1={y - 32} x2={x1 - 6} y2={y - 32} stroke={NAVY} strokeWidth={9} strokeLinecap="round" />
      <line x1={x0 + 6} y1={y - 32} x2={x1 - 6} y2={y - 32} stroke="#E8B47A" strokeWidth={4} strokeLinecap="round" />
      {Array.from({length: n + 1}).map((_, k) => <line key={'p' + k} x1={x0 + 10 + (k * (x1 - x0 - 20)) / n} y1={y - 32} x2={x0 + 10 + (k * (x1 - x0 - 20)) / n} y2={y} stroke={NAVY} strokeWidth={5} />)}
    </g>
  );
}
const waves = (f: number, y: number, x0: number, x1: number, ph: number, amp = 6, wl = 90) => {
  let d = `M ${x0} ${y}`;
  for (let x = x0; x <= x1; x += 10) d += ` L ${x} ${(y + amp * Math.sin((x - f * 1.6 + ph) / (wl / (2 * Math.PI)))).toFixed(1)}`;
  return d;
};
const PL_H = 170, PL_W = 104, PL_B = 850;
const BRK_TOP = 'polygon(0 0, 100% 0, 100% 51%, 80% 56%, 60% 48%, 40% 57%, 20% 49%, 0 55%)';
const BRK_BOT = 'polygon(0 55%, 20% 49%, 40% 57%, 60% 48%, 80% 56%, 100% 51%, 100% 100%, 0 100%)';
const bridge: SceneDef = {
  id: 'bridge',
  tint: ['#EAF6FB', '#CDE8F3'],
  Stage: ({f}) => {
    const av = C('b10.avail'), br = C('b10.bridge'), ck = C('b10.crack'), fl = C('b10.fall'), sp = C('b11.spof'), all = C('b11.all'), li = C('b12.list'), mx = C('b12.max'), lg = C('s02.laugh'), spr = C('b13.spare'), n1 = C('b13.n1'), c2 = C('b13.crack2');
    const wS = Math.max(li, wd('b12', 'сервер')), wR = Math.max(wS + 6, wd('b12', 'роутер')), wP = Math.max(wR + 6, wd('b12', 'питание'));
    const rise = (k: number) => soft(f, av + k * 6, 130);
    // deck
    const dDrop = f < br + 10 ? -100 * (1 - prog(f, br, 10, gravity)) : 0;
    const rejoin = prog(f, spr + 4, 14);
    const fallA = 27 * prog(f, fl, 14, gravity) * (1 - rejoin);
    const tilt2 = f >= c2 + 16 ? 1 * prog(f, c2 + 16, 8) : 0;
    // single pillar
    const pRise = soft(f, br + 6, 140);
    const crk = prog(f, ck + 4, 10);
    const topFall = prog(f, fl, 18, gravity);
    const pillarGone = prog(f, spr, 10);
    const redK = pulse(f, sp + 4, 3, 14);
    // van
    const vIn = fadeIn(f, br + 12, 8);
    const drive1 = prog(f, Math.max(br + 30, ck - 26), 26);
    const roll = prog(f, fl + 2, 16);
    let vx = lerp(440, 470, prog(f, br + 12, 12));
    vx = lerp(vx, 700, drive1);
    vx = lerp(vx, 470, roll);
    const drive2 = prog(f, c2 + 22, 46);
    vx = lerp(vx, 1180, drive2);
    const vy = 640 + (drive1 > 0 && drive1 < 1 ? osc(f, 0.25, 1.5) : 0) + (drive2 > 0 && drive2 < 1 ? osc(f, 0.25, 1.5) : 0);
    const vRot = f >= fl + 2 && f < fl + 30 ? 4 * Math.sin(((f - fl - 2) / 28) * 3 * Math.PI) * (1 - prog(f, fl + 2, 28)) : 0;
    const honk = shake(f, all + 10, 16, 6);
    // shop greys out
    const grey = prog(f, fl + 6, 12) * (1 - prog(f, spr, 12));
    const deep = prog(f, all, 12) * (1 - prog(f, spr, 12));
    const quake = shake(f, fl + 8, 10, 8);
    // three pillars
    const PX = [720, 900, 1080];
    const lc = prog(f, c2, 10);
    const lGone = prog(f, c2 + 14, 16, gravity);
    const listOut = prog(f, spr, 10);
    return (
      <>
        <Grp dx={quake}>
          <Svg>
            {/* river (back) */}
            <g opacity={clamp01(rise(0) * 1.5)} transform={`translate(0 ${(1 - rise(0)) * 60})`}>
              <rect x={380} y={760} width={1180} height={90} rx={10} fill="#7CC4EF" stroke={NAVY} strokeWidth={4} />
              <path d={waves(f, 786, 400, 1540, 0)} stroke="#fff" strokeWidth={4} fill="none" opacity={0.8} />
              <path d={waves(f, 818, 400, 1540, 60, 5, 120)} stroke="#fff" strokeWidth={3} fill="none" opacity={0.55} />
            </g>
            {/* banks */}
            <g opacity={clamp01(rise(1) * 1.5)} transform={`translate(0 ${(1 - rise(1)) * 60})`}>
              <path d="M 380 640 L 560 640 L 560 850 L 380 850 Z" fill="#C79A6B" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
              <path d="M 380 640 L 560 640 L 560 656 L 380 656 Z" fill={COL.green} stroke={NAVY} strokeWidth={4} />
              <path d="M 1240 640 L 1560 640 L 1560 850 L 1240 850 Z" fill="#C79A6B" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
              <path d="M 1240 640 L 1560 640 L 1560 656 L 1240 656 Z" fill={COL.green} stroke={NAVY} strokeWidth={4} />
            </g>
          </Svg>
          {f >= av + 12 && <Pc src={K('shop')} x={1400} y={640 + (1 - rise(2)) * 50} h={220} bottom op={clamp01(rise(2) * 1.5)} filter={grey > 0.01 ? `grayscale(${grey}) brightness(${1 - 0.12 * grey - 0.13 * deep})` : undefined} />}
          {/* single pillar: whole, then broken */}
          {f >= br + 6 && pillarGone < 1 && (f < fl ? (
            <Pc src={L('pillar')} x={900} y={PL_B + (1 - pRise) * 120} h={PL_H} w={PL_W} bottom op={clamp01((f - br - 6) / 5)} clip={`inset(0 0 ${Math.max(0, (1 - pRise) * 120)}px 0)`} />
          ) : (
            <>
              <Pc src={L('pillar')} x={900} y={PL_B} h={PL_H} w={PL_W} bottom clip={BRK_BOT} op={1 - pillarGone} filter={glowF(COL.red, redK)} />
              <Pc src={L('pillar')} x={900 + 60 * topFall} y={PL_B + 40 * topFall} h={PL_H} w={PL_W} bottom clip={BRK_TOP} rot={70 * topFall} ox="100% 55%" op={(1 - topFall) * (1 - pillarGone)} filter={glowF(COL.red, redK)} />
            </>
          ))}
          {/* three pillars */}
          {f >= spr + 8 &&
            PX.map((x, k) => {
              const up = soft(f, spr + 8 + k * 4, 140);
              const gone = k === 0 ? lGone : 0;
              return <Pc key={k} src={L('pillar')} x={x} y={PL_B + (1 - up) * 120 + 110 * gone} h={PL_H} w={PL_W} bottom clip={`inset(0 0 ${Math.max(0, (1 - up) * 120 + 110 * gone)}px 0)`} op={clamp01((f - spr - 8 - k * 4) / 5) * (1 - gone)} filter={k === 1 && f >= n1 ? glowF(COL.green, 0.55 + 0.25 * Math.sin((f - n1) / 6)) : undefined} />;
            })}
          <Svg>
            {f >= ck + 4 && pillarGone < 1 && <path d={crack(898, 690, 904, 840, crk, 2, 10, 8)} stroke={NAVY} strokeWidth={5} fill="none" strokeLinejoin="round" opacity={f < fl ? 1 : 0} />}
            {f >= c2 && lGone < 1 && <path d={crack(718, 690, 724, 840, lc, 6, 10, 8)} stroke={NAVY} strokeWidth={5} fill="none" strokeLinejoin="round" opacity={1 - lGone} />}
            {/* stone chips / debris */}
            {[0, 1, 2, 3].map((k) => {
              const t0 = k < 2 ? ck + 8 + k * 4 : c2 + 12 + k * 3;
              const t = prog(f, t0, 14, gravity);
              if (t <= 0 || t >= 1) return null;
              const x0 = k < 2 ? 900 : 720;
              return <rect key={k} x={x0 + (rnd(k) - 0.5) * 50} y={lerp(720, 800, t)} width={14} height={11} rx={3} fill="#A9B1C2" stroke={NAVY} strokeWidth={2.5} opacity={1 - t * 0.6} />;
            })}
            {/* deck: two halves */}
            {f >= br && (
              <g opacity={clamp01((f - br) / 5)} transform={`translate(0 ${dDrop})`}>
                <g transform={tilt2 ? `rotate(${tilt2} 1260 660)` : undefined}>
                  <DeckPart x0={DK.x0} x1={900} rot={fallA} ox={560} oy={660} />
                  <DeckPart x0={900} x1={DK.x1} rot={-fallA} ox={1240} oy={660} />
                </g>
              </g>
            )}
            {/* splashes */}
            {[fl + 10, c2 + 22].map((t0, k) => {
              const t = prog(f, t0, 16);
              if (t <= 0 || t >= 1) return null;
              const x = k ? 720 : 960;
              return [0, 1, 2, 3, 4].map((j) => <circle key={k * 10 + j} cx={x + (j - 2) * 22 * (0.5 + t)} cy={770 - 60 * Math.sin(Math.PI * t) * (1 - Math.abs(j - 2) * 0.25)} r={7} fill="#BFE6FF" stroke={NAVY} strokeWidth={2.5} opacity={1 - t} />);
            })}
            {/* river (front, translucent) */}
            <g opacity={clamp01(rise(0) * 1.5) * 0.45} transform={`translate(0 ${(1 - rise(0)) * 60})`}>
              <rect x={562} y={790} width={676} height={58} fill="#7CC4EF" />
            </g>
          </Svg>
          {f >= br + 12 && <Pc src={L('van')} x={vx + honk} y={vy} h={110} bottom op={vIn} rot={vRot} />}
          <StampX f={f} at={fl + 10} x={1400} y={560} size={90} out={spr} />
          <Ok f={f} a={c2 + 70} x={1180} y={470} s={60} />
        </Grp>
        {/* single points of failure row */}
        {listOut < 1 && (
          <Grp op={1 - listOut}>
            {([[wS, 'server', 560], [wR, 'routerRed', 760], [wP, 'plug', 960]] as [number, string, number][]).map(([t0, n, x], k) => (f >= t0 ? <Ic key={k} n={n} x={x} y={330 + osc(f, 1.4, 2, k)} s={110} sc={pop(f, t0)} /> : null))}
            {f >= mx && <Pc src={K('max')} x={1170} y={410} h={160} bottom sc={pop(f, mx)} rot={f >= lg && f < lg + 24 ? -4 * Math.sin(((f - lg) / 24) * 2 * Math.PI) : 0} />}
            {f >= mx + 6 && <Pc src={PO('l12_3')} x={1206} y={372} h={44} rot={-20 + osc(f, 1, 6)} sc={pop(f, mx + 6)} filter={glowF(COL.yellow, pulse(f, mx + 10, 2, 12))} />}
            <Svg>
              {([[wS, 560, 66], [wR, 760, 66], [wP, 960, 66], [mx, 1170, 92]] as [number, number, number][]).map(([t0, x, r], k) =>
                f >= t0 + 4 ? <circle key={k} cx={x} cy={330} r={r * pop(f, t0 + 4)} fill="none" stroke={COL.red} strokeWidth={4 + 2.5 * Math.abs(Math.sin((f - t0) / 9))} strokeDasharray="12 8" opacity={0.9} /> : null,
              )}
            </Svg>
          </Grp>
        )}
        <Chip f={f} a={sp + 6} out={spr} x={900} y={500} w={400} en="Single point of failure" ru="единая точка отказа" g={pulse(f, all, 2, 14)} gc={COL.red} />
        <Chip f={f} a={spr + 16} x={900} y={400} w={280} en="Redundancy" ru="запас" dot={COL.green} />
        {f >= n1 && (
          <div style={{position: 'absolute', left: 872, top: 512 + hop(f, n1 + 10, 14, 16), width: 56, height: 56, borderRadius: 28, background: COL.green, border: `4px solid ${NAVY}`, boxSizing: 'border-box', transform: `scale(${pop(f, n1, 220, 11)})`, fontFamily: FONT, fontSize: 25, fontWeight: 900, color: '#fff', textAlign: 'center', lineHeight: '48px'}}>+1</div>
        )}
        <TC f={f} a={av} out={sp - 6} term="Availability: how" def="Equipment maintenance, updates and patches, backup testing, activity monitoring." hl={['maintenance', 'updates and patches', 'backup', 'monitoring']} ru="обслуживание, заплатки, проверка копий, наблюдение" />
        <TC f={f} a={sp} out={n1 - 6} term="Single point of failure" def="Any part whose failure means complete failure of the entire system." hl={['complete failure of the entire system']} ru="сломалась одна деталь — встало всё" />
        <TC f={f} a={n1} term="N+1 redundancy" def="Components (N) need to have at least one backup component (+1)." hl={['one backup', '(+1)']} ru="на одну больше, чем нужно: например, запасной роутер" />
      </>
    );
  },
  bot: (f) => {
    const av = C('b10.avail'), ck = C('b10.crack'), fl = C('b10.fall'), sp = C('b11.spof'), li = C('b12.list'), mx = C('b12.max'), s2 = LS('s02'), n1 = C('b13.n1'), c2 = C('b13.crack2');
    return B({
      pose: ps(f, [[0, 'explain'], [ck - 10, 'point'], [fl + 20, 'explain'], [li, 'point'], [s2, 'idle'], [n1, 'point'], [c2 + 50, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [fl, 'surprised'], [sp, 'neutral'], [mx, 'happy'], [n1, 'neutral'], [c2 + 50, 'happy']]),
      gaze: gz(f, [[0, [960, 720]], [ck, [900, 760]], [fl, [960, 720]], [li, [760, 330]], [mx, [1170, 330]], [s2, STU_EYE()], [n1, [900, 600]], [c2, [720, 760]], [c2 + 30, [1100, 600]]]),
    });
  },
  stu: (f) => {
    const fl = C('b10.fall'), sp = C('b11.spof'), mx = C('b12.max'), lg = C('s02.laugh'), spr = C('b13.spare'), c2 = C('b13.crack2');
    return S({
      pose: ps(f, [[0, 'idle'], [fl, 'panic'], [sp, 'think'], [mx, 'idle'], [lg, 'shrug'], [spr, 'idle'], [c2 + 50, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [fl, 'worried'], [sp, 'think'], [mx, 'surprised'], [lg, 'happy'], [spr, 'neutral'], [c2 + 50, 'happy']]),
      gaze: gz(f, [[0, [960, 700]], [mx, [1170, 330]], [lg, BOT_EYE()], [spr, [900, 700]]]),
      jump: hop(f, fl + 4, 12, 18) + hop(f, c2 + 52, 14, 24),
    });
  },
};

/* ================================================================== 4 · nines: five nines, RAID, off-site backups */
const BAYX = [625, 755, 885, 1015];
const BLK: number[][] = [[0, 1], [0, 2], [1, 2], [0, 1]];
const BLKC = [COL.blue, COL.yellow, COL.green];
function Flame({x, y, s = 1, f, op = 1}: {x: number; y: number; s?: number; f: number; op?: number}) {
  if (op <= 0) return null;
  const k = 1 + 0.08 * Math.sin(f / 2.3), j = 0.1 * Math.sin(f / 1.7);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (1 - j / 2)} ${s * k})`} opacity={op}>
      <path d="M 0 -64 C 22 -36 34 -16 30 6 C 27 24 14 34 0 34 C -14 34 -27 24 -30 6 C -32 -14 -16 -26 -10 -44 C -4 -30 2 -26 6 -22 C 8 -36 4 -50 0 -64 Z" fill="#FF8A3D" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
      <path d="M 0 -28 C 12 -14 18 -2 15 10 C 13 20 7 26 0 26 C -8 26 -14 20 -15 10 C -16 0 -8 -8 -5 -16 C -2 -10 2 -8 4 -6 C 5 -14 3 -22 0 -28 Z" fill={COL.yellow} />
    </g>
  );
}
const nines: SceneDef = {
  id: 'nines',
  tint: ['#F0F8EC', '#D9EDCF'],
  Stage: ({f}) => {
    const gl = C('b14.goal'), mn = C('b14.min'), rd = C('b15.raid'), bn = C('b15.burn'), fr = C('b16.far'), ts = C('b16.test');
    const p1 = 1 - prog(f, rd, 12);
    const sbDrop = f < gl + 10 ? -90 * (1 - prog(f, gl, 10, gravity)) : 0;
    const digits = '99.999'.split('').map((ch, k) => {
      if (ch === '.') return '.';
      const stop = gl + 8 + k * 3;
      return f < gl ? '0' : f < stop ? String(Math.floor((f - gl) * 1.7 + k * 3) % 10) : ch;
    });
    const dnR = soft(f, mn - 30 > gl ? mn - 30 : gl + 14, 130);
    const bite = 26 * prog(f, mn + 6, 4);
    const biteK = f >= mn + 10 ? 0.6 + 0.4 * Math.sin((f - mn) / 6) : 0;
    const DNX = 960, DNY = 670, DNH = 230;
    const bx = DNX - DNH / 2 + 0.84 * DNH, by = DNY - DNH / 2 + 0.17 * DNH;
    const mask = bite > 0 ? `radial-gradient(circle ${bite}px at 84% 17%, transparent ${bite}px, #000 ${bite + 1}px)` : undefined;
    // part 2
    const p2 = vis(f, rd + 6, fr, 12);
    const burn = f >= bn ? 1 : 0;
    const slide = 40 * prog(f, bn + 18, 12);
    const darken = prog(f, bn + 6, 12);
    // part 3
    const p3 = fadeIn(f, fr + 4, 10);
    const hdT = prog(f, fr + 14, 22);
    const hP = arcPt(hdT, 790, 610, 1330, 606, 210);
    const flameOut = prog(f, ts + 40, 8);
    const retT = prog(f, ts + 16, 22);
    return (
      <>
        {/* part 1: scoreboard + donut year */}
        {p1 > 0 && (
          <Grp op={p1} sc={1 - 0.15 * (1 - p1)} ox={960} oy={560}>
            {f >= gl && (
              <div style={{position: 'absolute', left: 680, top: 265 + sbDrop, width: 560, height: 190, opacity: fadeIn(f, gl, 5), background: '#1E2740', border: `5px solid ${NAVY}`, borderRadius: 22, boxSizing: 'border-box', boxShadow: '0 8px 0 rgba(33,41,63,0.15), inset 0 0 0 6px #2E3A5C', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Menlo, "DejaVu Sans Mono", monospace', fontSize: 108, fontWeight: 900, color: COL.yellow, letterSpacing: 2, textShadow: `0 0 18px ${COL.yellow}99`}}>
                {digits.join('')}
                <span style={{fontSize: 80, marginLeft: 6}}>%</span>
              </div>
            )}
            {f >= gl && (
              <Svg op={fadeIn(f, gl, 5)}>
                {[740, 1180].map((x) => <rect key={x} x={x - 9} y={455 + sbDrop} width={18} height={70} fill="#8A94AB" stroke={NAVY} strokeWidth={4} />)}
              </Svg>
            )}
            {f >= gl + 14 && (
              <Img src={staticFile(K('donut') + '.png')} style={{position: 'absolute', left: DNX - wOf(K('donut'), DNH) / 2, top: DNY - DNH / 2 + (1 - dnR) * 60, width: wOf(K('donut'), DNH), height: DNH, opacity: clamp01(dnR * 1.6), transform: `rotate(${osc(f, 3, 2)}deg)`, WebkitMaskImage: mask, maskImage: mask}} />
            )}
            <Svg>
              {biteK > 0 && <circle cx={bx} cy={by} r={bite + 8} fill="none" stroke={COL.red} strokeWidth={5} opacity={biteK} />}
              {f >= mn + 6 &&
                [0, 1, 2, 3, 4].map((k) => {
                  const t = prog(f, mn + 6 + k * 2, 18, gravity);
                  if (t <= 0 || t >= 1) return null;
                  return <circle key={k} cx={bx + (k - 2) * 12} cy={by + 10 + t * 180} r={5} fill="#E9A15B" stroke={NAVY} strokeWidth={2} opacity={1 - t} />;
                })}
              {f >= mn + 14 && <path d={qPath(1150, 600, 1100, 570, 1075 + 4, by + 4, prog(f, mn + 14, 8))} stroke={COL.red} strokeWidth={5} fill="none" strokeLinecap="round" />}
              {f >= mn + 8 && <path d={qPath(765, 670, 805, 640, 840, 670, prog(f, mn + 8, 8))} stroke={NAVY} strokeWidth={5} fill="none" strokeLinecap="round" />}
            </Svg>
            <Chip f={f} a={mn + 4} x={640} y={670} w={250} en="1 year" ru="один год" />
            <Chip f={f} a={mn + 12} x={1300} y={610} w={300} en="≈ 5 min down" ru="простой ~5 минут" g={biteK * 0.6} gc={COL.red} />
          </Grp>
        )}
        {/* part 2: RAID rack */}
        {p2 > 0 && (
          <Grp op={p2}>
            <Svg>
              <rect x={540} y={420} width={550} height={300} rx={22} fill="#3A4566" stroke={NAVY} strokeWidth={5} transform={`scale(${pop(f, rd + 6)})`} style={{transformOrigin: '815px 570px'}} />
              {BAYX.map((x, k) => (
                <g key={k} transform={`translate(0 ${k === 1 ? slide : 0})`} opacity={clamp01((f - rd - 8) / 5)}>
                  <rect x={x - 55} y={450} width={110} height={240} rx={12} fill={k === 1 ? `rgb(${lerp(220, 70, darken)},${lerp(228, 70, darken)},${lerp(240, 80, darken)})` : '#DDE3EE'} stroke={NAVY} strokeWidth={4} />
                  <circle cx={x + 34} cy={672} r={6} fill={k === 1 && burn ? COL.red : COL.green} stroke={NAVY} strokeWidth={2} />
                  {BLK[k].map((b, j) => {
                    const t0 = rd + 14 + (k * 2 + j) * 4;
                    const dy = f < t0 + 8 ? -150 * (1 - prog(f, t0, 8, gravity)) : 0;
                    if (f < t0) return null;
                    const lit = k !== 1 && f >= bn + 22 && (b === 0 || b === 2) ? 0.6 + 0.4 * Math.sin((f - bn) / 5) : 0;
                    return (
                      <g key={j}>
                        {lit > 0 && <rect x={x - 41} y={476 + j * 92 + dy} width={82} height={72} rx={14} fill={BLKC[b]} opacity={0.45 * lit} style={{filter: 'blur(5px)'}} />}
                        <rect x={x - 35} y={482 + j * 92 + dy} width={70} height={60} rx={10} fill={k === 1 ? `rgba(120,120,130,${darken})` : BLKC[b]} stroke={NAVY} strokeWidth={4} />
                        {k === 1 && darken < 1 && <rect x={x - 35} y={482 + j * 92 + dy} width={70} height={60} rx={10} fill={BLKC[b]} opacity={1 - darken} stroke={NAVY} strokeWidth={4} />}
                        <text x={x} y={523 + j * 92 + dy} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={NAVY}>{'ABC'[b]}</text>
                      </g>
                    );
                  })}
                </g>
              ))}
              {burn > 0 && <Flame f={f} x={755} y={455 + slide} s={0.9 * prog(f, bn, 8)} op={1 - prog(f, fr - 10, 10)} />}
              {burn > 0 && [0, 1, 2].map((k) => {
                const t = (((f - bn) / 30 + k / 3) % 1 + 1) % 1;
                return <Puff key={k} x={755 + (k - 1) * 18 + t * 10} y={430 - t * 110 + slide} r={14 + t * 10} col="#B8BFCC" op={(1 - t) * 0.8 * (1 - prog(f, fr - 10, 10))} />;
              })}
            </Svg>
            <Ok f={f} a={bn + 26} x={815} y={790} s={80} />
            <Chip f={f} a={rd + 20} x={1310} y={480} w={380} en="RAID" ru="данные на нескольких дисках" />
            <Chip f={f} a={bn + 30} x={1310} y={570} w={300} en="except RAID 0" ru="кроме RAID 0" size={26} />
          </Grp>
        )}
        {/* part 3: backups in another building */}
        {p3 > 0 && (
          <Grp op={p3}>
            <Pc src={PO('l02_2')} x={640} y={840} h={260} bottom sc={pop(f, fr + 4, 160, 13)} />
            <Pc src={PO('l02_2')} x={1330} y={840} h={180} bottom sc={pop(f, fr + 8, 160, 13)} />
            <Svg>
              <Flame f={f} x={640} y={560} s={0.75 * (1 - flameOut)} op={1 - flameOut} />
              <Puff x={640} y={540} r={22 * prog(f, ts + 40, 12)} col="#C9CED8" op={1 - prog(f, ts + 46, 10)} />
              {f >= fr + 14 && <path d={qPath(790, 610, 1060, 190, 1330, 606, prog(f, fr + 14, 22))} stroke={NAVY} strokeWidth={4} strokeDasharray="12 10" fill="none" opacity={0.55} />}
              {f >= ts + 16 && <path d={qPath(1250, 690, 980, 560, 735, 690, retT)} stroke={COL.green} strokeWidth={5} strokeDasharray="12 9" fill="none" strokeLinecap="round" />}
            </Svg>
            {f >= fr + 14 && <Ic n="hdd" x={hP[0]} y={hP[1]} s={90} rot={hdT < 1 ? 20 * Math.sin(hdT * Math.PI) : 0} />}
            {f >= ts + 16 && retT < 1 && (() => {
              const r = arcPt(retT, 1250, 690, 735, 690, 65);
              return <Ic n="hdd" x={r[0]} y={r[1]} s={56} op={0.9} />;
            })()}
            {f >= ts && f < ts + 30 && <Burst f={f} at={ts + 2} x={1330} y={606} r={70} />}
            <Ok f={f} a={ts + 8} x={1330} y={515} s={66} />
            <Chip f={f} a={fr + 30} x={1005} y={800} w={300} en="Off-site" ru="в другом здании" />
          </Grp>
        )}
        <TC f={f} a={gl} out={rd - 6} term="Five nines" def="High availability goal: 99.999% — downtime less than 5.26 minutes a year." hl={['99.999%', 'less than 5.26 minutes a year']} ru="пять девяток: простой — около пяти минут в год" />
        <TC f={f} a={rd} out={fr - 6} term="RAID" def="Spreads data across several drives: lose one disk — recover from the others." hl={['across several drives']} ru="данные на нескольких дисках: один сгорел — данные целы" />
        <TC f={f} a={fr} term="Backups" def="Stored off-site, protected with passwords, validated regularly." hl={['off-site', 'validated']} ru="копии — в другом здании, их регулярно проверяют" />
      </>
    );
  },
  bot: (f) => {
    const gl = C('b14.goal'), mn = C('b14.min'), rd = C('b15.raid'), bn = C('b15.burn'), fr = C('b16.far'), ts = C('b16.test');
    return B({
      pose: ps(f, [[0, 'point'], [mn, 'explain'], [rd, 'point'], [bn, 'think'], [bn + 26, 'cheer'], [fr, 'point'], [ts, 'explain']]),
      emo: em(f, [[0, 'neutral'], [mn, 'happy'], [rd, 'neutral'], [bn, 'surprised'], [bn + 26, 'happy'], [fr, 'neutral']]),
      gaze: gz(f, [[0, [960, 360]], [mn, [1000, 640]], [rd, [815, 570]], [bn, [755, 560]], [fr, [1060, 420]], [ts, [1330, 600]]]),
    });
  },
  stu: (f) => {
    const gl = C('b14.goal'), mn = C('b14.min'), bn = C('b15.burn'), fr = C('b16.far'), ts = C('b16.test');
    return S({
      pose: ps(f, [[0, 'think'], [mn + 10, 'thumb'], [mn + 60, 'idle'], [bn, 'panic'], [bn + 30, 'idle'], [ts + 10, 'thumb']]),
      emo: em(f, [[0, 'think'], [gl + 10, 'surprised'], [mn + 10, 'happy'], [bn, 'worried'], [bn + 30, 'neutral'], [ts + 10, 'happy']]),
      gaze: gz(f, [[0, [960, 360]], [mn, [1000, 640]], [C('b15.raid'), [815, 570]], [fr, [1060, 420]], [ts, [1330, 600]]]),
    });
  },
};

/* ================================================================== 5 · states: safe, truck, cashier */
const SFX = 560, SFB = 850, SFH = 270;
const SFW = wOf(L('safe'), SFH);
const SDL = SFX - SFW / 2 + 0.1 * SFW, SDR = SFX - SFW / 2 + 0.8 * SFW, SDT = SFB - SFH + 0.1 * SFH, SDB = SFB - SFH + 0.88 * SFH;
/** the safe's door overlay: o = 0 closed (picture only), 1 = wide open */
function SafeDoor({o}: {o: number}) {
  if (o <= 0.01) return null;
  const th = (110 * o * Math.PI) / 180, w = SDR - SDL;
  const xl = SDR - w * Math.cos(th), sk = 14 * Math.sin(th);
  return (
    <Svg>
      <rect x={SDL} y={SDT} width={w} height={SDB - SDT} rx={8} fill="#2B3350" stroke={NAVY} strokeWidth={4} />
      <rect x={SDL + 14} y={SDT + 70} width={w - 28} height={8} rx={3} fill="#4A5578" />
      <path d={`M ${xl} ${SDT - sk} L ${SDR} ${SDT} L ${SDR} ${SDB} L ${xl} ${SDB + sk} Z`} fill="#A7AFC2" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
      {Math.abs(SDR - xl) > 40 && <circle cx={(xl + SDR) / 2} cy={(SDT + SDB) / 2 - 20} r={Math.min(24, Math.abs(SDR - xl) / 3)} fill="#EEF0F5" stroke={NAVY} strokeWidth={3} />}
    </Svg>
  );
}
function Money({x, y, s = 1, rot = 0, op = 1, striped = false, fan = 0, stamp = 0}: {x: number; y: number; s?: number; rot?: number; op?: number; striped?: boolean; fan?: number; stamp?: number}) {
  if (op <= 0 || s <= 0.001) return null;
  const notes = [-1, 0, 1];
  return (
    <svg width={140} height={100} viewBox="-70 -50 140 100" style={{position: 'absolute', left: x - 70, top: y - 50, overflow: 'visible', opacity: op, transform: `rotate(${rot}deg) scale(${s})`}}>
      {notes.map((k) => (
        <g key={k} transform={`translate(${k * 34 * fan} ${-Math.abs(k) * 6 * fan + (fan > 0 ? 0 : k * -4)}) rotate(${k * 16 * fan})`}>
          <rect x={-52} y={-28} width={104} height={56} rx={7} fill="#7BC77E" stroke={NAVY} strokeWidth={3.5} />
          <circle cx={0} cy={0} r={13} fill="#A6DDA5" stroke={NAVY} strokeWidth={2.5} />
          <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={16} fill={NAVY}>$</text>
          {k === 0 && stamp > 0 && <circle cx={28} cy={-10} r={11 * stamp} fill="none" stroke={COL.red} strokeWidth={4} />}
        </g>
      ))}
      {fan < 0.3 && <rect x={-12} y={-31} width={24} height={62} rx={4} fill={striped ? '#FFE08A' : '#fff'} stroke={NAVY} strokeWidth={3} opacity={1 - fan * 3} />}
      {striped && fan < 0.3 && [0, 1, 2].map((j) => <line key={j} x1={-12} y1={-18 + j * 16} x2={12} y2={-26 + j * 16} stroke={COL.purple} strokeWidth={3} />)}
    </svg>
  );
}
const TRH = 170, TRW = wOf(L('armored_truck'), TRH);
const CSX = 1380, CSB = 850, CSH = 260;
const states: SceneDef = {
  id: 'states',
  tint: ['#FFF7E6', '#F9E6BF'],
  Stage: ({f}) => {
    const mo = C('b17.money'), sf = C('b17.safe'), rs = C('b17.rest'), tk = C('b18.truck'), tr = C('b18.transit'), vp = C('b18.vpn'), ca = C('b19.cash'), pc = C('b19.process'), gs = C('s03.guess'), no = C('b20.no'), all = C('b20.all');
    const wIn = Math.max(pc + 6, wd('b19', 'вводят')), wCh = Math.max(wIn + 8, wd('b19', 'меняют')), wOut = Math.max(wCh + 8, wd('b19', 'выводят'));
    // safe door: open → close cycles
    const door = (a: number, b: number) => prog(f, a, 8) * (1 - prog(f, b, 8));
    const o = Math.max(door(sf + 10, sf + 34), door(tk + 18, tk + 44), door(no + 10, no + 36));
    const sfDrop = f < sf + 10 ? -100 * (1 - prog(f, sf, 10, gravity)) : 0;
    // truck
    const trIn = soft(f, tk + 4, 120);
    const drive = prog(f, tr + 4, 20);
    const tx = lerp(900, 1000, drive);
    const shineP = prog(f, vp + 10, 16) * 140 - 20;
    // money bundle path
    let mP: P2 = [960, 420 + osc(f, 1.3, 6)];
    let mS = 1, mOp = 1, mFan = 0;
    const in1 = prog(f, sf + 18, 14);
    if (in1 > 0) {
      mP = arcPt(in1, 960, 420, 548, 712, 60);
      mS = lerp(1, 0.7, in1);
      mOp = 1 - prog(f, sf + 28, 4);
    }
    const in2 = prog(f, tk + 26, 14);
    if (in2 > 0) {
      mP = arcPt(in2, 548, 712, tx - TRW / 2 + 40, 760, 110);
      mS = 0.7;
      mOp = clamp01((f - tk - 26) / 3) * (1 - prog(f, tk + 36, 4));
    }
    const in3 = prog(f, ca + 10, 16);
    if (in3 > 0) {
      mP = arcPt(in3, tx + 40, 700, 1350, 756, 120);
      mS = lerp(0.7, 0.8, in3);
      mOp = clamp01((f - ca - 10) / 3);
    }
    if (f >= wIn) mFan = prog(f, wIn, 10);
    const stampK = pop(f, wCh, 220, 12);
    const rcpt = prog(f, wOut, 14);
    const lockOp = vis(f, vp, gs, 8);
    const bk = prog(f, no + 14, 22);
    const bkP = arcPt(bk, 1000, 610, 548, 712, 70);
    const glowT = (k: number) => pulse(f, all + 4 + k * 6, 2, 12);
    return (
      <>
        <Svg>
          <rect x={390} y={850} width={1160} height={22} rx={8} fill="#B9C2D3" stroke={NAVY} strokeWidth={4} />
          <line x1={402} y1={861} x2={1538} y2={861} stroke="#fff" strokeWidth={4} strokeDasharray="26 18" strokeDashoffset={drive > 0 && drive < 1 ? -f * 4 : 0} />
        </Svg>
        <Cam7 f={f} k={[[sf, 1.12], [tk, 1]]} ox={560} oy={700} d={16}>
          {f >= sf && <Pc src={L('safe')} x={SFX} y={SFB + sfDrop} h={SFH} bottom filter={glowF('#FFB547', Math.max(f >= rs ? 0.35 + 0.25 * Math.sin((f - rs) / 8) : 0, glowT(0)) * (f < tk ? 1 : 0.4) + glowT(0) * 0.6)} />}
          {f >= sf && <SafeDoor o={o} />}
          {f >= mo && in2 < 1 && in3 <= 0 && <Money x={mP[0]} y={mP[1]} s={mS * pop(f, mo)} op={mOp} rot={in1 > 0 ? 20 * in1 : osc(f, 2, 3)} />}
          {f >= mo && f < mo + 20 && <Burst f={f} at={mo + 2} x={960} y={420} r={80} />}
        </Cam7>
        {/* truck */}
        {f >= tk + 4 && (
          <>
            <Pc src={L('armored_truck')} x={tx} y={850 + (1 - trIn) * 40 + (drive > 0 && drive < 1 ? osc(f, 0.2, 1.5) : 0)} h={TRH} bottom op={clamp01((f - tk - 4) / 6)} filter={glowF(COL.yellow, glowT(1))} />
            {shineP > -20 && shineP < 120 && <Img src={staticFile(L('armored_truck') + '.png')} style={{position: 'absolute', left: tx - TRW / 2, top: 850 - TRH, width: TRW, height: TRH, filter: 'brightness(3)', opacity: 0.75, WebkitMaskImage: `linear-gradient(110deg, transparent ${shineP - 9}%, #000 ${shineP}%, transparent ${shineP + 9}%)`, maskImage: `linear-gradient(110deg, transparent ${shineP - 9}%, #000 ${shineP}%, transparent ${shineP + 9}%)`}} />}
            <Svg>
              {drive > 0 && drive < 1 && [0, 1, 2].map((k) => {
                const t = (((f - tr) / 12 + k / 3) % 1 + 1) % 1;
                return <Puff key={k} x={tx - TRW / 2 - 14 - t * 40} y={826 - t * 20} r={9 + t * 8} col="#D5DAE3" op={1 - t} />;
              })}
            </Svg>
          </>
        )}
        {in2 > 0 && in2 < 1 && <Money x={mP[0]} y={mP[1]} s={mS} op={mOp} rot={-15 * in2} />}
        {lockOp > 0 && <Ic n="lock" x={1000} y={610 + (f < vp + 10 ? -40 * (1 - prog(f, vp, 10, gravity)) : 0)} s={70} op={lockOp} />}
        {f >= vp + 10 && f < vp + 30 && <Burst f={f} at={vp + 10} x={1000} y={610} r={55} color={COL.purple} />}
        {/* cashier */}
        {f >= ca && <Pc src={L('cashier')} x={CSX} y={CSB} h={CSH} bottom op={fadeIn(f, ca, 8)} filter={glowF(COL.yellow, glowT(2))} />}
        {rcpt > 0 && (
          <Svg>
            <rect x={1236} y={700 - 70 * rcpt} width={36} height={70 * rcpt} fill="#fff" stroke={NAVY} strokeWidth={3} />
            {rcpt > 0.5 && [0, 1, 2].map((k) => <line key={k} x1={1242} y1={712 - 70 * rcpt + k * 14} x2={1266} y2={712 - 70 * rcpt + k * 14} stroke="#9AA6C2" strokeWidth={3} />)}
          </Svg>
        )}
        {in3 > 0 && <Money x={mP[0]} y={mP[1]} s={mS} op={mOp} fan={mFan} stamp={stampK} rot={in3 < 1 ? -10 * (1 - in3) : 0} />}
        {/* the backup copy goes into the safe */}
        {f >= no + 6 && bk < 1 && <Money x={bkP[0]} y={bkP[1]} s={0.62 * pop(f, no + 6)} striped rot={-10 * bk} op={1 - prog(f, no + 32, 4)} />}
        {f >= no + 6 && f < no + 26 && <Burst f={f} at={no + 8} x={1000} y={610} r={60} />}
        <Thought f={f} a={gs + 2} out={no + 4} x={1440} y={340} w={230} h={140} tx={1660} ty={470}>
          <Ic n="hdd" x={1378} y={342} s={58} />
          <div style={{position: 'absolute', left: 1404, top: 322, fontFamily: FONT, fontSize: 30, fontWeight: 900, color: NAVY}}>→</div>
          <Ic n="truck" x={1470} y={342} s={62} />
          <div style={{position: 'absolute', left: 1508, top: 296, fontFamily: FONT, fontSize: 40, fontWeight: 900, color: COL.coral}}>?</div>
        </Thought>
        <Chip f={f} a={rs + 6} x={560} y={480} w={300} en="Data at rest" ru="данные в покое" dot={COL.blue} g={Math.max(pulse(f, no + 36, 2, 12), pulse(f, all, 2, 14))} />
        <Chip f={f} a={tr + 6} x={960} y={480} w={300} en="Data in transit" ru="данные в пути" dot={COL.yellow} g={pulse(f, all, 2, 14)} />
        <Chip f={f} a={pc + 6} x={1380} y={480} w={320} en="Data in process" ru="данные в работе" dot={COL.green} g={pulse(f, all, 2, 14)} />
        <TC f={f} a={rs} out={tr - 6} term="Data at rest" def="Data in storage: no user or process is using it — disks, NAS, SAN, cloud, backups." hl={['storage', 'backups']} ru="данные в покое: лежат на дисках и серверах" />
        <TC f={f} a={tr} out={pc - 6} term="Data in transit" def="Data being transmitted over a network; protect it with encryption (VPN)." hl={['being transmitted', 'encryption']} ru="данные в пути: по сети" />
        <TC f={f} a={pc} term="Data in process" def="Data during input, modification, computation or output." hl={['input, modification, computation or output']} ru="данные в работе: ввод, изменение, вывод" />
      </>
    );
  },
  bot: (f) => {
    const sf = C('b17.safe'), tk = C('b18.truck'), ca = C('b19.cash'), s3 = LS('s03'), no = C('b20.no'), all = C('b20.all');
    return B({
      pose: ps(f, [[0, 'explain'], [sf, 'point'], [tk, 'point'], [ca, 'point'], [s3, 'idle'], [no, 'explain'], [all, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [no, 'happy']]),
      gaze: gz(f, [[0, [960, 420]], [sf, [560, 700]], [tk, [900, 760]], [ca, [1380, 700]], [s3, STU_EYE()], [no, [800, 640]], [all, [960, 600]]]),
    });
  },
  stu: (f) => {
    const tr = C('b18.transit'), pc = C('b19.process'), gs = C('s03.guess'), no = C('b20.no'), all = C('b20.all');
    return S({
      pose: ps(f, [[0, 'idle'], [tr, 'think'], [pc, 'idle'], [gs, 'hand'], [no, 'shrug'], [all, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [pc, 'surprised'], [gs, 'think'], [no, 'surprised'], [all, 'happy']]),
      gaze: gz(f, [[0, [960, 420]], [tr, [1000, 760]], [pc, [1380, 720]], [gs, BOT_EYE()], [no, [800, 640]], [all, [960, 600]]]),
    });
  },
};

/* ================================================================== 6 · leaks: data loss vectors and DLP */
const DOOR: P2 = [580, 808];
const SLOT: P2[] = [[985, 600], [1125, 600], [1265, 600], [985, 745], [1125, 745], [1265, 745]];
function LeakItem({k, x, y, s = 1, f, crum = 0}: {k: number; x: number; y: number; s?: number; f: number; crum?: number}) {
  if (s <= 0.01) return null;
  const box = (ch: React.ReactNode) => <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${s * 1.2})`, transformOrigin: `${x}px ${y}px`}}>{ch}</div>;
  if (k === 0) return box(<><Ic n="mail" x={x} y={y} s={84} /><Ic n="social" x={x + 34} y={y - 28} s={42} /></>);
  if (k === 1) return box(<><Laptop x={x - 8} y={y} w={108} lines={1} /><Pc src={PO('l10_8')} x={x + 52} y={y + 10} h={38} /></>);
  if (k === 2) return box(<Ic n="usb" x={x} y={y} s={84} />);
  if (k === 3) return box(<><Ic n="cloud" x={x - 6} y={y} s={92} /><Pc src={PO('l10_8')} x={x + 40} y={y + 22} h={38} /></>);
  if (k === 4)
    return box(
      <Svg>
        <g transform={`translate(${x} ${y}) rotate(${crum * 25}) scale(${1 - 0.3 * crum})`}>
          <path d={`M -32 -42 L ${22 - 10 * crum} -42 L 34 ${-30 + 8 * crum} L ${32 - 6 * crum} 42 L -30 ${40 - 6 * crum} Z`} fill="#fff" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
          {[0, 1, 2, 3].map((j) => <line key={j} x1={-20} y1={-22 + j * 15} x2={18 - (j % 2) * 10} y2={-22 + j * 15 + crum * (j % 2 ? 5 : -4)} stroke="#9AA6C2" strokeWidth={4} strokeLinecap="round" />)}
        </g>
      </Svg>,
    );
  return box(
    <>
      <Pc src={PO('l12_3')} x={x - 10} y={y} h={70} rot={-25} />
      <div style={{position: 'absolute', left: x + 8, top: y + 6, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 8, padding: '0 6px', fontFamily: 'Menlo, "DejaVu Sans Mono", monospace', fontSize: 24, fontWeight: 800, color: COL.red}}>1234</div>
    </>,
  );
}
const leaks: SceneDef = {
  id: 'leaks',
  tint: ['#F4F0F8', '#E2DAEE'],
  Stage: ({f}) => {
    const ex = C('b21.exit'), ve = C('b23.vector'), dl = C('b23.dlp'), stp = C('b23.stop');
    const T = [C('b21.mail'), C('b21.laptop'), C('b21.usb'), C('b22.cloud'), C('b22.paper'), C('b22.pass')];
    const offR = soft(f, ex, 120);
    const brd = prog(f, ex + 6, 14);
    const hOp = vis(f, ex + 10, stp + 30, 10);
    const gRise = soft(f, dl + 8, 130);
    const curtain = fadeIn(f, dl + 14, 8);
    const hitFlash = Math.max(0, ...[0, 1, 2, 3, 4, 5].map((k) => pulse(f, stp + k * 4 + 12, 1, 10)));
    const itemPos = (k: number): {p: P2; s: number; crum: number} | null => {
      const t0 = T[k];
      if (f < t0) return null;
      const t = prog(f, t0, 26, (x) => x);
      let p: P2;
      if (t < 0.4) p = [lerp(DOOR[0], 800, t / 0.4), DOOR[1] - Math.abs(Math.sin((t / 0.4) * Math.PI * 2)) * 10];
      else p = arcPt((t - 0.4) / 0.6, 800, DOOR[1], SLOT[k][0], SLOT[k][1], 90);
      let s = lerp(0.5, 1, clamp01(t * 3));
      const back = prog(f, dl + k * 2, 14);
      if (back > 0) {
        p = arcPt(back, SLOT[k][0], SLOT[k][1], DOOR[0], DOOR[1], 110);
        s = lerp(1, 0.4, back);
        if (back >= 1) {
          const t1 = stp + k * 4;
          if (f < t1) return null;
          const out = prog(f, t1, 12, (x) => x), ret = prog(f, t1 + 12, 12);
          if (ret >= 1) return null;
          p = ret > 0 ? arcPt(ret, 790, DOOR[1] - 10 - k * 14, DOOR[0], DOOR[1], 40) : [lerp(DOOR[0], 790, out), DOOR[1] - 10 - k * 14 * out];
          s = 0.75 * (1 - 0.4 * ret);
        }
      }
      const crum = k === 4 ? prog(f, t0 + 8, 14) : 0;
      return {p, s, crum};
    };
    return (
      <>
        <Pc src={PO('l02_2')} x={580} y={850 + (1 - offR) * 60} h={360} bottom op={clamp01(offR * 1.5)} />
        <Svg>
          <line x1={820} y1={300} x2={820} y2={300 + 550 * brd} stroke={NAVY} strokeWidth={5} strokeDasharray="18 12" opacity={0.7} />
          {curtain > 0 && <rect x={808} y={300} width={24} height={550} rx={10} fill={hitFlash > 0.05 ? COL.red : COL.green} opacity={curtain * (0.32 + 0.25 * hitFlash + 0.08 * Math.sin(f / 5))} />}
          {/* every road out is a vector */}
          {f >= ve + 4 &&
            SLOT.map(([x, y], k) => (
              <path key={k} d={qPath(DOOR[0] + 40, DOOR[1], 800, DOOR[1] - 20 - k * 6, x - 50, y + 10, prog(f, ve + 4 + k * 2, 10))} stroke={COL.red} strokeWidth={4} strokeDasharray="10 8" fill="none" opacity={outF(f, ve + 40, 12) * 0.85} strokeLinecap="round" />
            ))}
        </Svg>
        {[0, 1, 2, 3, 4, 5].map((k) => {
          const it = itemPos(k);
          return it ? <LeakItem key={k} k={k} x={it.p[0]} y={it.p[1] + (f > T[k] + 26 && f < dl ? osc(f, 1.3, 2, k) : 0)} s={it.s} f={f} crum={it.crum} /> : null;
        })}
        {hOp > 0 && <Pc src={K('hacker')} x={1470} y={850 + hop(f, T[5] + 20, 14, 24)} h={280} bottom op={hOp} rot={f >= stp + 20 ? -6 * Math.sin(((f - stp - 20) / 20) * Math.PI) : osc(f, 0.6, 2)} />}
        {f >= dl + 8 && <Pc src={L('guard_dlp')} x={975} y={850 + (1 - gRise) * 80} h={250} bottom op={clamp01((f - dl - 8) / 6)} />}
        <No f={f} a={stp + 16} x={820} y={370} s={72} />
        <Chip f={f} a={ve + 6} out={dl} x={1125} y={470} w={340} en="Data loss vector" ru="путь утечки" g={pulse(f, ve + 20, 2, 12)} gc={COL.red} />
        <Chip f={f} a={dl + 12} x={1000} y={470} w={300} en="DLP" ru="защита от утечек" dot={COL.green} />
        <TC f={f} a={ve} out={dl - 6} term="Data loss vector" def="A path by which data is lost or leaked: email, devices, cloud, USB, paper, weak passwords." hl={['lost or leaked']} ru="путь утечки данных" />
        <TC f={f} a={dl} term="DLP (Data Loss Prevention)" def="Ensures sensitive data is not lost, misused or seen by unauthorized users." hl={['sensitive data', 'unauthorized users']} ru="бережёт личные, деловые и секретные данные" />
      </>
    );
  },
  bot: (f) => {
    const ex = C('b21.exit'), lp = C('b21.laptop'), ps6 = C('b22.pass'), ve = C('b23.vector'), dl = C('b23.dlp'), stp = C('b23.stop');
    return B({
      pose: ps(f, [[0, 'explain'], [lp, 'point'], [lp + 40, 'explain'], [ve, 'explain'], [dl, 'point'], [stp + 16, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [ps6, 'worried'], [ve, 'neutral'], [stp + 16, 'proud']]),
      gaze: gz(f, [[0, [580, 700]], [C('b21.mail'), [1000, 640]], [lp, [1120, 620]], [C('b22.cloud'), [1060, 720]], [ve, [900, 700]], [dl, [975, 720]], [stp, [820, 700]]]),
    });
  },
  stu: (f) => {
    const lp = C('b21.laptop'), cl = C('b22.cloud'), ps6 = C('b22.pass'), stp = C('b23.stop');
    return S({
      pose: ps(f, [[0, 'idle'], [cl, 'think'], [ps6, 'idle'], [stp + 16, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [lp, 'surprised'], [cl, 'think'], [ps6, 'worried'], [stp + 16, 'happy']]),
      gaze: gz(f, [[0, [1120, 680]], [C('b23.dlp'), [975, 720]], [stp, [820, 700]]]),
      jump: hop(f, stp + 18, 14, 22),
    });
  },
};

/* ================================================================== 7 · cube: the cybersecurity cube, and the people */
const FACE = 300;
function Tiles({col, op = 0.18}: {col: string; op?: number}) {
  return (
    <svg width={FACE} height={FACE} style={{position: 'absolute', left: 0, top: 0}}>
      {[1, 2].map((k) => (
        <g key={k}>
          <line x1={(k * FACE) / 3} y1={8} x2={(k * FACE) / 3} y2={FACE - 8} stroke={col} strokeWidth={4} opacity={op} />
          <line x1={8} y1={(k * FACE) / 3} x2={FACE - 8} y2={(k * FACE) / 3} stroke={col} strokeWidth={4} opacity={op} />
        </g>
      ))}
    </svg>
  );
}
function Cube3D({x, y, rx, ry, faces, shade}: {x: number; y: number; rx: number; ry: number; faces: React.ReactNode[]; shade: string[]}) {
  const h = FACE / 2;
  const T = [`translateZ(${h}px)`, `rotateY(90deg) translateZ(${h}px)`, `rotateX(90deg) translateZ(${h}px)`, `rotateY(180deg) translateZ(${h}px)`, `rotateY(-90deg) translateZ(${h}px)`, `rotateX(-90deg) translateZ(${h}px)`];
  return (
    <div style={{position: 'absolute', left: x - h, top: y - h, width: FACE, height: FACE, perspective: 1500}}>
      <div style={{position: 'relative', width: FACE, height: FACE, transformStyle: 'preserve-3d', transform: `rotateX(${rx}deg) rotateY(${ry}deg)`}}>
        {T.map((t, i) => (
          <div key={i} style={{position: 'absolute', left: 0, top: 0, width: FACE, height: FACE, boxSizing: 'border-box', transform: t, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', background: shade[i], border: `5px solid ${NAVY}`, borderRadius: 26, overflow: 'hidden'}}>
            {faces[i]}
          </div>
        ))}
      </div>
    </div>
  );
}
const cubeRot = (f: number, k: [number, number, number][], d = 14): [number, number] => {
  let rx = k[0][1], ry = k[0][2];
  for (const [a, x, y] of k.slice(1)) {
    const t = prog(f, a, d);
    if (t <= 0) break;
    rx = lerp(rx, x, t);
    ry = lerp(ry, y, t);
  }
  return [rx, ry];
};
const cube: SceneDef = {
  id: 'cube',
  tint: ['#EEF7F6', '#D3ECE8'],
  Stage: ({f}) => {
    const cb = C('b24.cube'), f1 = C('b24.f1'), f2 = C('b24.f2'), f3 = C('b24.f3'), te = C('b24.tech'), ru = C('b24.rules'), pp = C('b24.ppl'), ask = C('s04.ask'), tr = C('b25.trick'), sap = C('b25.sap'), day = C('b25.day'), nev = C('b25.never');
    const [rx0, ry0] = cubeRot(f, [[0, -25, -40], [f1, 0, 0], [f2, 0, -90], [f3, -90, 0], [ask, -25, -40], [tr, -90, 0]]);
    const idle = f < f1 ? osc(f, 3, 6) : f >= ask && f < tr ? osc(f, 3, 5) : 0;
    const drop = f < cb + 12 ? -110 * (1 - prog(f, cb, 12, gravity)) : 0;
    const sq = f >= cb + 12 && f < cb + 20 ? 1 - 0.06 * Math.sin(((f - cb - 12) / 8) * Math.PI) : 1;
    const shr = prog(f, tr, 14);
    const lit = (a: number, b = 1e9) => (f >= a && f < b ? 0.55 + 0.45 * Math.sin((f - a) / 5) : 0);
    const rowG = [lit(te, ask), lit(ru, ask), Math.max(lit(pp, ask), f >= tr ? 0.6 + 0.4 * Math.sin((f - tr) / 6) : 0)];
    const band = (k: number, a: number) => (f >= a ? 0.5 + 0.5 * Math.sin((f - a) / 5) : 0);
    const faceGoals = (
      <>
        {[COL.blue, COL.yellow, COL.green].map((c, k) => (
          <div key={k} style={{position: 'absolute', left: k * 96 + 2, top: 0, width: 92, height: FACE, background: c, opacity: 0.85, boxShadow: f >= f1 + 4 + k * 5 ? `inset 0 0 ${24 * band(k, f1 + 4 + k * 5)}px #fff` : undefined}} />
        ))}
        {['C', 'I', 'A'].map((t, k) => (
          <div key={k} style={{position: 'absolute', left: k * 96 + 2, top: 100, width: 92, textAlign: 'center', fontFamily: FONT, fontSize: 82, fontWeight: 900, color: '#fff', WebkitTextStroke: `5px ${NAVY}`, paintOrder: 'stroke fill', transform: `scale(${f >= f1 + 4 + k * 5 ? pop(f, f1 + 4 + k * 5, 200, 11) : 1})`}}>{t}</div>
        ))}
      </>
    );
    const faceStates = (
      <>
        <Tiles col={NAVY} />
        {([[L('safe'), 52, 70], [L('armored_truck'), 148, 52], [L('cashier'), 244, 70]] as [string, number, number][]).map(([src, cy, h], k) => (
          <Img key={k} src={staticFile(src + '.png')} style={{position: 'absolute', left: FACE / 2 - wOf(src, h) / 2, top: cy - h / 2, width: wOf(src, h), height: h, transform: `scale(${f >= f2 + 6 + k * 4 ? pop(f, f2 + 6 + k * 4) : 1})`}} />
        ))}
      </>
    );
    const faceGuards = (
      <>
        {['chip', 'doc', 'user'].map((n, k) => (
          <div key={k} style={{position: 'absolute', left: 14, top: 10 + k * 94, width: 262, height: 84, borderRadius: 16, background: rowG[k] > 0 ? `rgba(255,201,64,${0.35 + 0.4 * rowG[k]})` : 'rgba(255,255,255,0.55)', border: `3px solid ${NAVY}`, boxSizing: 'border-box'}}>
            <Ic n={n} x={131} y={41} s={70} />
          </div>
        ))}
      </>
    );
    const faces = [faceGoals, faceStates, faceGuards, <Tiles key="b" col={NAVY} />, <Tiles key="l" col={NAVY} />, <Tiles key="u" col={NAVY} />];
    const shade = ['#FFFFFF', '#F1F5FB', '#FFFFFF', '#DDE6F2', '#E4ECF6', '#D3DCEA'];
    const hookDown = prog(f, tr + 10, 18);
    const snap = f >= sap + 10;
    const hookFall = prog(f, sap + 10, 16, gravity);
    const hookSwing = f < sap + 10 ? 14 * Math.sin((f - tr) / 9) * hookDown : 0;
    const hy = lerp(250, 470, hookDown) + 260 * hookFall;
    const hx = 960 - 30 * hookDown + hookSwing;
    const pages = ['1', '30', '365'];
    const pg = f < nev + 10 ? 0 : f < nev + 22 ? 1 : 2;
    return (
      <>
        {f >= cb && (
          <Grp ox={800} oy={560} sc={(1 - 0.5 * shr) * sq} dx={-240 * shr} dy={-160 * shr + drop} op={clamp01((f - cb) / 5)}>
            <Cube3D x={800} y={560} rx={rx0} ry={ry0 + idle} faces={faces} shade={shade} />
          </Grp>
        )}
        <Chip f={f} a={f1 + 4} out={f2} x={1280} y={420} w={380} en="Goals" ru="цели: C, I, A" />
        <Chip f={f} a={f2 + 4} out={f3} x={1280} y={420} w={380} en="Data states" ru="состояния данных" />
        <Chip f={f} a={f3 + 4} out={te} x={1280} y={420} w={380} en="Safeguards" ru="чем защищаем" />
        <Chip f={f} a={te} out={ask} x={1280} y={520} w={360} en="Technology" ru="техника" g={rowG[0] * 0.5} />
        <Chip f={f} a={ru} out={ask} x={1280} y={600} w={360} en="Policies and practices" ru="правила" g={rowG[1] * 0.5} />
        <Chip f={f} a={pp} out={ask} x={1280} y={680} w={360} en="People: awareness" ru="люди и обучение" g={rowG[2] * 0.5} />
        {/* part 2: people are tricked first */}
        {f >= tr + 4 && <Pc src={K('olga')} x={860} y={850 + (1 - soft(f, tr + 4, 120)) * 70} h={300} bottom op={clamp01((f - tr - 4) / 6)} rot={f >= sap + 10 && f < sap + 30 ? 3 * Math.sin(((f - sap - 10) / 20) * 2 * Math.PI) : 0} />}
        {f >= tr + 10 && hookFall < 1 && (
          <Svg op={1 - hookFall}>
            {!snap && <line x1={960} y1={250} x2={hx} y2={hy - 40} stroke={NAVY} strokeWidth={3} />}
            {snap && <line x1={960} y1={250} x2={960 + 10 * Math.sin(f / 3)} y2={lerp(430, 300, prog(f, sap + 10, 10))} stroke={NAVY} strokeWidth={3} opacity={1 - prog(f, sap + 14, 8)} />}
          </Svg>
        )}
        {f >= tr + 10 && hookFall < 1 && <Ic n="hook" x={hx} y={hy} s={90} op={1 - hookFall} rot={hookSwing * 0.8 + 90 * hookFall} />}
        {f >= sap && (
          <>
            <Svg op={fadeIn(f, sap, 6)}>
              <line x1={1150} y1={575} x2={1130} y2={640} stroke={NAVY} strokeWidth={6} strokeLinecap="round" />
              <line x1={1370} y1={575} x2={1390} y2={640} stroke={NAVY} strokeWidth={6} strokeLinecap="round" />
            </Svg>
            <div style={{position: 'absolute', left: 1100, top: 365, width: 320, height: 210, background: '#fff', border: `5px solid ${NAVY}`, borderRadius: 16, boxSizing: 'border-box', transform: `scale(${pop(f, sap)})`, boxShadow: '0 6px 0 rgba(33,41,63,0.10)'}}>
              <Ic n="hook" x={88} y={100} s={96} />
              <svg width={320} height={210} style={{position: 'absolute', left: -5, top: -5, overflow: 'visible'}}>
                <path d="M 52 64 L 124 136 M 124 64 L 52 136" stroke={COL.red} strokeWidth={9} strokeLinecap="round" opacity={prog(f, sap + 10, 6)} />
              </svg>
              <Ic n="lock" x={226} y={100} s={96} sc={pop(f, sap + 16)} />
            </div>
          </>
        )}
        {f >= day && (
          <div style={{position: 'absolute', left: 1065, top: 695, width: 130, height: 130, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', overflow: 'hidden', transform: `scale(${pop(f, day)}) rotateX(${f >= nev + 10 && f < nev + 34 ? 50 * Math.abs(Math.sin(((f - nev - 10) / 12) * Math.PI)) : 0}deg)`, fontFamily: FONT, textAlign: 'center'}}>
            <div style={{height: 34, background: COL.coral, borderBottom: `4px solid ${NAVY}`, fontSize: 20, fontWeight: 800, color: '#fff', lineHeight: '32px'}}>Day</div>
            <div style={{fontSize: pages[pg].length > 2 ? 46 : 58, fontWeight: 900, color: NAVY, lineHeight: '88px'}}>{pages[pg]}</div>
          </div>
        )}
        {f >= nev && (
          <Svg>
            <g transform={`rotate(${(f - nev) * 3} 1130 760)`}>
              <path d={`M 1130 670 A 90 90 0 1 1 ${1130 - 90 * Math.sin(5.4 * prog(f, nev, 14))} ${760 - 90 * Math.cos(5.4 * prog(f, nev, 14))}`} stroke={COL.teal} strokeWidth={8} fill="none" strokeLinecap="round" />
              {prog(f, nev, 14) >= 1 && <path d="M 1052 718 L 1046 694 L 1070 700" stroke={COL.teal} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            </g>
          </Svg>
        )}
        {f >= day + 8 && <Pc src={PO('l07_8')} x={1380} y={810} h={80 * (f >= day + 18 && f < day + 26 ? 0.86 : 1)} bottom sc={pop(f, day + 8)} />}
        {f >= day + 18 && (
          <Svg>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
              const t = prog(f, day + 18, 26);
              if (t >= 1) return null;
              const a = -Math.PI / 2 + (k - 3.5) * 0.32;
              return <rect key={k} x={1380 + Math.cos(a) * 110 * t} y={735 + Math.sin(a) * 90 * t + 60 * t * t} width={12} height={8} rx={2} fill={[COL.coral, COL.yellow, COL.blue, COL.green][k % 4]} transform={`rotate(${t * 300 + k * 40} ${1380 + Math.cos(a) * 110 * t} ${735 + Math.sin(a) * 90 * t})`} opacity={1 - t} />;
            })}
          </Svg>
        )}
        <TC f={f} a={cb} out={sap - 6} term="Cybersecurity cube" def="Three dimensions: goals (CIA), data states, safeguards." hl={['goals', 'data states', 'safeguards']} ru="три грани: цели, состояния данных, защита" />
        <TC f={f} a={sap} term="Security awareness program" def="Part of onboarding, tied to job requirements, games and activities; an ongoing process." hl={['onboarding', 'games and activities', 'ongoing']} ru="учёба по безопасности: с первого дня, с играми, всегда" />
      </>
    );
  },
  bot: (f) => {
    const cb = C('b24.cube'), f1 = C('b24.f1'), te = C('b24.tech'), s4 = LS('s04'), tr = C('b25.trick'), sap = C('b25.sap'), day = C('b25.day'), nev = C('b25.never');
    return B({
      pose: ps(f, [[0, 'explain'], [f1, 'point'], [te, 'explain'], [s4, 'idle'], [tr, 'explain'], [sap, 'point'], [day, 'cheer'], [nev, 'explain']]),
      emo: em(f, [[0, 'neutral'], [tr, 'worried'], [sap, 'neutral'], [day, 'happy']]),
      gaze: gz(f, [[0, [800, 560]], [te, [1280, 600]], [s4, STU_EYE()], [tr, [900, 560]], [sap, [1260, 470]], [day, [1250, 760]]]),
    });
  },
  stu: (f) => {
    const f2 = C('b24.f2'), te = C('b24.tech'), ask = C('s04.ask'), tr = C('b25.trick'), day = C('b25.day');
    return S({
      pose: ps(f, [[0, 'think'], [te, 'idle'], [ask, 'hand'], [tr, 'idle'], [day, 'thumb']]),
      emo: em(f, [[0, 'think'], [f2, 'surprised'], [te, 'neutral'], [ask, 'think'], [tr, 'worried'], [day, 'happy']]),
      gaze: gz(f, [[0, [800, 560]], [te, [1280, 600]], [ask, BOT_EYE()], [tr, [900, 560]], [day, [1250, 760]]]),
      jump: hop(f, day + 20, 14, 24),
    });
  },
};

/* ================================================================== 8 · docs: four papers on the kitchen wall */
const KX = [540, 820, 1080, 1360];
const PSH = 270, PSW = wOf(L('poster_frame'), PSH);
const FRH = 300, FRW = wOf(L('fridge'), FRH);
const ISH = 240, ISW = wOf(L('instr_sheet'), ISH);
const OVH = 200, OVW = wOf(L('oven'), OVH);
const Plate: React.FC<{x: number; y: number; w: number; h: number; flip: number; rot?: number}> = ({x, y, w, h, flip, rot = 0}) => {
  const back = flip > 0.5;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg) scaleX(${Math.max(0.02, Math.abs(Math.cos(flip * Math.PI)))})`, background: back ? '#fff' : 'linear-gradient(180deg, #EEF1F6, #C9D0DC)', border: `4px solid ${back ? COL.blue : NAVY}`, borderRadius: 16, boxSizing: 'border-box', fontFamily: FONT, textAlign: 'center', boxShadow: back ? `0 0 0 5px ${COL.blue}33` : '0 5px 0 rgba(33,41,63,0.12)'}}>
      {!back ? (
        <>
          {[[12, 12], [w - 24, 12], [12, h - 24], [w - 24, h - 24]].map(([a, b], k) => <div key={k} style={{position: 'absolute', left: a - 2, top: b - 2, width: 10, height: 10, borderRadius: 5, background: '#8A94AB', border: `2px solid ${NAVY}`}} />)}
          <div style={{fontSize: 44, fontWeight: 900, color: NAVY, marginTop: 4, lineHeight: 1.1}}>+4 °C</div>
          <div style={{fontSize: 26, fontWeight: 800, color: NAVY, lineHeight: 1.05}}>strictly</div>
          <div style={{fontSize: 20, fontWeight: 600, color: GR, lineHeight: 1.1}}>строго</div>
        </>
      ) : (
        <>
          <div style={{margin: '22px auto 10px', width: w - 60, height: 50, border: `3px solid ${NAVY}`, borderRadius: 10, background: '#F4F7FC', fontSize: 34, fontWeight: 900, color: NAVY, letterSpacing: 6, lineHeight: '46px'}}>••••••••</div>
          <div style={{fontSize: 28, fontWeight: 800, color: NAVY, lineHeight: 1.1}}>min 8 characters</div>
          <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.2}}>не меньше 8 символов</div>
        </>
      )}
    </div>
  );
};
const ROWS1: [string, string, boolean?][] = [['Identification and authentication', 'кто и как входит'], ['Passwords', 'требования к паролям', true], ['Remote access', 'доступ из дома']];
const ROWS2: [string, string, boolean?][] = [['Acceptable use (AUP)', 'что можно и нельзя', true], ['Network maintenance', 'обновления устройств'], ['Incident handling', 'что делать при атаке']];
const docs: SceneDef = {
  id: 'docs',
  tint: ['#FFF3EC', '#F9DCCB'],
  Stage: ({f}) => {
    const wl = C('b26.wall'), po = C('b26.poster'), pl = C('b26.policy'), sg = C('b27.sign'), sd = C('b27.std'), nt = C('b28.note'), gd = C('b28.guide'), stp = C('b29.steps'), pr = C('b29.proc'), sum = C('s05.sum'), ys = C('b30.yes'), pw = C('b30.pw'), aup = C('b31.aup'), can = C('b31.can');
    const kOut = pw + 34;
    const kit = 1 - prog(f, kOut, 12);
    const wipe = prog(f, wl, 14);
    const rise = (k: number) => soft(f, wl + 8 + k * 6, 130);
    // poster
    const pDrop = f < po + 10 ? -90 * (1 - prog(f, po, 10, gravity)) : 0;
    const pSwing = f >= po + 10 && f < po + 50 ? 7 * Math.sin(((f - po - 10) / 20) * 2 * Math.PI) * (1 - prog(f, po + 10, 40)) : 0;
    const typed = (s: string, a: number) => s.slice(0, Math.round(s.length * prog(f, a, 14, (x) => x)));
    const toDoc = prog(f, kOut + 2, 18);
    // fridge needle: +10 → +4
    const needle = lerp(60, -20, prog(f, sg + 10, 14)) + (f >= sg + 24 && f < sg + 30 ? 4 * Math.sin((f - sg - 24) * 2) : 0);
    // sticky note
    const ntRot = lerp(-8, -3, soft(f, nt, 120));
    const sweep = f >= nt + 8 && f < nt + 40 ? 9 * Math.sin(((f - nt - 8) / 16) * 2 * Math.PI) : 0;
    const crumbs = 1 - prog(f, nt + 30, 10);
    // instruction steps
    const unroll = prog(f, stp, 12);
    const stepAt = [stp + 14, stp + 30, stp + 46];
    // plate flight: kitchen sign → password standard
    const fly = prog(f, kOut + 2, 18);
    const plX = lerp(820, 1300, fly), plY = lerp(400, 430, fly) - 60 * Math.sin(Math.PI * fly), plW = lerp(200, 340, fly), plH = lerp(110, 170, fly);
    const flip = prog(f, kOut + 16, 14);
    const plOut = outF(f, aup, 10);
    const chipW = f >= ys ? 250 : 230;
    const c2x = f >= ys ? lerp(820, 805, prog(f, ys, 8)) : 820, c3x = f >= ys ? lerp(1080, 1085, prog(f, ys, 8)) : 1080;
    const pg1o = prog(f, aup, 8), pg2 = prog(f, aup + 8, 10);
    const hiL = prog(f, aup + 20, 14);
    return (
      <>
        {/* kitchen */}
        {kit > 0 && (
          <Grp op={kit}>
            <div style={{position: 'absolute', left: 380, top: 245, width: 1180 * wipe, height: 515, overflow: 'hidden', borderRadius: '18px 18px 0 0'}}>
              <svg width={1180} height={515} style={{position: 'absolute', left: 0, top: 0}}>
                <rect x={0} y={0} width={1180} height={515} fill="#FBFCFE" />
                {Array.from({length: 20}).map((_, k) => <line key={'v' + k} x1={k * 60} y1={0} x2={k * 60} y2={515} stroke="#D7DEEA" strokeWidth={3} />)}
                {Array.from({length: 9}).map((_, k) => <line key={'h' + k} x1={0} y1={k * 60} x2={1180} y2={k * 60} stroke="#D7DEEA" strokeWidth={3} />)}
              </svg>
            </div>
            <Svg op={wipe}>
              <rect x={380} y={760} width={1180} height={90} fill="#D9A46C" stroke={NAVY} strokeWidth={4} />
              {[0, 1, 2, 3, 4, 5].map((k) => <line key={k} x1={380 + k * 200} y1={762} x2={380 + k * 200 + 40} y2={848} stroke="#B9844E" strokeWidth={3} />)}
            </Svg>
            {/* poster (policy) */}
            {f >= po && toDoc <= 0 && (
              <Grp rot={pSwing} ox={KX[0]} oy={372} dy={pDrop} op={clamp01((f - po) / 5)}>
                <Pc src={L('poster_frame')} x={KX[0]} y={500} h={PSH} />
                <div style={{position: 'absolute', left: KX[0] - 118, top: 449, width: 236, textAlign: 'center', fontFamily: FONT, lineHeight: 1.0}}>
                  <div style={{fontSize: 26, fontWeight: 800, color: NAVY, height: 27}}>{typed('Cook safely!', po + 12)}</div>
                  <div style={{fontSize: 20, fontWeight: 600, color: GR, height: 22}}>{f >= po + 20 ? 'готовим безопасно' : ''}</div>
                  <div style={{fontSize: 26, fontWeight: 800, color: COL.red, height: 27, marginTop: 3}}>{typed('Break it — fired', po + 28)}</div>
                  <div style={{fontSize: 20, fontWeight: 600, color: GR, height: 22}}>{f >= po + 36 ? 'нарушил — уволен' : ''}</div>
                </div>
              </Grp>
            )}
            {f >= po + 46 && f < po + 70 && <Burst f={f} at={po + 48} x={KX[0] + 0.21 * PSW} y={500 + 0.25 * PSH} r={50} color={COL.red} />}
            {/* fridge + standard plate */}
            {f >= wl + 8 && <Pc src={L('fridge')} x={KX[1]} y={850 + (1 - rise(0)) * 60} h={FRH} bottom op={clamp01(rise(0) * 1.5)} filter={glowF('#BFE6FF', f >= sg + 24 ? 0.4 + 0.3 * Math.sin((f - sg) / 6) : 0)} />}
            {f >= sg && (
              <Svg>
                <line x1={KX[1] - FRW / 2 + 0.72 * FRW} y1={550 + 0.205 * FRH} x2={KX[1] - FRW / 2 + 0.72 * FRW + 17 * Math.sin((needle * Math.PI) / 180)} y2={550 + 0.205 * FRH - 17 * Math.cos((needle * Math.PI) / 180)} stroke={COL.red} strokeWidth={4} strokeLinecap="round" />
                {f >= sg + 24 && [0, 1, 2, 3].map((k) => <path key={k} d={`M ${740 + k * 52} ${640 + (k % 2) * 90} l 0 14 M ${733 + k * 52} ${647 + (k % 2) * 90} l 14 0`} stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin((f - sg) / 4 + k)} />)}
              </Svg>
            )}
            {/* broom + note */}
            {f >= wl + 14 && <Pc src={PO('l04_4')} x={KX[2] + sweep * 3} y={850 + (1 - rise(1)) * 60} h={240} bottom op={clamp01(rise(1) * 1.5)} rot={sweep} />}
            {f >= wl + 14 && crumbs > 0 && (
              <Svg op={crumbs}>
                {[0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={1004 + k * 30 + (f >= nt + 8 ? 30 * prog(f, nt + 8, 30) * (k % 2 ? 1 : -1) : 0)} cy={840 - (k % 3) * 3} r={5} fill="#C98A4B" stroke={NAVY} strokeWidth={2} />)}
              </Svg>
            )}
            {f >= nt && (
              <div style={{position: 'absolute', left: KX[2] - 90, top: 335, width: 180, height: 150, transform: `rotate(${ntRot}deg) scale(${pop(f, nt, 170, 12)})`, background: '#FFE88A', border: `3px solid ${NAVY}`, borderRadius: 6, boxSizing: 'border-box', fontFamily: FONT, textAlign: 'center', boxShadow: '0 6px 0 rgba(33,41,63,0.12)'}}>
                <div style={{position: 'absolute', left: 80, top: -10, width: 20, height: 20, borderRadius: 10, background: COL.red, border: `3px solid ${NAVY}`}} />
                <div style={{fontSize: 26, fontWeight: 800, color: NAVY, lineHeight: 1.08, marginTop: 16}}>Tip: sweep</div>
                <div style={{fontSize: 26, fontWeight: 800, color: NAVY, lineHeight: 1.08}}>more often</div>
                <div style={{fontSize: 20, fontWeight: 600, color: GR, lineHeight: 1.15, marginTop: 4}}>совет: подметать</div>
                <div style={{fontSize: 20, fontWeight: 600, color: GR, lineHeight: 1.15}}>чаще</div>
              </div>
            )}
            {/* oven + instruction */}
            {f >= wl + 20 && <Pc src={L('oven')} x={KX[3]} y={850 + (1 - rise(2)) * 60} h={OVH} bottom op={clamp01(rise(2) * 1.5)} filter={glowF('#FFFFFF', f >= stepAt[2] + 6 ? 0.5 + 0.3 * Math.sin((f - stepAt[2]) / 5) : 0)} />}
            {f >= wl + 20 && (
              <Svg>
                {[[1310, 740], [1350, 770], [1395, 735], [1420, 780]].map(([x, y], k) => {
                  const gone = k < 3 ? prog(f, stepAt[k] + 4, 6) : prog(f, stepAt[2] + 8, 6);
                  return gone < 1 ? <ellipse key={k} cx={x} cy={y} rx={16 - 4 * gone} ry={11 - 3 * gone} fill="#7A5A3A" opacity={0.75 * (1 - gone) * clamp01(rise(2) * 1.5)} /> : null;
                })}
                {[0, 1, 2].map((k) => (f >= stepAt[k] + 4 && f < stepAt[k] + 18 ? <Puff key={k} x={[1310, 1350, 1395][k]} y={[740, 770, 735][k] - 10} r={14 * prog(f, stepAt[k] + 4, 8)} col="#fff" op={1 - prog(f, stepAt[k] + 8, 10)} /> : null))}
              </Svg>
            )}
            {f >= stp && (
              <div style={{position: 'absolute', left: KX[3] - ISW / 2, top: 350, width: ISW, height: ISH, transform: `scaleY(${unroll})`, transformOrigin: '50% 0%'}}>
                <Img src={staticFile(L('instr_sheet') + '.png')} style={{width: ISW, height: ISH}} />
                {[0.2, 0.5, 0.8].map((y, k) => (
                  <div key={k} style={{position: 'absolute', left: -14, top: y * ISH - 16, width: 32, height: 32, borderRadius: 16, background: f >= stepAt[k] ? COL.yellow : '#fff', border: `3px solid ${NAVY}`, boxSizing: 'border-box', fontFamily: FONT, fontSize: 18, fontWeight: 900, color: NAVY, textAlign: 'center', lineHeight: '26px', transform: `scale(${f >= stepAt[k] ? 1 + 0.25 * pulse(f, stepAt[k], 1, 10) : 1})`}}>{k + 1}</div>
                ))}
              </div>
            )}
            {/* labels on the wall */}
            <Chip f={f} a={pl + 4} x={KX[0]} y={280} w={230} en="Policy" ru="политика" dot={COL.purple} />
            <Chip f={f} a={sd + 4} x={c2x} y={280} w={chipW} en="Standard" ru={f >= ys ? 'надо, обязательно' : 'стандарт'} dot={f >= ys ? COL.red : COL.blue} g={Math.max(pulse(f, sum + 4, 1, 16), pulse(f, ys, 1, 14))} gc={f >= ys ? COL.red : COL.yellow} />
            <Chip f={f} a={gd + 4} x={c3x} y={280} w={chipW} en="Guideline" ru={f >= ys ? 'можно, совет' : 'рекомендация'} dot={f >= ys ? COL.green : COL.yellow} g={Math.max(pulse(f, sum + 20, 1, 16), pulse(f, ys + 4, 1, 14))} gc={f >= ys ? COL.green : COL.yellow} />
            <Chip f={f} a={pr + 4} x={KX[3]} y={280} w={230} en="Procedure" ru="процедура" dot={COL.teal} />
          </Grp>
        )}
        {/* the standard plate flies over and flips into the password rule */}
        {f >= sg && plOut > 0 && (
          <Grp op={plOut} dy={f < sg + 10 ? -60 * (1 - prog(f, sg, 10, gravity)) : 0}>
            <Plate x={plX} y={plY} w={plW} h={plH} flip={flip} rot={f < sg + 30 ? 5 * Math.sin(((f - sg) / 15) * 2 * Math.PI) * (1 - prog(f, sg, 30)) : 0} />
          </Grp>
        )}
        {/* the poster becomes the security policy document */}
        {toDoc > 0 && (
          <>
            <div style={{position: 'absolute', left: lerp(KX[0] - PSW / 2, 460, toDoc), top: lerp(365, 360, toDoc), width: lerp(PSW, 520, toDoc), height: lerp(PSH, 400, toDoc), background: '#FFFDF7', border: `4px solid ${NAVY}`, borderRadius: 16, boxSizing: 'border-box', overflow: 'hidden', boxShadow: '0 8px 0 rgba(33,41,63,0.10)', fontFamily: FONT}}>
              {toDoc >= 1 &&
                [ROWS1, ROWS2].map((rows, pi) => {
                  const o = pi === 0 ? 1 - pg1o : pg2;
                  const dy = pi === 0 ? -30 * pg1o : 30 * (1 - pg2);
                  if (o <= 0.01) return null;
                  return (
                    <div key={pi} style={{position: 'absolute', left: 0, top: dy, width: 512, opacity: o}}>
                      {rows.map(([en, ru, mark], k) => (
                        <div key={k} style={{position: 'absolute', left: 24, top: 26 + k * 92, width: 464, height: 76, borderRadius: 12, boxSizing: 'border-box', border: mark && pi === 0 ? `3px solid ${COL.blue}` : '3px solid transparent', padding: '6px 12px', opacity: pop(f, (pi === 0 ? kOut + 22 : aup + 10) + k * 6)}}>
                          {mark && pi === 1 && <div style={{position: 'absolute', left: 4, top: 6, width: 456 * hiL, height: 64, borderRadius: 8, background: '#FFE35C', opacity: 0.75}} />}
                          <div style={{position: 'relative', fontSize: 26, fontWeight: 800, color: NAVY, lineHeight: 1.12}}>{en}</div>
                          <div style={{position: 'relative', fontSize: 20, fontWeight: 600, color: GR, lineHeight: 1.2}}>{ru}</div>
                        </div>
                      ))}
                    </div>
                  );
                })}
              <svg width={520} height={400} style={{position: 'absolute', left: 0, top: 0, opacity: toDoc}}>
                <path d="M 40 360 q 20 -26 36 -6 q 14 16 30 -10 q 12 -18 26 4 q 10 10 30 -2" stroke={NAVY} strokeWidth={4} fill="none" strokeLinecap="round" />
                <circle cx={450} cy={346} r={28} fill="#F25C5C" stroke="#B83232" strokeWidth={4} />
                <circle cx={450} cy={346} r={17} fill="none" stroke="#FFD0D0" strokeWidth={3} />
              </svg>
            </div>
            <Ok f={f} a={can} x={862} y={424} s={42} />
            <No f={f} a={can + 8} x={914} y={424} s={42} />
          </>
        )}
        <TC f={f} a={pl} out={sd - 6} term="Security policy" def="Sets the rules for expected behavior, gives the backing of management, defines the consequences of violations." hl={['rules for expected behavior', 'backing of management', 'consequences']} ru="правила поведения, поддержка начальства, наказание за нарушения" />
        <TC f={f} a={sd} out={gd - 6} term="Standard" def="Required technologies and criteria that the organization must follow." hl={['Required', 'must follow']} ru="стандарт: точное обязательное требование" />
        <TC f={f} a={gd} out={pr - 6} term="Guideline" def="Suggestions for doing things better; not usually mandatory (NIST, NSA guides)." hl={['Suggestions', 'not usually mandatory']} ru="рекомендация: совет, не приказ" />
        <TC f={f} a={pr} out={pw - 6} term="Procedure" def="Longer and more detailed: step-by-step instructions with graphics." hl={['step-by-step instructions']} ru="процедура: подробные шаги с картинками" />
        <TC f={f} a={pw} out={aup - 6} term="Standard: example" def="Passwords: at least 8 characters, changed every 30 days." hl={['8 characters', '30 days']} ru="пример стандарта: пароль не короче 8 символов" />
        <TC f={f} a={aup} term="Acceptable use policy (AUP)" def="Defines what users are allowed and not allowed to do on the network." hl={['allowed and not allowed']} ru="что в сети можно, а что нельзя" />
      </>
    );
  },
  bot: (f) => {
    const wl = C('b26.wall'), po = C('b26.poster'), sg = C('b27.sign'), nt = C('b28.note'), stp = C('b29.steps'), s5 = LS('s05'), ys = C('b30.yes'), pw = C('b30.pw'), aup = C('b31.aup');
    return B({
      pose: ps(f, [[0, 'explain'], [po, 'point'], [sg, 'point'], [nt, 'point'], [stp, 'point'], [s5, 'idle'], [ys, 'cheer'], [pw + 30, 'explain'], [aup, 'point']]),
      emo: em(f, [[0, 'neutral'], [ys, 'happy'], [pw + 30, 'neutral']]),
      gaze: gz(f, [[wl, [900, 500]], [po, [540, 500]], [sg, [820, 430]], [nt, [1080, 420]], [stp, [1360, 470]], [s5, STU_EYE()], [ys, [940, 290]], [pw + 30, [1300, 430]], [aup, [720, 450]]]),
    });
  },
  stu: (f) => {
    const sd = C('b27.std'), nt = C('b28.note'), stp = C('b29.steps'), sum = C('s05.sum'), ys = C('b30.yes'), aup = C('b31.aup');
    return S({
      pose: ps(f, [[0, 'idle'], [sd, 'think'], [nt + 20, 'thumb'], [stp, 'idle'], [sum, 'hand'], [ys + 4, 'thumb'], [aup, 'think']]),
      emo: em(f, [[0, 'neutral'], [stp, 'surprised'], [sum, 'think'], [ys + 4, 'happy'], [aup, 'neutral']]),
      gaze: gz(f, [[0, [900, 500]], [sd, [820, 420]], [nt, [1080, 420]], [stp, [1360, 470]], [sum, BOT_EYE()], [ys + 4, [940, 290]], [aup, [720, 450]]]),
      jump: hop(f, ys + 6, 14, 20),
    });
  },
};

/* ================================================================== 9 · assets: everything Пончик owns, the life of one laptop */
const STN = [540, 765, 990, 1215, 1440];
const LTH = 160;
const SHR_TOP = 175;
function Wrench({x, y, rot = 0, op = 1}: {x: number; y: number; rot?: number; op?: number}) {
  if (op <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={op}>
      <rect x={-50} y={-9} width={78} height={18} rx={8} fill="#A7AFC2" stroke={NAVY} strokeWidth={4} />
      <path d="M 26 -22 A 22 22 0 1 1 26 22 L 34 8 L 48 8 L 48 -8 L 34 -8 Z" fill="#A7AFC2" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
}
const assets: SceneDef = {
  id: 'assets',
  tint: ['#EEF3FA', '#D5E0F2'],
  Stage: ({f}) => {
    const own = C('b32.own'), as = C('b32.asset'), sf = C('b32.surf'), life = C('b33.life'), buy = C('b33.buy'), tag = C('b33.tag'), use = C('b34.use'), fix = C('b34.fix'), end = C('b34.end'), ask = C('s06.ask'), tr = C('b35.trash'), cfg = C('b36.cfg'), chk = C('b36.chk');
    const p1 = 1 - prog(f, life, 12);
    const up = (k: number) => soft(f, own + k * 6, 130);
    const zone = prog(f, as + 4, 18);
    const p2 = vis(f, life + 6, cfg, 12);
    const road = prog(f, life + 6, 16);
    const stAt = [buy, tag, use, fix, end];
    const cur = stAt.reduce((k, a, i) => (f >= a ? i : k), -1);
    // laptop hops from station to station
    let lx = STN[0], lyOff = 0, lOp = 0, lSc = 1;
    if (f >= tag) {
      lOp = 1;
      const out = prog(f, tag, 12);
      lx = lerp(STN[0], STN[1], out);
      lyOff = -110 * Math.sin(Math.PI * out);
      for (let k = 2; k <= 4; k++) {
        const t = prog(f, stAt[k], 12);
        if (t > 0) {
          lx = lerp(STN[k - 1], STN[k], t);
          lyOff = (k === 4 ? -SHR_TOP * t : 0) - 80 * Math.sin(Math.PI * t);
        }
      }
      const shred = prog(f, end + 30, 16);
      if (shred > 0) {
        lyOff = -SHR_TOP + 60 * shred;
        lSc = 1 - 0.75 * shred;
        lOp = 1 - prog(f, end + 40, 6);
      }
    }
    const strips = f >= end + 40 ? prog(f, end + 40, 30) : 0;
    // part 3
    const p3 = fadeIn(f, cfg + 4, 10);
    const map = prog(f, cfg + 10, 18);
    const cardT = prog(f, chk + 4, 18);
    const cP = arcPt(cardT, 900, 640, 1180, 640, 120);
    const LT: [number, number, number, number][] = [[-70, -40, 40, -70], [40, -70, 80, 30], [80, 30, -40, 50], [-40, 50, -70, -40]];
    return (
      <>
        {/* part 1: the assets inside one fence, the attack surface */}
        {p1 > 0 && (
          <Grp op={p1}>
            {f >= own && <Pc src={PO('l13_3')} x={520} y={800 + (1 - up(0)) * 60} h={230} bottom op={clamp01(up(0) * 1.5)} />}
            {f >= own + 6 && <Pc src={L('laptop_happy')} x={760} y={800 + (1 - up(1)) * 60} h={150} bottom op={clamp01(up(1) * 1.5)} rot={osc(f, 1.5, 2)} />}
            {f >= own + 12 && <Pc src={K('factory')} x={1010} y={800 + (1 - up(2)) * 60} h={220} bottom op={clamp01(up(2) * 1.5)} />}
            {f >= own + 18 && <Pc src={L('chest_cards')} x={1260} y={800 + (1 - up(3)) * 60} h={130} bottom op={clamp01(up(3) * 1.5)} />}
            <Svg>
              {zone > 0 && <rect x={400} y={540} width={975} height={290} rx={26} fill={COL.blue} fillOpacity={0.06 * zone} stroke={COL.blue} strokeWidth={5} strokeDasharray="18 12" pathLength={1000} strokeDashoffset={0} opacity={zone} style={{clipPath: `inset(0 ${100 - 100 * zone}% 0 0)`}} />}
              {f >= sf &&
                ([[600, 585], [842, 662], [1094, 598], [1332, 684]] as P2[]).map(([x, y], k) => {
                  const s = pop(f, sf + k * 5, 200, 11);
                  return (
                    <g key={k} transform={`translate(${x} ${y}) scale(${s})`}>
                      <circle r={25} fill="#fff" stroke={COL.red} strokeWidth={5} />
                      <circle r={14} fill="none" stroke={COL.red} strokeWidth={5} />
                      <circle r={4} fill={COL.red} />
                    </g>
                  );
                })}
              {f >= sf + 16 && (
                <g transform={`translate(${1408 - 6 * Math.sin((f - sf) / 8)} 708) rotate(180)`} opacity={fadeIn(f, sf + 16, 6)}>
                  <line x1={0} y1={0} x2={44} y2={0} stroke={NAVY} strokeWidth={5} strokeLinecap="round" />
                  <path d="M 44 0 L 30 -8 L 30 8 Z" fill={COL.red} stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
                  <path d="M 0 0 L -10 -9 M 0 0 L -10 9" stroke={COL.red} strokeWidth={4} strokeLinecap="round" />
                </g>
              )}
            </Svg>
            {f >= sf + 8 && <Pc src={K('hacker')} x={1470} y={830} h={220} bottom op={fadeIn(f, sf + 8, 8)} rot={osc(f, 0.8, 2)} />}
            <Chip f={f} a={as + 10} x={890} y={470} w={260} en="Assets" ru="активы" dot={COL.blue} />
            <Chip f={f} a={sf + 12} x={1290} y={400} w={360} en="Attack surface" ru="поверхность атаки" dot={COL.red} />
          </Grp>
        )}
        {/* part 2: the life of one laptop */}
        {p2 > 0 && (
          <Grp op={p2}>
            <Svg>
              <rect x={430} y={790} width={1070 * road} height={20} rx={10} fill="#B9C2D3" stroke={NAVY} strokeWidth={4} />
              {road > 0.1 && <line x1={444} y1={800} x2={430 + 1070 * road - 14} y2={800} stroke="#fff" strokeWidth={4} strokeDasharray="20 14" />}
              {STN.map((x, k) => {
                const s = pop(f, life + 10 + k * 4, 200, 12);
                const done = k < cur;
                return (
                  <g key={k} transform={`translate(${x} 800) scale(${s * (k === cur ? 1.15 : 1)})`}>
                    <circle r={18} fill={done ? COL.green : k === cur ? COL.yellow : '#fff'} stroke={NAVY} strokeWidth={4} />
                    <text y={7} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={19} fill={NAVY}>{k + 1}</text>
                  </g>
                );
              })}
            </Svg>
            {f >= buy && <Pc src={L('laptop_box')} x={STN[0]} y={760 + (f < buy + 10 ? -100 * (1 - prog(f, buy, 10, gravity)) : 0)} h={170} bottom op={clamp01((f - buy) / 4) * (1 - prog(f, tag + 14, 10))} />}
            {lOp > 0 && <Pc src={L('laptop_happy')} x={lx} y={760 + lyOff} h={LTH * lSc} bottom op={lOp} rot={cur === 3 && f < end ? osc(f, 0.4, 3) : 0} />}
            <Svg>
              {/* deployment: barcode sticker */}
              {f >= tag + 14 && cur < 4 && (
                <g transform={`translate(${lx - 56} ${690 + lyOff}) rotate(-8) scale(${1.3 * pop(f, tag + 14, 240, 12)})`}>
                  <rect x={-20} y={-12} width={40} height={24} rx={4} fill="#fff" stroke={NAVY} strokeWidth={3} />
                  {[0, 1, 2, 3, 4, 5, 6].map((j) => <line key={j} x1={-14 + j * 4.6} y1={-7} x2={-14 + j * 4.6} y2={7} stroke={NAVY} strokeWidth={j % 3 ? 1.6 : 3} />)}
                </g>
              )}
              {/* maintenance: wrench + RAM */}
              {cur === 3 && f < end && <Wrench x={STN[3] + 96} y={650 + 10 * Math.abs(Math.sin((f - fix) / 5))} rot={-30 + 20 * Math.abs(Math.sin((f - fix) / 5))} op={fadeIn(f, fix + 10, 6)} />}
              {cur === 3 && f < end && f >= fix + 20 && (
                <g transform={`translate(${STN[3] - 104 + 30 * prog(f, fix + 20, 12)} 712)`}>
                  <rect x={-30} y={-10} width={60} height={20} rx={3} fill={COL.green} stroke={NAVY} strokeWidth={3} />
                  {[0, 1, 2, 3].map((j) => <rect key={j} x={-24 + j * 13} y={-5} width={8} height={10} fill="#1E2740" />)}
                </g>
              )}
              {/* disposal: eraser + strips */}
              {cur === 4 && f < end + 34 && (
                <g transform={`translate(${STN[4] - 10 + 34 * Math.sin((f - end) / 4)} ${662 + lyOff}) rotate(-20)`} opacity={fadeIn(f, end + 10, 5) * (1 - prog(f, end + 28, 6))}>
                  <rect x={-34} y={-18} width={68} height={36} rx={8} fill="#FF9DB0" stroke={NAVY} strokeWidth={4} />
                  <rect x={-34} y={-18} width={24} height={36} rx={8} fill="#6FA8FF" stroke={NAVY} strokeWidth={4} />
                </g>
              )}
              {strips > 0 &&
                [0, 1, 2, 3, 4, 5].map((j) => {
                  const t = ((strips * 2 + j / 6) % 1 + 1) % 1;
                  return <rect key={j} x={1400 + j * 15} y={690 + t * 50} width={7} height={22} rx={2} fill="#fff" stroke={NAVY} strokeWidth={2} opacity={(1 - t) * (strips < 1 ? 1 : 0)} />;
                })}
            </Svg>
            {/* utilization: patches + work */}
            {cur >= 2 && cur < 4 &&
              [0, 1].map((j) => {
                const t = prog(f, use + 14 + j * 10, 12);
                if (t <= 0) return null;
                const p = arcPt(t, j ? 1120 : 860, 560, STN[2] + (j ? 46 : -50), 706 + j * 10, 60);
                const bx = cur === 2 ? p[0] : p[0] + (lx - STN[2]);
                return <Pc key={j} src={PO('l04_9')} x={bx} y={p[1] + (cur === 3 ? lyOff : 0)} h={44} rot={j ? 30 : -25} />;
              })}
            {cur === 2 && f < fix &&
              [0, 1, 2].map((j) => {
                const t = (((f - use) / 40 + j / 3) % 1 + 1) % 1;
                return <Ic key={j} n="doc" x={STN[2] - 50 + j * 50} y={575 - t * 50} s={46} op={(1 - t) * fadeIn(f, use + 10, 6)} />;
              })}
            {f >= end && <Pc src={L('shredder')} x={STN[4]} y={760} h={200} bottom sc={pop(f, end, 170, 12)} rot={f >= end + 40 && f < end + 70 ? osc(f, 0.15, 2) : 0} />}
            <Chip f={f} a={buy + 4} out={tag} x={STN[0]} y={540} w={260} en="Procurement" ru="купили" size={27} />
            <Chip f={f} a={tag + 6} out={use} x={STN[1]} y={540} w={260} en="Deployment" ru="выдали в работу" size={27} />
            <Chip f={f} a={use + 6} out={fix} x={STN[2]} y={540} w={260} en="Utilization" ru="работает" size={27} />
            <Chip f={f} a={fix + 6} out={end} x={STN[3]} y={540} w={260} en="Maintenance" ru="ремонт" size={27} />
            <Chip f={f} a={end + 46} x={1430} y={500} w={240} en="Disposal" ru="стёрли и списали" size={27} />
            <Thought f={f} a={ask + 2} out={cfg} x={1430} y={360} w={230} h={140} tx={1655} ty={470} ring={pulse(f, tr + 10, 2, 12)}>
              <Pc src={PO('l04_5')} x={1400} y={372} h={76} />
              <Laptop x={1398} y={326} w={50} rot={-20} />
              {f >= tr && <Pc src={K('hacker')} x={1462} y={410} h={80} bottom sc={pop(f, tr)} />}
              {f >= tr + 10 && <div style={{position: 'absolute', left: 1484, top: 316 - 10 * prog(f, tr + 10, 10), width: 26, height: 32, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 4, transform: 'rotate(15deg)'}} />}
              {f < tr && <div style={{position: 'absolute', left: 1462, top: 316, fontFamily: FONT, fontSize: 52, fontWeight: 900, color: COL.coral}}>?</div>}
            </Thought>
          </Grp>
        )}
        {/* part 3: every setting written down, every change checked */}
        {p3 > 0 && (
          <Grp op={p3}>
            <div style={{position: 'absolute', left: 670, top: 370, width: 300, height: 380, transform: `scale(${pop(f, cfg + 4)})`, background: '#C98A4B', border: `5px solid ${NAVY}`, borderRadius: 22, boxSizing: 'border-box'}}>
              <div style={{position: 'absolute', left: 18, top: 34, width: 254, height: 322, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 10, boxSizing: 'border-box'}} />
              <div style={{position: 'absolute', left: 100, top: -16, width: 90, height: 40, background: '#A7AFC2', border: `4px solid ${NAVY}`, borderRadius: 12, boxSizing: 'border-box'}} />
            </div>
            <Svg op={map > 0 ? 1 : 0}>
              {LT.map(([x1, y1, x2, y2], k) => <line key={k} x1={820 + x1} y1={480 + y1} x2={820 + lerp(x1, x2, clamp01(map * 4 - k))} y2={480 + lerp(y1, y2, clamp01(map * 4 - k))} stroke="#9AA6C2" strokeWidth={5} />)}
              {LT.map(([x1, y1], k) => <circle key={k} cx={820 + x1} cy={480 + y1} r={14 * clamp01(map * 4 - k + 0.5)} fill={[COL.blue, COL.teal, COL.purple, COL.coral][k]} stroke={NAVY} strokeWidth={3.5} />)}
              {[0, 1, 2, 3, 4].map((k) => {
                const a = k < 4 ? cfg + 20 + k * 4 : chk + 22;
                return <rect key={k} x={712} y={590 + k * 28} width={(k === 4 ? 150 : 216 - (k % 2) * 50) * prog(f, a, 10)} height={10} rx={5} fill={k === 4 ? COL.green : '#B9C2D3'} />;
              })}
            </Svg>
            <Pc src={PO('l14_1')} x={1180} y={780} h={220} bottom sc={pop(f, cfg + 10)} filter={glowF(COL.green, pulse(f, chk + 22, 2, 12))} />
            {f >= chk + 4 && cardT < 1 && (
              <div style={{position: 'absolute', left: cP[0] - 40, top: cP[1] - 30, width: 80, height: 60, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 10, boxSizing: 'border-box', transform: `rotate(${-10 + 20 * cardT}deg)`, fontSize: 34, textAlign: 'center', lineHeight: '50px', color: NAVY}}>⚙</div>
            )}
            <Ok f={f} a={chk + 22} x={1180} y={520} s={60} />
          </Grp>
        )}
        <TC f={f} a={as} out={life - 6} term="Assets" def="All devices and information owned or managed by the organization; data is the greatest asset." hl={['owned or managed', 'data is the greatest asset']} ru="всё ценное компании; у каждого — хозяин и гриф ценности" />
        <TC f={f} a={life} out={cfg - 6} term="Asset life cycle" def="Procurement → Deployment → Utilization → Maintenance → Disposal." ru="купили, выдали, работает, чинят, списали" />
        <TC f={f} a={cfg} term="Configuration management" def="Identifying, controlling and auditing changes to a system's documented baseline." hl={['controlling and auditing changes', 'baseline']} ru="все настройки записаны, каждое изменение под контролем" />
      </>
    );
  },
  bot: (f) => {
    const own = C('b32.own'), as = C('b32.asset'), sf = C('b32.surf'), life = C('b33.life'), buy = C('b33.buy'), s6 = LS('s06'), tr = C('b35.trash'), cfg = C('b36.cfg'), chk = C('b36.chk');
    const st = [C('b33.buy'), C('b33.tag'), C('b34.use'), C('b34.fix'), C('b34.end')];
    return B({
      pose: ps(f, [[0, 'explain'], [as, 'point'], [sf, 'explain'], [life, 'explain'], [buy, 'point'], [s6, 'idle'], [tr, 'explain'], [cfg, 'point'], [chk + 20, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [sf, 'worried'], [life, 'neutral'], [chk + 20, 'happy']]),
      gaze: gz(f, [[own, [890, 680]], [sf, [1470, 700]], [life, [960, 760]], ...st.map((a, k) => [a, [STN[k], 700]] as [number, P2]), [s6, STU_EYE()], [tr, [1430, 360]], [cfg, [820, 560]], [chk, [1100, 620]]]),
    });
  },
  stu: (f) => {
    const sf = C('b32.surf'), tag = C('b33.tag'), use = C('b34.use'), end = C('b34.end'), ask = C('s06.ask'), tr = C('b35.trash'), cfg = C('b36.cfg'), chk = C('b36.chk');
    return S({
      pose: ps(f, [[0, 'idle'], [sf, 'think'], [tag, 'idle'], [ask, 'hand'], [tr, 'shrug'], [cfg, 'idle'], [chk + 20, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [sf, 'think'], [tag, 'happy'], [use, 'neutral'], [end, 'surprised'], [ask, 'think'], [tr, 'worried'], [cfg, 'neutral'], [chk + 20, 'happy']]),
      gaze: gz(f, [[0, [890, 680]], [C('b33.life'), [1000, 720]], [ask, BOT_EYE()], [tr, [1430, 380]], [cfg, [960, 600]]]),
    });
  },
};

/* ================================================================== 10 · castle: defense in depth */
const CAH = 470, CAW = wOf(L('castle'), CAH), CAL = 900 - CAW / 2, CAT = 850 - CAH;
const caP = (fx: number, fy: number): P2 => [CAL + fx * CAW, CAT + fy * CAH];
const WALL_HOLE = 'M 720 610 L 1080 610 L 1080 850 L 720 850 Z M 792 850 L 786 760 L 800 700 L 826 664 L 858 660 L 884 690 L 896 750 L 902 850 Z';
const castle: SceneDef = {
  id: 'castle',
  tint: ['#EFF2F7', '#D7DEEA'],
  Stage: ({f}) => {
    const one = C('b37.one'), cs = C('b37.castle'), mo = C('b37.moat'), wa = C('b37.wall'), gu = C('b37.guards'), kp = C('b37.keep'), did = C('b38.did'), ed = C('b38.edge'), ins = C('b38.inside'), br = C('b39.breach'), stp = C('b39.stop'), rule = C('b39.rule');
    const p1 = 1 - prog(f, cs, 10);
    const wR = soft(f, one + 2, 130);
    const walk = prog(f, one + 14, 50, (x) => x);
    const hx1 = lerp(560, 1150, walk);
    const caR = soft(f, cs + 8, 120);
    const g = (a: number, b = 0) => Math.max(pulse(f, a, 2, 12), f >= a + 24 ? 0.3 + b : 0);
    const moatK = Math.max(g(mo), pulse(f, ed + 4, 2, 12));
    const wallK = Math.max(g(wa), pulse(f, ins + 4, 2, 12));
    const guardK = Math.max(pulse(f, gu, 2, 12), pulse(f, ins + 12, 2, 12));
    const keepK = f >= kp ? 0.55 + 0.35 * Math.sin((f - kp) / 7) : 0;
    // hacker in the castle part
    const swim = prog(f, br + 4, 16);
    const bounce = prog(f, stp + 4, 14);
    const sink = prog(f, stp + 16, 14);
    const hx2 = lerp(500, 625, swim) - 70 * bounce;
    const hy2 = 850 - 20 * swim + (swim > 0 && swim < 1 ? osc(f, 0.35, 5) : 0) + 50 * sink - 40 * Math.sin(Math.PI * bounce) * (bounce < 1 ? 1 : 0);
    const hole = prog(f, br + 20, 6);
    const step = soft(f, stp, 150);
    const holeP = caP(0.2, 0.5);
    return (
      <>
        {/* part 1: one wall, one hole */}
        {p1 > 0 && (
          <Grp op={p1}>
            {f >= one + 14 && <Pc src={K('hacker')} x={hx1} y={850 + (walk > 0 && walk < 1 ? -Math.abs(Math.sin(walk * Math.PI * 6)) * 6 : 0)} h={220} bottom op={fadeIn(f, one + 14, 6)} />}
            {f >= one + 2 && (
              <Svg op={clamp01(wR * 1.5)}>
                <g transform={`translate(0 ${(1 - wR) * 60})`}>
                  <path d={WALL_HOLE} fillRule="evenodd" fill="#C9845C" stroke={NAVY} strokeWidth={5} strokeLinejoin="round" />
                  {[0, 1, 2, 3, 4, 5].map((r) =>
                    [0, 1, 2, 3, 4, 5, 6].map((c) => {
                      const x = 720 + c * 60 + (r % 2 ? 30 : 0), y = 610 + r * 40;
                      if (x + 50 > 1080 || (x > 770 && x < 905 && y > 650)) return null;
                      return <rect key={r * 10 + c} x={x + 4} y={y + 4} width={50} height={32} rx={4} fill="#D9966B" stroke="#A9653F" strokeWidth={2} />;
                    }),
                  )}
                </g>
              </Svg>
            )}
            {f >= one + 6 && <Pc src={L('chest_cards')} x={1330} y={850} h={110} bottom sc={pop(f, one + 6)} filter={glowF(COL.red, pulse(f, one + 64, 3, 10))} />}
            <Burst f={f} at={one + 64} x={1330} y={780} r={80} color={COL.red} />
          </Grp>
        )}
        {/* part 2: the castle */}
        <Cam7 f={f} k={[[did, 1.06], [br, 1]]} ox={900} oy={620}>
          {f >= cs + 8 && (
            <>
              <Pc src={L('castle')} x={900} y={850 + (1 - caR) * 80} h={CAH} bottom op={clamp01(caR * 1.5)} />
              <Svg>
                {moatK > 0.02 && <rect x={caP(0.03, 0)[0]} y={caP(0, 0.8)[1]} width={CAW * 0.94} height={CAH * 0.16} rx={30} fill={COL.blue} fillOpacity={0.18 * moatK} stroke={COL.blue} strokeWidth={6} opacity={moatK} />}
                {wallK > 0.02 && <rect x={caP(0.1, 0)[0]} y={caP(0, 0.47)[1]} width={CAW * 0.8} height={CAH * 0.3} rx={14} fill="#FF8A3D" fillOpacity={0.15 * wallK} stroke="#FF8A3D" strokeWidth={6} opacity={wallK} />}
                {keepK > 0.02 && <rect x={caP(0.35, 0)[0]} y={caP(0, 0.04)[1]} width={CAW * 0.32} height={CAH * 0.42} rx={16} fill={COL.yellow} fillOpacity={0.12 * keepK} stroke={COL.yellow} strokeWidth={6} opacity={keepK} />}
                {hole > 0 && (
                  <g transform={`translate(${holeP[0]} ${holeP[1]}) scale(${0.85 * hole})`}>
                    <path d="M -34 -38 L -10 -44 L 8 -34 L 30 -40 L 36 -10 L 28 12 L 36 36 L 6 42 L -16 34 L -36 40 L -30 10 L -40 -12 Z" fill="#2B3350" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
                  </g>
                )}
                {[0, 1, 2, 3].map((k) => {
                  const t = prog(f, br + 20 + k * 2, 16, gravity);
                  if (t <= 0 || t >= 1) return null;
                  return <rect key={k} x={holeP[0] - 30 + k * 18 - 30 * t} y={holeP[1] + t * 110} width={14} height={11} rx={3} fill="#D9D2C3" stroke={NAVY} strokeWidth={2.5} />;
                })}
              </Svg>
              {f >= kp && <Pc src={L('chest_cards')} x={caP(0.515, 0)[0]} y={caP(0, 0.4)[1]} h={56} sc={pop(f, kp)} filter={glowF(COL.yellow, keepK)} />}
              {f >= gu &&
                [0, 1].map((k) => {
                  const bx = k === 0 ? lerp(822, 742, step) : lerp(978, 846, step);
                  return <Pc key={k} src={L('castle_guard')} x={bx} y={768} h={120} bottom flip={k === 1} sc={pop(f, gu + k * 4)} rot={f >= stp ? (k === 0 ? 14 : -14) * step : 0} filter={glowF(COL.green, guardK)} />;
                })}
              {f >= cs + 14 && <Pc src={K('hacker')} x={hx2 + shake(f, stp + 4, 12, 8)} y={hy2} h={200} bottom op={fadeIn(f, cs + 14, 8) * (1 - prog(f, stp + 24, 8))} rot={-20 * bounce} />}
              <Svg>
                {[stp + 22].map((t0, k) => {
                  const t = prog(f, t0, 16);
                  if (t <= 0 || t >= 1) return null;
                  return [0, 1, 2, 3, 4].map((j) => <circle key={k * 10 + j} cx={640 + (j - 2) * 20 * (0.5 + t)} cy={790 - 60 * Math.sin(Math.PI * t) * (1 - Math.abs(j - 2) * 0.25)} r={7} fill="#BFE6FF" stroke={NAVY} strokeWidth={2.5} opacity={1 - t} />);
                })}
              </Svg>
            </>
          )}
        </Cam7>
        <Chip f={f} a={ed + 4} x={1400} y={420} w={320} en="Edge router" ru="роутер на границе" dot={COL.blue} g={moatK * 0.4} gc={COL.blue} mark={f >= rule + 10 ? <div style={{position: 'relative', width: 34, height: 34, flex: 'none'}}><Ok f={f} a={rule + 10} x={17} y={17} s={34} /></div> : undefined} />
        <Chip f={f} a={ins + 4} x={1400} y={510} w={320} en="Firewall" ru="стена" dot="#FF8A3D" g={wallK * 0.4} gc="#FF8A3D" mark={f >= rule + 4 ? <div style={{position: 'relative', width: 34, height: 34, flex: 'none'}}><No f={f} a={rule + 4} x={17} y={17} s={34} /></div> : undefined} />
        <Chip f={f} a={ins + 12} x={1400} y={600} w={320} en="Endpoints" ru="защита компьютеров" dot={COL.green} g={guardK * 0.4} gc={COL.green} mark={f >= rule + 16 ? <div style={{position: 'relative', width: 34, height: 34, flex: 'none'}}><Ok f={f} a={rule + 16} x={17} y={17} s={34} /></div> : undefined} />
        <TC f={f} a={one} out={did - 6} term="First, identify" def="The assets to protect, the vulnerabilities, the threats." hl={['assets', 'vulnerabilities', 'threats']} ru="сначала: что бережём, где слабо, кто угрожает" />
        <TC f={f} a={did} out={rule - 6} term="Defense-in-depth" def="Multiple layers of security at the network edge, within the network and on endpoints." hl={['Multiple layers', 'network edge', 'within', 'endpoints']} ru="защита слоями: на границе, внутри сети, на компьютерах" />
        <TC f={f} a={rule} term="Why layers" def="If one safeguard fails, the other safeguards still work." hl={['fails', 'other']} ru="сломан один слой — остальные работают" />
      </>
    );
  },
  bot: (f) => {
    const one = C('b37.one'), cs = C('b37.castle'), mo = C('b37.moat'), wa = C('b37.wall'), gu = C('b37.guards'), kp = C('b37.keep'), did = C('b38.did'), ed = C('b38.edge'), br = C('b39.breach'), stp = C('b39.stop');
    return B({
      pose: ps(f, [[0, 'explain'], [cs, 'point'], [did, 'explain'], [ed, 'point'], [br, 'think'], [stp + 6, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [one + 30, 'surprised'], [one + 80, 'neutral'], [br, 'worried'], [stp + 6, 'happy']]),
      gaze: gz(f, [[0, [900, 720]], [one + 20, [hxAt(f, one), 740]], [cs, [900, 640]], [mo, [900, 800]], [wa, [900, 670]], [gu, [900, 720]], [kp, [905, 480]], [ed, [1400, 500]], [br, [700, 760]], [stp, [790, 720]]]),
    });
  },
  stu: (f) => {
    const one = C('b37.one'), cs = C('b37.castle'), did = C('b38.did'), br = C('b39.breach'), stp = C('b39.stop');
    return S({
      pose: ps(f, [[0, 'idle'], [one + 30, 'think'], [cs, 'idle'], [did, 'think'], [br + 18, 'panic'], [stp + 6, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [one + 30, 'surprised'], [cs, 'neutral'], [br + 18, 'worried'], [stp + 6, 'happy']]),
      gaze: gz(f, [[0, [900, 720]], [cs, [900, 620]], [br, [700, 760]], [stp, [790, 720]]]),
      jump: hop(f, stp + 8, 14, 22),
    });
  },
};
function hxAt(f: number, one: number) {
  return lerp(560, 1150, prog(f, one + 14, 50, (x) => x));
}

/* ================================================================== 11 · artichoke: onion vs artichoke */
const ONH = 280, ONW = wOf(L('onion_half'), ONH), ONX = 690, ONY = 630;
const ON_C: P2 = [ONX - ONW / 2 + 0.41 * ONW, ONY - ONH / 2 + 0.53 * ONH];
const ARX = 1240, ARY = 620, ARH = 330;
const artichoke: SceneDef = {
  id: 'artichoke',
  tint: ['#F2F8EA', '#DCEDC9'],
  Stage: ({f}) => {
    const on = C('s07.onion'), ys = C('b40.yes'), nt = C('b40.not'), nw = C('b41.nowall'), art = C('b41.art'), ht = C('b41.heart');
    const stepAt = [ys + 10, ys + 26, ys + 42, ys + 58];
    const curRing = stepAt.reduce((k, a, i) => (f >= a ? i : k), -1);
    const HX = [490, 548, 590, 622, 650];
    let mx = HX[0];
    for (let k = 0; k < 4; k++) mx = lerp(mx, HX[k + 1], prog(f, stepAt[k], 10));
    const RINGS = [1, 0.74, 0.5, 0.27];
    const leafPull = (k: number) => prog(f, art + 16 + k * 22, 16);
    const heartK = f >= ht ? 0.6 + 0.4 * Math.sin((f - ht) / 5) : 0;
    const LEAF: {p: P2; r: number; land: P2; lr: number; dev: string}[] = [
      {p: [ARX + 132, ARY + 30], r: 62, land: [1392, 832], lr: 92, dev: 'phone'},
      {p: [ARX + 96, ARY - 92], r: 28, land: [1320, 838], lr: 82, dev: 'laptop'},
    ];
    return (
      <>
        {/* onion */}
        {f >= on && <Pc src={L('onion_half')} x={ONX} y={ONY + osc(f, 2.4, 2)} h={ONH} sc={pop(f, on, 160, 13)} />}
        <Svg>
          {RINGS.map((r, k) => {
            const lit = k <= curRing ? (k === curRing ? 0.55 + 0.45 * Math.sin((f - stepAt[k]) / 4) : 0.5) : 0;
            return lit > 0 ? <ellipse key={k} cx={ON_C[0]} cy={ON_C[1]} rx={0.34 * ONW * r} ry={0.32 * ONH * r} fill="none" stroke={COL.red} strokeWidth={6} opacity={lit} /> : null;
          })}
        </Svg>
        {f >= ys && <Pc src={K('hacker')} x={mx} y={700 + (curRing >= 0 && f < stepAt[3] + 10 ? -Math.abs(Math.sin((f - ys) / 5)) * 4 : 0)} h={110} bottom op={fadeIn(f, ys, 6)} />}
        {f >= ys + 14 && f < nw && (
          <Svg>
            <path d={`M ${mx + 26} ${600 + ((f - ys) % 16)} q 6 8 0 12 q -6 -4 0 -12`} fill="#8FD3FF" stroke={NAVY} strokeWidth={2} opacity={0.9} />
          </Svg>
        )}
        {f >= nt && <Win x={480} y={405} w={170} h={105} sc={pop(f, nt)}><div style={{fontFamily: 'Menlo, monospace', fontSize: 28, fontWeight: 800, color: NAVY, padding: '6px 14px'}}>{'>_'}</div></Win>}
        {f >= nt + 8 && <div style={{position: 'absolute', left: 0, top: 0}}><No f={f} a={nt + 8} x={480} y={405} s={110} /></div>}
        <Chip f={f} a={on + 6} x={670} y={290} w={330} en="Security onion" ru="луковица" g={pulse(f, ys, 1, 14)} />
        {/* artichoke */}
        <Svg>{f >= nw && <line x1={960} y1={340} x2={960} y2={340 + 500 * prog(f, nw, 14)} stroke={NAVY} strokeWidth={4} strokeDasharray="14 12" opacity={0.45} />}</Svg>
        {f >= nw + 6 && <Pc src={L('artichoke')} x={ARX} y={ARY + osc(f, 2.2, 2)} h={ARH} sc={pop(f, nw + 6, 160, 13)} />}
        <Svg>
          {heartK > 0 && (
            <>
              <circle cx={ARX} cy={ARY + 20} r={45 + 6 * heartK} fill={COL.yellow} opacity={0.35 * heartK} style={{filter: 'blur(6px)'}} />
              <path d={`M ${ARX} ${ARY + 46} C ${ARX - 44} ${ARY + 16} ${ARX - 26} ${ARY - 18} ${ARX} ${ARY + 2} C ${ARX + 26} ${ARY - 18} ${ARX + 44} ${ARY + 16} ${ARX} ${ARY + 46} Z`} fill={f >= ht + 24 ? COL.red : COL.yellow} opacity={0.75 + 0.25 * heartK} stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" transform={`translate(${ARX} ${ARY + 22}) scale(${1 + 0.08 * heartK}) translate(${-ARX} ${-ARY - 22})`} />
              <path d={qPath(1450, 730, 1360, 640, ARX + 34, ARY + 20, prog(f, ht + 6, 14))} stroke={COL.red} strokeWidth={5} strokeDasharray="10 8" fill="none" strokeLinecap="round" />
            </>
          )}
        </Svg>
        {f >= nw + 14 &&
          LEAF.map((lf, k) => {
            const t = leafPull(k);
            const p = t > 0 ? arcPt(t, lf.p[0], lf.p[1], lf.land[0], lf.land[1], 120) : lf.p;
            const r = lerp(lf.r, lf.lr, t);
            return (
              <div key={k} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${pop(f, nw + 14 + k * 4)})`, transformOrigin: `${lf.p[0]}px ${lf.p[1]}px`}}>
                <Pc src={L('artichoke_leaf')} x={p[0]} y={p[1]} h={110} rot={r} />
                {lf.dev === 'phone' ? <Ic n="phone" x={p[0]} y={p[1]} s={42} rot={r - 60} /> : <Laptop x={p[0]} y={p[1]} w={46} rot={r - 30} />}
              </div>
            );
          })}
        {f >= art && <Pc src={K('hacker')} x={1480} y={850} h={180} bottom op={fadeIn(f, art, 8)} rot={f >= art + 16 && f < art + 60 ? -5 * Math.abs(Math.sin((f - art - 16) / 11 * Math.PI)) : 0} />}
        <Chip f={f} a={nw + 8} x={1250} y={290} w={360} en="Security artichoke" ru="артишок" g={pulse(f, art, 1, 14)} />
        <TC f={f} a={ys} out={art - 6} term="Security onion" def="The attacker must peel away layer by layer to reach the data." hl={['layer by layer']} ru="луковица: слой за слоем (не Linux-набор из части 5)" />
        <TC f={f} a={art} term="Security artichoke" def="In a borderless network the attacker removes only certain leaves to reach the heart." hl={['borderless', 'certain leaves']} ru="нет стен: пара листьев — и хакер у сердца" />
      </>
    );
  },
  bot: (f) => {
    const s7 = LS('s07'), ys = C('b40.yes'), nt = C('b40.not'), nw = C('b41.nowall'), art = C('b41.art'), ht = C('b41.heart');
    return B({
      pose: ps(f, [[0, 'idle'], [ys, 'point'], [nt, 'think'], [nw, 'explain'], [art, 'point'], [ht + 20, 'explain']]),
      emo: em(f, [[0, 'neutral'], [s7, 'happy'], [ys + 30, 'neutral'], [ht, 'worried']]),
      gaze: gz(f, [[0, STU_EYE()], [ys, [650, 640]], [nt, [480, 405]], [nw, [1240, 620]], [art, [1380, 700]], [ht, [1240, 640]]]),
    });
  },
  stu: (f) => {
    const on = C('s07.onion'), nt = C('b40.not'), art = C('b41.art'), ht = C('b41.heart');
    return S({
      pose: ps(f, [[0, 'idle'], [on, 'thumb'], [nt, 'think'], [art, 'idle'], [ht, 'panic']]),
      emo: em(f, [[0, 'neutral'], [on, 'happy'], [nt, 'think'], [art, 'surprised'], [ht, 'worried']]),
      gaze: gz(f, [[0, BOT_EYE()], [on + 30, [690, 630]], [art, [1380, 700]], [ht, [1240, 640]]]),
      jump: hop(f, on, 14, 22),
    });
  },
};

/* ================================================================== 12 · five: the jewellery shop, five ways to build layers */
const SP = [700, 1800, 2900, 4000, 5100];
const FR = {x0: 395, x1: 1545, y0: 245, y1: 870};
const DRH = 400, DRW = wOf(L('door_3locks'), DRH);
const LOCKY = [0.39, 0.61, 0.84].map((y) => 850 - DRH + y * DRH);
function Pick({x1, y1, x2, y2, op = 1, broken = 0}: {x1: number; y1: number; x2: number; y2: number; op?: number; broken?: number}) {
  if (op <= 0) return null;
  const mx = lerp(x1, x2, 0.55), my = lerp(y1, y2, 0.55);
  return (
    <g opacity={op}>
      <line x1={x1} y1={y1} x2={broken ? mx : x2} y2={broken ? my : y2} stroke="#8A94AB" strokeWidth={6} strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={broken ? mx : x2} y2={broken ? my : y2} stroke={NAVY} strokeWidth={2} strokeLinecap="round" />
      {broken > 0 && <line x1={mx + 10} y1={my + 40 * broken * broken + 6} x2={x2} y2={y2 + 60 * broken * broken} stroke="#8A94AB" strokeWidth={6} strokeLinecap="round" opacity={1 - broken} />}
    </g>
  );
}
const five: SceneDef = {
  id: 'five',
  tint: ['#FFF4F6', '#F8D9E1'],
  Stage: ({f}) => {
    const sh = C('b42.shop'), ly = C('b42.layer'), lm = C('b42.limit'), dv = C('b43.div'), ob = C('b43.obs'), sm = C('b43.simple');
    const keys: [number, number][] = [[0, SP[0]], [lm, SP[1]], [dv, SP[2]], [ob, SP[3]], [sm, SP[4]]];
    let cx = SP[0];
    for (const [a, v] of keys.slice(1)) {
      const t = prog(f, a, 28);
      if (t <= 0) break;
      cx = lerp(cx, v, t);
    }
    const X = (sx: number) => sx - cx + 960;
    const open = soft(f, sh, 110);
    // spot 1
    const lk = [ly + 10, ly + 24, ly + 38];
    const pickTo = f < lk[0] ? 0 : f < lk[1] ? 0 : f < lk[2] ? 1 : 2;
    const slump = prog(f, lk[2] + 8, 10);
    // spot 2
    const kT = (k: number) => prog(f, lm + 16 + k * 10, 16);
    // spot 3
    const brass = prog(f, dv + 10, 10);
    const snap = prog(f, dv + 30, 14, gravity);
    // spot 4
    const swing = prog(f, ob + 40, 10) * (1 - prog(f, ob + 66, 10));
    const look = f >= ob + 14 && Math.floor((f - ob) / 14) % 2 === 1;
    // spot 5
    const wob5 = f >= sm + 6 && f < sm + 26 ? 4 * Math.sin(((f - sm - 6) / 10) * 2 * Math.PI) : 0;
    const S1 = SP[0], S2 = SP[1], S3 = SP[2], S4 = SP[3], S5 = SP[4];
    const strip = (
      <>
        <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
          <rect x={FR.x0} y={FR.y0} width={FR.x1 - FR.x0} height={FR.y1 - FR.y0} fill="#FFF1F4" />
          {Array.from({length: 30}).map((_, k) => {
            const x = ((k * 80 - cx) % 2400 + 2400) % 2400 - 200;
            return <rect key={k} x={x} y={FR.y0} width={26} height={FR.y1 - FR.y0} fill="#FBE0E7" />;
          })}
          <rect x={FR.x0} y={838} width={FR.x1 - FR.x0} height={FR.y1 - 838} fill="#D9A46C" />
          <line x1={FR.x0} y1={838} x2={FR.x1} y2={838} stroke={NAVY} strokeWidth={4} />
        </svg>
        {/* spot 1: layering */}
        <Pc src={L('door_3locks')} x={X(S1 - 100)} y={850} h={DRH} bottom />
        <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          {lk.map((a, k) => (f >= a ? <circle key={k} cx={X(S1 - 100)} cy={LOCKY[k]} r={34 + 3 * Math.sin((f - a) / 4)} fill="none" stroke={k < 2 ? COL.green : COL.red} strokeWidth={6} /> : null))}
          {f >= ly + 4 && <Pick x1={X(S1 + 190)} y1={700 + 6 * slump} x2={X(S1 - 60)} y2={LOCKY[pickTo]} op={fadeIn(f, ly + 4, 6) * (1 - slump)} />}
        </svg>
        {f >= ly && <Pc src={K('hacker')} x={X(S1 + 250)} y={850 + 6 * slump} h={280} bottom op={fadeIn(f, ly, 8)} rot={-6 * slump + (f >= lk[2] && f < lk[2] + 14 ? shake(f, lk[2], 14, 4) : 0)} />}
        {/* spot 2: limiting */}
        <div style={{position: 'absolute', left: X(S2) - 190, top: 365, width: 380, height: 130, background: '#C98A4B', border: `5px solid ${NAVY}`, borderRadius: 18, boxSizing: 'border-box'}}>
          {[0, 1, 2, 3, 4, 5].map((k) => <div key={k} style={{position: 'absolute', left: 30 + k * 60, top: 26, width: 12, height: 26, borderRadius: '0 0 8px 8px', border: `4px solid ${NAVY}`, borderTop: 'none', background: 'transparent'}} />)}
        </div>
        {[0, 1].map((k) => {
          const hookX = X(S2) - 190 + 36 + (k ? 4 : 1) * 60, t = kT(k);
          const dest: P2 = [X(S2) + (k ? 120 : -120) + 30, 740];
          const p = arcPt(t, hookX, 450, dest[0], dest[1], 80);
          return <Pc key={k} src={PO('l12_3')} x={p[0]} y={p[1]} h={58} rot={lerp(0, k ? 30 : -30, t) + (t <= 0 ? osc(f, 1.2, 5, k) : 0)} filter={glowF(COL.green, t >= 1 ? 0.6 : 0)} />;
        })}
        {[-320, -120, 120, 320].map((dx, k) => <Ic key={k} n="user" x={X(S2) + dx} y={760} s={100} op={1} />)}
        <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          {[1, 2].map((k) => (kT(k - 1) >= 1 ? <circle key={k} cx={X(S2) + (k === 1 ? -120 : 120)} cy={760} r={58} fill="none" stroke={COL.green} strokeWidth={5} opacity={0.8} /> : null))}
        </svg>
        <No f={f} a={lm + 50} x={X(S2) - 320} y={670} s={50} />
        <No f={f} a={lm + 56} x={X(S2) + 320} y={670} s={50} />
        {/* spot 3: diversity */}
        <Pc src={L('padlock_brass')} x={X(S3 - 240)} y={800 - 20 * Math.sin(Math.PI * brass) * (brass < 1 ? 1 : 0)} h={220} bottom filter={glowF(COL.green, brass >= 1 ? 0.6 : 0)} />
        <Pc src={L('padlock_steel')} x={X(S3 + 40) + shake(f, dv + 30, 16, 6)} y={800} h={220} bottom filter={glowF(COL.red, f >= dv + 30 ? 0.55 : 0)} />
        <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          {f >= dv + 4 && <Pick x1={X(S3 + 230)} y1={720} x2={f < dv + 22 ? X(S3 - 230) : X(S3 + 50)} y2={f < dv + 22 ? 700 : 710} op={fadeIn(f, dv + 4, 6)} broken={f >= dv + 30 ? Math.max(0.02, snap) : 0} />}
        </svg>
        {f >= dv && <Pc src={K('hacker')} x={X(S3 + 290)} y={850} h={240} bottom op={fadeIn(f, dv, 8)} />}
        {/* spot 4: obscurity */}
        <Pc src={L('safe')} x={X(S4)} y={520} h={160} />
        <div style={{position: 'absolute', left: X(S4) - wOf(L('painting'), 260) / 2, top: 390, width: wOf(L('painting'), 260), height: 260, perspective: 900}}>
          <Img src={staticFile(L('painting') + '.png')} style={{width: '100%', height: '100%', transformOrigin: '0% 50%', transform: `rotateY(${-55 * swing}deg)`}} />
        </div>
        {f >= ob + 6 && (
          <div style={{position: 'absolute', left: X(S4) - 400, top: 440 + 200 * prog(f, ob + 26, 14, gravity), width: 160, height: 60, background: '#FFF6D8', border: `4px solid ${NAVY}`, borderRadius: 10, boxSizing: 'border-box', transform: `scale(${pop(f, ob + 6)}) rotate(${30 * prog(f, ob + 26, 14)}deg)`, opacity: 1 - prog(f, ob + 34, 8), fontFamily: FONT, fontSize: 30, fontWeight: 900, color: NAVY, textAlign: 'center', lineHeight: '52px'}}>
            SAFE →
            {f >= ob + 16 && <div style={{position: 'absolute', left: -8, top: 24, width: 170 * prog(f, ob + 16, 6), height: 7, background: COL.red, borderRadius: 4, transform: 'rotate(-14deg)'}} />}
          </div>
        )}
        {f >= ob && <Pc src={K('hacker')} x={X(S4 + 330)} y={850} h={250} bottom op={fadeIn(f, ob, 8)} flip={look} />}
        {f >= ob + 4 && <Ic n="search" x={X(S4 + 330) + (look ? 70 : -70)} y={690} s={80} op={fadeIn(f, ob + 4, 6)} rot={look ? 20 : -20} />}
        {/* spot 5: simplicity */}
        <Pc src={PO('l12_6')} x={X(S5 - 240)} y={850} h={200} bottom rot={wob5} />
        {f >= sm + 22 && <StampX f={f} at={sm + 22} x={X(S5 - 240)} y={752} size={110} />}
        {f >= sm + 20 && (
          <div style={{position: 'absolute', left: X(S5 + 200) - 130, top: 525, width: 260, height: 190, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 18, boxSizing: 'border-box', transform: `scale(${pop(f, sm + 20)})`, fontFamily: FONT, padding: '18px 0 0 22px', boxShadow: '0 6px 0 rgba(33,41,63,0.10)'}}>
            {[['Lock', 'закрыть'], ['Check', 'проверить']].map(([en, ru], k) => (
              <div key={k} style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18}}>
                <div style={{width: 40, height: 40, borderRadius: 10, border: `4px solid ${NAVY}`, boxSizing: 'border-box', background: f >= sm + 34 + k * 12 ? COL.green : '#fff', color: '#fff', fontSize: 28, fontWeight: 900, textAlign: 'center', lineHeight: '32px'}}>{f >= sm + 34 + k * 12 ? '✓' : ''}</div>
                <div>
                  <div style={{fontSize: 27, fontWeight: 800, color: NAVY, lineHeight: 1.05}}>{en}</div>
                  <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.1}}>{ru}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </>
    );
    return (
      <>
        {f >= sh && (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${0.9 + 0.1 * open})`, transformOrigin: '970px 560px', opacity: clamp01(open * 1.6)}}>
            <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, clipPath: `inset(${FR.y0}px ${1920 - FR.x1}px ${1080 - FR.y1}px ${FR.x0}px round 24px)`}}>{strip}</div>
            <div style={{position: 'absolute', left: FR.x0 - 2, top: FR.y0 - 2, width: FR.x1 - FR.x0 + 4, height: FR.y1 - FR.y0 + 4, border: `5px solid ${NAVY}`, borderRadius: 26, boxSizing: 'border-box', boxShadow: '0 8px 0 rgba(33,41,63,0.10)'}} />
          </div>
        )}
        <TC f={f} a={sh} out={ly - 6} term="Five ways to build the layers" def="Layering · Limiting · Diversity · Obscurity · Simplicity." ru="пять способов строить слои защиты" />
        <TC f={f} a={ly} out={lm - 6} term="Layering" def="Multiple defenses work together; each layer harder to pass." hl={['Multiple defenses']} ru="несколько слоёв подряд" />
        <TC f={f} a={lm} out={dv - 6} term="Limiting" def="Each user gets only the access needed for the job (least privilege)." hl={['only the access needed']} ru="доступ только тем, кому нужно" />
        <TC f={f} a={dv} out={ob - 6} term="Diversity" def="The layers must be different: other vendors, other methods." hl={['different']} ru="разные замки: один трюк не откроет всё" />
        <TC f={f} a={ob} out={sm - 6} term="Obscurity" def="Do not reveal the OS, the equipment or details in error messages." hl={['not reveal']} ru="не показывай, какая у тебя система" />
        <TC f={f} a={sm} term="Simplicity" def="Simple inside, complex outside: complicated rules get bypassed." hl={['Simple inside', 'complicated rules get bypassed']} ru="просто изнутри, сложно снаружи" />
      </>
    );
  },
  bot: (f) => {
    const sh = C('b42.shop'), ly = C('b42.layer'), lm = C('b42.limit'), dv = C('b43.div'), ob = C('b43.obs'), sm = C('b43.simple');
    return B({
      pose: ps(f, [[0, 'explain'], [ly, 'point'], [lm, 'point'], [lm + 60, 'explain'], [dv, 'point'], [ob, 'think'], [sm, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [ly + 40, 'happy'], [lm, 'neutral'], [sm, 'happy']]),
      gaze: gz(f, [[0, [960, 600]], [ly, [1020, 680]], [lm, [960, 520]], [dv, [860, 700]], [ob, [960, 520]], [sm, [960, 700]]]),
    });
  },
  stu: (f) => {
    const ly = C('b42.layer'), dv = C('b43.div'), ob = C('b43.obs'), sm = C('b43.simple');
    return S({
      pose: ps(f, [[0, 'think'], [ly + 40, 'idle'], [dv + 30, 'thumb'], [ob, 'idle'], [sm + 30, 'thumb']]),
      emo: em(f, [[0, 'think'], [ly + 40, 'happy'], [ob, 'surprised'], [sm, 'happy']]),
      gaze: gz(f, [[0, [960, 600]], [ly, [1020, 680]], [dv, [860, 700]], [ob, [960, 520]], [sm, [960, 700]]]),
    });
  },
};

/* ================================================================== 13 · recap */
const RX = [560, 840, 1120, 1400];
function RCard({i, f, a, glow, bounce, away}: {i: number; f: number; a: number; glow: boolean; bounce: number; away: number}) {
  if (f < a) return null;
  const p = prog(f, a, 12);
  const pic: React.ReactNode[] = [];
  if (i === 0) pic.push(<Pc key="s" src={L('stool')} x={125} y={100} h={130} />);
  if (i === 1) {
    pic.push(
      <svg key="b" width={250} height={200} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={30} y={48} width={190} height={16} fill="#C98A4B" stroke={NAVY} strokeWidth={3} />
        <line x1={36} y1={36} x2={214} y2={36} stroke={NAVY} strokeWidth={5} strokeLinecap="round" />
        {[46, 125, 204].map((x) => <line key={x} x1={x} y1={36} x2={x} y2={48} stroke={NAVY} strokeWidth={4} />)}
      </svg>,
    );
    [60, 125, 190].forEach((x, k) => pic.push(<Pc key={'p' + k} src={L('pillar')} x={x} y={156} h={90} w={54} bottom filter={k === 1 ? glowF(COL.green, 0.7) : undefined} />));
  }
  if (i === 2) [[L('safe'), 50], [L('armored_truck'), 125], [L('cashier'), 202]].forEach(([s, x], k) => pic.push(<Pc key={k} src={s as string} x={x as number} y={100} h={50} />));
  if (i === 3) pic.push(<Pc key="c" src={L('castle')} x={125} y={100} h={130} />);
  const EN = [['C · I · A'], ['No single', 'point of failure'], ['At rest ·', 'In transit ·', 'In process'], ['Defense-in-depth']][i];
  const RU = [['не видят ·', 'верные · доступны'], ['всегда запас: N+1'], ['лежат · едут ·', 'в работе'], ['защита слоями']][i];
  return (
    <div style={{position: 'absolute', left: RX[i] - 125, top: 340 + bounce + 60 * away, width: 250, height: 440, transform: `perspective(900px) rotateY(${90 * (1 - p)}deg)`, opacity: (1 - away) * clamp01(p * 3), background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 22, boxSizing: 'border-box', boxShadow: glow ? `0 0 0 7px ${COL.yellow}, 0 8px 0 rgba(33,41,63,0.10)` : '0 8px 0 rgba(33,41,63,0.10)', fontFamily: FONT, textAlign: 'center'}}>
      {pic}
      <div style={{position: 'absolute', left: 8, right: 8, top: 196}}>
        {EN.map((t, k) => <div key={k} style={{fontSize: i === 0 ? 40 : i === 3 ? 26 : 27, fontWeight: 800, color: NAVY, lineHeight: 1.15, whiteSpace: 'nowrap'}}>{t}</div>)}
        <div style={{height: 8}} />
        {RU.map((t, k) => <div key={k} style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.22, whiteSpace: 'nowrap'}}>{t}</div>)}
      </div>
      <div style={{position: 'absolute', left: -14, top: -14, width: 42, height: 42, borderRadius: 21, background: COL.yellow, border: `4px solid ${NAVY}`, boxSizing: 'border-box', fontSize: 22, fontWeight: 900, color: NAVY, lineHeight: '34px'}}>{i + 1}</div>
    </div>
  );
}
const recap: SceneDef = {
  id: 'recap',
  tint: ['#EEF1FB', '#D9DFF5'],
  Stage: ({f}) => {
    const r = [C('b44.r1'), C('b44.r2'), C('b44.r3'), C('b44.r4')], got = C('s08.got'), nx = C('b45.next');
    const away = prog(f, nx, 16);
    const cur = r.reduce((k, a, i) => (f >= a ? i : k), -1);
    const fence = prog(f, nx + 14, 20);
    return (
      <>
        <TC f={f} a={r[0] - 10} out={nx} term="Remember" ru="запомни главное" small />
        {away < 1 && r.map((a, i) => <RCard key={i} i={i} f={f} a={a} glow={i === cur && f < got} bounce={hop(f, got + i * 3, 12, 16)} away={away} />)}
        {f >= nx + 8 && <Pc src={K('factory')} x={960} y={840 + (1 - soft(f, nx + 8, 120)) * 60} h={280} bottom op={fadeIn(f, nx + 8, 8)} />}
        {fence > 0 && (
          <Svg>
            {[0, 1, 2, 3, 4, 5].map((k) => {
              const x = 610 + k * 40, t = clamp01(fence * 6 - k);
              return t > 0 ? <path key={k} d={`M ${x} 840 L ${x} ${840 - 70 * t} L ${x + 12} ${828 - 70 * t} L ${x + 24} ${840 - 70 * t} L ${x + 24} 840 Z`} fill="#FFFBF2" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" /> : null;
            })}
            {fence > 0.5 && <rect x={600} y={790} width={240 * clamp01(fence * 2 - 1)} height={12} rx={5} fill="#E9D8B6" stroke={NAVY} strokeWidth={3} />}
          </Svg>
        )}
        {f >= nx + 24 && (
          <div style={{position: 'absolute', left: 1200, top: 590, width: 100, height: 100, transform: `scale(${pop(f, nx + 24)}) rotateY(${osc(f, 2.5, 35)}deg)`}}>
            <Ic n="card" x={50} y={50} s={100} />
          </div>
        )}
      </>
    );
  },
  bot: (f) => {
    const r = [C('b44.r1'), C('b44.r2'), C('b44.r3'), C('b44.r4')], s8 = LS('s08'), nx = C('b45.next');
    return B({
      pose: ps(f, [[0, 'explain'], [r[0] + 4, 'point'], [r[1] - 2, 'explain'], [r[1] + 4, 'point'], [r[2] - 2, 'explain'], [r[2] + 4, 'point'], [r[3] - 2, 'explain'], [r[3] + 4, 'point'], [s8, 'idle'], [nx, 'wave'], [nx + 30, 'point']]),
      emo: em(f, [[0, 'neutral'], [s8, 'happy'], [nx + 30, 'neutral']]),
      gaze: gz(f, [[0, [RX[0], 560]], [r[1], [RX[1], 560]], [r[2], [RX[2], 560]], [r[3], [RX[3], 560]], [s8, STU_EYE()], [nx + 30, [720, 780]]]),
    });
  },
  stu: (f) => {
    const got = C('s08.got'), nx = C('b45.next');
    return S({
      pose: ps(f, [[0, 'think'], [got, 'thumb'], [nx, 'idle']]),
      emo: em(f, [[0, 'think'], [got, 'happy'], [nx, 'surprised']]),
      gaze: gz(f, [[0, [960, 560]], [got, BOT_EYE()], [nx, [960, 700]]]),
      jump: hop(f, got, 16, 40),
    });
  },
};

export const LP07: LectureDef = {
  id: 'lp07',
  num: 7,
  title: 'Principles and Defense in Depth',
  titleRu: 'Принципы и защита слоями',
  tl: TLJ,
  dir: 'lp07',
  man: {},
  scenes: [cia, guard, bridge, nines, states, leaks, cube, docs, assets, castle, artichoke, five, recap],
};
