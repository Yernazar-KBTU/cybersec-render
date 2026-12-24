/* Part 5 of the main video: Linux. 13 scenes, one big physical metaphor each (quality model: lp01). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import SIZES from '../data/img_sizes.json';
import TLJ from '../data/lp05_timeline.json';
import {C, COL, LE, LS, NAVY, at, clamp01, fadeIn, lerp, osc, pop, prog, rnd, scene, soft} from '../lib/anim';
import {BigText, Burst, Check, FONT, HL, HText, NoSign, StampX} from '../lib/ui';
import {Ic, Packet, Pic} from '../lib/kit';
import {Emo} from '../lib/Char';
import {B, BOT_EYE, LectureDef, S, STU_EYE, SceneDef} from '../scenes/common';

/* ------------------------------------------------------------------ small helpers */
type P2 = [number, number];
const SZ = SIZES as unknown as Record<string, [number, number]>;
const GR = '#66728C';
const MONO = 'Menlo, "DejaVu Sans Mono", "Liberation Mono", monospace';
const PINK = '#FF9DBB';
const STEEL = '#AEB8CC';
const ar = (src: string) => (SZ[src] ? SZ[src][0] / SZ[src][1] : 1);
const wOf = (src: string, h: number) => h * ar(src);
const L = (n: string) => 'lp05/' + n;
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
const shake = (f: number, a: number, d = 14, amp = 10) => (f >= a && f < a + d ? Math.sin((f - a) * 2.3) * amp * (1 - (f - a) / d) : 0);
/** a drop: falls at most h px and bounces (offset, 0 when landed) */
const fall = (f: number, a: number, h = 110) => -h * (1 - pop(f, a, 210, 12));
/** rise from the floor line: offset down that goes to 0 */
const rise = (f: number, a: number, h = 70) => h * (1 - soft(f, a, 120));
type Geo = {x: number; by: number; h: number; w: number; l: number; r: number; t: number; X: (fx: number) => number; Y: (fy: number) => number};
/** placed picture: centre x, bottom by, height h; X(0..1) / Y(0..1) = points inside the picture */
const geo = (src: string, x: number, by: number, h: number): Geo => {
  const w = wOf(src, h), l = x - w / 2, t = by - h;
  return {x, by, h, w, l, r: l + w, t, X: (fx) => l + fx * w, Y: (fy) => t + fy * h};
};

const Svg: React.FC<{op?: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({op = 1, children, style}) =>
  op <= 0 ? null : <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: Math.min(1, op), ...style}}>{children}</svg>;
/** full-stage group: transform around (ox, oy) */
const Grp: React.FC<{sc?: number; op?: number; ox?: number; oy?: number; rot?: number; dx?: number; dy?: number; filter?: string; children?: React.ReactNode}> = ({sc = 1, op = 1, ox = 960, oy = 540, rot = 0, dx = 0, dy = 0, filter, children}) =>
  op <= 0.001 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: Math.min(1, op), transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${sc})`, transformOrigin: `${ox}px ${oy}px`, filter}}>{children}</div>
  );
/** stage clip box x 380..1560, y 225..850: camera moves never reach the characters or the term card */
const Clip: React.FC<{children?: React.ReactNode; y0?: number}> = ({children, y0 = 225}) => (
  <div style={{position: 'absolute', left: 380, top: y0, width: 1180, height: 850 - y0 + 2, overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: -380, top: -y0, width: 1920, height: 1080}}>{children}</div>
  </div>
);

/** label chip centred at (x, y): EN bold over a small RU line */
function Chip({f, a, out, x, y, en, ru, en2, check, g = 0, gc = COL.yellow, w, size = 28, bg = '#fff', mono, col = NAVY, sc = 1}: {f: number; a: number; out?: number; x: number; y: number; en: string; ru?: string; en2?: string; check?: number; g?: number; gc?: string; w?: number; size?: number; bg?: string; mono?: boolean; col?: string; sc?: number}) {
  if (f < a) return null;
  const p = pop(f, a, 180, 13);
  const op = out !== undefined ? outF(f, out) : 1;
  if (op <= 0) return null;
  const ck = check !== undefined && f >= check ? pop(f, check, 220, 12) : 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p * sc * (1 + 0.07 * g)})`, opacity: op * clamp01(p * 2), fontFamily: FONT, whiteSpace: 'nowrap'}}>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, width: w, boxSizing: 'border-box', background: bg, border: `3px solid ${NAVY}`, borderRadius: 16, padding: '4px 18px 6px', boxShadow: `0 0 0 ${7 * g}px ${gc}99, 0 5px 0 rgba(33,41,63,0.10)`}}>
        {ck > 0 && (
          <svg width={34 * Math.min(1, ck)} height={34} viewBox="0 0 34 34" style={{flex: 'none', overflow: 'visible'}}>
            <circle cx={17} cy={17} r={15} fill={COL.green} stroke={NAVY} strokeWidth={3} />
            <path d="M9 17.5 L15 23 L25 11" stroke="#fff" strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
        <div style={{textAlign: 'center'}}>
          <div style={{fontSize: size, fontWeight: 800, color: col, lineHeight: 1.1, fontFamily: mono ? MONO : FONT}}>{en}</div>
          {en2 && <div style={{fontSize: size, fontWeight: 800, color: col, lineHeight: 1.1, fontFamily: mono ? MONO : FONT}}>{en2}</div>}
          {ru && <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.15, fontFamily: FONT}}>{ru}</div>}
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
type TCd = {a: number; term: string; def?: string; ru?: string; hl?: string[]; small?: boolean; out?: number};
/** term cards that replace each other: the old one is gone before the next one comes */
const TCs: React.FC<{f: number; cards: TCd[]}> = ({f, cards}) => (
  <>{cards.map((c, i) => <TC key={i} f={f} a={c.a} out={c.out ?? (i + 1 < cards.length ? cards[i + 1].a - 8 : undefined)} term={c.term} def={c.def} ru={c.ru} hl={c.hl} small={c.small} />)}</>
);

/** big side title (pair scenes): EN coloured, RU small under it */
function Title2({f, a, x, y, en, ru, col, g = 0, size = 44}: {f: number; a: number; x: number; y: number; en: string; ru: string; col: string; g?: number; size?: number}) {
  if (f < a) return null;
  const p = pop(f, a, 170, 12);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p * (1 + 0.05 * g)})`, textAlign: 'center', fontFamily: FONT, whiteSpace: 'nowrap'}}>
      <div style={{fontSize: size, fontWeight: 900, color: col, WebkitTextStroke: `2px ${NAVY}`, paintOrder: 'stroke fill', lineHeight: 1.1}}>{en}</div>
      <div style={{fontSize: 23, fontWeight: 600, color: GR, lineHeight: 1.2}}>{ru}</div>
    </div>
  );
}
/** dashed vertical divider that draws top -> bottom */
const Divider: React.FC<{f: number; a: number; x?: number; y0?: number; y1?: number; op?: number}> = ({f, a, x = 960, y0 = 290, y1 = 842, op = 1}) =>
  f < a ? null : (
    <Svg op={fadeIn(f, a, 10) * op}>
      <line x1={x} y1={y0} x2={x} y2={lerp(y0, y1, prog(f, a, 16))} stroke={NAVY} strokeOpacity={0.35} strokeWidth={5} strokeDasharray="14 12" />
    </Svg>
  );

/** speech bubble box centred at (x, y) with a tail to (tx, ty) */
function SBub({f, a, out, x, y, w, h, lines, ru, tx, ty, size = 28, bg = '#fff', col = NAVY, mono}: {f: number; a: number; out?: number; x: number; y: number; w: number; h: number; lines: string[]; ru?: string; tx?: number; ty?: number; size?: number; bg?: string; col?: string; mono?: boolean}) {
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
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: op, transform: `scale(${p})`, transformOrigin: `${tx ?? x}px ${ty ?? y}px`}}>
      {tail && <Svg>{tail}</Svg>}
      <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', background: bg, border: `4px solid ${NAVY}`, borderRadius: 26, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, textAlign: 'center', boxShadow: '0 6px 0 rgba(33,41,63,0.10)'}}>
        {lines.map((t, i) => <div key={i} style={{fontSize: size, fontWeight: 800, color: col, lineHeight: 1.12, whiteSpace: 'nowrap', fontFamily: mono ? MONO : FONT}}>{t}</div>)}
        {ru && <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.2, marginTop: 3, whiteSpace: 'nowrap'}}>{ru}</div>}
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

/** desktop monitor: screen w×h centred at (x, y), stand below */
function Mon({x, y, w, h, scr = '#CFE3FF', op = 1, sc = 1, stand = 18, children}: {x: number; y: number; w: number; h: number; scr?: string; op?: number; sc?: number; stand?: number; children?: React.ReactNode}) {
  if (op <= 0 || sc <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h + stand + 12, opacity: op, transform: `scale(${sc})`, transformOrigin: '50% 100%'}}>
      <div style={{position: 'absolute', left: w / 2 - w * 0.08, top: h - 6, width: w * 0.16, height: stand + 8, background: '#9AA6C2', border: `4px solid ${NAVY}`, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: w / 2 - w * 0.22, top: h + stand - 2, width: w * 0.44, height: 14, background: '#9AA6C2', border: `4px solid ${NAVY}`, borderRadius: 7, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, background: '#3B4766', border: `5px solid ${NAVY}`, borderRadius: 12, boxSizing: 'border-box', boxShadow: '0 6px 0 rgba(33,41,63,0.12)'}}>
        <div style={{position: 'absolute', left: 5, top: 5, right: 5, bottom: 5, background: scr, borderRadius: 6, overflow: 'hidden'}}>{children}</div>
        <div style={{position: 'absolute', left: 11, top: 10, width: '28%', height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.5)'}} />
      </div>
    </div>
  );
}
/** laptop: screen w×h centred at (x, y), keyboard base below */
function Laptop({x, y, w, h, scr = '#CFE3FF', op = 1, sc = 1, children}: {x: number; y: number; w: number; h: number; scr?: string; op?: number; sc?: number; children?: React.ReactNode}) {
  if (op <= 0 || sc <= 0.001) return null;
  const bw = w * 1.18;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h + 18, opacity: op, transform: `scale(${sc})`, transformOrigin: '50% 100%'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, background: '#3B4766', border: `5px solid ${NAVY}`, borderRadius: 10, boxSizing: 'border-box'}}>
        <div style={{position: 'absolute', left: 4, top: 4, right: 4, bottom: 4, background: scr, borderRadius: 5, overflow: 'hidden'}}>{children}</div>
      </div>
      <div style={{position: 'absolute', left: (w - bw) / 2, top: h - 3, width: bw, height: 16, background: '#C3CCDD', border: `4px solid ${NAVY}`, borderRadius: '4px 4px 9px 9px', boxSizing: 'border-box'}} />
    </div>
  );
}
/** small document sheet; ln = number of highlighted lines, donut = order mark */
function Doc({x, y, w = 60, h = 76, op = 1, sc = 1, rot = 0, bg = '#fff', donut = false, ln = 0, glow = 0}: {x: number; y: number; w?: number; h?: number; op?: number; sc?: number; rot?: number; bg?: string; donut?: boolean; ln?: number; glow?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  const c = Math.round(w * 0.24);
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: x - w / 2, top: y - h / 2, overflow: 'visible', opacity: op, transform: `rotate(${rot}deg) scale(${sc})`, filter: glowF(COL.yellow, glow)}}>
      <path d={`M3 3 H${w - c} L${w - 3} ${c} V${h - 3} H3 Z`} fill={bg} stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
      <path d={`M${w - c} 3 V${c} H${w - 3}`} fill="#DDE3EE" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
      {[0.42, 0.58, 0.74].map((t, i) => <rect key={i} x={w * 0.17} y={h * t} width={w * (i % 2 ? 0.5 : 0.64)} height={Math.max(3, h * 0.07)} rx={2} fill={i < ln ? COL.yellow : '#C2CCDC'} />)}
      {donut && <circle cx={w * 0.34} cy={h * 0.24} r={w * 0.12} fill="none" stroke={PINK} strokeWidth={Math.max(3, w * 0.09)} />}
    </svg>
  );
}
/** file card for the conveyor: 0 = order (pink, donut), 1 = photo, 2 = price list */
function FileCard({x, y, kind, op = 1, sc = 1, rot = 0}: {x: number; y: number; kind: number; op?: number; sc?: number; rot?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  const bg = kind === 0 ? '#FFD3E2' : '#DDE3EE';
  return (
    <svg width={56} height={42} viewBox="0 0 56 42" style={{position: 'absolute', left: x - 28, top: y - 21, overflow: 'visible', opacity: op, transform: `rotate(${rot}deg) scale(${sc})`}}>
      <rect x={2} y={2} width={52} height={38} rx={6} fill={bg} stroke={NAVY} strokeWidth={3.5} />
      {kind === 0 && <circle cx={18} cy={21} r={8} fill="none" stroke="#F0609A" strokeWidth={5} />}
      {kind === 1 && <path d="M9 32 L19 18 L26 26 L31 21 L41 32 Z" fill="#8FA0C4" stroke={NAVY} strokeWidth={2.5} strokeLinejoin="round" />}
      {kind === 2 && <path d="M10 14 H26 L33 21 L26 28 H10 Z" fill="#C9D2E3" stroke={NAVY} strokeWidth={2.5} strokeLinejoin="round" />}
      {kind !== 1 && <rect x={kind === 0 ? 31 : 37} y={14} width={kind === 0 ? 16 : 10} height={4} rx={2} fill="#8B93A7" />}
      {kind !== 1 && <rect x={kind === 0 ? 31 : 37} y={24} width={kind === 0 ? 12 : 8} height={4} rx={2} fill="#8B93A7" />}
    </svg>
  );
}
/** cog wheel */
const Gear: React.FC<{x: number; y: number; r: number; rot?: number; col?: string; op?: number; sc?: number; n?: number; filter?: string}> = ({x, y, r, rot = 0, col = COL.yellow, op = 1, sc = 1, n = 8, filter}) =>
  op <= 0 || sc <= 0.001 ? null : (
    <svg width={r * 2.8} height={r * 2.8} viewBox={`${-r * 1.4} ${-r * 1.4} ${r * 2.8} ${r * 2.8}`} style={{position: 'absolute', left: x - r * 1.4, top: y - r * 1.4, overflow: 'visible', opacity: Math.min(1, op), transform: `scale(${sc})`, filter}}>
      <g transform={`rotate(${rot})`}>
        {Array.from({length: n}, (_, i) => <rect key={i} x={-r * 0.21} y={-r * 1.3} width={r * 0.42} height={r * 0.52} rx={r * 0.08} fill={col} stroke={NAVY} strokeWidth={3.5} transform={`rotate(${(360 / n) * i})`} />)}
        <circle r={r} fill={col} stroke={NAVY} strokeWidth={4} />
        <circle r={r * 0.36} fill="#fff" stroke={NAVY} strokeWidth={3.5} />
      </g>
    </svg>
  );
/** open-end wrench, pivot at its head */
const Wrench: React.FC<{x: number; y: number; rot?: number; op?: number; s?: number}> = ({x, y, rot = 0, op = 1, s = 1}) =>
  op <= 0 ? null : (
    <svg width={120} height={140} viewBox="-60 -60 120 140" style={{position: 'absolute', left: x - 60, top: y - 60, overflow: 'visible', opacity: op, transform: `rotate(${rot}deg) scale(${s})`, transformOrigin: '60px 60px'}}>
      <path d="M -8 -8 L -8 66 Q -8 76 0 76 Q 8 76 8 66 L 8 -8 Z" fill={STEEL} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -9 -38 L -9 -22 L 9 -22 L 9 -38 A 22 22 0 1 1 -9 -38 Z" transform="translate(0 18)" fill={STEEL} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
    </svg>
  );
/** small toy brick (flying) */
const MiniBrick: React.FC<{x: number; y: number; col: string; rot?: number; s?: number}> = ({x, y, col, rot = 0, s = 1}) => (
  <svg width={40} height={30} viewBox="-20 -15 40 30" style={{position: 'absolute', left: x - 20, top: y - 15, overflow: 'visible', transform: `rotate(${rot}deg) scale(${s})`}}>
    <rect x={-10} y={-13} width={7} height={6} rx={2} fill={col} stroke={NAVY} strokeWidth={2.5} />
    <rect x={3} y={-13} width={7} height={6} rx={2} fill={col} stroke={NAVY} strokeWidth={2.5} />
    <rect x={-16} y={-8} width={32} height={18} rx={3} fill={col} stroke={NAVY} strokeWidth={3} />
  </svg>
);
/** tiny monitor for network maps (svg, inside <Svg>) */
const Node: React.FC<{x: number; y: number; col?: string; scr?: string; s?: number}> = ({x, y, col = '#3B4766', scr = '#BFE0FF', s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-6} y={14} width={12} height={10} fill="#9AA6C2" stroke={NAVY} strokeWidth={3} />
    <rect x={-16} y={22} width={32} height={7} rx={3} fill="#9AA6C2" stroke={NAVY} strokeWidth={3} />
    <rect x={-24} y={-18} width={48} height={34} rx={6} fill={col} stroke={NAVY} strokeWidth={3.5} />
    <rect x={-19} y={-13} width={38} height={24} rx={3} fill={scr} />
  </g>
);
/** mono tag in a dark terminal strip: chars in fixed cells so the underlines match the letters */
function MonoRow({x, y, text, size = 28, cell = 17.4, cols}: {x: number; y: number; text: string; size?: number; cell?: number; cols?: (i: number) => string | undefined}) {
  return (
    <div style={{position: 'absolute', left: x, top: y - size * 0.62, height: size * 1.25, whiteSpace: 'nowrap', fontFamily: MONO, fontSize: size, fontWeight: 700, lineHeight: `${size * 1.25}px`}}>
      {text.split('').map((ch, i) => <span key={i} style={{display: 'inline-block', width: cell, textAlign: 'center', color: cols?.(i) ?? '#F3F6FB'}}>{ch === ' ' ? ' ' : ch}</span>)}
    </div>
  );
}
/** soft glowing dot (a lamp that blinks) */
const Halo: React.FC<{x: number; y: number; r?: number; col?: string; op?: number}> = ({x, y, r = 13, col = '140,255,150', op = 1}) =>
  op <= 0.01 ? null : <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r, background: `radial-gradient(circle, rgba(${col},0.95) 0%, rgba(${col},0.55) 35%, rgba(${col},0) 72%)`, opacity: op}} />;

/* ------------------------------------------------------------------ server with numbered doors (server, config, harden, malware) */
type DoorSt = {open: number; plate?: string; inside?: 'baker' | 'postman' | 'web'; lock?: number; glow?: number; plateG?: number; plateS?: number; light?: number; crack?: number; rattle?: number};
const DOOR_Y: [number, number][] = [[0.249, 0.395], [0.476, 0.619], [0.713, 0.86]];
/** the server cabinet with three doorways; doors[i].open 0..1 swings the leaf to the left */
function DoorServer({f, g, doors, op = 1, plates = 0, lights = 1}: {f: number; g: Geo; doors: DoorSt[]; op?: number; plates?: number; lights?: number}) {
  if (op <= 0) return null;
  const dx0 = g.X(0.38), dx1 = g.X(0.62), dw = dx1 - dx0;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: op}}>
      <Pic src={L('server_doors')} x={g.x} y={g.by} h={g.h} bottom />
      {lights > 0 && [0.315, 0.439, 0.566, 0.691].map((fx, i) => <Halo key={i} x={g.X(fx)} y={g.Y(0.14)} r={g.w * 0.05} op={lights * (0.35 + 0.65 * (((f + i * 7) % 26) < 15 ? 1 : 0.2))} />)}
      {doors.map((d, i) => {
        const y0 = g.Y(DOOR_Y[i][0]), y1 = g.Y(DOOR_Y[i][1]), dh = y1 - y0;
        const ins = d.inside;
        const lightA = (d.light ?? 0);
        return (
          <React.Fragment key={i}>
            {lightA > 0 && <div style={{position: 'absolute', left: dx0 + 3, top: y0 + 3, width: dw - 6, height: dh - 4, borderRadius: `${dw / 2}px ${dw / 2}px 3px 3px`, background: 'radial-gradient(circle at 50% 70%, #FFF4C2 0%, #FFD36B 60%, #F5B342 100%)', opacity: lightA}} />}
            {ins && d.open > 0.05 && ins !== 'web' && <Pic src={L(ins)} x={(dx0 + dx1) / 2 + (ins === 'baker' ? 2 : 0)} y={y1 - 1} h={dh * 0.92} bottom op={clamp01(d.open * 2)} />}
            {i === 2 && (d.crack ?? 0) > 0 && (
              <Svg op={d.crack}>
                {/* cobweb in the dusty doorway */}
                {[0, 1, 2, 3, 4].map((k) => {
                  const ang = (Math.PI * (k + 0.5)) / 5;
                  return <line key={k} x1={dx0 + 6} y1={y0 + 8} x2={dx0 + 6 + Math.cos(ang - 0.15) * dw * 0.8} y2={y0 + 8 + Math.sin(ang - 0.15) * dh * 0.8} stroke="#E8ECF5" strokeWidth={2} />;
                })}
                {[0.3, 0.55, 0.8].map((k, j) => <path key={j} d={`M ${dx0 + 6 + dw * 0.8 * k} ${y0 + 8} Q ${dx0 + 6 + dw * 0.45 * k} ${y0 + 8 + dh * 0.45 * k} ${dx0 + 6} ${y0 + 8 + dh * 0.8 * k}`} fill="none" stroke="#E8ECF5" strokeWidth={2} />)}
                {[0, 1, 2, 3].map((k) => <circle key={'d' + k} cx={dx0 + dw * (0.3 + 0.15 * k)} cy={y1 - 6 - (k % 2) * 4} r={2.5} fill="#B7A68A" />)}
              </Svg>
            )}
            {/* door leaf on a left hinge */}
            {d.open < 0.97 && (
              <div style={{position: 'absolute', left: dx0, top: y0, width: dw, height: dh, transformOrigin: '0% 50%', transform: `perspective(300px) rotateY(${-78 * d.open}deg) translateX(${shake(f, d.rattle ?? -99, 16, 4)}px)`, boxSizing: 'border-box', border: `3px solid ${NAVY}`, borderRadius: `${dw / 2}px ${dw / 2}px 3px 3px`, background: 'linear-gradient(180deg, #A7B3CC 0%, #8693B0 100%)', overflow: 'hidden'}}>
                <div style={{position: 'absolute', left: '50%', top: '18%', width: 3, height: '70%', background: 'rgba(33,41,63,0.25)'}} />
                <div style={{position: 'absolute', right: 7, top: '55%', width: 8, height: 8, borderRadius: 4, background: COL.yellow, border: `2px solid ${NAVY}`}} />
              </div>
            )}
            {(d.lock ?? 0) > 0 && <Pic src={PO('l10_8')} x={(dx0 + dx1) / 2} y={(y0 + y1) / 2 + 6} h={dh * 0.62} sc={pop(f, d.lock ?? 0, 230, 11)} />}
            {d.plate && plates > 0 && (
              <div style={{position: 'absolute', left: g.X(0.86), top: (y0 + y1) / 2, transform: `translate(-50%,-50%) scale(${plates * (d.plateS ?? 1)})`, background: NAVY, color: '#fff', border: '3px solid #fff', borderRadius: 9, padding: '1px 7px', fontFamily: FONT, fontWeight: 900, fontSize: Math.max(24, g.h * 0.058), lineHeight: 1.1, boxShadow: (d.plateG ?? 0) > 0.02 ? `0 0 0 ${6 * (d.plateG ?? 0)}px ${COL.yellow}` : 'none'}}>{d.plate}</div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

/* =================================================================== 1 LINUX: what Linux is */
const S1 = geo(PO('l14_1'), 1150, 850, 360);
const S1LED: P2[] = [0.236, 0.434, 0.629, 0.826].map((fy) => [S1.X(0.171), S1.Y(fy)] as P2);
const DEV: P2[] = [[520, 420], [520, 600], [520, 768]];
const DEV0: P2[] = [[592, 420], [566, 600], [585, 768]];
const DEV1: P2[] = [[995, 585], [995, 668], [995, 752]];
const GT: P2[] = [[500, 318], [720, 300], [940, 318]];
const BUILD: {src: string; x: number; h: number; col: string}[] = [
  {src: L('toy_house'), x: 560, h: 230, col: COL.coral},
  {src: L('toy_tower'), x: 960, h: 290, col: COL.yellow},
  {src: L('toy_kit'), x: 1360, h: 190, col: COL.purple},
];
const BRICK_COLS = [COL.coral, COL.yellow, COL.teal, COL.green, COL.purple];
const linux: SceneDef = {
  id: 'linux',
  tint: ['#EEF4FF', '#D6E4FA'],
  Stage: ({f}) => {
    const ol = C('b01.olga'), sh = C('b01.shop'), gs = C('s01.guess'), no = C('b02.no'), net = C('b02.net'), code = C('b03.code'), free = C('b03.free'), core = C('b04.core'), sets = C('b04.sets'), dis = C('b04.distro'), e4 = LE('b04');
    const p1 = outF(f, net, 10);
    const srvY = fall(f, sh + 10);
    const srvOp = f < sh + 10 ? 0 : (f < code ? 1 : lerp(1, 0.4, prog(f, code, 12))) * outF(f, core, 12);
    // penguin brick: above the server, then flies to the centre of the floor and clones
    const pt = prog(f, core + 6, 26);
    const bigK = pt * (1 - prog(f, sets, 14));
    const px = lerp(1150, 960, pt), py = lerp(410, 790, pt) - 70 * Math.sin(Math.PI * pt) - 44 * bigK;
    const pOp = f < code ? 1 : f < core ? lerp(1, 0.4, prog(f, code, 12)) : lerp(0.4, 1, prog(f, core, 10));
    const pSc = pop(f, sh + 20) * (1 + 0.85 * bigK);
    const cl = 400 * prog(f, sets, 16);
    const pg = pulse(f, dis, 2, 18);
    // phase 3: glass box (open source)
    const cubeOp = vis(f, code + 8, core, 12);
    const cubeY = 850 + fall(f, code + 8);
    const lid = prog(f, code + 26, 12);
    const gRise = soft(f, free);
    const gCol = f < free + 30 ? '#B8C2D6' : COL.yellow;
    const split = f >= free + 46;
    const ph3 = outF(f, core, 12);
    const rain: React.ReactNode[] = [];
    if (f >= sets + 8 && f < sets + 60)
      for (let k = 0; k < 3; k++)
        for (let i = 0; i < 5; i++) {
          const s0 = sets + 10 + i * 5 + k * 2, t = (f - s0) / 16;
          if (t < 0 || t > 1) continue;
          const tx = [560, 960, 1360][k] + (i - 2) * 16;
          const [bx, by] = arcPt(t, 960, 350, tx, 705, k === 1 ? 10 : 60);
          rain.push(<MiniBrick key={k * 10 + i} x={bx} y={by} col={BRICK_COLS[(i + k) % 5]} rot={t * 220 * (k === 0 ? -1 : 1)} />);
        }
    return (
      <>
        <TCs f={f} cards={[
          {a: no + 6, term: 'Linux', def: 'A fast, reliable and small open-source operating system, designed to be used on networks.', ru: 'быстрая, надёжная, лёгкая система для работы в сети', hl: ['open-source', 'on networks']},
          {a: code, term: 'Open source', def: 'Anyone can get the source code, modify it and redistribute it.', ru: 'код открыт: бери, меняй, раздавай', hl: ['source code', 'modify', 'redistribute']},
          {a: core, term: 'Distribution', def: 'The Linux kernel plus customized tools and software packages, built by different organizations.', ru: 'ядро Linux + свои программы = своя сборка', hl: ['kernel', 'customized tools'], out: e4 - 14},
        ]} />
        {/* ---- phase 1: Olga safe, the shop runs on a Linux server */}
        <Grp op={p1}>
          <Pic src={K('olga')} x={478} y={850} h={240} bottom sc={pop(f, ol)} />
          <Check f={f} at={ol + 10} x={478} y={553} size={66} />
          <Pic src={K('shop')} x={748} y={850} h={250} bottom sc={pop(f, sh)} />
          {f >= sh + 22 && (
            <Svg op={fadeIn(f, sh + 22, 8)}>
              <line x1={878} y1={742} x2={985} y2={742} stroke="#8FA0C4" strokeWidth={5} strokeDasharray="12 10" strokeDashoffset={-f * 1.2} />
            </Svg>
          )}
          {f >= sh + 26 && [0, 1].map((j) => {
            const q = (((f - sh - 26) / 36 + j * 0.5) % 1 + 1) % 1;
            return <Packet key={j} x={j ? lerp(975, 890, q) : lerp(890, 975, q)} y={j ? 766 : 718} s={0.62} op={Math.min(1, q * 5, (1 - q) * 5)} />;
          })}
        </Grp>
        {/* the student's guess: a hacker, crossed out */}
        {f >= gs && (
          <Grp op={vis(f, gs, no + 14, 10)}>
            <Pic src={K('hacker')} x={1450 + osc(f, 1.4, 4)} y={850} h={230} bottom rot={osc(f, 1.4, 2)} />
          </Grp>
        )}
        <BigText f={f} at={gs + 8} x={1450} y={562} text="?" size={70} color={COL.coral} out={no + 14} />
        <StampX f={f} at={no} x={1450} y={735} size={170} out={no + 16} />
        {/* the server: drops in, lamps blink (faster when the network is busy) */}
        {srvOp > 0 && (
          <div style={{position: 'absolute', left: 0, top: srvY, width: 1920, height: 1080, opacity: srvOp}}>
            <Pic src={PO('l14_1')} x={1150} y={850} h={360} bottom />
            {S1LED.map(([x, y], i) => {
              const per = f >= net && f < code ? 8 : 24;
              return <Halo key={i} x={x} y={y} r={14} op={((f + i * 5) % per) < per / 2 ? 1 : 0.2} />;
            })}
          </div>
        )}
        {/* ---- phase 2: many devices talk to it over the network */}
        {f >= net + 10 && f < code + 10 && (
          <>
            <Svg op={vis(f, net + 10, code, 8)}>
              {DEV0.map(([x, y], i) => <line key={i} x1={x} y1={y} x2={DEV1[i][0]} y2={DEV1[i][1]} stroke="#8FA0C4" strokeWidth={5} strokeDasharray="12 10" strokeDashoffset={-f * 2} />)}
            </Svg>
            {DEV0.map(([x, y], i) => [0, 1].map((j) => {
              if (f < net + 18) return null;
              const q = (((f - net) / 26 + i * 0.31 + j * 0.5) % 1 + 1) % 1;
              const fw = (i + j) % 2 === 0;
              const t = fw ? q : 1 - q;
              return <Packet key={i * 2 + j} x={lerp(x, DEV1[i][0] - 14, t)} y={lerp(y, DEV1[i][1], t) - 2} s={0.55} op={vis(f, net + 18, code, 8) * Math.min(1, q * 6, (1 - q) * 6)} />;
            }))}
            <Laptop x={DEV[0][0]} y={DEV[0][1]} w={120} h={76} sc={pop(f, net + 10)} op={outF(f, code, 8)} />
            <Ic n="phone" x={DEV[1][0]} y={DEV[1][1]} s={92} sc={pop(f, net + 16)} op={outF(f, code, 8)} />
            <Mon x={DEV[2][0]} y={DEV[2][1] - 14} w={110} h={72} stand={14} sc={pop(f, net + 22)} op={outF(f, code, 8)} />
          </>
        )}
        {/* ---- phase 3: open source = a glass box anyone may open */}
        {cubeOp > 0 && (
          <Grp op={cubeOp}>
            <Pic src={PO('l12_4')} x={720} y={cubeY} h={300} bottom />
            <div style={{position: 'absolute', left: 564, top: cubeY - 306, width: 312, height: 18, background: 'linear-gradient(180deg, #F2FAFF, #A9DDF5)', border: `3px solid ${NAVY}`, borderRadius: 6, transformOrigin: '50% 100%', transform: `translate(${-70 * lid}px, ${-46 * lid}px) rotate(${-10 * lid}deg)`, opacity: 1 - lid, boxSizing: 'border-box'}} />
          </Grp>
        )}
        {f >= free && !split && <Gear x={720} y={lerp(650, 470, gRise)} r={30} rot={f * 3} col={gCol} op={ph3} />}
        {f >= free + 12 && f < free + 46 && (
          <Wrench x={792} y={444} rot={-35 + 24 * Math.sin(clamp01((f - free - 14) / 28) * Math.PI * 2)} op={vis(f, free + 12, free + 40, 6)} />
        )}
        <Burst f={f} at={free + 30} x={720} y={470} r={54} color={COL.yellow} n={8} />
        {split && ph3 > 0 && GT.map(([gx, gy], k) => {
          const t = prog(f, free + 46 + 3 * k, 18);
          const [x, y] = arcPt(t, 720, 470, gx, gy - 4, 40);
          return <Gear key={k} x={x} y={y} r={lerp(30, 17, t)} rot={f * 3 + k * 20} col={COL.yellow} op={ph3} />;
        })}
        {GT.map(([gx, gy], k) => <Laptop key={k} x={gx} y={gy} w={120} h={76} sc={pop(f, free + 40 + 4 * k)} op={ph3} />)}
        {GT.map(([gx, gy], k) => <Burst key={k} f={f} at={free + 64 + 3 * k} x={gx} y={gy} r={46} color={COL.yellow} n={7} />)}
        {split && ph3 > 0 && GT.map(([gx, gy], k) => (f >= free + 64 + 3 * k ? <Gear key={k} x={gx} y={gy - 4} r={17} rot={f * 3 + k * 20} col={COL.yellow} op={ph3} /> : null))}
        {/* ---- phase 4: one penguin brick (the kernel), many construction sets */}
        {f >= sets && (
          <Pic src={L('brick_heap')} x={960} y={340} h={100} sc={pop(f, sets) * (1 - prog(f, sets + 14, 36))} />
        )}
        {rain}
        <Chip f={f} a={core + 34} out={sets - 6} x={1262} y={790} en="Linux kernel" ru="ядро системы" />
        {BUILD.map((b, k) => {
          const a0 = sets + 18 + 8 * k;
          const rv = f < a0 ? 0 : Math.ceil(clamp01((f - a0) / 20) * 4) / 4;
          if (rv <= 0) return null;
          return <Pic key={k} src={b.src} x={b.x} y={736 + hop(f, dis + 4 * k, 14, 12)} h={b.h} bottom style={{clipPath: `inset(${(1 - rv) * 100}% -20px 0 -20px)`, filter: glowF(b.col, pulse(f, dis + 4 * k, 2, 16))}} />;
        })}
        {f >= sh + 20 && (f < sets ? [0] : [-1, 0, 1]).map((s) => (
          <Pic key={s} src={L('penguin_brick')} x={px + s * cl} y={py} h={110} sc={pSc} op={pOp} style={{filter: glowF(COL.blue, pg)}} />
        ))}
      </>
    );
  },
  bot: (f) => {
    const ol = C('b01.olga'), sh = C('b01.shop'), gs = C('s01.guess'), no = C('b02.no'), net = C('b02.net'), code = C('b03.code'), free = C('b03.free'), core = C('b04.core'), sets = C('b04.sets'), dis = C('b04.distro');
    return B({
      pose: ps(f, [[0, 'explain'], [sh, 'point'], [gs, 'idle'], [no, 'explain'], [net + 6, 'point'], [code, 'explain'], [code + 14, 'point'], [free, 'cheer'], [core, 'explain'], [sets, 'point'], [dis, 'explain']]),
      emo: em(f, [[0, 'neutral'], [no, 'happy'], [net, 'neutral'], [free, 'happy'], [core, 'neutral'], [dis, 'happy']]),
      gaze: gz(f, [[0, [478, 700]], [ol + 30, [748, 700]], [sh + 12, [1150, 620]], [gs, STU_EYE()], [no, [1450, 700]], [net, [520, 600]], [code, [720, 680]], [free, [720, 470]], [core, [960, 790]], [sets, [960, 600]], [dis, [960, 790]]]),
    });
  },
  stu: (f) => {
    const sh = C('b01.shop'), gs = C('s01.guess'), no = C('b02.no'), net = C('b02.net'), code = C('b03.code'), core = C('b04.core'), sets = C('b04.sets'), dis = C('b04.distro');
    return S({
      pose: ps(f, [[0, 'idle'], [gs - 4, 'hand'], [no + 12, 'idle'], [code, 'think'], [dis, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [gs, 'think'], [no, 'surprised'], [net, 'neutral'], [code, 'think'], [dis, 'happy']]),
      gaze: gz(f, [[0, [722, 700]], [sh + 12, [1150, 620]], [gs, [1450, 700]], [no, BOT_EYE()], [net, [800, 600]], [code, [720, 650]], [core, [960, 790]], [sets, [960, 600]]]),
      jump: hop(f, dis, 16, 30) + hop(f, no, 10, 14),
    });
  },
};

/* =================================================================== 2 DISTROS: the watchtower and the burglar kit */
const TW = geo(L('toy_tower'), 560, 850, 380); // drawn mirrored: the lamp is on the right
const LAMP: P2 = [TW.X(0.70), TW.Y(0.32)];
const NODES2: P2[] = [[766, 562], [878, 512], [794, 704], [896, 764]];
const EDGES2: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 3], [0, 3]];
const KIT = geo(L('toy_kit'), 1132, 850, 250);
const WALL = {x0: 1335, x1: 1535, y0: 520, y1: 850};
const HOLE: P2 = [1434, 652];
const CRACK: P2[] = [[1430, 560], [1442, 590], [1426, 620], [1446, 652], [1430, 690], [1444, 724]];
const distros: SceneDef = {
  id: 'distros',
  tint: ['#F1F6EC', '#DCEBCF'],
  Stage: ({f}) => {
    const st = scene('distros').startF, on = C('b05.onion'), ka = C('b06.kali'), pt = C('b06.pt'), sm = C('s02.sum'), ys = C('b07.yes');
    const t0 = Math.max(on + 4, st + 66); // the part title card is gone by then
    const twY = rise(f, on, 80), twOp = fadeIn(f, on, 10);
    // searchlight: sweeps, then locks on the strange packet
    const bad = on + 46, lock = prog(f, on + 52, 18);
    const sw = Math.sin(((f - on) / 75) * Math.PI * 2);
    const tgt: P2 = [lerp(lerp(820, 880, 0.5 + 0.5 * sw), NODES2[3][0], lock), lerp(640 + 135 * sw, NODES2[3][1], lock)];
    const dx = tgt[0] - LAMP[0], dy = tgt[1] - LAMP[1], dl = Math.hypot(dx, dy) || 1;
    const nx = -dy / dl, ny = dx / dl;
    const far: P2 = [LAMP[0] + dx * 1.12, LAMP[1] + dy * 1.12];
    const beamOp = vis(f, on + 12, 1e9, 10) * twOp;
    const caught = f >= on + 70;
    // burglar kit: crowbar taps the wall three times, a hole opens
    const kitY = rise(f, ka, 80), kitOp = fadeIn(f, ka, 10);
    const wallS = pop(f, ka + 8, 170, 14);
    const taps = [ka + 30, ka + 44, ka + 58];
    const tapK = taps.reduce((m, a) => Math.max(m, f >= a - 7 && f < a + 7 ? 1 - Math.abs(f - a) / 7 : 0), 0);
    const crowUp = prog(f, ka + 16, 12);
    const crowTh = f < ka + 16 ? 0 : lerp(0, 27, crowUp) + 7.5 * tapK;
    const wsh = taps.reduce((m, a) => m + shake(f, a, 10, 4), 0) + shake(f, pt, 12, 6);
    const crackP = prog(f, pt, 12);
    const holeS = pop(f, pt + 10, 200, 12);
    const crowBase: P2 = [1252, 742];
    const crowTip: P2 = [crowBase[0] + 150 * Math.sin((crowTh * Math.PI) / 180), crowBase[1] - 150 * Math.cos((crowTh * Math.PI) / 180)];
    const tb = hop(f, ys, 16, 26);
    return (
      <>
        <TCs f={f} cards={[
          {a: t0, term: 'Security Onion', def: 'A Linux distribution with tools for network security monitoring.', ru: 'сборка, чтобы следить за сетью', hl: ['network security monitoring']},
          {a: pt, term: 'Penetration testing', def: 'Looking for vulnerabilities by attacking a network or computer. Kali Linux groups these tools.', ru: 'поиск дыр через атаку', hl: ['by attacking', 'Kali Linux']},
        ]} />
        <Divider f={f} a={st + 4} />
        <Title2 f={f} a={t0} x={670} y={302} en="Security Onion" ru="сторож: следит за сетью" col={COL.blue} g={pulse(f, sm, 1, 18)} />
        <Title2 f={f} a={ka} x={1250} y={302} en="Kali Linux" ru="взломщик: ищет дыры атакой" col={COL.coral} g={pulse(f, sm + 8, 1, 18)} />
        {/* ---- left: network map + watchtower with a searchlight */}
        {f >= on + 6 && (
          <Svg op={fadeIn(f, on + 6, 10)}>
            {EDGES2.map(([a, b], k) => <line key={k} x1={NODES2[a][0]} y1={NODES2[a][1]} x2={NODES2[b][0]} y2={NODES2[b][1]} stroke="#9AA6C2" strokeWidth={5} />)}
            {NODES2.map(([x, y], k) => <Node key={k} x={x} y={y} s={1.25} scr={k === 3 && caught && (f - on) % 12 < 7 ? '#FF8A8A' : '#BFE0FF'} />)}
          </Svg>
        )}
        {f >= on + 10 && EDGES2.map(([a, b], k) => {
          const q = (((f - on) / 34 + k * 0.29) % 1 + 1) % 1;
          return <div key={k} style={{position: 'absolute', left: lerp(NODES2[a][0], NODES2[b][0], q) - 6, top: lerp(NODES2[a][1], NODES2[b][1], q) - 6, width: 12, height: 12, borderRadius: 6, background: COL.teal, border: `2px solid ${NAVY}`, opacity: fadeIn(f, on + 10, 8)}} />;
        })}
        {f >= bad && !caught && <Packet x={NODES2[3][0] + 34} y={NODES2[3][1] - 34} bad s={0.8} op={fadeIn(f, bad, 6)} />}
        {caught && <Packet x={NODES2[3][0] + 34 + shake(f, on + 70, 20, 5)} y={NODES2[3][1] - 34} bad s={0.8 + 0.15 * pulse(f, on + 70, 3, 10)} />}
        <Burst f={f} at={on + 70} x={NODES2[3][0]} y={NODES2[3][1]} r={50} color={COL.red} n={8} />
        {beamOp > 0 && (
          <Svg op={beamOp}>
            <defs>
              <linearGradient id="beam5" gradientUnits="userSpaceOnUse" x1={LAMP[0]} y1={LAMP[1]} x2={far[0]} y2={far[1]}>
                <stop offset="0" stopColor="#FFE680" stopOpacity={0.75} />
                <stop offset="1" stopColor="#FFE680" stopOpacity={0.12} />
              </linearGradient>
            </defs>
            <polygon points={`${LAMP[0] + nx * 9},${LAMP[1] + ny * 9} ${far[0] + nx * 62},${far[1] + ny * 62} ${far[0] - nx * 62},${far[1] - ny * 62} ${LAMP[0] - nx * 9},${LAMP[1] - ny * 9}`} fill="url(#beam5)" />
            <ellipse cx={tgt[0]} cy={tgt[1]} rx={46} ry={30} fill="#FFF3B0" opacity={0.35} />
          </Svg>
        )}
        <Pic src={L('toy_tower')} x={TW.x} y={850 + twY + tb} h={380} bottom flip op={twOp} />
        {beamOp > 0 && <Halo x={LAMP[0]} y={LAMP[1] + twY + tb} r={24} col="255,236,140" op={beamOp} />}
        {/* ---- right: burglar kit, crowbar knocks on the wall until it finds a hole */}
        {f >= ka + 16 && (
          <Svg op={kitOp}>
            <g transform={`translate(${crowBase[0]} ${crowBase[1] + kitY}) rotate(${crowTh})`}>
              <path d="M 0 10 L 0 -138 Q 0 -156 -18 -154" fill="none" stroke={NAVY} strokeWidth={17} strokeLinecap="round" />
              <path d="M 0 10 L 0 -138 Q 0 -156 -18 -154" fill="none" stroke={COL.red} strokeWidth={10} strokeLinecap="round" />
            </g>
          </Svg>
        )}
        <Pic src={L('toy_kit')} x={KIT.x} y={850 + kitY + tb} h={250} bottom op={kitOp} />
        {f >= ka + 8 && (
          <div style={{position: 'absolute', left: wsh, top: 0, width: 1920, height: 1080, transformOrigin: `1435px 850px`, transform: `scale(1, ${wallS})`}}>
            <Svg>
              <rect x={WALL.x0} y={WALL.y0} width={WALL.x1 - WALL.x0} height={WALL.y1 - WALL.y0} rx={6} fill="#D9774F" stroke={NAVY} strokeWidth={5} />
              {Array.from({length: 10}, (_, r) => {
                const y = WALL.y0 + r * 33;
                return (
                  <g key={r}>
                    {r > 0 && <line x1={WALL.x0} y1={y} x2={WALL.x1} y2={y} stroke="#9C4A2C" strokeWidth={3} />}
                    {[0, 1, 2, 3].map((c) => {
                      const x = WALL.x0 + (r % 2 ? 33 : 0) + c * 66;
                      return x > WALL.x0 + 4 && x < WALL.x1 - 4 ? <line key={c} x1={x} y1={y} x2={x} y2={y + 33} stroke="#9C4A2C" strokeWidth={3} /> : null;
                    })}
                  </g>
                );
              })}
              {crackP > 0 && <polyline points={CRACK.slice(0, 1 + Math.ceil(crackP * (CRACK.length - 1))).map((p) => p.join(',')).join(' ')} fill="none" stroke={NAVY} strokeWidth={5} strokeLinejoin="round" />}
              {holeS > 0.01 && <path transform={`translate(${HOLE[0]} ${HOLE[1]}) scale(${holeS})`} d="M -34 -6 L -20 -30 L 4 -26 L 26 -34 L 36 -4 L 24 22 L 2 32 L -24 24 Z" fill="#2B2F45" stroke={NAVY} strokeWidth={5} strokeLinejoin="round" />}
            </Svg>
          </div>
        )}
        {f >= pt + 16 && (
          <Svg>
            <g transform={`translate(${HOLE[0] + 4} ${HOLE[1] - 36}) scale(${pop(f, pt + 16, 220, 11)})`}>
              <line x1={0} y1={0} x2={0} y2={-62} stroke={NAVY} strokeWidth={6} strokeLinecap="round" />
              <path d="M 2 -62 L 44 -50 L 2 -36 Z" fill={COL.yellow} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" transform={`skewY(${osc(f, 0.8, 6)})`} />
            </g>
          </Svg>
        )}
        <Burst f={f} at={pt + 10} x={HOLE[0]} y={HOLE[1]} r={70} color={COL.yellow} n={9} />
        <Check f={f} at={ys} x={960} y={430} size={84} />
        {crowTip[0] < 0 && null}
      </>
    );
  },
  bot: (f) => {
    const on = C('b05.onion'), ka = C('b06.kali'), pt = C('b06.pt'), s2 = LS('s02'), ys = C('b07.yes');
    return B({
      pose: ps(f, [[0, 'explain'], [on + 4, 'point'], [ka, 'explain'], [ka + 8, 'point'], [pt, 'explain'], [s2, 'idle'], [ys, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [on + 70, 'surprised'], [on + 90, 'neutral'], [ka, 'surprised'], [pt, 'neutral'], [ys, 'happy']]),
      gaze: gz(f, [[0, [560, 600]], [on + 50, [880, 700]], [ka, [1132, 700]], [pt, [1434, 650]], [s2, STU_EYE()]]),
    });
  },
  stu: (f) => {
    const on = C('b05.onion'), ka = C('b06.kali'), pt = C('b06.pt'), sm = C('s02.sum'), ys = C('b07.yes');
    return S({
      pose: ps(f, [[0, 'idle'], [on + 20, 'think'], [ka, 'idle'], [sm - 4, 'hand'], [ys, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [on, 'think'], [ka, 'surprised'], [pt + 20, 'think'], [ys, 'happy']]),
      gaze: gz(f, [[0, [560, 620]], [on + 50, [880, 700]], [ka, [1250, 700]], [sm, BOT_EYE()]]),
      jump: hop(f, ys, 16, 40) + hop(f, ka + 4, 10, 12),
    });
  },
};

/* =================================================================== 3 SHELL: talking to Linux in text */
const SCR = {x0: 780, y0: 285, x1: 1380, y1: 615};
const PROMPT = 'max@shop:~$ ';
function typed(f: number, a: number, s: string, per = 3) {
  if (f < a) return '';
  return s.slice(0, Math.min(s.length, Math.floor((f - a) / per) + 1));
}
const shell: SceneDef = {
  id: 'shell',
  tint: ['#EEF0F6', '#D5DAE8'],
  Stage: ({f}) => {
    const st = scene('shell').startF, ty = C('b08.type'), rp = C('b08.reply'), sl = C('b08.shell'), tl = C('b09.tool'), lsC = C('b09.ls'), mn = C('b09.man');
    const open = soft(f, st + 4);
    const c1 = typed(f, ty + 6, 'ls', 4);
    const out1 = f >= rp;
    const p3 = f >= rp + 10;
    const c3 = typed(f, mn + 2, 'man ls', 3);
    const out3 = f >= mn + 24;
    const flash = f >= rp && f < rp + 8 ? 1 - (f - rp) / 8 : 0;
    const l2g = Math.max(pulse(f, lsC, 2, 12), f >= tl + 6 && f < tl + 70 ? 0.35 + 0.35 * Math.sin((f - tl) / 4) : 0);
    const typing = (f >= ty && f < ty + 18) || (f >= mn && f < mn + 22);
    const blink = Math.floor(f / 15) % 2 === 0;
    const curLine = out3 ? -1 : p3 ? 2 : out1 ? -1 : 0;
    const curX = SCR.x0 + 22 + 17.4 * (PROMPT.length + (curLine === 0 ? c1.length : c3.length));
    const curY = [362, 0, 466][Math.max(0, curLine)];
    const mOn = f >= tl;
    const plateFlip = f >= mn ? Math.abs(Math.cos(clamp01((f - mn) / 10) * Math.PI)) : 1;
    const plate = f >= mn + 5 ? 'man' : 'ls';
    const bookT = prog(f, mn + 6, 16);
    const bookX = lerp(1310, 1395, bookT), bookY = lerp(612, 692, bookT) - 40 * Math.sin(Math.PI * bookT);
    const cableK = mOn ? (((f - tl) % 14) / 14) : -1;
    return (
      <>
        <TCs f={f} cards={[
          {a: sl, term: 'Shell (CLI)', def: 'The user talks to the operating system by typing commands; a terminal window gives access to it.', ru: 'командная строка: пишешь команду — система отвечает', hl: ['typing commands', 'terminal window']},
          {a: mn, term: 'man', def: 'Shows the manual of a command, e.g. man ls.', ru: 'инструкция к команде', hl: ['manual']},
        ]} />
        <Pic src={K('max')} x={522} y={850 + (typing ? -Math.abs(Math.sin(f / 2.2)) * 4 : 0)} h={300} bottom op={fadeIn(f, st + 2, 10)} />
        {/* desk, keyboard, monitor stand */}
        <Svg op={fadeIn(f, st + 2, 10)}>
          <rect x={646} y={798} width={14} height={52} fill="#A86F40" stroke={NAVY} strokeWidth={4} />
          <rect x={1186} y={798} width={14} height={52} fill="#A86F40" stroke={NAVY} strokeWidth={4} />
          <rect x={630} y={784} width={586} height={18} rx={5} fill="#C98B55" stroke={NAVY} strokeWidth={4} />
          <rect x={1062} y={610} width={36} height={160} fill="#9AA6C2" stroke={NAVY} strokeWidth={4} />
          <rect x={1000} y={766} width={160} height={18} rx={6} fill="#9AA6C2" stroke={NAVY} strokeWidth={4} />
          <rect x={660} y={748} width={170} height={36} rx={7} fill="#E4E9F2" stroke={NAVY} strokeWidth={4} />
          {Array.from({length: 16}, (_, i) => {
            const r = Math.floor(i / 8), c = i % 8;
            const down = typing && Math.floor(f / 3 + i * 7) % 9 === 0;
            return <rect key={i} x={670 + c * 19.5} y={755 + r * 13 + (down ? 2 : 0)} width={15} height={9} rx={2} fill={down ? COL.yellow : '#fff'} stroke={NAVY} strokeWidth={2} />;
          })}
        </Svg>
        {/* the terminal on the monitor */}
        <div style={{position: 'absolute', left: SCR.x0, top: SCR.y0, width: SCR.x1 - SCR.x0, height: SCR.y1 - SCR.y0, transform: `scale(${0.9 + 0.1 * open})`, opacity: clamp01(open * 1.5), transformOrigin: '50% 100%', background: '#1D2333', border: `6px solid ${NAVY}`, borderRadius: 16, boxSizing: 'border-box', overflow: 'hidden', boxShadow: `0 0 0 ${8 * pulse(f, sl, 1, 20)}px ${COL.yellow}, 0 8px 0 rgba(33,41,63,0.14)`}}>
          <div style={{height: 40, background: '#39425C', display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px', borderBottom: `3px solid ${NAVY}`}}>
            {['#FF736E', '#FFC940', '#73C75C'].map((c, i) => <div key={i} style={{width: 13, height: 13, borderRadius: 7, background: c, border: `2px solid ${NAVY}`}} />)}
            <div style={{marginLeft: 12, fontFamily: FONT, fontWeight: 800, fontSize: 26, color: '#fff'}}>Terminal</div>
            <div style={{marginLeft: 10, fontFamily: FONT, fontWeight: 600, fontSize: 20, color: '#B9C2D8'}}>окно командной строки</div>
          </div>
          {flash > 0 && <div style={{position: 'absolute', left: 0, top: 96, width: '100%', height: 50, background: '#fff', opacity: flash * 0.5}} />}
        </div>
        {open > 0.5 && (
          <>
            <MonoRow x={SCR.x0 + 22} y={362} text={PROMPT + c1} cols={(i) => (i < PROMPT.length ? '#7CE38B' : undefined)} />
            {out1 && <div style={{position: 'absolute', left: SCR.x0 + 16, top: 384, width: 556, height: 40, borderRadius: 8, background: `rgba(255,201,64,${0.28 * l2g})`}} />}
            {out1 && <MonoRow x={SCR.x0 + 22} y={406} text="orders.txt  prices.txt  photos" cols={() => '#E8EDF7'} />}
            {p3 && <MonoRow x={SCR.x0 + 22} y={466} text={PROMPT + c3} cols={(i) => (i < PROMPT.length ? '#7CE38B' : undefined)} />}
            {out3 && <MonoRow x={SCR.x0 + 22} y={510} text="LS(1)  list directory contents" cols={() => '#FFE08A'} />}
            {curLine >= 0 && blink && <div style={{position: 'absolute', left: curX + 2, top: curY - 16, width: 14, height: 30, background: '#E8EDF7'}} />}
          </>
        )}
        {/* one small machine = one command */}
        {mOn && (
          <>
            <Svg op={fadeIn(f, tl, 8)}>
              <line x1={1388} y1={420} x2={1416} y2={420} stroke={NAVY} strokeWidth={8} strokeLinecap="round" />
              {cableK >= 0 && f < tl + 70 && <circle cx={lerp(1416, 1390, cableK)} cy={420} r={6} fill={COL.yellow} stroke={NAVY} strokeWidth={2} />}
            </Svg>
            <div style={{position: 'absolute', left: 1478, top: 420, transform: `translate(-50%,-50%) scale(${pop(f, tl)})`, width: 124, height: 130, background: '#DCE3F0', border: `4px solid ${NAVY}`, borderRadius: 18, boxSizing: 'border-box', boxShadow: '0 6px 0 rgba(33,41,63,0.12)'}}>
              <div style={{position: 'absolute', left: 15, bottom: 10, width: 80, height: 42, background: NAVY, borderRadius: 8, color: '#fff', fontFamily: MONO, fontWeight: 800, fontSize: 32, textAlign: 'center', lineHeight: '42px', transform: `scaleY(${plateFlip})`}}>{plate}</div>
            </div>
            <Gear x={1478} y={390} r={22} rot={f * 6} col={COL.yellow} sc={pop(f, tl)} />
          </>
        )}
        {/* man: the manual pops out of the terminal */}
        {f >= mn + 6 && <Pic src={PO('l14_4')} x={bookX} y={bookY} h={120} sc={1} style={{transform: `scaleX(${lerp(0.3, 1, prog(f, mn + 18, 10))})`}} />}
        <Chip f={f} a={mn + 22} x={1395} y={815} en="man = manual" ru="инструкция к команде" size={26} />
      </>
    );
  },
  bot: (f) => {
    const ty = C('b08.type'), sl = C('b08.shell'), tl = C('b09.tool'), mn = C('b09.man');
    return B({
      pose: ps(f, [[0, 'idle'], [ty, 'explain'], [sl, 'point'], [tl, 'explain'], [mn, 'point']]),
      emo: em(f, [[0, 'neutral'], [mn, 'happy']]),
      gaze: gz(f, [[0, [522, 640]], [ty + 20, [1080, 420]], [tl, [1480, 420]], [mn + 10, [1395, 700]]]),
    });
  },
  stu: (f) => {
    const ty = C('b08.type'), sl = C('b08.shell'), tl = C('b09.tool'), mn = C('b09.man');
    return S({
      pose: ps(f, [[0, 'idle'], [sl, 'think'], [tl + 10, 'idle'], [mn + 12, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [sl, 'think'], [tl, 'surprised'], [mn, 'happy']]),
      gaze: gz(f, [[0, [1080, 420]], [tl, [1480, 420]], [mn + 10, [1395, 700]]]),
      jump: hop(f, tl, 10, 14) + hop(f, ty, 1, 0),
    });
  },
};

/* =================================================================== 4 PIPE: the conveyor */
const HX = 556; // dough hopper above machine A
const MA = geo(L('machine_out'), 610, 850, 236);
const MB = geo(L('machine_sieve'), 1240, 850, 240);
const CHUTE: P2 = [MA.X(0.93), MA.Y(0.70)];
const FUN: P2 = [MB.X(0.22), MB.Y(0.06)];
const OUTB: P2 = [MB.X(0.90), MB.Y(0.68)];
const TOPB: P2 = [MB.X(0.66), MB.Y(0.30)];
const BELT0: P2 = [814, 806], BELT1: P2 = [1128, 604];
const BELT_LEN = Math.hypot(BELT1[0] - BELT0[0], BELT1[1] - BELT0[1]);
const BELT_ANG = (Math.atan2(BELT1[1] - BELT0[1], BELT1[0] - BELT0[0]) * 180) / Math.PI;
const BASK = {x0: 1410, x1: 1548, y0: 772, y1: 850};
const KINDS = [0, 1, 2, 0, 1, 0, 2, 1];
/** where an item is, t frames after it left machine A (null = inside B) */
const flowPos = (t: number): P2 | null => {
  if (t < 0) return null;
  if (t < 9) return arcPt(t / 9, CHUTE[0], CHUTE[1] - 4, BELT0[0] + 10, BELT0[1] - 26, 18);
  if (t < 49) {
    const q = (t - 9) / 40;
    return [lerp(BELT0[0] + 10, BELT1[0] - 4, q), lerp(BELT0[1] - 26, BELT1[1] - 26, q)];
  }
  if (t < 59) {
    const q = (t - 49) / 10;
    return [lerp(BELT1[0] - 4, FUN[0], q), lerp(BELT1[1] - 26, FUN[1] + 22, q * q)];
  }
  return null;
};
const pipe: SceneDef = {
  id: 'pipe',
  tint: ['#FFF7E6', '#FCE6BC'],
  Stage: ({f}) => {
    const st = scene('pipe').startF, bl = C('b10.belt'), pa = C('b10.pass'), pp = C('b11.pipe'), fl = C('b11.flow'), al = C('b12.all'), gr = C('b12.grep'), wow = C('s03.wow');
    const zoom = prog(f, bl, 20);
    const camS = lerp(1.1, 1, zoom);
    const rest = zoom;
    const hopOp = fadeIn(f, st + 3, 10) * outF(f, pp - 14, 10);
    const run = f >= bl;
    const beltFlash = f >= pp && f < pp + 12 ? 1 - (f - pp) / 12 : 0;
    const chainG = pulse(f, wow, 1, 22);
    const bShake = f >= gr && f < gr + 50 ? Math.sin((f - gr) * 1.9) * 3 : 0;
    const items: React.ReactNode[] = [];
    // dough balls, then (from 'flow') file cards
    if (f >= pa)
      for (let s = pa, i = 0; s < Math.min(f + 1, al - 10); s += 10, i++) {
        const p = flowPos(f - s);
        if (!p) continue;
        const m = s >= fl ? 1 : s + 60 < fl ? 0 : prog(f, fl, 10);
        if (m < 1) items.push(<Svg key={'b' + i} op={1 - m}><circle cx={p[0]} cy={p[1] + 4} r={18} fill="#F3D7A6" stroke={NAVY} strokeWidth={4} /><circle cx={p[0] - 6} cy={p[1] - 2} r={5} fill="#fff" opacity={0.6} /></Svg>);
        if (m > 0) items.push(<FileCard key={'c' + i} x={p[0]} y={p[1]} kind={i % 3} op={m} />);
      }
    // the burst of mixed files and the filter
    let pinkN = 0;
    KINDS.forEach((kind, k) => {
      const s = al + 6 * k;
      if (f < s) return;
      const p = flowPos(f - s);
      if (p) {
        items.push(<FileCard key={'k' + k} x={p[0]} y={p[1]} kind={kind} rot={(f - s) * 2 * (k % 2 ? 1 : -1) * (f - s < 9 ? 1 : 0)} />);
        return;
      }
      const ex = Math.max(s + 60, gr + 6 * k);
      if (f < ex) return;
      const t = prog(f, ex, 14);
      if (kind === 0) {
        const j = pinkN++;
        const [x, y] = arcPt(t, OUTB[0], OUTB[1], 1478 + (j - 1) * 4, 826 - j * 12, 46);
        items.push(<FileCard key={'k' + k} x={x} y={y + hop(f, wow, 14, 16)} kind={0} rot={lerp(-20, (j - 1) * 6, t)} />);
      } else if (t < 1) {
        items.push(<FileCard key={'k' + k} x={TOPB[0] + 30 * t} y={TOPB[1] - 80 * t} kind={kind} op={1 - t * t} rot={t * 60} />);
      }
      if (kind !== 0) items.push(<Burst key={'p' + k} f={f} at={ex + 13} x={TOPB[0] + 30} y={TOPB[1] - 82} r={34} color="#9AA6C2" n={6} />);
    });
    // donuts made from the dough (first part)
    const donutT = [pa + 70, pa + 100, pa + 130];
    const DPOS: P2[] = [[1458, 824], [1500, 826], [1479, 800]];
    const steamOn = f >= pa + 58 && f < fl;
    return (
      <>
        <TC f={f} a={pp} term="Pipe ( | )" def="Chains commands: the output of one command becomes the input of the next." ru="результат одной команды идёт в следующую" hl={['output of one', 'input of the next']} />
        <Clip>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${camS})`, transformOrigin: '610px 730px'}}>
            {/* dough hopper: a glass funnel feeds the first machine */}
            {hopOp > 0 && (
              <Svg op={hopOp}>
                <rect x={HX - 20} y={408} width={40} height={198} rx={6} fill="rgba(214,232,255,0.85)" stroke={NAVY} strokeWidth={5} />
                <rect x={HX - 32} y={594} width={64} height={20} rx={6} fill="#9AA6C2" stroke={NAVY} strokeWidth={5} />
                <path d={`M ${HX - 96} 318 L ${HX + 96} 318 L ${HX + 24} 414 L ${HX - 24} 414 Z`} fill="rgba(214,232,255,0.9)" stroke={NAVY} strokeWidth={5} strokeLinejoin="round" />
                <rect x={HX - 108} y={300} width={216} height={22} rx={10} fill="#F4B63F" stroke={NAVY} strokeWidth={5} />
                <path d={`M ${HX - 72} 342 L ${HX - 46} 342 L ${HX - 10} 396`} stroke="#fff" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.8} />
                {Array.from({length: 12}, (_, k) => {
                  const s0 = st + 14 + 20 * k, t = (f - s0) / 36;
                  if (t < 0 || t > 1) return null;
                  const y = lerp(284, 598, 0.5 * t + 0.5 * t * t);
                  const x = HX + 54 * Math.sin(k * 2.3 + 1) * (1 - clamp01((y - 310) / 100));
                  return <circle key={k} cx={x} cy={y} r={17 * (1 - clamp01((t - 0.9) / 0.1))} fill="#F3D7A6" stroke={NAVY} strokeWidth={4} opacity={fadeIn(f, s0, 3)} />;
                })}
              </Svg>
            )}
            {/* belt */}
            {rest > 0 && (
              <Svg op={rest} style={{filter: glowF(COL.yellow, chainG)}}>
                {[0.12, 0.88].map((q, i) => {
                  const x = lerp(BELT0[0], BELT1[0], q), y = lerp(BELT0[1], BELT1[1], q);
                  return <rect key={i} x={x - 7} y={y + 8} width={14} height={850 - y - 8} fill="#9AA6C2" stroke={NAVY} strokeWidth={4} />;
                })}
                <g transform={`translate(${BELT0[0]} ${BELT0[1]}) rotate(${BELT_ANG})`}>
                  <rect x={-6} y={-15} width={BELT_LEN + 12} height={30} rx={15} fill={beltFlash > 0 ? COL.yellow : '#596582'} stroke={NAVY} strokeWidth={5} />
                  <line x1={8} y1={-9} x2={BELT_LEN - 8} y2={-9} stroke="#C9D2E3" strokeWidth={4} strokeDasharray="16 14" strokeDashoffset={run ? -f * 2.4 : 0} />
                  {Array.from({length: 7}, (_, i) => <circle key={i} cx={10 + (i * (BELT_LEN - 20)) / 6} cy={5} r={7} fill="#C9D2E3" stroke={NAVY} strokeWidth={3} />)}
                </g>
              </Svg>
            )}
            <Pic src={L('machine_out')} x={MA.x} y={850} h={236} bottom style={{filter: glowF(COL.yellow, chainG)}} />
            {[0, 1, 2].map((i) => <Halo key={i} x={MA.X(0.17 + i * 0.12)} y={MA.Y(0.74)} r={14} col="255,240,150" op={((f + i * 6) % 18) < 9 ? 0.9 : 0.15} />)}
            {rest > 0 && <Pic src={L('machine_sieve')} x={MB.x + bShake} y={850} h={240} bottom op={rest} style={{filter: glowF(COL.yellow, chainG) ?? (run ? 'brightness(1.04)' : undefined)}} />}
            {rest > 0 && (
              <Svg op={rest}>
                {/* basket */}
                <path d={`M ${BASK.x0} ${BASK.y0} L ${BASK.x1} ${BASK.y0} L ${BASK.x1 - 14} ${BASK.y1} L ${BASK.x0 + 14} ${BASK.y1} Z`} fill="#D9A25F" stroke={NAVY} strokeWidth={5} strokeLinejoin="round" transform={`translate(0 ${hop(f, wow, 14, 16)})`} />
                {[0, 1, 2].map((i) => <line key={i} x1={BASK.x0 + 8 + i * 2} y1={BASK.y0 + 20 + i * 20} x2={BASK.x1 - 8 - i * 2} y2={BASK.y0 + 20 + i * 20} stroke="#A8743A" strokeWidth={3} transform={`translate(0 ${hop(f, wow, 14, 16)})`} />)}
                {steamOn && [0, 1].map((i) => {
                  const q = (((f - pa) / 30 + i * 0.5) % 1 + 1) % 1;
                  return <Puff key={i} x={MB.X(0.72) + 10 * q} y={MB.Y(0.22) - 50 * q} r={8 + 10 * q} op={(1 - q) * 0.9} col="#F7F8FC" />;
                })}
              </Svg>
            )}
            {items}
            {donutT.map((a, i) => {
              if (f < a) return null;
              const t = prog(f, a, 14);
              const [x, y] = arcPt(t, OUTB[0], OUTB[1], DPOS[i][0], DPOS[i][1] - 18, 40);
              return <Pic key={i} src={K('donut')} x={x} y={y} h={46} op={outF(f, fl, 10)} />;
            })}
          </div>
        </Clip>
        {/* the command line: the bar | is the belt */}
        {f >= pp && (
          <div style={{position: 'absolute', left: 960, top: 330, transform: `translate(-50%,-50%) scale(${pop(f, pp)})`, width: 660, height: 96, background: '#1D2333', border: `5px solid ${NAVY}`, borderRadius: 18, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 44, color: '#F3F6FB', whiteSpace: 'pre', boxShadow: '0 6px 0 rgba(33,41,63,0.12)'}}>
            <span style={{color: '#7CE38B'}}>$ </span>
            <span>ls </span>
            <span style={{color: COL.yellow, textShadow: `0 0 ${6 + 14 * (pulse(f, pp + 4, 3, 12) + pulse(f, fl, 2, 12))}px ${COL.yellow}`}}>|</span>
            <span> grep orders</span>
          </div>
        )}
        <Chip f={f} a={pp + 10} x={MA.x} y={552} en="ls" ru="все файлы" mono size={30} />
        <Chip f={f} a={pp + 16} x={1300} y={516} en="grep" ru="только нужное" mono size={30} />
        <Burst f={f} at={wow} x={1478} y={740} r={60} color={COL.yellow} n={9} />
        {st < 0 && null}
      </>
    );
  },
  bot: (f) => {
    const bl = C('b10.belt'), pa = C('b10.pass'), pp = C('b11.pipe'), al = C('b12.all'), gr = C('b12.grep'), s3 = LS('s03'), wow = C('s03.wow');
    return B({
      pose: ps(f, [[0, 'idle'], [bl, 'point'], [pa, 'explain'], [pp, 'point'], [al, 'explain'], [gr, 'point'], [wow, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [gr, 'happy'], [wow, 'happy']]),
      gaze: gz(f, [[0, [610, 700]], [pa, [960, 700]], [pp, [960, 330]], [al, [800, 760]], [gr, [1300, 720]], [s3, STU_EYE()]]),
    });
  },
  stu: (f) => {
    const pa = C('b10.pass'), fl = C('b11.flow'), gr = C('b12.grep'), wow = C('s03.wow');
    return S({
      pose: ps(f, [[0, 'idle'], [fl, 'think'], [gr + 20, 'idle'], [wow, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [fl, 'think'], [gr, 'surprised'], [wow, 'happy']]),
      gaze: gz(f, [[0, [610, 700]], [pa, [960, 700]], [gr, [1300, 720]], [wow, BOT_EYE()]]),
      jump: hop(f, wow, 16, 40),
    });
  },
};

/* ------------------------------------------------------------------ more small drawings */
/** envelope (request = blue, answer = green) */
const Env: React.FC<{x: number; y: number; col?: string; s?: number; op?: number; rot?: number}> = ({x, y, col = COL.blue, s = 1, op = 1, rot = 0}) =>
  op <= 0 ? null : (
    <svg width={50} height={36} viewBox="0 0 50 36" style={{position: 'absolute', left: x - 25, top: y - 18, overflow: 'visible', opacity: Math.min(1, op), transform: `rotate(${rot}deg) scale(${s})`}}>
      <rect x={2} y={2} width={46} height={32} rx={6} fill={col} stroke={NAVY} strokeWidth={3.5} />
      <path d="M4 5 L25 21 L46 5" fill="none" stroke="#fff" strokeWidth={3.5} strokeLinejoin="round" />
    </svg>
  );
/** pencil pointing along angle (deg) */
const Pencil: React.FC<{x: number; y: number; ang?: number; op?: number}> = ({x, y, ang = 0, op = 1}) =>
  op <= 0 ? null : (
    <svg width={60} height={20} viewBox="-30 -10 60 20" style={{position: 'absolute', left: x - 30, top: y - 10, overflow: 'visible', opacity: Math.min(1, op), transform: `rotate(${ang}deg)`}}>
      <rect x={-26} y={-7} width={38} height={14} rx={3} fill={COL.yellow} stroke={NAVY} strokeWidth={3} />
      <rect x={-30} y={-7} width={8} height={14} rx={3} fill={COL.coral} stroke={NAVY} strokeWidth={3} />
      <path d="M 12 -7 L 26 0 L 12 7 Z" fill="#F3D7A6" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
      <path d="M 21 -2.5 L 26 0 L 21 2.5 Z" fill={NAVY} />
    </svg>
  );
/** patch of bricks filling a door (arched top), s = 0..1 grows from the bottom */
const BrickPatch: React.FC<{x: number; y0: number; y1: number; w: number; s?: number; op?: number}> = ({x, y0, y1, w, s = 1, op = 1}) => {
  if (op <= 0 || s <= 0.01) return null;
  const h = y1 - y0, rows = 5;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y0, width: w, height: h, opacity: op, transformOrigin: '50% 100%', transform: `scaleY(${s})`, borderRadius: `${w / 2}px ${w / 2}px 2px 2px`, overflow: 'hidden', border: `3px solid ${NAVY}`, boxSizing: 'border-box', background: '#D9774F'}}>
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
        {Array.from({length: rows}, (_, r) => {
          const y = (r * h) / rows;
          return (
            <g key={r}>
              {r > 0 && <line x1={0} y1={y} x2={w} y2={y} stroke="#9C4A2C" strokeWidth={2.5} />}
              {[0, 1, 2].map((c) => {
                const xx = (r % 2 ? w / 4 : 0) + (c * w) / 2;
                return xx > 3 && xx < w - 3 ? <line key={c} x1={xx} y1={y} x2={xx} y2={y + h / rows} stroke="#9C4A2C" strokeWidth={2.5} /> : null;
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
/** wooden door leaf over a drawn door: opens on a left hinge, warm light behind */
const DoorOpen: React.FC<{x: number; y0: number; y1: number; w: number; open: number; op?: number}> = ({x, y0, y1, w, open, op = 1}) =>
  op <= 0 ? null : (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: op}}>
      <div style={{position: 'absolute', left: x - w / 2, top: y0, width: w, height: y1 - y0, borderRadius: `${w / 2}px ${w / 2}px 2px 2px`, background: 'radial-gradient(circle at 50% 75%, #FFF6CF 0%, #FFD36B 55%, #F2A93B 100%)', border: `3px solid ${NAVY}`, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: x - w / 2, top: y0, width: w, height: y1 - y0, transformOrigin: '0% 50%', transform: `perspective(260px) rotateY(${-80 * open}deg)`, borderRadius: `${w / 2}px ${w / 2}px 2px 2px`, background: 'linear-gradient(90deg, #B86F3A, #9A5A2C)', border: `3px solid ${NAVY}`, boxSizing: 'border-box'}}>
        <div style={{position: 'absolute', right: 9, top: '55%', width: 9, height: 9, borderRadius: 5, background: COL.yellow, border: `2px solid ${NAVY}`}} />
      </div>
    </div>
  );
/** small name plate (mono) */
const Plate: React.FC<{x: number; y: number; t: string; red?: number; sc?: number; op?: number; size?: number}> = ({x, y, t, red = 0, sc = 1, op = 1, size = 22}) =>
  op <= 0 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${sc})`, opacity: Math.min(1, op), background: red > 0.02 ? `rgb(${lerp(255, 242, red)},${lerp(255, 84, red)},${lerp(255, 91, red)})` : '#fff', color: red > 0.5 ? '#fff' : NAVY, border: `3px solid ${NAVY}`, borderRadius: 7, padding: '0 6px', fontFamily: MONO, fontWeight: 800, fontSize: size, lineHeight: 1.3, whiteSpace: 'nowrap'}}>{t}</div>
  );

/* =================================================================== 5 SERVER: who asks and who answers */
const SV = geo(L('server_doors'), 1240, 850, 450);
const SV_D1: P2 = [SV.X(0.5), SV.Y((DOOR_Y[0][0] + DOOR_Y[0][1]) / 2)];
const server: SceneDef = {
  id: 'server',
  tint: ['#EAF7F4', '#CDEBE4'],
  Stage: ({f}) => {
    const st = scene('server').startF, cl = C('b13.client'), sv = C('b13.srv'), svc = C('b14.svc'), pt = C('b14.port'), p80 = C('b14.p80');
    const sy = fall(f, sv - 6);
    const d1 = prog(f, sv + 8, 12), d23 = prog(f, svc, 12);
    const page = f >= sv + 52;
    // request: leaves the browser, waits for a server, then zips into door 80
    let req: React.ReactNode = null;
    if (f >= cl + 8 && f < sv + 27) {
      let p: P2;
      if (f < cl + 30) p = arcPt(prog(f, cl + 8, 22), 768, 470, 942, 452, 30);
      else if (f < sv + 12) p = [942, 452 + osc(f, 1.1, 6)];
      else p = arcPt(prog(f, sv + 12, 14), 942, 452, SV_D1[0], SV_D1[1] + 8, 40);
      req = <Env x={p[0]} y={p[1]} s={1.6} op={Math.min(fadeIn(f, cl + 8, 6), outF(f, sv + 24, 3))} />;
    }
    const wait = f >= cl + 30 && f < sv + 12;
    const rep = f >= sv + 30 && f < sv + 53 ? arcPt(prog(f, sv + 30, 22), SV_D1[0] - 20, SV_D1[1] + 14, 742, 560, -46) : null;
    const req2 = f >= p80 + 4 && f < p80 + 28 ? arcPt(prog(f, p80 + 4, 22), 768, 470, SV_D1[0], SV_D1[1] + 8, 60) : null;
    const plates = f >= svc + 6 ? 1 : 0;
    const big80 = 1 + 0.2 * prog(f, p80, 8);
    return (
      <>
        <TCs f={f} cards={[
          {a: cl, term: 'Client and server', def: 'A client (a web browser) asks; a server provides services to clients across the network.', ru: 'клиент просит, сервер отвечает', hl: ['client', 'server provides services']},
          {a: svc, term: 'Service and port', def: 'A server runs many services; each listens on its own port. Web (HTTP) = port 80.', ru: 'у каждой службы своя дверь-порт; сайт — 80', hl: ['services', 'its own port', 'port 80']},
        ]} />
        {/* the customer's browser on a laptop */}
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '590px 620px', transform: `scale(${pop(f, st + 4)})`}}>
          <Svg>
            <rect x={398} y={608} width={384} height={20} rx={8} fill="#C3CCDD" stroke={NAVY} strokeWidth={4} />
          </Svg>
          <div style={{position: 'absolute', left: 420, top: 390, width: 340, height: 222, background: '#fff', border: `5px solid ${NAVY}`, borderRadius: 18, boxSizing: 'border-box', overflow: 'hidden', boxShadow: page && f < sv + 64 ? `0 0 0 ${8 * (1 - (f - sv - 52) / 12)}px ${COL.green}` : '0 6px 0 rgba(33,41,63,0.10)'}}>
            <div style={{height: 44, background: COL.blue, borderBottom: `4px solid ${NAVY}`, display: 'flex', alignItems: 'center', gap: 7, padding: '0 12px'}}>
              {[0, 1, 2].map((i) => <div key={i} style={{width: 11, height: 11, borderRadius: 6, background: '#fff', border: `2px solid ${NAVY}`}} />)}
              <div style={{marginLeft: 8, flex: 1, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 9, padding: '0 9px', fontFamily: FONT, fontWeight: 700, fontSize: 21, color: NAVY}}>ponchik.shop</div>
            </div>
            {!page && (
              <svg width={330} height={168} style={{position: 'absolute', left: 0, top: 44}}>
                <circle cx={165} cy={84} r={26} fill="none" stroke="#DDE3EE" strokeWidth={8} />
                <path d="M 165 58 A 26 26 0 0 1 191 84" fill="none" stroke={COL.blue} strokeWidth={8} strokeLinecap="round" transform={`rotate(${f * 12} 165 84)`} />
              </svg>
            )}
          </div>
          {page && <Pic src={K('shop')} x={590} y={608} h={150} bottom sc={pop(f, sv + 52)} />}
        </div>
        {wait && <BigText f={f} at={cl + 30} x={942} y={366 + osc(f, 1.1, 6)} text="?" size={60} color={COL.blue} out={sv + 10} />}
        {/* the server with numbered doors */}
        {f >= sv - 6 && (
          <div style={{position: 'absolute', left: 0, top: sy, width: 1920, height: 1080}}>
            <DoorServer f={f} g={SV} plates={plates} doors={[
              {open: d1, plate: '80', inside: 'baker', light: d1, plateS: pop(f, svc + 6) * (f >= p80 ? big80 : 1), plateG: Math.max(pulse(f, pt, 1, 16), f >= p80 ? 1 : 0)},
              {open: d23, plate: '25', inside: 'postman', light: d23 * 0.8, plateS: pop(f, svc + 11), plateG: pulse(f, pt + 5, 1, 16), rattle: svc + 30},
              {open: d23, plate: '21', crack: d23, plateS: pop(f, svc + 16), plateG: pulse(f, pt + 10, 1, 16)},
            ]} />
          </div>
        )}
        {req}
        {rep && <Env x={rep[0]} y={rep[1]} s={1.6} col={COL.green} />}
        {req2 && <Env x={req2[0]} y={req2[1]} s={1.6} op={outF(f, p80 + 25, 3)} />}
        <Burst f={f} at={p80 + 26} x={SV_D1[0]} y={SV_D1[1]} r={44} color={COL.yellow} n={7} />
        <Chip f={f} a={cl + 2} x={590} y={692} en="Client" ru="клиент: просит" />
        <Chip f={f} a={sv + 4} x={SV.x} y={360} en="Server" ru="сервер: отвечает" />
        <Chip f={f} a={p80 + 2} x={930} y={772} en="HTTP = port 80" ru="сайт" g={pulse(f, p80 + 2, 1, 20)} />
      </>
    );
  },
  bot: (f) => {
    const cl = C('b13.client'), sv = C('b13.srv'), svc = C('b14.svc'), p80 = C('b14.p80');
    return B({
      pose: ps(f, [[0, 'explain'], [cl, 'point'], [sv - 4, 'explain'], [sv + 4, 'point'], [svc, 'explain'], [p80, 'point']]),
      emo: em(f, [[0, 'neutral'], [sv + 52, 'happy'], [svc, 'neutral'], [p80, 'happy']]),
      gaze: gz(f, [[0, [590, 500]], [sv, [1240, 600]], [sv + 30, [900, 560]], [sv + 50, [590, 520]], [svc, [1240, 650]], [p80, SV_D1]]),
    });
  },
  stu: (f) => {
    const cl = C('b13.client'), sv = C('b13.srv'), svc = C('b14.svc'), p80 = C('b14.p80');
    return S({
      pose: ps(f, [[0, 'idle'], [sv, 'think'], [sv + 54, 'idle'], [p80 + 6, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [sv, 'think'], [sv + 52, 'happy'], [svc, 'neutral'], [p80, 'happy']]),
      gaze: gz(f, [[0, [590, 500]], [cl + 30, [942, 452]], [sv, [1240, 600]], [sv + 40, [590, 520]], [svc, [1240, 650]]]),
      jump: hop(f, sv + 52, 14, 24),
    });
  },
};

/* =================================================================== 6 CONFIG: everything is a file */
const TR = geo(L('tree'), 840, 850, 500);
const TIPS: P2[] = ([[0.14, 0.06], [0.30, 0.04], [0.68, 0.04], [0.86, 0.065], [0.035, 0.31], [0.963, 0.315], [0.054, 0.46], [0.93, 0.47]] as P2[]).map(([a, b]) => [TR.X(a), TR.Y(b)] as P2);
const HANG_L = [572, 644, 716];
const HANG_R = [976, 1046, 1114];
const BK = geo(L('baker'), 560, 850, 300);
const MS = geo(L('server_doors'), 1430, 850, 230);
const CONF_ROWS: [string, string][] = [['listen 80', 'порт'], ['root /var/www/shop', 'где сайт'], ['allow all', 'кого пускать']];
const config: SceneDef = {
  id: 'config',
  tint: ['#F4F0FB', '#E0D7F3'],
  Stage: ({f}) => {
    const fi = C('b15.file'), dv = C('b15.dev'), tr = C('b15.tree'), cf = C('b16.conf'), cd = C('b16.card'), it = C('b16.items');
    const trY = rise(f, fi, 90), trOp = fadeIn(f, fi, 12);
    const zoom = prog(f, cf, 18);
    const p1 = outF(f, cf + 8, 10);
    const p2 = fadeIn(f, cf + 12, 8);
    const rootG = pulse(f, tr + 10, 2, 16);
    const sweepY = f >= tr + 10 && f < tr + 40 ? lerp(800, 440, (f - tr - 10) / 30) : -1;
    const fly = prog(f, it + 40, 18);
    const cardSc = lerp(1, 0.16, fly);
    const cardX = lerp(1000, BK.X(0.80), fly), cardY = lerp(545, BK.Y(0.40), fly);
    const msA = cf + 26;
    const door80 = prog(f, it + 62, 12);
    return (
      <>
        <TCs f={f} cards={[
          {a: fi, term: 'Everything is a file', def: 'In Linux the memory, disks, the monitor and directories are all treated as files.', ru: 'в Linux всё — файл', hl: ['treated as files']},
          {a: cf, term: 'Configuration file', def: 'Settings that a service reads when it starts: port, where its files are, who may connect.', ru: 'файл настроек: служба читает его при запуске', hl: ['reads when it starts']},
        ]} />
        {/* ---- phase 1: one tree of files from one root "/" (camera dives into one leaf) */}
        {p1 > 0 && (
          <Clip>
            <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: p1, transform: `scale(${lerp(1, 2.2, zoom)})`, transformOrigin: `${TIPS[3][0]}px ${TIPS[3][1]}px`}}>
              <div style={{position: 'absolute', left: 0, top: trY, width: 1920, height: 1080, opacity: trOp}}>
                <Pic src={L('tree')} x={TR.x} y={850} h={500} bottom style={{filter: glowF(COL.yellow, rootG * 0.6)}} />
                {sweepY > 0 && <div style={{position: 'absolute', left: TR.x - 60, top: sweepY - 50, width: 120, height: 100, borderRadius: 60, background: 'radial-gradient(circle, rgba(255,230,120,0.75) 0%, rgba(255,230,120,0) 70%)'}} />}
                <BigText f={f} at={fi + 10} x={TR.x} y={772} text="/" size={110} color={COL.yellow} />
              </div>
              {/* devices become files: they hang on the left arm */}
              {[0, 1, 2].map((i) => {
                const a = dv + 8 * i;
                if (f < a) return null;
                const x = HANG_L[i], y = 668 + fall(f, a, 90) + osc(f, 2.2, 3, i);
                const paper = pop(f, a + 12, 200, 12);
                return (
                  <React.Fragment key={i}>
                    <Svg><line x1={x} y1={606} x2={x} y2={y - 40} stroke={NAVY} strokeWidth={3} /></Svg>
                    <Doc x={x} y={y} w={62} h={76} sc={paper} />
                    {i === 0 && <Ic n="hdd" x={x} y={y + 6} s={48} />}
                    {i === 1 && <Ic n="chip" x={x} y={y + 6} s={48} />}
                    {i === 2 && <Mon x={x} y={y + 2} w={40} h={28} stand={5} />}
                  </React.Fragment>
                );
              })}
              {/* storage plugged on the right arm (mounted) */}
              {[0, 1, 2].map((i) => {
                const a = tr + 14 + 6 * i;
                if (f < a) return null;
                const x = HANG_R[i], y = 672 + fall(f, a, 80) + osc(f, 2.4, 3, i + 1);
                return (
                  <React.Fragment key={i}>
                    <Svg><path d={`M ${x} 612 Q ${x + 10} ${(612 + y) / 2} ${x} ${y - 26}`} fill="none" stroke={NAVY} strokeWidth={4} /></Svg>
                    {i === 0 && <Ic n="hdd" x={x} y={y} s={52} />}
                    {i === 1 && (
                      <Svg><circle cx={x} cy={y} r={24} fill="#DDE3EE" stroke={NAVY} strokeWidth={4} /><circle cx={x} cy={y} r={7} fill="#fff" stroke={NAVY} strokeWidth={3} /><path d={`M ${x - 16} ${y - 8} A 18 18 0 0 1 ${x - 4} ${y - 17}`} stroke={COL.teal} strokeWidth={4} fill="none" /></Svg>
                    )}
                    {i === 2 && <Ic n="cloud" x={x} y={y} s={56} />}
                    <Burst f={f} at={a + 8} x={x} y={612} r={22} color={COL.yellow} n={6} />
                  </React.Fragment>
                );
              })}
              {/* every leaf is a file */}
              {TIPS.map(([x, y], i) => (f >= tr + 3 * i ? <Doc key={i} x={x} y={y + 2} w={34} h={44} sc={pop(f, tr + 3 * i)} rot={osc(f, 2.6, 4, i)} /> : null))}
            </div>
          </Clip>
        )}
        <Chip f={f} a={tr + 22} out={cf} x={1366} y={340} en="ext2/3/4 · NFS · CDFS" ru="файловые системы" />
        <Chip f={f} a={tr + 32} out={cf} x={1366} y={440} en="mount: disk → folder" ru="подключить диск к папке" />
        <Chip f={f} a={tr + 42} out={cf} x={1366} y={790} en="/ = root of all files" ru="корень: здесь все файлы" />
        {/* ---- phase 2: the leaf is the service's settings card */}
        {p2 > 0 && (
          <>
            {f >= cd && <Pic src={L('baker')} x={BK.x} y={850 + hop(f, cd + 4, 14, 22)} h={300} bottom op={fadeIn(f, cd, 10)} />}
            {f >= msA && (
              <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: `${MS.x}px 850px`, transform: `scale(${pop(f, msA)})`}}>
                <DoorServer f={f} g={MS} plates={1} doors={[{open: door80, plate: '80', inside: 'baker', light: door80}, {open: 0}, {open: 0}]} />
              </div>
            )}
            <div style={{position: 'absolute', left: cardX - 230, top: cardY - 145 + fall(f, cf + 12, 90) * (1 - fly), width: 460, height: 290, opacity: p2 * outF(f, it + 56, 4), transform: `rotate(-2deg) scale(${cardSc})`, background: '#FFF8E6', border: `4px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', boxShadow: '0 8px 0 rgba(33,41,63,0.12)', fontFamily: MONO}}>
              <div style={{position: 'absolute', left: 26, top: 22, fontSize: 30, fontWeight: 800, color: NAVY}}>shop.conf</div>
              <div style={{position: 'absolute', left: 22, top: 68, width: 412, height: 3, background: '#E3D7BC'}} />
              {CONF_ROWS.map(([cmd, ru], i) => {
                const mk = prog(f, it + 12 * i, 10);
                return (
                  <div key={i} style={{position: 'absolute', left: 18, top: 92 + i * 64, width: 420, height: 50}}>
                    <div style={{position: 'absolute', left: 0, top: 6, width: 300 * mk, height: 38, background: 'rgba(255,201,64,0.55)', borderRadius: 6}} />
                    <div style={{position: 'absolute', left: 10, top: 6, fontSize: 28, fontWeight: 700, color: NAVY, lineHeight: '38px', whiteSpace: 'nowrap'}}>{cmd}</div>
                    <div style={{position: 'absolute', right: 6, top: 6, fontFamily: FONT, fontSize: 20, fontWeight: 600, color: GR, lineHeight: '38px', whiteSpace: 'nowrap'}}>{ru}</div>
                  </div>
                );
              })}
              <div style={{position: 'absolute', left: 214, top: -14, width: 26, height: 26, borderRadius: 13, background: COL.red, border: `3px solid ${NAVY}`, transform: `scale(${pop(f, cf + 26)})`}} />
            </div>
          </>
        )}
        <Burst f={f} at={it + 58} x={BK.X(0.8)} y={BK.Y(0.40)} r={40} color={COL.yellow} n={7} />
      </>
    );
  },
  bot: (f) => {
    const fi = C('b15.file'), dv = C('b15.dev'), tr = C('b15.tree'), cf = C('b16.conf'), it = C('b16.items');
    return B({
      pose: ps(f, [[0, 'idle'], [fi, 'explain'], [dv + 4, 'point'], [tr, 'explain'], [tr + 8, 'point'], [cf, 'explain'], [it, 'point']]),
      emo: em(f, [[0, 'neutral'], [it + 60, 'happy']]),
      gaze: gz(f, [[0, [840, 600]], [dv, [644, 668]], [tr, [840, 772]], [tr + 30, [1360, 450]], [cf, [1000, 545]], [it + 50, [1430, 700]]]),
    });
  },
  stu: (f) => {
    const fi = C('b15.file'), dv = C('b15.dev'), tr = C('b15.tree'), cf = C('b16.conf'), it = C('b16.items');
    return S({
      pose: ps(f, [[0, 'idle'], [fi + 10, 'think'], [tr, 'idle'], [cf, 'think'], [it + 40, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [fi, 'think'], [dv + 6, 'surprised'], [tr, 'neutral'], [cf, 'think'], [it + 40, 'happy']]),
      gaze: gz(f, [[0, [840, 600]], [dv, [644, 668]], [tr + 22, [1366, 440]], [cf, [1000, 545]], [it + 50, [1430, 700]]]),
      jump: hop(f, dv + 8, 12, 18),
    });
  },
};

/* =================================================================== 7 PERMS: who may read, change or run a file */
const FORM = {x0: 590, y0: 280, x1: 1350, y1: 690};
const PBOX = [
  {x0: 670, col: '#4C7DFF', glow: '#4C7DFF', en: 'user', ru: 'хозяин'},
  {x0: 890, col: '#3DB07A', glow: '#3DB07A', en: 'group', ru: 'отдел'},
  {x0: 1110, col: '#8B93A7', glow: '#8B93A7', en: 'other', ru: 'остальные'},
];
const SLOT_W = 62, SLOT_H = 110, SLOT_Y = 430;
const slotX = (b: number, k: number) => PBOX[b].x0 + 6 + k * (SLOT_W + 6);
const FINAL = ['rwx', 'r-x', '---'];
const LSL = '-rwxr-x---  max  shop  orders.txt';
const CELL = 17.4;
const LS_X0 = 970 - (LSL.length * CELL) / 2;
const PM = geo(K('max'), 484, 850, 270);
const perms: SceneDef = {
  id: 'perms',
  tint: ['#FFF3EC', '#F9DCCB'],
  Stage: ({f}) => {
    const q = C('b17.q'), pm = C('b17.perm'), r = C('b18.r'), w = C('b18.w'), x = C('b18.x'), u = C('b19.u'), g = C('b19.g'), o = C('b19.o'), ls = C('b20.ls'), tri = C('b20.tri'), dash = C('b20.dash'), ex = C('b21.ex'), grp = C('b21.gr'), gs = C('s04.guess'), oth = C('b22.other'), dn = C('b22.deny'), rt = C('b23.root'), gd = C('b23.guard');
    const formY = fall(f, q, 100);
    const userAt = [r, w, x];
    const letterAt = (b: number, k: number) => (b === 0 ? userAt[k] : tri + 10 * b);
    const boxG = (b: number) => Math.max(pulse(f, pm + 6 * b, 1, 18) * 0.8, pulse(f, tri + 10 * b, 1, 14), b === 0 ? (f >= ex && f < tri + 300 ? pulse(f, ex, 2, 16) : 0) : 0, b === 1 ? pulse(f, grp, 2, 16) : 0, b === 2 ? pulse(f, oth, 2, 16) : 0);
    const gold = (j: number) => (f >= rt + 4 + 3 * j ? (f < gd ? Math.min(1, (f - rt - 4 - 3 * j) / 6) : outF(f, gd + 6, 14)) : 0);
    const typingLs = f >= ls && f < ls + 44;
    const cmd = typed(f, ls + 4, 'ls -l orders.txt', 2);
    const hk = f >= gs ? prog(f, gs, 10) * (1 - prog(f, dn, 6)) : 0;
    const hx = 1470 - 20 * hk + shake(f, dn, 18, 12) + 26 * prog(f, dn, 8) * 0;
    const crownT = prog(f, rt, 12);
    return (
      <>
        <TCs f={f} cards={[
          {a: pm, term: 'Permissions', def: 'Every file carries its permissions: read (r), write (w), execute (x) — for user, group and other.', ru: 'права на файл: читать, менять, запускать', hl: ['read (r), write (w), execute (x)', 'user, group', 'other']},
          {a: ls, term: 'ls -l', def: 'Shows permissions in user · group · other order; a dash = no right; first «-» = file, «d» = directory.', ru: 'три буквы хозяину, три отделу, три остальным', hl: ['user · group · other', 'a dash = no right']},
          {a: rt, term: 'root', def: 'The superuser: only root can override file permissions. Keep root access tightly controlled.', ru: 'главный администратор; его пароль берегут', hl: ['only root can override', 'tightly controlled']},
        ]} />
        {/* who: owner, his department, everyone else */}
        {f >= u && <Pic src={K('max')} x={PM.x} y={850 + hop(f, ex, 14, 16)} h={270} bottom op={fadeIn(f, u, 10)} style={{filter: glowF(PBOX[0].glow, Math.max(pulse(f, u, 1, 20), pulse(f, ex, 1, 20)))}} />}
        {f >= g && <Pic src={PO('l02_4')} x={995} y={850 + hop(f, grp, 12, 14) + hop(f, grp + 14, 12, 10)} h={140} bottom op={fadeIn(f, g, 10)} style={{filter: glowF(PBOX[1].glow, Math.max(pulse(f, g, 1, 20), pulse(f, grp, 1, 20)))}} />}
        {f >= o && <Pic src={K('hacker')} x={hx} y={850 + osc(f, 1.3, 3)} h={250} bottom rot={-5 * hk} op={fadeIn(f, o, 10)} style={{filter: glowF('#8B93A7', pulse(f, o, 1, 20))}} />}
        <NoSign f={f} at={dn + 2} x={1470} y={528} size={90} />
        {/* root: crown with a padlock */}
        {f >= rt && <Ic n="crown" x={PM.x} y={lerp(470, 556, crownT) + hop(f, rt + 12, 10, 8)} s={80} op={fadeIn(f, rt, 4)} />}
        <Burst f={f} at={rt + 12} x={PM.x} y={556} r={70} color={COL.yellow} n={9} />
        {f >= gd && <Pic src={PO('l10_8')} x={PM.x + 38} y={582} h={50} sc={pop(f, gd, 240, 11)} />}
        {/* the form of the file orders.txt */}
        <div style={{position: 'absolute', left: 0, top: formY, width: 1920, height: 1080, opacity: fadeIn(f, q, 6)}}>
          <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            <path d={`M ${FORM.x0} ${FORM.y0} H ${FORM.x1 - 40} L ${FORM.x1} ${FORM.y0 + 40} V ${FORM.y1} H ${FORM.x0} Z`} fill="#fff" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
            <path d={`M ${FORM.x1 - 40} ${FORM.y0} V ${FORM.y0 + 40} H ${FORM.x1}`} fill="#E7EBF3" stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
            <circle cx={FORM.x0 + 44} cy={FORM.y0 + 33} r={13} fill="none" stroke={PINK} strokeWidth={8} />
            <circle cx={FORM.x0 + 44} cy={FORM.y0 + 33} r={17} fill="none" stroke={NAVY} strokeWidth={2.5} />
            {/* type slot */}
            <rect x={606} y={SLOT_Y} width={52} height={SLOT_H} rx={8} fill="#F3F5FA" stroke={NAVY} strokeWidth={3} strokeDasharray="7 5" />
            {PBOX.map((bx, b) => (
              <g key={b}>
                <rect x={bx.x0} y={SLOT_Y - 8} width={210} height={SLOT_H + 16} rx={12} fill={bx.col} fillOpacity={0.16} stroke={bx.col} strokeWidth={4 + 4 * boxG(b)} />
                {[0, 1, 2].map((k) => <rect key={k} x={slotX(b, k)} y={SLOT_Y} width={SLOT_W} height={SLOT_H} rx={8} fill="#fff" stroke={NAVY} strokeWidth={3} />)}
              </g>
            ))}
          </svg>
          <div style={{position: 'absolute', left: FORM.x0 + 72, top: FORM.y0 + 12, fontFamily: MONO, fontWeight: 800, fontSize: 30, color: NAVY}}>orders.txt</div>
          {PBOX.map((bx, b) => (f >= [u, g, o][b] ? (
            <div key={b} style={{position: 'absolute', left: bx.x0 + 105, top: 374, transform: `translate(-50%,-50%) scale(${pop(f, [u, g, o][b])})`, textAlign: 'center', fontFamily: FONT, whiteSpace: 'nowrap'}}>
              <div style={{fontSize: 28, fontWeight: 900, color: bx.col, lineHeight: 1.05}}>{bx.en}</div>
              <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.15}}>{bx.ru}</div>
            </div>
          ) : null))}
          {/* letters slam into the slots */}
          {PBOX.map((_, b) => [0, 1, 2].map((k) => {
            const a = letterAt(b, k);
            if (f < a) return null;
            const ch = FINAL[b][k];
            const isDash = ch === '-';
            const red = isDash ? Math.max(pulse(f, dash, 2, 10), b === 2 && f >= oth ? 0.35 + 0.35 * Math.sin((f - oth) / 4) : 0, b === 1 && f >= grp ? 0.4 : 0) : 0;
            const gl = !isDash && ((b === 0 && f >= ex && f < rt) || (b === 1 && f >= grp && f < rt)) ? 1 : 0;
            const j = b * 3 + k;
            const gd2 = gold(j);
            const s = lerp(1.6, 1, prog(f, a, 6));
            return (
              <div key={b * 3 + k} style={{position: 'absolute', left: slotX(b, k) + 3, top: SLOT_Y + 3, width: SLOT_W - 6, height: SLOT_H - 6, borderRadius: 6, background: gd2 > 0.02 ? `rgba(255,201,64,${0.9 * gd2})` : red > 0.02 ? `rgba(242,84,91,${0.85 * red})` : gl ? `${PBOX[b].col}44` : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 52, color: isDash ? (red > 0.5 ? '#fff' : COL.red) : PBOX[b].col, transform: `scale(${s})`}}>{ch}</div>
              </div>
            );
          }))}
          {f >= tri + 30 && <div style={{position: 'absolute', left: 609, top: SLOT_Y + 3, width: 46, height: SLOT_H - 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 52, color: NAVY, transform: `scale(${lerp(1.6, 1, prog(f, tri + 30, 6))})`}}>-</div>}
          {/* legend first, then the real ls -l line */}
          <Chip f={f} a={r + 2} out={ls - 8} x={760} y={622} en="r = read" ru="читать" size={27} />
          <Chip f={f} a={w + 2} out={ls - 8} x={970} y={622} en="w = write" ru="менять" size={27} />
          <Chip f={f} a={x + 2} out={ls - 8} x={1180} y={622} en="x = execute" ru="запускать" size={27} />
          {f >= ls && (
            <div style={{position: 'absolute', left: 970, top: 622, transform: `translate(-50%,-50%) scale(${pop(f, ls)})`, width: 700, height: 64, background: '#1D2333', border: `4px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box'}} />
          )}
          {f >= ls + 4 && f < ls + 44 && <MonoRow x={LS_X0} y={622} text={'$ ' + cmd + (typingLs && Math.floor(f / 8) % 2 ? '_' : '')} cols={(i) => (i < 2 ? '#7CE38B' : undefined)} />}
          {f >= ls + 44 && (
            <MonoRow x={LS_X0} y={622} text={LSL} cols={(i) => (i >= 1 && i <= 3 && f >= tri ? '#8FB2FF' : i >= 4 && i <= 6 && f >= tri + 10 ? '#7FE0AE' : i >= 7 && i <= 9 && f >= tri + 20 ? '#C3C8D6' : i === 0 && f >= tri + 30 ? COL.yellow : undefined)} />
          )}
          {f >= ls + 44 && (
            <Svg>
              {[[1, 3, PBOX[0].col, tri], [4, 6, PBOX[1].col, tri + 10], [7, 9, PBOX[2].col, tri + 20], [0, 0, COL.yellow, tri + 30]].map(([i0, i1, c, a], k) =>
                f >= (a as number) ? <line key={k} x1={LS_X0 + (i0 as number) * CELL + 2} y1={646} x2={LS_X0 + (i0 as number) * CELL + 2 + ((i1 as number) - (i0 as number) + 1) * CELL * prog(f, a as number, 6) - 4} y2={646} stroke={c as string} strokeWidth={5} strokeLinecap="round" /> : null,
              )}
            </Svg>
          )}
          {userAt.map((a, k) => <Burst key={k} f={f} at={a} x={slotX(0, k) + SLOT_W / 2} y={SLOT_Y + SLOT_H / 2} r={34} color={PBOX[0].col} n={6} />)}
        </div>
      </>
    );
  },
  bot: (f) => {
    const q = C('b17.q'), r = C('b18.r'), u = C('b19.u'), o = C('b19.o'), ls = C('b20.ls'), dash = C('b20.dash'), ex = C('b21.ex'), s4 = LS('s04'), dn = C('b22.deny'), rt = C('b23.root'), gd = C('b23.guard');
    return B({
      pose: ps(f, [[0, 'idle'], [q, 'point'], [r, 'explain'], [u, 'point'], [o - 4, 'explain'], [o + 4, 'point'], [ls, 'explain'], [dash, 'point'], [ex, 'explain'], [s4, 'idle'], [dn, 'point'], [rt, 'think'], [gd, 'explain']]),
      emo: em(f, [[0, 'neutral'], [dn, 'happy'], [rt, 'think'], [gd, 'proud']]),
      gaze: gz(f, [[0, [970, 480]], [u, [494, 640]], [o, [1470, 680]], [ls, [960, 622]], [dash, [1200, 475]], [ex, [765, 475]], [s4, STU_EYE()], [dn, [1470, 640]], [rt, [494, 560]]]),
    });
  },
  stu: (f) => {
    const q = C('b17.q'), tri = C('b20.tri'), gs = C('s04.guess'), dn = C('b22.deny'), rt = C('b23.root'), gd = C('b23.guard');
    return S({
      pose: ps(f, [[0, 'idle'], [tri, 'think'], [gs - 4, 'hand'], [dn + 4, 'thumb'], [rt, 'idle']]),
      emo: em(f, [[0, 'neutral'], [tri, 'think'], [dn + 4, 'happy'], [rt, 'surprised'], [gd + 10, 'neutral']]),
      gaze: gz(f, [[0, [960, 480]], [q + 10, [960, 480]], [gs, BOT_EYE()], [dn, [1470, 640]], [rt, [494, 560]]]),
      jump: hop(f, dn + 4, 14, 30),
    });
  },
};

/* =================================================================== 8 LINKS: a second door or a signpost */
const LC = geo(L('cottage_two_doors'), 670, 850, 320);
const DA = {x: LC.X(0.355), y0: LC.Y(0.53) + 2, y1: LC.Y(0.88), w: LC.w * 0.19};
const DB = {x: LC.X(0.67), y0: LC.Y(0.53) + 2, y1: LC.Y(0.88), w: LC.w * 0.19};
const LWIN: P2 = [LC.X(0.51), LC.Y(0.42)];
const RC = geo(L('cottage_one_door'), 1395, 850, 250);
const RD = {x: RC.X(0.478), y0: RC.Y(0.6), y1: RC.Y(0.88), w: RC.w * 0.23};
const RWIN: P2 = [RC.X(0.5), RC.Y(0.375)];
const SPG = geo(L('signpost'), 1088, 850, 210);
const SP_TIP: P2 = [SPG.X(0.96), SPG.Y(0.39)];
const links: SceneDef = {
  id: 'links',
  tint: ['#EAF8FC', '#CBEAF4'],
  Stage: ({f}) => {
    const st = scene('links').startF, q = C('b24.q'), hd = C('b24.hard'), sy = C('b25.sym'), sa = C('b25.same'), ak = C('s05.ask'), dl = C('b26.del'), dr = C('b26.door'), sg = C('b26.sign');
    const lcY = fall(f, q);
    const patch = f < hd ? 1 : 0;
    const crack = prog(f, hd + 18, 10);
    const rcOp = fadeIn(f, sy, 10) * (f < dl ? 1 : 1 - prog(f, dl + 6, 10));
    const rcSc = f < dl ? 1 : lerp(1, 0.3, prog(f, dl + 4, 12));
    const swing = f < sy ? 0 : -24 * (1 - pop(f, sy + 6, 150, 9));
    const droop = 10 * prog(f, sg, 12);
    const redP = pulse(f, dl, 2, 10);
    const fillA = prog(f, dl + 4, 6);
    const doorB = prog(f, dr, 12);
    const lnL = f >= sa + 26 ? 2 : 1, lnR = f >= sa + 30 ? 2 : 1;
    // pencils: through door B into the room / along the signpost to the cottage
    const pl = f >= sa && f < sa + 30 ? prog(f, sa, 26) : -1;
    const pr = f >= sa && f < sa + 34 ? prog(f, sa, 30) : -1;
    const prP: P2 = pr < 0.5 ? [lerp(1006, SP_TIP[0], pr * 2), lerp(708, SP_TIP[1] - 14, pr * 2)] : [lerp(SP_TIP[0], RD.x, (pr - 0.5) * 2), lerp(SP_TIP[1] - 14, RD.y0 + 30, (pr - 0.5) * 2)];
    return (
      <>
        <TCs f={f} cards={[
          {a: hd, term: 'Hard link', def: 'Another file name for the same place in the file system.', ru: 'второе имя того же файла', hl: ['same place']},
          {a: sy, term: 'Symbolic link (symlink)', def: 'Points to the original file by its path. Made with ln -s.', ru: 'указатель на файл', hl: ['by its path']},
        ]} />
        <Divider f={f} a={st + 4} />
        <Title2 f={f} a={hd} x={670} y={302} en="Hard link · ln" ru="вторая дверь" col={COL.teal} size={40} g={pulse(f, ak, 1, 18)} />
        <Title2 f={f} a={sy} x={1262} y={302} en="Symbolic link · ln -s" ru="табличка-указатель" col={COL.purple} size={40} g={pulse(f, ak + 6, 1, 18)} />
        {/* ---- left: one room, two doors */}
        {f >= q && (
          <div style={{position: 'absolute', left: 0, top: lcY, width: 1920, height: 1080}}>
            <Pic src={L('cottage_two_doors')} x={LC.x} y={850} h={320} bottom />
            <Doc x={LWIN[0]} y={LWIN[1]} w={30} h={38} ln={lnL} donut glow={0.5 + 0.5 * Math.sin(f / 9)} />
            {crack > 0 && f < dl + 4 && <div style={{position: 'absolute', left: DA.x + DA.w / 2 - 14, top: DA.y0 + 16, width: 9, height: DA.y1 - DA.y0 - 20, background: '#FFD36B', opacity: crack, boxShadow: '0 0 10px #FFD36B'}} />}
            {crack > 0 && f < dr && <div style={{position: 'absolute', left: DB.x + DB.w / 2 - 14, top: DB.y0 + 16, width: 9, height: DB.y1 - DB.y0 - 20, background: '#FFD36B', opacity: crack, boxShadow: '0 0 10px #FFD36B'}} />}
            {f >= dr && <DoorOpen x={DB.x} y0={DB.y0} y1={DB.y1} w={DB.w} open={doorB} />}
            <BrickPatch x={DB.x} y0={DB.y0} y1={DB.y1} w={DB.w} op={patch} />
            {f >= dl + 4 && <BrickPatch x={DA.x} y0={DA.y0} y1={DA.y1} w={DA.w} s={fillA} />}
            <Plate x={DA.x} y={DA.y0 + 34 + 60 * prog(f, dl + 8, 12) ** 2} t="orders" red={redP} op={outF(f, dl + 14, 8)} />
            {f >= hd && <Plate x={DB.x} y={DB.y0 + 34} t="link" sc={pop(f, hd + 4)} />}
          </div>
        )}
        {/* patch crumbles: the second door appears */}
        {f >= hd && f < hd + 24 && [0, 1, 2, 3].map((k) => {
          const t = (f - hd) / 24;
          return <MiniBrick key={k} x={DB.x - 30 + k * 20 + (k - 1.5) * 30 * t} y={DB.y0 + 30 + k * 18 + 140 * t * t} col="#D9774F" rot={t * 160 * (k % 2 ? 1 : -1)} s={1.2} />;
        })}
        {f >= dl + 4 && f < dl + 30 && (
          <Svg>{[0, 1, 2].map((k) => <Puff key={k} x={DA.x - 30 + 30 * k} y={DA.y1 - 6 - 30 * prog(f, dl + 4, 26)} r={12 + 10 * prog(f, dl + 4, 26)} op={0.8 * outF(f, dl + 20, 10)} col="#EEE6DA" />)}</Svg>
        )}
        <Check f={f} at={dr + 6} x={LC.x} y={464} size={80} />
        {/* ---- right: a signpost that points at the cottage */}
        {f >= sy && (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: `${SPG.X(0.38)}px 850px`, transform: `rotate(${swing + droop}deg) scale(${pop(f, sy, 170, 12)})`}}>
            <Pic src={L('signpost')} x={SPG.x} y={850} h={210} bottom />
            <Plate x={SPG.X(0.47)} y={SPG.Y(0.39)} t="orders" size={20} sc={pop(f, sy + 4)} />
          </div>
        )}
        {rcOp > 0 && (
          <div style={{position: 'absolute', left: 0, top: rise(f, sy, 60), width: 1920, height: 1080, opacity: rcOp, transformOrigin: `${RC.x}px 850px`, transform: `scale(${rcSc})`}}>
            <Pic src={L('cottage_one_door')} x={RC.x} y={850} h={250} bottom />
            <Doc x={RWIN[0]} y={RWIN[1]} w={28} h={36} ln={lnR} donut glow={0.5 + 0.5 * Math.sin(f / 9 + 1)} />
            <Plate x={RD.x} y={RD.y0 + 30} t="orders" red={redP} />
          </div>
        )}
        <Burst f={f} at={dl + 10} x={RC.x} y={740} r={80} color="#9AA6C2" n={9} />
        {f >= dl + 10 && f < dl + 40 && <Svg>{[0, 1, 2].map((k) => <Puff key={k} x={RC.x - 50 + 50 * k} y={760 - 40 * prog(f, dl + 10, 30)} r={16 + 14 * prog(f, dl + 10, 30)} op={0.85 * outF(f, dl + 26, 12)} col="#E3E7EF" />)}</Svg>}
        <BigText f={f} at={sg + 4} x={RC.x} y={730} text="?" size={100} color={COL.purple} />
        {pl >= 0 && <Pencil x={DB.x} y={lerp(DB.y0 - 70, DB.y0 + 50, pl)} ang={90} op={Math.min(1, (1 - pl) * 4)} />}
        {pr >= 0 && <Pencil x={prP[0]} y={prP[1]} ang={pr < 0.5 ? 8 : 30} op={Math.min(1, (1 - pr) * 4)} />}
      </>
    );
  },
  bot: (f) => {
    const hd = C('b24.hard'), sy = C('b25.sym'), sa = C('b25.same'), s5 = LS('s05'), dl = C('b26.del'), dr = C('b26.door'), sg = C('b26.sign');
    return B({
      pose: ps(f, [[0, 'explain'], [hd, 'point'], [sy, 'explain'], [sy + 6, 'point'], [sa, 'explain'], [s5, 'idle'], [dl, 'explain'], [dr, 'point'], [sg, 'think']]),
      emo: em(f, [[0, 'neutral'], [dr, 'happy'], [sg, 'think']]),
      gaze: gz(f, [[0, [670, 700]], [sy, [1088, 720]], [sa, [960, 700]], [s5, STU_EYE()], [dl, [670, 750]], [dr, [DB.x, 760]], [sg, [1395, 720]]]),
    });
  },
  stu: (f) => {
    const q = C('b24.q'), sy = C('b25.sym'), ak = C('s05.ask'), dl = C('b26.del'), dr = C('b26.door'), sg = C('b26.sign');
    return S({
      pose: ps(f, [[0, 'idle'], [q + 6, 'think'], [sy, 'idle'], [ak - 4, 'hand'], [dl + 10, 'idle'], [dr + 6, 'thumb'], [sg + 6, 'shrug']]),
      emo: em(f, [[0, 'neutral'], [q, 'think'], [sy, 'neutral'], [dl, 'surprised'], [dr, 'happy'], [sg, 'worried']]),
      gaze: gz(f, [[0, [670, 700]], [sy, [1300, 720]], [ak, BOT_EYE()], [dl, [1395, 740]], [dr, [DB.x, 760]], [sg, [1395, 720]]]),
      jump: hop(f, dl + 4, 12, 22),
    });
  },
};

/* =================================================================== 9 HARDEN: making the server strong */
const HS = geo(L('server_doors'), 1190, 850, 440);
const CLIP = {x: 770, y: 466, w: 440, h: 374};
const HROWS: [string, string][] = [['Strong passwords', 'сильные пароли'], ['Change them, no reuse', 'менять, не повторять'], ['Remote login: SSH only', 'издалека — только SSH'], ['Disable unused services', 'лишние службы выключить'], ['Keep it updated', 'обновлять систему']];
const harden: SceneDef = {
  id: 'harden',
  tint: ['#F0F3EA', '#DCE3CF'],
  Stage: ({f}) => {
    const st = scene('harden').startF, hd = C('b27.hard'), tm = C('b27.term'), pw = C('b28.pw'), od = C('b28.old'), ss = C('b28.ssh'), of = C('b28.off'), lg = C('b29.log'), vr = C('b29.var');
    const ph1 = outF(f, lg, 10);
    const ticks = [pw + 14, od + 16, ss + 12, of + 14, of + 30];
    const corners: P2[] = [[HS.l, HS.t], [HS.r, HS.t], [HS.l, HS.by], [HS.r, HS.by]];
    const flip = f >= pw + 10 && f < pw + 22 ? Math.abs(Math.cos(((f - pw - 10) / 12) * Math.PI)) : 1;
    const newPw = f >= pw + 16;
    const d3 = f < of ? 1 : 1 - prog(f, of, 10);
    const web = f < of + 6 ? 1 : outF(f, of + 6, 10);
    const cal = f < od ? 0 : f < od + 12 ? 1 : 2;
    const calFlip = f >= od && f < od + 24 ? Math.abs(Math.cos(((f - od) / 12) * Math.PI)) : 1;
    const tubeA = prog(f, ss + 4, 10);
    const lockT = prog(f, ss + 12, 26);
    const old2 = f >= od + 2 && f < od + 34;
    const o2t = prog(f, od + 2, 14);
    const back = f >= od + 16 ? prog(f, od + 16, 14) : 0;
    const o2x = lerp(1060, 1100, o2t) - 32 * back;
    const o2y = lerp(262, 436, o2t) - 136 * back;
    const evs = [0, 1, 2, 3];
    const bookA = lg + 8;
    return (
      <>
        <TCs f={f} cards={[
          {a: tm, term: 'Hardening', def: 'Proven methods to secure a device and protect administrative access.', ru: 'укрепление сервера и входа админа', hl: ['secure a device', 'administrative access']},
          {a: lg, term: 'Log files', def: 'Records of important events, kept in /var/log. Know where they are and check them.', ru: 'журналы событий', hl: ['important events', '/var/log']},
        ]} />
        {/* the server from the web shop */}
        <DoorServer f={f} g={HS} plates={1} doors={[
          {open: 1, plate: '80', inside: 'baker', light: 1},
          {open: 1, plate: '25', inside: 'postman', light: 0.8},
          {open: d3, plate: '21', crack: web, lock: f >= of + 12 ? of + 12 : 0, plateG: pulse(f, of, 1, 16)},
        ]} op={fadeIn(f, st + 2, 10)} />
        {/* steel corners bolt on */}
        {corners.map(([cx, cy], k) => {
          const a = hd + 5 * k;
          if (f < a) return null;
          const sx = k % 2 ? -1 : 1, sy2 = k < 2 ? 1 : -1;
          return (
            <Svg key={k}>
              <g transform={`translate(${cx} ${cy}) scale(${sx * pop(f, a, 240, 12)} ${sy2 * pop(f, a, 240, 12)})`}>
                <path d="M -4 -4 H 54 V 14 H 14 V 54 H -4 Z" fill={STEEL} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
                <circle cx={34} cy={5} r={4} fill="#fff" stroke={NAVY} strokeWidth={2} />
                <circle cx={5} cy={34} r={4} fill="#fff" stroke={NAVY} strokeWidth={2} />
              </g>
            </Svg>
          );
        })}
        {corners.map(([cx, cy], k) => <Burst key={k} f={f} at={hd + 5 * k + 2} x={cx} y={cy} r={30} color={COL.yellow} n={6} />)}
        {/* sticky note with the password */}
        {(
          <div style={{position: 'absolute', left: 1108, top: 470, transform: `translate(-50%,-50%) rotate(-4deg) scaleX(${flip})`, width: newPw ? 132 : 100, height: 56, background: newPw ? '#B9F0C8' : '#FFE27A', border: `3px solid ${NAVY}`, borderRadius: 6, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontWeight: 800, fontSize: newPw ? 22 : 27, color: NAVY, opacity: fadeIn(f, st + 6, 8)}}>{newPw ? 'T7#q!m2v' : '1234'}</div>
        )}
        <StampX f={f} at={pw} x={1108} y={470} size={70} out={pw + 10} />
        {old2 && (
          <>
            <div style={{position: 'absolute', left: o2x, top: o2y, transform: 'translate(-50%,-50%) rotate(6deg)', width: 96, height: 52, background: '#D8DCE6', border: `3px solid ${NAVY}`, borderRadius: 6, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 25, color: GR, opacity: outF(f, od + 26, 8)}}>1234</div>
            <StampX f={f} at={od + 14} x={o2x} y={o2y} size={64} out={od + 30} />
          </>
        )}
        {/* calendar: time passes, passwords change */}
        <div style={{position: 'absolute', left: HS.x, top: 350, transform: `translate(-50%,-50%) scaleY(${calFlip})`, width: 80, height: 80, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 10, boxSizing: 'border-box', overflow: 'hidden', fontFamily: FONT, opacity: fadeIn(f, st + 6, 8)}}>
          <div style={{height: 22, background: COL.red, borderBottom: `3px solid ${NAVY}`}} />
          <div style={{textAlign: 'center', fontSize: 34, fontWeight: 900, color: NAVY, lineHeight: '50px'}}>{['1', '30', '60'][cal]}</div>
        </div>
        {/* update badge for the last row */}
        {f >= of + 30 && <Ic n="update" x={HS.X(0.86)} y={HS.Y(0.11)} s={46} rot={(f - of) * 6} sc={pop(f, of + 30)} />}
        {/* ---- phase 1: checklist + Max at home logging in through SSH */}
        {ph1 > 0 && f >= tm && (
          <div style={{position: 'absolute', left: CLIP.x - CLIP.w / 2, top: CLIP.y - CLIP.h / 2 + rise(f, tm, 60), width: CLIP.w, height: CLIP.h, opacity: Math.min(fadeIn(f, tm, 8), ph1), background: '#C98B55', border: `4px solid ${NAVY}`, borderRadius: 18, boxSizing: 'border-box', boxShadow: '0 8px 0 rgba(33,41,63,0.12)'}}>
            <div style={{position: 'absolute', left: 14, top: 22, right: 14, bottom: 14, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 8}} />
            <div style={{position: 'absolute', left: CLIP.w / 2 - 50, top: -16, width: 100, height: 34, background: STEEL, border: `4px solid ${NAVY}`, borderRadius: 10, boxSizing: 'border-box'}} />
            {HROWS.map(([en, ru], i) => {
              const tk = f >= ticks[i] ? pop(f, ticks[i], 240, 12) : 0;
              return (
                <div key={i} style={{position: 'absolute', left: 30, top: 44 + i * 61, height: 56, display: 'flex', alignItems: 'center', gap: 14, fontFamily: FONT, whiteSpace: 'nowrap'}}>
                  <svg width={34} height={34} viewBox="0 0 34 34" style={{flex: 'none', overflow: 'visible'}}>
                    <rect x={2} y={2} width={30} height={30} rx={7} fill={tk > 0 ? '#E3F6DD' : '#fff'} stroke={NAVY} strokeWidth={3.5} />
                    {tk > 0 && <path d="M7 17 L14 24 L27 8" stroke={COL.green} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`translate(17 17) scale(${tk}) translate(-17 -17)`} />}
                  </svg>
                  <div>
                    <div style={{fontSize: 26, fontWeight: 800, color: NAVY, lineHeight: 1.05}}>{en}</div>
                    <div style={{fontSize: 20, fontWeight: 600, color: GR, lineHeight: 1.15}}>{ru}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {ph1 > 0 && f >= ss && (
          <Grp op={Math.min(fadeIn(f, ss, 10), ph1)}>
            <Pic src={K('max')} x={470} y={850} h={220} bottom />
            <Laptop x={626} y={772} w={110} h={70} scr="#1D2333">
              <div style={{position: 'absolute', left: 8, top: 10, fontFamily: MONO, fontSize: 15, fontWeight: 800, color: '#7CE38B'}}>ssh</div>
            </Laptop>
            <Svg>
              <line x1={694} y1={806} x2={HS.l} y2={806} stroke={NAVY} strokeWidth={lerp(5, 18, tubeA)} strokeDasharray={tubeA < 1 ? '14 10' : undefined} strokeLinecap="round" />
              {tubeA > 0.5 && <line x1={694} y1={806} x2={HS.l} y2={806} stroke="#7FA7FF" strokeWidth={7} strokeLinecap="round" opacity={tubeA} />}
            </Svg>
            {lockT > 0 && lockT < 1 && <Ic n="lock" x={lerp(714, HS.l - 10, lockT)} y={784} s={44} />}
          </Grp>
        )}
        <Chip f={f} a={ss + 10} out={lg} x={866} y={738} en="SSH" ru="защищённый вход" />
        {/* ---- phase 2: the logbook writes down everything */}
        {f >= bookA && (
          <>
            <Pic src={PO('l14_4')} x={770} y={450} h={220} sc={pop(f, bookA)} style={{filter: glowF(COL.yellow, pulse(f, vr, 2, 16))}} />
            <Pic src={PO('l02_8')} x={856 + 26 * Math.sin((f - bookA) / 5)} y={420 + 3 * Math.sin((f - bookA) / 2.5)} h={100} rot={14} sc={pop(f, bookA + 8)} />
          </>
        )}
        {f >= bookA + 10 && evs.map((k) => {
          const a = bookA + 10 + 24 * k;
          if (f < a || f > a + 22) return null;
          const t = prog(f, a, 20);
          const [x, y] = arcPt(t, HS.x - 40, 560 - 40 * (k % 2), 800, 450, 70);
          return <Chip key={k} f={f} a={a} x={x} y={y} en={`08:0${k + 1}`} mono size={22} sc={lerp(1, 0.6, t)} />;
        })}
        <Chip f={f} a={lg + 34} x={770} y={742} en="application · event" en2="service · system" ru="виды журналов" size={26} />
        <Chip f={f} a={vr} x={770} y={626} en="/var/log" ru="здесь журналы" mono size={30} g={pulse(f, vr, 2, 16)} />
      </>
    );
  },
  bot: (f) => {
    const hd = C('b27.hard'), tm = C('b27.term'), pw = C('b28.pw'), ss = C('b28.ssh'), of = C('b28.off'), lg = C('b29.log'), vr = C('b29.var');
    return B({
      pose: ps(f, [[0, 'idle'], [hd, 'point'], [tm, 'explain'], [pw, 'point'], [ss - 4, 'explain'], [ss + 4, 'point'], [of - 2, 'explain'], [of + 4, 'point'], [lg, 'explain'], [vr, 'point']]),
      emo: em(f, [[0, 'neutral'], [of + 14, 'happy'], [lg, 'neutral']]),
      gaze: gz(f, [[0, [1190, 600]], [tm, [770, 465]], [pw, [1108, 470]], [ss, [850, 806]], [of, [HS.x, 755]], [lg, [770, 450]], [vr, [770, 626]]]),
    });
  },
  stu: (f) => {
    const pw = C('b28.pw'), ss = C('b28.ssh'), of = C('b28.off'), lg = C('b29.log');
    return S({
      pose: ps(f, [[0, 'idle'], [pw, 'think'], [ss + 10, 'idle'], [of + 14, 'thumb'], [lg + 10, 'idle']]),
      emo: em(f, [[0, 'neutral'], [pw, 'think'], [ss, 'happy'], [of, 'happy'], [lg, 'neutral']]),
      gaze: gz(f, [[0, [1190, 600]], [pw, [1108, 470]], [ss, [850, 806]], [of, [HS.x, 755]], [lg, [770, 450]]]),
      jump: hop(f, of + 14, 14, 26),
    });
  },
};

/* =================================================================== 10 PACKAGES: delivery from the official warehouse */
const WH = geo(L('warehouse'), 618, 850, 240);
const WDOOR = {x0: WH.X(0.285), x1: WH.X(0.715), y0: WH.Y(0.47), y1: WH.Y(0.965)};
const PS = geo(PO('l14_1'), 1370, 850, 330);
const UNITS_Y = [0.23, 0.435, 0.63, 0.83];
const packages: SceneDef = {
  id: 'packages',
  tint: ['#F8F3EA', '#E8DCC6'],
  Stage: ({f}) => {
    const st = scene('packages').startF, pk = C('b30.pkg'), al = C('b30.all'), ap = C('b30.apt'), up = C('b31.upd');
    const whY = fall(f, pk);
    const doorUp = prog(f, pk + 12, 16);
    const fs = pk + 26, fe = Math.max(fs + 50, al - 2);
    const rt = prog(f, fs, fe - fs);
    let rx = 0, ry = 0;
    const cub = (t: number, a: number, b: number, c: number, d: number) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
    const rsc = 0.35 + 0.65 * prog(f, fs, 14); // the robot grows as it comes out of the door
    if (f < fe) {
      rx = cub(rt, 636, 860, 1180, PS.x);
      ry = cub(rt, 770, 640, 250, 350);
    } else {
      rx = PS.x;
      ry = 350 + osc(f, 1.2, 5) - 90 * prog(f, al + 44, 18);
    }
    const robOp = f < fs ? 0 : Math.min(fadeIn(f, fs, 6), outF(f, al + 50, 12));
    const parcelOn = f < al + 30;
    const greenG = Math.max(pulse(f, up, 2, 16), 0);
    return (
      <>
        <TC f={f} a={pk} term="Package manager" def="Installs, removes and updates packages — a program with all its files — from official repositories." ru="ставит и обновляет программы со склада" hl={['updates', 'with all its files', 'official repositories']} />
        {/* the official warehouse: its door rolls up */}
        {f >= pk && (
          <div style={{position: 'absolute', left: 0, top: whY, width: 1920, height: 1080}}>
            <Pic src={L('warehouse')} x={WH.x} y={850} h={240} bottom style={{filter: glowF(COL.green, pulse(f, pk + 8, 2, 16) * 0.8)}} />
            <div style={{position: 'absolute', left: WDOOR.x0, top: WDOOR.y0, width: WDOOR.x1 - WDOOR.x0, height: WDOOR.y1 - WDOOR.y0, background: '#2B3044', border: `3px solid ${NAVY}`, boxSizing: 'border-box'}} />
            <div style={{position: 'absolute', left: WDOOR.x0, top: WDOOR.y0, width: WDOOR.x1 - WDOOR.x0, height: Math.max(6, (WDOOR.y1 - WDOOR.y0) * (1 - doorUp)), background: 'repeating-linear-gradient(180deg, #A9B2C6 0px, #A9B2C6 10px, #7F8AA3 10px, #7F8AA3 13px)', border: `3px solid ${NAVY}`, boxSizing: 'border-box'}} />
          </div>
        )}
        {/* the server with four empty units */}
        <Pic src={PO('l14_1')} x={PS.x} y={850} h={330} bottom op={fadeIn(f, st + 2, 10)} style={{filter: glowF(COL.green, greenG)}} />
        {UNITS_Y.map((fy, k) => {
          const a = al + 8 + 5 * k + 12;
          const lit = f >= a ? Math.max(0.25, 1 - (f - a) / 30) : 0;
          return lit > 0 ? <div key={k} style={{position: 'absolute', left: PS.X(0.07), top: PS.Y(fy) - PS.h * 0.085, width: PS.w * 0.65, height: PS.h * 0.17, borderRadius: 10, background: `rgba(115,199,92,${0.35 * lit})`, boxShadow: `0 0 ${16 * lit}px rgba(115,199,92,${lit})`}} /> : null;
        })}
        {/* the delivery robot with one parcel = the program and all its parts */}
        {robOp > 0 && (
          <Grp op={robOp}>
            {parcelOn && <Pic src={L('parcel')} x={rx} y={ry + 112 * rsc} h={96} sc={rsc} />}
            <Pic src={PO('l13_2')} x={rx} y={ry} h={150} sc={rsc} rot={f < fe ? 8 * Math.sin(rt * Math.PI) : 0} />
          </Grp>
        )}
        {[0, 1, 2, 3].map((k) => {
          const a = al + 8 + 5 * k;
          if (f < a) return null;
          const t = prog(f, a, 12);
          const [x, y] = arcPt(t, PS.x, 462, PS.X(0.58), PS.Y(UNITS_Y[k]), 30);
          const sc = lerp(1, 0.8, t) * (f >= a + 12 ? 1 + 0.15 * pulse(f, a + 12, 1, 10) : 1);
          if (k === 0) return <Gear key={k} x={x} y={y} r={16} rot={f * 5} col="#B8C2D6" sc={sc} />;
          if (k === 1) return <Doc key={k} x={x} y={y} w={34} h={42} sc={sc} />;
          if (k === 2) return <Ic key={k} n="doc" x={x} y={y} s={48} sc={sc} />;
          return <Mon key={k} x={x} y={y - 6} w={42} h={30} stand={4} sc={sc} />;
        })}
        {f >= up && UNITS_Y.map((fy, k) => <Ic key={k} n="update" x={PS.X(0.86)} y={PS.Y(fy)} s={40} rot={(f - up) * 8} sc={pop(f, up + 2 * k)} />)}
        <Burst f={f} at={up + 6} x={PS.x} y={PS.t - 10} r={60} color={COL.green} n={9} />
        <Chip f={f} a={ap} x={1016} y={772} en="apt — Ubuntu, Debian" en2="pacman — Arch" ru="менеджеры пакетов" size={27} />
      </>
    );
  },
  bot: (f) => {
    const pk = C('b30.pkg'), al = C('b30.all'), ap = C('b30.apt'), up = C('b31.upd');
    return B({
      pose: ps(f, [[0, 'idle'], [pk, 'point'], [al, 'explain'], [ap, 'point'], [up, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [al + 40, 'happy'], [ap, 'neutral'], [up, 'happy']]),
      gaze: gz(f, [[0, [600, 720]], [al, [900, 400]], [al + 26, [PS.x, 450]], [ap, [1016, 772]], [up, [PS.x, 680]]]),
    });
  },
  stu: (f) => {
    const pk = C('b30.pkg'), al = C('b30.all'), ap = C('b30.apt'), up = C('b31.upd');
    return S({
      pose: ps(f, [[0, 'idle'], [ap, 'think'], [up + 4, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [al + 8, 'surprised'], [al + 40, 'happy'], [ap, 'think'], [up, 'happy']]),
      gaze: gz(f, [[0, [600, 720]], [al, [900, 400]], [al + 26, [PS.x, 450]], [ap, [1016, 772]], [up, [PS.x, 680]]]),
      jump: hop(f, al + 8, 12, 20) + hop(f, up + 4, 14, 26) + hop(f, pk, 1, 0),
    });
  },
};

/* =================================================================== 11 PROCS: what is running */
const G3: P2[] = [[800, 466], [960, 466], [1120, 466]];
const G3T = ['nginx', 'mail', 'x_bot'];
const G3S = [3, -4.5, 6];
const CAM = geo(L('instant_camera'), 540, 545, 150);
const TV = geo(PO('l14_8'), 1400, 620, 200);
const FORKX = [700, 960, 1220];
const procs: SceneDef = {
  id: 'procs',
  tint: ['#FBF0F7', '#F0D6E8'],
  Stage: ({f}) => {
    const pr = C('b32.proc'), psC = C('b32.ps'), tp = C('b32.top'), kl = C('b32.kill'), fk = C('b33.fork'), mny = C('b33.many');
    const ph1 = outF(f, fk, 10);
    const flash = f >= psC + 4 && f < psC + 10 ? 1 - (f - psC - 4) / 6 : 0;
    const photo = prog(f, psC + 6, 16);
    const press = f >= kl + 4 && f < kl + 12 ? Math.sin(((f - kl - 4) / 8) * Math.PI) : 0;
    const botStop = f >= kl + 8;
    const botGone = f >= kl + 18;
    const split = prog(f, fk + 16, 12);
    return (
      <>
        <TCs f={f} cards={[
          {a: pr, term: 'Process', def: 'A running instance of a program. ps lists processes, top shows them live, kill stops one.', ru: 'запущенная программа', hl: ['running instance']},
          {a: fk, term: 'fork', def: 'A process creates a copy of itself (parent and child) — e.g. a web server serving many requests.', ru: 'процесс копирует себя', hl: ['creates a copy of itself']},
        ]} />
        {ph1 > 0 && (
          <Grp op={ph1}>
            {/* running programs = turning gears */}
            {G3.map(([x, y], i) => {
              if (f < pr + 4 * i) return null;
              if (i === 2 && botGone) return null;
              const rot = i === 2 && botStop ? (kl + 8) * G3S[i] : f * G3S[i];
              return (
                <React.Fragment key={i}>
                  <Gear x={x + (i === 2 ? shake(f, kl + 8, 10, 5) : 0)} y={y} r={40} rot={rot} col={i === 2 ? COL.coral : [COL.teal, COL.blue][i]} sc={pop(f, pr + 4 * i)} />
                  {i === 2 && botStop && <Svg><polyline points={`${x - 20},${y - 30} ${x - 4},${y - 6} ${x - 14},${y + 6} ${x + 6},${y + 32}`} fill="none" stroke={NAVY} strokeWidth={5} strokeLinejoin="round" /></Svg>}
                </React.Fragment>
              );
            })}
            {G3.map(([x], i) => (i === 2 && botGone ? null : <Chip key={i} f={f} a={pr + 6 + 4 * i} x={x} y={580} en={G3T[i]} mono size={26} col={i === 2 ? COL.red : NAVY} />))}
            {/* ps: an instant photo, frozen */}
            {f >= psC && <Pic src={L('instant_camera')} x={CAM.x} y={545} h={150} bottom sc={pop(f, psC)} />}
            {f >= psC + 6 && (
              <div style={{position: 'absolute', left: CAM.x - 75, top: lerp(CAM.Y(0.82), 600, photo), width: 150, height: 176, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 8, boxSizing: 'border-box', transform: `rotate(${-4 * photo}deg)`, boxShadow: '0 6px 0 rgba(33,41,63,0.12)'}}>
                <div style={{position: 'absolute', left: 9, top: 9, width: 124, height: 118, background: '#2F3852', borderRadius: 4, overflow: 'hidden'}}>
                  {[0, 1, 2].map((i) => <Gear key={i} x={22 + i * 40} y={56} r={11} rot={(psC + 6) * G3S[i]} col={[COL.teal, COL.blue, COL.coral][i]} />)}
                </div>
              </div>
            )}
            {flash > 0 && <div style={{position: 'absolute', left: CAM.x - 90, top: 380, width: 180, height: 180, borderRadius: 90, background: 'radial-gradient(circle, #fff 0%, rgba(255,255,255,0) 70%)', opacity: flash}} />}
            <Chip f={f} a={psC + 8} x={CAM.x} y={330} en="ps — snapshot" ru="снимок" />
            {/* top: live TV */}
            {f >= tp && (
              <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: `${TV.x}px 620px`, transform: `scale(${pop(f, tp)})`}}>
                <Pic src={PO('l14_8')} x={TV.x} y={620} h={200} bottom />
                <div style={{position: 'absolute', left: TV.X(0.1), top: TV.Y(0.1), width: TV.w * 0.8, height: TV.h * 0.63, background: '#FFF8EC', borderRadius: 4, overflow: 'hidden'}}>
                  {[0, 1, 2, 3].map((i) => {
                    const hh = 22 + 58 * (0.5 + 0.5 * Math.sin(Math.floor((f - tp) / 6) * 1.7 + i * 2.1));
                    return <div key={i} style={{position: 'absolute', left: 18 + i * 36, bottom: 8, width: 24, height: hh, background: [COL.blue, COL.teal, COL.yellow, COL.green][i], border: `3px solid ${NAVY}`, borderRadius: 4, boxSizing: 'border-box'}} />;
                  })}
                  <div style={{position: 'absolute', right: 8, top: 7, display: 'flex', alignItems: 'center', gap: 5, background: '#fff', border: `2px solid ${NAVY}`, borderRadius: 7, padding: '0 6px', fontFamily: FONT, fontWeight: 900, fontSize: 16, color: COL.red}}>
                    <div style={{width: 10, height: 10, borderRadius: 5, background: COL.red, opacity: Math.floor(f / 10) % 2 ? 1 : 0.3}} />LIVE
                  </div>
                </div>
              </div>
            )}
            <Chip f={f} a={tp + 6} x={TV.x} y={354} en="top — live" ru="вживую" />
            {/* kill: the stop button presses itself */}
            {f >= kl && <Pic src={L('stop_button')} x={960} y={745} h={110} bottom sc={pop(f, kl)} style={{transform: `scaleY(${1 - 0.12 * press})`, filter: glowF(COL.red, press)}} />}
            <Burst f={f} at={kl + 18} x={G3[2][0]} y={G3[2][1]} r={56} color={COL.red} n={9} />
            <Chip f={f} a={kl + 10} x={1168} y={690} en="kill — stop" ru="остановить" />
          </Grp>
        )}
        {/* fork: the baker copies himself to serve more customers */}
        {f >= fk + 8 && FORKX.map((cx, i) => {
          const x = lerp(960, cx, split);
          if (i !== 1 && split <= 0) return null;
          return <Pic key={i} src={L('baker')} x={x} y={850} h={300} bottom sc={i === 1 ? pop(f, fk + 8) : 1} op={i === 1 ? 1 : clamp01(split * 3)} style={{transform: `scaleX(${i === 1 ? 1 : lerp(0.8, 1, split)})`}} />;
        })}
        <Chip f={f} a={fk + 22} x={960} y={330} en="fork — copy of a process" ru="копия процесса" />
        {FORKX.map((cx, i) => {
          const a = mny + 4 * i;
          if (f < a) return null;
          const t = prog(f, a, 14);
          const tx = cx + 82;
          const dOn = f >= a + 16;
          return (
            <React.Fragment key={i}>
              {t < 1 && <Env x={tx} y={lerp(400, 670, t)} s={1.3} op={outF(f, a + 13, 3)} />}
              {dOn && <Pic src={K('donut')} x={tx} y={664 - 90 * prog(f, a + 16, 20)} h={50} op={outF(f, a + 30, 8)} />}
            </React.Fragment>
          );
        })}
      </>
    );
  },
  bot: (f) => {
    const pr = C('b32.proc'), psC = C('b32.ps'), tp = C('b32.top'), kl = C('b32.kill'), fk = C('b33.fork'), mny = C('b33.many');
    return B({
      pose: ps(f, [[0, 'idle'], [pr, 'point'], [psC, 'explain'], [psC + 4, 'point'], [tp, 'explain'], [tp + 4, 'point'], [kl, 'cheer'], [fk, 'explain'], [mny, 'point']]),
      emo: em(f, [[0, 'neutral'], [kl, 'happy'], [fk, 'neutral'], [mny, 'happy']]),
      gaze: gz(f, [[0, [960, 470]], [psC, [540, 470]], [tp, [1400, 500]], [kl, [960, 690]], [fk, [960, 750]], [mny, [1180, 720]]]),
    });
  },
  stu: (f) => {
    const psC = C('b32.ps'), tp = C('b32.top'), kl = C('b32.kill'), mny = C('b33.many');
    return S({
      pose: ps(f, [[0, 'idle'], [tp, 'think'], [kl + 10, 'thumb'], [kl + 40, 'idle'], [mny + 10, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [psC + 4, 'surprised'], [tp, 'think'], [kl, 'happy'], [mny, 'happy']]),
      gaze: gz(f, [[0, [960, 470]], [psC, [540, 470]], [tp, [1400, 500]], [kl, [960, 690]], [mny, [960, 750]]]),
      jump: hop(f, psC + 4, 10, 20),
    });
  },
};

/* =================================================================== 12 MALWARE: how Linux gets hacked */
const MW = geo(L('server_doors'), 1210, 850, 420);
const MW_D1: P2 = [MW.X(0.5), MW.Y((DOOR_Y[0][0] + DOOR_Y[0][1]) / 2)];
const malware: SceneDef = {
  id: 'malware',
  tint: ['#FBEFEF', '#F2D3D3'],
  Stage: ({f}) => {
    const st = scene('malware').startF, ak = C('s06.ask'), ys = C('b34.yes'), kn = C('b34.knock'), od = C('b34.old'), up = C('b34.upd'), rk = C('b35.rk'), ms = C('b35.miss');
    const hkOp = f < ys ? 0 : Math.min(fadeIn(f, ys, 10), outF(f, up + 56, 12));
    const kt = prog(f, kn, 20);
    const knockP = f >= kn && f < kn + 22 ? arcPt(kt, 700, 690, MW_D1[0] - 30, MW_D1[1] + 10, 120) : null;
    const b2t = prog(f, up + 18, 18);
    const b2back = f >= up + 36 ? prog(f, up + 36, 16) : 0;
    const env2: P2 | null = f >= up + 18 && f < up + 54 ? (f < up + 36 ? arcPt(b2t, 700, 690, MW_D1[0] - 40, MW_D1[1] + 10, 110) : [lerp(MW_D1[0] - 40, MW_D1[0] - 130, b2back), MW_D1[1] + 10 + 260 * b2back * b2back]) : null;
    const d3 = f < up + 10 ? 1 : 1 - prog(f, up + 10, 10);
    const veil = 0.5 * fadeIn(f, rk, 14);
    const push = prog(f, rk, 16);
    const lin = clamp01((f - rk - 8) / 44);
    const tx = lerp(1040, 760, lin);
    const caught = tx <= 860;
    const catchF = rk + 8 + Math.round(44 * ((1040 - 860) / 280));
    const lens: P2 = [858, 384];
    const updated = f >= up;
    return (
      <>
        <Clip>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${lerp(1, 1.06, push)})`, transformOrigin: '660px 750px'}}>
            <DoorServer f={f} g={MW} plates={1} doors={[
              {open: 1, plate: '80', inside: 'baker', light: 1, rattle: kn + 20},
              {open: 1, plate: '25', inside: 'postman', light: 0.8},
              {open: d3, plate: '21', crack: d3, lock: f >= up + 22 ? up + 22 : 0},
            ]} op={fadeIn(f, st + 2, 10)} />
            {f >= od + 6 && f < up + 14 && (
              <Svg op={Math.min(fadeIn(f, od + 6, 6), outF(f, up + 4, 10))}>
                <polyline points={`${MW_D1[0] - 46},${MW_D1[1] - 40} ${MW_D1[0] - 30},${MW_D1[1] - 14} ${MW_D1[0] - 44},${MW_D1[1] + 6} ${MW_D1[0] - 26},${MW_D1[1] + 34}`} fill="none" stroke={COL.red} strokeWidth={6} strokeLinejoin="round" />
              </Svg>
            )}
            {f >= up && <Ic n="update" x={MW.x} y={MW.t - 46} s={64} rot={(f - up) * 7} sc={pop(f, up)} op={outF(f, rk, 8)} />}
            {hkOp > 0 && <Pic src={K('hacker')} x={620} y={850 + (f >= od + 8 && f < up ? hop(f, od + 8 + 12 * Math.floor((f - od - 8) / 12), 12, 6) : 0)} h={260} bottom op={hkOp} rot={f >= up + 44 ? -6 * prog(f, up + 44, 8) : osc(f, 1.4, 2)} />}
            {knockP && <Env x={knockP[0]} y={knockP[1]} col={COL.coral} />}
            {env2 && <Env x={env2[0]} y={env2[1]} col={COL.coral} rot={b2back * 120} op={outF(f, up + 48, 6)} />}
            {f >= up + 34 && f < up + 50 && <Ic n="shield" x={MW_D1[0]} y={MW_D1[1]} s={70} sc={pop(f, up + 34)} op={outF(f, up + 44, 6)} />}
          </div>
        </Clip>
        {/* lights out: the whole room gets dark, the characters stay lit */}
        {veil > 0 && <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 55%, rgba(33,41,63,${0.78 * veil}) 0%, rgba(33,41,63,${veil}) 70%)`}} />}
        {f >= rk && (
          <Clip>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${lerp(1, 1.06, push)})`, transformOrigin: '660px 750px'}}>
            {/* rootkits: invisible thieves in the dark, the flashlight finds only some */}
            {f >= rk && (
              <>
                <Pic src="lp01/burglar" x={800} y={850} h={220} bottom op={caught ? 1 : 0.18 * fadeIn(f, rk + 6, 10)} style={{filter: caught ? `${glowF(COL.red, 0.8)}` : undefined}} />
                <Pic src="lp01/burglar" x={500} y={850} h={200} bottom op={0.13 * fadeIn(f, rk + 6, 10)} />
                {f >= rk + 8 && (
                  <Svg op={fadeIn(f, rk + 8, 6)}>
                    <defs>
                      <linearGradient id="flash5" gradientUnits="userSpaceOnUse" x1={lens[0]} y1={lens[1]} x2={tx} y2={830}>
                        <stop offset="0" stopColor="#FFF2A8" stopOpacity={0.85} />
                        <stop offset="1" stopColor="#FFF2A8" stopOpacity={0.22} />
                      </linearGradient>
                    </defs>
                    <polygon points={`${lens[0] - 10},${lens[1]} ${tx - 92},836 ${tx + 92},836 ${lens[0] + 10},${lens[1]}`} fill="url(#flash5)" />
                    <ellipse cx={tx} cy={836} rx={96} ry={16} fill="#FFF6C8" opacity={0.5} />
                  </Svg>
                )}
                <Pic src={PO('l04_3')} x={930} y={340} h={100} flip rot={-30} sc={pop(f, rk + 4)} />
              </>
            )}
          </div>
          </Clip>
        )}
        <Burst f={f} at={catchF} x={800} y={700} r={60} color={COL.yellow} n={9} />
        <BigText f={f} at={ms + 4} x={500} y={600} text="?" size={64} color="#C3C8D6" />
        {/* bubbles stay outside the camera */}
        <SBub f={f} a={kn + 22} out={up} x={880} y={410} w={250} h={84} lines={['nginx 1.12']} mono size={30} tx={MW_D1[0] - 40} ty={MW_D1[1] - 20} />
        <SBub f={f} a={up + 2} out={rk} x={880} y={410} w={270} h={96} lines={['nginx: updated']} ru="обновлён" mono size={28} bg="#DFF5E1" tx={MW_D1[0] - 40} ty={MW_D1[1] - 20} />
        <SBub f={f} a={od} out={up + 56} x={588} y={470} w={268} h={96} lines={['1.12: known hole']} ru="старая — с дырой" size={26} tx={630} ty={590} />
        <Chip f={f} a={rk + 6} x={1340} y={330} en="chkrootkit" ru="ищет руткиты" mono size={30} />
        <TCs f={f} cards={[
          {a: ys, term: 'Linux malware', def: 'Linux is better protected, but not immune. It is attacked through services: an out-of-date server has known holes.', ru: 'ломают через старые службы', hl: ['not immune', 'services', 'out-of-date']},
          {a: rk, term: 'chkrootkit', def: 'Checks the computer for known rootkits. Not 100% reliable.', ru: 'ищет руткиты, но не всех', hl: ['known rootkits', 'Not 100% reliable']},
        ]} />
        {updated && null}
      </>
    );
  },
  bot: (f) => {
    const ak = C('s06.ask'), ys = C('b34.yes'), kn = C('b34.knock'), od = C('b34.old'), up = C('b34.upd'), rk = C('b35.rk'), ms = C('b35.miss');
    return B({
      pose: ps(f, [[0, 'idle'], [ak, 'think'], [ys, 'explain'], [kn + 20, 'point'], [od, 'explain'], [up, 'cheer'], [rk, 'point'], [ms, 'think']]),
      emo: em(f, [[0, 'neutral'], [od, 'worried'], [up, 'happy'], [rk, 'neutral'], [ms, 'worried']]),
      gaze: gz(f, [[0, STU_EYE()], [ys, [620, 700]], [kn + 20, [880, 410]], [od, [600, 470]], [up, [1210, 500]], [rk, [860, 600]], [ms, [500, 700]]]),
    });
  },
  stu: (f) => {
    const ak = C('s06.ask'), od = C('b34.old'), up = C('b34.upd'), rk = C('b35.rk'), ms = C('b35.miss');
    return S({
      pose: ps(f, [[0, 'idle'], [ak - 4, 'hand'], [ak + 50, 'idle'], [up + 10, 'thumb'], [rk, 'idle'], [ms + 4, 'shrug']]),
      emo: em(f, [[0, 'neutral'], [ak, 'think'], [od, 'worried'], [up, 'happy'], [rk, 'surprised'], [ms, 'worried']]),
      gaze: gz(f, [[0, BOT_EYE()], [od, [600, 470]], [up, [1210, 500]], [rk, [800, 700]], [ms, [500, 700]]]),
      jump: hop(f, up + 10, 14, 26),
    });
  },
};

/* =================================================================== 13 RECAP: four cards */
type RCard = {pics: [string, number, number, number][]; extra?: number; en: string[]; ru: string[]};
const RCARDS: RCard[] = [
  {pics: [[L('toy_tower'), 66, 140, 130], [L('toy_kit'), 150, 178, 74]], en: ['Onion watches,', 'Kali attacks to test'], ru: ['сторожит · проверяет атакой']},
  {pics: [[L('machine_out'), 62, 112, 58], [L('machine_sieve'), 142, 168, 64]], extra: 1, en: ['Pipe: output →', 'input of the next'], ru: ['конвейер команд']},
  {pics: [], extra: 2, en: ['user · group · other', 'root overrides all'], ru: ['хозяину, отделу, остальным']},
  {pics: [[PO('l14_1'), 82, 132, 130]], extra: 3, en: ['Update,', 'disable the unused'], ru: ['обновляй, лишнее выключай']},
];
const RPOS: P2[] = [[690, 400], [1250, 400], [690, 700], [1250, 700]];
const recap: SceneDef = {
  id: 'recap',
  tint: ['#EEF1FB', '#D9DFF5'],
  Stage: ({f}) => {
    const r = [C('b36.r1'), C('b36.r2'), C('b36.r3'), C('b36.r4')], got = C('s07.got'), nx = C('b37.next');
    const away = prog(f, nx, 16);
    const cur = r.reduce((k, a, i) => (f >= a ? i : k), -1);
    const ring: {n: React.ReactNode; a: number}[] = [];
    return (
      <>
        <TC f={f} a={r[0] - 10} out={nx} term="Remember" ru="запомни главное" small />
        {away < 1 && RPOS.map(([x, y], i) => {
          if (f < r[i]) return null;
          const p = prog(f, r[i], 12);
          const glow = i === cur && f < got;
          const bounce = hop(f, got + i * 3, 12, 16);
          const c = RCARDS[i];
          return (
            <div key={i} style={{position: 'absolute', left: x - 270, top: y - 135 + 40 * away + bounce, width: 540, height: 270, transform: `scaleX(${Math.max(0.02, p)})`, opacity: (1 - away) * clamp01(p * 3), background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 22, boxSizing: 'border-box', boxShadow: glow ? `0 0 0 7px ${COL.yellow}, 0 8px 0 rgba(33,41,63,0.10)` : '0 8px 0 rgba(33,41,63,0.10)', fontFamily: FONT}}>
              {c.pics.map(([src, px, py, ph], k) => <Pic key={k} src={src} x={px} y={py} h={ph} rot={glow ? osc(f, 1.2, 3, k) : 0} />)}
              {c.extra === 1 && (
                <svg width={200} height={260} style={{position: 'absolute', left: 0, top: 0}}>
                  <line x1={98} y1={138} x2={128} y2={130} stroke={NAVY} strokeWidth={9} strokeLinecap="round" />
                  <line x1={98} y1={138} x2={128} y2={130} stroke="#596582" strokeWidth={4} strokeLinecap="round" />
                </svg>
              )}
              {c.extra === 2 && (
                <>
                  <div style={{position: 'absolute', left: 14, top: 64, width: 176, height: 50, background: '#1D2333', border: `3px solid ${NAVY}`, borderRadius: 10, boxSizing: 'border-box', fontFamily: MONO, fontWeight: 800, fontSize: 22, lineHeight: '44px', textAlign: 'center', whiteSpace: 'pre'}}>
                    <span style={{color: '#8FB2FF'}}>rwx</span><span style={{color: '#7FE0AE'}}> r-x</span><span style={{color: '#C3C8D6'}}> ---</span>
                  </div>
                  <Ic n="crown" x={100} y={180} s={70} rot={glow ? osc(f, 1.2, 4) : 0} />
                </>
              )}
              {c.extra === 3 && <Ic n="update" x={160} y={196} s={56} rot={glow ? (f - r[3]) * 5 : 0} />}
              <div style={{position: 'absolute', left: 202, top: 0, width: 322, height: 262, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
                {c.en.map((t, k) => <div key={k} style={{fontSize: 27, fontWeight: 800, color: NAVY, lineHeight: 1.16, whiteSpace: 'nowrap'}}>{t}</div>)}
                <div style={{height: 6}} />
                {c.ru.map((t, k) => <div key={k} style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.2, whiteSpace: 'nowrap'}}>{t}</div>)}
              </div>
              <div style={{position: 'absolute', left: -14, top: -14, width: 42, height: 42, borderRadius: 21, background: COL.yellow, border: `4px solid ${NAVY}`, boxSizing: 'border-box', textAlign: 'center', fontSize: 22, fontWeight: 900, color: NAVY, lineHeight: '34px'}}>{i + 1}</div>
            </div>
          );
        })}
        {/* lead-out: all the devices of the company, and a magnifier that looks for holes */}
        {f >= nx + 16 && (
          <>
            <Svg op={fadeIn(f, nx + 16, 12)}>
              {([[640, 430], [1280, 432], [640, 700], [1290, 700], [960, 760]] as P2[]).map(([x, y], k) => <line key={k} x1={960} y1={510} x2={x} y2={y} stroke="#9AA6C2" strokeWidth={5} strokeDasharray="12 10" strokeDashoffset={-f} />)}
            </Svg>
            <Laptop x={640} y={430} w={190} h={122} sc={pop(f, nx + 16)} />
            <Ic n="phone" x={1280} y={432} s={160} sc={pop(f, nx + 20)} />
            <Pic src={PO('l10_5')} x={640} y={700} h={150} sc={pop(f, nx + 24)} />
            <Pic src={PO('l14_1')} x={1290} y={700} h={190} sc={pop(f, nx + 28)} />
            <Pic src={K('factory')} x={960} y={850} h={190} bottom sc={pop(f, nx + 32)} />
            <Ic n="search" x={960 + 30 * Math.cos((f - nx) / 14)} y={510 + 24 * Math.sin((f - nx) / 14)} s={170} sc={pop(f, nx + 38)} />
          </>
        )}
        {ring.length > 0 && null}
      </>
    );
  },
  bot: (f) => {
    const r = [C('b36.r1'), C('b36.r2'), C('b36.r3'), C('b36.r4')], s7 = LS('s07'), nx = C('b37.next');
    return B({
      pose: ps(f, [[0, 'explain'], [r[0] + 4, 'point'], [r[1] - 2, 'explain'], [r[1] + 4, 'point'], [r[2] - 2, 'explain'], [r[2] + 4, 'point'], [r[3] - 2, 'explain'], [r[3] + 4, 'point'], [s7, 'idle'], [nx, 'wave'], [nx + 30, 'point']]),
      emo: em(f, [[0, 'neutral'], [s7, 'happy'], [nx + 30, 'neutral']]),
      gaze: gz(f, [[0, [690, 400]], [r[1], [1250, 400]], [r[2], [690, 700]], [r[3], [1250, 700]], [s7, STU_EYE()], [nx + 30, [960, 560]]]),
    });
  },
  stu: (f) => {
    const got = C('s07.got'), nx = C('b37.next');
    return S({
      pose: ps(f, [[0, 'think'], [got, 'thumb'], [nx, 'idle']]),
      emo: em(f, [[0, 'think'], [got, 'happy'], [nx, 'surprised']]),
      gaze: gz(f, [[0, [960, 550]], [got, BOT_EYE()], [nx, [960, 600]]]),
      jump: hop(f, got, 16, 40),
    });
  },
};

export const LP05: LectureDef = {
  id: 'lp05',
  num: 5,
  title: 'Linux',
  titleRu: 'система для серверов',
  tl: TLJ,
  dir: 'lp05',
  man: {},
  scenes: [linux, distros, shell, pipe, server, config, perms, links, harden, packages, procs, malware, recap],
};
