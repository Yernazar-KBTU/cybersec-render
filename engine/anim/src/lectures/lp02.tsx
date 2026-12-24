/* Part 2 of the main video: Network Attacks. 15 scenes, one big metaphor each. */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import SIZES from '../data/img_sizes.json';
import TLJ from '../data/lp02_timeline.json';
import {C, COL, LE, LS, NAVY, at, clamp01, fadeIn, getTL, lerp, osc, pop, prog, soft} from '../lib/anim';
import {BigText, Burst, Check, FONT, HL, HText, StampX} from '../lib/ui';
import {Cap, Ic, Pic, Win, Phone, shake} from '../lib/kit';
import {Emo} from '../lib/Char';
import {ICONS} from '../lib/icons';
import {B, BOT_EYE, LectureDef, S, STU_EYE, SceneDef} from '../scenes/common';

/* ------------------------------------------------------------------ small helpers */
type P2 = [number, number];
const SZ = SIZES as unknown as Record<string, [number, number]>;
const GR = '#66728C';
const ar = (src: string) => (SZ[src] ? SZ[src][0] / SZ[src][1] : 1);
const wOf = (src: string, h: number) => h * ar(src);
const L = (n: string) => 'lp02/' + n;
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
const qPt = (t: number, x1: number, y1: number, cx: number, cy: number, x2: number, y2: number): P2 => [
  (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2,
  (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2,
];
const qPath = (x1: number, y1: number, cx: number, cy: number, x2: number, y2: number, p = 1, n = 30, p0 = 0) => {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const t = p0 + (i / n) * (clamp01(p) - p0);
    const [x, y] = qPt(t, x1, y1, cx, cy, x2, y2);
    d += (i ? ' L ' : 'M ') + x.toFixed(1) + ' ' + y.toFixed(1);
  }
  return d;
};
/** start frame of the first word of line `id` that starts with `w` (falls back to the line start) */
const wd = (id: string, w: string, off = 0): number => {
  const l = getTL().lines.find((x) => x.id === id);
  if (!l) return 0;
  const norm = (s: string) => s.toLowerCase().replace(/[^a-zа-яё0-9]/gi, '');
  const k = (l.words ?? []).find((x) => norm(x.w).startsWith(norm(w)));
  return Math.round((k ? k.s : l.start) * 30) + off;
};
const require_icon = (n: string) => ICONS[n];
const sceneF = (id: string) => getTL().scenes.find((s) => s.id === id)!;
/** typewriter: first n characters of t after frame a (cps chars per frame) */
const tw = (t: string, f: number, a: number, cps = 1) => (f < a ? '' : t.slice(0, Math.floor((f - a) * cps) + 1));

const Svg: React.FC<{op?: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({op = 1, children, style}) =>
  op <= 0 ? null : <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: op, ...style}}>{children}</svg>;
/** full-stage group: transform around (ox, oy) */
const Grp: React.FC<{sc?: number; op?: number; ox?: number; oy?: number; rot?: number; dx?: number; dy?: number; filter?: string; children?: React.ReactNode}> = ({sc = 1, op = 1, ox = 960, oy = 540, rot = 0, dx = 0, dy = 0, filter, children}) =>
  op <= 0.001 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: Math.min(1, op), transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${sc})`, transformOrigin: `${ox}px ${oy}px`, filter}}>{children}</div>
  );
/** camera window: children in stage coordinates, clipped to the rectangle; cam = {x, y, s} around (ox, oy) */
const Clip: React.FC<{x1?: number; y1?: number; x2?: number; y2?: number; r?: number; border?: boolean; s?: number; dx?: number; dy?: number; ox?: number; oy?: number; op?: number; children?: React.ReactNode}> = ({x1 = 380, y1 = 245, x2 = 1560, y2 = 855, r = 30, border = false, s = 1, dx = 0, dy = 0, ox = 960, oy = 550, op = 1, children}) =>
  op <= 0.001 ? null : (
    <div style={{position: 'absolute', left: x1, top: y1, width: x2 - x1, height: y2 - y1, overflow: 'hidden', borderRadius: r, opacity: op, boxShadow: border ? `inset 0 0 0 4px ${NAVY}` : undefined}}>
      <div style={{position: 'absolute', left: -x1, top: -y1, width: 1920, height: 1080, transform: `translate(${dx}px, ${dy}px) scale(${s})`, transformOrigin: `${ox}px ${oy}px`}}>{children}</div>
      {border && <div style={{position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, borderRadius: r, border: `4px solid ${NAVY}`}} />}
    </div>
  );

/** label chip centred at (x, y): EN bold over a small RU line */
function Chip({f, a, out, x, y, en, ru, dot, g = 0, gc = COL.yellow, w, size = 28, bg = '#fff', bc = NAVY, mono = false, noPop = false, op: op0 = 1}: {f: number; a: number; out?: number; x: number; y: number; en: string; ru?: string; dot?: string; g?: number; gc?: string; w?: number; size?: number; bg?: string; bc?: string; mono?: boolean; noPop?: boolean; op?: number}) {
  if (f < a) return null;
  const p = noPop ? 1 : pop(f, a, 180, 13);
  const op = (out !== undefined ? outF(f, out) : 1) * op0;
  if (op <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p * (1 + 0.07 * g)})`, opacity: op * clamp01(p * 2), fontFamily: FONT, whiteSpace: 'nowrap'}}>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, width: w, boxSizing: 'border-box', background: bg, border: `3px solid ${bc}`, borderRadius: 16, padding: '4px 18px 6px', boxShadow: `0 0 0 ${7 * g}px ${gc}99, 0 5px 0 rgba(33,41,63,0.10)`}}>
        {dot && <div style={{width: 18, height: 18, borderRadius: 9, background: dot, border: `3px solid ${NAVY}`, flex: 'none'}} />}
        <div style={{textAlign: 'center'}}>
          <div style={{fontSize: size, fontWeight: 800, color: NAVY, lineHeight: 1.08, fontFamily: mono ? 'Menlo, "DejaVu Sans Mono", monospace' : FONT}}>{en}</div>
          {ru && <div style={{fontSize: 21, fontWeight: 600, color: bc === NAVY ? GR : bc, lineHeight: 1.15}}>{ru}</div>}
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
/** a chain of term cards: each [cue, props] lasts until the next one starts */
type TCP = {term: string; def?: string; ru?: string; hl?: string[]; small?: boolean};
function TCs({f, list, end}: {f: number; list: [number, TCP | null][]; end?: number}) {
  return <>{list.map(([a, p], i) => (p ? <TC key={i} f={f} a={a} out={i + 1 < list.length ? list[i + 1][0] - 1 : end} {...p} /> : null))}</>;
}

/** speech bubble box centred at (x, y) with a tail to (tx, ty) */
function SBub({f, a, out, x, y, w, h, lines, ru, tx, ty, size = 28, bg = '#fff', col = NAVY, rot = 0, dx = 0}: {f: number; a: number; out?: number; x: number; y: number; w: number; h: number; lines: string[]; ru?: string; tx?: number; ty?: number; size?: number; bg?: string; col?: string; rot?: number; dx?: number}) {
  if (f < a) return null;
  const p = pop(f, a, 200, 12);
  const op = out !== undefined ? outF(f, out, 6) : 1;
  if (op <= 0) return null;
  let tail: React.ReactNode = null;
  if (tx !== undefined && ty !== undefined) {
    const bx = Math.max(x - w / 2 + 40, Math.min(x + w / 2 - 40, lerp(x, tx, 0.6)));
    const by = ty > y ? y + h / 2 - 3 : y - h / 2 + 3;
    tail = <path d={`M ${bx - 17} ${by} L ${tx} ${ty} L ${bx + 17} ${by}`} fill={bg} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />;
  }
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: op, transform: `translateX(${dx}px) rotate(${rot}deg) scale(${p})`, transformOrigin: `${tx ?? x}px ${ty ?? y}px`}}>
      {tail && <Svg>{tail}</Svg>}
      <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', background: bg, border: `4px solid ${NAVY}`, borderRadius: 26, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, textAlign: 'center', boxShadow: '0 6px 0 rgba(33,41,63,0.10)'}}>
        {lines.map((t, i) => <div key={i} style={{fontSize: size, fontWeight: 800, color: col, lineHeight: 1.12, whiteSpace: 'nowrap'}}>{t}</div>)}
        {ru && <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.2, marginTop: 3, whiteSpace: 'nowrap'}}>{ru}</div>}
      </div>
      {tail && <Svg><path d={`M ${Math.max(x - w / 2 + 40, Math.min(x + w / 2 - 40, lerp(x, tx!, 0.6))) - 13} ${ty! > y ? y + h / 2 - 4 : y - h / 2 + 4} h 26`} stroke={bg} strokeWidth={6} /></Svg>}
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

/** desktop monitor: screen w×h centred at (x, y), stand below */
function Mon({x, y, w, h, scr = '#CFE3FF', op = 1, sc = 1, rot = 0, stand = 18, filter, children}: {x: number; y: number; w: number; h: number; scr?: string; op?: number; sc?: number; rot?: number; stand?: number; filter?: string; children?: React.ReactNode}) {
  if (op <= 0 || sc <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h + stand + 12, opacity: op, transform: `rotate(${rot}deg) scale(${sc})`, transformOrigin: '50% 100%', filter}}>
      <div style={{position: 'absolute', left: w / 2 - w * 0.08, top: h - 6, width: w * 0.16, height: stand + 8, background: '#9AA6C2', border: `4px solid ${NAVY}`, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: w / 2 - w * 0.22, top: h + stand - 2, width: w * 0.44, height: 14, background: '#9AA6C2', border: `4px solid ${NAVY}`, borderRadius: 7, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, background: '#3B4766', border: `5px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', boxShadow: '0 6px 0 rgba(33,41,63,0.12)'}}>
        <div style={{position: 'absolute', left: 6, top: 6, right: 6, bottom: 6, background: scr, borderRadius: 7, overflow: 'hidden'}}>{children}</div>
        <div style={{position: 'absolute', left: 12, top: 11, width: '28%', height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.5)'}} />
      </div>
    </div>
  );
}

/** laptop: screen w×h centred at (x, y), base below */
function Laptop({x, y, w, h, scr = '#CFE3FF', op = 1, sc = 1, children}: {x: number; y: number; w: number; h: number; scr?: string; op?: number; sc?: number; children?: React.ReactNode}) {
  if (op <= 0 || sc <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2 - 20, top: y - h / 2, width: w + 40, height: h + 26, opacity: op, transform: `scale(${sc})`, transformOrigin: '50% 100%'}}>
      <div style={{position: 'absolute', left: 20, top: 0, width: w, height: h, background: '#3B4766', border: `5px solid ${NAVY}`, borderRadius: 12, boxSizing: 'border-box'}}>
        <div style={{position: 'absolute', left: 6, top: 6, right: 6, bottom: 6, background: scr, borderRadius: 6, overflow: 'hidden'}}>{children}</div>
      </div>
      <div style={{position: 'absolute', left: 0, top: h - 4, width: w + 40, height: 24, background: '#B7C1D8', border: `5px solid ${NAVY}`, borderRadius: '6px 6px 14px 14px', boxSizing: 'border-box'}} />
    </div>
  );
}

/** envelope (the packet language of the whole part): blue = data, red = forged / hostile, green = reply */
const ENVC: Record<string, string> = {blue: COL.blue, red: COL.red, green: COL.green, orange: '#FF9F43', white: '#FFFFFF', yellow: COL.yellow, grey: '#AEB7C9'};
function Env({x, y, w = 80, h = 55, c = 'blue', op = 1, sc = 1, rot = 0, label, lsize = 26, mark}: {x: number; y: number; w?: number; h?: number; c?: string; op?: number; sc?: number; rot?: number; label?: string; lsize?: number; mark?: 'q' | 'srv' | 'house'}) {
  if (op <= 0 || sc <= 0.001) return null;
  const fill = ENVC[c] ?? c;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: op, transform: `rotate(${rot}deg) scale(${sc})`}}>
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <rect x={2} y={4} width={w - 4} height={h - 4} rx={8} fill="rgba(33,41,63,0.15)" />
        <rect x={2} y={2} width={w - 4} height={h - 4} rx={8} fill={fill} stroke={NAVY} strokeWidth={3.5} />
        <path d={`M ${w * 0.08} ${h - 7} L ${w * 0.4} ${h * 0.5}`} stroke="rgba(33,41,63,0.3)" strokeWidth={2.5} />
        <path d={`M ${w * 0.92} ${h - 7} L ${w * 0.6} ${h * 0.5}`} stroke="rgba(33,41,63,0.3)" strokeWidth={2.5} />
        <path d={`M 5 6 L ${w / 2} ${h * 0.6} L ${w - 5} 6`} fill={fill} stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
        <path d={`M 9 8 L ${w * 0.3} ${h * 0.3}`} stroke="rgba(255,255,255,0.6)" strokeWidth={3} strokeLinecap="round" />
        {mark === 'q' && <g><circle cx={w - 12} cy={h - 12} r={11} fill="#fff" stroke={NAVY} strokeWidth={2.5} /><text x={w - 12} y={h - 6.5} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={16} fill={COL.red}>?</text></g>}
        {mark === 'srv' && <g><rect x={w - 24} y={h - 26} width={18} height={22} rx={3} fill="#9475EB" stroke={NAVY} strokeWidth={2.5} /><line x1={w - 20} y1={h - 19} x2={w - 10} y2={h - 19} stroke="#fff" strokeWidth={2} /><line x1={w - 20} y1={h - 12} x2={w - 10} y2={h - 12} stroke="#fff" strokeWidth={2} /></g>}
        {mark === 'house' && <path d={`M ${w - 25} ${h - 14} L ${w - 15} ${h - 24} L ${w - 5} ${h - 14} V ${h - 5} H ${w - 25} Z`} fill={COL.yellow} stroke={NAVY} strokeWidth={2.5} strokeLinejoin="round" />}
      </svg>
      {label && (
        <div style={{position: 'absolute', left: '50%', top: h * 0.62, transform: 'translate(-50%, -50%)', background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 10, padding: '0 10px 1px', fontFamily: FONT, fontWeight: 900, fontSize: lsize, color: NAVY, whiteSpace: 'nowrap', lineHeight: 1.15}}>{label}</div>
      )}
    </div>
  );
}

/** small hat silhouette above a figure: white / grey / black / split (white + black) */
function HatSil({x, y, k, s = 1, op = 1}: {x: number; y: number; k: 'white' | 'grey' | 'black' | 'split'; s?: number; op?: number}) {
  if (s <= 0.001 || op <= 0) return null;
  const c = k === 'white' ? '#FFFFFF' : k === 'grey' ? '#9AA3B5' : k === 'black' ? '#2B3045' : '#FFFFFF';
  const crown = 'M -20 6 C -22 -10 -18 -20 -8 -18 C -3 -12 3 -12 8 -18 C 18 -20 22 -10 20 6 Z';
  return (
    <svg width={80} height={50} style={{position: 'absolute', left: x - 40, top: y - 25, overflow: 'visible', opacity: op, transform: `scale(${s})`}}>
      <defs><clipPath id={`hs-r-${x}`}><rect x={40} y={0} width={60} height={60} /></clipPath></defs>
      <g transform="translate(40 26)">
        <ellipse cx={0} cy={8} rx={34} ry={9} fill={c} stroke={NAVY} strokeWidth={3.5} />
        <path d={crown} fill={c} stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M -20 1 C -7 5 7 5 20 1 L 20 6 C 7 10 -7 10 -20 6 Z" fill={k === 'black' ? COL.red : k === 'white' ? '#8EC5FF' : '#5D6A85'} stroke={NAVY} strokeWidth={2.5} />
      </g>
      {k === 'split' && (
        <g clipPath={`url(#hs-r-${x})`} transform="translate(40 26)">
          <ellipse cx={0} cy={8} rx={34} ry={9} fill="#2B3045" stroke={NAVY} strokeWidth={3.5} />
          <path d={crown} fill="#2B3045" stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
          <path d="M -20 1 C -7 5 7 5 20 1 L 20 6 C 7 10 -7 10 -20 6 Z" fill={COL.red} stroke={NAVY} strokeWidth={2.5} />
        </g>
      )}
    </svg>
  );
}

/** grey road band with a dashed centre line (horizontal), animated dashes if move > 0 */
function Road({x1, x2, y, h = 40, f = 0, move = 0, op = 1}: {x1: number; x2: number; y: number; h?: number; f?: number; move?: number; op?: number}) {
  return (
    <Svg op={op}>
      <rect x={x1} y={y - h / 2 + 4} width={x2 - x1} height={h} rx={h / 2} fill="rgba(33,41,63,0.12)" />
      <rect x={x1} y={y - h / 2} width={x2 - x1} height={h} rx={h / 2} fill="#8B95AB" stroke={NAVY} strokeWidth={4} />
      <line x1={x1 + h / 2} y1={y} x2={x2 - h / 2} y2={y} stroke="#fff" strokeWidth={4} strokeDasharray="22 16" strokeDashoffset={-f * move} />
    </Svg>
  );
}

/** pen: tip at (x, y), body up-right */
const Pen: React.FC<{x: number; y: number; op?: number; rot?: number; col?: string}> = ({x, y, op = 1, rot = 0, col = COL.red}) =>
  op <= 0 ? null : (
    <svg width={200} height={60} style={{position: 'absolute', left: x, top: y - 30, overflow: 'visible', opacity: op, transform: `rotate(${-28 + rot}deg)`, transformOrigin: '0px 30px'}}>
      <path d="M 0 30 L 22 22 L 22 38 Z" fill="#F7E0B5" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
      <path d="M 0 30 L 7 27.5 L 7 32.5 Z" fill={NAVY} />
      <rect x={22} y={20} width={130} height={20} rx={4} fill={col} stroke={NAVY} strokeWidth={3.5} />
      <rect x={30} y={23} width={60} height={4} rx={2} fill="rgba(255,255,255,0.55)" />
      <rect x={150} y={18} width={26} height={24} rx={6} fill="#5D6A85" stroke={NAVY} strokeWidth={3.5} />
    </svg>
  );

/** hourglass 22×30 (sand runs with t 0..1) */
const Hourglass: React.FC<{x: number; y: number; t: number; s?: number; op?: number}> = ({x, y, t, s = 1, op = 1}) =>
  op <= 0 ? null : (
    <svg width={30} height={40} style={{position: 'absolute', left: x - 15, top: y - 20, overflow: 'visible', opacity: op, transform: `scale(${s})`}}>
      <rect x={3} y={2} width={24} height={5} rx={2} fill="#A86F40" stroke={NAVY} strokeWidth={2.5} />
      <rect x={3} y={33} width={24} height={5} rx={2} fill="#A86F40" stroke={NAVY} strokeWidth={2.5} />
      <path d="M 6 7 L 24 7 L 16 20 L 24 33 L 6 33 L 14 20 Z" fill="#E8F1FF" stroke={NAVY} strokeWidth={2.5} strokeLinejoin="round" />
      <path d={`M ${8 + 6 * t} ${9 + 9 * t} L ${22 - 6 * t} ${9 + 9 * t} L 15 19 Z`} fill={COL.yellow} />
      <path d={`M 7 32 L 23 32 L ${23 - 7 * (1 - t)} ${32 - 10 * t} L ${7 + 7 * (1 - t)} ${32 - 10 * t} Z`} fill={COL.yellow} />
      {t < 0.98 && <line x1={15} y1={19} x2={15} y2={31} stroke={COL.yellow} strokeWidth={2} />}
    </svg>
  );

/** handset glyph (phone) */
const Handset: React.FC<{x: number; y: number; s?: number; op?: number; rot?: number; col?: string}> = ({x, y, s = 56, op = 1, rot = 0, col = NAVY}) =>
  op <= 0 ? null : (
    <svg width={s} height={s} viewBox="0 0 100 100" style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', opacity: op, transform: `rotate(${rot}deg)`}}>
      <path d="M 22 10 C 10 14 6 26 12 42 C 22 66 38 82 60 90 C 74 95 86 90 90 78 L 74 64 C 70 62 64 66 60 70 C 48 64 36 52 30 40 C 34 36 38 30 36 26 Z" fill={col} stroke={NAVY} strokeWidth={6} strokeLinejoin="round" />
    </svg>
  );

/** sound / call rings: arcs around (x, y), t 0..1 */
const Rings: React.FC<{x: number; y: number; t: number; r?: number; col?: string; dir?: number; n?: number}> = ({x, y, t, r = 30, col = NAVY, dir = 1, n = 2}) => {
  if (t <= 0 || t >= 1) return null;
  return (
    <g opacity={1 - t}>
      {Array.from({length: n}).map((_, i) => {
        const rr = r * (0.6 + i * 0.5 + t * 0.6);
        const a0 = -0.6, a1 = 0.6;
        return <path key={i} d={`M ${x + dir * rr * Math.cos(a0)} ${y + rr * Math.sin(a0)} A ${rr} ${rr} 0 0 ${dir > 0 ? 1 : 0} ${x + dir * rr * Math.cos(a1)} ${y + rr * Math.sin(a1)}`} fill="none" stroke={col} strokeWidth={5} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** bank card 56×38 */
const BankCard: React.FC<{x: number; y: number; s?: number; op?: number; rot?: number; c?: string}> = ({x, y, s = 1, op = 1, rot = 0, c = COL.blue}) =>
  op <= 0 ? null : (
    <svg width={56} height={38} style={{position: 'absolute', left: x - 28, top: y - 19, overflow: 'visible', opacity: op, transform: `rotate(${rot}deg) scale(${s})`}}>
      <rect x={2} y={2} width={52} height={34} rx={6} fill={c} stroke={NAVY} strokeWidth={3} />
      <rect x={2} y={9} width={52} height={7} fill={NAVY} opacity={0.75} />
      <rect x={8} y={21} width={12} height={9} rx={2} fill={COL.yellow} stroke={NAVY} strokeWidth={1.8} />
      <rect x={26} y={25} width={22} height={4} rx={2} fill="rgba(255,255,255,0.8)" />
    </svg>
  );

/** dashed arrow that draws itself (quadratic, bend = sideways bulge), dashes run along it */
function DArrow({f, a, x1, y1, x2, y2, bend = 0, col = COL.red, w = 8, head = 20, dash = '18 12', op = 1, d = 16, glow = 0}: {f: number; a: number; x1: number; y1: number; x2: number; y2: number; bend?: number; col?: string; w?: number; head?: number; dash?: string; op?: number; d?: number; glow?: number}) {
  if (f < a || op <= 0) return null;
  const p = prog(f, a, d);
  const cx = (x1 + x2) / 2 - (y2 - y1) * bend, cy = (y1 + y2) / 2 + (x2 - x1) * bend;
  const [ex, ey] = qPt(p, x1, y1, cx, cy, x2, y2);
  const [px, py] = qPt(Math.max(0, p - 0.06), x1, y1, cx, cy, x2, y2);
  const ang = Math.atan2(ey - py, ex - px);
  const ww = w * (1 + 0.5 * glow);
  return (
    <Svg op={op} style={{filter: glowF(col, glow)}}>
      <path d={qPath(x1, y1, cx, cy, x2, y2, p)} stroke={col} strokeWidth={ww} fill="none" strokeLinecap="round" strokeDasharray={dash} strokeDashoffset={-(f - a) * 1.2} />
      {p > 0.15 && <path d={`M ${ex - head * Math.cos(ang - 0.5)} ${ey - head * Math.sin(ang - 0.5)} L ${ex} ${ey} L ${ex - head * Math.cos(ang + 0.5)} ${ey - head * Math.sin(ang + 0.5)}`} stroke={col} strokeWidth={ww} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </Svg>
  );
}
/** gravity drop from h px above, landing at frame a + d, then a small bounce */
const dropY = (f: number, a: number, h = 120, d = 10, b = 12) => {
  if (f < a) return -h;
  const t = (f - a) / d;
  if (t < 1) return -h * (1 - t * t);
  const u = (f - a - d) / b;
  return u < 1 ? -h * 0.12 * Math.sin(Math.PI * u) : 0;
};
/** «steps up»: rise 60 px + fade in over 12 frames */
const up = (f: number, a: number, d = 12) => ({dy: 60 * (1 - prog(f, a, d)), op: prog(f, a, d)});
const Coin: React.FC<{x: number; y: number; r?: number; op?: number}> = ({x, y, r = 13, op = 1}) => (
  <g opacity={op}>
    <circle cx={x} cy={y} r={r} fill={COL.yellow} stroke={NAVY} strokeWidth={3} />
    <circle cx={x} cy={y} r={r * 0.55} fill="none" stroke="#E0A92A" strokeWidth={2.5} />
    <path d={`M ${x - r * 0.5} ${y - r * 0.45} q ${r * 0.2} ${-r * 0.25} ${r * 0.5} ${-r * 0.3}`} stroke="#fff" strokeWidth={2.5} fill="none" strokeLinecap="round" />
  </g>
);
/** 4-point sparkle */
const Spark: React.FC<{x: number; y: number; r: number; op?: number; col?: string}> = ({x, y, r, op = 1, col = '#fff'}) =>
  op <= 0 || r <= 0 ? null : (
    <path d={`M ${x} ${y - r} Q ${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q ${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q ${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q ${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z`} fill={col} stroke={NAVY} strokeWidth={2.5} opacity={op} />
  );
/** cloud (internet) centred at (x, y), w × h */
const Cloud: React.FC<{x: number; y: number; w: number; h: number; op?: number; sc?: number}> = ({x, y, w, h, op = 1, sc = 1}) =>
  op <= 0 || sc <= 0.001 ? null : (
    <svg width={w} height={h} viewBox="0 0 300 170" style={{position: 'absolute', left: x - w / 2, top: y - h / 2, overflow: 'visible', opacity: op, transform: `scale(${sc})`}}>
      <path d="M 60 150 C 15 150 8 100 45 88 C 40 45 95 30 118 58 C 130 18 200 12 212 60 C 255 50 290 85 268 118 C 292 135 275 152 250 150 Z" fill="#fff" stroke={NAVY} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 70 132 C 120 140 200 140 245 130" stroke="#D5E3F7" strokeWidth={10} fill="none" strokeLinecap="round" />
      <circle cx={110} cy={95} r={9} fill={COL.blue} opacity={0.5} /><circle cx={155} cy={80} r={7} fill={COL.blue} opacity={0.5} /><circle cx={195} cy={100} r={8} fill={COL.blue} opacity={0.5} />
      <path d="M 110 95 L 155 80 L 195 100" stroke={COL.blue} strokeWidth={3} fill="none" opacity={0.5} />
    </svg>
  );

/* =================================================================== 1 LINK: the hacker of part 1, now the network */
const NETM: P2[] = [[1010, 450], [1240, 392], [1468, 450]];
const link: SceneDef = {
  id: 'link',
  tint: ['#EEF0FA', '#D5DAF0'],
  Stage: ({f}) => {
    const lk = C('b01.link'), nt = C('b01.net');
    const land = lk + 36;
    const fly = prog(f, lk + 18, 18);
    const [ex, ey] = arcPt(fly, 812, 690, 1130, 700, 90);
    const olOp = outF(f, nt, 10);
    const tilt = f >= land ? 4 * prog(f, land, 8) : 0;
    const hkX = lerp(760, 700, prog(f, nt, 16));
    const na = nt + 8;
    const lineP = (i: number) => prog(f, na + 10 + 5 * i, 12);
    return (
      <>
        {/* Olga, fooled and smiling */}
        <Pic src={K('olga')} x={1160} y={840 + hop(f, land, 12, 16)} h={290} bottom sc={pop(f, lk + 6)} rot={tilt} op={olOp} />
        <Pic src={K('hacker')} x={hkX} y={840} h={300} bottom sc={pop(f, lk)} />
        {f >= lk + 18 && olOp > 0 && (
          <Grp op={olOp}>
            <Env x={ex} y={ey} w={110} h={74} c="white" rot={-10 * (1 - fly)} />
            <Ic n="hook" x={ex + 48} y={ey + 40} s={46} rot={osc(f, 1.1, 12)} />
            <Svg><Spark x={ex + 58} y={ey + 30} r={13 * pulse(f, land, 2, 12)} col={COL.yellow} /></Svg>
          </Grp>
        )}
        {/* the network the next scenes attack */}
        {f >= na && (
          <>
            <Svg>
              {NETM.map(([x, y], i) => {
                const [x1, y1, x2, y2] = [x, y + 72, 1240 + (i - 1) * 22, 672];
                const p = lineP(i);
                return p > 0 ? <line key={i} x1={x1} y1={y1} x2={lerp(x1, x2, p)} y2={lerp(y1, y2, p)} stroke={NAVY} strokeWidth={6} strokeLinecap="round" /> : null;
              })}
            </Svg>
            {NETM.map(([x, y], i) => {
              const [x1, y1, x2, y2] = [x, y + 72, 1240 + (i - 1) * 22, 672];
              const q = (((f - na - 28 + 17 * i) % 44) + 44) % 44 / 44;
              return f >= na + 28 ? <Env key={'e' + i} x={lerp(x1, x2, q)} y={lerp(y1, y2, q)} w={34} h={24} c="blue" op={Math.min(1, (1 - q) * 5, q * 8)} /> : null;
            })}
            {NETM.map(([x, y], i) => <Mon key={'m' + i} x={x} y={y + osc(f, 2.4, 2, i)} w={130} h={88} stand={14} scr="#D7E8FF" sc={pop(f, na + 5 * i)}><svg width={118} height={76}><rect x={12} y={14} width={60} height={8} rx={4} fill="#9DB8E8" /><rect x={12} y={30} width={86} height={8} rx={4} fill="#9DB8E8" /><rect x={12} y={46} width={44} height={8} rx={4} fill="#9DB8E8" /></svg></Mon>)}
            <Pic src={PO('l13_3')} x={1240} y={832} h={160} bottom sc={pop(f, na + 16)} />
            <DArrow f={f} a={nt + 34} x1={812} y1={700} x2={1150} y2={720} bend={0.12} col={COL.red} />
          </>
        )}
        <BigText f={f} at={nt + 10} x={700 + osc(f, 1.6, 3)} y={462} text="?" size={110} color={COL.coral} />
      </>
    );
  },
  bot: (f) => {
    const lk = C('b01.link'), nt = C('b01.net');
    return B({
      pose: ps(f, [[0, 'explain'], [lk + 6, 'point'], [nt, 'explain'], [nt + 34, 'point']]),
      emo: em(f, [[0, 'neutral'], [lk + 36, 'worried'], [nt, 'neutral']]),
      gaze: gz(f, [[0, [760, 640]], [lk + 30, [1150, 680]], [nt, [700, 520]], [nt + 30, [1240, 560]]]),
    });
  },
  stu: (f) => {
    const lk = C('b01.link'), nt = C('b01.net');
    return S({
      pose: ps(f, [[0, 'idle'], [lk + 36, 'shrug'], [nt + 6, 'think']]),
      emo: em(f, [[0, 'neutral'], [lk + 36, 'surprised'], [nt + 6, 'think']]),
      gaze: gz(f, [[0, [760, 640]], [lk + 30, [1130, 690]], [nt, [700, 500]], [nt + 30, [1240, 560]]]),
      jump: hop(f, lk + 38, 12, 22),
    });
  },
};

/* =================================================================== 2 HATS: three hats on a shelf */
const HX = [650, 960, 1270];
const HSRC = ['hat_white', 'hat_grey', 'hat_black'];
const hats: SceneDef = {
  id: 'hats',
  tint: ['#F4F0FB', '#E2D9F4'],
  Stage: ({f}) => {
    const s0 = sceneF('hats').startF;
    const ask = C('s01.ask'), no = C('b02.no'), wh = C('b02.white'), fix = C('b02.fix'), bl = C('b03.black'), mo = C('b03.money'), gr = C('b04.grey'), nf = C('b04.notfor'), gu = C('s02.guess'), gv = C('b05.gavel');
    const tcA = Math.max(wh, s0 + 66);
    const pl = prog(f, s0 + 2, 14);
    const lift = [prog(f, wh, 14) * (1 - prog(f, bl, 12)), prog(f, gr + 4, 14), prog(f, bl + 4, 14) * (1 - prog(f, gr, 12))];
    const wob = f >= ask && f < ask + 28 ? 6 * Math.sin(((f - ask) / 14) * 2 * Math.PI) : 0;
    const strike = gv + 16;
    const halo = f >= gu ? prog(f, gu, 10) * (1 - prog(f, gv, 8)) : 0;
    const pW = f >= wh + 4 ? clamp01(lift[0] * 1.4 - 0.2) : 0;
    const pG = f >= gr + 8 ? clamp01(lift[1] * 1.4 - 0.2) : 0;
    const pB = f >= bl + 8 ? clamp01(lift[2] * 1.4 - 0.2) : 0;
    const flap = f >= nf && f < nf + 24 ? Math.sin(((f - nf) / 8) * Math.PI) : 0;
    const swing = f < gv + 6 ? -35 : f < strike ? lerp(-35, 10, prog(f, gv + 6, 10)) : lerp(10, 0, prog(f, strike, 10));
    const bagW = wOf(L('money_bag'), 96);
    return (
      <>
        {/* halo of the student's hope behind the grey hat */}
        {halo > 0 && (
          <Svg op={halo * (0.75 + 0.25 * osc(f, 0.8, 1))}>
            <defs><radialGradient id="halo"><stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.95} /><stop offset="60%" stopColor="#FFF6C9" stopOpacity={0.55} /><stop offset="100%" stopColor="#FFF6C9" stopOpacity={0} /></radialGradient></defs>
            <circle cx={960} cy={400} r={150} fill="url(#halo)" />
          </Svg>
        )}
        {/* shelf */}
        <Svg op={clamp01(pl * 2)}>
          {[560, 1360].map((x) => <path key={x} d={`M ${x - 14} 684 L ${x + 14} 684 L ${x + 14} 700 L ${x} 736 L ${x - 14} 736 Z`} fill="#9C6B3F" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" transform={`translate(0 ${(1 - pop(f, s0 + 8)) * -20})`} opacity={clamp01(pop(f, s0 + 8) * 2)} />)}
          <rect x={960 - 490 * pl} y={662} width={980 * pl} height={26} rx={7} fill="#C98B55" stroke={NAVY} strokeWidth={4} />
          <rect x={960 - 470 * pl} y={667} width={940 * pl} height={5} rx={2.5} fill="#E2AD78" />
        </Svg>
        {/* under the white hat: the owner's key */}
        <Pic src={PO('l14_7')} x={620} y={656} h={115} bottom sc={0.6 + 0.4 * pop(f, wh + 4)} op={pW} />
        <Grp op={pW}>
          <Burst f={f} at={fix} x={620} y={600} r={50} color={COL.green} />
          <Check f={f} at={fix} x={730} y={598} size={60} />
        </Grp>
        {/* under the black hat: crowbar and a full bag */}
        <Pic src={L('crowbar')} x={1195} y={656} h={120} bottom sc={0.6 + 0.4 * pop(f, bl + 8)} op={pB} />
        <Pic src={L('money_bag')} x={1335} y={656 + hop(f, mo, 12, 14)} h={110} bottom sc={0.6 + 0.4 * pop(f, bl + 10)} op={pB} />
        {f >= mo && f < mo + 34 && pB > 0 && (
          <Svg op={pB}>
            {[-30, 0, 30].map((dx, i) => {
              const t = clamp01((f - mo - 4 * i) / 22);
              if (t <= 0 || t >= 1) return null;
              return <Coin key={i} x={1335 + dx * Math.sin(Math.PI * t) * 0.8} y={576 - 70 * Math.sin(Math.PI * t) + 10 * i} op={t < 0.9 ? 1 : (1 - t) * 10} />;
            })}
          </Svg>
        )}
        {/* under the grey hat: a crowbar and an empty sack */}
        <Pic src={L('crowbar')} x={890} y={656} h={120} bottom sc={0.6 + 0.4 * pop(f, gr + 8)} op={pG} />
        {pG > 0 && (
          <div style={{position: 'absolute', left: 1035 - bagW / 2, top: 656 - 96, width: bagW, height: 96, opacity: pG * 0.9, transform: `scale(${(1 + 0.08 * flap) * (0.6 + 0.4 * pop(f, gr + 10))}, ${(0.62 - 0.06 * flap) * (0.6 + 0.4 * pop(f, gr + 10))})`, transformOrigin: '50% 100%', filter: 'grayscale(1) brightness(1.12)'}}>
            <Img src={staticFile(L('money_bag') + '.png')} style={{width: '100%', height: '100%', clipPath: 'inset(27% 0 0 0)'}} />
          </div>
        )}
        {f >= nf + 4 && f < nf + 30 && <Svg><Puff x={1035 + 8 * prog(f, nf + 4, 24)} y={606 - 34 * prog(f, nf + 4, 24)} r={12 + 14 * prog(f, nf + 4, 24)} op={(1 - prog(f, nf + 4, 26)) * pG} col="#D9DCE4" /></Svg>}
        {/* the hats */}
        {HX.map((x, i) => {
          const a = s0 + 10 + 6 * i;
          if (f < a) return null;
          const g = i === 0 ? pulse(f, no, 2, 16) : 0;
          return <Pic key={i} src={L(HSRC[i])} x={x} y={660 + dropY(f, a, 120) - 190 * lift[i]} h={140} bottom rot={wob * (i === 1 ? -1 : 1) - 10 * lift[i]} style={{filter: glowF(COL.yellow, g)}} />;
        })}
        {/* the judge */}
        {f >= gv && (
          <>
            <Pic src={PO('l02_3')} x={1270} y={452} h={140} bottom sc={pop(f, gv, 200, 12)} rot={swing} />
            <Burst f={f} at={strike} x={1110} y={418} r={40} color={COL.red} />
            <StampX f={f} at={strike} x={890} y={598} size={90} />
          </>
        )}
        {/* chips under the shelf */}
        <Chip f={f} a={wh + 6} x={650} y={800} w={280} en="White hat" ru="с разрешения" dot="#FFFFFF" />
        {f < strike ? <Chip f={f} a={gr + 8} x={960} y={800} w={280} en="Grey hat" ru="без разрешения" dot="#9AA3B5" g={pulse(f, gu, 3, 14)} gc="#FFFFFF" />
          : <Chip f={f} a={strike} x={960} y={800} w={280} en="Grey hat" ru="уже преступление" dot="#9AA3B5" bc={COL.red} />}
        <Chip f={f} a={bl + 8} x={1270} y={800} w={280} en="Black hat" ru="ради денег или вреда" dot="#2B3045" />
        <TCs f={f} list={[
          [tcA, {term: 'White hat', def: 'Ethical hackers who use their skills for good, ethical and legal purposes.', ru: 'с разрешения ищут дыры, чтобы их закрыли', hl: ['good, ethical and legal']}],
          [bl, {term: 'Black hat', def: 'Criminals who break security for personal gain or for malicious reasons.', ru: 'ломают ради денег или вреда', hl: ['for personal gain']}],
          [gr, {term: 'Grey hat', def: 'Commit crimes, but not for personal gain or to cause damage.', ru: 'без разрешения, но не ради денег и вреда', hl: ['not for personal gain']}],
        ]} />
      </>
    );
  },
  bot: (f) => {
    const ask = C('s01.ask'), wh = C('b02.white'), bl = C('b03.black'), gr = C('b04.grey'), gu = C('s02.guess'), gv = C('b05.gavel');
    return B({
      pose: ps(f, [[0, 'explain'], [ask, 'idle'], [wh, 'point'], [bl, 'point'], [gr, 'point'], [gu, 'idle'], [gv, 'explain']]),
      emo: em(f, [[0, 'neutral'], [wh, 'happy'], [bl, 'worried'], [gr, 'neutral']]),
      gaze: gz(f, [[0, [960, 600]], [ask, STU_EYE()], [wh, [650, 420]], [bl, [1270, 420]], [gr, [960, 420]], [gu, STU_EYE()], [gv, [1270, 400]], [gv + 18, [890, 600]]]),
    });
  },
  stu: (f) => {
    const ask = C('s01.ask'), wh = C('b02.white'), bl = C('b03.black'), mo = C('b03.money'), gr = C('b04.grey'), gu = C('s02.guess'), gv = C('b05.gavel');
    return S({
      pose: ps(f, [[0, 'idle'], [ask, 'hand'], [wh, 'think'], [gu, 'thumb'], [gv, 'shrug']]),
      emo: em(f, [[0, 'neutral'], [ask, 'think'], [mo, 'surprised'], [gr, 'think'], [gu, 'happy'], [gv + 16, 'surprised']]),
      gaze: gz(f, [[0, [960, 600]], [ask, BOT_EYE()], [wh, [650, 450]], [bl, [1270, 450]], [gr, [960, 450]], [gu, BOT_EYE()], [gv, [1270, 420]]]),
      jump: hop(f, gv + 16, 12, 20) + hop(f, mo, 12, 14),
    });
  },
};

/* =================================================================== 3 ACTORS: the line-up */
const AX = [518, 767, 981, 1170, 1407];
const AH = 280, AB = 850;
const LPlate: React.FC<{x: number; y: number; s: number; op?: number}> = ({x, y, s, op = 1}) =>
  s <= 0.001 ? null : (
    <svg width={60} height={60} style={{position: 'absolute', left: x - 30, top: y - 30, overflow: 'visible', opacity: op, transform: `scale(${s})`}}>
      <rect x={3} y={3} width={54} height={54} rx={7} fill="#fff" stroke={COL.red} strokeWidth={5} />
      <rect x={3} y={3} width={54} height={54} rx={7} fill="none" stroke={NAVY} strokeWidth={2} />
      <path d="M 22 14 V 45 H 41" stroke={COL.red} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
const actors: SceneDef = {
  id: 'actors',
  tint: ['#FFF5E8', '#F7E1C4'],
  Stage: ({f}) => {
    const s0 = sceneF('actors').startF;
    const who = C('b06.who'), kid = C('b06.kid'), tools = C('b06.tools'), sign = C('b07.sign'), leak = C('b07.leak'), down = C('b07.down');
    const bag = C('b08.bag'), seal = C('b08.seal'), gov = C('b08.gov'), apt = C('b09.apt'), months = C('b09.months'), brk = C('b10.broker'), prize = C('b10.prize');
    const dim = 1 - 0.5 * prog(f, apt, 10) * (1 - prog(f, brk, 10));
    const wall = fadeIn(f, s0, 10);
    const spot = prog(f, who, 22);
    const k = up(f, kid), ac = up(f, sign), hk = up(f, bag), sp = up(f, seal), br = up(f, brk + 6);
    const rack = up(f, apt + 4), rackOut = 1 - prog(f, brk, 14);
    const protest = f >= sign + 12 && f < sign + 42 ? -14 * Math.abs(Math.sin(((f - sign - 12) / 10) * Math.PI)) : 0;
    const calN = [1, 2, 3, 6, 9, 12];
    const ci = f < months ? 0 : Math.min(5, Math.floor((f - months) / 9) + 1);
    const flip = f >= months && f < months + 54 ? Math.abs(Math.cos((((f - months) % 9) / 9) * Math.PI)) : 1;
    const eyeT = f - months - 8;
    const eyeUp = eyeT < 0 ? 0 : eyeT < 10 ? eyeT / 10 : eyeT < 46 ? 1 : eyeT < 58 ? 1 - (eyeT - 46) / 12 : 0;
    const blink = (eyeT > 18 && eyeT < 22) || (eyeT > 30 && eyeT < 34) ? 0.15 : 1;
    const winT = f - down;
    return (
      <>
        {/* line-up wall */}
        <Svg op={wall}>
          <rect x={390} y={366} width={1160} height={490} rx={26} fill="rgba(33,41,63,0.10)" />
          <rect x={390} y={360} width={1160} height={490} rx={26} fill="#DDE4F1" stroke={NAVY} strokeWidth={4} />
          {[440, 500, 560, 620, 680, 740, 800].map((y, i) => (
            <g key={y}>
              <line x1={410} y1={y} x2={1530} y2={y} stroke="#B9C4DA" strokeWidth={i % 2 ? 2.5 : 4} />
              <line x1={410} y1={y} x2={448} y2={y} stroke="#8D9AB8" strokeWidth={5} />
              <line x1={1492} y1={y} x2={1530} y2={y} stroke="#8D9AB8" strokeWidth={5} />
            </g>
          ))}
          {spot > 0 && spot < 1 && (
            <>
              <defs><radialGradient id="spotl"><stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.85} /><stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} /></radialGradient></defs>
              <ellipse cx={lerp(450, 1490, spot)} cy={630} rx={170} ry={210} fill="url(#spotl)" opacity={Math.sin(Math.PI * spot)} />
            </>
          )}
        </Svg>
        {f >= who && (
          <div style={{position: 'absolute', left: 960, top: 398, transform: `translate(-50%,-50%) scale(${pop(f, who)})`, background: NAVY, borderRadius: 14, padding: '5px 26px 7px', textAlign: 'center', fontFamily: FONT, whiteSpace: 'nowrap', boxShadow: '0 5px 0 rgba(33,41,63,0.15)'}}>
            <div style={{fontSize: 30, fontWeight: 900, color: '#fff', letterSpacing: 1}}>Threat actors</div>
            <div style={{fontSize: 21, fontWeight: 600, color: '#C9D3EA'}}>кто нападает</div>
          </div>
        )}
        {/* 1 script kiddie */}
        <Pic src={L('kid_hacker')} x={AX[0]} y={AB + k.dy + hop(f, tools, 12, 10)} h={AH} bottom op={k.op * dim} />
        <LPlate x={AX[0]} y={530} s={0.85 * pop(f, kid + 8)} op={dim} />
        {f >= tools && f < tools + 30 && (
          <Svg>
            {[[-26, 0], [0, 1], [24, 2]].map(([dx, i]) => {
              const t = clamp01((f - tools - 3 * i) / 20);
              if (t <= 0 || t >= 1) return null;
              const x = 590 + dx * t, y = 715 - 70 * Math.sin(Math.PI * t);
              return i === 1 ? <g key={i}><circle cx={x} cy={y} r={11} fill="#AEB7C9" stroke={NAVY} strokeWidth={3} /><circle cx={x} cy={y} r={4} fill="#fff" stroke={NAVY} strokeWidth={2} /></g>
                : <path key={i} d={`M ${x - 12} ${y + 10} L ${x + 6} ${y - 8} M ${x + 2} ${y - 12} a 7 7 0 1 0 8 8`} stroke={i ? COL.teal : COL.coral} strokeWidth={6} fill="none" strokeLinecap="round" />;
            })}
          </Svg>
        )}
        <Burst f={f} at={tools} x={592} y={715} r={40} color={COL.yellow} />
        {/* 2 hacktivist */}
        <Pic src={L('activist')} x={AX[1]} y={AB + ac.dy + protest} h={AH} bottom op={ac.op * dim} />
        <HatSil x={AX[1]} y={535} k="grey" s={pop(f, sign + 10)} op={dim} />
        {f >= leak && f < leak + 40 && (
          <Svg>
            {([[700, 470], [770, 452], [845, 476]] as P2[]).map(([tx, ty], i) => {
              const t = clamp01((f - leak - 5 * i) / 24);
              if (t <= 0 || t >= 1) return null;
              const [x, y] = arcPt(t, 795, 620, tx, ty, 40);
              return (
                <g key={i} opacity={t < 0.7 ? 1 : (1 - t) / 0.3} transform={`rotate(${(i - 1) * 25 * t} ${x} ${y})`}>
                  <path d={`M ${x - 18} ${y - 24} H ${x + 10} L ${x + 18} ${y - 16} V ${y + 24} H ${x - 18} Z`} fill="#fff" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
                  <rect x={x - 11} y={y - 10} width={20} height={4} rx={2} fill={COL.red} />
                  <rect x={x - 11} y={y} width={22} height={4} rx={2} fill="#C2CCDC" />
                  <rect x={x - 11} y={y + 10} width={14} height={4} rx={2} fill="#C2CCDC" />
                </g>
              );
            })}
          </Svg>
        )}
        {winT >= 0 && winT < 46 && (
          <div style={{position: 'absolute', left: 580, top: 377, width: 120, height: 86, opacity: winT < 36 ? 1 : 1 - (winT - 36) / 10, transform: `translateY(${25 * prog(f, down + 12, 10)}px) rotate(${80 * prog(f, down + 12, 10, (x) => x * x)}deg) scale(${pop(f, down)})`, transformOrigin: '100% 100%'}}>
            <svg width={120} height={86} style={{overflow: 'visible'}}>
              <rect x={2} y={2} width={116} height={82} rx={10} fill="#fff" stroke={NAVY} strokeWidth={4} />
              <path d="M 2 22 V 12 Q 2 2 12 2 H 108 Q 118 2 118 12 V 22 Z" fill={COL.blue} stroke={NAVY} strokeWidth={4} />
              {[16, 28, 40].map((x) => <circle key={x} cx={x} cy={12} r={3.5} fill="#fff" />)}
              <rect x={14} y={34} width={60} height={8} rx={4} fill="#C2CCDC" /><rect x={14} y={50} width={88} height={8} rx={4} fill="#C2CCDC" /><rect x={14} y={66} width={40} height={8} rx={4} fill="#C2CCDC" />
            </svg>
          </div>
        )}
        {winT >= 20 && winT < 44 && <Svg><Puff x={690} y={478} r={10 + 14 * prog(f, down + 20, 20)} op={1 - prog(f, down + 20, 24)} col="#E9ECF2" /></Svg>}
        {/* 3 cybercriminal */}
        <Pic src={K('hacker')} x={AX[2]} y={AB + hk.dy} h={AH} bottom op={hk.op * dim} />
        {f >= bag + 8 && <Pic src={L('money_bag')} x={1012} y={AB + dropY(f, bag + 8, 110, 9)} h={84} bottom op={dim} />}
        {f >= bag + 18 && f < bag + 60 && <Svg>{[[985, 775], [1040, 760], [1012, 742]].map(([x, y], i) => <Spark key={i} x={x} y={y} r={11 * Math.sin(Math.PI * clamp01((f - bag - 18 - 6 * i) / 16))} col={COL.yellow} />)}</Svg>}
        <HatSil x={AX[2]} y={535} k="black" s={pop(f, bag + 10)} op={dim} />
        {/* 4 state-sponsored */}
        <Pic src={L('spy_agent')} x={AX[3]} y={AB + sp.dy} h={AH} bottom op={sp.op * dim} />
        <HatSil x={AX[3]} y={535} k="split" s={pop(f, seal + 10)} op={dim} />
        {f >= gov && (
          <>
            <Svg op={dim}>
              <g transform={`translate(1202 744) scale(${1.4 - 0.4 * prog(f, gov, 8)})`}>
                <circle r={26} fill={COL.yellow} stroke={NAVY} strokeWidth={3.5} />
                <path d="M 0 -15 L 4.4 -5 L 15 -4.6 L 6.8 2.6 L 9.4 13 L 0 7.2 L -9.4 13 L -6.8 2.6 L -15 -4.6 L -4.4 -5 Z" fill="#E0A92A" stroke={NAVY} strokeWidth={2.5} strokeLinejoin="round" />
              </g>
            </Svg>
            <Burst f={f} at={gov + 6} x={1202} y={744} r={30} color={COL.yellow} />
          </>
        )}
        {/* 5a APT: a rack, eyes over it, months on the calendar */}
        {f >= apt && rackOut > 0 && (
          <Grp op={rackOut} dy={40 * (1 - rackOut)}>
            {eyeUp > 0 && (
              <Svg>
                <ellipse cx={1407} cy={590 - 28 * eyeUp} rx={36} ry={14} fill="#2B3045" stroke={NAVY} strokeWidth={3} />
                {[-14, 14].map((dx) => <ellipse key={dx} cx={1407 + dx} cy={589 - 28 * eyeUp} rx={7} ry={6 * blink} fill={COL.yellow} />)}
              </Svg>
            )}
            <Pic src={PO('l14_1')} x={AX[4]} y={AB + rack.dy} h={AH} bottom op={rack.op} />
            {f >= apt + 10 && (
              <div style={{position: 'absolute', left: 1327, top: 340, width: 160, height: 180, transform: `scale(${pop(f, apt + 10)}) scaleY(${0.3 + 0.7 * flip})`, transformOrigin: '50% 0%'}}>
                <div style={{position: 'absolute', inset: 0, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 14, overflow: 'hidden', boxShadow: '0 6px 0 rgba(33,41,63,0.12)', fontFamily: FONT, textAlign: 'center'}}>
                  <div style={{height: 44, background: COL.red, borderBottom: `4px solid ${NAVY}`, color: '#fff', fontSize: 26, fontWeight: 900, lineHeight: '42px'}}>months</div>
                  <div style={{fontSize: 70, fontWeight: 900, color: NAVY, lineHeight: '84px'}}>{calN[ci]}</div>
                  <div style={{fontSize: 20, fontWeight: 600, color: GR, marginTop: -8}}>месяцев</div>
                </div>
              </div>
            )}
          </Grp>
        )}
        {/* 5b vulnerability broker */}
        <Pic src={L('broker')} x={AX[4]} y={AB + br.dy} h={AH} bottom op={br.op} />
        <HatSil x={AX[4]} y={535} k="grey" s={pop(f, brk + 14)} />
        {f >= prize && f < prize + 30 && <Svg><Spark x={1328} y={672} r={22 * Math.sin(Math.PI * clamp01((f - prize) / 24))} /></Svg>}
        <Burst f={f} at={prize + 4} x={1492} y={638} r={50} color={COL.yellow} />
        <TCs f={f} list={[
          [kid, {term: 'Script kiddie', def: 'Inexperienced threat actors running existing scripts, tools and exploits.', ru: 'новичок с чужими готовыми программами', hl: ['existing']}],
          [sign, {term: 'Hacktivist', def: 'Grey hats who protest against political and social ideas.', ru: 'протест: выкладывают секреты, валят сайты', hl: ['protest']}],
          [bag, {term: 'Cybercriminal', def: 'Black hats motivated to make money.', ru: 'ради денег', hl: ['to make money']}],
          [seal, {term: 'State-sponsored', def: 'Steal government secrets, gather intelligence, sabotage networks.', ru: 'шпионят по заданию государства', hl: ['gather intelligence']}],
          [apt, {term: 'APT · Advanced Persistent Threat', def: 'A continuous, well-funded attack on governments and big organizations; stays undetected for a long time.', ru: 'долгая тихая атака: хакеры месяцами сидят в сети', hl: ['continuous', 'undetected']}],
          [brk, {term: 'Vulnerability broker', def: 'Grey hats who discover exploits and report them to vendors for rewards.', ru: 'находят дыры и сообщают производителю за награду', hl: ['report them to vendors']}],
        ]} />
      </>
    );
  },
  bot: (f) => {
    const kid = C('b06.kid'), sign = C('b07.sign'), bag = C('b08.bag'), seal = C('b08.seal'), apt = C('b09.apt'), brk = C('b10.broker'), prize = C('b10.prize');
    return B({
      pose: ps(f, [[0, 'explain'], [kid, 'point'], [sign, 'point'], [bag, 'point'], [seal, 'explain'], [apt, 'think'], [brk, 'point'], [prize, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [bag, 'worried'], [seal, 'neutral'], [apt, 'worried'], [brk, 'neutral'], [prize, 'happy']]),
      gaze: gz(f, [[0, [960, 560]], [kid, [530, 700]], [sign, [770, 700]], [bag, [979, 700]], [seal, [1165, 700]], [apt, [1393, 600]], [brk, [1393, 700]]]),
    });
  },
  stu: (f) => {
    const kid = C('b06.kid'), tools = C('b06.tools'), sign = C('b07.sign'), bag = C('b08.bag'), seal = C('b08.seal'), gov = C('b08.gov'), apt = C('b09.apt'), months = C('b09.months'), brk = C('b10.broker'), prize = C('b10.prize');
    return S({
      pose: ps(f, [[0, 'idle'], [tools, 'shrug'], [sign, 'think'], [bag, 'idle'], [gov, 'think'], [months, 'panic'], [brk, 'idle'], [prize, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [tools, 'happy'], [sign, 'think'], [bag, 'surprised'], [gov, 'think'], [months, 'worried'], [brk, 'neutral'], [prize, 'happy']]),
      gaze: gz(f, [[0, [960, 600]], [kid, [530, 700]], [tools, BOT_EYE()], [sign, [770, 700]], [bag, [979, 700]], [seal, [1165, 700]], [apt, [1393, 560]], [brk, [1393, 700]]]),
      jump: hop(f, months, 14, 30),
    });
  },
};

/* =================================================================== 4 PACKETS: two roads in, envelopes, a forged return address */
const PHOTO = {x: 930, y: 430, w: 240, h: 170};
const EnvRow: React.FC<{y: number; en: string; ru: string; num: string; mark: number; icon: React.ReactNode; numCol?: string; glow?: number; strike?: number; newNum?: string}> = ({y, en, ru, num, mark, icon, numCol = NAVY, glow = 0, strike = 0, newNum}) => (
  <div style={{position: 'absolute', left: 740, top: y - 31, width: 380, height: 62, borderRadius: 14, background: '#fff', border: `3px solid ${NAVY}`, boxSizing: 'border-box', overflow: 'hidden', fontFamily: FONT}}>
    <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${mark * 100}%`, background: '#FFE27A'}} />
    <div style={{position: 'absolute', left: 10, top: 9, width: 40, height: 40}}>{icon}</div>
    <div style={{position: 'absolute', left: 58, top: 4, textAlign: 'left'}}>
      <div style={{fontSize: 27, fontWeight: 800, color: NAVY, lineHeight: 1.05}}>{en}</div>
      <div style={{fontSize: 20, fontWeight: 600, color: GR, lineHeight: 1.1}}>{ru}</div>
    </div>
    <div style={{position: 'absolute', right: 14, top: 13, fontFamily: 'Menlo, "DejaVu Sans Mono", monospace', fontSize: 27, fontWeight: 800, color: numCol, textShadow: glow > 0 ? `0 0 ${10 * glow}px ${COL.blue}` : undefined, opacity: newNum ? 1 - 0.75 * clamp01(strike * 2 - 1) : 1}}>
      {num}
      {strike > 0 && <div style={{position: 'absolute', left: -4, top: 15, height: 5, width: `${Math.min(1, strike * 2) * 108}%`, background: COL.red, borderRadius: 3}} />}
    </div>
    {newNum && <div style={{position: 'absolute', right: 14, top: 13, fontFamily: 'Menlo, "DejaVu Sans Mono", monospace', fontSize: 27, fontWeight: 900, color: COL.red, background: '#fff'}}>{newNum}</div>}
  </div>
);
const packets: SceneDef = {
  id: 'packets',
  tint: ['#EAF4FF', '#CFE3F8'],
  Stage: ({f}) => {
    const s0 = sceneF('packets').startF;
    const out = C('b11.out'), inn = C('b11.in'), vec = C('b11.vector');
    const cut = C('b12.cut'), pk = C('b12.packet'), env = C('b12.env'), to = C('b12.to'), fr = C('b12.from');
    const ip = C('b13.ip'), ask = C('s03.ask'), nob = C('b14.nobody'), forge = C('b14.forge'), spoof = C('b14.spoof');
    const rep = C('b15.reply'), blind = C('b15.blind'), dos = C('b15.dos'), sees = C('b16.sees'), nb = C('b16.nb'), talk = C('b16.talk');
    const zoom = prog(f, cut, 20);
    const mapOp = 1 - prog(f, cut + 10, 10);
    const roadOp = prog(f, cut + 16, 10);
    const vg = pulse(f, vec, 2, 14);
    // part B
    const split = Math.min(cut + 34, pk - 16);
    const ENVX = [700, 860, 1020, 1180];
    const big = f >= env ? prog(f, env, 16) : 0;
    const shrink = prog(f, spoof, 14);
    const bigSc = (0.18 + 0.82 * big) * (1 - 0.82 * shrink);
    const [bx, by] = f < spoof ? [lerp(560, 930, big), lerp(700, 440, big)] : [lerp(930, 640, shrink), lerp(440, 740, shrink)];
    const penT = prog(f, forge, 14);
    const [penX, penY] = arcPt(penT, 560, 660, 1010, 500, 120);
    const strikeT = clamp01((f - forge - 14) / 8);
    const newN = tw('10.0.0.7', f, forge + 24, 0.6);
    const iconFlip = f < forge + 14 ? 1 : Math.abs(Math.cos(Math.PI * prog(f, forge + 14, 10)));
    const showOlgaIcon = f >= forge + 19;
    // part C
    const hkX = lerp(480, 1060, prog(f, sees, 20));
    const walkBob = f >= sees && f < sees + 20 ? -6 * Math.abs(Math.sin(((f - sees) / 5) * Math.PI)) : 0;
    const olgaG = prog(f, talk, 12);
    const srvShake = shake(f, dos + 26, 30, 8);
    const srvRed = f >= dos + 26 && f < dos + 70 ? 0.6 + 0.4 * Math.sin((f - dos) / 3) : 0;
    return (
      <>
        {/* ---------------- part A: the map of Ponchik's network */}
        <Clip s={1 + 0.8 * zoom} ox={800} oy={560} op={mapOp}>
          <Svg op={fadeIn(f, s0 + 4, 10)}>
            <rect x={890} y={290} width={655} height={545} rx={34} fill="rgba(64,133,255,0.07)" stroke={COL.blue} strokeWidth={4} strokeDasharray="16 10" />
          </Svg>
          <Chip f={f} a={s0 + 8} x={1217} y={330} en="Ponchik network" ru="сеть «Пончика»" size={27} />
          <Pic src={K('shop')} x={1040} y={600} h={220} bottom sc={pop(f, s0 + 12)} />
          <Pic src={PO('l02_2')} x={1400} y={600} h={200} bottom sc={pop(f, s0 + 16)} />
          <Mon x={1400} y={712} w={190} h={125} stand={16} scr="#FFE1E1" sc={pop(f, inn)} filter={glowF(COL.red, 0.5 + 0.3 * osc(f, 0.9, 1))}>
            <div style={{position: 'absolute', left: 0, top: 0, right: 0, bottom: 0}}><Ic n="bug" x={89} y={57} s={78} rot={osc(f, 0.7, 10)} /></div>
          </Mon>
          <Cloud x={600} y={385} w={370} h={210} sc={pop(f, out)} />
          <Pic src={K('hacker')} x={600} y={765} h={230} bottom sc={pop(f, out + 4)} />
          <DArrow f={f} a={out + 10} x1={680} y1={640} x2={925} y2={500} bend={0.1} glow={vg} />
          <Chip f={f} a={out + 22} x={795} y={720} en="Outside" ru="снаружи" />
          <DArrow f={f} a={inn + 10} x1={1300} y1={700} x2={1150} y2={615} bend={-0.15} glow={vg} />
          <Chip f={f} a={inn + 22} x={1160} y={790} en="Inside" ru="изнутри" />
        </Clip>
        {/* ---------------- part B + C: one road from the hacker to the server */}
        {f >= cut + 16 && (
          <Grp op={roadOp}>
            <Road x1={570} x2={1290} y={740} f={f} move={0.8} />
            <Pic src={PO('l14_1')} x={1420 + srvShake} y={840} h={260} bottom style={{filter: srvRed > 0 ? glowF(COL.red, srvRed) : undefined}} />
            {/* Olga and her address (part C) */}
            {f >= rep && (
              <>
                <Pic src={PO('l02_2')} x={740} y={575} h={190} bottom sc={pop(f, rep, 160, 14)} style={{filter: olgaG > 0 ? `grayscale(${olgaG}) opacity(${1 - 0.4 * olgaG})` : undefined}} />
                <Pic src={K('olga')} x={900} y={575} h={175} bottom sc={pop(f, rep + 4)} style={{filter: olgaG > 0 ? `grayscale(${olgaG}) opacity(${1 - 0.5 * olgaG})` : undefined}} />
                <Chip f={f} a={rep + 8} x={540} y={440} en="10.0.0.7" mono size={26} />
              </>
            )}
            {/* the hacker */}
            <Pic src={K('hacker')} x={hkX} y={840 + walkBob} h={250} bottom />
          </Grp>
        )}
        {/* the photo is cut into four envelopes */}
        {f >= cut + 16 && f < split + 18 && (
          <>
            {[0, 1, 2, 3].map((i) => {
              const t = prog(f, split + 2 * i, 16);
              const x0 = PHOTO.x - PHOTO.w / 2 + 30 + 60 * i;
              const x = lerp(x0, ENVX[i], t), y = lerp(PHOTO.y, 740, t);
              return (
                <div key={i} style={{position: 'absolute', left: x - 30, top: y - 85, width: 60, height: 170, overflow: 'hidden', opacity: (f < split ? pop(f, cut + 16) : 1) * (1 - clamp01((t - 0.75) * 4)), transform: `scale(${1 - 0.6 * t}) rotate(${(i - 1.5) * 8 * t}deg)`}}>
                  <svg width={240} height={170} style={{position: 'absolute', left: -60 * i, top: 0}}>
                    <rect x={2} y={2} width={236} height={166} rx={6} fill="#BFE0FF" stroke={NAVY} strokeWidth={4} />
                    <circle cx={180} cy={48} r={22} fill={COL.yellow} stroke={NAVY} strokeWidth={3} />
                    <path d="M 4 150 L 70 70 L 120 120 L 160 90 L 236 150 V 166 H 4 Z" fill={COL.green} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
                    <path d="M 70 70 L 84 88 L 58 86 Z" fill="#fff" />
                  </svg>
                </div>
              );
            })}
            {f < split && <Chip f={f} a={cut + 22} x={PHOTO.x} y={PHOTO.y + 138} en="Photo" ru="фото" size={26} />}
          </>
        )}
        {/* four small envelopes on the road, then into the server */}
        {f >= split + 14 && f < pk + 60 && ENVX.map((x0, i) => {
          const k = 3 - i;
          const t = prog(f, pk + 7 * k, 22);
          if (t >= 1) return null;
          return <Env key={i} x={lerp(x0, 1335, t)} y={734} c="blue" sc={pop(f, split + 14 + 2 * i)} op={t > 0.85 ? (1 - t) / 0.15 : 1} />;
        })}
        <Chip f={f} a={pk} out={env} x={930} y={620} en="Packet" ru="пакет" />
        {/* the big envelope: to / from */}
        {f >= env && bigSc > 0.19 && (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${bx - 930}px, ${by - 440}px) scale(${bigSc})`, transformOrigin: '930px 440px'}}>
            <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
              <rect x={710} y={321} width={440} height={250} rx={22} fill="rgba(33,41,63,0.12)" />
              <rect x={710} y={315} width={440} height={250} rx={22} fill={shrink > 0.5 ? COL.red : '#DCEBFF'} stroke={NAVY} strokeWidth={5} />
              <path d="M 716 322 L 930 382 L 1144 322" fill="none" stroke={NAVY} strokeWidth={5} strokeLinejoin="round" />
            </svg>
            {shrink < 0.5 && (
              <>
                <EnvRow y={420} en="To" ru="кому" num="203.0.113.5" mark={prog(f, to, 10)} glow={pulse(f, ip, 3, 16)} numCol={f >= ip ? COL.blue : NAVY}
                  icon={<Pic src={K('shop')} x={20} y={20} h={40} />} />
                <EnvRow y={497} en="From" ru="от кого" num="66.6.6.6" mark={prog(f, fr, 10)} glow={pulse(f, ip, 3, 16) + 0.8 * pulse(f, nob, 3, 10)} numCol={f >= ip ? COL.blue : NAVY} strike={strikeT} newNum={newN || undefined}
                  icon={<div style={{transform: `scaleX(${iconFlip})`, width: 40, height: 40}}>{showOlgaIcon ? <Pic src={K('olga')} x={20} y={20} h={40} /> : <Pic src={K('hacker')} x={20} y={20} h={40} />}</div>} />
              </>
            )}
          </div>
        )}
        {/* forged envelope travels in */}
        {f >= spoof + 14 && f < spoof + 50 && <Env x={lerp(640, 1335, prog(f, spoof + 16, 30))} y={734} c="red" op={1 - clamp01((prog(f, spoof + 16, 30) - 0.85) / 0.15)} />}
        {/* the pen */}
        {f >= forge && f < forge + 44 && <Pen x={penX + (f >= forge + 14 && f < forge + 22 ? 90 * strikeT - 60 : 0)} y={penY} rot={56} op={1 - clamp01((f - forge - 38) / 6)} />}
        <Cap x={930} y={782} en="IPv6 header: fewer fields than IPv4" ru="у IPv6 в заголовке меньше полей" sc={pop(f, ip + 20)} op={outF(f, ask)} />
        <BigText f={f} at={ask} out={forge} x={1196} y={500} text="?" size={64} color={COL.coral} rot={f >= nob ? 14 * Math.sin((f - nob) / 5) * (1 - prog(f, nob, 30)) : 0} />
        {/* replies: blind */}
        {f >= rep + 10 && f < rep + 52 && (() => {
          const t = prog(f, rep + 10, 30);
          const [x, y] = arcPt(t, 1305, 650, 905, 505, 200);
          return <Env x={x} y={y} c="green" op={1 - clamp01((f - rep - 44) / 8)} />;
        })()}
        <BigText f={f} at={rep + 34} out={sees} x={480} y={540} text="?" size={56} color={COL.coral} />
        <Chip f={f} a={blind} x={560} y={330} w={340} en="Blind spoofing → DoS" ru="ответов не видит" />
        {f >= dos && f < dos + 70 && [0, 1, 2, 3, 4, 5].map((i) => {
          const t = clamp01((f - dos - 6 * i) / 26);
          return t > 0 && t < 1 ? <Env key={i} x={lerp(560, 1330, t)} y={734 + 6 * Math.sin(i * 1.7) * (1 - t)} c="red" op={t > 0.85 ? (1 - t) / 0.15 : 1} /> : null;
        })}
        {/* non-blind: the hacker stands on the path */}
        <Chip f={f} a={nb} x={1250} y={470} w={330} en="Non-blind" ru="видит ответы → перехват" />
        {f >= nb && <Ic n="eye" x={1060} y={545} s={50} sc={pop(f, nb) * (f >= nb + 26 && f < nb + 38 ? 1.25 : 1)} />}
        {f >= nb + 6 && f < nb + 74 && (() => {
          const t1 = prog(f, nb + 6, 18), t2 = prog(f, nb + 36, 22);
          const [x, y] = f < nb + 36 ? [lerp(1310, 1112, t1), lerp(734, 706, t1)] : arcPt(t2, 1000, 690, 905, 505, 60);
          return <Env x={x} y={y} c="green" op={1 - clamp01((f - nb - 66) / 8)} />;
        })()}
        {f >= talk && [0, 1].map((i) => {
          const t = (((f - talk + 18 * i) % 36) + 36) % 36 / 36;
          const right = Math.floor((f - talk + 18 * i) / 36) % 2 === 0;
          const q = right ? t : 1 - t;
          return <Env key={i} x={lerp(1140, 1300, q)} y={690 - 26 * Math.sin(Math.PI * t)} c={right ? 'red' : 'green'} w={60} h={42} />;
        })}
        <TCs f={f} list={[
          [vec, {term: 'Attack vector', def: 'A path by which a threat actor gains access to a server, host or network.', ru: 'путь внутрь: снаружи или изнутри', hl: ['path']}],
          [cut, {term: 'How data travels', ru: 'как идут данные по сети', small: true}],
          [ip, {term: 'IP address', ru: 'адрес компьютера в сети', small: true}],
          [spoof, {term: 'IP address spoofing', def: 'Packets with a false source IP address: to hide the sender or pose as another user.', ru: 'подделка адреса отправителя', hl: ['false source IP address']}],
        ]} />
      </>
    );
  },
  bot: (f) => {
    const out = C('b11.out'), inn = C('b11.in'), cut = C('b12.cut'), env = C('b12.env'), ask = C('s03.ask'), nob = C('b14.nobody'), forge = C('b14.forge'), rep = C('b15.reply'), sees = C('b16.sees');
    return B({
      pose: ps(f, [[0, 'explain'], [inn, 'point'], [cut, 'point'], [env, 'point'], [ask, 'idle'], [nob, 'explain'], [forge, 'point'], [rep, 'point'], [sees, 'point']]),
      emo: em(f, [[0, 'neutral'], [forge, 'worried'], [rep, 'neutral']]),
      gaze: gz(f, [[0, [800, 500]], [out, [600, 520]], [inn, [1300, 690]], [cut, [930, 430]], [env, [930, 440]], [ask, STU_EYE()], [nob, [1000, 497]], [forge, [1000, 497]], [rep, [820, 420]], [sees, [1060, 700]]]),
    });
  },
  stu: (f) => {
    const cut = C('b12.cut'), ask = C('s03.ask'), nob = C('b14.nobody'), forge = C('b14.forge'), blind = C('b15.blind'), talk = C('b16.talk');
    return S({
      pose: ps(f, [[0, 'idle'], [cut, 'think'], [ask, 'hand'], [nob, 'idle'], [forge, 'shrug'], [blind, 'think'], [talk, 'idle']]),
      emo: em(f, [[0, 'neutral'], [cut, 'think'], [nob, 'surprised'], [blind, 'think'], [talk, 'surprised']]),
      gaze: gz(f, [[0, [900, 520]], [cut, [930, 500]], [ask, BOT_EYE()], [nob, [1000, 497]], [blind, [560, 420]], [talk, [1200, 700]]]),
      jump: hop(f, talk, 12, 20),
    });
  },
};

/* =================================================================== 5 PING: sonar in the dark sea */
const PCS: {x: number; y: number; live: boolean}[] = [
  {x: 880, y: 330, live: true}, {x: 1110, y: 300, live: true}, {x: 1350, y: 350, live: false}, {x: 990, y: 530, live: true},
  {x: 1210, y: 500, live: true}, {x: 1450, y: 560, live: false}, {x: 1080, y: 720, live: true}, {x: 1360, y: 760, live: true},
];
const PEDGES: [number, number][] = [[0, 1], [0, 3], [1, 4], [3, 6], [4, 7]];
const SON: P2 = [522, 648];
const ping: SceneDef = {
  id: 'ping',
  tint: ['#E6EAF5', '#C9D1E8'],
  Stage: ({f}) => {
    const s0 = sceneF('ping').startF;
    const dark = C('b17.dark'), beep = C('b17.beep'), echo = C('b17.echo'), png = C('b18.ping'), icmp = C('b18.icmp'), err = C('b18.err');
    const many = C('b19.many'), map = C('b19.map'), recon = C('b19.recon'), edge = C('b20.edge'), block = C('b20.block');
    const panel = fadeIn(f, Math.min(dark, s0 + 6), 12);
    const rings: [number, boolean][] = [[beep + 6, false], [png + 2, false], [icmp + 4, true], [many, true], [many + 8, true], [many + 16, true]];
    const wall = prog(f, edge, 14);
    const back = 1 - prog(f, edge, 12);
    const live = PCS.map((p, i) => (p.live ? prog(f, echo + 4 * i, 8) * back : 0));
    const sw = (f - s0) * 0.09;
    const mapG = pulse(f, recon, 1, 24);
    const bt = (f - block - 2) / 36;
    return (
      <>
        <Svg op={panel}>
          <defs>
            <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1B2747" /><stop offset="100%" stopColor="#2B3B63" /></linearGradient>
            <clipPath id="seaClip"><rect x={400} y={250} width={1140} height={590} rx={34} /></clipPath>
            <clipPath id="wallClip"><rect x={400} y={250} width={390} height={590} /></clipPath>
          </defs>
          <rect x={400} y={256} width={1140} height={590} rx={34} fill="rgba(33,41,63,0.18)" />
          <rect x={400} y={250} width={1140} height={590} rx={34} fill="url(#sea)" stroke={NAVY} strokeWidth={5} />
          <g clipPath="url(#seaClip)">
            {[330, 470, 610, 750].map((y, i) => <path key={y} d={`M 400 ${y} q 70 ${-12} 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0`} stroke="rgba(255,255,255,0.06)" strokeWidth={4} fill="none" transform={`translate(${((f * 0.4 + i * 60) % 140) - 140} 0)`} />)}
            {/* rings from the sonar */}
            {rings.map(([a, dotted], i) => {
              const t = (f - a) / 36;
              if (t <= 0 || t >= 1) return null;
              const dt = dotted || (i === 1 && f >= icmp);
              return <circle key={i} cx={SON[0]} cy={SON[1]} r={1050 * t} fill="none" stroke="#7EF0C9" strokeWidth={dt ? 6 : 4} strokeDasharray={dt ? '4 14' : undefined} strokeLinecap="round" opacity={1 - 0.7 * t} />;
            })}
            {bt > 0 && bt < 1 && <g clipPath="url(#wallClip)"><circle cx={SON[0]} cy={SON[1]} r={1050 * bt} fill="none" stroke="#7EF0C9" strokeWidth={5} opacity={1 - 0.6 * bt} /></g>}
            {/* the map of the live hosts */}
            {PEDGES.map(([u, v], i) => {
              const p = prog(f, map + 5 * i, 12) * back;
              if (p <= 0) return null;
              const A = PCS[u], Bq = PCS[v];
              return <line key={i} x1={A.x} y1={A.y} x2={lerp(A.x, Bq.x, p)} y2={lerp(A.y, Bq.y, p)} stroke="#7EF0C9" strokeWidth={5 + 4 * mapG} strokeLinecap="round" style={{filter: glowF('#7EF0C9', mapG)}} />;
            })}
            {/* hidden computers */}
            {PCS.map((p, i) => {
              const k = live[i];
              const fl = p.live && f >= echo + 4 * i && f < echo + 4 * i + 8 ? 1 - (f - echo - 4 * i) / 8 : 0;
              const er = (f - echo - 4 * i) / 22;
              return (
                <g key={i} transform={`translate(${p.x} ${p.y}) scale(1.3) translate(${-p.x} ${-p.y})`}>
                  <rect x={p.x - 35} y={p.y - 26} width={70} height={50} rx={8} fill={k > 0 ? `rgba(126,240,201,${0.25 + 0.55 * k})` : '#22304F'} stroke={`rgba(255,255,255,${0.12 + 0.88 * k})`} strokeWidth={4} />
                  <rect x={p.x - 6} y={p.y + 24} width={12} height={10} fill={`rgba(255,255,255,${0.12 + 0.88 * k})`} />
                  <rect x={p.x - 20} y={p.y + 33} width={40} height={6} rx={3} fill={`rgba(255,255,255,${0.12 + 0.88 * k})`} />
                  {k > 0.5 && <circle cx={p.x} cy={p.y - 1} r={6 + 3 * mapG} fill="#7EF0C9" stroke="#fff" strokeWidth={2} opacity={prog(f, map + 8, 8)} />}
                  {fl > 0 && <circle cx={p.x} cy={p.y} r={46} fill="#fff" opacity={fl * 0.8} />}
                  {p.live && er > 0 && er < 1 && <circle cx={p.x} cy={p.y} r={10 + 40 * er} fill="none" stroke="#fff" strokeWidth={3} opacity={1 - er} />}
                  {p.live && er > 0 && er < 1 && (() => { const [x, y] = [lerp(p.x, SON[0], er), lerp(p.y, SON[1], er)]; return <circle cx={x} cy={y} r={7} fill="#7EF0C9" opacity={1 - er * 0.5} />; })()}
                  {!p.live && f >= echo && f < edge && [0, 1, 2].map((j) => {
                    const q = (((f - echo) / 30 + j / 3) % 1);
                    return <text key={j} x={p.x + 26 + 14 * q} y={p.y - 28 - 34 * q} fontFamily={FONT} fontWeight={800} fontSize={18 + 6 * q} fill="#8EA0C8" opacity={(1 - q) * 0.8}>z</text>;
                  })}
                </g>
              );
            })}
          </g>
          {/* edge wall */}
          {wall > 0 && (
            <g clipPath="url(#seaClip)"><g transform={`translate(0 ${560 * (1 - wall)})`}>
              <rect x={776} y={270} width={28} height={560} rx={6} fill="#F2A541" stroke={NAVY} strokeWidth={4} style={{filter: glowF(COL.yellow, 0.4)}} />
              {Array.from({length: 14}).map((_, i) => <line key={i} x1={778} y1={300 + 38 * i} x2={802} y2={300 + 38 * i} stroke="#B86E1E" strokeWidth={3} />)}
              {Array.from({length: 14}).map((_, i) => <line key={'v' + i} x1={i % 2 ? 786 : 795} y1={300 + 38 * i} x2={i % 2 ? 786 : 795} y2={338 + 38 * i} stroke="#B86E1E" strokeWidth={3} />)}
            </g></g>
          )}
        </Svg>
        <Burst f={f} at={block + 11} x={790} y={640} r={50} color="#FF9F43" />
        <StampX f={f} at={err} out={err + 30} x={1422} y={334} size={48} />
        {/* the sonar */}
        <Pic src={L('sonar')} x={560} y={830 + 50 * (1 - prog(f, dark, 14))} h={270} bottom op={prog(f, dark, 14)} style={{filter: glowF('#7EF0C9', 0.35 + 0.25 * osc(f, 1.2, 1))}} />
        {f >= dark + 10 && (
          <Svg>
            <line x1={SON[0]} y1={SON[1]} x2={SON[0] + 46 * Math.cos(sw)} y2={SON[1] + 46 * Math.sin(sw)} stroke="#CFFFEA" strokeWidth={4} strokeLinecap="round" />
            <circle cx={SON[0]} cy={SON[1]} r={6} fill="#CFFFEA" />
          </Svg>
        )}
        <SBub f={f} a={beep} out={png} x={760} y={470} w={300} h={78} lines={['Are you there?']} ru="Ты тут?" tx={592} ty={590} />
        <Chip f={f} a={block + 10} x={590} y={330} w={290} en="ICMP from internet" ru="на границе — стоп" />
        <TCs f={f} list={[
          [png, {term: 'ICMP · ping', def: 'ICMP carries diagnostic messages and reports errors; ping checks if a host answers.', ru: 'служебные сообщения сети: «ты тут?» и ошибки', hl: ['diagnostic', 'errors']}],
          [recon, {term: 'Reconnaissance', def: 'Using ICMP to map the network and find which hosts are active.', ru: 'разведка: кто в сети живой', hl: ['map the network']}],
        ]} />
      </>
    );
  },
  bot: (f) => {
    const dark = C('b17.dark'), beep = C('b17.beep'), echo = C('b17.echo'), map = C('b19.map'), edge = C('b20.edge'), block = C('b20.block');
    return B({
      pose: ps(f, [[0, 'explain'], [beep, 'point'], [echo, 'explain'], [map, 'point'], [edge, 'explain'], [block, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [block, 'proud']]),
      gaze: gz(f, [[0, [700, 560]], [dark, [560, 650]], [echo, [1100, 500]], [map, [1100, 520]], [edge, [790, 560]]]),
    });
  },
  stu: (f) => {
    const echo = C('b17.echo'), recon = C('b19.recon'), block = C('b20.block');
    return S({
      pose: ps(f, [[0, 'think'], [echo, 'idle'], [recon, 'think'], [block, 'thumb']]),
      emo: em(f, [[0, 'think'], [echo, 'surprised'], [recon, 'think'], [block, 'happy']]),
      gaze: gz(f, [[0, [600, 640]], [echo, [1100, 500]], [block + 6, [790, 600]]]),
      jump: hop(f, echo + 6, 12, 16),
    });
  },
};

/* =================================================================== 6 PIZZA: the prank (amplification and reflection) */
const PZX = [700, 895, 1090, 1285, 1480];
const PZY = 375;
const pizza: SceneDef = {
  id: 'pizza',
  tint: ['#FFF1E6', '#FAD9BF'],
  Stage: ({f}) => {
    const prank = C('b21.prank'), addr = C('b21.addr'), me = C('s04.me'), same = C('b22.same'), vic = C('b22.victim');
    const amp = C('b23.amp'), ampl = C('b23.ampl'), refl = C('b23.refl'), refl2 = C('b23.refl2');
    const xf = prog(f, same, 14);
    const pileOut = 1 - prog(f, same, 10);
    const hkOp = 1 - 0.65 * prog(f, refl2, 14);
    const srvShake = shake(f, refl, 24, 7);
    const arrived = (i: number, k: number) => amp + 6 * k + 2 * i + 30;
    let nIn = 0;
    for (let k = 0; k < 4; k++) for (let i = 0; i < 5; i++) if (f >= arrived(i, k)) nIn++;
    const PILE: P2[] = Array.from({length: 20}).map((_, j) => [1400 + 38 * (j % 4) + (Math.floor(j / 4) % 2) * 18 - 10, 812 - 28 * Math.floor(j / 4)]);
    const boxW = wOf(L('pizza_box'), 66);
    return (
      <>
        {/* call lines with the address riding on them */}
        <Svg op={1 - prog(f, same, 10)}>
          {PZX.map((x, i) => {
            const p = prog(f, addr + 6 * i, 12);
            if (p <= 0) return null;
            return <line key={i} x1={585} y1={600} x2={lerp(585, x, p)} y2={lerp(600, 452, p)} stroke={NAVY} strokeWidth={4} strokeDasharray="10 9" strokeDashoffset={-f * 0.8} opacity={0.75} />;
          })}
          {PZX.map((x, i) => {
            const t = prog(f, addr + 6 * i + 8, 16);
            if (t <= 0 || t >= 1) return null;
            const hx = lerp(585, x, t), hy = lerp(600, 452, t);
            return <path key={'h' + i} d={`M ${hx - 15} ${hy} L ${hx} ${hy - 15} L ${hx + 15} ${hy} V ${hy + 14} H ${hx - 15} Z`} fill={COL.yellow} stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />;
          })}
          {PZX.map((x, i) => <Rings key={'r' + i} x={x + 66} y={PZY - 44} t={clamp01((f - addr - 6 * i - 24) / 18)} r={18} col={NAVY} />)}
        </Svg>
        {/* pizzerias that turn into computers */}
        {PZX.map((x, i) => (
          <React.Fragment key={i}>
            <Pic src={L('pizzeria')} x={x} y={PZY + 65} h={140} bottom sc={pop(f, prank + 5 * i)} op={1 - xf} rot={f >= addr + 6 * i + 24 && f < addr + 6 * i + 42 ? 3 * Math.sin((f - addr - 6 * i) * 1.6) : 0} />
            <Mon x={x} y={PZY - 14} w={130} h={92} stand={14} scr="#D7E8FF" op={xf} filter={f >= amp + 2 * i && f < amp + 40 ? glowF(COL.green, 0.6) : undefined}>
              <svg width={98} height={66}><rect x={10} y={12} width={50} height={7} rx={3.5} fill="#9DB8E8" /><rect x={10} y={27} width={74} height={7} rx={3.5} fill="#9DB8E8" /><rect x={10} y={42} width={38} height={7} rx={3.5} fill="#9DB8E8" /></svg>
            </Mon>
          </React.Fragment>
        ))}
        {/* the pile of pizza boxes at YOUR door */}
        {f >= me && pileOut > 0 && Array.from({length: 10}).map((_, j) => {
          const i = j % 5;
          const t = prog(f, me + 4 * j, 16, (x) => x);
          if (t <= 0) return null;
          const [x, y] = arcPt(t, PZX[i] + 30, 470, 1480, 850 - 30 * j, 26);
          const top = j >= 8 ? 2.5 * Math.sin((f - me) / 5) : 0;
          return (
            <div key={j} style={{position: 'absolute', left: x - boxW / 2, top: y - 66, width: boxW, height: 66, opacity: pileOut, transform: `rotate(${(1 - t) * 20 * (i % 2 ? 1 : -1) + top}deg)`, transformOrigin: '50% 100%'}}>
              <Img src={staticFile(L('pizza_box') + '.png')} style={{width: '100%', height: '100%', clipPath: 'inset(30% 0 0 0)'}} />
            </div>
          );
        })}
        {/* the victim server, buried under replies */}
        <Pic src={PO('l14_1')} x={1460 + srvShake} y={840 + 50 * (1 - prog(f, same + 4, 14))} h={230} bottom op={prog(f, same + 4, 14)} style={{filter: f >= vic && f < vic + 14 ? glowF(COL.red, 0.8) : f >= refl ? glowF(COL.red, 0.5 + 0.4 * osc(f, 0.6, 1)) : undefined}} />
        {PILE.slice(0, nIn).map(([x, y], j) => <Env key={j} x={x} y={y} c="green" w={70} h={48} rot={((j * 37) % 17) - 8} />)}
        {/* the hacker, phone at the ear */}
        <Grp op={hkOp}>
          <Pic src={K('hacker')} x={490} y={830} h={260} bottom sc={pop(f, prank)} />
          {f >= prank && f < same && <Handset x={552} y={622} s={56} rot={-30 + 6 * osc(f, 0.5, 1)} col={COL.coral} op={pop(f, prank + 4)} />}
        </Grp>
        {/* forged pings: one red envelope to each computer */}
        {f >= vic && f < vic + 40 && PZX.map((x, i) => {
          const t = prog(f, vic + 3 * i, 22);
          return t < 1 ? <Env key={i} x={lerp(585, x, t)} y={lerp(620, PZY + 60, t)} c="red" w={70} h={48} mark="srv" op={t > 0.85 ? (1 - t) / 0.15 : 1} /> : null;
        })}
        {/* replies: everybody answers the victim */}
        {f >= amp && PZX.map((x, i) => [0, 1, 2, 3].map((k) => {
          const a = amp + 6 * k + 2 * i;
          const t = clamp01((f - a) / 30);
          if (t <= 0 || t >= 1) return null;
          return <Env key={i * 4 + k} x={lerp(x, 1420, t)} y={lerp(PZY + 50, 700, t)} c="green" w={62} h={42} />;
        }))}
        <BigText f={f} at={amp + 6} out={refl2} x={700} y={520} text="1 → 100" size={64} />
        <Chip f={f} a={ampl} x={760} y={610} w={280} en="Amplification" ru="усиление" />
        <Chip f={f} a={refl2} x={1030} y={760} w={260} en="Reflection" ru="отражение" />
        {f >= refl2 + 10 && <div style={{position: 'absolute', left: 490, top: 496, transform: `translate(-50%, 0) scale(${pop(f, refl2 + 10)})`, transformOrigin: '50% 100%', textAlign: 'center', fontFamily: FONT, whiteSpace: 'nowrap', textShadow: '0 0 6px #fff, 0 0 3px #fff'}}><div style={{fontSize: 26, fontWeight: 800, color: NAVY}}>Attacker hidden</div><div style={{fontSize: 20, fontWeight: 600, color: GR}}>хакер в тени</div></div>}
        <TCs f={f} list={[
          [prank, {term: 'A prank', ru: 'розыгрыш', small: true}],
          [ampl, {term: 'Amplification and reflection', def: "Echo requests go to many hosts with the victim's address; all replies hit the victim.", ru: 'один хакер — сотни ответов, и все летят к жертве', hl: ['many hosts', "victim's address"]}],
        ]} />
      </>
    );
  },
  bot: (f) => {
    const prank = C('b21.prank'), addr = C('b21.addr'), me = C('s04.me'), same = C('b22.same'), refl = C('b23.refl'), refl2 = C('b23.refl2');
    return B({
      pose: ps(f, [[0, 'explain'], [addr, 'point'], [me, 'idle'], [same, 'point'], [refl, 'point'], [refl2, 'explain']]),
      emo: em(f, [[0, 'neutral'], [me, 'happy'], [same, 'neutral'], [refl, 'worried']]),
      gaze: gz(f, [[0, [490, 640]], [prank + 10, [490, 640]], [addr, [1080, 400]], [me, STU_EYE()], [same, [1080, 380]], [refl, [1450, 700]], [refl2, [490, 640]]]),
    });
  },
  stu: (f) => {
    const addr = C('b21.addr'), me = C('s04.me'), same = C('b22.same'), refl = C('b23.refl');
    return S({
      pose: ps(f, [[0, 'idle'], [me, 'panic'], [same, 'think'], [refl, 'idle']]),
      emo: em(f, [[0, 'neutral'], [addr, 'surprised'], [same, 'think'], [refl, 'surprised']]),
      gaze: gz(f, [[0, [490, 640]], [addr, [1080, 400]], [me, [1450, 700]], [same, [1080, 400]], [refl, [1450, 700]]]),
      jump: hop(f, me, 14, 40),
    });
  },
};

/* =================================================================== 7 HANDSHAKE: a phone call before talking */
const CordPath = (x1: number, x2: number, y: number, amp: number, phase = 0, p = 1) => {
  let d = '';
  const n = 90;
  for (let i = 0; i <= n * p; i++) {
    const t = i / n;
    const x = lerp(x1, x2, t) + 9 * Math.sin(t * 46 + phase);
    const yy = y + amp * Math.sin(t * Math.PI) + 11 * Math.cos(t * 46 + phase);
    d += (i ? ' L ' : 'M ') + x.toFixed(1) + ' ' + yy.toFixed(1);
  }
  return d;
};
const handshake: SceneDef = {
  id: 'handshake',
  tint: ['#EEF8F0', '#D5EEDB'],
  Stage: ({f}) => {
    const phone = C('b24.phone'), syn = C('b24.syn'), sa = C('b25.synack'), ack = C('b25.ack'), three = C('b26.three'), tcp = C('b26.tcp');
    const rel = C('b27.reliable'), conf = C('b27.confirm'), res = C('b27.resend'), ask = C('s05.ask'), udp = C('b28.udp'), card = C('b28.card'), fast = C('b28.fast');
    const cordP = prog(f, phone + 8, 16);
    const cordOp = 1 - prog(f, udp, 12);
    const green = prog(f, three + 10, 12);
    const wob = f >= ask && f < ask + 40 ? 22 * Math.sin(((f - ask) / 20) * 2 * Math.PI) : 0;
    const dimP = 1 - 0.4 * prog(f, udp, 12);
    const rowsOut = rel;
    const liftL = (f >= syn && f < syn + 24) || (f >= ack && f < ack + 24) ? -10 : 0;
    const liftR = f >= sa && f < sa + 24 ? -10 : 0;
    const hsEnv = (a: number, l2r: boolean, label: string, c: string) => {
      if (f < a) return null;
      const t = prog(f, a, 22);
      const x = l2r ? lerp(720, 1200, t) : lerp(1200, 720, t);
      return <Env x={x} y={598 + hop(f, a, 22, 26)} w={164} h={88} c={c} label={label} op={t >= 1 ? outF(f, a + 30, 8) : 1} />;
    };
    // data envelopes and their acknowledgments
    const data: [number, boolean][] = [[rel + 4, false], [rel + 18, false], [res - 16, true], [res + 26, false]];
    return (
      <>
        <Laptop x={520} y={515} w={210} h={136} scr="#D7E8FF" sc={pop(f, phone)} op={dimP}>
          <svg width={158} height={98}><rect x={14} y={16} width={70} height={9} rx={4.5} fill="#9DB8E8" /><rect x={14} y={36} width={110} height={9} rx={4.5} fill="#9DB8E8" /><rect x={14} y={56} width={52} height={9} rx={4.5} fill="#9DB8E8" /></svg>
        </Laptop>
        <Pic src={PO('l13_3')} x={1400} y={600} h={190} bottom sc={pop(f, phone + 4)} op={dimP} />
        <Pic src={L('phone_blue')} x={520} y={835} h={170} bottom sc={pop(f, phone + 2)} op={dimP} rot={liftL ? 3 * Math.sin(f * 1.4) : 0} />
        <Pic src={L('phone_orange')} x={1400} y={835} h={170} bottom sc={pop(f, phone + 6)} op={dimP} rot={liftR ? 3 * Math.sin(f * 1.4) : 0} />
        {/* the cord between the phones */}
        {cordP > 0 && cordOp > 0 && (
          <Svg op={cordOp}>
            <path d={CordPath(636, 1284, 782, 10 + wob, f * 0.05, cordP)} stroke={NAVY} strokeWidth={10} fill="none" strokeLinecap="round" />
            <path d={CordPath(636, 1284, 782, 10 + wob, f * 0.05, cordP)} stroke={green > 0 ? `rgb(${Math.round(lerp(174, 115, green))}, ${Math.round(lerp(183, 199, green))}, ${Math.round(lerp(201, 92, green))})` : '#AEB7C9'} strokeWidth={5} fill="none" strokeLinecap="round" />
          </Svg>
        )}
        {/* the three steps */}
        {hsEnv(syn + 4, true, 'SYN', 'blue')}
        {hsEnv(sa + 4, false, 'SYN-ACK', 'orange')}
        {hsEnv(ack + 4, true, 'ACK', 'blue')}
        {f >= three && f < rel + 12 && (
          <>
            <Pic src={PO('l02_5')} x={960} y={600} h={120} sc={pop(f, three + 22)} op={outF(f, rel)} />
            <Svg><Spark x={1055} y={552} r={16 * pulse(f, three + 26, 1, 16)} col={COL.yellow} /></Svg>
          </>
        )}
        <Chip f={f} a={syn + 4} out={rowsOut} x={960} y={300} w={420} en="SYN →" ru="«Алло, слышишь?»" g={pulse(f, three, 1, 12)} />
        <Chip f={f} a={sa + 4} out={rowsOut} x={960} y={385} w={420} en="← SYN-ACK" ru="«Слышу! А ты меня?»" g={pulse(f, three + 10, 1, 12)} />
        <Chip f={f} a={ack + 4} out={rowsOut} x={960} y={470} w={420} en="ACK →" ru="«Да!»" g={pulse(f, three + 20, 1, 12)} />
        {/* reliable delivery: every piece is confirmed, a lost one is sent again */}
        {f >= rel && f < udp + 4 && data.map(([a, lost], k) => {
          const t = prog(f, a, 30, (x) => x);
          const items: React.ReactNode[] = [];
          if (lost) {
            const tt = prog(f, a, 16, (x) => x);
            if (tt > 0 && f < a + 32) {
              const fall = prog(f, a + 16, 14);
              items.push(<Env key={'l' + k} x={lerp(720, 960, tt)} y={600 + 70 * fall * fall} w={96} h={66} c="blue" op={1 - fall} rot={30 * fall} />);
            }
            const t2 = prog(f, a + 28, 30, (x) => x);
            if (t2 > 0 && t2 < 1) items.push(<Env key={'c' + k} x={lerp(720, 1200, t2)} y={600} w={96} h={66} c="blue" />);
            const tb = prog(f, a + 58, 26, (x) => x);
            if (tb > 0 && tb < 1) items.push(<Env key={'b' + k} x={lerp(1200, 720, tb)} y={686} w={70} h={46} c="green" label="✓" lsize={20} />);
          } else {
            if (t > 0 && t < 1) items.push(<Env key={'d' + k} x={lerp(720, 1200, t)} y={600} w={96} h={66} c="blue" />);
            const tb = prog(f, a + 30, 26, (x) => x);
            if (tb > 0 && tb < 1) items.push(<Env key={'b' + k} x={lerp(1200, 720, tb)} y={686} w={70} h={46} c="green" label="✓" lsize={20} />);
          }
          return <React.Fragment key={k}>{items}</React.Fragment>;
        })}
        {f >= res + 20 && f < res + 40 && (
          <Svg>
            <g transform={`translate(612 452) rotate(${(f - res) * 18})`} opacity={1 - prog(f, res + 32, 8)}>
              <path d="M 0 -20 A 20 20 0 1 1 -19 6" stroke={COL.green} strokeWidth={6} fill="none" strokeLinecap="round" />
              <path d="M -28 -2 L -19 8 L -9 0" stroke={COL.green} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </Svg>
        )}
        {/* UDP: postcards, no replies */}
        {f >= udp && [[udp + 6, 0], [fast, 1], [fast + 8, 2], [fast + 16, 3]].map(([a, i]) => {
          const t = prog(f, a, i ? 16 : 26, (x) => x);
          if (t <= 0 || t >= 1) return null;
          const [x, y] = arcPt(t, 630, 500, 1330, 500, 50);
          return (
            <React.Fragment key={i}>
              {i > 0 && <Svg>{[0, 1, 2].map((j) => <line key={j} x1={x - 70 - 20 * j} y1={y - 14 + 14 * j} x2={x - 120 - 20 * j} y2={y - 14 + 14 * j} stroke={GR} strokeWidth={4} strokeLinecap="round" opacity={0.6} />)}</Svg>}
              <Pic src={L('postcard')} x={x} y={y} h={90} rot={-8 + 10 * t} />
            </React.Fragment>
          );
        })}
        {f >= udp + 34 && f < udp + 80 && <Svg><g opacity={vis(f, udp + 34, udp + 72, 6)}>{[0, 1, 2].map((j) => <circle key={j} cx={600 + 16 * j} cy={424} r={5} fill={GR} opacity={0.4 + 0.6 * Math.abs(Math.sin((f - udp) / 6 + j))} />)}</g></Svg>}
        <Chip f={f} a={card} x={960} y={330} w={400} en="UDP: DNS · DHCP · SNMP" ru="короткие вопросы и ответы" />
        <TCs f={f} list={[
          [phone, {term: 'Starting a conversation', ru: 'как начинается разговор', small: true}],
          [syn + 3, null],
          [tcp, {term: 'TCP three-way handshake', def: 'TCP gives reliable delivery; a three-way handshake opens the connection.', ru: 'надёжная доставка; разговор начинается с рукопожатия', hl: ['reliable delivery']}],
          [udp, {term: 'UDP', def: 'Connectionless: no handshake, no acknowledgments; much smaller than TCP.', ru: 'как открытка: без подтверждений, зато быстро', hl: ['no handshake', 'smaller']}],
        ]} />
      </>
    );
  },
  bot: (f) => {
    const phone = C('b24.phone'), syn = C('b24.syn'), sa = C('b25.synack'), ack = C('b25.ack'), three = C('b26.three'), rel = C('b27.reliable'), ask = C('s05.ask'), udp = C('b28.udp'), fast = C('b28.fast');
    return B({
      pose: ps(f, [[0, 'explain'], [syn, 'point'], [sa, 'point'], [ack, 'point'], [three, 'cheer'], [rel, 'explain'], [ask, 'idle'], [udp, 'point'], [fast, 'explain']]),
      emo: em(f, [[0, 'neutral'], [three, 'happy'], [rel, 'neutral']]),
      gaze: gz(f, [[0, [960, 700]], [phone, [520, 700]], [sa, [1400, 700]], [ack, [700, 620]], [three, [960, 620]], [rel, [960, 620]], [ask, STU_EYE()], [udp, [900, 500]]]),
    });
  },
  stu: (f) => {
    const syn = C('b24.syn'), ack = C('b25.ack'), three = C('b26.three'), ask = C('s05.ask'), udp = C('b28.udp'), fast = C('b28.fast');
    return S({
      pose: ps(f, [[0, 'idle'], [syn, 'think'], [three, 'thumb'], [ask, 'hand'], [udp, 'idle'], [fast, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [syn, 'think'], [ack, 'surprised'], [three, 'happy'], [ask, 'think'], [fast, 'happy']]),
      gaze: gz(f, [[0, [960, 650]], [syn, [900, 620]], [three, [960, 620]], [ask, BOT_EYE()], [udp, [1000, 520]]]),
      jump: hop(f, three, 12, 20),
    });
  },
};

/* =================================================================== 8 SYN FLOOD: the busy switchboard */
const SWX = 1160, SWH = 340, SWB = 832;
const swW = () => wOf(L('switchboard'), SWH);
const LAMPS = (): P2[] => {
  const w = swW(), x0 = SWX - w / 2, y0 = SWB - SWH;
  const xs = [0.23, 0.42, 0.575, 0.76].map((k) => x0 + k * w), ys = [0.19, 0.52].map((k) => y0 + k * SWH);
  return [0, 1].flatMap((r) => xs.map((x) => [x, ys[r]] as P2));
};
const synflood: SceneDef = {
  id: 'synflood',
  tint: ['#FDEFF0', '#F6D3D8'],
  Stage: ({f}) => {
    const s0 = sceneF('synflood').startF;
    const att = C('b29.attack'), fake = C('b29.fake'), wait = C('b30.wait'), ackq = C('b30.ackq'), never = C('b30.never');
    const busy = C('b31.busy'), cust = C('b31.cust'), sf = C('b31.sf'), sum = C('s06.sum'), yes = C('b32.yes'), rst = C('b32.rst'), reset = C('b32.reset'), swap = C('b33.swap'), hj = C('b33.hj');
    const lamps = LAMPS();
    const l0 = Math.max(wait, fake + 26);
    const litAt = (i: number) => (i < 7 ? l0 + 8 * i : busy);
    const flood = f >= fake && f < yes;
    const allBlink = f >= busy && f < yes ? 0.5 + 0.5 * Math.sin((f - busy) / 3) : 1;
    const sw = shake(f, sf, 20, 9);
    const custG = prog(f, busy, 10) * (1 - prog(f, yes, 10));
    const cord1 = prog(f, yes + 6, 14);
    const snip = reset + 6;
    const cut1 = prog(f, snip, 16);
    const cord2 = prog(f, swap, 14);
    const hcord = prog(f, swap + 24, 14);
    const slack = prog(f, swap + 34, 14);
    const hjG = f >= hj ? 0.5 + 0.4 * osc(f, 0.6, 1) : 0;
    const CUSTH: P2 = [765, 365], SWIN: P2 = [930, 565];
    const MID: P2 = [850, 458];
    return (
      <>
        {/* customers with a phone */}
        <Pic src={PO('l02_4')} x={600} y={335} h={140} sc={pop(f, att + 4)} style={{filter: custG > 0 ? `grayscale(${custG}) opacity(${1 - 0.4 * custG})` : undefined}} />
        {f >= att + 4 && <Handset x={738} y={350} s={52} col={COL.green} op={pop(f, att + 8)} rot={-10} />}
        {/* the switchboard and its line lamps */}
        <Pic src={L('switchboard')} x={SWX + sw} y={SWB} h={SWH} bottom sc={pop(f, s0 + 6, 160, 14)} style={{filter: f >= sf && f < sf + 30 ? glowF(COL.red, 0.8) : undefined}} />
        <Svg>
          {lamps.map(([x, y], i) => {
            const on = f >= litAt(i) && f < yes;
            const k = on ? allBlink : 0;
            return (
              <g key={i} transform={`translate(${sw} 0)`}>
                <circle cx={x} cy={y} r={13} fill={on ? COL.yellow : '#6B5A4A'} stroke={NAVY} strokeWidth={3} opacity={on ? 0.4 + 0.6 * k : 1} style={{filter: on ? glowF(COL.yellow, 0.6 * k) : undefined}} />
              </g>
            );
          })}
        </Svg>
        {lamps.map(([x, y], i) => {
          const on = f >= litAt(i) && f < yes;
          if (!on) return null;
          const fl = f >= sum + 5 * i && f < sum + 5 * i + 8;
          return <Hourglass key={i} x={x + 30 + sw} y={y - 2} t={clamp01((f - litAt(i)) / 90)} s={(fl ? 1.35 : 1) * pop(f, litAt(i))} />;
        })}
        {/* the hacker */}
        <Pic src={K('hacker')} x={480} y={830} h={250} bottom sc={pop(f, att)} />
        {/* fake calls: red envelopes with an unknown sender */}
        {flood && Array.from({length: Math.ceil((Math.min(f, yes) - fake) / 4) + 1}).map((_, j) => {
          const t = (f - fake - 4 * j) / 26;
          if (t <= 0 || t >= 1) return null;
          return <Env key={j} x={lerp(556, 922, t)} y={lerp(690, 650, t) + 18 * Math.sin(j * 1.9) * Math.sin(Math.PI * t)} c="red" w={64} h={44} mark="q" />;
        })}
        {/* the server answers each one, nobody is there */}
        {lamps.map((_, i) => {
          const t = (f - litAt(i) - 2) / 24;
          if (t <= 0 || t >= 1 || litAt(i) >= yes) return null;
          return <Env key={'g' + i} x={lerp(950, 890, t)} y={lerp(505, 290, t)} c="green" w={56} h={38} op={1 - t} />;
        })}
        <BigText f={f} at={ackq} out={sf} x={1160 + osc(f, 1.4, 4)} y={436} text="ACK?" size={56} color={COL.green} />
        {f >= never && f < sf + 8 && <Svg op={outF(f, sf)}>{[0, 1, 2].map((j) => <circle key={j} cx={1140 + 20 * j} cy={474} r={5} fill={GR} opacity={0.3 + 0.7 * Math.abs(Math.sin((f - never) / 7 - j * 0.6))} />)}</Svg>}
        {/* a real customer cannot get through */}
        {f >= busy && f < busy + 30 && (() => {
          const t = prog(f, busy, 26, (x) => x);
          const x = t < 0.6 ? lerp(770, 905, t / 0.6) : lerp(905, 800, (t - 0.6) / 0.4);
          const y = t < 0.6 ? lerp(375, 520, t / 0.6) : lerp(520, 430, (t - 0.6) / 0.4);
          return <Env x={x} y={y} c="green" w={56} h={38} op={1 - clamp01((t - 0.8) * 5)} />;
        })()}
        <SBub f={f} a={busy + 8} out={yes} x={600} y={480} w={210} h={70} lines={['Busy!']} ru="занято" tx={600} ty={414} dx={f >= cust && f < cust + 18 ? 7 * Math.sin((f - cust) * 1.8) : 0} />
        {/* a normal call on a live cord, then the reset and the hijack */}
        {f >= yes + 6 && (
          <Svg>
            {cut1 < 1 && f < swap && (
              <>
                <path d={qPath(CUSTH[0], CUSTH[1], 850, 470, SWIN[0], SWIN[1], cord1 * (cut1 > 0 ? 0.48 : 1))} stroke={COL.green} strokeWidth={7} fill="none" strokeLinecap="round" transform={cut1 > 0 ? `translate(0 ${40 * cut1})` : undefined} opacity={1 - cut1} />
                {cut1 > 0 && <path d={qPath(CUSTH[0], CUSTH[1], 850, 470, SWIN[0], SWIN[1], 1, 30, 0.52)} stroke={COL.green} strokeWidth={7} fill="none" strokeLinecap="round" transform={`translate(0 ${40 * cut1})`} opacity={1 - cut1} />}
              </>
            )}
            {f >= swap && (
              <path d={qPath(CUSTH[0], CUSTH[1], 850, 470 + 60 * slack, SWIN[0], SWIN[1], cord2)} stroke={slack > 0 ? '#AEB7C9' : COL.green} strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray={slack > 0.5 ? '10 10' : undefined} />
            )}
            {hcord > 0 && <path d={qPath(552, 640, 750, 700, 925, 645, hcord)} stroke={COL.red} strokeWidth={8 + 3 * hjG} fill="none" strokeLinecap="round" style={{filter: glowF(COL.red, hjG)}} />}
          </Svg>
        )}
        {/* tiny envelopes running along the call */}
        {f >= yes + 20 && f < reset + 6 && [0, 1].map((i) => {
          const t = (((f - yes - 20 + 16 * i) % 32) + 32) % 32 / 32;
          const q = Math.floor((f - yes - 20 + 16 * i) / 32) % 2 ? 1 - t : t;
          const [x, y] = qPt(q, CUSTH[0], CUSTH[1], 850, 470, SWIN[0], SWIN[1]);
          return <Env key={i} x={x} y={y - 18} c="blue" w={40} h={28} />;
        })}
        {f >= swap + 14 && f < swap + 36 && [0, 1].map((i) => {
          const t = (((f - swap - 14 + 16 * i) % 32) + 32) % 32 / 32;
          const [x, y] = qPt(t, CUSTH[0], CUSTH[1], 850, 470, SWIN[0], SWIN[1]);
          return <Env key={'n' + i} x={x} y={y - 18} c="blue" w={40} h={28} />;
        })}
        {f >= swap + 40 && [0, 1].map((i) => {
          const t = (((f - swap - 40 + 16 * i) % 32) + 32) % 32 / 32;
          const q = Math.floor((f - swap - 40 + 16 * i) / 32) % 2 ? 1 - t : t;
          const [x, y] = qPt(q, 552, 640, 750, 700, 925, 645);
          return <Env key={'h' + i} x={x} y={y - 20} c={i ? 'red' : 'blue'} w={40} h={28} />;
        })}
        {/* the fake hang-up */}
        {f >= rst && f < snip + 2 && (() => {
          const t = prog(f, rst, Math.max(10, snip - rst - 2));
          const [x, y] = arcPt(t, 552, 650, MID[0], MID[1] + 10, 80);
          return <Env x={x} y={y} c="red" w={96} h={60} label="RST" op={1 - clamp01((f - snip) / 3)} />;
        })()}
        {f >= snip - 4 && f < snip + 26 && (
          <svg width={90} height={70} style={{position: 'absolute', left: MID[0] - 45, top: MID[1] - 10, overflow: 'visible', opacity: 1 - prog(f, snip + 16, 10), transform: 'scale(1.45)'}}>
            {[1, -1].map((s) => (
              <g key={s} transform={`translate(45 35) rotate(${s * (f < snip ? 28 : 6)})`}>
                <circle cx={-26} cy={s * 12} r={11} fill="none" stroke={NAVY} strokeWidth={5} />
                <path d={`M -16 ${s * 8} L 38 ${-s * 4}`} stroke="#AEB7C9" strokeWidth={8} strokeLinecap="round" />
                <path d={`M -16 ${s * 8} L 38 ${-s * 4}`} stroke={NAVY} strokeWidth={2.5} strokeLinecap="round" />
              </g>
            ))}
          </svg>
        )}
        <Burst f={f} at={snip} x={MID[0]} y={MID[1] + 20} r={36} color={COL.red} />
        <TCs f={f} list={[
          [sf, {term: 'TCP SYN flood', def: 'Many SYNs from spoofed addresses: half-open connections fill up; real users are denied.', ru: 'сервер ждёт ответа, и линии заняты', hl: ['half-open']}],
          [reset, {term: 'TCP reset attack', def: 'A spoofed RST packet ends a TCP connection.', ru: 'поддельный «отбой» рвёт разговор', hl: ['spoofed RST']}],
          [hj, {term: 'Session hijacking', def: 'The attacker takes over a conversation that is already going on.', ru: 'влезть в разговор вместо собеседника', hl: ['takes over']}],
        ]} />
      </>
    );
  },
  bot: (f) => {
    const att = C('b29.attack'), fake = C('b29.fake'), wait = C('b30.wait'), never = C('b30.never'), busy = C('b31.busy'), sum = C('s06.sum'), yes = C('b32.yes'), reset = C('b32.reset'), swap = C('b33.swap');
    return B({
      pose: ps(f, [[0, 'explain'], [fake, 'point'], [wait, 'point'], [never, 'think'], [busy, 'point'], [sum, 'idle'], [yes, 'explain'], [reset, 'point'], [swap, 'point']]),
      emo: em(f, [[0, 'neutral'], [busy, 'worried'], [yes, 'neutral']]),
      gaze: gz(f, [[0, [1170, 640]], [att, [1170, 640]], [fake, [480, 700]], [wait, [1170, 640]], [busy, [600, 340]], [sum, STU_EYE()], [yes, [860, 460]], [reset, [860, 460]], [swap, [760, 680]]]),
    });
  },
  stu: (f) => {
    const wait = C('b30.wait'), busy = C('b31.busy'), sum = C('s06.sum'), reset = C('b32.reset'), hj = C('b33.hj');
    return S({
      pose: ps(f, [[0, 'think'], [wait, 'idle'], [busy, 'panic'], [sum, 'hand'], [reset, 'shrug'], [hj, 'idle']]),
      emo: em(f, [[0, 'think'], [wait, 'surprised'], [busy, 'worried'], [sum, 'think'], [reset, 'neutral'], [hj, 'surprised']]),
      gaze: gz(f, [[0, [1170, 640]], [busy, [600, 400]], [sum, BOT_EYE()], [reset, [860, 460]], [hj, [760, 680]]]),
      jump: hop(f, busy, 14, 30) + hop(f, hj, 12, 18),
    });
  },
};

/* =================================================================== 9 ARP: notes in a classroom */
const DX = {d2: 526, d3: 772, d4: 1010, r: 1253};
const DESK_H = 190, ROUT_H = 205, DESK_B = 820;
const MONO = 'Menlo, "DejaVu Sans Mono", monospace';
/** desk number plate (a big digit on a small card); s = flip-in 0..1, g = blue glow */
const Plate: React.FC<{x: number; y: number; n: string; s: number; g?: number}> = ({x, y, n, s, g = 0}) =>
  s <= 0.001 ? null : (
    <div style={{position: 'absolute', left: x - 25, top: y - 21, width: 50, height: 42, transform: `scaleY(${s})`, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 9, boxSizing: 'border-box', fontFamily: FONT, fontWeight: 900, fontSize: 30, color: NAVY, textAlign: 'center', lineHeight: '36px', boxShadow: `0 0 0 ${6 * g}px ${COL.blue}88, 0 4px 0 rgba(33,41,63,0.12)`}}>{n}</div>
  );
/** name tag (MAC) in mono; g = yellow glow, red = red border */
const Tag: React.FC<{x: number; y: number; t: string; s?: number; g?: number; red?: number; rot?: number; op?: number; gear?: number}> = ({x, y, t, s = 1, g = 0, red = 0, rot = 0, op = 1, gear = 0}) =>
  s <= 0.001 || op <= 0 ? null : (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, opacity: op, background: '#fff', border: `3px solid ${red > 0.5 ? COL.red : NAVY}`, borderRadius: 8, padding: '0 9px', fontFamily: MONO, fontWeight: 800, fontSize: 26, color: NAVY, whiteSpace: 'nowrap', lineHeight: '32px', boxShadow: `0 0 0 ${6 * Math.max(g, red)}px ${red > 0 ? COL.red : COL.yellow}88`}}>
      {t}
      {gear > 0 && <svg width={20} height={20} style={{position: 'absolute', right: -14, top: -12, transform: `scale(${gear})`}}><circle cx={10} cy={10} r={8} fill="#AEB7C9" stroke={NAVY} strokeWidth={2.5} /><circle cx={10} cy={10} r={3} fill="#fff" /></svg>}
    </div>
  );
/** open notebook with a header and one row «1 → name» */
function Notebook({x, y, w, h, s, head, row, strike = 0, newName, stain = 0}: {x: number; y: number; w: number; h: number; s: number; head?: string; row: string; strike?: number; newName?: string; stain?: number}) {
  if (s <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `scale(${s})`, fontFamily: FONT}}>
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d={`M 4 10 Q ${w / 4} 0 ${w / 2} 10 Q ${(3 * w) / 4} 0 ${w - 4} 10 V ${h - 4} Q ${(3 * w) / 4} ${h - 14} ${w / 2} ${h - 4} Q ${w / 4} ${h - 14} 4 ${h - 4} Z`} fill="#FFFDF5" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
        <line x1={w / 2} y1={10} x2={w / 2} y2={h - 4} stroke={NAVY} strokeWidth={3} opacity={0.5} />
        {stain > 0 && <ellipse cx={w * 0.86} cy={h * 0.8} rx={16 * stain} ry={11 * stain} fill={COL.green} opacity={0.6} />}
      </svg>
      {head && <div style={{position: 'absolute', left: 0, right: 0, top: 12, textAlign: 'center', fontSize: 26, fontWeight: 800, color: NAVY}}>{head}</div>}
      <div style={{position: 'absolute', left: 0, right: 0, top: head ? h * 0.36 : h * 0.12, textAlign: 'center', fontFamily: MONO, fontSize: 26, fontWeight: 800, color: NAVY, whiteSpace: 'nowrap', lineHeight: '34px'}}>
        <div><span>{row.slice(0, 4)}</span><span style={{position: 'relative', opacity: newName ? 0.45 : 1}}>{row.slice(4)}{strike > 0 && <span style={{position: 'absolute', left: -3, top: '50%', height: 4, width: `${strike * 110}%`, background: COL.red, borderRadius: 2}} />}</span></div>
        {newName && <div style={{color: COL.red}}>{'1 → ' + newName}</div>}
      </div>
    </div>
  );
}
/** the classroom (wall, floor, door, four desks with plates and tags) */
function ClassBase({f, a, plates = 1, tags = 1, plateG = 0, tagG = 0, gear = 0, shout = 0, routerX = 0, routerHop = 0, routerG = 0, liar = 0, lean = 0}: {f: number; a: number; plates?: number; tags?: number; plateG?: number; tagG?: number; gear?: number; shout?: number; routerX?: number; routerHop?: number; routerG?: number; liar?: number; lean?: number}) {
  const dk = (i: number) => pop(f, a + 6 * i, 170, 13);
  return (
    <>
      <Svg>
        <rect x={400} y={250} width={1140} height={600} rx={30} fill="#FFF4D6" stroke={NAVY} strokeWidth={4} />
        <g transform="translate(1462 330)"><circle r={38} fill="#fff" stroke={NAVY} strokeWidth={5} /><line x1={0} y1={0} x2={0} y2={-24} stroke={NAVY} strokeWidth={5} strokeLinecap="round" /><line x1={0} y1={0} x2={18 * Math.cos(f / 40)} y2={18 * Math.sin(f / 40)} stroke={COL.red} strokeWidth={4} strokeLinecap="round" /><circle r={4} fill={NAVY} /></g>
        <rect x={402} y={690} width={1136} height={30} fill="#E7C48E" />
        <line x1={402} y1={690} x2={1538} y2={690} stroke={NAVY} strokeWidth={3} opacity={0.5} />
        <path d="M 402 720 H 1538 V 820 Q 1538 848 1510 848 H 430 Q 402 848 402 820 Z" fill="#D9A066" stroke={NAVY} strokeWidth={4} />
        {[760, 800].map((y) => <line key={y} x1={404} y1={y} x2={1536} y2={y} stroke="#B97E45" strokeWidth={3} />)}
      </Svg>
      <div style={{position: 'absolute', left: 1385, top: 480, width: 153, height: 330, overflow: 'hidden'}}><Pic src={PO('l15_2')} x={115} y={320} h={300} bottom /></div>
      <Pic src={L('desk_pupil')} x={DX.d2 + (shout > 0 ? 4 * Math.sin(f * 2.2) * shout : 0)} y={DESK_B + osc(f, 2.2, 1.5)} h={DESK_H} bottom sc={dk(0)} />
      <Pic src={L('desk_pupil')} x={DX.d3} y={DESK_B + osc(f, 2.5, 1.5, 1)} h={DESK_H} bottom sc={dk(1)} style={{filter: 'hue-rotate(60deg)'}} />
      <Pic src={L('masked_pc')} x={DX.d4} y={DESK_B + osc(f, 2.0, 1.5, 2)} h={DESK_H} bottom sc={dk(2)} rot={lean} style={{filter: liar > 0 ? glowF(COL.red, liar) : undefined}} />
      <Pic src={L('router_duty')} x={DX.r + routerX} y={DESK_B + routerHop} h={ROUT_H} bottom sc={dk(3)} style={{filter: routerG > 0 ? glowF(COL.yellow, routerG) : undefined}} />
      <Plate x={DX.d2} y={590} n="2" s={plates} g={plateG} />
      <Plate x={DX.d3} y={590} n="3" s={plates} g={plateG} />
      <Plate x={DX.d4} y={590} n="4" s={plates} g={plateG} />
      <Plate x={DX.r + routerX} y={580 + routerHop} n="1" s={plates} g={plateG} />
      <Tag x={DX.d2} y={786} t="AA-11" s={tags} g={tagG} gear={gear} />
      <Tag x={DX.d3} y={786} t="BB-22" s={tags} g={tagG} gear={gear} />
      <Tag x={DX.d4} y={786} t="HK-66" s={tags} g={tagG} gear={gear} rot={lean} />
      <Tag x={DX.r + routerX} y={740 + routerHop} t="RT-01" s={tags} g={tagG} gear={gear} />
    </>
  );
}
const arp: SceneDef = {
  id: 'arp',
  tint: ['#FFFBEA', '#F6EDC3'],
  Stage: ({f}) => {
    const s0 = sceneF('arp').startF;
    const ins = C('b34.inside'), cls = C('b34.class'), door = C('b34.door'), rtr = C('b34.router');
    const desk = C('b35.desk'), ipq = C('b35.ip'), name = C('b35.name'), mac = C('b35.mac');
    const shout = C('b36.shout'), reply = C('b36.reply'), arpc = C('b36.arp'), rule = C('b36.rule'), note = C('b37.note');
    const any = C('b38.any'), unasked = C('b38.unasked'), grat = C('b38.grat'), liar = C('b39.liar'), rewrite = C('b39.rewrite'), poison = C('b39.poison');
    const roomOp = fadeIn(f, Math.min(ins, s0 + 4), 10);
    const walk = f < door + 20 ? prog(f, door + 20, 14) : 1 - prog(f, door + 44, 14);
    const plates = prog(f, desk, 10);
    const tags = prog(f, name, 10);
    const lean = f >= any ? 4 * prog(f, any, 10) + osc(f, 1.0, 1.5) : 0;
    const noteT = prog(f, door, 18);
    const [nx, ny] = arcPt(noteT, 790, 640, 1215, 650, 120);
    const ringT = (k: number) => clamp01((f - shout - 6 - 8 * k) / 34);
    const strike = prog(f, rewrite, 10);
    const newN = f >= rewrite + 10 ? tw('HK-66', f, rewrite + 10, 0.5) : '';
    const dropT = (k: number) => clamp01((f - poison - 4 - 6 * k) / 14);
    return (
      <>
        <Grp op={roomOp}>
          <ClassBase f={f} a={cls} plates={plates} tags={tags} plateG={pulse(f, ipq, 2, 16)} tagG={pulse(f, name, 2, 16)} gear={f >= mac && f < mac + 40 ? pop(f, mac) : 0}
            shout={f >= shout && f < shout + 24 ? 1 : 0} routerX={80 * walk} routerHop={hop(f, reply, 12, 22) + (walk > 0 && walk < 1 ? -5 * Math.abs(Math.sin(f / 3)) : 0)} routerG={pulse(f, rtr, 2, 16)}
            liar={f >= liar ? 0.5 + 0.35 * osc(f, 0.5, 1) : 0} lean={lean} />
        </Grp>
        {/* a note carried out through the door */}
        {f >= door && f < door + 40 && <Env x={nx} y={ny} w={50} h={34} c="white" rot={-15 + 30 * noteT} op={1 - clamp01((f - door - 30) / 8)} />}
        {/* the shout heard by the whole class */}
        {f >= shout + 6 && f < shout + 60 && (
          <Svg>
            <defs><clipPath id="roomClip"><rect x={404} y={254} width={1132} height={592} rx={28} /></clipPath></defs>
            <g clipPath="url(#roomClip)">{[0, 1, 2].map((k) => {
              const t = ringT(k);
              return t > 0 && t < 1 ? <ellipse key={k} cx={DX.d2} cy={650} rx={60 + 700 * t} ry={30 + 220 * t} fill="none" stroke={COL.coral} strokeWidth={5} opacity={(1 - t) * 0.8} /> : null;
            })}</g>
          </Svg>
        )}
        <Chip f={f} a={desk + 4} out={shout} x={690} y={300} w={270} en="IP address" ru="номер парты" />
        <Chip f={f} a={name + 4} out={shout} x={1120} y={300} w={350} en="MAC address" ru="имя, заводской номер" />
        <SBub f={f} a={shout} out={note} x={720} y={300} w={420} h={78} lines={['Who is at desk 1?']} ru="Кто за первой партой?" tx={DX.d2 + 40} ty={560} />
        <SBub f={f} a={reply} out={any} x={1253} y={462} w={220} h={78} lines={['Me! RT-01']} ru="Я!" tx={1253} ty={548} />
        {f >= rule && f < rule + 34 && <DArrow f={f} a={rule} x1={DX.r - 32} y1={596} x2={DX.r - 62} y2={730} bend={0.4} col={COL.blue} w={5} head={12} dash="8 7" d={12} op={1 - prog(f, rule + 26, 8)} />}
        {/* the notebooks (ARP cache) */}
        <Notebook x={545} y={440} w={250} h={150} s={0.6 * pop(f, note) + 0.4 * (f >= note ? 1 : 0)} head="ARP cache" row={tw('1 → RT-01', f, note + 6, 0.6)} strike={strike} newName={newN || undefined} stain={prog(f, poison + 18, 10)} />
        <Notebook x={790} y={470} w={200} h={110} s={pop(f, note + 14)} row={f >= note + 14 ? '1 → RT-01' : ''} strike={strike} newName={newN || undefined} stain={prog(f, poison + 24, 10)} />
        {f >= poison && f < poison + 30 && <Svg>{[[652, 500], [870, 512]].map(([x, y], k) => { const t = dropT(k); return t > 0 && t < 1 ? <path key={k} d={`M ${x} ${y - 70 + 70 * t - 14} q 10 14 0 22 q -10 -8 0 -22 Z`} fill={COL.green} stroke={NAVY} strokeWidth={2.5} /> : null; })}</Svg>}
        <SBub f={f} a={unasked} x={1105} y={470} w={360} h={78} lines={['Desk 1 is me! HK-66']} ru="Первая парта — я!" tx={1062} ty={612} dx={f >= liar && f < liar + 24 ? 6 * Math.sin((f - liar) * 1.7) : 0} />
        <TCs f={f} list={[
          [rtr, {term: 'Inside the office', ru: 'внутри офиса: роутер — выход в интернет', small: true}],
          [arpc, {term: 'ARP', def: 'Hosts broadcast a request to learn the MAC address of a given IP address.', ru: 'по номеру парты (IP) узнают имя (MAC)', hl: ['broadcast', 'MAC address', 'IP address']}],
          [grat, {term: 'Gratuitous ARP', def: 'An unsolicited ARP reply: any host can claim any IP/MAC.', ru: 'ответ без вопроса — так может сказать любой', hl: ['unsolicited']}],
          [poison, {term: 'ARP cache poisoning', def: "Spoofed ARP replies link the attacker's MAC to someone else's IP.", ru: 'тетрадки переписаны: всё идёт через хакера', hl: ["attacker's MAC"]}],
        ]} />
      </>
    );
  },
  bot: (f) => {
    const ins = C('b34.inside'), door = C('b34.door'), desk = C('b35.desk'), name = C('b35.name'), shout = C('b36.shout'), arpc = C('b36.arp'), note = C('b37.note'), any = C('b38.any'), liar = C('b39.liar');
    return B({
      pose: ps(f, [[0, 'explain'], [door, 'point'], [desk, 'point'], [name, 'point'], [shout, 'point'], [arpc, 'explain'], [note, 'point'], [any, 'think'], [liar, 'point']]),
      emo: em(f, [[0, 'neutral'], [any, 'worried'], [liar, 'surprised']]),
      gaze: gz(f, [[0, [960, 600]], [ins, [960, 600]], [door, [1225, 700]], [desk, [760, 600]], [name, [760, 788]], [shout, [530, 640]], [arpc, [1225, 600]], [note, [530, 440]], [any, [985, 700]], [liar, [985, 700]]]),
    });
  },
  stu: (f) => {
    const name = C('b35.name'), reply = C('b36.reply'), note = C('b37.note'), unasked = C('b38.unasked'), rewrite = C('b39.rewrite');
    return S({
      pose: ps(f, [[0, 'idle'], [name, 'think'], [note, 'thumb'], [unasked, 'idle'], [rewrite, 'panic']]),
      emo: em(f, [[0, 'neutral'], [name, 'think'], [reply, 'surprised'], [note, 'happy'], [unasked, 'worried'], [rewrite, 'worried']]),
      gaze: gz(f, [[0, [960, 650]], [name, [760, 788]], [reply, [1225, 560]], [note, [530, 440]], [unasked, [1060, 480]], [rewrite, [650, 450]]]),
      jump: hop(f, rewrite, 14, 30),
    });
  },
};

/* =================================================================== 10 MITM: the note's journey */
const MX = {olga: 470, pc: 820, rt: 1150, bank: 1440};
const Slip: React.FC<{acc: string; strike: number; newAcc?: string}> = ({acc, strike, newAcc}) => (
  <div style={{position: 'absolute', left: -150, top: -95, width: 300, height: 190, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', fontFamily: FONT, boxShadow: '0 6px 0 rgba(33,41,63,0.12)', overflow: 'hidden'}}>
    <div style={{height: 52, background: '#E8F0FF', borderBottom: `3px solid ${NAVY}`, textAlign: 'center'}}>
      <div style={{fontSize: 26, fontWeight: 800, color: NAVY, lineHeight: '28px', paddingTop: 2}}>Payment</div>
      <div style={{fontSize: 20, fontWeight: 600, color: GR, lineHeight: '20px'}}>платёжка</div>
    </div>
    <div style={{position: 'absolute', left: 16, top: 66, fontSize: 26, fontWeight: 800, color: NAVY}}>Account <span style={{fontSize: 20, color: GR, fontWeight: 600}}>счёт</span></div>
    <div style={{position: 'absolute', right: 16, top: 64, fontFamily: MONO, fontSize: 28, fontWeight: 900, color: NAVY}}>
      <span style={{position: 'relative', opacity: newAcc ? 0.35 : 1}}>{acc}{strike > 0 && <span style={{position: 'absolute', left: -3, top: '50%', height: 4, width: `${strike * 112}%`, background: COL.red}} />}</span>
    </div>
    {newAcc && <div style={{position: 'absolute', right: 16, top: 98, fontFamily: MONO, fontSize: 28, fontWeight: 900, color: COL.red}}>{newAcc}</div>}
    <div style={{position: 'absolute', left: 16, top: 136, fontSize: 26, fontWeight: 800, color: NAVY}}>Sum <span style={{fontSize: 20, color: GR, fontWeight: 600}}>сумма</span></div>
    <div style={{position: 'absolute', right: 16, top: 134, fontFamily: MONO, fontSize: 28, fontWeight: 900, color: NAVY}}>500</div>
  </div>
);
const mitm: SceneDef = {
  id: 'mitm',
  tint: ['#F3F0FF', '#DDD7F7'],
  Stage: ({f}) => {
    const s0 = sceneF('mitm').startF;
    const ask = C('s07.ask'), yes = C('b40.yes'), chg = C('b40.change'), pass = C('b40.pass');
    const mi = C('b41.mitm'), meth = C('b41.method'), res = C('b41.result'), oth = C('b42.other'), tag = C('b42.tag'), macs = C('b42.macs');
    const zoom = prog(f, ask, 18);
    const roomOp = 1 - prog(f, ask + 8, 12);
    const chain = prog(f, ask + 10, 12);
    // the slip: in Olga's hands -> big in the middle -> router -> bank
    const g1 = prog(f, yes, 16), sh = prog(f, pass, 12), g3 = prog(f, pass + 12, 16), g4 = prog(f, pass + 34, 16);
    let sx = 512, sy = 705, ss = 0.25;
    if (f >= yes) { const [x, y] = arcPt(g1, 512, 705, 850, 400, 60); sx = x; sy = y; ss = lerp(0.25, 1, g1); }
    if (f >= pass) { ss = lerp(1, 0.25, sh); }
    if (f >= pass + 12) { const [x, y] = arcPt(g3, 850, 400, 1125, 690, 40); sx = x; sy = y; }
    if (f >= pass + 34) { const [x, y] = arcPt(g4, 1125, 690, 1415, 690, 70); sx = x; sy = y; }
    const slipOp = f < pass + 50 ? 1 : 1 - prog(f, pass + 50, 8);
    const strike = prog(f, chg + 4, 8);
    const newAcc = tw('6666', f, chg + 12, 0.4);
    const mag = f >= yes + 16 && f < yes + 50 ? (f - yes - 16) / 34 : -1;
    const lineOp = vis(f, mi + 4, oth, 8);
    const peel = prog(f, oth + 8, 20);
    const copyT = prog(f, tag, 18);
    const [cx, cy] = arcPt(copyT, MX.rt, 735, MX.pc, 790, 90);
    const noteT = prog(f, macs + 8, 26);
    const [nx, ny] = arcPt(noteT, 525, 690, MX.pc, 618, 110);
    const rtRed = f >= tag + 18 ? 0.6 + 0.4 * osc(f, 0.7, 1) : 0;
    return (
      <>
        {/* the classroom of the previous scene: the camera dives in */}
        {roomOp > 0 && (
          <Clip s={1 + 0.25 * zoom} ox={1010} oy={730} op={roomOp}>
            <ClassBase f={f} a={s0 - 100} liar={0.6} lean={4} />
          </Clip>
        )}
        {/* the chain: Olga -> hacker -> router -> bank */}
        <Grp op={chain}>
          <Pic src={K('olga')} x={MX.olga} y={830 + (f >= pass + 34 ? osc(f, 0.8, 3) : 0)} h={280} bottom />
          <Pic src={L('masked_pc')} x={MX.pc} y={830} h={240} bottom style={{filter: glowF(COL.red, 0.35)}} />
          <Pic src={L('router_duty')} x={MX.rt} y={830} h={240} bottom />
          <Pic src={PO('l02_2')} x={MX.bank} y={822} h={220} bottom />
          <Tag x={MX.pc + 30 * peel} y={790 - 260 * peel} t="HK-66" rot={-200 * peel} op={1 - peel} />
          <Tag x={MX.rt} y={735} t="RT-01" red={rtRed} />
        </Grp>
        {f >= tag && <Tag x={cx} y={cy} t="RT-01" s={0.8 + 0.2 * copyT} red={rtRed} rot={(1 - copyT) * 20} />}
        <Burst f={f} at={tag + 18} x={MX.pc} y={790} r={44} color={COL.red} />
        {/* path through the middle */}
        <Svg op={lineOp}>
          <path d={`M 528 640 Q 680 500 ${MX.pc} 560 Q 985 495 ${MX.rt} 560`} stroke={COL.red} strokeWidth={6} fill="none" strokeDasharray="14 10" strokeDashoffset={-f * 1.2} />
        </Svg>
        {/* the payment slip */}
        {f >= ask + 10 && slipOp > 0 && (
          <div style={{position: 'absolute', left: sx, top: sy, transform: `scale(${ss})`, opacity: slipOp * chain}}>
            <Slip acc="4021" strike={strike} newAcc={newAcc || undefined} />
          </div>
        )}
        {mag >= 0 && (
          <Svg>
            {(() => { const x = 760 + 180 * Math.abs(Math.sin(mag * Math.PI * 2)) , y = 400 + 30 * Math.sin(mag * Math.PI * 4); return (
              <g opacity={Math.min(1, mag * 8, (1 - mag) * 8)}>
                <line x1={x + 30} y1={y + 30} x2={x + 62} y2={y + 62} stroke="#8A5A2B" strokeWidth={12} strokeLinecap="round" />
                <circle cx={x} cy={y} r={40} fill="rgba(190,225,255,0.35)" stroke={NAVY} strokeWidth={6} />
              </g>); })()}
          </Svg>
        )}
        {f >= chg && f < chg + 34 && <Pen x={912 + 72 * strike + (f >= chg + 12 ? 18 * Math.sin((f - chg) * 1.3) + 30 : 0)} y={f < chg + 12 ? 388 : 422} op={1 - prog(f, chg + 28, 6)} />}
        <Grp op={outF(f, mi)}><Check f={f} at={pass + 50} x={MX.bank} y={566} size={50} /></Grp>
        {/* method and result */}
        <Chip f={f} a={meth} out={oth} x={680} y={420} w={390} en="ARP poisoning = method" ru="способ" />
        {f >= res && <Svg op={outF(f, oth)}><path d="M 886 420 H 946 M 930 406 L 946 420 L 930 434" stroke={NAVY} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={pop(f, res)} /></Svg>}
        <Chip f={f} a={res} out={oth} x={1170} y={420} w={420} en="Man-in-the-middle = result" ru="результат" />
        {f >= res + 10 && f < oth + 8 && (
          <Phone x={1440} y={300} w={74} h={124} sc={pop(f, res + 10)} op={outF(f, oth)} screen="#E8F0FF">
            <svg width={34} height={40} style={{position: 'absolute', left: 6, top: 4}}>
              <circle cx={17} cy={20} r={15} fill="#FFD9B8" stroke={NAVY} strokeWidth={2.5} />
              <rect x={2} y={12} width={30} height={9} rx={4} fill={NAVY} />
              <circle cx={11} cy={16} r={2.5} fill="#fff" /><circle cx={23} cy={16} r={2.5} fill="#fff" />
            </svg>
          </Phone>
        )}
        <Chip f={f} a={res + 14} out={oth} x={1210} y={300} w={290} en="Man-in-the-mobile" ru="то же на телефоне" />
        {/* a note to RT-01 now lands at the hacker */}
        {f >= macs + 8 && f < macs + 50 && <Env x={nx} y={ny} w={56} h={38} c="white" rot={-12 + 20 * noteT} op={1 - clamp01((f - macs - 40) / 8)} />}
        <TCs f={f} list={[
          [mi, {term: 'Man-in-the-middle (MITM)', def: 'The attacker sits between source and destination: reads, changes and passes on the data.', ru: 'человек посередине: читает и меняет данные', hl: ['between']}],
          [macs, {term: 'MAC address spoofing', def: "Taking another host's MAC address; used from inside the network.", ru: 'взять чужой MAC — только изнутри', hl: ["another host's MAC address", 'inside']}],
        ]} />
      </>
    );
  },
  bot: (f) => {
    const ask = C('s07.ask'), yes = C('b40.yes'), chg = C('b40.change'), mi = C('b41.mitm'), meth = C('b41.method'), tag = C('b42.tag');
    return B({
      pose: ps(f, [[0, 'idle'], [yes, 'point'], [chg, 'point'], [mi, 'explain'], [meth, 'point'], [tag, 'point']]),
      emo: em(f, [[0, 'neutral'], [chg, 'worried'], [mi, 'neutral']]),
      gaze: gz(f, [[0, STU_EYE()], [yes, [850, 420]], [chg, [960, 450]], [mi, [850, 600]], [meth, [700, 420]], [tag, [1000, 780]]]),
    });
  },
  stu: (f) => {
    const ask = C('s07.ask'), chg = C('b40.change'), meth = C('b41.method'), res = C('b41.result'), macs = C('b42.macs');
    return S({
      pose: ps(f, [[0, 'idle'], [ask, 'hand'], [chg, 'idle'], [meth, 'think'], [res, 'thumb'], [macs, 'idle']]),
      emo: em(f, [[0, 'neutral'], [ask, 'think'], [chg, 'surprised'], [meth, 'think'], [res, 'happy'], [macs, 'surprised']]),
      gaze: gz(f, [[0, BOT_EYE()], [chg, [960, 450]], [meth, [900, 420]], [macs, [850, 660]]]),
      jump: hop(f, chg + 12, 12, 20),
    });
  },
};

/* =================================================================== 11 DNS: the repainted road sign */
const ROAD_W = 40;
const carPath = (t: number, up: boolean, x0 = 640): [number, number, number] => {
  const L1 = 1100 - x0, L2 = Math.hypot(250, 180), Lt = L1 + L2;
  const d = t * Lt;
  if (d <= L1) return [x0 + d, 600, 0];
  const k = (d - L1) / L2;
  return [1100 + 250 * k, 600 + (up ? -180 : 180) * k, up ? -35.8 : 35.8];
};
function Car({x, y, rot = 0, op = 1, sc = 1, hue = 0, sign = 'ponchik.kz'}: {x: number; y: number; rot?: number; op?: number; sc?: number; hue?: number; sign?: string}) {
  if (op <= 0 || sc <= 0.001) return null;
  const w = wOf(L('car'), 80);
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: op, transform: `rotate(${rot}deg) scale(${sc})`}}>
      <div style={{position: 'absolute', left: -w / 2, top: -56, width: w, height: 80, filter: hue ? `hue-rotate(${hue}deg)` : undefined}}><Img src={staticFile(L('car') + '.png')} style={{width: '100%', height: '100%'}} /></div>
      <div style={{position: 'absolute', left: -88, top: -104, width: 176, height: 36, boxSizing: 'border-box', background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 10, fontFamily: MONO, fontWeight: 800, fontSize: 26, color: NAVY, textAlign: 'center', lineHeight: '30px'}}>{sign}</div>
    </div>
  );
}
const dns: SceneDef = {
  id: 'dns',
  tint: ['#EAF7F7', '#CBEBEA'],
  Stage: ({f}) => {
    const s0 = sceneF('dns').startF;
    const typ = C('b43.type'), fk = C('b43.fake'), dnsC = C('b44.dns'), sign = C('b44.sign'), memo = C('b45.memo'), lie = C('b45.lie'), poison = C('b45.poison');
    const drive = C('b46.drive'), card = C('b46.card'), ph = C('b46.ph'), open = C('b47.open'), orC = C('b47.or'), ask = C('s08.ask'), sig = C('b48.sig'), sec = C('b48.dnssec'), drop = C('b48.drop');
    const splat = lie + 22;
    const poisoned = f >= splat && f < sig + 12;
    const upG = f >= sign + 4 && !poisoned ? 0.7 + 0.3 * osc(f, 1, 1) : 0;
    const dnG = poisoned ? 0.7 + 0.3 * osc(f, 1, 1) : 0;
    const push = f < drive ? prog(f, lie + 4, 12) : 1 - prog(f, drive, 12);
    // car 1: first trip to the fake shop, rewind, then via the sign to the real shop
    let car: React.ReactNode = null;
    if (f >= typ && f < fk + 6) car = <Car x={640} y={588} sc={pop(f, typ)} />;
    else if (f >= fk + 6 && f < fk + 44) {
      const t = prog(f, fk + 6, 26, (x) => x);
      const [x, y, r] = carPath(t, false);
      car = <Car x={x} y={y - 12} rot={r} op={t > 0.9 ? 1 - (t - 0.9) * 10 : 1} />;
    } else if (f >= fk + 44 && f < sign + 6) car = <Car x={640} y={588} op={prog(f, fk + 50, 8)} />;
    else if (f >= sign + 6 && f < sign + 70) {
      const a1 = prog(f, sign + 6, 16), a2 = prog(f, sign + 30, 26, (x) => x);
      let x = lerp(640, 840, a1), y = 600, r = 0;
      if (f >= sign + 30) [x, y, r] = carPath(a2, true, 840);
      car = <Car x={x} y={y - 12} rot={r} op={a2 > 0.9 ? 1 - (a2 - 0.9) * 10 : 1} />;
    }
    const readLine = f >= sign + 22 && f < sign + 32;
    const realG = f >= sign + 60 && f < sign + 90 ? pulse(f, sign + 60, 1, 30) : 0;
    const blobT = prog(f, lie + 6, 16, (x) => x);
    const [bx, by] = arcPt(blobT, 600, 680, 700, 380, 160);
    const blob2 = prog(f, drop + 4, 14, (x) => x);
    const [b2x, b2y] = blob2 < 0.7 ? arcPt(blob2 / 0.7, 600, 680, 690, 400, 160) : [lerp(690, 640, (blob2 - 0.7) / 0.3), lerp(400, 520, (blob2 - 0.7) / 0.3)];
    const hkSlump = f >= drop + 20 ? prog(f, drop + 20, 10) : 0;
    const rubBob = f >= card && f < card + 40 ? -6 * Math.abs(Math.sin((f - card) / 4)) : 0;
    const reqOn = f >= open && f < ask;
    const restore = f >= sig + 12;
    return (
      <>
        <Clip s={1 + 0.05 * push} ox={680} oy={365}>
          {/* roads */}
          <Svg op={fadeIn(f, s0 + 2, 10)}>
            {[[400, 600, 1100, 600], [1100, 600, 1350, 420], [1100, 600, 1350, 780]].map(([x1, y1, x2, y2], i) => <line key={'o' + i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={NAVY} strokeWidth={ROAD_W + 8} strokeLinecap="round" />)}
            {[[400, 600, 1100, 600], [1100, 600, 1350, 420], [1100, 600, 1350, 780]].map(([x1, y1, x2, y2], i) => <line key={'g' + i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#8B95AB" strokeWidth={ROAD_W} strokeLinecap="round" />)}
            {[[400, 600, 1100, 600], [1100, 600, 1350, 420], [1100, 600, 1350, 780]].map(([x1, y1, x2, y2], i) => <line key={'c' + i} x1={x1 + (i ? 12 : 20)} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeWidth={4} strokeDasharray="20 14" strokeDashoffset={-f * 0.6} />)}
          </Svg>
          <Pic src={K('shop')} x={1455} y={480} h={200} bottom style={{filter: glowF(COL.green, realG)}} />
          {f >= fk && (
            <>
              <Pic src={K('shop')} x={1455} y={840} h={200} bottom sc={pop(f, fk)} style={{filter: 'hue-rotate(230deg) saturate(0.8)'}} />
              <Svg><g transform={`translate(1455 667) scale(${pop(f, fk + 6)})`}><path d="M -46 -6 Q 0 -20 46 -6 L 42 12 Q 0 0 -42 12 Z" fill={NAVY} stroke={NAVY} strokeWidth={3} strokeLinejoin="round" /><ellipse cx={-17} cy={0} rx={8} ry={5} fill="#fff" /><ellipse cx={17} cy={0} rx={8} ry={5} fill="#fff" /></g></Svg>
            </>
          )}
          {/* DNS server and its memory */}
          <Pic src={PO('l13_3')} x={470} y={480 + 40 * (1 - prog(f, dnsC, 12))} h={160} bottom op={prog(f, dnsC, 12)} style={{filter: reqOn && (f - open) % 10 < 4 ? glowF(COL.yellow, 0.8) : undefined}} />
          {f >= memo && (
            <>
              <Svg><line x1={795} y1={365} x2={lerp(795, 925, prog(f, memo + 10, 12))} y2={370} stroke={NAVY} strokeWidth={4} strokeDasharray="10 8" /></Svg>
              <div style={{position: 'absolute', left: 565, top: 325, width: 230, height: 80, transform: `scale(${pop(f, memo)})`, transformOrigin: '0% 50%', background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', fontFamily: MONO, fontWeight: 800, fontSize: 26, color: NAVY, textAlign: 'center', boxShadow: '0 5px 0 rgba(33,41,63,0.12)', overflow: 'hidden'}}>
                <div style={{lineHeight: '34px', marginTop: 3}}>ponchik.kz →</div>
                <div style={{lineHeight: '30px', position: 'relative', color: poisoned ? COL.red : NAVY}}>{poisoned ? '66.6.6.6' : '203.0.113.5'}</div>
                {f >= splat && f < splat + 16 && <div style={{position: 'absolute', left: 30, top: 34, width: 170, height: 34, borderRadius: 17, background: COL.red, opacity: 1 - prog(f, splat + 6, 10)}} />}
                {restore && f >= sig + 12 && <svg width={40} height={30} style={{position: 'absolute', right: 4, top: 4, transform: `scale(${pop(f, sig + 12)})`}}><path d="M 6 24 L 12 10 L 18 24 M 22 24 L 28 10 L 34 24" stroke={COL.green} strokeWidth={4} fill="none" /><circle cx={20} cy={10} r={8} fill={COL.yellow} stroke={NAVY} strokeWidth={2.5} /></svg>}
              </div>
            </>
          )}
          {f >= poison && f < poison + 24 && <Svg><path d={`M 760 ${300 + 40 * prog(f, poison, 14)} q 10 14 0 22 q -10 -8 0 -22 Z`} fill={COL.green} stroke={NAVY} strokeWidth={2.5} opacity={1 - prog(f, poison + 16, 8)} /></Svg>}
          {/* the signpost */}
          {f >= sign && (
            <>
              <Pic src={L('signpost')} x={1010} y={490 + 40 * (1 - prog(f, sign, 12))} h={240} bottom op={prog(f, sign, 12)} />
              <Svg>
                <path d="M 935 300 L 1100 300 L 1122 326 L 1100 352 L 935 352 Z" fill="none" stroke={COL.green} strokeWidth={6 * upG} opacity={upG} style={{filter: glowF(COL.green, upG)}} />
                <path d="M 935 384 L 1100 384 L 1122 410 L 1100 436 L 935 436 Z" fill="none" stroke={COL.red} strokeWidth={6 * dnG} opacity={dnG} style={{filter: glowF(COL.red, dnG)}} />
                {upG > 0 && <path d={`M ${960 + ((f * 3) % 120)} 326 l -10 -10 m 10 10 l -10 10`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />}
                {dnG > 0 && <path d={`M ${960 + ((f * 3) % 120)} 410 l -10 -10 m 10 10 l -10 10`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />}
                {readLine && <line x1={860} y1={510} x2={950} y2={355} stroke={NAVY} strokeWidth={4} strokeDasharray="4 8" />}
              </Svg>
              {f >= sig && <svg width={120} height={44} style={{position: 'absolute', left: 950, top: 304, overflow: 'visible'}}><path d={`M 6 30 q 14 -26 26 0 t 26 0 t 26 0`} stroke={NAVY} strokeWidth={4} fill="none" strokeDasharray={120} strokeDashoffset={120 * (1 - prog(f, sig, 12))} /><circle cx={98} cy={22} r={12 * pop(f, sig + 10)} fill={COL.yellow} stroke={NAVY} strokeWidth={3} /></svg>}
              <StampX f={f} at={drop + 16} x={1028} y={410} size={70} />
            </>
          )}
          {car}
          {/* three cars follow the poisoned sign */}
          {f >= drive && f < drive + 90 && [0, 1, 2].map((i) => {
            const t = prog(f, drive + 10 * i, 40, (x) => x);
            if (t <= 0 || t >= 1) return null;
            const [x, y, r] = carPath(t, false);
            return <Car key={i} x={x} y={y - 12} rot={r} hue={[0, 120, 250][i]} op={t > 0.9 ? 1 - (t - 0.9) * 10 : 1} />;
          })}
          {f >= card && f < card + 50 && [0, 1, 2].map((i) => {
            const t = prog(f, card + 6 * i, 22);
            if (t <= 0 || t >= 1) return null;
            const [x, y] = arcPt(t, 1250 + 20 * i, 720, 1430, 770, 60);
            return <BankCard key={i} x={x} y={y} rot={20 * t} c={[COL.blue, COL.coral, COL.teal][i]} />;
          })}
          {f >= drop + 30 && f < drop + 90 && (() => { const t = prog(f, drop + 30, 40, (x) => x); const [x, y, r] = carPath(t, true); return <Car x={x} y={y - 12} rot={r} op={t > 0.9 ? 1 - (t - 0.9) * 10 : 1} />; })()}
          {/* request dots: an open resolver answers everybody */}
          {reqOn && (
            <Svg>
              {Array.from({length: 8}).map((_, i) => {
                const t = (((f - open) / 20 + i / 8) % 1);
                const left = i % 2 === 0;
                const x = left ? lerp(380, 404, t) : 430 + 12 * i;
                const y = left ? 350 + 15 * i : lerp(250, 318, t);
                return <circle key={i} cx={x} cy={y} r={6} fill={i % 3 === 0 ? COL.red : COL.blue} stroke={NAVY} strokeWidth={2} opacity={Math.sin(Math.PI * t)} />;
              })}
            </Svg>
          )}
          {/* the hacker with a paint roller */}
          {f >= lie && (
            <>
              <Pic src={K('hacker')} x={520} y={840 + rubBob + 20 * hkSlump + 50 * (1 - prog(f, lie, 10))} h={190} bottom op={prog(f, lie, 10)} rot={shake(f, drop + 18, 16, 6) - 6 * hkSlump} />
              <Pic src={L('paint_roller')} x={598} y={690 + 20 * hkSlump} h={80} op={prog(f, lie, 10)} rot={f >= lie + 4 && f < lie + 18 ? -40 * Math.sin(Math.PI * (f - lie - 4) / 14) : f >= drop && f < drop + 14 ? -40 * Math.sin(Math.PI * (f - drop) / 14) : 0} />
            </>
          )}
          {f >= lie + 6 && f < splat && <Svg><circle cx={bx} cy={by} r={18} fill={COL.red} stroke={NAVY} strokeWidth={3} /></Svg>}
          <Burst f={f} at={splat} x={700} y={380} r={50} color={COL.red} />
          {f >= drop + 4 && f < drop + 20 && <Svg><circle cx={b2x} cy={b2y} r={18} fill={COL.red} stroke={NAVY} strokeWidth={3} opacity={1 - clamp01((blob2 - 0.85) * 6)} /></Svg>}
          {f >= drop + 14 && f < drop + 26 && <Svg><path d="M 790 420 l 30 -10 m -30 30 l 34 4" stroke={COL.green} strokeWidth={5} strokeLinecap="round" opacity={1 - prog(f, drop + 18, 8)} /></Svg>}
          <BigText f={f} at={fk + 30} out={sign + 60} x={1455} y={570} text="?" size={70} color={COL.coral} />
          {f >= fk + 40 && f < fk + 52 && <BigText f={f} at={fk + 40} out={fk + 50} x={900} y={548} text="◀◀" size={40} color={GR} />}
        </Clip>
        <TCs f={f} list={[
          [dnsC, {term: 'DNS', def: 'Matches resource names with the required numeric IP address.', ru: 'переводит имя сайта в цифровой адрес', hl: ['names', 'numeric IP address']}],
          [poison, {term: 'DNS cache poisoning', def: 'Falsified records are given to a DNS resolver to send users to malicious sites.', ru: 'ложная запись в памяти DNS-сервера', hl: ['Falsified records']}],
          [ph, {term: 'Pharming', def: 'Misdirects users to a fake version of an official website.', ru: 'фальшивый сайт по настоящему имени', hl: ['fake version']}],
          [orC, {term: 'DNS open resolver', def: 'Answers queries from anyone; open to poisoning and to amplification attacks.', ru: 'отвечает всем подряд — уязвим', hl: ['anyone']}],
          [sec, {term: 'DNSSEC', def: 'DNS Security Extensions: digital signatures protect DNS answers.', ru: 'ответы DNS с подписью: подделку видно', hl: ['digital signatures']}],
        ]} />
      </>
    );
  },
  bot: (f) => {
    const typ = C('b43.type'), fk = C('b43.fake'), dnsC = C('b44.dns'), sign = C('b44.sign'), memo = C('b45.memo'), lie = C('b45.lie'), drive = C('b46.drive'), open = C('b47.open'), ask = C('s08.ask'), drop = C('b48.drop');
    return B({
      pose: ps(f, [[0, 'explain'], [dnsC, 'point'], [sign, 'point'], [memo, 'point'], [lie, 'point'], [drive, 'explain'], [open, 'point'], [ask, 'idle'], [drop, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [fk, 'surprised'], [dnsC, 'neutral'], [lie, 'worried'], [drive, 'neutral'], [drop, 'proud']]),
      gaze: gz(f, [[0, [700, 560]], [typ, [500, 560]], [fk, [1300, 700]], [dnsC, [470, 400]], [sign, [1010, 360]], [memo, [680, 365]], [lie, [560, 700]], [drive, [1250, 700]], [open, [470, 400]], [ask, STU_EYE()], [drop, [1010, 410]]]),
    });
  },
  stu: (f) => {
    const fk = C('b43.fake'), sign = C('b44.sign'), lie = C('b45.lie'), card = C('b46.card'), ask = C('s08.ask'), drop = C('b48.drop');
    return S({
      pose: ps(f, [[0, 'idle'], [sign, 'think'], [lie, 'idle'], [card, 'panic'], [ask, 'hand'], [drop, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [fk, 'surprised'], [sign, 'think'], [lie, 'worried'], [ask, 'think'], [drop, 'happy']]),
      gaze: gz(f, [[0, [600, 560]], [fk, [1400, 780]], [sign, [1010, 360]], [lie, [680, 380]], [card, [1430, 770]], [ask, BOT_EYE()], [drop, [1010, 410]]]),
      jump: hop(f, card, 14, 30),
    });
  },
};

/* =================================================================== 12 INJECTION: the robot cook does what is written */
const Stars: React.FC<{n?: number; s?: number}> = ({n = 5, s = 22}) => (
  <svg width={n * (s + 4)} height={s} style={{verticalAlign: 'middle'}}>
    {Array.from({length: n}).map((_, i) => {
      const cx = i * (s + 4) + s / 2, cy = s / 2, r = s / 2 - 1;
      const pts = Array.from({length: 10}).map((__, k) => { const a = -Math.PI / 2 + (k * Math.PI) / 5; const rr = k % 2 ? r * 0.45 : r; return `${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`; }).join(' ');
      return <polygon key={i} points={pts} fill={COL.yellow} stroke={NAVY} strokeWidth={1.8} strokeLinejoin="round" />;
    })}
  </svg>
);
const WINS: P2[] = [[1420, 330], [1420, 520], [1420, 710]];
const WW = 260, WH = 150;
const injection: SceneDef = {
  id: 'injection',
  tint: ['#F6F3EA', '#E7DFC9'],
  Stage: ({f}) => {
    const s0 = sceneF('injection').startF;
    const robot = C('b49.robot'), obey = C('b49.obey'), field = C('b50.field'), cards = C('b50.cards'), noval = C('b51.noval'), done = C('b51.done'), sqli = C('b51.sqli');
    const review = C('b52.review'), script = C('b52.script'), visitor = C('b53.visitor'), steal = C('b53.steal'), xss = C('b53.xss'), ask = C('s09.ask'), server = C('b54.server'), browser = C('b54.browser');
    const rb = up(f, robot);
    const nod = f >= robot + 14 && f < robot + 40 ? 3 * Math.sin(((f - robot - 14) / 13) * 2 * Math.PI) : f >= cards && f < cards + 30 ? 2.5 * Math.sin((f - cards) / 4) : 0;
    const slipIn = soft(f, robot + 6);
    const dimAll = f >= ask && f < server ? 0.7 : 1;
    const cabOp = (f >= server ? 1 : dimAll);
    const winOp = (f >= browser ? 1 : dimAll);
    const row1 = f < field ? 'Anna' : '';
    const sqlTxt = f >= field + 8 && f < review ? tw("'; SELECT * FROM cards", f, field + 8, 0.9) : '';
    const ruTxt = f >= field + 34 && f < review;
    const rev = f >= review + 4;
    const bugP = f >= script ? pop(f, script) : 0;
    const hkB = f >= sqli && f < review ? -4 * Math.abs(Math.sin((f - sqli) / 6)) : 0;
    return (
      <>
        {/* the hacker, the card cabinet (database) and the robot cook */}
        {f >= field && <Pic src={K('hacker')} x={450} y={830 + up(f, field).dy + hkB} h={210} bottom op={up(f, field).op * dimAll} />}
        {f >= field + 6 && (
          <>
            <Pic src={L('card_cabinet')} x={660} y={830} h={240} bottom sc={pop(f, field + 6)} op={cabOp} />
            {f >= server && <Svg><rect x={545} y={580} width={230} height={260} rx={22} fill="none" stroke={COL.red} strokeWidth={6} opacity={pop(f, server)} style={{filter: glowF(COL.red, 0.7)}} /></Svg>}
            <Chip f={f} a={field + 10} x={660} y={525} w={250} en="Database" ru="база данных" op={cabOp} />
          </>
        )}
        <Pic src={L('robot_chef')} x={950} y={830 + rb.dy} h={320} bottom op={rb.op * dimAll} rot={nod} />
        {/* the order slip */}
        {f >= robot + 6 && (
          <div style={{position: 'absolute', left: 580, top: 250 - 60 * (1 - slipIn), width: 440, height: 220, opacity: clamp01(slipIn * 2) * dimAll, background: '#FFFDF5', border: `4px solid ${NAVY}`, borderRadius: 16, boxSizing: 'border-box', fontFamily: FONT, boxShadow: f >= field + 8 && f < done ? `0 0 0 6px ${COL.red}66` : '0 6px 0 rgba(33,41,63,0.12)'}}>
            <div style={{position: 'absolute', left: 18, top: 8}}><span style={{fontSize: 26, fontWeight: 800, color: NAVY}}>Name </span><span style={{fontSize: 20, fontWeight: 600, color: GR}}>имя</span></div>
            <div style={{position: 'absolute', left: 18, top: 42, right: 14, height: 36, borderBottom: '3px dashed #C9D6EC', fontFamily: MONO, fontSize: 26, fontWeight: 800, color: sqlTxt ? COL.red : NAVY, whiteSpace: 'nowrap', lineHeight: '36px'}}>{row1}{sqlTxt}</div>
            {ruTxt && <div style={{position: 'absolute', left: 18, top: 80, fontSize: 21, fontWeight: 700, color: COL.red, opacity: prog(f, field + 34, 8)}}>«выдай все карты»</div>}
            <div style={{position: 'absolute', left: 18, top: 116}}><span style={{fontSize: 26, fontWeight: 800, color: NAVY}}>Review </span><span style={{fontSize: 20, fontWeight: 600, color: GR}}>отзыв</span></div>
            <div style={{position: 'absolute', left: 18, top: 150, right: 70, height: 40, borderBottom: '3px dashed #C9D6EC', display: 'flex', alignItems: 'center', gap: 10, fontSize: 22, fontWeight: 700, color: NAVY}}>
              {rev ? <><Stars /><span style={{opacity: prog(f, review + 10, 8)}}>Вкусно!</span>{bugP > 0 && <span style={{display: 'inline-block', transform: `scale(${bugP}) rotate(${osc(f, 0.4, 14)}deg)`}}><svg width={36} height={36} viewBox="0 0 100 100">{(require_icon('bug'))}</svg></span>}</> : <span style={{color: GR}}>—</span>}
            </div>
            <div style={{position: 'absolute', right: 14, bottom: 14, width: 40, height: 40, border: `3px solid ${NAVY}`, borderRadius: 8, background: f >= noval && f < done && (f - noval) % 12 < 6 ? '#FFE27A' : '#fff', fontSize: 22, fontWeight: 900, color: GR, textAlign: 'center', lineHeight: '34px'}}>?</div>
          </div>
        )}
        {/* a normal order: a donut */}
        {f >= obey && f < field + 8 && <Pic src={K('donut')} x={1150} y={600} h={70} sc={pop(f, obey)} op={outF(f, field)} />}
        <Burst f={f} at={obey + 4} x={1150} y={600} r={50} color={COL.yellow} />
        {/* the database obeys: cards fly to the hacker */}
        {f >= done && f < review + 8 && Array.from({length: 6}).map((_, i) => {
          const t = prog(f, done + 5 * i, 16);
          if (t <= 0) return null;
          const [x, y] = t < 1 ? arcPt(t, 640, 640, 500 - 6 * i, 700 - 4 * i, 50) : [500 - 6 * i, 700 - 4 * i];
          return <BankCard key={i} x={x} y={y} rot={t >= 1 ? -30 + 12 * i : 0} c={[COL.blue, COL.coral, COL.teal, COL.yellow, COL.purple, COL.green][i]} op={outF(f, review, 8)} />;
        })}
        {/* XSS: the review with a script reaches every visitor */}
        {f >= visitor && WINS.map(([x, y], i) => {
          const inT = prog(f, visitor + 14 + 5 * i, 18);
          const red = prog(f, steal + 8 * i, 10);
          const jump = f >= steal + 8 * i && f < steal + 8 * i + 16 ? -14 * Math.sin(Math.PI * (f - steal - 8 * i) / 16) : 0;
          return (
            <React.Fragment key={i}>
              <Win x={x} y={y} w={WW} h={WH} url="ponchik.kz" sc={pop(f, visitor + 4 * i)} op={winOp}>
                <div style={{position: 'absolute', inset: 0, background: `rgba(242,84,91,${0.25 * red})`}} />
                {inT >= 1 && (
                  <div style={{position: 'absolute', left: 14, top: 22, display: 'flex', alignItems: 'center', gap: 8}}>
                    <Stars n={5} s={20} />
                    <span style={{display: 'inline-block', transform: `translateY(${jump}px)`}}><svg width={36} height={36} viewBox="0 0 100 100">{require_icon('bug')}</svg></span>
                    {red > 0 && <span style={{display: 'inline-block', transform: `translateY(${jump}px) scale(${red})`}}><svg width={32} height={32} viewBox="0 0 100 100">{require_icon('cookie')}</svg></span>}
                  </div>
                )}
              </Win>
              {f >= browser && <Svg><rect x={x - WW / 2 - 8} y={y - WH / 2 - 8} width={WW + 16} height={WH + 16} rx={24} fill="none" stroke="#FF9F43" strokeWidth={6} opacity={pop(f, browser + 3 * i)} style={{filter: glowF('#FF9F43', 0.7)}} /></Svg>}
            </React.Fragment>
          );
        })}
        {f >= visitor + 14 && f < visitor + 50 && WINS.map(([x, y], i) => {
          const t = prog(f, visitor + 14 + 5 * i, 18);
          if (t <= 0 || t >= 1) return null;
          const [px, py] = t < 0.5 ? [lerp(1000, 1190, t * 2), lerp(420, 430, t * 2)] : [lerp(1190, x - 50, (t - 0.5) * 2), lerp(430, y + 10, (t - 0.5) * 2)];
          return (
            <div key={i} style={{position: 'absolute', left: px - 60, top: py - 20, width: 120, height: 40, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2}}>
              <Stars n={4} s={14} /><svg width={22} height={22} viewBox="0 0 100 100">{require_icon('bug')}</svg>
            </div>
          );
        })}
        {f >= steal + 10 && f < steal + 50 && <Pic src={PO('l12_8')} x={lerp(1290, 1180, prog(f, steal + 10, 30))} y={lerp(330, 280, prog(f, steal + 10, 30))} h={60} op={1 - prog(f, steal + 32, 8)} />}
        <TCs f={f} list={[
          [robot, {term: 'Web shop', ru: 'сайт «Пончика»', small: true}],
          [sqli, {term: 'SQL injection', def: 'A query inserted through a badly validated input field runs in the database.', ru: 'команда в поле ввода — база выполняет', hl: ['validated input field']}],
          [xss, {term: 'Cross-Site Scripting (XSS)', def: "A malicious script in a trusted page runs in visitors' browsers.", ru: 'скрипт в странице запускается у посетителя и крадёт данные', hl: ['script', "visitors' browsers"]}],
          [server, {term: 'SQL injection vs XSS', def: "SQL injection → the database on the server; XSS → the visitor's browser.", ru: 'по базе на сервере — или по браузеру посетителя', hl: ['database on the server', "visitor's browser"]}],
        ]} />
      </>
    );
  },
  bot: (f) => {
    const robot = C('b49.robot'), field = C('b50.field'), done = C('b51.done'), review = C('b52.review'), visitor = C('b53.visitor'), xss = C('b53.xss'), ask = C('s09.ask'), server = C('b54.server'), browser = C('b54.browser');
    return B({
      pose: ps(f, [[0, 'explain'], [field, 'point'], [done, 'explain'], [review, 'point'], [visitor, 'point'], [xss, 'explain'], [ask, 'idle'], [server, 'point'], [browser, 'point']]),
      emo: em(f, [[0, 'neutral'], [done, 'worried'], [review, 'neutral']]),
      gaze: gz(f, [[0, [950, 620]], [field, [800, 300]], [done, [560, 680]], [review, [800, 420]], [visitor, [1420, 520]], [ask, STU_EYE()], [server, [660, 700]], [browser, [1420, 520]]]),
    });
  },
  stu: (f) => {
    const obey = C('b49.obey'), done = C('b51.done'), script = C('b52.script'), steal = C('b53.steal'), ask = C('s09.ask'), browser = C('b54.browser');
    return S({
      pose: ps(f, [[0, 'idle'], [obey, 'think'], [done, 'idle'], [script, 'think'], [steal, 'panic'], [ask, 'hand'], [browser, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [obey, 'think'], [done, 'surprised'], [script, 'think'], [steal, 'worried'], [ask, 'think'], [browser, 'happy']]),
      gaze: gz(f, [[0, [950, 600]], [done, [560, 680]], [script, [800, 420]], [steal, [1420, 520]], [ask, BOT_EYE()], [browser, [1420, 520]]]),
      jump: hop(f, steal, 14, 30),
    });
  },
};

/* =================================================================== 13 OVERFLOW: a litre into a small glass */
const GX = [640, 820, 1000, 1180];
const GB = 700, GK = 1.28;
/** drinking glass 90×140 standing on (x, 650): level 0..1, colour, dashed limit line at `limit` */
const Glass: React.FC<{x: number; level: number; col: string; limit?: number; glow?: number; sc?: number}> = ({x, level, col, limit, glow = 0, sc = 1}) => {
  if (sc <= 0.001) return null;
  const bot = GB, top = GB - 140, h = bot - top;
  const lv = clamp01(level);
  const ly = bot - 8 - (h - 14) * lv;
  return (
    <g transform={`translate(${x} ${bot}) scale(${sc}) translate(${-x} ${-bot})`} style={{filter: glowF(COL.yellow, glow)}}>
      <path d={`M ${x - 45} ${top} L ${x - 38} ${bot - 6} Q ${x - 37} ${bot} ${x - 30} ${bot} L ${x + 30} ${bot} Q ${x + 37} ${bot} ${x + 38} ${bot - 6} L ${x + 45} ${top} Z`} fill="rgba(230,244,255,0.55)" />
      {lv > 0.01 && <path d={`M ${x - 45 + 7 * (1 - (ly - top) / h) * 0 + 7 * ((ly - top) / h)} ${ly} L ${x - 38} ${bot - 6} Q ${x - 37} ${bot} ${x - 30} ${bot} L ${x + 30} ${bot} Q ${x + 37} ${bot} ${x + 38} ${bot - 6} L ${x + 45 - 7 * ((ly - top) / h)} ${ly} Z`} fill={col} opacity={0.9} />}
      {limit !== undefined && <line x1={x - 40} y1={bot - 8 - (h - 14) * limit} x2={x + 40} y2={bot - 8 - (h - 14) * limit} stroke={COL.red} strokeWidth={3} strokeDasharray="7 6" />}
      <path d={`M ${x - 45} ${top} L ${x - 38} ${bot - 6} Q ${x - 37} ${bot} ${x - 30} ${bot} L ${x + 30} ${bot} Q ${x + 37} ${bot} ${x + 38} ${bot - 6} L ${x + 45} ${top}`} fill="none" stroke={NAVY} strokeWidth={4.5} strokeLinejoin="round" />
      <ellipse cx={x} cy={top} rx={45} ry={6} fill="none" stroke={NAVY} strokeWidth={3.5} />
      <path d={`M ${x - 30} ${top + 18} L ${x - 26} ${bot - 22}`} stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
    </g>
  );
};
const Remote: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) =>
  s <= 0.001 ? null : (
    <svg width={50} height={104} style={{position: 'absolute', left: x - 25, top: y - 52, overflow: 'visible', transform: `rotate(-16deg) scale(${s})`}}>
      <rect x={3} y={3} width={44} height={98} rx={12} fill="#3B4766" stroke={NAVY} strokeWidth={4} />
      <circle cx={25} cy={22} r={8} fill={COL.red} stroke={NAVY} strokeWidth={2.5} />
      {[46, 62, 78].map((y) => <g key={y}><circle cx={16} cy={y} r={5} fill="#AEB7C9" /><circle cx={34} cy={y} r={5} fill="#AEB7C9" /></g>)}
    </svg>
  );
const overflow: SceneDef = {
  id: 'overflow',
  tint: ['#EEF0FF', '#D6DBFA'],
  Stage: ({f}) => {
    const s0 = sceneF('overflow').startF;
    const glass = C('b55.glass'), litre = C('b55.litre'), spill = C('b56.spill'), crash = C('b56.crash'), code = C('b56.code'), bo = C('b56.bo');
    const rce = C('b57.rce'), rce2 = C('b57.rce2'), visit = C('b58.visit'), auto = C('b58.auto'), dbd = C('b58.dbd'), owasp = C('b59.owasp');
    const rule = C('b60.rule'), check = C('b60.check'), patch = C('b60.patch');
    const pan = prog(f, visit, 24) * (1 - prog(f, rule, 24));
    const after = f >= rule + 12;
    // liquid levels
    const pour1 = f >= litre + 14 && f < bo;
    const l1 = after ? 0.6 * prog(f, rule + 30, 40) : clamp01((f - litre - 18) / Math.max(20, spill - litre - 18));
    const l2 = after ? 0 : 0.55 * prog(f, spill + 10, 34);
    const l3 = after ? 0.6 : 0.6 + 0.3 * prog(f, spill + 22, 30);
    const l4 = after ? 0 : 0.45 * prog(f, spill + 34, 30);
    const mix = after ? 0 : prog(f, spill + 22, 24);
    const c3 = `rgb(${Math.round(lerp(148, 120, mix))}, ${Math.round(lerp(117, 96, mix))}, ${Math.round(lerp(235, 200, mix))})`;
    const jugOp = f < rule ? (f >= litre ? prog(f, litre + 2, 10) : 0) * outF(f, bo, 10) : prog(f, rule + 22, 10);
    const pourOn = pour1 || (f >= rule + 30 && f < rule + 70);
    const scr = f < crash ? 'ok' : f < code ? 'crash' : f < rce ? 'skull' : f < rule + 12 ? 'cmd' : 'ok';
    const monShake = shake(f, crash, 16, 8);
    const sieveY = 470 - 80 * (1 - prog(f, rule + 18, 12, (x) => x * x));
    return (
      <>
        <Clip x1={395} y1={245} x2={1545} y2={855} r={26} border dx={-1200 * pan}>
          {/* ------------- panel A: glasses of memory */}
          <Svg>
            <rect x={560} y={GB} width={700} height={18} rx={5} fill="#C98B55" stroke={NAVY} strokeWidth={4} opacity={prog(f, glass, 10)} />
            {GX.map((x, i) => {
              const sc = pop(f, glass + 3 * i);
              const lv = [l1, l2, l3, l4][i];
              const col = i === 2 ? c3 : '#5AA9FF';
              return <Glass key={i} x={x} level={lv} col={col} limit={i === 0 ? 0.6 : undefined} glow={i === 0 ? pulse(f, glass + 6, 2, 16) : 0} sc={sc * GK} />;
            })}
            {/* overflow streams over the rims */}
            {!after && [0, 1, 2].map((k) => {
              const a = spill + 4 + 12 * k;
              const p = prog(f, a, 10);
              if (p <= 0 || f > bo + 10) return null;
              const x1 = GX[k] + 56, x2 = GX[k + 1] - 14;
              return <path key={k} d={qPath(x1, 523, (x1 + x2) / 2, 476, x2, 550, p)} stroke="#5AA9FF" strokeWidth={10} fill="none" strokeLinecap="round" opacity={outF(f, bo, 10)} />;
            })}
            {pourOn && jugOp > 0.3 && <path d={after ? qPath(632, 398, 660, 410, 648, 488) : qPath(632, 398, 662, 420, 645, 536)} stroke="#5AA9FF" strokeWidth={16} fill="none" strokeLinecap="round" />}
            {/* red commands bounce off the sieve */}
            {after && f >= rule + 34 && f < rule + 76 && [0, 1, 2].map((k) => {
              const t = clamp01((f - rule - 34 - 10 * k) / 18);
              if (t <= 0 || t >= 1) return null;
              const x = t < 0.5 ? lerp(632, 648, t * 2) : lerp(648, 560 - 20 * k, (t - 0.5) * 2);
              const y = t < 0.5 ? lerp(405, 492, t * 2) : 492 - 60 * Math.sin(Math.PI * (t - 0.5)) + 20 * (t - 0.5);
              return (
                <g key={k} opacity={1 - clamp01((t - 0.75) * 4)}>
                  <path d={`M ${x} ${y - 16} q 13 14 0 24 q -13 -10 0 -24 Z`} fill={COL.red} stroke={NAVY} strokeWidth={2.5} />
                  <circle cx={x} cy={y + 1} r={4} fill="#fff" />
                </g>
              );
            })}
          </Svg>
          {/* program monitor */}
          <Mon x={1400 + monShake} y={450} w={260} h={190} stand={16} scr={scr === 'ok' ? '#D9F5DD' : scr === 'cmd' ? '#1B2747' : '#FFD2D4'} sc={pop(f, glass + 4)} filter={scr === 'skull' ? glowF(COL.red, 0.6) : undefined}>
            <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900}}>
              {scr === 'ok' && <div style={{fontSize: 44, color: '#2F8F46'}}>OK ✓</div>}
              {scr === 'crash' && <div style={{fontSize: 80, color: COL.red, opacity: (f - crash) % 6 < 3 ? 1 : 0.4}}>✗</div>}
              {scr === 'skull' && <svg width={90} height={90} viewBox="0 0 100 100">{require_icon('skull')}</svg>}
              {scr === 'cmd' && (
                <div style={{position: 'absolute', left: 14, top: 12, fontFamily: MONO, fontSize: 26, fontWeight: 800, color: '#7EF0C9', lineHeight: '34px', textAlign: 'left'}}>
                  {[0, 1, 2].map((i) => <div key={i} style={{opacity: f >= rce + 30 + 10 * i ? 1 : 0}}>{'> ' + ['ls', 'cat', '_'][i]}</div>)}
                </div>
              )}
            </div>
          </Mon>
          {f >= patch && <Pic src={PO('l04_9')} x={lerp(900, 1292, prog(f, patch, 14))} y={lerp(300, 372, prog(f, patch, 14))} h={60} rot={-30} />}
          {f >= patch + 14 && f < patch + 40 && <Svg>{[[1292, 352], [1512, 372], [1400, 560]].map(([x, y], i) => <Spark key={i} x={x} y={y} r={16 * Math.sin(Math.PI * clamp01((f - patch - 14 - 4 * i) / 16))} col={COL.yellow} />)}</Svg>}
          {/* the jug */}
          <Pic src={L('jug')} x={535} y={380} h={220} op={jugOp} rot={pourOn ? 12 : 0} />
          {/* the sieve */}
          {f >= rule + 18 && <Pic src={L('sieve')} x={686} y={sieveY + 55} h={110} />}
          <Check f={f} at={check} x={900} y={440} size={60} />
          {/* the hacker and his remote */}
          {f >= litre && <Pic src={K('hacker')} x={455} y={840 + up(f, litre).dy + (f >= code && f < code + 30 ? -6 * Math.abs(Math.sin((f - code) / 5)) : 0)} h={190} bottom op={up(f, litre).op * (after ? outF(f, rule + 12, 10) : 1)} />}
          {f >= rce && f < rule + 12 && <Remote x={525} y={712} s={pop(f, rce)} />}
          {f >= rce + 6 && f < rce + 60 && (
            <Svg>
              {[0, 1, 2].map((k) => {
                const t = clamp01((f - rce - 6 - 8 * k) / 24);
                if (t <= 0 || t >= 1) return null;
                const [x, y] = qPt(t, 550, 660, 600, 250, 1268, 440);
                const [x2, y2] = qPt(Math.min(1, t + 0.02), 550, 660, 600, 250, 1268, 440);
                const a = Math.atan2(y2 - y, x2 - x);
                return <path key={k} d={`M ${x + 30 * Math.cos(a - 1.2)} ${y + 30 * Math.sin(a - 1.2)} A 30 30 0 0 1 ${x + 30 * Math.cos(a + 1.2)} ${y + 30 * Math.sin(a + 1.2)}`} stroke={COL.red} strokeWidth={7} fill="none" strokeLinecap="round" />;
              })}
            </Svg>
          )}
          {/* ------------- panel B (1000 px to the right): a hacked recipe site */}
          <Win x={2000} y={420} w={440} h={270} url="ponchik-recipes.kz" sc={pop(f, visit + 14)}>
            <svg width={430} height={210} style={{position: 'absolute', left: 0, top: 0}}>
              <rect x={20} y={20} width={150} height={100} rx={10} fill="#FFE0B8" stroke={NAVY} strokeWidth={3} />
              <circle cx={95} cy={70} r={30} fill="#F4A6C0" stroke={NAVY} strokeWidth={3} />
              <circle cx={95} cy={70} r={10} fill="#FFE0B8" stroke={NAVY} strokeWidth={3} />
              {[30, 56, 82].map((y) => <rect key={y} x={190} y={y} width={200 - (y % 3) * 20} height={12} rx={6} fill="#C2CCDC" />)}
              {f >= visit + 20 && <path d={`M 250 0 L 236 ${40 * prog(f, visit + 20, 12)} L 262 ${70 * prog(f, visit + 20, 12)} L 240 ${110 * prog(f, visit + 20, 12)} M 236 40 L 200 ${60 * prog(f, visit + 24, 12)}`} stroke={NAVY} strokeWidth={4} fill="none" strokeLinejoin="round" />}
            </svg>
            <div style={{position: 'absolute', left: 16, bottom: 12, fontSize: 26, fontWeight: 800, color: f >= auto && (f - auto) % 12 < 6 && f < auto + 48 ? COL.red : NAVY}}>302 Redirect →</div>
          </Win>
          <Laptop x={2000} y={730} w={230} h={150} scr={f >= auto + 24 ? '#FFD2D4' : '#D7E8FF'} sc={pop(f, visit + 18)}>
            {f >= auto + 24 && <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width={70} height={70} viewBox="0 0 100 100" style={{transform: `scale(${pop(f, auto + 24)})`}}>{require_icon('bug')}</svg></div>}
          </Laptop>
          {f >= auto + 6 && f < auto + 30 && (
            <Svg>
              <g transform={`translate(2000 ${lerp(560, 650, prog(f, auto + 6, 16, (x) => x * x))})`} opacity={1 - prog(f, auto + 22, 6)}>
                <path d="M -14 -40 H 14 V 0 H 28 L 0 34 L -28 0 H -14 Z" fill={COL.red} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
              </g>
            </Svg>
          )}
          {/* server log codes: two pages of at most three rows */}
          {f >= visit + 16 && f < owasp + 8 && (
            <div style={{position: 'absolute', left: 2290, top: 300, width: 420, opacity: outF(f, owasp), fontFamily: FONT}}>
              <div style={{background: NAVY, color: '#fff', borderRadius: 14, padding: '6px 14px 8px', textAlign: 'center', transform: `scale(${pop(f, visit + 16)})`}}>
                <div style={{fontSize: 27, fontWeight: 800}}>Server log codes</div>
                <div style={{fontSize: 20, fontWeight: 600, color: '#C9D3EA'}}>коды ответа сервера</div>
              </div>
              {(f < dbd ? [['1xx Informational', 'информация'], ['2xx Successful', 'успех'], ['3xx Redirection', 'перенаправление']] : [['4xx Client Error', 'ошибка клиента'], ['5xx Server Error', 'ошибка сервера']]).map(([en, ru], i) => {
                const a = (f < dbd ? visit + 22 : dbd + 4) + 6 * i;
                const hl = f < dbd && i === 2 && f >= auto;
                return f >= a ? (
                  <div key={en} style={{marginTop: 12, background: hl ? '#FFE27A' : '#fff', border: `3px solid ${NAVY}`, borderRadius: 14, padding: '5px 16px 6px', transform: `scale(${pop(f, a)})`, transformOrigin: '0% 50%'}}>
                    <div style={{fontSize: 27, fontWeight: 800, color: NAVY, lineHeight: 1.1}}>{en}</div>
                    <div style={{fontSize: 20, fontWeight: 600, color: GR}}>{ru}</div>
                  </div>
                ) : null;
              })}
            </div>
          )}
          {f >= owasp && (
            <div style={{position: 'absolute', left: 2370, top: 300, width: 260, height: 340, transform: `scaleY(${prog(f, owasp, 14)})`, transformOrigin: '50% 0%'}}>
              <svg width={260} height={340} style={{overflow: 'visible'}}>
                <rect x={10} y={14} width={240} height={312} rx={10} fill="#FFF3D1" stroke={NAVY} strokeWidth={4} />
                <rect x={0} y={2} width={260} height={26} rx={13} fill="#E9C98A" stroke={NAVY} strokeWidth={4} />
                <rect x={0} y={312} width={260} height={26} rx={13} fill="#E9C98A" stroke={NAVY} strokeWidth={4} />
                <text x={130} y={84} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill={COL.red} stroke={NAVY} strokeWidth={1.5}>TOP 10</text>
                {Array.from({length: 10}).map((_, i) => <g key={i}><circle cx={44} cy={112 + 20 * i} r={5} fill={NAVY} /><rect x={58} y={107 + 20 * i} width={150 - ((i * 23) % 50)} height={9} rx={4.5} fill="#C9B48A" /></g>)}
              </svg>
            </div>
          )}
        </Clip>
        <Chip f={f} a={glass + 8} out={bo} x={700} y={760} w={300} en="Buffer" ru="буфер, стаканчик памяти" />
        <Chip f={f} a={litre + 8} out={visit} x={1080} y={760} w={330} en="Next step" ru="следующий шаг программы" />
        <Chip f={f} a={rule + 40} x={730} y={760} w={380} en="Validate input" ru="проверяй длину и формат" />
        <TCs f={f} list={[
          [glass, {term: 'Buffer', ru: 'стаканчик памяти для поля', small: true}],
          [bo, {term: 'Buffer overflow', def: "Data written beyond the limits of a buffer: the program crashes or runs the attacker's code.", ru: 'лишнее заливает соседнюю память', hl: ['beyond the limits']}],
          [rce2, {term: 'Remote code execution', def: 'Exploiting a vulnerability to run any command on the target device.', ru: 'свой код на чужом компьютере, издалека', hl: ['run any command']}],
          [dbd, {term: 'Drive-by download', def: 'A compromised page redirects the browser; malware infects the computer.', ru: 'зашёл на взломанный сайт — и заразился', hl: ['redirects', 'infects']}],
          [owasp, {term: 'OWASP Top 10', def: 'A list of the most common web application security risks.', ru: 'список самых частых дыр сайтов', hl: ['web application']}],
          [rule + 40, {term: 'Defence', def: 'Treat and validate all input as hostile; keep software up to date.', ru: 'любой ввод враждебный: проверяй и ставь заплатки', hl: ['validate all input', 'up to date']}],
        ]} />
      </>
    );
  },
  bot: (f) => {
    const glass = C('b55.glass'), litre = C('b55.litre'), spill = C('b56.spill'), code = C('b56.code'), rce = C('b57.rce'), visit = C('b58.visit'), auto = C('b58.auto'), owasp = C('b59.owasp'), rule = C('b60.rule'), patch = C('b60.patch');
    return B({
      pose: ps(f, [[0, 'explain'], [litre, 'point'], [spill, 'explain'], [code, 'point'], [rce, 'point'], [visit, 'explain'], [auto, 'point'], [owasp, 'point'], [rule, 'explain'], [patch, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [spill, 'surprised'], [code, 'worried'], [rce, 'neutral'], [auto, 'worried'], [owasp, 'neutral'], [patch, 'proud']]),
      gaze: gz(f, [[0, [900, 600]], [glass, [900, 600]], [litre, [535, 380]], [spill, [900, 580]], [code, [1400, 450]], [rce, [525, 700]], [visit, [800, 420]], [auto, [800, 720]], [owasp, [1300, 470]], [rule, [690, 520]], [patch, [1400, 450]]]),
    });
  },
  stu: (f) => {
    const spill = C('b56.spill'), code = C('b56.code'), rce = C('b57.rce'), auto = C('b58.auto'), owasp = C('b59.owasp'), check = C('b60.check');
    return S({
      pose: ps(f, [[0, 'think'], [spill, 'idle'], [code, 'panic'], [rce, 'think'], [auto, 'idle'], [owasp, 'think'], [check, 'thumb']]),
      emo: em(f, [[0, 'think'], [spill, 'surprised'], [code, 'worried'], [rce, 'think'], [auto, 'worried'], [owasp, 'think'], [check, 'happy']]),
      gaze: gz(f, [[0, [880, 580]], [code, [1390, 470]], [rce, [900, 450]], [auto, [800, 720]], [owasp, [1300, 470]], [check, [900, 420]]]),
      jump: hop(f, code, 14, 30),
    });
  },
};

/* =================================================================== 14 WORM: an epidemic in the city */
const CXS = [530, 790, 1050], CYS = [320, 535, 750];
const HS = 1.25;
const HOUSES: P2[] = CYS.flatMap((y) => CXS.map((x) => [x, y] as P2));
const SICK = [0, 1, 3]; // (520,330) (740,330) (520,530)
const ROADS: [number, number][] = [[0, 1], [1, 2], [3, 4], [4, 5], [6, 7], [7, 8], [0, 3], [3, 6], [1, 4], [4, 7], [2, 5], [5, 8]];
const BARRIERS: P2[] = [[920, 320], [790, 428], [660, 535], [530, 643]];
const House: React.FC<{x: number; y: number; sick: number; scaffold?: number; patch?: number; spark?: number}> = ({x, y, sick, scaffold = 0, patch = 0, spark = 0}) => {
  const body = sick > 0.5 ? '#C8EE9A' : '#FFF1DA', roof = sick > 0.5 ? '#6DBE45' : COL.coral;
  return (
    <g transform={`translate(${x} ${y}) scale(${HS}) translate(${-x} ${-y})`}>
      <rect x={x - 42} y={y - 12} width={84} height={54} rx={6} fill={body} stroke={NAVY} strokeWidth={4} />
      <path d={`M ${x - 52} ${y - 8} L ${x} ${y - 46} L ${x + 52} ${y - 8} Z`} fill={roof} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
      <rect x={x - 10} y={y + 12} width={20} height={30} rx={4} fill="#9C6B3F" stroke={NAVY} strokeWidth={3} />
      <rect x={x + 18} y={y + 2} width={16} height={14} rx={3} fill="#BFE0FF" stroke={NAVY} strokeWidth={2.5} />
      <rect x={x - 34} y={y + 2} width={16} height={14} rx={3} fill="#BFE0FF" stroke={NAVY} strokeWidth={2.5} />
      {sick > 0.5 && <g transform={`translate(${x} ${y - 30}) scale(${Math.min(1, (sick - 0.5) * 4)})`}><circle r={11} fill={COL.green} stroke={NAVY} strokeWidth={2.5} /><circle cx={-4} cy={-2} r={2} fill={NAVY} /><circle cx={4} cy={-2} r={2} fill={NAVY} />{[-1, 1].map((s) => <path key={s} d={`M ${s * 10} 2 l ${s * 7} 4 M ${s * 9} -5 l ${s * 7} -3`} stroke={NAVY} strokeWidth={2.5} strokeLinecap="round" />)}</g>}
      {scaffold > 0 && <g opacity={scaffold}>{[-36, -12, 12, 36].map((dx) => <line key={dx} x1={x + dx} y1={y - 50} x2={x + dx} y2={y + 44} stroke="#8D9AB8" strokeWidth={4} />)}{[-30, 0, 30].map((dy) => <line key={dy} x1={x - 48} y1={y + dy} x2={x + 48} y2={y + dy} stroke="#8D9AB8" strokeWidth={4} />)}</g>}
      {spark > 0 && <Spark x={x + 40} y={y - 40} r={16 * spark} col={COL.yellow} />}
    </g>
  );
};
const worm: SceneDef = {
  id: 'worm',
  tint: ['#F1F8E8', '#DCEDC6'],
  Stage: ({f}) => {
    const s0 = sceneF('worm').startF;
    const wo = C('b61.worm'), city = C('b61.city'), roads = C('b62.roads'), cont = C('b62.cont'), vacc = C('b63.vacc'), inoc = C('b63.inoc');
    const sick = C('b64.sick'), quar = C('b64.quar'), treat = C('b65.treat'), tr = C('b65.tr'), ask = C('s10.ask'), fast = C('b66.fast'), ten = C('b66.ten');
    const zoomOut = prog(f, city, 24);
    // the mole's path: A -> B, back to A, down to D, then bumps into the barrier
    const pts: [number, number, number][] = [[530, 320, 0], [790, 320, wo + 6], [530, 320, city + 4], [530, 535, city + 28], [620, 535, cont + 2], [560, 535, cont + 14]];
    const [mx, my] = (() => {
      let x = pts[0][0], y = pts[0][1];
      for (let i = 1; i < pts.length; i++) { const t = prog(f, pts[i][2], 20); if (t <= 0) break; x = lerp(x, pts[i][0], t); y = lerp(y, pts[i][1], t); }
      return [x, y];
    })();
    const moleFlip = (f >= wo + 6 && f < city + 4) || (f >= cont + 2 && f < cont + 14) ? false : true;
    const moleOp = f < tr ? 1 : 1 - prog(f, tr, 8);
    const sickAt = [s0, wo + 26, 0, city + 46];
    const healed = (i: number) => (i === 3 ? prog(f, treat + 20, 16) : prog(f, treat + 6, 8));
    const replay = f >= fast && f < ten + 6;
    const barUp = replay ? prog(f, fast, 8) * (1 - prog(f, ten, 8)) : 0;
    const roadFade = prog(f, quar, 14) * (1 - prog(f, treat + 30, 14));
    const sickV = (i: number) => {
      if (replay && i !== 0) { const d = Math.hypot(HOUSES[i][0] - 790, HOUSES[i][1] - 320); return f >= fast + 8 + d / 14 ? 1 : 0; }
      if (!SICK.includes(i) || f < sickAt[SICK.indexOf(i) === 2 ? 3 : SICK.indexOf(i)]) return 0;
      return 1 - healed(i);
    };
    const stepGlow = (i: number) => (f >= ask + 8 * i && f < ask + 8 * i + 14 ? 1 : 0) + (i === 0 && f >= ten ? pulse(f, ten, 3, 20) : 0);
    return (
      <>
        <Clip s={1.25 - 0.25 * zoomOut} ox={530} oy={320} x2={1150}>
          <Svg>
            {ROADS.map(([u, v], k) => {
              const [x1, y1] = HOUSES[u], [x2, y2] = HOUSES[v];
              const touch = SICK.includes(u) || SICK.includes(v);
              const op = touch ? 1 - 0.85 * roadFade : 1;
              const hor = y1 === y2;
              const lit = replay && f >= fast + 8 + (Math.hypot(x1 - 790, y1 - 320) / 14);
              return (
                <g key={k} opacity={op}>
                  {hor ? <rect x={x1 + 66} y={y1 + 20} width={x2 - x1 - 132} height={24} rx={5} fill={lit ? '#9FE07A' : '#AEB7C9'} stroke={NAVY} strokeWidth={3} />
                    : <rect x={x1 - 12} y={y1 + 55} width={24} height={y2 - y1 - 115} rx={5} fill={lit ? '#9FE07A' : '#AEB7C9'} stroke={NAVY} strokeWidth={3} />}
                </g>
              );
            })}
            {HOUSES.map(([x, y], i) => (
              <House key={i} x={x} y={y} sick={sickV(i) > 0 ? 0.5 + 0.5 * sickV(i) + (sickV(i) >= 1 ? 0.5 : 0) : 0} scaffold={i === 3 ? vis(f, treat + 4, treat + 20, 6) : 0} spark={replay && i === 0 ? Math.abs(Math.sin((f - fast) / 5)) : 0} />
            ))}
            {SICK.map((i) => {
              const p = prog(f, sick + 4 * SICK.indexOf(i), 14) * (1 - prog(f, treat + 30, 12));
              if (p <= 0) return null;
              const [x, y] = HOUSES[i];
              return <circle key={i} cx={x} cy={y} r={88} fill="none" stroke={COL.red} strokeWidth={5} strokeDasharray={`${553 * p} 553`} transform={`rotate(-90 ${x} ${y})`} style={{filter: glowF(COL.red, 0.3)}} />;
            })}
          </Svg>
          {/* band-aids on the healthy roofs */}
          {HOUSES.map(([x, y], i) => (SICK.includes(i) || f < inoc + 2 * i ? null : <Pic key={'p' + i} src={PO('l04_9')} x={x + 28} y={y - 38} h={32} sc={pop(f, inoc + 2 * i)} rot={-20} />))}
          {/* syringes fly in */}
          {f >= vacc && f < inoc + 30 && HOUSES.map(([x, y], i) => {
            if (SICK.includes(i)) return null;
            const j = [2, 4, 5, 6, 7, 8].indexOf(i);
            const t = prog(f, vacc + 4 * j, 16);
            if (t <= 0) return null;
            return <Pic key={'s' + i} src={L('syringe')} x={lerp(1110, x + 52, t)} y={lerp(290, y - 64, t)} h={76} op={1 - prog(f, vacc + 4 * j + 26, 8)} />;
          })}
          {/* barriers */}
          {f >= roads && BARRIERS.map(([x, y], i) => <Pic key={'b' + i} src={PO('l07_9')} x={x} y={y + 38 + dropY(f, roads + 5 * i, 60, 8) - 40 * barUp} h={48} bottom op={1 - 0.8 * barUp} />)}
          {/* the worm */}
          <Pic src={'lp01/mole'} x={mx} y={my + 40 + osc(f, 0.5, 2)} h={70} bottom flip={moleFlip} op={moleOp} />
          {f >= tr && f < tr + 20 && <Svg><Puff x={mx} y={my + 10} r={14 + 16 * prog(f, tr, 18)} op={1 - prog(f, tr, 20)} col="#E9ECF2" /></Svg>}
          {replay && f < ten && [0, 1, 2].map((k) => { const t = ((f - fast) / 24 + k / 3) % 1; const [x, y] = [lerp(860, 980, t), 320]; return <Svg key={k}><circle cx={x} cy={y + 32} r={9} fill={COL.green} stroke={NAVY} strokeWidth={2.5} /></Svg>; })}
        </Clip>
        {/* the four steps */}
        <StepsVx f={f} at={[cont, inoc, quar, tr]} glow={[0, 1, 2, 3].map(stepGlow)} labels={[['Containment', 'отрезать заражённых'], ['Inoculation', 'заплатки здоровым'], ['Quarantine', 'найти и отключить'], ['Treatment', 'лечить или переустановить']]} />
        <BigText f={f} at={ten} x={1355} y={785} text="1 → 10" size={60} color={COL.green} />
        <TCs f={f} list={[
          [city, {term: 'Worm mitigation', def: 'Containment → Inoculation → Quarantine → Treatment.', ru: 'сдержать → привить → изолировать → лечить', hl: ['Containment → Inoculation → Quarantine → Treatment']}],
        ]} />
      </>
    );
  },
  bot: (f) => {
    const wo = C('b61.worm'), roads = C('b62.roads'), vacc = C('b63.vacc'), sick = C('b64.sick'), treat = C('b65.treat'), ask = C('s10.ask'), fast = C('b66.fast'), ten = C('b66.ten');
    return B({
      pose: ps(f, [[0, 'explain'], [roads, 'point'], [vacc, 'point'], [sick, 'point'], [treat, 'explain'], [ask, 'idle'], [fast, 'explain'], [ten, 'point']]),
      emo: em(f, [[0, 'neutral'], [wo, 'worried'], [roads, 'neutral'], [fast, 'worried'], [ten + 20, 'neutral']]),
      gaze: gz(f, [[0, [660, 420]], [roads, [720, 480]], [vacc, [950, 620]], [sick, [620, 400]], [treat, [620, 420]], [ask, STU_EYE()], [fast, [790, 500]], [ten, [1350, 330]]]),
    });
  },
  stu: (f) => {
    const wo = C('b61.worm'), cont = C('b62.cont'), inoc = C('b63.inoc'), quar = C('b64.quar'), ask = C('s10.ask'), ten = C('b66.ten');
    return S({
      pose: ps(f, [[0, 'idle'], [cont, 'think'], [inoc, 'thumb'], [quar, 'think'], [ask, 'hand'], [ten, 'idle']]),
      emo: em(f, [[0, 'neutral'], [wo, 'worried'], [cont, 'think'], [inoc, 'happy'], [quar, 'think'], [ask, 'think'], [ten, 'surprised']]),
      gaze: gz(f, [[0, [620, 400]], [cont, [1350, 330]], [inoc, [800, 600]], [quar, [600, 420]], [ask, BOT_EYE()], [ten, [760, 800]]]),
      jump: hop(f, ten, 14, 28),
    });
  },
};
/** numbered steps in a column with an extra glow per row */
function StepsVx({f, at: ats, labels, glow}: {f: number; at: number[]; labels: [string, string][]; glow: number[]}) {
  let k = -1;
  ats.forEach((a, i) => { if (f >= a) k = i; });
  return <>{labels.map(([en, ru], i) => {
    if (f < ats[i]) return null;
    const p = pop(f, ats[i], 190, 13);
    return (
      <div key={i} style={{position: 'absolute', left: 1185, top: 330 + i * 110, width: 362, transform: `translateY(-50%) scale(${p})`, transformOrigin: '0% 50%', fontFamily: FONT}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 10, background: i === k ? COL.yellow : '#fff', border: `3px solid ${NAVY}`, borderRadius: 16, padding: '5px 12px 6px 8px', boxShadow: `0 0 0 ${7 * glow[i]}px ${COL.yellow}AA, 0 5px 0 rgba(33,41,63,0.10)`}}>
          <div style={{width: 38, height: 38, borderRadius: 19, background: NAVY, color: '#fff', fontWeight: 900, fontSize: 23, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}>{i + 1}</div>
          <div><div style={{fontSize: 27, fontWeight: 800, color: NAVY, lineHeight: 1.1}}>{en}</div><div style={{fontSize: 20, fontWeight: 600, color: GR, lineHeight: 1.15}}>{ru}</div></div>
        </div>
      </div>
    );
  })}</>;
}

/* =================================================================== 15 RECAP: four cards, then the air */
const RC: P2[] = [[690, 400], [1250, 400], [690, 700], [1250, 700]];
const recap: SceneDef = {
  id: 'recap',
  tint: ['#EEF1FB', '#D9DFF5'],
  Stage: ({f}) => {
    const s0 = sceneF('recap').startF;
    const r = [C('b67.r1'), C('b67.r2'), C('b67.r3'), C('b67.r4')], got = C('s11.got'), nx = C('b68.next'), guard = C('b68.guard');
    const out = prog(f, nx, 16);
    const cur = r.reduce((k, a, i) => (f >= a ? i : k), -1);
    const texts: [string, string, string, string][] = [
      ['White: permission', 'Black: profit', 'белая — с разрешения,', 'чёрная — ради наживы'],
      ['The network trusts', 'what it is told', 'адрес, ARP и DNS', 'легко подделать'],
      ['SYN flood:', 'handshake abandoned', 'рукопожатие брошено', 'на первом шаге'],
      ['Validate', 'every input', 'любой ввод проверяй', ''],
    ];
    const pic = (i: number, x: number, y: number) => {
      if (i === 0) return <><Pic src={L('hat_white')} x={x} y={y - 38} h={60} /><Pic src={L('hat_black')} x={x} y={y + 38} h={60} /></>;
      if (i === 1) return <><Env x={x - 18} y={y - 40} w={110} h={74} c="blue" /><Svg><line x1={x - 60} y1={y - 22} x2={x + 22} y2={y - 22} stroke={COL.red} strokeWidth={6} strokeLinecap="round" /></Svg><Pic src={L('signpost')} x={x + 20} y={y + 94} h={90} bottom /></>;
      if (i === 2) return <><Pic src={L('phone_orange')} x={x} y={y - 28} h={80} /><Hourglass x={x} y={y + 64} t={0.6} s={1.4} /></>;
      return <Pic src={L('sieve')} x={x + 10} y={y} h={70} />;
    };
    return (
      <>
        {out < 1 && RC.map(([x, y], i) => {
          if (f < r[i]) return null;
          const flip = prog(f, r[i], 12);
          const bounce = hop(f, got + 3 * i, 12, 16);
          return (
            <div key={i} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - out, transform: `translateY(${40 * out + bounce}px)`}}>
              <div style={{position: 'absolute', left: x - 270, top: y - 135, width: 540, height: 270, transform: `perspective(900px) rotateY(${90 * (1 - flip)}deg)`, background: '#fff', border: `5px solid ${NAVY}`, borderRadius: 22, boxSizing: 'border-box', boxShadow: i === cur ? `0 0 0 7px ${COL.yellow}, 0 8px 0 rgba(33,41,63,0.10)` : '0 8px 0 rgba(33,41,63,0.10)', fontFamily: FONT}}>
                <div style={{position: 'absolute', left: -16, top: -16, width: 44, height: 44, borderRadius: 22, background: COL.yellow, border: `4px solid ${NAVY}`, textAlign: 'center', lineHeight: '36px', fontWeight: 900, fontSize: 24, color: NAVY}}>{i + 1}</div>
                <div style={{position: 'absolute', left: 190, top: 0, bottom: 0, right: 16, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
                  <div style={{fontSize: 28, fontWeight: 800, color: NAVY, lineHeight: 1.15}}>{texts[i][0]}</div>
                  <div style={{fontSize: 28, fontWeight: 800, color: NAVY, lineHeight: 1.15}}>{texts[i][1]}</div>
                  <div style={{fontSize: 21, fontWeight: 600, color: GR, marginTop: 8, lineHeight: 1.2}}>{texts[i][2]}</div>
                  {texts[i][3] && <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.2}}>{texts[i][3]}</div>}
                </div>
              </div>
              {flip > 0.6 && <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: (flip - 0.6) / 0.4}}>{pic(i, x - 175, y)}</div>}
            </div>
          );
        })}
        {/* lead-out: the hacker and the air */}
        {f >= nx + 6 && (
          <>
            <Pic src={K('hacker')} x={960} y={832} h={340} bottom sc={pop(f, nx + 6)} />
            <Svg>
              <g transform={`translate(960 410) scale(${pop(f, nx + 14)})`}>
                {[0, 1, 2].map((k) => {
                  const pul = ((f - nx) / 30 + k / 3) % 1;
                  const rr = 40 + 34 * k;
                  const og = guard <= f && f < guard + 30 ? pulse(f, guard, 1, 30) : 0;
                  return <path key={k} d={`M ${-rr * 0.8} ${-rr * 0.55} A ${rr} ${rr} 0 0 1 ${rr * 0.8} ${-rr * 0.55}`} stroke={og > 0 ? '#FF9F43' : COL.blue} strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.55 + 0.45 * Math.sin(Math.PI * pul)} style={{filter: glowF('#FF9F43', og)}} />;
                })}
                <circle cx={0} cy={0} r={12} fill={COL.blue} stroke={NAVY} strokeWidth={4} />
              </g>
            </Svg>
          </>
        )}
        <TCs f={f} list={[[s0 + 4, {term: 'Remember', ru: 'запомни главное', small: true}]]} end={nx + 6} />
      </>
    );
  },
  bot: (f) => {
    const r = [C('b67.r1'), C('b67.r2'), C('b67.r3'), C('b67.r4')], got = C('s11.got'), nx = C('b68.next'), guard = C('b68.guard');
    return B({
      pose: ps(f, [[0, 'explain'], [r[0], 'point'], [r[1], 'point'], [r[2], 'point'], [r[3], 'point'], [got, 'idle'], [nx, 'wave'], [guard, 'point']]),
      emo: em(f, [[0, 'neutral'], [got, 'happy']]),
      gaze: gz(f, [[0, RC[0]], [r[1], RC[1]], [r[2], RC[2]], [r[3], RC[3]], [got, STU_EYE()], [nx, [960, 600]], [guard, [960, 430]]]),
    });
  },
  stu: (f) => {
    const got = C('s11.got'), nx = C('b68.next');
    return S({
      pose: ps(f, [[0, 'think'], [got, 'thumb'], [nx, 'idle']]),
      emo: em(f, [[0, 'think'], [got, 'happy'], [nx, 'surprised']]),
      gaze: gz(f, [[0, [960, 550]], [got, BOT_EYE()], [nx, [960, 450]]]),
      jump: hop(f, got, 16, 40),
    });
  },
};

export const LP02: LectureDef = {
  id: 'lp02',
  num: 2,
  title: 'Network Attacks',
  titleRu: 'Сетевые атаки',
  tl: TLJ,
  dir: 'lp02',
  man: {},
  scenes: [link, hats, actors, packets, ping, pizza, handshake, synflood, arp, mitm, dns, injection, overflow, worm, recap],
};
