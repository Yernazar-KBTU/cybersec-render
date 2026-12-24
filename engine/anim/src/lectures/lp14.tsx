/* Part 14 of the main video: Forensics and Incident Response (the LAST part). 9 scenes, one big metaphor each. */
import React from 'react';
import {Img, staticFile} from 'remotion';
import SIZES from '../data/img_sizes.json';
import TLJ from '../data/lp14_timeline.json';
import {C, COL, LE, LS, NAVY, at, clamp01, fadeIn, lerp, osc, pop, prog, rnd, scene, soft} from '../lib/anim';
import {BigText, Burst, Check, FONT, HL, HText} from '../lib/ui';
import {Gauge, Ic, Packet, VS, shake} from '../lib/kit';
import {Emo} from '../lib/Char';
import {B, BOT_EYE, LectureDef, S, STU_EYE, SceneDef} from '../scenes/common';

/* ------------------------------------------------------------------ small helpers */
type P2 = [number, number];
const SZ = SIZES as unknown as Record<string, [number, number]>;
const GR = '#66728C';
const STEEL = '#AEB8CB';
const ORANGE = '#FF9A3D';
const ar = (src: string) => (SZ[src] ? SZ[src][0] / SZ[src][1] : 1);
const wOf = (src: string, h: number) => h * ar(src);
const L = (n: string) => 'lp14/' + n;
const L1 = (n: string) => 'lp01/' + n;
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
/** gravity drop: y offset (negative = above) of an object falling h px and landing at a + d */
const dropY = (f: number, a: number, h = 110, d = 10) => (f < a ? -h : f < a + d ? -h * (1 - ((f - a) / d) ** 2) : 0);
/** landing squash [sx, sy] that starts at frame a */
const squash = (f: number, a: number, d = 10, k = 0.16): P2 => {
  if (f < a || f >= a + d) return [1, 1];
  const t = (f - a) / d, s = Math.sin(t * Math.PI) * k * (1 - t * 0.5);
  return [1 + s, 1 - s];
};
const S0 = (id: string) => scene(id).startF;

/** picture by path with non-uniform scale (squash) */
function P({src, x, y, h, rot = 0, sc = 1, sx = 1, sy = 1, op = 1, flip = false, bottom = false, filter, origin}: {src: string; x: number; y: number; h: number; rot?: number; sc?: number; sx?: number; sy?: number; op?: number; flip?: boolean; bottom?: boolean; filter?: string; origin?: string}) {
  const w = wOf(src, h);
  if (op <= 0.001 || sc <= 0.001) return null;
  return <Img src={staticFile(src + '.png')} style={{position: 'absolute', left: x - w / 2, top: bottom ? y - h : y - h / 2, width: w, height: h, opacity: Math.min(1, op), transformOrigin: origin ?? (bottom ? '50% 100%' : '50% 50%'), transform: `rotate(${rot}deg) scale(${sc * sx * (flip ? -1 : 1)}, ${sc * sy})`, filter}} />;
}
const Svg: React.FC<{op?: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({op = 1, children, style}) =>
  op <= 0 ? null : <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: Math.min(1, op), ...style}}>{children}</svg>;
/** full-stage group: transform around (ox, oy) */
const Grp: React.FC<{sc?: number; op?: number; ox?: number; oy?: number; rot?: number; dx?: number; dy?: number; filter?: string; children?: React.ReactNode}> = ({sc = 1, op = 1, ox = 960, oy = 540, rot = 0, dx = 0, dy = 0, filter, children}) =>
  op <= 0.001 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: Math.min(1, op), transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${sc})`, transformOrigin: `${ox}px ${oy}px`, filter}}>{children}</div>
  );

/** label chip centred at (x, y): EN bold over a small RU line */
function Chip({f, a, out, x, y, en, ru, num, g = 0, gc = COL.yellow, w, size = 27, bg = '#fff', icon, lines}: {f: number; a: number; out?: number; x: number; y: number; en: string; ru?: string; num?: number | string; g?: number; gc?: string; w?: number; size?: number; bg?: string; icon?: React.ReactNode; lines?: string[]}) {
  if (f < a) return null;
  const p = pop(f, a, 180, 13);
  const op = out !== undefined ? outF(f, out) : 1;
  if (op <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p * (1 + 0.06 * g)})`, opacity: op * clamp01(p * 2), fontFamily: FONT, whiteSpace: 'nowrap'}}>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, width: w, boxSizing: 'border-box', background: bg, border: `3px solid ${NAVY}`, borderRadius: 16, padding: num !== undefined ? '4px 18px 6px 9px' : '4px 18px 6px', boxShadow: `0 0 0 ${7 * g}px ${gc}99, 0 5px 0 rgba(33,41,63,0.10)`}}>
        {num !== undefined && <div style={{width: 34, height: 34, borderRadius: 17, background: NAVY, color: '#fff', fontWeight: 900, fontSize: 21, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}>{num}</div>}
        {icon && <div style={{width: 46, height: 38, position: 'relative', flex: 'none'}}>{icon}</div>}
        <div style={{textAlign: num !== undefined ? 'left' : 'center'}}>
          {(lines ?? [en]).map((t, i) => <div key={i} style={{fontSize: size, fontWeight: 800, color: NAVY, lineHeight: 1.08}}>{t}</div>)}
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
/** 4-point sparkle */
const Spark: React.FC<{x: number; y: number; s: number; op?: number; col?: string}> = ({x, y, s, op = 1, col = '#fff'}) =>
  op <= 0 || s <= 0.5 ? null : <path d={`M ${x} ${y - s} Q ${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y} Q ${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s} Q ${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y} Q ${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s} Z`} fill={col} stroke={NAVY} strokeWidth={2.5} opacity={op} />;

/** desktop monitor: screen w×h centred at (x, y), stand below */
function Mon({x, y, w, h, scr = '#CFE3FF', op = 1, sc = 1, rot = 0, stand = 18, children}: {x: number; y: number; w: number; h: number; scr?: string; op?: number; sc?: number; rot?: number; stand?: number; children?: React.ReactNode}) {
  if (op <= 0 || sc <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h + stand + 12, opacity: Math.min(1, op), transform: `rotate(${rot}deg) scale(${sc})`, transformOrigin: '50% 100%'}}>
      <div style={{position: 'absolute', left: w / 2 - w * 0.08, top: h - 6, width: w * 0.16, height: stand + 8, background: '#9AA6C2', border: `4px solid ${NAVY}`, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: w / 2 - w * 0.22, top: h + stand - 2, width: w * 0.44, height: 14, background: '#9AA6C2', border: `4px solid ${NAVY}`, borderRadius: 7, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, background: '#3B4766', border: `5px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', boxShadow: '0 6px 0 rgba(33,41,63,0.12)'}}>
        <div style={{position: 'absolute', left: 6, top: 6, right: 6, bottom: 6, background: scr, borderRadius: 7, overflow: 'hidden'}}>{children}</div>
        <div style={{position: 'absolute', left: 12, top: 11, width: '28%', height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.5)'}} />
      </div>
    </div>
  );
}

/** document sheet; lock = small padlock badge (0..1) */
function Doc({x, y, w = 44, h = 56, op = 1, sc = 1, rot = 0, bg = '#fff', lock = 0}: {x: number; y: number; w?: number; h?: number; op?: number; sc?: number; rot?: number; bg?: string; lock?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  const c = Math.round(w * 0.26);
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: x - w / 2, top: y - h / 2, overflow: 'visible', opacity: Math.min(1, op), transform: `rotate(${rot}deg) scale(${sc})`}}>
      <path d={`M3 3 H${w - c} L${w - 3} ${c} V${h - 3} H3 Z`} fill={bg} stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
      <path d={`M${w - c} 3 V${c} H${w - 3}`} fill="#DDE3EE" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
      {[0.36, 0.52, 0.68].map((t, i) => <rect key={i} x={w * 0.17} y={h * t} width={w * (i % 2 ? 0.5 : 0.64)} height={Math.max(3, h * 0.06)} rx={2} fill="#C2CCDC" />)}
      {lock > 0 && (
        <g transform={`translate(${w * 0.72} ${h * 0.8}) scale(${lock})`}>
          <path d="M-6 -5 V-10 A6 6 0 0 1 6 -10 V-5" fill="none" stroke={NAVY} strokeWidth={3} />
          <rect x={-10} y={-6} width={20} height={16} rx={4} fill={COL.yellow} stroke={NAVY} strokeWidth={3} />
        </g>
      )}
    </svg>
  );
}

/** the hacker's trace: a small red sneaker footprint (svg group), centre (x, y) */
function FootP({x, y, w = 24, h = 38, rot = 0, col = COL.red, op = 1, sc = 1, glow = 0}: {x: number; y: number; w?: number; h?: number; rot?: number; col?: string; op?: number; sc?: number; glow?: number}) {
  if (op <= 0.001 || sc <= 0.001) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={Math.min(1, op)} style={{filter: glowF(COL.red, glow)}}>
      <path d={`M ${-w * 0.42} ${-h * 0.12} C ${-w * 0.52} ${-h * 0.5}, ${w * 0.52} ${-h * 0.58}, ${w * 0.45} ${-h * 0.1} C ${w * 0.4} ${h * 0.08}, ${w * 0.24} ${h * 0.12}, ${w * 0.1} ${h * 0.11} L ${-w * 0.2} ${h * 0.11} C ${-w * 0.34} ${h * 0.1}, ${-w * 0.4} ${h * 0.02}, ${-w * 0.42} ${-h * 0.12} Z`} fill={col} stroke={NAVY} strokeWidth={2.5} />
      <ellipse cx={0} cy={h * 0.33} rx={w * 0.3} ry={h * 0.16} fill={col} stroke={NAVY} strokeWidth={2.5} />
    </g>
  );
}
/** square token card with a red footprint, centre (x, y) */
function Token({x, y, s = 60, sc = 1, op = 1, rot = 0, glow = 0}: {x: number; y: number; s?: number; sc?: number; op?: number; rot?: number; glow?: number}) {
  if (op <= 0.001 || sc <= 0.001) return null;
  return (
    <svg width={s} height={s} style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', opacity: Math.min(1, op), transform: `rotate(${rot}deg) scale(${sc})`, filter: glowF(COL.red, glow)}}>
      <rect x={2} y={2} width={s - 4} height={s - 4} rx={10} fill="#fff" stroke={NAVY} strokeWidth={4} />
      <FootP x={s / 2} y={s / 2 + 1} w={s * 0.42} h={s * 0.66} rot={12} />
    </svg>
  );
}

/** puzzle piece outline: edges [top, right, bottom, left]: 0 flat, 1 knob out, -1 hole */
const piecePath = (x: number, y: number, s: number, ed: [number, number, number, number]) => {
  const r = s * 0.13;
  const Pt: P2[] = [[x, y], [x + s, y], [x + s, y + s], [x, y + s]];
  let d = `M ${x} ${y}`;
  for (let i = 0; i < 4; i++) {
    const [x1, y1] = Pt[i], [x2, y2] = Pt[(i + 1) % 4], k = ed[i];
    if (k) {
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, ux = (x2 - x1) / s, uy = (y2 - y1) / s;
      d += ` L ${mx - ux * r * 0.8} ${my - uy * r * 0.8} A ${r} ${r} 0 1 ${k > 0 ? 1 : 0} ${mx + ux * r * 0.8} ${my + uy * r * 0.8}`;
    }
    d += ` L ${x2} ${y2}`;
  }
  return d + ' Z';
};

/** hard disk drawing, centre (x, y) */
function Hdd({x, y, w = 120, h = 86, op = 1, sc = 1, rot = 0, glow = 0, gc = COL.yellow}: {x: number; y: number; w?: number; h?: number; op?: number; sc?: number; rot?: number; glow?: number; gc?: string}) {
  if (op <= 0.001 || sc <= 0.001) return null;
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: x - w / 2, top: y - h / 2, overflow: 'visible', opacity: Math.min(1, op), transform: `rotate(${rot}deg) scale(${sc})`, filter: glowF(gc, glow)}}>
      <rect x={2} y={2} width={w - 4} height={h - 4} rx={10} fill="#C9D1DF" stroke={NAVY} strokeWidth={4} />
      <rect x={8} y={7} width={w - 16} height={5} rx={2.5} fill="rgba(255,255,255,0.6)" />
      <circle cx={w * 0.42} cy={h / 2 + 2} r={h * 0.34} fill="#EEF2F8" stroke={NAVY} strokeWidth={3} />
      <circle cx={w * 0.42} cy={h / 2 + 2} r={h * 0.08} fill="#9AA6C2" stroke={NAVY} strokeWidth={2.5} />
      <path d={`M ${w * 0.86} ${h * 0.22} L ${w * 0.52} ${h * 0.64}`} stroke={NAVY} strokeWidth={7} strokeLinecap="round" />
      <path d={`M ${w * 0.86} ${h * 0.22} L ${w * 0.52} ${h * 0.64}`} stroke="#9AA6C2" strokeWidth={3} strokeLinecap="round" />
      {[[0.09, 0.14], [0.91, 0.86], [0.09, 0.86]].map(([a, b], i) => <circle key={i} cx={w * a} cy={h * b} r={3.5} fill="#7D89A6" stroke={NAVY} strokeWidth={1.5} />)}
    </svg>
  );
}

/* =================================================================== 1 VOLATILE: don't pull the plug; what melts first */
function RamStick({x, y, w = 250, h = 70, dark = 0}: {x: number; y: number; w?: number; h?: number; dark?: number}) {
  const n = 8, cw = w * 0.085, gap = (w - 20 - n * cw) / (n - 1);
  const pcb = dark > 0.5 ? '#235640' : '#2FA36B';
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={6} fill={pcb} stroke={NAVY} strokeWidth={4} />
      <rect x={x + 7} y={y + 5} width={w - 14} height={4} rx={2} fill="rgba(255,255,255,0.35)" />
      {Array.from({length: n}, (_, i) => <rect key={i} x={x + 10 + i * (cw + gap)} y={y + 12} width={cw} height={h * 0.5} rx={3} fill={dark > 0.5 ? '#11141B' : '#2B3142'} stroke={NAVY} strokeWidth={2.5} />)}
      {Array.from({length: n}, (_, i) => <circle key={'l' + i} cx={x + 10 + i * (cw + gap) + cw / 2} cy={y + 18} r={2.2} fill={dark > 0.5 ? '#2B3142' : '#7CF0B4'} />)}
      {Array.from({length: 16}, (_, i) => <rect key={'p' + i} x={x + 10 + i * ((w - 20) / 16)} y={y + h - 12} width={(w - 20) / 16 - 4} height={8} fill={COL.yellow} stroke={NAVY} strokeWidth={1.5} />)}
      <rect x={x + w * 0.46} y={y + h - 13} width={9} height={13} fill={pcb} stroke={NAVY} strokeWidth={2} />
    </g>
  );
}
function Tower({x, y, w = 110, h = 190, led}: {x: number; y: number; w?: number; h?: number; led: string}) {
  return (
    <g>
      <rect x={x + 7} y={y + 9} width={w} height={h} rx={12} fill="rgba(33,41,63,0.10)" />
      <rect x={x} y={y} width={w} height={h} rx={12} fill="#E3E8F1" stroke={NAVY} strokeWidth={4} />
      <rect x={x + 6} y={y + 6} width={7} height={h - 12} rx={3.5} fill="rgba(255,255,255,0.75)" />
      <rect x={x + 18} y={y + 52} width={w - 34} height={15} rx={4} fill="#C3CCDD" stroke={NAVY} strokeWidth={3} />
      <rect x={x + 18} y={y + 75} width={w - 34} height={15} rx={4} fill="#C3CCDD" stroke={NAVY} strokeWidth={3} />
      {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={x + 26} y1={y + 112 + i * 13} x2={x + w - 24} y2={y + 112 + i * 13} stroke="#9AA6C2" strokeWidth={4} strokeLinecap="round" />)}
      <circle cx={x + w / 2} cy={y + 30} r={8} fill={led} stroke={NAVY} strokeWidth={3} />
    </g>
  );
}
function StopSign({x, y, s = 150}: {x: number; y: number; s?: number}) {
  const R = s / 2 / Math.cos(Math.PI / 8);
  const pts = (r: number) => Array.from({length: 8}, (_, i) => { const a = Math.PI / 8 + (i * Math.PI) / 4; return `${x + r * Math.cos(a)},${y + r * Math.sin(a)}`; }).join(' ');
  return (
    <g>
      <polygon points={pts(R + 3)} fill={NAVY} />
      <polygon points={pts(R - 2)} fill="#fff" />
      <polygon points={pts(R - 9)} fill="#E5484D" />
      <text x={x} y={y + s * 0.095} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={s * 0.27} fill="#fff" letterSpacing={1}>STOP</text>
    </g>
  );
}
const TAPE = (id: string) => (
  <pattern id={id} width={28} height={28} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect width={28} height={28} fill={COL.yellow} />
    <rect width={13} height={28} fill="#2B3142" />
  </pattern>
);
const RamMini = (
  <svg width={46} height={32} viewBox="0 0 46 32" style={{position: 'absolute', left: 0, top: 3}}>
    <rect x={2} y={4} width={42} height={20} rx={3} fill="#2FA36B" stroke={NAVY} strokeWidth={2.5} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={6.5 + i * 9.4} y={8} width={6.5} height={10} rx={1} fill="#2B3142" />)}
    <rect x={5} y={24} width={36} height={5} fill={COL.yellow} stroke={NAVY} strokeWidth={1.5} />
  </svg>
);

const volatile: SceneDef = {
  id: 'volatile',
  tint: ['#EEF0FA', '#D3D9F0'],
  Stage: ({f}) => {
    const red = C('b01.red'), inv = C('b01.inv'), plug = C('b02.plug'), gu = C('s01.guess'), stop = C('b03.stop'), ram = C('b03.ram');
    const stopOut = Math.max(ram, stop + 30), ins = stopOut + 6, gone = Math.max(C('b03.gone'), ins + 44);
    const tb = Math.max(C('b04.table'), gone + 30), wh = C('b04.which'), ans = C('s02.ans'), yes = C('b05.yes'), rule = C('b05.rule'), ov = C('b05.ov');
    const r1 = C('b06.r1'), r2 = C('b06.r2'), r3 = C('b06.r3'), tcOut = LE('b06') - 14;
    const icA = tb + 22, chA = Math.max(C('b04.choc'), icA + 8), stA = Math.max(C('b04.stone'), chA + 8);
    /* part A: Olga's desk */
    const aP = prog(f, tb, 10), aOp = 1 - aP;
    const veil = 0.3 * (1 - prog(f, red, 14));
    const pullX = f < plug ? 0 : f < stop ? -30 * prog(f, plug, 10) - 14 * prog(f, gu, 10) : -44 * (1 - prog(f, stop, 5));
    const led = f >= plug && f < stop ? (Math.floor((f - plug) / 4) % 2 ? COL.yellow : '#8A6D1E') : COL.green;
    const lean = -5 * prog(f, plug, 10) * (1 - prog(f, stop, 8));
    const step = 20 * prog(f, stop, 10);
    const stopY = 400 + 120 * pop(f, stop, 220, 12);
    const stopOp = fadeIn(f, stop, 3) * outF(f, stopOut, 8);
    const stopSc = 1 - 0.4 * prog(f, stopOut, 8);
    const insS = pop(f, ins, 170, 13);
    const feetX = [1090, 1150, 1210];
    const veilW = 300 * prog(f, gone, 12);
    const dark = f >= gone + 8 ? 1 : 0;
    const redGlow = f < red ? 0 : 0.16 + 0.42 * pulse(f, red, 2, 16);
    /* part B: the evidence table */
    const bOp = fadeIn(f, tb + 10, 8);
    const rise = (1 - soft(f, tb + 10)) * 175;
    const sh = shake(f, stA + 10, 12, 7);
    const [isx, isy] = squash(f, icA + 10), [csx, csy] = squash(f, chA + 10), [ssx, ssy] = squash(f, stA + 10, 12, 0.1);
    const kIce = Math.max(pulse(f, rule, 1, 20), pulse(f, r1, 1, 22));
    const kCho = Math.max(pulse(f, rule + 8, 1, 20), pulse(f, r2, 1, 22));
    const kSto = pulse(f, rule + 16, 1, 20);
    const domeA = yes, domeY = dropY(f, domeA, 120, 10);
    const drops = [0, 1, 2].map((i) => ans + 6 + i * 14).filter((a) => a < domeA + 4);
    const landed = drops.filter((a) => f >= a + 14).length;
    const puddle = lerp(0, 30, clamp01(landed / 3)) + (landed ? 6 : 0);
    const arrowP = prog(f, rule + 22, 18);
    return (
      <>
        {/* ---------------- part A ---------------- */}
        <Grp sc={1 - 0.12 * aP} op={aOp} ox={960} oy={760}>
          <Svg>
            <defs>{TAPE('p14tapeA')}</defs>
            {redGlow > 0 && <circle cx={750} cy={585} r={175} fill={COL.red} opacity={redGlow} style={{filter: 'blur(26px)'}} />}
            {f >= inv && <rect x={400} y={838} width={580 * prog(f, inv, 16)} height={14} fill="url(#p14tapeA)" stroke={NAVY} strokeWidth={2.5} opacity={outF(f, inv + 44, 12)} />}
            <rect x={520} y={690} width={460} height={22} rx={6} fill="#C98B55" stroke={NAVY} strokeWidth={4} />
            <rect x={528} y={694} width={444} height={5} rx={2.5} fill="rgba(255,255,255,0.4)" />
            <rect x={540} y={712} width={24} height={138} fill="#A8703F" stroke={NAVY} strokeWidth={4} />
            <rect x={936} y={712} width={24} height={138} fill="#A8703F" stroke={NAVY} strokeWidth={4} />
            <Tower x={1010} y={660} led={led} />
            <path d={`M 1118 832 C 1150 852, ${1172 + pullX * 0.5} 850, ${1200 + pullX} 792`} stroke={NAVY} strokeWidth={8} fill="none" strokeLinecap="round" />
            <path d={`M 1118 832 C 1150 852, ${1172 + pullX * 0.5} 850, ${1200 + pullX} 792`} stroke="#3B4766" strokeWidth={4} fill="none" strokeLinecap="round" />
            <rect x={1240} y={745} width={70} height={90} rx={12} fill="#fff" stroke={NAVY} strokeWidth={4} />
            <circle cx={1262} cy={790} r={6} fill={NAVY} /><circle cx={1288} cy={790} r={6} fill={NAVY} />
            <g transform={`translate(${pullX} 0)`}>
              <rect x={1238} y={781} width={14} height={6} rx={2} fill="#C9D1DF" stroke={NAVY} strokeWidth={2} />
              <rect x={1238} y={793} width={14} height={6} rx={2} fill="#C9D1DF" stroke={NAVY} strokeWidth={2} />
              <rect x={1198} y={774} width={44} height={32} rx={8} fill="#3B4766" stroke={NAVY} strokeWidth={4} />
              <rect x={1204} y={779} width={20} height={5} rx={2.5} fill="rgba(255,255,255,0.4)" />
            </g>
          </Svg>
          <P src={K('ransom_screen')} x={750} y={690 + osc(f, 2.2, 1)} h={210} bottom filter={glowF(COL.red, 0.25 + 0.35 * pulse(f, red, 2, 16))} />
          <P src={K('olga')} x={1430 + step} y={850} h={330} bottom flip rot={lean} />
          <Burst f={f} at={stop + 2} x={1222} y={790} r={30} color={COL.yellow} n={8} />
          {stopOp > 0 && (
            <Svg op={stopOp} style={{transform: `scale(${stopSc})`, transformOrigin: `1180px ${stopY}px`}}>
              <StopSign x={1180} y={stopY} />
            </Svg>
          )}
          {f >= ins && (
            <>
              <Svg op={fadeIn(f, ins + 6, 8)}>
                <line x1={1100} y1={566} x2={1067} y2={656} stroke={NAVY} strokeWidth={5} strokeDasharray="10 8" />
              </Svg>
              <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: fadeIn(f, ins, 5), transform: `scale(${insS})`, transformOrigin: '1065px 660px'}}>
                <Svg>
                  <defs><clipPath id="p14ins"><circle cx={1150} cy={425} r={147} /></clipPath></defs>
                  <circle cx={1150} cy={425} r={150} fill="#EAF2FF" stroke={NAVY} strokeWidth={5} />
                  <g clipPath="url(#p14ins)">
                    <RamStick x={1025} y={405} dark={dark} />
                    {feetX.map((x, i) => {
                      const a = ins + 12 + i * 6;
                      const k = clamp01((f - (gone + ((x - 1000) / 300) * 12)) / 14);
                      return (
                        <g key={i}>
                          <FootP x={x} y={440 + (i % 2 ? -6 : 6)} w={30} h={46} rot={i % 2 ? 8 : -8} sc={pop(f, a, 240, 12)} op={1 - k} glow={0.5 + 0.3 * osc(f, 0.9, 1, i)} />
                          {k > 0 && k < 1 && Array.from({length: 7}, (_, j) => (
                            <circle key={j} cx={x + (j - 3) * 6 + 6 * (rnd(i * 10 + j) - 0.5)} cy={440 - 80 * k * (0.5 + 0.6 * rnd(i * 20 + j))} r={3 + 2 * rnd(j + i)} fill={COL.red} stroke={NAVY} strokeWidth={1.2} opacity={1 - k} />
                          ))}
                        </g>
                      );
                    })}
                    {veilW > 0 && <rect x={1000} y={270} width={veilW} height={310} fill="#141A2E" opacity={0.62} />}
                  </g>
                  <circle cx={1150} cy={425} r={150} fill="none" stroke={NAVY} strokeWidth={5} />
                </Svg>
              </div>
            </>
          )}
        </Grp>
        {veil > 0 && <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, background: '#1B2340', opacity: veil}} />}
        {/* ---------------- part B ---------------- */}
        {f >= tb + 10 && (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: bOp, transform: `translateX(${sh}px)`}}>
            <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 852, overflow: 'hidden'}}>
              <Svg style={{transform: `translateY(${rise}px)`}}>
                <defs>
                  {TAPE('p14tapeB')}
                  <linearGradient id="p14grad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={COL.red} /><stop offset="0.5" stopColor={ORANGE} /><stop offset="1" stopColor={COL.blue} /></linearGradient>
                </defs>
                <rect x={545} y={716} width={24} height={136} fill="#8E5A33" stroke={NAVY} strokeWidth={4} />
                <rect x={1351} y={716} width={24} height={136} fill="#8E5A33" stroke={NAVY} strokeWidth={4} />
                <rect x={520} y={690} width={880} height={28} rx={6} fill="#B9784A" stroke={NAVY} strokeWidth={4} />
                <rect x={524} y={704} width={872} height={11} fill="url(#p14tapeB)" />
                <line x1={522} y1={703} x2={1398} y2={703} stroke={NAVY} strokeWidth={2.5} />
                <rect x={530} y={694} width={860} height={5} rx={2.5} fill="rgba(255,255,255,0.35)" />
                {arrowP > 0 && (
                  <g>
                    <rect x={610} y={775} width={700 * arrowP} height={18} rx={9} fill="url(#p14grad)" stroke={NAVY} strokeWidth={3.5} />
                    {arrowP > 0.95 && <path d="M 1306 766 L 1342 784 L 1306 802 Z" fill={COL.blue} stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />}
                  </g>
                )}
              </Svg>
            </div>
            {/* melting drops + puddle */}
            <Svg>
              {puddle > 0 && <ellipse cx={650} cy={691} rx={puddle} ry={6} fill="#FF9BB3" stroke={NAVY} strokeWidth={2.5} />}
              {drops.map((a, i) => {
                if (f < a || f >= a + 14) return null;
                const t = ((f - a) / 14) ** 1.6;
                const sx0 = [702, 600, 690][i], sy0 = [560, 562, 574][i];
                const x = lerp(sx0, 650, t), y = lerp(sy0, 684, t);
                return <path key={i} d={`M ${x} ${y - 11} C ${x + 7} ${y - 2}, ${x + 7} ${y + 7}, ${x} ${y + 7} C ${x - 7} ${y + 7}, ${x - 7} ${y - 2}, ${x} ${y - 11} Z`} fill="#FF8FAB" stroke={NAVY} strokeWidth={2.5} />;
              })}
            </Svg>
            <P src={L('ice_cream')} x={650} y={690 + dropY(f, icA, 120, 10) + rise} h={290} bottom sx={isx} sy={isy} op={f >= icA ? 1 : 0} filter={glowF(COL.red, kIce)} />
            <P src={L('chocolate')} x={960} y={690 + dropY(f, chA, 120, 10) + rise} h={190} bottom sx={csx} sy={csy} op={f >= chA ? 1 : 0} filter={glowF(ORANGE, kCho)} />
            <P src={L('stone')} x={1250} y={690 + dropY(f, stA, 120, 10) + rise} h={175} bottom sx={ssx} sy={ssy} op={f >= stA ? 1 : 0} filter={glowF(COL.blue, kSto)} />
            {/* glass dome over the ice cream */}
            {f >= domeA && (
              <Svg style={{transform: `translateY(${domeY}px)`, filter: glowF('#FFFFFF', pulse(f, domeA + 10, 1, 14))}}>
                <path d="M 540 690 L 540 490 A 110 110 0 0 1 760 490 L 760 690 Z" fill="rgba(190,225,255,0.30)" stroke={NAVY} strokeWidth={4} />
                <path d="M 562 660 L 562 494 A 88 88 0 0 1 610 412" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.85} />
                <rect x={530} y={682} width={240} height={13} rx={5} fill="#9AA6C2" stroke={NAVY} strokeWidth={3.5} />
                <circle cx={650} cy={372} r={11} fill="#C9D1DF" stroke={NAVY} strokeWidth={3.5} />
              </Svg>
            )}
            <Burst f={f} at={stA + 10} x={1250} y={690} r={70} color={COL.grey} n={9} />
            {f >= r3 && (
              <Svg>
                {[[1150, 522, 0], [1356, 548, 5], [1262, 496, 10]].map(([x, y, d], i) => <Spark key={i} x={x} y={y} s={14 * pulse(f, r3 + d, 2, 16)} col="#fff" />)}
              </Svg>
            )}
            <BigText f={f} at={wh} out={ans + 4} x={960} y={432} text="?" size={90} rot={osc(f, 0.8, 8)} />
            {f >= yes + 12 && f < ov + 9 && (
              <div style={{position: 'absolute', left: 0, top: 0, opacity: outF(f, ov)}}><Check f={f} at={yes + 12} x={810} y={430} size={70} /></div>
            )}
            <Chip f={f} a={r1} x={640} y={310} num={1} icon={RamMini} en="RAM" ru="оперативная память" g={pulse(f, r1, 1, 22)} />
            <Chip f={f} a={r2} x={952} y={310} num={2} icon={<Ic n="hdd" x={23} y={19} s={38} />} en="Disk" ru="диск" g={pulse(f, r2, 1, 22)} />
            <Chip f={f} a={r3} x={1292} y={310} num={3} icon={<Ic n="box" x={23} y={19} s={40} />} en="Archives, backups" ru="архивы и резервные копии" g={pulse(f, r3, 1, 22)} />
          </div>
        )}
        <TC f={f} a={ram} out={ov - 8} term="Volatile data" def="Data in RAM is the most volatile: it is lost when the device is turned off." hl={['most volatile', 'lost']} ru="данные в оперативной памяти исчезают при выключении" />
        <TC f={f} a={ov} out={tcOut} term="Order of volatility" def="Collect evidence from the most volatile to the least volatile (RFC 3227)." hl={['most volatile', 'least volatile']} ru="сначала то, что исчезает быстрее" />
      </>
    );
  },
  bot: (f) => {
    const plug = C('b02.plug'), s1 = LS('s01'), stop = C('b03.stop'), ram = C('b03.ram'), wh = C('b04.which'), yes = C('b05.yes'), rule = C('b05.rule');
    const tb = C('b04.table'), r1 = C('b06.r1'), r2 = C('b06.r2'), r3 = C('b06.r3');
    return B({
      pose: ps(f, [[0, 'explain'], [plug, 'point'], [s1, 'idle'], [stop, 'point'], [ram + 6, 'explain'], [wh, 'think'], [yes, 'cheer'], [rule, 'explain'], [r1, 'point']]),
      emo: em(f, [[0, 'neutral'], [plug, 'worried'], [stop, 'surprised'], [ram + 6, 'neutral'], [yes, 'happy'], [rule, 'neutral']]),
      gaze: gz(f, [[0, [750, 585]], [plug, [1222, 790]], [s1, STU_EYE()], [stop, [1180, 520]], [ram + 6, [1150, 425]], [tb, [960, 600]], [wh, STU_EYE()], [yes, [650, 540]], [rule, [960, 620]], [r1, [640, 310]], [r2, [952, 310]], [r3, [1292, 310]]]),
    });
  },
  stu: (f) => {
    const gu = C('s01.guess'), stop = C('b03.stop'), ram = C('b03.ram'), gone = C('b03.gone'), tb = C('b04.table'), ans = C('s02.ans'), yes = C('b05.yes'), rule = C('b05.rule'), r1 = C('b06.r1');
    return S({
      pose: ps(f, [[0, 'idle'], [gu, 'thumb'], [stop, 'panic'], [gone, 'think'], [ans, 'hand'], [yes, 'thumb'], [rule, 'idle']]),
      emo: em(f, [[0, 'worried'], [gu, 'happy'], [stop, 'surprised'], [gone, 'think'], [ans, 'happy'], [rule, 'neutral']]),
      gaze: gz(f, [[0, [750, 585]], [gu, BOT_EYE()], [stop, [1180, 520]], [ram, [1150, 425]], [tb, [960, 600]], [ans, BOT_EYE()], [yes, [650, 540]], [r1, [960, 310]]]),
      jump: hop(f, stop, 12, 26) + hop(f, ans, 12, 18),
    });
  },
};

/* =================================================================== 2 FORENSICS: one clue climbs four steps */
const STEP: P2[] = [[400, 770], [670, 680], [940, 590], [1210, 500]];
const PLATES: [string, string][] = [['Collection', 'собрать'], ['Examination', 'найти важное'], ['Analysis', 'сделать выводы'], ['Reporting', 'честный отчёт']];
function MapPin({x, y, s = 1}: {x: number; y: number; s?: number}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M 0 26 C -6 14, -18 4, -18 -8 A 18 18 0 1 1 18 -8 C 18 4, 6 14, 0 26 Z" fill={COL.red} stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
      <circle cx={0} cy={-8} r={7} fill="#fff" stroke={NAVY} strokeWidth={2.5} />
    </g>
  );
}
function Clock({x, y, r = 25, turn = 0}: {x: number; y: number; r?: number; turn?: number}) {
  const a = -Math.PI / 2 + turn * Math.PI * 2;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#fff" stroke={NAVY} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => <line key={i} x1={x + Math.cos((i * Math.PI) / 2) * r * 0.72} y1={y + Math.sin((i * Math.PI) / 2) * r * 0.72} x2={x + Math.cos((i * Math.PI) / 2) * r * 0.88} y2={y + Math.sin((i * Math.PI) / 2) * r * 0.88} stroke={NAVY} strokeWidth={3} />)}
      <line x1={x} y1={y} x2={x + r * 0.45} y2={y + r * 0.2} stroke={NAVY} strokeWidth={4} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x + Math.cos(a) * r * 0.72} y2={y + Math.sin(a) * r * 0.72} stroke={COL.red} strokeWidth={4} strokeLinecap="round" />
      <circle cx={x} cy={y} r={3.5} fill={NAVY} />
    </g>
  );
}
function Folder({x, y, w = 110, h = 90, glow = 0}: {x: number; y: number; w?: number; h?: number; glow?: number}) {
  const l = x - w / 2, t = y - h;
  return (
    <g style={{filter: glowF(COL.green, glow)}}>
      <rect x={l} y={t} width={w * 0.42} height={20} rx={6} fill="#2F6BD8" stroke={NAVY} strokeWidth={4} />
      <rect x={l} y={t + 12} width={w} height={h - 12} rx={8} fill="#2F6BD8" stroke={NAVY} strokeWidth={4} />
      <rect x={l + 10} y={t + 6} width={w - 20} height={h - 30} rx={3} fill="#fff" stroke={NAVY} strokeWidth={3} />
      {[0, 1].map((i) => <rect key={i} x={l + 20} y={t + 16 + i * 10} width={w - 46 - i * 14} height={4} rx={2} fill="#C2CCDC" />)}
      <path d={`M ${l} ${t + 30} H ${l + w} L ${l + w - 5} ${y} H ${l + 5} Z`} fill={COL.blue} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
      <rect x={l + 8} y={t + 35} width={w - 16} height={5} rx={2.5} fill="rgba(255,255,255,0.4)" />
    </g>
  );
}

const forensics: SceneDef = {
  id: 'forensics',
  tint: ['#F1F8EE', '#D8ECD0'],
  Stage: ({f}) => {
    const s0 = S0('forensics');
    const df = C('b07.df'), term = Math.max(C('b07.df') + 20, s0 + 66), col = Math.max(C('b08.col'), term + 20), ex = C('b08.exam'), an = C('b09.an');
    const who = C('b09.who'), whe = C('b09.where'), whn = C('b09.when'), rep = C('b09.rep');
    const active = f >= rep ? 3 : f >= an ? 2 : f >= ex ? 1 : f >= col ? 0 : -1;
    const chase = rep + 44;
    const caseSh = shake(f, col + 10, 12, 6);
    const haySh = shake(f, ex + 16, 16, 7);
    const magY = 345 + 12 * prog(f, ex + 18, 10) - 8 * prog(f, an + 14, 10);
    const field = f >= ex + 18 ? 0.35 + 0.5 * pulse(f, ex + 18, 3, 12) : 0;
    /* the token's journey */
    let tok: {x: number; y: number; sc: number; op: number; behind?: boolean} = {x: 525, y: 570 + osc(f, 1.4, 3), sc: pop(f, term, 200, 12), op: f >= term ? 1 : 0};
    if (f >= col) {
      const t = prog(f, col, 10);
      tok = {x: 525, y: lerp(570, 712, t), sc: lerp(1, 0.5, t), op: 1};
    }
    if (f >= ex) {
      const t = clamp01((f - ex) / 16);
      const [x, y] = arcPt(t, 525, 712, 795, 600, 210);
      tok = {x, y, sc: lerp(0.5, 0.9, Math.min(1, t * 2)), op: t < 1 ? 1 : 0, behind: t > 0.72};
    }
    if (f >= ex + 30) {
      const t = prog(f, ex + 30, 12);
      tok = {x: 795, y: lerp(540, magY + 84, t), sc: 1, op: 1, behind: t < 0.35};
    }
    if (f >= an + 16) {
      const t = prog(f, an + 16, 16);
      const [x, y] = arcPt(t, 795, magY + 84, 1110, 420, 90);
      tok = {x, y, sc: 1, op: 1 - prog(f, an + 32, 10)};
    }
    const morph = prog(f, an + 32, 10);
    /* puzzle → folder */
    const pz = prog(f, rep, 16);
    const pzX = lerp(0, 1270 - 1065, pz), pzY = lerp(0, 452 - 465, pz) - 70 * Math.sin(Math.PI * pz), pzS = lerp(1, 0.3, pz), pzOp = 1 - prog(f, rep + 12, 5);
    const flash = pulse(f, an + 42, 1, 16);
    const tokEl = <Token x={tok.x} y={tok.y} sc={tok.sc} op={tok.op} glow={0.4 + 0.3 * osc(f, 1, 1)} rot={f >= ex && f < ex + 16 ? (f - ex) * 22 : 0} />;
    return (
      <>
        {/* staircase rising from the floor */}
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 852, overflow: 'hidden'}}>
          {STEP.map(([x, top], i) => {
            const dy = (1 - soft(f, df + i * 5)) * (870 - top);
            const on = active === i || (f >= chase && f < chase + 30 && Math.floor((f - chase) / 6) === i);
            return (
              <div key={i} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translateY(${dy}px)`}}>
                <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
                  <rect x={x + 8} y={top + 8} width={250} height={860 - top} rx={10} fill="rgba(33,41,63,0.10)" />
                  <rect x={x} y={top} width={250} height={860 - top} rx={10} fill="#E9D8B4" stroke={NAVY} strokeWidth={4} />
                  <rect x={x + 6} y={top + 5} width={238} height={9} rx={4.5} fill="rgba(255,255,255,0.55)" />
                  <line x1={x + 30} y1={top + 40} x2={x + 90} y2={top + 40} stroke="#CDB98F" strokeWidth={4} strokeLinecap="round" />
                  {top < 700 && <line x1={x + 150} y1={top + 90} x2={x + 220} y2={top + 90} stroke="#CDB98F" strokeWidth={4} strokeLinecap="round" />}
                </svg>
                <div style={{position: 'absolute', left: x + 6, top: 777, width: 238, height: 66, boxSizing: 'border-box', background: on ? COL.yellow : '#fff', border: `3px solid ${NAVY}`, borderRadius: 14, display: 'flex', alignItems: 'center', gap: 8, padding: '0 8px', fontFamily: FONT}}>
                  <div style={{width: 30, height: 30, borderRadius: 15, background: NAVY, color: '#fff', fontWeight: 900, fontSize: 19, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}>{i + 1}</div>
                  <div style={{lineHeight: 1.05}}>
                    <div style={{fontSize: 27, fontWeight: 800, color: NAVY, letterSpacing: -0.4}}>{PLATES[i][0]}</div>
                    {active === i && <div style={{fontSize: 21, fontWeight: 600, color: '#4A556E'}}>{PLATES[i][1]}</div>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {/* step 1: evidence case */}
        {tok.behind && tokEl}
        <P src={L('evidence_case')} x={525 + caseSh} y={770} h={150} bottom sc={pop(f, df + 8)} />
        {f >= col && f < ex && <Token x={525} y={tok.y} sc={tok.sc} />}
        <Burst f={f} at={col + 10} x={525} y={690} r={44} color={COL.yellow} n={8} />
        {/* step 2: haystack + magnet */}
        <P src={L('haystack')} x={795 + haySh} y={680} h={180} bottom sc={pop(f, df + 13)} />
        <Burst f={f} at={ex + 16} x={795} y={590} r={70} color="#E8B531" n={11} />
        {field > 0 && (
          <Svg op={field}>
            {[0, 1, 2].map((i) => <path key={i} d={`M ${770 - i * 4} ${magY + 54} Q 795 ${magY + 80 + i * 16} ${820 + i * 4} ${magY + 54}`} fill="none" stroke={COL.blue} strokeWidth={4} strokeDasharray="8 7" strokeLinecap="round" />)}
          </Svg>
        )}
        <P src={L('magnet')} x={795} y={magY} h={105} sc={pop(f, df + 18)} />
        {!tok.behind && f >= ex && tokEl}
        {f >= ex + 42 && f < an + 20 && <Svg><Spark x={830} y={magY + 70} s={13 * pulse(f, ex + 42, 1, 14)} /></Svg>}
        {/* step 3: puzzle */}
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${pzX}px, ${pzY}px) scale(${pzS})`, transformOrigin: '1065px 465px', opacity: pzOp, filter: glowF(COL.yellow, flash)}}>
          <Svg op={fadeIn(f, df + 23, 8) * (1 - fadeIn(f, an, 8))}>
            <rect x={975} y={375} width={180} height={180} rx={12} fill="rgba(255,255,255,0.45)" stroke={NAVY} strokeWidth={4} strokeDasharray="12 9" />
          </Svg>
          <Svg>
            {f >= an && <path d={piecePath(975, 375, 90, [0, 1, 1, 0])} fill="#BFD8FF" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" opacity={clamp01(pop(f, an) * 2)} transform={`translate(${(1 - pop(f, an)) * -30} 0)`} />}
            {f >= an + 5 && <path d={piecePath(975, 465, 90, [-1, 1, 0, 0])} fill="#C9EDBE" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" opacity={clamp01(pop(f, an + 5) * 2)} transform={`translate(${(1 - pop(f, an + 5)) * -30} 0)`} />}
            {f >= an + 10 && <path d={piecePath(1065, 465, 90, [-1, 0, 0, -1])} fill="#FFE59A" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" opacity={clamp01(pop(f, an + 10) * 2)} transform={`translate(0 ${(1 - pop(f, an + 10)) * 30})`} />}
            {morph > 0 && <path d={piecePath(1065, 375, 90, [0, 0, 1, -1])} fill="#FFC2BD" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" opacity={morph} />}
            {f >= an + 5 && <g transform={`translate(0 ${hop(f, whe, 14, 16)})`} opacity={clamp01(pop(f, an + 5) * 2)}><MapPin x={1020} y={512} /></g>}
            {f >= an + 10 && <g opacity={clamp01(pop(f, an + 10) * 2)}><Clock x={1110} y={512} turn={prog(f, whn, 18)} /></g>}
            {morph > 0 && <FootP x={1112} y={420} w={26} h={42} rot={12} sc={morph} />}
          </Svg>
          {f >= an && <Ic n="hacker" x={1018} y={418} s={56} op={clamp01(pop(f, an) * 2)} />}
          {f >= who && <Svg op={pulse(f, who, 2, 12)}><circle cx={1018} cy={418} r={36} fill="none" stroke={COL.yellow} strokeWidth={7} /></Svg>}
        </div>
        {/* step 4: report folder + director */}
        <Svg op={clamp01(pop(f, df + 28) * 2)}>
          <g transform={`translate(1270 500) scale(${pop(f, df + 28)}) translate(-1270 -500)`}>
            <Folder x={1270} y={500} glow={f >= rep + 20 ? 0.45 + 0.3 * osc(f, 1.2, 1) : 0} />
            {f >= rep + 18 && (
              <g transform={`translate(1292 468) scale(${2 - pop(f, rep + 18, 260, 12)})`} opacity={fadeIn(f, rep + 18, 3)}>
                <circle r={16} fill={COL.red} stroke={NAVY} strokeWidth={3.5} />
                <path d="M -7 0 L -2 6 L 8 -6" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
          </g>
        </Svg>
        <P src={K('director')} x={1405} y={500 + hop(f, rep + 22, 10, 9) + hop(f, rep + 36, 10, 9)} h={250} bottom sc={pop(f, df + 33)} />
        {/* the token on top while it flies */}
        {f >= term && f < col && tokEl}
        <TC f={f} a={term} out={col + 16} term="Digital forensics" def="Recovery and investigation of information found on digital devices related to crime." hl={['digital devices']} ru="расследование по следам в компьютерах" />
        <TC f={f} a={col + 24} term="Forensic process · NIST SP 800-86" def="Collection → Examination → Analysis → Reporting" ru="собрать → найти важное → сделать выводы → отчитаться" />
      </>
    );
  },
  bot: (f) => {
    const col = C('b08.col'), ex = C('b08.exam'), an = C('b09.an'), rep = C('b09.rep');
    return B({
      pose: ps(f, [[0, 'explain'], [col, 'point'], [ex, 'point'], [an, 'explain'], [rep, 'point'], [rep + 44, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [an, 'happy'], [rep + 44, 'proud']]),
      gaze: gz(f, [[0, [900, 640]], [col, [525, 700]], [ex, [795, 520]], [ex + 30, [795, 420]], [an, [1065, 465]], [rep, [1270, 455]], [rep + 44, [930, 810]]]),
    });
  },
  stu: (f) => {
    const ex = C('b08.exam'), an = C('b09.an'), rep = C('b09.rep');
    return S({
      pose: ps(f, [[0, 'idle'], [ex, 'think'], [ex + 40, 'idle'], [an, 'think'], [rep, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [ex, 'think'], [ex + 40, 'surprised'], [an, 'think'], [rep, 'happy']]),
      gaze: gz(f, [[0, [900, 640]], [ex, [795, 560]], [ex + 30, [795, 420]], [an, [1065, 465]], [rep, [1300, 420]]]),
      jump: hop(f, ex + 42, 12, 20),
    });
  },
};

/* =================================================================== 3 CUSTODY: the sealed bag and its log */
function Cloud({cx, cy, w, h}: {cx: number; cy: number; w: number; h: number}) {
  const bumps: [number, number, number][] = [[-0.34, -0.12, 0.3], [-0.08, -0.3, 0.34], [0.22, -0.26, 0.3], [0.38, 0.02, 0.27], [0.18, 0.26, 0.28], [-0.14, 0.28, 0.3], [-0.38, 0.12, 0.26]];
  return (
    <g>
      {bumps.map(([dx, dy, k], i) => <ellipse key={'o' + i} cx={cx + dx * w} cy={cy + dy * h} rx={k * w * 0.62 + 4} ry={k * h + 4} fill={NAVY} />)}
      {bumps.map(([dx, dy, k], i) => <ellipse key={'i' + i} cx={cx + dx * w} cy={cy + dy * h} rx={k * w * 0.62} ry={k * h} fill="#fff" />)}
      <ellipse cx={cx} cy={cy} rx={w * 0.38} ry={h * 0.36} fill="#fff" />
    </g>
  );
}
const SQUIG = (x: number, y: number) => `M ${x} ${y + 4} C ${x + 6} ${y - 14}, ${x + 12} ${y + 14}, ${x + 18} ${y - 2} S ${x + 30} ${y - 12}, ${x + 34} ${y + 2} S ${x + 44} ${y + 8}, ${x + 50} ${y - 6}`;

const custody: SceneDef = {
  id: 'custody',
  tint: ['#FFF6EA', '#F6E2C4'],
  Stage: ({f}) => {
    const ask = C('s03.ask'), bag = C('b10.bag'), list = C('b10.list'), who = C('b10.who'), when = Math.max(C('b10.when'), who + 8), whom = Math.max(C('b10.whom'), when + 12), coc = C('b11.coc'), cp = C('b11.copy');
    const rows: {a: number; t: number; time: string; y: number}[] = [{a: who, t: when, time: '09:10', y: 530}, {a: whom, t: whom + 6, time: '09:40', y: 610}, {a: whom + 12, t: whom + 18, time: '10:05', y: 690}];
    const diskT = prog(f, bag, 10);
    const cloudP = pop(f, ask, 190, 12), cloudOp = Math.min(fadeIn(f, ask, 6), outF(f, bag, 10));
    const gav = f < coc ? -20 : -20 * (1 - prog(f, coc, 6));
    const copyT = prog(f, cp, 16);
    const magX = 820 + 26 * Math.sin((f - cp) / 9);
    const lineGlow = f >= coc ? 0.4 + 0.5 * pulse(f, coc, 2, 14) : 0;
    return (
      <>
        <P src={K('max')} x={500} y={850 + osc(f, 2.4, 2)} h={300} bottom />
        {/* the disk before it is bagged */}
        {diskT < 1 && <Hdd x={lerp(700, 790, diskT)} y={lerp(640 + osc(f, 1.3, 4), 662, diskT)} sc={lerp(1, 0.7, diskT)} op={1 - prog(f, bag + 5, 5)} glow={f >= ask && f < bag ? 0.3 + 0.3 * osc(f, 0.8, 1) : 0} gc={COL.red} />}
        {/* copy of the disk slides up out of the bag (drawn behind the bag) */}
        {f >= cp && <Hdd x={790} y={lerp(560, 345, copyT)} w={110} h={76} glow={f >= cp + 16 ? 0.35 : 0} gc={COL.blue} />}
        {f >= bag && <P src={L('evidence_bag')} x={790} y={610} h={320} sc={pop(f, bag, 170, 12)} />}
        {f >= bag + 12 && (
          <Svg>
            <rect x={660} y={454} width={262 * prog(f, bag + 12, 10)} height={18} rx={4} fill={COL.red} stroke={NAVY} strokeWidth={3} />
            {f >= bag + 22 && (
              <g transform={`translate(850 505) scale(${2 - pop(f, bag + 22, 260, 12)})`} opacity={fadeIn(f, bag + 22, 3)}>
                <circle r={22} fill={COL.red} stroke={NAVY} strokeWidth={3.5} />
                <circle r={14} fill="none" stroke="#fff" strokeWidth={3} />
                <path d="M -6 0 L -1 5 L 7 -5" stroke="#fff" strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
          </Svg>
        )}
        {f >= cp + 10 && <Ic n="lock" x={760} y={482 - 18 * (1 - prog(f, cp + 10, 6))} s={60} sc={pop(f, cp + 10, 240, 12)} />}
        {f >= cp + 8 && <Ic n="search" x={magX} y={335} s={100} op={fadeIn(f, cp + 8, 8)} />}
        {/* log board */}
        {f >= list && (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${pop(f, list, 180, 12)})`, transformOrigin: '1110px 600px'}}>
            <Svg>
              <rect x={997} y={463} width={240} height={290} rx={18} fill="rgba(33,41,63,0.10)" />
              <rect x={990} y={455} width={240} height={290} rx={18} fill="#B9844F" stroke={NAVY} strokeWidth={4} />
              <rect x={1005} y={482} width={210} height={250} rx={6} fill="#fff" stroke={NAVY} strokeWidth={3} />
              <rect x={1065} y={446} width={90} height={30} rx={8} fill="#C9D1DF" stroke={NAVY} strokeWidth={4} />
              <circle cx={1110} cy={455} r={6} fill="#fff" stroke={NAVY} strokeWidth={3} />
              {f >= whom && <line x1={1035} y1={556} x2={1035} y2={556 + 108 * prog(f, whom, 20)} stroke={lineGlow > 0 ? COL.yellow : NAVY} strokeWidth={lineGlow > 0 ? 6 : 4} strokeDasharray="3 9" strokeLinecap="round" style={{filter: glowF(COL.yellow, lineGlow)}} />}
              {rows.map((r, i) => f >= r.a && (
                <g key={i}>
                  <circle cx={1035} cy={r.y} r={25} fill={['#FFE1B8', '#DCEBFF', '#FFF0B8'][i]} stroke={NAVY} strokeWidth={3.5} transform={`translate(1035 ${r.y}) scale(${pop(f, r.a)}) translate(-1035 ${-r.y})`} />
                  {f >= r.t + 12 && <path d={SQUIG(1162, r.y)} fill="none" stroke="#2B5BD7" strokeWidth={3.5} strokeLinecap="round" strokeDasharray={140} strokeDashoffset={140 * (1 - prog(f, r.t + 12, 10))} />}
                </g>
              ))}
            </Svg>
            {f >= rows[0].a && (
              <div style={{position: 'absolute', left: 1012, top: 507, width: 46, height: 46, borderRadius: 23, overflow: 'hidden', transform: `scale(${pop(f, rows[0].a)})`}}>
                <Img src={staticFile(K('max') + '.png')} style={{position: 'absolute', left: 23 - wOf(K('max'), 150) / 2 + 2, top: -3, width: wOf(K('max'), 150), height: 150}} />
              </div>
            )}
            {f >= rows[1].a && <Ic n="search" x={1035} y={610} s={32} sc={pop(f, rows[1].a)} />}
            {f >= rows[2].a && <Ic n="lock" x={1035} y={690} s={30} sc={pop(f, rows[2].a)} />}
            {rows.map((r, i) => f >= r.t && (
              <div key={i} style={{position: 'absolute', left: 1068, top: r.y - 17, fontFamily: 'Menlo, "DejaVu Sans Mono", monospace', fontWeight: 800, fontSize: 26, color: NAVY, whiteSpace: 'nowrap'}}>{r.time.slice(0, Math.min(5, Math.floor((f - r.t) / 2) + 1))}</div>
            ))}
          </div>
        )}
        {/* gavel: the court accepts it */}
        {f >= coc - 4 && <P src={PO('l02_3')} x={1420} y={700} h={120} sc={pop(f, coc - 4, 200, 12)} rot={gav} origin="88% 62%" />}
        <Burst f={f} at={coc + 6} x={1392} y={752} r={40} color={COL.yellow} n={8} />
        <Check f={f} at={coc + 12} x={1420} y={590} size={60} />
        {/* the student's objection: the hacker in a thought cloud */}
        {f >= ask && cloudOp > 0 && (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: cloudOp, transform: `scale(${cloudP})`, transformOrigin: '1500px 500px'}}>
            <Svg>
              <circle cx={1424} cy={452} r={14} fill="#fff" stroke={NAVY} strokeWidth={3.5} />
              <circle cx={1468} cy={478} r={10} fill="#fff" stroke={NAVY} strokeWidth={3} />
              <circle cx={1504} cy={498} r={7} fill="#fff" stroke={NAVY} strokeWidth={3} />
              <Cloud cx={1250} cy={345} w={270} h={170} />
            </Svg>
            <P src={K('hacker')} x={1195} y={345} h={120} rot={osc(f, 0.7, 5)} />
            <BigText f={f} at={ask + 6} x={1312} y={342} text="?!" size={60} color={COL.red} rot={osc(f, 0.35, 7)} />
          </div>
        )}
        <TC f={f} a={coc} out={cp + 40} term="Chain of custody" def="Documented collection, handling and secure storage of evidence." hl={['collection, handling and secure storage']} ru="записано, кто, когда и где держал улику" />
        <TC f={f} a={cp + 48} term="Work on a copy" def="Analyze only copies; keep the original evidence untouched." hl={['copies', 'untouched']} ru="изучают копию, оригинал не трогают" />
      </>
    );
  },
  bot: (f) => {
    const s3 = LS('s03'), bag = C('b10.bag'), list = C('b10.list'), coc = C('b11.coc'), cp = C('b11.copy');
    return B({
      pose: ps(f, [[0, 'idle'], [bag, 'explain'], [list, 'point'], [coc, 'cheer'], [cp, 'point']]),
      emo: em(f, [[0, 'neutral'], [s3, 'think'], [bag, 'neutral'], [coc, 'proud'], [cp, 'happy']]),
      gaze: gz(f, [[0, [790, 610]], [s3, STU_EYE()], [bag, [790, 610]], [list, [1110, 600]], [coc, [1420, 700]], [cp, [800, 345]]]),
    });
  },
  stu: (f) => {
    const ask = C('s03.ask'), list = C('b10.list'), coc = C('b11.coc'), cp = C('b11.copy');
    return S({
      pose: ps(f, [[0, 'idle'], [ask, 'hand'], [list, 'think'], [coc, 'thumb'], [cp + 20, 'idle']]),
      emo: em(f, [[0, 'neutral'], [ask, 'worried'], [list, 'think'], [coc, 'happy']]),
      gaze: gz(f, [[0, [700, 640]], [ask, BOT_EYE()], [list, [1110, 600]], [coc, [1420, 700]], [cp, [800, 345]]]),
      jump: hop(f, coc + 6, 12, 18),
    });
  },
};

/* =================================================================== 4 KILLCHAIN: the seven links of the Monday attack */
const KX = [360, 690, 1020, 1350, 1680, 2010, 2340];
const KCX = [360, 690, 1020, 1350, 1680, 2010, 2320];
const KCH: [string, string][] = [['Reconnaissance', 'разведка'], ['Weaponization', 'оружие'], ['Delivery', 'доставка'], ['Exploitation', 'взлом, код запущен'], ['Installation', 'чёрный ход'], ['Command and Control', 'связь с хакером'], ['Actions on Objectives', 'цель достигнута']];
const kcCues = () => [C('b13.l1'), C('b14.l2'), C('b15.l3'), C('b16.l4'), C('b17.l5'), C('b18.l6'), C('b19.l7')];
const kcCam = (f: number) => {
  const l = kcCues();
  const keys: [number, number][] = [[l[2], 330], [l[3], 660], [l[4], 990], [l[5], 1320], [l[6], 1360]];
  let x = 0;
  for (const [a, v] of keys) { const t = prog(f, a, 20); if (t <= 0) break; x = lerp(x, v, t); }
  return x;
};
const kcZA = () => LE('b19') + 6;
const kcZoom = (f: number) => prog(f, kcZA() + 8, 24);
/** world point of the kill-chain panorama → screen point */
const kcScr = (f: number, wx: number, wy: number): P2 => [390 + wx - kcCam(f), 250 + wy];

/** chain link seen face-on (svg group), centre (x, y) */
function Link({x, y, w = 150, h = 90, sw = 22, col = STEEL, hot = 0, n, br = 20, sc = 1, op = 1, rot = 0, glow}: {x: number; y: number; w?: number; h?: number; sw?: number; col?: string; hot?: number; n?: number; br?: number; sc?: number; op?: number; rot?: number; glow?: string}) {
  if (op <= 0.001 || sc <= 0.001) return null;
  const rx = w / 2 - sw / 2, ry = h / 2 - sw / 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={Math.min(1, op)} style={{filter: glow}}>
      <ellipse cx={0} cy={0} rx={rx} ry={ry} fill="none" stroke={NAVY} strokeWidth={sw + 8} />
      <ellipse cx={0} cy={0} rx={rx} ry={ry} fill="none" stroke={col} strokeWidth={sw} />
      {hot > 0 && <ellipse cx={0} cy={0} rx={rx} ry={ry} fill="none" stroke={ORANGE} strokeWidth={sw} opacity={hot} />}
      <path d={`M ${-rx * 0.82} ${-ry * 0.45} A ${rx} ${ry} 0 0 1 ${-rx * 0.1} ${-ry * 0.98}`} fill="none" stroke="#fff" strokeWidth={Math.max(3, sw * 0.22)} strokeLinecap="round" opacity={0.85} />
      {n !== undefined && (
        <g>
          <circle r={br} fill={NAVY} />
          <text y={br * 0.37} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={br * 1.1} fill="#fff">{n}</text>
        </g>
      )}
    </g>
  );
}
/** chain link seen edge-on */
function Conn({x, y, w = 50, h = 18, col = STEEL, sc = 1, op = 1, rot = 0}: {x: number; y: number; w?: number; h?: number; col?: string; sc?: number; op?: number; rot?: number}) {
  if (op <= 0.001 || sc <= 0.001) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={Math.min(1, op)}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={col} stroke={NAVY} strokeWidth={4} />
      <line x1={-w / 2 + 8} y1={-h / 2 + 5} x2={w / 2 - 8} y2={-h / 2 + 5} stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
    </g>
  );
}
const WSvg: React.FC<{children?: React.ReactNode; op?: number}> = ({children, op = 1}) =>
  op <= 0 ? null : <svg width={2520} height={600} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: Math.min(1, op)}}>{children}</svg>;
const Cake: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-15} y={-4} width={30} height={18} rx={4} fill="#FFB3C7" stroke={NAVY} strokeWidth={3} />
    <path d="M -15 2 Q -8 7 0 2 Q 8 7 15 2" fill="none" stroke="#fff" strokeWidth={3} />
    <line x1={0} y1={-4} x2={0} y2={-14} stroke={NAVY} strokeWidth={3} />
    <path d="M 0 -22 Q 4 -17 0 -14 Q -4 -17 0 -22 Z" fill={COL.yellow} stroke={NAVY} strokeWidth={2} />
  </g>
);
const Brief: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-7} y={-16} width={14} height={8} rx={3} fill="none" stroke={NAVY} strokeWidth={3} />
    <rect x={-16} y={-10} width={32} height={24} rx={5} fill="#B9844F" stroke={NAVY} strokeWidth={3} />
    <line x1={-16} y1={0} x2={16} y2={0} stroke={NAVY} strokeWidth={2.5} />
  </g>
);

const killchain: SceneDef = {
  id: 'killchain',
  tint: ['#EEF4FB', '#D3E2F4'],
  Stage: ({f}) => {
    const ch = C('b12.chain'), ckc = C('b12.ckc'), l = kcCues();
    const site = C('b13.site'), prof = C('b13.prof'), gift = C('b14.gift'), mail = C('b15.mail'), open = C('b16.open'), run = C('b16.run'), door = C('b17.door'), call = C('b18.call'), enc = C('b19.enc');
    const zA = kcZA(), zt = kcZoom(f);
    const cam = kcCam(f) * (1 - zt), z = 1 - 0.54 * zt, top = 162 * zt;
    const chipOut = (i: number) => Math.min(i + 2 < 7 ? l[i + 2] : 1e9, i === 5 ? l[6] : 1e9, zA);
    /* view circle of the binoculars */
    const vc: P2 = f < site + 4 ? [125, 384] : f < prof ? [lerp(125, 290, prog(f, site + 4, 14)), lerp(384, 265, prog(f, site + 4, 14))] : [lerp(290, 445, prog(f, prof, 14)), lerp(265, 255, prog(f, prof, 14))];
    const vcOp = vis(f, site + 2, l[1] + 10);
    const shopGlow = f >= site + 18 && f < prof + 6 ? 0.5 + 0.3 * osc(f, 0.7, 1) : 0;
    /* envelope flight (station 3) */
    const et = clamp01((f - (mail + 6)) / 24);
    const ex = (1 - et) * (1 - et) * 820 + 2 * (1 - et) * et * 900 + et * et * 1020;
    const ey = (1 - et) * (1 - et) * 250 + 2 * (1 - et) * et * -15 + et * et * 260;
    const es = et < 0.5 ? lerp(0.5, 1, et * 2) : lerp(1, 0.45, (et - 0.5) * 2);
    /* Olga's screen */
    const scr4 = f >= run && f < run + 24 ? (Math.floor((f - run) / 6) % 2 === 0 ? '#FF9A9A' : '#FFE3E3') : f >= run + 24 ? '#FFD6D6' : '#DCEBFF';
    const cur = prog(f, open + 10, 14);
    const click = f >= open + 26 && f < open + 31 ? 4 : 0;
    const ring7 = f >= enc ? 0.35 + 0.4 * pulse(f, enc, 3, 14) : 0;
    return (
      <>
        <div style={{position: 'absolute', left: 390, top: 250, width: 1160, height: 600, borderRadius: 30, overflow: 'hidden', background: 'linear-gradient(180deg, #F6FAFF 0%, #DDEBFA 100%)'}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1160, height: 600, WebkitMaskImage: `linear-gradient(90deg, transparent 0px, #000 ${170 * (1 - zt)}px, #000 ${1160 - 70 * (1 - zt)}px, transparent 1160px)`, maskImage: `linear-gradient(90deg, transparent 0px, #000 ${170 * (1 - zt)}px, #000 ${1160 - 70 * (1 - zt)}px, transparent 1160px)`}}>
          <div style={{position: 'absolute', left: -cam, top, width: 2520, height: 600, transform: `scale(${z})`, transformOrigin: '0 0'}}>
            <WSvg>
              <rect x={-40} y={560} width={2600} height={60} fill="#D7E6C8" />
              <line x1={-40} y1={560} x2={2560} y2={560} stroke="#AFC79A" strokeWidth={5} />
              {f >= ch && <line x1={190} y1={440} x2={190 + 2230 * prog(f, ch, 30)} y2={440} stroke={NAVY} strokeOpacity={0.3} strokeWidth={5} strokeDasharray="14 12" />}
              {/* ghost rings */}
              {KX.map((x, i) => f >= ckc + i * 3 && f < l[i] + 6 && (
                <g key={'g' + i} opacity={0.4 * fadeIn(f, ckc + i * 3, 8)}>
                  <ellipse cx={x} cy={435} rx={64} ry={34} fill="none" stroke={NAVY} strokeWidth={5} strokeDasharray="12 9" />
                  <text x={x} y={444} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill={NAVY}>{i + 1}</text>
                </g>
              ))}
              {/* connectors */}
              {f >= ch + 8 && <Conn x={205} y={440} sc={pop(f, ch + 8)} rot={f < l[0] ? 8 * osc(f, 1.2, 1) : 0} />}
              {f >= ch + 11 && <Conn x={255} y={440} sc={pop(f, ch + 11)} rot={f < l[0] ? 8 * osc(f, 1.2, 1, 1) : 0} />}
              {KX.slice(1).map((x, i) => [105, 165, 225].map((d, k) => f >= l[i + 1] + 4 + 3 * k && <Conn key={i * 3 + k} x={KX[i] + d} y={440} sc={pop(f, l[i + 1] + 4 + 3 * k)} />))}
              {/* forged rings */}
              {KX.map((x, i) => {
                if (f < l[i]) return null;
                const red7 = i === 6;
                return <Link key={'r' + i} x={x} y={435} n={i + 1} sc={pop(f, l[i], 200, 10) * 0.4 + 0.6 * Math.min(1, pop(f, l[i], 200, 10))} hot={1 - prog(f, l[i] + 6, 20)} col={red7 ? '#B8434A' : STEEL} glow={glowF(red7 ? COL.red : ORANGE, Math.max(0.8 * (1 - prog(f, l[i] + 4, 22)), red7 ? ring7 : 0))} />;
              })}
            </WSvg>
            {KX.map((x, i) => <Burst key={'b' + i} f={f} at={l[i] + 2} x={x} y={435} r={30} color={ORANGE} n={9} />)}
            {/* the hacker at the start of the chain */}
            {f >= ch && <P src={K('hacker')} x={110} y={575} h={250} bottom sc={pop(f, ch, 170, 12)} />}
            {/* 1 reconnaissance */}
            {f >= site && <P src={K('shop')} x={290} y={330} h={130} bottom sc={pop(f, site)} filter={glowF(COL.yellow, shopGlow)} />}
            {f >= site && <P src={PO('l02_10')} x={128} y={384} h={56} sc={pop(f, site + 2)} />}
            {vcOp > 0 && <WSvg op={vcOp}><circle cx={vc[0]} cy={vc[1]} r={72} fill="rgba(255,255,255,0.18)" stroke={COL.blue} strokeWidth={5} strokeDasharray="12 8" strokeDashoffset={-f * 1.5} /></WSvg>}
            {f >= prof && (
              <div style={{position: 'absolute', left: 380, top: 170, width: 130, height: 170, transform: `scale(${pop(f, prof)})`, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 14, overflow: 'hidden', boxSizing: 'border-box', boxShadow: '0 5px 0 rgba(33,41,63,0.10)'}}>
                <div style={{position: 'absolute', left: 0, top: 0, width: 130, height: 28, background: COL.blue, borderBottom: `3px solid ${NAVY}`}} />
                <Img src={staticFile(K('olga') + '.png')} style={{position: 'absolute', left: 61 - wOf(K('olga'), 92) / 2, top: 30, width: wOf(K('olga'), 92), height: 92}} />
                <div style={{position: 'absolute', left: 12, top: 128, width: 72, height: 8, borderRadius: 4, background: '#C2CCDC'}} />
                <div style={{position: 'absolute', left: 12, top: 144, width: 52, height: 8, borderRadius: 4, background: '#C2CCDC'}} />
                <svg width={30} height={28} style={{position: 'absolute', left: 88, top: 128}}><path d="M15 25 C 4 17, 2 10, 6 6 C 10 2, 14 4, 15 8 C 16 4, 20 2, 24 6 C 28 10, 26 17, 15 25 Z" fill={COL.red} stroke={NAVY} strokeWidth={2.5} /></svg>
              </div>
            )}
            {[0, 1].map((k) => {
              const a = prof + 16 + k * 7, t = clamp01((f - a) / 18);
              if (f < a || t >= 1) return null;
              const [x, y] = arcPt(t, 445 + k * 20, 200, 160, 455, 150);
              return <WSvg key={'i' + k}>{k ? <Brief x={x} y={y} /> : <Cake x={x} y={y} />}</WSvg>;
            })}
            {/* 2 weaponization */}
            {f >= gift && <P src={L1('gift_open')} x={690} y={360} h={170} bottom sc={pop(f, gift)} op={1 - prog(f, gift + 16, 8)} rot={osc(f, 0.5, 3)} />}
            {f >= gift + 16 && <P src={L1('gift_closed')} x={690} y={360} h={160} bottom op={prog(f, gift + 16, 8)} sy={1 + 0.07 * pulse(f, gift + 24, 1, 10)} />}
            {f >= gift + 26 && (
              <div style={{position: 'absolute', left: 595, top: 121, width: 190, height: 80, opacity: clamp01((785 - cam - 120) / 150), transform: `scale(${pop(f, gift + 26)}) rotate(${4 * osc(f, 1.6, 1)}deg)`, transformOrigin: '50% 100%'}}>
                <svg width={190} height={80} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}><line x1={95} y1={48} x2={95} y2={80} stroke={NAVY} strokeWidth={3} /></svg>
                <div style={{position: 'absolute', left: 0, top: 0, width: 190, height: 48, boxSizing: 'border-box', background: '#FFF4C2', border: `3px solid ${NAVY}`, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Menlo, "DejaVu Sans Mono", monospace', fontWeight: 800, fontSize: 26, color: NAVY}}>invoice.pdf</div>
              </div>
            )}
            {/* 3 delivery */}
            {f >= mail && (
              <Mon x={1020} y={270} w={200} h={150} sc={pop(f, mail)} scr="#F4F7FC">
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{position: 'absolute', left: 10, top: 10 + i * 30, width: 166, height: 24, borderRadius: 6, background: '#E3E8F1', display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 6}}>
                    <div style={{width: 18, height: 13, background: '#fff', border: `2px solid ${NAVY}`, borderRadius: 2}} />
                    <div style={{width: 90 - i * 18, height: 6, borderRadius: 3, background: '#B7C1D3'}} />
                  </div>
                ))}
                {f >= mail + 30 && (
                  <div style={{position: 'absolute', left: 10, top: 100, width: 166, height: 26, borderRadius: 6, background: COL.yellow, border: `2px solid ${NAVY}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 5, opacity: Math.floor((f - mail - 30) / 7) % 2 === 0 || f > mail + 58 ? 1 : 0.45}}>
                    <svg width={18} height={18}><circle cx={9} cy={9} r={7.5} fill="#fff" stroke={COL.red} strokeWidth={3} /><circle cx={9} cy={9} r={2.5} fill={COL.red} /></svg>
                    <div style={{width: 96, height: 6, borderRadius: 3, background: NAVY, opacity: 0.6}} />
                  </div>
                )}
              </Mon>
            )}
            {f >= mail + 6 && et < 1 && <P src={PO('l12_8')} x={ex} y={ey} h={70} sc={es} op={et < 0.86 ? 1 : 1 - (et - 0.86) / 0.14} rot={lerp(-12, 18, et)} />}
            {/* 4 exploitation */}
            {f >= open && <P src={K('olga')} x={1290} y={370} h={250} bottom sc={pop(f, open)} />}
            {f >= open + 4 && (
              <Mon x={1450} y={285} w={150} h={115} sc={pop(f, open + 4)} scr={scr4}>
                {f < run ? <Ic n="gift" x={69} y={50} s={50} /> : <Img src={staticFile(L1('gift_open') + '.png')} style={{position: 'absolute', left: 69 - wOf(L1('gift_open'), 66) / 2, top: 18, width: wOf(L1('gift_open'), 66), height: 66, transform: `scale(${pop(f, run, 240, 11)})`}} />}
                {f >= open + 10 && f < run + 6 && (
                  <svg width={26} height={30} style={{position: 'absolute', left: lerp(108, 72, cur), top: lerp(84, 50, cur) + click, overflow: 'visible'}}>
                    <path d="M 2 2 L 2 24 L 8 18 L 13 28 L 17 26 L 12 16 L 21 16 Z" fill="#fff" stroke={NAVY} strokeWidth={2.5} strokeLinejoin="round" />
                  </svg>
                )}
              </Mon>
            )}
            <Burst f={f} at={run} x={1450} y={280} r={50} color={COL.yellow} n={10} />
            {/* 5 installation */}
            {f >= door && <WSvg><g transform={`translate(1610 370) scale(${pop(f, door)}) translate(-1610 -370)`}><Tower x={1565} y={220} w={90} h={150} led={COL.green} /></g></WSvg>}
            {f >= door + 6 && (
              <div style={{position: 'absolute', left: 1600, top: 0, width: 320, height: 370, overflow: 'hidden'}}>
                <P src={L1('secret_door')} x={165} y={370 + (1 - soft(f, door + 6)) * 180} h={170} bottom filter={glowF(COL.yellow, f >= door + 22 ? 0.45 + 0.25 * osc(f, 0.9, 1) : 0)} />
              </div>
            )}
            {f >= door + 22 && <WSvg op={fadeIn(f, door + 22, 8)}><line x1={1684} y1={300} x2={1662} y2={300} stroke={NAVY} strokeWidth={4} strokeDasharray="6 5" /></WSvg>}
            {/* 6 command and control */}
            {f >= call && (
              <Mon x={1935} y={290} w={130} h={100} sc={pop(f, call)} scr="#DCEBFF">
                <Ic n="phone" x={59} y={44} s={44} rot={f >= call + 8 && Math.floor((f - call) / 20) % 2 === 0 ? 14 * Math.sin((f - call) * 1.9) : 0} />
              </Mon>
            )}
            {f >= call + 6 && <P src={PO('l13_3')} x={2115} y={345} h={150} bottom sc={pop(f, call + 6)} />}
            {f >= call + 10 && <Ic n="skull" x={2115} y={300} s={34} op={0.55 + 0.45 * Math.abs(osc(f, 1, 1))} sc={pop(f, call + 10)} />}
            {f >= call + 12 && (
              <WSvg>
                {[0, 1, 2].map((i) => <path key={i} d={`M ${2010 + i * 9} ${250 + i * 0} A ${9 + i * 7} ${9 + i * 7} 0 0 1 ${2010 + i * 9} ${274}`} transform={`translate(${-i * 2} ${-i * 0})`} fill="none" stroke={COL.teal} strokeWidth={4} strokeLinecap="round" opacity={0.3 + 0.7 * clamp01(Math.sin(((f - call) / 10) - i * 0.9))} />)}
              </WSvg>
            )}
            {f >= call + 16 && Array.from({length: 12}, (_, k) => {
              const a = call + 16 + k * 20, t = clamp01((f - a) / 14);
              if (f < a || t >= 1) return null;
              return <Packet key={k} x={lerp(2052, 2004, t)} y={316} s={0.8} bad />;
            })}
            {/* 7 actions on objectives */}
            {f >= enc && <P src={K('ransom_screen')} x={2300} y={360} h={180} bottom sc={pop(f, enc)} filter={glowF(COL.red, 0.3 + 0.4 * pulse(f, enc, 3, 14))} />}
            {[210, 275, 340].map((y, k) => f >= enc + 8 + 4 * k && <Doc key={k} x={2455} y={y} sc={pop(f, enc + 8 + 4 * k)} lock={f >= enc + 20 + 6 * k ? pop(f, enc + 20 + 6 * k, 260, 12) : 0} />)}
            {/* station chips */}
            {KCH.map(([en, ru], i) => <Chip key={'c' + i} f={f} a={l[i]} out={chipOut(i)} x={KCX[i]} y={540} en={en} ru={ru} />)}
          </div>
          </div>
        </div>
        <Svg><rect x={390} y={250} width={1160} height={600} rx={30} fill="none" stroke={NAVY} strokeWidth={5} /></Svg>
        <TC f={f} a={ckc} out={l[5] - 8} term="Cyber Kill Chain" def="Seven steps a threat actor must complete to reach the goal." hl={['Seven steps']} ru="семь шагов атаки: от разведки до цели" />
        <TC f={f} a={l[5]} out={l[6] - 8} term="Command and Control (CnC)" def="The infected host contacts the attacker's server for commands." hl={["contacts the attacker's server"]} ru="компьютер сам выходит на связь с хакером" />
        <TC f={f} a={l[6]} term="Actions on Objectives" def="The attacker achieves the original goal: data theft, DDoS, spam, crypto-mining." hl={['original goal']} ru="хакер добивается цели — у «Пончика»: шифрование и выкуп" />
      </>
    );
  },
  bot: (f) => {
    const ch = C('b12.chain'), ckc = C('b12.ckc'), l = kcCues(), site = C('b13.site'), prof = C('b13.prof'), gift = C('b14.gift'), mail = C('b15.mail'), open = C('b16.open'), door = C('b17.door'), call = C('b18.call'), enc = C('b19.enc'), zA = kcZA();
    return B({
      pose: ps(f, [[0, 'explain'], [ch, 'point'], [ckc, 'explain'], [l[0], 'point'], [l[1], 'explain'], [l[2], 'point'], [l[3], 'explain'], [l[4], 'point'], [l[5], 'explain'], [call, 'think'], [l[6], 'point'], [zA, 'explain']]),
      emo: em(f, [[0, 'neutral'], [enc, 'worried'], [zA + 30, 'neutral']]),
      gaze: gz(f, [[0, [970, 550]], [ch, kcScr(f, 110, 450)], [l[0], kcScr(f, 360, 435)], [site, kcScr(f, 290, 265)], [prof, kcScr(f, 445, 255)], [l[1], kcScr(f, 690, 435)], [gift, kcScr(f, 690, 280)], [l[2], kcScr(f, 1020, 435)], [mail, kcScr(f, 1020, 270)], [l[3], kcScr(f, 1350, 435)], [open, kcScr(f, 1450, 285)], [l[4], kcScr(f, 1680, 435)], [door, kcScr(f, 1765, 290)], [l[5], kcScr(f, 2010, 435)], [call, kcScr(f, 2060, 290)], [l[6], kcScr(f, 2340, 435)], [enc, kcScr(f, 2300, 270)], [zA, [970, 600]]]),
    });
  },
  stu: (f) => {
    const gift = C('b14.gift'), run = C('b16.run'), door = C('b17.door'), call = C('b18.call'), enc = C('b19.enc'), zA = kcZA(), l = kcCues();
    return S({
      pose: ps(f, [[0, 'idle'], [gift, 'think'], [run, 'idle'], [door, 'shrug'], [call, 'idle'], [enc, 'panic'], [zA + 8, 'think']]),
      emo: em(f, [[0, 'neutral'], [gift, 'think'], [run, 'surprised'], [door, 'worried'], [call, 'worried'], [enc, 'worried'], [zA + 8, 'think']]),
      gaze: gz(f, [[0, [970, 550]], [l[1], kcScr(f, 690, 280)], [l[3], kcScr(f, 1450, 285)], [door, kcScr(f, 1765, 290)], [call, kcScr(f, 2060, 290)], [enc, kcScr(f, 2300, 270)], [zA, [970, 600]]]),
      jump: hop(f, run, 12, 22),
    });
  },
};

/* =================================================================== 5 BREAKLINK: cut one link */
const BX = [470, 640, 810, 980, 1150, 1320, 1490];
const BPIC: {src: string; h: number; y: number; bottom?: boolean}[] = [
  {src: PO('l02_10'), h: 64, y: 440}, {src: L1('gift_closed'), h: 80, y: 435}, {src: PO('l12_8'), h: 48, y: 440}, {src: K('olga'), h: 100, y: 475, bottom: true},
  {src: L1('secret_door'), h: 86, y: 475, bottom: true}, {src: PO('l13_3'), h: 80, y: 475, bottom: true}, {src: K('ransom_screen'), h: 88, y: 475, bottom: true},
];
const BFALL = [-10, 16, -14];
function BoltCutter({x, y, h = 220, close = 0, sc = 1, glow = 0}: {x: number; y: number; h?: number; close?: number; sc?: number; glow?: number}) {
  // two halves of the cutter picture rotate around the pivot so that the jaws close
  if (sc <= 0.001) return null;
  const w = wOf(L('bolt_cutter'), h);
  const half = (side: 0 | 1) => (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, clipPath: side ? 'inset(0 0 0 50%)' : 'inset(0 50% 0 0)', transform: `rotate(${(side ? -1 : 1) * 5 * close}deg)`, transformOrigin: '50% 30%'}}>
      <Img src={staticFile(L('bolt_cutter') + '.png')} style={{width: w, height: h}} />
    </div>
  );
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${sc})`, transformOrigin: `${x}px ${y + h / 2}px`, filter: glowF(COL.green, glow)}}>
      {half(0)}{half(1)}
    </div>
  );
}

const breaklink: SceneDef = {
  id: 'breaklink',
  tint: ['#F6F9EC', '#E4EDC9'],
  Stage: ({f}) => {
    const sum = C('s04.sum'), yes = C('b20.yes'), cut = C('b20.cut'), ol = Math.max(C('b20.olga'), cut + 34), early = C('b21.early');
    const snap = cut + 12, brk = cut + 14;
    const cy = 735 - 30 * prog(f, cut + 4, 8);
    const close = prog(f, snap, 5) * (1 - prog(f, brk + 24, 10));
    const glide = -20 * prog(f, early + 20, 14);
    const bob = (i: number) => hop(f, yes + 2 * i, 12, 10);
    const runG = (i: number) => (f >= sum + 6 * i && f < sum + 6 * i + 8 ? 1 : 0);
    const fallT = (k: number) => clamp01((f - (brk + 2 + 3 * k)) / 16);
    const fallDY = (k: number) => {
      const t = fallT(k), a = brk + 2 + 3 * k + 16;
      return 230 * t * t - (f >= a ? 14 * Math.sin(Math.PI * clamp01((f - a) / 10)) : 0);
    };
    const olS = 1 + 0.2 * prog(f, ol, 8) * (1 - prog(f, early, 8));
    const olG = f >= ol ? 0.55 * (1 - prog(f, early + 10, 14)) + 0.3 * pulse(f, ol, 2, 14) : 0;
    const barP = prog(f, early, 18);
    const knobX = lerp(1538, 540, prog(f, early + 20, 30));
    const deb = prog(f, brk, 14);
    const ringCol = (i: number, grey: number) => (i === 6 ? (grey > 0 ? '#9C8A8C' : '#B8434A') : grey > 0 ? '#B9BEC8' : STEEL);
    return (
      <>
        {/* damage bar */}
        {f >= early && (
          <Svg>
            <defs>
              <linearGradient id="p14dmg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={COL.green} /><stop offset="0.5" stopColor={COL.yellow} /><stop offset="1" stopColor={COL.red} /></linearGradient>
              <clipPath id="p14dmgc"><rect x={404} y={320} width={1152 * barP} height={44} /></clipPath>
            </defs>
            <g clipPath="url(#p14dmgc)"><rect x={410} y={330} width={1140} height={22} rx={11} fill="url(#p14dmg)" stroke={NAVY} strokeWidth={4} /></g>
            {f >= early + 20 && <circle cx={knobX} cy={341} r={12} fill="#fff" stroke={NAVY} strokeWidth={4} />}
          </Svg>
        )}
        {[0, 1].map((k) => {
          const a = early + 6 + k * 6;
          if (f < a) return null;
          return (
            <div key={k} style={{position: 'absolute', left: k ? 1440 : 520, top: 278, transform: `translate(-50%,-50%) scale(${pop(f, a)})`, fontFamily: FONT, textAlign: 'center', whiteSpace: 'nowrap'}}>
              <div style={{fontSize: 26, fontWeight: 800, color: k ? '#C23B40' : '#3C8A2E', lineHeight: 1.1}}>{k ? 'more damage' : 'less damage'}</div>
              <div style={{fontSize: 20, fontWeight: 600, color: GR}}>{k ? 'больше вреда' : 'меньше вреда'}</div>
            </div>
          );
        })}
        {/* the chain: links 1-3, the left half of link 4 */}
        <Svg>
          <defs>
            <clipPath id="p14L4"><rect x={900} y={500} width={80} height={120} /></clipPath>
            <clipPath id="p14R4"><rect x={980} y={500} width={80} height={120} /></clipPath>
          </defs>
          {[0, 1, 2].map((i) => [73, 97].map((d, k) => <Conn key={i * 2 + k} x={BX[i] + d} y={560 + bob(i)} w={34} h={14} />))}
          {[0, 1, 2].map((i) => <Link key={i} x={BX[i]} y={560 + bob(i)} w={120} h={74} sw={18} n={i + 1} br={17} glow={glowF(COL.yellow, runG(i))} />)}
          {f < brk ? (
            <Link x={BX[3]} y={560 + bob(3)} w={120} h={74} sw={18} n={4} br={17} glow={glowF(COL.yellow, runG(3) + pulse(f, snap, 1, 10))} />
          ) : (
            <>
              <g transform={`rotate(${8 * prog(f, brk, 10)} 920 560)`}><g clipPath="url(#p14L4)"><Link x={BX[3]} y={560} w={120} h={74} sw={18} n={4} br={17} /></g></g>
              {deb < 1 && <g transform={`translate(${14 * deb} ${120 * deb * deb}) rotate(${-40 * deb} 1040 560)`} opacity={1 - deb}><g clipPath="url(#p14R4)"><Link x={BX[3]} y={560} w={120} h={74} sw={18} /></g></g>}
            </>
          )}
          {/* connectors right of the cut: debris after the break */}
          {[3, 4, 5].map((i) => [73, 97].map((d, k) => f < brk ? <Conn key={i * 2 + k} x={BX[i] + d} y={560 + bob(i)} w={34} h={14} /> : deb < 1 ? <Conn key={i * 2 + k} x={BX[i] + d + 10 * deb * (k ? 1 : -1)} y={560 + 150 * deb * deb} w={34} h={14} rot={90 * deb * (k ? 1 : -1)} op={1 - deb} /> : null))}
        </Svg>
        <Burst f={f} at={brk} x={980} y={560} r={46} color={ORANGE} n={11} />
        <Burst f={f} at={brk + 2} x={980} y={560} r={28} color={COL.yellow} n={7} />
        {/* pictures 1-4 above the links */}
        {BPIC.slice(0, 4).map((p, i) => (
          <P key={i} src={p.src} x={BX[i]} y={p.y + bob(i) + (i === 3 && f >= brk ? 0 : 0)} h={p.h} bottom={p.bottom} sc={i === 3 ? olS : 1} filter={i === 3 ? glowF(COL.green, olG) : glowF(COL.yellow, runG(i) * 0.8)} />
        ))}
        {f >= ol + 6 && f < early + 30 && <div style={{position: 'absolute', left: 0, top: 0, opacity: outF(f, early + 22)}}><Check f={f} at={ol + 6} x={1062} y={410} size={50} /></div>}
        {/* links 5-7 with their pictures fall down after the cut */}
        {[4, 5, 6].map((i, k) => {
          const t = fallT(k), dy = f < brk ? bob(i) : fallDY(k), rot = BFALL[k] * t, grey = t;
          const p = BPIC[i];
          return (
            <div key={i} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translateY(${dy}px) rotate(${rot}deg)`, transformOrigin: `${BX[i]}px 560px`}}>
              <Svg><Link x={BX[i]} y={560} w={120} h={74} sw={18} n={i + 1} br={17} col={ringCol(i, grey)} glow={glowF(i === 6 ? COL.red : COL.yellow, i === 6 ? pulse(f, sum + 42, 2, 10) : runG(i))} /></Svg>
              <P src={p.src} x={BX[i]} y={p.y} h={p.h} bottom={p.bottom} op={1 - 0.15 * grey} filter={grey > 0 ? `grayscale(${0.55 * grey})` : glowF(COL.yellow, runG(i) * 0.8)} />
            </div>
          );
        })}
        {f >= cut && <BoltCutter x={980 + glide} y={cy} close={close} sc={pop(f, cut, 200, 12)} glow={f >= early + 20 ? 0.4 + 0.35 * pulse(f, early + 20, 3, 14) : 0} />}
        <TC f={f} a={cut} term="Break the chain" def="The attacker succeeds only after all seven steps: stop him as early as possible." hl={['all seven', 'as early as possible']} ru="порви любое звено — атака сорвётся" />
      </>
    );
  },
  bot: (f) => {
    const s4 = LS('s04'), yes = C('b20.yes'), cut = C('b20.cut'), ol = Math.max(C('b20.olga'), cut + 34), early = C('b21.early');
    return B({
      pose: ps(f, [[0, 'explain'], [s4, 'idle'], [yes, 'explain'], [cut, 'point'], [ol, 'point'], [early, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [yes, 'happy'], [cut, 'neutral'], [ol, 'happy'], [early, 'proud']]),
      gaze: gz(f, [[0, [980, 560]], [s4, STU_EYE()], [yes, [980, 560]], [cut, [980, 680]], [ol, [980, 420]], [early, [980, 341]]]),
    });
  },
  stu: (f) => {
    const sum = C('s04.sum'), cut = C('b20.cut'), early = C('b21.early');
    return S({
      pose: ps(f, [[0, 'think'], [sum, 'hand'], [cut, 'idle'], [early, 'thumb']]),
      emo: em(f, [[0, 'think'], [sum, 'think'], [cut, 'surprised'], [early, 'happy']]),
      gaze: gz(f, [[0, [980, 560]], [sum, BOT_EYE()], [cut, [980, 620]], [early, [980, 341]]]),
      jump: hop(f, cut + 14, 12, 24) + hop(f, early + 4, 12, 16),
    });
  },
};

/* =================================================================== 6 SIGNS: «before» and «already» */
function Flame({x, y, s = 1, f}: {x: number; y: number; s?: number; f: number}) {
  const k = 1 + 0.12 * Math.sin(f * 0.9), j = 0.1 * Math.sin(f * 1.3);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (1 - j * 0.3)} ${s * k})`}>
      <path d="M 0 -30 C 12 -16, 16 -6, 14 4 C 12 12, 6 16, 0 16 C -6 16, -12 12, -14 4 C -16 -6, -8 -12, -4 -22 C -2 -14, 2 -12, 0 -30 Z" fill={ORANGE} stroke={NAVY} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M 0 -12 C 6 -4, 7 4, 4 9 C 2 12, -2 12, -4 9 C -7 4, -4 -4, 0 -12 Z" fill={COL.yellow} />
    </g>
  );
}
function SideTitle({f, a, x, en, ru, col, bump = 0}: {f: number; a: number; x: number; en: string; ru: string; col: string; bump?: number}) {
  if (f < a) return null;
  const p = pop(f, a, 170, 12);
  return (
    <div style={{position: 'absolute', left: x, top: 290, transform: `translate(-50%,-50%) scale(${p * (1 + 0.08 * bump)})`, textAlign: 'center', fontFamily: FONT, whiteSpace: 'nowrap'}}>
      <div style={{fontSize: 52, fontWeight: 900, color: col, WebkitTextStroke: `2px ${NAVY}`, paintOrder: 'stroke fill', lineHeight: 1.05}}>{en}</div>
      <div style={{fontSize: 24, fontWeight: 600, color: GR}}>{ru}</div>
    </div>
  );
}

const signs: SceneDef = {
  id: 'signs',
  tint: ['#F5F2EE', '#E5DDD2'],
  Stage: ({f}) => {
    const q = C('b22.q'), pre = C('b22.pre'), scan = C('b22.scan'), ind = C('b23.ind'), ids = C('b23.ids'), sum = C('s05.sum'), yes = C('b24.yes');
    const pan = fadeIn(f, q + 6, 10);
    const stops: [number, number, string, number, number][] = [[723, 706, '22', 723, 676], [814, 706, '80', 814, 676], [870, 728, '443', 872, 704]];
    const sa = (k: number) => scan + 4 + k * 22;
    let tx = 700, ty = 760;
    stops.forEach(([x, y], k) => { const t = prog(f, sa(k), 8); if (t > 0) { tx = lerp(tx, x, t); ty = lerp(ty, y, t); } });
    const lightOn = f >= scan;
    const bumpL = pulse(f, yes, 1, 14), bumpR = pulse(f, yes, 1, 14);
    const glowL = Math.max(pulse(f, sum, 1, 18), pulse(f, yes, 1, 18)), glowR = Math.max(pulse(f, sum + 16, 1, 18), pulse(f, yes, 1, 18));
    const sirenOn = f >= ids + 4;
    return (
      <>
        {/* divider */}
        {f >= q && <Svg><line x1={960} y1={250} x2={960} y2={250 + 560 * prog(f, q, 16)} stroke={NAVY} strokeOpacity={0.35} strokeWidth={5} strokeDasharray="14 12" /></Svg>}
        {/* left panel: night, someone tries the doors */}
        <div style={{position: 'absolute', left: 410, top: 355, width: 520, height: 465, borderRadius: 26, overflow: 'hidden', opacity: pan, border: `4px solid ${NAVY}`, boxSizing: 'border-box', background: 'linear-gradient(180deg, #1C2546 0%, #33406E 100%)', boxShadow: `0 0 ${30 * glowL}px ${12 * glowL}px ${COL.blue}aa`}}>
          <svg width={520} height={465} style={{position: 'absolute', left: -4, top: -4}}>
            {[[60, 50], [150, 90], [260, 40], [380, 80], [470, 30], [90, 150], [430, 160]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.5 + (i % 2)} fill="#fff" opacity={0.5 + 0.5 * Math.abs(osc(f, 1.4 + i * 0.3, 1))} />)}
            <circle cx={440} cy={95} r={26} fill="#FFF3C4" opacity={0.9} />
            <circle cx={452} cy={88} r={24} fill="#2A355E" />
            <rect x={0} y={445} width={520} height={30} fill="#26304F" />
          </svg>
        </div>
        {/* right panel: day, it is already happening */}
        <div style={{position: 'absolute', left: 990, top: 355, width: 520, height: 465, borderRadius: 26, overflow: 'hidden', opacity: pan, border: `4px solid ${NAVY}`, boxSizing: 'border-box', background: 'linear-gradient(180deg, #FFF6E2 0%, #FFE3B8 100%)', boxShadow: `0 0 ${30 * glowR}px ${12 * glowR}px ${COL.red}aa`}}>
          <svg width={520} height={465} style={{position: 'absolute', left: -4, top: -4}}>
            <rect x={0} y={445} width={520} height={30} fill="#E8CFA0" />
          </svg>
        </div>
        {/* left content */}
        {f >= pre && (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: fadeIn(f, pre + 4, 10)}}>
            <P src={K('factory')} x={790} y={800} h={260} bottom filter="brightness(0.55) saturate(0.8)" />
            <Svg>
              {[723, 767, 814].map((x, i) => <rect key={i} x={x - 16} y={697} width={32} height={18} rx={3} fill="#FFE27A" opacity={0.85} style={{filter: 'blur(1px)'}} />)}
            </Svg>
            <P src={K('hacker')} x={530} y={800 + Math.abs(osc(f, 0.6, 3))} h={200} bottom />
            {lightOn && (
              <Svg op={fadeIn(f, scan, 3)}>
                <polygon points={`640,684 640,698 ${tx},${ty + 26} ${tx},${ty - 26}`} fill="#FFF2A8" opacity={0.42} />
                <ellipse cx={tx} cy={ty} rx={24} ry={20} fill="#FFF6C8" opacity={0.65} />
              </Svg>
            )}
            <P src={PO('l04_3')} x={612} y={691} h={36} />
            <Svg>
              {stops.map(([, , t, nx, ny], k) => f >= sa(k) + 8 && (
                <text key={k} x={nx} y={ny} textAnchor="middle" fontFamily='Menlo, "DejaVu Sans Mono", monospace' fontWeight={800} fontSize={28} fill="#fff" stroke={NAVY} strokeWidth={5} paintOrder="stroke" opacity={fadeIn(f, sa(k) + 8, 4)} transform={`translate(${nx} ${ny}) scale(${pop(f, sa(k) + 8, 240, 12)}) translate(${-nx} ${-ny})`}>{t}</text>
              ))}
            </Svg>
          </div>
        )}
        {/* right content */}
        {f >= ind && (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: fadeIn(f, ind + 4, 10)}}>
            <Svg>
              {sirenOn && <rect x={1416} y={504} width={9} height={180} rx={4} fill="#8A94AB" stroke={NAVY} strokeWidth={3} />}
            </Svg>
            <P src={K('factory')} x={1180} y={800} h={260} bottom />
            <Svg>
              <Flame x={1157} y={712} s={0.62} f={f} />
              {Array.from({length: 6}, (_, k) => {
                const t = (((f - ind) / 70 + k / 6) % 1 + 1) % 1;
                return <Puff key={k} x={1150 + 26 * Math.sin(t * 5 + k) - 10 * t} y={lerp(690, 392, t)} r={lerp(10, 26, t)} op={(1 - t) * 0.85 * clamp01((f - ind - 4 - k * 6) / 8)} col="#B8BFCC" />;
              })}
            </Svg>
            {sirenOn && (
              <>
                <Svg op={Math.floor((f - ids) / 6) % 2 === 0 ? 1 : 0.35}>
                  {[-60, -30, 0, 30, 60].map((a, i) => {
                    const r = (a * Math.PI) / 180;
                    return <line key={i} x1={1420 + Math.sin(r) * 48} y1={462 - Math.cos(r) * 48} x2={1420 + Math.sin(r) * 70} y2={462 - Math.cos(r) * 70} stroke={COL.red} strokeWidth={6} strokeLinecap="round" />;
                  })}
                </Svg>
                <P src={PO('l12_9')} x={1420} y={468} h={76} sc={pop(f, ids + 4)} filter={glowF(COL.red, 0.4 + 0.4 * Math.abs(osc(f, 0.5, 1)))} />
              </>
            )}
            {f >= ids + 10 && <P src={L1('zombie_pc')} x={1420 + shake(f, ids + 16, 20, 6)} y={800} h={130} bottom sc={pop(f, ids + 10)} />}
          </div>
        )}
        <SideTitle f={f} a={pre} x={660} en="Precursor" ru="беда возможна" col={COL.blue} bump={bumpL} />
        <SideTitle f={f} a={ind} x={1260} en="Indicator" ru="беда уже идёт" col={COL.red} bump={bumpR} />
        <TC f={f} a={pre} out={ind - 8} term="Precursor" def="A sign that an incident might occur in the future, e.g. a port scan in the logs." hl={['might occur']} ru="знак: атака возможна" />
        <TC f={f} a={ind} term="Indicator" def="A sign that an incident has occurred or is occurring: IDS alert, infected host." hl={['has occurred or is occurring']} ru="знак: атака уже была или идёт" />
      </>
    );
  },
  bot: (f) => {
    const q = C('b22.q'), pre = C('b22.pre'), ind = C('b23.ind'), s5 = LS('s05'), yes = C('b24.yes');
    return B({
      pose: ps(f, [[0, 'explain'], [pre, 'point'], [ind, 'point'], [s5, 'idle'], [yes, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [ind, 'worried'], [s5, 'neutral'], [yes, 'happy']]),
      gaze: gz(f, [[0, STU_EYE()], [q + 30, [960, 560]], [pre, [670, 640]], [ind, [1250, 640]], [s5, STU_EYE()], [yes, [960, 560]]]),
    });
  },
  stu: (f) => {
    const pre = C('b22.pre'), ids = C('b23.ids'), sum = C('s05.sum'), yes = C('b24.yes');
    return S({
      pose: ps(f, [[0, 'think'], [ids, 'idle'], [sum, 'hand'], [yes, 'thumb']]),
      emo: em(f, [[0, 'think'], [ids, 'surprised'], [sum, 'think'], [yes, 'happy']]),
      gaze: gz(f, [[0, BOT_EYE()], [pre, [670, 640]], [ids, [1300, 600]], [sum, BOT_EYE()], [yes, [960, 560]]]),
      jump: hop(f, ids + 6, 12, 24),
    });
  },
};

/* =================================================================== 7 DIAMOND: handwriting and the diamond */
const DT: P2 = [960, 370], DR: P2 = [1220, 580], DB: P2 = [960, 790], DL: P2 = [700, 580];
function Bullseye({x, y, r = 20}: {x: number; y: number; r?: number}) {
  return <g><circle cx={x} cy={y} r={r} fill="#fff" stroke={NAVY} strokeWidth={3} /><circle cx={x} cy={y} r={r * 0.62} fill={COL.red} stroke={NAVY} strokeWidth={2.5} /><circle cx={x} cy={y} r={r * 0.24} fill="#fff" stroke={NAVY} strokeWidth={2} /></g>;
}
function ListIc({x, y}: {x: number; y: number}) {
  return <g>{[0, 1, 2].map((i) => <g key={i}><circle cx={x - 13} cy={y - 12 + i * 12} r={3.5} fill={NAVY} /><rect x={x - 6} y={y - 14.5 + i * 12} width={22} height={5} rx={2.5} fill={NAVY} /></g>)}</g>;
}
const spiralD = (cx: number, cy: number, r: number, turns = 2.6) => {
  let d = '';
  for (let i = 0; i <= 60; i++) {
    const t = i / 60, a = t * turns * Math.PI * 2, rr = r * (0.12 + 0.88 * t);
    d += `${i ? 'L' : 'M'} ${(cx + Math.cos(a) * rr * 1.5).toFixed(1)} ${(cy + Math.sin(a) * rr * 0.8).toFixed(1)} `;
  }
  return d;
};
const loopD = (cx: number, cy: number) => `M ${cx - 48} ${cy + 10} C ${cx - 30} ${cy - 34}, ${cx - 6} ${cy + 34}, ${cx} ${cy} C ${cx + 8} ${cy - 34}, ${cx + 30} ${cy + 30}, ${cx + 48} ${cy - 8}`;
const zigD = (cx: number, cy: number) => `M ${cx - 48} ${cy + 10} L ${cx - 30} ${cy - 14} L ${cx - 10} ${cy + 12} L ${cx + 10} ${cy - 14} L ${cx + 30} ${cy + 12} L ${cx + 48} ${cy - 10}`;
const handD = (x0: number, x1: number, y: number) => {
  let d = `M ${x0} ${y}`;
  for (let x = x0 + 12; x <= x1; x += 12) d += ` Q ${x - 6} ${y - 7 + ((x / 12) % 2) * 3} ${x} ${y + ((x / 12) % 3) - 1}`;
  return d;
};
/** crystal rhombus centred at (960, 580) (svg group content) */
function Crystal({draw, fill, f}: {draw: number; fill: number; f: number}) {
  const pts = [DT, DR, DB, DL];
  const C0: P2 = [960, 580];
  const inner = pts.map(([x, y]) => [lerp(960, x, 0.42), lerp(580, y, 0.42)] as P2);
  const per = 2 * Math.hypot(260, 210) * 2;
  const tri = (a: P2, b: P2, col: string, k: number) => <path key={col + k} d={`M ${C0[0]} ${C0[1]} L ${a[0]} ${a[1]} L ${b[0]} ${b[1]} Z`} fill={col} opacity={fill} />;
  const sh = ((f / 50) % 1) * 1.6 - 0.3;
  return (
    <g>
      <defs>
        <clipPath id="p14rh"><path d={`M ${DT[0]} ${DT[1]} L ${DR[0]} ${DR[1]} L ${DB[0]} ${DB[1]} L ${DL[0]} ${DL[1]} Z`} /></clipPath>
      </defs>
      {tri(DT, DR, '#E3F2FF', 0)}{tri(DR, DB, '#B6DAF5', 1)}{tri(DB, DL, '#CBE6FA', 2)}{tri(DL, DT, '#F2FAFF', 3)}
      {fill > 0 && (
        <g opacity={fill} clipPath="url(#p14rh)">
          {pts.map((p, i) => <line key={i} x1={C0[0]} y1={C0[1]} x2={p[0]} y2={p[1]} stroke="#fff" strokeWidth={3} />)}
          <path d={`M ${inner.map((p) => p.join(' ')).join(' L ')} Z`} fill="rgba(255,255,255,0.35)" stroke="#fff" strokeWidth={3} />
          <rect x={700 + 520 * sh} y={340} width={46} height={480} fill="#fff" opacity={0.35} transform={`rotate(24 ${700 + 520 * sh} 580)`} />
        </g>
      )}
      <path d={`M ${DT[0]} ${DT[1]} L ${DR[0]} ${DR[1]} L ${DB[0]} ${DB[1]} L ${DL[0]} ${DL[1]} Z`} fill="none" stroke={NAVY} strokeWidth={5} strokeLinejoin="round" strokeDasharray={per} strokeDashoffset={per * (1 - draw)} />
    </g>
  );
}
/** a small crystal rhombus 64×56 centred at (x, y) */
const MiniRh: React.FC<{x: number; y: number; sc?: number; glow?: number}> = ({x, y, sc = 1, glow = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} style={{filter: glowF(COL.yellow, glow)}}>
    <path d="M 0 -28 L 32 0 L 0 28 L -32 0 Z" fill="#CBE6FA" stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
    <path d="M 0 -28 L 32 0 L 0 0 Z" fill="#E3F2FF" /><path d="M 0 28 L 32 0 L 0 0 Z" fill="#B6DAF5" />
    <path d="M 0 -28 L 32 0 L 0 28 L -32 0 Z" fill="none" stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
  </g>
);

const diamond: SceneDef = {
  id: 'diamond',
  tint: ['#EEF9F8', '#CFEDEA'],
  Stage: ({f}) => {
    const who = C('s06.who'), hand = C('b25.hand'), ttp = C('b25.ttp'), t1 = C('b25.t'), t2 = Math.max(C('b25.tech'), t1 + 6), t3 = Math.max(C('b25.proc'), t2 + 6), cmp = C('b26.cmp'), mitre = C('b26.mitre');
    const dm = C('b27.dm'), adv = C('b27.adv'), cap = C('b27.cap'), inf = C('b28.inf'), vic = C('b28.vic'), thr = C('b29.thread'), kc = C('b29.kc');
    const fl1 = cmp + 26, mi = Math.max(mitre, cmp + 48), match = mi + 10;
    const aOut = 1 - prog(f, dm, 12);
    const sheetRise = (1 - soft(f, hand)) * 430;
    const spir = prog(f, hand + 8, 20);
    const green = f >= match ? 0.45 + 0.3 * pulse(f, match, 2, 14) : 0;
    const magX = 935 + 34 * Math.sin((f - cmp) / 8);
    const pageT = (a: number) => clamp01((f - a) / 10);
    const pageEl = (k: number, turn: number) => {
      const sx = Math.cos(Math.PI * turn);
      if (Math.abs(sx) < 0.02) return null;
      const back = sx < 0;
      return (
        <g key={k} transform={`translate(1262 0) scale(${sx} 1) translate(-1262 0)`}>
          <rect x={1264} y={458} width={134} height={188} rx={6} fill={back ? '#F4EFE2' : '#FFFDF5'} stroke={NAVY} strokeWidth={2.5} />
          {!back && (
            <>
              <path d={k === 0 ? loopD(1331, 505) : k === 1 ? zigD(1331, 505) : spiralD(1331, 505, 26)} fill="none" stroke={k === 0 ? COL.blue : k === 1 ? COL.green : COL.red} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" style={{filter: k === 2 ? glowF(COL.green, green) : undefined}} />
              {[0, 1].map((i) => <rect key={i} x={1286} y={612 + i * 14} width={90 - i * 26} height={5} rx={2.5} fill="#C9D1DF" />)}
            </>
          )}
        </g>
      );
    };
    /* part B */
    const bOn = f >= dm + 12;
    const rd = prog(f, dm + 12, 18), rf = prog(f, dm + 28, 14);
    const sT = prog(f, thr + 4, 18);
    const rhX = lerp(0, 958 - 960, sT), rhY = lerp(0, 622 - 580, sT), rhS = lerp(1, 0.151, sT);
    const pOut = thr;
    const dot = (a: number, p0: P2, p1: P2) => {
      if (f < a) return null;
      const t = prog(f, a, 16);
      return (
        <g key={a + '' + p1[0]}>
          <line x1={p0[0]} y1={p0[1]} x2={lerp(p0[0], p1[0], t)} y2={lerp(p0[1], p1[1], t)} stroke={COL.yellow} strokeWidth={7} strokeLinecap="round" opacity={outF(f, pOut, 10)} />
          {t < 1 && <circle cx={lerp(p0[0], p1[0], t)} cy={lerp(p0[1], p1[1], t)} r={11} fill={COL.yellow} stroke={NAVY} strokeWidth={3} style={{filter: glowF(COL.yellow, 0.8)}} />}
        </g>
      );
    };
    const thrX = lerp(520, 1396, prog(f, kc, 30));
    return (
      <>
        <BigText f={f} at={who} out={hand + 2} x={960} y={540} text="?" size={110} rot={osc(f, 0.8, 8)} />
        {/* ---------------- part A: handwriting and the catalog ---------------- */}
        {f >= hand && aOut > 0 && (
          <Grp op={aOut} sc={1 - 0.1 * prog(f, dm, 12)} ox={960} oy={560}>
            <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 852, overflow: 'hidden'}}>
              <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translateY(${sheetRise}px) rotate(-3deg)`, transformOrigin: '640px 560px'}}>
                <Svg>
                  <rect x={478} y={418} width={340} height={300} rx={12} fill="rgba(33,41,63,0.10)" />
                  <rect x={470} y={410} width={340} height={300} rx={12} fill="#FFFDF5" stroke={NAVY} strokeWidth={4} />
                  <path d={spiralD(640, 472, 46)} fill="none" stroke={COL.red} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1400} strokeDashoffset={1400 * (1 - spir)} style={{filter: glowF(COL.green, green)}} />
                  {f >= t1 && <g opacity={fadeIn(f, t1, 5)}><Bullseye x={510} y={560} r={20} /></g>}
                  {f >= t3 && <g opacity={fadeIn(f, t3, 5)}><ListIc x={510} y={670} /></g>}
                  {[t1, t2, t3].map((a, i) => f >= a + 3 && <path key={i} d={handD(545, 780, 560 + i * 55)} fill="none" stroke="#8C97AE" strokeWidth={4} strokeLinecap="round" strokeDasharray={420} strokeDashoffset={420 * (1 - prog(f, a + 3, 14))} />)}
                </Svg>
                {f >= t2 && <Ic n="gift" x={510} y={615} s={46} sc={pop(f, t2)} />}
              </div>
            </div>
            {f >= cmp && <P src={PO('l14_4')} x={1255} y={690 + dropY(f, cmp, 120, 10)} h={260} bottom sx={squash(f, cmp + 10)[0]} sy={squash(f, cmp + 10)[1]} />}
            {f >= cmp + 10 && (
              <Svg op={fadeIn(f, cmp + 10, 4)}>
                {f >= mi && pageEl(2, 0)}
                {f >= fl1 && f < mi + 10 && pageEl(1, pageT(mi))}
                {f < fl1 + 10 && pageEl(0, pageT(fl1))}
              </Svg>
            )}
            {f >= cmp + 6 && <Ic n="search" x={magX} y={530} s={100} sc={pop(f, cmp + 6)} op={outF(f, match - 2, 8)} />}
            {[cmp + 18, fl1 + 14].map((a, i) => f >= a && f < a + 22 && <div key={i} style={{position: 'absolute', left: 0, top: 0, opacity: outF(f, a + 14)}}><svg width={1} height={1} /><StampXs f={f} a={a} /></div>)}
            {f >= match && (
              <Svg>
                <line x1={792} y1={470} x2={lerp(792, 1288, prog(f, match, 14))} y2={lerp(470, 505, prog(f, match, 14))} stroke={COL.green} strokeWidth={5} strokeDasharray="12 9" strokeLinecap="round" />
              </Svg>
            )}
            <Check f={f} at={match + 12} x={960} y={392} size={70} />
          </Grp>
        )}
        {/* ---------------- part B: the diamond model ---------------- */}
        {bOn && (
          <>
            <Svg>
              <g transform={`translate(${rhX} ${rhY}) translate(960 580) scale(${rhS}) translate(-960 -580)`} opacity={f >= thr + 22 ? 0 : 1}>
                <Crystal draw={rd} fill={rf} f={f} />
              </g>
              {dot(cap, DT, DR)}{dot(inf, DT, DL)}{dot(vic, DL, DB)}{dot(vic + 4, DR, DB)}
            </Svg>
            {f < thr + 12 && (
              <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: outF(f, pOut, 10)}}>
                {f >= adv && <P src={K('hacker')} x={960} y={320} h={130} sc={pop(f, adv)} />}
                {f >= cap && <P src={L1('gift_open')} x={1295} y={580} h={120} sc={pop(f, cap)} />}
                {f >= inf && <P src={PO('l12_8')} x={615} y={520} h={60} sc={pop(f, inf)} />}
                {f >= inf && <P src={PO('l13_3')} x={615} y={630} h={110} sc={pop(f, inf + 4)} />}
                {f >= vic && <P src={K('factory')} x={960} y={850} h={120} bottom sc={pop(f, vic)} filter={glowF(COL.red, pulse(f, vic + 18, 1, 16))} />}
                <Chip f={f} a={adv} x={780} y={320} en="Adversary" ru="хакер" />
                <Chip f={f} a={cap} x={1300} y={705} en="Capability" ru="оружие" />
                <Chip f={f} a={inf} x={600} y={760} en="Infrastructure" ru="пути атаки" />
                <Chip f={f} a={vic} x={1135} y={810} en="Victim" ru="жертва" />
              </div>
            )}
            {f >= thr + 8 && (
              <Grp sc={1.18} ox={958} oy={675}>
              <Svg>
                {Array.from({length: 6}, (_, i) => <Conn key={'c' + i} x={520 + 146 * i + 73} y={720} w={52} h={12} sc={fadeIn(f, thr + 10 + 3 * i, 6)} col={STEEL} />)}
                {Array.from({length: 7}, (_, i) => <Link key={'r' + i} x={520 + 146 * i} y={720} w={60} h={36} sw={9} sc={pop(f, thr + 8 + 3 * i)} glow={glowF(COL.yellow, f >= kc && thrX >= 520 + 146 * i ? 0.6 : 0)} />)}
                {f >= kc && <line x1={520} y1={630} x2={thrX} y2={630} stroke={COL.yellow} strokeWidth={7} strokeLinecap="round" style={{filter: glowF(COL.yellow, 0.7)}} />}
                {Array.from({length: 7}, (_, i) => {
                  if (i === 3) return f >= thr + 22 ? <MiniRh key={i} x={958} y={630} glow={f >= kc && thrX >= 958 ? 0.5 : 0} /> : null;
                  const a = thr + 18 + 4 * (i < 3 ? i : i - 1);
                  return f >= a ? <MiniRh key={i} x={520 + 146 * i} y={630} sc={pop(f, a)} glow={f >= kc && thrX >= 520 + 146 * i ? 0.5 : 0} /> : null;
                })}
              </Svg>
              </Grp>
            )}
          </>
        )}
        <TC f={f} a={ttp} out={mitre - 8} term="TTP" def="Tactics, Techniques and Procedures: the behavior of a threat actor." hl={['Tactics, Techniques and Procedures']} ru="почерк хакера: цели, приёмы, действия" />
        <TC f={f} a={mitre} out={dm - 8} term="MITRE ATT&CK" def="A global knowledge base of threat-actor behavior (TTP), used for attribution." hl={['knowledge base', 'attribution']} ru="каталог почерков: помогает узнать, кто напал" />
        <TC f={f} a={dm} out={thr - 8} term="Diamond Model" def="An adversary uses a capability over infrastructure against a victim." hl={['adversary', 'capability', 'infrastructure', 'victim']} ru="кто, чем, через что и на кого напал" />
        <TC f={f} a={thr} term="Activity thread" def="Events are threaded together and map onto the Cyber Kill Chain." hl={['threaded', 'Cyber Kill Chain']} ru="ромбы шагов складываются в kill chain" />
      </>
    );
  },
  bot: (f) => {
    const s6 = LS('s06'), hand = C('b25.hand'), ttp = C('b25.ttp'), cmp = C('b26.cmp'), mitre = C('b26.mitre'), dm = C('b27.dm'), adv = C('b27.adv'), cap = C('b27.cap'), inf = C('b28.inf'), vic = C('b28.vic'), thr = C('b29.thread');
    return B({
      pose: ps(f, [[0, 'idle'], [hand, 'explain'], [ttp, 'point'], [cmp, 'point'], [mitre, 'cheer'], [dm, 'explain'], [adv, 'point'], [thr, 'explain']]),
      emo: em(f, [[0, 'neutral'], [mitre, 'happy'], [dm, 'neutral']]),
      gaze: gz(f, [[0, STU_EYE()], [hand, [640, 560]], [cmp, [1255, 560]], [mitre, [960, 480]], [dm, [960, 580]], [adv, [960, 330]], [cap, [1295, 580]], [inf, [615, 580]], [vic, [960, 790]], [thr, [958, 660]]]),
    });
    void s6;
  },
  stu: (f) => {
    const who = C('s06.who'), ttp = C('b25.ttp'), mitre = C('b26.mitre'), vic = C('b28.vic'), thr = C('b29.thread');
    return S({
      pose: ps(f, [[0, 'idle'], [who, 'hand'], [ttp, 'think'], [mitre, 'idle'], [vic, 'thumb'], [thr, 'idle']]),
      emo: em(f, [[0, 'neutral'], [who, 'think'], [mitre, 'surprised'], [vic, 'happy'], [thr, 'neutral']]),
      gaze: gz(f, [[0, BOT_EYE()], [ttp, [640, 560]], [mitre, [960, 480]], [vic, [960, 760]], [thr, [958, 660]]]),
      jump: hop(f, mitre + 18, 12, 20),
    });
  },
};
/** small red ✗ that flashes over the magnifier when a catalog page does not match */
function StampXs({f, a}: {f: number; a: number}) {
  const p = pop(f, a, 260, 12);
  return (
    <svg width={44} height={44} style={{position: 'absolute', left: 938, top: 408, overflow: 'visible', transform: `scale(${1.6 - 0.6 * p}) rotate(-8deg)`, opacity: clamp01((f - a) / 3)}}>
      {[[6, 6, 38, 38], [38, 6, 6, 38]].map(([x1, y1, x2, y2], i) => (
        <g key={i}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={NAVY} strokeWidth={10} strokeLinecap="round" />
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={COL.red} strokeWidth={6} strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}

/* =================================================================== 8 NIST: the fire brigade */
const NROWS: {en: string[]; ru: string}[] = [
  {en: ['Preparation'], ru: 'подготовка'},
  {en: ['Detection and Analysis'], ru: 'заметить и оценить'},
  {en: ['Containment, Eradication', 'and Recovery'], ru: 'сдержать, устранить, восстановить'},
  {en: ['Post-Incident Activity'], ru: 'разбор уроков'},
];
const NROWY = [410, 515, 620, 725];

const nist: SceneDef = {
  id: 'nist',
  tint: ['#FFF2EC', '#F9D8C8'],
  Stage: ({f}) => {
    const q = C('b30.q'), fire = C('b30.fire'), ir = C('b30.ir'), train = C('b31.train'), p1 = C('b31.p1'), csirt = C('b31.csirt'), bell = C('b32.bell'), p2 = C('b32.p2');
    const gu = C('s07.guess'), later = C('b33.later'), p3 = C('b33.p3'), iso = C('b33.iso'), erad = C('b34.erad'), rec = C('b34.rec'), meet = C('b35.meet'), p4 = C('b35.p4'), loop = C('b35.loop');
    const crewOut = prog(f, bell, 12);
    const burning = f >= bell + 6 && f < rec + 20;
    const grey = burning ? 0.32 * prog(f, bell + 6, 12) : f >= rec + 20 ? 0.32 * (1 - prog(f, rec + 20, 16)) : 0;
    const flameS = f < erad + 10 ? pop(f, bell + 6, 200, 12) : 1 - prog(f, erad + 10, 30);
    const drive = prog(f, p2 + 4, 24);
    const truckX = lerp(560, 1100, drive), truckS = lerp(0.6, 1, Math.min(1, drive * 1.3));
    const [tsx, tsy] = squash(f, p2 + 28, 10, 0.08);
    const ell = prog(f, iso, 16);
    const water = prog(f, erad, 10);
    const files = [0, 1, 2].map((k) => clamp01((f - (rec + 10 + 6 * k)) / 18));
    const listOn = f >= loop + 8;
    const runK = f >= loop + 36 ? Math.floor((f - loop - 36) / 8) % 5 : -1;
    const hiRow = runK < 0 ? -1 : runK === 4 ? 0 : runK;
    return (
      <>
        {/* street */}
        {f >= q && (
          <Svg>
            <rect x={400} y={850} width={1140 * prog(f, q, 14)} height={22} rx={6} fill="#9AA6C2" stroke={NAVY} strokeWidth={3} />
            {f >= q + 10 && <line x1={420} y1={861} x2={420 + 1100 * prog(f, q + 10, 14)} y2={861} stroke="#fff" strokeWidth={4} strokeDasharray="26 18" />}
          </Svg>
        )}
        {/* the fire station */}
        {f >= fire && (
          <>
            <P src={L('fire_station')} x={555} y={850} h={300} bottom sc={pop(f, fire, 180, 11)} />
            {f >= fire + 10 && <Svg op={0.5 + 0.4 * Math.abs(osc(f, 1.2, 1))}><circle cx={555} cy={694} r={20} fill={COL.yellow} style={{filter: 'blur(4px)'}} /></Svg>}
          </>
        )}
        {/* Ponchik */}
        {f >= q + 6 && <P src={K('factory')} x={1395} y={850} h={300} bottom sc={pop(f, q + 6, 170, 12)} filter={grey > 0 ? `grayscale(${grey * 2.2}) brightness(${1 - grey * 0.4})` : undefined} />}
        {/* phase 3: band-aid on the cracked window, files flying back in */}
        {f >= erad + 30 && <P src={PO('l04_9')} x={1318} y={742} h={36} sc={pop(f, erad + 30, 240, 12)} rot={-14} />}
        {/* fire on the roof + smoke */}
        {f >= bell + 6 && flameS > 0.01 && (
          <>
            <P src={L('flames')} x={1360} y={705} h={140} bottom sc={flameS} sy={1 + 0.06 * Math.sin(f * 0.8)} />
            <Svg>
              {Array.from({length: 5}, (_, k) => {
                const t = (((f - bell) / 60 + k / 5) % 1 + 1) % 1;
                return <Puff key={k} x={1360 + 22 * Math.sin(t * 4 + k)} y={lerp(560, 395, t)} r={lerp(12, 26, t)} op={(1 - t) * 0.8 * flameS} col="#AEB6C6" />;
              })}
            </Svg>
          </>
        )}
        {/* steam when the water hits */}
        {f >= erad + 10 && f < erad + 60 && (
          <Svg>
            {Array.from({length: 4}, (_, k) => {
              const t = clamp01((f - erad - 10 - k * 7) / 30);
              return t > 0 && t < 1 ? <Puff key={k} x={1330 + k * 22} y={lerp(640, 470, t)} r={lerp(10, 22, t)} op={(1 - t) * 0.9} col="#fff" /> : null;
            })}
          </Svg>
        )}
        {/* phase 1: the crew drills, CSIRT banner */}
        {f >= train && crewOut < 1 && (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - crewOut, transform: `translateX(${-40 * crewOut}px)`}}>
            <P src={L('fire_crew')} x={985} y={850 + (f >= train + 10 ? -Math.abs(Math.sin(((f - train) * Math.PI) / 16)) * 10 : 0)} h={210} bottom sc={pop(f, train)} />
            {f >= csirt && (
              <div style={{position: 'absolute', left: 855, top: 545, width: 260, height: 70, transform: `scaleX(${prog(f, csirt, 12)})`, transformOrigin: '50% 50%'}}>
                <svg width={260} height={70} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
                  <path d="M -14 14 L 14 14 L 14 62 L -14 62 L -2 38 Z" fill="#C23B40" stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
                  <path d="M 274 14 L 246 14 L 246 62 L 274 62 L 262 38 Z" fill="#C23B40" stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
                  <rect x={4} y={2} width={252} height={66} rx={8} fill={COL.red} stroke={NAVY} strokeWidth={4} />
                </svg>
                <div style={{position: 'absolute', left: 0, top: 4, width: 260, textAlign: 'center', fontFamily: FONT, color: '#fff', whiteSpace: 'nowrap'}}>
                  <div style={{fontSize: 27, fontWeight: 900, lineHeight: 1.08}}>CSIRT</div>
                  <div style={{fontSize: 21, fontWeight: 600, lineHeight: 1.15, opacity: 0.95}}>группа реагирования</div>
                </div>
              </div>
            )}
          </div>
        )}
        {/* phase 2: the alarm bell, the truck, the gauge */}
        {f >= bell && f < p2 + 10 && (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: outF(f, p2, 10)}}>
            <Svg op={f >= bell + 4 ? 1 : 0}>
              {[0, 1].map((k) => {
                const t = (((f - bell) / 14 + k * 0.5) % 1 + 1) % 1;
                return (
                  <g key={k} opacity={1 - t}>
                    <path d={`M ${932 - 10 - 26 * t} ${410} Q ${918 - 30 * t} 440 ${932 - 10 - 26 * t} 470`} fill="none" stroke={COL.red} strokeWidth={5} strokeLinecap="round" />
                    <path d={`M ${1038 + 10 + 26 * t} ${410} Q ${1052 + 30 * t} 440 ${1038 + 10 + 26 * t} 470`} fill="none" stroke={COL.red} strokeWidth={5} strokeLinecap="round" />
                  </g>
                );
              })}
            </Svg>
            <P src={PO('l15_9')} x={985} y={440} h={110} sc={pop(f, bell)} rot={f >= bell + 4 ? 9 * Math.sin((f - bell) * 2.2) : 0} />
          </div>
        )}
        {f >= p2 + 4 && f < p3 + 10 && (
          <P src={L('fire_truck')} x={truckX} y={850} h={130} bottom sc={truckS} sx={tsx} sy={tsy} op={outF(f, p3, 10)} />
        )}
        {f >= p2 + 4 && drive < 1 && <Svg>{[0, 1, 2].map((k) => <line key={k} x1={truckX - 110 * truckS - 20 - k * 16} y1={790 + k * 16} x2={truckX - 110 * truckS - 50 - k * 16} y2={790 + k * 16} stroke={NAVY} strokeOpacity={0.35} strokeWidth={5} strokeLinecap="round" />)}</Svg>}
        {f >= p2 + 16 && f < gu + 10 && <div style={{opacity: outF(f, gu, 10)}}><Gauge f={f} x={1160} y={540} r={70} v={0.6 * prog(f, p2 + 24, 24)} en="how big" ru="насколько сильно" sc={pop(f, p2 + 16)} /></div>}
        {/* the arsonist can wait */}
        {f >= gu && f < p3 + 10 && (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 0.72 * fadeIn(f, gu, 8) * outF(f, p3, 10)}}>
            <P src={K('hacker')} x={1150} y={525 + (Math.floor((f - gu) / 5) % 2 ? -6 : 0)} h={150} bottom rot={Math.floor((f - gu) / 5) % 2 ? 4 : -4} />
          </div>
        )}
        <Chip f={f} a={later} out={p3} x={1140} y={575} w={220} en="attacker: later" ru="хакер — потом" bg="#FFF6D6" />
        {/* phase 3: hose, isolation ring, water */}
        {f >= p3 && f < rec + 10 && <P src={L('firefighter_spray')} x={1110} y={850} h={210} bottom sc={pop(f, p3)} op={outF(f, rec, 10)} />}
        {f >= iso && f < rec + 30 && (
          <Svg op={outF(f, rec + 20, 10)}>
            <ellipse cx={1360} cy={635} rx={lerp(130, 95, ell)} ry={lerp(105, 85, ell)} fill="none" stroke={COL.red} strokeWidth={6} strokeDasharray="16 11" strokeDashoffset={-f * 1.2} opacity={fadeIn(f, iso, 6)} />
          </Svg>
        )}
        {f >= erad && f < rec + 4 && (
          <Svg op={outF(f, rec - 6, 10)}>
            <path d="M 1202 700 Q 1262 586 1322 644" fill="none" stroke="#4FA8FF" strokeWidth={12} strokeLinecap="round" strokeDasharray={220} strokeDashoffset={220 * (1 - water)} opacity={0.85} />
            <path d="M 1202 700 Q 1262 586 1322 644" fill="none" stroke="#BFE3FF" strokeWidth={4} strokeLinecap="round" strokeDasharray={220} strokeDashoffset={220 * (1 - water)} />
            {water >= 1 && Array.from({length: 5}, (_, k) => {
              const t = (((f - erad) / 12 + k / 5) % 1 + 1) % 1;
              const x = (1 - t) * (1 - t) * 1202 + 2 * (1 - t) * t * 1262 + t * t * 1322, y = (1 - t) * (1 - t) * 700 + 2 * (1 - t) * t * 586 + t * t * 644;
              return <circle key={k} cx={x} cy={y - 8} r={5} fill="#BFE3FF" stroke={NAVY} strokeWidth={2} />;
            })}
          </Svg>
        )}
        {/* recovery: files from the clean backup */}
        {f >= rec && f < meet + 10 && (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: outF(f, meet, 10)}}>
            <Ic n="hdd" x={1060} y={760} s={90} sc={pop(f, rec)} />
            {files.map((t, k) => t > 0 && t < 1 && <Doc key={k} x={arcPt(t, 1060, 730, 1369, 742, 120)[0]} y={arcPt(t, 1060, 730, 1369, 742, 120)[1]} w={34} h={44} sc={1 - 0.4 * t} />)}
            <Check f={f} at={rec + 34} x={1180} y={470} size={60} />
          </div>
        )}
        {/* phase 4: debrief */}
        {f >= meet && f < loop + 10 && (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: outF(f, loop, 10)}}>
            <P src={L('debrief_table')} x={985} y={850} h={200} bottom sc={pop(f, meet)} />
            <P src={PO('l15_10')} x={985} y={565} h={100} sc={pop(f, meet + 8)} filter={glowF(COL.yellow, f >= p4 ? 0.4 + 0.5 * pulse(f, p4, 3, 12) : 0)} />
          </div>
        )}
        {/* phase chips */}
        <Chip f={f} a={p1} out={bell} x={985} y={300} num={1} en="Preparation" ru="подготовка" />
        <Chip f={f} a={p2} out={p3 - 2} x={985} y={300} num={2} en="Detection and Analysis" ru="заметить и оценить" />
        <Chip f={f} a={p3} out={meet} x={985} y={300} num={3} en="" lines={['Containment, Eradication', 'and Recovery']} ru="сдержать, устранить, восстановить" />
        <Chip f={f} a={p4} out={loop} x={985} y={300} num={4} en="Post-Incident Activity" ru="разбор уроков" />
        {/* the cycle */}
        {listOn && (
          <>
            <Svg op={fadeIn(f, loop + 34, 8)}>
              <path d="M 772 725 C 724 725, 724 410, 766 410" fill="none" stroke={COL.red} strokeWidth={6} strokeLinecap="round" strokeDasharray={420} strokeDashoffset={420 * (1 - prog(f, loop + 34, 16))} />
              {f >= loop + 48 && <path d="M 756 398 L 776 410 L 756 422 Z" fill={COL.red} stroke={NAVY} strokeWidth={2.5} strokeLinejoin="round" />}
            </Svg>
            {NROWS.map((r, i) => {
              const a = loop + 8 + 6 * i;
              if (f < a) return null;
              const p = pop(f, a, 190, 13);
              const on = hiRow === i;
              return (
                <div key={i} style={{position: 'absolute', left: 778, top: NROWY[i], width: 444, transform: `translateY(-50%) scale(${p})`, transformOrigin: '0% 50%', fontFamily: FONT}}>
                  <div style={{display: 'flex', alignItems: 'center', gap: 10, background: on ? COL.yellow : '#fff', border: `3px solid ${NAVY}`, borderRadius: 16, padding: '5px 12px 6px 8px', boxShadow: '0 5px 0 rgba(33,41,63,0.10)'}}>
                    <div style={{width: 34, height: 34, borderRadius: 17, background: NAVY, color: '#fff', fontWeight: 900, fontSize: 21, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}>{i + 1}</div>
                    <div>
                      {r.en.map((t, k) => <div key={k} style={{fontSize: 26, fontWeight: 800, color: NAVY, lineHeight: 1.1}}>{t}</div>)}
                      <div style={{fontSize: 20, fontWeight: 600, color: '#5A6680', lineHeight: 1.15}}>{r.ru}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </>
        )}
        <TC f={f} a={ir} out={csirt - 8} term="Incident response · NIST SP 800-61" def="Methods, policies and procedures to limit the impact of an attack, assess damage and recover." hl={['limit the impact']} ru="как отвечать на атаку" />
        <TC f={f} a={csirt} out={p2 - 8} term="CSIRT" def="Computer Security Incident Response Team: created and trained during Preparation." hl={['created and trained']} ru="группа реагирования на инциденты" />
        <TC f={f} a={p2} out={p3 - 8} term="Detection and Analysis" def="Identify, analyze and validate the incident; find its scope." hl={['validate', 'scope']} ru="заметить атаку и понять, что задето" />
        <TC f={f} a={p3} out={p4 - 8} term="Containment, Eradication and Recovery" def="Isolate, remove the malware, patch the holes, restore from clean backups." hl={['Isolate', 'patch', 'clean backups']} ru="сдержать, вычистить, закрыть дыры, восстановить" />
        <TC f={f} a={p4} term="Post-Incident Activity" def="Lessons learned meeting, stronger controls; keep evidence as the policy says." hl={['Lessons learned']} ru="разбор уроков и усиление защиты" />
      </>
    );
  },
  bot: (f) => {
    const q = C('b30.q'), fire = C('b30.fire'), train = C('b31.train'), csirt = C('b31.csirt'), bell = C('b32.bell'), p2 = C('b32.p2'), s7 = LS('s07'), later = C('b33.later'), p3 = C('b33.p3'), erad = C('b34.erad'), rec = C('b34.rec'), meet = C('b35.meet'), loop = C('b35.loop');
    return B({
      pose: ps(f, [[0, 'explain'], [fire, 'point'], [train, 'explain'], [csirt, 'point'], [bell, 'point'], [s7, 'idle'], [later, 'explain'], [p3, 'point'], [erad, 'point'], [rec, 'cheer'], [meet, 'explain'], [loop, 'point']]),
      emo: em(f, [[0, 'neutral'], [bell, 'surprised'], [p2, 'neutral'], [later, 'think'], [p3, 'neutral'], [rec, 'happy'], [meet, 'neutral']]),
      gaze: gz(f, [[0, STU_EYE()], [fire, [555, 700]], [train, [985, 740]], [csirt, [985, 580]], [bell, [985, 440]], [p2, [1100, 780]], [s7, STU_EYE()], [later, [1150, 470]], [p3, [1360, 640]], [erad, [1300, 640]], [rec, [1300, 720]], [meet, [985, 700]], [loop, [1000, 560]]]),
    });
    void q;
  },
  stu: (f) => {
    const csirt = C('b31.csirt'), bell = C('b32.bell'), gu = C('s07.guess'), later = C('b33.later'), rec = C('b34.rec'), loop = C('b35.loop');
    return S({
      pose: ps(f, [[0, 'idle'], [csirt, 'think'], [bell, 'idle'], [gu, 'hand'], [later, 'shrug'], [rec, 'thumb'], [loop, 'think']]),
      emo: em(f, [[0, 'neutral'], [csirt, 'think'], [bell, 'surprised'], [gu, 'happy'], [later, 'think'], [rec, 'happy'], [loop, 'think']]),
      gaze: gz(f, [[0, [985, 700]], [bell, [1360, 620]], [gu, BOT_EYE()], [later, [1150, 470]], [rec, [1300, 720]], [loop, [1000, 560]]]),
      jump: hop(f, bell + 6, 12, 26) + hop(f, gu, 12, 16),
    });
  },
};

/* =================================================================== 9 RECAP: the whole course on three pages of cards, then the happy factory */
type RRow = {en: string; ru: string; at: number; col?: string};
type RQ = {all: number; r1: number; r1b: number; r1c: number; r2: number; r3: number; r3b: number; r3c: number; r4: number; r4a: number; r4b: number; r4c: number; r5: number; r5b: number; r6: number; r6b: number; r7: number; r7b: number; r8: number; r9: number; r9b: number; got: number; luck: number};
const RC_TOP = 300;
const RC_H = 520;
const RC_ROWS = 306;
/** svg layer inside a card (card-local coordinates) */
const Sv: React.FC<{children?: React.ReactNode; w?: number}> = ({children, w = 420}) => <svg width={w} height={RC_H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{children}</svg>;

/** one recap card: an empty frame rises, flips on its cue, then its rows pop in on their own cues */
function RCard({f, x, w, n, rise, flip, out, fly = false, bump = 0, glow = false, rows, fs = 27, children}: {f: number; x: number; w: number; n: number; rise: number; flip: number; out: number; fly?: boolean; bump?: number; glow?: boolean; rows: RRow[]; fs?: number; children?: React.ReactNode}) {
  if (f < rise) return null;
  const rp = prog(f, rise, 14);
  const ot = prog(f, out, fly ? 10 : 12);
  if (ot >= 1) return null;
  const fp = prog(f, flip, 12);
  const sx = Math.max(0.02, Math.abs(1 - 2 * fp));
  const front = f >= flip + 6;
  const k = fly ? 1 - 0.2 * ot : 1 - 0.04 * ot;
  const cur = rows.reduce((a, r, i) => (f >= r.at ? i : a), -1);
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: RC_TOP + (1 - rp) * 160 + (fly ? 0 : 70 * ot) + hop(f, bump, 12, 18), width: w, height: RC_H, opacity: Math.min(1, rp * 2) * (1 - ot), transform: `scale(${sx * k}, ${k})`, transformOrigin: '50% 50%', fontFamily: FONT}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: RC_H, background: front ? '#fff' : '#E3E9F6', border: `4px solid ${NAVY}`, borderRadius: 22, boxSizing: 'border-box', boxShadow: glow && front ? `0 0 0 7px ${COL.yellow}99, 0 8px 0 rgba(33,41,63,0.10)` : '0 8px 0 rgba(33,41,63,0.10)'}} />
      {!front && <div style={{position: 'absolute', left: 0, top: 150, width: w, textAlign: 'center', fontSize: 150, fontWeight: 900, color: '#C0CAE2', lineHeight: 1}}>?</div>}
      {front && children}
      {front && (
        <div style={{position: 'absolute', left: 0, top: RC_ROWS, width: w, padding: '0 10px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 4}}>
          {rows.map((r, i) => {
            if (f < r.at) return null;
            const p = pop(f, r.at, 200, 13);
            return (
              <div key={i} style={{transform: `scale(${0.88 + 0.12 * p})`, transformOrigin: '0% 50%', opacity: clamp01(p * 2), background: i === cur ? 'rgba(255,201,64,0.85)' : 'transparent', borderRadius: 14, padding: '3px 12px 5px', whiteSpace: 'pre-line'}}>
                <div style={{fontSize: fs, fontWeight: 800, color: NAVY, lineHeight: 1.12}}>{r.col ? <span style={{color: r.col}}>{r.en[0]}</span> : null}{r.col ? r.en.slice(1) : r.en}</div>
                <div style={{fontSize: fs - 6, fontWeight: 600, color: '#4F5B77', lineHeight: 1.15}}>{r.ru}</div>
              </div>
            );
          })}
        </div>
      )}
      <div style={{position: 'absolute', left: -14, top: -14, width: 42, height: 42, borderRadius: 21, background: COL.yellow, border: `4px solid ${NAVY}`, boxSizing: 'border-box', textAlign: 'center', fontSize: 22, fontWeight: 900, color: NAVY, lineHeight: '34px'}}>{n}</div>
    </div>
  );
}

/** a key lying flat: ring head on the left, shaft with two teeth to the right (local origin = middle of the shaft) */
const KeyS: React.FC<{x: number; y: number; s?: number; col?: string; rot?: number; op?: number}> = ({x, y, s = 1, col = COL.yellow, rot = 0, op = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={op}>
    <path d="M -10 -5 H 52 V 15 H 40 V 6 H 30 V 15 H 18 V 6 H -10 Z" fill={col} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
    <circle cx={-26} cy={0} r={19} fill={col} stroke={NAVY} strokeWidth={4} />
    <circle cx={-30} cy={0} r={6.5} fill="#fff" stroke={NAVY} strokeWidth={3} />
    <path d="M -38 -12 Q -28 -20 -17 -12" fill="none" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" opacity={0.85} />
  </g>
);
/** padlock: open 0..1 lifts and swings the shackle (local origin = top of the body) */
const PadS: React.FC<{x: number; y: number; s?: number; open?: number; col?: string}> = ({x, y, s = 1, open = 0, col = COL.yellow}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform={`translate(0 ${-9 * open}) rotate(${-32 * open} 16 0)`}>
      <path d="M -16 2 V -16 A 16 16 0 0 1 16 -16 V 2" fill="none" stroke={NAVY} strokeWidth={11} strokeLinecap="round" />
      <path d="M -16 2 V -16 A 16 16 0 0 1 16 -16 V 2" fill="none" stroke="#C9D1DF" strokeWidth={5} strokeLinecap="round" />
    </g>
    <rect x={-30} y={0} width={60} height={46} rx={10} fill={col} stroke={NAVY} strokeWidth={4} />
    <rect x={-23} y={6} width={9} height={30} rx={4} fill="#fff" opacity={0.55} />
    <circle cx={0} cy={19} r={6.5} fill={NAVY} />
    <rect x={-2.5} y={21} width={5} height={13} rx={2} fill={NAVY} />
  </g>
);

/* ---- the nine pictures (card-local coordinates) ---- */
function Pic1({f, q}: {f: number; q: RQ}) {
  const sneak = prog(f, q.r1 + 4, 16);
  const tip = f >= q.r1 + 4 && f < q.r1 + 22 ? -Math.abs(Math.sin(f / 3)) * 5 : 0;
  const bx = 290 - 24 * sneak + (f > q.r1 + 24 ? osc(f, 1.8, 2.5) : 0);
  const ring = f >= q.r1b ? pop(f, q.r1b, 190, 12) : 0;
  const mp = prog(f, q.r1c, 22);
  const px = lerp(84, 236, mp) + (f > q.r1c + 24 ? osc(f, 1.2, 8) : 0);
  return (
    <>
      <P src={L1('house_open')} x={100} y={118} h={170} />
      <P src={L1('burglar')} x={bx} y={143 + tip} h={116} flip filter={glowF(COL.red, pulse(f, q.r1, 2, 16))} />
      <Sv w={360}>
        {ring > 0.01 && (
          <g transform={`translate(73 155) scale(${ring})`}>
            <circle r={28} fill="rgba(242,84,91,0.16)" stroke={COL.red} strokeWidth={5} strokeDasharray="9 7" strokeDashoffset={-f * 1.2} />
          </g>
        )}
        {f >= q.r1c && (
          <g opacity={fadeIn(f, q.r1c, 6)}>
            {['#73C75C', COL.yellow, COL.red].map((c, i) => <rect key={i} x={70 + i * 73.3} y={256} width={73.3} height={24} fill={c} stroke={NAVY} strokeWidth={3.5} />)}
            <path d={`M ${px - 12} 226 L ${px + 12} 226 L ${px} 252 Z`} fill={NAVY} />
          </g>
        )}
      </Sv>
    </>
  );
}
function Pic2({f, q}: {f: number; q: RQ}) {
  const sw = f >= q.r2 + 12 ? osc(f, 1.3, 2.4) : 0;
  const tug = pulse(f, q.r2 + 10, 2, 16);
  return (
    <>
      <P src={L1('puppet_hand')} x={180} y={135} h={196} rot={sw + 3 * tug} origin="50% 8%" />
      <P src={K('olga')} x={180} y={262 - 7 * tug} h={96} bottom />
    </>
  );
}
function Pic3({f, q}: {f: number; q: RQ}) {
  const wig = f >= q.r3 ? osc(f, 0.7, 7) : 0;
  const open = f >= q.r3c + 22;
  const gp = f >= q.r3c ? pop(f, open ? q.r3c + 22 : q.r3c, 190, 12) : 0;
  const peek = f >= q.r3b + 14 ? osc(f, 1.4, 4) : 0;
  return (
    <>
      <P src={L1('burr')} x={95} y={92} h={96} rot={wig} sc={f >= q.r3 ? pop(f, q.r3) : 0} />
      <P src={L1('mole')} x={262} y={152 + peek} h={92} bottom sc={f >= q.r3b ? pop(f, q.r3b) : 0} />
      <P src={L1(open ? 'gift_open' : 'gift_closed')} x={180} y={288} h={open ? 116 : 104} bottom sc={0.82 + 0.18 * gp} op={f >= q.r3c ? 1 : 0} />
    </>
  );
}
function Pic4({f, q}: {f: number; q: RQ}) {
  const [sx, sy] = squash(f, q.r4 + 9, 10, 0.12);
  const lift = f >= q.r4c ? hop(f, q.r4c + 6, 16, 14) : 0;
  const bd: [number, number, number, string, string][] = [[72, 203, q.r4a, 'C', COL.blue], [143, 190, q.r4b, 'I', COL.purple], [210, 203, q.r4c, 'A', COL.coral]];
  return (
    <>
      <P src="lp07/stool" x={135} y={258 + dropY(f, q.r4, 70, 9) + lift} h={190} bottom sx={sx} sy={sy} />
      {bd.map(([bx, by, at, ch, c], i) => f >= at && (
        <div key={i} style={{position: 'absolute', left: bx - 19, top: by - 19 + lift, width: 38, height: 38, borderRadius: 19, background: c, border: `3.5px solid ${NAVY}`, boxSizing: 'border-box', color: '#fff', fontWeight: 900, fontSize: 23, lineHeight: '31px', textAlign: 'center', transform: `scale(${pop(f, at, 220, 11)})`, fontFamily: FONT}}>{ch}</div>
      ))}
    </>
  );
}
function Pic5({f, q}: {f: number; q: RQ}) {
  const rg = [0, 1, 2].map((i) => (f >= q.r5 + 8 + i * 9 ? pop(f, q.r5 + 8 + i * 9, 170, 13) : 0));
  const kp = f >= q.r5b ? pop(f, q.r5b, 200, 12) : 0;
  return (
    <>
      <Sv w={270}>
        {rg.map((p, i) => p > 0.01 && <ellipse key={i} cx={135} cy={112} rx={(90 + i * 14) * p} ry={(68 + i * 12) * p} fill="none" stroke={[COL.teal, COL.blue, COL.purple][i]} strokeWidth={5} strokeDasharray={i ? '11 8' : undefined} strokeDashoffset={i * f * 0.7} />)}
      </Sv>
      <P src="lp07/castle" x={135} y={112} h={96} />
      {kp > 0.01 && <Ic n="key" x={135} y={256 + 0} s={58} sc={kp} rot={-8 + 14 * pulse(f, q.r5b + 8, 1, 20)} />}
    </>
  );
}
function Pic6({f, q}: {f: number; q: RQ}) {
  const al = f >= q.r6 ? pulse(f, q.r6, 3, 14) : 0;
  const on = f >= q.r6b;
  const gp = on ? pop(f, q.r6b, 190, 12) : 0;
  return (
    <>
      <P src="lp03/cctv_desk" x={69} y={250} h={110} bottom filter={glowF(COL.red, 0.55 * al)} />
      <P src="lp03/guard" x={199} y={250 + hop(f, q.r6b, 12, 16)} h={122} bottom op={on ? 1 : 0.3} filter={on ? undefined : 'grayscale(1)'} />
      <Sv w={270}>
        {f >= q.r6 && (
          <g transform={`translate(69 98) scale(${pop(f, q.r6, 200, 12)})`}>
            <circle r={25} fill={COL.red} stroke={NAVY} strokeWidth={4} />
            <rect x={-3.5} y={-14} width={7} height={17} rx={3} fill="#fff" />
            <circle cy={11} r={4} fill="#fff" />
          </g>
        )}
        {gp > 0.01 && (
          <g transform={`translate(199 76) scale(${gp})`}>
            <StopSign x={0} y={0} s={58} />
          </g>
        )}
      </Sv>
    </>
  );
}
function Pic7({f, q}: {f: number; q: RQ}) {
  const kIn = prog(f, q.r7 + 8, 14);
  const open = prog(f, q.r7 + 24, 8);
  const sw = prog(f, q.r7b + 26, 20);
  const bx = lerp(75, 195, sw), gx = lerp(195, 75, sw), arc = 26 * Math.sin(Math.PI * sw);
  return (
    <Sv w={270}>
      {f >= q.r7 && (
        <g opacity={fadeIn(f, q.r7, 6)}>
          <PadS x={196} y={66} s={1.05} open={open} />
          <KeyS x={lerp(58, 122, kIn)} y={92} s={0.82} col={COL.yellow} />
        </g>
      )}
      {f >= q.r7b && (
        <g opacity={fadeIn(f, q.r7b, 6)}>
          <path d="M 108 214 H 162" stroke={NAVY} strokeWidth={5} strokeLinecap="round" strokeDasharray="2 10" opacity={1 - sw} />
          <KeyS x={bx} y={214 - arc} s={0.8} col={COL.blue} />
          <KeyS x={gx} y={214 + arc} s={0.8} col={COL.yellow} />
        </g>
      )}
    </Sv>
  );
}
function Pic8({f, q}: {f: number; q: RQ}) {
  const sc = (f * 0.8) % 30;
  const base = Math.floor((f * 0.8) / 30);
  const flagId = Math.floor(((q.r8 + 16) * 0.8) / 30) + 3;
  const widths = [68, 82, 56, 76, 62, 86, 58, 72];
  const sirenOn = f >= q.r8 + 12;
  return (
    <>
      <Sv w={540}>
        <defs><clipPath id="p14logclip"><rect x={36} y={86} width={104} height={178} rx={4} /></clipPath></defs>
        <rect x={30} y={78} width={116} height={196} rx={12} fill="#fff" stroke={NAVY} strokeWidth={4} />
        <g clipPath="url(#p14logclip)">
          {Array.from({length: 8}, (_, j) => {
            const id = base + j;
            const y = 98 + j * 30 - sc;
            const red = id === flagId && f >= q.r8 + 16;
            return <rect key={id} x={46} y={y} width={red ? 80 : widths[((id % 8) + 8) % 8]} height={11} rx={5.5} fill={red ? COL.red : '#C2CCDC'} />;
          })}
        </g>
        {sirenOn && <circle cx={462} cy={176} r={74} fill={COL.red} opacity={0.18 * (0.5 + 0.5 * Math.sin(f / 2.6))} />}
      </Sv>
      <P src={PO('l14_8')} x={272} y={172} h={208} />
      {f >= q.r8 && <Ic n="siren" x={462} y={182} s={124} sc={pop(f, q.r8, 190, 12)} rot={sirenOn ? 8 * Math.sin(f / 3) : 0} />}
    </>
  );
}
function Pic9({f, q}: {f: number; q: RQ}) {
  const cut = prog(f, q.r9 + 10, 10);
  const flick = f >= q.r9b ? 0.35 + 0.65 * (Math.floor(f / 5) % 2) : 0;
  const cc = cut > 0.01 ? ORANGE : STEEL;
  return (
    <>
      <Sv w={540}>
        <defs>
          <clipPath id="p14rc_l"><rect x={-110} y={-80} width={110} height={160} /></clipPath>
          <clipPath id="p14rc_r"><rect x={0} y={-80} width={110} height={160} /></clipPath>
        </defs>
        <Link x={130} y={98} w={104} h={70} sw={18} />
        <Conn x={200} y={98} w={60} h={22} />
        <g transform={`translate(${270 - 10 * cut} ${98 + 10 * cut * cut}) rotate(${-14 * cut})`}><g clipPath="url(#p14rc_l)"><Link x={0} y={0} w={104} h={70} sw={18} col={cc} /></g></g>
        <g transform={`translate(${270 + 10 * cut} ${98 + 10 * cut * cut}) rotate(${14 * cut})`}><g clipPath="url(#p14rc_r)"><Link x={0} y={0} w={104} h={70} sw={18} col={cc} /></g></g>
        <Conn x={340} y={98} w={60} h={22} />
        <Link x={410} y={98} w={104} h={70} sw={18} />
        {f >= q.r9 + 10 && f < q.r9 + 28 && <Spark x={270} y={98} s={34 * Math.sin(Math.PI * prog(f, q.r9 + 10, 18))} col="#FFE08A" />}
      </Sv>
      {f >= q.r9b && <P src={L('fire_truck')} x={270} y={288} h={106} bottom sc={pop(f, q.r9b, 190, 12)} filter={glowF(COL.red, flick)} />}
    </>
  );
}

const recap: SceneDef = {
  id: 'recap',
  tint: ['#EEF1FB', '#D9DFF5'],
  Stage: ({f}) => {
    const q: RQ = {all: C('b36.all'), r1: C('b36.r1'), r1b: C('b36.r1b'), r1c: C('b36.r1c'), r2: C('b37.r2'), r3: C('b37.r3'), r3b: C('b37.r3b'), r3c: C('b37.r3c'), r4: C('b38.r4'), r4a: C('b38.r4a'), r4b: C('b38.r4b'), r4c: C('b38.r4c'), r5: C('b38.r5'), r5b: C('b38.r5b'), r6: C('b39.r6'), r6b: C('b39.r6b'), r7: C('b39.r7'), r7b: C('b39.r7b'), r8: C('b40.r8'), r9: C('b40.r9'), r9b: C('b40.r9b'), got: C('s08.got'), luck: C('b41.luck')};
    const p1out = LE('b37') + 2, p2rise = p1out + 14, p2out = LE('b39') + 2, p3rise = p2out + 14;
    const lk = q.luck;
    /* the ending: the factory rises from the floor line, donuts roll out, confetti */
    const fy = 850 + (1 - soft(f, lk + 4)) * 320;
    const smoke = [0, 1, 2].map((i) => prog(f, lk + 24 + i * 16, 44));
    const DON: [number, number, number][] = [[520, 0, 64], [610, 8, 54], [1310, 4, 64], [1400, 12, 54], [440, 16, 46], [1480, 20, 46]];
    return (
      <>
        <TC f={f} a={q.all} out={p1out} term="Remember: how they attack" ru="запомни: как нападают" small />
        <TC f={f} a={p2rise - 2} out={p2out} term="How we defend" ru="как защищаемся" small />
        <TC f={f} a={p3rise - 2} out={lk - 6} term="How we watch and respond" ru="как замечаем и отвечаем" small />
        {/* page 1 */}
        <RCard f={f} x={580} w={360} n={1} rise={q.all} flip={q.r1} out={p1out} glow={f < q.r2} rows={[{en: 'Threat', ru: 'кто', at: q.r1}, {en: 'Vulnerability', ru: 'где', at: q.r1b}, {en: 'Risk', ru: 'насколько вероятно', at: q.r1c}]}><Pic1 f={f} q={q} /></RCard>
        <RCard f={f} x={960} w={360} n={2} rise={q.all + 4} flip={q.r2} out={p1out} glow={f >= q.r2 && f < q.r3} rows={[{en: 'People are\ntricked first', ru: 'сначала обманывают\nчеловека', at: q.r2}]}><Pic2 f={f} q={q} /></RCard>
        <RCard f={f} x={1340} w={360} n={3} rise={q.all + 8} flip={q.r3} out={p1out} glow={f >= q.r3} rows={[{en: 'Virus', ru: 'цепляется', at: q.r3}, {en: 'Worm', ru: 'ползёт', at: q.r3b}, {en: 'Trojan', ru: 'притворяется', at: q.r3c}]}><Pic3 f={f} q={q} /></RCard>
        {/* page 2 */}
        <RCard f={f} x={545} w={270} n={4} rise={p2rise} flip={q.r4} out={p2out} fs={26} glow={f >= q.r4 && f < q.r5} rows={[{en: 'Confidentiality', ru: 'конфиденциальность', at: q.r4a, col: COL.blue}, {en: 'Integrity', ru: 'целостность', at: q.r4b, col: COL.purple}, {en: 'Availability', ru: 'доступность', at: q.r4c, col: COL.coral}]}><Pic4 f={f} q={q} /></RCard>
        <RCard f={f} x={835} w={270} n={5} rise={p2rise + 4} flip={q.r5} out={p2out} fs={26} glow={f >= q.r5 && f < q.r6} rows={[{en: 'Layers', ru: 'защита слоями', at: q.r5}, {en: 'Least privilege', ru: 'каждому —\nминимум прав', at: q.r5b}]}><Pic5 f={f} q={q} /></RCard>
        <RCard f={f} x={1125} w={270} n={6} rise={p2rise + 8} flip={q.r6} out={p2out} fs={26} glow={f >= q.r6 && f < q.r7} rows={[{en: 'IDS alerts', ru: 'сообщает', at: q.r6}, {en: 'IPS blocks', ru: 'блокирует', at: q.r6b}]}><Pic6 f={f} q={q} /></RCard>
        <RCard f={f} x={1415} w={270} n={7} rise={p2rise + 12} flip={q.r7} out={p2out} fs={26} glow={f >= q.r7} rows={[{en: 'Symmetric', ru: 'один ключ', at: q.r7}, {en: 'Asymmetric', ru: 'пара ключей', at: q.r7b}]}><Pic7 f={f} q={q} /></RCard>
        {/* page 3 */}
        <RCard f={f} x={670} w={540} n={8} rise={p3rise} flip={q.r8} out={lk} fly bump={q.got} glow={f >= q.r8 && f < q.r9} rows={[{en: 'Logs + SIEM\nspot the attack', ru: 'логи и SIEM замечают атаку', at: q.r8}]}><Pic8 f={f} q={q} /></RCard>
        <RCard f={f} x={1250} w={540} n={9} rise={p3rise + 4} flip={q.r9} out={lk} fly bump={q.got + 4} glow={f >= q.r9} rows={[{en: 'Break the chain early', ru: 'рвём пораньше', at: q.r9}, {en: 'Respond by NIST', ru: 'отвечаем по NIST', at: q.r9b}]}><Pic9 f={f} q={q} /></RCard>
        {/* the ending: «Good luck on the exam!» is drawn by the lecture end card above this area (y 285 to 515) */}
        {f >= lk + 4 && (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 851, overflow: 'hidden'}}>
            <P src={K('factory')} x={960} y={fy} h={285} bottom />
          </div>
        )}
        {f >= lk + 8 && <P src={K('olga')} x={760} y={850 + hop(f, lk + 22, 12, 20) + hop(f, lk + 70, 12, 20)} h={230} bottom sc={pop(f, lk + 8, 190, 12)} />}
        {f >= lk + 10 && <P src={K('max')} x={1175} y={850 + hop(f, lk + 34, 12, 20) + hop(f, lk + 82, 12, 20)} h={240} bottom sc={pop(f, lk + 10, 190, 12)} />}
        <Svg>
          {smoke.map((t, i) => t > 0 && t < 1 && <Puff key={i} x={1068 + 60 * t} y={582 - 34 * t} r={9 + 8 * t} op={0.95 * (1 - t)} />)}
        </Svg>
        {DON.map(([dx, dl, sz], i) => {
          const a0 = lk + 26 + dl;
          if (f < a0) return null;
          const y = 850 - sz / 2 + dropY(f, a0, 850 - sz / 2 - 575, 14) + (f >= a0 + 14 ? hop(f, a0 + 14, 12, 26) : 0);
          return <P key={i} src={K('donut')} x={dx} y={y} h={sz} rot={f < a0 + 14 ? (f - a0) * 6 * (i % 2 ? 1 : -1) : 0} sc={pop(f, a0, 200, 12)} />;
        })}
        {[[lk + 14, COL.coral], [lk + 20, COL.yellow], [lk + 34, COL.teal], [lk + 40, COL.purple]].map(([a, c], i) => (
          <React.Fragment key={i}>
            <Burst f={f} at={a as number} x={520} y={670} r={85} color={c as string} n={10} />
            <Burst f={f} at={a as number} x={1400} y={670} r={85} color={c as string} n={10} />
          </React.Fragment>
        ))}
      </>
    );
  },
  bot: (f) => {
    const r1 = C('b36.r1'), r1c = C('b36.r1c'), r2 = C('b37.r2'), r3 = C('b37.r3'), r3c = C('b37.r3c'), r4 = C('b38.r4'), r4c = C('b38.r4c'), r5 = C('b38.r5'), r5b = C('b38.r5b'), r6 = C('b39.r6'), r6b = C('b39.r6b'), r7 = C('b39.r7'), r7b = C('b39.r7b'), r8 = C('b40.r8'), r9 = C('b40.r9'), r9b = C('b40.r9b'), s8 = LS('s08'), lk = C('b41.luck');
    return B({
      pose: ps(f, [[0, 'explain'], [r1, 'point'], [r1c + 16, 'explain'], [r2, 'point'], [r2 + 50, 'explain'], [r3, 'point'], [r3c + 16, 'explain'], [r4, 'point'], [r4c + 12, 'explain'], [r5, 'point'], [r5b + 14, 'explain'], [r6, 'point'], [r6b + 14, 'explain'], [r7, 'point'], [r7b + 14, 'explain'], [r8, 'point'], [r8 + 50, 'explain'], [r9, 'point'], [r9b + 16, 'explain'], [s8, 'idle'], [lk, 'wave'], [lk + 22, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [s8, 'happy'], [lk, 'happy']]),
      gaze: gz(f, [[0, [580, 560]], [r1, [580, 560]], [r2, [960, 560]], [r3, [1340, 560]], [r4, [545, 560]], [r5, [835, 560]], [r6, [1125, 560]], [r7, [1415, 560]], [r8, [730, 560]], [r9, [1190, 560]], [s8, STU_EYE()], [lk, [960, 600]]]),
    });
  },
  stu: (f) => {
    const r4 = C('b38.r4'), r8 = C('b40.r8'), got = C('s08.got'), lk = C('b41.luck');
    return S({
      pose: ps(f, [[0, 'think'], [got, 'thumb'], [lk, 'hand'], [lk + 24, 'thumb']]),
      emo: em(f, [[0, 'think'], [r4, 'neutral'], [r8, 'think'], [got, 'happy']]),
      gaze: gz(f, [[0, [960, 560]], [r4, [835, 560]], [r8, [960, 560]], [got, BOT_EYE()], [lk, [960, 620]]]),
      jump: hop(f, got, 16, 40) + hop(f, lk + 4, 14, 30) + hop(f, lk + 28, 14, 22),
    });
  },
};

export const LP14: LectureDef = {
  id: 'lp14',
  num: 14,
  title: 'Forensics and Incident Response',
  titleRu: 'Расследование и реагирование на инциденты',
  tl: TLJ,
  dir: 'lp14',
  man: {},
  scenes: [volatile, forensics, custody, killchain, breaklink, signs, diamond, nist, recap],
};
