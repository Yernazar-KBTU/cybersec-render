/* Part 12 of the main video: Logs, Data and Alerts. 12 scenes, one big metaphor each. */
import React from 'react';
import SIZES from '../data/img_sizes.json';
import TLJ from '../data/lp12_timeline.json';
import {C, COL, LE, LS, NAVY, at, clamp01, fadeIn, getTL, lerp, osc, pop, prog, scene, soft} from '../lib/anim';
import {BigText, Burst, Check, FONT, HL, HText, NoSign, StampX} from '../lib/ui';
import {Gauge, Ic, Packet, Pic, Win, shake} from '../lib/kit';
import {Emo} from '../lib/Char';
import {B, BOT_EYE, LectureDef, S, STU_EYE, SceneDef} from '../scenes/common';

/* ------------------------------------------------------------------ small helpers */
type P2 = [number, number];
type R4 = [number, number, number, number];
const SZ = SIZES as unknown as Record<string, [number, number]>;
const GR = '#66728C';
const MONO = 'Menlo, "DejaVu Sans Mono", monospace';
const ar = (src: string) => (SZ[src] ? SZ[src][0] / SZ[src][1] : 1);
const wOf = (src: string, h: number) => h * ar(src);
const L = (n: string) => 'lp12/' + n;
const K = (n: string) => 'cast/' + n;
const PO = (n: string) => 'pool/' + n;
const S0 = (id: string) => scene(id).startF;
const gz = (f: number, k: [number, P2][]): P2 => at<P2>(f, k);
const ps = (f: number, k: [number, string][]): string => at<string>(f, k);
const em = (f: number, k: [number, Emo][]): Emo => at<Emo>(f, k);
const outF = (f: number, b: number, d = 8) => 1 - clamp01((f - b) / d);
const vis = (f: number, a: number, b = 1e9, d = 8) => (f < a ? 0 : Math.min(clamp01((f - a) / d), outF(f, b, d)));
const hop = (f: number, a: number, d = 14, h = 30) => (f >= a && f < a + d ? -h * Math.sin(((f - a) / d) * Math.PI) : 0);
const pulse = (f: number, a: number, n = 2, per = 14) => (f >= a && f < a + n * per ? Math.sin(((f - a) / per) * Math.PI) ** 2 : 0);
const glowF = (c: string, k: number) => (k > 0.02 ? `drop-shadow(0 0 ${3 + 11 * k}px ${c}) drop-shadow(0 0 ${2 + 5 * k}px ${c})` : undefined);
const arcPt = (t: number, x1: number, y1: number, x2: number, y2: number, hgt: number): P2 => [lerp(x1, x2, t), lerp(y1, y2, t) - hgt * Math.sin(Math.PI * clamp01(t))];
const qPt = (t: number, p0: P2, c: P2, p1: P2): P2 => {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]];
};
/** start frame of the first word of line `id` that starts with `w` (falls back to the line start) */
const wd = (id: string, w: string, off = 0): number => {
  const l = getTL().lines.find((x) => x.id === id);
  if (!l) return 0;
  const norm = (s: string) => s.toLowerCase().replace(/[^a-zа-яё0-9]/gi, '');
  const k = (l.words ?? []).find((x) => norm(x.w).startsWith(norm(w)));
  return Math.round((k ? k.s : l.start) * 30) + off;
};
const qPath = (p0: P2, c: P2, p1: P2, p = 1, n = 30) => {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const [x, y] = qPt((i / n) * clamp01(p), p0, c, p1);
    d += (i ? ' L ' : 'M ') + x.toFixed(1) + ' ' + y.toFixed(1);
  }
  return d;
};

const Svg: React.FC<{op?: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({op = 1, children, style}) =>
  op <= 0 ? null : <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: op, ...style}}>{children}</svg>;
/** full-stage group: transform around (ox, oy) */
const Grp: React.FC<{sc?: number; op?: number; ox?: number; oy?: number; rot?: number; dx?: number; dy?: number; filter?: string; children?: React.ReactNode}> = ({sc = 1, op = 1, ox = 960, oy = 540, rot = 0, dx = 0, dy = 0, filter, children}) =>
  op <= 0.001 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: Math.min(1, op), transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${sc})`, transformOrigin: `${ox}px ${oy}px`, filter}}>{children}</div>
  );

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

/** term card at the top: term, ≤ 2-line definition with highlights, small RU line */
function TC({f, a, out, term, def, ru, hl = [], small}: {f: number; a: number; out?: number; term: string; def?: string; ru?: string; hl?: (string | [string, number])[]; small?: boolean}) {
  if (f < a - 1) return null;
  const pin = pop(f, a, 150, 15);
  const op = Math.min(fadeIn(f, a, 7), out !== undefined ? outF(f, out, 7) : 1);
  if (op <= 0) return null;
  const H: HL[] = hl.map((s) => (typeof s === 'string' ? [s, a + 12] : [s[0], s[1]]));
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

/** speech bubble box centred at (x, y) with a tail to (tx, ty) */
function SBub({f, a, out, x, y, w, h, lines, tx, ty, size = 30, col = NAVY, bg = '#fff'}: {f: number; a: number; out?: number; x: number; y: number; w: number; h: number; lines: string[]; tx?: number; ty?: number; size?: number; col?: string; bg?: string}) {
  if (f < a) return null;
  const p = pop(f, a, 200, 12);
  const op = out !== undefined ? outF(f, out, 6) : 1;
  if (op <= 0) return null;
  let tail: React.ReactNode = null;
  if (tx !== undefined && ty !== undefined) {
    const bx = Math.max(x - w / 2 + 24, Math.min(x + w / 2 - 24, lerp(x, tx, 0.6)));
    const by = ty > y ? y + h / 2 - 3 : y - h / 2 + 3;
    tail = <path d={`M ${bx - 12} ${by} L ${tx} ${ty} L ${bx + 12} ${by}`} fill={bg} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />;
  }
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: op, transform: `scale(${p})`, transformOrigin: `${tx ?? x}px ${ty ?? y}px`}}>
      {tail && <Svg>{tail}</Svg>}
      <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', background: bg, border: `4px solid ${NAVY}`, borderRadius: 22, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, textAlign: 'center', boxShadow: '0 6px 0 rgba(33,41,63,0.10)'}}>
        {lines.map((t, i) => <div key={i} style={{fontSize: size, fontWeight: 900, color: col, lineHeight: 1.05, whiteSpace: 'nowrap'}}>{t}</div>)}
      </div>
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

/** desktop monitor: screen w×h centred at (x, y), stand below; children = screen content (local px) */
function Mon({x, y, w, h, scr = '#D9E8FF', op = 1, sc = 1, stand = 26, rot = 0, children}: {x: number; y: number; w: number; h: number; scr?: string; op?: number; sc?: number; stand?: number; rot?: number; children?: React.ReactNode}) {
  if (op <= 0 || sc <= 0.001) return null;
  const W = w + 20, H = h + 20;
  return (
    <div style={{position: 'absolute', left: x - W / 2, top: y - H / 2, width: W, height: H + stand + 12, opacity: op, transform: `rotate(${rot}deg) scale(${sc})`, transformOrigin: '50% 100%'}}>
      <svg width={W} height={H + stand + 12} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <rect x={W / 2 - 11} y={H - 4} width={22} height={stand + 6} fill="#9AA6C2" stroke={NAVY} strokeWidth={4} />
        <rect x={W / 2 - 46} y={H + stand} width={92} height={12} rx={6} fill="#9AA6C2" stroke={NAVY} strokeWidth={4} />
        <rect x={2} y={2} width={W - 4} height={H - 4} rx={14} fill="#3B4766" stroke={NAVY} strokeWidth={4} />
        <rect x={10} y={10} width={w} height={h} rx={7} fill={scr} />
      </svg>
      <div style={{position: 'absolute', left: 10, top: 10, width: w, height: h, overflow: 'hidden', borderRadius: 7}}>{children}</div>
    </div>
  );
}
/** a tiny PC (svg, centred at x, y; screen w×h) */
const MiniPC: React.FC<{x: number; y: number; w?: number; h?: number; scr?: string; op?: number}> = ({x, y, w = 40, h = 28, scr = '#9CC2FF', op = 1}) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <rect x={x - 4} y={y + h / 2} width={8} height={8} fill="#9AA6C2" stroke={NAVY} strokeWidth={2.5} />
      <rect x={x - 13} y={y + h / 2 + 7} width={26} height={5} rx={2.5} fill="#9AA6C2" stroke={NAVY} strokeWidth={2.5} />
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={5} fill="#3B4766" stroke={NAVY} strokeWidth={3} />
      <rect x={x - w / 2 + 4} y={y - h / 2 + 4} width={w - 8} height={h - 8} rx={2} fill={scr} />
    </g>
  );

/** envelope centred at (x, y) with content */
function Env({x, y, w = 120, h = 80, col = '#FFF1CF', rot = 0, sc = 1, op = 1, flap = true, bc = NAVY, children}: {x: number; y: number; w?: number; h?: number; col?: string; rot?: number; sc?: number; op?: number; flap?: boolean; bc?: string; children?: React.ReactNode}) {
  if (op <= 0 || sc <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: op, transform: `rotate(${rot}deg) scale(${sc})`, fontFamily: FONT}}>
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <rect x={2} y={6} width={w - 4} height={h - 4} rx={8} fill="rgba(33,41,63,0.12)" />
        <rect x={2} y={2} width={w - 4} height={h - 4} rx={8} fill={col} stroke={bc} strokeWidth={4} />
        {flap && <path d={`M 7 7 L ${w / 2} ${Math.min(h * 0.42, 34)} L ${w - 7} 7`} fill="none" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" opacity={0.5} />}
      </svg>
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap'}}>{children}</div>
    </div>
  );
}
const monoS = (size: number, col = NAVY, weight = 700): React.CSSProperties => ({fontFamily: MONO, fontSize: size, fontWeight: weight, color: col, lineHeight: 1.1, whiteSpace: 'nowrap'});
const txS = (size: number, col = NAVY, weight = 800): React.CSSProperties => ({fontFamily: FONT, fontSize: size, fontWeight: weight, color: col, lineHeight: 1.12, whiteSpace: 'nowrap'});
/** absolutely positioned text centred at (x, y) */
const At: React.FC<{x: number; y: number; op?: number; sc?: number; rot?: number; children?: React.ReactNode}> = ({x, y, op = 1, sc = 1, rot = 0, children}) =>
  op <= 0 || sc <= 0.001 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`, opacity: op, whiteSpace: 'nowrap', textAlign: 'center'}}>{children}</div>;

/** clock face (svg group) at (x, y): radius r, time in minutes after midnight */
function Face({x, y, r, min, sc = 1, g = 0, gc = COL.green, op = 1, ticks = true}: {x: number; y: number; r: number; min: number; sc?: number; g?: number; gc?: string; op?: number; ticks?: boolean}) {
  if (op <= 0 || sc <= 0.001) return null;
  const ha = ((min / 720) % 1) * Math.PI * 2, ma = (((min % 60) + 60) % 60 / 60) * Math.PI * 2;
  return (
    <g opacity={op} transform={`translate(${x} ${y}) scale(${sc})`}>
      {g > 0.02 && <circle r={r + 5 + 7 * g} fill={gc} opacity={0.55 * g} />}
      <circle r={r} fill="#fff" stroke={NAVY} strokeWidth={4 / Math.max(1, sc * 0.7)} />
      {ticks && [0, 1, 2, 3].map((i) => <line key={i} x1={Math.sin((i * Math.PI) / 2) * r * 0.74} y1={-Math.cos((i * Math.PI) / 2) * r * 0.74} x2={Math.sin((i * Math.PI) / 2) * r * 0.9} y2={-Math.cos((i * Math.PI) / 2) * r * 0.9} stroke={NAVY} strokeWidth={2.5} />)}
      <line x1={0} y1={0} x2={Math.sin(ha) * r * 0.5} y2={-Math.cos(ha) * r * 0.5} stroke={NAVY} strokeWidth={Math.max(3, r * 0.13)} strokeLinecap="round" />
      <line x1={0} y1={0} x2={Math.sin(ma) * r * 0.8} y2={-Math.cos(ma) * r * 0.8} stroke={COL.red} strokeWidth={Math.max(2.5, r * 0.08)} strokeLinecap="round" />
      <circle r={Math.max(3, r * 0.1)} fill={NAVY} />
    </g>
  );
}
/** a strip of paper with drawn lines (svg group, centred) */
const Slip: React.FC<{x: number; y: number; w?: number; h?: number; rot?: number; op?: number; col?: string; kind?: number}> = ({x, y, w = 34, h = 24, rot = 0, op = 1, col = '#fff', kind = 0}) =>
  op <= 0 ? null : (
    <g opacity={op} transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={3} fill={col} stroke={NAVY} strokeWidth={2.5} />
      <line x1={-w / 2 + 6} y1={-h / 6} x2={w / 2 - 6} y2={-h / 6} stroke={[COL.blue, COL.coral, COL.teal, COL.purple][kind % 4]} strokeWidth={3} strokeLinecap="round" />
      <line x1={-w / 2 + 6} y1={h / 6 + 1} x2={w / 6} y2={h / 6 + 1} stroke="#A9B3C7" strokeWidth={3} strokeLinecap="round" />
    </g>
  );

/* ================================================================== 1 · traces */
const PRINTS: P2[] = [[1440, 843], [1390, 849], [1340, 843], [1290, 849], [1240, 843], [1190, 849]];
const PG: {p0: P2; c: P2; p1: P2; flip: boolean}[] = [
  {p0: [545, 538], c: [700, 330], p1: [935, 398], flip: false},
  {p0: [960, 538], c: [1075, 470], p1: [962, 398], flip: false},
  {p0: [1360, 518], c: [1180, 470], p1: [988, 398], flip: true},
];
const ShoePrint: React.FC<{x: number; y: number; op: number; g: number}> = ({x, y, op, g}) =>
  op <= 0 ? null : (
    <g opacity={op}>
      {g > 0.02 && <ellipse cx={x + 3} cy={y} rx={24 + 9 * g} ry={10 + 4 * g} fill={COL.yellow} opacity={0.8 * g} />}
      <ellipse cx={x - 5} cy={y} rx={12} ry={5.5} fill={NAVY} opacity={0.55} />
      <ellipse cx={x + 13} cy={y} rx={5.5} ry={4.5} fill={NAVY} opacity={0.55} />
    </g>
  );
/** paper tape printed upward: visible from top to bot (the lower part hides behind the device) */
function Tape({x, top, bot, w = 60}: {x: number; top: number; bot: number; w?: number}) {
  if (bot - top < 2) return null;
  const n = Math.max(0, Math.floor((bot - top - 12) / 18));
  return (
    <g>
      <rect x={x - w / 2} y={top} width={w} height={bot - top} fill="#fff" stroke={NAVY} strokeWidth={3.5} />
      {Array.from({length: n}, (_, i) => {
        const ly = top + 17 + i * 18;
        return (
          <g key={i}>
            <circle cx={x - w / 2 + 11} cy={ly} r={4.6} fill="#fff" stroke={COL.blue} strokeWidth={2.2} />
            <line x1={x - w / 2 + 11} y1={ly} x2={x - w / 2 + 11} y2={ly - 3} stroke={COL.blue} strokeWidth={1.6} />
            <line x1={x - w / 2 + 21} y1={ly} x2={x + w / 2 - 8 - (i % 3) * 7} y2={ly} stroke="#A9B3C7" strokeWidth={4} strokeLinecap="round" />
          </g>
        );
      })}
      <ellipse cx={x} cy={top} rx={w / 2 + 3} ry={7} fill="#EEF2F8" stroke={NAVY} strokeWidth={3.5} />
    </g>
  );
}
/** one sheet of a log (or a half of it), svg group centred at (x, y) */
const Sheet: React.FC<{x: number; y: number; rot?: number; op?: number; half?: 0 | 1 | 2; mask?: boolean; sy?: number}> = ({x, y, rot = 0, op = 1, half = 0, mask, sy = 1}) => {
  if (op <= 0 || sy <= 0.01) return null;
  const jag = 'L 0 -36 L -4 -24 L 3 -12 L -3 0 L 4 12 L -2 24 L 0 36';
  const d = half === 1 ? `M -28 -36 ${jag} L -28 36 Z` : half === 2 ? `M 28 -36 ${jag} L 28 36 Z` : 'M -28 -36 L 28 -36 L 28 36 L -28 36 Z';
  return (
    <g opacity={op} transform={`translate(${x} ${y}) rotate(${rot}) scale(1 ${sy})`}>
      <path d={d} fill="#fff" stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
      {[-22, -10, 2, 14].map((ly, i) => (
        <line key={i} x1={half === 2 ? 4 : -20} y1={ly} x2={half === 1 ? -4 : 20 - (i % 2) * 8} y2={ly} stroke="#A9B3C7" strokeWidth={3.5} strokeLinecap="round" />
      ))}
      {mask && (
        <g transform="translate(0 22)">
          <path d="M -17 -6 Q 0 -12 17 -6 Q 15 8 0 7 Q -15 8 -17 -6 Z" fill={COL.red} stroke={NAVY} strokeWidth={2.5} />
          <circle cx={-7} cy={-2} r={2.6} fill="#fff" />
          <circle cx={7} cy={-2} r={2.6} fill="#fff" />
        </g>
      )}
    </g>
  );
};

const traces: SceneDef = {
  id: 'traces',
  tint: ['#EDF3FB', '#D3E2F5'],
  Stage: ({f}) => {
    const sh = C('b01.shield'), hk = C('b01.hacker'), ask = C('b01.ask'), st = C('b01.steps'), lg = C('b02.log'), wh = C('b02.what'), sy = C('b03.syslog'), tg = C('b03.target'), er = C('b03.erase'), fk = C('b03.fake');
    const tcEnd = LE('b03') - 16;
    // part 1: shield, sneaking hacker, footprints
    const p1 = outF(f, lg, 10);
    const shY = 600 + 110 * (1 - soft(f, sh, 140));
    const wEnd = Math.max(hk + 24, ask - 4);
    const hx = lerp(1450, 1060, prog(f, hk, wEnd - hk, (x) => x));
    const hb = f >= hk && f < wEnd ? -Math.abs(Math.sin(((f - hk) / 13) * Math.PI)) * 7 : osc(f, 1.6, 1.5);
    const look = f >= ask && f < st + 10 ? Math.sin((f - ask) / 8) * 4 : 0;
    const sx = f < st + 14 ? 1300 : f < st + 34 ? lerp(1300, 1232, prog(f, st + 14, 20)) : lerp(1232, 1320, prog(f, st + 34, 20));
    // part 2: devices print their journals
    const dv = (k: number) => soft(f, lg + 8 * k, 150);
    const tops = [650, 650, 628];
    const launches = (k: number): number[] => {
      const r: number[] = [];
      const stop = k === 0 ? tg - 10 : er - 30;
      for (let s = sy + 4 + 7 * k; s < stop; s += 40) r.push(s);
      return r;
    };
    const L3 = [launches(0), launches(1), launches(2)];
    const tapeTop = (k: number) => {
      const base = tops[k] - 110 * prog(f, wh + 6 * k, 16);
      const last = L3[k].filter((s) => s <= f).pop();
      const dip = last !== undefined ? 14 * (1 - clamp01((f - last) / 20)) : 0;
      return base + dip;
    };
    // part 3: syslog server, pigeons, the hacker
    const rk = pop(f, sy, 170, 12);
    const redG = Math.max(pulse(f, tg, 2, 14), pulse(f, fk + 12, 2, 10));
    const netUp = prog(f, tg + 6, 10);
    const catchS = tg + 2, catchF = tg + 16;
    const hoop: P2 = [728, 405 + 120 * (1 - netUp)];
    // erase / fake pages
    const pOut = prog(f, er, 8);
    const tear = prog(f, er + 12, 14);
    const fIn = prog(f, fk, 10);
    const fSquash = 1 - prog(f, fk + 10, 6);
    const pigeon = (s: number, k: number) => {
      const t = (f - s) / 26;
      if (t < 0 || t > 1) return null;
      const g = PG[k];
      const [x, y] = qPt(t, g.p0, g.c, g.p1);
      const sc = t > 0.82 ? lerp(1, 0.45, (t - 0.82) / 0.18) : Math.min(1, 0.55 + t * 4);
      return <Pic key={k + '_' + s} src={L('carrier_pigeon')} x={x} y={y} h={64} sc={sc * (1 + 0.06 * Math.sin((f - s) * 1.6))} op={t > 0.9 ? (1 - t) / 0.1 : 1} flip={g.flip} rot={Math.sin((f - s) * 1.6) * 7} />;
    };
    let caught: React.ReactNode = null;
    if (f >= catchS) {
      if (f < catchF) caught = pigeon(catchS, 0);
      else {
        const [px, py] = qPt(14 / 26, PG[0].p0, PG[0].c, PG[0].p1);
        const k = prog(f, catchF, 4);
        caught = <Pic src={L('carrier_pigeon')} x={lerp(px, hoop[0], k) + Math.sin(f * 1.9) * 3} y={lerp(py, hoop[1] + 30, k)} h={56} rot={Math.sin(f * 2.1) * 12} />;
      }
    }
    const hackOp = vis(f, tg);
    return (
      <>
        {p1 > 0 && (
          <Grp op={p1}>
            {f >= sh && (
              <Grp filter={glowF(COL.yellow, pulse(f, sh + 10, 2, 16))}>
                <Ic n="shield" x={600} y={shY} s={190} op={fadeIn(f, sh, 8)} />
              </Grp>
            )}
            <Check f={f} at={sh + 14} x={688} y={shY - 86} size={64} />
            <Svg>
              {PRINTS.map(([px, py], i) => {
                const fa = hk + ((1495 - px) / 390) * (wEnd - hk);
                return <ShoePrint key={i} x={px} y={py} op={f >= hk ? fadeIn(f, fa, 4) : 0} g={pulse(f, st + 3 * i, 1, 18)} />;
              })}
            </Svg>
            {f >= hk && <Pic src={K('hacker')} x={hx} y={850 + hb} h={260} bottom flip op={fadeIn(f, hk, 8)} rot={look} />}
            <BigText f={f} at={ask} x={1060} y={500} text="?" size={110} color={COL.coral} out={st} rot={osc(f, 0.8, 6)} />
            {f >= st && <Ic n="search" x={sx} y={750} s={110} sc={pop(f, st)} rot={-10 + osc(f, 1, 4)} />}
          </Grp>
        )}
        {f >= lg && (
          <>
            <Svg>
              {[545, 960, 1360].map((x, k) => (f >= wh + 6 * k ? <Tape key={k} x={x} top={tapeTop(k)} bot={k === 2 ? 690 : 720} /> : null))}
            </Svg>
            <Pic src={L('router_wit')} x={545} y={850 + 60 * (1 - dv(0))} h={200} bottom op={fadeIn(f, lg, 8)} />
            <Pic src={L('server_wit')} x={960} y={850 + 60 * (1 - dv(1))} h={200} bottom op={fadeIn(f, lg + 8, 8)} />
            {f >= lg + 16 && (
              <Grp dy={60 * (1 - dv(2))} op={fadeIn(f, lg + 16, 8)}>
                <Svg>
                  <rect x={1268} y={798} width={184} height={13} rx={5} fill="#C99A6B" stroke={NAVY} strokeWidth={4} />
                  <rect x={1284} y={809} width={12} height={41} fill="#A87B52" stroke={NAVY} strokeWidth={3.5} />
                  <rect x={1424} y={809} width={12} height={41} fill="#A87B52" stroke={NAVY} strokeWidth={3.5} />
                </Svg>
                <Mon x={1360} y={694} w={170} h={112}>
                  <div style={{position: 'absolute', left: 14, top: 12, width: 142, height: 88}}>
                    {[0, 1, 2, 3].map((i) => <div key={i} style={{height: 9, width: 120 - (i % 2) * 34, marginTop: i ? 11 : 4, borderRadius: 5, background: i === 0 ? COL.blue : '#9FB2D6', opacity: f >= wh + 12 + i * 6 ? 1 : 0.25}} />)}
                  </div>
                </Mon>
              </Grp>
            )}
          </>
        )}
        {f >= sy && (
          <>
            <Pic src={PO('l14_1')} x={960} y={380} h={180} sc={rk} style={{filter: glowF(COL.red, redG)}} />
            <Svg op={clamp01(rk)}>
              <rect x={928} y={391} width={64} height={11} rx={5} fill={NAVY} />
              {redG > 0.05 && <circle cx={1012} cy={316} r={7} fill={COL.red} opacity={redG} />}
            </Svg>
            {L3.map((arr, k) => arr.map((s) => pigeon(s, k)))}
          </>
        )}
        {f >= tg && (
          <>
            <Pic src={K('hacker')} x={763} y={850} h={200} bottom op={hackOp} />
            <Svg op={fadeIn(f, tg + 6, 6)}>
              <line x1={748} y1={752} x2={hoop[0]} y2={hoop[1] + 12} stroke={NAVY} strokeWidth={12} strokeLinecap="round" />
              <line x1={748} y1={752} x2={hoop[0]} y2={hoop[1] + 12} stroke="#B07A48" strokeWidth={6} strokeLinecap="round" />
              <path d={`M ${hoop[0] - 38} ${hoop[1]} Q ${hoop[0] - 30} ${hoop[1] + 70} ${hoop[0]} ${hoop[1] + 78} Q ${hoop[0] + 30} ${hoop[1] + 70} ${hoop[0] + 38} ${hoop[1]}`} fill="rgba(255,255,255,0.25)" stroke={NAVY} strokeWidth={3} />
            </Svg>
            {caught}
            <Svg op={fadeIn(f, tg + 6, 6)}>
              {[-24, -8, 8, 24].map((dx, i) => <line key={i} x1={hoop[0] + dx} y1={hoop[1] + 4} x2={hoop[0] + dx * 0.4} y2={hoop[1] + 74} stroke={NAVY} strokeWidth={1.8} opacity={0.55} />)}
              {[22, 42, 60].map((dy, i) => <path key={'h' + i} d={`M ${hoop[0] - 36 + dy * 0.28} ${hoop[1] + dy} Q ${hoop[0]} ${hoop[1] + dy + 8} ${hoop[0] + 36 - dy * 0.28} ${hoop[1] + dy}`} fill="none" stroke={NAVY} strokeWidth={1.8} opacity={0.55} />)}
              <ellipse cx={hoop[0]} cy={hoop[1]} rx={38} ry={12} fill="none" stroke={NAVY} strokeWidth={4.5} />
            </Svg>
          </>
        )}
        {f >= er && (
          <Svg op={1 - prog(f, er + 24, 8)}>
            {f < er + 12 ? (
              <Sheet x={lerp(960, 852, pOut)} y={lerp(398, 384, pOut)} sy={Math.min(1, 0.2 + pOut * 2)} />
            ) : (
              <>
                <Sheet x={852 - 14 - 12 * tear} y={384 + 44 * tear * tear} rot={-26 * tear} half={1} />
                <Sheet x={852 + 14 + 12 * tear} y={384 + 44 * tear * tear} rot={26 * tear} half={2} />
              </>
            )}
            {f >= er + 22 && <Puff x={852} y={436} r={22 * prog(f, er + 22, 8)} col="#E4E8F0" op={1 - prog(f, er + 26, 8)} />}
          </Svg>
        )}
        {f >= fk && fSquash > 0 && (
          <Svg>
            <Sheet x={lerp(1085, 992, fIn)} y={lerp(428, 412, fIn)} sy={fSquash} mask />
          </Svg>
        )}
        <Chip f={f} a={sy + 8} x={1265} y={318} en="Syslog server · UDP 514" ru="сервер журналов" out={tcEnd} />
        <TC f={f} a={lg} out={sy - 6} term="Log" def="A record of events on a device: what happened and when." hl={['events', 'what', 'when']} ru="журнал событий устройства" />
        <TC f={f} a={sy} out={tg - 6} term="Syslog" def="Devices send their log entries to a central server." hl={['central server']} ru="журналы всех устройств — на одном сервере" />
        <TC f={f} a={tg} out={tcEnd} term="Attacks on logs" def="Hackers block the transfer, tamper with or destroy log data." hl={['block the transfer', 'tamper with', 'destroy']} ru="хакер мешает отправке, стирает и подменяет записи" />
      </>
    );
  },
  bot: (f) => {
    const hk = C('b01.hacker'), ask = C('b01.ask'), st = C('b01.steps'), lg = C('b02.log'), sy = C('b03.syslog'), tg = C('b03.target'), er = C('b03.erase'), fk = C('b03.fake');
    return B({
      pose: ps(f, [[0, 'explain'], [hk, 'point'], [ask, 'think'], [st, 'point'], [lg, 'explain'], [sy, 'point'], [tg, 'explain'], [er, 'point']]),
      emo: em(f, [[0, 'neutral'], [hk, 'surprised'], [ask, 'think'], [st, 'happy'], [lg, 'neutral'], [tg, 'worried']]),
      gaze: gz(f, [[0, [600, 600]], [hk, [1300, 720]], [ask, [1060, 520]], [st, [1300, 800]], [lg, [960, 700]], [sy, [960, 380]], [tg, [763, 620]], [er, [852, 400]], [fk, [1000, 410]]]),
    });
  },
  stu: (f) => {
    const hk = C('b01.hacker'), ask = C('b01.ask'), st = C('b01.steps'), wh = C('b02.what'), er = C('b03.erase');
    return S({
      pose: ps(f, [[0, 'idle'], [ask, 'think'], [st, 'thumb'], [wh, 'idle'], [er, 'panic']]),
      emo: em(f, [[0, 'neutral'], [hk, 'surprised'], [ask, 'think'], [st, 'happy'], [wh, 'neutral'], [er, 'worried']]),
      gaze: gz(f, [[0, [600, 600]], [hk, [1300, 700]], [st, [1300, 820]], [wh, [960, 580]], [er, [852, 420]]]),
      jump: hop(f, st + 2, 14, 22),
    });
  },
};

/* ================================================================== 2 · clocks */
const RW_H = 230;
const RW_W = wOf(L('router_wit'), RW_H), SW_W = wOf(L('server_wit'), RW_H);
const R_WATCH: P2 = [560 - RW_W / 2 + 0.892 * RW_W, 620 + 0.65 * RW_H];
const S_WATCH: P2 = [1360 - SW_W / 2 + (1 - 0.895) * SW_W, 620 + 0.706 * RW_H];
const MC_FACE: P2 = [960, 550 + 0.455 * 300];
/** a witness statement card hanging on the rope */
function Stmt({x, y, time, out, sc = 1, rot = 0, op = 1, sx = 1, warn = 0}: {x: number; y: number; time: string; out: boolean; sc?: number; rot?: number; op?: number; sx?: number; warn?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  const ac = out ? COL.coral : COL.green;
  return (
    <div style={{position: 'absolute', left: x - 110, top: y - 55, width: 220, height: 110, opacity: op, transform: `rotate(${rot}deg) scale(${sc * sx}, ${sc})`, background: '#fff', border: `4px solid ${warn > 0.3 ? COL.red : NAVY}`, borderRadius: 18, boxSizing: 'border-box', boxShadow: `0 0 0 ${6 * warn}px ${COL.red}66, 0 6px 0 rgba(33,41,63,0.10)`, fontFamily: FONT, display: 'flex', alignItems: 'center', padding: '0 12px', gap: 10}}>
      <svg width={52} height={64} viewBox="0 0 52 64" style={{flex: 'none'}}>
        <rect x={4} y={8} width={26} height={50} rx={3} fill="#C98B55" stroke={NAVY} strokeWidth={3.5} />
        <circle cx={24} cy={35} r={2.8} fill={NAVY} />
        {out ? <path d="M 30 33 L 48 33 M 41 26 L 48 33 L 41 40" stroke={ac} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          : <path d="M 50 33 L 32 33 M 39 26 L 32 33 L 39 40" stroke={ac} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      </svg>
      <div>
        <div style={{...monoS(38, warn > 0.3 ? COL.red : NAVY, 800), lineHeight: 1}}>{time}</div>
        <div style={{...txS(26), marginTop: 4}}>{out ? 'out' : 'in'} <span style={txS(20, GR, 600)}>· {out ? 'вышел' : 'вошёл'}</span></div>
      </div>
    </div>
  );
}
const clocks: SceneDef = {
  id: 'clocks',
  tint: ['#FFF6E8', '#F9E3BF'],
  Stage: ({f}) => {
    const wit = C('b04.wit'), r = C('b04.r'), sv = C('b04.s'), la = C('s01.laugh'), wa = C('b05.watch'), ntp = C('b05.ntp'), sync = C('b05.sync'), ord = C('b06.order'), atk = C('b06.attack');
    const t0 = Math.max(wit, S0('clocks') + 64);
    const rope = prog(f, t0, 12);
    const trem = (f >= sv + 14 && f < sv + 34 ? Math.sin((f - sv) * 1.8) * 5 * (1 - (f - sv - 14) / 20) : 0) + (f >= atk + 10 && f < atk + 40 ? Math.sin(f * 2.2) * 4 : 0);
    // witnesses
    const rise = (k: number) => soft(f, wit + 8 * k, 150);
    const wob = f >= la && f < la + 40 ? Math.sin((f - la) / 4) * 4 : 0;
    // card A (router)
    const aP = prog(f, r, 16);
    const [ax, ay] = arcPt(aP, R_WATCH[0], R_WATCH[1] - 20, 960, 385, 90);
    // card B (server)
    const bP = prog(f, sv, 16);
    const [bx0, by0] = qPt(bP, [S_WATCH[0], S_WATCH[1] - 20], [640, 680], [715, 385]);
    // after the sync the card ducks under its neighbour (shrinks, slides below it, grows back at its new hook)
    const u = prog(f, ord, 26);
    const sm3 = (k: number) => k * k * (3 - 2 * k);
    const k1 = sm3(clamp01(u / 0.2)), k2 = sm3(clamp01((u - 0.2) / 0.6)), k3 = sm3(clamp01((u - 0.8) / 0.2));
    const bx1 = lerp(715, 1205, k2), by1 = 385 + 115 * k1 - 115 * k3;
    const duck = 1 - 0.45 * k1 + 0.45 * k3;
    const flipK = clamp01((u - 0.3) / 0.4);
    const bx = f < ord ? bx0 : bx1, by = f < ord ? by0 : by1;
    const bsx = f >= ord && f < ord + 26 ? Math.max(0.05, Math.abs(Math.cos(Math.PI * flipK))) : 1;
    const flick = f >= atk + 8 && Math.floor((f - atk) / 4) % 2 === 0;
    const bTime = f < ord + 13 ? '08:50' : f >= atk + 8 && f < atk + 60 ? (flick ? '08:50' : '09:10') : '09:10';
    const bShake = f >= atk + 8 && f < atk + 60 ? Math.sin(f * 2.6) * 6 : 0;
    // watches
    const wBig = soft(f, wa, 150) * (1 - prog(f, sync + 46, 12));
    const wsc = 1 + 1.6 * wBig;
    const sMin = f < sync + 20 ? 520 : f < sync + 38 ? lerp(520, 540, prog(f, sync + 20, 18)) : f >= atk + 12 && f < atk + 30 ? 540 + 1440 * prog(f, atk + 12, 18) * 0.9 : f >= atk + 30 ? 540 - 85 : 540;
    const okG = pulse(f, sync + 38, 2, 10);
    // master clock
    const mc = soft(f, ntp, 150);
    const mMin = f >= atk + 12 ? 540 + 1440 * prog(f, atk + 12, 18) - 85 * prog(f, atk + 12, 18) : 540;
    const waves = [sync, sync + 12, sync + 24];
    const arcR = qPath([960, 556], [800, 470], [R_WATCH[0], R_WATCH[1] - 34]);
    const arcS = qPath([960, 556], [1120, 470], [S_WATCH[0], S_WATCH[1] - 34]);
    // order arrow
    const oa = prog(f, ord + 26, 12);
    const bad = f >= atk + 14;
    const hkOp = vis(f, atk);
    const redArr = prog(f, atk + 6, 10);
    return (
      <>
        {rope > 0 && (
          <Svg>
            <rect x={430} y={282} width={14} height={40} rx={4} fill="#A87B52" stroke={NAVY} strokeWidth={3.5} />
            <rect x={1476} y={282} width={14} height={40} rx={4} fill="#A87B52" stroke={NAVY} strokeWidth={3.5} opacity={rope >= 1 ? 1 : 0} />
            <path d={`M 444 300 Q 962 ${300 + trem} ${444 + 1032 * rope} 300`} stroke={NAVY} strokeWidth={8} fill="none" strokeLinecap="round" />
            <path d={`M 444 300 Q 962 ${300 + trem} ${444 + 1032 * rope} 300`} stroke={pulse(f, ord + 34, 1, 20) > 0.05 ? COL.green : '#D9B27C'} strokeWidth={4} fill="none" strokeLinecap="round" />
            {[715, 960, 1205].map((tx, i) => (rope > (tx - 444) / 1032 ? <line key={i} x1={tx} y1={290} x2={tx} y2={310} stroke={NAVY} strokeWidth={4} /> : null))}
          </Svg>
        )}
        {[['08:50', 715], ['09:00', 960], ['09:10', 1205]].map(([t, tx], i) => (rope > ((tx as number) - 444) / 1032 ? <At key={i} x={tx as number} y={266} op={fadeIn(f, t0 + 4 + i * 3, 6)}><div style={monoS(24, GR, 700)}>{t}</div></At> : null))}
        <Pic src={L('router_wit')} x={560} y={850 + 70 * (1 - rise(0))} h={RW_H} bottom op={fadeIn(f, wit, 8)} rot={wob} />
        <Pic src={L('server_wit')} x={1360} y={850 + 70 * (1 - rise(1))} h={RW_H} bottom flip op={fadeIn(f, wit + 8, 8)} rot={-wob} />
        {f >= ntp && <Pic src={L('master_clock')} x={960} y={850 + 120 * (1 - mc)} h={300} bottom op={fadeIn(f, ntp, 8)} style={{filter: glowF(COL.green, pulse(f, sync, 3, 12) * 0.6)}} />}
        <Svg>
          {f >= ntp && mc > 0.5 && <Face x={MC_FACE[0]} y={MC_FACE[1] + 120 * (1 - mc)} r={56} min={mMin} ticks={false} g={pulse(f, atk + 12, 2, 9)} gc={COL.red} />}
          {f >= sync && f < sync + 60 && waves.map((w, i) => {
            const k = (f - w) / 22;
            if (k < 0 || k > 1) return null;
            return (
              <g key={i} opacity={1 - k * 0.6}>
                <path d={arcR} fill="none" stroke={COL.teal} strokeWidth={6} strokeLinecap="round" strokeDasharray="46 900" strokeDashoffset={-k * 420} />
                <path d={arcS} fill="none" stroke={COL.teal} strokeWidth={6} strokeLinecap="round" strokeDasharray="46 900" strokeDashoffset={-k * 420} />
              </g>
            );
          })}
          {f >= wit + 10 && <Face x={R_WATCH[0]} y={R_WATCH[1] + 70 * (1 - rise(0))} r={15} min={540} sc={wsc * (1 + 0.12 * pulse(f, wa + 4, 1, 16))} g={okG} />}
          {f >= wit + 18 && <Face x={S_WATCH[0]} y={S_WATCH[1] + 70 * (1 - rise(1))} r={15} min={sMin} sc={wsc * (1 + 0.12 * pulse(f, wa + 18, 1, 16))} g={Math.max(okG, f >= atk + 12 && f < atk + 34 ? 0.8 : 0)} gc={f >= atk ? COL.red : COL.green} />}
          {f >= r && <line x1={960} y1={300} x2={ax} y2={ay - 55} stroke={NAVY} strokeWidth={3} opacity={aP >= 1 ? 1 : 0} />}
          {f >= sv && <line x1={bx} y1={300} x2={bx} y2={by - 55} stroke={NAVY} strokeWidth={3} opacity={(f < ord && bP >= 1) || (f >= ord + 26 && f < atk + 1e9) ? 1 : 0} />}
          {oa > 0 && (
            <g opacity={1}>
              <path d={qPath([985, 452], [1082, 505], [1180, 452], oa)} fill="none" stroke={bad ? COL.red : COL.green} strokeWidth={7} strokeLinecap="round" strokeDasharray={bad ? '14 12' : undefined} />
              {oa >= 1 && <path d="M 1163 446 L 1182 451 L 1176 470" fill="none" stroke={bad ? COL.red : COL.green} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
            </g>
          )}
          {redArr > 0 && f < atk + 50 && <path d={qPath([1100, 742], [1080, 640], [1020, 690], redArr)} fill="none" stroke={COL.red} strokeWidth={6} strokeLinecap="round" strokeDasharray="12 9" opacity={outF(f, atk + 42)} />}
        </Svg>
        {f >= r && <Stmt x={ax} y={ay + (aP >= 1 ? trem * 0.6 : 0)} time="09:00" out={false} sc={Math.min(1, 0.35 + aP * 1.3)} rot={aP >= 1 ? osc(f, 2.2, 1.5) : 0} />}
        {f >= sv && <Stmt x={bx + bShake} y={by + (bP >= 1 ? trem : 0)} time={bTime} out sc={Math.min(1, 0.35 + bP * 1.3) * (f >= ord ? duck : 1)} sx={bsx} rot={bP >= 1 ? osc(f, 2.0, 1.5, 1) : 0} warn={f >= atk + 8 ? 1 : f < ord && f >= sv + 14 ? 0.15 : 0} />}
        <BigText f={f} at={sv + 18} x={790} y={520} text="?!" size={80} color={COL.red} out={ntp} rot={f >= la && f < la + 40 ? Math.sin((f - la) / 3) * 10 : osc(f, 1, 4)} />
        {f >= atk && <Pic src={K('hacker')} x={1150} y={850} h={210} bottom flip op={hkOp} />}
        <TC f={f} a={t0} out={ntp - 6} term="Timestamps" def="Log messages are timestamped, so events on many devices can be put in order." hl={['timestamped', 'in order']} ru="у каждой записи — метка времени" />
        <TC f={f} a={ntp} out={atk - 6} term="NTP" def="Network Time Protocol synchronizes the system time of all devices." hl={['synchronizes the system time']} ru="все сверяют часы с одним точным источником · UDP 123" />
        <TC f={f} a={atk} term="Attacks on NTP" def="Threat actors corrupt time information, so events cannot be correlated." hl={['corrupt time information']} ru="сбитые часы путают следы" />
      </>
    );
  },
  bot: (f) => {
    const wit = C('b04.wit'), r = C('b04.r'), sv = C('b04.s'), s01 = LS('s01'), wa = C('b05.watch'), ntp = C('b05.ntp'), ord = C('b06.order'), atk = C('b06.attack');
    return B({
      pose: ps(f, [[0, 'explain'], [r, 'point'], [sv, 'point'], [s01, 'idle'], [wa, 'explain'], [ntp, 'point'], [ord, 'cheer'], [atk, 'point']]),
      emo: em(f, [[0, 'neutral'], [s01, 'happy'], [wa, 'neutral'], [ord, 'happy'], [atk, 'worried']]),
      gaze: gz(f, [[0, [960, 700]], [wit, [960, 700]], [r, [960, 390]], [sv, [715, 390]], [s01, STU_EYE()], [wa, [670, 760]], [ntp, [960, 690]], [ord, [1205, 400]], [atk, [1150, 700]]]),
    });
  },
  stu: (f) => {
    const sv = C('b04.s'), la = C('s01.laugh'), ntp = C('b05.ntp'), ord = C('b06.order'), atk = C('b06.attack');
    return S({
      pose: ps(f, [[0, 'idle'], [sv, 'think'], [la, 'shrug'], [ntp, 'idle'], [ord, 'thumb'], [atk, 'panic']]),
      emo: em(f, [[0, 'neutral'], [la, 'surprised'], [ntp, 'neutral'], [ord, 'happy'], [atk, 'worried']]),
      gaze: gz(f, [[0, [960, 400]], [la, BOT_EYE()], [ntp, [960, 690]], [ord, [1205, 400]], [atk, [1150, 700]]]),
      jump: hop(f, ord + 4, 14, 22),
    });
  },
};

/* ================================================================== 3 · data */
const CELLS: R4[] = [[880, 250, 1205, 540], [1225, 250, 1550, 540], [880, 560, 1205, 850], [1225, 560, 1550, 850]];
const BOOK_HOME: [number, number, number] = [1388, 352, 130];
const BOOK_MID: [number, number, number] = [600, 470, 200];
const REC_H = 110, REC_W = wOf(L('video_recorder'), REC_H);
const REC_C: P2 = [1010, 652];
const REC_LIGHT: P2 = [REC_C[0] - REC_W / 2 + 0.393 * REC_W, REC_C[1] - REC_H / 2 + 0.758 * REC_H];
const CH_H = 170, CH_W = wOf(L('chart_easel'), CH_H), CH_C: P2 = [1388, 660];
const CH_X0 = CH_C[0] - CH_W / 2, CH_Y0 = CH_C[1] - CH_H / 2, CH_K = CH_H / 341;
function Cell({r, op, lit, red = 0}: {r: R4; op: number; lit: number; red?: number}) {
  if (op <= 0) return null;
  const [x0, y0, x1, y1] = r;
  return <div style={{position: 'absolute', left: x0, top: y0, width: x1 - x0, height: y1 - y0, opacity: op, background: 'rgba(255,255,255,0.62)', border: `3px solid rgba(33,41,63,0.35)`, borderRadius: 22, boxSizing: 'border-box', boxShadow: red > 0.02 ? `0 0 0 ${7 * red}px ${COL.red}99` : lit > 0.02 ? `0 0 0 ${7 * lit}px ${COL.yellow}AA` : undefined}} />;
}
const Guest: React.FC<{x: number; op: number; b?: number}> = ({x, op, b = 0}) =>
  op <= 0 ? null : (
    <g opacity={op} transform={`translate(${x} ${850 + b})`}>
      <circle cx={0} cy={-76} r={14} fill="#8F9AB3" stroke={NAVY} strokeWidth={3} />
      <rect x={-18} y={-60} width={36} height={60} rx={14} fill="#8F9AB3" stroke={NAVY} strokeWidth={3} />
    </g>
  );
/** spinning siren beams around (x, y) */
const Beams: React.FC<{x: number; y: number; f: number; len?: number; op?: number}> = ({x, y, f, len = 74, op = 1}) =>
  op <= 0 ? null : (
    <g opacity={op}>
      {[0, Math.PI].map((ph, i) => {
        const a = f * 0.22 + ph;
        const a1 = a - 0.26, a2 = a + 0.26;
        return <path key={i} d={`M ${x} ${y} L ${x + Math.cos(a1) * len} ${y + Math.sin(a1) * len * 0.62} L ${x + Math.cos(a2) * len} ${y + Math.sin(a2) * len * 0.62} Z`} fill={COL.red} opacity={0.38} />;
      })}
    </g>
  );
const ENV5 = {x0: 850, y0: 320, w: 600, h: 300};
const data: SceneDef = {
  id: 'data',
  tint: ['#F1F7EE', '#D8EBCF'],
  Stage: ({f}) => {
    const shp = C('b07.shop'), four = C('b07.four'), sir = C('b08.siren'), ids = C('b08.ids'), rule = C('b08.rule'), book = C('b09.book'), who = C('b09.who'), now = C('b09.nowords'), tu = C('b10.tuple'), ip = C('b10.ip'), port = C('b10.port'), pro = C('b10.proto'), vd = C('b11.video'), all = C('b11.all'), disk = C('b11.disk'), cht = C('b12.chart'), norm = C('b12.norm'), spk = C('b12.spike'), sum = C('s02.sum');
    const sumW = [wd('s02', 'сирена'), wd('s02', 'журнал'), wd('s02', 'запись'), wd('s02', 'график')];
    // interlude visibility: 1 = the wall is shown, 0 = the 5-tuple envelope is shown
    const wallOut = prog(f, tu, 8), wallIn = prog(f, vd + 12, 10);
    const wallOp = f < tu ? 1 : f < vd + 12 ? 1 - wallOut : wallIn;
    const shopOp = f < tu ? fadeIn(f, shp, 8) : f < vd + 12 ? 1 - wallOut : wallIn;
    const env = vis(f, tu + 6, vd, 8);
    // book flight
    const bk = prog(f, tu, 16) * (1 - prog(f, vd, 16));
    const bx = lerp(BOOK_HOME[0], BOOK_MID[0], bk), by = lerp(BOOK_HOME[1], BOOK_MID[1], bk), bh = lerp(BOOK_HOME[2], BOOK_MID[2], bk);
    // hacker
    const hx = f < rule ? lerp(822, 800, prog(f, ids, Math.max(10, rule - ids))) : lerp(800, 732, prog(f, rule, 12));
    const hb = f >= ids && f < rule + 12 ? -Math.abs(Math.sin(((f - ids) / 11) * Math.PI)) * 5 : 0;
    const hkOp = vis(f, ids, book, 8);
    const sirenOn = (f >= rule + 8 && f < book + 6) || (f >= spk + 6 && f < spk + 30);
    // guests
    const g1 = lerp(830, 640, prog(f, shp + 6, 40, (x) => x)), g2 = lerp(830, 640, prog(f, shp + 24, 40, (x) => x));
    const g3 = lerp(830, 640, prog(f, who, 40, (x) => x));
    const gOp = (a: number) => (f < a ? 0 : Math.min(fadeIn(f, a, 6), 1 - prog(f, a + 34, 6)));
    // «…» bubble
    const bP = prog(f, now, 18), bBack = prog(f, now + 18, 12);
    const bubX = f < now + 18 ? lerp(530, 800, bP) : lerp(800, 700, bBack);
    const bubY = f < now + 18 ? lerp(520, 470, bP) : lerp(470, 500, bBack);
    const bubOp = f < now ? 0 : Math.min(fadeIn(f, now, 5), 1 - prog(f, now + 26, 8));
    // recorder, storage, chart
    const recP = pop(f, vd + 12, 170, 12);
    const fill = prog(f, disk, 20);
    const spike = f < spk ? 0 : Math.min(1.12, pop(f, spk, 200, 10));
    const lineP = prog(f, norm, 14);
    const lit = (i: number, a: number) => pulse(f, a, 1, 20) + (sumW[i] > 0 ? pulse(f, sumW[i], 1, 16) : 0);
    const items: [number, string][] = [[all, 'mail'], [all + 8, 'doc'], [all + 16, 'page']];
    const blink = Math.floor(f / 12) % 2 === 0;
    const chipOp = f < tu ? 1 : f < vd + 12 ? 1 - wallOut : wallIn;
    // 5-tuple fields: [x0, x1, y, colour, marker]
    const F5: [number, number, number, string, string, number][] = [
      [948, 1186, 432, '#CFE1FF', '1', ip], [948, 1186, 522, '#CFE1FF', '2', ip + 4], [1216, 1310, 432, '#FFE9A8', '3', port], [1216, 1256, 522, '#FFE9A8', '4', port + 4],
    ];
    return (
      <>
        {/* the shop and its visitors */}
        <Grp op={shopOp}>
          {f >= shp && <Pic src={K('shop')} x={530} y={850 + 90 * (1 - soft(f, shp, 140))} h={270} bottom />}
          <Svg>
            <Guest x={g1} op={gOp(shp + 6)} b={hop(f, shp + 6 + 12, 12, 4)} />
            <Guest x={g2} op={gOp(shp + 24)} />
            <Guest x={g3} op={gOp(who)} />
            {f >= ids && f < book + 8 && (
              <g opacity={vis(f, ids, book, 8)}>
                {[690, 775].map((px, i) => (
                  <g key={i}>
                    <rect x={px - 5} y={794} width={10} height={56} rx={3} fill="#C8A23A" stroke={NAVY} strokeWidth={3} />
                    <circle cx={px} cy={792} r={8} fill="#E8C558" stroke={NAVY} strokeWidth={3} />
                  </g>
                ))}
                <path d="M 695 802 Q 733 826 770 802" fill="none" stroke={f >= rule && f < rule + 30 && Math.floor(f / 4) % 2 === 0 ? COL.yellow : COL.red} strokeWidth={7} strokeLinecap="round" />
              </g>
            )}
          </Svg>
          {hkOp > 0 && <Pic src={K('hacker')} x={hx} y={850 + hb} h={130} bottom flip op={hkOp} />}
          <Svg op={bubOp}>
            <path d={`M ${bubX - 35} ${bubY - 28} h 70 a 12 12 0 0 1 12 12 v 32 a 12 12 0 0 1 -12 12 h -40 l -14 14 l 2 -14 h -18 a 12 12 0 0 1 -12 -12 v -32 a 12 12 0 0 1 12 -12 z`} fill="#fff" stroke={NAVY} strokeWidth={4} />
            {[-18, 0, 18].map((dx, i) => <circle key={i} cx={bubX + dx} cy={bubY - 4} r={5.5} fill={NAVY} />)}
          </Svg>
          {f >= now + 16 && f < now + 34 && <StampX f={f} at={now + 16} x={836} y={470} size={44} out={now + 28} />}
          {/* contents fly from the shop door into the recorder */}
          {f >= all && (
            <Svg>
              {items.map(([a, n], i) => {
                const t = prog(f, a, 18);
                if (f < a || t >= 1) return null;
                const [x, y] = arcPt(t, 640, 775, 900, 660, 46);
                return n === 'page' ? (
                  <g key={i} transform={`translate(${x} ${y})`}>
                    <rect x={-28} y={-21} width={56} height={42} rx={5} fill="#fff" stroke={NAVY} strokeWidth={3} />
                    <rect x={-28} y={-21} width={56} height={11} rx={4} fill={COL.blue} stroke={NAVY} strokeWidth={3} />
                    <line x1={-18} y1={2} x2={16} y2={2} stroke="#A9B3C7" strokeWidth={3.5} />
                    <line x1={-18} y1={11} x2={6} y2={11} stroke="#A9B3C7" strokeWidth={3.5} />
                  </g>
                ) : null;
              })}
            </Svg>
          )}
          {items.map(([a, n], i) => {
            const t = prog(f, a, 18);
            if (f < a || t >= 1 || n === 'page') return null;
            const [x, y] = arcPt(t, 640, 775, 900, 660, 46);
            return <Ic key={i} n={n} x={x} y={y} s={54} />;
          })}
        </Grp>
        {/* the security wall */}
        <Grp op={wallOp}>
          {CELLS.map((c, i) => {
            const a = four + 4 * i;
            if (f < a) return null;
            const litK = [lit(0, sir), lit(1, book), lit(2, vd + 12), lit(3, cht)][i];
            return <Cell key={i} r={c} op={pop(f, a, 170, 13) > 0 ? clamp01((f - a) / 6) : 0} lit={litK} red={i === 0 && sirenOn ? 0.6 + 0.4 * Math.sin(f * 0.5) : 0} />;
          })}
          {f >= sir && (
            <>
              <Svg>{sirenOn && <Beams x={1042} y={336} f={f} />}</Svg>
              <Pic src={PO('l12_9')} x={1042} y={355} h={150} sc={pop(f, sir)} style={{filter: sirenOn ? glowF(COL.red, 0.7 + 0.3 * Math.sin(f * 0.6)) : 'grayscale(0.85) brightness(1.05)'}} />
            </>
          )}
          {f >= rule + 6 && f < rule + 20 && <Burst f={f} at={rule + 6} x={1042} y={335} r={70} color={COL.red} />}
          {f >= vd + 12 && (
            <>
              <Pic src={L('video_recorder')} x={REC_C[0]} y={REC_C[1] + (f >= disk ? hop(f, disk + 4, 10, 6) : 0)} h={REC_H} sc={recP} />
              <Svg op={clamp01(recP)}>
                {blink && <circle cx={REC_LIGHT[0]} cy={REC_LIGHT[1]} r={11} fill={COL.red} opacity={0.75} />}
                <rect x={1150} y={590} width={28} height={130} rx={8} fill="#fff" stroke={NAVY} strokeWidth={4} />
                <rect x={1154} y={716 - 122 * fill} width={20} height={122 * fill} rx={4} fill={COL.red} />
              </Svg>
            </>
          )}
          {f >= cht && (
            <>
              <Pic src={L('chart_easel')} x={CH_C[0]} y={CH_C[1]} h={CH_H} sc={pop(f, cht)} />
              <Svg>
                {lineP > 0 && <line x1={CH_X0 + 30 * CH_K} y1={CH_Y0 + 113 * CH_K} x2={CH_X0 + (30 + 297 * lineP) * CH_K} y2={CH_Y0 + 113 * CH_K} stroke={COL.green} strokeWidth={4} strokeDasharray="10 7" />}
                {spike > 0 && <rect x={CH_X0 + 222 * CH_K} y={CH_Y0 + 197 * CH_K - 118 * CH_K * spike} width={66 * CH_K} height={118 * CH_K * spike} fill={COL.red} stroke={NAVY} strokeWidth={3.5} />}
              </Svg>
              {f >= spk + 8 && f < spk + 24 && <Burst f={f} at={spk + 8} x={CH_X0 + 255 * CH_K} y={CH_Y0 + 80 * CH_K} r={50} color={COL.red} />}
            </>
          )}
        </Grp>
        {/* the register: at home in c2, or big in the middle for the 5-tuple */}
        {f >= book && <Pic src={L('guest_book')} x={bx} y={by + (f >= who && f < who + 20 ? hop(f, who, 14, 5) : 0)} h={bh} sc={pop(f, book)} style={{filter: glowF(COL.yellow, pulse(f, who + 10, 2, 12) * 0.7)}} />}
        {f >= who && bk < 0.05 && (
          <Svg op={wallOp}>
            <path d={`M 1378 ${330} q 8 -6 14 0 t 14 0 t 14 0`} fill="none" stroke={COL.blue} strokeWidth={3.5} strokeDasharray="60" strokeDashoffset={60 * (1 - prog(f, who + 4, 12))} strokeLinecap="round" />
          </Svg>
        )}
        {/* the 5-tuple envelope */}
        {env > 0 && (
          <>
            <Svg op={env}>
              <path d={qPath([770, 470], [805, 455], [838, 470], prog(f, tu + 10, 10))} fill="none" stroke={NAVY} strokeWidth={5} strokeDasharray="12 9" />
              {f >= tu + 20 && <path d="M 826 460 L 840 470 L 826 481" fill="none" stroke={NAVY} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />}
            </Svg>
            <div style={{position: 'absolute', left: ENV5.x0, top: ENV5.y0, width: ENV5.w, height: ENV5.h, opacity: env, transform: `scale(${pop(f, tu + 6, 170, 13)})`, fontFamily: FONT}}>
              <svg width={ENV5.w} height={ENV5.h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
                <rect x={3} y={9} width={ENV5.w - 6} height={ENV5.h - 6} rx={16} fill="rgba(33,41,63,0.12)" />
                <rect x={3} y={3} width={ENV5.w - 6} height={ENV5.h - 6} rx={16} fill="#FFF4D9" stroke={NAVY} strokeWidth={4} />
                <path d={`M 10 8 L ${ENV5.w / 2} 44 L ${ENV5.w - 10} 8`} fill="none" stroke={NAVY} strokeWidth={3} opacity={0.4} />
                {F5.map(([x0, x1, y, col, , a], i) => (f >= a ? <rect key={i} x={x0 - ENV5.x0 - 6} y={y - ENV5.y0 - 22} width={x1 - x0 + 12} height={44} rx={10} fill={col} opacity={fadeIn(f, a, 6)} /> : null))}
                {f >= pro && <rect x={1350 - ENV5.x0 - 6} y={335 - ENV5.y0 - 6} width={92} height={66} rx={10} fill="#D5F0C8" opacity={fadeIn(f, pro, 6)} />}
                <rect x={1350 - ENV5.x0} y={335 - ENV5.y0} width={80} height={54} rx={6} fill="#fff" stroke={NAVY} strokeWidth={3.5} strokeDasharray="7 4" />
              </svg>
              <div style={{position: 'absolute', left: 1390 - ENV5.x0 - 40, top: 362 - ENV5.y0 - 16, width: 80, textAlign: 'center', ...txS(28, NAVY, 900)}}>TCP</div>
              {[
                ['from', 885, 432], ['to', 885, 522],
              ].map(([t, x, y], i) => <div key={i} style={{position: 'absolute', left: (x as number) - ENV5.x0, top: (y as number) - ENV5.y0 - 15, ...txS(24, GR, 700)}}>{t}</div>)}
              {[
                ['192.168.10.10', 948, 432], [':', 1194, 432], ['51000', 1216, 432], ['209.165.201.1', 948, 522], [':', 1194, 522], ['80', 1216, 522],
              ].map(([t, x, y], i) => <div key={'m' + i} style={{position: 'absolute', left: (x as number) - ENV5.x0, top: (y as number) - ENV5.y0 - 18, ...monoS(30, NAVY, 700)}}>{t}</div>)}
            </div>
            <Svg op={env}>
              {F5.map(([x0, x1, y, , m, a], i) => (f >= a ? (
                <g key={i} transform={`translate(${(x0 + x1) / 2} ${y - 37}) scale(${pop(f, a, 220, 12)})`}>
                  <circle r={15} fill={i < 2 ? COL.blue : COL.yellow} stroke={NAVY} strokeWidth={3} />
                  <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={18} fill={i < 2 ? '#fff' : NAVY}>{m}</text>
                </g>
              ) : null))}
              {f >= pro && (
                <g transform={`translate(1328 362) scale(${pop(f, pro, 220, 12)})`}>
                  <circle r={15} fill={COL.green} stroke={NAVY} strokeWidth={3} />
                  <text x={0} y={6} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={18} fill="#fff">5</text>
                </g>
              )}
            </Svg>
            {f >= pro + 8 && (
              <At x={1150} y={668} op={env * fadeIn(f, pro + 8, 8)}>
                <div style={txS(26)}>+ bytes · duration</div>
                <div style={txS(20, GR, 600)}>сколько данных и как долго</div>
              </At>
            )}
          </>
        )}
        <Chip f={f} a={rule + 6} x={1042} y={494} en="Alert data" ru="тревоги IDS и IPS" g={lit(0, -999)} op={chipOp} />
        <Chip f={f} a={who + 8} x={1388} y={494} en="Session data" ru="кто с кем и сколько" g={lit(1, -999)} op={chipOp} />
        <Chip f={f} a={disk + 10} x={1042} y={804} en="Full packet capture" ru="всё содержимое" size={26} g={lit(2, -999)} />
        <Chip f={f} a={spk + 10} x={1388} y={804} en="Statistical data" ru="норма и скачки" g={lit(3, -999)} />
        <TC f={f} a={four} out={sir - 6} term="Network security data" def="Four main types: alert, session, full packet capture, statistical." hl={['alert', 'session', 'full packet capture', 'statistical']} ru="четыре вида данных о трафике" />
        <TC f={f} a={sir} out={book - 6} term="Alert data" def="Messages from an IDS or IPS when traffic violates a rule or matches a known exploit." hl={['IDS or IPS', 'violates a rule']} ru="тревога: нарушено правило или узнана атака" />
        <TC f={f} a={book} out={tu - 6} term="Session data" def="A record of a conversation between two endpoints: who, how much data, how long." hl={['conversation', 'how much data, how long']} ru="кто с кем, сколько и как долго — без содержания" />
        <TC f={f} a={tu} out={vd - 6} term="5-tuple" def="Source IP, destination IP, source port, destination port, protocol." hl={['Source IP, destination IP', 'source port, destination port', 'protocol']} ru="два адреса, два порта и протокол" />
        <TC f={f} a={vd} out={cht - 6} term="Full packet capture" def="The actual contents: email text, web pages, files. Needs the most storage." hl={['actual contents', 'most storage']} ru="полная запись: сами письма, страницы, файлы (tcpdump, Wireshark)" />
      </>
    );
  },
  bot: (f) => {
    const four = C('b07.four'), sir = C('b08.siren'), rule = C('b08.rule'), book = C('b09.book'), tu = C('b10.tuple'), ip = C('b10.ip'), port = C('b10.port'), pro = C('b10.proto'), vd = C('b11.video'), disk = C('b11.disk'), cht = C('b12.chart'), sum = C('s02.sum');
    return B({
      pose: ps(f, [[0, 'explain'], [four, 'point'], [sir, 'point'], [rule, 'explain'], [book, 'point'], [tu, 'explain'], [ip, 'point'], [vd, 'point'], [disk, 'explain'], [cht, 'point'], [sum, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [rule, 'surprised'], [book, 'neutral'], [disk, 'surprised'], [cht, 'neutral'], [sum, 'happy']]),
      gaze: gz(f, [[0, [530, 700]], [four, [1215, 550]], [sir, [1042, 360]], [rule, [740, 760]], [book, [1388, 360]], [tu, [1150, 470]], [ip, [1067, 440]], [port, [1263, 440]], [pro, [1390, 362]], [vd, [1010, 652]], [cht, [1388, 660]], [sum, STU_EYE()]]),
    });
  },
  stu: (f) => {
    const rule = C('b08.rule'), who = C('b09.who'), tu = C('b10.tuple'), pro = C('b10.proto'), disk = C('b11.disk'), norm = C('b12.norm'), sum = C('s02.sum');
    return S({
      pose: ps(f, [[0, 'idle'], [who, 'think'], [tu, 'hand'], [pro, 'thumb'], [disk, 'idle'], [norm, 'think'], [sum, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [rule, 'surprised'], [who, 'think'], [pro, 'happy'], [disk, 'surprised'], [norm, 'think'], [sum, 'happy']]),
      gaze: gz(f, [[0, [530, 700]], [rule, [1042, 360]], [who, [1388, 360]], [tu, [1150, 470]], [disk, [1160, 650]], [norm, [1388, 660]], [sum, BOT_EYE()]]),
      jump: hop(f, sum + 4, 14, 26),
    });
  },
};

/* ==== scenes 4-12 follow ==== */

/* ------------------------------------------------------------------ more shared helpers */
const hr = (i: number) => {
  const s = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
  return s - Math.floor(s);
};
/** app / browser window with a readable title bar (26 px) */
function AppWin({x, y, w, h, title, bar = COL.blue, sc = 1, op = 1, mono = false, children}: {x: number; y: number; w: number; h: number; title?: string; bar?: string; sc?: number; op?: number; mono?: boolean; children?: React.ReactNode}) {
  if (op <= 0 || sc <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: op, transform: `scale(${sc})`, background: '#fff', border: `5px solid ${NAVY}`, borderRadius: 20, boxSizing: 'border-box', overflow: 'hidden', boxShadow: '0 8px 0 rgba(33,41,63,0.10)'}}>
      <div style={{height: 50, background: bar, borderBottom: `4px solid ${NAVY}`, display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px'}}>
        {[0, 1, 2].map((i) => <div key={i} style={{width: 13, height: 13, borderRadius: 7, background: '#fff', border: `2px solid ${NAVY}`, flex: 'none'}} />)}
        {title && <div style={{marginLeft: 10, flex: 1, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 10, padding: '0 12px', ...(mono ? monoS(24) : txS(26, NAVY, 800))}}>{title}</div>}
      </div>
      <div style={{position: 'absolute', left: 0, top: 50, right: 0, bottom: 0}}>{children}</div>
    </div>
  );
}
/** guard hut (svg) standing on y = by, centred at x */
const Hut: React.FC<{x: number; by: number; w?: number; h?: number; op?: number}> = ({x, by, w = 120, h = 160, op = 1}) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <rect x={x - w / 2} y={by - h} width={w} height={h} fill="#EAD7B5" stroke={NAVY} strokeWidth={4} />
      <path d={`M ${x - w / 2 - 12} ${by - h + 4} L ${x} ${by - h - 40} L ${x + w / 2 + 12} ${by - h + 4} Z`} fill="#D9755F" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
      <rect x={x - 34} y={by - h + 26} width={68} height={48} rx={6} fill="#BFE0FF" stroke={NAVY} strokeWidth={4} />
      <rect x={x - 16} y={by - 58} width={32} height={58} fill="#B07A48" stroke={NAVY} strokeWidth={3.5} />
    </g>
  );

/* ================================================================== 4 · sources */
const COUR_H = 230, COUR_W = wOf(L('courier_proxy'), COUR_H), COUR_X = 1045;
const NOTEPAD: P2 = [COUR_X - COUR_W / 2 + 0.8 * COUR_W, 620 + 0.36 * COUR_H];
const SWIRL: P2 = [1000, 318];
const sources: SceneDef = {
  id: 'sources',
  tint: ['#EEF4F8', '#D2E3EE'],
  Stage: ({f}) => {
    const rt = C('b13.router'), px = C('b13.proxy'), pl = C('b13.plog'), sv = C('b14.servers'), hd = C('b14.hids');
    const rp = pop(f, rt, 170, 12);
    const cr = soft(f, px, 150);
    const e1 = prog(f, px + 10, 24), e2 = prog(f, px + 36, 24);
    const [ex, ey] = f < px + 36 ? qPt(e1, [985, 760], [850, 300], [612, 372]) : qPt(e2, [612, 372], [850, 300], [985, 760]);
    const eOn = f >= px + 10 && f < px + 60;
    const sites = [pl + 4, pl + 16, pl + 28];
    const wig = f >= pl && f < pl + 52 ? Math.sin((f - pl) * 1.1) * 3 : 0;
    const hg = pulse(f, hd, 3, 12);
    const SRC: [P2, P2][] = [[[545, 600], [700, 380]], [[NOTEPAD[0], NOTEPAD[1] - 12], [1060, 480]], [[1352, 300], [1180, 215]], [[1108, 342], [1060, 330]]];
    const slips: React.ReactNode[] = [];
    if (f >= hd) {
      for (let j = 0; j < 4; j++) for (let s = 0; s < 4; s++) {
        const a = hd + 4 + 9 * j + 2 * s;
        if (f < a) continue;
        const i = j * 4 + s;
        const t = prog(f, a, 22);
        let x: number, y: number;
        if (t < 1) [x, y] = qPt(t, SRC[s][0], SRC[s][1], SWIRL);
        else {
          const ang = hr(i) * 6.28 + (f - a - 22) * 0.09;
          const rr = 26 + (i % 4) * 11;
          x = SWIRL[0] + Math.cos(ang) * rr * 1.3; y = SWIRL[1] + Math.sin(ang) * rr * 0.6;
        }
        slips.push(<Slip key={i} x={x} y={y} rot={(f - a) * 4 + i * 30} kind={i} op={fadeIn(f, a, 4)} />);
      }
    }
    return (
      <>
        {f >= rt && (
          <>
            <Svg op={fadeIn(f, rt, 8)}>
              <line x1={700} y1={270} x2={700} y2={750} stroke={NAVY} strokeWidth={4} strokeDasharray="14 12" opacity={0.4} />
              <g transform={`translate(520 620) scale(${rp})`}>
                <rect x={-85} y={-55} width={170} height={110} rx={12} fill="#fff" stroke={NAVY} strokeWidth={4} />
                <rect x={-85} y={-55} width={170} height={20} rx={10} fill="#F6D58A" stroke={NAVY} strokeWidth={4} />
              </g>
              {[0, 1, 2].map((i) => {
                const k = prog(f, rt + 10 + 8 * i, 8);
                if (k <= 0) return null;
                const y = 598 + i * 26;
                return (
                  <g key={i} opacity={k}>
                    <MiniPC x={462} y={y} w={20} h={14} />
                    <path d={`M 476 ${y} L 492 ${y}`} stroke={NAVY} strokeWidth={3} />
                    <path d={`M 487 ${y - 4} L 493 ${y} L 487 ${y + 4}`} fill="none" stroke={NAVY} strokeWidth={3} />
                    <MiniPC x={508} y={y} w={20} h={14} scr="#FFD27A" />
                    <rect x={526} y={y - 5} width={(30 + 20 * ((i + 1) % 3)) * k} height={10} rx={5} fill={COL.teal} />
                  </g>
                );
              })}
            </Svg>
            <Ic n="cloud" x={520} y={360} s={170} sc={rp} />
            <At x={520} y={478} op={fadeIn(f, rt + 4, 8)}><div style={txS(26)}>Internet</div><div style={txS(20, GR, 600)}>интернет</div></At>
            <Ic n="routerRed" x={700} y={660} s={150} sc={pop(f, rt + 4)} />
          </>
        )}
        {f >= px && <Pic src={L('courier_proxy')} x={COUR_X} y={850 + 90 * (1 - cr)} h={COUR_H} bottom flip op={fadeIn(f, px, 8)} rot={wig} />}
        {eOn && (
          <Env x={ex} y={ey} w={62} h={42} col="#FFE7B0">
            {f >= px + 36 && <div style={{width: 18, height: 14, background: '#C98B55', border: `2px solid ${NAVY}`, borderRadius: 3, marginTop: 10}} />}
          </Env>
        )}
        {sites.map((a, i) => {
          const t = prog(f, a, 20);
          if (f < a || t >= 1) return null;
          const [x, y] = qPt(t, [560, 385], [850, 330], NOTEPAD);
          const sc = 1 - 0.5 * clamp01((t - 0.75) / 0.25);
          if (i === 0) return <Pic key={i} src={K('donut')} x={x} y={y} h={40} sc={sc} />;
          if (i === 2) return <Ic key={i} n="building" x={x} y={y} s={44} sc={sc} />;
          return (
            <Svg key={i}>
              <g transform={`translate(${x} ${y}) scale(${sc})`}>
                <path d="M -16 -6 L -14 -22 L -4 -12 L 4 -12 L 14 -22 L 16 -6 Q 18 14 0 16 Q -18 14 -16 -6 Z" fill="#F2A65A" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
                <circle cx={-6} cy={-2} r={2.4} fill={NAVY} />
                <circle cx={6} cy={-2} r={2.4} fill={NAVY} />
              </g>
            </Svg>
          );
        })}
        {f >= pl && (
          <Svg>
            {[0, 1, 2].map((i) => (f >= sites[i] + 20 ? <circle key={i} cx={NOTEPAD[0] - 8 + i * 8} cy={NOTEPAD[1] - 30} r={4} fill={COL.green} stroke={NAVY} strokeWidth={2} opacity={fadeIn(f, sites[i] + 20, 4)} /> : null))}
          </Svg>
        )}
        {f >= sv && (
          <>
            <Pic src={PO('l13_3')} x={1420} y={355} h={170} sc={pop(f, sv)} />
            <Mon x={1180} y={360} w={120} h={84} sc={pop(f, sv + 6)}>
              <div style={{position: 'absolute', left: 10, top: 12}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 62 - i * 12, height: 8, borderRadius: 4, background: '#9FB2D6', marginTop: i ? 9 : 0}} />)}</div>
            </Mon>
            {f >= sv + 10 && (
              <Grp filter={glowF(COL.green, hg)}>
                <Ic n="shield" x={1222} y={336} s={42} sc={pop(f, sv + 10)} />
              </Grp>
            )}
          </>
        )}
        <Svg>{slips}</Svg>
        <Chip f={f} a={rt + 16} x={700} y={800} en="NetFlow" ru="журнал разговоров роутера" out={sv} />
        <Chip f={f} a={px + 20} x={1365} y={700} en="Web proxy" ru="ходит в интернет за сотрудников" />
        <Chip f={f} a={hd + 2} x={1340} y={510} en="Server and HIDS logs" ru="журналы серверов и компьютеров" />
        <TC f={f} a={rt} out={px - 6} term="NetFlow" def="Statistics on packet flows through a router: who, to whom, how much. No contents." hl={['packet flows', 'No contents']} ru="журнал разговоров роутера, без содержания" />
        <TC f={f} a={px} out={sv - 6} term="Proxy server" def="Makes web and DNS requests on behalf of clients and logs every request." hl={['on behalf of clients', 'logs every request']} ru="посредник: ходит за сотрудников и всё записывает" />
        <TC f={f} a={sv} term="Server and host logs" def="Servers keep access and error logs; HIDS (OSSEC) sends host logs to a central server." hl={['access and error logs', 'HIDS']} ru="журналы серверов и компьютеров идут в центр" />
      </>
    );
  },
  bot: (f) => {
    const rt = C('b13.router'), px = C('b13.proxy'), pl = C('b13.plog'), sv = C('b14.servers'), hd = C('b14.hids');
    return B({
      pose: ps(f, [[0, 'explain'], [rt + 24, 'point'], [px, 'point'], [pl, 'explain'], [sv, 'point'], [hd, 'explain']]),
      emo: em(f, [[0, 'neutral'], [hd, 'happy']]),
      gaze: gz(f, [[0, [700, 660]], [rt + 24, [520, 620]], [px, [1045, 700]], [pl, NOTEPAD], [sv, [1420, 355]], [hd, SWIRL]]),
    });
  },
  stu: (f) => {
    const rt = C('b13.router'), pl = C('b13.plog'), sv = C('b14.servers'), hd = C('b14.hids');
    return S({
      pose: ps(f, [[0, 'idle'], [rt, 'think'], [pl, 'thumb'], [sv, 'idle']]),
      emo: em(f, [[0, 'neutral'], [pl, 'happy'], [sv, 'neutral'], [hd, 'surprised']]),
      gaze: gz(f, [[0, [700, 660]], [pl, NOTEPAD], [sv, [1420, 355]], [hd, SWIRL]]),
    });
  },
};

/* ================================================================== 5 · siem */
const MAC_H = 320, MAC_W = wOf(L('siem_machine'), MAC_H), MAC_X = 1000;
const MAC_L = MAC_X - MAC_W / 2, MAC_T = 850 - MAC_H;
const FUNNEL: P2 = [MAC_L + 0.175 * MAC_W, MAC_T + 0.05 * MAC_H];
const CHUTE: P2 = [MAC_L + 0.93 * MAC_W, MAC_T + 0.6 * MAC_H];
const WIN_C: P2 = [MAC_L + 0.36 * MAC_W, MAC_T + 0.62 * MAC_H];
const ARM_H = 250, ARM_W = wOf(L('robot_arm'), ARM_H), ARM_X = 1415;
const GRIP: P2 = [ARM_X - ARM_W / 2 + 0.168 * ARM_W, 600 + 0.746 * ARM_H];
/** a raw log strip (four shapes = four formats) */
const RawStrip: React.FC<{x: number; y: number; k: number; rot?: number; sc?: number; op?: number}> = ({x, y, k, rot = 0, sc = 1, op = 1}) =>
  op <= 0 || sc <= 0.01 ? null : (
    <g opacity={op} transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
      <rect x={-35} y={-8} width={70} height={16} rx={k === 3 ? 8 : 3} fill="#fff" stroke={NAVY} strokeWidth={2.5} />
      {k === 0 && <path d="M -28 0 q 7 -6 14 0 t 14 0 t 14 0 t 14 0" fill="none" stroke={COL.blue} strokeWidth={3} />}
      {k === 1 && <path d="M -28 3 l 7 -6 l 7 6 l 7 -6 l 7 6 l 7 -6 l 7 6 l 7 -6" fill="none" stroke={COL.coral} strokeWidth={3} />}
      {k === 2 && [-24, -14, -4, 6, 16, 26].map((dx, i) => <circle key={i} cx={dx} cy={0} r={2.6} fill={COL.green} />)}
      {k === 3 && [-22, -8, 6, 20].map((dx, i) => <rect key={i} x={dx} y={-5} width={6} height={10} fill={COL.purple} />)}
    </g>
  );
/** a neat (normalised) strip: time | device | event; icon 1 = key, 2 = door in, 3 = database out */
const NeatStrip: React.FC<{x: number; y: number; icon?: number; sc?: number; op?: number; rot?: number}> = ({x, y, icon = 0, sc = 1, op = 1, rot = 0}) =>
  op <= 0 || sc <= 0.01 ? null : (
    <g opacity={op} transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
      <rect x={-60} y={-20} width={120} height={40} rx={7} fill="#fff" stroke={NAVY} strokeWidth={3} />
      <rect x={-54} y={-12} width={28} height={24} rx={4} fill="#CFE1FF" />
      <rect x={-21} y={-12} width={28} height={24} rx={4} fill="#D5F0C8" />
      <rect x={12} y={-12} width={42} height={24} rx={4} fill="#FFE9A8" />
      <circle cx={-40} cy={0} r={6} fill="none" stroke={NAVY} strokeWidth={2} />
      <path d="M -40 0 L -40 -4 M -40 0 L -37 2" stroke={NAVY} strokeWidth={1.6} />
      <rect x={-13} y={-6} width={12} height={10} rx={2} fill="none" stroke={NAVY} strokeWidth={2} />
      {icon === 1 && <g stroke={NAVY} strokeWidth={2.4} fill="none"><circle cx={22} cy={0} r={5} /><path d="M 27 0 L 48 0 M 42 0 L 42 5 M 47 0 L 47 5" /></g>}
      {icon === 2 && <g stroke={NAVY} strokeWidth={2.4} fill="none"><rect x={18} y={-9} width={11} height={18} /><path d="M 50 0 L 33 0 M 38 -5 L 33 0 L 38 5" stroke={COL.green} strokeWidth={3} /></g>}
      {icon === 3 && <g stroke={NAVY} strokeWidth={2.4}><ellipse cx={24} cy={-6} rx={8} ry={3} fill="#9FB2D6" /><path d="M 16 -6 L 16 6 Q 24 10 32 6 L 32 -6" fill="#9FB2D6" /><path d="M 35 0 L 50 0 M 45 -5 L 50 0 L 45 5" stroke={COL.red} strokeWidth={3} fill="none" /></g>}
      {icon === 0 && <path d="M 18 0 L 48 0" stroke="#C9A64A" strokeWidth={4} strokeLinecap="round" />}
    </g>
  );
const PILE = Array.from({length: 30}, (_, i) => ({x: 425 + hr(i) * 270, d: hr(i + 50), k: i % 4, r: (hr(i + 90) - 0.5) * 40}));
const siem: SceneDef = {
  id: 'siem',
  tint: ['#F4F0FB', '#DED4F2'],
  Stage: ({f}) => {
    const fl = C('b15.flood'), ey = C('b15.eyes'), sm = C('b16.siem'), nm = C('b16.norm'), co = C('b17.corr'), ex = C('b17.ex'), one = C('b17.one'), ag = C('b18.agg'), as = C('s03.ask'), so = C('b19.soar'), bl = C('b19.block');
    const H = 120 * prog(f, fl, 30);
    const mound = (x: number) => Math.max(0, H * (1 - ((x - 560) / 150) ** 2));
    const sink = 20 * soft(f, ey, 120);
    const headShake = f >= ey && f < ey + 44 ? Math.sin((f - ey) / 3) * 5 : 0;
    const count = Math.round(1000000 * prog(f, fl + 4, 40));
    const cnt = count.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    const mc = soft(f, sm, 150);
    const work = f >= nm && f < as;
    const mShake = work ? Math.sin(f * 1.7) * 1.5 : 0;
    // falling strips (only while the flood goes on)
    const falling: React.ReactNode[] = [];
    for (let s = fl, i = 0; s < Math.min(f + 1, sm); s += 3, i++) {
      const t = (f - s) / 16;
      if (t < 0 || t > 1) continue;
      const x = 430 + hr(i + 7) * 260;
      falling.push(<RawStrip key={i} x={x} y={lerp(350, 850 - mound(x) - 6, t * t)} k={i % 4} rot={(hr(i) - 0.5) * 120 * t} />);
    }
    // strips into the funnel
    const flow: React.ReactNode[] = [];
    if (f >= nm) for (let s = nm, i = 0; s <= Math.min(f, as - 20); s += 6, i++) {
      const t = (f - s) / 20;
      if (t < 0 || t > 1) continue;
      const [x, y] = qPt(t, [680, 800], [760, 470], FUNNEL);
      flow.push(<RawStrip key={i} x={x} y={y} k={i % 4} rot={-30 + 60 * t} sc={t > 0.8 ? 1 - (t - 0.8) * 4 : 1} />);
    }
    const outs = [nm + 24, nm + 36, nm + 48].map((a, i) => {
      const t = prog(f, a, 16);
      if (f < a || f > a + 24) return null;
      return <NeatStrip key={i} x={lerp(CHUTE[0], CHUTE[0] + 80, t)} y={CHUTE[1] + 8 * t} op={1 - prog(f, a + 16, 8)} sc={0.6 + 0.4 * Math.min(1, t * 3)} />;
    });
    const bundleOut = outF(f, as, 10);
    const stack = [0, 1, 2].map((k) => {
      const a = co + 6 * k;
      if (f < a) return null;
      const t = prog(f, a, 18);
      const [x, y] = arcPt(t, CHUTE[0] + 20, CHUTE[1], 1400, 330 + 50 * k, 70);
      return <NeatStrip key={k} x={x} y={y} icon={k + 1} sc={0.6 + 0.4 * t} />;
    });
    const rib = prog(f, ex, 12);
    const tagSw = f >= one ? -55 * Math.cos((f - one) / 3.2) * Math.exp(-(f - one) / 14) : -90;
    // press
    const pr = pop(f, ag, 170, 12);
    const slam = prog(f, ag + 40, 6, (x) => x * x);
    const lift = prog(f, ag + 52, 12);
    const plateTop = f < ag + 40 ? 616 : f < ag + 52 ? lerp(616, 754, slam) : lerp(754, 640, lift);
    const nDrop = Math.max(0, Math.min(30, f - ag - 6));
    const stackTop = 826 - nDrop * 4.4;
    const squash = f >= ag + 40 ? Math.min(1, Math.max(0, (826 - (plateTop + 24)) / (826 - stackTop))) : 1;
    const card = f >= ag + 46;
    // SOAR
    const arm = soft(f, so, 150);
    const press = f >= bl && f < bl + 14 ? Math.sin(((f - bl) / 14) * Math.PI) : 0;
    const proud = f >= bl + 22 && f < bl + 60 ? Math.sin((f - bl) / 3) * 3 : 0;
    const envX = f < as ? 1480 : lerp(1480, 1400, prog(f, as, 40));
    const envY = (f < as ? 300 : lerp(300, 360, prog(f, as, 40))) + (f >= bl + 14 ? 60 * prog(f, bl + 14, 12) : 0) + osc(f, 1.2, 4);
    const envOp = f < as ? 0 : Math.min(fadeIn(f, as, 8), 1 - prog(f, bl + 18, 8));
    return (
      <>
        {f >= fl && (
          <At x={560} y={302} op={outF(f, sm, 10)}>
            <div style={{...monoS(32, NAVY, 800)}}>{cnt}</div>
            <div style={txS(26)}>events a day <span style={txS(20, GR, 600)}>· событий в день</span></div>
          </At>
        )}
        {f >= fl && <Pic src={K('max')} x={600 + headShake * 0.3} y={850 + sink} h={230} bottom rot={headShake} />}
        <Svg>
          {H > 2 && (
            <g>
              <path d={`M 405 850 ${Array.from({length: 31}, (_, i) => { const x = 410 + i * 10; return `L ${x} ${(850 - mound(x)).toFixed(1)}`; }).join(' ')} L 715 850 Z`} fill="#F5F1E6" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
              {PILE.map((p, i) => {
                const m = mound(p.x);
                if (m < 16) return null;
                return <RawStrip key={i} x={p.x} y={850 - 8 - p.d * (m - 16)} k={p.k} rot={p.r} />;
              })}
            </g>
          )}
          {falling}
          {f >= ey + 4 && f < sm + 30 && (
            <g opacity={outF(f, sm + 20, 10)}>
              <RawStrip x={578} y={630 + sink} k={0} rot={-18} sc={0.8} />
              <RawStrip x={606} y={619 + sink} k={1} rot={8} sc={0.8} />
              <RawStrip x={632} y={634 + sink} k={2} rot={26} sc={0.8} />
              <path d={`M 668 ${652 + sink + 10 * prog(f, ey + 10, 20)} q -7 12 0 16 q 7 -4 0 -16 z`} fill="#8CC8FF" stroke={NAVY} strokeWidth={2.5} />
            </g>
          )}
          {flow}
        </Svg>
        {f >= sm && (
          <>
            <Pic src={L('siem_machine')} x={MAC_X + mShake} y={850 + 120 * (1 - mc)} h={MAC_H} bottom op={fadeIn(f, sm, 8)} />
            {work && (
              <Svg>
                <circle cx={WIN_C[0]} cy={WIN_C[1]} r={66} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray="12 16" strokeDashoffset={-f * 3} opacity={0.75} />
              </Svg>
            )}
          </>
        )}
        <Svg>{outs}</Svg>
        {bundleOut > 0 && (
          <Svg op={bundleOut}>
            {stack}
            {rib > 0 && (
              <g>
                <rect x={1393} y={306} width={14} height={152 * rib} fill={COL.red} stroke={NAVY} strokeWidth={2.5} />
                {rib >= 1 && (
                  <g>
                    <path d="M 1400 306 Q 1372 280 1366 300 Q 1372 316 1400 306 Q 1428 280 1434 300 Q 1428 316 1400 306 Z" fill={COL.red} stroke={NAVY} strokeWidth={3} />
                    <circle cx={1400} cy={306} r={6} fill={COL.red} stroke={NAVY} strokeWidth={2.5} />
                  </g>
                )}
              </g>
            )}
            {f >= one && (
              <g transform={`rotate(${tagSw} 1400 458)`}>
                <line x1={1400} y1={458} x2={1400} y2={490} stroke={NAVY} strokeWidth={3} />
              </g>
            )}
          </Svg>
        )}
        {f >= one && bundleOut > 0 && (
          <div style={{position: 'absolute', left: 1300, top: 490, width: 200, height: 60, opacity: bundleOut, transform: `rotate(${tagSw}deg)`, transformOrigin: '100px -32px', background: '#FFE3E1', border: `3px solid ${COL.red}`, borderRadius: 12, boxSizing: 'border-box', textAlign: 'center', paddingTop: 2}}>
            <div style={txS(26, COL.red, 900)}>1 attack</div>
            <div style={txS(20, GR, 600)}>одна атака</div>
          </div>
        )}
        {f >= one + 2 && f < one + 18 && <Burst f={f} at={one + 2} x={1400} y={520} r={60} color={COL.red} />}
        {f >= ag && bundleOut > 0 && (
          <Svg op={bundleOut}>
            <g transform={`translate(1400 850) scale(${pr}) translate(-1400 -850)`}>
              <rect x={1322} y={834} width={156} height={16} rx={4} fill="#8A94AD" stroke={NAVY} strokeWidth={4} />
              <rect x={1330} y={600} width={18} height={236} fill="#B6BFD3" stroke={NAVY} strokeWidth={4} />
              <rect x={1452} y={600} width={18} height={236} fill="#B6BFD3" stroke={NAVY} strokeWidth={4} />
              <rect x={1322} y={588} width={156} height={18} rx={4} fill="#8A94AD" stroke={NAVY} strokeWidth={4} />
              <rect x={1394} y={604} width={12} height={plateTop - 604} fill="#D5DCE8" stroke={NAVY} strokeWidth={3} />
              <rect x={1352} y={plateTop} width={96} height={24} rx={4} fill={COL.yellow} stroke={NAVY} strokeWidth={4} />
              {!card && Array.from({length: nDrop}, (_, i) => {
                const a = ag + 6 + i;
                const y0 = 826 - i * 4.4;
                const y = lerp(620, y0, prog(f, a, 6, (x) => x * x));
                const yy = f >= ag + 40 ? 826 - (826 - y0) * squash : y;
                return <rect key={i} x={1354} y={yy - 2} width={92} height={3.4} fill={['#9FB2D6', '#B9C6E0'][i % 2]} />;
              })}
            </g>
            {card && <g transform={`translate(1400 805) scale(${pop(f, ag + 46, 220, 12)})`}><rect x={-50} y={-24} width={100} height={48} rx={8} fill="#fff" stroke={NAVY} strokeWidth={4} /></g>}
            {f >= ag + 46 && f < ag + 70 && <Puff x={1318} y={822} r={16 * prog(f, ag + 46, 8)} col="#E9ECF3" op={1 - prog(f, ag + 58, 10)} />}
            {f >= ag + 46 && f < ag + 70 && <Puff x={1482} y={822} r={16 * prog(f, ag + 46, 8)} col="#E9ECF3" op={1 - prog(f, ag + 58, 10)} />}
          </Svg>
        )}
        {card && bundleOut > 0 && <At x={1400} y={805} op={bundleOut * fadeIn(f, ag + 48, 4)}><div style={txS(28, NAVY, 900)}>×1000</div></At>}
        {f >= so && (
          <>
            <Pic src={L('red_button')} x={GRIP[0]} y={850} h={52 * (1 - 0.16 * Math.min(1, press * 1.4))} bottom sc={pop(f, so + 6)} style={{filter: glowF(COL.red, press)}} />
            <Pic src={L('robot_arm')} x={ARM_X} y={850 + 110 * (1 - arm)} h={ARM_H} bottom op={fadeIn(f, so, 8)} rot={-9 * press + proud} />
          </>
        )}
        {envOp > 0 && <Packet x={envX} y={envY} bad s={2.2} op={envOp} />}
        {f >= bl + 8 && f < bl + 40 && (
          <Grp op={outF(f, bl + 30, 8)}>
            <NoSign f={f} at={bl + 8} x={1400} y={360 + 60 * prog(f, bl + 14, 12)} size={110} />
          </Grp>
        )}
        <TC f={f} a={sm} out={so - 6} term="SIEM" def="Security Information and Event Management: collection, normalization, correlation, aggregation, reporting, compliance." hl={[['collection', sm + 12], ['normalization', nm], ['correlation', co], ['aggregation', ag]]} ru="SEM + SIM: собирает журналы всей сети и находит в них атаки" />
        <TC f={f} a={so} term="SOAR" def="Security Orchestration, Automation and Response: responds to low-level events without human intervention." hl={['without human intervention']} ru="простые случаи решает сам, без человека" />
      </>
    );
  },
  bot: (f) => {
    const fl = C('b15.flood'), ey = C('b15.eyes'), sm = C('b16.siem'), nm = C('b16.norm'), co = C('b17.corr'), one = C('b17.one'), ag = C('b18.agg'), s03 = LS('s03'), so = C('b19.soar'), bl = C('b19.block');
    return B({
      pose: ps(f, [[0, 'explain'], [ey, 'think'], [sm, 'point'], [nm, 'explain'], [co, 'point'], [one, 'cheer'], [ag, 'point'], [s03, 'idle'], [so, 'point'], [bl, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [ey, 'worried'], [sm, 'neutral'], [one, 'happy'], [ag, 'neutral'], [bl, 'happy']]),
      gaze: gz(f, [[fl, [560, 760]], [sm, [1000, 690]], [co, [1400, 380]], [ag, [1400, 720]], [s03, STU_EYE()], [so, [1415, 700]], [bl, [1400, 380]]]),
    });
  },
  stu: (f) => {
    const fl = C('b15.flood'), ey = C('b15.eyes'), nm = C('b16.norm'), one = C('b17.one'), as = C('s03.ask'), bl = C('b19.block');
    return S({
      pose: ps(f, [[0, 'idle'], [ey, 'panic'], [nm, 'think'], [one, 'thumb'], [as, 'hand'], [bl, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [fl, 'surprised'], [nm, 'think'], [one, 'happy'], [as, 'think'], [bl, 'happy']]),
      gaze: gz(f, [[0, [560, 600]], [nm, [1000, 690]], [one, [1400, 400]], [as, BOT_EYE()], [bl, [1400, 380]]]),
      jump: hop(f, bl + 10, 14, 24),
    });
  },
};

/* ================================================================== 6 · onion */
const TB_H = 200, PIG_H = 160, PIG_W = wOf(L('snort_pig'), PIG_H);
const CLIPS = [950, 1050, 1150, 1250, 1350];
const TIMES = ['09:05', '09:04', '09:03', '09:02', '09:01'];
/** an alert ticket hanging from a clip at (x, 330) */
const Ticket: React.FC<{x: number; y?: number; time: string; red?: boolean; rot?: number; sc?: number; op?: number}> = ({x, y = 395, time, red, rot = 0, sc = 1, op = 1}) =>
  op <= 0 || sc <= 0.01 ? null : (
    <div style={{position: 'absolute', left: x - 38, top: y - 50, width: 76, height: 100, opacity: op, transform: `rotate(${rot}deg) scale(${sc})`, transformOrigin: '50% 0%', background: red ? '#FFE3E1' : '#fff', border: `3px solid ${red ? COL.red : NAVY}`, borderRadius: 8, boxSizing: 'border-box', boxShadow: '0 4px 0 rgba(33,41,63,0.10)', textAlign: 'center', paddingTop: 10}}>
      <div style={{width: 16, height: 16, borderRadius: 8, margin: '0 auto', background: red ? COL.red : COL.yellow, border: `2.5px solid ${NAVY}`}} />
      <div style={{...monoS(22, NAVY, 800), marginTop: 8}}>{time}</div>
      <div style={{height: 6, width: 46, margin: '8px auto 0', borderRadius: 3, background: '#C9D2E3'}} />
    </div>
  );
const RULE_HL: [number, number][] = [[453.5, 531.8], [547.4, 578.7], [594.4, 703.9], [719.6, 750.9], [766.5, 876]];
const onion: SceneDef = {
  id: 'onion',
  tint: ['#F2F8F3', '#D5EBDB'],
  Stage: ({f}) => {
    const bx = C('b20.box'), sn = C('b21.snort'), al = C('b21.alarm'), sg = C('b22.sguil'), stt = C('b22.start'), kb = C('b23.kib'), zk = C('b23.zeek'), ws = C('b23.ws'), as = C('s04.ask'), hd = C('b24.head'), op2 = C('b24.opt');
    const p1 = outF(f, kb, 10);
    const tools = outF(f, as, 10);
    const drop = f < bx ? 0 : pop(f, bx, 190, 10);
    const tbY = 850 - 100 * (1 - drop);
    // pig: hops out of the box, sniffs; later waddles to the centre
    const hopT = prog(f, sn, 16);
    const [pgx, pgy] = arcPt(hopT, 960, 820, 545, 850, 110);
    const sniff = f >= sn + 16 && f < kb ? Math.sin(f / 4) * 3 : 0;
    const snortK = pulse(f, al + 4, 2, 8);
    const pig2 = prog(f, as + 12, 30, (x) => x);
    // envelope stream above the pig
    const stream: React.ReactNode[] = [];
    if (f >= sn + 16 && f < kb + 10) {
      for (let s = sn + 16, i = 0; s <= Math.min(f, al - 26); s += 18, i++) {
        const t = (f - s) / 50;
        if (t < 0 || t > 1) continue;
        stream.push(<Env key={i} x={lerp(395, 790, t)} y={540 + Math.sin(i * 1.7) * 6} w={50} h={34} op={Math.min(1, (1 - t) * 6, t * 8)} />);
      }
    }
    const redT = prog(f, al - 26, 26, (x) => 1 - (1 - x) * (1 - x));
    const redX = lerp(395, 545, redT) + (f >= al && f < al + 30 ? Math.sin(f * 2.4) * 5 : 0);
    // the «!» becomes a ticket
    const fly = prog(f, sg + 6, 18);
    const [tkx, tky] = arcPt(fly, 560, 632, CLIPS[0], 395, 120);
    const slide = prog(f, sg + 14, 12);
    const take = prog(f, stt + 6, 16);
    const adv = prog(f, stt + 26, 12);
    const ticketsOn = f >= sg;
    // tools fly out of the box
    const tool = (a: number, x: number, y: number) => {
      const t = prog(f, a, 16);
      return {xy: arcPt(t, 960, 700, x, y, 90), sc: 0.4 + 0.6 * t};
    };
    const kib = tool(kb, 600, 400), zee = tool(zk, 930, 400), wsh = tool(ws, 1250, 405);
    const lensC: P2 = [wsh.xy[0], wsh.xy[1] - 85 + 0.34 * 170];
    const card = pop(f, hd, 170, 13);
    const hlK = (i: number) => fadeIn(f, hd + 8 + 6 * i, 5);
    return (
      <>
        {/* toolbox, tools and Max */}
        <Grp op={tools}>
          {f >= bx && <Pic src={L('toolbox_open')} x={960} y={tbY} h={TB_H * (1 - 0.1 * pulse(f, bx + 8, 1, 8))} bottom op={fadeIn(f, bx, 4)} />}
          {f >= kb && <Pic src={PO('l14_8')} x={kib.xy[0]} y={kib.xy[1]} h={170} sc={kib.sc} style={{filter: glowF(COL.yellow, pulse(f, kb + 18, 2, 10) * 0.7)}} />}
          {f >= zk && <Pic src={L('notebook_pen')} x={zee.xy[0]} y={zee.xy[1]} h={170} sc={zee.sc} rot={f >= zk + 16 && f < zk + 50 ? Math.sin((f - zk) * 0.9) * 2 : 0} />}
          {f >= ws && (
            <>
              <Env x={1250} y={lensC[1] + 6} w={140} h={96} col="#FFF4D9" op={fadeIn(f, ws + 10, 6)} flap={false}>
                <div style={{position: 'absolute', left: 8, top: -16, width: 124, height: 30, background: '#FFE7B0', border: `3px solid ${NAVY}`, borderRadius: 6, transform: 'skewX(-12deg)'}} />
              </Env>
              <Svg op={fadeIn(f, ws + 16, 6)}>
                {[0, 1, 2].map((i) => <line key={i} x1={1210} y1={lensC[1] - 8 + i * 14} x2={1290 - i * 14} y2={lensC[1] - 8 + i * 14} stroke={COL.blue} strokeWidth={5} strokeLinecap="round" />)}
              </Svg>
              <Pic src={L('magnifier')} x={wsh.xy[0] + (f >= ws + 16 ? Math.sin((f - ws) / 6) * 6 : 0)} y={wsh.xy[1]} h={170} sc={wsh.sc} />
            </>
          )}
          {f >= stt && <Pic src={K('max')} x={1440} y={850} h={230} bottom sc={pop(f, stt)} />}
        </Grp>
        {/* the pig and the queue */}
        <Grp op={p1}>
          <Svg>{stream}</Svg>
          {f >= al - 26 && f < kb && <Env x={redX} y={540} w={56} h={38} col="#FFD0CC" bc={COL.red} />}
          {f >= sn && <Pic src={L('snort_pig')} x={pgx} y={pgy - (f >= al + 4 && f < al + 20 ? hop(f, al + 4, 12, 14) : 0)} h={PIG_H} bottom sc={Math.min(1, 0.5 + hopT)} rot={sniff + 6 * snortK} />}
          <SBub f={f} a={al + 4} out={sg + 6} x={560} y={632} w={70} h={62} lines={['!']} tx={520} ty={704} size={44} col={COL.red} />
          {f >= al + 4 && f < al + 18 && <Burst f={f} at={al + 4} x={560} y={632} r={56} color={COL.red} />}
          {ticketsOn && (
            <>
              <Svg op={fadeIn(f, sg, 6)}>
                <rect x={900} y={322} width={520} height={16} rx={8} fill="#B6BFD3" stroke={NAVY} strokeWidth={4} />
                {CLIPS.map((x, i) => <rect key={i} x={x - 9} y={326} width={18} height={22} rx={4} fill={COL.yellow} stroke={NAVY} strokeWidth={3} />)}
              </Svg>
              {[0, 1, 2, 3].map((i) => {
                // old tickets: start at clips 0..3, slide to 1..4; the last one (09:01) is taken by Max
                const x0 = lerp(CLIPS[i], CLIPS[i + 1], slide);
                if (i === 3 && f >= stt + 6) {
                  const [x, y] = arcPt(take, CLIPS[4], 395, 1398, 700, 40);
                  return <Ticket key={i} x={x} y={y} time={TIMES[4]} sc={1 - 0.2 * take} rot={take * 12} />;
                }
                const x1 = f >= stt + 26 && i < 3 ? lerp(x0, CLIPS[i + 2], adv) : x0;
                return <Ticket key={i} x={x1} time={TIMES[i + 1]} sc={pop(f, sg + 3 * i)} rot={osc(f, 2, 2, i)} />;
              })}
              {f >= sg + 6 && <Ticket x={f >= stt + 26 ? lerp(tkx, CLIPS[1], adv) : tkx} y={tky} time={TIMES[0]} red sc={0.5 + 0.5 * fly} />}
            </>
          )}
        </Grp>
        {/* the Snort rule: an empty card waits while the student asks */}
        {f >= as + 8 && f < hd + 6 && (
          <Grp op={fadeIn(f, as + 8, 8) * outF(f, hd, 6)}>
            <div style={{position: 'absolute', left: 430, top: 335, width: 1060, height: 230, border: `5px dashed ${GR}`, borderRadius: 22, boxSizing: 'border-box', background: 'rgba(255,255,255,0.5)'}} />
            <BigText f={f} at={as + 14} x={960} y={450} text="?" size={130} color={COL.coral} rot={osc(f, 1, 6)} />
          </Grp>
        )}
        {f >= as && <Pic src={L('snort_pig')} x={lerp(1100, 960, pig2)} y={850 + (pig2 > 0 && pig2 < 1 ? -Math.abs(Math.sin(f / 3)) * 6 : 0)} h={140} bottom op={fadeIn(f, as + 12, 8)} rot={f >= op2 ? Math.sin(f / 4) * 3 : 0} />}
        {f >= hd && (
          <div style={{position: 'absolute', left: 430, top: 335, width: 1060, height: 230, transform: `scale(${card})`, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 22, boxSizing: 'border-box', boxShadow: '0 8px 0 rgba(33,41,63,0.10)', overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 0, top: 0, width: 470, height: 230, background: `rgba(64,133,255,${0.16 * fadeIn(f, hd + 4, 8)})`}} />
            <div style={{position: 'absolute', left: 470, top: 0, width: 590, height: 230, background: `rgba(255,201,64,${0.22 * fadeIn(f, op2, 8)})`}} />
            <div style={{position: 'absolute', left: 469, top: 14, width: 0, height: 200, borderLeft: `3px dashed ${NAVY}`}} />
            <div style={{position: 'absolute', left: 0, top: 26, width: 470, textAlign: 'center', ...txS(30, COL.blue, 900)}}>Header</div>
            <div style={{position: 'absolute', left: 470, top: 26, width: 590, textAlign: 'center', ...txS(30, '#B5830F', 900)}}>Options</div>
            {RULE_HL.map(([x0, x1], i) => <div key={i} style={{position: 'absolute', left: x0 - 430 - 3, top: 100, width: x1 - x0 + 6, height: 38, borderRadius: 8, background: '#9CC2FF', opacity: hlK(i)}} />)}
            <div style={{position: 'absolute', left: 453.5 - 430, top: 104, ...monoS(26, NAVY, 700)}}>alert ip any any -&gt; any any</div>
            <div style={{position: 'absolute', left: 999 - 430 + 16, top: 92, width: 50, height: 36, borderRadius: 8, background: '#FFD86B', opacity: fadeIn(f, op2 + 6, 5)}} />
            <div style={{position: 'absolute', left: 1023 - 430 - 3, top: 140, width: 116, height: 36, borderRadius: 8, background: '#FFD86B', opacity: fadeIn(f, op2 + 12, 5)}} />
            <div style={{position: 'absolute', left: 999 - 430, top: 96, ...monoS(26, NAVY, 700)}}>(msg:"...returned root";</div>
            <div style={{position: 'absolute', left: 1023 - 430, top: 144, ...monoS(26, NAVY, 700)}}>content:"uid=0(root)")</div>
          </div>
        )}
        <Chip f={f} a={sg + 10} out={kb} x={1110} y={505} en="Sguil" ru="очередь тревог" />
        <Chip f={f} a={kb + 14} out={as} x={600} y={555} en="Kibana" ru="графики и поиск" />
        <Chip f={f} a={zk + 14} out={as} x={930} y={555} en="Zeek" ru="разбирает весь трафик" />
        <Chip f={f} a={ws + 14} out={as} x={1250} y={555} en="Wireshark" ru="сами пакеты" />
        <Chip f={f} a={hd + 10} x={665} y={640} en="Rule header" ru="что делать, протокол, откуда, куда" />
        <Chip f={f} a={op2 + 10} x={1195} y={640} en="Rule options" ru="текст тревоги и что искать" />
        <TC f={f} a={bx} out={sn - 6} term="Security Onion" def="Open-source suite of Network Security Monitoring (NSM) tools on Ubuntu Linux." hl={['Network Security Monitoring']} ru="набор инструментов для наблюдения за сетью" />
        <TC f={f} a={sn} out={sg - 6} term="Snort" def="A NIDS: uses rules to find malicious traffic and generate alerts." hl={['rules', 'generate alerts']} ru="сетевой IDS: по правилам поднимает тревогу" />
        <TC f={f} a={sg} out={kb - 6} term="Sguil" def="A timestamped queue of alerts: the starting point of an investigation." hl={['queue of alerts', 'starting point']} ru="очередь тревог: с неё начинают проверку" />
        <TC f={f} a={kb} out={as} term="Analysis tools" def="Kibana: dashboards and queries. Zeek: traffic analyzer. Wireshark: packet captures." hl={[['Kibana', kb + 10], ['Zeek', zk], ['Wireshark', ws]]} ru="графики · разбор трафика · сами пакеты" />
        <TC f={f} a={hd} term="Snort rule" def="Rule header: action, protocol, addresses, ports. Rule options: message, what to inspect." hl={[['Rule header', hd + 10], ['Rule options', op2]]} ru="заголовок и опции" />
      </>
    );
  },
  bot: (f) => {
    const bx = C('b20.box'), sn = C('b21.snort'), al = C('b21.alarm'), sg = C('b22.sguil'), stt = C('b22.start'), kb = C('b23.kib'), zk = C('b23.zeek'), ws = C('b23.ws'), s04 = LS('s04'), hd = C('b24.head'), op2 = C('b24.opt');
    return B({
      pose: ps(f, [[0, 'explain'], [sn, 'point'], [sg, 'point'], [stt, 'explain'], [kb, 'point'], [zk, 'point'], [ws, 'point'], [s04, 'idle'], [hd, 'explain'], [op2, 'point']]),
      emo: em(f, [[0, 'neutral'], [sn, 'happy'], [al, 'surprised'], [sg, 'neutral'], [op2, 'happy']]),
      gaze: gz(f, [[0, [960, 760]], [sn, [545, 760]], [sg, [1150, 390]], [stt, [1440, 700]], [kb, [600, 400]], [zk, [930, 400]], [ws, [1250, 400]], [s04, STU_EYE()], [hd, [665, 450]], [op2, [1195, 450]]]),
    });
  },
  stu: (f) => {
    const sn = C('b21.snort'), al = C('b21.alarm'), sg = C('b22.sguil'), ws = C('b23.ws'), as = C('s04.ask'), hd = C('b24.head'), op2 = C('b24.opt');
    return S({
      pose: ps(f, [[0, 'idle'], [sg, 'think'], [ws, 'thumb'], [as, 'hand'], [hd, 'think'], [op2, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [sn, 'happy'], [al, 'surprised'], [sg, 'think'], [ws, 'happy'], [as, 'think'], [op2, 'happy']]),
      gaze: gz(f, [[0, [960, 760]], [sn, [545, 760]], [sg, [1150, 390]], [ws, [1250, 400]], [as, BOT_EYE()], [hd, [665, 450]], [op2, [1195, 450]]]),
      jump: hop(f, op2 + 6, 14, 22),
    });
  },
};

/* ================================================================== 7 · van */
const VAN_H = 180;
const LONG = 'aGVsbG8gZG9udXQgc2Vj.evil.com';
/** the «DNS ?» stamp */
const DnsTag: React.FC<{red?: boolean; t?: string}> = ({red, t = 'DNS ?'}) => (
  <div style={{background: red ? COL.red : COL.yellow, border: `3px solid ${NAVY}`, borderRadius: 8, padding: '0 10px', ...txS(24, red ? '#fff' : NAVY, 900)}}>{t}</div>
);
const van: SceneDef = {
  id: 'van',
  tint: ['#FFF4EC', '#F8DCC6'],
  Stage: ({f}) => {
    const vn = C('b25.van'), lf = C('b25.loaf'), dn = C('b26.dns'), ol = C('b26.olga'), nm = C('b26.name'), tu = C('b27.tunnel'), ex = C('b27.exf'), cn = C('b28.cnc'), as = C('s05.ask'), ln = C('b29.len'), ic = C('b29.icmp'), ifr = C('b30.iframe'), dl = C('b30.dl');
    const p1 = outF(f, dn, 10);
    const p2 = f < dn ? 0 : Math.min(fadeIn(f, dn + 10, 8), outF(f, ifr, 10));
    // part 1: the bread van
    const vx = lerp(1150, 560, prog(f, vn + 4, 40));
    const vb = f >= vn + 4 && f < vn + 44 ? -Math.abs(Math.sin((f - vn) / 3)) * 2 : 0;
    const armK = prog(f, vn + 4, 10);
    const wave1 = f >= vn + 8 && f < vn + 48 ? Math.sin((f - vn) / 3.5) * 14 : 0;
    // part 2: DNS
    const n1 = prog(f, dn + 14, 40, (x) => x);
    const unroll = prog(f, nm, 12);
    const eX = f < nm ? 1130 : f < tu ? lerp(1130, 900, prog(f, nm, 14)) : lerp(900, 760, prog(f, tu, 16));
    const tearT = (i: number) => prog(f, ex + 4 * i, 16);
    const docOp = vis(f, ex + 34, as, 8);
    const rT = prog(f, cn, 40, (x) => x);
    const rx = rT < 0.75 ? lerp(610, 1290, rT / 0.75) : 1290 + 40 * ((rT - 0.75) / 0.25);
    const ry = rT < 0.75 ? 470 : lerp(470, 600, (rT - 0.75) / 0.25);
    const wave2 = (f >= dn + 24 && f < dn + 50) || (f >= tu && f < tu + 20) ? Math.sin(f / 3.5) * 14 : 0;
    const bugK = Math.max(pulse(f, ol, 2, 12), pulse(f, cn + 34, 2, 8));
    // part 3: the log and ping
    const lw = pop(f, ln, 170, 13);
    const pT = f < ic + 4 ? 0 : Math.min(1, ((f - ic - 4) % 52) / 34);
    // part 4: iframe
    const brw = pop(f, ifr + 6, 170, 13);
    const frm = f < ifr + 16 ? 0.15 : lerp(0.15, 1, pulse(f, ifr + 16, 2, 14)) + (f >= ifr + 44 ? 0.5 : 0);
    const lineP = prog(f, ifr + 20, 14);
    const bugT = prog(f, dl + 2, 18);
    return (
      <>
        {/* part 1 */}
        {p1 > 0 && f >= vn && (
          <Grp op={p1}>
            <Svg op={fadeIn(f, vn, 6)}>
              <rect x={380} y={790} width={1180} height={60} fill="#C3CAD8" stroke={NAVY} strokeWidth={4} />
              <line x1={392} y1={821} x2={1548} y2={821} stroke="#fff" strokeWidth={5} strokeDasharray="30 22" />
              <Hut x={935} by={790} w={110} h={140} />
            </Svg>
            <Pic src={K('factory')} x={1400} y={790} h={280} bottom sc={pop(f, vn)} />
            <Pic src={PO('l10_1')} x={918} y={700} h={70} rot={wave1} op={fadeIn(f, vn + 6, 6)} />
            <Pic src={L('bread_van')} x={vx + shake(f, lf + 4, 14, 8)} y={850 + vb} h={VAN_H} bottom />
            <Svg>
              <rect x={848} y={640} width={24} height={150} fill="#fff" stroke={NAVY} strokeWidth={4} />
              {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={850} y={650 + i * 28} width={20} height={14} fill={COL.red} />)}
              <g transform={`translate(860 652) rotate(${75 * armK})`}>
                <rect x={-240} y={-11} width={240} height={22} rx={6} fill="#fff" stroke={NAVY} strokeWidth={4} />
                {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-232 + i * 38} y={-8} width={18} height={16} fill={COL.red} />)}
              </g>
              <circle cx={860} cy={652} r={9} fill={COL.yellow} stroke={NAVY} strokeWidth={3.5} />
            </Svg>
            {f >= lf && <Pic src={L('loaf_open')} x={560} y={590} h={120} sc={pop(f, lf)} />}
            {f >= lf + 4 && f < lf + 20 && <Burst f={f} at={lf + 4} x={560} y={590} r={70} color={COL.red} />}
          </Grp>
        )}
        {/* parts 2-3: Olga's PC, the guard, the hacker's server */}
        {p2 > 0 && (
          <Grp op={p2}>
            <Svg>
              <rect x={1220} y={748} width={280} height={13} rx={5} fill="#C99A6B" stroke={NAVY} strokeWidth={4} />
              <rect x={1238} y={759} width={13} height={91} fill="#A87B52" stroke={NAVY} strokeWidth={3.5} />
              <rect x={1469} y={759} width={13} height={91} fill="#A87B52" stroke={NAVY} strokeWidth={3.5} />
              <Hut x={960} by={850} w={120} h={160} op={fadeIn(f, dn + 6, 8)} />
            </Svg>
            <Mon x={1360} y={630} w={200} h={140} sc={pop(f, dn)}>
              <div style={{position: 'absolute', left: 16, top: 18}}>{[0, 1, 2, 3].map((i) => <div key={i} style={{width: 150 - (i % 2) * 50, height: 10, borderRadius: 5, background: '#9FB2D6', marginTop: i ? 14 : 0}} />)}</div>
            </Mon>
            {f >= dn + 4 && (
              <Grp filter={glowF(COL.red, bugK)}>
                <Ic n="bug" x={1458} y={556 + hop(f, cn + 34, 8, 10) + hop(f, cn + 42, 8, 10)} s={70} sc={pop(f, dn + 4)} />
              </Grp>
            )}
            <At x={1120} y={650} op={vis(f, dn + 8, as)}><div style={txS(26)}>Olga's PC</div><div style={txS(20, GR, 600)}>компьютер Ольги</div></At>
            <Pic src={PO('l10_1')} x={938} y={760} h={70} rot={wave2} op={vis(f, dn + 8, as)} />
            <Pic src={PO('l14_1')} x={520} y={850} h={200} bottom sc={pop(f, dn + 10)} style={{filter: glowF(COL.red, pulse(f, ex + 8, 3, 8) * 0.6)}} />
            <At x={520} y={600} op={vis(f, dn + 14, tu)}><div style={txS(26)}>hacker's server</div><div style={txS(20, GR, 600)}>сервер хакера</div></At>
            <Pic src={K('hacker')} x={690 + (docOp > 0 ? Math.sin(f / 2.5) * 2 : 0)} y={850} h={180} bottom sc={pop(f, dn + 14)} />
            {docOp > 0 && <Ic n="doc" x={720} y={600} s={80} sc={pop(f, ex + 34)} op={docOp} />}
            {/* normal DNS question */}
            {f >= dn + 14 && n1 < 1 && (
              <Env x={lerp(1240, 800, n1)} y={470} w={280} h={96} op={Math.min(1, (1 - n1) * 5)}>
                <DnsTag />
                <div style={{...monoS(24), marginTop: 6}}>ponchik.com</div>
              </Env>
            )}
            {/* the Trojan's question with the long name */}
            {f >= ol && f < ex + 10 && (
              <>
                {unroll > 0 && (
                  <div style={{position: 'absolute', left: eX + 100, top: 450, width: 450 * unroll, height: 40, overflow: 'hidden', opacity: f < ex ? 1 : 0}}>
                    <div style={{width: 450, height: 40, boxSizing: 'border-box', background: '#fff', border: `3px solid ${COL.red}`, borderRadius: 8, padding: '4px 0 0 14px', ...monoS(24, COL.red, 700)}}>{LONG}</div>
                  </div>
                )}
                <Env x={eX} y={470} w={200} h={90} sc={pop(f, ol)} op={outF(f, ex + 2, 8)}><DnsTag /></Env>
              </>
            )}
            {f >= ex && (
              <Svg>
                {[0, 1, 2, 3, 4].map((i) => {
                  const t = tearT(i);
                  if (t >= 1) return null;
                  const x0 = 860 + 45 + i * 90;
                  const [x, y] = [lerp(x0, 575, t * t), lerp(470, 700, t * t)];
                  return (
                    <g key={i} transform={`translate(${x} ${y}) rotate(${t * 140 * (i % 2 ? 1 : -1)}) scale(${1 - 0.5 * t})`}>
                      <rect x={-43} y={-18} width={86} height={36} rx={6} fill="#fff" stroke={COL.red} strokeWidth={3} />
                      <line x1={-30} y1={0} x2={30} y2={0} stroke={COL.red} strokeWidth={4} strokeDasharray="8 5" />
                    </g>
                  );
                })}
              </Svg>
            )}
            {/* the CnC reply */}
            {f >= cn && rT < 1 && (
              <Env x={rx} y={ry} w={200} h={80} sc={1 - 0.5 * clamp01((rT - 0.75) / 0.25)} col="#FFE0DD" bc={COL.red}>
                <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
                  <DnsTag red t="CnC" />
                  <svg width={36} height={30} viewBox="0 0 36 30"><rect x={4} y={4} width={28} height={22} rx={4} fill="#FFF4D9" stroke={NAVY} strokeWidth={3} /><line x1={10} y1={12} x2={26} y2={12} stroke={NAVY} strokeWidth={2.5} /><line x1={10} y1={18} x2={22} y2={18} stroke={NAVY} strokeWidth={2.5} /></svg>
                </div>
              </Env>
            )}
            {/* DNS proxy log */}
            {f >= ln && (
              <AppWin x={960} y={360} w={640} h={230} title="DNS proxy log" bar={COL.teal} sc={lw}>
                {['ponchik.com', 'mail.ponchik.com', 'shop.ponchik.com', LONG].map((t, i) => {
                  const long = i === 3;
                  const g = long ? Math.max(pulse(f, ln + 34, 2, 12), f >= ln + 34 ? 0.5 : 0) : 0;
                  return (
                    <div key={i} style={{position: 'absolute', left: 22, top: 14 + i * 40, opacity: fadeIn(f, ln + 8 + 6 * i, 5), transform: `scaleX(${long ? 1 + 0.05 * pulse(f, ln + 34, 2, 12) : 1})`, transformOrigin: '0% 50%', background: long ? `rgba(242,84,91,${0.22 * g})` : 'transparent', borderRadius: 8, padding: '2px 8px', ...monoS(22, long ? COL.red : NAVY, long ? 800 : 600)}}>{t}</div>
                  );
                })}
              </AppWin>
            )}
            {/* ping with a file inside */}
            {f >= ic + 4 && f < ifr - 8 && pT < 1 && (
              <Env x={lerp(1170, 640, pT)} y={590} w={150} h={64} sc={1 - 0.4 * clamp01((pT - 0.85) / 0.15)}>
                <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
                  <DnsTag t="ping" />
                  <svg width={26} height={32} viewBox="0 0 26 32"><path d="M 3 3 L 16 3 L 23 10 L 23 29 L 3 29 Z" fill="#fff" stroke={COL.red} strokeWidth={3} strokeLinejoin="round" /><line x1={7} y1={16} x2={19} y2={16} stroke={COL.red} strokeWidth={2.5} /><line x1={7} y1={22} x2={16} y2={22} stroke={COL.red} strokeWidth={2.5} /></svg>
                </div>
              </Env>
            )}
          </Grp>
        )}
        {/* part 4: iFrame injection */}
        {f >= ifr && (
          <>
            <AppWin x={840} y={540} w={640} h={400} title="ponchik-fans.com" sc={brw}>
              <div style={{position: 'absolute', left: 24, top: 30, width: 600, height: 300}}>
                <div style={{position: 'absolute', left: 22, top: 20}}><Pic src={K('donut')} x={90} y={90} h={150} /></div>
                {[0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: 250, top: 40 + i * 34, width: 300 - (i % 2) * 90, height: 14, borderRadius: 7, background: '#C9D2E3'}} />)}
                <div style={{position: 'absolute', left: 476 - 60, top: 230 - 40, width: 120, height: 80, border: `4px dashed ${COL.red}`, borderRadius: 8, opacity: Math.min(1, frm), boxSizing: 'border-box', background: `rgba(242,84,91,${0.12 * Math.min(1, frm)})`}} />
              </div>
            </AppWin>
            {f >= ifr + 10 && (
              <div style={{position: 'absolute', left: 1290, top: 300, width: 200, height: 120, transform: `scale(${pop(f, ifr + 10)})`, background: '#2B3247', border: `5px solid ${NAVY}`, borderRadius: 16, boxSizing: 'border-box', boxShadow: `0 0 0 ${5 * pulse(f, dl, 2, 10)}px ${COL.red}88`}} />
            )}
            {f >= ifr + 10 && <Ic n="skull" x={1390} y={360} s={56} sc={pop(f, ifr + 12)} />}
            <Svg>
              {lineP > 0 && <path d={qPath([1290, 400], [1215, 520], [1122, 640], lineP)} fill="none" stroke={COL.red} strokeWidth={5} strokeDasharray="12 9" strokeDashoffset={-f * 1.5} />}
              {f >= ifr + 14 && (
                <g transform={`translate(1390 700) scale(${pop(f, ifr + 14)})`}>
                  <path d="M -60 -36 L -20 -36 L -10 -46 L 60 -46 L 60 45 L -60 45 Z" fill={pulse(f, dl + 20, 3, 8) > 0.2 ? '#FF9A93' : '#FFD27A'} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
                  <path d="M 0 -20 L 0 18 M -14 6 L 0 20 L 14 6" fill="none" stroke={NAVY} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
                </g>
              )}
            </Svg>
            {f >= dl + 2 && bugT < 1 && (
              <Grp filter={glowF(COL.red, 0.8)}>
                <Ic n="bug" x={arcPt(bugT, 1110, 672, 1360, 690, 30)[0]} y={arcPt(bugT, 1110, 672, 1360, 690, 30)[1]} s={46} sc={1 - 0.4 * bugT} />
              </Grp>
            )}
          </>
        )}
        <TC f={f} a={tu} out={ex - 6} term="DNS tunneling" def="Malware hides data inside DNS queries: the names are much longer than usual." hl={['hides data inside DNS queries', 'much longer']} ru="данные спрятаны в имени, которое спрашивают у DNS" />
        <TC f={f} a={ex} out={cn - 6} term="Exfiltration" def="Secretly taking data out of the network in traffic disguised as normal." hl={['taking data out']} ru="тайный вынос данных" />
        <TC f={f} a={cn} out={as} term="CnC (Command and Control)" def="The attacker's server that sends commands to malware inside the network." hl={['sends commands']} ru="сервер хакера отдаёт приказы" />
        <TC f={f} a={ln} out={ic - 6} term="Detecting DNS tunneling" def="Look for DNS queries longer than average: DNS proxy logs show them." hl={['longer than average', 'DNS proxy logs']} ru="слишком длинные имена в журнале DNS proxy" />
        <TC f={f} a={ic} out={ifr - 6} term="ICMP tunneling" def="Files moved inside crafted ICMP (ping) packets. Email (SMTP) can also carry data out." hl={['ICMP (ping) packets', 'SMTP']} ru="данные спрятаны в ping; уносят и почтой" />
        <TC f={f} a={ifr} term="iFrame injection" def="A hacked web page gets an invisible iFrame that downloads malware." hl={['invisible iFrame', 'downloads malware']} ru="невидимое окно на странице качает malware" />
      </>
    );
  },
  bot: (f) => {
    const vn = C('b25.van'), lf = C('b25.loaf'), dn = C('b26.dns'), ol = C('b26.olga'), nm = C('b26.name'), tu = C('b27.tunnel'), ex = C('b27.exf'), cn = C('b28.cnc'), s05 = LS('s05'), ln = C('b29.len'), ic = C('b29.icmp'), ifr = C('b30.iframe');
    return B({
      pose: ps(f, [[0, 'explain'], [lf, 'point'], [dn, 'explain'], [ol, 'point'], [nm, 'point'], [tu, 'explain'], [cn, 'point'], [s05, 'idle'], [ln, 'point'], [ic, 'point'], [ifr, 'point']]),
      emo: em(f, [[0, 'neutral'], [lf, 'surprised'], [dn, 'neutral'], [ex, 'worried'], [s05, 'neutral']]),
      gaze: gz(f, [[vn, [900, 760]], [lf, [560, 600]], [dn, [960, 720]], [ol, [1360, 620]], [nm, [1150, 470]], [tu, [800, 480]], [ex, [560, 720]], [cn, [1100, 470]], [s05, STU_EYE()], [ln, [960, 440]], [ic, [900, 590]], [ifr, [1060, 660]]]),
    });
  },
  stu: (f) => {
    const lf = C('b25.loaf'), nm = C('b26.name'), ex = C('b27.exf'), as = C('s05.ask'), ln = C('b29.len'), dl = C('b30.dl');
    return S({
      pose: ps(f, [[0, 'idle'], [nm, 'think'], [ex, 'panic'], [as, 'hand'], [ln, 'thumb'], [dl, 'idle']]),
      emo: em(f, [[0, 'neutral'], [lf, 'surprised'], [nm, 'think'], [ex, 'worried'], [as, 'think'], [ln, 'happy'], [dl, 'surprised']]),
      gaze: gz(f, [[0, [900, 760]], [lf, [560, 600]], [nm, [1150, 470]], [ex, [560, 720]], [as, BOT_EYE()], [ln, [960, 440]], [dl, [1390, 700]]]),
    });
  },
};

/* ================================================================== 8 · tor */
const MAG_H = 200;
const COURIERS = [790, 1020, 1250];
const BOXC = [COL.blue, COL.yellow, COL.green];
const BOXS: P2[] = [[150, 110], [110, 80], [70, 50]];
/** a white note with EN + RU (centred) */
const NoteBox: React.FC<{x: number; y: number; en: string; ru: string; sc?: number; op?: number}> = ({x, y, en, ru, sc = 1, op = 1}) =>
  op <= 0 || sc <= 0.01 ? null : (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${sc})`, opacity: op, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 14, padding: '6px 18px 8px', textAlign: 'center', whiteSpace: 'nowrap', boxShadow: '0 5px 0 rgba(33,41,63,0.10)'}}>
      <div style={txS(26)}>{en}</div>
      <div style={txS(20, GR, 600)}>{ru}</div>
    </div>
  );
/** one locked box of the onion parcel (svg group centred at x, y) */
const LBox: React.FC<{x: number; y: number; k: number; op?: number; sc?: number; half?: 0 | 1 | 2; rot?: number; glow?: number}> = ({x, y, k, op = 1, sc = 1, half = 0, rot = 0, glow = 0}) => {
  if (op <= 0 || sc <= 0.01) return null;
  const [w, h] = BOXS[k];
  const x0 = half === 2 ? 0 : -w / 2, x1 = half === 1 ? 0 : w / 2;
  return (
    <g opacity={op} transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
      <rect x={x0} y={-h / 2} width={x1 - x0} height={h} rx={8} fill={BOXC[k]} stroke={NAVY} strokeWidth={4} />
      <line x1={x0 + 4} y1={-h / 2 + 14} x2={x1 - 4} y2={-h / 2 + 14} stroke={NAVY} strokeWidth={3} opacity={0.5} />
      {half === 0 && (
        <g>
          <path d="M -8 -4 L -8 -11 A 8 8 0 0 1 8 -11 L 8 -4" fill="none" stroke={NAVY} strokeWidth={3.5} />
          <rect x={-12} y={-5} width={24} height={18} rx={3} fill={COL.yellow} stroke={NAVY} strokeWidth={3} />
          <g transform={`translate(${w / 2 - 6} ${-h / 2 - 6})`}>
            {glow > 0.02 && <rect x={-30} y={-15} width={50} height={30} rx={8} fill={COL.yellow} opacity={glow} transform="scale(1.25) translate(-5 0)" />}
            <rect x={-28} y={-13} width={46} height={26} rx={7} fill="#fff" stroke={NAVY} strokeWidth={3} />
            <text x={-5} y={7} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={20} fill={NAVY}>{'→' + (k + 1)}</text>
          </g>
        </g>
      )}
    </g>
  );
};
const LETTER: React.FC<{x: number; y: number; sc?: number; op?: number}> = ({x, y, sc = 1, op = 1}) =>
  op <= 0 ? null : (
    <g opacity={op} transform={`translate(${x} ${y}) scale(${sc})`}>
      <rect x={-25} y={-17} width={50} height={34} rx={5} fill="#FFF4D9" stroke={NAVY} strokeWidth={3} />
      <path d="M -22 -14 L 0 2 L 22 -14" fill="none" stroke={NAVY} strokeWidth={2.5} />
      <circle cx={18} cy={-14} r={7} fill={COL.red} stroke={NAVY} strokeWidth={2} />
    </g>
  );
const SCRAMBLE = ['#k9!Q@', 'x%2&Lz', '@7*pQ#', 'Z!9k$w'];
const tor: SceneDef = {
  id: 'tor',
  tint: ['#EEEDF6', '#D3D1E8'],
  Stage: ({f}) => {
    const hs = C('b31.https'), bl = C('b31.blind'), as = C('s06.ask'), tr = C('b32.tor'), bx = C('b32.boxes'), rl = C('b32.relay'), on = C('b33.onion'), pa = C('b33.path'), fa = C('b33.fail'), dk = C('b34.dark'), hd = C('b34.hidden');
    const p1 = outF(f, as, 10);
    const p2 = f < as ? 0 : Math.min(fadeIn(f, as + 4, 8), outF(f, dk, 10));
    // part 1
    const lockSq = 1 - 0.18 * pulse(f, hs + 10, 1, 8);
    const magX = lerp(930, 790, prog(f, hs + 14, 14));
    const lens: P2 = [magX, 512 - MAG_H / 2 + 0.34 * MAG_H];
    // part 2: parcel
    const green = f >= tr + 22;
    const exp = prog(f, bx, 16) * (1 - prog(f, bx + 40, 16));
    const hopTo = (a: number, x0: number, x1: number): number => lerp(x0, x1, prog(f, a, 14));
    const hy = (a: number) => (f >= a && f < a + 14 ? -60 * Math.sin(((f - a) / 14) * Math.PI) : 0);
    const r1 = rl, r2 = rl + 30, r3 = rl + 60, r4 = rl + 90;
    const open = (a: number) => prog(f, a, 14);
    // positions of each box over time
    const px0 = f < tr ? 380 : lerp(430, 520, prog(f, tr, 14));
    const outerX = f < r1 ? lerp(px0, 520, exp) : hopTo(r1, 520, COURIERS[0]);
    const midX = f < r1 ? lerp(px0, 680, exp) : f < r2 ? hopTo(r1, 520, COURIERS[0]) : hopTo(r2, COURIERS[0], COURIERS[1]);
    const inX = f < r1 ? lerp(px0, 810, exp) : f < r2 ? hopTo(r1, 520, COURIERS[0]) : f < r3 ? hopTo(r2, COURIERS[0], COURIERS[1]) : hopTo(r3, COURIERS[1], COURIERS[2]);
    const letX = f < r1 ? lerp(px0, 900, exp) : f < r2 ? hopTo(r1, 520, COURIERS[0]) : f < r3 ? hopTo(r2, COURIERS[0], COURIERS[1]) : f < r4 ? hopTo(r3, COURIERS[1], COURIERS[2]) : COURIERS[2];
    const yOf = (k: number) => 600 + (f < r2 ? hy(r1) : f < r3 ? (k >= 1 ? hy(r2) : 0) : f < r4 ? (k >= 2 ? hy(r3) : 0) : 0);
    const letT = prog(f, r4, 16);
    const [lx, ly] = f < r4 ? [letX, yOf(3)] : arcPt(letT, COURIERS[2], 600, 1460, 700, 60);
    const eyes = [0, 1, 2].map((i) => pop(f, on + 6 * i, 200, 12));
    const pathP = prog(f, pa, 16);
    const scan = prog(f, fa, 20);
    const droop = 6 * soft(f, fa + 22, 120);
    const cone = vis(f, fa + 6, dk);
    // part 3
    const sw = prog(f, dk + 10, 40, (x) => x);
    const sx = lerp(450, 1200, sw);
    const keyT = prog(f, hd + 4, 24);
    const [kx, ky] = arcPt(keyT, 600, 760, 1352, 724, 80);
    const doorG = f >= hd + 28 ? 0.55 + 0.45 * Math.sin((f - hd) / 5) : 0;
    return (
      <>
        {/* part 1: the locked envelope */}
        {p1 > 0 && f >= hs && (
          <Grp op={p1}>
            <Env x={700} y={470} w={280} h={170} sc={pop(f, hs)} col="#FFF1CF" />
            <Ic n="lock" x={640} y={480} s={80} sc={pop(f, hs + 6) * lockSq} />
            {f >= hs + 14 && (
              <div style={{position: 'absolute', left: lens[0] - 46, top: lens[1] - 46, width: 92, height: 92, borderRadius: 46, overflow: 'hidden', background: '#EAF4FF', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: fadeIn(f, hs + 16, 6)}}>
                <div style={monoS(24, f >= bl ? COL.red : NAVY, 800)}>{f >= bl ? SCRAMBLE[Math.floor(f / 4) % 4] : SCRAMBLE[0]}</div>
              </div>
            )}
            {f >= hs + 14 && <Pic src={L('magnifier')} x={magX} y={512} h={MAG_H} />}
            <BigText f={f} at={bl + 4} x={858} y={402} text="?" size={60} color={COL.red} rot={osc(f, 1, 8)} />
            <NoteBox x={1250} y={380} en="Encrypted tunnel" ru="malware строит свой шифрованный туннель, как VPN" sc={pop(f, bl + 8)} op={f >= bl + 8 ? 1 : 0} />
            <NoteBox x={1250} y={490} en="P2P file sharing" ru="обходит защиту — в компании запрещён" sc={pop(f, bl + 18)} op={f >= bl + 18 ? 1 : 0} />
          </Grp>
        )}
        {/* part 2: three couriers */}
        {p2 > 0 && (
          <Grp op={p2}>
            <div style={{position: 'absolute', left: 380, top: 260, width: 200, height: 240, transform: `rotate(${droop}deg)`, transformOrigin: '50% 0%', background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', boxShadow: '0 6px 0 rgba(33,41,63,0.10)', textAlign: 'center', paddingTop: 22}}>
              <div style={{position: 'absolute', left: 64, top: -14, width: 72, height: 24, borderRadius: 8, background: '#9AA6C2', border: `3px solid ${NAVY}`}} />
              <div style={txS(26)}>Block list</div>
              <div style={txS(20, GR, 600)}>чёрный список</div>
              {['203.0.113.66', '198.51.100.7', '192.0.2.13'].map((t, i) => (
                <div key={i} style={{...monoS(22, i === 0 ? COL.red : NAVY, i === 0 ? 800 : 600), marginTop: i ? 8 : 14, opacity: i === 0 && f >= fa + 20 ? 0.4 + 0.6 * (Math.floor(f / 5) % 2) : 1, background: i === 0 ? `rgba(242,84,91,${0.18 * pulse(f, as + 10, 2, 14)})` : undefined}}>{t}</div>
              ))}
              {scan > 0 && scan < 1 && <div style={{position: 'absolute', left: 8, right: 8, top: 60 + 160 * scan, height: 4, background: COL.teal, borderRadius: 2}} />}
            </div>
            <Svg>
              <rect x={618} y={735} width={24} height={115} fill="#fff" stroke={NAVY} strokeWidth={4} />
              {[0, 1, 2].map((i) => <rect key={i} x={620} y={744 + i * 34} width={20} height={16} fill={COL.red} />)}
              <rect x={612} y={662} width={36} height={70} rx={8} fill="#3B4766" stroke={NAVY} strokeWidth={4} />
              <circle cx={630} cy={682} r={10} fill={!green && f >= tr ? COL.red : '#5A6378'} />
              <circle cx={630} cy={712} r={10} fill={green ? COL.green : '#5A6378'} />
              {cone > 0 && <path d="M 640 690 L 720 850 L 862 850 L 652 676 Z" fill={COL.yellow} opacity={0.35 * cone} />}
            </Svg>
            {COURIERS.map((x, i) => <Pic key={i} src={L('scooter_courier')} x={x} y={850} h={160} bottom sc={pop(f, as + 8 + 6 * i)} />)}
            <Pic src={PO('l14_1')} x={1470} y={850} h={200} bottom sc={pop(f, as + 26)} />
            {f >= as + 30 && <Ic n="mask" x={1470} y={650} s={56} sc={pop(f, as + 30)} />}
            <Svg>
              {f >= tr && f < r1 + 30 && <LBox x={outerX} y={f < r1 ? 600 : yOf(0)} k={0} half={f >= r1 + 16 ? 1 : 0} op={f < r1 + 16 ? fadeIn(f, tr, 6) : 1 - prog(f, r1 + 22, 8)} rot={f >= r1 + 16 ? -30 * open(r1 + 16) : 0} />}
              {f >= r1 + 16 && f < r1 + 30 && <LBox x={COURIERS[0]} y={600 + 40 * open(r1 + 16)} k={0} half={2} op={1 - prog(f, r1 + 22, 8)} rot={30 * open(r1 + 16)} />}
              {f >= tr && (exp > 0.05 || f >= r1 + 16) && f < r2 + 30 && <LBox x={midX} y={yOf(1)} k={1} half={f >= r2 + 16 ? 1 : 0} op={f < r2 + 16 ? 1 : 1 - prog(f, r2 + 22, 8)} rot={f >= r2 + 16 ? -30 * open(r2 + 16) : 0} glow={pulse(f, r1 + 18, 2, 8)} />}
              {f >= r2 + 16 && f < r2 + 30 && <LBox x={COURIERS[1]} y={600 + 40 * open(r2 + 16)} k={1} half={2} op={1 - prog(f, r2 + 22, 8)} rot={30 * open(r2 + 16)} />}
              {f >= tr && (exp > 0.05 || f >= r2 + 16) && f < r3 + 30 && <LBox x={inX} y={yOf(2)} k={2} half={f >= r3 + 16 ? 1 : 0} op={f < r3 + 16 ? 1 : 1 - prog(f, r3 + 22, 8)} rot={f >= r3 + 16 ? -30 * open(r3 + 16) : 0} glow={pulse(f, r2 + 18, 2, 8)} />}
              {f >= r3 + 16 && f < r3 + 30 && <LBox x={COURIERS[2]} y={600 + 40 * open(r3 + 16)} k={2} half={2} op={1 - prog(f, r3 + 22, 8)} rot={30 * open(r3 + 16)} />}
              {f >= tr && (exp > 0.05 || f >= r3 + 16) && letT < 1 && <LETTER x={lx} y={ly} sc={1 - 0.4 * letT} />}
              {eyes.map((e, i) => (e > 0 ? (
                <g key={i}>
                  <g transform={`translate(${COURIERS[i]} 476) scale(${e})`}>
                    <path d="M -24 0 Q 0 -20 24 0 Q 0 20 -24 0 Z" fill="#fff" stroke={NAVY} strokeWidth={3.5} />
                    <circle r={8} fill={NAVY} />
                  </g>
                  <path d={`M ${COURIERS[i] - 40} 476 L ${COURIERS[i] - 70} 476 M ${COURIERS[i] - 62} 469 L ${COURIERS[i] - 70} 476 L ${COURIERS[i] - 62} 483 M ${COURIERS[i] + 40} 476 L ${COURIERS[i] + 70} 476 M ${COURIERS[i] + 62} 469 L ${COURIERS[i] + 70} 476 L ${COURIERS[i] + 62} 483`} fill="none" stroke={NAVY} strokeWidth={3.5} strokeLinecap="round" opacity={e} />
                </g>
              ) : null))}
              {pathP > 0 && <path d={`M 650 600 L ${lerp(650, 1440, pathP)} ${lerp(600, 690, Math.max(0, (pathP - 0.82) / 0.18))}`} fill="none" stroke={f >= pa + 20 ? '#9AA6C2' : NAVY} strokeWidth={5} strokeDasharray="14 10" opacity={outF(f, fa + 20, 10)} />}
            </Svg>
            <BigText f={f} at={pa + 18} x={1020} y={380} text="?" size={90} color={COL.coral} out={fa + 20} rot={osc(f, 1, 6)} />
          </Grp>
        )}
        {/* part 3: search engines see sites, not the dark door */}
        {f >= dk && (
          <>
            {[520, 720, 920, 1120].map((x, i) => {
              const a = dk + 4 + 4 * i;
              if (f < a) return null;
              return (
                <div key={i} style={{position: 'absolute', left: x - 80, top: 345, width: 160, height: 110, transform: `scale(${pop(f, a)})`, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', overflow: 'hidden', boxShadow: '0 5px 0 rgba(33,41,63,0.10)'}}>
                  <div style={{height: 22, background: [COL.coral, COL.teal, COL.blue, COL.purple][i], borderBottom: `3px solid ${NAVY}`}} />
                </div>
              );
            })}
            {f >= dk + 4 && <Pic src={K('donut')} x={520} y={412} h={56} sc={pop(f, dk + 4)} />}
            {f >= dk + 8 && <Ic n="cup" x={720} y={412} s={62} sc={pop(f, dk + 8)} />}
            {f >= dk + 12 && <Ic n="car" x={920} y={412} s={66} sc={pop(f, dk + 12)} />}
            {f >= dk + 16 && <Ic n="book" x={1120} y={412} s={62} sc={pop(f, dk + 16)} />}
            {[520, 720, 920, 1120].map((x, i) => (sx > x ? <Check key={i} f={f} at={dk + 10 + Math.round(((x - 450) / 750) * 40)} x={x + 66} y={350} size={40} /> : null))}
            {f >= dk + 10 && f < dk + 86 && <Ic n="search" x={sx + shake(f, dk + 62, 14, 7)} y={548 + 92 * prog(f, dk + 52, 10)} s={130} rot={-12 + osc(f, 0.8, 5)} op={outF(f, dk + 76, 8)} />}
            {f >= dk + 62 && f < dk + 88 && <StampX f={f} at={dk + 62} x={1198} y={640} size={90} out={dk + 78} />}
            {f >= dk + 6 && <Pic src={L('dark_door')} x={1420} y={850} h={280} bottom sc={pop(f, dk + 6)} style={{filter: doorG > 0 ? glowF(COL.purple, doorG) : 'brightness(0.6) saturate(0.7)'}} />}
            {f >= hd + 4 && (
              <>
                <Pic src={PO('l12_3')} x={kx} y={ky} h={90} flip rot={-45} />
                <div style={{position: 'absolute', left: kx - 78, top: ky - 62, transform: `rotate(${osc(f, 1, 8)}deg)`, background: COL.purple, border: `3px solid ${NAVY}`, borderRadius: 10, padding: '0 12px', ...txS(26, '#fff', 900)}}>Tor</div>
              </>
            )}
          </>
        )}
        <TC f={f} a={hs} out={as} term="HTTPS" def="Adds encryption to HTTP: encrypted traffic complicates security monitoring." hl={['encryption', 'complicates security monitoring']} ru="шифрует — и охрана не видит содержимое" />
        <TC f={f} a={tr} out={on - 6} term="Tor" def="Anonymous browsing through an encrypted, layered path across Tor relays." hl={['encrypted, layered path']} ru="посылка в нескольких запертых слоях" />
        <TC f={f} a={on} out={dk - 6} term="Onion routing" def="Each relay peels one layer and knows only the next hop: block lists fail. Used for malware CnC." hl={['only the next hop', 'block lists fail']} ru="каждый знает только соседа; так прячут и связь malware с хакером" />
        <TC f={f} a={dk} term="Dark web" def="Encrypted web content not indexed by search engines; needs special software." hl={['not indexed', 'special software']} ru="поисковики не видят, нужна особая программа" />
      </>
    );
  },
  bot: (f) => {
    const hs = C('b31.https'), bl = C('b31.blind'), s06 = LS('s06'), tr = C('b32.tor'), bx = C('b32.boxes'), rl = C('b32.relay'), on = C('b33.onion'), fa = C('b33.fail'), dk = C('b34.dark'), hd = C('b34.hidden');
    return B({
      pose: ps(f, [[0, 'explain'], [bl, 'point'], [s06, 'idle'], [tr, 'explain'], [bx, 'point'], [rl, 'point'], [on, 'explain'], [fa, 'point'], [dk, 'point'], [hd, 'explain']]),
      emo: em(f, [[0, 'neutral'], [bl, 'worried'], [s06, 'neutral'], [fa, 'worried'], [dk, 'neutral']]),
      gaze: gz(f, [[hs, [700, 470]], [bl, [790, 450]], [s06, STU_EYE()], [tr, [520, 600]], [bx, [700, 600]], [rl, [1020, 600]], [on, [1020, 476]], [fa, [480, 380]], [dk, [1420, 700]], [hd, [1420, 720]]]),
    });
  },
  stu: (f) => {
    const bl = C('b31.blind'), as = C('s06.ask'), rl = C('b32.relay'), fa = C('b33.fail'), hd = C('b34.hidden');
    return S({
      pose: ps(f, [[0, 'idle'], [as, 'hand'], [rl, 'think'], [fa, 'idle'], [hd, 'shrug']]),
      emo: em(f, [[0, 'neutral'], [bl, 'surprised'], [as, 'think'], [fa, 'surprised'], [hd, 'think']]),
      gaze: gz(f, [[0, [700, 470]], [as, BOT_EYE()], [rl, [1020, 600]], [fa, [700, 760]], [hd, [1420, 720]]]),
    });
  },
};

/* ================================================================== 9 · nat */
const ROWS = [320, 455, 590, 725];
const IPS = ['192.168.10.10', '192.168.10.11', '192.168.10.12', '192.168.10.13'];
const DESK_H = 280, DESK_W = wOf(L('mail_secretary'), DESK_H);
const LETTER_AT: P2 = [1000, 742];
const NAT_PATH = {a: [695, 455] as P2, b: [880, 560] as P2, c: [1080, 560] as P2, d: [1360, 440] as P2, s: [1132, 603] as P2};
const nat: SceneDef = {
  id: 'nat',
  tint: ['#EAF6F8', '#CBE7EC'],
  Stage: ({f}) => {
    const fo = C('b35.forty'), on = C('b35.one'), ml = C('b36.mail'), et = C('b36.ext'), sd = C('b37.send'), st = C('b37.stamp'), nt = C('b37.note'), bk = C('b38.back'), to = C('b38.to'), rt = C('b39.router'), na = C('b39.nat'), pa = C('b40.pat'), gs = C('s07.guess'), ys = C('b41.yes'), wh = C('b41.who'), ct = C('b41.cut');
    const p1 = outF(f, ml, 10);
    const toRouter = prog(f, rt, 12);
    // part 1
    const fan = prog(f, on + 6, 16);
    // part 2: the letter
    const l1 = prog(f, sd + 4, 18);
    const stampD = f >= st && f < st + 14 ? Math.sin(((f - st) / 14) * Math.PI) : 0;
    const stamped = f >= st + 7;
    const l2 = prog(f, nt + 14, 20);
    const lPos: P2 = f < nt + 14 ? arcPt(l1, 690, 455, LETTER_AT[0], LETTER_AT[1], 40) : qPt(l2, LETTER_AT, [1100, 480], [1360, 440]);
    const lOp = f < sd + 4 ? 0 : f < nt + 34 ? 1 : 0;
    const r1 = prog(f, bk, 20), r2 = prog(f, to, 18);
    const rPos: P2 = f < to ? qPt(r1, [1360, 440], [1100, 480], LETTER_AT) : qPt(r2, LETTER_AT, [820, 560], [690, 455]);
    const rOp = f < bk ? 0 : f < to + 18 ? 1 : 0;
    const write = prog(f, nt, 14);
    // part 3: NAT
    const e1 = prog(f, na, 16), e2 = prog(f, na + 30, 18);
    const ePos: P2 = f < na + 30 ? qPt(e1, [700, 455], [860, 470], [980, 540]) : qPt(e2, [980, 540], [1080, 500], [1170, 472]);
    const eIn = prog(f, gs + 4, 16);
    const ePos2: P2 = f < gs + 4 ? ePos : qPt(eIn, [1170, 472], [1260, 440], [1400, 430]);
    const flipF = f >= na + 18 && f < na + 26 ? Math.abs(Math.cos(((f - na - 18) / 8) * Math.PI)) : 1;
    const newFrom = f >= na + 22;
    const flipP = f >= pa + 6 && f < pa + 14 ? Math.abs(Math.cos(((f - pa - 6) / 8) * Math.PI)) : 1;
    const newPort = f >= pa + 10;
    const eOp = f < na ? 0 : Math.min(fadeIn(f, na, 6), 1 - prog(f, gs + 16, 6));
    const dim = f >= gs ? 0.45 : 1;
    const blinkK = (i: number) => (f >= wh + 8 * i && f < wh + 8 * i + 8 ? 0.3 : 1);
    // the thread
    const th = prog(f, ct, 14);
    const snap = prog(f, ct + 18, 16);
    const P = NAT_PATH;
    const segs: [P2, P2][] = [[P.a, P.b], [P.b, P.c], [P.c, P.s], [P.s, P.d]];
    const lens = segs.map(([p, q]) => Math.hypot(q[0] - p[0], q[1] - p[1]));
    const total = lens.reduce((x, y) => x + y, 0);
    let left = th * total;
    let thread = `M ${P.a[0]} ${P.a[1]}`;
    for (let i = 0; i < 3; i++) {
      const k = Math.min(1, left / lens[i]);
      if (k <= 0) break;
      const [p, q] = segs[i];
      thread += ` L ${lerp(p[0], q[0], k)} ${lerp(p[1], q[1], k)}`;
      left -= lens[i];
    }
    const tail = th >= 1 ? (f < ct + 18 ? `M ${P.s[0]} ${P.s[1]} L ${P.d[0]} ${P.d[1]}` : `M ${P.s[0] + 16 * snap} ${P.s[1] + 10 * snap} Q ${lerp(1250, 1210, snap)} ${lerp(520, 700, snap)} ${lerp(P.d[0], 1250, snap)} ${lerp(P.d[1], 720, snap)}`) : '';
    const tailLen = Math.max(0, Math.min(1, (th * total - lens[0] - lens[1] - lens[2]) / lens[3]));
    return (
      <>
        {/* part 1: forty PCs and one address */}
        {p1 > 0 && (
          <Grp op={p1}>
            <Svg>
              {Array.from({length: 40}, (_, i) => {
                const r = Math.floor(i / 8), c = i % 8;
                const a = fo + r * 4 + c;
                if (f < a) return null;
                const s = pop(f, a, 220, 12);
                return <g key={i} transform={`translate(${458 + 56 * c} ${326 + 56 * r}) scale(${s}) translate(${-(458 + 56 * c)} ${-(326 + 56 * r)})`}><MiniPC x={458 + 56 * c} y={326 + 56 * r} /></g>;
              })}
              {fan > 0 && [0, 1, 2, 3, 4].map((r) => <path key={r} d={qPath([882, 326 + 56 * r], [1000, 326 + 56 * r], [1080, 560], fan)} fill="none" stroke={COL.teal} strokeWidth={4} opacity={0.8} />)}
              {fan >= 1 && <path d="M 1080 560 L 1160 560 M 1144 546 L 1162 560 L 1144 574" fill="none" stroke={COL.teal} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />}
            </Svg>
            <At x={654} y={625} op={fadeIn(f, fo + 30, 8)}><div style={txS(26)}>40 computers</div><div style={txS(20, GR, 600)}>сорок компьютеров</div></At>
            {f >= on && <Ic n="cloud" x={1330} y={400} s={180} sc={pop(f, on)} />}
            {f >= on && (
              <At x={1330} y={560} sc={pop(f, on + 4) * (1 + 0.06 * pulse(f, on + 24, 2, 12))}>
                <div style={{background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 12, padding: '4px 14px', ...monoS(30, NAVY, 800)}}>209.165.200.226</div>
              </At>
            )}
          </Grp>
        )}
        {/* part 2 → 3: rooms become PCs, plates become address tags */}
        {f >= ml && (
          <>
            {ROWS.map((y, i) => (
              <React.Fragment key={i}>
                <Pic src={PO('l15_2')} x={470} y={y} h={110} sc={pop(f, ml + 6 * i)} op={1 - toRouter} />
                {toRouter > 0 && (
                  <Svg op={toRouter * dim * blinkK(i)}>
                    <MiniPC x={450} y={y - 8} w={70} h={52} />
                  </Svg>
                )}
                {f >= et + 6 * i && toRouter < 1 && (
                  <Svg op={1 - toRouter}>
                    <g transform={`translate(560 ${y}) scale(${pop(f, et + 6 * i)})`}>
                      <circle r={27} fill="#fff" stroke={NAVY} strokeWidth={4} />
                      <text y={7} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={20} fill={NAVY}>{101 + i}</text>
                    </g>
                  </Svg>
                )}
                {toRouter > 0 && (
                  <At x={600} y={y} op={toRouter * dim * blinkK(i)}>
                    <div style={{background: i === 1 && f >= na && f < na + 20 ? '#FFE9A8' : '#fff', border: `3px solid ${NAVY}`, borderRadius: 10, padding: '4px 10px', width: 190, boxSizing: 'border-box', ...monoS(22, NAVY, 700)}}>{IPS[i]}</div>
                  </At>
                )}
              </React.Fragment>
            ))}
            {f >= sd && <Pic src={K('olga')} x={640} y={512 + hop(f, to + 18, 14, 20)} h={120} bottom sc={pop(f, sd)} op={1 - toRouter} />}
            {f >= to + 18 && toRouter < 1 && <Check f={f} at={to + 18} x={700} y={404} size={40} />}
            <Pic src={L('mail_secretary')} x={980} y={850 + 80 * (1 - soft(f, ml + 8, 150))} h={DESK_H} bottom op={fadeIn(f, ml + 8, 8) * (1 - toRouter)} />
            {f >= rt && <Pic src={L('router_wit')} x={980} y={850} h={260} bottom op={toRouter} style={{filter: glowF(COL.yellow, pulse(f, na + 18, 1, 10))}} />}
            {/* ledger → NAT table */}
            {f >= ml + 12 && toRouter < 1 && (
              <div style={{position: 'absolute', left: 870, top: 415, width: 220, height: 110, opacity: 1 - toRouter, transform: `scale(${pop(f, ml + 12)})`}}>
                <svg width={220} height={110} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
                  <path d="M 4 10 Q 55 0 110 10 Q 165 0 216 10 L 216 104 Q 165 94 110 104 Q 55 94 4 104 Z" fill="#FFFBF0" stroke={NAVY} strokeWidth={4} />
                  <line x1={110} y1={10} x2={110} y2={104} stroke={NAVY} strokeWidth={3} opacity={0.5} />
                </svg>
                <div style={{position: 'absolute', left: 14, top: 36, width: 200 * write, overflow: 'hidden', whiteSpace: 'nowrap', background: pulse(f, bk + 10, 2, 10) > 0.1 ? '#FFE9A8' : 'transparent', borderRadius: 6, ...txS(26, COL.purple, 800), fontStyle: 'italic'}}>5 → 102 Ольга</div>
              </div>
            )}
            {f >= rt && (
              <div style={{position: 'absolute', left: 760, top: 290, width: 440, height: 110, opacity: toRouter, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 16, boxSizing: 'border-box', boxShadow: '0 6px 0 rgba(33,41,63,0.10)'}}>
                <div style={{position: 'absolute', left: 214, top: 8, height: 86, borderLeft: `3px dashed ${GR}`}} />
                <div style={{position: 'absolute', left: 12, top: 14, width: 196, textAlign: 'center', opacity: fadeIn(f, na + 22, 6), ...monoS(22, NAVY, 700)}}>192.168.10.11</div>
                <div style={{position: 'absolute', left: 222, top: 14, width: 206, textAlign: 'center', opacity: fadeIn(f, na + 22, 6), ...monoS(22, COL.blue, 800)}}>209.165.200.226</div>
                <div style={{position: 'absolute', left: 12, top: 56, width: 196, textAlign: 'center', opacity: fadeIn(f, pa + 10, 6), ...monoS(22, NAVY, 700)}}>:51000</div>
                <div style={{position: 'absolute', left: 222, top: 56, width: 206, textAlign: 'center', opacity: fadeIn(f, pa + 10, 6), background: pulse(f, pa + 10, 2, 10) > 0.1 ? '#FFE9A8' : 'transparent', borderRadius: 6, ...monoS(22, '#B5830F', 800)}}>:5005</div>
              </div>
            )}
            {f >= ml + 16 && <Ic n="cloud" x={1420} y={420} s={150} sc={pop(f, ml + 16)} />}
            {f >= ml + 20 && toRouter < 1 && (
              <At x={1420} y={548} op={1 - toRouter} sc={pop(f, ml + 20) * (1 + 0.06 * pulse(f, et + 30, 2, 12))}>
                <div style={txS(26)}>one return address</div><div style={txS(20, GR, 600)}>один обратный адрес</div>
              </At>
            )}
            {f >= rt && (
              <At x={1420} y={548} op={toRouter} sc={1 + 0.06 * pulse(f, ys, 3, 10)}>
                <div style={{background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 12, padding: '3px 12px', boxShadow: pulse(f, ys, 3, 10) > 0.05 ? `0 0 0 6px ${COL.yellow}AA` : undefined, ...monoS(28, NAVY, 800)}}>209.165.200.226</div>
              </At>
            )}
            {/* Olga's letter and the reply */}
            {lOp > 0 && (
              <Env x={lPos[0]} y={lPos[1]} w={150} h={84} sc={f < nt + 14 ? Math.min(1, 0.5 + l1) : 1 - 0.4 * l2}>
                <div style={{position: 'relative', width: 150, height: 84}}>
                  <div style={{position: 'absolute', left: 12, top: 10, ...monoS(22, NAVY, 700), opacity: stamped ? 0.25 : 1}}>from 102</div>
                  {stamped && <div style={{position: 'absolute', left: 8, top: 6, transform: 'rotate(-8deg)', border: `3px solid ${COL.purple}`, borderRadius: 8, padding: '0 8px', ...txS(22, COL.purple, 900)}}>Пончик</div>}
                  {stamped && <div style={{position: 'absolute', left: 104, top: 40, width: 34, height: 34, borderRadius: 8, background: COL.yellow, border: `3px solid ${NAVY}`, textAlign: 'center', ...txS(22, NAVY, 900), lineHeight: '28px'}}>5</div>}
                </div>
              </Env>
            )}
            {f >= st - 6 && f < st + 20 && (
              <Svg>
                <g transform={`translate(${LETTER_AT[0] - 10} ${LETTER_AT[1] - 110 + 62 * stampD})`}>
                  <rect x={-12} y={-40} width={24} height={40} rx={8} fill="#B07A48" stroke={NAVY} strokeWidth={4} />
                  <rect x={-30} y={0} width={60} height={16} rx={4} fill="#C96B5B" stroke={NAVY} strokeWidth={4} />
                </g>
              </Svg>
            )}
            {rOp > 0 && (
              <Env x={rPos[0]} y={rPos[1]} w={170} h={84} sc={f < to ? 0.6 + 0.4 * r1 : 1 - 0.3 * r2}>
                <div style={txS(22, NAVY, 800)}>to Пончик</div>
                <div style={{marginTop: 2, width: 34, height: 30, borderRadius: 8, background: COL.yellow, border: `3px solid ${NAVY}`, textAlign: 'center', ...txS(22, NAVY, 900), lineHeight: '26px'}}>5</div>
              </Env>
            )}
            {/* the NAT envelope */}
            {eOp > 0 && (
              <Env x={ePos2[0]} y={ePos2[1]} w={260} h={84} sc={f >= gs + 4 ? 1 - 0.5 * eIn : 1} op={eOp}>
                <div style={{transform: `scaleY(${flipF})`, display: 'flex', alignItems: 'baseline', gap: 8}}>
                  <span style={txS(20, GR, 700)}>from</span>
                  <span style={monoS(20, newFrom ? COL.blue : NAVY, 800)}>{newFrom ? '209.165.200.226' : '192.168.10.11'}</span>
                </div>
                {f >= na + 2 && (
                  <div style={{marginTop: 4, transform: `scaleY(${flipP})`, background: COL.yellow, border: `3px solid ${NAVY}`, borderRadius: 8, padding: '0 8px', ...monoS(20, NAVY, 800)}}>{newPort ? ':5005' : ':51000'}</div>
                )}
              </Env>
            )}
            {f >= gs && <Pic src={PO('l02_10')} x={1420} y={680} h={70} sc={pop(f, gs)} rot={osc(f, 1.4, 4)} />}
            <BigText f={f} at={ys + 4} x={1262} y={680} text="?" size={80} color={COL.coral} rot={osc(f, 1, 6)} />
            <Svg>
              {th > 0 && <path d={thread} fill="none" stroke={COL.red} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />}
              {th >= 1 && tailLen > 0 && <path d={tail} fill="none" stroke={COL.red} strokeWidth={5} strokeLinecap="round" opacity={1 - prog(f, ct + 30, 10)} />}
            </Svg>
            {f >= ct + 18 && f < ct + 34 && <Burst f={f} at={ct + 18} x={P.s[0]} y={P.s[1]} r={40} color={COL.red} />}
          </>
        )}
        <TC f={f} a={na} out={pa - 6} term="NAT" def="Network Address Translation: many inside addresses are mapped to one or more public addresses." hl={['inside addresses', 'public addresses']} ru="внутренние адреса прячутся за общим" />
        <TC f={f} a={pa} out={ct - 6} term="PAT" def="Port Address Translation: inside hosts share one public address; conversations differ by port numbers." hl={['share one public address', 'port numbers']} ru="один общий адрес, разговоры различают по портам" />
        <TC f={f} a={ct} term="NAT and monitoring" def="NAT hides inside addresses and breaks NetFlow flows at the gateway." hl={['hides inside addresses', 'breaks NetFlow flows']} ru="за роутером не видно, кто из сорока" />
      </>
    );
  },
  bot: (f) => {
    const fo = C('b35.forty'), on = C('b35.one'), ml = C('b36.mail'), et = C('b36.ext'), sd = C('b37.send'), st = C('b37.stamp'), nt = C('b37.note'), bk = C('b38.back'), to = C('b38.to'), rt = C('b39.router'), na = C('b39.nat'), pa = C('b40.pat'), s07 = LS('s07'), ys = C('b41.yes'), ct = C('b41.cut');
    return B({
      pose: ps(f, [[0, 'explain'], [on, 'point'], [ml, 'explain'], [et, 'point'], [sd, 'point'], [st, 'point'], [nt, 'point'], [bk, 'explain'], [to, 'cheer'], [rt, 'point'], [na, 'point'], [pa, 'point'], [s07, 'idle'], [ys, 'explain']]),
      emo: em(f, [[0, 'neutral'], [to, 'happy'], [rt, 'neutral'], [ct, 'worried']]),
      gaze: gz(f, [[fo, [654, 440]], [on, [1330, 560]], [ml, [470, 520]], [et, [560, 520]], [sd, [640, 460]], [st, [1000, 740]], [nt, [980, 470]], [bk, [1360, 440]], [to, [690, 455]], [rt, [980, 700]], [na, [980, 545]], [pa, [980, 345]], [s07, STU_EYE()], [ys, [1420, 548]], [ct, [1132, 603]]]),
    });
  },
  stu: (f) => {
    const ml = C('b36.mail'), to = C('b38.to'), na = C('b39.nat'), gs = C('s07.guess'), ys = C('b41.yes'), ct = C('b41.cut');
    return S({
      pose: ps(f, [[0, 'idle'], [ml, 'think'], [to, 'thumb'], [na, 'think'], [gs, 'hand'], [ys, 'idle'], [ct, 'shrug']]),
      emo: em(f, [[0, 'neutral'], [ml, 'think'], [to, 'happy'], [na, 'think'], [ys, 'neutral'], [ct, 'surprised']]),
      gaze: gz(f, [[0, [654, 440]], [to, [690, 455]], [na, [980, 545]], [gs, BOT_EYE()], [ys, [1420, 548]], [ct, [1132, 603]]]),
    });
  },
};

/* ================================================================== 10 · alarm */
const GC: R4[] = [[572, 340, 1006, 570], [1046, 340, 1480, 570], [572, 600, 1006, 840], [1046, 600, 1480, 840]];
const DET_SPOT: P2[] = [[895, 400], [1372, 400], [895, 660], [1372, 660]];
const TOKEN: P2[] = [[936, 528], [1412, 528], [936, 790], [1412, 790]];
const TOK = ['TP', 'FP', 'TN', 'FN'];
const TOKC = [COL.green, COL.yellow, COL.green, COL.red];
/** sound arcs around a ringing detector */
const Rings: React.FC<{x: number; y: number; f: number; s?: number; op?: number}> = ({x, y, f, s = 1, op = 1}) =>
  op <= 0 ? null : (
    <g opacity={op}>
      {[0, 1, 2].map((i) => {
        const k = ((f / 10 + i / 3) % 1);
        const r = (14 + 22 * k) * s;
        return (
          <g key={i} opacity={1 - k}>
            <path d={`M ${x - 30 * s - r * 0.3} ${y - r * 0.7} Q ${x - 30 * s - r} ${y} ${x - 30 * s - r * 0.3} ${y + r * 0.7}`} fill="none" stroke={COL.red} strokeWidth={4} strokeLinecap="round" />
            <path d={`M ${x + 30 * s + r * 0.3} ${y - r * 0.7} Q ${x + 30 * s + r} ${y} ${x + 30 * s + r * 0.3} ${y + r * 0.7}`} fill="none" stroke={COL.red} strokeWidth={4} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
const alarm: SceneDef = {
  id: 'alarm',
  tint: ['#FFF1EF', '#F8D3CD'],
  Stage: ({f}) => {
    const rg = C('b42.ring'), sk = C('b42.smoke'), fi = C('b43.fire'), tp = C('b43.tp'), to = C('b44.toast'), fp = C('b44.fp'), ca = C('b45.calm'), tn = C('b45.tn'), bu = C('b46.burn'), fn = C('b46.fn'), wo = C('b46.worst'), gs = C('s08.guess'), no = C('b47.no'), po = C('b47.pos'), tr = C('b47.tr'), ne = C('b48.net'), t2 = C('b48.tp2');
    const cellA = [fi + 8, fi + 12, fi + 16, fi + 20];
    const shrink = ne < 0 ? 0 : prog(f, ne, 14);
    const gsc = 1 - 0.45 * shrink;
    // big detector flies to the TP corner
    const fly = prog(f, fi, 14);
    const bigX = lerp(960, DET_SPOT[0][0], fly), bigY = lerp(470, DET_SPOT[0][1], fly), bigH = lerp(200, 56, fly);
    const ringBig = f >= rg && f < fi ? Math.sin(f * 1.3) * 4 : 0;
    const tokenA = [tp, fp, tn, fn];
    const picA = [fi + 6, to, ca, bu];
    const ringing = [f >= fi + 10, f >= to + 10, false, false];
    const guessFlip = f >= gs && f < no + 8;
    const gFlipK = f >= gs && f < gs + 8 ? Math.abs(Math.cos(((f - gs) / 8) * Math.PI)) : f >= no && f < no + 8 ? Math.abs(Math.cos(((f - no) / 8) * Math.PI)) : 1;
    const showGuess = (f >= gs + 4 && f < no + 4);
    const hdrOut = ne;
    const tpGlow = pulse(f, t2 + 4, 3, 10);
    return (
      <>
        {/* the big detector at the start */}
        {f >= rg && f < fi + 14 && (
          <>
            <Pic src={L('smoke_detector')} x={bigX} y={bigY} h={bigH} sc={pop(f, rg)} rot={ringBig} />
            <Svg>{f < fi && <Rings x={960} y={470} f={f} s={2.6} />}</Svg>
          </>
        )}
        <BigText f={f} at={rg + 6} x={960} y={690} text="?" size={100} color={COL.coral} out={sk} rot={osc(f, 1, 6)} />
        {/* the 2×2 grid (shrinks into the corner for the example) */}
        <Grp sc={gsc} ox={572} oy={300}>
          {GC.map((c, i) => {
            if (f < cellA[i]) return null;
            const [x0, y0, x1, y1] = c;
            const red = i === 3 && f >= fn ? 0.5 + 0.5 * Math.sin(f / 4) : 0;
            const flash = pulse(f, tr + 8 + 8 * i, 1, 10);
            const glow = i === 0 ? tpGlow : 0;
            return <div key={i} style={{position: 'absolute', left: x0, top: y0, width: x1 - x0, height: y1 - y0, opacity: clamp01((f - cellA[i]) / 6), background: 'rgba(255,255,255,0.7)', border: `3px solid ${red > 0 ? COL.red : 'rgba(33,41,63,0.4)'}`, borderRadius: 20, boxSizing: 'border-box', boxShadow: red > 0 ? `0 0 0 ${6 * red}px ${COL.red}88` : flash > 0.05 || glow > 0.05 ? `0 0 0 ${7 * Math.max(flash, glow)}px ${glow > 0.05 ? COL.green : COL.yellow}AA` : undefined}} />;
          })}
          {/* pictures */}
          {f >= picA[0] && <Pic src={L('pan_fire')} x={690} y={465} h={140} sc={pop(f, picA[0])} rot={Math.sin(f / 3) * 1.5} />}
          {f >= picA[1] && <Pic src={L('toaster_burnt')} x={1165} y={470 + hop(f, to + 6, 12, 12)} h={140} sc={pop(f, picA[1])} />}
          {f >= picA[2] && <Pic src={L('tea_table')} x={690} y={728} h={130} sc={pop(f, picA[2])} />}
          {f >= picA[3] && <Pic src={L('pan_fire')} x={1165} y={728} h={140} sc={pop(f, picA[3]) * (1 + 0.05 * Math.sin(f / 2))} />}
          <Svg>
            {f >= bu + 6 && [0, 1, 2].map((i) => {
              const k = ((f - bu) / 18 + i / 3) % 1;
              return <Puff key={i} x={1150 + i * 14} y={650 - 30 * k} r={12 + 8 * k} col="#8C93A3" op={(1 - k) * 0.8} />;
            })}
            {f >= to + 6 && f < to + 40 && <Puff x={1165} y={392 - 20 * prog(f, to + 6, 30)} r={14} col="#9AA1B0" op={1 - prog(f, to + 20, 20)} />}
            {f >= ca + 8 && [0, 1].map((i) => {
              const k = ((f - ca) / 30 + i / 2) % 1;
              return <text key={i} x={DET_SPOT[2][0] + 34 + 14 * k} y={DET_SPOT[2][1] - 14 - 26 * k} fontFamily={FONT} fontWeight={900} fontSize={22 + 6 * i} fill={GR} opacity={1 - k}>z</text>;
            })}
            {ringing.map((r, i) => (r ? <Rings key={i} x={DET_SPOT[i][0]} y={DET_SPOT[i][1]} f={f} s={0.9} op={f >= po && f < po + 40 && i < 2 ? 1 : 0.9} /> : null))}
          </Svg>
          {[0, 1, 2, 3].map((i) => {
            const a = i === 0 ? fi + 10 : picA[i] + 4;
            if (f < a) return null;
            return <Pic key={i} src={L('smoke_detector')} x={DET_SPOT[i][0]} y={DET_SPOT[i][1] + (ringing[i] ? Math.sin(f * 1.3) * 2 : 0)} h={56} sc={i === 0 ? 1 : pop(f, a)} style={{filter: i >= 2 ? 'grayscale(0.6)' : glowF(COL.red, f >= po && f < po + 40 ? 0.8 : 0.25)}} />;
          })}
          <Svg>
            {f >= bu + 8 && <line x1={DET_SPOT[3][0] - 30} y1={DET_SPOT[3][1] + 22} x2={DET_SPOT[3][0] + 30} y2={DET_SPOT[3][1] - 22} stroke={COL.red} strokeWidth={6} strokeLinecap="round" opacity={fadeIn(f, bu + 8, 6)} />}
            {TOK.map((t, i) => {
              if (f < tokenA[i]) return null;
              const isGuess = i === 3 && guessFlip;
              const label = isGuess && showGuess ? 'FP?' : t;
              const col = isGuess && showGuess ? COL.yellow : TOKC[i];
              const big = i === 3 ? 1 + 0.3 * pulse(f, wo, 1, 16) : 1;
              const wob = isGuess && showGuess ? Math.sin(f / 2.5) * 10 : 0;
              return (
                <g key={i} transform={`translate(${TOKEN[i][0]} ${TOKEN[i][1]}) rotate(${wob}) scale(${pop(f, tokenA[i], 220, 12) * big * (i === 3 ? gFlipK : 1)} ${pop(f, tokenA[i], 220, 12) * big})`}>
                  <circle r={30} fill={col} stroke={NAVY} strokeWidth={4} />
                  <text y={label.length > 2 ? 8 : 9} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={label.length > 2 ? 22 : 26} fill={col === COL.yellow ? NAVY : '#fff'}>{label}</text>
                </g>
              );
            })}
          </Svg>
          {f >= wo && f < wo + 18 && <Burst f={f} at={wo} x={1263} y={720} r={60} color={COL.red} />}
          {f >= no && f < no + 16 && <StampX f={f} at={no} x={TOKEN[3][0]} y={TOKEN[3][1]} size={60} out={no + 8} />}
        </Grp>
        {/* the headers */}
        <Chip f={f} a={po + 4} out={hdrOut} x={476} y={452} en="Positive" ru="звенел" size={26} g={pulse(f, po + 4, 2, 10)} />
        <Chip f={f} a={po + 24} out={hdrOut} x={476} y={700} en="Negative" ru="молчал" size={26} />
        <Chip f={f} a={tr + 4} out={hdrOut} x={789} y={290} en="True" ru="прав" size={26} g={pulse(f, tr + 4, 2, 10)} />
        <Chip f={f} a={tr + 16} out={hdrOut} x={1263} y={290} en="False" ru="ошибся" size={26} />
        {/* the network example */}
        {f >= ne + 12 && (
          <>
            <div style={{position: 'absolute', left: 1100, top: 315, width: 420, height: 110, transform: `translateY(${-60 * (1 - soft(f, ne + 12, 160))}px)`, opacity: fadeIn(f, ne + 12, 6), background: '#FFF7E0', border: `4px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', boxShadow: '0 6px 0 rgba(33,41,63,0.10)', display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px'}}>
              <svg width={40} height={44} viewBox="0 0 40 44" style={{flex: 'none'}}><path d="M 20 4 Q 34 6 33 24 L 37 33 L 3 33 L 7 24 Q 6 6 20 4 Z" fill={COL.yellow} stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" /><circle cx={20} cy={38} r={4} fill={NAVY} /></svg>
              <div>
                <div style={txS(26)}>Olga's PC: strange DNS</div>
                <div style={txS(20, GR, 600)}>странный DNS у Ольги</div>
              </div>
            </div>
            <Mon x={1230} y={640} w={160} h={110} sc={pop(f, ne + 18)}>
              <div style={{position: 'absolute', left: 14, top: 14}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 110 - (i % 2) * 40, height: 9, borderRadius: 5, background: '#9FB2D6', marginTop: i ? 12 : 0}} />)}</div>
            </Mon>
            {f >= ne + 22 && <Ic n="bug" x={1305} y={582} s={50} sc={pop(f, ne + 22)} />}
            <Svg>
              <path d={qPath([1310, 432], [1310, 500], [1250, 562], prog(f, ne + 24, 10))} fill="none" stroke={NAVY} strokeWidth={5} strokeDasharray="10 8" />
            </Svg>
            {f >= t2 && (
              <div style={{position: 'absolute', left: 1450 - 100, top: 650 - 27, width: 200, height: 54, transform: `rotate(-8deg) scale(${1.35 - 0.35 * pop(f, t2, 260, 12)})`, opacity: clamp01((f - t2) / 3), border: `4px solid ${COL.green}`, borderRadius: 12, boxSizing: 'border-box', background: 'rgba(255,255,255,0.86)', textAlign: 'center', ...txS(26, COL.green, 900), lineHeight: '46px'}}>True Positive</div>
            )}
            {f >= t2 + 4 && f < t2 + 20 && <Burst f={f} at={t2 + 4} x={1450} y={650} r={50} color={COL.green} />}
          </>
        )}
        <TC f={f} a={sk} out={tp - 6} term="Evaluating alerts" def="Every alert gets one of four classifications: is it true or false?" hl={['four classifications']} ru="настоящая тревога или нет" />
        <TC f={f} a={tp} out={fp - 6} term="True Positive" def="The alert has been verified to be an actual security incident." hl={['actual security incident']} ru="тревога, и атака была" />
        <TC f={f} a={fp} out={tn - 6} term="False Positive" def="The alert does not indicate an actual security incident." hl={['does not indicate']} ru="тревога, а атаки не было — ложная" />
        <TC f={f} a={tn} out={fn - 6} term="True Negative" def="No security incident has occurred; the activity is benign." hl={['No security incident']} ru="тишина, и всё в порядке" />
        <TC f={f} a={fn} out={no} term="False Negative" def="An undetected incident has occurred: the dangerous case." hl={['undetected incident', 'dangerous']} ru="тишина, а атака была — опаснее всего" />
        <TC f={f} a={ne} term="True Positive" def="The alert has been verified to be an actual security incident." hl={['actual security incident']} ru="тревога, и атака была" />
      </>
    );
  },
  bot: (f) => {
    const rg = C('b42.ring'), sk = C('b42.smoke'), fi = C('b43.fire'), to = C('b44.toast'), ca = C('b45.calm'), bu = C('b46.burn'), s08 = LS('s08'), no = C('b47.no'), po = C('b47.pos'), tr = C('b47.tr'), ne = C('b48.net'), t2 = C('b48.tp2');
    return B({
      pose: ps(f, [[0, 'explain'], [sk, 'point'], [fi, 'point'], [to, 'point'], [ca, 'explain'], [bu, 'point'], [s08, 'idle'], [no, 'explain'], [po, 'point'], [tr, 'point'], [ne, 'point'], [t2, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [rg, 'surprised'], [sk, 'neutral'], [to, 'happy'], [ca, 'neutral'], [bu, 'worried'], [s08, 'neutral'], [t2, 'happy']]),
      gaze: gz(f, [[rg, [960, 470]], [fi, [690, 465]], [to, [1165, 465]], [ca, [690, 728]], [bu, [1165, 728]], [s08, STU_EYE()], [no, [1412, 790]], [po, [466, 590]], [tr, [1026, 290]], [ne, [1310, 370]], [t2, [1450, 650]]]),
    });
  },
  stu: (f) => {
    const rg = C('b42.ring'), sk = C('b42.smoke'), tp = C('b43.tp'), to = C('b44.toast'), ca = C('b45.calm'), bu = C('b46.burn'), gs = C('s08.guess'), po = C('b47.pos'), tr = C('b47.tr'), t2 = C('b48.tp2');
    return S({
      pose: ps(f, [[0, 'idle'], [tp, 'thumb'], [to, 'idle'], [ca, 'idle'], [bu, 'panic'], [gs, 'hand'], [po, 'think'], [tr, 'thumb'], [t2, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [rg, 'surprised'], [sk, 'neutral'], [to, 'happy'], [ca, 'neutral'], [bu, 'worried'], [gs, 'think'], [tr, 'happy']]),
      gaze: gz(f, [[0, [960, 470]], [tp, [690, 465]], [to, [1165, 465]], [ca, [690, 728]], [bu, [1165, 728]], [gs, BOT_EYE()], [po, [466, 590]], [tr, [1026, 290]], [t2, [1450, 650]]]),
      jump: hop(f, to + 8, 14, 18),
    });
  },
};

/* ================================================================== 11 · tuning */
const TILES = [580, 700, 820, 940, 1060, 1180];
const CHANCE = ['90%', '70%', '50%', '40%', '30%', '20%'];
const tuning: SceneDef = {
  id: 'tuning',
  tint: ['#F6F3EA', '#E6DDC6'],
  Stage: ({f}) => {
    const tu = C('b49.tune'), be = C('b49.better'), hu = C('b49.human'), as = C('s09.ask'), dm = C('b50.dom'), de = C('b50.det'), wo = C('b50.worst'), pr = C('b51.prob'), ch = C('b51.chance'), lv = C('b51.live');
    const p1 = outF(f, as, 10);
    const needle = f < tu ? 0.5 : lerp(0.5, 0.85, soft(f, tu + 4, 90));
    // tickets: 0-2 grey (toast), 3 red (fire)
    const tk = [0, 1, 2, 3].map((i) => {
      const a = be + 8 * i;
      const fall = prog(f, a, 14, (x) => x * x);
      const inTray: P2 = [940 + i * 26, 770 - i * 6];
      let pos: P2 = [lerp(980, inTray[0], fall), lerp(300, inTray[1], fall)];
      let op = f >= a ? 1 : 0;
      let chk = false;
      if (i < 3) {
        const c0 = hu + 16 * i;
        const t1 = prog(f, c0, 8), t2 = prog(f, c0 + 12, 14);
        if (f >= c0) pos = f < c0 + 12 ? [lerp(inTray[0], 1150, t1), lerp(inTray[1], 520, t1)] : arcPt(t2, 1150, 520, 1480, 790, 260);
        chk = f >= c0 + 8 && f < c0 + 12;
        if (f >= c0 + 26) op = 0;
      } else {
        const c0 = hu + 48;
        const t1 = prog(f, c0, 10);
        if (f >= c0) pos = [lerp(inTray[0], 1150, t1), lerp(inTray[1], 480, t1)];
      }
      return {pos, op, chk, a};
    });
    // dominoes
    const rise = (i: number) => soft(f, dm + 6 + 5 * i, 160);
    const goalR = soft(f, as + 16, 150);
    const rewind = prog(f, pr, 14);
    const fallAng = (i: number) => {
      if (f < de) return 0;
      const a = de + 6 + 5 * i;
      const k = prog(f, a, 8, (x) => x * x);
      const full = i === 6 ? 84 : 66;
      return full * k * (1 - rewind);
    };
    const chanceAng = (i: number) => {
      if (f < ch) return 0;
      if (i <= 2) return 22 * prog(f, ch + 6 + 10 * i, 8, (x) => x * x);
      if (i === 3) return f >= ch + 36 && f < ch + 60 ? Math.sin(((f - ch - 36) / 12) * Math.PI * 2) * 8 * (1 - (f - ch - 36) / 24) : 0;
      return 0;
    };
    const ang = (i: number) => (f < pr ? fallAng(i) : chanceAng(i));
    const push = (f >= de && f < de + 12 ? Math.sin(((f - de) / 12) * Math.PI) : 0) + (f >= ch && f < ch + 12 ? Math.sin(((f - ch) / 12) * Math.PI) : 0);
    return (
      <>
        {/* part 1: sensitivity, tickets, Max checks every one */}
        {p1 > 0 && f >= tu && (
          <Grp op={p1}>
            <Gauge f={f} x={600} y={560} v={needle} r={120} en="Rule sensitivity" ru="чувствительность правил" sc={pop(f, tu)} />
            <Svg>
              <line x1={820} y1={810} x2={1140} y2={810} stroke={NAVY} strokeWidth={6} strokeLinecap="round" opacity={fadeIn(f, tu + 4, 6)} />
              <rect x={836} y={810} width={10} height={40} fill="#A87B52" stroke={NAVY} strokeWidth={3} opacity={fadeIn(f, tu + 4, 6)} />
              <rect x={1114} y={810} width={10} height={40} fill="#A87B52" stroke={NAVY} strokeWidth={3} opacity={fadeIn(f, tu + 4, 6)} />
              <g transform={`translate(980 790) scale(${pop(f, tu + 6)})`}>
                <path d="M -120 -20 L 120 -20 L 108 20 L -108 20 Z" fill="#C9D2E3" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
              </g>
              <g transform={`translate(1480 800) scale(${pop(f, tu + 10)})`}>
                <path d="M -40 -45 L 40 -45 L 32 45 L -32 45 Z" fill="#9AA6C2" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
                <line x1={-20} y1={-30} x2={-16} y2={34} stroke={NAVY} strokeWidth={3} opacity={0.5} />
                <line x1={20} y1={-30} x2={16} y2={34} stroke={NAVY} strokeWidth={3} opacity={0.5} />
              </g>
            </Svg>
            <Pic src={K('max')} x={1290} y={850} h={260} bottom sc={pop(f, tu + 8)} />
            {f >= tu + 14 && <Pic src={L('magnifier')} x={1206} y={668 + (f >= hu && f < hu + 64 ? Math.sin(f / 4) * 4 : 0)} h={90} rot={-20} sc={pop(f, tu + 14)} />}
            {tk.map((t, i) => (t.op > 0 ? (
              <div key={i} style={{position: 'absolute', left: t.pos[0] - 32, top: t.pos[1] - 42, width: 64, height: 84, background: i === 3 ? '#FFE3E1' : '#fff', border: `3px solid ${i === 3 ? COL.red : NAVY}`, borderRadius: 8, boxSizing: 'border-box', boxShadow: '0 4px 0 rgba(33,41,63,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${(i - 1.5) * 6}deg)`}}>
                {i < 3 ? (
                  <svg width={40} height={40} viewBox="0 0 40 40"><rect x={6} y={8} width={28} height={26} rx={8} fill="#6B4A2E" stroke={NAVY} strokeWidth={3} /><circle cx={14} cy={18} r={2.5} fill="#3A2818" /><circle cx={24} cy={24} r={2.5} fill="#3A2818" /></svg>
                ) : (
                  <svg width={40} height={44} viewBox="0 0 40 44"><path d="M 20 4 C 30 14 34 22 30 32 C 27 40 13 40 10 32 C 7 24 12 18 15 12 C 17 18 20 20 22 18 C 24 14 22 8 20 4 Z" fill={COL.coral} stroke={NAVY} strokeWidth={3} strokeLinejoin="round" /></svg>
                )}
              </div>
            ) : null))}
            {tk.map((t, i) => (t.chk ? <Check key={'c' + i} f={f} at={hu + 16 * i + 8} x={1196} y={482} size={44} /> : null))}
            <BigText f={f} at={hu + 58} x={1196} y={440} text="!" size={60} color={COL.red} rot={osc(f, 1, 6)} />
          </Grp>
        )}
        {/* part 2: a row of dominoes (the hacker and the goal wait while the student asks) */}
        {f >= as + 10 && (
          <>
            <BigText f={f} at={as + 24} x={885} y={540} text="?" size={110} color={COL.coral} out={dm} rot={osc(f, 1, 6)} />
            <Pic src={K('hacker')} x={450 + 14 * push} y={850} h={200} bottom op={fadeIn(f, as + 10, 8)} rot={6 * push} />
            <Svg>
              {TILES.map((x, i) => {
                const r = rise(i);
                if (r <= 0.01) return null;
                return (
                  <g key={i} transform={`translate(0 ${170 * (1 - r)}) rotate(${ang(i)} ${x + 28} 850)`} opacity={clamp01(r * 3)}>
                    <rect x={x - 28} y={680} width={56} height={170} rx={8} fill="#fff" stroke={NAVY} strokeWidth={4} />
                    <line x1={x - 20} y1={765} x2={x + 20} y2={765} stroke={NAVY} strokeWidth={3} />
                    {[[-10, 712], [10, 732], [-10, 800], [10, 800], [0, 820]].map(([dx, dy], k) => <circle key={k} cx={x + dx} cy={dy} r={5} fill={NAVY} />)}
                  </g>
                );
              })}
              {goalR > 0.01 && (
                <g transform={`translate(0 ${210 * (1 - goalR)}) rotate(${ang(6)} 1355 850)`} opacity={clamp01(goalR * 3)} style={{filter: glowF(COL.yellow, 0.6)}}>
                  <rect x={1285} y={640} width={70} height={210} rx={10} fill={COL.yellow} stroke={NAVY} strokeWidth={4} />
                  <ellipse cx={1320} cy={712} rx={20} ry={7} fill="#9FB2D6" stroke={NAVY} strokeWidth={3} />
                  <path d="M 1300 712 L 1300 752 Q 1320 762 1340 752 L 1340 712" fill="#9FB2D6" stroke={NAVY} strokeWidth={3} />
                  <path d="M 1300 732 Q 1320 742 1340 732" fill="none" stroke={NAVY} strokeWidth={3} />
                </g>
              )}
              {f >= pr && CHANCE.map((t, i) => {
                const a = pr + 10 + 4 * i;
                if (f < a) return null;
                const x = i < 5 ? TILES[i + 1] : 1320;
                const y = i < 5 ? 600 : 590;
                const g = f >= ch && i <= 2 ? pulse(f, ch + 4 + 10 * i, 1, 10) : 0;
                return (
                  <g key={i} transform={`translate(${x} ${y}) scale(${pop(f, a, 220, 12) * (1 + 0.15 * g)})`}>
                    <rect x={-37} y={-22} width={74} height={44} rx={12} fill={g > 0.1 ? COL.green : '#fff'} stroke={NAVY} strokeWidth={3.5} />
                    <text y={9} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={24} fill={NAVY}>{t}</text>
                  </g>
                );
              })}
            </Svg>
            {f >= de + 44 && f < de + 62 && <Burst f={f} at={de + 44} x={1450} y={800} r={60} color={COL.red} />}
            {f >= ch + 44 && <Check f={f} at={ch + 44} x={940} y={515} size={64} />}
          </>
        )}
        <Chip f={f} a={wo} out={pr} x={1300} y={560} en="worst case" ru="худший случай" bg="#FFE3E1" />
        {f >= lv && (
          <Chip f={f} a={lv} x={1180} y={480} en="live" ru="на ходу" dot={Math.floor(f / 10) % 2 ? COL.red : '#fff'} />
        )}
        <TC f={f} a={tu} out={as} term="Alert evaluation" def="Detection rules should be overly conservative: skilled analysts investigate the alerts." hl={['overly conservative', 'analysts investigate']} ru="лучше лишняя тревога; каждую проверяет человек" />
        <TC f={f} a={de} out={pr - 6} term="Deterministic analysis" def="For an exploit to succeed, all prior steps must succeed: it describes the worst case." hl={['all prior steps must succeed', 'worst case']} ru="все шаги удались — худший случай" />
        <TC f={f} a={pr} term="Probabilistic analysis" def="Estimates the likelihood that the next step succeeds; useful in real time." hl={['likelihood that the next step', 'real time']} ru="шанс следующего шага, оценка на ходу" />
      </>
    );
  },
  bot: (f) => {
    const tu = C('b49.tune'), be = C('b49.better'), hu = C('b49.human'), s09 = LS('s09'), dm = C('b50.dom'), de = C('b50.det'), wo = C('b50.worst'), pr = C('b51.prob'), ch = C('b51.chance'), lv = C('b51.live');
    return B({
      pose: ps(f, [[0, 'explain'], [be, 'point'], [hu, 'point'], [s09, 'idle'], [dm, 'explain'], [de, 'point'], [pr, 'explain'], [ch, 'point'], [lv, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [wo, 'worried'], [pr, 'neutral'], [lv, 'happy']]),
      gaze: gz(f, [[tu, [600, 520]], [be, [980, 600]], [hu, [1250, 600]], [s09, STU_EYE()], [dm, [880, 760]], [de, [1100, 780]], [pr, [900, 600]], [ch, [820, 700]], [lv, [1180, 480]]]),
    });
  },
  stu: (f) => {
    const be = C('b49.better'), hu = C('b49.human'), as = C('s09.ask'), de = C('b50.det'), ch = C('b51.chance'), lv = C('b51.live');
    return S({
      pose: ps(f, [[0, 'idle'], [be, 'think'], [hu, 'thumb'], [as, 'hand'], [de, 'idle'], [ch, 'think'], [lv, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [hu, 'happy'], [as, 'think'], [de, 'surprised'], [ch, 'think'], [lv, 'happy']]),
      gaze: gz(f, [[0, [600, 520]], [be, [980, 600]], [hu, [1250, 600]], [as, BOT_EYE()], [de, [1100, 780]], [ch, [820, 700]], [lv, [1180, 480]]]),
      jump: hop(f, lv + 4, 14, 24),
    });
  },
};

/* ================================================================== 12 · recap */
const RCX = [590, 860, 1130, 1400];
const RCARDS: {pics: [string, number, number, number][]; en: string[]; ru: string}[] = [
  {pics: [[PO('l14_1'), 95, 70, 92]], en: ['Syslog + NTP'], ru: 'журналы — в одно место, часы — по NTP'},
  {pics: [[PO('l12_9'), 70, 50, 52], [L('guest_book'), 170, 50, 46], [L('video_recorder'), 70, 112, 42], [L('chart_easel'), 170, 110, 56]], en: ['4 types of data'], ru: 'тревоги, разговоры, пакеты, статистика'},
  {pics: [[L('siem_machine'), 72, 80, 62], [L('robot_arm'), 178, 78, 66]], en: ['SIEM links,', 'SOAR acts'], ru: 'связывает · действует сам'},
  {pics: [[L('smoke_detector'), 70, 70, 50], [L('pan_fire'), 172, 76, 76]], en: ['False Negative'], ru: 'тишина при атаке — опаснее всего'},
];
const recap: SceneDef = {
  id: 'recap',
  tint: ['#EEF1FB', '#D9DFF5'],
  Stage: ({f}) => {
    const r = [C('b52.r1'), C('b52.r2'), C('b52.r3'), C('b52.r4')], got = C('s10.got'), nx = C('b53.next');
    const cur = r.reduce((k, a, i) => (f >= a ? i : k), -1);
    return (
      <>
        <TC f={f} a={r[0] - 10} term="Remember" ru="запомним" small />
        {RCX.map((x, i) => {
          if (f < r[i]) return null;
          const p = pop(f, r[i], 170, 12);
          const c = RCARDS[i];
          const glow = (i === cur && f < got) || pulse(f, nx + 6 * i, 1, 14) > 0.1;
          return (
            <div key={i} style={{position: 'absolute', left: x - 125, top: 420 + hop(f, got + 3 * i, 12, 16), width: 250, height: 340, transform: `scale(${p})`, background: '#fff', border: `5px solid ${NAVY}`, borderRadius: 20, boxSizing: 'border-box', boxShadow: glow ? `0 0 0 7px ${COL.yellow}, 0 8px 0 rgba(33,41,63,0.10)` : '0 8px 0 rgba(33,41,63,0.10)', overflow: 'hidden'}}>
              <div style={{position: 'absolute', left: 0, top: 0, width: 240, height: 150}}>
                {c.pics.map(([src, px, py, ph], k) => <Pic key={k} src={src} x={px} y={py} h={ph} rot={glow ? osc(f, 1.2, 3, k) : 0} />)}
                {i === 0 && <Ic n="clock" x={180} y={72} s={70} />}
              </div>
              <div style={{position: 'absolute', left: 12, top: 160, width: 216, textAlign: 'center'}}>
                {c.en.map((t, k) => <div key={k} style={{...txS(26), whiteSpace: 'normal'}}>{t}</div>)}
                <div style={{...txS(20, GR, 600), whiteSpace: 'normal', marginTop: 8, lineHeight: 1.25}}>{c.ru}</div>
              </div>
              <div style={{position: 'absolute', left: 8, top: 8, width: 40, height: 40, borderRadius: 20, background: COL.yellow, border: `4px solid ${NAVY}`, boxSizing: 'border-box', textAlign: 'center', ...txS(22, NAVY, 900), lineHeight: '32px'}}>{i + 1}</div>
            </div>
          );
        })}
        {r.map((a, i) => (f >= a + 4 && f < a + 20 ? <Burst key={i} f={f} at={a + 4} x={RCX[i]} y={420} r={50} color={COL.yellow} /> : null))}
      </>
    );
  },
  bot: (f) => {
    const r = [C('b52.r1'), C('b52.r2'), C('b52.r3'), C('b52.r4')], s10 = LS('s10'), nx = C('b53.next');
    return B({
      pose: ps(f, [[0, 'explain'], [r[1], 'point'], [r[2] - 4, 'explain'], [r[2] + 4, 'point'], [r[3] - 4, 'explain'], [r[3] + 4, 'point'], [s10, 'idle'], [nx, 'wave']]),
      emo: em(f, [[0, 'neutral'], [s10, 'happy']]),
      gaze: gz(f, [[0, [590, 590]], [r[1], [860, 590]], [r[2], [1130, 590]], [r[3], [1400, 590]], [s10, STU_EYE()], [nx, [960, 600]]]),
    });
  },
  stu: (f) => {
    const got = C('s10.got'), nx = C('b53.next');
    return S({
      pose: ps(f, [[0, 'think'], [got, 'thumb'], [nx, 'idle']]),
      emo: em(f, [[0, 'think'], [got, 'happy']]),
      gaze: gz(f, [[0, [960, 590]], [got, BOT_EYE()], [nx, BOT_EYE()]]),
      jump: hop(f, got, 16, 40),
    });
  },
};

export const LP12: LectureDef = {
  id: 'lp12',
  num: 12,
  title: 'Logs, Data and Alerts',
  titleRu: 'Журналы, данные и тревоги',
  tl: TLJ,
  dir: 'lp12',
  man: {},
  scenes: [traces, clocks, data, sources, siem, onion, van, tor, nat, alarm, tuning, recap],
};
