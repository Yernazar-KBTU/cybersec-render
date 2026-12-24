/* Part 6 of the main video: Endpoint Protection and Vulnerability Assessment. 13 scenes, one big metaphor each. */
import React from 'react';
import {Img, staticFile} from 'remotion';
import SIZES from '../data/img_sizes.json';
import TLJ from '../data/lp06_timeline.json';
import {C, COL, LE, LS, NAVY, at, clamp01, fadeIn, lerp, osc, pop, prog, rnd, scene, soft} from '../lib/anim';
import {BigText, Bubble, Burst, Check, FONT, HL, HText, NoSign, StampX} from '../lib/ui';
import {Gauge, Packet, Paged} from '../lib/kit';
import {Emo} from '../lib/Char';
import {B, BOT_EYE, LectureDef, S, STU_EYE, SceneDef} from '../scenes/common';

/* ------------------------------------------------------------------ small helpers */
type P2 = [number, number];
const SZ = SIZES as unknown as Record<string, [number, number]>;
const GR = '#66728C';
const ar = (src: string) => (SZ[src] ? SZ[src][0] / SZ[src][1] : 1);
const wOf = (src: string, h: number) => h * ar(src);
const L = (n: string) => 'lp06/' + n;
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
const qPt = (t: number, x1: number, y1: number, cx: number, cy: number, x2: number, y2: number): P2 => [(1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2, (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2];
const shk = (f: number, a: number, d = 14, amp = 8) => (f >= a && f < a + d ? Math.sin((f - a) * 2.3) * amp * (1 - (f - a) / d) : 0);
const lin = (f: number, a: number, d: number) => clamp01((f - a) / d);
/** walking bob while a <= f < a + d */
const stepY = (f: number, a: number, d: number, amp = 6) => (f >= a && f < a + d ? -Math.abs(Math.sin(((f - a) / 7) * Math.PI)) * amp : 0);
const fall2 = (f: number, a: number, d: number, h: number) => (f < a ? -h : f < a + d ? -h * (1 - ((f - a) / d) ** 2) : 0);

const Svg: React.FC<{op?: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({op = 1, children, style}) =>
  op <= 0 ? null : <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: Math.min(1, op), ...style}}>{children}</svg>;
/** full-stage group: transform around (ox, oy) */
const Grp: React.FC<{sc?: number; op?: number; ox?: number; oy?: number; rot?: number; dx?: number; dy?: number; filter?: string; children?: React.ReactNode}> = ({sc = 1, op = 1, ox = 960, oy = 540, rot = 0, dx = 0, dy = 0, filter, children}) =>
  op <= 0.001 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: Math.min(1, op), transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${sc})`, transformOrigin: `${ox}px ${oy}px`, filter}}>{children}</div>
  );
/** picture by path with separate x / y scale (squash), centred or standing on its bottom point */
function Im({src, x, y, h, sx = 1, sy = 1, rot = 0, op = 1, bottom = false, flip = false, filter, ox}: {src: string; x: number; y: number; h: number; sx?: number; sy?: number; rot?: number; op?: number; bottom?: boolean; flip?: boolean; filter?: string; ox?: string}) {
  const w = wOf(src, h);
  if (op <= 0 || Math.abs(sx) <= 0.001 || Math.abs(sy) <= 0.001) return null;
  return <Img src={staticFile(src + '.png')} style={{position: 'absolute', left: x - w / 2, top: bottom ? y - h : y - h / 2, width: w, height: h, opacity: Math.min(1, op), transformOrigin: ox ?? (bottom ? '50% 100%' : '50% 50%'), transform: `rotate(${rot}deg) scale(${(flip ? -1 : 1) * sx}, ${sy})`, filter}} />;
}

/** label chip centred at (x, y): EN bold over a small RU line */
function Chip({f, a, out, x, y, en, ru, dot, g = 0, gc = COL.yellow, w, size = 28, bg = '#fff', op = 1}: {f: number; a: number; out?: number; x: number; y: number; en: string; ru?: string; dot?: string; g?: number; gc?: string; w?: number; size?: number; bg?: string; op?: number}) {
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
      </div>
    </div>
  );
}

/** compact term card at the top (y 18 to at most ~210): term, slide definition, RU line */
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

/** caption: EN over RU, centred at (x, y) without a box */
const Cp: React.FC<{x: number; y: number; en: string; ru?: string; op?: number; sc?: number; size?: number; col?: string}> = ({x, y, en, ru, op = 1, sc = 1, size = 26, col = NAVY}) =>
  op <= 0 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${sc})`, opacity: Math.min(1, op), textAlign: 'center', fontFamily: FONT, whiteSpace: 'nowrap', textShadow: '0 0 6px #fff, 0 0 3px #fff'}}>
      <div style={{fontSize: size, fontWeight: 800, color: col, lineHeight: 1.1}}>{en}</div>
      {ru && <div style={{fontSize: 20, fontWeight: 600, color: GR, lineHeight: 1.15}}>{ru}</div>}
    </div>
  );
/** white note EN + RU centred at (x, y) */
const Nt: React.FC<{x: number; y: number; en: string; ru?: string; op?: number; sc?: number; size?: number; bg?: string}> = ({x, y, en, ru, op = 1, sc = 1, size = 26, bg = '#fff'}) =>
  op <= 0 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${sc})`, opacity: Math.min(1, op), background: bg, border: `3px solid ${NAVY}`, borderRadius: 14, padding: '5px 16px 6px', fontFamily: FONT, textAlign: 'center', whiteSpace: 'nowrap', boxShadow: '0 5px 0 rgba(33,41,63,0.10)'}}>
      <div style={{fontSize: size, fontWeight: 800, color: NAVY, lineHeight: 1.12}}>{en}</div>
      {ru && <div style={{fontSize: 20, fontWeight: 500, color: GR, lineHeight: 1.18}}>{ru}</div>}
    </div>
  );

/** simple camera: scale keyframes [frame, scale] eased over d frames around (ox, oy) */
function Cam0({f, k, ox, oy, d = 18, children}: {f: number; k: [number, number][]; ox: number; oy: number; d?: number; children?: React.ReactNode}) {
  let s = k.length && k[0][0] <= 0 ? k[0][1] : 1;
  for (const [a, v] of k) {
    if (a <= 0) continue;
    const t = prog(f, a, d);
    if (t <= 0) break;
    s = lerp(s, v, t);
  }
  return <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: `${ox}px ${oy}px`}}>{children}</div>;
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

/** desktop monitor: screen w×h centred at (x, y), stand below */
function Mon({x, y, w, h, scr = '#CFE3FF', op = 1, sc = 1, children}: {x: number; y: number; w: number; h: number; scr?: string; op?: number; sc?: number; children?: React.ReactNode}) {
  if (op <= 0 || sc <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h + 30, opacity: Math.min(1, op), transform: `scale(${sc})`, transformOrigin: '50% 100%'}}>
      <div style={{position: 'absolute', left: w / 2 - w * 0.08, top: h - 6, width: w * 0.16, height: 26, background: '#9AA6C2', border: `4px solid ${NAVY}`, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: w / 2 - w * 0.22, top: h + 16, width: w * 0.44, height: 14, background: '#9AA6C2', border: `4px solid ${NAVY}`, borderRadius: 7, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, background: '#3B4766', border: `5px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', boxShadow: '0 6px 0 rgba(33,41,63,0.12)'}}>
        <div style={{position: 'absolute', left: 6, top: 6, right: 6, bottom: 6, background: scr, borderRadius: 7, overflow: 'hidden'}}>{children}</div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ small svg pieces (groups for <Svg>) */
/** door badge 34×48; open 0..1 swings the leaf */
const DoorB: React.FC<{x: number; y: number; open?: number; sc?: number}> = ({x, y, open = 0, sc = 1}) =>
  sc <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <rect x={-17} y={-24} width={34} height={48} rx={4} fill="#FFE38A" stroke={NAVY} strokeWidth={3.5} />
      <g transform={`translate(-13 0) scale(${1 - 0.7 * open} 1)`}>
        <rect x={0} y={-20} width={26} height={42} rx={3} fill="#B8744A" stroke={NAVY} strokeWidth={3} />
        <circle cx={20} cy={3} r={2.8} fill={COL.yellow} stroke={NAVY} strokeWidth={1.5} />
      </g>
    </g>
  );
/** green shield badge 40×50 */
const ShieldB: React.FC<{x: number; y: number; sc?: number}> = ({x, y, sc = 1}) =>
  sc <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <path d="M0 -24 L20 -16 V2 C20 14 10 21 0 25 C-10 21 -20 14 -20 2 V-16 Z" fill={COL.green} stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M-8 1 L-2 7 L9 -6" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
/** person badge (round) */
const PersonB: React.FC<{x: number; y: number; sc?: number; col?: string}> = ({x, y, sc = 1, col = COL.coral}) =>
  sc <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <circle r={21} fill="#fff" stroke={NAVY} strokeWidth={3.5} />
      <circle cy={-5} r={6.5} fill={col} stroke={NAVY} strokeWidth={2.5} />
      <path d="M-11 14 C-10 4 10 4 11 14 Z" fill={col} stroke={NAVY} strokeWidth={2.5} strokeLinejoin="round" />
    </g>
  );
/** radio waves: 3 arcs opening toward angle ang (deg) */
const Waves: React.FC<{x: number; y: number; ang?: number; f: number; r0?: number; col?: string; op?: number; span?: number}> = ({x, y, ang = -90, f, r0 = 12, col = COL.teal, op = 1, span = 30}) =>
  op <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${ang})`} opacity={Math.min(1, op)}>
      {[0, 1, 2].map((i) => {
        const k = (f / 24 + i / 3) % 1;
        const r = r0 + span * k;
        return <path key={i} d={`M ${(r * Math.cos(-0.7)).toFixed(1)} ${(r * Math.sin(-0.7)).toFixed(1)} A ${r} ${r} 0 0 1 ${(r * Math.cos(0.7)).toFixed(1)} ${(r * Math.sin(0.7)).toFixed(1)}`} fill="none" stroke={col} strokeWidth={5} strokeLinecap="round" opacity={1 - k} />;
      })}
    </g>
  );
/** gold padlock ≈ 28×36 at s = 1 */
const Lock: React.FC<{x: number; y: number; s?: number; sc?: number; col?: string}> = ({x, y, s = 1, sc = 1, col = COL.yellow}) =>
  sc <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s * sc})`}>
      <path d="M-8 -4 V-11 A8 8 0 0 1 8 -11 V-4" fill="none" stroke={NAVY} strokeWidth={4} />
      <rect x={-14} y={-5} width={28} height={22} rx={5} fill={col} stroke={NAVY} strokeWidth={3.5} />
      <circle cx={0} cy={4} r={3} fill={NAVY} />
    </g>
  );
/** magnifier (lens radius r) */
const Mag: React.FC<{x: number; y: number; r?: number; rot?: number; op?: number}> = ({x, y, r = 40, rot = 0, op = 1}) =>
  op <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={Math.min(1, op)}>
      <line x1={r * 0.7} y1={r * 0.7} x2={r * 1.75} y2={r * 1.75} stroke={NAVY} strokeWidth={r * 0.42} strokeLinecap="round" />
      <line x1={r * 0.76} y1={r * 0.76} x2={r * 1.69} y2={r * 1.69} stroke="#B07A4F" strokeWidth={r * 0.24} strokeLinecap="round" />
      <circle r={r} fill="rgba(206,236,255,0.45)" stroke={NAVY} strokeWidth={r * 0.17} />
      <path d={`M ${-r * 0.58} ${-r * 0.16} A ${r * 0.6} ${r * 0.6} 0 0 1 ${-r * 0.16} ${-r * 0.58}`} fill="none" stroke="#fff" strokeWidth={r * 0.13} strokeLinecap="round" />
    </g>
  );
/** document icon w×h centred; col = paper, ln = line colour */
const DocI: React.FC<{x: number; y: number; w?: number; h?: number; col?: string; ln?: string; scr?: number; op?: number; sc?: number}> = ({x, y, w = 50, h = 62, col = '#fff', ln = '#C2CCDC', scr = 0, op = 1, sc = 1}) => {
  if (op <= 0 || sc <= 0.001) return null;
  const c = w * 0.28;
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, op)}>
      <path d={`M${-w / 2} ${-h / 2} H${w / 2 - c} L${w / 2} ${-h / 2 + c} V${h / 2} H${-w / 2} Z`} fill={col} stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
      <path d={`M${w / 2 - c} ${-h / 2} V${-h / 2 + c} H${w / 2}`} fill="#DDE3EE" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
      {scr < 0.5
        ? [0.38, 0.55, 0.72].map((t, i) => <rect key={i} x={-w * 0.32} y={-h / 2 + h * t} width={w * (i === 1 ? 0.45 : 0.62)} height={Math.max(3, h * 0.065)} rx={2} fill={ln} />)
        : <text x={0} y={h * 0.16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={w * 0.3} fill={GR}>#%&@</text>}
    </g>
  );
};
/** red monster face (small, svg) for posters */
const MonFace: React.FC<{x: number; y: number; s?: number; col?: string}> = ({x, y, s = 1, col = COL.red}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-14, -5, 5, 14].map((dx, i) => <path key={i} d={`M ${dx - 5} -12 L ${dx} -24 L ${dx + 5} -12 Z`} fill={col} stroke={NAVY} strokeWidth={2.5} strokeLinejoin="round" />)}
    <ellipse cx={0} cy={0} rx={20} ry={16} fill={col} stroke={NAVY} strokeWidth={3} />
    <circle cx={-7} cy={-3} r={4.5} fill="#fff" stroke={NAVY} strokeWidth={2} />
    <circle cx={7} cy={-3} r={4.5} fill="#fff" stroke={NAVY} strokeWidth={2} />
    <circle cx={-6} cy={-2} r={2} fill={NAVY} />
    <circle cx={8} cy={-2} r={2} fill={NAVY} />
    <path d="M-8 7 Q0 12 8 7" fill="#fff" stroke={NAVY} strokeWidth={2.5} strokeLinejoin="round" />
  </g>
);

/* =================================================================== 1 BORDERLESS: the wall that melts */
const WX0 = 811, WY0 = 421, WX1 = 1109, WY1 = 744, WT = 18, GATE0 = 935, GATE1 = 985;
type Brick = {x: number; y: number; w: number; h: number; d: number};
const WALL: Brick[] = (() => {
  const out: Brick[] = [];
  const BL = 33.1;
  const dist = (cx: number, cy: number, s: string) => {
    if (s === 'b') return Math.abs(cx - 960);
    if (s === 'l') return 960 - WX0 + (WY1 - cy);
    if (s === 'r') return WX1 - 960 + (WY1 - cy);
    return Math.min(960 - WX0 + (WY1 - WY0) + (cx - WX0), WX1 - 960 + (WY1 - WY0) + (WX1 - cx));
  };
  const add = (x: number, y: number, w: number, h: number, s: string) => out.push({x, y, w, h, d: dist(x + w / 2, y + h / 2, s)});
  for (let x = WX0; x < WX1 - 3; x += BL) add(x, WY0, Math.min(BL, WX1 - x), WT, 't');
  for (let x = WX0; x < GATE0 - 3; x += 31) add(x, WY1 - WT, Math.min(31, GATE0 - x), WT, 'b');
  for (let x = GATE1; x < WX1 - 3; x += 31) add(x, WY1 - WT, Math.min(31, WX1 - x), WT, 'b');
  for (let y = WY0 + WT; y < WY1 - WT - 3; y += 31.5) {
    add(WX0, y, WT, Math.min(31.5, WY1 - WT - y), 'l');
    add(WX1 - WT, y, WT, Math.min(31.5, WY1 - WT - y), 'r');
  }
  return out;
})();
const WDMAX = Math.max(...WALL.map((b) => b.d));
/** device boxes: [src, cx, cy, h] */
const LAP: [number, number, number] = [560, 330, 120];
const PHN: [number, number, number] = [1360, 326, 130];
const OVN: [number, number, number] = [520, 552, 136];
const CAMR: [number, number, number] = [1400, 560, 110];
const BLB: [number, number, number] = [560, 795, 110];
const box = (src: string, d: [number, number, number]) => {
  const w = wOf(src, d[2]);
  return {x0: d[0] - w / 2, x1: d[0] + w / 2, y0: d[1] - d[2] / 2, y1: d[1] + d[2] / 2};
};
const NETL: [number, number, number, number][] = [[640, 360, 818, 440], [1325, 330, 1102, 430], [588, 556, 809, 580], [1340, 560, 1111, 580], [604, 780, 835, 744]];
/** a small house (Макс at home) in the box 1255–1385 × 735–845 */
const MiniHouse: React.FC<{lit?: number}> = ({lit = 1}) => (
  <g>
    <rect x={1266} y={784} width={108} height={61} rx={4} fill="#FFF6E5" stroke={NAVY} strokeWidth={4} />
    <path d="M 1255 790 L 1320 737 L 1385 790 Z" fill={COL.coral} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
    <rect x={1288} y={806} width={26} height={39} rx={3} fill="#B8744A" stroke={NAVY} strokeWidth={3} />
    <rect x={1330} y={800} width={30} height={24} rx={3} fill={lit > 0.5 ? '#FFE38A' : '#CFE3FF'} stroke={NAVY} strokeWidth={3} />
    <line x1={1345} y1={800} x2={1345} y2={824} stroke={NAVY} strokeWidth={2} />
  </g>
);
/** VPN pipe from the house to the wall, drawn up to p (0..1) */
const VPN_PTS: P2[] = [[1253, 790], [1085, 790], [1085, 748]];
const VpnPipe: React.FC<{p: number; f: number; g?: number}> = ({p, f, g = 0}) => {
  if (p <= 0) return null;
  const segL = [168, 42], tot = 210;
  let rem = p * tot;
  const pts: P2[] = [VPN_PTS[0]];
  for (let i = 0; i < 2 && rem > 0; i++) {
    const k = Math.min(1, rem / segL[i]);
    pts.push([lerp(VPN_PTS[i][0], VPN_PTS[i + 1][0], k), lerp(VPN_PTS[i][1], VPN_PTS[i + 1][1], k)]);
    rem -= segL[i];
  }
  const d = 'M ' + pts.map((q) => q.join(' ')).join(' L ');
  const ringsX = [1220, 1180, 1125].filter((x) => pts[pts.length - 1][0] <= x || pts.length > 2);
  return (
    <g>
      <path d={d} fill="none" stroke={NAVY} strokeWidth={28} strokeLinejoin="round" />
      <path d={d} fill="none" stroke={g > 0.5 ? '#B9E6A8' : '#C9D2E3'} strokeWidth={20} strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#fff" strokeWidth={4} strokeLinejoin="round" opacity={0.6} transform="translate(0 -5)" />
      {ringsX.map((x) => <rect key={x} x={x - 5} y={775} width={10} height={30} rx={3} fill="#9AA6C2" stroke={NAVY} strokeWidth={3} />)}
      {p > 0.5 && <Lock x={1160} y={791} s={0.62} sc={pop(f, 0) * 1} />}
    </g>
  );
};

const borderless: SceneDef = {
  id: 'borderless',
  tint: ['#EAF4FB', '#CFE6F5'],
  Stage: ({f}) => {
    const lk = C('b01.link'), ft = C('b01.forty'), ph = C('b01.phones'), ov = C('b01.ovens'), ep = C('b02.endpoint'), it = C('b03.iot'), by = C('b04.byod'), hm = C('b05.home'), fd = C('b05.fade'), bl = C('b05.bl'), gs = C('s01.guess'), dr = C('b06.door'), ins = C('b06.inside'), sp = C('b06.spring'), bo = C('b07.both');
    const e7 = LE('b07');
    const lapA = ft + 6;
    const cb = 1 - prog(f, ft, 12);
    const fr = soft(f, lk + 4, 120);
    // laptop state
    const red = f >= ins ? Math.min(prog(f, ins, 8), 1 - prog(f, bo, 14)) : 0;
    const sq = f >= sp && f < sp + 10 ? Math.sin(((f - sp) / 10) * Math.PI) : 0;
    const lb = box(L('laptop'), LAP), pb = box(L('smartphone'), PHN), obx = box(L('smart_oven'), OVN), cbx = box(PO('l10_5'), CAMR), bbx = box(L('smart_bulb'), BLB);
    const hb = {x0: 1255, x1: 1385, y0: 735, y1: 845};
    const devs = [lb, pb, obx, cbx, bbx, hb];
    const devA = [lapA, ph, ov, ep, ep + 4, hm];
    const ghost = vis(f, lapA + 4, it, 10) * prog(f, lapA + 4, 10);
    // lines
    const stretch = prog(f, bl, 16);
    const green = prog(f, bo, 10);
    // ball
    const bt = lin(f, sp + 4, 24);
    const [bx, byy] = qPt(prog(f, sp + 4, 24, (x) => x), 560, 268, 880, 170, 1200, 525);
    const hit = sp + 28;
    const srvA = sp - 2;
    const srvGlow = Math.max(pulse(f, hit, 3, 10), 0);
    const camS = 1.04 - 0.04 * prog(f, fd, 20);
    const radio = vis(f, it, by + 30, 12);
    return (
      <>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${camS})`, transformOrigin: '960px 560px'}}>
          {/* network lines (under everything) */}
          {f >= ep && (
            <Svg>
              {NETL.map(([x1, y1, x2, y2], i) => {
                const p = prog(f, ep + 4 + 3 * i, 12);
                if (p <= 0) return null;
                const ex = lerp(x2, 960, 0.3 * stretch), ey = lerp(y2, 580, 0.3 * stretch);
                const xe = lerp(x1, ex, p), ye = lerp(y1, ey, p);
                const pk = pulse(f, bl + 4, 1, 18);
                return (
                  <g key={i}>
                    <line x1={x1} y1={y1} x2={xe} y2={ye} stroke={NAVY} strokeOpacity={0.55 * (1 - green)} strokeWidth={5 + 3 * pk} strokeDasharray="14 11" strokeDashoffset={-f * 1.1} strokeLinecap="round" />
                    {green > 0 && <line x1={x1} y1={y1} x2={xe} y2={ye} stroke={COL.green} strokeOpacity={green} strokeWidth={6} strokeLinecap="round" />}
                    <circle cx={x1} cy={y1} r={9 + 3 * pulse(f, ep + 16 + 3 * i, 2, 12)} fill={COL.yellow} stroke={NAVY} strokeWidth={3} />
                  </g>
                );
              })}
            </Svg>
          )}
          {/* VPN pipe */}
          <Svg><VpnPipe p={prog(f, hm + 10, 14)} f={f} g={green} /></Svg>
          {/* the wall */}
          {f >= lk && (
            <Svg>
              {WALL.map((b, i) => {
                const a = lk + 2 + Math.round(14 * (b.d / WDMAX));
                if (f < a) return null;
                const p = pop(f, a, 220, 12);
                const c0 = fd + Math.round(20 * (b.d / WDMAX));
                const fl = f >= c0 ? clamp01((f - c0) / 10) ** 2 : 0;
                const op = 1 - clamp01((f - c0 - 3) / 8);
                if (op <= 0) return null;
                const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
                return (
                  <g key={i} opacity={op} transform={`translate(${cx} ${cy + 30 * fl}) rotate(${(i % 2 ? 1 : -1) * 22 * fl}) scale(${p})`}>
                    <rect x={-b.w / 2 + 1} y={-b.h / 2 + 1} width={b.w - 2} height={b.h - 2} rx={3} fill={i % 3 === 0 ? '#C9603F' : '#D9774F'} stroke={NAVY} strokeWidth={3} />
                    <line x1={-b.w / 2 + 6} y1={-b.h / 2 + 5.5} x2={b.w / 2 - 7} y2={-b.h / 2 + 5.5} stroke="#F2A47F" strokeWidth={2.5} strokeLinecap="round" />
                  </g>
                );
              })}
            </Svg>
          )}
          {/* the office */}
          {f >= lk + 4 && <Im src={K('factory')} x={960} y={690 + 40 * (1 - fr)} h={220} bottom op={fadeIn(f, lk + 4, 8)} />}
          {/* callback: Windows and Linux are safe */}
          {cb > 0 && f >= lk + 6 && (
            <Mon x={600} y={560} w={170} h={130} sc={pop(f, lk + 6) * cb} op={cb}>
              <svg width={158} height={118} style={{position: 'absolute', left: 0, top: 0}}>
                {[[0, 0, COL.coral], [1, 0, COL.green], [0, 1, COL.blue], [1, 1, COL.yellow]].map(([i, j, c]) => <rect key={`${i}${j}`} x={52 + (i as number) * 29} y={30 + (j as number) * 29} width={25} height={25} rx={3} fill={c as string} stroke={NAVY} strokeWidth={2.5} />)}
              </svg>
            </Mon>
          )}
          {cb > 0 && f >= lk + 10 && <Im src={PO('l14_1')} x={1320} y={560} h={170} sx={pop(f, lk + 10) * cb} sy={pop(f, lk + 10) * cb} op={cb} />}
          {cb > 0 && (
            <Grp op={cb}>
              <Check f={f} at={lk + 16} x={600} y={440} size={60} />
              <Check f={f} at={lk + 20} x={1320} y={415} size={60} />
              <Cp x={600} y={694} en="Windows" op={fadeIn(f, lk + 18, 8)} />
              <Cp x={1320} y={683} en="Linux" op={fadeIn(f, lk + 22, 8)} />
            </Grp>
          )}
          {/* devices */}
          {ghost > 0 && [2, 1].map((k) => <Im key={k} src={L('laptop')} x={LAP[0] - 11 * k * ghost} y={LAP[1] - 8 * k * ghost} h={LAP[2]} op={(k === 1 ? 0.45 : 0.25) * ghost} />)}
          {f >= lapA && (
            <Im src={L('laptop')} x={LAP[0] + shk(f, ins, 16, 7)} y={LAP[1] + LAP[2] / 2} bottom h={LAP[2]} sx={pop(f, lapA) * (1 + 0.12 * sq)} sy={pop(f, lapA) * (1 - 0.2 * sq)} filter={glowF(COL.red, red)} />
          )}
          {red > 0 && f >= ins + 6 && <Im src={L('mon_red')} x={573} y={318 + 4 * osc(f, 0.6)} h={40} sx={pop(f, ins + 6)} sy={pop(f, ins + 6)} op={red} />}
          <BigText f={f} at={lapA + 8} out={it} x={712} y={296} text="×40" size={56} color={COL.yellow} />
          {f >= ph && <Im src={L('smartphone')} x={PHN[0] + shk(f, ph + 6, 10, 6)} y={PHN[1] + hop(f, by, 14, 20)} h={PHN[2]} sx={pop(f, ph, 200, 10)} sy={pop(f, ph, 200, 10)} />}
          {f >= ov && <Im src={L('smart_oven')} x={OVN[0]} y={OVN[1]} h={OVN[2]} sx={pop(f, ov)} sy={pop(f, ov)} rot={osc(f, 1.4, 1)} filter={glowF(COL.yellow, Math.max(pulse(f, ov + 8, 2, 16), 0.7 * pulse(f, it, 3, 14)))} />}
          {f >= ep && <Im src={PO('l10_5')} x={CAMR[0]} y={CAMR[1]} h={CAMR[2]} sx={pop(f, ep)} sy={pop(f, ep)} rot={osc(f, 2.4, 3)} filter={glowF(COL.teal, 0.7 * pulse(f, it, 3, 14))} />}
          {f >= ep + 4 && <Im src={L('smart_bulb')} x={BLB[0]} y={BLB[1]} h={BLB[2]} sx={pop(f, ep + 4)} sy={pop(f, ep + 4)} filter={glowF(COL.yellow, Math.max(0.35, 0.8 * pulse(f, it, 3, 14)))} />}
          {f >= hm && (
            <Svg op={fadeIn(f, hm, 8)}>
              <g transform={`translate(0 ${40 * (1 - soft(f, hm, 130))})`}><MiniHouse lit={1} /></g>
            </Svg>
          )}
          {f >= hm + 4 && <Im src={K('max')} x={1462} y={845 + 40 * (1 - soft(f, hm + 4, 130))} bottom h={120} op={fadeIn(f, hm + 4, 8)} />}
          {/* server (target of the attack from inside) */}
          {f >= srvA && <Im src={PO('l14_1')} x={1200 + shk(f, hit, 16, 8)} y={600} h={150} sx={pop(f, srvA)} sy={pop(f, srvA)} filter={glowF(COL.red, srvGlow * (1 - green))} />}
          {/* badges */}
          <Svg>
            <Waves x={cbx.x0 + 30} y={cbx.y0 - 4} ang={-120} f={f} op={radio} col={COL.teal} />
            {f >= by + 6 && <PersonB x={PHN[0]} y={PHN[1] + 8} sc={pop(f, by + 6)} />}
            {f >= dr && f < bo + 18 && devs.map((d, i) => {
              const a = dr + 4 * i;
              if (f < a) return null;
              return <DoorB key={i} x={d.x1 - 8} y={d.y0 + 12} sc={pop(f, a) * (1 - prog(f, bo + 4, 12))} open={prog(f, a + 10, 10)} />;
            })}
            {f >= bo && [...devs, {x0: 1136, x1: 1264, y0: 525, y1: 675}].map((d, i) => {
              const a = bo + 4 + 3 * i;
              if (f < a) return null;
              return <ShieldB key={i} x={d.x0 + 10} y={d.y0 + 14} sc={pop(f, a, 220, 11)} />;
            })}
            {f >= sp + 4 && f < hit + 2 && (
              <g>
                <circle cx={bx} cy={byy} r={17} fill={COL.red} stroke={NAVY} strokeWidth={3.5} />
                <circle cx={bx - 5} cy={byy - 6} r={4.5} fill="#fff" opacity={0.7} />
                {bt > 0.1 && <circle cx={qPt(Math.max(0, prog(f, sp + 4, 24, (x) => x) - 0.08), 560, 268, 880, 170, 1200, 525)[0]} cy={qPt(Math.max(0, prog(f, sp + 4, 24, (x) => x) - 0.08), 560, 268, 880, 170, 1200, 525)[1]} r={10} fill={COL.red} opacity={0.35} />}
              </g>
            )}
          </Svg>
          {f >= hit && f < hit + 16 && <Burst f={f} at={hit} x={1200} y={560} r={80} color={COL.red} />}
          <BigText f={f} at={gs} out={dr} x={960} y={330} text="?" size={100} color={COL.coral} rot={osc(f, 0.7, 8)} />
        </div>
        <Chip f={f} a={it + 6} x={560} y={683} w={260} en="IoT" ru="интернет вещей" dot={COL.teal} g={pulse(f, by + 40, 0, 1)} />
        <Chip f={f} a={by + 4} x={1360} y={448} w={280} en="BYOD" ru="свои устройства" dot={COL.coral} />
        <Chip f={f} a={hm + 24} x={1180} y={728} w={90} en="VPN" />
        <TC f={f} a={ep} out={it - 6} term="Endpoint" def="Hosts on the network that can access or be accessed by other hosts." hl={['access or be accessed']} ru="конечная точка: любое устройство, которое общается по сети" />
        <TC f={f} a={it} out={by - 6} term="IoT" def="Internet of Things: cameras, bulbs, appliances — all are endpoints too." hl={['all are endpoints']} ru="интернет вещей: умные вещи в сети" />
        <TC f={f} a={by} out={bl - 6} term="BYOD" def="Bring Your Own Device: employees use their own devices to access company systems." hl={['their own devices']} ru="сотрудники приносят свои устройства" />
        <TC f={f} a={bl} out={ins - 6} term="Borderless network" def="Many endpoints connect remotely over VPN: the network perimeter is always expanding." hl={['remotely over VPN', 'always expanding']} ru="сеть без границ: граница везде" />
        <TC f={f} a={ins} out={bo - 6} term="Attacks from inside" def="An infiltrated internal host becomes a starting point toward critical servers." hl={['starting point']} ru="заражённый компьютер — трамплин к серверам" />
        <TC f={f} a={bo} out={e7 - 16} term="Protect both" def="Secure the endpoints and the network infrastructure." hl={['endpoints', 'network infrastructure']} ru="охраняем и устройства, и саму сеть" />
      </>
    );
  },
  bot: (f) => {
    const lk = C('b01.link'), ft = C('b01.forty'), ph = C('b01.phones'), ep = C('b02.endpoint'), it = C('b03.iot'), by = C('b04.byod'), hm = C('b05.home'), fd = C('b05.fade'), s1 = LS('s01'), dr = C('b06.door'), ins = C('b06.inside'), sp = C('b06.spring'), bo = C('b07.both');
    return B({
      pose: ps(f, [[0, 'explain'], [ft, 'point'], [ph, 'explain'], [ep, 'point'], [it, 'explain'], [by, 'point'], [fd, 'wave'], [fd + 34, 'explain'], [s1, 'idle'], [dr, 'point'], [ins, 'explain'], [sp, 'point'], [bo, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [fd, 'surprised'], [fd + 40, 'neutral'], [sp, 'worried'], [bo, 'proud']]),
      gaze: gz(f, [[0, [960, 560]], [lk + 30, [600, 520]], [ft, [560, 330]], [ph, [1360, 330]], [ep, [700, 460]], [it, [520, 552]], [by, [1360, 330]], [hm, [1320, 790]], [fd, [960, 560]], [s1, STU_EYE()], [dr, [700, 460]], [ins, [560, 330]], [sp, [1200, 600]], [bo, [960, 560]]]),
    });
  },
  stu: (f) => {
    const ft = C('b01.forty'), it = C('b03.iot'), by = C('b04.byod'), fd = C('b05.fade'), gs = C('s01.guess'), dr = C('b06.door'), sp = C('b06.spring'), bo = C('b07.both');
    return S({
      pose: ps(f, [[0, 'idle'], [it, 'think'], [by, 'idle'], [fd, 'idle'], [gs, 'shrug'], [dr, 'idle'], [sp, 'panic'], [bo, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [it, 'think'], [by, 'neutral'], [fd, 'surprised'], [gs, 'think'], [dr, 'neutral'], [sp, 'worried'], [bo, 'happy']]),
      gaze: gz(f, [[0, [960, 560]], [ft, [560, 330]], [by, [1360, 330]], [fd, [960, 560]], [gs, BOT_EYE()], [dr, [1200, 600]], [sp, [1200, 600]], [bo, [960, 560]]]),
      jump: hop(f, bo + 4, 14, 24) + hop(f, sp + 2, 10, 14),
    });
  },
};

/* =================================================================== 2 DETECT: the police station */
const BRD = L('wanted_board');
const POSTX = [0.219, 0.501, 0.783];
/** wanted poster boxes on a board centred (x, y) with height h: [cx, cy, w, h] */
const posterBox = (x: number, y: number, h: number, i: number): [number, number, number, number] => {
  const w = wOf(BRD, h);
  return [x - w / 2 + w * POSTX[i], y - h / 2 + h * 0.5, w * 0.24, h * 0.51];
};
/** orientation sheet (mask + gloves), centred at (x, y), 200×240 */
const Sheet: React.FC<{x: number; y: number; ring?: number}> = ({x, y, ring = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(-2)`}>
    <rect x={-100} y={-120} width={200} height={240} rx={8} fill="#FFFDF6" stroke={NAVY} strokeWidth={4} />
    <rect x={-100} y={-120} width={200} height={34} rx={8} fill={COL.coral} stroke={NAVY} strokeWidth={4} />
    <circle cx={0} cy={-122} r={9} fill={COL.red} stroke={NAVY} strokeWidth={3} />
    {/* head silhouette with a robber mask */}
    <path d="M -46 40 C -46 6 46 6 46 40 Z" fill="#9AA6C2" stroke={NAVY} strokeWidth={3.5} />
    <circle cx={0} cy={-22} r={34} fill="#9AA6C2" stroke={NAVY} strokeWidth={3.5} />
    <rect x={-38} y={-34} width={76} height={20} rx={9} fill="#2A2F45" stroke={NAVY} strokeWidth={3} />
    <ellipse cx={-14} cy={-24} rx={7} ry={5} fill="#fff" />
    <ellipse cx={14} cy={-24} rx={7} ry={5} fill="#fff" />
    {/* gloves */}
    {[-34, 34].map((gx, i) => (
      <g key={i} transform={`translate(${gx} 82) scale(${i ? -1 : 1} 1)`}>
        <path d="M -16 18 V -2 C -16 -12 -10 -16 -6 -14 V -22 C -6 -28 2 -28 2 -22 V -16 C 4 -22 12 -20 11 -14 V -10 C 14 -14 20 -11 18 -5 L 14 18 Z" fill="#2A2F45" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
        <rect x={-18} y={16} width={34} height={9} rx={3} fill="#4A5170" stroke={NAVY} strokeWidth={2.5} />
      </g>
    ))}
    {ring > 0.02 && (
      <g fill="none" stroke={COL.yellow} strokeWidth={6} opacity={ring}>
        <rect x={-46} y={-40} width={92} height={32} rx={14} />
        <circle cx={-34} cy={84} r={28} />
        <circle cx={34} cy={84} r={28} />
      </g>
    )}
  </g>
);
/** file shelf 220×180 centred at (x, y) with six files; locks 0..6 */
const SHX = [-70, 0, 70], SHY = [-45, 45];
const Shelf: React.FC<{x: number; y: number; f: number; locks: number; la: number}> = ({x, y, f, locks, la}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-110} y={-90} width={220} height={180} rx={10} fill="#F6E6CC" stroke={NAVY} strokeWidth={4} />
    <rect x={-110} y={-90} width={220} height={180} rx={10} fill="none" stroke="#C99A6B" strokeWidth={8} opacity={0.65} />
    <rect x={-112} y={-2} width={224} height={12} rx={4} fill="#C99A6B" stroke={NAVY} strokeWidth={3} />
    <rect x={-112} y={84} width={224} height={12} rx={4} fill="#C99A6B" stroke={NAVY} strokeWidth={3} />
    {SHY.map((sy, r) => SHX.map((sx, c) => {
      const i = r * 3 + c;
      const col = [COL.blue, COL.teal, COL.purple, COL.yellow, COL.coral, COL.green][i];
      return (
        <g key={i}>
          <DocI x={sx} y={sy - 6} w={46} h={60} col="#fff" ln={col} />
          {i < locks && <Lock x={sx + 12} y={sy + 6} s={0.78} sc={pop(f, la + 3 * i, 240, 12)} />}
        </g>
      );
    }))}
  </g>
);

const detect: SceneDef = {
  id: 'detect',
  tint: ['#FFF4E8', '#FBDDBE'],
  Stage: ({f}) => {
    const q = C('b08.q'), pol = C('b08.police'), pst = C('b09.posters'), sig = C('b09.sig'), sk = C('b10.sketch'), heu = C('b10.heur'), wa = C('b11.watch'), beh = C('b11.behav'), lk = C('b11.lock'), cg = C('b11.caught');
    const tc0 = Math.max(q, scene('detect').startF + 64);
    const bh = 220, bx = 600, by = 430, MH = 185;
    const bd = Math.min(pst, pol + 26);
    const bDy = f < bd + 12 ? fall2(f, bd, 12, 90) : hop(f, bd + 12, 10, 12);
    const mrX = lerp(720, 600, prog(f, sig, 30, (x) => x)), mrDy = stepY(f, sig, 30);
    const caught1 = prog(f, sig + 40, 10);
    const mmA = sk + 15;
    const mmX = lerp(1080, 950, prog(f, mmA, 30, (x) => x)), mmDy = stepY(f, mmA, 30);
    const ringK = f >= mmA + 30 ? 0.35 + 0.65 * Math.abs(Math.sin(((f - mmA - 30) / 18) * Math.PI)) * (1 - prog(f, wa, 10)) : 0;
    const fsX = lerp(1135, 1160, prog(f, wa + 4, 24, (x) => x)), fsDy = stepY(f, wa + 4, 24) + hop(f, cg, 14, 20);
    const beam = vis(f, wa + 10, 1e9, 10);
    const sirenK = f >= cg ? 0.5 + 0.5 * Math.abs(Math.sin(((f - cg) / 10) * Math.PI)) : 0;
    const p1 = posterBox(bx, by + bDy, bh, 0);
    // intro: the antivirus checks every file in real time, as it is used
    const intro = vis(f, q, pol + 8, 10);
    const files: React.ReactNode[] = [];
    if (intro > 0) for (let s0 = q, i = 0; s0 <= f; s0 += 16, i++) {
      const x = 470 + (f - s0) * 5.2;
      if (x > 930) continue;
      const ok = x > 790;
      files.push(
        <g key={i} opacity={Math.min(clamp01((x - 470) / 30), 1 - clamp01((x - 900) / 30))}>
          <DocI x={x} y={572} w={56} h={70} ln={[COL.blue, COL.teal, COL.purple, COL.coral][i % 4]} />
          {ok && <g transform={`translate(${x + 22} 598) scale(${clamp01((x - 790) / 14)})`}><circle r={13} fill={COL.green} stroke={NAVY} strokeWidth={3} /><path d="M -6 0 L -2 5 L 7 -5" stroke="#fff" strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>}
        </g>,
      );
    }
    return (
      <>
        {intro > 0 && (
          <Grp op={intro}>
            <Im src={L('laptop')} x={1060} y={600} h={240} sx={pop(f, q)} sy={pop(f, q)} />
            <Svg>
              <rect x={460} y={640} width={480} height={14} rx={7} fill="#C9D2E3" stroke={NAVY} strokeWidth={3.5} />
              {files}
              <Mag x={760 + 6 * osc(f, 0.7)} y={540 + 5 * osc(f, 0.9)} r={44} rot={-12} />
            </Svg>
            <Cp x={700} y={700} en="Real-time protection" ru="проверка прямо во время работы" op={fadeIn(f, q + 20, 10)} />
          </Grp>
        )}
        {f >= bd && <Im src={BRD} x={bx} y={by + bDy} h={bh} op={fadeIn(f, bd, 4)} />}
        {f >= pst && (
          <Svg>
            {[0, 1, 2].map((i) => {
              const [cx, cy, w, h] = posterBox(bx, by + bDy, bh, i);
              const g = pulse(f, pst + 14 + 9 * i, 1, 16);
              const r = i === 0 ? pulse(f, sig + 30, 3, 14) : 0;
              const k = Math.max(g, r);
              if (k < 0.02) return null;
              return <rect key={i} x={cx - w / 2 - 6} y={cy - h / 2 - 6} width={w + 12} height={h + 12} rx={8} fill="none" stroke={r > g ? COL.red : COL.yellow} strokeWidth={6} opacity={k} />;
            })}
            {f >= sig + 30 && <line x1={p1[0]} y1={p1[1] + p1[3] / 2 + 6} x2={mrX - 20} y2={850 - MH + 12} stroke={COL.red} strokeWidth={5} strokeDasharray="12 9" strokeDashoffset={-f * 1.2} opacity={vis(f, sig + 30, sk, 8)} />}
          </Svg>
        )}
        {f >= sig && <Im src={L('mon_red')} x={mrX} y={850 + mrDy} bottom h={MH} op={fadeIn(f, sig, 6)} filter={caught1 > 0 ? `grayscale(${caught1}) brightness(${1 + 0.15 * caught1})` : undefined} />}
        <Check f={f} at={sig + 40} x={722} y={605} size={70} />
        {/* column 2: the description */}
        {f >= sk && <Svg><g transform={`translate(965 438) scale(${pop(f, sk, 200, 12)}) translate(-965 -438)`}><Sheet x={965} y={438} ring={ringK} /></g></Svg>}
        {f >= mmA && <Im src={L('mon_masked')} x={mmX} y={850 + mmDy} bottom h={MH} op={fadeIn(f, mmA, 6)} />}
        {ringK > 0.02 && (
          <Svg op={ringK}>
            <g fill="none" stroke={COL.yellow} strokeWidth={6}>
              <ellipse cx={mmX + 2} cy={708} rx={50} ry={23} />
              <circle cx={mmX - 67} cy={757} r={27} />
              <circle cx={mmX - 30} cy={767} r={25} />
            </g>
          </Svg>
        )}
        <Check f={f} at={mmA + 60} x={1082} y={610} size={70} />
        {/* column 3: behaviour */}
        {f >= wa && <Svg><g transform={`translate(1260 445) scale(${pop(f, wa, 200, 12)}) translate(-1260 -445)`}><Shelf x={1260} y={445} f={f} locks={f >= lk ? 6 : 0} la={lk} /></g></Svg>}
        {beam > 0 && (
          <Svg op={beam * (0.55 + 0.1 * osc(f, 0.5))}>
            <path d={`M 1322 708 L ${fsX + 50} ${738} L ${fsX + 50} ${832} Z`} fill="#FFE58A" opacity={0.55} />
          </Svg>
        )}
        {f >= wa + 4 && <Im src={L('file_sneak')} x={fsX + (f >= lk && f < cg ? osc(f, 0.25, 3) : 0)} y={850 + fsDy} bottom h={160} op={fadeIn(f, wa + 4, 6)} filter={f >= cg ? glowF(COL.red, 0.7 + 0.3 * pulse(f, cg, 3, 10)) : undefined} />}
        {f >= pol && <Im src={L('police_officer')} x={1421} y={850 + osc(f, 1.3, 2)} bottom h={220} sx={pop(f, pol)} sy={pop(f, pol)} />}
        {f >= cg && <Im src={PO('l12_9')} x={1465} y={450} h={90} sx={pop(f, cg)} sy={pop(f, cg)} filter={glowF(COL.red, sirenK)} />}
        {f >= cg && f < cg + 18 && <Burst f={f} at={cg} x={1160} y={770} r={70} color={COL.red} />}
        <Chip f={f} a={sig} x={600} y={262} w={330} en="Signature-based" ru="фото известных" dot={COL.red} g={pulse(f, sig + 30, 2, 14)} gc={COL.red} />
        <Chip f={f} a={heu} x={965} y={262} w={320} en="Heuristics-based" ru="общие черты" dot={COL.yellow} />
        <Chip f={f} a={beh} x={1330} y={262} w={300} en="Behavior-based" ru="поведение" dot={COL.teal} g={pulse(f, cg, 2, 14)} gc={COL.teal} />
        <TC f={f} a={tc0} out={sig - 6} term="Antimalware" def="Installed on a host to detect and mitigate malware, often in real time." hl={['detect and mitigate', 'real time']} ru="антивирус: находит и обезвреживает вредные программы, часто прямо во время работы" />
        <TC f={f} a={sig} out={heu - 6} term="Signature-based" def="Recognizes various characteristics of known malware files." hl={['characteristics of known']} ru="узнаёт известные вредные файлы по приметам" />
        <TC f={f} a={heu} out={beh - 6} term="Heuristics-based" def="Recognizes general features shared by various types of malware." hl={['general features']} ru="ищет общие черты разных вредных программ" />
        <TC f={f} a={beh} term="Behavior-based" def="Employs analysis of suspicious behavior." hl={['suspicious behavior']} ru="следит за подозрительным поведением" />
      </>
    );
  },
  bot: (f) => {
    const q = C('b08.q'), pst = C('b09.posters'), sig = C('b09.sig'), sk = C('b10.sketch'), heu = C('b10.heur'), wa = C('b11.watch'), lk = C('b11.lock'), cg = C('b11.caught');
    return B({
      pose: ps(f, [[0, 'explain'], [q + 30, 'point'], [pst - 40, 'explain'], [pst, 'point'], [sig + 40, 'explain'], [sk, 'point'], [heu, 'explain'], [wa, 'point'], [lk, 'explain'], [cg, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [lk, 'worried'], [cg, 'happy']]),
      gaze: gz(f, [[0, STU_EYE()], [q + 20, [780, 560]], [pst, [600, 430]], [sig, [620, 760]], [sk, [965, 438]], [heu, [950, 760]], [wa, [1260, 450]], [lk, [1260, 445]], [cg, [1160, 760]]]),
    });
  },
  stu: (f) => {
    const q = C('b08.q'), sig = C('b09.sig'), sk = C('b10.sketch'), wa = C('b11.watch'), lk = C('b11.lock'), cg = C('b11.caught');
    return S({
      pose: ps(f, [[0, 'idle'], [q, 'think'], [sig, 'idle'], [sk, 'idle'], [lk, 'panic'], [cg, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [q, 'think'], [sig, 'surprised'], [sk, 'neutral'], [lk, 'worried'], [cg, 'happy']]),
      gaze: gz(f, [[0, BOT_EYE()], [q + 30, [900, 580]], [sig, [620, 760]], [sk, [965, 438]], [wa, [1160, 760]], [lk, [1260, 445]], [cg, [1160, 760]]]),
      jump: hop(f, cg + 4, 14, 26),
    });
  },
};

/* =================================================================== 3 EVADE: why photos are not enough */
const CHAM = L('chameleon');
/** PowerShell-like window 220×150 centred at (x, y); n typed lines */
const PSWin: React.FC<{x: number; y: number; n: number; sc?: number}> = ({x, y, n, sc = 1}) =>
  sc <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <rect x={-110} y={-75} width={220} height={150} rx={12} fill="#1F3A73" stroke={NAVY} strokeWidth={4} />
      <rect x={-110} y={-75} width={220} height={28} rx={12} fill="#3C5A99" stroke={NAVY} strokeWidth={4} />
      {[0, 1, 2].map((i) => <circle key={i} cx={-90 + 16 * i} cy={-61} r={5} fill="#fff" stroke={NAVY} strokeWidth={2} />)}
      <text x={60} y={-53} textAnchor="middle" fontFamily="Menlo, 'DejaVu Sans Mono', monospace" fontWeight={800} fontSize={18} fill="#fff">{'>_'}</text>
      {[0, 1, 2].map((i) => (i < n ? (
        <g key={i}>
          <text x={-96} y={-16 + 30 * i} fontFamily="Menlo, 'DejaVu Sans Mono', monospace" fontWeight={800} fontSize={18} fill={COL.yellow}>{'>'}</text>
          <rect x={-76} y={-28 + 30 * i} width={[118, 150, 92][i]} height={11} rx={4} fill={i === 2 ? COL.coral : '#9FD3FF'} />
        </g>
      ) : null))}
    </g>
  );
/** RAM stick 300×70 centred at (x, y); blink = index of a lit chip */
const Ram: React.FC<{x: number; y: number; lit?: number}> = ({x, y, lit = -1}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -150 -35 H 150 V 22 H 10 V 30 H -2 V 22 H -150 Z" fill="#3FAE6A" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
    {Array.from({length: 8}, (_, i) => <rect key={i} x={-136 + 34.5 * i} y={-24} width={26} height={30} rx={3} fill={i === lit ? '#7FE0FF' : '#26303F'} stroke={NAVY} strokeWidth={2.5} />)}
    {Array.from({length: 22}, (_, i) => <rect key={'c' + i} x={-142 + 13 * i} y={23} width={8} height={10} fill="#F2C14E" stroke={NAVY} strokeWidth={1.5} />)}
  </g>
);

const evade: SceneDef = {
  id: 'evade',
  tint: ['#F1F8EE', '#D6EBCD'],
  Stage: ({f}) => {
    const st = scene('evade').startF;
    const gs = C('s02.guess'), zr = C('b12.zero'), ch = C('b13.cham'), nm = C('b13.nomatch'), gh = C('b14.ghost'), me = C('b14.mem'), pw = C('b14.ps'), gn = C('b14.gone');
    const bh = 280;
    const shrink = prog(f, ch, 12);
    const bsc = pop(f, st + 4, 160, 13) * (1 - shrink);
    const bx = lerp(960, 520, shrink), by = lerp(445, 520, shrink);
    const wig = f >= zr + 46 && f < zr + 70 ? Math.sin(((f - zr - 46) / 12) * 2 * Math.PI) * 2.2 : 0;
    const fl = f >= gs && f < gs + 10 ? Math.sin(((f - gs) / 10) * Math.PI) * 0.8 : 0;
    // silhouette (an unknown, new monster)
    const sx = lerp(1400, 620, lin(f, zr, 104)), sOp = Math.min(fadeIn(f, zr, 6), outF(f, zr + 104, 8));
    // phase B
    const chA = ch + 10;
    const chX = lerp(785, 830, prog(f, chA, 22, (x) => x));
    const hue = f < nm ? ((f - chA) * 6) % 360 : 260;
    const chW = wOf(CHAM, 140);
    const pfShake = shk(f, nm + 4, 16, 6);
    const ghY = lerp(460, 520, prog(f, me, 20)) + 8 * osc(f, 1.6);
    const ghOp = f < gh ? 0 : f < gn ? 0.9 * fadeIn(f, gh, 12) : 0.25 + 0.2 * Math.abs(Math.sin((f - gn) * 0.9));
    const nLines = f < pw ? 0 : f < pw + 10 ? 1 : f < pw + 20 ? 2 : 3;
    const ghGlow = Math.max(pulse(f, pw + 2, 1, 10), pulse(f, pw + 12, 1, 10), pulse(f, pw + 22, 1, 10));
    const ramY = 700 + 40 * (1 - soft(f, me, 140));
    const lit = f >= me && f < me + 40 ? Math.floor((f - me) / 5) : -1;
    const mgX = lerp(1030, 1270, prog(f, gn + 4, 40));
    const pfH = Math.min(100, 128 / ar(CHAM));
    const pk = prog(f, gh - 32, 24);
    const cDx = 270 * (1 - pk), cSc = 1.25 - 0.25 * pk;
    return (
      <>
        {/* phase A: the board + the student's photos */}
        {bsc > 0.001 && (
          <Grp ox={960} oy={445} rot={wig} sc={bsc} dx={bx - 960} dy={by - 445}>
            <Im src={BRD} x={960} y={445} h={bh} filter={fl > 0 ? `brightness(${1 + fl * 0.8})` : undefined} />
            <Svg>
              {[[1184, 360, -6], [1186, 532, 5]].map(([px, py, rot], i) => {
                const a = gs + 8 + 6 * i;
                if (f < a) return null;
                const t = prog(f, a, 14);
                const x = lerp(1480, px, t), y = lerp(470, py, t) - 50 * Math.sin(Math.PI * t);
                return (
                  <g key={i} transform={`translate(${x} ${y}) rotate(${rot + 20 * (1 - t)})`}>
                    <rect x={-30} y={-36} width={60} height={72} rx={4} fill="#fff" stroke={NAVY} strokeWidth={3} />
                    <rect x={-24} y={-30} width={48} height={46} fill={i ? '#CFE3FF' : '#FFE0DD'} stroke={NAVY} strokeWidth={2} />
                    <MonFace x={0} y={-6} s={0.75} col={i ? COL.blue : COL.green} />
                    {t >= 1 && <circle cx={0} cy={-38} r={6} fill={COL.red} stroke={NAVY} strokeWidth={2.5} />}
                  </g>
                );
              })}
            </Svg>
          </Grp>
        )}
        {fl > 0 && <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, background: '#fff', opacity: fl * 0.5}} />}
        {sOp > 0 && <Im src={L('mon_masked')} x={sx} y={850 + stepY(f, zr, 104, 7)} bottom h={150} op={sOp} filter="brightness(0)" />}
        <Bubble f={f} at={zr + 6} out={zr + 100} x={sx + 10} y={690 + stepY(f, zr, 104, 7)} text="?" size={46} tail="down-left" />
        {/* phase B: polymorphic | fileless */}
        {f >= gh - 6 && <Svg><line x1={980} y1={330} x2={980} y2={lerp(330, 840, prog(f, gh - 6, 14))} stroke={NAVY} strokeOpacity={0.4} strokeWidth={5} strokeDasharray="14 12" /></Svg>}
        <Grp ox={690} oy={560} sc={cSc} dx={cDx}>
        {f >= ch + 8 && (
          <Grp dx={pfShake} op={fadeIn(f, ch + 8, 6)}>
            <Svg>
              <g transform={`translate(520 520) scale(${pop(f, ch + 8)})`}>
                <rect x={-85} y={-105} width={170} height={210} rx={10} fill="#C98B5B" stroke={NAVY} strokeWidth={4} />
                <rect x={-72} y={-92} width={144} height={184} rx={5} fill="#F2DDB8" stroke={NAVY} strokeWidth={3} />
                <circle cx={0} cy={-104} r={8} fill={COL.red} stroke={NAVY} strokeWidth={3} />
                {f >= nm && <rect x={-89} y={-109} width={178} height={218} rx={12} fill="none" stroke={COL.red} strokeWidth={6} opacity={0.4 + 0.6 * pulse(f, nm + 4, 3, 12)} />}
              </g>
            </Svg>
            <Im src={CHAM} x={520} y={520} h={pfH} sx={pop(f, ch + 8)} sy={pop(f, ch + 8)} />
          </Grp>
        )}
        {f >= chA && (
          <Svg op={fadeIn(f, chA, 6)}>
            <rect x={715} y={607} width={230} height={16} rx={8} fill="#9A6B45" stroke={NAVY} strokeWidth={3.5} />
            <path d="M 735 607 C 730 590 712 588 706 596 C 714 600 724 604 735 607 Z" fill={COL.green} stroke={NAVY} strokeWidth={2.5} />
          </Svg>
        )}
        {f >= chA && <Im src={CHAM} x={chX} y={610 + stepY(f, chA, 22, 4)} bottom h={120} op={fadeIn(f, chA, 6)} filter={`hue-rotate(${hue}deg) saturate(1.2)`} />}
        <BigText f={f} at={nm + 2} x={663} y={522} text="≠" size={90} color={COL.red} />
        </Grp>
        {/* fileless: a ghost in memory */}
        {f >= gh && <Svg op={fadeIn(f, gh, 8)}>
          <g transform={`translate(1470 712) scale(${pop(f, gh + 6)})`}>
            <path d="M -35 -45 H 18 L 35 -28 V 45 H -35 Z" fill="rgba(255,255,255,0.4)" stroke={NAVY} strokeWidth={3.5} strokeDasharray="9 7" strokeLinejoin="round" />
          </g>
        </Svg>}
        <StampX f={f} at={gh + 12} x={1470} y={714} size={44} />
        {f >= me - 4 && <Svg op={fadeIn(f, me - 4, 8)}><Ram x={1150} y={ramY} lit={lit} /></Svg>}
        {ghOp > 0 && <Im src={PO('l15_8')} x={1120} y={ghY} h={170} op={ghOp} filter={glowF(COL.blue, ghGlow)} />}
        {f >= pw && <Svg><PSWin x={1420} y={470} n={nLines} sc={pop(f, pw)} /></Svg>}
        <Nt x={1400} y={610} en="Python · Bash · VBA" ru="и скрипты бывают вредными" op={fadeIn(f, pw + 30, 8)} sc={pop(f, pw + 30)} />
        {f >= gn + 4 && <Svg op={Math.min(fadeIn(f, gn + 4, 8), outF(f, gn + 50, 10))}><Mag x={mgX} y={690} r={38} rot={-8} /></Svg>}
        <Chip f={f} a={ch} x={680 + cDx} y={300} w={400} en="Polymorphic malware" ru="меняет облик" dot={COL.green} />
        <Chip f={f} a={gh} x={1270} y={300} w={350} en="Fileless malware" ru="без файла" dot={COL.purple} />
        <TC f={f} a={zr} out={ch - 6} term="Zero-day threats" def="Signatures are not effective against new, or zero-day, threats." hl={['not effective']} ru="новых угроз на доске ещё нет" />
        <TC f={f} a={ch} out={gh - 6} term="Polymorphic malware" def="Changes frequently — just enough to evade signature-based detection." hl={['evade signature-based detection']} ru="меняет облик, и фото уже не совпадает" />
        <TC f={f} a={gh} term="Fileless malware" def="Does not rely on files: goes straight into memory, uses scripting such as PowerShell; hard to detect." hl={['straight into memory', 'PowerShell']} ru="без файла: живёт в памяти, его трудно найти" />
      </>
    );
  },
  bot: (f) => {
    const s2 = LS('s02'), zr = C('b12.zero'), ch = C('b13.cham'), nm = C('b13.nomatch'), gh = C('b14.ghost'), pw = C('b14.ps'), gn = C('b14.gone');
    return B({
      pose: ps(f, [[0, 'idle'], [zr, 'think'], [zr + 60, 'explain'], [ch, 'point'], [nm, 'explain'], [gh, 'point'], [pw, 'explain'], [pw + 30, 'point'], [gn, 'explain']]),
      emo: em(f, [[0, 'neutral'], [s2, 'happy'], [zr, 'think'], [ch, 'neutral'], [gn, 'worried']]),
      gaze: gz(f, [[0, STU_EYE()], [zr, [1100, 720]], [zr + 60, [760, 720]], [ch, [960, 540]], [nm, [900, 520]], [gh, [1120, 460]], [pw, [1420, 470]], [gn, [1150, 700]]]),
    });
  },
  stu: (f) => {
    const gs = C('s02.guess'), zr = C('b12.zero'), nm = C('b13.nomatch'), gh = C('b14.ghost'), gn = C('b14.gone');
    return S({
      pose: ps(f, [[0, 'idle'], [gs, 'thumb'], [zr, 'idle'], [nm, 'think'], [gh, 'idle'], [gn, 'shrug']]),
      emo: em(f, [[0, 'neutral'], [gs, 'happy'], [zr, 'surprised'], [nm, 'think'], [gh, 'surprised'], [gn, 'worried']]),
      gaze: gz(f, [[0, [960, 470]], [gs, BOT_EYE()], [zr, [1100, 760]], [nm, [900, 540]], [gh, [1120, 470]], [gn, [1150, 700]]]),
      jump: hop(f, gs, 14, 22),
    });
  },
};

/* =================================================================== 4 SANDBOX: the bomb-disposal chamber */
const GBX = 900, GB_H = 460, GB_BOT = 850;
/** glass window of the chamber as fractions of the picture: x0, x1, y0, y1 (measured after cutting) */
const GB_WIN: [number, number, number, number] = [0.18, 0.82, 0.3, 0.555];
const gbWin = () => {
  const w = wOf(L('glovebox'), GB_H), x0 = GBX - w / 2, y0 = GB_BOT - GB_H;
  return {x0: x0 + w * GB_WIN[0], x1: x0 + w * GB_WIN[1], y0: y0 + GB_H * GB_WIN[2], y1: y0 + GB_H * GB_WIN[3]};
};
const sandbox: SceneDef = {
  id: 'sandbox',
  tint: ['#F4F0FA', '#DED4F0'],
  Stage: ({f}) => {
    const st = scene('sandbox').startF;
    const cu = C('s03.curious'), no = C('b15.no'), bx = C('b15.box'), sb = C('b15.sb'), wa = C('b16.watch'), po = C('b16.poster');
    const W = gbWin();
    const wcx = (W.x0 + W.x1) / 2, wcy = (W.y0 + W.y1) / 2, wh = W.y1 - W.y0;
    const pa = bx + 6;
    const pt = prog(f, pa, 18);
    const [px, py] = f < pa ? [1000, 850] : arcPt(pt, 1000, 850, wcx, wcy + 0.32 * wh + 45 * 0, 170);
    const ph = lerp(240, Math.min(90, wh * 0.55), pt);
    const pRot = f < pa ? 3 * Math.sin(f * 0.45) * (f >= cu && f < no ? 1.8 : 1) : 2 * Math.sin(f * 0.5) * (f < wa ? 1 : 0);
    const tick = f >= cu && f < no ? 1 + 0.06 * Math.abs(Math.sin((f - cu) * 0.5)) : 1;
    const gbDy = fall2(f, bx, 14, 100);
    const land = bx + 14;
    const bang = [wa + 20, wa + 32];
    const gShake = shk(f, land, 12, 6) + shk(f, bang[0], 8, 4) + shk(f, bang[1], 8, 4);
    const lid = prog(f, wa, 10);
    const monY = wcy + 0.32 * wh - lerp(0, 0.25 * wh, prog(f, wa + 6, 10)) + hop(f, bang[0] - 4, 8, 8) + hop(f, bang[1] - 4, 8, 8);
    const camK: [number, number][] = [[wa, 1.05], [po, 1]];
    const mx = lerp(1460, 1400, prog(f, bx + 4, 24, (x) => x));
    const posterT = prog(f, po, 22);
    const [qx, qy] = arcPt(posterT, 1235, 520, 700, 335, 110);
    const ransom = vis(f, no + 4, bx, 6);
    const glint = f >= sb && f < sb + 24 ? (f - sb) / 24 : -1;
    return (
      <>
        <Cam0 f={f} k={camK} ox={900} oy={640} d={20}>
          {/* the chamber */}
          {f >= bx && (
            <Grp dx={gShake} dy={gbDy} op={fadeIn(f, bx, 4)}>
              <Im src={L('glovebox')} x={GBX} y={GB_BOT} bottom h={GB_H} />
            </Grp>
          )}
          {f >= land && f < land + 20 && <Svg><Puff x={GBX - 230} y={842} r={20} op={outF(f, land + 10, 10)} /><Puff x={GBX + 230} y={842} r={20} op={outF(f, land + 10, 10)} /></Svg>}
          {/* the parcel (on the floor, then inside the window) */}
          {f >= st + 2 && <Im src={L('parcel')} x={px + (f >= land ? gShake : 0)} y={py + (f >= pa ? 0 : 0)} bottom h={ph} rot={pRot} sx={tick} sy={tick} op={fadeIn(f, st + 2, 6)} />}
          {f >= wa && lid < 1.5 && (
            <Svg op={outF(f, wa + 24, 8)}>
              <g transform={`translate(${wcx - 20 + 34 * lid + gShake} ${wcy + 0.32 * wh - ph * 0.95 - 26 * Math.sin(Math.PI * lid)}) rotate(${-40 * lid})`}>
                <rect x={-30} y={-6} width={60} height={12} rx={3} fill="#C98B5B" stroke={NAVY} strokeWidth={3} />
              </g>
            </Svg>
          )}
          {f >= wa + 6 && <Im src={L('mon_red')} x={wcx + gShake} y={monY} bottom h={wh * 0.5} sx={pop(f, wa + 6)} sy={pop(f, wa + 6)} />}
          {f >= bx && (
            <Grp dx={gShake} dy={gbDy}>
              <div style={{position: 'absolute', left: W.x0 + 4, top: W.y0 + 4, width: W.x1 - W.x0 - 8, height: W.y1 - W.y0 - 8, background: 'rgba(170,215,245,0.22)', borderRadius: 10, overflow: 'hidden'}}>
                {glint >= 0 && <div style={{position: 'absolute', left: `${-40 + 160 * glint}%`, top: '-20%', width: '22%', height: '140%', background: 'rgba(255,255,255,0.75)', transform: 'rotate(20deg)'}} />}
              </div>
            </Grp>
          )}
          {f >= bang[0] && f < bang[1] + 12 && <Svg>{bang.map((b, i) => f >= b && f < b + 10 ? <g key={i} opacity={outF(f, b + 4, 6)}>{[0, 1, 2, 3].map((k) => <line key={k} x1={wcx + 52 * Math.cos(k * 1.6 + 0.3)} y1={wcy - 10 + 40 * Math.sin(k * 1.6 + 0.3)} x2={wcx + 70 * Math.cos(k * 1.6 + 0.3)} y2={wcy - 10 + 56 * Math.sin(k * 1.6 + 0.3)} stroke={COL.yellow} strokeWidth={5} strokeLinecap="round" />)}</g> : null)}</Svg>}
          {/* Макс and his notepad */}
          {f >= bx + 4 && <Im src={K('max')} x={mx} y={850 + stepY(f, bx + 4, 24, 5)} bottom h={300} flip op={fadeIn(f, bx + 4, 8)} />}
          {f >= wa + 6 && (
            <Svg>
              <g transform={`translate(1235 520) scale(${pop(f, wa + 6)})`}>
                <rect x={-35} y={-45} width={70} height={90} rx={6} fill="#FFF8D8" stroke={NAVY} strokeWidth={3.5} />
                {[-22, -6, 10, 26].map((y) => <line key={y} x1={-26} y1={y} x2={26} y2={y} stroke="#C9D3E6" strokeWidth={2} />)}
                {f >= wa + 18 && <Lock x={-14} y={-24} s={0.5} sc={pop(f, wa + 18)} />}
                {f >= wa + 28 && <g transform={`translate(10 -10) scale(${pop(f, wa + 28)})`}><path d="M -8 6 A 10 10 0 0 1 8 6 M -13 1 A 16 16 0 0 1 13 1" fill="none" stroke={COL.blue} strokeWidth={3} strokeLinecap="round" /></g>}
                {f >= wa + 38 && <DocI x={-10} y={20} w={18} h={22} sc={pop(f, wa + 38)} ln={COL.coral} />}
                <g transform={`translate(${30 + 6 * Math.sin(f * 0.8)} ${-6 + 14 * Math.sin(f * 0.23)}) rotate(35)`}>
                  <rect x={-4} y={-28} width={8} height={40} rx={2} fill={COL.yellow} stroke={NAVY} strokeWidth={2.5} />
                  <path d="M -4 12 L 0 20 L 4 12 Z" fill="#F2D3A8" stroke={NAVY} strokeWidth={2} />
                </g>
              </g>
            </Svg>
          )}
          {/* the board with a new poster */}
          {f >= wa + 30 && <Im src={BRD} x={560} y={330} h={150} sx={pop(f, wa + 30)} sy={pop(f, wa + 30)} />}
          {f >= po && (
            <Svg>
              <g transform={`translate(${qx} ${qy}) rotate(${-12 * (1 - posterT) + 3 * posterT})`}>
                <rect x={-40} y={-50} width={80} height={100} rx={5} fill="#fff" stroke={NAVY} strokeWidth={3.5} />
                <rect x={-32} y={-42} width={64} height={64} fill="#FFE0DD" stroke={NAVY} strokeWidth={2} />
                <MonFace x={0} y={-8} s={1.05} />
                <rect x={-26} y={30} width={52} height={7} rx={3} fill="#D5DCE8" />
                {posterT >= 1 && <circle cx={0} cy={-50} r={7} fill={COL.yellow} stroke={NAVY} strokeWidth={2.5} />}
              </g>
            </Svg>
          )}
          <Check f={f} at={po + 22} x={790} y={292} size={60} />
        </Cam0>
        {/* outside the camera: the gag and the callback */}
        {f >= no && f < bx + 4 && <Grp op={outF(f, bx - 4, 8)}><NoSign f={f} at={no} x={1000} y={742} size={200} /></Grp>}
        {ransom > 0 && <Im src={K('ransom_screen')} x={610} y={745} h={190} op={ransom} sx={pop(f, no + 4)} sy={pop(f, no + 4)} filter={glowF(COL.red, pulse(f, no + 10, 2, 10))} />}
        <TC f={f} a={sb} out={po - 6} term="Sandboxing" def="Suspicious files are executed and analyzed in a safe, isolated environment." hl={['executed and analyzed', 'safe, isolated environment']} ru="подозрительный файл запускают в изолированной безопасной среде" />
        <TC f={f} a={po} term="New signature" def="Observed behavior creates defenses, such as new signatures." hl={['creates defenses']} ru="увиденное превращают в защиту: новое фото на доску" />
      </>
    );
  },
  bot: (f) => {
    const s3 = LS('s03'), no = C('b15.no'), bx = C('b15.box'), sb = C('b15.sb'), wa = C('b16.watch'), po = C('b16.poster');
    return B({
      pose: ps(f, [[0, 'idle'], [no, 'wave'], [bx, 'point'], [sb, 'explain'], [wa, 'point'], [po, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [no, 'surprised'], [bx, 'neutral'], [po, 'proud']]),
      gaze: gz(f, [[0, [1000, 790]], [s3, STU_EYE()], [no, STU_EYE()], [bx, [900, 640]], [wa, [900, 600]], [po, [600, 330]]]),
    });
  },
  stu: (f) => {
    const cu = C('s03.curious'), no = C('b15.no'), sb = C('b15.sb'), po = C('b16.poster');
    return S({
      pose: ps(f, [[0, 'idle'], [cu, 'hand'], [no, 'panic'], [no + 40, 'idle'], [sb, 'think'], [po, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [cu, 'happy'], [no, 'surprised'], [sb, 'think'], [po, 'happy']]),
      gaze: gz(f, [[0, [1000, 790]], [no, BOT_EYE()], [no + 40, [900, 640]], [po, [600, 330]]]),
      jump: hop(f, no, 12, 30),
    });
  },
};

/* =================================================================== 5 HOST: a bodyguard for every computer */
const LAPH = 280, LAPB: P2 = [1250, 760];
const lapScr = () => {
  const w = wOf(L('laptop'), LAPH), x0 = LAPB[0] - w / 2, y0 = LAPB[1] - LAPH;
  return {x0: x0 + w * 0.245, x1: x0 + w * 0.912, y0: y0 + LAPH * 0.134, y1: y0 + LAPH * 0.61};
};
const GUARD_NB: P2 = [824, 738], GUARD_RADIO: P2 = [936, 626];
const QX = [655, 580, 505, 430];
/** gear icon */
const Gear: React.FC<{x: number; y: number; r?: number; rot?: number; col?: string; sc?: number}> = ({x, y, r = 20, rot = 0, col = '#9AA6C2', sc = 1}) =>
  sc <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
      {Array.from({length: 8}, (_, i) => <rect key={i} x={-r * 0.24} y={-r * 1.28} width={r * 0.48} height={r * 0.55} rx={2} fill={col} stroke={NAVY} strokeWidth={2.5} transform={`rotate(${i * 45})`} />)}
      <circle r={r} fill={col} stroke={NAVY} strokeWidth={3} />
      <circle r={r * 0.38} fill="#fff" stroke={NAVY} strokeWidth={2.5} />
    </g>
  );
const Bolt: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <path transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} d="M 4 -22 L -10 2 L -1 2 L -6 22 L 10 -4 L 1 -4 Z" fill={COL.yellow} stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
);
/** small log sheet */
const LogSheet: React.FC<{x: number; y: number; rot?: number}> = ({x, y, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-17} y={-22} width={34} height={44} rx={4} fill="#fff" stroke={NAVY} strokeWidth={3} />
    {[-10, -2, 6, 14].map((yy, i) => <rect key={i} x={-11} y={yy} width={i % 2 ? 14 : 22} height={4} rx={2} fill={[COL.blue, COL.teal, COL.coral, '#C2CCDC'][i]} />)}
  </g>
);

const host: SceneDef = {
  id: 'host',
  tint: ['#EEF0F7', '#D3D8EC'],
  Stage: ({f}) => {
    const gd = C('b17.guard'), hf = C('b17.hfw'), io = C('b17.inout'), nt = C('b18.note'), wa = C('b18.watch'), al = C('b18.alarm'), hp = C('b19.hips'), ed = C('b20.edr'), co = C('b20.collect'), rs = C('b20.respond'), hu = C('b20.hunt');
    const sc = lapScr();
    const icY = (sc.y0 + sc.y1) / 2 + 4;
    const icX = [0.2, 0.4, 0.6, 0.8].map((k) => lerp(sc.x0, sc.x1, k));
    const gRise = soft(f, gd + 6, 120);
    const nod = f >= gd + 26 && f < gd + 40 ? 1 - 0.03 * Math.sin(((f - gd - 26) / 14) * Math.PI) : 1;
    const qOut = outF(f, nt, 8);
    // incoming queue: k = 0..3 in the order they reach the guard
    const goA = [io, io + 14, io + 28, io + 52];
    const into: P2 = [icX[1] + 20, icY];
    const envs = [0, 1, 2, 3].map((k) => {
      if (f < hf + 4 * k) return null;
      const a = goA[k];
      const x0 = QX[k];
      const slideA = k === 3 ? io + 44 : a - 8;
      const xq = k === 0 ? x0 : lerp(x0, 655, prog(f, slideA, 6));
      const appear = pop(f, hf + 4 * k);
      if (k === 2) {
        const gone = 1 - clamp01((f - (a + 6)) / 10);
        if (gone <= 0) return null;
        return <Packet key={k} x={xq + shk(f, a + 2, 12, 6)} y={650 + 10 * (1 - gone)} bad s={1.6 * appear} op={gone * qOut} />;
      }
      if (f < a) return <Packet key={k} x={xq} y={650} s={1.6 * appear} op={qOut} />;
      const t = prog(f, a, 18, (x) => x);
      if (t >= 1) return null;
      const [x, y] = arcPt(t, 655, 650, into[0], into[1], 190);
      return <Packet key={k} x={x} y={y} s={1.6 * (1 - 0.5 * t)} op={qOut} />;
    });
    // outgoing: a white one leaves, a red one is stopped and drops back
    const ow = io + 74, orr = io + 90;
    const owT = prog(f, ow, 18, (x) => x);
    const [owx, owy] = arcPt(owT, into[0], into[1], 430, 650, 190);
    const orT1 = prog(f, orr, 9), orT2 = prog(f, orr + 14, 10, (x) => x * x);
    const orx = lerp(lerp(into[0], 1060, orT1), into[0], orT2), ory = lerp(lerp(into[1], 440, orT1), into[1], orT2);
    // HIDS / HIPS / EDR
    const cam = 1 + 0.07 * prog(f, nt, 20) - 0.07 * prog(f, ed, 20);
    const nbRing = vis(f, nt + 6, ed, 8);
    const blink = (i: number) => pulse(f, wa + 8 * i, 1, 12);
    const redF = prog(f, al, 8);
    const siren = vis(f, al, ed, 10);
    const srv = pop(f, ed + 6);
    const radio = vis(f, ed + 8, 1e9, 8);
    const logs: React.ReactNode[] = [];
    for (let s = co, i = 0; s <= Math.min(f, hu + 26); s += 8, i++) {
      const t = (f - s) / 22;
      if (t < 0 || t > 1) continue;
      const [x, y] = arcPt(t, 1250, 470, 650, 330, 130);
      logs.push(<LogSheet key={i} x={x} y={y} rot={-12 + 24 * t} />);
    }
    const bolts = [rs + 4, rs + 26].map((s, i) => {
      const t = prog(f, s, 16, (x) => x);
      if (f < s || t >= 1) return null;
      const [x, y] = arcPt(t, 650, 330, 1250, 470, 130);
      return <Bolt key={i} x={x} y={y} s={1.1} rot={20} />;
    });
    const spot = f >= hu ? lerp(sc.x0 + 30, icX[2], prog(f, hu, 24)) : -1;
    const gearShift = 46 * prog(f, hu + 24, 10);
    const caught = prog(f, hu + 30, 8);
    return (
      <>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${cam})`, transformOrigin: '1150px 620px'}}>
          {/* desk + laptop */}
          {f >= gd && (
            <Svg op={fadeIn(f, gd, 6)}>
              <rect x={1060} y={774} width={16} height={76} rx={4} fill="#A8794F" stroke={NAVY} strokeWidth={3.5} />
              <rect x={1424} y={774} width={16} height={76} rx={4} fill="#A8794F" stroke={NAVY} strokeWidth={3.5} />
              <rect x={1030} y={758} width={440} height={18} rx={6} fill="#C99A6B" stroke={NAVY} strokeWidth={4} />
            </Svg>
          )}
          {f >= gd && <Im src={L('laptop')} x={LAPB[0]} y={LAPB[1]} bottom h={LAPH} sx={pop(f, gd)} sy={pop(f, gd)} />}
          {/* screen contents */}
          {f >= gd + 8 && (
            <Svg op={fadeIn(f, gd + 8, 8)}>
              {f >= hu + 20 && (
                <g transform={`translate(${icX[2]} ${icY + 4})`} opacity={1}>
                  <g transform={`scale(${pop(f, hu + 20)})`}><MonSvg c={caught} /></g>
                </g>
              )}
              {[0, 1, 3].map((i) => <g key={i} transform={`translate(0 ${-3 * blink(i)})`}><DocI x={icX[i]} y={icY} w={40} h={52} col={i === 1 && redF > 0 ? `rgb(${Math.round(lerp(255, 255, redF))},${Math.round(lerp(255, 120, redF))},${Math.round(lerp(255, 110, redF))})` : '#fff'} ln={i === 1 && redF > 0.5 ? '#fff' : [COL.blue, COL.coral, '', COL.teal][i]} /></g>)}
              <Gear x={icX[2] + gearShift} y={icY - 3 * blink(2)} r={17} rot={f * 1.2} col="#C9D2E3" />
              {[0, 1, 2, 3].map((i) => blink(i) > 0.05 ? <rect key={'b' + i} x={icX[i] - 26} y={icY - 32} width={52} height={64} rx={8} fill="none" stroke={COL.yellow} strokeWidth={4} opacity={blink(i)} /> : null)}
              {f >= hp + 8 && <Lock x={icX[1] + 12} y={icY + 12} s={0.72} sc={pop(f, hp + 8, 240, 12)} />}
              {spot >= 0 && f < hu + 50 && <circle cx={spot} cy={icY} r={34} fill="#FFF3A8" opacity={0.45} />}
            </Svg>
          )}
          {f >= hp && f < ed + 10 && <Grp op={outF(f, ed, 10)}><NoSign f={f} at={hp} x={icX[1]} y={icY} size={70} /></Grp>}
          {/* the bodyguard */}
          {f >= gd + 6 && <Im src={L('bodyguard')} x={860} y={850 + 30 * (1 - gRise)} bottom h={320} sy={nod} op={fadeIn(f, gd + 6, 8)} />}
          {nbRing > 0 && <Svg op={nbRing}><circle cx={GUARD_NB[0]} cy={GUARD_NB[1]} r={34 + 4 * osc(f, 0.6)} fill="none" stroke={COL.yellow} strokeWidth={6} /></Svg>}
          {f >= nt + 10 && f < ed && (
            <Svg op={Math.min(fadeIn(f, nt + 10, 10), outF(f, ed - 8, 8))}>
              {icX.map((x, i) => <line key={i} x1={GUARD_NB[0] + 30} y1={GUARD_NB[1] - 18} x2={x - 6} y2={icY + 30} stroke="#E8A400" strokeWidth={6} strokeDasharray="2 12" strokeLinecap="round" strokeDashoffset={-f} opacity={0.4 + 0.6 * blink(i)} />)}
            </Svg>
          )}
          {siren > 0 && <Im src={PO('l12_9')} x={1250} y={410} h={90} op={siren} sx={pop(f, al)} sy={pop(f, al)} filter={glowF(COL.red, 0.5 + 0.5 * Math.abs(Math.sin((f - al) / 8)))} />}
          {f >= al && f < al + 18 && <Burst f={f} at={al} x={1250} y={410} r={60} color={COL.red} />}
          {/* envelopes */}
          {f >= hf && f < nt + 10 && envs}
          {f >= ow && owT < 1 && <Packet x={owx} y={owy} s={1.6 * (0.5 + 0.5 * owT)} op={Math.min(qOut, 1 - clamp01((owT - 0.85) / 0.15))} />}
          {f >= orr && orT2 < 1 && <Packet x={orx + shk(f, orr + 10, 8, 4)} y={ory} bad s={1.6 * (0.6 + 0.4 * orT1 * (1 - orT2))} op={qOut} />}
          {f >= io && f < nt + 10 && (
            <Grp op={qOut}>
              <StampX f={f} at={goA[2] + 2} out={goA[2] + 22} x={650} y={560} size={70} />
              <StampX f={f} at={orr + 9} out={orr + 26} x={985} y={420} size={64} />
            </Grp>
          )}
          {/* EDR: radio, server, logs, response */}
          {radio > 0 && <Svg op={radio}><circle cx={GUARD_RADIO[0]} cy={GUARD_RADIO[1] - 20} r={26 + 3 * osc(f, 0.5)} fill="none" stroke={COL.teal} strokeWidth={5} /><Waves x={GUARD_RADIO[0] + 4} y={GUARD_RADIO[1] - 50} ang={-100} f={f} col={COL.teal} r0={10} span={26} /></Svg>}
          {f >= ed + 6 && <Im src={PO('l14_1')} x={580} y={345} h={170} sx={srv} sy={srv} filter={glowF(COL.green, Math.max(pulse(f, rs, 2, 12), pulse(f, rs + 22, 2, 12)))} />}
          <Cp x={580} y={478} en="Telemetry: logs → server" ru="журналы идут на центральный сервер" op={fadeIn(f, ed + 14, 10)} />
          <Svg>{logs}{bolts}</Svg>
          <Check f={f} at={hu + 34} x={1250} y={442} size={60} />
        </div>
        <TC f={f} a={hf} out={nt - 6} term="Host-based firewall" def="Runs on the device to restrict its incoming and outgoing traffic (Windows Defender Firewall, iptables)." hl={['incoming and outgoing', 'Windows Defender Firewall, iptables']} ru="межсетевой экран на самом компьютере: решает, что пускать внутрь и наружу" />
        <TC f={f} a={nt} out={hp - 6} term="HIDS" def="Host-based IDS: an agent on the host monitors system calls and file access; combines antimalware and firewall." hl={['agent', 'system calls and file access']} ru="IDS на компьютере: следит за файлами и настройками, бьёт тревогу" />
        <TC f={f} a={hp} out={ed - 6} term="HIPS" def="Detects attacks and anomalies; can drop packets or reset connections." hl={['drop packets']} ru="как HIDS, но ещё и блокирует" />
        <TC f={f} a={ed} term="EDR" def="Endpoint Detection and Response: continuously collects endpoint data, analyzes it and responds." hl={['continuously', 'responds']} ru="всё время собирает данные, анализирует, реагирует и ищет угрозу внутри" />
      </>
    );
  },
  bot: (f) => {
    const gd = C('b17.guard'), hf = C('b17.hfw'), io = C('b17.inout'), nt = C('b18.note'), al = C('b18.alarm'), hp = C('b19.hips'), ed = C('b20.edr'), co = C('b20.collect'), hu = C('b20.hunt');
    return B({
      pose: ps(f, [[0, 'explain'], [gd + 8, 'point'], [hf, 'explain'], [io, 'point'], [nt, 'explain'], [al, 'point'], [hp, 'explain'], [ed, 'point'], [co + 20, 'explain'], [hu, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [gd + 8, 'happy'], [hf, 'neutral'], [al, 'surprised'], [hp, 'neutral'], [hu, 'proud']]),
      gaze: gz(f, [[0, [860, 690]], [hf, [560, 650]], [io, [900, 520]], [nt, [1100, 620]], [al, [1240, 520]], [ed, [600, 360]], [co, [900, 330]], [hu, [1290, 590]]]),
    });
  },
  stu: (f) => {
    const gd = C('b17.guard'), io = C('b17.inout'), al = C('b18.alarm'), ed = C('b20.edr'), hu = C('b20.hunt');
    return S({
      pose: ps(f, [[0, 'idle'], [io + 32, 'thumb'], [io + 70, 'idle'], [al, 'idle'], [ed, 'think'], [hu, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [io + 32, 'happy'], [al, 'surprised'], [ed, 'think'], [hu, 'happy']]),
      gaze: gz(f, [[0, [860, 690]], [gd + 40, [860, 690]], [io, [700, 600]], [al, [1250, 470]], [ed, [600, 360]], [hu, [1290, 590]]]),
      jump: hop(f, hu + 30, 14, 24),
    });
  },
};
/** tiny red monster drawn in svg (for the one hiding behind the gear) */
const MonSvg: React.FC<{c?: number}> = ({c = 0}) => (
  <g>
    {c > 0 && <circle r={30} fill="none" stroke={COL.red} strokeWidth={5} opacity={c} />}
    <MonFace x={0} y={2} s={0.9} />
  </g>
);

/* =================================================================== 6 HARDEN: a car before a long trip */
const CARH = 260;
const carT = (cx: number): P2 => [cx + wOf(L('car_trunk'), CARH) * 0.25, 830 - CARH + CARH * 0.42];
/** dusty app tile */
const AppTile: React.FC<{x: number; y: number; col?: string; web?: boolean; sc?: number; rot?: number; op?: number; mark?: 'x' | 'v' | null}> = ({x, y, col = '#B7BFCE', web = false, sc = 1, rot = 0, op = 1, mark = null}) =>
  sc <= 0.001 || op <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={Math.min(1, op)}>
      <rect x={-30} y={-23} width={60} height={46} rx={8} fill={col} stroke={NAVY} strokeWidth={3.5} />
      <rect x={-30} y={-23} width={60} height={12} rx={6} fill="rgba(255,255,255,0.55)" />
      <rect x={-18} y={-2} width={36} height={6} rx={3} fill="rgba(255,255,255,0.8)" />
      <rect x={-18} y={8} width={24} height={6} rx={3} fill="rgba(255,255,255,0.8)" />
      {web && <path d="M 8 -23 L 30 -1 M 16 -23 L 30 -9 M 30 -23 L 8 -1" stroke="#fff" strokeWidth={1.5} opacity={0.9} />}
      {mark === 'x' && <g transform="translate(32 -18)"><circle r={12} fill={COL.red} stroke={NAVY} strokeWidth={2.5} /><path d="M -5 -5 L 5 5 M 5 -5 L -5 5" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" /></g>}
      {mark === 'v' && <g transform="translate(32 -18)"><circle r={12} fill={COL.green} stroke={NAVY} strokeWidth={2.5} /><path d="M -5 0 L -1 4 L 6 -4" stroke="#fff" strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>}
    </g>
  );
/** mini laptop 110×72 centred at (x, y); patched shows a band-aid on the screen */
const MiniLap: React.FC<{x: number; y: number; sc?: number; patched?: number; ok?: number}> = ({x, y, sc = 1, patched = 0, ok = 0}) =>
  sc <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <rect x={-42} y={-36} width={84} height={56} rx={6} fill="#5B6680" stroke={NAVY} strokeWidth={3.5} />
      <rect x={-36} y={-30} width={72} height={44} rx={3} fill={ok > 0.5 ? '#CFF5D0' : '#CFE3FF'} />
      <path d="M -55 22 H 55 L 48 34 H -48 Z" fill="#9AA6C2" stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
      {patched > 0 && (
        <g transform={`translate(0 -8) rotate(-20) scale(${patched})`}>
          <rect x={-20} y={-7} width={40} height={14} rx={7} fill="#F6A38C" stroke={NAVY} strokeWidth={2.5} />
          <rect x={-6} y={-5} width={12} height={10} rx={2} fill="#FDE3D6" />
        </g>
      )}
    </g>
  );
/** clipboard 170×220 with three rows (test tube, arrows to many, magnifier) and their ticks */
const Clipboard: React.FC<{x: number; y: number; ticks: number[]; f: number}> = ({x, y, ticks, f}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-85} y={-110} width={170} height={220} rx={14} fill="#B8834F" stroke={NAVY} strokeWidth={4} />
    <rect x={-72} y={-92} width={144} height={190} rx={6} fill="#fff" stroke={NAVY} strokeWidth={3} />
    <rect x={-32} y={-122} width={64} height={28} rx={8} fill="#9AA6C2" stroke={NAVY} strokeWidth={3.5} />
    {[0, 1, 2].map((i) => {
      const ry = -46 + 58 * i;
      return (
        <g key={i}>
          <rect x={22} y={ry - 16} width={32} height={32} rx={6} fill="#fff" stroke={NAVY} strokeWidth={3} />
          {f >= ticks[i] && <path d={`M ${28} ${ry} L ${36} ${ry + 8} L ${50} ${ry - 9}`} stroke={COL.green} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={40} strokeDashoffset={40 * (1 - prog(f, ticks[i], 8))} />}
          {i === 0 && <g transform={`translate(-30 ${ry}) rotate(25)`}><rect x={-7} y={-18} width={14} height={30} rx={7} fill="#E9F6FF" stroke={NAVY} strokeWidth={3} /><rect x={-5} y={0} width={10} height={10} rx={5} fill={COL.teal} /></g>}
          {i === 1 && <g transform={`translate(-30 ${ry})`}><circle cx={-16} cy={0} r={6} fill={COL.blue} stroke={NAVY} strokeWidth={2.5} />{[-12, 0, 12].map((dy) => <g key={dy}><line x1={-9} y1={0} x2={10} y2={dy} stroke={NAVY} strokeWidth={2.5} /><circle cx={14} cy={dy} r={4.5} fill={COL.yellow} stroke={NAVY} strokeWidth={2} /></g>)}</g>}
          {i === 2 && <Mag x={-34} y={ry - 4} r={11} />}
        </g>
      );
    })}
  </g>
);
const PATCH_X = [640, 790, 940, 1090, 1240, 1390];
const harden: SceneDef = {
  id: 'harden',
  tint: ['#FFF8E1', '#FBE9B0'],
  Stage: ({f}) => {
    const tr = C('b21.trip'), jk = C('b21.junk'), rm = C('b21.remove'), rc = C('b22.recall'), sp = C('b23.sp'), pl = C('b24.plan'), vf = C('b24.verify');
    const st = scene('harden').startF;
    const carX = lerp(820, 860, soft(f, tr, 70));
    const roll = f >= tr && f < tr + 40 ? osc(f, 0.25, 1.5) : 0;
    const [tx, ty] = carT(carX);
    const p1 = 1 - prog(f, pl, 12);
    const p1dy = 60 * prog(f, pl, 12);
    const can = vis(f, jk + 6, rc, 8);
    const canHit = [rm + 20, rm + 26, rm + 32];
    const canSq = canHit.reduce((s, a) => s + (f >= a && f < a + 8 ? Math.sin(((f - a) / 8) * Math.PI) * 0.08 : 0), 0);
    const junk: [string, number, number, number][] = [[L('junk_box'), -20, 10, 64], [L('junk_kettle'), 28, -2, 56]];
    const rattle = f >= jk && f < jk + 26 ? Math.sin((f - jk) * 1.9) * 3 : 0;
    const mx = lerp(1400, 1345, prog(f, rc + 2, 24, (x) => x));
    const boxDy = fall2(f, rc + 6, 12, 190);
    const boxS = 1 + 0.15 * soft(f, sp, 160);
    const cw = wOf(L('car_trunk'), CARH), ctop = 830 - CARH;
    const part = prog(f, rc + 22, 16);
    const [ptx, pty] = arcPt(part, 1160, 740, carX - 0.375 * cw, ctop + 0.46 * CARH, 120);
    const aids: [number, number, number, number][] = [[-0.08 * cw, 0.56 * CARH, 0, rc + 36], [-0.375 * cw, 0.38 * CARH, -18, sp + 8], [-0.07 * cw, 0.12 * CARH, 12, sp + 12]];
    const lapIn = (i: number) => pop(f, pl + 6 + 3 * i);
    return (
      <>
        {/* phase 1: the car */}
        <Grp op={p1} dy={p1dy}>
          <Svg op={fadeIn(f, st, 8)}>
            <rect x={380} y={830} width={1180} height={22} rx={8} fill="#B9C2D3" stroke={NAVY} strokeWidth={4} />
            <line x1={394} y1={841} x2={1546} y2={841} stroke="#fff" strokeWidth={4} strokeDasharray="30 22" strokeDashoffset={f < tr + 60 ? f * 1.4 : (tr + 60) * 1.4} />
          </Svg>
          {f >= st && <Im src={L('car_trunk')} x={carX} y={830 + roll} bottom h={CARH} op={fadeIn(f, st, 8)} />}
          {/* junk in the trunk, then flying into the can */}
          {[0, 1, 2].map((i) => {
            const a = rm + 6 * i;
            const t = prog(f, a, 20, (x) => x);
            if (t >= 1 || f < st) return null;
            const sx0 = i < 2 ? tx + junk[i][1] : tx + 2, sy0 = i < 2 ? ty + junk[i][2] : ty - 22;
            const [x, y] = arcPt(t, sx0 + (t === 0 ? rattle : 0), sy0, 1330, 700, 250);
            const s = 1 - 0.4 * clamp01((t - 0.75) / 0.25);
            if (i === 2) return <Svg key={i}><AppTile x={x} y={y} col="#B7BFCE" web sc={s} rot={360 * t} /></Svg>;
            return <Im key={i} src={junk[i][0]} x={x} y={y} h={junk[i][3]} sx={s} sy={s} rot={t > 0 ? 300 * t : rattle} />;
          })}
          {can > 0 && <Im src={PO('l04_5')} x={1330} y={830} bottom h={150} sx={pop(f, jk + 6) * (1 + canSq)} sy={pop(f, jk + 6) * (1 - canSq)} op={can} />}
          {f >= rm + 20 && f < rm + 50 && <Svg>{canHit.map((a, i) => f >= a && f < a + 16 ? <Puff key={i} x={1300 + 30 * i} y={668 - 20 * prog(f, a, 16)} r={12} col="#D5DCE8" op={outF(f, a + 8, 8)} /> : null)}</Svg>}
          {/* Макс, the part box, band-aids */}
          {f >= rc + 2 && <Im src={K('max')} x={mx} y={850 + stepY(f, rc + 2, 24, 5)} bottom h={250} flip op={fadeIn(f, rc + 2, 8)} />}
          {f >= rc + 6 && <Im src={L('part_box')} x={1160} y={830 + boxDy} bottom h={90} sx={boxS} sy={boxS} op={fadeIn(f, rc + 6, 4)} />}
          {f >= rc + 22 && part < 1 && <Svg><Gear x={ptx} y={pty} r={16} rot={f * 8} col="#DDE3EE" /></Svg>}
          {f >= rc + 38 && f < rc + 56 && <Burst f={f} at={rc + 38} x={carX - 0.375 * cw} y={ctop + 0.46 * CARH} r={50} color={COL.yellow} />}
          {aids.map(([dx, dy, rot, a], i) => {
            if (f < a) return null;
            const t = prog(f, a, 14);
            const [x, y] = arcPt(t, 1160, 730, carX + dx, ctop + dy, 90);
            return <Im key={i} src={PO('l04_9')} x={x} y={y} h={44} rot={rot + 200 * (1 - t)} />;
          })}
          {f >= sp + 14 && <Svg>{(() => { const t = prog(f, sp + 14, 14); const [x, y] = arcPt(t, 1160, 730, carX + 0.27 * cw, ctop + 0.09 * CARH, 90); return <Gear x={x} y={y} r={14} rot={f * 3} col={COL.yellow} />; })()}</Svg>}
        </Grp>
        <Chip f={f} a={rm + 8} out={rc} x={640} y={400} w={490} en="Remove what is not needed" ru="лишние программы и службы" dot={COL.coral} op={p1} />
        <Chip f={f} a={rc + 24} out={sp} x={1250} y={400} w={420} en="Patch" ru="исправление от производителя" dot={COL.green} op={p1} />
        <Chip f={f} a={sp + 2} x={1250} y={400} w={400} en="Service pack" ru="заплатки и улучшения разом" dot={COL.yellow} op={p1} />
        <Nt x={1250} y={497} en="Adobe Acrobat · Java · Chrome" ru="чужие программы тоже латаем" op={fadeIn(f, rc + 40, 8) * p1} sc={pop(f, rc + 40)} />
        {/* phase 2: every computer, by plan */}
        {f >= pl && (
          <>
            <Svg op={fadeIn(f, pl + 4, 8)}>
              <g transform={`translate(540 470) scale(${pop(f, pl + 4)}) translate(-540 -470)`}><Clipboard x={540} y={470} ticks={[pl + 24, pl + 44, vf + 12]} f={f} /></g>
            </Svg>
            <Im src={PO('l14_1')} x={800} y={480} h={160} sx={pop(f, pl + 8)} sy={pop(f, pl + 8)} />
            <Svg>
              {PATCH_X.map((x, i) => <MiniLap key={i} x={x} y={760} sc={1.18 * lapIn(i)} patched={pop(f, pl + 30 + 6 * i)} ok={prog(f, vf + 4 * i, 4)} />)}
              {PATCH_X.map((x, i) => {
                const a = pl + 14 + 6 * i;
                const t = prog(f, a, 16, (q) => q);
                if (f < a || t >= 1) return null;
                const [qx, qy] = qPt(t, 800, 560, (800 + x) / 2, 740, x, 745);
                return <g key={'a' + i} transform={`translate(${qx} ${qy}) rotate(${-20 + 360 * t})`}><rect x={-22} y={-8} width={44} height={16} rx={8} fill="#F6A38C" stroke={NAVY} strokeWidth={2.5} /></g>;
              })}
            </Svg>
            {PATCH_X.map((x, i) => <Check key={i} f={f} at={vf + 4 * i} x={x} y={670} size={44} />)}
            <PList f={f} a={pl + 34} x={1220} y={455} w={520} title="Patch management techniques" rows={[['Agent-based', 'агент на каждом компьютере'], ['Agentless scanning', 'сервер сканирует сеть'], ['Passive network monitoring', 'узнаём версии по трафику']]} />
          </>
        )}
        <TC f={f} a={jk} out={rc - 6} term="Hardening the OS" def="Remove unnecessary programs and services; install security patches in time." hl={['unnecessary programs and services']} ru="убираем лишнее, вовремя ставим заплатки" />
        <TC f={f} a={rc} out={sp + 16} term="Patch" def="Code updates that prevent new malware from a successful attack." hl={['successful attack']} ru="исправление от производителя" />
        <TC f={f} a={sp + 22} out={pl - 6} term="Service pack" def="Patches and upgrades combined into a service pack." hl={['combined']} ru="заплатки и улучшения одним пакетом" />
        <TC f={f} a={pl} term="Patch management" def="Acquire, distribute, install and verify patches: test first, follow a documented plan." hl={['verify', 'documented plan']} ru="заплатки всем — по плану и с проверкой" />
      </>
    );
  },
  bot: (f) => {
    const tr = C('b21.trip'), jk = C('b21.junk'), rm = C('b21.remove'), rc = C('b22.recall'), sp = C('b23.sp'), pl = C('b24.plan'), vf = C('b24.verify');
    return B({
      pose: ps(f, [[0, 'explain'], [jk, 'point'], [rm + 30, 'explain'], [rc, 'point'], [sp, 'explain'], [pl, 'point'], [vf, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [rm, 'happy'], [rc, 'neutral'], [vf, 'proud']]),
      gaze: gz(f, [[0, [860, 700]], [tr, [860, 700]], [jk, [950, 690]], [rm, [1330, 720]], [rc, [1150, 780]], [sp, [880, 680]], [pl, [540, 470]], [pl + 30, [1000, 740]], [vf, [1000, 700]]]),
    });
  },
  stu: (f) => {
    const rm = C('b21.remove'), sp = C('b23.sp'), pl = C('b24.plan'), vf = C('b24.verify');
    return S({
      pose: ps(f, [[0, 'idle'], [rm + 18, 'thumb'], [rm + 60, 'idle'], [sp, 'think'], [pl, 'idle'], [vf, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [rm + 18, 'happy'], [sp, 'think'], [vf, 'happy']]),
      gaze: gz(f, [[0, [860, 700]], [rm, [1330, 720]], [sp, [1150, 760]], [pl, [1000, 740]], [vf, BOT_EYE()]]),
      jump: hop(f, rm + 20, 12, 18),
    });
  },
};
/** titled list of EN + RU rows (own copy: rows fade in, centred at (x, y)) */
function PList({f, a, rows, x, y, w, title, out}: {f: number; a: number; rows: [string, string][]; x: number; y: number; w: number; title?: string; out?: number}) {
  if (f < a) return null;
  const op = out !== undefined ? outF(f, out, 8) : 1;
  if (op <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, transform: 'translateY(-50%)', fontFamily: FONT, opacity: op}}>
      {title && <div style={{display: 'inline-block', background: NAVY, color: '#fff', borderRadius: 12, padding: '4px 14px 5px', fontWeight: 800, fontSize: 26, marginBottom: 9, opacity: fadeIn(f, a, 6)}}>{title}</div>}
      {rows.map(([en, ru], i) => {
        const p = soft(f, a + 6 + i * 8, 130);
        return (
          <div key={i} style={{display: 'flex', gap: 12, alignItems: 'center', background: 'rgba(255,255,255,0.96)', border: `3px solid ${NAVY}`, borderRadius: 14, padding: '5px 14px 6px', marginBottom: 8, opacity: clamp01(p * 1.5), transform: `translateX(${(1 - p) * 60}px)`}}>
            <div style={{width: 12, height: 12, borderRadius: 6, background: [COL.blue, COL.coral, COL.teal, COL.yellow, COL.purple][i % 5], border: `2.5px solid ${NAVY}`, flex: 'none'}} />
            <div><div style={{fontSize: 27, fontWeight: 800, color: NAVY, lineHeight: 1.12}}>{en}</div><div style={{fontSize: 21, fontWeight: 500, color: GR, lineHeight: 1.15}}>{ru}</div></div>
          </div>
        );
      })}
    </div>
  );
}

/* =================================================================== 7 BOOT: start-up checkpoint */
const BTX = [560, 800, 1040, 1280], BTY = 625, BTW = 150, BTH = 115;
const BT_COL = [COL.purple, COL.teal, COL.blue, COL.green];
/** keyframed point: [frame, x, y] eased between keys */
const kf = (f: number, k: [number, number, number][]): P2 => {
  if (f <= k[0][0]) return [k[0][1], k[0][2]];
  for (let i = 1; i < k.length; i++) {
    if (f < k[i][0]) {
      const t = prog(f, k[i - 1][0], k[i][0] - k[i - 1][0]);
      return [lerp(k[i - 1][1], k[i][1], t), lerp(k[i - 1][2], k[i][2], t)];
    }
  }
  const l = k[k.length - 1];
  return [l[1], l[2]];
};
/** block icons: 0 chip, 1 gear + arrow, 2 window, 3 shield; s = scale */
const BtIcon: React.FC<{i: number; x: number; y: number; s?: number}> = ({i, x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {i === 0 && <g><rect x={-20} y={-20} width={40} height={40} rx={6} fill="#5B6680" stroke={NAVY} strokeWidth={3} />{[-12, 0, 12].map((d) => <g key={d}><line x1={d} y1={-20} x2={d} y2={-28} stroke={NAVY} strokeWidth={3} /><line x1={d} y1={20} x2={d} y2={28} stroke={NAVY} strokeWidth={3} /><line x1={-20} y1={d} x2={-28} y2={d} stroke={NAVY} strokeWidth={3} /><line x1={20} y1={d} x2={28} y2={d} stroke={NAVY} strokeWidth={3} /></g>)}<rect x={-9} y={-9} width={18} height={18} rx={3} fill={COL.purple} /></g>}
    {i === 1 && <g><Gear x={-4} y={0} r={16} col="#C9D2E3" /><path d="M 14 14 L 28 14 M 22 8 L 28 14 L 22 20" stroke={NAVY} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>}
    {i === 2 && <g>{[[0, 0, COL.coral], [1, 0, COL.green], [0, 1, COL.blue], [1, 1, COL.yellow]].map(([a, b, c]) => <rect key={`${a}${b}`} x={-24 + (a as number) * 25} y={-24 + (b as number) * 25} width={23} height={23} rx={3} fill={c as string} stroke={NAVY} strokeWidth={2.5} />)}</g>}
    {i === 3 && <ShieldB x={0} y={0} sc={1.3} />}
  </g>
);
const BtBlock: React.FC<{i: number; x: number; y: number; glow?: number; sc?: number; op?: number}> = ({i, x, y, glow = 0, sc = 1, op = 1}) =>
  sc <= 0.001 || op <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, op)}>
      {glow > 0.02 && <rect x={-BTW / 2 - 8} y={-BTH / 2 - 8} width={BTW + 16} height={BTH + 16} rx={20} fill="none" stroke={COL.green} strokeWidth={8} opacity={glow} />}
      <rect x={-BTW / 2} y={-BTH / 2} width={BTW} height={BTH} rx={14} fill="#fff" stroke={NAVY} strokeWidth={4} />
      <path d={`M ${-BTW / 2 + 2} ${-BTH / 2 + 26} V ${-BTH / 2 + 14} Q ${-BTW / 2 + 2} ${-BTH / 2 + 2} ${-BTW / 2 + 14} ${-BTH / 2 + 2} H ${BTW / 2 - 14} Q ${BTW / 2 - 2} ${-BTH / 2 + 2} ${BTW / 2 - 2} ${-BTH / 2 + 14} V ${-BTH / 2 + 26} Z`} fill={BT_COL[i]} />
      <line x1={-BTW / 2} y1={-BTH / 2 + 26} x2={BTW / 2} y2={-BTH / 2 + 26} stroke={NAVY} strokeWidth={3} />
      <BtIcon i={i} x={0} y={14} />
    </g>
  );
const FakeBlock: React.FC<{x: number; y: number; sc?: number; op?: number; rot?: number; red?: number}> = ({x, y, sc = 1, op = 1, rot = 0, red = 0}) =>
  sc <= 0.001 || op <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={Math.min(1, op)}>
      {red > 0.02 && <rect x={-BTW / 2 - 8} y={-BTH / 2 - 8} width={BTW + 16} height={BTH + 16} rx={20} fill="none" stroke={COL.red} strokeWidth={8} opacity={red} />}
      <rect x={-BTW / 2} y={-BTH / 2} width={BTW} height={BTH} rx={14} fill="#3A4058" stroke={NAVY} strokeWidth={4} />
      <rect x={-40} y={-14} width={80} height={26} rx={12} fill="#14182A" stroke={NAVY} strokeWidth={3} />
      <circle cx={-17} cy={-1} r={7} fill={COL.red} />
      <circle cx={17} cy={-1} r={7} fill={COL.red} />
      <path d="M -22 30 Q 0 20 22 30" stroke="#9AA6C2" strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  );
const Stamp: React.FC<{x: number; y: number; op?: number}> = ({x, y, op = 1}) =>
  op <= 0 ? null : (
    <g transform={`translate(${x} ${y})`} opacity={Math.min(1, op)}>
      <circle cx={0} cy={-36} r={14} fill={COL.red} stroke={NAVY} strokeWidth={3.5} />
      <rect x={-7} y={-24} width={14} height={30} rx={4} fill="#B8834F" stroke={NAVY} strokeWidth={3} />
      <rect x={-36} y={4} width={72} height={22} rx={6} fill="#C99A6B" stroke={NAVY} strokeWidth={3.5} />
      <rect x={-32} y={26} width={64} height={12} rx={3} fill="#3A4058" stroke={NAVY} strokeWidth={3} />
    </g>
  );
const Seal: React.FC<{x: number; y: number; sc?: number}> = ({x, y, sc = 1}) =>
  sc <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <path d="M 0 -22 L 6 -16 L 15 -17 L 16 -8 L 22 -2 L 17 6 L 18 15 L 9 16 L 3 22 L -4 17 L -13 19 L -15 10 L -22 4 L -17 -4 L -19 -13 L -10 -15 Z" fill="#D9473F" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
      <path d="M 0 -9 L 3 -3 L 9 -2 L 4 2 L 6 8 L 0 5 L -6 8 L -4 2 L -9 -2 L -3 -3 Z" fill="#FFB4A8" />
    </g>
  );
const TAPE_Y = 334;
const boot: SceneDef = {
  id: 'boot',
  tint: ['#F7F1EC', '#EADBCF'],
  Stage: ({f}) => {
    const st = scene('boot').startF;
    const ak = C('s04.ask'), ch = C('b25.chain'), sb = C('b25.sb'), mb = C('b26.mb'), ea = C('b26.early'), av = C('b26.av'), ef = C('b27.efs'), dk = C('b27.disk');
    const belt = prog(f, st + 4, 16);
    const fadeAll = 1 - prog(f, ef, 12);
    const hopT = prog(f, av, 20);
    const slide = prog(f, av, 16);
    const bx = (i: number) => (i === 0 ? BTX[0] : i === 3 ? lerp(BTX[3], BTX[1], hopT) : BTX[i] + 240 * slide);
    const by = (i: number) => (i === 3 ? BTY - 150 * Math.sin(Math.PI * hopT) : BTY);
    const drop = (i: number) => fall2(f, ch + 6 + 6 * i, 12, 110);
    const press = [sb + 8, sb + 60, sb + 76, sb + 92];
    const sealA = press.map((p) => p + 2);
    const stamp = kf(f, [[sb, 560, 470], [sb + 6, 560, 470], [sb + 8, 560, 528], [sb + 12, 560, 470], [sb + 20, 560, 470], [sb + 30, 930, 300], [sb + 32, 930, 333], [sb + 36, 930, 300], [sb + 44, 930, 300], [sb + 56, 800, 470], [sb + 60, 800, 528], [sb + 64, 800, 470], [sb + 72, 1040, 470], [sb + 76, 1040, 528], [sb + 80, 1040, 470], [sb + 88, 1280, 470], [sb + 92, 1280, 528], [sb + 96, 1280, 470]]);
    const stampOp = Math.min(fadeIn(f, sb, 6), outF(f, mb, 8));
    const fk1T = prog(f, sb + 40, 14);
    const fk2T = prog(f, ea + 24, 14);
    const glow1 = (i: number) => pulse(f, sb + 104 + 8 * i, 1, 14);
    const glow2 = (i: number) => pulse(f, mb + 20 + 12 * i, 1, 14);
    const tapeX = lerp(1290, 900, prog(f, mb + 6, 50));
    const recRed = pulse(f, ea + 4, 2, 10);
    const capOp = (i: number) => (i === 0 ? 1 : 1 - (f >= av && f < av + 24 ? Math.sin((lin(f, av, 24)) * Math.PI) : 0));
    const capX = (i: number) => (i === 0 ? BTX[0] : i === 3 ? (f < av + 12 ? BTX[3] : BTX[1]) : f < av + 12 ? BTX[i] : BTX[i] + 240);
    const CAPS: [string, string][] = [['Firmware', 'прошивка'], ['Boot drivers', 'драйверы загрузки'], ['OS: Windows', 'операционная система'], ['Antimalware', 'антивирус']];
    const pwr = vis(f, ak, ch + 8, 6);
    // EFS phase
    const fileLock = [ef + 26, ef + 32, dk + 10];
    const efsGlow = pulse(f, dk + 22, 1, 18);
    return (
      <>
        <Grp op={fadeAll}>
          {/* belt */}
          <Svg>
            <rect x={430} y={690} width={1060 * belt} height={20} rx={10} fill="#5B6680" stroke={NAVY} strokeWidth={4} />
            {belt > 0.98 && Array.from({length: 18}, (_, i) => <circle key={i} cx={455 + 60 * i + ((f * 1.5) % 60) * (f >= ch && f < av + 30 ? 1 : 0)} cy={700} r={4} fill="#C9D2E3" />)}
            <line x1={430} y1={714} x2={430 + 1060 * belt} y2={714} stroke="rgba(33,41,63,0.15)" strokeWidth={6} />
          </Svg>
          {/* power button */}
          {pwr > 0 && (
            <Svg op={pwr}>
              <g transform={`translate(470 400) scale(${pop(f, ak) * (f >= ch && f < ch + 8 ? 0.85 : 1)})`}>
                <circle r={35} fill={f >= ak + 10 && Math.floor((f - ak) / 12) % 2 === 0 ? '#CFF5D0' : '#fff'} stroke={NAVY} strokeWidth={4} />
                <path d="M -12 -10 A 16 16 0 1 0 12 -10" fill="none" stroke={NAVY} strokeWidth={5} strokeLinecap="round" />
                <line x1={0} y1={-20} x2={0} y2={-2} stroke={NAVY} strokeWidth={5} strokeLinecap="round" />
              </g>
            </Svg>
          )}
          {/* blocks + seals */}
          <Svg>
            {[0, 1, 2, 3].map((i) => (f < ch + 6 + 6 * i ? null : (
              <g key={i}>
                <BtBlock i={i} x={bx(i)} y={by(i) + drop(i)} glow={Math.max(glow1(i), glow2(i), i === 3 ? pulse(f, av + 20, 2, 12) : 0)} op={fadeIn(f, ch + 6 + 6 * i, 4)} />
                {f >= sealA[i] && <Seal x={bx(i) + BTW / 2 - 14} y={by(i) - BTH / 2 + 14} sc={pop(f, sealA[i], 240, 12)} />}
              </g>
            )))}
            <FakeBlock x={lerp(930, 1400, fk1T)} y={lerp(430, 300, fk1T) + (f < sb + 40 ? 4 * Math.sin((f - sb) * 0.7) : 0)} rot={70 * fk1T} sc={pop(f, sb + 16)} op={f < sb + 16 ? 0 : 1 - fk1T} />
            <FakeBlock x={lerp(520, 470, fk2T)} y={lerp(440, 320, fk2T)} rot={-60 * fk2T} sc={pop(f, ea)} op={f < ea ? 0 : 1 - fk2T} red={prog(f, ea + 8, 6)} />
            <Stamp x={stamp[0]} y={stamp[1]} op={stampOp} />
          </Svg>
          <Grp op={outF(f, sb + 54, 6)}><StampX f={f} at={sb + 33} x={930} y={430} size={60} /></Grp>
          {CAPS.map(([en, ru], i) => (f < ch + 14 + 6 * i ? null : <Cp key={i} x={capX(i)} y={765} en={en} ru={ru} op={capOp(i) * fadeIn(f, ch + 14 + 6 * i, 8)} />))}
          {/* the flight recorder + tape */}
          {f >= mb && <Im src={L('black_box')} x={1395} y={300} h={120} sx={pop(f, mb)} sy={pop(f, mb)} filter={glowF(COL.red, recRed)} />}
          {f >= mb + 6 && (
            <Svg>
              <rect x={tapeX} y={TAPE_Y - 13} width={1292 - tapeX} height={26} fill="#FFFBEA" stroke={NAVY} strokeWidth={3} />
              {[0, 1, 2, 3].map((i) => {
                const a = mb + 20 + 12 * i, x = 1232 - 70 * i;
                return f >= a && tapeX < x - 20 ? <BtIcon key={i} i={i} x={x} y={TAPE_Y} s={0.36 * pop(f, a)} /> : null;
              })}
              {f >= ea + 6 && tapeX < 920 && (
                <g transform={`translate(950 ${TAPE_Y}) scale(${pop(f, ea + 6)})`}>
                  <rect x={-22} y={-11} width={44} height={22} fill="#FFD3CF" />
                  <path d="M -9 6 V -1 A 9 9 0 0 1 9 -1 V 6 Z" fill={COL.red} stroke={NAVY} strokeWidth={2} />
                  <rect x={-12} y={5} width={24} height={4} fill={NAVY} />
                </g>
              )}
            </Svg>
          )}
          {f >= av + 20 && f < av + 40 && <Burst f={f} at={av + 20} x={800} y={625} r={90} color={COL.green} />}
        </Grp>
        {/* EFS phase */}
        {f >= ef && (
          <>
            {f >= ef + 6 && <Im src={L('laptop')} x={690} y={600} h={260} sx={pop(f, ef + 6)} sy={pop(f, ef + 6)} filter={glowF(COL.green, efsGlow)} />}
            <Svg>
              {[[890, 940], [1078, 1118], [1292, 1318]].map(([x1, x2], i) => (f >= ef + 10 + 4 * i ? <line key={i} x1={x1} y1={600} x2={x2} y2={600} stroke={NAVY} strokeOpacity={0.5} strokeWidth={5} strokeDasharray="2 10" strokeLinecap="round" /> : null))}
              {f >= ef + 10 && <g transform={`translate(1010 600) scale(${pop(f, ef + 10)})`}><DocI x={0} y={0} w={110} h={140} scr={f >= fileLock[0] + 6 ? 1 : 0} /></g>}
              {f >= ef + 14 && (
                <g transform={`translate(1205 600) scale(${1.15 * pop(f, ef + 14)})`}>
                  <path d="M -65 -40 H -20 L -10 -28 H 65 V 50 H -65 Z" fill="#FFC940" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
                  <rect x={-65} y={-22} width={130} height={72} rx={4} fill="#FFD96A" stroke={NAVY} strokeWidth={4} />
                  {f >= fileLock[1] + 6 ? <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill={GR}>#%&@</text> : <rect x={-30} y={8} width={60} height={8} rx={4} fill="#E6B23A" />}
                </g>
              )}
              {f >= dk && (
                <g transform={`translate(1410 600) scale(${1.15 * pop(f, dk)})`}>
                  <rect x={-70} y={-47} width={140} height={95} rx={12} fill="#9AA6C2" stroke={NAVY} strokeWidth={4} />
                  <circle cx={-12} cy={-2} r={28} fill="#C9D2E3" stroke={NAVY} strokeWidth={3.5} />
                  <circle cx={-12} cy={-2} r={7} fill={NAVY} />
                  <line x1={-12} y1={-2} x2={30} y2={24} stroke={NAVY} strokeWidth={4} strokeLinecap="round" />
                  <circle cx={48} cy={-30} r={6} fill={f >= fileLock[2] + 6 ? COL.green : '#fff'} stroke={NAVY} strokeWidth={2.5} />
                </g>
              )}
              {f >= fileLock[0] && <Lock x={1052} y={540} s={1.6} sc={pop(f, fileLock[0], 240, 12)} />}
              {f >= fileLock[1] && <Lock x={1268} y={556} s={1.6} sc={pop(f, fileLock[1], 240, 12)} />}
              {f >= fileLock[2] && <Lock x={1478} y={552} s={1.6} sc={pop(f, fileLock[2], 240, 12)} />}
              {efsGlow > 0.02 && [[1010, 600, 72, 86], [1205, 605, 92, 70], [1410, 600, 96, 72]].map(([x, y, rx, ry], i) => <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke={COL.green} strokeWidth={6} opacity={efsGlow} />)}
            </Svg>
          </>
        )}
        <TC f={f} a={sb} out={mb - 6} term="Secure Boot" def="Ensures a device boots using trusted software; firmware checks each signature." hl={['boots using trusted software', 'signature']} ru="стартует только ПО с подписью производителя" />
        <TC f={f} a={mb} out={ef - 6} term="Measured Boot" def="Stronger than Secure Boot: measures each component into a log in the TPM chip, spots untrusted apps, lets antimalware load earlier." hl={['Stronger', 'antimalware load earlier']} ru="пишет каждый шаг в журнал, замечает чужаков, антивирус стартует раньше" />
        <TC f={f} a={ef} term="EFS" def="Windows Encrypting File System: encrypts files, folders or an entire hard drive." hl={['Encrypting File System']} ru="шифрует файлы, папки или весь диск" />
      </>
    );
  },
  bot: (f) => {
    const s4 = LS('s04'), ch = C('b25.chain'), sb = C('b25.sb'), mb = C('b26.mb'), ea = C('b26.early'), av = C('b26.av'), ef = C('b27.efs');
    return B({
      pose: ps(f, [[0, 'idle'], [ch, 'point'], [sb, 'point'], [sb + 50, 'explain'], [mb, 'explain'], [ea, 'point'], [av, 'cheer'], [ef, 'point']]),
      emo: em(f, [[0, 'neutral'], [ea, 'surprised'], [av, 'happy'], [ef, 'neutral']]),
      gaze: gz(f, [[0, STU_EYE()], [s4 + 60, STU_EYE()], [ch, [920, 625]], [sb, [560, 520]], [sb + 20, [930, 430]], [sb + 50, [1040, 560]], [mb, [1395, 300]], [ea, [520, 440]], [av, [800, 580]], [ef, [1180, 560]]]),
    });
  },
  stu: (f) => {
    const ak = C('s04.ask'), sb = C('b25.sb'), mb = C('b26.mb'), av = C('b26.av'), dk = C('b27.disk');
    return S({
      pose: ps(f, [[0, 'idle'], [ak, 'hand'], [ak + 80, 'idle'], [sb + 16, 'idle'], [mb, 'think'], [av, 'thumb'], [av + 60, 'idle'], [dk, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [ak, 'think'], [sb + 16, 'surprised'], [mb, 'think'], [av, 'happy'], [dk, 'happy']]),
      gaze: gz(f, [[0, [900, 620]], [ak, BOT_EYE()], [sb + 16, [930, 430]], [mb, [1395, 300]], [av, [800, 580]], [dk, [1380, 560]]]),
      jump: hop(f, sb + 16, 10, 16) + hop(f, av + 20, 14, 22),
    });
  },
};

/* =================================================================== 8 SURFACE: the dartboard */
const DBX = 820, DBY = 545, DBH = 420;
/** sector badges (relative to the board centre, unscaled): door, wifi, remote, window, person */
const SECT: P2[] = [[0, -140], [133, -43], [82, 113], [-82, 113], [-133, -43]];
const SECT2: P2[] = [[98, -140], [158, 64]];
const SectIcon: React.FC<{k: string}> = ({k}) => (
  <g>
    {k === 'door' && <g><rect x={-13} y={-19} width={26} height={38} rx={3} fill="#FFE38A" stroke={NAVY} strokeWidth={3} /><g transform="translate(-10 0) scale(0.45 1)"><rect x={0} y={-16} width={20} height={34} rx={2} fill="#B8744A" stroke={NAVY} strokeWidth={3} /></g></g>}
    {k === 'wifi' && <g fill="none" stroke={NAVY} strokeWidth={4} strokeLinecap="round"><path d="M -20 -4 A 28 28 0 0 1 20 -4" /><path d="M -12 4 A 17 17 0 0 1 12 4" /><circle cx={0} cy={12} r={3.5} fill={NAVY} /></g>}
    {k === 'remote' && <g><rect x={-18} y={-6} width={26} height={18} rx={3} fill="#CFE3FF" stroke={NAVY} strokeWidth={2.5} /><path d="M -22 14 H 12" stroke={NAVY} strokeWidth={3} /><path d="M 4 -10 L 14 -19 L 24 -10 V 2 H 4 Z" fill={COL.coral} stroke={NAVY} strokeWidth={2.5} strokeLinejoin="round" /></g>}
    {k === 'window' && <g><rect x={-20} y={-16} width={40} height={32} rx={4} fill="#fff" stroke={NAVY} strokeWidth={3} /><rect x={-20} y={-16} width={40} height={9} rx={3} fill={COL.blue} stroke={NAVY} strokeWidth={2.5} /><circle cx={0} cy={5} r={7} fill="none" stroke={NAVY} strokeWidth={2.5} /><line x1={-7} y1={5} x2={7} y2={5} stroke={NAVY} strokeWidth={2} /></g>}
    {k === 'person' && <g><circle cx={0} cy={-8} r={8} fill={COL.coral} stroke={NAVY} strokeWidth={2.5} /><path d="M -14 18 C -13 4 13 4 14 18 Z" fill={COL.coral} stroke={NAVY} strokeWidth={2.5} /></g>}
    {k === 'oven' && <g><rect x={-18} y={-14} width={36} height={28} rx={4} fill="#C9D2E3" stroke={NAVY} strokeWidth={2.5} /><rect x={-12} y={-6} width={24} height={14} rx={2} fill="#FFE38A" stroke={NAVY} strokeWidth={2} /><path d="M 10 -14 V -22" stroke={NAVY} strokeWidth={2.5} /><circle cx={10} cy={-23} r={3} fill={COL.red} /></g>}
    {k === 'phone' && <g><rect x={-11} y={-19} width={22} height={38} rx={5} fill="#5B6680" stroke={NAVY} strokeWidth={2.5} /><rect x={-7} y={-14} width={14} height={26} rx={2} fill="#CFE3FF" /></g>}
  </g>
);
const SECT_K = ['door', 'wifi', 'remote', 'window', 'person'];
const Badge: React.FC<{x: number; y: number; k: string; sc?: number; ring?: string; ringK?: number}> = ({x, y, k, sc = 1, ring = COL.red, ringK = 0}) =>
  sc <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      {ringK > 0.02 && <circle r={42} fill="none" stroke={ring} strokeWidth={7} opacity={ringK} />}
      <circle r={35} fill="#fff" stroke={NAVY} strokeWidth={4} />
      <SectIcon k={k} />
    </g>
  );
const wedge = (r: number, a0: number, a1: number) => {
  const p0 = [r * Math.cos((a0 * Math.PI) / 180), r * Math.sin((a0 * Math.PI) / 180)], p1 = [r * Math.cos((a1 * Math.PI) / 180), r * Math.sin((a1 * Math.PI) / 180)];
  return `M 0 0 L ${p0[0].toFixed(1)} ${p0[1].toFixed(1)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p1[0].toFixed(1)} ${p1[1].toFixed(1)} Z`;
};
/** list card 260×300 centred at (x, y) */
const ListCard: React.FC<{x: number; y: number; allow: boolean; sc?: number; door?: number}> = ({x, y, allow, sc = 1, door = 0}) =>
  sc <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <rect x={-130} y={-150} width={260} height={300} rx={16} fill="#fff" stroke={NAVY} strokeWidth={4} />
      <path d="M -128 -84 V -136 Q -128 -148 -116 -148 H 116 Q 128 -148 128 -136 V -84 Z" fill={allow ? COL.green : COL.coral} />
      <line x1={-130} y1={-84} x2={130} y2={-84} stroke={NAVY} strokeWidth={3.5} />
      <text x={0} y={-121} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill="#fff">{allow ? 'Allow list' : 'Block list'}</text>
      <text x={0} y={-94} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={21} fill="#fff">{allow ? 'только разрешённые' : 'запрещённые'}</text>
      {[0, 1, 2].map((i) => <AppTile key={i} x={-20} y={-44 + 58 * i} col={allow ? [COL.blue, COL.teal, COL.purple][i] : [COL.red, '#9A6B45', COL.yellow][i]} mark={allow ? 'v' : 'x'} sc={0.85} />)}
      {allow && (
        <g>
          <rect x={-60} y={128} width={120} height={20} rx={4} fill="#E8DCC8" stroke={NAVY} strokeWidth={3} />
          <rect x={-58} y={130} width={116 * (1 - 0.85 * door)} height={16} rx={3} fill="#B8744A" />
        </g>
      )}
    </g>
  );
const surface: SceneDef = {
  id: 'surface',
  tint: ['#FDEFF2', '#F7D3DC'],
  Stage: ({f}) => {
    const q = C('b28.q'), dt = C('b28.dart'), s0 = C('b29.sectors'), s1 = C('b29.soft'), s2 = C('b29.wifi'), s3 = C('b29.remote'), s4 = C('b29.people'), as = C('b30.as'), gr = C('b31.grow'), ez = C('b31.easy'), sa = C('b32.sans'), sn = C('b32.net'), ss = C('b32.sw'), sh = C('b32.hum'), ask = C('s05.ask'), ls = C('b33.less'), bl = C('b33.bl'), al = C('b34.al');
    const sectA = [s0, s2, s3, s1, s4];
    const grow = soft(f, gr, 110);
    const less = prog(f, ls, 20);
    const bs = (1 + 0.2 * grow) * (1 - less) + 0.8 * less;
    const bcx = lerp(DBX, 680, less), bcy = lerp(DBY, 520, less);
    const drop = fall2(f, q, 12, 100) + hop(f, q + 12, 10, 14);
    const spin = -360 * (1 - prog(f, q, 30));
    const cam = 1 + 0.06 * prog(f, s0, 20) - 0.06 * prog(f, gr, 20);
    const hk = vis(f, dt, ask, 8);
    const throwK = (a: number) => (f >= a - 6 && f < a + 4 ? -6 : 0);
    const fadeQ = outF(f, ask, 10);
    const rimK = Math.max(pulse(f, as, 3, 14), 0);
    // darts: [throw frame, relative target (unscaled)] ; the first one misses
    const hits: [number, P2][] = [[ez, [-80, -25]], [ez + 9, [20, 25]], [ez + 18, [-60, 70]]];
    const toAbs = (r: P2): P2 => [bcx + r[0] * bs, bcy + drop * 0 + r[1] * bs];
    const missT = prog(f, dt + 6, 22, (x) => x);
    const [mx, my] = qPt(missT, 1360, 720, 900, 805, 565, 832);
    const pie = vis(f, sa, ask, 10) * 0.45;
    const fl = (a: number) => pulse(f, a, 1, 16);
    const offBadge = (i: number) => (i === 0 || i === 3) && f >= ls + 4 ? prog(f, ls + 4 + 4 * (i === 3 ? 1 : 0), 16, (x) => x * x) : 0;
    const blCard = pop(f, bl, 170, 12), alCard = pop(f, al, 170, 12);
    // block list: an unknown app slips past
    const g1 = prog(f, bl + 22, 18, (x) => x * x);
    // allow list: two unknown apps bounce off, a listed one passes
    const bounce = (a: number, dir: number): [number, number, number] => {
      const t1 = prog(f, a, 10, (x) => x * x);
      if (t1 < 1) return [0, lerp(300, 330, t1), 0];
      const t2 = lin(f, a + 10, 16);
      return [dir * 90 * t2, 330 - 80 * Math.sin(Math.PI * t2 * 0.8) + 120 * t2 * t2, 1 - t2];
    };
    const ok = prog(f, al + 50, 22, (x) => x * x);
    return (
      <>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${cam})`, transformOrigin: `${DBX}px ${DBY}px`}}>
          {f >= q && (
            <Grp ox={DBX} oy={DBY} sc={bs} dx={bcx - DBX} dy={bcy - DBY + drop}>
              <Im src={L('dartboard')} x={DBX} y={DBY} h={DBH} rot={spin} filter={glowF(COL.red, rimK)} op={fadeIn(f, q, 4)} />
              <Svg>
                {pie > 0 && (
                  <g transform={`translate(${DBX} ${DBY})`} opacity={1}>
                    <path d={wedge(186, -126, 90)} fill={COL.blue} opacity={pie + 0.35 * fl(sn)} />
                    <path d={wedge(186, 90, 162)} fill={COL.yellow} opacity={pie + 0.35 * fl(ss)} />
                    <path d={wedge(186, 162, 234)} fill="#FF8FB1" opacity={pie + 0.35 * fl(sh)} />
                  </g>
                )}
                {SECT.map(([dx, dy], i) => {
                  const a = sectA[i];
                  if (f < a) return null;
                  const p = pop(f, a, 260, 12);
                  const off = offBadge(i);
                  return off >= 1 ? null : <g key={i} opacity={1 - off}><Badge x={DBX + dx + (i === 0 ? -40 : 40) * off} y={DBY + dy + 260 * off} k={SECT_K[i]} sc={(1.5 - 0.5 * p) * (1 - 0.3 * off)} ringK={Math.max(pulse(f, as, 3, 14), pulse(f, as + 56 + 10 * i, 1, 18))} /></g>;
                })}
                {SECT2.map(([dx, dy], i) => (f >= gr + 8 + 6 * i ? <Badge key={'n' + i} x={DBX + dx} y={DBY + dy} k={i ? 'phone' : 'oven'} sc={pop(f, gr + 8 + 6 * i, 220, 12)} ringK={pulse(f, gr + 14 + 6 * i, 2, 12)} ring={COL.yellow} /> : null))}
              </Svg>
              {/* darts that stuck (move with the board) */}
              {hits.map(([a, r], i) => (f >= a + 12 ? <Im key={i} src={L('dart')} x={DBX + r[0] + 50} y={DBY + r[1]} h={40} rot={-8 + 6 * i} op={fadeQ} ox="0% 50%" /> : null))}
            </Grp>
          )}
          {sectA.map((a, i) => (f >= a && f < a + 16 ? <Burst key={i} f={f} at={a} x={bcx + SECT[i][0] * bs} y={bcy + SECT[i][1] * bs} r={50} color={COL.yellow} /> : null))}
          {/* darts in flight */}
          {f >= dt + 6 && f < gr + 10 && <Im src={L('dart')} x={mx + 50} y={my} h={40} rot={missT < 1 ? 8 : 4} op={outF(f, gr, 10)} ox="0% 50%" />}
          {hits.map(([a, r], i) => {
            const t = prog(f, a, 12, (x) => x);
            if (f < a || t >= 1) return null;
            const [tx2, ty2] = toAbs(r);
            const [x, y] = arcPt(t, 1360, 720, tx2, ty2, 60);
            return <Im key={i} src={L('dart')} x={x + 50} y={y} h={40} rot={-10} ox="0% 50%" />;
          })}
          {(() => {
            const l0 = as + 56, k = Math.min(4, Math.floor((f - l0) / 10)), lop = vis(f, l0, l0 + 72, 6);
            if (lop <= 0 || k < 0) return null;
            const [tx, ty] = toAbs(SECT[k]);
            return <Svg op={lop * 0.85}><line x1={1345} y1={738} x2={tx} y2={ty} stroke={COL.red} strokeWidth={5} strokeDasharray="10 8" strokeDashoffset={-f * 1.5} strokeLinecap="round" /><circle cx={tx} cy={ty} r={10} fill={COL.red} opacity={0.75} /></Svg>;
          })()}
          {hk > 0 && <Im src={K('hacker')} x={1400} y={850 + throwK(dt + 6) + throwK(ez) + throwK(ez + 9) + throwK(ez + 18)} bottom h={240} flip op={hk} sx={pop(f, dt)} sy={pop(f, dt)} />}
        </div>
        {([[s0 + 2, s2 - 6, 390, 'Open ports', 'открытые порты'], [s1 + 2, s3 - 6, 490, 'Internet-facing software', 'программы в интернете'], [s2 + 2, s4 - 6, 390, 'Wireless', 'вайфай'], [s3 + 2, as + 34, 490, 'Remote devices', 'удалённые устройства'], [s4 + 2, as + 34, 390, 'Users', 'люди']] as [number, number, number, string, string][]).map(([a, b, y, en, ru], i) => <Chip key={'sl' + i} f={f} a={a} out={b} x={1290} y={y} w={450} size={27} en={en} ru={ru} dot={COL.coral} />)}
        <Chip f={f} a={sn} out={ask} x={1250} y={320} w={260} en="Network" ru="сеть" dot={COL.blue} g={fl(sn)} gc={COL.blue} />
        <Chip f={f} a={ss} out={ask} x={1250} y={410} w={260} en="Software" ru="программы" dot={COL.yellow} g={fl(ss)} />
        <Chip f={f} a={sh} out={ask} x={1250} y={500} w={260} en="Human" ru="люди" dot="#FF8FB1" g={fl(sh)} gc="#FF8FB1" />
        {/* lists */}
        {f >= bl && (
          <Svg>
            <ListCard x={1050} y={520} allow={false} sc={blCard} />
            {f >= bl + 22 && g1 < 1 && <AppTile x={1050 + 6 * Math.sin(f * 0.4)} y={lerp(300, 760, g1)} col="#B7BFCE" sc={1} />}
            {g1 >= 1 && <AppTile x={1050 + 3 * Math.sin(f * 0.5)} y={760} col="#B7BFCE" sc={1} />}
          </Svg>
        )}
        <BigText f={f} at={bl + 42} out={al} x={1112} y={735} text="?" size={60} color={COL.coral} rot={osc(f, 0.6, 8)} />
        {f >= al && (
          <Svg>
            <ListCard x={1360} y={520} allow sc={alCard} door={prog(f, al + 60, 6) * (1 - prog(f, al + 80, 8))} />
            {[[al + 20, -1, 1320], [al + 30, 1, 1400]].map(([a, dir, x0], i) => {
              if (f < a) return null;
              const [dx, y, op] = bounce(a, dir);
              return op > 0 ? <AppTile key={i} x={x0 + dx} y={y} col="#B7BFCE" op={op} rot={dir * 30 * (1 - op)} mark={f >= a + 10 ? 'x' : null} /> : null;
            })}
            {f >= al + 50 && <AppTile x={1360} y={lerp(300, 740, ok)} col={COL.blue} mark={ok >= 1 ? 'v' : null} />}
          </Svg>
        )}
        <TC f={f} a={as} out={sa - 6} term="Attack surface" def="The total sum of the vulnerabilities in a system that is accessible to an attacker." hl={['vulnerabilities', 'accessible to an attacker']} ru="все слабые места, до которых может дотянуться атакующий" />
        <TC f={f} a={sa} out={bl - 6} term="SANS: three attack surfaces" def="Network (wired, wireless, IoT protocols) · Software (web, cloud, host apps) · Human (social engineering, insiders, user error)." hl={['Network', 'Software', 'Human']} ru="сеть · программы · люди" />
        <TC f={f} a={bl} out={al - 6} term="Block list" def="Prohibited applications that are not permitted to run." hl={['Prohibited applications']} ru="список запрещённых программ" />
        <TC f={f} a={al} term="Allow list" def="Specifies which programs are allowed to run, according to the security baseline." hl={['are allowed to run']} ru="запускаются только разрешённые" />
      </>
    );
  },
  bot: (f) => {
    const q = C('b28.q'), dt = C('b28.dart'), s0 = C('b29.sectors'), as = C('b30.as'), gr = C('b31.grow'), ez = C('b31.easy'), sa = C('b32.sans'), s5 = LS('s05'), ls = C('b33.less'), bl = C('b33.bl'), al = C('b34.al');
    return B({
      pose: ps(f, [[0, 'explain'], [s0, 'point'], [as, 'explain'], [gr, 'point'], [ez, 'think'], [sa, 'point'], [s5, 'idle'], [ls, 'explain'], [bl, 'point'], [al, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [ez, 'worried'], [sa, 'neutral'], [al, 'happy']]),
      gaze: gz(f, [[0, [820, 545]], [dt, [1380, 720]], [s0, [820, 420]], [as, [820, 545]], [ez, [1380, 720]], [sa, [1250, 410]], [s5, STU_EYE()], [ls, [680, 520]], [bl, [1050, 520]], [al, [1360, 520]]]),
    });
  },
  stu: (f) => {
    const dt = C('b28.dart'), ez = C('b31.easy'), sa = C('b32.sans'), ask = C('s05.ask'), bl = C('b33.bl'), al = C('b34.al');
    return S({
      pose: ps(f, [[0, 'think'], [dt, 'idle'], [ez, 'panic'], [sa, 'think'], [ask, 'hand'], [bl, 'idle'], [al, 'thumb']]),
      emo: em(f, [[0, 'think'], [dt, 'neutral'], [ez, 'surprised'], [sa, 'think'], [ask, 'think'], [bl, 'neutral'], [al, 'happy']]),
      gaze: gz(f, [[0, [820, 545]], [dt, [1400, 750]], [ez, [820, 545]], [sa, [1250, 410]], [ask, BOT_EYE()], [bl, [1050, 520]], [al, [1360, 520]]]),
      jump: hop(f, ez + 14, 12, 20) + hop(f, al + 76, 14, 22),
    });
  },
};

/* =================================================================== 9 BASELINE: the heart monitor */
const PMH = 560, PMB: P2 = [640, 850];
const pmScr = () => {
  const w = wOf(L('patient_monitor'), PMH), x0 = PMB[0] - w / 2, y0 = PMB[1] - PMH;
  return {x0: x0 + w * 0.12, x1: x0 + w * 0.775, y0: y0 + PMH * 0.09, y1: y0 + PMH * 0.365};
};
/** one ECG beat (period 96 px): value in px, up = positive */
const beat = (u: number) => {
  const v = ((u % 96) + 96) % 96;
  if (v >= 30 && v < 40) return 6 * Math.sin(((v - 30) / 10) * Math.PI);
  if (v >= 46 && v < 50) return -8 * ((v - 46) / 4);
  if (v >= 50 && v < 54) return lerp(-8, 40, (v - 50) / 4);
  if (v >= 54 && v < 58) return lerp(40, -14, (v - 54) / 4);
  if (v >= 58 && v < 62) return lerp(-14, 0, (v - 58) / 4);
  if (v >= 68 && v < 82) return 10 * Math.sin(((v - 68) / 14) * Math.PI);
  return 0;
};
/** tile 320×130 with an svg icon, EN (1–2 lines) and RU */
const Tile: React.FC<{x: number; y: number; icon: React.ReactNode; en: string[]; ru: string; sc?: number; op?: number; g?: number}> = ({x, y, icon, en, ru, sc = 1, op = 1, g = 0}) =>
  sc <= 0.001 || op <= 0 ? null : (
    <div style={{position: 'absolute', left: x - 160, top: y - 65, width: 320, height: 130, transform: `scale(${sc})`, opacity: Math.min(1, op), background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 20, boxSizing: 'border-box', boxShadow: `0 0 0 ${7 * g}px ${COL.yellow}99, 0 6px 0 rgba(33,41,63,0.10)`, display: 'flex', alignItems: 'center', gap: 12, padding: '0 14px', fontFamily: FONT}}>
      <svg width={56} height={56} viewBox="-28 -28 56 56" style={{flex: 'none', overflow: 'visible'}}>{icon}</svg>
      <div>
        {en.map((t, i) => <div key={i} style={{fontSize: 26, fontWeight: 800, color: NAVY, lineHeight: 1.12, whiteSpace: 'nowrap'}}>{t}</div>)}
        <div style={{fontSize: 20, fontWeight: 600, color: GR, lineHeight: 1.2, whiteSpace: 'nowrap', marginTop: 2}}>{ru}</div>
      </div>
    </div>
  );
const baseline: SceneDef = {
  id: 'baseline',
  tint: ['#EAF7F4', '#CBEBE3'],
  Stage: ({f}) => {
    const q = C('b35.q'), ec = C('b35.ecg'), sp = C('b35.spike'), bl = C('b36.bl'), pf = C('b37.profile'), du = C('b37.dur'), th = C('b37.thr'), po = C('b37.ports'), cr = C('b37.crit'), sv = C('b38.srv'), li = C('b38.listen'), us = C('b38.users'), so = C('b38.soft'), ol = C('b39.olga'), an = C('b39.anom'), sm = C('s06.sum');
    const S0 = pmScr();
    const mx = lerp(600, 640, prog(f, q, 24));
    const dxm = mx - PMB[0];
    const scr = {x0: S0.x0 + dxm, x1: S0.x1 + dxm, y0: S0.y0, y1: S0.y1};
    const cy = (scr.y0 + scr.y1) / 2 + 26;
    const run = f >= ec;
    // anomaly spikes travel from the right edge to the left
    const spikeAt = (a: number, x: number) => {
      const xs = scr.x1 - 4 * (f - a);
      return f >= a ? 74 * Math.exp(-(((x - xs) / 7) ** 2)) : 0;
    };
    const pts: string[] = [];
    if (run) for (let x = scr.x0 + 6; x <= scr.x1 - 6; x += 3) {
      const yv = beat(x + 4 * (f - ec)) + spikeAt(sp, x) + spikeAt(an, x);
      pts.push(`${x.toFixed(1)},${(cy - yv).toFixed(1)}`);
    }
    const redFlash = Math.max(pulse(f, sp + 14, 1, 12), pulse(f, an + 14, 2, 12));
    const band = vis(f, bl, 1e9, 14);
    const tilesOut = outF(f, sv, 10);
    const tileA = [du, th, po, cr];
    const night = vis(f, ol, sm + 10, 14) * 0.3;
    const passOut = outF(f, ol, 10);
    const sirenOp = vis(f, an + 4, sm + 6, 10);
    const rowsA = [li, us, so, so + 10];
    const doorOpen = prog(f, po + 6, 12);
    const flow = (f * 1.6) % 24;
    const TILES: [P2, React.ReactNode, string[], string][] = [
      [[1040, 365], <g key="sw"><circle r={20} fill="#fff" stroke={NAVY} strokeWidth={3.5} /><rect x={-5} y={-30} width={10} height={7} rx={2} fill={NAVY} /><line x1={0} y1={0} x2={13 * Math.sin((f - du) * 0.3 * (f >= du ? 1 : 0))} y2={-13 * Math.cos((f - du) * 0.3 * (f >= du ? 1 : 0))} stroke={COL.red} strokeWidth={3.5} strokeLinecap="round" /><circle r={3} fill={NAVY} /></g>, ['Session duration'], 'длина соединений'],
      [[1380, 365], <g key="pp"><rect x={-26} y={-12} width={52} height={24} rx={8} fill="#C9D2E3" stroke={NAVY} strokeWidth={3.5} />{[0, 1, 2].map((k) => <rect key={k} x={-24 + ((k * 18 + flow) % 48)} y={-6} width={10} height={12} rx={3} fill={COL.teal} />)}</g>, ['Total throughput'], 'сколько данных идёт'],
      [[1040, 515], <g key="dr"><rect x={-16} y={-24} width={32} height={48} rx={3} fill="#FFE38A" stroke={NAVY} strokeWidth={3.5} /><g transform={`translate(-13 0) scale(${1 - 0.55 * doorOpen} 1)`}><rect x={0} y={-20} width={26} height={42} rx={2} fill="#B8744A" stroke={NAVY} strokeWidth={3} /></g></g>, ['Ports used'], 'какие порты открыты'],
      [[1380, 515], <g key="st"><rect x={-22} y={-14} width={44} height={36} rx={5} fill="#9AA6C2" stroke={NAVY} strokeWidth={3.5} /><line x1={-14} y1={-2} x2={14} y2={-2} stroke={NAVY} strokeWidth={3} /><line x1={-14} y1={9} x2={14} y2={9} stroke={NAVY} strokeWidth={3} /><path d="M 14 -30 L 18 -21 L 28 -20 L 21 -13 L 23 -3 L 14 -8 L 5 -3 L 7 -13 L 0 -20 L 10 -21 Z" fill={COL.yellow} stroke={NAVY} strokeWidth={2.5} strokeLinejoin="round" style={{filter: f >= cr ? glowF(COL.yellow, 0.5 + 0.5 * Math.abs(Math.sin((f - cr) / 9))) : undefined}} /></g>, ['Critical asset', 'address space'], 'где важные системы'],
    ];
    const ROWS: [string, string][] = [['Listening ports', 'порты'], ['Users & accounts', 'пользователи'], ['Service accounts', 'права служб'], ['Software environment', 'программы']];
    return (
      <>
        {night > 0 && <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, background: '#1B2140', opacity: night}} />}
        {f >= q && <Im src={L('patient_monitor')} x={mx} y={PMB[1] + (f < q + 24 ? osc(f, 0.2, 2) : 0)} bottom h={PMH} op={fadeIn(f, q, 6)} />}
        {f >= q + 6 && (
          <Svg>
            <rect x={scr.x0} y={scr.y0} width={scr.x1 - scr.x0} height={scr.y1 - scr.y0} rx={8} fill={redFlash > 0.02 ? COL.red : '#3BE38F'} opacity={redFlash > 0.02 ? 0.35 * redFlash : 0.08 * fadeIn(f, q + 6, 10)} />
            {band > 0 && <rect x={scr.x0 + 4} y={cy - 46} width={scr.x1 - scr.x0 - 8} height={62} rx={6} fill="#3BE38F" opacity={0.22 * band} />}
            {band > 0 && <line x1={scr.x0 + 4} y1={cy - 46} x2={scr.x1 - 4} y2={cy - 46} stroke="#3BE38F" strokeWidth={2} strokeDasharray="6 6" opacity={0.7 * band} />}
            {run && <polyline points={pts.join(' ')} fill="none" stroke="#3BE38F" strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />}
            {run && [sp, an].map((a, i) => {
              const xs = scr.x1 - 4 * (f - a);
              return f >= a && xs > scr.x0 + 6 ? <polyline key={i} points={pts.filter((p) => Math.abs(parseFloat(p) - xs) < 18).join(' ')} fill="none" stroke={COL.red} strokeWidth={5} strokeLinejoin="round" /> : null;
            })}
          </Svg>
        )}
        {/* network profile tiles */}
        {TILES.map(([[x, y], icon, en, ru], i) => (f >= tileA[i] ? <Tile key={i} x={x} y={y} icon={icon} en={en} ru={ru} sc={pop(f, tileA[i])} op={tilesOut} g={pulse(f, tileA[i] + 4, 1, 16)} /> : null))}
        {/* server profile */}
        {f >= sv && <Im src={PO('l14_1')} x={1360} y={850 + 40 * (1 - soft(f, sv, 120))} bottom h={200} op={fadeIn(f, sv, 8)} filter={glowF(COL.red, pulse(f, ol + 20, 3, 14))} />}
        {f >= sv + 6 && passOut > 0 && (
          <div style={{position: 'absolute', left: 1000, top: 280, width: 360, height: 290, transform: `scale(${pop(f, sv + 6)})`, opacity: passOut, background: '#FFFBF2', border: `4px solid ${NAVY}`, borderRadius: 20, boxSizing: 'border-box', boxShadow: '0 6px 0 rgba(33,41,63,0.10)', fontFamily: FONT, overflow: 'hidden'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 10, background: COL.purple, borderBottom: `4px solid ${NAVY}`, padding: '6px 14px'}}>
              <svg width={30} height={34} viewBox="0 0 30 34"><rect x={3} y={2} width={24} height={30} rx={4} fill="#fff" stroke={NAVY} strokeWidth={3} /><line x1={8} y1={12} x2={22} y2={12} stroke={NAVY} strokeWidth={2.5} /><line x1={8} y1={21} x2={22} y2={21} stroke={NAVY} strokeWidth={2.5} /></svg>
              <div><div style={{fontSize: 26, fontWeight: 800, color: '#fff', lineHeight: 1.05}}>Server profile</div><div style={{fontSize: 20, fontWeight: 600, color: '#F1EDFF', lineHeight: 1.1}}>паспорт нормы сервера</div></div>
            </div>
            {ROWS.map(([en, ru], i) => (
              <div key={i} style={{display: 'flex', alignItems: 'center', gap: 10, padding: '1px 14px', height: 51, opacity: fadeIn(f, rowsA[i], 6), transform: `translateX(${(1 - soft(f, rowsA[i], 140)) * 30}px)`}}>
                <svg width={26} height={26} viewBox="0 0 26 26" style={{flex: 'none'}}><circle cx={13} cy={13} r={11} fill={COL.green} stroke={NAVY} strokeWidth={2.5} /><path d="M 7 13 L 11 17 L 19 9" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <div><div style={{fontSize: 26, fontWeight: 800, color: NAVY, lineHeight: 1.05, whiteSpace: 'nowrap'}}>{en}</div><div style={{fontSize: 20, fontWeight: 600, color: GR, lineHeight: 1.1}}>{ru}</div></div>
              </div>
            ))}
          </div>
        )}
        {/* night: a login as Ольга at 3 a.m. */}
        {f >= ol && <Im src={K('olga')} x={1120} y={850} bottom h={160} sx={pop(f, ol + 8)} sy={pop(f, ol + 8)} op={outF(f, sm + 10, 10)} />}
        <BigText f={f} at={ol + 4} out={sm + 10} x={1120} y={560} text="03:00" size={64} color="#FFE38A" />
        {f >= ol && (
          <Svg op={outF(f, sm + 10, 10)}>
            <g transform={`translate(1292 560) scale(${pop(f, ol)})`}>
              <circle r={30} fill="#FFE9A8" stroke={NAVY} strokeWidth={3.5} />
              <circle cx={12} cy={-8} r={26} fill="#2E3866" opacity={0.0} />
              <path d="M 6 -29 A 30 30 0 1 0 29 6 A 24 24 0 0 1 6 -29 Z" fill="#B9C2D3" opacity={0.9} />
            </g>
            {f >= ol + 12 && (
              <g transform={`translate(1205 760) scale(${pop(f, ol + 12)})`} opacity={0.6 + 0.4 * Math.abs(Math.sin((f - ol) / 7))}>
                <rect x={-25} y={-25} width={50} height={50} rx={10} fill={COL.red} stroke={NAVY} strokeWidth={3.5} />
                <rect x={-4} y={-15} width={18} height={30} rx={2} fill="#fff" stroke={NAVY} strokeWidth={2.5} />
                <path d="M -18 0 H 4 M -4 -7 L 4 0 L -4 7" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
          </Svg>
        )}
        {sirenOp > 0 && <Im src={PO('l12_9')} x={930} y={300} h={100} op={sirenOp} sx={pop(f, an + 4)} sy={pop(f, an + 4)} filter={glowF(COL.red, 0.5 + 0.5 * Math.abs(Math.sin((f - an) / 8)))} />}
        <Nt x={1180} y={420} en="statistical · behavioral · rule-based" ru="ищут по статистике, поведению и правилам" op={vis(f, an + 16, sm + 10, 10)} sc={pop(f, an + 16)} />
        <Cp x={1210} y={630} en="measured over a long time" ru="записывают долго и обновляют" op={vis(f, cr + 30, sv, 10)} />
        <TC f={f} a={bl} out={pf - 6} term="Baseline" def="A statistical reference point for normal performance." hl={['statistical reference point']} ru="запись нормы: с ней сравнивают, что происходит сейчас" />
        <TC f={f} a={pf} out={sv - 6} term="Network profile" def="The normal behavior of the network, measured over an extended period and kept current." hl={['normal behavior of the network', 'extended period']} ru="норма сети, собранная за долгое время" />
        <TC f={f} a={sv} out={an - 6} term="Server profile" def="A security baseline for a given server: accepted network, user and application parameters." hl={['security baseline']} ru="норма одного сервера" />
        <TC f={f} a={an} term="Anomaly detection" def="Unexplained deviations from the baseline may indicate a compromise." hl={['Unexplained deviations']} ru="отклонение от нормы — сигнал тревоги" />
      </>
    );
  },
  bot: (f) => {
    const q = C('b35.q'), ec = C('b35.ecg'), sp = C('b35.spike'), bl = C('b36.bl'), pf = C('b37.profile'), du = C('b37.dur'), th = C('b37.thr'), po = C('b37.ports'), cr = C('b37.crit'), sv = C('b38.srv'), ol = C('b39.olga'), an = C('b39.anom'), s6 = LS('s06');
    return B({
      pose: ps(f, [[0, 'explain'], [ec, 'point'], [sp, 'explain'], [bl, 'explain'], [pf, 'point'], [sv, 'point'], [sv + 60, 'explain'], [ol, 'explain'], [an, 'point'], [s6, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [sp, 'surprised'], [sp + 40, 'neutral'], [ol, 'worried'], [s6, 'happy']]),
      gaze: gz(f, [[0, [640, 560]], [q + 20, STU_EYE()], [ec, [618, 420]], [pf, [1040, 365]], [th, [1380, 365]], [po, [1040, 515]], [cr, [1380, 515]], [sv, [1180, 425]], [ol, [1120, 720]], [an, [618, 420]], [s6, STU_EYE()]]),
    });
  },
  stu: (f) => {
    const sp = C('b35.spike'), pf = C('b37.profile'), ol = C('b39.olga'), sm = C('s06.sum');
    return S({
      pose: ps(f, [[0, 'think'], [sp, 'idle'], [pf, 'think'], [ol, 'panic'], [ol + 50, 'idle'], [sm, 'hand'], [sm + 15, 'thumb']]),
      emo: em(f, [[0, 'think'], [sp, 'surprised'], [pf, 'think'], [ol, 'worried'], [sm, 'proud']]),
      gaze: gz(f, [[0, [618, 420]], [pf, [1200, 440]], [ol, [1120, 720]], [sm, BOT_EYE()]]),
      jump: hop(f, sp + 14, 10, 14),
    });
  },
};

/* =================================================================== 10 CVSS: the storm warning */
const SCX = (v: number) => 470 + 103 * v;
const SEGS: [number, number, string, string][] = [[480, 872, COL.green, 'Low'], [882, 1181, COL.yellow, 'Medium'], [1191, 1387, '#FF9F43', 'High'], [1397, 1530, COL.red, 'Critical']];
const cvss: SceneDef = {
  id: 'cvss',
  tint: ['#EEF2F6', '#D2DCE8'],
  Stage: ({f}) => {
    const q = C('b40.q'), sc = C('b41.scale'), cv = C('b41.cvss'), ru = C('b42.rule'), hi = C('b42.higher'), ba = C('b43.base'), av = C('b43.av'), ac = C('b43.ac'), pr = C('b43.pr'), ui = C('b43.ui'), im = C('b43.imp'), te = C('b44.temp'), pa = C('b44.patch'), en = C('b45.env'), fa = C('b45.fact');
    const maxOp = vis(f, q, sc, 8);
    const scroll = prog(f, q + 8, 14);
    const bar = prog(f, sc, 16);
    // score keyframes
    const keys: [number, number][] = [[cv + 6, 5.2], [ru + 6, 7.5], [hi, 9.5], [hi + 34, 7.5], [ba, 4.0], [av, 5.5], [ac, 6.4], [pr, 7.4], [ui, 8.2], [im, 8.8], [pa + 10, 6.5], [en + 10, 9.1], [fa + 6, 3.0]];
    let score = 5.2;
    for (let i = 0; i < keys.length; i++) {
      const [a, v] = keys[i];
      const prev = i === 0 ? 5.2 : keys[i - 1][1];
      if (f >= a) score = lerp(prev, v, soft(f, a, 140));
    }
    const nd = f >= cv ? clamp01((f - cv) / 6) : 0;
    const ndY = lerp(560, 675, nd);
    const grow = [av, ac, pr, ui].reduce((s, a) => s + 0.04 * soft(f, a, 140), 0) + 0.04 * soft(f, im, 140);
    const shrinkP = soft(f, pa + 6, 110);
    const envP = soft(f, en, 100);
    const moveShed = soft(f, fa, 70);
    const cs = (1 + grow) * (1 - shrinkP) + 1.0 * shrinkP;
    const cScale = lerp(cs, 0.8, envP);
    const cX = f < en ? lerp(1060, 1000, prog(f, sc, 20)) : lerp(lerp(1000, 600, envP), 1230, moveShed);
    const cY = f < en ? 440 : lerp(lerp(440, 345, envP), 405, moveShed);
    const light = shrinkP > 0 && f < en ? `brightness(${1 + 0.25 * shrinkP}) saturate(${1 - 0.3 * shrinkP})` : undefined;
    const lt = f >= sc + 20 ? (f - sc - 20) % 75 : 99;
    const flash = Math.max(pulse(f, sc + 10, 1, 8), pulse(f, hi + 4, 2, 8), pulse(f, im + 4, 1, 8), lt < 10 ? 0.7 * Math.sin((lt / 10) * Math.PI) : 0);
    const calOp = vis(f, te, en, 8);
    const flips = Math.min(3, Math.floor(Math.max(0, f - te - 8) / 10));
    const aidT = prog(f, pa, 16);
    const [ax, ay] = arcPt(aidT, 1400, 350, cX + 30, cY - 20, 60);
    const fac = pop(f, en + 4), shd = pop(f, en + 8);
    const rainOnFactory = f >= en && f < fa + 10;
    return (
      <>
        {/* Макс with the list of holes */}
        {maxOp > 0 && (
          <>
            <Grp sc={1.4} ox={960} oy={850}>
            <Im src={K('max')} x={960} y={850} bottom h={230} op={maxOp} />
            <Svg op={maxOp}>
              <rect x={1040} y={600} width={80} height={250 * scroll} rx={6} fill="#FFFBEA" stroke={NAVY} strokeWidth={3.5} />
              <rect x={1034} y={590} width={92} height={18} rx={9} fill="#E8D9B0" stroke={NAVY} strokeWidth={3.5} />
              {Array.from({length: 10}, (_, i) => {
                const y = 622 + 22 * i;
                return y < 600 + 250 * scroll - 8 ? <g key={i} opacity={0.5 + 0.5 * pulse(f, q + 14 + 4 * i, 1, 10)}><circle cx={1058} cy={y} r={6} fill={COL.red} stroke={NAVY} strokeWidth={2} /><rect x={1070} y={y - 3} width={36} height={6} rx={3} fill="#C2CCDC" /></g> : null;
              })}
            </Svg>
            </Grp>
            <BigText f={f} at={q + 20} out={sc} x={1330} y={520} text="500" size={88} color={COL.red} />
          </>
        )}
        {/* the 0–10 warning scale */}
        {f >= sc && (
          <Svg>
            <defs><clipPath id="cvbar"><rect x={440} y={700} width={1090 * bar} height={60} rx={30} /></clipPath></defs>
            <g clipPath="url(#cvbar)">
              <rect x={440} y={700} width={1090} height={60} rx={30} fill="#C9D2E3" />
              {SEGS.map(([x0, x1, c], i) => <rect key={i} x={x0} y={700} width={x1 - x0} height={60} fill={c} opacity={f >= hi && f < hi + 34 && i === 3 ? 0.6 + 0.4 * Math.abs(Math.sin((f - hi) / 5)) : 1} />)}
            </g>
            <rect x={440} y={700} width={1090 * bar} height={60} rx={30} fill="none" stroke={NAVY} strokeWidth={4} />
            {bar > 0.99 && SEGS.map(([x0, x1, , nm], i) => <text key={i} x={(x0 + x1) / 2} y={740} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={i === 0 ? '#fff' : NAVY} stroke={i === 0 ? NAVY : 'none'} strokeWidth={i === 0 ? 0 : 0}>{nm}</text>)}
            {bar > 0.99 && ([[455, '0'], [877, '3.9'], [1186, '6.9'], [1392, '8.9'], [1500, '10']] as [number, string][]).map(([x, t]) => <text key={t} x={x} y={796} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={NAVY}>{t}</text>)}
            {f >= ru && <line x1={877} y1={688} x2={877} y2={772} stroke={COL.red} strokeWidth={5} strokeDasharray="8 6" opacity={0.6 + 0.4 * pulse(f, ru, 3, 12)} />}
            {nd > 0 && (
              <g transform={`translate(${SCX(score)} ${ndY})`}>
                <path d="M -17 -20 H 17 L 0 20 Z" fill={NAVY} stroke="#fff" strokeWidth={2} />
              </g>
            )}
          </Svg>
        )}
        {nd >= 1 && <div style={{position: 'absolute', left: SCX(score), top: 624, transform: 'translate(-50%,-50%)', fontFamily: FONT, fontWeight: 900, fontSize: 44, color: score >= 9 ? COL.red : score >= 7 ? '#E07B12' : score >= 4 ? '#C99400' : '#3E9A2E', WebkitTextStroke: `2px ${NAVY}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{score.toFixed(1)}</div>}
        {/* the storm */}
        {f >= sc && <Im src={L('storm_cloud')} x={cX} y={cY + osc(f, 2, 4)} h={220} sx={cScale} sy={cScale} op={fadeIn(f, sc, 10)} filter={flash > 0.05 ? `brightness(${1 + 0.6 * flash})` : light} />}
        {/* Base list */}
        <Grp op={outF(f, te, 8)}>
          <Paged f={f} x={580} y={455} w={380} pages={[{at: ba + 4, title: 'Base · сама дыра', rows: [['Attack vector', 'откуда напасть'], ['Attack complexity', 'насколько сложно'], ['Privileges required', 'нужны ли права'], ['User interaction', 'нужен ли клик']]}, {at: im, title: 'Base · сама дыра', rows: [['Scope', 'затронет ли другие системы'], ['Impact: C · I · A', 'какой ущерб']]}]} />
        </Grp>
        {/* Temporal: calendar + band-aid */}
        {calOp > 0 && (
          <Svg op={calOp}>
            <g transform={`translate(1400 350) scale(${pop(f, te)})`}>
              <rect x={-70} y={-70} width={140} height={140} rx={14} fill="#fff" stroke={NAVY} strokeWidth={4} />
              <rect x={-70} y={-70} width={140} height={36} rx={14} fill={COL.red} stroke={NAVY} strokeWidth={4} />
              <text x={0} y={42} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={NAVY}>{[12, 13, 14, 15][flips]}</text>
              {f >= te + 8 && f < te + 38 && <rect x={-66} y={-32 + 70 * ((f - te - 8) % 10) / 10} width={132} height={8} fill="#E8EDF6" opacity={0.8} />}
            </g>
          </Svg>
        )}
        {f >= pa && <Im src={PO('l04_9')} x={ax} y={ay} h={56} rot={-20 + 200 * (1 - aidT)} op={f < en ? 1 : outF(f, en, 8)} />}
        {/* Environmental: factory vs shed */}
        {f >= en + 4 && <Im src={K('factory')} x={600} y={670} bottom h={210} sx={fac} sy={fac} filter={rainOnFactory && moveShed < 0.5 ? 'brightness(0.85) saturate(0.8)' : undefined} />}
        {f >= en + 8 && <Im src={L('shed')} x={1230} y={670} bottom h={150} sx={shd} sy={shd} filter={moveShed > 0.5 ? 'brightness(0.9)' : undefined} />}
        <TC f={f} a={cv} out={ru - 6} term="CVSS" def="Common Vulnerability Scoring System: an open standard that scores from 0 to 10." hl={['open standard', 'from 0 to 10']} ru="общая шкала: балл дыры от нуля до десяти" />
        <TC f={f} a={ru} out={ba - 6} term="CVSS ratings" def="None 0 · Low 0.1–3.9 · Medium 4.0–6.9 · High 7.0–8.9 · Critical 9.0–10.0 — above 3.9 should be addressed." hl={['above 3.9 should be addressed']} ru="выше 3.9 — чинить; чем выше, тем срочнее" />
        <TC f={f} a={ba} out={te - 6} term="Base metric group" def="Characteristics of a vulnerability that are constant over time and across contexts." hl={['constant over time']} ru="сама дыра: сила шторма" />
        <TC f={f} a={te} out={en - 6} term="Temporal metric group" def="Characteristics that change over time: severity drops as patches and signatures appear." hl={['change over time']} ru="меняется со временем" />
        <TC f={f} a={en} term="Environmental metric group" def="Aspects rooted in a specific organization's environment." hl={["specific organization's environment"]} ru="насколько это важно для твоей компании" />
      </>
    );
  },
  bot: (f) => {
    const q = C('b40.q'), sc = C('b41.scale'), ru = C('b42.rule'), ba = C('b43.base'), pa = C('b44.patch'), en = C('b45.env'), fa = C('b45.fact');
    return B({
      pose: ps(f, [[0, 'explain'], [sc, 'point'], [sc + 60, 'explain'], [ru, 'point'], [ba, 'explain'], [pa, 'point'], [en, 'point'], [fa, 'explain']]),
      emo: em(f, [[0, 'neutral'], [q, 'think'], [sc, 'neutral'], [pa, 'happy'], [en, 'neutral']]),
      gaze: gz(f, [[0, STU_EYE()], [sc, [980, 730]], [ru, [877, 700]], [ba, [580, 420]], [pa, [1100, 420]], [en, [600, 560]], [fa, [1230, 560]]]),
    });
  },
  stu: (f) => {
    const q = C('b40.q'), cv = C('b41.cvss'), hi = C('b42.higher'), ba = C('b43.base'), pa = C('b44.patch'), fa = C('b45.fact');
    return S({
      pose: ps(f, [[0, 'idle'], [q + 10, 'shrug'], [cv, 'think'], [hi, 'panic'], [hi + 40, 'idle'], [ba, 'think'], [pa, 'thumb'], [pa + 50, 'idle'], [fa, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [q + 10, 'worried'], [cv, 'think'], [hi, 'surprised'], [ba, 'think'], [pa, 'happy'], [fa, 'happy']]),
      gaze: gz(f, [[0, [1080, 720]], [cv, [980, 680]], [hi, [1450, 700]], [ba, [580, 420]], [pa, [1050, 420]], [fa, [1230, 560]]]),
      jump: hop(f, hi + 4, 12, 20),
    });
  },
};

/* =================================================================== 11 CVE: names and numbers */
const cve: SceneDef = {
  id: 'cve',
  tint: ['#F3F1EA', '#E2DCC8'],
  Stage: ({f}) => {
    const st = scene('cve').startF;
    const nm = C('b46.name'), cv = C('b46.cve'), nv = C('b47.nvd'), cd = C('b47.card');
    const cX = lerp(540, 600, prog(f, st + 2, 30));
    const swing = 10 * Math.sin((f - st) / 9) * Math.exp(-Math.max(0, f - nm - 40) / 60);
    const cab = pop(f, cv, 170, 12);
    const cabW = wOf(L('card_cabinet'), 280);
    const drw: P2 = [1000 - cabW / 2 + cabW * 0.57, 460 + 280 * 0.6];
    const rise = prog(f, cv + 10, 16);
    const flip = prog(f, cv + 22, 10);
    const fly = prog(f, nv, 22);
    const [kx, ky] = f < nv ? [lerp(drw[0], 1000, rise), lerp(drw[1], 370, rise)] : arcPt(fly, 1000, 370, 1380, 600, 120);
    const ksc = f < nv ? lerp(0.3, 1, rise) : lerp(1, 0.35, fly);
    const kOp = f < nv ? 1 : 1 - clamp01((fly - 0.8) / 0.2);
    const books = vis(f, cv, 1e9, 8);
    const sheet = soft(f, cd, 130);
    return (
      <>
        {/* a named storm */}
        <Svg op={fadeIn(f, st + 2, 10)}>
          <line x1={cX + 60} y1={448} x2={cX + 110 + 60 * Math.sin((swing * Math.PI) / 180)} y2={490} stroke={NAVY} strokeWidth={3} />
          <g transform={`translate(${cX + 110} 490) rotate(${swing})`}>
            <path d="M -60 -2 H 48 L 60 14 V 44 L 48 58 H -60 Z" fill="#FFE38A" stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
            <circle cx={-46} cy={28} r={6} fill="#fff" stroke={NAVY} strokeWidth={2.5} />
            <path d="M -26 30 C -16 14 -6 44 4 28 S 24 14 34 30" fill="none" stroke={NAVY} strokeWidth={4} strokeLinecap="round" />
          </g>
        </Svg>
        <Im src={L('storm_cloud')} x={cX} y={370 + osc(f, 2.2, 4)} h={190} op={fadeIn(f, st + 2, 10)} />
        {/* the catalog */}
        {f >= cv && <Im src={L('card_cabinet')} x={1000} y={600} h={280} sx={cab} sy={cab} />}
        {f >= cv + 10 && kOp > 0 && (
          <div style={{position: 'absolute', left: kx - 130, top: ky - 60, width: 260, height: 120, transform: `scale(${ksc}) scaleX(${f < nv ? Math.max(0.05, Math.abs(Math.cos(Math.PI * (1 - flip) * 0.5))) : 1})`, opacity: kOp, background: '#FFF8E1', border: `4px solid ${NAVY}`, borderRadius: 12, boxSizing: 'border-box', boxShadow: '0 6px 0 rgba(33,41,63,0.10)', fontFamily: FONT, textAlign: 'center', paddingTop: 14}}>
            <div style={{fontFamily: 'Menlo, "DejaVu Sans Mono", monospace', fontSize: 28, fontWeight: 800, color: NAVY}}>CVE-YYYY-NNNN</div>
            <div style={{fontSize: 20, fontWeight: 600, color: GR, marginTop: 6}}>год · номер</div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 4, height: 4, background: COL.red, opacity: 0.6}} />
          </div>
        )}
        {/* the database */}
        {books > 0 && <Im src={PO('l12_6')} x={1380} y={640} h={150} op={books} sx={pop(f, cv + 6)} sy={pop(f, cv + 6)} filter={glowF(COL.yellow, pulse(f, nv + 20, 2, 12))} />}
        {f >= cd && (
          <div style={{position: 'absolute', left: 1210, top: 305, width: 340, height: 190, transform: `scaleY(${sheet})`, transformOrigin: '50% 100%', background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', boxShadow: '0 6px 0 rgba(33,41,63,0.10)', fontFamily: FONT, padding: '8px 12px'}}>
            <div style={{fontSize: 26, fontWeight: 800, color: NAVY, lineHeight: 1.1}}>CVSS score + details</div>
            <div style={{fontSize: 20, fontWeight: 600, color: GR}}>балл и подробности</div>
            {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 150, top: 104 + 22 * i, width: [130, 100, 120][i], height: 10, borderRadius: 5, background: '#D5DCE8'}} />)}
          </div>
        )}
        {f >= cd + 6 && <Gauge f={f} x={1285} y={445} v={0.85 * soft(f, cd + 10, 90)} r={45} sc={pop(f, cd + 6)} />}
        <Chip f={f} a={cd + 22} x={1000} y={795} w={460} en="CVE names it · CVSS scores it" ru="CVE называет, CVSS оценивает" dot={COL.blue} />
        <TC f={f} a={cv} out={nv - 6} term="CVE" def="Common Vulnerabilities and Exposures: a dictionary of IDs for known vulnerabilities." hl={['dictionary of IDs']} ru="каталог: у каждой известной дыры свой номер" />
        <TC f={f} a={nv} term="NVD" def="National Vulnerability Database: uses CVE IDs and adds CVSS scores, technical details, affected products." hl={['CVE IDs', 'CVSS scores']} ru="национальная база: по номеру — балл и подробности" />
      </>
    );
  },
  bot: (f) => {
    const nm = C('b46.name'), cv = C('b46.cve'), nv = C('b47.nvd'), cd = C('b47.card');
    return B({
      pose: ps(f, [[0, 'explain'], [nm, 'point'], [cv, 'point'], [cv + 50, 'explain'], [nv, 'explain'], [cd, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [cd, 'happy']]),
      gaze: gz(f, [[0, [600, 400]], [nm, [700, 480]], [cv, [1000, 600]], [cv + 30, [1000, 380]], [nv, [1380, 600]], [cd, [1380, 420]]]),
    });
  },
  stu: (f) => {
    const cv = C('b46.cve'), cd = C('b47.card');
    return S({
      pose: ps(f, [[0, 'think'], [cv, 'idle'], [cd + 20, 'thumb']]),
      emo: em(f, [[0, 'think'], [cv, 'surprised'], [cv + 50, 'neutral'], [cd + 20, 'happy']]),
      gaze: gz(f, [[0, [600, 420]], [cv, [1000, 400]], [cd, [1380, 420]], [cd + 22, [1000, 795]]]),
      jump: hop(f, cd + 22, 12, 18),
    });
  },
};

/* =================================================================== 12 CYCLE: the dentist's circle */
const TRK = {x0: 640, x1: 1280, yT: 360, yB: 760, r: 200, cy: 560};
const TRK_LEN = 2 * 640 + 2 * Math.PI * 200;
const trkPt = (d0: number): P2 => {
  const d = ((d0 % TRK_LEN) + TRK_LEN) % TRK_LEN, h = Math.PI * 200;
  if (d < 640) return [640 + d, 360];
  if (d < 640 + h) { const a = -Math.PI / 2 + (d - 640) / 200; return [1280 + 200 * Math.cos(a), 560 + 200 * Math.sin(a)]; }
  if (d < 1280 + h) return [1280 - (d - 640 - h), 760];
  const a = Math.PI / 2 + (d - 1280 - h) / 200;
  return [640 + 200 * Math.cos(a), 560 + 200 * Math.sin(a)];
};
const ST_D = [0, 320, 640, 640 + Math.PI * 200, 960 + Math.PI * 200, 1280 + Math.PI * 200];
const ST_COL = [COL.blue, COL.yellow, COL.coral, COL.purple, COL.teal, COL.green];
const ST_CH: [string, string, number][] = [['Discover', 'найти устройства и дыры', 300], ['Prioritize assets', 'что важнее', 280], ['Assess', 'оценить риск', 200], ['Report', 'записать и доложить', 260], ['Remediate', 'чинить по порядку риска', 300], ['Verify', 'проверить', 180]];
const StIcon: React.FC<{i: number; f: number; act: number}> = ({i, f, act}) => (
  <g>
    {i === 0 && <Mag x={-4} y={-4} r={13} />}
    {i === 1 && <path d="M 0 -20 L 6 -7 L 20 -6 L 9 3 L 13 18 L 0 10 L -13 18 L -9 3 L -20 -6 L -6 -7 Z" fill={COL.yellow} stroke={NAVY} strokeWidth={2.5} strokeLinejoin="round" />}
    {i === 2 && <g><path d="M -20 8 A 20 20 0 0 1 20 8" fill="none" stroke={NAVY} strokeWidth={4} /><line x1={0} y1={8} x2={16 * Math.cos(Math.PI * (0.8 - 0.55 * act + 0.1 * Math.sin(f / 4) * act))} y2={8 - 16 * Math.sin(Math.PI * (0.8 - 0.55 * act))} stroke={COL.red} strokeWidth={4} strokeLinecap="round" /><circle cx={0} cy={8} r={3.5} fill={NAVY} /></g>}
    {i === 3 && <g><rect x={-14} y={-18} width={28} height={36} rx={4} fill="#fff" stroke={NAVY} strokeWidth={3} /><rect x={-7} y={-22} width={14} height={8} rx={2} fill="#9AA6C2" stroke={NAVY} strokeWidth={2} />{act > 0.5 ? <path d="M -7 2 L -2 7 L 8 -5" stroke={COL.green} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <><line x1={-8} y1={-4} x2={8} y2={-4} stroke="#C2CCDC" strokeWidth={3} /><line x1={-8} y1={6} x2={6} y2={6} stroke="#C2CCDC" strokeWidth={3} /></>}</g>}
    {i === 4 && <g transform="rotate(-40)"><rect x={-4} y={-6} width={8} height={26} rx={3} fill="#9AA6C2" stroke={NAVY} strokeWidth={2.5} /><path d="M -11 -10 A 11 11 0 1 1 11 -10 L 5 -10 L 5 -18 L -5 -18 L -5 -10 Z" fill="#9AA6C2" stroke={NAVY} strokeWidth={2.5} strokeLinejoin="round" /></g>}
    {i === 5 && <g><circle r={17} fill={COL.green} stroke={NAVY} strokeWidth={3} /><path d="M -8 0 L -2 6 L 9 -6" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>}
  </g>
);
const cycle: SceneDef = {
  id: 'cycle',
  tint: ['#EFF7FF', '#D5E8FA'],
  Stage: ({f}) => {
    const st = scene('cycle').startF;
    const gs = C('s07.guess'), no = C('b48.no'), vm = C('b48.vm'), d = C('b49.d'), p = C('b49.p'), a = C('b49.a'), r = C('b50.r'), rm = C('b50.rem'), v = C('b50.v'), ag = C('b50.again');
    const stA = [d, p, a, r, rm, v];
    const draw = prog(f, vm, 20);
    const cur = stA.reduce((k, x, i) => (f >= x ? i : k), -1);
    const ruOn = (i: number) => i === cur && f < ag;
    // token position (arc length)
    let tokD = 0;
    for (let i = 1; i < 6; i++) if (f >= stA[i]) tokD = lerp(ST_D[i - 1], ST_D[i], prog(f, stA[i], 18));
    if (f >= ag) tokD = lerp(ST_D[5], TRK_LEN, prog(f, ag, 20));
    const [tkx, tky] = trkPt(tokD);
    const chairW = wOf(L('dentist_chair'), 200);
    const seat: P2 = [960 - chairW / 2 + chairW * 0.47, 415 + 200 * 0.64];
    const tIn = pop(f, st + 4, 170, 12);
    const toothDy = hop(f, gs + 4, 12, 14) + hop(f, gs + 18, 12, 10) + (f >= v ? hop(f, v + 6, 12, 12) : 0);
    const toothX = seat[0] + shk(f, no + 4, 16, 6) + (f >= v && f < v + 30 ? Math.sin((f - v) * 0.8) * 3 : 0);
    const cav = f >= no ? pop(f, no + 2, 220, 12) : 0;
    const filled = prog(f, rm + 8, 10);
    const sweat = vis(f, a + 6, r, 8);
    const magX = lerp(seat[0] - 50, seat[0] + 50, prog(f, d + 6, 30));
    const flashAll = pulse(f, ag + 6, 2, 10);
    // dashed track path
    const h = Math.PI * 200;
    const trackD = `M 640 360 L 1280 360 A 200 200 0 0 1 1280 760 L 640 760 A 200 200 0 0 1 640 360 Z`;
    return (
      <>
        <Svg>
          {draw > 0 && <path d={trackD} fill="none" stroke={flashAll > 0.05 ? COL.yellow : '#7C8AAA'} strokeWidth={6 + 4 * flashAll} strokeDasharray={`${TRK_LEN * draw} ${TRK_LEN}`} strokeLinecap="round" opacity={0.85} />}
          {draw >= 1 && <path d={trackD} fill="none" stroke="#fff" strokeWidth={2} strokeDasharray="10 16" strokeDashoffset={-f * 1.2} opacity={0.9} />}
          {draw >= 1 && cur >= 1 && f < ag && <path d={`M 640 360 L ${Math.min(1280, tkx)} 360`} stroke={COL.yellow} strokeWidth={8} opacity={cur <= 2 ? 0.55 : 0} strokeLinecap="round" />}
          {draw >= 1 && [[1280 + 200, 560, 90], [640 - 200, 560, 270]].map(([x, y, rot], i) => <path key={i} d="M -12 -10 L 0 6 L 12 -10" transform={`translate(${x} ${y}) rotate(${rot === 90 ? 0 : 180})`} fill="none" stroke="#7C8AAA" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />)}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const at0 = vm + 8 + 4 * i;
            if (f < at0) return null;
            const [x, y] = trkPt(ST_D[i]);
            const act = i === cur && f < ag ? 1 : 0;
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${pop(f, at0, 220, 12) * (1 + 0.08 * pulse(f, stA[i], 1, 14))})`}>
                {act > 0 && <circle r={44} fill="none" stroke={COL.yellow} strokeWidth={7} opacity={0.7 + 0.3 * osc(f, 0.8)} />}
                <circle r={35} fill="#fff" stroke={ST_COL[i]} strokeWidth={7} />
                <circle r={35} fill="none" stroke={NAVY} strokeWidth={3} />
                <StIcon i={i} f={f} act={i === 2 ? prog(f, a, 16) : i === 3 ? prog(f, r + 10, 6) : 0} />
              </g>
            );
          })}
        </Svg>
        {/* chair + patient tooth */}
        <Grp sc={1 + 0.5 * (1 - prog(f, vm, 18))} ox={960} oy={615}>
        <Im src={L('dentist_chair')} x={960} y={615} bottom h={200} sx={tIn} sy={tIn} />
        <Im src={L('tooth')} x={toothX} y={seat[1] + toothDy} bottom h={100} sx={tIn} sy={tIn} filter={f >= v ? glowF('#FFFFFF', 0.6 + 0.4 * pulse(f, v + 2, 3, 12)) : undefined} />
        <Svg>
          {cav > 0 && <circle cx={toothX - 20} cy={seat[1] - 70 + toothDy} r={9 * cav} fill={filled > 0.5 ? '#FFFFFF' : '#3A2E2A'} stroke={NAVY} strokeWidth={2.5} />}
          {f >= gs && f < gs + 30 && <Burst f={f} at={gs + 2} x={seat[0] + 46} y={seat[1] - 90} r={30} color={COL.yellow} />}
          {f >= d + 6 && f < d + 46 && <Mag x={magX} y={seat[1] - 62} r={24} rot={-10} op={Math.min(fadeIn(f, d + 6, 6), outF(f, d + 38, 8))} />}
          {f >= p + 6 && f < a && [0, 1, 2].map((k) => <path key={k} transform={`translate(${seat[0] + 50 + 16 * k} ${seat[1] - 92 + 12 * k}) scale(${0.5 * pop(f, p + 6 + 4 * k)})`} d="M 0 -20 L 6 -7 L 20 -6 L 9 3 L 13 18 L 0 10 L -13 18 L -9 3 L -20 -6 L -6 -7 Z" fill={COL.yellow} stroke={NAVY} strokeWidth={3} strokeLinejoin="round" opacity={outF(f, a - 8, 8)} />)}
          {sweat > 0 && [0, 1].map((k) => <path key={k} transform={`translate(${seat[0] + 40 + 14 * k} ${seat[1] - 74 + 10 * k + 10 * ((f - a) % 20) / 20})`} d="M 0 -9 C 5 -2 7 2 7 5 A 7 7 0 0 1 -7 5 C -7 2 -5 -2 0 -9 Z" fill="#8FD3FF" stroke={NAVY} strokeWidth={2} opacity={sweat} />)}
          {f >= rm + 8 && f < rm + 30 && <Burst f={f} at={rm + 8} x={toothX - 20} y={seat[1] - 70} r={30} color="#FFFFFF" />}
          {f >= v && f < v + 40 && [0, 1, 2, 3].map((k) => <path key={k} transform={`translate(${seat[0] + [-46, 44, -30, 52][k]} ${seat[1] + [-96, -78, -40, -30][k]}) scale(${0.6 * pulse(f, v + 4 * k, 1, 18)})`} d="M 0 -14 L 3 -3 L 14 0 L 3 3 L 0 14 L -3 3 L -14 0 L -3 -3 Z" fill="#fff" stroke={NAVY} strokeWidth={2} />)}
        </Svg>
        </Grp>
        {/* the riding tooth (token) */}
        {f >= vm + 30 && <Im src={L('tooth')} x={tkx} y={tky - 6 + (f >= ag && f < ag + 20 ? 0 : osc(f, 0.5, 2))} bottom h={44} sx={pop(f, vm + 30)} sy={pop(f, vm + 30)} />}
        {ST_CH.map(([en, ru2, w], i) => {
          const [x, y] = trkPt(ST_D[i]);
          return <Chip key={i} f={f} a={vm + 10 + 4 * i} x={x} y={i < 3 ? 270 : 670} w={w} en={en} ru={ruOn(i) ? ru2 : undefined} size={27} g={i === cur && f < ag ? 0.6 : 0} />;
        })}
        <TC f={f} a={vm} term="Vulnerability management" def="A practice to proactively prevent the exploitation of vulnerabilities: a six-step life cycle." hl={['proactively prevent the exploitation']} ru="заранее находим и закрываем дыры — по кругу" />
      </>
    );
  },
  bot: (f) => {
    const s7 = LS('s07'), no = C('b48.no'), vm = C('b48.vm'), d = C('b49.d'), p = C('b49.p'), a = C('b49.a'), r = C('b50.r'), rm = C('b50.rem'), v = C('b50.v'), ag = C('b50.again');
    return B({
      pose: ps(f, [[0, 'idle'], [no, 'wave'], [vm, 'explain'], [d, 'point'], [p, 'explain'], [a, 'point'], [r, 'point'], [rm, 'explain'], [v, 'point'], [ag, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [s7, 'happy'], [no, 'neutral'], [ag, 'proud']]),
      gaze: gz(f, [[0, [960, 520]], [s7, STU_EYE()], [no, [940, 500]], [vm, [960, 560]], [d, [640, 360]], [p, [960, 360]], [a, [1280, 360]], [r, [1280, 760]], [rm, [960, 760]], [v, [640, 760]], [ag, [960, 560]]]),
    });
  },
  stu: (f) => {
    const gs = C('s07.guess'), no = C('b48.no'), d = C('b49.d'), p = C('b49.p'), r = C('b50.r'), ag = C('b50.again');
    return S({
      pose: ps(f, [[0, 'idle'], [gs, 'shrug'], [no, 'idle'], [d, 'think'], [p, 'idle'], [ag, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [gs, 'happy'], [no, 'surprised'], [d, 'think'], [p, 'neutral'], [ag, 'happy']]),
      gaze: gz(f, [[0, [960, 520]], [gs, BOT_EYE()], [no, [940, 500]], [d, [640, 360]], [p, [960, 360]], [r, [1280, 700]], [ag, [960, 560]]]),
      jump: hop(f, ag + 8, 14, 24),
    });
  },
};

/* =================================================================== 13 RECAP */
const RC: P2[] = [[690, 400], [1250, 400], [690, 700], [1250, 700]];
const CImg: React.FC<{src: string; x: number; y: number; h: number; rot?: number}> = ({src, x, y, h, rot = 0}) => {
  const w = wOf(src, h);
  return <Img src={staticFile(src + '.png')} style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg)`}} />;
};
const CARDS: {pics: [string, number, number, number][]; doors?: P2[]; en: string[]; ru: string[]}[] = [
  {pics: [[L('laptop'), 70, 70, 62], [L('smartphone'), 150, 82, 74], [L('smart_oven'), 100, 178, 66]], doors: [[106, 48], [178, 52], [140, 155]], en: ['Every device', 'is a door'], ru: ['каждое устройство —', 'дверь']},
  {pics: [[BRD, 100, 68, 84], [L('police_officer'), 100, 178, 112]], en: ['Signature: the known', 'Behavior: the new too'], ru: ['фото — знакомых,', 'поведение — и новых']},
  {pics: [[L('dartboard'), 100, 132, 150]], en: ['Less software,', 'smaller', 'attack surface'], ru: ['меньше лишнего —', 'меньше мишень']},
  {pics: [[L('storm_cloud'), 100, 70, 80], [L('card_cabinet'), 100, 176, 104]], en: ['CVE names it,', 'CVSS scores it'], ru: ['называет · оценивает']},
];
const recap: SceneDef = {
  id: 'recap',
  tint: ['#F2EEFB', '#DDD5F3'],
  Stage: ({f}) => {
    const r = [C('b51.r1'), C('b51.r2'), C('b51.r3'), C('b51.r4')], got = C('s08.got'), nx = C('b52.next');
    const away = prog(f, nx, 16);
    const cur = r.reduce((k, a, i) => (f >= a ? i : k), -1);
    return (
      <>
        <TC f={f} a={r[0] - 10} out={nx} term="Remember" ru="запомни главное" small />
        {away < 1 && RC.map(([x, y], i) => {
          if (f < r[i]) return null;
          const p = prog(f, r[i], 12);
          const glow = i === cur && f < got;
          const bounce = hop(f, got + i * 3, 12, 16);
          const c = CARDS[i];
          return (
            <div key={i} style={{position: 'absolute', left: x - 270, top: y - 135 + 40 * away + bounce, width: 540, height: 270, transform: `scaleX(${Math.max(0.02, p)})`, opacity: (1 - away) * clamp01(p * 3), background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 22, boxSizing: 'border-box', boxShadow: glow ? `0 0 0 7px ${COL.yellow}, 0 8px 0 rgba(33,41,63,0.10)` : '0 8px 0 rgba(33,41,63,0.10)', fontFamily: FONT}}>
              {c.pics.map(([src, px, py, ph], k) => <CImg key={k} src={src} x={px} y={py} h={ph} rot={glow ? osc(f, 1.2, 3, k) : 0} />)}
              {c.doors && <svg width={200} height={262} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{c.doors.map(([dx, dy], k) => <DoorB key={k} x={dx} y={dy} sc={0.7} open={glow ? 0.5 + 0.5 * Math.abs(Math.sin(f / 10 + k)) : 0.6} />)}</svg>}
              <div style={{position: 'absolute', left: 200, top: 0, width: 326, height: 262, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
                {c.en.map((t, k) => <div key={k} style={{fontSize: 27, fontWeight: 800, color: NAVY, lineHeight: 1.16, whiteSpace: 'nowrap'}}>{t}</div>)}
                <div style={{height: 6}} />
                {c.ru.map((t, k) => <div key={k} style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.2, whiteSpace: 'nowrap'}}>{t}</div>)}
              </div>
              <div style={{position: 'absolute', left: -14, top: -14, width: 42, height: 42, borderRadius: 21, background: COL.yellow, border: `4px solid ${NAVY}`, boxSizing: 'border-box', textAlign: 'center', fontSize: 22, fontWeight: 900, color: NAVY, lineHeight: '34px'}}>{i + 1}</div>
            </div>
          );
        })}
        {f >= nx + 10 && <Im src={K('donut')} x={960} y={560} h={240} sx={pop(f, nx + 10)} sy={pop(f, nx + 10)} rot={(f - nx) * 0.6} />}
        <BigText f={f} at={nx + 18} x={1140} y={420} text="?" size={120} color={COL.coral} rot={osc(f, 0.8, 8)} />
      </>
    );
  },
  bot: (f) => {
    const r = [C('b51.r1'), C('b51.r2'), C('b51.r3'), C('b51.r4')], s8 = LS('s08'), nx = C('b52.next');
    return B({
      pose: ps(f, [[0, 'explain'], [r[0] + 4, 'point'], [r[1] - 2, 'explain'], [r[1] + 4, 'point'], [r[2] - 2, 'explain'], [r[2] + 4, 'point'], [r[3] - 2, 'explain'], [r[3] + 4, 'point'], [s8, 'idle'], [nx, 'wave'], [nx + 30, 'point']]),
      emo: em(f, [[0, 'neutral'], [s8, 'happy'], [nx + 30, 'neutral']]),
      gaze: gz(f, [[0, [690, 400]], [r[1], [1250, 400]], [r[2], [690, 700]], [r[3], [1250, 700]], [s8, STU_EYE()], [nx + 30, [960, 560]]]),
    });
  },
  stu: (f) => {
    const got = C('s08.got'), nx = C('b52.next');
    return S({
      pose: ps(f, [[0, 'think'], [got, 'thumb'], [nx, 'idle']]),
      emo: em(f, [[0, 'think'], [got, 'happy'], [nx, 'surprised']]),
      gaze: gz(f, [[0, [960, 550]], [got, BOT_EYE()], [nx, [960, 560]]]),
      jump: hop(f, got, 16, 40),
    });
  },
};

export const LP06: LectureDef = {
  id: 'lp06',
  num: 6,
  title: 'Endpoint Protection',
  titleRu: 'Защита устройств и оценка уязвимостей',
  tl: TLJ,
  dir: 'lp06',
  man: {},
  scenes: [borderless, detect, evade, sandbox, host, harden, boot, surface, baseline, cvss, cve, cycle, recap],
};
