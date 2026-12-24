/* Part 8 of the main video: System Defense and Access Control. 18 scenes, one big metaphor each. */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import SIZES from '../data/img_sizes.json';
import TLJ from '../data/lp08_timeline.json';
import {C, COL, LS, NAVY, at, clamp01, fadeIn, lerp, osc, pop, prog, soft} from '../lib/anim';
import {BigText, Burst, Check, FONT, HL, HText, NoSign, StampX} from '../lib/ui';
import {Box, Gauge, Ic, List, Packet, Paper, Phone, Pic, Win, Zone, shake} from '../lib/kit';
import {Emo} from '../lib/Char';
import {B, BOT_EYE, LectureDef, S, STU_EYE, SceneDef} from '../scenes/common';

/* ------------------------------------------------------------------ small helpers */
type P2 = [number, number];
const SZ = SIZES as unknown as Record<string, [number, number]>;
const GR = '#66728C';
const ar = (src: string) => (SZ[src] ? SZ[src][0] / SZ[src][1] : 1);
const wOf = (src: string, h: number) => h * ar(src);
const L = (n: string) => 'lp08/' + n;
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
/** walk along points [x, y, startFrame] (each leg d frames) */
const walk = (f: number, pts: [number, number, number][], d = 16): P2 => {
  let x = pts[0][0], y = pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const t = prog(f, pts[i][2], d);
    if (t <= 0) break;
    x = lerp(x, pts[i][0], t); y = lerp(y, pts[i][1], t);
  }
  return [x, y];
};
/** point at share t of a polyline */
const along = (pts: P2[], t: number): P2 => {
  const seg: number[] = [];
  let tot = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
  let r = clamp01(t) * tot;
  for (let i = 0; i < seg.length; i++) {
    if (r <= seg[i] || i === seg.length - 1) { const k = seg[i] ? Math.min(1, r / seg[i]) : 0; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; }
    r -= seg[i];
  }
  return pts[pts.length - 1];
};
const polyD = (pts: P2[]) => pts.map(([x, y], i) => (i ? 'L ' : 'M ') + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ');
const polyLen = (pts: P2[]) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

const Svg: React.FC<{op?: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({op = 1, children, style}) =>
  op <= 0 ? null : <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: Math.min(1, op), ...style}}>{children}</svg>;
/** full-stage group: transform around (ox, oy) */
const Grp: React.FC<{sc?: number; op?: number; ox?: number; oy?: number; rot?: number; dx?: number; dy?: number; filter?: string; children?: React.ReactNode}> = ({sc = 1, op = 1, ox = 960, oy = 540, rot = 0, dx = 0, dy = 0, filter, children}) =>
  op <= 0.001 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: Math.min(1, op), transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${sc})`, transformOrigin: `${ox}px ${oy}px`, filter}}>{children}</div>
  );
/** camera zoom around (ox, oy): keyframes [frame, scale] */
function Cam0({f, k, ox, oy, d = 20, s0 = 1, children}: {f: number; k: [number, number][]; ox: number; oy: number; d?: number; s0?: number; children?: React.ReactNode}) {
  let s = s0;
  for (const [a, v] of k) {
    const t = prog(f, a, d);
    if (t <= 0) break;
    s = lerp(s, v, t);
  }
  return <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: `${ox}px ${oy}px`}}>{children}</div>;
}

/** label chip centred at (x, y): EN bold over a small RU line */
function Chip({f, a, out, x, y, en, ru, ru2, ruAt, ru2Col = '#3F8F2F', dot, check, g = 0, gc = COL.yellow, w, size = 28, bg = '#fff', icon}: {f: number; a: number; out?: number; x: number; y: number; en: string; ru?: string; ru2?: string; ruAt?: number; ru2Col?: string; dot?: string; check?: number; g?: number; gc?: string; w?: number; size?: number; bg?: string; icon?: React.ReactNode}) {
  if (f < a) return null;
  const p = pop(f, a, 180, 13);
  const op = out !== undefined ? outF(f, out) : 1;
  if (op <= 0) return null;
  const ck = check !== undefined && f >= check ? pop(f, check, 220, 12) : 0;
  const swap = ru2 !== undefined && ruAt !== undefined ? prog(f, ruAt, 10) : 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p * (1 + 0.07 * g)})`, opacity: op * clamp01(p * 2), fontFamily: FONT, whiteSpace: 'nowrap'}}>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, width: w, boxSizing: 'border-box', background: bg, border: `3px solid ${NAVY}`, borderRadius: 16, padding: '4px 18px 6px', boxShadow: `0 0 0 ${7 * g}px ${gc}99, 0 5px 0 rgba(33,41,63,0.10)`}}>
        {dot && <div style={{width: 18, height: 18, borderRadius: 9, background: dot, border: `3px solid ${NAVY}`, flex: 'none'}} />}
        {icon}
        {ck > 0 && (
          <svg width={34 * Math.min(1, ck)} height={34} viewBox="0 0 34 34" style={{flex: 'none', overflow: 'visible'}}>
            <circle cx={17} cy={17} r={15} fill={COL.green} stroke={NAVY} strokeWidth={3} />
            <path d="M9 17.5 L15 23 L25 11" stroke="#fff" strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
        <div style={{textAlign: 'center'}}>
          <div style={{fontSize: size, fontWeight: 800, color: NAVY, lineHeight: 1.08}}>{en}</div>
          {ru && swap < 1 && <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.15, opacity: 1 - swap, height: swap > 0 ? 24 * (1 - swap) : undefined, overflow: 'hidden'}}>{ru}</div>}
          {ru2 && swap > 0 && <div style={{fontSize: 21, fontWeight: 700, color: ru2Col, lineHeight: 1.15, opacity: swap}}>{ru2}</div>}
        </div>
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
/** a chain of term cards: each replaces the previous one */
function TCs({f, cards}: {f: number; cards: {a: number; term: string; def?: string; ru?: string; hl?: string[]; small?: boolean}[]}) {
  return <>{cards.map((c, i) => <TC key={i} f={f} {...c} out={cards[i + 1] ? cards[i + 1].a - 6 : undefined} />)}</>;
}

/** speech bubble box centred at (x, y) with a tail to (tx, ty) */
function SBub({f, a, out, x, y, w, h, lines, ru, tx, ty, size = 28, bg = '#fff', col = NAVY, children}: {f: number; a: number; out?: number; x: number; y: number; w: number; h: number; lines?: string[]; ru?: string; tx?: number; ty?: number; size?: number; bg?: string; col?: string; children?: React.ReactNode}) {
  if (f < a) return null;
  const p = pop(f, a, 200, 12);
  const op = out !== undefined ? outF(f, out, 6) : 1;
  if (op <= 0) return null;
  let tail: React.ReactNode = null;
  if (tx !== undefined && ty !== undefined) {
    const side = Math.abs(ty - y) < h / 2 ? (tx > x ? 'r' : 'l') : ty > y ? 'b' : 't';
    if (side === 'b' || side === 't') {
      const bx = Math.max(x - w / 2 + 40, Math.min(x + w / 2 - 40, lerp(x, tx, 0.6)));
      const by = side === 'b' ? y + h / 2 - 3 : y - h / 2 + 3;
      tail = <path d={`M ${bx - 17} ${by} L ${tx} ${ty} L ${bx + 17} ${by}`} fill={bg} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />;
    } else {
      const by = Math.max(y - h / 2 + 30, Math.min(y + h / 2 - 30, lerp(y, ty, 0.6)));
      const bx = side === 'r' ? x + w / 2 - 3 : x - w / 2 + 3;
      tail = <path d={`M ${bx} ${by - 15} L ${tx} ${ty} L ${bx} ${by + 15}`} fill={bg} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />;
    }
  }
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: op, transform: `scale(${p})`, transformOrigin: `${tx ?? x}px ${ty ?? y}px`}}>
      {tail && <Svg>{tail}</Svg>}
      <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', background: bg, border: `4px solid ${NAVY}`, borderRadius: 26, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, textAlign: 'center', boxShadow: '0 6px 0 rgba(33,41,63,0.10)'}}>
        {(lines ?? []).map((t, i) => <div key={i} style={{fontSize: size, fontWeight: 800, color: col, lineHeight: 1.12, whiteSpace: 'nowrap'}}>{t}</div>)}
        {ru && <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.2, marginTop: 3, whiteSpace: 'nowrap'}}>{ru}</div>}
      </div>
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
/** dust puffs left and right of a foot point, for a thud */
const Dust: React.FC<{f: number; a: number; x: number; y: number; w?: number}> = ({f, a, x, y, w = 60}) => {
  const t = (f - a) / 16;
  if (t < 0 || t > 1) return null;
  return <Svg>{[-1, 1].map((s) => <Puff key={s} x={x + s * (w * 0.5 + 26 * t)} y={y - 8 - 10 * t} r={8 + 9 * t} op={(1 - t) * 0.9} col="#F1EDE4" />)}</Svg>;
};

/** desktop monitor: screen w×h centred at (x, y), stand below */
function Mon({x, y, w, h, scr = '#CFE3FF', op = 1, sc = 1, rot = 0, stand = 18, children}: {x: number; y: number; w: number; h: number; scr?: string; op?: number; sc?: number; rot?: number; stand?: number; children?: React.ReactNode}) {
  if (op <= 0 || sc <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h + stand + 12, opacity: op, transform: `rotate(${rot}deg) scale(${sc})`, transformOrigin: '50% 100%'}}>
      <div style={{position: 'absolute', left: w / 2 - w * 0.08, top: h - 6, width: w * 0.16, height: stand + 8, background: '#9AA6C2', border: `4px solid ${NAVY}`, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: w / 2 - w * 0.22, top: h + stand - 2, width: w * 0.44, height: 14, background: '#9AA6C2', border: `4px solid ${NAVY}`, borderRadius: 7, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, background: '#3B4766', border: `5px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', boxShadow: '0 6px 0 rgba(33,41,63,0.12)'}}>
        <div style={{position: 'absolute', left: 6, top: 6, right: 6, bottom: 6, background: scr, borderRadius: 7, overflow: 'hidden'}}>{children}</div>
        <div style={{position: 'absolute', left: 12, top: 11, width: '28%', height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.5)'}} />
      </div>
    </div>
  );
}

/** padlock centred at (x, y), height s. open 0..1 lifts the shackle; red when open, green when shut (unless col) */
function Lock({x, y, s = 40, open = 0, col, op = 1, sc = 1, rot = 0}: {x: number; y: number; s?: number; open?: number; col?: string; op?: number; sc?: number; rot?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  const c = col ?? (open > 0.5 ? COL.red : COL.green);
  return (
    <svg width={s} height={s} viewBox="-50 -50 100 100" style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', opacity: op, transform: `rotate(${rot}deg) scale(${sc})`}}>
      <g transform={`translate(${-20} ${-14 * open}) rotate(${-38 * open} 0 0) translate(20 0)`}>
        <path d="M -20 -2 V -22 A 20 20 0 0 1 20 -22 V -2" fill="none" stroke={NAVY} strokeWidth={13} strokeLinecap="round" />
        <path d="M -20 -2 V -22 A 20 20 0 0 1 20 -22 V -2" fill="none" stroke="#C6CFDF" strokeWidth={5} strokeLinecap="round" />
      </g>
      <rect x={-32} y={-8} width={64} height={52} rx={10} fill={c} stroke={NAVY} strokeWidth={6} />
      <rect x={-24} y={-2} width={14} height={6} rx={3} fill="#fff" opacity={0.5} />
      <circle cx={0} cy={13} r={7} fill={NAVY} />
      <rect x={-3} y={15} width={6} height={15} rx={2} fill={NAVY} />
    </svg>
  );
}

/** ID card / badge centred at (x, y): photo square + lines + coloured stripe on top */
function IdCard({x, y, w = 180, h = 110, stripe = COL.blue, op = 1, sc = 1, rot = 0, glow = 0, gc = COL.yellow, photo = '#FFD9B8', mark}: {x: number; y: number; w?: number; h?: number; stripe?: string; op?: number; sc?: number; rot?: number; glow?: number; gc?: string; photo?: string; mark?: React.ReactNode}) {
  if (op <= 0 || sc <= 0.001) return null;
  const k = w / 180;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: op, transform: `rotate(${rot}deg) scale(${sc})`, filter: glowF(gc, glow)}}>
      <svg width={w} height={h} style={{overflow: 'visible'}}>
        <rect x={3} y={3} width={w - 6} height={h - 6} rx={12 * k} fill="#fff" stroke={NAVY} strokeWidth={4} />
        <path d={`M 3 ${15 + 12 * k} V ${12 * k + 3} Q 3 3 ${12 * k + 3} 3 H ${w - 12 * k - 3} Q ${w - 3} 3 ${w - 3} ${12 * k + 3} V ${15 + 12 * k} Z`} fill={stripe} stroke={NAVY} strokeWidth={4} />
        <rect x={14 * k} y={h * 0.36} width={w * 0.27} height={h * 0.5} rx={6} fill="#DCE6F7" stroke={NAVY} strokeWidth={3} />
        <circle cx={14 * k + w * 0.135} cy={h * 0.52} r={h * 0.09} fill={photo} stroke={NAVY} strokeWidth={2.5} />
        <path d={`M ${14 * k + w * 0.045} ${h * 0.84} Q ${14 * k + w * 0.135} ${h * 0.62} ${14 * k + w * 0.225} ${h * 0.84}`} fill={photo} stroke={NAVY} strokeWidth={2.5} />
        {[0.44, 0.6, 0.76].map((t, i) => <rect key={i} x={w * 0.42} y={h * t} width={w * (i === 1 ? 0.36 : 0.48)} height={Math.max(4, h * 0.07)} rx={3} fill="#C2CCDC" />)}
      </svg>
      {mark}
    </div>
  );
}

/** fingerprint drawn with arcs, centred at (x, y), size s */
const Finger: React.FC<{x: number; y: number; s: number; col?: string; op?: number; sw?: number}> = ({x, y, s, col = NAVY, op = 1, sw = 3}) =>
  op <= 0 ? null : (
    <svg width={s} height={s} viewBox="-50 -50 100 100" style={{position: 'absolute', left: x - s / 2, top: y - s / 2, opacity: op, overflow: 'visible'}}>
      {[10, 18, 26, 34, 42].map((r, i) => <path key={i} d={`M ${-r * 0.8} ${r * 0.55} A ${r} ${r * 1.15} 0 1 1 ${r * 0.8} ${r * 0.55}`} fill="none" stroke={col} strokeWidth={sw * (100 / s) * 2.2} strokeLinecap="round" strokeDasharray={i % 2 ? '30 6' : undefined} />)}
      <path d="M 0 -4 V 14" stroke={col} strokeWidth={sw * (100 / s) * 2.2} strokeLinecap="round" />
    </svg>
  );

/** Wi-Fi arcs pointing up, centred at the base (x, y) */
const Wifi: React.FC<{x: number; y: number; s?: number; op?: number; col?: string; rot?: number; lit?: number}> = ({x, y, s = 30, op = 1, col = COL.blue, rot = 0, lit = 3}) =>
  op <= 0 ? null : (
    <svg width={s * 2} height={s * 2} viewBox="-50 -50 100 100" style={{position: 'absolute', left: x - s, top: y - s, opacity: op, overflow: 'visible', transform: `rotate(${rot}deg)`}}>
      <circle cx={0} cy={36} r={8} fill={col} stroke={NAVY} strokeWidth={4} />
      {[24, 46, 68].map((r, i) => <path key={i} d={`M ${-r * 0.7} ${36 - r * 0.7} A ${r} ${r} 0 0 1 ${r * 0.7} ${36 - r * 0.7}`} fill="none" stroke={i < lit ? col : '#C6CFDF'} strokeWidth={9} strokeLinecap="round" />)}
    </svg>
  );

/** green tick in a circle (small, inline svg element for Svg layers) */
const TickG: React.FC<{x: number; y: number; r?: number; sc?: number; col?: string}> = ({x, y, r = 14, sc = 1, col = COL.green}) =>
  sc <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <circle r={r} fill={col} stroke={NAVY} strokeWidth={3} />
      <path d={`M ${-r * 0.45} 0 L ${-r * 0.1} ${r * 0.35} L ${r * 0.5} ${-r * 0.35}`} stroke="#fff" strokeWidth={r * 0.28} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
const CrossR: React.FC<{x: number; y: number; r?: number; sc?: number}> = ({x, y, r = 14, sc = 1}) =>
  sc <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <circle r={r} fill={COL.red} stroke={NAVY} strokeWidth={3} />
      <path d={`M ${-r * 0.38} ${-r * 0.38} L ${r * 0.38} ${r * 0.38} M ${r * 0.38} ${-r * 0.38} L ${-r * 0.38} ${r * 0.38}`} stroke="#fff" strokeWidth={r * 0.26} strokeLinecap="round" />
    </g>
  );
/** status LED (svg element) */
const Led: React.FC<{x: number; y: number; r?: number; col: string; glow?: number}> = ({x, y, r = 8, col, glow = 0}) => (
  <g>
    {glow > 0.02 && <circle cx={x} cy={y} r={r * (1.6 + glow)} fill={col} opacity={0.35 * glow} />}
    <circle cx={x} cy={y} r={r} fill={col} stroke={NAVY} strokeWidth={3} />
    <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.3} fill="#fff" opacity={0.7} />
  </g>
);

/** wooden office door in its frame: box x0..x0+w, y0..y0+h; open 0..1 swings the leaf on its left hinge */
function WoodDoor({x0, y0, w, h, open = 0, light = '#FFE9A8', col = '#C98B55', op = 1}: {x0: number; y0: number; w: number; h: number; open?: number; light?: string; col?: string; op?: number}) {
  if (op <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x0 - 14, top: y0 - 14, width: w + 28, height: h + 14, opacity: op}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: w + 28, height: h + 14, background: '#8A5A33', border: `4px solid ${NAVY}`, borderBottom: 'none', borderRadius: '10px 10px 0 0', boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: 14, top: 14, width: w, height: h, background: open > 0.01 ? light : '#5E3C22', boxShadow: open > 0.01 ? `inset 0 0 30px ${light}` : undefined}} />
      <div style={{position: 'absolute', left: 14, top: 14, width: w, height: h, transformOrigin: '0% 50%', transform: `perspective(700px) rotateY(${-72 * open}deg)`, background: `linear-gradient(90deg, ${col} 0%, #B87A48 100%)`, border: `4px solid ${NAVY}`, boxSizing: 'border-box'}}>
        <div style={{position: 'absolute', left: '14%', top: '7%', width: '72%', height: '36%', border: `3px solid ${NAVY}`, borderRadius: 8, background: 'rgba(255,255,255,0.10)'}} />
        <div style={{position: 'absolute', left: '14%', top: '50%', width: '72%', height: '42%', border: `3px solid ${NAVY}`, borderRadius: 8, background: 'rgba(255,255,255,0.10)'}} />
        <div style={{position: 'absolute', right: '9%', top: '50%', width: 30, height: 12, marginTop: -6, borderRadius: 6, background: COL.yellow, border: `3px solid ${NAVY}`}} />
      </div>
    </div>
  );
}

/** small notebook with scribbles, centred at (x, y) */
const NoteBk: React.FC<{x: number; y: number; w?: number; h?: number; op?: number; sc?: number; rot?: number; flip?: number}> = ({x, y, w = 46, h = 58, op = 1, sc = 1, rot = 0, flip = 0}) =>
  op <= 0 || sc <= 0.001 ? null : (
    <svg width={w} height={h} style={{position: 'absolute', left: x - w / 2, top: y - h / 2, overflow: 'visible', opacity: op, transform: `rotate(${rot}deg) scale(${sc})`}}>
      <rect x={2} y={2} width={w - 4} height={h - 4} rx={6} fill="#FFF3C4" stroke={NAVY} strokeWidth={3.5} />
      <rect x={2} y={2} width={9} height={h - 4} rx={3} fill={COL.coral} stroke={NAVY} strokeWidth={3} />
      {[0.28, 0.45, 0.62, 0.79].map((t, i) => <path key={i} d={`M 16 ${h * t} q 5 -4 9 0 t 9 0 t 8 0`} stroke={NAVY} strokeWidth={2.2} fill="none" opacity={0.7} />)}
      {flip > 0 && flip < 1 && <rect x={11 + (w - 13) * flip * 0.5} y={4} width={(w - 15) * (1 - flip)} height={h - 8} fill="#fff" stroke={NAVY} strokeWidth={2.5} />}
    </svg>
  );

/** sparkle star (svg element) */
const Spark: React.FC<{x: number; y: number; r: number; op?: number; col?: string}> = ({x, y, r, op = 1, col = '#FFF6C9'}) =>
  op <= 0 || r <= 0 ? null : <path d={`M ${x} ${y - r} L ${x + r * 0.28} ${y - r * 0.28} L ${x + r} ${y} L ${x + r * 0.28} ${y + r * 0.28} L ${x} ${y + r} L ${x - r * 0.28} ${y + r * 0.28} L ${x - r} ${y} L ${x - r * 0.28} ${y - r * 0.28} Z`} fill={col} stroke={NAVY} strokeWidth={2.5} opacity={op} />;

/** ring pulse (svg element): grows from r0 for d frames from a */
const Ring: React.FC<{f: number; a: number; x: number; y: number; r0?: number; r1?: number; d?: number; col?: string; w?: number}> = ({f, a, x, y, r0 = 10, r1 = 60, d = 16, col = COL.yellow, w = 6}) => {
  const t = (f - a) / d;
  if (t < 0 || t > 1) return null;
  return <circle cx={x} cy={y} r={lerp(r0, r1, t)} fill="none" stroke={col} strokeWidth={w * (1 - t) + 1} opacity={1 - t} />;
};

/** quadratic bezier path drawn to share p */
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
const bq = (p0: P2, c: P2, p1: P2, t: number): P2 => [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1]];
const bqY = (p0: P2, c: P2, p1: P2, x: number) => {
  let best = p0[1], bd = 1e9;
  for (let i = 0; i <= 120; i++) {
    const [px, py] = bq(p0, c, p1, i / 120);
    const d = Math.abs(px - x);
    if (d < bd) { bd = d; best = py; }
  }
  return best;
};
/** fall with gravity from h px above, then a small bounce */
const dropY = (f: number, a: number, h = 110, d = 14) => {
  if (f < a) return -h;
  const t = (f - a) / d;
  if (t < 1) return -h * (1 - t * t);
  const b = f - a - d;
  return b < 10 ? -12 * Math.sin((b / 10) * Math.PI) : 0;
};
/** everything inside is clipped below the line y (things rise out of the floor) */
const Above: React.FC<{y: number; children?: React.ReactNode}> = ({y, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: y, overflow: 'hidden'}}>{children}</div>
);

/* =================================================================== 1 LINK: from the fence to the pass */
const link: SceneDef = {
  id: 'link',
  tint: ['#EEF3FB', '#D6E2F5'],
  Stage: ({f}) => {
    const pl = C('b01.plan'), bu = C('b01.build'), fe = C('b01.fence'), ba = C('b01.badge');
    const up1 = soft(f, pl, 120), up2 = soft(f, pl + 7, 120);
    const fh = 90, fw = wOf(L('fence'), fh);
    const n = Math.max(4, Math.round(720 / fw));
    const fx0 = 800 - ((n - 1) * fw) / 2;
    const facH = 300, facW = wOf(K('factory'), facH);
    const chX = 1060 - facW / 2 + facW * 0.8, chY = 740 - facH + facH * 0.08;
    const swing = f >= ba ? 7 * Math.sin((f - ba) / 7) * Math.exp(-(f - ba) / 45) : 0;
    return (
      <>
        <Svg op={clamp01(up2 * 1.5)}>
          {[0, 1, 2].map((i) => {
            const q = (((f - pl) / 40 + i / 3) % 1 + 1) % 1;
            return <Puff key={i} x={chX + 16 * q} y={chY - 46 * q} r={7 + 9 * q} op={(1 - q) * 0.9} col="#F4F6FB" />;
          })}
        </Svg>
        <Pic src={PO('l02_2')} x={720} y={740 + 60 * (1 - up1)} h={260} bottom op={clamp01(up1 * 1.6)} />
        <Pic src={K('factory')} x={1060} y={740 + 60 * (1 - up2)} h={facH} bottom op={clamp01(up2 * 1.6)} />
        <Above y={852}>
          {Array.from({length: n}).map((_, i) => {
            const r = soft(f, fe + i * 5, 170);
            return r <= 0 ? null : <Pic key={i} src={L('fence')} x={fx0 + i * fw} y={850 + (fh + 6) * (1 - r)} h={fh} bottom />;
          })}
        </Above>
        {Array.from({length: n}).map((_, i) => <Dust key={i} f={f} a={fe + i * 5 + 5} x={fx0 + i * fw} y={850} w={fw * 0.7} />)}
        <Pic src={K('max')} x={1420} y={850 + hop(f, ba, 14, 16)} h={240} bottom sc={pop(f, bu, 170, 11)} rot={(f >= bu ? -6 * (1 - prog(f, bu + 8, 14)) : 0) + osc(f, 2.4, 0.8)} />
        <Grp sc={pop(f, ba, 200, 10)} rot={swing} ox={1420} oy={470}>
          <Ic n="idcard" x={1420} y={525} s={110} />
        </Grp>
        <Svg>{f >= ba + 8 && <Spark x={1466} y={486} r={15 * pulse(f, ba + 8, 1, 18)} />}</Svg>
      </>
    );
  },
  bot: (f) => {
    const fe = C('b01.fence'), ba = C('b01.badge');
    return B({pose: ps(f, [[0, 'explain'], [fe, 'point'], [ba, 'cheer']]), emo: em(f, [[0, 'neutral'], [ba, 'happy']]), gaze: gz(f, [[0, [890, 620]], [fe, [800, 805]], [ba, [1420, 525]]])});
  },
  stu: (f) => {
    const bu = C('b01.build'), ba = C('b01.badge');
    return S({pose: ps(f, [[0, 'idle'], [bu, 'think'], [ba, 'thumb']]), emo: em(f, [[0, 'neutral'], [ba, 'happy']]), gaze: gz(f, [[0, [1060, 600]], [bu, [1420, 700]], [ba, [1420, 525]]]), jump: hop(f, ba, 14, 20)});
  },
};

/* =================================================================== 2 CONTROLS: the museum and its three kinds of protection */
/** museum: fence, mantrap, guard and vase case stand on y 850 (x = centre) */
const MU = {fence: 520, fenceH: 170, mant: 800, mantH: 300, guard: 1040, guardH: 300, vase: 1290, vaseH: 360};
/** mantrap doors as shares of the picture box: [x0, x1, y0, y1] */
const MANT_L = [0.14, 0.34, 0.42, 0.91], MANT_R = [0.66, 0.86, 0.42, 0.91], MANT_LAMP = [0.5, 0.077], MANT_BAR = [[0.237, 0.348], [0.768, 0.348]];
const vH0 = (i: number) => [60, 110, 160][i];
/** clip the children to a stage box (camera moves never leave the stage) */
const ClipBox: React.FC<{x0: number; y0: number; x1: number; y1: number; children?: React.ReactNode}> = ({x0, y0, x1, y1, children}) => (
  <div style={{position: 'absolute', left: x0, top: y0, width: x1 - x0, height: y1 - y0, overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: -x0, top: -y0, width: 1920, height: 1080}}>{children}</div>
  </div>
);
const VASE_TAG = [0.5, 0.86];
function MuseumWall({f, a}: {f: number; a: number}) {
  const up = soft(f, a, 120);
  if (up <= 0) return null;
  const col = (x: number) => (
    <g transform={`translate(0 ${30 * (1 - up)})`}>
      <rect x={x - 26} y={318} width={52} height={22} rx={4} fill="#EFE3CC" stroke={NAVY} strokeWidth={4} />
      <rect x={x - 20} y={340} width={40} height={470} fill="#F6EDDC" stroke={NAVY} strokeWidth={4} />
      {[-10, 0, 10].map((d) => <line key={d} x1={x + d} y1={350} x2={x + d} y2={800} stroke="#D9C7A6" strokeWidth={3} />)}
      <rect x={x - 28} y={810} width={56} height={30} rx={4} fill="#EFE3CC" stroke={NAVY} strokeWidth={4} />
    </g>
  );
  return (
    <Svg op={clamp01(up * 1.4)}>
      <rect x={400} y={300} width={1140} height={550} rx={22} fill="#F5ECDD" stroke="rgba(33,41,63,0.18)" strokeWidth={4} />
      {[380, 460, 540, 620, 700, 780].map((y, i) => <line key={y} x1={404} y1={y} x2={1536} y2={y} stroke="#E8D9C0" strokeWidth={3} />)}
      {[0, 1, 2, 3, 4, 5, 6].flatMap((r) => [0, 1, 2, 3, 4, 5, 6, 7].map((c) => <line key={r + '_' + c} x1={460 + c * 150 + (r % 2) * 75} y1={300 + r * 80} x2={460 + c * 150 + (r % 2) * 75} y2={380 + r * 80} stroke="#E8D9C0" strokeWidth={3} />))}
      <rect x={400} y={826} width={1140} height={24} fill="#E0CBA6" stroke="rgba(33,41,63,0.18)" strokeWidth={3} />
      {col(430)}{col(1510)}
    </Svg>
  );
}
/** a rules card with a pictogram (svg element), k = 0 background check, 1 training, 2 procedures */
const RuleCard: React.FC<{x: number; y: number; k: number; dy?: number; op?: number}> = ({x, y, k, dy = 0, op = 1}) =>
  op <= 0 ? null : (
    <g transform={`translate(${x} ${y + dy})`} opacity={op}>
      <rect x={-50} y={-62} width={100} height={124} rx={8} fill="#fff" stroke={NAVY} strokeWidth={4} />
      {k === 0 && (
        <g>
          <circle cx={-8} cy={-14} r={14} fill="#FFD9B8" stroke={NAVY} strokeWidth={3.5} />
          <path d="M -32 30 Q -32 6 -8 6 Q 16 6 16 30 Z" fill={COL.blue} stroke={NAVY} strokeWidth={3.5} />
          <circle cx={18} cy={-6} r={12} fill="#DDF3FF" stroke={NAVY} strokeWidth={4} />
          <line x1={27} y1={3} x2={38} y2={16} stroke={NAVY} strokeWidth={6} strokeLinecap="round" />
        </g>
      )}
      {k === 1 && (
        <g>
          <path d="M -34 6 L 0 14 L 34 6 V 38 L 0 46 L -34 38 Z" fill={COL.teal} stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
          <line x1={0} y1={14} x2={0} y2={46} stroke={NAVY} strokeWidth={3} />
          <path d="M -30 -18 L 0 -32 L 30 -18 L 0 -4 Z" fill={NAVY} />
          <rect x={-14} y={-14} width={28} height={12} fill={NAVY} />
          <line x1={24} y1={-16} x2={24} y2={0} stroke={COL.yellow} strokeWidth={3.5} />
        </g>
      )}
      {k === 2 && (
        <g>
          {[-30, -6, 18].map((yy, i) => (
            <g key={i}>
              <rect x={-34} y={yy - 8} width={16} height={16} rx={3} fill="#fff" stroke={NAVY} strokeWidth={3} />
              <path d={`M -31 ${yy} L -26 ${yy + 5} L -19 ${yy - 5}`} stroke={COL.green} strokeWidth={3.5} fill="none" strokeLinecap="round" />
              <rect x={-10} y={yy - 4} width={i === 1 ? 32 : 42} height={7} rx={3} fill="#C2CCDC" />
            </g>
          ))}
        </g>
      )}
      <circle cx={0} cy={-62} r={8} fill={COL.red} stroke={NAVY} strokeWidth={3} />
    </g>
  );
const controls: SceneDef = {
  id: 'controls',
  tint: ['#F7F1E6', '#EADCC2'],
  Stage: ({f}) => {
    const mu = C('b02.museum'), th = C('b02.three'), gu = C('b03.guard'), fe = C('b03.fence'), ca = C('b03.cams'), mt = C('b03.mantrap'), ph = C('b03.phys');
    const pc = C('b04.pc'), en = C('b04.enc'), fw = C('b04.fw'), lo = C('b04.logic');
    const ru = C('b05.rules'), ad = C('b05.admin');
    const gs = C('s01.guess'), no = C('b06.no'), inpc = C('b06.inpc'), pa = C('b06.paper');
    const aOut = prog(f, pc, 8), bOut = prog(f, ru, 8), cOut = prog(f, gs, 8);
    // phase A geometry
    const mW = wOf(L('mantrap'), MU.mantH), mX0 = MU.mant - mW / 2, mY0 = 850 - MU.mantH;
    const vW = wOf(L('vase_case'), MU.vaseH), vX0 = MU.vase - vW / 2, vY0 = 850 - MU.vaseH;
    const gR = f >= gu + 10 ? 4 * Math.sin((f - gu - 10) / 6) * Math.exp(-(f - gu - 10) / 30) : 0;
    const camRot = f >= ca ? 12 * Math.sin(((f - ca) / 45) * Math.PI) : 0;
    const mtT = f - mt;
    const cyc = mtT < 0 ? -1 : Math.floor(mtT / 22) % 3;
    const lCol = cyc === 0 ? COL.green : COL.red, rCol = cyc === 2 ? COL.green : COL.red;
    const lamp = cyc === 1 && mtT % 8 < 4;
    const sens = f >= ca && Math.floor((f - ca) / 9) % 2 === 0;
    const tag = pulse(f, ph + 4, 2, 10);
    const dots = Math.min(6, Math.max(0, Math.floor((f - pc - 14) / 4)));
    const scr = prog(f, en, 10);
    // phase D: the camera picture
    const camFly = prog(f, no + 8, 26);
    const camP: P2 = f < no + 8 ? [960, 340 + 25 * prog(f, gs + 20, 18) + hop(f, no, 10, 26)] : bq([960, 340], [820, 250], [690, 560], camFly);
    const camH = lerp(110, 90, camFly);
    return (
      <>
        {/* ---------- phase A: the museum hall */}
        <Grp sc={1 - 0.1 * aOut} op={1 - aOut} ox={960} oy={600}>
          <ClipBox x0={380} y0={240} x1={1560} y1={860}>
          <Cam0 f={f} k={[[gu, 1.05], [pc, 1]]} ox={1290} oy={640} d={24}>
            <MuseumWall f={f} a={mu} />
            <Above y={852}>
              {f >= fe && <Pic src={L('fence')} x={MU.fence} y={850 + (MU.fenceH + 6) * (1 - soft(f, fe, 170))} h={MU.fenceH} bottom />}
              {f >= gu && <Pic src={L('museum_guard')} x={MU.guard} y={850 + (MU.guardH + 6) * (1 - soft(f, gu, 150))} h={MU.guardH} bottom rot={gR} />}
            </Above>
            <Dust f={f} a={fe + 6} x={MU.fence} y={850} w={200} />
            {/* mantrap with its two doors */}
            {f >= mt && (
              <Grp sc={pop(f, mt, 170, 12)} ox={MU.mant} oy={850}>
                <Pic src={L('mantrap')} x={MU.mant} y={850} h={MU.mantH} bottom />
                <Svg>
                  {[[MANT_L, lCol], [MANT_R, rCol]].map(([d, c], i) => {
                    const q = d as number[];
                    return <rect key={i} x={mX0 + q[0] * mW} y={mY0 + q[2] * MU.mantH} width={(q[1] - q[0]) * mW} height={(q[3] - q[2]) * MU.mantH} rx={6} fill={c as string} opacity={0.26} />;
                  })}
                  {MANT_BAR.map(([bx, by], i) => <rect key={'b' + i} x={mX0 + (bx - 0.062) * mW} y={mY0 + (by - 0.017) * MU.mantH} width={0.124 * mW} height={0.034 * MU.mantH} rx={5} fill={i === 0 ? lCol : rCol} stroke={NAVY} strokeWidth={2.5} />)}
                  {lamp && <circle cx={mX0 + MANT_LAMP[0] * mW} cy={mY0 + MANT_LAMP[1] * MU.mantH} r={20} fill={COL.red} opacity={0.6} />}
                </Svg>
              </Grp>
            )}
            {/* vase case drops in */}
            {f >= mu + 6 && <Pic src={L('vase_case')} x={MU.vase} y={850 + dropY(f, mu + 6, 110)} h={MU.vaseH} bottom />}
            <Dust f={f} a={mu + 20} x={MU.vase} y={850} w={vW * 0.8} />
            <Svg op={f >= mu + 24 ? 1 : 0}>
              {[0, 1, 2].map((i) => {
                const q = (((f - mu) / 34 + i / 3) % 1 + 1) % 1;
                return <Spark key={i} x={MU.vase + [-30, 26, 4][i]} y={vY0 + vH0(i)} r={10 * Math.sin(q * Math.PI)} />;
              })}
              {f >= ph - 30 && (
                <g transform={`translate(${vX0 + VASE_TAG[0] * vW} ${vY0 + VASE_TAG[1] * MU.vaseH}) scale(${1 + 0.25 * tag})`}>
                  <rect x={-20} y={-13} width={40} height={26} rx={5} fill={COL.yellow} stroke={NAVY} strokeWidth={3} />
                  <path d="M -10 -4 Q -4 -9 2 -4 M -12 2 Q -4 -6 4 2" stroke={NAVY} strokeWidth={2.5} fill="none" />
                  <circle cx={11} cy={0} r={4} fill={tag > 0.1 ? COL.green : '#fff'} stroke={NAVY} strokeWidth={2} />
                </g>
              )}
            </Svg>
            {/* camera on its bracket + motion sensor */}
            {f >= ca && (
              <>
                <Svg>
                  <rect x={1528} y={378} width={22} height={46} rx={5} fill="#9AA6C2" stroke={NAVY} strokeWidth={4} />
                  <rect x={1500} y={394} width={34} height={14} fill="#C6CFDF" stroke={NAVY} strokeWidth={3.5} />
                </Svg>
                <Pic src={PO('l10_5')} x={1480} y={400} h={95} sc={pop(f, ca, 180, 12)} rot={camRot} />
              </>
            )}
            {f >= ca && (
              <Svg>
                <g transform={`translate(1180 330) scale(${pop(f, ca + 4, 180, 12)})`}>
                  <path d="M -25 6 A 25 22 0 0 1 25 6 Z" fill="#fff" stroke={NAVY} strokeWidth={4} />
                  <rect x={-28} y={4} width={56} height={10} rx={4} fill="#C6CFDF" stroke={NAVY} strokeWidth={3.5} />
                  <circle cx={0} cy={-4} r={5} fill={sens ? COL.red : '#F4C7C7'} stroke={NAVY} strokeWidth={2} />
                  {sens && [16, 26].map((r) => <path key={r} d={`M ${-r * 0.7} ${14 + r * 0.6} A ${r} ${r} 0 0 0 ${r * 0.7} ${14 + r * 0.6}`} fill="none" stroke={COL.red} strokeWidth={3} opacity={0.7} />)}
                </g>
              </Svg>
            )}
          </Cam0>
          </ClipBox>
        </Grp>
        <BigText f={f} at={th} out={th + 30} x={700} y={360} text="3" size={110} />
        <Chip f={f} a={mt + 6} out={pc} x={MU.mant} y={480} w={300} en="Mantrap" ru="шлюз на входе" />

        {/* ---------- phase B: the museum's computer */}
        <Grp sc={(0.85 + 0.15 * pop(f, pc + 8, 170, 12)) * (1 - 0.1 * bOut)} op={vis(f, pc + 8, ru, 8)} ox={960} oy={560}>
          <Mon x={960} y={490} w={460} h={300} stand={70} scr="#DCEBFF">
            <div style={{position: 'absolute', left: 60, top: 26, width: 326, height: 96, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 14, display: 'flex', alignItems: 'center', gap: 14, padding: '0 16px', boxSizing: 'border-box'}}>
              <svg width={46} height={46} viewBox="0 0 100 100"><circle cx={50} cy={32} r={20} fill="#FFD9B8" stroke={NAVY} strokeWidth={6} /><path d="M14 94 Q14 58 50 58 Q86 58 86 94 Z" fill={COL.blue} stroke={NAVY} strokeWidth={6} /></svg>
              <div style={{flex: 1, height: 46, background: '#F1F4FA', border: `3px solid ${NAVY}`, borderRadius: 10, fontFamily: FONT, fontWeight: 900, fontSize: 34, letterSpacing: 4, color: NAVY, lineHeight: '40px', paddingLeft: 10}}>{'•'.repeat(dots)}</div>
            </div>
            <div style={{position: 'absolute', left: 60, top: 150, width: 326, height: 100, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', padding: '12px 16px', fontFamily: 'Menlo, "DejaVu Sans Mono", monospace', fontWeight: 800, fontSize: 26, color: scr > 0.5 ? COL.red : NAVY}}>
              {scr < 0.5 ? (
                <>
                  <div style={{height: 12, width: 230, borderRadius: 6, background: '#C2CCDC', marginTop: 8}} />
                  <div style={{height: 12, width: 170, borderRadius: 6, background: '#C2CCDC', marginTop: 14}} />
                  <div style={{height: 12, width: 210, borderRadius: 6, background: '#C2CCDC', marginTop: 14}} />
                </>
              ) : (
                <>
                  <div>#%@&$x7!</div>
                  <div>k@9%#&$q</div>
                </>
              )}
            </div>
          </Mon>
          <Lock x={1148} y={598} s={52} open={1 - prog(f, en + 8, 8)} sc={pop(f, en + 2, 200, 12)} />
          <Grp sc={pop(f, pc + 12, 190, 12)} ox={560} oy={560}><Ic n="key" x={560} y={555} s={160} rot={osc(f, 2.5, 5)} /></Grp>
          <Chip f={f} a={pc + 16} x={560} y={705} en="password" ru="пароль" />
          <Chip f={f} a={en + 4} x={960} y={795} en="encryption" ru="шифрование" />
          <Grp sc={pop(f, fw, 190, 12)} ox={1380} oy={560}><Ic n="wall" x={1380} y={555} s={170} /></Grp>
          <Chip f={f} a={fw + 4} x={1380} y={705} en="firewall" ru="файрвол" />
          {[0, 1, 2].map((i) => {
            const a = fw + 10 + i * 14, t = f - a;
            if (t < 0 || t > 30) return null;
            const x = t < 9 ? lerp(1538, 1488, t / 9) : lerp(1488, 1532, (t - 9) / 21);
            const y = 560 + (i - 1) * 34 + (t < 9 ? 0 : ((t - 9) / 21) ** 2 * 60);
            return <Packet key={i} x={x} y={y} bad op={t < 9 ? 1 : 1 - (t - 9) / 21} />;
          })}
          {[0, 1, 2].map((i) => <Burst key={i} f={f} at={fw + 19 + i * 14} x={1478} y={560 + (i - 1) * 34} r={30} color={COL.red} n={6} />)}
        </Grp>

        {/* ---------- phase C: rules for the staff */}
        <Grp sc={(0.85 + 0.15 * pop(f, ru + 8, 170, 12)) * (1 - 0.1 * cOut)} op={vis(f, ru + 8, gs, 8)} ox={760} oy={560}>
          <Svg>
            <line x1={630} y1={660} x2={596} y2={800} stroke="#A86F40" strokeWidth={12} strokeLinecap="round" />
            <line x1={890} y1={660} x2={924} y2={800} stroke="#A86F40" strokeWidth={12} strokeLinecap="round" />
            <line x1={760} y1={660} x2={760} y2={790} stroke="#8A5A33" strokeWidth={10} strokeLinecap="round" />
            <rect x={560} y={370} width={400} height={300} rx={14} fill="#A86F40" stroke={NAVY} strokeWidth={5} />
            <rect x={576} y={386} width={368} height={268} rx={8} fill="#E2B77E" stroke={NAVY} strokeWidth={3} />
            {[[600, 420], [700, 610], [880, 440], [910, 630], [640, 520]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill="#C89A5E" />)}
            {[0, 1, 2].map((k) => {
              const a = ru + 14 + k * 6;
              return <RuleCard key={k} x={650 + k * 110} y={524} k={k} dy={-30 * (1 - prog(f, a, 8))} op={f < a ? 0 : 1} />;
            })}
          </Svg>
          <List f={f} a={ru + 12} x={1250} y={560} w={460} rows={[['Policies', 'правила'], ['Procedures', 'порядок работы'], ['Hiring, background checks', 'проверка при найме'], ['Training', 'обучение']]} />
        </Grp>

        {/* ---------- phase D: the trap and the three cards */}
        {f >= gs && (
          <>
            {[0, 1, 2].map((i) => {
              const x = [590, 960, 1330][i];
              const g = i === 0 ? pulse(f, no + 30, 1, 20) : i === 1 ? pulse(f, inpc, 2, 14) : pulse(f, pa, 2, 14);
              const t = [['Physical', 'можно потрогать'], ['Logical', 'в компьютере'], ['Administrative', 'на бумаге']][i];
              return (
                <Grp key={i} sc={pop(f, gs + 8 + i * 6, 170, 12)} ox={x} oy={640}>
                  <Box x={x} y={640} w={340} h={380} style={{boxShadow: `0 0 0 ${8 * g}px ${COL.yellow}AA, 0 6px 0 rgba(33,41,63,0.10)`}} />
                  <div style={{position: 'absolute', left: x - 170, top: 738, width: 340, textAlign: 'center', fontFamily: FONT}}>
                    <div style={{fontSize: 30, fontWeight: 800, color: NAVY, lineHeight: 1.1}}>{t[0]}</div>
                    <div style={{fontSize: 22, fontWeight: 600, color: GR, lineHeight: 1.2}}>{t[1]}</div>
                  </div>
                </Grp>
              );
            })}
            <Pic src={L('museum_guard')} x={530} y={715} h={220} bottom sc={pop(f, gs + 12, 170, 12)} />
            <Grp sc={pop(f, gs + 18, 170, 12)} ox={960} oy={600}>
              <Mon x={960} y={588} w={220} h={140} stand={22} scr="#DCEBFF">
                <div style={{position: 'absolute', left: 30, top: 34, width: 148, height: 16, borderRadius: 8, background: '#C2CCDC'}} />
                <div style={{position: 'absolute', left: 30, top: 66, width: 110, height: 16, borderRadius: 8, background: '#C2CCDC'}} />
              </Mon>
              <Lock x={1050} y={650} s={56} open={1 - prog(f, inpc + 6, 8)} />
            </Grp>
            <Grp sc={pop(f, gs + 24, 170, 12)} rot={f >= pa ? 4 * Math.sin((f - pa) / 3) * Math.exp(-(f - pa) / 20) : 0} ox={1330} oy={700}>
              <Svg>
                <path d="M 1262 506 H 1378 L 1402 530 V 700 H 1262 Z" fill="#fff" stroke={NAVY} strokeWidth={5} strokeLinejoin="round" />
                <path d="M 1378 506 V 530 H 1402" fill="#DCE6F7" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
                <rect x={1282} y={532} width={70} height={12} rx={5} fill={NAVY} />
                {[566, 596, 626, 656].map((y, i) => <g key={y}><circle cx={1290} cy={y} r={6} fill={COL.yellow} stroke={NAVY} strokeWidth={2.5} /><rect x={1304} y={y - 5} width={i % 2 ? 60 : 78} height={10} rx={5} fill="#C2CCDC" /></g>)}
              </Svg>
            </Grp>
            {f >= no + 8 && <Svg><TickG x={702} y={757} r={17} sc={pop(f, no + 34, 220, 12)} /></Svg>}
            {/* the camera: guess (drifts to Logical), then flies into Physical */}
            <Grp sc={pop(f, gs + 28, 180, 12)} ox={960} oy={340}>
              <Pic src={PO('l10_5')} x={camP[0]} y={camP[1]} h={camH} rot={f < no + 8 ? osc(f, 1.6, 4) : 0} />
            </Grp>
            <Dust f={f} a={no + 34} x={690} y={606} w={90} />
            <BigText f={f} at={gs + 32} out={no + 4} x={1070} y={330} text="?" size={60} />
          </>
        )}

        <TCs f={f} cards={[
          {a: ph, term: 'Physical access controls', def: 'Actual barriers that prevent physical contact with systems: guards, fences, cameras, motion detectors, mantraps, RFID tags.', ru: 'физическая защита — то, что можно потрогать', hl: ['Actual barriers']},
          {a: lo, term: 'Logical (technical) controls', def: 'Hardware and software that manage access: passwords, encryption, firewalls, ACLs, IDS.', ru: 'логическая защита — техника и программы в компьютере', hl: ['Hardware and software']},
          {a: ad, term: 'Administrative controls', def: 'Policies and procedures for people: hiring, background checks, training.', ru: 'административная защита — правила для персонала', hl: ['Policies and procedures']},
          {a: no, term: 'Three kinds of controls', def: 'Physical · Logical (technical) · Administrative', ru: 'потрогать · в компьютере · на бумаге', hl: ['Physical']},
        ]} />
      </>
    );
  },
  bot: (f) => {
    const mt = C('b03.mantrap'), pc = C('b04.pc'), ru = C('b05.rules'), s1 = LS('s01'), no = C('b06.no'), inpc = C('b06.inpc'), pa = C('b06.paper');
    return B({
      pose: ps(f, [[0, 'explain'], [mt, 'point'], [pc, 'point'], [ru, 'explain'], [s1, 'idle'], [no, 'point'], [pa, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [s1, 'think'], [no, 'neutral'], [pa, 'proud']]),
      gaze: gz(f, [[0, [1330, 640]], [mt, [860, 650]], [pc, [960, 490]], [ru, [760, 520]], [s1, STU_EYE()], [no, [590, 640]], [inpc, [960, 640]], [pa, [1330, 640]]]),
    });
  },
  stu: (f) => {
    const mt = C('b03.mantrap'), lo = C('b04.logic'), gs = C('s01.guess'), no = C('b06.no'), pa = C('b06.paper');
    return S({
      pose: ps(f, [[0, 'idle'], [lo, 'think'], [gs, 'hand'], [no, 'shrug'], [pa, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [mt, 'surprised'], [lo, 'think'], [gs, 'think'], [no, 'surprised'], [pa, 'happy']]),
      gaze: gz(f, [[0, [1330, 640]], [mt, [860, 650]], [lo, [960, 490]], [gs, [960, 360]], [no, BOT_EYE()], [pa, [1330, 640]]]),
      jump: hop(f, pa, 14, 22),
    });
  },
};

/* =================================================================== 3 BIOMETRICS: the finger is the pass */
const FRR: [P2, P2, P2] = [[980, 505], [1280, 490], [1480, 300]];
const FAR: [P2, P2, P2] = [[980, 300], [1180, 490], [1480, 505]];
const better = (q: [P2, P2, P2]): [P2, P2, P2] => q.map(([x, y]) => [x, 520 - (520 - y) * 0.5]) as [P2, P2, P2];
const knobX = (a: number) => 1230 + (a / 50) * 190;
const biometrics: SceneDef = {
  id: 'biometrics',
  tint: ['#EEF7F4', '#D3EBE3'],
  Stage: ({f}) => {
    const sc0 = C('b07.card') - 16;
    const ca = C('b07.card'), fi = C('b07.finger'), bi = C('b07.bio'), li = C('b07.list');
    const er = C('b08.err'), rj = C('b08.rej'), ac = C('b09.acc'), wo = C('b09.worse');
    const st = C('b10.strict'), so = C('b10.soft'), cr = C('b11.cross'), ce = C('b11.cer'), lw = C('b11.low');
    // knob angle (deg): + strict, - soft
    const ang = at<number>(f, [[0, 0]]) + 50 * prog(f, rj, 14) - 100 * prog(f, ac, 14) + 100 * prog(f, st, 14) - 100 * prog(f, so, 14) + 50 * prog(f, cr, 14);
    const mx = knobX(ang);
    const gOn = prog(f, er + 4, 12);
    const blueP = prog(f, rj + 6, 20), redP = prog(f, ac + 6, 20);
    const yB = bqY(FRR[0], FRR[1], FRR[2], mx), yR = bqY(FAR[0], FAR[1], FAR[2], mx);
    const cross: P2 = [1230, bqY(FRR[0], FRR[1], FRR[2], 1230)];
    const nb = better(FRR), nr = better(FAR);
    const cross2: P2 = [1230, bqY(nb[0], nb[1], nb[2], 1230)];
    // Olga walks to the scanner and back
    const oX = f < rj ? 1010 : f < rj + 44 ? lerp(1010, 870, prog(f, rj, 14)) : lerp(870, 1010, prog(f, rj + 44, 16));
    const oSh = shake(f, rj + 22, 16, 8);
    // hacker: waits; at acc fades to the front, goes through the door; back at strict
    const hOut1 = prog(f, ac, 6), hIn2 = prog(f, ac + 6, 6), hGo = prog(f, ac + 30, 12), hBack = prog(f, st, 8);
    const scanCol = f >= ac + 16 && f < ac + 50 ? COL.green : f >= rj + 18 && f < rj + 44 ? COL.red : COL.teal;
    const door = f < ac + 20 ? 0 : f < ac + 46 ? prog(f, ac + 20, 10) : 1 - prog(f, ac + 46, 8);
    // stolen card
    const hand = f - (ca + 10);
    const handP: P2 = hand < 0 ? [1150, 560] : hand < 14 ? arcPt(prog(f, ca + 10, 14), 1150, 560, 780, 600, 70) : arcPt(prog(f, ca + 26, 14), 780, 600, 1150, 560, 70);
    const cardP: P2 = f < ca + 24 ? [730, 650] : [handP[0] - 50, handP[1] + 38];
    const handOp = vis(f, ca + 10, ca + 40, 6);
    const icons = vis(f, li, er, 8);
    const knobOn = pop(f, er + 6, 180, 12);
    return (
      <>
        {/* door + scanner */}
        <WoodDoor x0={464} y0={534} w={172} h={316} open={door} op={fadeIn(f, sc0, 10)} />
        {f >= fi && (
          <Grp sc={pop(f, fi, 180, 12)} ox={730} oy={650}>
            <Pic src={L('finger_scanner')} x={730} y={650} h={150} />
            <Svg>
              <rect x={704} y={651} width={52} height={46} rx={8} fill={scanCol} opacity={0.4 + 0.15 * Math.sin(f / 5)} />
              <circle cx={730 + 0.27 * 112} cy={575 + 0.37 * 150} r={6} fill={scanCol} stroke={NAVY} strokeWidth={2} />
            </Svg>
          </Grp>
        )}
        {/* the stolen ID card */}
        {f >= ca && f < ca + 40 && <IdCard x={cardP[0]} y={cardP[1]} w={130} h={82} stripe={COL.yellow} sc={pop(f, ca, 200, 12)} op={outF(f, ca + 34, 6)} />}
        {handOp > 0 && <Pic src={PO('l10_1')} x={handP[0]} y={handP[1]} h={100} op={handOp} />}
        {/* queue: Olga and the hacker */}
        <Pic src={K('olga')} x={oX + oSh} y={850 + (f >= rj && f < rj + 44 ? hop(f, rj, 14, 8) : 0)} h={230} bottom op={fadeIn(f, sc0, 10)} />
        <Pic src={K('hacker')} x={1170} y={850} h={230} bottom op={fadeIn(f, sc0, 10) * (f < ac ? 1 : f < st ? 1 - hOut1 : hBack)} />
        {f >= ac + 6 && f < ac + 44 && <Pic src={K('hacker')} x={lerp(870, 830, hGo)} y={850} h={230} bottom op={hIn2 * (1 - hGo)} />}
        <BigText f={f} at={rj + 20} out={rj + 48} x={870} y={566} text="✕" size={60} color={COL.red} />
        <Dust f={f} a={ac + 52} x={550} y={850} w={180} />
        {/* biometric kinds */}
        {icons > 0 && (
          <Grp op={icons}>
            {[0, 1, 2, 3, 4].map((i) => {
              const x = 1010 + i * 115, y = 330 + osc(f, 2, 3, i);
              const s = pop(f, li + i * 5, 190, 12);
              if (s <= 0.001) return null;
              return (
                <Grp key={i} sc={s} ox={x} oy={y}>
                  {i === 0 && (
                    <Svg>
                      <circle cx={x} cy={y} r={32} fill="#FFD9B8" stroke={NAVY} strokeWidth={4} />
                      <circle cx={x - 11} cy={y - 5} r={4} fill={NAVY} /><circle cx={x + 11} cy={y - 5} r={4} fill={NAVY} />
                      <path d={`M ${x - 10} ${y + 12} Q ${x} ${y + 19} ${x + 10} ${y + 12}`} stroke={NAVY} strokeWidth={3.5} fill="none" strokeLinecap="round" />
                      <path d={`M ${x - 40} ${y - 26} V ${y - 40} H ${x - 26} M ${x + 26} ${y - 40} H ${x + 40} V ${y - 26} M ${x + 40} ${y + 26} V ${y + 40} H ${x + 26} M ${x - 26} ${y + 40} H ${x - 40} V ${y + 26}`} stroke={COL.teal} strokeWidth={5} fill="none" strokeLinecap="round" />
                    </Svg>
                  )}
                  {i === 1 && (
                    <>
                      <Svg><circle cx={x} cy={y} r={38} fill="#fff" stroke={NAVY} strokeWidth={4} /></Svg>
                      <Finger x={x} y={y} s={56} col={COL.teal} sw={2.4} />
                    </>
                  )}
                  {i === 2 && <Ic n="eye" x={x} y={y} s={80} />}
                  {i === 3 && <Pic src={PO('l02_6')} x={x} y={y} h={80} />}
                  {i === 4 && <Pic src={PO('l02_8')} x={x} y={y} h={80} rot={-14} />}
                </Grp>
              );
            })}
          </Grp>
        )}
        {/* the graph */}
        {gOn > 0 && (
          <Svg op={gOn}>
            <path d={`M 960 ${520 - 240 * gOn} V 520 H ${960 + 540 * gOn}`} stroke={NAVY} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {gOn > 0.95 && <path d="M 1488 510 L 1506 520 L 1488 530 Z" fill={NAVY} />}
            {blueP > 0 && <path d={qPath(FRR[0][0], FRR[0][1], FRR[1][0], FRR[1][1], FRR[2][0], FRR[2][1], blueP, 40)} stroke={COL.blue} strokeWidth={8} fill="none" strokeLinecap="round" />}
            {redP > 0 && <path d={qPath(FAR[0][0], FAR[0][1], FAR[1][0], FAR[1][1], FAR[2][0], FAR[2][1], redP, 40)} stroke={COL.red} strokeWidth={8 + 5 * pulse(f, wo, 2, 16)} fill="none" strokeLinecap="round" style={{filter: glowF(COL.red, pulse(f, wo, 2, 16))}} />}
            {f >= lw + 4 && (
              <>
                <path d={qPath(nb[0][0], nb[0][1], nb[1][0], nb[1][1], nb[2][0], nb[2][1], prog(f, lw + 4, 18), 40)} stroke={COL.green} strokeWidth={5} strokeDasharray="12 9" fill="none" strokeLinecap="round" />
                <path d={qPath(nr[0][0], nr[0][1], nr[1][0], nr[1][1], nr[2][0], nr[2][1], prog(f, lw + 4, 18), 40)} stroke={COL.green} strokeWidth={5} strokeDasharray="12 9" fill="none" strokeLinecap="round" />
              </>
            )}
            {/* marker */}
            {f >= rj && f < lw + 24 && <line x1={mx} y1={285} x2={mx} y2={520} stroke={NAVY} strokeWidth={3} strokeDasharray="8 8" opacity={0.6} />}
            {blueP > 0.98 && f < lw + 24 && <circle cx={mx} cy={yB} r={11} fill={COL.blue} stroke={NAVY} strokeWidth={3.5} />}
            {redP > 0.98 && f < lw + 24 && <circle cx={mx} cy={yR} r={11} fill={COL.red} stroke={NAVY} strokeWidth={3.5} />}
            {f >= lw + 22 && (() => {
              const t = prog(f, lw + 22, 16);
              return (
                <>
                  <path d={`M ${cross[0] + 26} ${cross[1] + 4} V ${cross2[1] - 6}`} stroke={COL.green} strokeWidth={5} opacity={t} />
                  <path d={`M ${cross[0] + 18} ${cross2[1] - 14} L ${cross[0] + 26} ${cross2[1] - 4} L ${cross[0] + 34} ${cross2[1] - 14}`} stroke={COL.green} strokeWidth={5} fill="none" opacity={t} strokeLinecap="round" />
                  <circle cx={cross[0]} cy={lerp(cross[1], cross2[1], t)} r={11} fill={COL.yellow} stroke={NAVY} strokeWidth={3.5} />
                </>
              );
            })()}
          </Svg>
        )}
        {gOn > 0 && (
          <>
            <Lock x={985} y={548} s={30} open={1} />
            <Lock x={1490} y={548} s={30} open={0} />
          </>
        )}
        <Burst f={f} at={cr + 14} x={cross[0]} y={cross[1]} r={40} />
        <BigText f={f} at={ce} x={1230} y={330} text="CER" size={56} />
        <Grp op={1}><Check f={f} at={lw + 30} x={1330} y={330} size={50} /></Grp>
        <Chip f={f} a={rj + 8} x={660} y={290} w={420} dot={COL.blue} en="Type I — False rejection" ru="не пустил своего" />
        <Chip f={f} a={ac + 8} x={660} y={395} w={420} dot={COL.red} en="Type II — False acceptance" ru="пустил чужого" g={pulse(f, wo, 2, 14)} gc={COL.red} />
        {/* the knob */}
        {knobOn > 0.001 && (
          <Grp sc={knobOn} ox={1400} oy={690}>
            <Svg>
              <circle cx={1400} cy={690} r={60} fill="#fff" stroke={NAVY} strokeWidth={6} />
              <path d="M 1354 662 A 54 54 0 0 1 1400 636" stroke={COL.green} strokeWidth={9} fill="none" />
              <path d="M 1400 636 A 54 54 0 0 1 1446 662" stroke={COL.red} strokeWidth={9} fill="none" />
              <g transform={`rotate(${ang} 1400 690)`}>
                <line x1={1400} y1={690} x2={1400} y2={642} stroke={NAVY} strokeWidth={9} strokeLinecap="round" />
              </g>
              <circle cx={1400} cy={690} r={13} fill={NAVY} />
            </Svg>
          </Grp>
        )}
        <Chip f={f} a={er + 10} x={1318} y={812} w={120} en="soft" ru="мягче" size={26} />
        <Chip f={f} a={er + 12} x={1482} y={812} w={130} en="strict" ru="строже" size={26} />
        <TCs f={f} cards={[
          {a: bi, term: 'Biometrics', def: 'Physiological or behavioral characteristics: face, fingerprint, hand geometry, iris, retina, voice, signature.', ru: 'проверка по телу и поведению', hl: ['Physiological or behavioral']},
          {a: rj, term: 'Type I error — False rejection', def: 'The system rejects an authorized user.', ru: 'не пустил своего', hl: ['rejects an authorized user']},
          {a: ac, term: 'Type II error — False acceptance', def: 'The system lets in someone who should not enter — the most important error for access control.', ru: 'пустил чужого — опаснее всего', hl: ['lets in someone who should not enter']},
          {a: ce, term: 'CER — Crossover Error Rate', def: 'The most common measure of overall accuracy: the point where both error rates are equal. Lower is better.', ru: 'где две ошибки равны; чем ниже, тем точнее', hl: ['overall accuracy', 'Lower is better.']},
        ]} />
      </>
    );
  },
  bot: (f) => {
    const fi = C('b07.finger'), rj = C('b08.rej'), ac = C('b09.acc'), st = C('b10.strict'), ce = C('b11.cer'), lw = C('b11.low');
    return B({
      pose: ps(f, [[0, 'explain'], [fi, 'point'], [rj, 'point'], [ac, 'point'], [st, 'point'], [ce, 'point'], [lw, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [ac, 'worried'], [st, 'neutral'], [lw, 'proud']]),
      gaze: gz(f, [[0, [725, 650]], [rj, [860, 700]], [ac, [860, 700]], [st, [1400, 690]], [ce, [1230, 450]]]),
    });
  },
  stu: (f) => {
    const bi = C('b07.bio'), rj = C('b08.rej'), ac = C('b09.acc'), so = C('b10.soft'), lw = C('b11.low');
    return S({
      pose: ps(f, [[0, 'idle'], [bi, 'think'], [rj, 'idle'], [ac, 'panic'], [so, 'think'], [lw, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [rj, 'surprised'], [ac, 'worried'], [so, 'think'], [lw, 'happy']]),
      gaze: gz(f, [[0, [725, 650]], [rj, [860, 700]], [so, [1230, 420]], [lw, BOT_EYE()]]),
      jump: hop(f, lw, 14, 22),
    });
  },
};


/* =================================================================== 4 PORTS: the ship and its hatches */
const SHIP = {x: 940, by: 800, h: 460};
const HATCH_X = [0.221, 0.35, 0.478, 0.606, 0.732, 0.859], HATCH_Y = 0.723;
const shipGeo = () => {
  const w = wOf(L('ship'), SHIP.h), x0 = SHIP.x - w / 2, y0 = SHIP.by - SHIP.h;
  return {w, x0, y0, hx: HATCH_X.map((t) => x0 + t * w), hy: y0 + HATCH_Y * SHIP.h, r: 0.041 * w};
};
/** porthole lid: open 0..1 swings it on its left hinge; lit = warm light inside; bolts 0..1 */
const Hatch: React.FC<{x: number; y: number; r: number; open: number; lit?: number; bolts?: number; flash?: number}> = ({x, y, r, open, lit = 0, bolts = 0, flash = 0}) => {
  const R = r * 0.8, th = clamp01(open) * ((130 * Math.PI) / 180);
  const c = Math.cos(th);
  const rx = Math.max(2, R * Math.abs(c)), cx = x - R + R * c;
  return (
    <g>
      <circle cx={x} cy={y} r={r * 0.62} fill={lit > 0.02 ? '#FFE08A' : '#9AD3F2'} />
      {lit > 0.02 && <circle cx={x} cy={y} r={r * (0.9 + 0.5 * flash)} fill="#FFE9A8" opacity={0.35 * lit + 0.4 * flash} />}
      <ellipse cx={cx} cy={y} rx={rx} ry={R} fill={c < 0 ? '#6F7C99' : '#8E9AB5'} stroke={NAVY} strokeWidth={3.5} />
      {open < 0.3 && <ellipse cx={cx} cy={y} rx={rx * 0.62} ry={R * 0.62} fill="none" stroke="#B9C3D6" strokeWidth={3} />}
      {bolts > 0.02 && open < 0.3 && [0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={x + Math.cos((i / 6) * Math.PI * 2) * R * 0.82} cy={y + Math.sin((i / 6) * Math.PI * 2) * R * 0.82} r={2.6 * bolts} fill={NAVY} />)}
      <circle cx={x - R} cy={y} r={3.5} fill={NAVY} />
    </g>
  );
};
const ports: SceneDef = {
  id: 'ports',
  tint: ['#EAF4FB', '#CFE4F5'],
  Stage: ({f}) => {
    const sh = C('b12.ship'), ha = C('b12.hatch'), sc = C('b13.scan'), an = C('b13.answer'), ask = C('s02.ask'), ye = C('b14.yes'), mx = C('b14.max'), cl = C('b14.close');
    const g = shipGeo();
    const bob = osc(f, 3, 3);
    const up = soft(f, sh, 120);
    const openAt = [ha, ha + 5, -1, ha + 10, ha + 15, -1];
    const shutAt = [-1, cl, -1, -1, cl, -1];
    const isOpen = (i: number, fr: number) => openAt[i] >= 0 && fr >= openAt[i] && !(shutAt[i] >= 0 && fr >= shutAt[i]);
    const openV = (i: number) => (openAt[i] < 0 ? 0 : prog(f, openAt[i], 8) * (shutAt[i] >= 0 ? 1 - prog(f, shutAt[i], 6) : 1));
    // bright drone: taps hatch i at tapT(i), parks, returns to Max
    const tapT = (i: number) => sc + 12 + i * 14;
    const baseY = g.hy - g.r - 52;
    let dx = g.hx[0] - 90, dy = baseY - 40;
    if (f >= sc) {
      const k = (f - tapT(0)) / 14;
      if (k < 0) { const t = prog(f, sc, 12); dx = lerp(g.hx[0] - 90, g.hx[0], t); dy = lerp(baseY - 40, baseY, t); }
      else if (k < 5) { const i = Math.floor(k), fr = k - i; const e = fr < 0.35 ? 0 : prog(fr, 0.35, 0.65); dx = lerp(g.hx[i], g.hx[i + 1], e); dy = baseY; }
      else { dx = g.hx[5]; dy = baseY; }
      const park = prog(f, tapT(5) + 10, 16);
      dx = lerp(dx, 1300, park); dy = lerp(dy, 470, park);
      const home = prog(f, mx + 4, 14);
      dx = lerp(dx, 1318, home); dy = lerp(dy, 482, home);
    }
    let dip = 0;
    for (let i = 0; i < 6; i++) dip = Math.max(dip, 12 * Math.max(0, 1 - Math.abs(f - tapT(i)) / 4));
    // dark drone (the hacker's)
    const dTap = (i: number) => ye + 12 + i * 7;
    let kx = 470, ky = 560 + osc(f, 1.4, 4);
    if (f >= ye) {
      const k = (f - dTap(0)) / 7;
      if (k < 0) { const t = prog(f, ye, 12); kx = lerp(470, g.hx[0], t); ky = lerp(560, baseY, t); }
      else if (k < 5) { const i = Math.floor(k), fr = k - i; kx = lerp(g.hx[i], g.hx[i + 1], fr); ky = baseY; }
      else { kx = lerp(g.hx[5], g.hx[4], prog(f, dTap(5) + 4, 8)); ky = baseY; }
    }
    const bump = f >= cl + 6 ? shake(f, cl + 6, 14, 7) : 0;
    const dropD = 20 * prog(f, cl + 14, 10);
    let kdip = 0;
    for (let i = 0; i < 6; i++) kdip = Math.max(kdip, 10 * Math.max(0, 1 - Math.abs(f - dTap(i)) / 3));
    // answers from the hatches (8 frames after each tap)
    const answer = (i: number) => {
      let fl = 0;
      if (f >= sc) fl = Math.max(fl, pulse(f, tapT(i) + 8, 1, 12));
      if (f >= an) fl = Math.max(fl, pulse(f, an, 1, 16));
      if (f >= ye) fl = Math.max(fl, pulse(f, dTap(i) + 6, 1, 10));
      return fl;
    };
    return (
      <>
        <ClipBox x0={380} y0={240} x1={1560} y1={860}>
          <Cam0 f={f} k={[[sc, 1.05], [ask, 1]]} ox={900} oy={620}>
            {/* sea */}
            <Svg op={prog(f, sh, 12)}>
              <rect x={380} y={770} width={1180} height={80} fill="#7FC3EC" />
              {[0, 1, 2].map((l) => (
                <path key={l} d={Array.from({length: 26}).map((_, i) => { const x = 380 + i * 48 - ((f * (0.6 + 0.3 * l)) % 48); return (i ? 'L ' : 'M ') + x + ' ' + (778 + l * 22 + (i % 2 ? -5 : 5)); }).join(' ')} stroke={l === 0 ? '#fff' : '#5BA9DB'} strokeWidth={l === 0 ? 5 : 4} fill="none" opacity={0.8} />
              ))}
            </Svg>
            {/* pier + Max */}
            <Svg op={fadeIn(f, mx, 8)}>
              {[1370, 1450, 1530].map((x) => <rect key={x} x={x - 7} y={735} width={14} height={115} fill="#8A5A33" stroke={NAVY} strokeWidth={3.5} />)}
              <rect x={1350} y={720} width={195} height={20} rx={4} fill="#C98B55" stroke={NAVY} strokeWidth={4} />
            </Svg>
            <Pic src={K('max')} x={1450} y={720} h={230} bottom op={fadeIn(f, mx, 8)} rot={f >= mx ? -3 * pulse(f, mx + 4, 2, 12) : 0} />
            {/* the ship */}
            <Grp dy={60 * (1 - up) + bob} op={clamp01(up * 1.6)}>
              <Svg op={f >= sh + 6 ? 1 : 0}>
                {[0, 1, 2].map((i) => {
                  const q = (((f - sh) / 42 + i / 3) % 1 + 1) % 1;
                  return <Puff key={i} x={g.x0 + 0.66 * g.w + 14 * q} y={g.y0 + 0.13 * SHIP.h - 50 * q} r={7 + 9 * q} op={(1 - q) * 0.85} col="#F4F6FB" />;
                })}
              </Svg>
              <Pic src={L('ship')} x={SHIP.x} y={SHIP.by} h={SHIP.h} bottom />
              <Svg>
                {g.hx.map((x, i) => (
                  <g key={i}>
                    <Hatch x={x} y={g.hy} r={g.r} open={openV(i)} lit={isOpen(i, f) ? 1 : 0} flash={isOpen(i, f) ? answer(i) : 0} bolts={shutAt[i] >= 0 ? prog(f, shutAt[i] + 4, 6) : 0} />
                    {f >= sc && <Ring f={f} a={tapT(i)} x={x} y={g.hy - g.r} r0={6} r1={30} d={10} col={NAVY} w={4} />}
                    {f >= sc && <Ring f={f} a={tapT(i) + 8} x={x} y={g.hy} r0={g.r} r1={g.r + 34} d={14} col={isOpen(i, tapT(i) + 8) ? COL.yellow : '#9AA6C2'} w={7} />}
                    {f >= ye && <Ring f={f} a={dTap(i) + 6} x={x} y={g.hy} r0={g.r} r1={g.r + 26} d={10} col={isOpen(i, dTap(i) + 6) ? COL.yellow : '#9AA6C2'} w={6} />}
                  </g>
                ))}
              </Svg>
              {[1, 4].map((i) => <Burst key={i} f={f} at={cl + 5} x={g.hx[i]} y={g.hy} r={34} n={6} color="#C6CFDF" />)}
            </Grp>
            {/* scanner drone */}
            {f >= sc && <Pic src={PO('l13_2')} x={dx} y={dy + dip + osc(f, 1.2, 3) + bob} h={90} sc={pop(f, sc, 180, 12)} />}
            {/* rowboat with the hacker and his dark drone */}
            {f >= ask && (
              <Grp op={fadeIn(f, ask, 10)} rot={osc(f, 2.2, 2.5)} ox={462} oy={790}>
                <Pic src={K('hacker')} x={462} y={778} h={150} bottom />
                <Svg>
                  <path d="M 395 762 H 530 L 512 800 H 413 Z" fill="#A86F40" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
                  <line x1={405} y1={772} x2={520} y2={772} stroke="#C98B55" strokeWidth={4} />
                </Svg>
              </Grp>
            )}
            {f >= ask && <Pic src={PO('l13_2')} x={kx + bump} y={ky + kdip + dropD + bob * (f >= ye ? 1 : 0)} h={70} op={fadeIn(f, ask + 6, 8)} rot={f >= cl + 14 ? 14 * prog(f, cl + 14, 10) : 0} style={{filter: 'grayscale(1) brightness(0.5)'}} />}
          </Cam0>
        </ClipBox>
        <Chip f={f} a={sc + 2} x={640} y={330} w={320} en="Port scanner" ru="сканер портов" />
        <Chip f={f} a={cl + 8} x={1180} y={330} w={400} en="Only needed ports open" ru="открыто только нужное" />
        <TCs f={f} cards={[
          {a: sc, term: 'Port scanner', def: 'Sends a message to each port and waits for the response: is the port open, and how is it used?', ru: 'стучит в каждый порт и смотрит, кто ответит', hl: ['each port']},
          {a: cl, term: 'Securing network services', def: 'Only necessary ports are exposed. Attackers use port scanners too.', ru: 'открыто только то, что нужно', hl: ['necessary ports']},
        ]} />
      </>
    );
  },
  bot: (f) => {
    const sc = C('b13.scan'), s2 = LS('s02'), mx = C('b14.max'), cl = C('b14.close');
    const g = shipGeo();
    return B({
      pose: ps(f, [[0, 'explain'], [sc, 'point'], [s2, 'idle'], [mx, 'point'], [cl, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [s2, 'think'], [mx, 'neutral'], [cl, 'proud']]),
      gaze: gz(f, [[0, [SHIP.x, 600]], [sc, [g.hx[1], g.hy]], [s2, STU_EYE()], [mx, [1450, 600]], [cl, [g.hx[4], g.hy]]]),
    });
  },
  stu: (f) => {
    const an = C('b13.answer'), ask = C('s02.ask'), ye = C('b14.yes'), cl = C('b14.close');
    return S({
      pose: ps(f, [[0, 'idle'], [an, 'think'], [ask, 'hand'], [ye, 'idle'], [cl, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [an, 'think'], [ask, 'surprised'], [ye, 'worried'], [cl, 'happy']]),
      gaze: gz(f, [[0, [SHIP.x, 600]], [ask, [462, 680]], [ye + 20, BOT_EYE()], [cl, [1100, 684]]]),
      jump: hop(f, cl + 6, 14, 20),
    });
  },
};

/* =================================================================== 5 SECURE: open bottle vs steel capsule */
const SWAP: [string, string, string, string][] = [
  ['Telnet — TCP 23', 'открытым текстом', 'SSH — TCP 22', 'с шифрованием'],
  ['copy files', 'копировать файлы', 'SCP — over SSH', 'внутри SSH'],
  ['SNMP', 'статистика устройств', 'SNMPv3', 'с шифрованием'],
  ['HTTP — port 80', 'сайт без защиты', 'HTTPS — SSL/TLS', 'сайт с шифрованием'],
];
function SwapChip({f, a, x, y, en, ru, good, lockAt, g = 0}: {f: number; a: number; x: number; y: number; en: string; ru: string; good: boolean; lockAt?: number; g?: number}) {
  if (f < a) return null;
  const p = pop(f, a, 180, 13);
  const shut = good ? (lockAt !== undefined ? prog(f, lockAt, 8) : 1) : 0;
  return (
    <div style={{position: 'absolute', left: x - 210, top: y - 44, width: 420, height: 88, transform: `scale(${p})`, opacity: clamp01(p * 2), boxSizing: 'border-box', background: good ? '#E4F6DC' : '#FDE3E3', border: `3px solid ${NAVY}`, borderRadius: 16, display: 'flex', alignItems: 'center', gap: 12, padding: '0 14px', fontFamily: FONT, boxShadow: `0 0 0 ${8 * g}px ${COL.green}88, 0 5px 0 rgba(33,41,63,0.10)`}}>
      <div style={{position: 'relative', width: 44, height: 44, flex: 'none'}}><Lock x={22} y={24} s={44} open={1 - shut} /></div>
      <div style={{textAlign: 'left', whiteSpace: 'nowrap'}}>
        <div style={{fontSize: 30, fontWeight: 800, color: NAVY, lineHeight: 1.08}}>{en}</div>
        <div style={{fontSize: 22, fontWeight: 600, color: GR, lineHeight: 1.15}}>{ru}</div>
      </div>
    </div>
  );
}
const secure: SceneDef = {
  id: 'secure',
  tint: ['#EEF1FA', '#D6DDF2'],
  Stage: ({f}) => {
    const ne = C('b15.need'), te = C('b15.telnet'), pl = C('b15.plain'), rd = C('b16.read'), ss = C('b16.ssh');
    const po = C('b17.ports'), scp = C('b18.scp'), ins = C('b18.inside'), sn = C('b18.snmp'), en = C('b18.enc'), ht = C('b19.https');
    const aOut = prog(f, po, 12);
    const pathP = prog(f, ne + 4, 16);
    const b1 = prog(f, te + 4, Math.max(20, pl + 10 - te - 4), (x) => x), b2 = prog(f, pl + 10, Math.max(10, rd - pl - 2), (x) => x), b3 = prog(f, rd + 10, 24, (x) => x);
    const bT = f < pl + 10 ? 0.42 * b1 : f < rd + 10 ? 0.42 + 0.16 * b2 : 0.58 + 0.42 * b3;
    const cT = prog(f, ss + 8, 40, (x) => x);
    const bX = lerp(650, 1250, bT), cX = lerp(650, 1250, cT);
    const bY = 430 + Math.sin(bT * Math.PI * 4) * 6, cY = 430 + Math.sin(cT * Math.PI * 4) * 4;
    const hk = fadeIn(f, pl + 4, 10);
    const bino = prog(f, pl + 10, 10);
    const sightB = f >= rd && f < ss ? prog(f, rd, 8) : 0;
    const sightC = f >= ss + 14 && f < ss + 40 ? prog(f, ss + 14, 8) : 0;
    const bottleOp = f < te ? 0 : f >= rd + 34 ? outF(f, rd + 34, 6) : 1;
    return (
      <>
        <Grp sc={1 - 0.1 * aOut} op={1 - aOut} ox={960} oy={560}>
          <Svg op={pathP > 0 ? 1 : 0}>
            <line x1={605} y1={430} x2={605 + 705 * pathP} y2={430} stroke={NAVY} strokeWidth={5} strokeDasharray="16 12" opacity={0.45} />
          </Svg>
          <Grp sc={pop(f, ne, 180, 12)} ox={500} oy={430}><Ic n="laptop" x={500} y={430} s={190} /></Grp>
          <Pic src={PO('l13_3')} x={1420} y={430} h={260} sc={pop(f, ne + 4, 180, 12)} style={{filter: glowF(COL.green, f >= ne + 10 ? 0.4 + 0.3 * Math.sin(f / 6) : 0)}} />
          {/* the hacker with binoculars */}
          {hk > 0 && (
            <>
              <Pic src={K('hacker')} x={930} y={850 + hop(f, rd + 6, 12, 10)} h={250} bottom op={hk} />
              <Pic src={PO('l02_10')} x={1050} y={lerp(700, 640, bino)} h={70} rot={-20} op={hk} />
            </>
          )}
          <Svg>
            {sightB > 0 && <line x1={1050} y1={605} x2={lerp(1050, bX, sightB)} y2={lerp(605, bY + 40, sightB)} stroke={COL.red} strokeWidth={4} strokeDasharray="10 8" />}
            {sightC > 0 && <line x1={1050} y1={605} x2={lerp(1050, cX, sightC)} y2={lerp(605, cY + 50, sightC)} stroke={GR} strokeWidth={4} strokeDasharray="10 8" />}
            {f >= pl && f < rd + 20 && [0, 1, 2].map((i) => {
              const q = (((f - pl) / 20 + i / 3) % 1 + 1) % 1;
              return <Spark key={i} x={bX - 50 + i * 45} y={bY - 46 + 10 * i} r={9 * Math.sin(q * Math.PI)} />;
            })}
          </Svg>
          {bottleOp > 0 && <Pic src={L('glass_bottle')} x={bX} y={bY} w={180} op={bottleOp} sc={pop(f, te, 200, 12)} />}
          {f >= ss + 8 && cT < 1 && <Pic src={L('steel_capsule')} x={cX} y={cY} w={180} sc={pop(f, ss + 8, 200, 12)} />}
          {f >= ss + 8 && cT >= 1 && <Svg><Ring f={f} a={ss + 48} x={1318} y={430} r0={10} r1={50} d={12} col={COL.green} /></Svg>}
          <Check f={f} at={ss + 50} x={1260} y={360} size={50} />
          <SBub f={f} a={rd + 4} out={ss} x={680} y={600} w={300} h={100} lines={['password: 1234']} ru="пароль виден!" tx={862} ty={680} />
          {f >= ss + 22 && (
            <SBub f={f} a={ss + 22} x={680} y={600} w={300} h={100} tx={862} ty={680}>
              <BigText f={f} at={ss + 24} x={680} y={600} text="???" size={50} />
            </SBub>
          )}
        </Grp>
        {/* the swap board */}
        {f >= po && SWAP.map((r, i) => {
          const a = [po, scp, sn, ht][i];
          const nRows = 1 + prog(f, scp, 12) + prog(f, sn, 12) + prog(f, ht, 12);
          const y = 566 + (i - (nRows - 1) / 2) * 114;
          const ar2 = prog(f, a + 6, 8);
          const gg = i === 1 ? pulse(f, ins, 2, 14) : 0;
          return (
            <React.Fragment key={i}>
              <SwapChip f={f} a={a} x={690} y={y} en={r[0]} ru={r[1]} good={false} />
              {ar2 > 0 && <Svg><path d={`M 924 ${y} H ${924 + 64 * ar2}`} stroke={NAVY} strokeWidth={8} strokeLinecap="round" />{ar2 > 0.9 && <path d={`M 984 ${y - 15} L 1001 ${y} L 984 ${y + 15}`} stroke={NAVY} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />}</Svg>}
              <SwapChip f={f} a={a + 10} x={1235} y={y} en={r[2]} ru={r[3]} good lockAt={i === 2 ? en : a + 16} g={Math.max(gg, pulse(f, ht + 14, 1, 18))} />
            </React.Fragment>
          );
        })}
        <TCs f={f} cards={[
          {a: te, term: 'Telnet', def: 'An older protocol: user name, password and data travel as plaintext.', ru: 'удалённое управление — открытым текстом', hl: ['plaintext']},
          {a: ss, term: 'SSH — Secure Shell', def: 'A secure (encrypted) remote connection to a device. Use SSH rather than Telnet.', ru: 'то же управление, но с шифрованием', hl: ['secure (encrypted)']},
          {a: scp, term: 'Secure protocols', def: 'SCP copies files over SSH; SNMPv3 encrypts device statistics; HTTPS = HTTP + SSL/TLS.', ru: 'старое открытое меняем на защищённое', hl: ['SNMPv3', 'HTTPS']},
        ]} />
      </>
    );
  },
  bot: (f) => {
    const pl = C('b15.plain'), rd = C('b16.read'), ss = C('b16.ssh'), po = C('b17.ports'), scp = C('b18.scp'), sn = C('b18.snmp'), ht = C('b19.https');
    return B({
      pose: ps(f, [[0, 'explain'], [pl, 'point'], [rd, 'point'], [ss, 'cheer'], [po, 'point'], [ht + 20, 'explain']]),
      emo: em(f, [[0, 'neutral'], [rd, 'worried'], [ss, 'happy'], [po, 'neutral']]),
      gaze: gz(f, [[0, [500, 430]], [pl, [900, 430]], [rd, [930, 700]], [ss, [1000, 430]], [po, [720, 340]], [scp, [720, 440]], [sn, [720, 540]], [ht, [720, 640]]]),
    });
  },
  stu: (f) => {
    const rd = C('b16.read'), ss = C('b16.ssh'), scp = C('b18.scp'), ht = C('b19.https');
    return S({
      pose: ps(f, [[0, 'idle'], [rd, 'idle'], [ss, 'thumb'], [scp, 'think'], [ht, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [rd, 'surprised'], [ss, 'happy'], [scp, 'think'], [ht, 'happy']]),
      gaze: gz(f, [[0, [900, 430]], [rd, [930, 700]], [ss, [1250, 430]], [scp, [1210, 440]], [ht, [1210, 640]]]),
      jump: hop(f, ht, 14, 18),
    });
  },
};

/* =================================================================== 6 DHCP: the railway station and the fake guide */
const DESK = {x: 560, h: 300}, LAP = {x: 960, h: 210}, BOOTH = {x: 1360, h: 280};
const SAFE: P2[] = [[1000, 640], [1000, 470], [1405, 362]];
const SPOOF: P2[] = [[1082, 742], [1262, 742], [1478, 690], [1508, 640], [1508, 398]];
/** folded map card with three rows */
function MapCard({x, y, w, h, sc = 1, op = 1, lit}: {x: number; y: number; w: number; h: number; sc?: number; op?: number; lit: number[]}) {
  if (sc <= 0.001 || op <= 0) return null;
  const rows: [string, string, number][] = [['IP address', 'твой адрес', 0], ['Default gateway', 'выход наружу', 1], ['DNS server', 'справочник имён', 2]];
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `scale(${sc})`, opacity: op, background: '#FFF6DE', border: `4px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', padding: '10px 18px', fontFamily: FONT, boxShadow: '0 6px 0 rgba(33,41,63,0.12)', display: 'flex', flexDirection: 'column', justifyContent: 'space-around'}}>
      <div style={{position: 'absolute', left: w / 3, top: 0, bottom: 0, borderLeft: '2px dashed rgba(33,41,63,0.18)'}} />
      <div style={{position: 'absolute', left: (2 * w) / 3, top: 0, bottom: 0, borderLeft: '2px dashed rgba(33,41,63,0.18)'}} />
      {rows.map(([en, ru, k]) => (
        <div key={k} style={{display: 'flex', alignItems: 'center', gap: 12, opacity: 0.25 + 0.75 * (lit[k] ?? 0), position: 'relative'}}>
          <svg width={34} height={34} viewBox="0 0 34 34" style={{flex: 'none'}}>
            {k === 0 && <path d="M17 31 C 6 19 6 14 6 12 A 11 11 0 0 1 28 12 C 28 14 28 19 17 31 Z" fill={COL.red} stroke={NAVY} strokeWidth={3} />}
            {k === 0 && <circle cx={17} cy={12} r={4} fill="#fff" />}
            {k === 1 && <><rect x={7} y={3} width={20} height={28} rx={3} fill="#8E6BE8" stroke={NAVY} strokeWidth={3} /><circle cx={22} cy={18} r={2.5} fill={COL.yellow} /></>}
            {k === 2 && <><rect x={4} y={6} width={26} height={22} rx={3} fill={COL.teal} stroke={NAVY} strokeWidth={3} /><line x1={17} y1={6} x2={17} y2={28} stroke={NAVY} strokeWidth={2.5} /></>}
          </svg>
          <div style={{whiteSpace: 'nowrap'}}>
            <div style={{fontSize: 26, fontWeight: 800, color: NAVY, lineHeight: 1.05}}>{en}</div>
            <div style={{fontSize: 20, fontWeight: 600, color: GR, lineHeight: 1.1}}>{ru}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
const MiniMap: React.FC<{x: number; y: number; bad?: boolean; sc?: number; op?: number; rot?: number}> = ({x, y, bad, sc = 1, op = 1, rot = 0}) =>
  op <= 0 || sc <= 0.001 ? null : (
    <svg width={80} height={56} viewBox="0 0 80 56" style={{position: 'absolute', left: x - 40, top: y - 28, opacity: op, overflow: 'visible', transform: `rotate(${rot}deg) scale(${sc})`}}>
      <path d="M 3 6 L 27 2 L 53 8 L 77 3 V 50 L 53 55 L 27 49 L 3 54 Z" fill={bad ? '#E8D2B8' : '#FFF6DE'} stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
      <line x1={27} y1={2} x2={27} y2={49} stroke={NAVY} strokeWidth={2} opacity={0.5} />
      <line x1={53} y1={8} x2={53} y2={55} stroke={NAVY} strokeWidth={2} opacity={0.5} />
      <path d="M 10 42 Q 30 20 48 30 T 70 14" stroke={bad ? COL.red : COL.green} strokeWidth={4} fill="none" strokeLinecap="round" />
    </svg>
  );
const dhcp: SceneDef = {
  id: 'dhcp',
  tint: ['#FFF5E8', '#F6DFC0'],
  Stage: ({f}) => {
    const lp = C('b20.laptop'), de = C('b21.desk'), mp = C('b21.map'), ga = C('b21.gate'), fk = C('b22.fake'), fi = C('b22.first'), wr = C('b22.wrong');
    const sp = C('b23.spoof'), mi = C('b23.mitm'), ask = C('s03.ask'), sn = C('b24.snoop'), on = C('b24.only');
    const lapX = lerp(1010, LAP.x, prog(f, lp, 16));
    const look = f >= ask && f < ask + 36 ? (Math.floor((f - ask) / 12) % 2 === 0) : f >= lp + 16 && f < lp + 40 ? Math.floor((f - lp - 16) / 10) % 2 === 1 : false;
    const mapFly = prog(f, mp + 6, 16);
    const mapBig = pop(f, mp + 20, 170, 13);
    const mapOut = prog(f, fk, 10);
    const safe1 = f >= ga && f < fk + 10, safe2 = f >= on + 20;
    const safeP = safe1 ? prog(f, ga, 16) * (1 - prog(f, fk, 10)) : safe2 ? prog(f, on + 20, 16) : 0;
    const spoofOn = f >= wr && f < on + 20;
    const spoofP = spoofOn ? prog(f, wr, 18) * (1 - prog(f, on + 8, 12)) : 0;
    const bp = pop(f, fk, 160, 13);
    const redT = prog(f, fi + 4, 14), offT = prog(f, fi + 4, 26);
    const redInHand = f >= fi + 18 && f < on + 6;
    const trashT = prog(f, on + 6, 16);
    const grey = prog(f, on + 14, 12);
    const SL = polyLen(SAFE), PL = polyLen(SPOOF);
    return (
      <>
        {/* station backdrop */}
        <Svg>
          <rect x={380} y={250} width={1180} height={350} rx={18} fill="#F3D9B5" opacity={0.75} />
          {[520, 800, 1080, 1360].map((x) => <path key={x} d={`M ${x - 90} 560 V 360 A 90 70 0 0 1 ${x + 90} 360 V 560 Z`} fill="#FBEBD3" stroke="rgba(33,41,63,0.15)" strokeWidth={4} />)}
          <rect x={380} y={594} width={1180} height={12} fill="#D9A877" opacity={0.7} />
        </Svg>
        {/* routes */}
        <Svg>
          {safeP > 0 && <path d={polyD(SAFE)} stroke={COL.green} strokeWidth={7} fill="none" strokeDasharray={`${SL * safeP} ${SL}`} strokeLinecap="round" strokeLinejoin="round" />}
          {spoofP > 0 && <path d={polyD(SPOOF)} stroke={COL.red} strokeWidth={7} fill="none" strokeDasharray={`${PL * spoofP} ${PL}`} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />}
        </Svg>
        {safeP > 0.95 && [0, 1, 2].map((i) => { const q = (((f - (safe2 ? on : ga)) / 40 + i / 3) % 1 + 1) % 1; const [x, y] = along(SAFE, q); return <Packet key={i} x={x} y={y} s={0.6} />; })}
        {/* exit door */}
        {f >= ga && <Grp sc={pop(f, ga, 180, 12)} ox={1470} oy={330}><Ic n="door" x={1470} y={330} s={120} /></Grp>}
        {/* desk, laptop, booth */}
        <Pic src={L('info_desk')} x={DESK.x} y={850 + 70 * (1 - soft(f, de, 140))} h={DESK.h} bottom op={fadeIn(f, de, 6)} />
        <Chip f={f} a={de + 6} x={560} y={495} w={250} en="DHCP" ru="справочное бюро" />
        {f >= sn && <Grp sc={pop(f, sn, 200, 12)} ox={730} oy={495}><Ic n="shield" x={730} y={495} s={76} /></Grp>}
        {f >= fk && <Pic src={L('fake_booth')} x={BOOTH.x} y={850 + 70 * (1 - bp) + (f >= fk + 20 && f < on ? osc(f, 1.2, 2) : 0)} h={BOOTH.h} bottom op={clamp01(bp * 2)} style={{filter: `grayscale(${0.6 * grey}) ${glowF(COL.red, pulse(f, sp, 2, 14)) ?? ''}`}} />}
        <Chip f={f} a={fk + 6} x={1330} y={510} w={280} en="Rogue DHCP" ru="фальшивое бюро" ru2="хакер посередине" ruAt={mi} ru2Col={COL.red} />
        <Pic src={L('laptop_tourist')} x={lapX} y={850 + (f >= lp && f < lp + 16 ? Math.abs(Math.sin((f - lp) / 3)) * -6 : 0)} h={LAP.h} bottom op={fadeIn(f, lp, 6)} flip={look} />
        {/* spoofed packets go through the booth */}
        {spoofP > 0.95 && f < on + 8 && [0, 1, 2].map((i) => {
          const q = (((f - wr - 18) / 60 + i / 3) % 1 + 1) % 1;
          const inBooth = q > 0.3 && q < 0.42;
          const [x, y] = along(SPOOF, q);
          return inBooth ? null : <Packet key={i} x={x} y={y} s={0.6} bad />;
        })}
        {/* question bubble */}
        <SBub f={f} a={lp + 18} out={mp} x={960} y={560} w={440} h={90} lines={['Who gives me an address?']} ru="кто даст мне адрес?" tx={960} ty={632} size={27} />
        {/* official map flies, unfolds */}
        {f >= mp + 6 && f < mp + 22 && <MiniMap {...(() => { const [x, y] = arcPt(mapFly, 600, 640, 930, 700, 120); return {x, y}; })()} />}
        <MapCard x={800} y={335} w={340} h={190} sc={0.3 + 0.7 * mapBig} op={(f >= mp + 20 ? 1 : 0) * (1 - mapOut)} lit={[prog(f, mp + 24, 8), prog(f, ga, 8), prog(f, ga + 16, 8)]} />
        {/* two maps race to the laptop */}
        {f >= fi + 4 && f < fi + 40 && (() => {
          const [x, y] = arcPt(offT, 600, 650, 930, 705, 40);
          const fall = prog(f, fi + 30, 12);
          return <MiniMap x={x - 30 * fall} y={y + 120 * fall * fall} op={1 - fall} rot={-30 * fall} />;
        })()}
        {f >= fi + 4 && f < fi + 18 && (() => { const [x, y] = arcPt(redT, 1300, 705, 1010, 700, 40); return <MiniMap x={x} y={y} bad />; })()}
        {redInHand && <MiniMap x={1010} y={700} bad />}
        {f >= on + 6 && f < on + 24 && (() => { const [x, y] = arcPt(trashT, 1010, 700, 1150, 760, 90); return <MiniMap x={x} y={y} bad sc={1 - 0.6 * trashT} rot={200 * trashT} />; })()}
        <StampX f={f} at={on} out={on + 10} x={1010} y={700} size={90} />
        {f >= on && <Pic src={PO('l04_5')} x={1150} y={850} h={110} bottom sc={pop(f, on, 190, 12)} rot={f >= on + 22 ? shake(f, on + 22, 12, 4) : 0} />}
        <TCs f={f} cards={[
          {a: de, term: 'DHCP', def: 'A server assigns an IP address and other settings — default gateway, DNS server — to network devices.', ru: 'справочное бюро сети: адрес и выход наружу', hl: ['assigns an IP address']},
          {a: sp, term: 'DHCP spoofing', def: 'A rogue DHCP server gives false settings: wrong gateway → attacker in the middle; wrong DNS → fake sites; wrong IP → DoS.', ru: 'фальшивое бюро: выход — через хакера', hl: ['rogue DHCP server']},
          {a: sn, term: 'DHCP snooping', def: 'Stops rogue DHCP servers by validating messages from untrusted sources.', ru: 'ответы — только от настоящего сервера', hl: ['validating messages from untrusted sources']},
        ]} />
      </>
    );
  },
  bot: (f) => {
    const de = C('b21.desk'), ga = C('b21.gate'), fk = C('b22.fake'), sp = C('b23.spoof'), s3 = LS('s03'), on = C('b24.only');
    return B({
      pose: ps(f, [[0, 'explain'], [de, 'point'], [ga, 'point'], [fk, 'point'], [sp, 'explain'], [s3, 'idle'], [on, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [fk, 'worried'], [s3, 'think'], [on, 'proud']]),
      gaze: gz(f, [[0, [960, 700]], [de, [560, 650]], [ga, [1470, 330]], [fk, [1360, 700]], [s3, STU_EYE()], [on, [1010, 700]]]),
    });
  },
  stu: (f) => {
    const mp = C('b21.map'), fi = C('b22.first'), ask = C('s03.ask'), on = C('b24.only');
    return S({
      pose: ps(f, [[0, 'idle'], [mp, 'think'], [fi, 'idle'], [ask, 'hand'], [on, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [mp, 'think'], [fi, 'surprised'], [ask, 'think'], [on, 'happy']]),
      gaze: gz(f, [[0, [960, 700]], [fi, [1100, 700]], [ask, BOT_EYE()], [on, [1010, 700]]]),
      jump: hop(f, on + 8, 14, 18),
    });
  },
};

/* =================================================================== 7 VLAN: glass walls and a lift */
const GRP_COL = [COL.yellow, COL.blue, COL.purple];
const DESK_X = [520, 730, 940];
const vlan: SceneDef = {
  id: 'vlan',
  tint: ['#F1F7EE', '#D8EAD0'],
  Stage: ({f}) => {
    const wi = C('b25.wires'), bx = C('b25.box'), ln = C('b25.lan'), gl = C('b26.glass'), so = C('b26.sock'), ow = C('b26.own');
    const ask = C('s04.ask'), tr = C('b27.trunk'), bd = C('b27.badge'), sf = C('b28.safe'), ru = C('b28.rule');
    const outline = prog(f, wi, 16);
    const glass = prog(f, gl, 14);
    const recol = (i: number) => prog(f, so + 6 + i * 8, 8);
    const tint = prog(f, ow, 12);
    const trunkP = prog(f, tr, 16);
    const liftY = lerp(845, 570, prog(f, bd, 30));
    const floors = [575, 850];
    const cable = (fl: number, i: number) => {
      const y = floors[fl] - 4 - i * 6;
      const sx = DESK_X[i] + 40;
      return `M ${sx} ${floors[fl] - 30} V ${y} H 1240`;
    };
    // envelopes
    const env = (a: number, i: number, fl: number): P2 | null => {
      const t = (f - a) / 40;
      if (t < 0 || t > 1) return null;
      const y = floors[fl] - 4 - i * 6;
      const pts: P2[] = [[DESK_X[i] + 40, y], [1240, y], [DESK_X[i] + 40, y]];
      return along(pts, t);
    };
    const e1 = env(ow + 4, 0, 1), e3 = env(ow + 14, 2, 1);
    const yel2 = f >= bd + 30 ? along([[1300, 547], [1240, 548], [DESK_X[0] + 40, 563]], prog(f, bd + 30, 26, (x) => x)) : null;
    const redT = f - (sf + 4);
    const redX = redT < 0 ? -1 : redT < 16 ? lerp(DESK_X[2] - 20, 846, redT / 16) : lerp(846, DESK_X[2] - 40, prog(f, sf + 20, 12));
    return (
      <>
        <ClipBox x0={400} y0={320} x1={1540} y1={852}>
          <Cam0 f={f} k={[[ask, 1]]} s0={1.15} ox={900} oy={720} d={24}>
            <Svg op={outline > 0 ? 1 : 0}>
              {/* group tints */}
              {tint > 0 && [0, 1].map((fl) => [0, 1, 2].map((i) => <rect key={fl + '_' + i} x={[420, 629, 839][i]} y={fl ? 590 : 340} width={[205, 206, 206][i]} height={fl ? 258 : 235} fill={GRP_COL[i]} opacity={0.14 * tint} />))}
              <rect x={420} y={330} width={1100} height={520} fill="none" stroke={NAVY} strokeWidth={6} strokeDasharray={`${3240 * outline} 3240`} />
              <rect x={420} y={575} width={1100 * outline} height={15} fill="#C9B79C" stroke={NAVY} strokeWidth={4} />
              <line x1={1385} y1={330} x2={1385} y2={330 + 520 * outline} stroke={NAVY} strokeWidth={5} />
              <rect x={1390} y={334} width={126} height={512} fill="#E6ECF5" opacity={0.6 * outline} />
              {/* cables */}
              {[0, 1].map((fl) => [0, 1, 2].map((i) => {
                const p = prog(f, wi + 10 + fl * 6 + i * 3, 16);
                return p > 0 && <path key={fl + '-' + i} d={cable(fl, i)} stroke={recol(i) > 0.5 ? GRP_COL[i] : '#59647E'} strokeWidth={5} fill="none" strokeDasharray={`${900 * p} 900`} strokeLinejoin="round" />;
              }))}
              {/* trunk cable */}
              {trunkP > 0 && (
                <g>
                  <line x1={1378} y1={822} x2={1378} y2={822 - 275 * trunkP} stroke={NAVY} strokeWidth={14} />
                  {[0, 1, 2].map((k) => <line key={k} x1={1378} y1={822} x2={1378} y2={822 - 275 * trunkP} stroke={GRP_COL[k]} strokeWidth={8} strokeDasharray="12 24" strokeDashoffset={-k * 12 - f * 1.5} />)}
                </g>
              )}
            </Svg>
            {/* desks */}
            {[0, 1].map((fl) => DESK_X.map((x, i) => {
              const a = wi + 6 + (fl ? 0 : 8) + i * 4;
              return f >= a && <Pic key={fl + '_' + i} src={L('office_desk')} x={x} y={floors[fl]} h={136} bottom sc={pop(f, a, 180, 12)} style={{filter: glowF(GRP_COL[0], fl === 0 && i === 0 ? pulse(f, ask + 6, 3, 12) : 0)}} />;
            }))}
            {/* switch boxes */}
            {[0, 1].map((fl) => f >= bx && (
              <Grp key={fl} sc={pop(f, bx + fl * 4, 190, 12)} ox={1300} oy={floors[fl] - 28}>
                <Svg>
                  <rect x={1240} y={floors[fl] - 50} width={120} height={44} rx={8} fill="#3B4766" stroke={NAVY} strokeWidth={4} />
                  {[0, 1, 2, 3, 4, 5].map((k) => {
                    const gi = Math.floor(k / 2);
                    const c = recol(gi) > 0.5 ? GRP_COL[gi] : (Math.floor(f / 7 + k) % 3 === 0 ? COL.green : '#9AA6C2');
                    return <rect key={k} x={1250 + k * 18} y={floors[fl] - 38} width={12} height={12} rx={2} fill={c} stroke={NAVY} strokeWidth={2} />;
                  })}
                  <rect x={1250} y={floors[fl] - 20} width={100} height={6} rx={3} fill="#59647E" />
                </Svg>
              </Grp>
            ))}
            {/* glass walls */}
            {glass > 0 && [625, 835].flatMap((x) => [[340, 575], [590, 850]].map(([y0, y1], k) => (
              <div key={x + '_' + k} style={{position: 'absolute', left: x - 7, top: y0, width: 14, height: (y1 - y0) * glass, background: 'linear-gradient(90deg, #BFE6FF, #8FCDF2)', border: `2px solid ${NAVY}`, boxSizing: 'border-box', opacity: 0.85, boxShadow: '0 0 10px rgba(143,205,242,0.8)'}} />
            )))}
            {/* envelopes on floor 1, staying in their group */}
            {e1 && <Packet x={e1[0]} y={e1[1] - 14} s={0.5} />}
            {e3 && <Packet x={e3[0]} y={e3[1] - 14} s={0.5} />}
            {yel2 && <Packet x={yel2[0]} y={yel2[1] - 14} s={0.5} />}
            {redX > 0 && f < sf + 40 && <Packet x={redX + shake(f, sf + 20, 12, 6)} y={820} s={0.6} bad />}
            {/* the lift */}
            {f >= tr && (
              <Grp sc={pop(f, tr + 6, 180, 12)} ox={1455} oy={liftY}>
                <Pic src={L('elevator')} x={1455} y={liftY} h={140} bottom />
                {[0, 1, 2].map((k) => {
                  if (k === 0 && f >= bd + 30) return null;
                  const bl = pulse(f, bd + 4 + k * 8, 1, 10);
                  return (
                    <React.Fragment key={k}>
                      <Packet x={1430 + k * 25} y={liftY - 50 - (k % 2) * 16} s={0.45} />
                      <Svg><circle cx={1440 + k * 25} cy={liftY - 60 - (k % 2) * 16} r={6 + 4 * bl} fill={GRP_COL[k]} stroke={NAVY} strokeWidth={2.5} /></Svg>
                    </React.Fragment>
                  );
                })}
              </Grp>
            )}
          </Cam0>
        </ClipBox>
        {f >= sf + 20 && <NoSign f={f} at={sf + 20} x={835} y={760} size={60} />}
        <Chip f={f} a={ln} x={600} y={268} w={260} en="LAN" ru="провода" ru2="физика · провода" ruAt={ru} g={pulse(f, ru, 2, 14)} />
        <Chip f={f} a={gl + 4} x={960} y={268} w={330} en="VLAN" ru="логические группы" ru2="логика · группы" ruAt={ru + 6} g={pulse(f, ru + 6, 2, 14)} />
        <Chip f={f} a={tr + 6} x={1390} y={268} w={330} en="Trunk" ru="лифт для всех VLAN" />
        <TCs f={f} cards={[
          {a: ln, term: 'LAN', def: 'A local network built from physical connections: the cables of all computers meet in a switch.', ru: 'локальная сеть: провода и switch', hl: ['physical']},
          {a: gl, term: 'VLAN', def: 'Groups devices by logical connections: each switch port is assigned to a VLAN; each VLAN acts as its own network.', ru: 'логические группы внутри одной сети', hl: ['logical']},
          {a: tr, term: 'Trunk', def: 'A link that interconnects switches and carries the traffic of many VLANs.', ru: 'лифт между switch: возит все VLAN', hl: ['interconnects switches']},
          {a: sf, term: 'Why VLANs', def: 'Separate groups with sensitive data (HR, accounting) from the rest: fewer breaches.', ru: 'гость не видит бухгалтерию', hl: ['sensitive data']},
        ]} />
      </>
    );
  },
  bot: (f) => {
    const bx = C('b25.box'), gl = C('b26.glass'), s4 = LS('s04'), tr = C('b27.trunk'), ru = C('b28.rule');
    return B({
      pose: ps(f, [[0, 'explain'], [bx, 'point'], [gl, 'explain'], [s4, 'idle'], [tr, 'point'], [ru, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [s4, 'think'], [tr, 'neutral'], [ru, 'proud']]),
      gaze: gz(f, [[0, [730, 780]], [bx, [1300, 820]], [gl, [730, 700]], [s4, STU_EYE()], [tr, [1455, 700]], [ru, [780, 268]]]),
    });
  },
  stu: (f) => {
    const so = C('b26.sock'), ask = C('s04.ask'), bd = C('b27.badge'), sf = C('b28.safe');
    return S({
      pose: ps(f, [[0, 'idle'], [so, 'think'], [ask, 'hand'], [bd, 'idle'], [sf, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [so, 'think'], [bd, 'surprised'], [sf, 'happy']]),
      gaze: gz(f, [[0, [730, 780]], [ask, BOT_EYE()], [bd, [1455, 600]], [sf, [835, 760]]]),
      jump: hop(f, sf + 20, 14, 18),
    });
  },
};

/* =================================================================== 8 SCADA: the factory on a separate wire */
const CAB: [P2, P2, P2] = [[685, 800], [845, 862], [1003, 790]];
const scada: SceneDef = {
  id: 'scada',
  tint: ['#FBF0EB', '#F1D5CA'],
  Stage: ({f}) => {
    const ov = C('b29.ovens'), sc = C('b29.scada'), st = C('b30.stux'), br = C('b30.break'), cu = C('b30.cut'), io = C('b31.iot'), sh = C('b31.shodan');
    const cableP = prog(f, ov + 8, 16);
    const wormT = prog(f, st + 4, 30, (x) => x);
    const broken = f >= br && f < cu;
    const bad = broken ? 1 : 0;
    const snip = cu + 16;
    const w2 = prog(f, snip + 14, 22, (x) => x);
    const beam = prog(f, sh, 30, (x) => x);
    const beamX = lerp(560, 1150, beam);
    const hitMid = f >= sh + 13;
    const facX = 1165, facH = 380, facW = wOf(K('factory'), facH);
    return (
      <>
        {/* cable (splits at the snip) */}
        <Svg op={cableP > 0 ? 1 : 0}>
          {f < snip ? (
            <path d={qPath(CAB[0][0], CAB[0][1], CAB[1][0], CAB[1][1], CAB[2][0], CAB[2][1], cableP, 40)} stroke="#4A5470" strokeWidth={12} fill="none" strokeLinecap="round" />
          ) : (
            <>
              <path d={`M 685 800 Q 765 ${838 + 14 * prog(f, snip, 12)} 817 ${826 + 18 * prog(f, snip, 12)}`} stroke="#4A5470" strokeWidth={12} fill="none" strokeLinecap="round" />
              <path d={`M 1003 790 Q 925 ${838 + 14 * prog(f, snip, 12)} 873 ${826 + 18 * prog(f, snip, 12)}`} stroke="#4A5470" strokeWidth={12} fill="none" strokeLinecap="round" />
              <circle cx={817} cy={826 + 18 * prog(f, snip, 12)} r={5} fill={COL.yellow} />
              <circle cx={873} cy={826 + 18 * prog(f, snip, 12)} r={5} fill={COL.yellow} />
            </>
          )}
        </Svg>
        <Pic src={PO('l02_2')} x={545} y={850} h={280} bottom sc={pop(f, ov, 170, 12)} />
        <Grp dx={broken ? shake(f, br, 40, 6) : 0}>
          <Svg op={broken ? 1 : 0}>
            {[0, 1, 2].map((i) => {
              const q = (((f - br) / 30 + i / 3) % 1 + 1) % 1;
              return <Puff key={i} x={facX - facW / 2 + facW * 0.8 + 20 * q} y={850 - facH + 30 - 70 * q} r={10 + 14 * q} op={(1 - q) * 0.9} col="#5D6A85" />;
            })}
          </Svg>
          <Pic src={K('factory')} x={facX} y={850} h={facH} bottom sc={pop(f, ov + 4, 170, 12)} style={{filter: bad ? `sepia(0.7) saturate(2.6) hue-rotate(-35deg) brightness(0.92) drop-shadow(0 0 ${10 + 6 * Math.sin(f / 3)}px ${COL.red})` : undefined}} />
        </Grp>
        {/* SCADA terminal */}
        {f >= ov + 6 && (
          <Grp sc={pop(f, ov + 6, 180, 12)} ox={1440} oy={850}>
            <Svg>
              <rect x={1430} y={755} width={20} height={80} fill="#9AA6C2" stroke={NAVY} strokeWidth={4} />
              <rect x={1405} y={834} width={70} height={14} rx={6} fill="#9AA6C2" stroke={NAVY} strokeWidth={4} />
              <rect x={1365} y={645} width={150} height={110} rx={12} fill="#3B4766" stroke={NAVY} strokeWidth={5} />
              <rect x={1374} y={654} width={132} height={92} rx={6} fill={broken ? '#3A1820' : '#0F2A22'} style={{filter: glowF(COL.green, f >= sc && !broken ? pulse(f, sc, 2, 14) : 0)}} />
              {!broken && [0, 1, 2, 3].map((k) => { const hh = 20 + 30 * Math.abs(Math.sin(f / 9 + k)); return <rect key={k} x={1388 + k * 30} y={736 - hh} width={18} height={hh} rx={3} fill={COL.green} />; })}
              {broken && <path d={`M 1380 700 L 1400 680 L 1415 722 L 1435 668 L 1450 716 L 1470 676 L 1500 706`} stroke={COL.red} strokeWidth={5} fill="none" strokeLinejoin="round" />}
            </Svg>
          </Grp>
        )}
        <Chip f={f} a={sc} x={1400} y={410} w={300} en="SCADA" ru="управление заводом" />
        {/* worms */}
        {f >= st && f < cu && wormT < 1 && (() => { const [x, y] = bq(CAB[0], CAB[1], CAB[2], wormT); return <Ic n="worm" x={x} y={y - 30} s={70} rot={osc(f, 0.5, 8)} />; })()}
        {f >= snip + 14 && (() => { const t = Math.min(w2, 1); const [x, y] = bq(CAB[0], [765, 852], [806, 840], t); return <Ic n="worm" x={x} y={y - 30} s={70} rot={t >= 1 ? 14 * Math.sin(f / 3) : osc(f, 0.5, 8)} />; })()}
        {/* scissors */}
        {f >= cu + 4 && f < snip + 30 && (
          <Pic src={L('big_scissors')} x={845} y={765 + dropY(f, cu + 4, 90, 10)} h={140} rot={f >= snip - 4 && f < snip + 4 ? -12 : 0} op={outF(f, snip + 22, 8)} />
        )}
        {/* IoT cameras + Shodan */}
        {[720, 900, 1080].map((x, i) => f >= io + i * 5 && (
          <React.Fragment key={i}>
            <Pic src={PO('l10_5')} x={x} y={330} h={90} sc={pop(f, io + i * 5, 180, 12)} style={{filter: i === 1 && hitMid ? glowF(COL.red, 0.8 + 0.2 * Math.sin(f / 4)) : undefined}} />
            <Wifi x={x + 8} y={282} s={16} lit={1 + (Math.floor(f / 8 + i) % 3)} op={fadeIn(f, io + i * 5 + 4, 6)} />
          </React.Fragment>
        ))}
        {f >= sh && (
          <>
            <Svg op={beam < 1 ? 1 : outF(f, sh + 40, 10)}>
              <path d={`M 553 318 L ${beamX} ${250} L ${beamX} ${410} L 553 342 Z`} fill="#FFE08A" opacity={0.45} />
            </Svg>
            <Pic src={PO('l04_3')} x={480} y={330} h={80} sc={pop(f, sh - 4, 180, 12)} />
          </>
        )}
        {hitMid && <Lock x={900} y={418} s={40} open={1} sc={pop(f, sh + 13, 200, 12)} />}
        <Chip f={f} a={sh + 8} x={565} y={440} w={330} en="Shodan" ru="поиск уязвимых устройств" />
        <TCs f={f} cards={[
          {a: sc, term: 'SCADA', def: 'Systems that control and monitor industrial processes: manufacturing, energy, factories.', ru: 'компьютерное управление производством', hl: ['control and monitor industrial processes']},
          {a: st, term: 'Stuxnet', def: 'A worm that proved malware can destroy or interrupt industrial systems.', ru: 'червь, который ломал настоящие заводы', hl: ['destroy or interrupt']},
          {a: cu, term: 'Separate the networks', def: 'Segregate the SCADA network from the organization’s LAN.', ru: 'сеть фабрики — отдельно от офиса', hl: ['SCADA network']},
          {a: sh, term: 'IoT and Shodan', def: 'IoT devices are often weak; Shodan shows which are vulnerable. Change default passwords, update firmware.', ru: 'умные устройства часто слабые; Shodan находит уязвимые', hl: ['Shodan', 'Change default passwords']},
        ]} />
      </>
    );
  },
  bot: (f) => {
    const st = C('b30.stux'), cu = C('b30.cut'), io = C('b31.iot'), sh = C('b31.shodan');
    return B({
      pose: ps(f, [[0, 'explain'], [st, 'point'], [cu, 'point'], [io, 'point'], [sh, 'think']]),
      emo: em(f, [[0, 'neutral'], [st, 'worried'], [cu, 'happy'], [io, 'neutral'], [sh, 'think']]),
      gaze: gz(f, [[0, [1180, 690]], [st, [840, 800]], [cu, [840, 800]], [io, [900, 330]]]),
    });
  },
  stu: (f) => {
    const br = C('b30.break'), cu = C('b30.cut'), sh = C('b31.shodan');
    return S({
      pose: ps(f, [[0, 'idle'], [br, 'panic'], [cu + 16, 'thumb'], [sh, 'think']]),
      emo: em(f, [[0, 'neutral'], [br, 'surprised'], [cu + 16, 'happy'], [sh, 'think']]),
      gaze: gz(f, [[0, [1180, 690]], [br, [1180, 690]], [cu, [840, 800]], [sh, [900, 330]]]),
      jump: hop(f, br, 12, 30),
    });
  },
};

/* =================================================================== 9 HONEYPOT: honey for the bear, a drain for bad names */
const honeypot: SceneDef = {
  id: 'honeypot',
  tint: ['#FFF8E2', '#F7E5AD'],
  Stage: ({f}) => {
    const be = C('b32.bear'), ho = C('b32.honey'), ha = C('b33.hack'), lg = C('b33.log'), ne = C('b33.net'), jk = C('s05.joke'), si = C('b34.sink'), nm = C('b34.name');
    const aOut = prog(f, si, 8);
    const bearX = f < ne ? lerp(540, 670, prog(f, be, 28)) : lerp(670, 520, prog(f, ne, 16));
    const tip = f >= be && f < be + 28 ? -Math.abs(Math.sin(((f - be) / 7) * Math.PI)) * 8 : 0;
    const lean = f >= ha && f < ne ? 6 * prog(f, ha, 8) : 0;
    const claw = f >= ha && f < ha + 30 ? shake(f, ha, 30, 4) : 0;
    const shrink = prog(f, ne, 14);
    const hsH = lerp(270, 170, shrink);
    const rec = f >= lg && Math.floor((f - lg) / 10) % 2 === 0;
    const sweat = f >= jk;
    // phase B
    const envT = prog(f, nm, 18, (x) => x);
    const suck = prog(f, nm + 22, 26, (x) => x);
    return (
      <>
        <Grp op={1 - aOut} sc={1 - 0.1 * aOut} ox={960} oy={600}>
          {/* wall and real servers */}
          {f >= ho + 6 && (
            <>
              <Svg op={fadeIn(f, ho + 6, 10)}>
                {Array.from({length: 11}).map((_, r) => (
                  <rect key={r} x={1255 + (r % 2 ? 0 : 4)} y={560 + r * 26.4} width={31} height={22} rx={3} fill="#C9765A" stroke={NAVY} strokeWidth={3} />
                ))}
              </Svg>
              <Pic src={PO('l14_1')} x={1430} y={850} h={200} bottom op={fadeIn(f, ho + 8, 10)} style={{filter: 'grayscale(0.5)'}} />
            </>
          )}
          {/* camera on a ceiling arm */}
          {f >= lg && (
            <>
              <Svg op={fadeIn(f, lg, 8)}>
                <rect x={939} y={296} width={12} height={70} fill="#9AA6C2" stroke={NAVY} strokeWidth={3.5} />
                <rect x={915} y={290} width={60} height={12} rx={4} fill="#9AA6C2" stroke={NAVY} strokeWidth={3.5} />
                {rec && <circle cx={1008} cy={392} r={8} fill={COL.red} stroke={NAVY} strokeWidth={2.5} />}
              </Svg>
              <Pic src={PO('l10_5')} x={945} y={420} h={85} sc={pop(f, lg, 180, 12)} rot={osc(f, 3, 4)} />
            </>
          )}
          {/* notepad with ticks */}
          {f >= lg + 4 && (
            <Grp sc={pop(f, lg + 4, 180, 12)} ox={620} oy={405}>
              <Svg>
                <rect x={510} y={350} width={220} height={110} rx={12} fill="#fff" stroke={NAVY} strokeWidth={4} />
                {[0, 1, 2, 3].map((k) => (
                  <g key={k} opacity={f >= lg + 10 + k * 6 ? 1 : 0}>
                    <path d={`M 528 ${370 + k * 22} l 6 6 l 10 -11`} stroke={COL.green} strokeWidth={4} fill="none" strokeLinecap="round" />
                    <rect x={552} y={366 + k * 22} width={[150, 120, 140, 100][k]} height={8} rx={4} fill="#C2CCDC" />
                  </g>
                ))}
              </Svg>
            </Grp>
          )}
          {/* honey servers */}
          {f >= ho && (
            <>
              {f >= ne + 6 && [790 - 30, 1130].map((x, k) => <Pic key={k} src={L('honey_server')} x={x} y={850} h={170} bottom sc={pop(f, ne + 6 + k * 5, 180, 12)} />)}
              <Pic src={L('honey_server')} x={945 + claw} y={850} h={hsH} bottom sc={pop(f, ho, 170, 12)} />
              <Svg>
                {[0, 1, 2].map((k) => {
                  const q = (((f - ho) / 34 + k / 3) % 1 + 1) % 1;
                  const x = 945 + [-70, 10, 80][k] * (hsH / 240);
                  const y0 = 850 - hsH * 0.78;
                  return <ellipse key={k} cx={x} cy={y0 + 60 * q} rx={6} ry={9} fill="#FFC940" stroke={NAVY} strokeWidth={2.5} opacity={1 - q} />;
                })}
              </Svg>
              {f >= ha && f < ha + 30 && <Svg>{[0, 1, 2].map((k) => <Spark key={k} x={850 + k * 18} y={700 - k * 30} r={10 * pulse(f, ha + k * 6, 1, 12)} />)}</Svg>}
            </>
          )}
          <Zone f={f} at={ne + 12} x={945} y={705} w={580} h={290} col={COL.yellow} />
          <Chip f={f} a={ne + 14} x={790} y={566} w={210} en="Honeynet" ru="сеть приманок" bg="#FFF1B8" />
          {/* the bear */}
          {f >= be && <Pic src={L('hacker_bear')} x={bearX} y={850 + tip} h={280} bottom rot={lean + (sweat ? osc(f, 0.8, 2) : 0)} op={fadeIn(f, be, 8)} />}
          {sweat && <Svg>{[0, 1].map((k) => { const q = (((f - jk) / 24 + k / 2) % 1 + 1) % 1; return <ellipse key={k} cx={bearX + 50 + k * 22} cy={600 + 30 * q} rx={5} ry={8} fill="#8FD3FF" stroke={NAVY} strokeWidth={2} opacity={1 - q} />; })}</Svg>}
          <BigText f={f} at={jk + 4} x={620} y={516} text="?" size={50} />
        </Grp>
        {/* phase B: DNS sinkhole */}
        {f >= si + 8 && (
          <>
            <Pic src={L('drain')} x={1000} y={850} h={200} bottom sc={pop(f, si + 8, 170, 12)} />
            <Svg>
              <g transform={`translate(1000 ${850 - 200 * 0.56}) rotate(${(f - si) * 6})`} opacity={0.9 * fadeIn(f, si + 14, 8)}>
                {[0, 1, 2].map((k) => <path key={k} d={`M 0 0 m ${-60 + k * 14} 0 a ${60 - k * 14} ${26 - k * 6} 0 1 0 ${120 - k * 28} 0`} stroke="#E8F6FF" strokeWidth={4} fill="none" opacity={0.8} />)}
              </g>
            </Svg>
            <Win x={620} y={420} w={380} h={160} url="bad-site.com" bar={COL.coral} sc={pop(f, si + 12, 180, 12)}>
              {f < nm + 30 ? <Ic n="skull" x={190} y={52} s={70} /> : <Svg><path d="M 160 26 L 220 86 M 220 26 L 160 86" stroke="#9AA6C2" strokeWidth={10} strokeLinecap="round" /></Svg>}
            </Win>
            <Pic src={PO('l02_9')} x={1250} y={420} h={120} sc={pop(f, si + 16, 180, 12)} />
            <Chip f={f} a={si + 18} x={1250} y={540} w={260} en="DNS" ru="справочник имён" />
            {f >= nm && suck < 1 && (() => {
              let x: number, y: number, s = 1, r = 0;
              if (envT < 1) { x = lerp(812, 1160, envT); y = 420; }
              else if (f < nm + 22) { x = 1160; y = 420; }
              else { const [qx, qy] = bq([1160, 430], [1080, 560], [1000, 735], suck); x = qx + Math.cos(suck * 12) * 30 * suck; y = qy; s = 1 - 0.9 * suck; r = suck * 540; }
              return <div style={{position: 'absolute', left: 0, top: 0, transform: `rotate(${r}deg)`, transformOrigin: `${x}px ${y}px`}}><Packet x={x} y={y} s={s} bad={f >= nm + 18} /></div>;
            })()}
            <NoSign f={f} at={nm + 18} x={1385} y={420} size={60} />
          </>
        )}
        <TCs f={f} cards={[
          {a: ho, term: 'Honeypot', def: 'A decoy system that mimics a real server, left exposed on purpose to lure attackers.', ru: 'фальшивый сервер-приманка', hl: ['decoy system']},
          {a: ne, term: 'Honeynet', def: 'A collection of honeypots. Every attacker action is logged and monitored.', ru: 'много приманок; каждый шаг хакера записан', hl: ['collection of honeypots']},
          {a: si, term: 'DNS sinkhole', def: 'Prevents the resolution of hostnames for specified URLs: users are pushed away from malicious sites.', ru: 'имя опасного сайта не превращается в адрес', hl: ['specified URLs']},
        ]} />
      </>
    );
  },
  bot: (f) => {
    const ho = C('b32.honey'), lg = C('b33.log'), s5 = LS('s05'), jk = C('s05.joke'), si = C('b34.sink');
    return B({
      pose: ps(f, [[0, 'explain'], [ho, 'point'], [lg, 'point'], [s5, 'idle'], [jk + 20, 'cheer'], [si, 'point']]),
      emo: em(f, [[0, 'neutral'], [s5, 'happy'], [si, 'neutral']]),
      gaze: gz(f, [[0, [690, 720]], [ho, [945, 720]], [lg, [945, 420]], [s5, STU_EYE()], [si, [1000, 760]]]),
    });
  },
  stu: (f) => {
    const ha = C('b33.hack'), ne = C('b33.net'), jk = C('s05.joke'), nm = C('b34.name');
    return S({
      pose: ps(f, [[0, 'idle'], [ne, 'think'], [jk, 'thumb'], [nm, 'think']]),
      emo: em(f, [[0, 'neutral'], [ha, 'surprised'], [ne, 'think'], [jk, 'happy'], [nm, 'think']]),
      gaze: gz(f, [[0, [690, 720]], [ha, [900, 720]], [jk, BOT_EYE()], [nm, [1000, 760]]]),
      jump: hop(f, jk, 14, 24),
    });
  },
};

/* =================================================================== 10 AAA: the office entrance */
const RD = {h: 200, xs: [1035, 1242, 1449]};
/** reader_door geometry: picture box, leaf box, reader LED */
const rdGeo = (x: number, by: number, h: number) => {
  const w = wOf(L('reader_door'), h), x0 = x - w / 2, y0 = by - h;
  return {w, x0, y0, leaf: [x0 + 0.195 * w, y0 + 0.13 * h, x0 + 0.675 * w, y0 + 0.955 * h], led: [x0 + 0.841 * w, y0 + 0.418 * h] as P2, reader: [x0 + 0.835 * w, y0 + 0.47 * h] as P2};
};
/** the leaf of a reader_door swings open (drawn over the picture's own leaf) */
function DoorOpen({g, open, light = '#FFE9A8'}: {g: ReturnType<typeof rdGeo>; open: number; light?: string}) {
  if (open <= 0.01) return null;
  const [lx0, ly0, lx1, ly1] = g.leaf;
  return (
    <>
      <div style={{position: 'absolute', left: lx0, top: ly0, width: lx1 - lx0, height: ly1 - ly0, background: light, boxShadow: `inset 0 0 24px #FFF6D0`, border: `3px solid ${NAVY}`, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: lx0, top: ly0, width: lx1 - lx0, height: ly1 - ly0, transformOrigin: '0% 50%', transform: `perspective(600px) rotateY(${-75 * open}deg)`, background: 'linear-gradient(90deg, #B8612E, #A4562A)', border: `4px solid ${NAVY}`, boxSizing: 'border-box'}}>
        <div style={{position: 'absolute', left: '15%', top: '8%', width: '70%', height: '38%', border: `3px solid ${NAVY}`, borderRadius: 4}} />
        <div style={{position: 'absolute', left: '15%', top: '54%', width: '70%', height: '38%', border: `3px solid ${NAVY}`, borderRadius: 4}} />
      </div>
    </>
  );
}
const aaa: SceneDef = {
  id: 'aaa',
  tint: ['#F1F0FA', '#DCDAF2'],
  Stage: ({f}) => {
    const wh = C('b35.who'), dc = C('b35.doc'), an = C('b35.authn'), bg = C('b36.badge'), az = C('b36.authz'), lg = C('b37.log'), ac = C('b37.acct');
    const gs = C('s06.guess'), no = C('b38.no'), tr = C('b38.trace'), aa = C('b38.aaa');
    const badgeT = prog(f, bg + 4, 16);
    const badgeP: P2 = badgeT < 1 ? arcPt(badgeT, 640, 640, 840, 712, 90) : [840, 712];
    const doors = RD.xs.map((x) => rdGeo(x, 850, RD.h));
    const yelOpen = f < az + 6 ? 0 : prog(f, az + 6, 10) * (1 - prog(f, az + 50, 8));
    const traceP = prog(f, tr, 14);
    const olGlow = pulse(f, tr + 14, 1, 14);
    return (
      <>
        <Cam0 f={f} k={[[bg - 16, 1]]} s0={1.3} ox={400} oy={850} d={16}>
        <Pic src={L('reception_desk')} x={580} y={850} h={220} bottom sc={pop(f, wh, 170, 12)} />
        <Pic src={K('olga')} x={835} y={850} h={240} bottom sc={pop(f, wh + 4, 170, 12)} style={{filter: glowF(COL.yellow, olGlow)}} />
        <SBub f={f} a={wh + 8} out={dc} x={600} y={520} w={330} h={100} lines={['Who are you? ID!']} ru="кто вы? документ!" tx={556} ty={630} />
        {f >= dc + 4 && f < bg + 8 && <IdCard x={830} y={505} w={220} h={134} stripe={COL.yellow} photo="#FFD9B8" sc={pop(f, dc + 4, 200, 12)} op={outF(f, bg, 8)} />}
        {f >= an && f < bg + 8 && <Grp op={outF(f, bg, 8)}><Check f={f} at={an} x={925} y={452} size={50} /></Grp>}
        {/* badge clips on Olga */}
        {f >= bg + 4 && (
          <svg width={60} height={40} style={{position: 'absolute', left: badgeP[0] - 30, top: badgeP[1] - 20, overflow: 'visible', transform: `rotate(${badgeT < 1 ? 20 * Math.sin(badgeT * 6) : 0}deg)`}}>
            <rect x={2} y={2} width={56} height={36} rx={6} fill={COL.yellow} stroke={NAVY} strokeWidth={3.5} />
            <circle cx={16} cy={20} r={7} fill="#fff" stroke={NAVY} strokeWidth={2} />
            <rect x={28} y={14} width={22} height={5} rx={2} fill={NAVY} opacity={0.6} />
            <rect x={28} y={23} width={16} height={5} rx={2} fill={NAVY} opacity={0.6} />
          </svg>
        )}
        </Cam0>
        {/* three doors */}
        <Above y={852}>
          {doors.map((g, i) => {
            const a = bg + 10 + i * 5;
            if (f < a) return null;
            const r = soft(f, a, 160);
            return <Pic key={i} src={L('reader_door')} x={RD.xs[i]} y={850 + (RD.h + 6) * (1 - r)} h={RD.h} bottom />;
          })}
        </Above>
        {f >= bg + 26 && doors.map((g, i) => <DoorOpen key={'o' + i} g={g} open={i === 0 ? yelOpen : 0} />)}
        {f >= bg + 26 && (
          <Svg>
            {doors.map((g, i) => {
              const red = i > 0 && f >= az + 6 && Math.floor((f - az - 6) / 8) % 2 === 0 && f < az + 54;
              const green = i === 0 && f >= az + 4 && f < az + 58;
              return (
                <g key={i}>
                  <rect x={g.x0 + 0.06 * g.w} y={g.y0 - 2} width={g.w * 0.88} height={12} rx={5} fill={GRP_COL[i]} stroke={NAVY} strokeWidth={3} />
                  <Led x={g.led[0]} y={g.led[1]} r={7} col={green ? COL.green : red ? COL.red : '#9AA6C2'} glow={green || red ? 1 : 0} />
                </g>
              );
            })}
          </Svg>
        )}
        {/* logbook */}
        {f >= lg && (
          <>
            <Pic src={PO('l02_9')} x={1245} y={460} h={150} sc={pop(f, lg, 180, 12)} />
            <Svg>
              {[0, 1].map((k) => {
                const p = prog(f, lg + 8 + k * 14, 10);
                return p > 0 && (
                  <g key={k}>
                    <rect x={1262} y={432 + k * 24} width={12} height={12} rx={2} fill={k === 0 ? COL.yellow : COL.blue} stroke={NAVY} strokeWidth={2} />
                    <line x1={1280} y1={438 + k * 24} x2={1280 + 36 * p} y2={438 + k * 24} stroke={NAVY} strokeWidth={3.5} strokeLinecap="round" />
                  </g>
                );
              })}
              {traceP > 0 && <path d={`M 1262 438 Q 1060 520 ${lerp(1262, 880, traceP)} ${lerp(438, 640, traceP)}`} stroke={COL.yellow} strokeWidth={5} strokeDasharray="10 8" fill="none" />}
            </Svg>
          </>
        )}
        {/* the student's wrong guess */}
        {f >= gs && f < no + 16 && (
          <SBub f={f} a={gs} out={no + 10} x={1480} y={440} w={160} h={100} tx={1640} ty={520}>
            <Ic n="coin" x={1455} y={440} s={50} />
            <Ic n="coin" x={1505} y={440} s={50} />
          </SBub>
        )}
        <StampX f={f} at={no} out={no + 10} x={1480} y={440} size={60} />
        <BigText f={f} at={aa + 6} x={960} y={450} text="AAA" size={100} />
        <Chip f={f} a={an} x={580} y={285} w={330} en="Authentication" ru="кто ты?" g={pulse(f, aa, 1, 12)} />
        <Chip f={f} a={az} x={960} y={285} w={330} en="Authorization" ru="что можно?" g={pulse(f, aa + 8, 1, 12)} />
        <Chip f={f} a={ac} x={1340} y={285} w={330} en="Accounting" ru="что сделал?" g={pulse(f, aa + 16, 1, 12)} />
        <TCs f={f} cards={[
          {a: an, term: 'Authentication', def: 'Users prove their identity: who are you?', ru: 'проверка личности', hl: ['prove their identity']},
          {a: az, term: 'Authorization', def: 'What a user can and cannot do on the network after authentication.', ru: 'что тебе можно после входа', hl: ['can and cannot do']},
          {a: ac, term: 'Accounting', def: 'Records what the user does: what was accessed, for how long, what was changed.', ru: 'журнал действий, не бухгалтерия', hl: ['what the user does']},
          {a: aa, term: 'AAA', def: 'Authentication · Authorization · Accounting: who you are, what you may do, what you did.', ru: 'кто ты · что можно · что сделал', hl: ['who', 'what', 'did']},
        ]} />
      </>
    );
  },
  bot: (f) => {
    const an = C('b35.authn'), az = C('b36.authz'), ac = C('b37.acct'), s6 = LS('s06'), no = C('b38.no'), aa = C('b38.aaa');
    return B({
      pose: ps(f, [[0, 'explain'], [an, 'point'], [az, 'point'], [ac, 'point'], [s6, 'idle'], [no, 'explain'], [aa, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [s6, 'think'], [no, 'happy'], [aa, 'proud']]),
      gaze: gz(f, [[0, [580, 700]], [an, [830, 505]], [az, [1035, 740]], [ac, [1245, 460]], [s6, STU_EYE()], [no, STU_EYE()], [aa, [960, 450]]]),
    });
  },
  stu: (f) => {
    const az = C('b36.authz'), gs = C('s06.guess'), no = C('b38.no'), aa = C('b38.aaa');
    return S({
      pose: ps(f, [[0, 'idle'], [az, 'think'], [gs, 'hand'], [no, 'shrug'], [aa, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [az, 'think'], [gs, 'think'], [no, 'surprised'], [aa, 'happy']]),
      gaze: gz(f, [[0, [700, 650]], [az, [1035, 740]], [gs, [1480, 440]], [no, BOT_EYE()], [aa, [960, 450]]]),
      jump: hop(f, aa + 6, 14, 22),
    });
  },
};

/* =================================================================== 11 MFA: one stolen password is not enough */
const TLD = {x: 940, h: 380};
const mfaGeo = () => {
  const w = wOf(L('triple_lock_door'), TLD.h), x0 = TLD.x - w / 2, y0 = 850 - TLD.h;
  const L3: P2[] = [[0.717, 0.29], [0.718, 0.527], [0.71, 0.76]].map(([a, b]) => [x0 + a * w, y0 + b * TLD.h] as P2);
  return {w, x0, y0, locks: L3, ledX: x0 + 0.875 * w};
};
const FactorIcon: React.FC<{k: number; code?: number}> = ({k, code = 0}) => (
  <svg width={40} height={40} viewBox="0 0 40 40" style={{flex: 'none', overflow: 'visible'}}>
    {k === 0 && <><rect x={4} y={3} width={32} height={34} rx={6} fill="#3B4766" stroke={NAVY} strokeWidth={3} />{[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => <rect key={r + '' + c} x={9 + c * 9} y={8 + r * 9} width={6} height={6} rx={1.5} fill={COL.yellow} />))}</>}
    {k === 1 && <><rect x={9} y={1} width={22} height={38} rx={5} fill="#2C3550" stroke={NAVY} strokeWidth={3} /><rect x={12} y={6} width={16} height={26} rx={2} fill="#DCEBFF" />{code > 0.5 && <text x={20} y={23} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={8.5} fill={NAVY}>4815</text>}</>}
    {k === 2 && <><circle cx={20} cy={20} r={18} fill="#fff" stroke={NAVY} strokeWidth={3} />{[5, 9, 13].map((r) => <path key={r} d={`M ${20 - r * 0.8} ${20 + r * 0.6} A ${r} ${r * 1.15} 0 1 1 ${20 + r * 0.8} ${20 + r * 0.6}`} fill="none" stroke={COL.teal} strokeWidth={2.4} strokeLinecap="round" />)}</>}
  </svg>
);
const mfa: SceneDef = {
  id: 'mfa',
  tint: ['#EFF8F8', '#CFEBEB'],
  Stage: ({f}) => {
    const sl = C('b39.stolen'), mf = C('b39.mfa'), tw = C('b39.two'), kn = C('b40.know'), hv = C('b40.have'), ar = C('b40.are'), atm = C('s07.atm'), ys = C('b41.yes'), sh = C('b41.shut');
    const g = mfaGeo();
    const rattle = f >= sh + 10 ? shake(f, sh + 10, 18, 6) : 0;
    const typeOn = f >= sh;
    const noteFall = prog(f, sh + 26, 16);
    const flash = (i: number) => Math.max(pulse(f, mf + 6 + i * 6, 1, 12), pulse(f, [kn, hv, ar][i] + 2, 2, 10));
    return (
      <>
        {f >= sl && <Pic src={L('triple_lock_door')} x={TLD.x + rattle} y={850 + dropY(f, sl, 100, 12)} h={TLD.h} bottom />}
        <Dust f={f} a={sl + 12} x={TLD.x} y={850} w={300} />
        {f >= sl && (
          <Svg>
            <g transform={`translate(${rattle} 0)`}>
              {g.locks.map(([x, y], i) => {
                const st = typeOn && f >= sh + 6 ? (i === 0 ? COL.green : COL.red) : f >= mf + 6 + i * 6 ? COL.red : '#9AA6C2';
                const fl = flash(i);
                return (
                  <g key={i}>
                    {fl > 0.02 && <circle cx={x} cy={y} r={34 + 10 * fl} fill={COL.yellow} opacity={0.35 * fl} />}
                    <Led x={g.ledX} y={y} r={12} col={st} glow={typeOn && i === 0 && f >= sh + 6 ? 1 : 0} />
                  </g>
                );
              })}
            </g>
          </Svg>
        )}
        <Pic src={K('hacker')} x={590} y={850 + hop(f, sl + 6, 12, 14)} h={250} bottom sc={pop(f, sl + 6, 170, 12)} rot={f >= sh + 28 ? 5 * Math.sin((f - sh - 28) / 4) * Math.exp(-(f - sh - 28) / 30) : 0} />
        {f >= sl + 10 && noteFall < 1 && <Paper x={590 + 30 * noteFall} y={530 + 280 * noteFall * noteFall + (f < sh ? osc(f, 0.8, 5) : 0)} en="password" ru="пароль" rot={f < sh ? osc(f, 0.8, 6) : 40 * noteFall} sc={pop(f, sl + 10, 200, 12) * (1 - 0.5 * noteFall)} op={1 - noteFall} />}
        {typeOn && f < sh + 10 && <Svg><path d={`M 680 540 Q 850 470 ${g.locks[0][0] - 30} ${g.locks[0][1]}`} stroke={COL.yellow} strokeWidth={5} strokeDasharray="8 8" fill="none" opacity={1 - prog(f, sh + 4, 6)} /></Svg>}
        <StampX f={f} at={sh + 16} x={TLD.x - 10} y={690} size={90} />
        <BigText f={f} at={tw} x={TLD.x} y={410} text="2+" size={80} />
        {[0, 1, 2].map((i) => (
          <Chip key={i} f={f} a={[kn, hv, ar][i]} x={1320} y={540 + i * 90} w={340} en={['Something you know', 'Something you have', 'Something you are'][i]} ru={['знаешь — пароль', 'имеешь — телефон', 'кто ты — отпечаток'][i]} icon={<FactorIcon k={i} code={i === 1 ? prog(f, hv + 8, 4) : 0} />} size={26} />
        ))}
        {f >= atm && (
          <SBub f={f} a={atm} x={1470} y={410} w={160} h={120} tx={1650} ty={520}>
            <Svg>
              <rect x={1408} y={372} width={74} height={48} rx={7} fill={COL.blue} stroke={NAVY} strokeWidth={3.5} />
              <rect x={1408} y={384} width={74} height={9} fill={NAVY} />
              <rect x={1418} y={400} width={18} height={12} rx={2} fill={COL.yellow} stroke={NAVY} strokeWidth={2} />
              <rect x={1492} y={372} width={46} height={64} rx={6} fill="#3B4766" stroke={NAVY} strokeWidth={3} />
              {[0, 1, 2].flatMap((r) => [0, 1].map((c) => <rect key={r + '' + c} x={1499 + c * 18} y={380 + r * 17} width={13} height={12} rx={2} fill="#DCE6F7" />))}
            </Svg>
            <Check f={f} at={ys} x={1535} y={455} size={40} />
          </SBub>
        )}
        <TCs f={f} cards={[
          {a: mf, term: 'MFA — Multi-factor authentication', def: 'Uses at least two methods of verification: something you know, something you have, something you are.', ru: 'минимум два разных способа проверки', hl: ['at least two']},
        ]} />
      </>
    );
  },
  bot: (f) => {
    const mf = C('b39.mfa'), kn = C('b40.know'), hv = C('b40.have'), ar = C('b40.are'), s7 = LS('s07'), sh = C('b41.shut');
    const g = mfaGeo();
    return B({
      pose: ps(f, [[0, 'explain'], [mf, 'point'], [kn, 'point'], [s7, 'idle'], [sh, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [s7, 'happy'], [sh, 'proud']]),
      gaze: gz(f, [[0, [590, 700]], [mf, g.locks[1]], [kn, [1320, 540]], [hv, [1320, 630]], [ar, [1320, 720]], [s7, STU_EYE()], [sh, g.locks[0]]]),
    });
  },
  stu: (f) => {
    const sl = C('b39.stolen'), hv = C('b40.have'), atm = C('s07.atm'), sh = C('b41.shut');
    return S({
      pose: ps(f, [[0, 'idle'], [hv, 'think'], [atm, 'hand'], [sh, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [sl, 'worried'], [hv, 'think'], [atm, 'happy']]),
      gaze: gz(f, [[0, [590, 700]], [hv, [1320, 630]], [atm, BOT_EYE()], [sh, [940, 650]]]),
      jump: hop(f, sh + 12, 14, 20),
    });
  },
};

/* =================================================================== 12 CENTRAL: one server instead of many notebooks */
const DEV: [string, number, number][] = [['router', 548, 620], ['sw', 712, 470], ['router', 1208, 470], ['sw', 1372, 620]];
const central: SceneDef = {
  id: 'central',
  tint: ['#F5F1FA', '#E2D6F0'],
  Stage: ({f}) => {
    const ea = C('b42.each'), sv = C('b42.server'), ez = C('b42.easy'), pr = C('b43.proto');
    const srvP = pop(f, sv + 14, 170, 12);
    return (
      <>
        <Svg>
          {DEV.map(([, x, y], i) => {
            const p = prog(f, sv + 18 + i * 3, 12);
            return p > 0 && <line key={i} x1={x} y1={y + 50} x2={lerp(x, 960, p)} y2={lerp(y + 50, 640, p)} stroke={NAVY} strokeWidth={4} strokeDasharray="12 10" opacity={0.5} />;
          })}
          {f >= ez + 6 && <line x1={960} y1={450} x2={960} y2={450 + 90 * prog(f, ez + 6, 8)} stroke={NAVY} strokeWidth={4} strokeDasharray="12 10" opacity={0.5} />}
        </Svg>
        {DEV.map(([n, x, y], i) => f >= ea + i * 4 && <Grp key={i} sc={pop(f, ea + i * 4, 180, 12)} ox={x} oy={y}><Ic n={n} x={x} y={y + osc(f, 2.4, 2, i)} s={210} /></Grp>)}
        {/* notebooks: own list in each device, then they fly into the server */}
        {DEV.map(([, x, y], i) => {
          const a = ea + 6 + i * 4;
          if (f < a) return null;
          const fly = prog(f, sv + i * 5, 14);
          if (fly >= 1) return null;
          const [px, py] = arcPt(fly, x, y - 172, 960, 700, 90);
          const flip = f >= ea + 20 && f < ea + 34 ? prog(f, ea + 20 + i * 2, 10) : 0;
          return <NoteBk key={i} x={px} y={py} w={84} h={106} sc={pop(f, a, 200, 12) * (1 - 0.6 * fly)} rot={fly * 200} flip={flip} />;
        })}
        {f >= sv + 14 && <Pic src={PO('l13_3')} x={960} y={850} h={330} bottom sc={srvP} style={{filter: glowF(COL.purple, pulse(f, sv + 30, 2, 14))}} />}
        {f >= ez && (
          <>
            <Grp sc={pop(f, ez, 190, 12)} ox={960} oy={372}><Ic n="router" x={960} y={372} s={180} /></Grp>
            <Check f={f} at={ez + 12} x={1090} y={372} size={56} />
          </>
        )}
        {f >= pr && DEV.map(([, x, y], i) => {
          const q = (((f - pr) / 30 + i * 0.25) % 1 + 1) % 1;
          const tt = q < 0.5 ? q * 2 : 2 - q * 2;
          return <Packet key={i} x={lerp(x, 960, tt)} y={lerp(y + 50, 640, tt)} s={0.85} />;
        })}
        <Chip f={f} a={pr + 4} x={688} y={790} w={230} en="RADIUS" ru="UDP 1812/1813" />
        <Chip f={f} a={pr + 10} x={1232} y={790} w={230} en="TACACS+" ru="TCP 49" />
        <TCs f={f} cards={[
          {a: ea, term: 'Local AAA', def: 'Each device checks users against its own local list — fine for small networks.', ru: 'свой список в каждом устройстве', hl: ['its own local list']},
          {a: sv, term: 'Server-based AAA', def: 'One central AAA server for all devices: more scalable and manageable — preferred. Can use Active Directory or LDAP.', ru: 'один общий сервер — удобнее', hl: ['One central AAA server']},
          {a: pr, term: 'RADIUS vs TACACS+', def: 'TACACS+: TCP 49, encrypts the whole packet. RADIUS: UDP 1812/1813, encrypts only the password.', ru: 'так устройства говорят с сервером AAA', hl: ['whole packet', 'only the password']},
        ]} />
      </>
    );
  },
  bot: (f) => {
    const ea = C('b42.each'), sv = C('b42.server'), ez = C('b42.easy'), pr = C('b43.proto');
    return B({
      pose: ps(f, [[0, 'explain'], [ea + 6, 'point'], [sv, 'point'], [ez, 'cheer'], [pr, 'explain']]),
      emo: em(f, [[0, 'neutral'], [ez, 'happy'], [pr, 'neutral']]),
      gaze: gz(f, [[0, [960, 550]], [ea + 6, [548, 470]], [sv, [960, 700]], [ez, [960, 380]], [pr, [960, 700]]]),
    });
  },
  stu: (f) => {
    const ea = C('b42.each'), ez = C('b42.easy'), pr = C('b43.proto');
    return S({
      pose: ps(f, [[0, 'idle'], [ea + 10, 'think'], [ez, 'thumb'], [pr, 'think']]),
      emo: em(f, [[0, 'neutral'], [ea + 10, 'think'], [ez, 'happy'], [pr, 'think']]),
      gaze: gz(f, [[0, [960, 550]], [ez, [960, 380]], [pr, [1220, 725]]]),
      jump: hop(f, ez, 14, 18),
    });
  },
};

/* =================================================================== 13 MODELS: who decides? A hospital */
const FOLD = {x: 980, by: 780, h: 175};
const models: SceneDef = {
  id: 'models',
  tint: ['#F2F8FD', '#D7E8F7'],
  Stage: ({f}) => {
    const wh = C('b44.who'), ho = C('b44.hosp'), dc = C('b45.doc'), da = C('b45.dac'), se = C('b46.secret'), cl = C('b46.clear'), ma = C('b46.mac');
    const gs = C('s08.guess'), no = C('b47.no'), st = C('b47.strict'), nu = C('b48.nurse'), rb = C('b48.rbac');
    const corr = prog(f, wh, 14);
    const keyT = prog(f, dc + 8, 18);
    const fw = wOf(L('secret_folder'), FOLD.h), fx0 = FOLD.x - fw / 2, fy0 = FOLD.by - FOLD.h;
    const lockP: P2 = [fx0 + 0.47 * fw, fy0 + 0.76 * FOLD.h];
    const blueT = prog(f, cl, 12), blueBack = prog(f, cl + 14, 10);
    const redT = prog(f, cl + 26, 12);
    const unlocked = f >= cl + 38;
    const chain = prog(f, st + 10, 14);
    const daV = 0.2 * soft(f, da + 4, 120), maV = 0.95 * soft(f, st + 4, 110);
    return (
      <>
        <Svg op={corr}>
          <g transform={`translate(0 ${30 * (1 - corr)})`}>
            <rect x={390} y={340} width={1160} height={260} rx={20} fill="#E3F0FB" stroke="rgba(33,41,63,0.12)" strokeWidth={4} />
            {[560, 980, 1370].map((x) => <rect key={x} x={x - 60} y={380} width={120} height={70} rx={8} fill="#F6FAFF" stroke="rgba(33,41,63,0.14)" strokeWidth={4} />)}
            <rect x={390} y={596} width={1160} height={10} rx={5} fill="#9CC3E6" />
          </g>
        </Svg>
        {/* station 1: the doctor decides */}
        <Above y={852}>
          {f >= ho && <Pic src={L('doctor')} x={500} y={850 + 300 * (1 - soft(f, ho, 150))} h={290} bottom />}
          {f >= ho + 6 && <Pic src={L('nurse')} x={700} y={850 + 240 * (1 - soft(f, ho + 6, 150))} h={230} bottom />}
        </Above>
        {f >= dc && (() => {
          const [x, y] = keyT < 1 ? arcPt(keyT, 600, 690, 690, 742, 170) : [690, 742];
          return <Pic src={PO('l12_3')} x={x} y={y} h={70} rot={keyT < 1 ? 360 * keyT : 0} sc={pop(f, dc, 200, 12)} style={{filter: glowF(COL.yellow, pulse(f, dc, 1, 12))}} />;
        })()}
        <Gauge f={f} x={580} y={420} v={daV} r={50} en="strictness" ru="строгость" sc={pop(f, da + 2, 180, 12)} />
        {/* station 2: labels decide */}
        {f >= se && (
          <>
            <Svg op={fadeIn(f, se, 8)}>
              <rect x={850} y={780} width={260} height={18} rx={5} fill="#C98B55" stroke={NAVY} strokeWidth={4} />
              <rect x={870} y={798} width={16} height={52} fill="#A86F40" stroke={NAVY} strokeWidth={3.5} />
              <rect x={1074} y={798} width={16} height={52} fill="#A86F40" stroke={NAVY} strokeWidth={3.5} />
            </Svg>
            <Pic src={L('secret_folder')} x={FOLD.x} y={FOLD.by - (unlocked ? 6 * prog(f, cl + 38, 8) : 0)} h={FOLD.h} bottom sc={pop(f, se + 4, 180, 12)} />
            <Svg>
              {!unlocked && Math.floor((f - se) / 10) % 2 === 0 && <circle cx={lockP[0]} cy={lockP[1]} r={20} fill={COL.red} opacity={0.35} />}
              {chain > 0 && <path d={`M ${fx0 - 6} ${fy0 + 30} Q ${FOLD.x} ${fy0 + 70} ${fx0 + fw + 6} ${fy0 + 30}`} stroke="#9AA6C2" strokeWidth={9} fill="none" strokeDasharray={`${14 * chain} 10`} strokeLinecap="round" />}
            </Svg>
          </>
        )}
        {f >= cl && f < cl + 26 && <IdCard x={lerp(870, lockP[0] - 60, blueT * (1 - blueBack))} y={lerp(520, lockP[1] - 50, blueT * (1 - blueBack))} w={120} h={75} stripe={COL.blue} />}
        <StampX f={f} at={cl + 12} out={cl + 22} x={lockP[0]} y={lockP[1] - 50} size={50} />
        {f >= cl + 26 && <IdCard x={lerp(1090, lockP[0] + 60, redT)} y={lerp(520, lockP[1] - 50, redT)} w={120} h={75} stripe={COL.red} op={outF(f, ma + 10, 8)} />}
        {unlocked && <Grp op={outF(f, ma + 10, 8)}><Check f={f} at={cl + 38} x={lockP[0] + 70} y={lockP[1] - 70} size={44} /></Grp>}
        <Gauge f={f} x={980} y={420} v={maV} r={50} en="strictness" ru="строгость" sc={pop(f, st + 2, 180, 12)} />
        {/* the student's MAC-address guess */}
        {f >= gs && f < no + 16 && (
          <SBub f={f} a={gs} out={no + 10} x={1455} y={450} w={200} h={110} tx={1640} ty={530}>
            <Ic n="chip" x={1400} y={450} s={50} />
            <div style={{position: 'absolute', left: 1430, top: 434, fontFamily: FONT, fontWeight: 800, fontSize: 26, color: NAVY, whiteSpace: 'nowrap'}}>MAC</div>
          </SBub>
        )}
        <StampX f={f} at={no} out={no + 10} x={1455} y={450} size={60} />
        {/* station 3: the role gives the rights */}
        <Above y={852}>
          {[1255, 1370, 1485].map((x, i) => f >= nu + i * 5 && <Pic key={i} src={L('nurse')} x={x} y={850 + 210 * (1 - soft(f, nu + i * 5, 160))} h={200} bottom />)}
        </Above>
        <Chip f={f} a={nu + 12} x={1370} y={580} w={320} en="Nurse role" ru="роль медсестры" />
        {f >= rb && [1255, 1370, 1485].map((x, i) => {
          const t = prog(f, rb + 4, 16);
          const [px, py] = arcPt(t, 1370, 600, x + 22, 760, 60);
          return <Pic key={i} src={PO('l12_1')} x={px} y={py} h={56} sc={pop(f, rb + 2, 200, 12)} />;
        })}
        <Chip f={f} a={da} x={580} y={290} w={330} en="DAC" ru="решает владелец" />
        <Chip f={f} a={ma} x={980} y={290} w={330} en="MAC" ru="решают метки" />
        <Chip f={f} a={rb} x={1370} y={290} w={330} en="Role-based" ru="права даёт роль" />
        <TCs f={f} cards={[
          {a: da, term: 'DAC — Discretionary access control', def: 'The owner of the data decides who may access it. The least restrictive model.', ru: 'решает владелец', hl: ['owner']},
          {a: ma, term: 'MAC — Mandatory access control', def: 'Security labels on data and users’ clearance decide; nobody can override. The strictest, used by the military.', ru: 'решают метки и допуск', hl: ['Security labels', 'clearance']},
          {a: rb, term: 'RBAC — Role-based access control', def: 'Rights come with the user’s role or job. Also called non-discretionary.', ru: 'права даёт роль, а не имя', hl: ['role or job']},
        ]} />
      </>
    );
  },
  bot: (f) => {
    const dc = C('b45.doc'), se = C('b46.secret'), s8 = LS('s08'), no = C('b47.no'), nu = C('b48.nurse'), rb = C('b48.rbac');
    return B({
      pose: ps(f, [[0, 'explain'], [dc, 'point'], [se, 'point'], [s8, 'idle'], [no, 'explain'], [nu, 'point'], [rb, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [s8, 'think'], [no, 'happy'], [nu, 'neutral'], [rb, 'proud']]),
      gaze: gz(f, [[0, [960, 470]], [dc, [520, 650]], [se, [980, 720]], [s8, STU_EYE()], [nu, [1370, 720]]]),
    });
  },
  stu: (f) => {
    const da = C('b45.dac'), gs = C('s08.guess'), no = C('b47.no'), rb = C('b48.rbac');
    return S({
      pose: ps(f, [[0, 'idle'], [da, 'think'], [gs, 'hand'], [no, 'shrug'], [rb, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [da, 'think'], [gs, 'think'], [no, 'surprised'], [rb, 'happy']]),
      gaze: gz(f, [[0, [600, 650]], [da, [580, 420]], [gs, [1455, 450]], [no, BOT_EYE()], [rb, [1370, 720]]]),
      jump: hop(f, rb + 6, 14, 20),
    });
  },
};

/* =================================================================== 14 RULES: by attributes, by rule, by time */
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const rules: SceneDef = {
  id: 'rules',
  tint: ['#F8F3EA', '#EBDFC9'],
  Stage: ({f}) => {
    const at0 = C('b49.attr'), wo = C('b49.who'), wa = C('b49.what'), wn = C('b49.when'), ru = C('b50.rule'), pa = C('b50.pay'), ti = C('b51.time');
    const s9 = [C('s09.own'), C('s09.lab'), C('s09.role'), C('s09.attr'), C('s09.rule'), C('s09.time')], ys = C('b52.yes');
    const g = rdGeo(980, 850, 340);
    const aOut = prog(f, ru, 10), bOut = prog(f, ti, 10), cOut = prog(f, s9[0], 10);
    const tok = (i: number) => {
      const a = [wo, wa, wn][i] + 8, t = prog(f, a, 14);
      if (f < a || t >= 1) return null;
      return along([[790, 560 + i * 90], [g.reader[0] - 10, g.reader[1]]], t);
    };
    const doorCrack = f >= wn + 24 ? prog(f, wn + 24, 10) * 0.25 : 0;
    // phase B: gavel and the week
    const bang = f >= pa && f < pa + 10 ? -30 * (1 - prog(f, pa, 8)) : 0;
    const day = f < pa + 10 ? -1 : Math.min(6, Math.floor((f - pa - 10) / 5));
    const weekend = day >= 5;
    // phase C: time bar 06:00 .. 20:00 over 580..1340
    const tp = prog(f, ti + 8, 44, (x) => x);
    const hour = 6 + 14 * tp;
    const onDuty = hour >= 8 && hour <= 17;
    const tx = (h: number) => 580 + ((h - 6) / 14) * 760;
    return (
      <>
        {/* ---------- phase A: attributes */}
        <Grp op={(1 - aOut) * fadeIn(f, at0, 8)} sc={1 - 0.1 * aOut} ox={960} oy={650}>
          <Pic src={L('reader_door')} x={980} y={850} h={340} bottom />
          <DoorOpen g={g} open={doorCrack} />
          <Svg><Led x={g.led[0]} y={g.led[1]} r={9} col={f >= wn + 22 ? COL.green : '#9AA6C2'} glow={f >= wn + 22 ? 1 : 0} /></Svg>
          <Pic src={L('doctor')} x={1290} y={850} h={280} bottom flip />
          {[0, 1, 2].map((i) => (
            <Chip key={i} f={f} a={[wo, wa, wn][i]} x={640} y={560 + i * 90} w={300} en={['doctor', 'ward 3 file', 'on duty'][i]} ru={['кто ты', 'что за данные', 'обстановка'][i]} check={[wo, wa, wn][i] + 6} size={27} />
          ))}
          {[0, 1, 2].map((i) => { const p = tok(i); return p && <Svg key={i}><circle cx={p[0]} cy={p[1]} r={11} fill={COL.yellow} stroke={NAVY} strokeWidth={3} /></Svg>; })}
        </Grp>
        {/* ---------- phase B: the admin's rule */}
        <Grp op={vis(f, ru, ti, 10)} sc={(0.88 + 0.12 * pop(f, ru, 170, 12)) * (1 - 0.1 * bOut)} ox={960} oy={560}>
          <Ic n="folder" x={760} y={450} s={130} />
          <Lock x={812} y={492} s={44} open={weekend ? 0 : 1} sc={1 + 0.2 * (weekend ? pulse(f, pa + 35, 1, 10) : 0)} />
          <Chip f={f} a={ru + 6} x={760} y={572} w={220} en="payroll" ru="зарплаты" />
          <Pic src={PO('l02_3')} x={1240} y={450} h={110} rot={bang} />
          <Svg>
            {DAYS.map((d, i) => {
              const x = 504 + i * 132;
              const cur = i === day;
              return (
                <g key={d}>
                  <rect x={x} y={635} width={120} height={90} rx={12} fill={i >= 5 ? '#FDE3E3' : '#fff'} stroke={NAVY} strokeWidth={cur ? 6 : 4} />
                  <text x={x + 60} y={690} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill={i >= 5 ? COL.red : NAVY}>{d}</text>
                </g>
              );
            })}
            {day >= 0 && <path d={`M ${504 + day * 132 + 60} 737 l -14 20 h 28 Z`} fill={weekend ? COL.red : COL.green} stroke={NAVY} strokeWidth={3} />}
          </Svg>
        </Grp>
        {/* ---------- phase C: time */}
        <Grp op={vis(f, ti, s9[0], 10)} sc={(0.88 + 0.12 * pop(f, ti, 170, 12)) * (1 - 0.1 * cOut)} ox={960} oy={600}>
          <IdCard x={700} y={520} w={240} h={150} stripe={COL.blue} op={1} glow={onDuty && f >= ti + 8 ? 0.6 : 0} gc={COL.green} />
          {f >= ti + 8 && <Svg>{onDuty ? <TickG x={808} y={458} r={18} /> : <CrossR x={808} y={458} r={18} />}</Svg>}
          {f >= ti + 8 && !onDuty && <div style={{position: 'absolute', left: 580, top: 445, width: 240, height: 150, borderRadius: 14, background: 'rgba(120,130,150,0.45)'}} />}
          <Pic src={PO('l13_1')} x={1000} y={520} h={150} rot={f >= ti + 8 && f < ti + 52 ? osc(f, 0.3, 3) : 0} />
          <Svg>
            <rect x={580} y={710} width={760} height={40} rx={20} fill="#fff" stroke={NAVY} strokeWidth={4} />
            <rect x={tx(8)} y={714} width={tx(17) - tx(8)} height={32} fill={COL.green} opacity={0.85} />
            <path d={`M ${tx(hour)} 700 l -12 -18 h 24 Z`} fill={onDuty ? COL.green : COL.red} stroke={NAVY} strokeWidth={3} />
            <text x={tx(8)} y={790} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={27} fill={NAVY}>08:00</text>
            <text x={tx(17)} y={790} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={27} fill={NAVY}>17:00</text>
          </Svg>
        </Grp>
        {/* ---------- phase D: six tiles */}
        {f >= s9[0] && [0, 1, 2, 3, 4, 5].map((i) => {
          const x = [585, 960, 1335][i % 3], y = [450, 665][Math.floor(i / 3)];
          const p = pop(f, s9[i], 180, 12);
          if (p <= 0.001) return null;
          const t = [['DAC', 'владелец'], ['MAC', 'метка'], ['Role-based', 'роль'], ['Attribute-based', 'признаки'], ['Rule-based', 'правило'], ['Time-based', 'время']][i];
          const b = hop(f, ys + i * 2, 12, 14);
          return (
            <Grp key={i} sc={p} ox={x} oy={y} dy={b}>
              <Box x={x} y={y} w={336} h={180} />
              <div style={{position: 'absolute', left: x - 158, top: y - 52, width: 100, height: 104, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                {i === 0 && <Img src={staticFile(PO('l12_3') + '.png')} style={{height: 84}} />}
                {i === 1 && <Img src={staticFile(L('secret_folder') + '.png')} style={{width: 100}} />}
                {i === 2 && <Img src={staticFile(L('nurse') + '.png')} style={{height: 98}} />}
                {i === 3 && <svg width={90} height={90} viewBox="0 0 70 70">{[0, 1, 2].map((k) => <rect key={k} x={6} y={6 + k * 22} width={58} height={16} rx={7} fill={[COL.yellow, COL.teal, COL.coral][k]} stroke={NAVY} strokeWidth={3} />)}</svg>}
                {i === 4 && <Img src={staticFile(PO('l02_3') + '.png')} style={{height: 82}} />}
                {i === 5 && <Img src={staticFile(PO('l13_1') + '.png')} style={{height: 88}} />}
              </div>
              <div style={{position: 'absolute', left: x - 48, top: y - 46, width: 214, fontFamily: FONT, textAlign: 'left'}}>
                <div style={{fontSize: i === 3 ? 27 : 32, fontWeight: 800, color: NAVY, lineHeight: 1.1, whiteSpace: 'nowrap'}}>{t[0]}</div>
                <div style={{fontSize: 24, fontWeight: 600, color: GR, lineHeight: 1.25}}>{t[1]}</div>
              </div>
            </Grp>
          );
        })}
        <Check f={f} at={ys + 6} x={960} y={318} size={60} />
        <TCs f={f} cards={[
          {a: at0, term: 'ABAC — Attribute-based access control', def: 'Access based on attributes of the user, the resource and the environment, such as time of day.', ru: 'решают признаки: кто, что, при каких условиях', hl: ['attributes']},
          {a: ru, term: 'Rule-based access control', def: 'Security staff set rules that users cannot change — e.g. no access to the payroll file on weekends.', ru: 'правила админа для всех', hl: ['rules']},
          {a: ti, term: 'Time-based access control (TAC)', def: 'Access to network resources based on time and day.', ru: 'доступ только в своё время', hl: ['time and day']},
          {a: s9[0], term: 'Access control models', ru: 'шесть моделей доступа', small: true},
        ]} />
      </>
    );
  },
  bot: (f) => {
    const wo = C('b49.who'), pa = C('b50.pay'), ti = C('b51.time'), s9 = LS('s09'), ys = C('b52.yes');
    return B({
      pose: ps(f, [[0, 'explain'], [wo, 'point'], [pa, 'point'], [ti, 'point'], [s9, 'idle'], [ys, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [s9, 'happy'], [ys, 'proud']]),
      gaze: gz(f, [[0, [980, 650]], [wo, [640, 650]], [pa, [1240, 450]], [ti, [1000, 520]], [s9, STU_EYE()], [ys, [960, 530]]]),
    });
  },
  stu: (f) => {
    const wn = C('b49.when'), pa = C('b50.pay'), ti = C('b51.time'), own = C('s09.own'), ys = C('b52.yes');
    return S({
      pose: ps(f, [[0, 'idle'], [wn, 'think'], [pa, 'idle'], [ti, 'think'], [own, 'hand'], [ys, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [wn, 'think'], [pa, 'surprised'], [ti, 'think'], [own, 'happy']]),
      gaze: gz(f, [[0, [980, 650]], [pa, [960, 680]], [ti, [960, 730]], [own, [960, 530]], [ys, BOT_EYE()]]),
      jump: hop(f, ys, 14, 22),
    });
  },
};

/* =================================================================== 15 ESCALATION: the hidden ladder */
const BLD = {x: 895, h: 480};
const bldGeo = () => {
  const w = wOf(L('building_cut'), BLD.h), x0 = BLD.x - w / 2, y0 = 850 - BLD.h;
  const Y = (t: number) => y0 + t * BLD.h, X = (t: number) => x0 + t * w;
  return {w, x0, y0, X, Y, fl: [Y(0.955), Y(0.73), Y(0.535), Y(0.33)], sx0: X(0.05), sx1: X(0.24)};
};
const escalation: SceneDef = {
  id: 'escalation',
  tint: ['#FBEFF2', '#F0D2DA'],
  Stage: ({f}) => {
    const lo = C('b53.lobby'), la = C('b53.ladder'), pe = C('b53.pe'), ke = C('b54.keys'), ta = C('b54.target'), fe = C('b54.few'), ne = C('b55.need'), ss = C('b55.sso');
    const g = bldGeo();
    const scx = (g.sx0 + g.sx1) / 2;
    const up = soft(f, lo, 130);
    const crack = prog(f, la, 8) * (1 - prog(f, fe + 18, 6));
    const ladder = prog(f, la + 4, 16);
    const snap = prog(f, fe + 6, 14);
    // the small hacker
    const c0 = la + 22;
    const segD = Math.max(5, Math.min(12, (pe - 16 - c0) / 3.5));
    let hx = lerp(960, 820, prog(f, lo + 10, 18)), hy = g.fl[0], hop2 = 0, hop2op = 1;
    if (f >= c0) {
      hx = scx;
      const t = (f - c0) / segD;
      const k = Math.min(3, Math.floor(t));
      const fr = clamp01(t - k);
      const ys = g.fl;
      hy = k >= 3 ? ys[3] : lerp(ys[k], ys[k + 1], prog(fr, 0, 1));
      if (f >= c0 + 3 * segD + 2) hx = lerp(scx, 940, prog(f, c0 + 3 * segD + 2, Math.max(6, segD * 1.2)));
    }
    const passOp = f >= c0 - 6 && f < c0 ? 1 - (f - c0 + 6) / 6 : 1;
    if (f >= fe + 6) { hop2 = (g.fl[0] - g.fl[3]) * snap * snap; hop2op = 1 - prog(f, fe + 14, 8); }
    const keyHeld = f >= pe;
    const keyGlow = Math.max(pulse(f, pe, 1, 14), f >= ke ? 0.5 + 0.5 * Math.sin((f - ke) / 5) : 0) * (f < fe + 6 ? 1 : 0);
    const keyP: P2 = keyHeld ? [hx + 26, (f >= fe + 6 ? g.fl[3] + hop2 : hy) - 44] : [970, g.fl[3] - 26];
    const rings = f >= ta && f < fe + 10 ? 1 : 0;
    const flash = f >= fe + 18 && f < fe + 26 ? 1 - (f - fe - 18) / 8 : 0;
    const rcOut = prog(f, ne, 10);
    return (
      <>
        <ClipBox x0={380} y0={300} x1={1165} y1={852}>
          <Cam0 f={f} k={[[la, 1.1], [fe, 1]]} ox={895} oy={450} d={20}>
            <Pic src={L('building_cut')} x={BLD.x} y={850 + 80 * (1 - up)} h={BLD.h} bottom op={clamp01(up * 1.6)} />
            <Svg>
              {/* crack in the shaft wall at the lobby */}
              {crack > 0 && <path d={`M ${g.sx1} ${g.fl[0] - 6} l -8 -16 l 10 -14 l -9 -18 l 8 -16 l -6 -14`} stroke={NAVY} strokeWidth={7 * crack} fill="none" strokeLinejoin="round" />}
              {/* hidden ladder */}
              {ladder > 0 && (
                <g opacity={1 - snap}>
                  {[scx - 20, scx + 20].map((x, i) => <line key={i} x1={x} y1={g.fl[0]} x2={x + (snap > 0 ? (i ? 30 : -30) * snap : 0)} y2={lerp(g.fl[0], g.Y(0.13), ladder)} stroke="#C98B55" strokeWidth={7} strokeLinecap="round" />)}
                  {Array.from({length: 16}).map((_, k) => {
                    const y = g.fl[0] - 12 - k * 23;
                    return y > lerp(g.fl[0], g.Y(0.13), ladder) && <line key={k} x1={scx - 20} y1={y} x2={scx + 20} y2={y} stroke="#C98B55" strokeWidth={5} />;
                  })}
                </g>
              )}
              {/* target rings around the admin floor */}
              {rings > 0 && [0, 1, 2].map((k) => {
                const q = (((f - ta) / 30 + k / 3) % 1 + 1) % 1;
                return <ellipse key={k} cx={g.X(0.55)} cy={g.Y(0.23)} rx={70 + 140 * q} ry={30 + 60 * q} fill="none" stroke={COL.red} strokeWidth={6 * (1 - q) + 1} opacity={1 - q} />;
              })}
              {flash > 0 && <rect x={g.sx1 - 20} y={g.fl[0] - 90} width={40} height={90} fill="#fff" opacity={flash} />}
            </Svg>
            {/* master key */}
            {f >= lo + 10 && f < fe + 22 && <Pic src={PO('l12_3')} x={keyP[0]} y={keyP[1]} h={46} op={(f < fe + 6 ? 1 : hop2op) * fadeIn(f, lo + 10, 8)} style={{filter: glowF(COL.yellow, keyGlow)}} />}
            {/* the small hacker with Olga's badge */}
            {f >= lo + 6 && hop2op > 0 && (
              <div style={{position: 'absolute', left: 0, top: 0, opacity: (f < c0 ? passOp : fadeIn(f, c0, 6)) * hop2op}}>
                <Pic src={K('hacker')} x={hx} y={(f >= fe + 6 ? g.fl[3] + hop2 : hy) + (f >= c0 && f < c0 + 3 * segD ? osc(f, 0.4, 2) : 0)} h={80} bottom sc={pop(f, lo + 6, 180, 12)} rot={f >= fe + 6 ? 40 * snap : 0} />
                <Svg><rect x={hx - 7} y={(f >= fe + 6 ? g.fl[3] + hop2 : hy) - 44} width={14} height={10} rx={2} fill={COL.yellow} stroke={NAVY} strokeWidth={2} /></Svg>
              </div>
            )}
          </Cam0>
        </ClipBox>
        <Burst f={f} at={pe + 2} x={980} y={g.fl[3] - 40} r={40} />
        {/* right column: escalation and the cure */}
        <Grp op={1 - rcOut}>
          <Chip f={f} a={pe + 4} x={1365} y={380} w={360} en="Privilege escalation" ru="повышение прав" />
          <List f={f} a={fe} x={1365} y={600} w={380} size={26} rows={[['Few admin accounts', 'мало админов'], ['MFA for admins', 'вход с MFA'], ['Log all activity', 'всё в журнал'], ['Disable old accounts', 'ненужные — отключить']]} />
        </Grp>
        {/* right column later: need to know, SSO */}
        {f >= ne && (
          <>
            <Pic src={K('olga')} x={1385} y={850} h={210} bottom sc={pop(f, ne, 170, 12)} />
            {[1300, 1385, 1470].map((x, i) => {
              const y = i === 1 ? 545 : 560;
              return (
                <React.Fragment key={i}>
                  <Grp sc={pop(f, ne + 4 + i * 4, 190, 12)} ox={x} oy={y}><Ic n="folder" x={x} y={y} s={70} /></Grp>
                  {i !== 1 && f >= ne + 16 && <Lock x={x + 20} y={y + 20} s={26} open={0} col={COL.red} sc={pop(f, ne + 16, 200, 12)} />}
                  {i === 1 && f >= ne + 16 && <Svg><TickG x={x + 22} y={y + 20} r={13} sc={pop(f, ne + 16, 200, 12)} /></Svg>}
                </React.Fragment>
              );
            })}
          </>
        )}
        {f >= ss && (
          <>
            {[1300, 1385, 1470].map((x, i) => (
              <React.Fragment key={i}>
                <Grp sc={pop(f, ss + i * 4, 190, 12)} ox={x} oy={330}><Ic n="app" x={x} y={330} s={70} /></Grp>
                {f >= ss + 14 + i * 10 && <Svg><TickG x={x + 24} y={306} r={12} sc={pop(f, ss + 14 + i * 10, 200, 12)} /></Svg>}
              </React.Fragment>
            ))}
            {(() => {
              const k = Math.min(2, Math.max(0, Math.floor((f - ss - 6) / 10)));
              const fr = clamp01((f - ss - 6 - k * 10) / 10);
              const x = f < ss + 6 ? 1385 : lerp([1300, 1385, 1470][k] - (k ? 85 : 0), [1300, 1385, 1470][k], prog(fr, 0, 0.6));
              const y = 440 + hop(f, ss + 6 + k * 10, 10, 30);
              return <Pic src={PO('l14_7')} x={f < ss + 36 ? x : 1385} y={f < ss + 36 ? y : 440} h={70} sc={pop(f, ss + 2, 200, 12)} />;
            })()}
          </>
        )}
        <TCs f={f} cards={[
          {a: pe, term: 'Privilege escalation', def: 'A vulnerability is exploited to give a user or process higher privileges than they should have.', ru: 'повышение прав через дыру', hl: ['higher privileges']},
          {a: ta, term: 'Privileged accounts', def: 'Admin accounts with elevated, unrestricted access — the main target of attackers.', ru: 'админские учётки — главная цель', hl: ['main target']},
          {a: ne, term: 'Need to know', def: 'Access to information only when the job needs it — closely connected to least privilege.', ru: 'видишь только нужное для работы', hl: ['only when the job needs it']},
          {a: ss, term: 'SSO — Single sign-on', def: 'One set of login credentials for many applications.', ru: 'один вход — во все программы', hl: ['One set of login credentials']},
        ]} />
      </>
    );
  },
  bot: (f) => {
    const la = C('b53.ladder'), ke = C('b54.keys'), fe = C('b54.few'), ne = C('b55.need'), ss = C('b55.sso');
    const g = bldGeo();
    return B({
      pose: ps(f, [[0, 'explain'], [la, 'point'], [ke, 'point'], [fe, 'explain'], [ne, 'point'], [ss, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [la, 'worried'], [fe, 'neutral'], [ss, 'happy']]),
      gaze: gz(f, [[0, [895, 600]], [la, [(g.sx0 + g.sx1) / 2, 650]], [ke, [970, 480]], [fe, [1365, 600]], [ne, [1385, 600]], [ss, [1385, 330]]]),
    });
  },
  stu: (f) => {
    const la = C('b53.ladder'), pe = C('b53.pe'), fe = C('b54.few'), ss = C('b55.sso');
    return S({
      pose: ps(f, [[0, 'idle'], [pe, 'panic'], [fe, 'think'], [ss, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [la, 'surprised'], [pe, 'worried'], [fe, 'think'], [ss, 'happy']]),
      gaze: gz(f, [[0, [895, 600]], [la, [720, 650]], [pe, [970, 480]], [fe, [1365, 600]], [ss, [1385, 330]]]),
      jump: hop(f, pe, 12, 26),
    });
  },
};

/* =================================================================== 16 ZERO TRUST: a reader on every door */
const ZT = {cp: 488, doors: [784, 1111, 1438], spots: [628, 948, 1275], dh: 210, wh: 160};
const zerotrust: SceneDef = {
  id: 'zerotrust',
  tint: ['#EEF6F1', '#D2E7DA'],
  Stage: ({f}) => {
    const ol = C('b56.old'), fr = C('b56.free'), ins = C('b56.inside'), zt = C('b57.zt'), dr = C('b57.doors'), ag = C('b57.again'), di = C('s10.dir'), ys = C('b58.yes'), al = C('b58.all');
    const doors = ZT.doors.map((x) => rdGeo(x, 850, ZT.dh));
    // old way: the hacker walks through every door (10 frames per door) from ins
    const oldStep = (i: number) => ins + i * 12;
    const newStep = (i: number) => ys + 6 + i * 12 + (i === 2 ? 10 : 0);
    const openOf = (i: number) => {
      let o = 0;
      const win = (a: number) => (f >= a && f < a + 14 ? Math.sin(((f - a) / 14) * Math.PI) : 0);
      if (f < zt) o = Math.max(o, win(oldStep(i)));
      if (f >= ys) o = Math.max(o, win(newStep(i)));
      return o;
    };
    // walker position: index of spot (0..2), 3 = went through door C
    const spotAt = (steps: (i: number) => number) => {
      let s = 0;
      for (let i = 0; i < 3; i++) if (f >= steps(i) + 7) s = i + 1;
      return s;
    };
    const walker = (src: string, a: number, b: number, steps: ((i: number) => number) | null, w: number) => {
      if (f < a || f >= b) return null;
      const s = steps ? spotAt(steps) : 0;
      let op = fadeIn(f, a, 6) * outF(f, b - 6, 6);
      if (steps) for (let i = 0; i < 3; i++) { const t = f - steps(i); if (t >= 0 && t < 7) op *= 1 - t / 6; else if (t >= 7 && t < 13) op *= (t - 7) / 6; }
      if (s >= 3) return null;
      return <Pic src={src} x={ZT.spots[s]} y={850} h={ZT.wh} bottom op={op} />;
    };
    const readerCol = (i: number) => {
      if (f < zt + 6 + i * 6) return '#59647E';
      if (f >= ag + 6 && f < di && i === 0) return COL.red;
      if (f >= ys) {
        const a = newStep(i);
        if (i === 2 && f >= a - 14 && f < a) return '#4F8BFF';
        if (f >= a - 4 && f < a + 14) return COL.green;
      }
      return '#4F8BFF';
    };
    const scanRing = f >= newStep(2) - 16 && f < newStep(2) - 2;
    const bumpX = f >= ag + 10 ? shake(f, ag + 10, 14, 7) : 0;
    const srvRed = f >= oldStep(2) + 8 && f < zt;
    return (
      <>
        <Svg>
          <rect x={385} y={520} width={1170} height={330} rx={18} fill="#E2F1E8" stroke="rgba(33,41,63,0.12)" strokeWidth={4} opacity={fadeIn(f, ol, 10)} />
        </Svg>
        {f >= ol && <Pic src={PO('l14_3')} x={ZT.cp} y={850} h={128} bottom sc={pop(f, ol, 170, 12)} style={{filter: glowF(COL.green, f >= fr && f < zt ? 0.5 + 0.3 * Math.sin(f / 5) : 0)}} />}
        {f >= ol + 4 && doors.map((g, i) => <Pic key={i} src={L('reader_door')} x={ZT.doors[i]} y={850} h={ZT.dh} bottom sc={pop(f, ol + 4 + i * 4, 170, 12)} />)}
        {doors.map((g, i) => <DoorOpen key={'o' + i} g={g} open={openOf(i)} />)}
        {f >= ol + 4 && (
          <Svg>
            {doors.map((g, i) => {
              const pul = f >= dr ? pulse(f, dr + i * 8, 1, 16) : 0;
              return (
                <g key={i}>
                  <Led x={g.led[0]} y={g.led[1]} r={8} col={readerCol(i)} glow={f >= zt + 6 + i * 6 ? 0.8 : 0} />
                  {pul > 0.02 && <rect x={g.x0 - 6} y={g.y0 - 6} width={g.w + 12} height={ZT.dh + 6} rx={10} fill="none" stroke={COL.teal} strokeWidth={5} strokeDasharray="14 10" opacity={pul} />}
                  {i === 2 && scanRing && <Ring f={f} a={newStep(2) - 16 + ((f - newStep(2) + 16) >= 7 ? 7 : 0)} x={g.led[0]} y={g.led[1]} r0={8} r1={34} d={7} col="#4F8BFF" w={4} />}
                </g>
              );
            })}
          </Svg>
        )}
        {f >= ol + 8 && <Pic src={PO('l13_3')} x={ZT.doors[2]} y={560} h={80} sc={pop(f, ol + 12, 170, 12)} style={{filter: glowF(COL.red, srvRed ? 0.9 : 0)}} />}
        {/* walkers */}
        {walker(K('hacker'), fr, zt, (i) => oldStep(i), 91)}
        {f >= ag && f < di && <div style={{position: 'absolute', left: bumpX, top: 0}}>{walker(K('hacker'), ag, ag + 40, null, 91)}</div>}
        {walker(K('director'), di, 1e9, (i) => newStep(i), 68)}
        <BigText f={f} at={ag + 8} out={ag + 34} x={ZT.spots[0]} y={640} text="✕" size={60} color={COL.red} />
        <Grp op={f < newStep(2) + 30 ? 1 : 1}><Check f={f} at={newStep(2) + 8} x={ZT.spots[2]} y={640} size={50} /></Grp>
        <Chip f={f} a={ol + 10} out={zt} x={900} y={330} w={380} en="inside = trusted" ru="внутри верят всем" />
        {[['Workforce', 'люди'], ['Workloads', 'приложения'], ['Workplace', 'устройства']].map(([en, ru], i) => (
          <Chip key={i} f={f} a={al + i * 6} x={680 + i * 280} y={330} w={250} en={en} ru={ru} />
        ))}
        <TCs f={f} cards={[
          {a: zt, term: 'Zero trust', def: 'Never trust, always verify: every place where an access decision is made is a perimeter.', ru: 'никогда не доверяй, всегда проверяй', hl: ['Never trust, always verify']},
          {a: al, term: 'Zero trust', def: 'All users are monitored constantly, whatever their status or role. Pillars: workforce, workloads, workplace.', ru: 'проверяют всех, даже директора', hl: ['monitored constantly']},
        ]} />
      </>
    );
  },
  bot: (f) => {
    const ins = C('b56.inside'), zt = C('b57.zt'), ag = C('b57.again'), s10 = LS('s10'), ys = C('b58.yes'), al = C('b58.all');
    return B({
      pose: ps(f, [[0, 'explain'], [ins, 'point'], [zt, 'explain'], [ag, 'point'], [s10, 'idle'], [ys, 'point'], [al, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [ins, 'worried'], [zt, 'neutral'], [s10, 'think'], [ys, 'neutral'], [al, 'proud']]),
      gaze: gz(f, [[0, [472, 760]], [ins, [948, 760]], [zt, [1111, 700]], [ag, [784, 720]], [s10, STU_EYE()], [ys, [1438, 720]], [al, [960, 330]]]),
    });
  },
  stu: (f) => {
    const ins = C('b56.inside'), dr = C('b57.doors'), di = C('s10.dir'), al = C('b58.all');
    return S({
      pose: ps(f, [[0, 'idle'], [dr, 'think'], [di, 'hand'], [al, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [ins, 'surprised'], [dr, 'think'], [di, 'surprised'], [al, 'happy']]),
      gaze: gz(f, [[0, [472, 760]], [ins, [1111, 760]], [dr, [1111, 700]], [di, BOT_EYE()], [al, [960, 330]]]),
      jump: hop(f, al, 14, 22),
    });
  },
};

/* =================================================================== 17 MOBILE: a phone in two halves */
const PH = {x: 720, y: 560, w: 300, h: 520};
/** screen-local point -> stage point (screen box starts at +14, +38) */
const phS = (x: number, y: number): P2 => [PH.x - PH.w / 2 + 14 + x, PH.y - PH.h / 2 + 38 + y];
const mobile: SceneDef = {
  id: 'mobile',
  tint: ['#F4F2FB', '#DDD8F2'],
  Stage: ({f}) => {
    const ph = C('b59.phone'), bx = C('b59.box'), co = C('b59.cont'), lo = C('b60.lost'), wi = C('b60.wipe'), ja = C('b61.jail'), ro = C('b61.root'), si = C('b61.side');
    const gu = C('s11.guilty'), ri = C('b62.risk'), lk = C('b62.lock');
    const split = prog(f, bx, 14);
    const lostT = f >= lo && f < ja ? prog(f, lo, 10) : f >= ja ? 1 - prog(f, ja, 10) : 0;
    const sweep = prog(f, wi + 10, 20, (x) => x);
    const workGone = f >= wi + 10 ? prog(f, wi + 14, 12) : 0;
    const workBack = f >= ja ? prog(f, ja, 10) : 0;
    const workOp = Math.max(1 - workGone, workBack);
    const lockScr = prog(f, lk, 10);
    const sideT = prog(f, si + 14, 22, (x) => x);
    const sideIn = f >= si + 36;
    const icons: {k: string; from: P2; to: P2; work: boolean}[] = [
      {k: 'cat', from: [204, 120], to: [68, 150], work: false},
      {k: 'mail', from: [68, 120], to: [204, 150], work: true},
      {k: 'game', from: [204, 270], to: [68, 300], work: false},
      {k: 'doc', from: [68, 270], to: [204, 300], work: true},
    ];
    const phOp = fadeIn(f, ph, 6);
    return (
      <>
        {/* the phone */}
        <Grp sc={pop(f, ph, 170, 12)} op={phOp} ox={PH.x} oy={PH.y} dy={25 * lostT} rot={10 * lostT}>
          <Phone x={PH.x} y={PH.y} w={PH.w} h={PH.h} screen="#F4F7FD">
            {split > 0 && <div style={{position: 'absolute', left: 135, top: 20, width: 0, height: 404 * split, borderLeft: `4px dashed ${NAVY}`, opacity: 0.5 * (1 - lockScr)}} />}
            {split > 0.6 && (
              <div style={{position: 'absolute', left: 144, top: 52, width: 118, height: 330, border: `5px solid ${COL.purple}`, borderRadius: 18, background: `rgba(148,117,235,${0.12 * clamp01((split - 0.6) * 2.5)})`, opacity: (1 - lockScr) * clamp01((split - 0.6) * 2.5) * Math.max(1 - workGone, workBack)}}>
                {[0, 1, 2, 3, 4, 5].map((k) => <div key={k} style={{position: 'absolute', left: 10, top: 28 + k * 50, width: 96 - (k % 3) * 18, height: 5, borderRadius: 3, background: COL.purple, opacity: 0.25 + 0.2 * Math.sin(f / 4 + k)}} />)}
              </div>
            )}
            {icons.map((ic, i) => {
              const [x, y] = [lerp(ic.from[0], ic.to[0], split), lerp(ic.from[1], ic.to[1], split)];
              const op = (ic.work ? workOp : 1) * (1 - lockScr);
              if (op <= 0.01) return null;
              return (
                <div key={i} style={{position: 'absolute', left: x - 42, top: y - 42, width: 84, height: 84, opacity: op}}>
                  {ic.k === 'cat' && (
                    <svg width={84} height={84} viewBox="0 0 84 84">
                      <rect x={4} y={4} width={76} height={76} rx={14} fill="#FFE7B3" stroke={NAVY} strokeWidth={4} />
                      <path d="M 24 62 V 38 L 20 22 L 32 32 H 52 L 64 22 L 60 38 V 62 Z" fill="#F2A65A" stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
                      <circle cx={35} cy={44} r={3} fill={NAVY} /><circle cx={49} cy={44} r={3} fill={NAVY} />
                      <path d="M 38 52 Q 42 56 46 52" stroke={NAVY} strokeWidth={3} fill="none" />
                    </svg>
                  )}
                  {ic.k === 'mail' && <svg width={84} height={84} viewBox="0 0 100 100" style={{overflow: 'visible'}}><rect x={6} y={6} width={88} height={88} rx={18} fill="#DCEBFF" stroke={NAVY} strokeWidth={4.5} /><g transform="translate(14 16) scale(0.72)"><rect x={6} y={20} width={88} height={60} rx={7} fill="#fff" stroke={NAVY} strokeWidth={5} /><path d="M8 25 L50 56 L92 25" fill="none" stroke={NAVY} strokeWidth={5} /></g></svg>}
                  {ic.k === 'game' && (
                    <svg width={84} height={84} viewBox="0 0 84 84">
                      <rect x={4} y={4} width={76} height={76} rx={14} fill={COL.teal} stroke={NAVY} strokeWidth={4} />
                      <rect x={16} y={30} width={52} height={28} rx={14} fill="#fff" stroke={NAVY} strokeWidth={3.5} />
                      <path d="M 28 38 V 50 M 22 44 H 34" stroke={NAVY} strokeWidth={4} strokeLinecap="round" />
                      <circle cx={52} cy={41} r={3.5} fill={COL.red} /><circle cx={58} cy={48} r={3.5} fill={COL.yellow} />
                    </svg>
                  )}
                  {ic.k === 'doc' && <svg width={84} height={84} viewBox="0 0 84 84"><rect x={4} y={4} width={76} height={76} rx={14} fill="#FFF3C4" stroke={NAVY} strokeWidth={4} /><path d="M 24 16 H 50 L 62 28 V 68 H 24 Z" fill="#fff" stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />{[36, 46, 56].map((y) => <rect key={y} x={30} y={y} width={26} height={4} rx={2} fill="#C2CCDC" />)}</svg>}
                </div>
              );
            })}
            {/* sideloaded app inside the phone */}
            {sideIn && f < lk && (
              <div style={{position: 'absolute', left: 168, top: 372, width: 70, height: 70, filter: glowF(COL.red, f >= gu ? 0.5 + 0.5 * Math.sin((f - gu) / 3) : 0)}}>
                <svg width={70} height={70} viewBox="0 0 100 100" style={{overflow: 'visible'}}>{f >= gu && Math.floor((f - gu) / 6) % 2 === 0 ? <rect x={6} y={6} width={88} height={88} rx={20} fill={COL.red} stroke={NAVY} strokeWidth={5} /> : <rect x={6} y={6} width={88} height={88} rx={20} fill={COL.blue} stroke={NAVY} strokeWidth={5} />}<rect x={30} y={30} width={40} height={40} rx={8} fill="#fff" /></svg>
              </div>
            )}
            {/* lock screen */}
            {lockScr > 0 && (
              <div style={{position: 'absolute', inset: 0, background: '#2C3550', opacity: lockScr, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                <div style={{marginTop: 50, position: 'relative', width: 70, height: 70}}><Lock x={35} y={35} s={70} open={0} /></div>
                <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 46px)', gap: 12, marginTop: 34}}>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <div key={n} style={{width: 46, height: 46, borderRadius: 23, border: '3px solid #DCE6F7', color: '#DCE6F7', fontFamily: FONT, fontWeight: 800, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n}</div>)}
                </div>
              </div>
            )}
          </Phone>
          {split > 0.8 && lockScr < 1 && <Lock {...(() => { const [x, y] = phS(203, 52); return {x, y}; })()} s={50} open={0} col={COL.purple} op={(1 - lockScr) * Math.max(1 - workGone, workBack)} sc={pop(f, bx + 12, 200, 12)} />}
        </Grp>
        <Chip f={f} a={co} out={lo} x={1240} y={380} w={400} en="Containerization" ru="рабочее под замком" />
        <BigText f={f} at={lo + 6} out={ja} x={720} y={262} text="?" size={60} />
        {/* Max wipes the work half from afar */}
        {f >= wi && f < ja + 10 && (
          <Grp op={outF(f, ja, 10)}>
            <Pic src={K('max')} x={1300} y={850} h={230} bottom sc={pop(f, wi, 170, 12)} />
            {[0, 1, 2].map((k) => {
              const q = (((f - wi) / 24 + k / 3) % 1 + 1) % 1;
              return <Wifi key={k} x={lerp(1200, 930, q)} y={600} s={22} rot={-90} op={Math.sin(q * Math.PI)} col={COL.blue} />;
            })}
            {f >= wi + 10 && sweep < 1 && <Pic src={PO('l04_4')} x={lerp(phS(150, 0)[0], phS(270, 0)[0], sweep)} y={lerp(phS(0, 120)[1], phS(0, 330)[1], sweep)} h={150} rot={-30 + 60 * Math.sin(sweep * Math.PI * 3)} />}
          </Grp>
        )}
        {/* jailbreak and root */}
        {f >= ja && (
          <Grp op={outF(f, si, 10)}>
            <Pic src={L('phone_jail')} x={1240 + shake(f, ja + 8, 20, 6)} y={610} h={260} sc={pop(f, ja, 170, 12)} />
            <Svg>{[0, 1, 2].map((k) => <Spark key={k} x={1110 + k * 130} y={500 + (k % 2) * 40} r={12 * pulse(f, ja + 8 + k * 5, 2, 12)} />)}</Svg>
            <Chip f={f} a={ja + 6} x={1160} y={800} w={190} en="Apple" ru="jailbreak" />
            <Chip f={f} a={ro} x={1370} y={800} w={190} en="Android" ru="root" />
          </Grp>
        )}
        {/* sideloading: an app sneaks past the store */}
        {f >= si && (
          <Grp op={outF(f, lk, 10)}>
            <Svg>
              <g transform={`translate(1440 330) scale(${pop(f, si + 4, 180, 12)})`}>
                <rect x={-75} y={-20} width={150} height={75} rx={8} fill="#fff" stroke={NAVY} strokeWidth={4} />
                <path d="M -82 -20 L -70 -52 H 70 L 82 -20 Z" fill={COL.blue} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
                {[-56, -28, 0, 28, 56].map((x, i) => <path key={i} d={`M ${x - 14} -20 Q ${x} -6 ${x + 14} -20`} fill={i % 2 ? '#fff' : COL.blue} stroke={NAVY} strokeWidth={3} />)}
                <TickG x={0} y={20} r={16} />
              </g>
              {f >= si + 10 && <path d={qPath(1460, 470, 1180, 640, 874, 520, prog(f, si + 10, 14), 40)} stroke={COL.red} strokeWidth={5} strokeDasharray="12 9" fill="none" />}
            </Svg>
            <Grp sc={pop(f, si + 6, 190, 12)} ox={1460} oy={470}><Ic n="box" x={1460} y={470} s={70} /></Grp>
            {f >= si + 14 && !sideIn && (() => { const [x, y] = bq([1460, 470], [1180, 640], [874, 520], sideT); return <Ic n="app" x={x} y={y} s={50} />; })()}
            {f >= ri && <Svg><g transform={`translate(930 330) scale(${pop(f, ri, 200, 12)})`}><path d="M 0 -32 L 34 28 H -34 Z" fill={COL.red} stroke={NAVY} strokeWidth={5} strokeLinejoin="round" /><rect x={-4} y={-12} width={8} height={22} rx={3} fill="#fff" /><circle cx={0} cy={18} r={4.5} fill="#fff" /></g></Svg>}
          </Grp>
        )}
        <List f={f} a={lk + 4} x={1240} y={560} w={420} rows={[['Screen lock', 'блокировка экрана'], ['Full device encryption', 'шифрование всего'], ['Biometrics', 'отпечаток, лицо'], ['Remote wipe', 'стереть издалека']]} />
        <TCs f={f} cards={[
          {a: co, term: 'Containerization (storage segmentation)', def: 'An authenticated, encrypted area that separates company data from personal data.', ru: 'рабочее — в отдельном запертом отсеке', hl: ['authenticated, encrypted area']},
          {a: wi, term: 'Remote wipe', def: 'Deletes the device’s data remotely if it is lost or stolen.', ru: 'стереть данные издалека', hl: ['remotely']},
          {a: ja, term: 'Jailbreaking · Rooting · Sideloading', def: 'Ways of bypassing the device’s limits; sideloading installs unapproved apps.', ru: 'снять ограничения телефона; программы мимо магазина', hl: ['bypassing the device’s limits', 'unapproved apps']},
          {a: lk, term: 'Mobile safeguards', def: 'Screen lock, biometrics, remote wiping, full device encryption.', ru: 'блокировка, отпечаток, стирание, шифрование', hl: ['full device encryption']},
        ]} />
      </>
    );
  },
  bot: (f) => {
    const bx = C('b59.box'), wi = C('b60.wipe'), ja = C('b61.jail'), s11 = LS('s11'), lk = C('b62.lock');
    return B({
      pose: ps(f, [[0, 'explain'], [bx, 'point'], [wi, 'point'], [ja, 'point'], [s11, 'idle'], [lk, 'explain']]),
      emo: em(f, [[0, 'neutral'], [s11, 'worried'], [lk, 'happy']]),
      gaze: gz(f, [[0, [720, 560]], [bx, [790, 500]], [wi, [1300, 700]], [ja, [1240, 610]], [s11, STU_EYE()], [lk, [720, 560]]]),
    });
  },
  stu: (f) => {
    const co = C('b59.cont'), lo = C('b60.lost'), gu = C('s11.guilty'), lk = C('b62.lock');
    return S({
      pose: ps(f, [[0, 'idle'], [co, 'think'], [lo, 'idle'], [gu, 'shrug'], [lk, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [co, 'think'], [lo, 'surprised'], [gu, 'worried'], [lk, 'happy']]),
      gaze: gz(f, [[0, [720, 560]], [lo, [720, 600]], [gu, BOT_EYE()], [lk, [1240, 560]]]),
      jump: hop(f, lk + 6, 14, 18),
    });
  },
};

/* =================================================================== 18 RECAP: four cards and the border */
const RC: [number, number][] = [[690, 400], [1250, 400], [690, 700], [1250, 700]];
const recap: SceneDef = {
  id: 'recap',
  tint: ['#EEF1FB', '#D9DFF5'],
  Stage: ({f}) => {
    const r = [C('b63.r1'), C('b63.r2'), C('b63.r3'), C('b63.r4')], got = C('s12.got'), nx = C('b64.next'), acl = C('b64.acl');
    const out = prog(f, nx, 16);
    const cur = r.reduce((k, a, i) => (f >= a ? i : k), -1);
    const texts: [string, string, string][] = [
      ['Physical · Logical ·', 'Administrative', 'потрогать · компьютер · правила'],
      ['Telnet 23 → SSH 22', '', 'открыто → шифрует'],
      ['AAA: who · what ·', 'what you did', 'кто ты · что можно · что сделал'],
      ['Zero trust:', 'check at every door', 'проверяй у каждой двери'],
    ];
    return (
      <>
        <Grp op={1 - out} dy={60 * out}>
          {RC.map(([x, y], i) => {
            if (f < r[i]) return null;
            const flip = prog(f, r[i], 12);
            const b = hop(f, got + i * 3, 12, 16);
            const glow = i === cur && f < got ? 1 : 0;
            return (
              <div key={i} style={{position: 'absolute', left: 0, top: b, width: 1920, height: 1080, transform: `perspective(1400px) rotateY(${90 * (1 - flip)}deg)`, transformOrigin: `${x}px ${y}px`}}>
                <Box x={x} y={y} w={540} h={270} style={{boxShadow: `0 0 0 ${8 * glow}px ${COL.yellow}AA, 0 6px 0 rgba(33,41,63,0.10)`}} />
                <svg width={44} height={44} style={{position: 'absolute', left: x - 270 - 12, top: y - 135 - 12, overflow: 'visible'}}>
                  <circle cx={22} cy={22} r={20} fill={COL.yellow} stroke={NAVY} strokeWidth={4} />
                  <text x={22} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill={NAVY}>{i + 1}</text>
                </svg>
                {i === 0 && <><Pic src={L('museum_guard')} x={x - 205} y={y + 110} h={170} bottom /><Pic src={L('fence')} x={x - 120} y={y + 110} h={80} bottom /></>}
                {i === 1 && <><Pic src={L('glass_bottle')} x={x - 165} y={y - 50} w={150} /><Pic src={L('steel_capsule')} x={x - 165} y={y + 60} w={150} /></>}
                {i === 2 && <><Ic n="idcard" x={x - 200} y={y - 40} s={90} /><Pic src={PO('l02_9')} x={x - 150} y={y + 60} h={80} /></>}
                {i === 3 && <Pic src={L('reader_door')} x={x - 165} y={y + 110} h={180} bottom />}
                <div style={{position: 'absolute', left: x - 50, top: y - 80, width: 300, fontFamily: FONT, textAlign: 'left'}}>
                  <div style={{fontSize: 28, fontWeight: 800, color: NAVY, lineHeight: 1.15}}>{texts[i][0]}</div>
                  {texts[i][1] && <div style={{fontSize: 28, fontWeight: 800, color: NAVY, lineHeight: 1.15}}>{texts[i][1]}</div>}
                  <div style={{fontSize: 22, fontWeight: 600, color: GR, lineHeight: 1.25, marginTop: 8}}>{texts[i][2]}</div>
                </div>
              </div>
            );
          })}
        </Grp>
        {/* lead-out: the border of the network */}
        {f >= nx && (
          <>
            <Svg>
              <line x1={1100} y1={300} x2={1100} y2={300 + 540 * prog(f, nx + 6, 16)} stroke={NAVY} strokeWidth={6} strokeDasharray="18 14" opacity={0.55} />
            </Svg>
            <Pic src={PO('l02_2')} x={700} y={840} h={330} bottom sc={pop(f, nx + 4, 170, 12)} />
            <Grp sc={pop(f, nx + 10, 180, 12)} ox={1100} oy={560}><Ic n="router" x={1100} y={560} s={240} /></Grp>
            {f >= acl && [0, 1, 2, 3].map((k) => {
              const a = acl + k * 8;
              if (f < a) return null;
              const x = lerp(1535, 1266 + k * 66, prog(f, a, 18));
              return <Packet key={k} x={x} y={560 + osc(f, 1.2, 3, k)} s={1.2} bad={k === 2} />;
            })}
            <BigText f={f} at={acl + 20} x={1340} y={400} text="?" size={80} />
          </>
        )}
        <TC f={f} a={r[0]} out={nx} term="Remember" ru="запомни главное" small />
      </>
    );
  },
  bot: (f) => {
    const r = [C('b63.r1'), C('b63.r2'), C('b63.r3'), C('b63.r4')], s12 = LS('s12'), nx = C('b64.next'), acl = C('b64.acl');
    return B({
      pose: ps(f, [[0, 'explain'], [r[0] + 4, 'point'], [r[1] - 2, 'explain'], [r[1] + 4, 'point'], [r[2] - 2, 'explain'], [r[2] + 4, 'point'], [r[3] - 2, 'explain'], [r[3] + 4, 'point'], [s12, 'idle'], [nx, 'wave'], [acl, 'point']]),
      emo: em(f, [[0, 'neutral'], [s12, 'happy'], [acl, 'neutral']]),
      gaze: gz(f, [[0, RC[0]], [r[1], RC[1]], [r[2], RC[2]], [r[3], RC[3]], [s12, STU_EYE()], [acl, [1100, 560]]]),
    });
  },
  stu: (f) => {
    const got = C('s12.got'), nx = C('b64.next'), acl = C('b64.acl');
    return S({
      pose: ps(f, [[0, 'think'], [got, 'thumb'], [nx, 'idle']]),
      emo: em(f, [[0, 'think'], [got, 'happy'], [acl, 'surprised']]),
      gaze: gz(f, [[0, [960, 550]], [got, BOT_EYE()], [nx, [1100, 560]]]),
      jump: hop(f, got, 16, 40),
    });
  },
};

export const LP08: LectureDef = {
  id: 'lp08',
  num: 8,
  title: 'System Defense and Access Control',
  titleRu: 'Защита систем и контроль доступа',
  tl: TLJ,
  dir: 'lp08',
  man: {},
  scenes: [link, controls, biometrics, ports, secure, dhcp, vlan, scada, honeypot, aaa, mfa, central, models, rules, escalation, zerotrust, mobile, recap],
};
