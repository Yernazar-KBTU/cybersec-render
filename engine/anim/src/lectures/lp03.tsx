/* Part 3 of the main video: Wireless and Network Devices. 13 scenes, one big metaphor each. */
import React from 'react';
import {Img, staticFile} from 'remotion';
import SIZES from '../data/img_sizes.json';
import TLJ from '../data/lp03_timeline.json';
import {C, COL, LE, LS, NAVY, at, clamp01, fadeIn, lerp, osc, pop, prog, scene, soft} from '../lib/anim';
import {BigText, Burst, Check, FONT, HL, HText, StampX} from '../lib/ui';
import {Ic, Packet, Phone, Steps, VS} from '../lib/kit';
import {Emo} from '../lib/Char';
import {B, BOT_EYE, LectureDef, S, STU_EYE, SceneDef} from '../scenes/common';

/* ------------------------------------------------------------------ small helpers */
type P2 = [number, number];
const SZ = SIZES as unknown as Record<string, [number, number]>;
const GR = '#66728C';
const CYAN = '#2FB8E8';
const ORANGE = '#FF8A3D';
/** estimated aspects (w / h) of the new objects, used until img_sizes.json knows them */
const EST: Record<string, number> = {
  club: 1.0, host: 0.8, laptop_walk: 0.85, laptop_b: 0.85, ap: 1.1, home_router: 1.4, remote_hand: 1.2, jammer: 0.75, microwave: 1.45,
  fence: 1.6, notebook: 1.4, latch: 1.3, padlock: 0.8, steel_lock: 0.85, smart_lock: 0.55, leaver: 0.7, cafe: 1.0,
  gate: 0.75, cctv_desk: 1.15, guard: 0.95, switch: 2.5, passenger: 0.6, suspect: 0.65, pipe: 7.0, home: 1.0,
};
const ar = (src: string) => (SZ[src] ? SZ[src][0] / SZ[src][1] : EST[src.split('/')[1]] ?? 1);
const wOf = (src: string, h: number) => h * ar(src);
const L = (n: string) => 'lp03/' + n;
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
const shk = (f: number, a: number, d = 14, amp = 8) => (f >= a && f < a + d ? Math.sin((f - a) * 2.3) * amp * (1 - (f - a) / d) : 0);
const walkBob = (f: number, on: boolean, amp = 6) => (on ? -Math.abs(Math.sin(f * 0.42)) * amp : 0);
const walkRot = (f: number, on: boolean, amp = 3) => (on ? Math.sin(f * 0.42) * amp : 0);
const st0 = (id: string) => scene(id).startF;
/** points along a polyline at fraction t (0..1) */
const along = (pts: P2[], t: number): P2 => {
  const seg: number[] = [];
  let tot = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
  let k = clamp01(t) * tot;
  for (let i = 0; i < seg.length; i++) {
    if (k <= seg[i] || i === seg.length - 1) { const q = seg[i] ? Math.min(1, k / seg[i]) : 0; return [lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q)]; }
    k -= seg[i];
  }
  return pts[pts.length - 1];
};
const polyD = (pts: P2[]) => pts.map(([x, y], i) => (i ? 'L ' : 'M ') + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ');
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
/** cubic bezier from s to e drawn to fraction t: path + end point */
const cubicTo = (s: P2, c1: P2, c2: P2, e: P2, t: number) => {
  const pt = (u: number): P2 => {
    const v = 1 - u;
    return [v * v * v * s[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * e[0], v * v * v * s[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * e[1]];
  };
  let d = '';
  for (let i = 0; i <= 24; i++) { const q = pt((i / 24) * clamp01(t)); d += (i ? ' L ' : 'M ') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }
  return {d, e: pt(clamp01(t))};
};
/** stage clip for radio rings: x 380–1560, y 262–850 */
const CLIP = 'inset(262px 360px 230px 380px)';

const Svg: React.FC<{op?: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({op = 1, children, style}) =>
  op <= 0 ? null : <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: Math.min(1, op), ...style}}>{children}</svg>;
/** full-stage group: transform around (ox, oy) */
const Grp: React.FC<{sc?: number; op?: number; ox?: number; oy?: number; rot?: number; dx?: number; dy?: number; filter?: string; children?: React.ReactNode}> = ({sc = 1, op = 1, ox = 960, oy = 540, rot = 0, dx = 0, dy = 0, filter, children}) =>
  op <= 0.001 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: Math.min(1, op), transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${sc})`, transformOrigin: `${ox}px ${oy}px`, filter}}>{children}</div>
  );
/** picture by path with its real aspect (estimated until it is measured) */
function P({src, x, y, h, bottom = false, sc = 1, op = 1, rot = 0, flip = false, style}: {src: string; x: number; y: number; h: number; bottom?: boolean; sc?: number; op?: number; rot?: number; flip?: boolean; style?: React.CSSProperties}) {
  if (op <= 0 || sc <= 0.001 || h <= 0) return null;
  const w = wOf(src, h);
  return <Img src={staticFile(src + '.png')} style={{position: 'absolute', left: x - w / 2, top: bottom ? y - h : y - h / 2, width: w, height: h, opacity: Math.min(1, op), transformOrigin: bottom ? '50% 100%' : '50% 50%', transform: `rotate(${rot}deg) scale(${sc * (flip ? -1 : 1)}, ${sc})`, ...style}} />;
}

/** label chip centred at (x, y): EN bold over a small RU line */
function Chip({f, a, out, x, y, en, ru, dot, g = 0, gc = COL.yellow, w, size = 28, bg = '#fff', col = NAVY, strike = 0, icon}: {f: number; a: number; out?: number; x: number; y: number; en: string; ru?: string; dot?: string; g?: number; gc?: string; w?: number; size?: number; bg?: string; col?: string; strike?: number; icon?: React.ReactNode}) {
  if (f < a) return null;
  const p = pop(f, a, 180, 13);
  const op = out !== undefined ? outF(f, out) : 1;
  if (op <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p * (1 + 0.07 * g)})`, opacity: op * clamp01(p * 2), fontFamily: FONT, whiteSpace: 'nowrap'}}>
      <div style={{position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, width: w, boxSizing: 'border-box', background: bg, border: `3px solid ${NAVY}`, borderRadius: 16, padding: '4px 18px 6px', boxShadow: `0 0 0 ${7 * g}px ${gc}99, 0 5px 0 rgba(33,41,63,0.10)`}}>
        {dot && <div style={{width: 18, height: 18, borderRadius: 9, background: dot, border: `3px solid ${NAVY}`, flex: 'none'}} />}
        {icon}
        <div style={{textAlign: 'center'}}>
          <div style={{fontSize: size, fontWeight: 800, color: col, lineHeight: 1.08}}>{en}</div>
          {ru && <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.15}}>{ru}</div>}
        </div>
        {strike > 0 && <div style={{position: 'absolute', left: 10, top: '50%', width: `calc(${strike * 100}% - 20px)`, height: 6, marginTop: -3, borderRadius: 3, background: COL.red}} />}
      </div>
    </div>
  );
}

/** compact term card at the top (y 18 to at most ~207): term, slide definition, RU line */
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

/** speech bubble box centred at (x, y) with a tail to (tx, ty) */
function SBub({f, a, out, x, y, w, h, lines, tx, ty, size = 27, bg = '#fff', col = NAVY}: {f: number; a: number; out?: number; x: number; y: number; w: number; h: number; lines: React.ReactNode[]; tx?: number; ty?: number; size?: number; bg?: string; col?: string}) {
  if (f < a) return null;
  const p = pop(f, a, 200, 12);
  const op = out !== undefined ? outF(f, out, 6) : 1;
  if (op <= 0) return null;
  let tail: React.ReactNode = null;
  if (tx !== undefined && ty !== undefined) {
    const bx = Math.max(x - w / 2 + 40, Math.min(x + w / 2 - 40, lerp(x, tx, 0.6)));
    const by = ty > y ? y + h / 2 - 3 : y - h / 2 + 3;
    tail = <path d={`M ${bx - 15} ${by} L ${tx} ${ty} L ${bx + 15} ${by}`} fill={bg} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />;
  }
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: op, transform: `scale(${p})`, transformOrigin: `${tx ?? x}px ${ty ?? y}px`}}>
      {tail && <Svg>{tail}</Svg>}
      <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', background: bg, border: `4px solid ${NAVY}`, borderRadius: 22, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, textAlign: 'center', boxShadow: '0 6px 0 rgba(33,41,63,0.10)'}}>
        {lines.map((t, i) => <div key={i} style={{fontSize: size, fontWeight: 800, color: col, lineHeight: 1.15, whiteSpace: 'nowrap'}}>{t}</div>)}
      </div>
    </div>
  );
}

/** smoke / dust puff (svg group) */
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
/** dust puffs left and right of a landing point */
const Dust: React.FC<{f: number; a: number; x: number; y: number; spread?: number}> = ({f, a, x, y, spread = 70}) => {
  if (f < a || f > a + 18) return null;
  const q = (f - a) / 18;
  return (
    <Svg>
      <Puff x={x - spread * (0.6 + 0.5 * q)} y={y - 10 - 10 * q} r={12 + 8 * q} op={1 - q} col="#F4F1EA" />
      <Puff x={x + spread * (0.6 + 0.5 * q)} y={y - 10 - 10 * q} r={12 + 8 * q} op={1 - q} col="#F4F1EA" />
    </Svg>
  );
};

/** Wi-Fi radio rings: thin circles expanding from (x, y); drawn first (behind the art), clipped to the stage */
function Rings({f, a, x, y, col = CYAN, r0 = 40, r1 = 440, per = 54, n = 3, op = 1, w = 4, b}: {f: number; a: number; x: number; y: number; col?: string; r0?: number; r1?: number; per?: number; n?: number; op?: number; w?: number; b?: number}) {
  if (f < a || op <= 0.01) return null;
  const end = b ?? 1e9;
  const rs: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const s0 = a + (i * per) / n;
    if (f < s0) continue;
    const stc = s0 + Math.floor((f - s0) / per) * per;
    if (stc > end) continue;
    const q = (f - stc) / per;
    rs.push(<circle key={i} cx={x} cy={y} r={lerp(r0, r1, q)} fill="none" stroke={col} strokeWidth={w} opacity={0.42 * (1 - q) * Math.min(1, q * 5) * op} />);
  }
  return <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, clipPath: CLIP}}>{rs}</svg>;
}

/** small Wi-Fi mark: dot + 3 arcs (n arcs lit), optional red slash and «?» badge */
function WiFi({x, y, s = 60, col = COL.blue, n = 3, slash = 0, op = 1, sc = 1, q = 0, rot = 0}: {x: number; y: number; s?: number; col?: string; n?: number; slash?: number; op?: number; sc?: number; q?: number; rot?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  const rr = [10, 19, 28];
  const arc = (r: number) => `M ${(-r * 0.74).toFixed(1)} ${(14 - r * 0.67).toFixed(1)} A ${r} ${r} 0 0 1 ${(r * 0.74).toFixed(1)} ${(14 - r * 0.67).toFixed(1)}`;
  return (
    <svg width={s} height={s} viewBox="-32 -30 64 64" style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', opacity: Math.min(1, op), transform: `rotate(${rot}deg) scale(${sc})`}}>
      <circle cx={0} cy={2} r={31} fill="#fff" stroke={NAVY} strokeWidth={3} />
      {rr.map((r, i) => <path key={'o' + i} d={arc(r)} stroke={NAVY} strokeWidth={8.5} fill="none" strokeLinecap="round" />)}
      {rr.map((r, i) => <path key={'c' + i} d={arc(r)} stroke={i < n ? col : '#D3D9E4'} strokeWidth={4.5} fill="none" strokeLinecap="round" />)}
      <circle cx={0} cy={14} r={5} fill={col} stroke={NAVY} strokeWidth={3} />
      {slash > 0 && <line x1={-22} y1={-18} x2={-22 + 44 * slash} y2={-18 + 40 * slash} stroke={COL.red} strokeWidth={7} strokeLinecap="round" />}
      {q > 0 && <g transform={`translate(26 -22) scale(${q})`}><circle r={13} fill={COL.yellow} stroke={NAVY} strokeWidth={3} /><text y={7} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={19} fill={NAVY}>?</text></g>}
    </svg>
  );
}

/** winged envelope = a packet flying by radio */
const WEnv: React.FC<{x: number; y: number; h?: number; op?: number; rot?: number; flip?: boolean; filter?: string}> = ({x, y, h = 46, op = 1, rot = 0, flip, filter}) =>
  <P src={PO('l12_8')} x={x} y={y} h={h} op={op} rot={rot} flip={flip} style={filter ? {filter} : undefined} />;

/** small round badge with a lock (closed = green, open = red) */
const LockBadge: React.FC<{x: number; y: number; s?: number; open?: boolean; col?: string; sc?: number; op?: number}> = ({x, y, s = 30, open = false, col, sc = 1, op = 1}) =>
  sc <= 0.001 || op <= 0 ? null : (
    <svg width={s} height={s} viewBox="-16 -16 32 32" style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', opacity: op, transform: `scale(${sc})`}}>
      <circle r={15} fill={col ?? (open ? COL.red : COL.green)} stroke={NAVY} strokeWidth={2.5} />
      <path d={open ? 'M -5 -2 V -6 A 5 5 0 0 1 5 -7' : 'M -5 -2 V -6 A 5 5 0 0 1 5 -6 V -2'} fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" />
      <rect x={-7.5} y={-2.5} width={15} height={11} rx={2.5} fill="#fff" />
    </svg>
  );

/** brass number token */
const Token: React.FC<{x: number; y: number; r?: number; op?: number; sc?: number; rot?: number}> = ({x, y, r = 30, op = 1, sc = 1, rot = 0}) =>
  op <= 0 || sc <= 0.001 ? null : (
    <svg width={2 * r + 10} height={2 * r + 10} viewBox={`${-r - 5} ${-r - 5} ${2 * r + 10} ${2 * r + 10}`} style={{position: 'absolute', left: x - r - 5, top: y - r - 5, overflow: 'visible', opacity: op, transform: `rotate(${rot}deg) scale(${sc})`}}>
      <circle r={r} fill="#E2A93F" stroke={NAVY} strokeWidth={4} />
      <circle r={r * 0.74} fill="#F7CF6C" stroke="#B98626" strokeWidth={2.5} />
      <circle cx={0} cy={-r * 0.84} r={r * 0.13} fill="#fff" stroke={NAVY} strokeWidth={2.5} />
      <text y={r * 0.37} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={r * 1.05} fill={NAVY}>7</text>
    </svg>
  );

/** gold membership card with a photo and «••••» */
const MCard: React.FC<{x: number; y: number; op?: number; sc?: number; rot?: number; glow?: number}> = ({x, y, op = 1, sc = 1, rot = 0, glow = 0}) =>
  op <= 0 || sc <= 0.001 ? null : (
    <svg width={110} height={70} viewBox="0 0 110 70" style={{position: 'absolute', left: x - 55, top: y - 35, overflow: 'visible', opacity: op, transform: `rotate(${rot}deg) scale(${sc})`, filter: glowF(COL.yellow, glow)}}>
      <rect x={2} y={2} width={106} height={66} rx={10} fill="#F7CF6C" stroke={NAVY} strokeWidth={4} />
      <rect x={4} y={13} width={102} height={9} fill="#E2A93F" />
      <rect x={12} y={29} width={26} height={31} rx={4} fill="#9AD3F2" stroke={NAVY} strokeWidth={3} />
      <circle cx={25} cy={40} r={6} fill="#fff" stroke={NAVY} strokeWidth={2} />
      <path d="M 16 58 Q 25 47 34 58" fill="#fff" stroke={NAVY} strokeWidth={2} />
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={53 + i * 14} cy={45} r={5} fill={glow > 0.3 ? COL.green : NAVY} />)}
    </svg>
  );

/** ear listening to the air: wave arcs drift into it from the right */
function Ear({f, x, y, s = 80, op = 1, sc = 1, waves = 1}: {f: number; x: number; y: number; s?: number; op?: number; sc?: number; waves?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  return (
    <svg width={s} height={s} viewBox="-40 -40 80 80" style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', opacity: op, transform: `scale(${sc})`}}>
      <path d="M -6 -32 C -26 -32 -30 -12 -26 2 C -22 14 -12 16 -12 26 C -12 34 -2 37 4 31 C 9 26 5 19 10 13 C 18 4 22 -6 18 -18 C 14 -28 6 -32 -6 -32 Z" fill="#F4C7A1" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -6 -18 C -16 -18 -18 -6 -12 0 C -8 4 -10 10 -6 14" fill="none" stroke={NAVY} strokeWidth={3.2} strokeLinecap="round" />
      <path d="M -2 -10 C 4 -8 4 0 -2 2" fill="none" stroke="#D99A74" strokeWidth={3} strokeLinecap="round" />
      {waves > 0 && [0, 1, 2].map((i) => {
        const q = (((f / 22) + i / 3) % 1 + 1) % 1;
        const r = 30 - 18 * q;
        return <path key={i} d={`M ${36 - 18 * q} ${-r * 0.7} Q ${44 - 18 * q} 0 ${36 - 18 * q} ${r * 0.7}`} transform="translate(0 -4)" fill="none" stroke={CYAN} strokeWidth={4} strokeLinecap="round" opacity={waves * Math.min(1, (1 - q) * 3) * Math.min(1, q * 4)} />;
      })}
    </svg>
  );
}

/** hourglass with running sand */
function Hourglass({f, x, y, s = 54, op = 1, sc = 1}: {f: number; x: number; y: number; s?: number; op?: number; sc?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  const q = ((f / 60) % 1 + 1) % 1;
  return (
    <svg width={s} height={s} viewBox="-25 -30 50 60" style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', opacity: op, transform: `scale(${sc}) rotate(${osc(f, 2, 4)}deg)`}}>
      <path d="M -15 -24 L 15 -24 L 2 0 L 15 24 L -15 24 L -2 0 Z" fill="#E8F4FF" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
      <path d={`M ${-11 + 9 * q} ${-20 + 16 * q} L ${11 - 9 * q} ${-20 + 16 * q} L 0 -2 Z`} fill={COL.yellow} />
      <path d={`M -12 22 L 12 22 L ${6 - 5 * q} ${22 - 10 - 8 * q} L ${-6 + 5 * q} ${22 - 10 - 8 * q} Z`} fill={COL.yellow} />
      <line x1={0} y1={0} x2={0} y2={20} stroke={COL.yellow} strokeWidth={2} strokeDasharray="3 3" strokeDashoffset={-f} />
      <rect x={-19} y={-29} width={38} height={7} rx={3} fill="#C98B55" stroke={NAVY} strokeWidth={3} />
      <rect x={-19} y={22} width={38} height={7} rx={3} fill="#C98B55" stroke={NAVY} strokeWidth={3} />
    </svg>
  );
}

/** wrench (svg) */
const Wrench: React.FC<{x: number; y: number; s?: number; rot?: number; op?: number; sc?: number}> = ({x, y, s = 60, rot = -40, op = 1, sc = 1}) =>
  op <= 0 || sc <= 0.001 ? null : (
    <svg width={s} height={s} viewBox="-32 -32 64 64" style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', opacity: op, transform: `rotate(${rot}deg) scale(${sc})`}}>
      <rect x={-6} y={-5} width={34} height={10} rx={5} fill="#AEB8CC" stroke={NAVY} strokeWidth={3.5} />
      <path d="M -10 -11 A 13 13 0 1 0 -10 11 L -10 5 L -20 5 L -20 -5 L -10 -5 Z" fill="#C9D1E0" stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
    </svg>
  );

/** spinning gear */
const Gear: React.FC<{x: number; y: number; s?: number; rot?: number; op?: number; sc?: number; col?: string}> = ({x, y, s = 34, rot = 0, op = 1, sc = 1, col = COL.green}) =>
  op <= 0 || sc <= 0.001 ? null : (
    <svg width={s} height={s} viewBox="-20 -20 40 40" style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', opacity: op, transform: `rotate(${rot}deg) scale(${sc})`}}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <rect key={a} x={-4} y={-18} width={8} height={9} rx={2} fill={col} stroke={NAVY} strokeWidth={2.5} transform={`rotate(${a})`} />)}
      <circle r={12} fill={col} stroke={NAVY} strokeWidth={3} />
      <circle r={4.5} fill="#fff" stroke={NAVY} strokeWidth={2.5} />
    </svg>
  );

/** signal bars: n of 4 filled */
const Bars: React.FC<{x: number; y: number; n: number; col?: string; op?: number; sc?: number}> = ({x, y, n, col = COL.green, op = 1, sc = 1}) =>
  op <= 0 || sc <= 0.001 ? null : (
    <svg width={56} height={46} viewBox="0 0 56 46" style={{position: 'absolute', left: x - 28, top: y - 23, overflow: 'visible', opacity: op, transform: `scale(${sc})`}}>
      {[0, 1, 2, 3].map((i) => {
        const hh = 12 + i * 10, k = clamp01(n - i);
        return (
          <g key={i}>
            <rect x={3 + i * 13} y={44 - hh} width={10} height={hh} rx={3} fill="#D3D9E4" stroke={NAVY} strokeWidth={3} />
            {k > 0 && <rect x={4.5 + i * 13} y={44 - hh * k + 1.5} width={7} height={hh * k - 3} rx={2} fill={col} />}
          </g>
        );
      })}
    </svg>
  );

/** radar with a rotating beam and an optional red blip */
function Radar({f, x, y, r = 60, op = 1, sc = 1, blip = 0}: {f: number; x: number; y: number; r?: number; op?: number; sc?: number; blip?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  const a = (f * 12) % 360;
  const rad = (d: number) => (d * Math.PI) / 180;
  return (
    <svg width={2 * r + 12} height={2 * r + 12} viewBox={`${-r - 6} ${-r - 6} ${2 * r + 12} ${2 * r + 12}`} style={{position: 'absolute', left: x - r - 6, top: y - r - 6, overflow: 'visible', opacity: op, transform: `scale(${sc})`}}>
      <circle r={r} fill="#1F4A3A" stroke={NAVY} strokeWidth={5} />
      {[0.33, 0.66].map((k) => <circle key={k} r={r * k} fill="none" stroke="#6FE0A0" strokeWidth={2} opacity={0.6} />)}
      <line x1={-r} y1={0} x2={r} y2={0} stroke="#6FE0A0" strokeWidth={2} opacity={0.5} />
      <line x1={0} y1={-r} x2={0} y2={r} stroke="#6FE0A0" strokeWidth={2} opacity={0.5} />
      <path d={`M 0 0 L ${r * Math.cos(rad(a))} ${r * Math.sin(rad(a))} A ${r} ${r} 0 0 0 ${r * Math.cos(rad(a - 40))} ${r * Math.sin(rad(a - 40))} Z`} fill="#6FE0A0" opacity={0.45} />
      <line x1={0} y1={0} x2={r * Math.cos(rad(a))} y2={r * Math.sin(rad(a))} stroke="#B8FFD5" strokeWidth={3} />
      {blip > 0 && <circle cx={r * 0.5} cy={-r * 0.3} r={7 * blip + 2 * Math.abs(Math.sin(f / 4))} fill={COL.red} stroke="#fff" strokeWidth={2} />}
    </svg>
  );
}

/** magnifier */
const Magnifier: React.FC<{x: number; y: number; s?: number; rot?: number; op?: number; glint?: number}> = ({x, y, s = 60, rot = -30, op = 1, glint = 0}) =>
  op <= 0 ? null : (
    <svg width={s} height={s} viewBox="-30 -30 60 60" style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', opacity: op, transform: `rotate(${rot}deg)`}}>
      <rect x={-4} y={12} width={8} height={18} rx={3} fill="#8E5A34" stroke={NAVY} strokeWidth={3} />
      <circle cx={0} cy={-4} r={16} fill="rgba(190,230,255,0.55)" stroke={NAVY} strokeWidth={4.5} />
      <path d="M -8 -12 A 10 10 0 0 1 2 -16" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" />
      {glint > 0 && <path d="M 0 -4 m -9 0 l 18 0 m -9 -9 l 0 18" stroke={COL.red} strokeWidth={3} opacity={glint} strokeLinecap="round" />}
    </svg>
  );

/** small laptop (svg), w = width; screen colour */
const LapSvg: React.FC<{x: number; y: number; w?: number; scr?: string; op?: number; sc?: number; type?: number; f?: number}> = ({x, y, w = 120, scr = '#BFD9FF', op = 1, sc = 1, type = 0, f = 0}) => {
  if (op <= 0 || sc <= 0.001) return null;
  const h = w * 0.62, sh = h * 0.82;
  return (
    <svg width={w + 20} height={h + 10} viewBox={`-10 0 ${w + 20} ${h + 10}`} style={{position: 'absolute', left: x - w / 2 - 10, top: y - h / 2, overflow: 'visible', opacity: op, transform: `scale(${sc})`, transformOrigin: '50% 100%'}}>
      <rect x={w * 0.08} y={2} width={w * 0.84} height={sh} rx={6} fill="#3B4766" stroke={NAVY} strokeWidth={3.5} />
      <rect x={w * 0.13} y={7} width={w * 0.74} height={sh - 10} rx={3} fill={scr} />
      {type > 0 && [0, 1, 2].map((i) => <rect key={i} x={w * 0.19} y={13 + i * (sh - 20) / 3.2} width={(w * 0.6) * (0.4 + 0.6 * Math.abs(Math.sin((f + i * 9) / 7)))} height={Math.max(3, sh * 0.1)} rx={2} fill="#fff" opacity={0.8} />)}
      <path d={`M -6 ${sh + 2} L ${w + 6} ${sh + 2} L ${w - 2} ${h} L 2 ${h} Z`} fill="#AEB8CC" stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
    </svg>
  );
};

/** framed window x 395–1545, y 255–845: the camera zooms the art inside; the border stays */
const FX0 = 418, FX1 = 1545, FY0 = 255, FY1 = 845;
function Frame({f, a, s = 1, ox = 960, oy = 560, children}: {f: number; a: number; s?: number; ox?: number; oy?: number; children: React.ReactNode}) {
  const op = fadeIn(f, a, 10);
  if (op <= 0) return null;
  return (
    <div style={{position: 'absolute', left: FX0, top: FY0, width: FX1 - FX0, height: FY1 - FY0, borderRadius: 24, overflow: 'hidden', opacity: op, boxShadow: '0 8px 0 rgba(33,41,63,0.10)'}}>
      <div style={{position: 'absolute', left: -FX0, top: -FY0, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: `${ox}px ${oy}px`}}>{children}</div>
      <div style={{position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, border: `5px solid ${NAVY}`, borderRadius: 24, boxSizing: 'border-box'}} />
    </div>
  );
}

/* ------------------------------------------------------------------ the club (Wi-Fi network): sign board = SSID */
const SIGN_TXT = 'Ponchik-Office';
/** board and door inside the club picture, fractions of its box (measured on the cut picture) */
const CL_SIGN = {x0: 0.2, x1: 0.8, y0: 0.272, y1: 0.4};
const CL_DOOR = {x0: 0.375, x1: 0.625, y0: 0.52, y1: 0.84};
const CL_ROOF = 0.03;
const clubGeo = (x: number, by: number, h: number, flip = false) => {
  const w = wOf(L('club'), h), left = x - w / 2, top = by - h;
  const fx = (k: number) => left + w * (flip ? 1 - k : k);
  return {
    w, left, top,
    sign: {x0: Math.min(fx(CL_SIGN.x0), fx(CL_SIGN.x1)), x1: Math.max(fx(CL_SIGN.x0), fx(CL_SIGN.x1)), y0: top + h * CL_SIGN.y0, y1: top + h * CL_SIGN.y1},
    door: {x0: Math.min(fx(CL_DOOR.x0), fx(CL_DOOR.x1)), x1: Math.max(fx(CL_DOOR.x0), fx(CL_DOOR.x1)), y0: top + h * CL_DOOR.y0, y1: top + h * CL_DOOR.y1},
    roof: [x, top + h * CL_ROOF] as P2,
  };
};
type ClubO = {x: number; by: number; h: number; flip?: boolean; op?: number; dy?: number; txt?: number; flare?: number; cover?: number; door?: number; filter?: string; src?: string};
function Club(o: ClubO) {
  const op = o.op ?? 1;
  if (op <= 0) return null;
  const g = clubGeo(o.x, o.by, o.h, o.flip);
  const s = g.sign, sw = s.x1 - s.x0, sh = s.y1 - s.y0;
  const fs = Math.min(sh * 0.66, sw / 7.9);
  const tx = o.txt ?? 1, fl = o.flare ?? 0, cv = clamp01(o.cover ?? 0), dr = o.door ?? 0;
  const blur = Math.min(16, 5 + 6 * tx + 6 * fl);
  return (
    <div style={{position: 'absolute', left: 0, top: o.dy ?? 0, width: 1920, height: 1080, opacity: Math.min(1, op)}}>
      <Img src={staticFile((o.src ?? L('club')) + '.png')} style={{position: 'absolute', left: g.left, top: g.top, width: g.w, height: o.h, transform: o.flip ? 'scaleX(-1)' : undefined, filter: o.filter}} />
      {dr > 0 && (
        <div style={{position: 'absolute', left: g.door.x0 + 4, top: g.door.y0 + 4, width: g.door.x1 - g.door.x0 - 8, height: g.door.y1 - g.door.y0 - 6, borderRadius: '40% 40% 4px 4px', background: '#FFE7A0', opacity: 0.85 * dr, boxShadow: `0 0 ${18 * dr}px ${8 * dr}px #FFD36E`}} />
      )}
      {tx > 0 && !o.src && (
        <div style={{position: 'absolute', left: s.x0, top: s.y0, width: sw, height: sh, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: fs, color: '#fff', opacity: tx, whiteSpace: 'nowrap', letterSpacing: -0.4, filter: `brightness(${1 + 0.6 * fl})`, textShadow: `0 0 ${blur}px ${CYAN}, 0 0 ${blur / 2}px ${CYAN}`}}>{SIGN_TXT}</div>
      )}
      {cv > 0 && (
        <svg width={sw + 24} height={(sh + 26) * cv} style={{position: 'absolute', left: s.x0 - 12, top: s.y0 - 12, overflow: 'hidden'}}>
          <rect x={2} y={2} width={sw + 20} height={sh + 20} rx={8} fill="#5D6A85" stroke={NAVY} strokeWidth={4} />
          {[0.22, 0.45, 0.68, 0.86].map((k) => <path key={k} d={`M ${(sw + 24) * k} 6 Q ${(sw + 24) * k + 8} ${(sh + 24) / 2} ${(sw + 24) * k - 4} ${sh + 18}`} stroke="#46516B" strokeWidth={4} fill="none" />)}
          <rect x={2} y={(sh + 26) * cv - 12} width={sw + 20} height={8} rx={4} fill="#46516B" />
        </svg>
      )}
    </div>
  );
}

/* =================================================================== 1 JOIN: a guest enters the club */
const JG = 830, JCX = 1190, JCH = 400, JHX = 800, JHH = 250, JLH = 150;
/** open guest book on the host's podium (fractions of the host box) */
const HO_BOOK: P2 = [0.48, 0.66];
const join: SceneDef = {
  id: 'join',
  tint: ['#EEF0FB', '#D6DCF5'],
  Stage: ({f}) => {
    const wi = C('b01.wires'), air = C('b01.air'), ask = C('s01.ask'), cl = C('b02.club'), apc = C('b02.ap'), sg = C('b03.sign'), ss = C('b03.ssid'), cd = C('b04.card'), pw = C('b04.pass'), tk = C('b05.token'), on = C('b05.online');
    const tcOut = LE('b05') - 22;
    const g = clubGeo(JCX, JG, JCH);
    // the wire of part 2: draws, carries packets, snaps
    const cw = prog(f, wi, 12), snap = prog(f, air, 10, (x) => x * x);
    // the access point: pops big, then flies onto the club's roof
    const apIn = air + 16;
    const m1 = prog(f, cl, 12), m2 = prog(f, cl + 12, 12);
    const apH = lerp(200, 64, m1);
    const apX = lerp(960, g.roof[0], m2), apY = lerp(lerp(470, 330, m1), g.roof[1] - 30, m2);
    const apSc = f < apIn ? 0 : pop(f, apIn, 170, 11) * (1 + 0.12 * pulse(f, apc, 2, 12));
    // club and host
    const cu = soft(f, cl + 10, 140);
    const hb: P2 = [JHX - wOf(L('host'), JHH) / 2 + wOf(L('host'), JHH) * HO_BOOK[0], JG - JHH + JHH * HO_BOOK[1]];
    // the laptop (guest)
    const lx = f < cd ? lerp(494, 508, prog(f, ask, 22)) : lerp(508, 570, prog(f, cd, 16));
    const walking = (f >= ask && f < ask + 22) || (f >= cd && f < cd + 16);
    const ly = JG + walkBob(f, walking) + hop(f, on + 2, 12, 24) + hop(f, on + 15, 12, 16);
    // the sign: dark, then flickers on
    const fl = f < sg ? 0 : f < sg + 18 ? ((f - sg) % 6 < 3 ? 1 : 0.2) : 1;
    // card, token
    const cardUp = prog(f, cd + 6, 10);
    const tokT = prog(f, tk + 10, 14, (x) => x);
    const tokP = tokT < 1 ? arcPt(tokT, hb[0], hb[1], lx + 14, 636, 46) : ([lx + 14, 636 + osc(f, 1.4, 2)] as P2);
    const sightP = prog(f, sg + 4, 14);
    const sx = g.sign.x0 + 6, sy = (g.sign.y0 + g.sign.y1) / 2;
    return (
      <>
        {/* radio rings: from the big AP, then from the roof */}
        <Rings f={f} a={apIn + 4} b={cl - 20} x={apX} y={apY} r1={380} per={50} op={outF(f, cl + 6, 10)} />
        <Rings f={f} a={apc} x={apX} y={apY} r1={560} per={56} />
        {/* the cable of part 2 */}
        {f >= wi && snap < 1 && (
          <Svg op={1 - snap}>
            <g transform={`translate(0 ${40 * snap}) rotate(${-7 * snap} 420 560)`}>
              <line x1={420} y1={560} x2={420 + 540 * Math.min(1, cw * 2)} y2={560} stroke={NAVY} strokeWidth={14} strokeLinecap="round" />
              <line x1={426} y1={556} x2={414 + 540 * Math.min(1, cw * 2)} y2={556} stroke="#5D6A85" strokeWidth={4} strokeLinecap="round" />
            </g>
            {cw > 0.5 && (
              <g transform={`translate(0 ${40 * snap}) rotate(${7 * snap} 1520 560)`}>
                <line x1={960} y1={560} x2={960 + 560 * (cw * 2 - 1)} y2={560} stroke={NAVY} strokeWidth={14} strokeLinecap="round" />
                <line x1={966} y1={556} x2={954 + 560 * (cw * 2 - 1)} y2={556} stroke="#5D6A85" strokeWidth={4} strokeLinecap="round" />
              </g>
            )}
          </Svg>
        )}
        {f >= wi + 12 && f < air + 4 && [0, 1, 2].map((i) => {
          const q = ((((f - wi - 12) * 9 + i * 367) % 1100) + 1100) % 1100;
          return <Packet key={i} x={420 + q} y={560} s={0.9} op={Math.min(fadeIn(f, wi + 12, 6), Math.min(1, q / 40, (1100 - q) / 40))} />;
        })}
        <Grp op={outF(f, air, 8)}><Check f={f} at={wi + 20} x={960} y={480} size={70} /></Grp>
        <Burst f={f} at={air} x={960} y={560} r={60} color={COL.yellow} />
        {/* two packets fly out by radio */}
        {[[560, 420], [1360, 420]].map(([tx, ty], i) => {
          const a0 = apIn + 10 + i * 6, t = prog(f, a0, 26, (x) => x);
          if (f < a0 || t >= 1) return null;
          const [x, y] = arcPt(t, 960, 470, tx, ty, 80);
          return <WEnv key={i} x={x} y={y} h={50} flip={i === 0} op={Math.min(1, (1 - t) * 4)} />;
        })}
        {/* club, host */}
        {f >= cl + 10 && <Club x={JCX} by={JG} h={JCH} dy={80 * (1 - cu)} op={clamp01(cu * 2)} txt={fl} flare={pulse(f, ss, 1, 18)} door={prog(f, on + 4, 10)} />}
        {f >= cl + 16 && <P src={L('host')} x={JHX} y={JG + osc(f, 2.4, 1.5)} h={JHH} bottom sc={pop(f, cl + 16)} />}
        {/* pen writes the guest in */}
        {f >= tk && f < on + 30 && (
          <Svg op={outF(f, on + 20, 10)}>
            <path d={`M ${hb[0] - 26} ${hb[1] - 6} q 6 -10 12 0 t 12 0 t 12 0 t 12 0`} fill="none" stroke={COL.blue} strokeWidth={4} strokeLinecap="round" strokeDasharray={90} strokeDashoffset={90 * (1 - prog(f, tk, 10))} />
          </Svg>
        )}
        {/* AP */}
        {f >= apIn && <P src={L('ap')} x={apX} y={apY + osc(f, 2, 2)} h={apH} sc={apSc} style={{filter: glowF(CYAN, pulse(f, apc, 2, 12))}} />}
        {/* the guest laptop */}
        {f >= ask && <P src={L('laptop_walk')} x={lx} y={ly} h={JLH} bottom op={fadeIn(f, ask, 8)} rot={walkRot(f, walking)} />}
        <WiFi x={lx} y={630 + osc(f, 1.1, 3)} s={56} col="#9AA7BF" n={0} q={pop(f, ask + 14)} op={vis(f, ask + 8, sg, 8)} sc={pop(f, ask + 8)} rot={osc(f, 1.3, 6)} />
        {/* sight line: the laptop reads the sign */}
        {sightP > 0 && (
          <Svg op={outF(f, ss + 8, 10)}>
            <path d={qPath(lx + 22, JG - JLH + 12, 700, 400, sx, sy, sightP)} fill="none" stroke={NAVY} strokeOpacity={0.6} strokeWidth={4} strokeDasharray="12 10" strokeLinecap="round" />
          </Svg>
        )}
        {/* membership card, check, token */}
        <MCard x={lx + 14} y={lerp(720, 640, cardUp) + osc(f, 1.6, 2)} op={vis(f, cd + 6, tk + 2, 6)} sc={cardUp} rot={-6 + 4 * cardUp} glow={pulse(f, pw, 2, 12) + (f >= pw ? 0.4 : 0)} />
        <Grp op={outF(f, tk, 8)}><Check f={f} at={pw + 4} x={JHX} y={520} size={70} /></Grp>
        {f >= tk + 10 && <Token x={tokP[0]} y={tokP[1]} r={28} sc={(f < on ? 1 : 1 - prog(f, on, 6))} rot={tokT * 360} />}
        <WiFi x={lx} y={622} s={72} col={COL.green} sc={pop(f, on + 6, 200, 11)} op={fadeIn(f, on + 6, 4)} />
        <Burst f={f} at={on + 6} x={lx} y={622} r={50} color={COL.green} />
        <Steps f={f} at={[sg, cd, tk]} labels={[['Discover', 'найти'], ['Authenticate', 'пароль'], ['Associate', 'подключиться']]} y={905} w={1000} />
        <TC f={f} a={apc} out={ss - 6} term="Access point (AP)" def="Connects wireless clients to the network, using the 802.11 standard." hl={['wireless clients', '802.11']} ru="точка доступа: раздаёт вайфай (стандарт 802.11)" />
        <TC f={f} a={ss} out={tcOut} term="SSID" def="The name of a wireless network, shown in the list of available networks." hl={['name']} ru="имя сети в списке вайфай" />
      </>
    );
  },
  bot: (f) => {
    const air = C('b01.air'), s1 = LS('s01'), cl = C('b02.club'), apc = C('b02.ap'), sg = C('b03.sign'), ss = C('b03.ssid'), cd = C('b04.card'), tk = C('b05.token'), on = C('b05.online');
    return B({
      pose: ps(f, [[0, 'explain'], [air + 14, 'point'], [s1, 'idle'], [cl, 'explain'], [apc, 'point'], [sg, 'point'], [ss, 'explain'], [cd, 'point'], [tk, 'explain'], [on, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [air + 14, 'happy'], [s1, 'neutral'], [on, 'happy']]),
      gaze: gz(f, [[0, [960, 560]], [air + 14, [960, 470]], [s1, STU_EYE()], [cl, [1170, 600]], [apc, [1170, 400]], [sg, [1170, 470]], [cd, [585, 650]], [tk, [700, 690]], [on, [570, 640]]]),
    });
  },
  stu: (f) => {
    const air = C('b01.air'), ask = C('s01.ask'), cl = C('b02.club'), ss = C('b03.ssid'), cd = C('b04.card'), on = C('b05.online');
    return S({
      pose: ps(f, [[0, 'idle'], [ask, 'hand'], [LE('s01') + 8, 'idle'], [ss, 'think'], [cd, 'idle'], [on, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [air, 'surprised'], [air + 40, 'neutral'], [ask, 'think'], [cd, 'neutral'], [on, 'happy']]),
      gaze: gz(f, [[0, [960, 560]], [ask, BOT_EYE()], [cl, [1170, 600]], [cd, [585, 680]], [on, [570, 640]]]),
      jump: hop(f, air + 2, 12, 22) + hop(f, on + 6, 14, 26),
    });
  },
};

/* =================================================================== 2 AIR: one radio wave for all; one remote for all APs */
const AIR_AP: P2 = [960, 360];
const ARM_A: [P2, P2] = [[660, 668], [960, 430]], ARM_B: [P2, P2] = [[1260, 668], [960, 430]];
const FLOORS = [340, 520, 700];
/** wavy band from p0 to p1, drawn to fraction p */
const ribbon = (p0: P2, p1: P2, amp: number, ph: number, p = 1) => {
  const n = 36, dx = p1[0] - p0[0], dy = p1[1] - p0[1], len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
  let d = '';
  for (let i = 0; i <= Math.round(n * clamp01(p)); i++) {
    const t = i / n, o = Math.sin((t * len) / 26 + ph) * amp;
    d += (i ? ' L ' : 'M ') + (p0[0] + dx * t + nx * o).toFixed(1) + ' ' + (p0[1] + dy * t + ny * o).toFixed(1);
  }
  return d;
};
/** pulse arc travelling along an arm at t (0..1) */
const pulseArc = (arm: [P2, P2], t: number, r: number, col: string, k: number, key: string) => {
  const [p0, p1] = arm, ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
  const cx = lerp(p0[0], p1[0], t), cy = lerp(p0[1], p1[1], t);
  const a0 = ang - 0.9, a1 = ang + 0.9;
  const d = `M ${(cx + r * Math.cos(a0)).toFixed(1)} ${(cy + r * Math.sin(a0)).toFixed(1)} A ${r} ${r} 0 0 1 ${(cx + r * Math.cos(a1)).toFixed(1)} ${(cy + r * Math.sin(a1)).toFixed(1)}`;
  return (
    <g key={key} opacity={k}>
      <path d={d} stroke={NAVY} strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d={d} stroke={col} strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  );
};
const air: SceneDef = {
  id: 'air',
  tint: ['#EAF7F7', '#CDEBEB'],
  Stage: ({f}) => {
    const st = st0('air');
    const rd = C('b06.radio'), cl = C('b06.clash'), li = C('b07.listen'), tk = C('b07.talk'), cs = C('b07.csma'), ask = C('s02.ask'), sl = C('b08.slow'), wl = C('b08.wlc');
    const ph1 = 1 - prog(f, ask, 12);
    const mv = prog(f, ask + 4, 16);
    const apX = lerp(AIR_AP[0], 1180, mv), apY = lerp(AIR_AP[1], FLOORS[0], mv), apH = lerp(130, 64, mv);
    const quiet = f >= li && f < tk;
    const amp = f < li ? 7 : quiet ? 7 * (1 - prog(f, li, 10)) : 7;
    const colA = f >= tk ? COL.green : f >= li ? '#A9B3C6' : COL.teal;
    const colB = f >= li ? '#A9B3C6' : COL.teal;
    const rp = prog(f, rd, 14);
    const clashT = prog(f, cl, 12, (x) => x);
    const tiltA = f >= cl + 12 ? -10 * Math.sin(Math.PI * prog(f, cl + 12, 26, (x) => x)) : 0;
    const apGreen = f >= tk + 16 && f < ask ? 0.6 + 0.4 * pulse(f, tk + 16, 1, 16) : 0;
    // phase 2
    const bp = prog(f, ask + 6, 16);
    const hopD = Math.max(12, Math.min(24, (wl - sl - 8) / 3));
    const wIdx = f < sl ? -1 : Math.min(2, Math.floor((f - sl) / hopD));
    const wT = f < sl ? 0 : prog(f, sl + Math.max(0, wIdx) * hopD, 12);
    const wY = wIdx <= 0 ? FLOORS[0] : lerp(FLOORS[wIdx - 1], FLOORS[wIdx], wT);
    const wHop = wIdx <= 0 ? 0 : -26 * Math.sin(Math.PI * wT);
    const rh = 200, rx = 650, ry = 640, rw = wOf(L('remote_hand'), rh);
    const tip: P2 = [rx - rw / 2 + rw * 0.95, ry - rh / 2 + rh * 0.12];
    const btn: P2 = [rx - rw / 2 + rw * 0.64, ry - rh / 2 + rh * 0.38];
    return (
      <>
        {/* phase 1: the shared channel */}
        <Grp op={ph1} sc={lerp(0.85, 1, ph1)} ox={960} oy={640}>
          {f >= rd && (
            <Svg>
              <path d={ribbon(ARM_A[0], ARM_A[1], amp, f / 5, rp)} stroke={colA} strokeOpacity={0.55} strokeWidth={14} fill="none" strokeLinecap="round" />
              <path d={ribbon(ARM_B[0], ARM_B[1], amp, f / 5 + 1.3, rp)} stroke={colB} strokeOpacity={0.55} strokeWidth={14} fill="none" strokeLinecap="round" />
              {f >= rd + 14 && f < cl && [0, 1].flatMap((k) => [ARM_A, ARM_B].map((arm, j) => pulseArc(arm, (((f - rd) / 34 + k / 2 + j * 0.25) % 1), 14, COL.teal, 0.9, `p${k}${j}`)))}
              {f >= cl && f < cl + 12 && [ARM_A, ARM_B].map((arm, j) => pulseArc(arm, clashT, 24, COL.coral, 1, `c${j}`))}
              {f >= tk && f < ask && [0, 1, 2].map((k) => { const t = prog(f, tk + k * 9, 16, (x) => x); return t > 0 && t < 1 ? pulseArc(ARM_A, t, 16, COL.green, 1, `g${k}`) : null; })}
            </Svg>
          )}
          <Burst f={f} at={cl + 12} x={960} y={500} r={52} color={COL.red} n={10} />
          <BigText f={f} at={cl + 12} x={960} y={500} text="#@%!" size={46} color={COL.red} out={cl + 44} />
          <P src={L('laptop_walk')} x={640} y={830 + osc(f, 1.3, 2)} h={150} bottom sc={pop(f, st + 8)} rot={tiltA} />
          <P src={L('laptop_b')} x={1280} y={830 + osc(f, 1.3, 2, 1)} h={150} bottom sc={pop(f, st + 12)} rot={-tiltA} />
          <Ear f={f} x={640} y={622} s={64} sc={pop(f, li + 2)} op={outF(f, cs + 10, 8)} />
          <Hourglass f={f} x={1280} y={622} s={54} sc={pop(f, li + 8)} />
          <Check f={f} at={tk + 22} x={1080} y={340} size={50} />
          <Chip f={f} a={rd + 10} out={cs} x={960} y={640} en="one channel" ru="одна волна" size={27} />
          <Chip f={f} a={cs} x={960} y={640} en="listen first" ru="сначала слушай" size={27} bg="#E6F7E0" />
        </Grp>
        {/* phase 2: a building with many APs */}
        {bp > 0 && (
          <Svg style={{clipPath: `inset(${(1 - bp) * 560 + 280}px 0 0 0)`}}>
            <rect x={900} y={290} width={560} height={540} rx={6} fill="#F7FAFC" stroke={NAVY} strokeWidth={5} />
            <rect x={890} y={282} width={580} height={20} rx={6} fill="#9AA6C2" stroke={NAVY} strokeWidth={4} />
            {[470, 650].map((y) => <rect key={y} x={900} y={y} width={560} height={12} fill="#C9D1E0" stroke={NAVY} strokeWidth={3} />)}
            {[302, 482, 662].map((y, i) => (
              <g key={i}>
                <rect x={1380} y={y + 40} width={54} height={70} rx={4} fill="#CFE6F7" stroke={NAVY} strokeWidth={3} />
                <line x1={1407} y1={y + 40} x2={1407} y2={y + 110} stroke={NAVY} strokeWidth={2} />
                <rect x={960} y={y + 118} width={90} height={10} rx={3} fill="#C98B55" stroke={NAVY} strokeWidth={3} />
                <rect x={990} y={y + 86} width={34} height={28} rx={3} fill="#3B4766" stroke={NAVY} strokeWidth={3} />
                <line x1={970} y1={y + 128} x2={970} y2={y + 158} stroke={NAVY} strokeWidth={4} />
                <line x1={1040} y1={y + 128} x2={1040} y2={y + 158} stroke={NAVY} strokeWidth={4} />
              </g>
            ))}
          </Svg>
        )}
        {f >= wl + 6 && f < wl + 70 && (
          <Svg>
            {FLOORS.map((y, i) => {
              const p = prog(f, wl + 6 + i * 3, 10);
              return <line key={i} x1={tip[0]} y1={tip[1]} x2={lerp(tip[0], 1140, p)} y2={lerp(tip[1], y, p)} stroke={COL.green} strokeWidth={6} strokeDasharray="14 10" strokeDashoffset={-f * 2} strokeLinecap="round" opacity={outF(f, wl + 58, 10)} />;
            })}
          </Svg>
        )}
        {FLOORS.map((y, i) => {
          const isMain = i === 0;
          const yel = wIdx >= i && f < wl ? 0.7 : 0;
          const grn = f >= wl + 16 ? 0.4 + 0.6 * pulse(f, wl + 16, 1, 20) : 0;
          const sh = f >= sl ? shk(f, sl + i * hopD + (i ? 12 : 0), 12, 6) : 0;
          if (isMain) return <P key={i} src={L('ap')} x={apX + sh} y={apY + osc(f, 2, 2)} h={apH} sc={pop(f, st + 4)} style={{filter: glowF(grn > 0 ? COL.green : yel > 0 ? COL.yellow : COL.green, Math.max(apGreen, yel, grn))}} />;
          return f >= ask + 14 + i * 4 ? <P key={i} src={L('ap')} x={1180 + sh} y={y + osc(f, 2, 2, i)} h={64} sc={pop(f, ask + 14 + i * 4)} style={{filter: glowF(grn > 0 ? COL.green : COL.yellow, Math.max(yel, grn))}} /> : null;
        })}
        {f >= sl && f < wl + 8 && <Wrench x={1272} y={wY + wHop} s={56} op={outF(f, wl, 8)} sc={pop(f, sl)} rot={-40 + 30 * Math.sin(f / 3)} />}
        {f >= wl + 14 && FLOORS.map((y, i) => <Gear key={i} x={1256} y={y} s={34} rot={f * 9 + i * 20} sc={pop(f, wl + 14 + i * 2)} />)}
        {f >= wl && <P src={L('remote_hand')} x={rx} y={ry + osc(f, 1.6, 2)} h={rh} sc={pop(f, wl)} />}
        {f >= wl + 4 && f < wl + 20 && <Svg><circle cx={btn[0]} cy={btn[1]} r={16 + 10 * pulse(f, wl + 4, 2, 8)} fill={COL.yellow} opacity={0.55 * pulse(f, wl + 4, 2, 8)} /></Svg>}
        <Chip f={f} a={sl} out={wl + 12} x={650} y={420} en="one by one" ru="по одной" size={27} strike={prog(f, wl + 2, 8)} />
        <Chip f={f} a={wl + 12} x={650} y={420} en="all at once" ru="все сразу" size={27} bg="#E6F7E0" />
        <TC f={f} a={cs} out={ask + 6} term="CSMA/CA" def="Carrier sense multiple access with collision avoidance: listen first, send when idle." hl={['collision avoidance', 'listen']} ru="сначала слушай эфир, потом передавай — без столкновений" />
        <TC f={f} a={wl + 6} term="WLC" def="Wireless LAN Controller: one place to configure and monitor many APs." hl={['one place', 'many APs']} ru="один пульт для всех точек доступа" />
      </>
    );
  },
  bot: (f) => {
    const rd = C('b06.radio'), cl = C('b06.clash'), li = C('b07.listen'), cs = C('b07.csma'), s2 = LS('s02'), sl = C('b08.slow'), wl = C('b08.wlc');
    return B({
      pose: ps(f, [[0, 'explain'], [cl, 'think'], [li, 'point'], [cs, 'explain'], [s2, 'idle'], [sl, 'point'], [wl, 'point'], [wl + 40, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [cl, 'worried'], [li, 'neutral'], [wl, 'happy']]),
      gaze: gz(f, [[0, [960, 520]], [rd, [800, 560]], [cl, [960, 480]], [li, [640, 640]], [cs, [960, 560]], [s2, STU_EYE()], [sl, [1180, 500]], [wl, [700, 600]], [wl + 20, [1180, 520]]]),
    });
  },
  stu: (f) => {
    const cl = C('b06.clash'), cs = C('b07.csma'), ask = C('s02.ask'), wl = C('b08.wlc');
    return S({
      pose: ps(f, [[0, 'idle'], [cl + 10, 'shrug'], [cl + 50, 'idle'], [cs, 'think'], [ask, 'hand'], [LE('s02') + 8, 'idle'], [wl + 16, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [cl + 10, 'surprised'], [cl + 50, 'neutral'], [cs, 'think'], [ask, 'think'], [wl + 16, 'happy']]),
      gaze: gz(f, [[0, [960, 560]], [cl, [960, 480]], [ask, BOT_EYE()], [LE('s02') + 8, [1180, 520]], [wl, [700, 620]], [wl + 20, [1180, 520]]]),
      jump: hop(f, cl + 12, 12, 20) + hop(f, wl + 16, 14, 26),
    });
  },
};

/* =================================================================== 3 ROGUE: the walls do not stop radio; a router nobody allowed */
const RO_AP: P2 = [715, 340], RO_RT: P2 = [802, 680], RO_SOCK: P2 = [817, 566], RO_SRV: P2 = [992, 830], RO_HK: P2 = [1400, 830];
const RO_PATH: P2[] = [[1330, 690], [1160, 600], [910, 600], [866, 650]];
const rogue: SceneDef = {
  id: 'rogue',
  tint: ['#FFF4E6', '#F6DFC0'],
  Stage: ({f}) => {
    const st = st0('rogue');
    const wl = C('b09.walls'), ca = C('b09.catch'), pl = C('b10.plug'), th = C('s03.thumb'), rg = C('b11.rogue'), ho = C('b11.hole'), inn = C('b11.in');
    const z = 1 + 0.15 * prog(f, pl, 16) - 0.15 * prog(f, th, 16);
    const hw = wOf(K('hacker'), 270);
    const hLap: P2 = [RO_HK[0] - hw * 0.22, RO_HK[1] - 270 * 0.53];
    const gA = ca + 18; // ghost copy leaves
    const gT = prog(f, gA, 46, (x) => x);
    const gP = along([[716, 420], [960, 470], [1240, 480], [hLap[0], hLap[1] - 30]], gT);
    const gOp = gT <= 0 || gT >= 1 ? 0 : 0.75 * (gP[0] > 1080 && gP[0] < 1150 ? 0.4 : 1);
    const drop = prog(f, pl + 4, 12, (x) => x * x);
    const rtY = RO_RT[1] - 100 * (1 - drop) + hop(f, pl + 16, 8, 8);
    const plugT = prog(f, pl + 18, 14);
    const cab = cubicTo([RO_RT[0] + 51, 694], [RO_RT[0] + 85, 684], [RO_RT[0] + 61, 600], [RO_SOCK[0], RO_SOCK[1] + 8], plugT);
    const pathP = prog(f, ho + 6, 16);
    const pk = prog(f, inn, 40, (x) => x);
    const pkPath: P2[] = [...RO_PATH, [RO_RT[0] + 20, RO_RT[1] - 6], [882, 700], [945, 712]];
    const pkP = along(pkPath, pk);
    const hit = inn + 40;
    const srvRed = Math.max(pulse(f, hit, 2, 10));
    return (
      <>
        <Frame f={f} a={st} s={z} ox={800} oy={640}>
          <Svg>
            <defs>
              <linearGradient id="ro_sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#CBE7FA" /><stop offset="1" stopColor="#EAF5FD" /></linearGradient>
            </defs>
            <rect x={1130} y={250} width={430} height={560} fill="url(#ro_sky)" />
            <rect x={1130} y={790} width={430} height={70} fill="#B9C2D3" />
            <line x1={1140} y1={800} x2={1560} y2={800} stroke={NAVY} strokeWidth={4} />
            <rect x={380} y={296} width={720} height={540} fill="#FFF1D6" />
            <rect x={380} y={760} width={720} height={70} fill="#F6E3BF" />
            <line x1={380} y1={760} x2={1100} y2={760} stroke="#E2C99A" strokeWidth={4} />
            <rect x={380} y={830} width={720} height={30} fill="#C98B55" />
            <line x1={380} y1={830} x2={1100} y2={830} stroke={NAVY} strokeWidth={4} />
            <rect x={380} y={250} width={770} height={50} fill="#D9D2C3" stroke={NAVY} strokeWidth={4} />
          </Svg>
          {/* radio rings: the office AP (cyan), then the home router (orange) */}
          <Rings f={f} a={wl} x={RO_AP[0]} y={RO_AP[1]} r1={560} per={58} />
          <Rings f={f} a={th} x={RO_RT[0]} y={RO_RT[1] - 20} r1={720} per={38} col={ORANGE} w={5} />
          {/* outer brick wall */}
          <Svg>
            <rect x={1090} y={290} width={50} height={570} fill="#C96B4B" stroke={NAVY} strokeWidth={4} />
            {Array.from({length: 23}, (_, r) => (
              <g key={r}>
                <line x1={1090} y1={290 + r * 24} x2={1140} y2={290 + r * 24} stroke="#8E4A33" strokeWidth={2.5} />
                <line x1={r % 2 ? 1106 : 1123} y1={290 + r * 24} x2={r % 2 ? 1106 : 1123} y2={314 + r * 24} stroke="#8E4A33" strokeWidth={2.5} />
              </g>
            ))}
          </Svg>
          {/* desk with Olga's laptop, socket, server */}
          <Svg>
            <rect x={574} y={714} width={300} height={14} rx={4} fill="#C98B55" stroke={NAVY} strokeWidth={4} />
            <rect x={594} y={728} width={12} height={102} fill="#A86F40" stroke={NAVY} strokeWidth={3} />
            <rect x={842} y={728} width={12} height={102} fill="#A86F40" stroke={NAVY} strokeWidth={3} />
            <rect x={RO_SOCK[0] - 18} y={RO_SOCK[1] - 18} width={36} height={36} rx={7} fill="#fff" stroke={NAVY} strokeWidth={3.5} />
            <circle cx={RO_SOCK[0] - 6} cy={RO_SOCK[1]} r={3.5} fill={NAVY} />
            <circle cx={RO_SOCK[0] + 6} cy={RO_SOCK[1]} r={3.5} fill={NAVY} />
            {f >= pl + 18 && <path d={cab.d} stroke={NAVY} strokeWidth={8} fill="none" strokeLinecap="round" />}
            {f >= pl + 18 && <path d={cab.d} stroke="#3D7BE0" strokeWidth={4} fill="none" strokeLinecap="round" />}
            {f >= pl + 18 && <rect x={cab.e[0] - 8} y={cab.e[1] - 2} width={16} height={14} rx={3} fill="#5D6A85" stroke={NAVY} strokeWidth={2.5} />}
          </Svg>
          <LapSvg x={646} y={681} w={118} f={f} type={f >= wl ? 1 : 0} scr="#CFE3FF" />
          <P src={K('olga')} x={492} y={830} h={250} bottom rot={osc(f, 2.2, 1)} />
          <P src={PO('l13_3')} x={RO_SRV[0] + shk(f, hit, 16, 7)} y={RO_SRV[1]} h={200} bottom style={{filter: glowF(COL.red, srvRed)}} />
          <P src={L('ap')} x={RO_AP[0]} y={RO_AP[1]} h={70} />
          <LockBadge x={RO_AP[0] + 75} y={RO_AP[1] - 5} s={30} sc={1 + 0.25 * pulse(f, ho, 2, 12)} />
          {/* packets: Olga -> AP; a copy flies through the wall to the hacker */}
          {f >= ca && f < pl + 6 && [0, 1].map((i) => {
            const q = ((((f - ca) / 40 + i / 2) % 1) + 1) % 1;
            return <WEnv key={i} x={lerp(656, RO_AP[0] - 10, q)} y={lerp(640, RO_AP[1] + 40, q)} h={40} op={Math.min(1, (1 - q) * 5, q * 5) * outF(f, pl, 6)} />;
          })}
          {gOp > 0 && <WEnv x={gP[0]} y={gP[1]} h={42} op={gOp} />}
          {f >= pl + 4 && <P src={L('home_router')} x={RO_RT[0]} y={rtY + 40} h={80} bottom style={{clipPath: 'inset(0 12% 0 0)', filter: glowF(COL.red, f >= rg ? 0.6 + 0.4 * pulse(f, rg, 2, 12) : 0)}} />}
          <Burst f={f} at={pl + 30} x={RO_SOCK[0]} y={RO_SOCK[1]} r={26} color={COL.yellow} n={8} />
          <LockBadge x={RO_RT[0] + 24} y={RO_RT[1] + 12} s={30} open sc={pop(f, ho)} />
          {pathP > 0 && (
            <Svg>
              <path d={polyD(RO_PATH)} stroke={COL.red} strokeWidth={5} fill="none" strokeDasharray="14 10" strokeLinecap="round" strokeLinejoin="round" pathLength={1000} style={{strokeDasharray: `${1000 * pathP} 1000`}} />
              {pathP >= 1 && <path d={polyD(RO_PATH)} stroke={COL.red} strokeWidth={5} fill="none" strokeDasharray="14 10" strokeDashoffset={-f * 1.5} strokeLinecap="round" strokeLinejoin="round" />}
            </Svg>
          )}
          {pk > 0 && pk < 1 && <Packet x={pkP[0]} y={pkP[1]} bad s={0.8} />}
          <Burst f={f} at={hit} x={RO_SRV[0]} y={612} r={50} color={COL.red} n={10} />
          <P src={K('hacker')} x={RO_HK[0]} y={RO_HK[1]} h={270} bottom flip rot={osc(f, 2, 1)} />
          <BigText f={f} at={gA + 46} x={RO_HK[0]} y={505} text="!" size={60} color={COL.red} />
        </Frame>
        <Chip f={f} a={rg + 4} x={817} y={470} en="Rogue AP" ru="без разрешения" size={28} dot={COL.red} />
        <TC f={f} a={ca} out={rg - 6} term="Interception" def="Wireless data can be read by eavesdroppers, so it should be encrypted." hl={['read by eavesdroppers', 'encrypted']} ru="перехват: чужой рядом читает данные из эфира" />
        <TC f={f} a={rg} term="Rogue AP" def="An AP or wireless router connected to the network without authorization." hl={['without authorization']} ru="чужая точка доступа: подключили без разрешения" />
      </>
    );
  },
  bot: (f) => {
    const wl = C('b09.walls'), ca = C('b09.catch'), pl = C('b10.plug'), s3 = LS('s03'), rg = C('b11.rogue'), inn = C('b11.in');
    return B({
      pose: ps(f, [[0, 'explain'], [ca, 'point'], [pl, 'point'], [s3, 'idle'], [rg, 'explain'], [inn, 'point']]),
      emo: em(f, [[0, 'neutral'], [ca, 'worried'], [pl, 'neutral'], [rg, 'think'], [inn, 'worried']]),
      gaze: gz(f, [[0, [1110, 500]], [wl, [1110, 500]], [ca, [1380, 600]], [pl, [785, 660]], [s3, STU_EYE()], [rg, [785, 660]], [inn, [985, 700]]]),
    });
  },
  stu: (f) => {
    const ca = C('b09.catch'), th = C('s03.thumb'), inn = C('b11.in');
    return S({
      pose: ps(f, [[0, 'idle'], [th, 'thumb'], [LE('s03') + 20, 'idle'], [inn + 30, 'panic']]),
      emo: em(f, [[0, 'neutral'], [ca + 40, 'surprised'], [th, 'happy'], [LE('s03') + 20, 'neutral'], [inn + 30, 'worried']]),
      gaze: gz(f, [[0, [1380, 620]], [th, BOT_EYE()], [LE('s03') + 20, [785, 660]], [inn + 20, [985, 680]]]),
      jump: hop(f, ca + 64, 12, 20) + hop(f, inn + 32, 14, 30),
    });
  },
};

/** VS titles with a dashed divider; gl / gr pulse a title */
function VSt({f, a, left, right, y = 290, x = 960, gl = 0, gr = 0, out, y1 = 840}: {f: number; a: [number, number]; left: [string, string, string?]; right: [string, string, string?]; y?: number; x?: number; gl?: number; gr?: number; out?: number; y1?: number}) {
  const op = out !== undefined ? outF(f, out, 10) : 1;
  if (op <= 0 || f < a[0]) return null;
  const side = ([en, ru, c]: [string, string, string?], cx: number, a0: number, g: number) => {
    if (f < a0) return null;
    const p = pop(f, a0, 170, 12) * (1 + 0.08 * g);
    return (
      <div style={{position: 'absolute', left: cx, top: y, transform: `translate(-50%,-50%) scale(${p})`, textAlign: 'center', fontFamily: FONT, whiteSpace: 'nowrap'}}>
        <div style={{fontSize: 50, fontWeight: 900, color: c ?? COL.blue, WebkitTextStroke: `2px ${NAVY}`, paintOrder: 'stroke fill', lineHeight: 1.1}}>{en}</div>
        <div style={{fontSize: 24, fontWeight: 600, color: GR}}>{ru}</div>
      </div>
    );
  };
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: op}}>
      <Svg><line x1={x} y1={y + 52} x2={x} y2={lerp(y + 52, y1, prog(f, a[0], 16))} stroke={NAVY} strokeOpacity={0.35} strokeWidth={5} strokeDasharray="14 12" /></Svg>
      {side(left, x - 300, a[0], gl)}{side(right, x + 300, a[1], gr)}
    </div>
  );
}

/* =================================================================== 4 TWIN: the club's evil twin */
const TW_Y = 665, TW_H = 280, TW_RX = 585, TW_TX = 1175, TW_HX = 878, TW_LA: P2 = [578, 1078], TW_LB: P2 = [758, 1265];
const twin: SceneDef = {
  id: 'twin',
  tint: ['#F3EEFB', '#DDD1F2'],
  Stage: ({f}) => {
    const st = st0('twin');
    const tw = C('b12.twin'), br = C('b12.bright'), wk = C('b13.walk'), md = C('b13.middle'), ev = C('b14.evil'), cf = C('b14.cafe'), sm = C('s04.sum'), ys = C('b15.yes'), sc = C('b15.scan');
    const tu = soft(f, tw, 130);
    const fill = f < br ? 2 : 2 + 2 * prog(f, br, 16);
    const wkT = prog(f, wk, 30, (x) => x);
    const walking = f >= wk && f < wk + 30;
    const lA = lerp(TW_LA[0], TW_LA[1], wkT), lB = lerp(TW_LB[0], TW_LB[1], wkT);
    const cafeK = prog(f, cf, 12);
    const gR = clubGeo(TW_RX, TW_Y, TW_H), gT = clubGeo(TW_TX, TW_Y, TW_H, true);
    const door: P2 = [(gT.door.x0 + gT.door.x1) / 2, gT.door.y1 - 18];
    const hw = wOf(K('hacker'), 240), hTop = TW_Y - 240;
    const hand: P2 = [TW_HX + hw * 0.22, hTop + 240 * 0.5];
    // man-in-the-middle loop: laptop -> twin -> hacker (reads) -> real club
    const per = 66;
    const loopOn = f >= md + 6 && f < sm + 12;
    const lt = loopOn ? (f - md - 6) % per : -1;
    let env: P2 | null = null;
    if (lt >= 0 && lt < 16) env = arcPt(lt / 16, lB - 20, 690, door[0], door[1], 40);
    else if (lt >= 22 && lt < 36) env = [lerp(gT.left + 4, hand[0] + 8, (lt - 22) / 14), lerp(560, hand[1] - 8, (lt - 22) / 14)];
    else if (lt >= 36 && lt < 46) env = [hand[0] + 8, hand[1] - 8];
    else if (lt >= 46 && lt < 60) env = [lerp(TW_HX - hw / 2 - 4, gR.left + gR.w - 4, (lt - 46) / 14), 560];
    const magOn = lt >= 32 && lt < 48;
    const linkP = prog(f, wk + 26, 10);
    const hk = shk(f, sc + 20, 20, 6);
    return (
      <>
        <Rings f={f} a={st} x={TW_RX} y={gR.sign.y0} r1={330} per={60} op={1 - 0.6 * prog(f, wk, 20)} />
        {f >= tw && <Rings f={f} a={tw + 10} x={TW_TX} y={gT.sign.y0} r1={560} per={42} col={COL.purple} w={5} op={1 - prog(f, sc + 20, 20)} />}
        <Club x={TW_RX} by={TW_Y} h={TW_H} op={fadeIn(f, st, 8)} />
        {f >= tw && cafeK < 1 && <Club x={TW_TX} by={TW_Y} h={TW_H} flip dy={80 * (1 - tu)} op={clamp01(tu * 2) * (1 - cafeK)} flare={f >= br ? 0.6 + 0.4 * pulse(f, br, 2, 12) : 0} filter={glowF(COL.red, f >= ev ? 0.5 + 0.5 * pulse(f, ev, 2, 12) : 0)} />}
        {cafeK > 0 && <P src={L('cafe')} x={TW_TX} y={TW_Y} h={TW_H} bottom op={cafeK} style={{filter: glowF(COL.red, f >= ev ? 0.5 : 0)}} />}
        <Chip f={f} a={cf + 8} x={TW_TX} y={TW_Y - TW_H * 0.6} en="FREE Wi-Fi" size={27} bg={COL.yellow} />
        <StampX f={f} at={sc + 18} x={TW_TX} y={TW_Y - TW_H * 0.24} size={100} />
        <Bars x={TW_RX} y={340} n={2} col={COL.yellow} op={vis(f, tw + 6, ev, 10)} sc={pop(f, tw + 6)} />
        <Bars x={TW_TX} y={340} n={fill} col={COL.green} op={vis(f, tw + 10, ev, 10)} sc={pop(f, tw + 10)} />
        {/* links: the guests connect to the stronger twin */}
        {linkP > 0 && f < sc + 30 && (
          <Svg op={outF(f, sc + 20, 10)}>
            {[lA, lB].map((x, i) => <line key={i} x1={x - (i ? 20 : -10)} y1={700} x2={lerp(x, door[0], linkP)} y2={lerp(700, door[1], linkP)} stroke={COL.purple} strokeWidth={5} strokeDasharray="10 9" strokeDashoffset={-f * 1.5} strokeLinecap="round" />)}
          </Svg>
        )}
        {f >= tw + 4 && <P src={K('hacker')} x={TW_HX + hk} y={TW_Y - Math.abs(osc(f, 0.5, 3))} h={240} bottom sc={pop(f, tw + 4)} />}
        {env && <WEnv x={env[0]} y={env[1]} h={44} />}
        <Magnifier x={hand[0] + 4} y={hand[1] - 16} s={66} op={magOn ? 1 : 0} glint={magOn ? pulse(f, md + 6 + Math.floor(Math.max(0, f - md - 6) / per) * per + 36, 1, 10) : 0} />
        {/* the two guests walk to the stronger signal */}
        <P src={L('laptop_walk')} x={lA} y={830 + walkBob(f, walking)} h={130} bottom op={fadeIn(f, st + 4, 8)} rot={walkRot(f, walking)} />
        <P src={L('laptop_b')} x={lB} y={830 + walkBob(f, walking, 5)} h={130} bottom op={fadeIn(f, st + 8, 8)} rot={walkRot(f, walking)} />
        {/* defence: a radar finds the stranger */}
        <Radar f={f} x={878} y={772} r={56} sc={pop(f, sc)} blip={prog(f, sc + 12, 8)} />
        <Chip f={f} a={tw + 12} out={md} x={TW_HX} y={330} en="same SSID" ru="то же имя" size={27} dot={COL.purple} />
        <Chip f={f} a={sm + 4} x={TW_RX} y={335} en="Rogue AP" ru="чужая точка внутри" size={27} g={pulse(f, ys, 1, 16)} icon={<Img src={staticFile(L('home_router') + '.png')} style={{width: 32 * ar(L('home_router')), height: 32}} />} />
        <Chip f={f} a={sm + 30} x={TW_TX} y={335} en="Evil twin" ru="подделка снаружи" size={27} g={pulse(f, ys, 1, 16)} dot={COL.purple} />
        <Chip f={f} a={sc + 8} x={612} y={772} en="WLC + scanners" ru="ищут чужие точки" size={27} dot={COL.green} />
        <TC f={f} a={ev} term="Evil twin" def="The attacker's AP with the same SSID as the real one: a man-in-the-middle attack." hl={['same SSID', 'man-in-the-middle']} ru="точка хакера с тем же именем: он посередине" />
      </>
    );
  },
  bot: (f) => {
    const tw = C('b12.twin'), br = C('b12.bright'), md = C('b13.middle'), ev = C('b14.evil'), s4 = LS('s04'), ys = C('b15.yes'), sc = C('b15.scan');
    return B({
      pose: ps(f, [[0, 'explain'], [br, 'point'], [md, 'think'], [ev, 'explain'], [s4, 'idle'], [ys, 'cheer'], [sc, 'point']]),
      emo: em(f, [[0, 'neutral'], [md, 'worried'], [ev, 'neutral'], [ys, 'happy']]),
      gaze: gz(f, [[0, [960, 540]], [tw, [1160, 480]], [br, [1160, 440]], [md, [860, 540]], [ev, [1160, 520]], [s4, STU_EYE()], [ys, STU_EYE()], [sc, [860, 772]]]),
    });
  },
  stu: (f) => {
    const br = C('b12.bright'), md = C('b13.middle'), sm = C('s04.sum'), sc = C('b15.scan');
    return S({
      pose: ps(f, [[0, 'idle'], [md, 'think'], [sm, 'hand'], [LE('s04') + 6, 'idle'], [sc + 10, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [br, 'surprised'], [md, 'think'], [sm, 'think'], [sc + 10, 'happy']]),
      gaze: gz(f, [[0, [960, 520]], [br, [1160, 440]], [md, [860, 560]], [sm, BOT_EYE()], [LE('s04') + 6, [860, 772]]]),
      jump: hop(f, br + 2, 12, 20) + hop(f, sc + 12, 14, 26),
    });
  },
};

/* =================================================================== 5 JAM: noise on the air */
const JA_AP: P2 = [960, 370];
/** zigzag from p0 to p1 */
const zig = (x1: number, y1: number, x2: number, y2: number, amp: number, n: number) => {
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
  let d = '';
  for (let i = 0; i <= n; i++) {
    const t = i / n, o = i === 0 || i === n ? 0 : (i % 2 ? 1 : -1) * amp;
    d += (i ? ' L ' : 'M ') + (x1 + dx * t + nx * o).toFixed(1) + ' ' + (y1 + dy * t + ny * o).toFixed(1);
  }
  return d;
};
/** settings window with three toggles; row 1 flips from on (green) to off (red) */
function Settings({x, y, flip, op = 1, sc = 1}: {x: number; y: number; flip: number; op?: number; sc?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  const rows = [0, 1, 2];
  return (
    <svg width={240} height={150} viewBox="0 0 240 150" style={{position: 'absolute', left: x - 120, top: y - 75, overflow: 'visible', opacity: op, transform: `scale(${sc})`}}>
      <rect x={2} y={2} width={236} height={146} rx={14} fill="#fff" stroke={NAVY} strokeWidth={4} />
      <path d="M 2 34 V 16 Q 2 2 16 2 H 224 Q 238 2 238 16 V 34 Z" fill={COL.blue} stroke={NAVY} strokeWidth={4} />
      {[0, 1, 2].map((i) => <circle key={i} cx={20 + i * 16} cy={18} r={5} fill="#fff" stroke={NAVY} strokeWidth={2} />)}
      {rows.map((i) => {
        const on = i === 1 ? 1 - flip : 1;
        const yy = 56 + i * 32;
        return (
          <g key={i}>
            <rect x={18} y={yy - 6} width={i === 1 ? 104 : 88} height={12} rx={6} fill="#C9D1E0" />
            <rect x={160} y={yy - 12} width={56} height={24} rx={12} fill={on > 0.5 ? COL.green : COL.red} stroke={NAVY} strokeWidth={3} />
            <circle cx={172 + 32 * on} cy={yy} r={9} fill="#fff" stroke={NAVY} strokeWidth={2.5} />
          </g>
        );
      })}
    </svg>
  );
}
const Cursor: React.FC<{x: number; y: number; sc?: number; op?: number}> = ({x, y, sc = 1, op = 1}) =>
  op <= 0 ? null : (
    <svg width={40} height={48} viewBox="0 0 40 48" style={{position: 'absolute', left: x - 4, top: y - 2, overflow: 'visible', opacity: op, transform: `scale(${sc})`, transformOrigin: '4px 2px'}}>
      <path d="M 4 2 L 4 38 L 13 29 L 20 44 L 27 41 L 20 27 L 33 27 Z" fill="#fff" stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
    </svg>
  );
const jam: SceneDef = {
  id: 'jam',
  tint: ['#FFEFEF', '#F7D3D3'],
  Stage: ({f}) => {
    const st = st0('jam');
    const nz = C('b16.noise'), jm = C('b16.jam'), oo = C('b17.oops'), mi = C('b17.micro'), wo = C('s05.wow');
    const blast = f >= nz + 12 && f < oo;
    const jDrop = prog(f, nz, 12, (x) => x * x);
    const jOp = f < oo ? 1 : 1 - 0.6 * prog(f, oo, 10);
    const off = (f >= oo + 30 && f < oo + 54 && (f - oo - 30) % 12 < 6) || (f >= mi + 26 && f < mi + 50 && (f - mi - 26) % 12 < 6);
    const mu = soft(f, mi, 130);
    const jw = wOf(L('jammer'), 260), jL = 1430 - jw / 2;
    const cone: P2 = [jL + jw * 0.1, 830 - 260 * 0.62];
    const mw = wOf(L('microwave'), 130), mL = 520 - mw / 2, mT = 830 - 130;
    const flipT = prog(f, oo + 22, 6);
    const curP: P2 = [lerp(700, 594, prog(f, oo + 8, 14)), lerp(470, 420, prog(f, oo + 8, 14))];
    const shiver = blast ? Math.sin(f * 2.1) * 2.5 : 0;
    return (
      <>
        {/* AP rings: clean, broken by noise, back again */}
        {!blast && !off && <Rings f={f} a={st} x={JA_AP[0]} y={JA_AP[1]} r1={460} per={52} />}
        {blast && (
          <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, clipPath: CLIP}}>
            {[0, 1, 2].map((i) => <circle key={i} cx={JA_AP[0]} cy={JA_AP[1]} r={110 + i * 110 + ((f * 2) % 30)} fill="none" stroke="#A9B3C6" strokeWidth={4} strokeDasharray="26 30" transform={`rotate(${(f * 3 + i * 40) % 360} ${JA_AP[0]} ${JA_AP[1]})`} opacity={0.5} />)}
          </svg>
        )}
        {/* noise from the loudspeaker */}
        {blast && (
          <Svg>
            {[0, 1, 2, 3].map((i) => {
              const q = (((f - nz) / 26 + i / 4) % 1 + 1) % 1;
              const x0 = lerp(cone[0] - 30, JA_AP[0] + 80, q), y0 = lerp(cone[1] - 20, JA_AP[1] + 70, q);
              return <path key={i} d={zig(x0 + 30, y0 + 20, x0 - 30, y0 - 18, 10, 6)} stroke={COL.red} strokeWidth={5} fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={Math.min(1, (1 - q) * 4, q * 6)} />;
            })}
          </Svg>
        )}
        {/* the microwave hums */}
        {f >= mi + 16 && (
          <Svg op={outF(f, wo + 40, 10)}>
            {[0, 1, 2].map((i) => {
              const q = (((f - mi - 16) / 30 + i / 3) % 1 + 1) % 1;
              const x0 = lerp(mL + mw + 20, JA_AP[0] - 80, q), y0 = lerp(mT + 10, JA_AP[1] + 80, q);
              return <path key={i} d={`M ${x0 - 22} ${y0 + 18} q 7 -14 14 -6 t 14 -6 t 14 -6`} stroke={ORANGE} strokeWidth={5} fill="none" strokeLinecap="round" opacity={Math.min(1, (1 - q) * 4, q * 6)} />;
            })}
          </Svg>
        )}
        <P src={L('ap')} x={JA_AP[0] + shk(f, nz + 12, 12, 5)} y={JA_AP[1] + osc(f, 2, 2)} h={120} sc={pop(f, st + 2)} style={{filter: off ? 'grayscale(1) brightness(0.75)' : blast ? 'grayscale(0.7)' : undefined}} />
        <P src={L('laptop_walk')} x={780 + shiver} y={830} h={130} bottom sc={pop(f, st + 6)} />
        <P src={L('laptop_b')} x={1140 - shiver} y={830} h={130} bottom sc={pop(f, st + 10)} />
        {[780, 1140].map((x, i) => <WiFi key={i} x={x} y={658} s={40} col={COL.blue} n={blast || off ? 1 : 3} slash={blast ? prog(f, nz + 14 + i * 4, 6) : 0} sc={pop(f, st + 14 + i * 4)} />)}
        {f >= nz && <P src={L('jammer')} x={1430 + (blast ? Math.sin(f * 1.7) * 3 : 0)} y={830 - 100 * (1 - jDrop)} h={260} bottom op={jOp} />}
        <Dust f={f} a={nz + 12} x={1430} y={830} spread={110} />
        <Chip f={f} a={jm + 4} x={1430} y={514} en="on purpose" ru="нарочно" size={27} dot={COL.red} />
        <Settings x={540} y={400} flip={flipT} sc={pop(f, oo + 2)} op={fadeIn(f, oo + 2, 6)} />
        {f >= oo + 8 && <Cursor x={curP[0]} y={curP[1]} sc={1 - 0.18 * pulse(f, oo + 22, 1, 8)} op={outF(f, oo + 50, 8)} />}
        <Chip f={f} a={oo + 30} x={540} y={532} en="bad configuration" ru="ошибка настройки" size={27} dot={COL.yellow} />
        {f >= mi && <P src={L('microwave')} x={520} y={830 + 60 * (1 - mu)} h={130} bottom op={clamp01(mu * 2)} />}
        {f >= mi + 8 && (
          <div style={{position: 'absolute', left: mL + mw * 0.09, top: mT + 130 * 0.27 + 60 * (1 - mu), width: mw * 0.52, height: 130 * 0.46, borderRadius: 8, overflow: 'hidden', opacity: 0.85 * fadeIn(f, mi + 8, 8)}}>
            <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle, #FFB347 0%, #FF8A3D 70%)', opacity: 0.75 + 0.25 * Math.sin(f / 3)}} />
            <div style={{position: 'absolute', left: '28%', top: '50%', width: '44%', height: 14, borderRadius: '50%', border: `3px solid ${NAVY}`, background: '#fff', transform: `scaleX(${Math.cos(f / 8)})`}} />
          </div>
        )}
        <Burst f={f} at={wo} x={mL + mw * 0.8} y={mT + 50} r={32} color={COL.yellow} />
        <Chip f={f} a={mi + 26} x={520} y={632} en="interference" ru="помехи" size={27} dot={ORANGE} />
        <TC f={f} a={jm} term="RF jamming" def="Deliberately jamming the radio so the signal cannot reach the receiver: a wireless DoS." hl={['Deliberately jamming', 'wireless DoS']} ru="эфир глушат нарочно — беспроводной отказ в обслуживании" />
      </>
    );
  },
  bot: (f) => {
    const nz = C('b16.noise'), jm = C('b16.jam'), oo = C('b17.oops'), mi = C('b17.micro'), wo = C('s05.wow');
    return B({
      pose: ps(f, [[0, 'explain'], [jm, 'point'], [oo, 'think'], [mi, 'point'], [wo, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [nz + 12, 'worried'], [oo, 'think'], [mi, 'neutral'], [wo, 'happy']]),
      gaze: gz(f, [[0, [960, 400]], [jm, [1430, 650]], [oo, [540, 400]], [mi, [520, 760]], [wo, STU_EYE()]]),
    });
  },
  stu: (f) => {
    const nz = C('b16.noise'), oo = C('b17.oops'), wo = C('s05.wow');
    return S({
      pose: ps(f, [[0, 'idle'], [nz + 14, 'panic'], [oo - 10, 'idle'], [oo, 'think'], [wo, 'panic'], [LE('s05') + 14, 'idle']]),
      emo: em(f, [[0, 'neutral'], [nz + 12, 'surprised'], [oo, 'think'], [wo, 'surprised'], [LE('s05') + 14, 'happy']]),
      gaze: gz(f, [[0, [960, 420]], [nz, [1430, 650]], [oo, [540, 420]], [wo, [520, 760]]]),
      jump: hop(f, nz + 14, 12, 24) + hop(f, wo, 14, 40),
    });
  },
};

/* =================================================================== 6 BLUE: a note over the fence vs a copied notebook */
/** crumpled paper ball */
const PaperBall: React.FC<{x: number; y: number; s?: number; rot?: number; op?: number}> = ({x, y, s = 46, rot = 0, op = 1}) =>
  op <= 0 ? null : (
    <svg width={s} height={s} viewBox="-25 -25 50 50" style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', opacity: op, transform: `rotate(${rot}deg)`}}>
      <path d="M -20 -6 L -12 -19 L 3 -21 L 17 -14 L 21 1 L 15 16 L -1 21 L -16 15 L -21 5 Z" fill="#fff" stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M -12 -19 L -4 -4 L 17 -14 M -4 -4 L -1 21 M -4 -4 L -21 5 M -4 -4 L 15 16" fill="none" stroke="#B9C2D3" strokeWidth={2.2} />
    </svg>
  );
/** translucent page (a copy) */
const GPage: React.FC<{x: number; y: number; rot?: number; op?: number; sc?: number}> = ({x, y, rot = 0, op = 1, sc = 1}) =>
  op <= 0 ? null : (
    <svg width={50} height={64} viewBox="0 0 50 64" style={{position: 'absolute', left: x - 25, top: y - 32, overflow: 'visible', opacity: op, transform: `rotate(${rot}deg) scale(${sc})`}}>
      <rect x={2} y={2} width={46} height={60} rx={5} fill="rgba(255,255,255,0.75)" stroke={NAVY} strokeWidth={3} strokeDasharray="6 4" />
      <circle cx={15} cy={17} r={7} fill="#9AD3F2" stroke={NAVY} strokeWidth={2} />
      {[0, 1, 2].map((i) => <rect key={i} x={10} y={30 + i * 9} width={i === 2 ? 20 : 30} height={4} rx={2} fill="#9AA6C2" />)}
    </svg>
  );
const BL_PH: P2 = [850, 715];
const blue: SceneDef = {
  id: 'blue',
  tint: ['#EEF7EC', '#D4EBCD'],
  Stage: ({f}) => {
    const st = st0('blue');
    const bt = C('b18.bt'), nt = C('b19.note'), bj = C('b19.bj'), cp = C('b20.copy'), bs = C('b20.bs'), gt = C('s06.got');
    const intro = 1 - prog(f, nt, 10);
    const fu = soft(f, nt + 6, 130);
    const nT = prog(f, nt + 20, 22, (x) => x);
    const nP = arcPt(nT, 520, 650, BL_PH[0], BL_PH[1] - 30, 190);
    const landed = f >= nt + 42;
    const phShake = shk(f, nt + 42, 16, 7);
    const hk = wOf(K('hacker'), 250);
    const hLap: P2 = [1450 - hk * 0.22, 830 - 250 * 0.53];
    return (
      <>
        {/* intro: two devices pair over a few metres */}
        <Grp op={intro} sc={lerp(0.85, 1, intro)} ox={960} oy={560}>
          <Phone x={760} y={545} w={110} h={190} sc={pop(f, st + 4)} screen="#DDEBFF" />
          <LapSvg x={1160} y={560} w={160} sc={pop(f, st + 8)} />
          <Ic n="bt" x={960} y={500} s={110} sc={pop(f, bt) * (1 + 0.08 * Math.sin(f / 6))} />
          {f >= bt + 8 && (
            <Svg>
              {[0, 1, 2].map((i) => {
                const q = (((f - bt) / 30 + i / 3) % 1 + 1) % 1;
                return (
                  <g key={i} opacity={Math.min(1, (1 - q) * 3, q * 5)}>
                    <path d={`M ${830 + 40 * q} 470 Q ${846 + 40 * q} 500 ${830 + 40 * q} 530`} stroke={COL.blue} strokeWidth={5} fill="none" strokeLinecap="round" />
                    <path d={`M ${1090 - 40 * q} 470 Q ${1074 - 40 * q} 500 ${1090 - 40 * q} 530`} stroke={COL.blue} strokeWidth={5} fill="none" strokeLinecap="round" />
                  </g>
                );
              })}
              <line x1={760} y1={690} x2={lerp(760, 1160, prog(f, bt + 10, 14))} y2={690} stroke={NAVY} strokeWidth={4} strokeDasharray="12 8" />
              <line x1={760} y1={676} x2={760} y2={704} stroke={NAVY} strokeWidth={4} opacity={fadeIn(f, bt + 10, 4)} />
              <line x1={1160} y1={676} x2={1160} y2={704} stroke={NAVY} strokeWidth={4} opacity={fadeIn(f, bt + 24, 4)} />
            </Svg>
          )}
          <Chip f={f} a={bt + 22} x={960} y={752} en="a few metres" ru="пара метров" size={27} />
        </Grp>
        <VSt f={f} a={[bj, bs]} left={['Bluejacking', 'подкинули сообщение', COL.coral]} right={['Bluesnarfing', 'скопировали данные', COL.purple]} gl={pulse(f, gt, 1, 18)} gr={pulse(f, gt, 1, 18)} />
        {f >= nt + 2 && f < bj && <Svg op={fadeIn(f, nt + 2, 8)}><line x1={960} y1={342} x2={960} y2={lerp(342, 840, prog(f, nt + 2, 16))} stroke={NAVY} strokeOpacity={0.35} strokeWidth={5} strokeDasharray="14 12" /></Svg>}
        {/* left: the note over the fence */}
        {f >= nt + 20 && nT < 0.25 && <PaperBall x={nP[0]} y={nP[1]} rot={nT * 720} />}
        {f >= nt + 6 && <P src={L('fence')} x={570} y={830 + 80 * (1 - fu)} h={230} bottom op={clamp01(fu * 2)} />}
        {f >= nt + 10 && (
          <Phone x={BL_PH[0] + phShake} y={BL_PH[1]} w={130} h={230} sc={pop(f, nt + 10)} rot={phShake * 0.6}>
            {landed && (
              <div style={{position: 'absolute', left: 6, top: 10, width: 90, height: 134, transform: `scale(${pop(f, nt + 42)})`, transformOrigin: '50% 0%'}}>
                <svg width={90} height={134} viewBox="0 0 90 134">
                  <rect x={2} y={2} width={86} height={130} rx={12} fill="#fff" stroke={NAVY} strokeWidth={3} />
                  <circle cx={22} cy={22} r={13} fill="#9AA6C2" stroke={NAVY} strokeWidth={2.5} />
                  <text x={22} y={29} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={18} fill="#fff">?</text>
                  <rect x={42} y={16} width={36} height={6} rx={3} fill="#C9D1E0" />
                  <rect x={42} y={26} width={24} height={6} rx={3} fill="#C9D1E0" />
                  <circle cx={45} cy={82} r={30} fill={COL.yellow} stroke={NAVY} strokeWidth={3.5} />
                  <circle cx={35} cy={74} r={8} fill="#fff" stroke={NAVY} strokeWidth={2.5} />
                  <circle cx={55} cy={74} r={8} fill="#fff" stroke={NAVY} strokeWidth={2.5} />
                  <circle cx={35} cy={74} r={3} fill={NAVY} />
                  <circle cx={55} cy={74} r={3} fill={NAVY} />
                  <ellipse cx={45} cy={96} rx={8} ry={10} fill={NAVY} />
                </svg>
              </div>
            )}
          </Phone>
        )}
        {f >= nt + 20 && nT >= 0.25 && !landed && <PaperBall x={nP[0]} y={nP[1]} rot={nT * 720} />}
        <Ic n="bt" x={BL_PH[0]} y={556} s={40} sc={pop(f, nt + 14)} />
        <BigText f={f} at={gt + 4} x={BL_PH[0] + 52} y={548} text="?!" size={40} color={COL.red} />
        {/* right: the thief copies the notebook */}
        {f >= cp && (
          <Svg op={fadeIn(f, cp, 8)}>
            <rect x={1030} y={714} width={260} height={14} rx={4} fill="#C98B55" stroke={NAVY} strokeWidth={4} />
            <rect x={1050} y={728} width={12} height={102} fill="#A86F40" stroke={NAVY} strokeWidth={3} />
            <rect x={1258} y={728} width={12} height={102} fill="#A86F40" stroke={NAVY} strokeWidth={3} />
          </Svg>
        )}
        {f >= cp && <P src={L('notebook')} x={1160} y={714 + hop(f, cp + 20, 6, 3) + hop(f, cp + 34, 6, 3) + hop(f, cp + 48, 6, 3)} h={130} bottom sc={pop(f, cp + 2)} />}
        <Ic n="bt" x={1160} y={538} s={40} sc={pop(f, cp + 8)} />
        {f >= cp + 4 && <P src={K('hacker')} x={1450} y={830} h={250} bottom flip sc={pop(f, cp + 4)} />}
        {[0, 1, 2].map((i) => {
          const a0 = cp + 20 + i * 14, t = prog(f, a0, 22, (x) => x);
          if (f < a0 || t >= 1) return null;
          const [x, y] = arcPt(t, 1160, 640, hLap[0], hLap[1], 90);
          return <GPage key={i} x={x} y={y} rot={-10 + 25 * t} op={Math.min(1, (1 - t) * 5, t * 8)} />;
        })}
        {f >= gt + 4 && (
          <Svg op={fadeIn(f, gt + 4, 6)}>
            <g transform={`translate(1222 538) scale(${pop(f, gt + 4)})`}>
              <rect x={-6} y={-12} width={22} height={28} rx={3} fill="#fff" stroke={NAVY} strokeWidth={2.5} />
              <rect x={-12} y={-18} width={22} height={28} rx={3} fill="#fff" stroke={NAVY} strokeWidth={2.5} />
            </g>
          </Svg>
        )}
        <TC f={f} a={bt} term="Bluetooth" def="A short-range, low-power link that pairs devices such as phones, laptops and printers." hl={['short-range', 'pairs']} ru="связь на пару метров между устройствами" />
      </>
    );
  },
  bot: (f) => {
    const bt = C('b18.bt'), nt = C('b19.note'), bj = C('b19.bj'), cp = C('b20.copy'), gt = C('s06.got');
    return B({
      pose: ps(f, [[0, 'explain'], [nt + 20, 'point'], [bj, 'explain'], [cp, 'point'], [gt, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [cp, 'worried'], [gt, 'happy']]),
      gaze: gz(f, [[0, [960, 500]], [bt, [960, 500]], [nt + 20, [850, 700]], [bj, [680, 600]], [cp, [1160, 640]], [gt, STU_EYE()]]),
    });
  },
  stu: (f) => {
    const nt = C('b19.note'), cp = C('b20.copy'), gt = C('s06.got');
    return S({
      pose: ps(f, [[0, 'idle'], [cp, 'think'], [gt, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [nt + 40, 'surprised'], [cp, 'think'], [gt, 'happy']]),
      gaze: gz(f, [[0, [960, 520]], [nt + 20, [850, 700]], [cp, [1300, 660]], [gt, BOT_EYE()]]),
      jump: hop(f, nt + 44, 12, 22) + hop(f, gt + 4, 14, 26),
    });
  },
};

/* =================================================================== 7 HIDE: hiding the name, a list of addresses */
const HI_CX = 1000, HI_CH = 360, HI_HX = 1330, HI_LX = 580;
const MACS = ['A1:B2:C3', 'D4:E5:F6', '7A:8B:9C'];
/** address badge (tag) */
const Tag: React.FC<{x: number; y: number; txt: string; op?: number; sc?: number; rot?: number; bg?: string; col?: string}> = ({x, y, txt, op = 1, sc = 1, rot = 0, bg = '#fff', col = NAVY}) =>
  op <= 0 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: x - 82, top: y - 23, width: 164, height: 46, boxSizing: 'border-box', background: bg, border: `3px solid ${NAVY}`, borderRadius: 10, display: 'flex', alignItems: 'center', gap: 8, padding: '0 10px', opacity: op, transform: `rotate(${rot}deg) scale(${sc})`, boxShadow: '0 4px 0 rgba(33,41,63,0.12)'}}>
      <div style={{width: 12, height: 12, borderRadius: 6, border: `3px solid ${NAVY}`, background: '#E8EDF5', flex: 'none'}} />
      <div style={{fontFamily: 'Menlo, "DejaVu Sans Mono", monospace', fontWeight: 800, fontSize: 26, color: col, whiteSpace: 'nowrap'}}>{txt}</div>
    </div>
  );
/** clipboard guest list with ticks per row */
function GuestList({x, y, ticks, op = 1, sc = 1}: {x: number; y: number; ticks: number[]; op?: number; sc?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x - 115, top: y - 120, width: 230, height: 240, opacity: op, transform: `scale(${sc})`}}>
      <div style={{position: 'absolute', inset: 0, background: '#C98B55', border: `4px solid ${NAVY}`, borderRadius: 16, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: 14, top: 26, right: 14, bottom: 14, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 8}} />
      <div style={{position: 'absolute', left: 75, top: -10, width: 80, height: 30, background: '#AEB8CC', border: `4px solid ${NAVY}`, borderRadius: 8, boxSizing: 'border-box'}} />
      {MACS.map((m, i) => (
        <div key={i} style={{position: 'absolute', left: 22, top: 50 + i * 58, width: 186, height: 46, display: 'flex', alignItems: 'center', gap: 6, borderRadius: 8, background: ticks[i] > 0 ? `rgba(115,199,92,${0.3 * ticks[i]})` : 'transparent'}}>
          <div style={{fontFamily: 'Menlo, "DejaVu Sans Mono", monospace', fontWeight: 800, fontSize: 26, color: NAVY, whiteSpace: 'nowrap', marginLeft: 4}}>{m}</div>
          {ticks[i] > 0 && (
            <svg width={30} height={30} viewBox="0 0 30 30" style={{flex: 'none', transform: `scale(${ticks[i]})`}}>
              <circle cx={15} cy={15} r={13} fill={COL.green} stroke={NAVY} strokeWidth={2.5} />
              <path d="M 8 15.5 L 13 20 L 22 10" stroke="#fff" strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
}
const hide: SceneDef = {
  id: 'hide',
  tint: ['#EEF4FB', '#D3E2F4'],
  Stage: ({f}) => {
    const st = st0('hide');
    const lk = C('b21.lock'), hd = C('b21.hide'), fd = C('b22.found'), ls = C('b23.list'), fk = C('b23.fake'), ak = C('s07.ask');
    const g = clubGeo(HI_CX, 830, HI_CH);
    const doorC: P2 = [(g.door.x0 + g.door.x1) / 2, (g.door.y0 + g.door.y1) / 2];
    const cover = prog(f, hd + 10, 14);
    const txt = 1 - prog(f, hd, 10);
    const sweep = prog(f, fd + 6, 26);
    const beamT: P2 = [lerp(g.left + 30, doorC[0], sweep), lerp(g.top + 150, doorC[1], sweep)];
    const doorGlow = prog(f, fd + 32, 8) * outF(f, ls + 20, 10);
    const lw = wOf(L('laptop_walk'), 140);
    const fl: P2 = [HI_LX - lw / 2 + lw * 0.9 + 40, 742];
    const badgeUp = prog(f, ls + 12, 10);
    const walkT = prog(f, ls + 46, 30, (x) => x);
    const walking = f >= ls + 46 && f < ls + 76;
    const lx = lerp(HI_LX, doorC[0], walkT);
    const lOp = 1 - prog(f, ls + 66, 10);
    const lSc = 1 - 0.25 * walkT;
    const ghostT = prog(f, ls + 50, 28);
    const t0 = f >= ls + 30 ? pop(f, ls + 30) : 0;
    const t0b = f >= fk + 16 ? 1 + 0.3 * pulse(f, fk + 16, 2, 10) : t0;
    return (
      <>
        <Club x={HI_CX} by={830} h={HI_CH} op={fadeIn(f, st, 8)} txt={txt} cover={cover} door={doorGlow} />
        {/* the flashlight beam still finds the door */}
        {f >= fd + 4 && f < ls + 12 && (
          <Svg op={Math.min(fadeIn(f, fd + 4, 6), outF(f, ls, 10))}>
            <path d={`M ${fl[0] + 44} ${fl[1] - 12} L ${beamT[0]} ${beamT[1] - 46} L ${beamT[0]} ${beamT[1] + 46} L ${fl[0] + 44} ${fl[1] + 10} Z`} fill={COL.yellow} opacity={0.3} />
            <ellipse cx={beamT[0]} cy={beamT[1]} rx={18} ry={46} fill={COL.yellow} opacity={0.35} />
          </Svg>
        )}
        {f >= fd && f < ls + 12 && <P src={PO('l04_3')} x={fl[0]} y={fl[1]} h={56} sc={pop(f, fd)} op={outF(f, ls, 10)} rot={-8 + 6 * sweep} />}
        <P src={PO('l10_8')} x={470 + shk(f, fd + 34, 14, 6)} y={330 + osc(f, 1.6, 3)} h={110} sc={pop(f, lk) * (1 + 0.15 * pulse(f, ak, 2, 12))} rot={osc(f, 1.2, 6)} />
        <Chip f={f} a={hd + 8} x={HI_CX} y={410} en="SSID cloaking" ru="имя спрятано" size={28} dot={COL.blue} />
        {/* the host checks a list of addresses */}
        {f >= ls && <P src={L('host')} x={HI_HX} y={830 + osc(f, 2.4, 1.5)} h={220} bottom sc={pop(f, ls)} />}
        <GuestList x={1440} y={450} ticks={[t0b, 0, 0]} sc={pop(f, ls + 4)} op={fadeIn(f, ls + 4, 6)} />
        {f >= st + 4 && <P src={L('laptop_walk')} x={lx} y={830 + walkBob(f, walking) + hop(f, fd + 34, 12, 22)} h={140} bottom op={Math.min(fadeIn(f, st + 4, 8), lOp)} sc={lSc} rot={walkRot(f, walking)} />}
        <Tag x={HI_LX} y={lerp(700, 640, badgeUp)} txt={MACS[0]} sc={badgeUp} op={Math.min(fadeIn(f, ls + 12, 4), 1 - prog(f, ls + 44, 8))} />
        {/* a copy of the address floats back; the hacker shows it */}
        <Tag x={lerp(HI_LX + 60, HI_LX, ghostT)} y={lerp(640, 550, ghostT)} txt={MACS[0]} op={f < fk ? 0.45 * fadeIn(f, ls + 50, 8) : 1} rot={6} bg={f >= fk ? '#FFE3E1' : '#fff'} />
        {f >= fk && <P src={K('hacker')} x={HI_LX} y={830} h={230} bottom sc={pop(f, fk)} rot={osc(f, 0.8, 2)} />}
        <Burst f={f} at={fk + 6} x={HI_LX} y={550} r={34} color={COL.red} />
        <Chip f={f} a={fk + 10} x={700} y={470} en="spoofed" ru="подделка" size={28} bg="#FFE3E1" dot={COL.red} />
        <TC f={f} a={hd} out={ls - 6} term="SSID cloaking" def="The AP stops broadcasting its SSID; clients must enter the name by hand." hl={['stops broadcasting']} ru="точка не показывает имя — его вводят вручную" />
        <TC f={f} a={ls} term="MAC address filtering" def="The AP permits or denies devices by their MAC address." hl={['permits or denies', 'MAC address']} ru="пускают только устройства из списка адресов" />
      </>
    );
  },
  bot: (f) => {
    const lk = C('b21.lock'), hd = C('b21.hide'), fd = C('b22.found'), ls = C('b23.list'), fk = C('b23.fake'), s7 = LS('s07');
    return B({
      pose: ps(f, [[0, 'think'], [hd, 'point'], [fd, 'explain'], [ls, 'point'], [fk, 'explain'], [s7, 'idle']]),
      emo: em(f, [[0, 'think'], [hd, 'neutral'], [fk, 'worried'], [s7, 'neutral']]),
      gaze: gz(f, [[0, [470, 330]], [lk, [470, 330]], [hd, [1000, 560]], [fd, [900, 700]], [ls, [1440, 450]], [fk, [580, 650]], [s7, STU_EYE()]]),
    });
  },
  stu: (f) => {
    const hd = C('b21.hide'), fd = C('b22.found'), fk = C('b23.fake'), ak = C('s07.ask');
    return S({
      pose: ps(f, [[0, 'idle'], [hd, 'think'], [fd, 'idle'], [fk + 10, 'shrug'], [ak, 'hand']]),
      emo: em(f, [[0, 'neutral'], [hd, 'think'], [fd + 30, 'surprised'], [fk + 10, 'worried'], [ak, 'think']]),
      gaze: gz(f, [[0, [1000, 560]], [fd, [1000, 700]], [fk, [580, 650]], [ak, BOT_EYE()]]),
      jump: hop(f, fd + 34, 12, 20),
    });
  },
};

/* =================================================================== 8 WPA: four generations of locks */
const SH_Y = 640;
const LOCKS: {src: string; x: number; h: number}[] = [{src: 'latch', x: 560, h: 120}, {src: 'padlock', x: 840, h: 160}, {src: 'steel_lock', x: 1120, h: 200}, {src: 'smart_lock', x: 1400, h: 200}];
/** latch hook drawn in svg so it can flip open around its pivot */
const LatchHook: React.FC<{px: number; py: number; len: number; rot: number}> = ({px, py, len, rot}) => (
  <Svg>
    <g transform={`rotate(${rot} ${px} ${py})`}>
      <path d={`M ${px} ${py} L ${px + len * 0.78} ${py} Q ${px + len} ${py} ${px + len} ${py + 16}`} stroke={NAVY} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${px} ${py} L ${px + len * 0.78} ${py} Q ${px + len} ${py} ${px + len} ${py + 16}`} stroke="#C9CED8" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${px + 6} ${py - 2} L ${px + len * 0.7} ${py - 2}`} stroke="#fff" strokeWidth={2.5} strokeLinecap="round" opacity={0.8} />
    </g>
    <circle cx={px} cy={py} r={9} fill="#AEB8CC" stroke={NAVY} strokeWidth={3} />
  </Svg>
);
const wpa: SceneDef = {
  id: 'wpa',
  tint: ['#FFF8E6', '#F8E7B8'],
  Stage: ({f}) => {
    const ys = C('b24.yes'), wp = C('b25.wep'), li = C('b25.listen'), w1 = C('b26.wpa'), w2 = C('b26.wpa2'), w3 = C('b26.wpa3'), tk = C('b27.tkip'), ae = C('b27.aes');
    const shelfP = prog(f, ys, 14);
    const z = 1 + 0.1 * prog(f, wp, 16) - 0.1 * prog(f, w1, 16);
    const drops = [wp, w1, w2, w3];
    const dip = f >= w2 + 14 ? 4 * Math.sin(Math.PI * prog(f, w2 + 14, 12, (x) => x)) : 0;
    const lockY = (i: number) => {
      const a = drops[i] + 2, t = prog(f, a, 12, (x) => x * x);
      return SH_Y + dip - 120 * (1 - t) + hop(f, a + 12, 8, i === 2 ? 3 : 10);
    };
    // WEP: the ear hears the air, a key forms, the latch opens
    const kT = prog(f, li + 56, 14);
    const keyP: P2 = [lerp(660, 600, kT), lerp(430, 578, kT)];
    const keyRot = -40 + 40 * kT + 90 * prog(f, li + 72, 8);
    const hookRot = -70 * prog(f, li + 82, 10);
    const lw = wOf(L('latch'), 120), lL = 560 - lw / 2, lT = SH_Y - 120;
    const earMove = prog(f, w2 + 16, 22);
    const earP: P2 = [lerp(560, 1120, earMove), lerp(410, 380, earMove) - 22 * Math.sin(Math.PI * earMove)];
    const earOp = f < w2 ? outF(f, li + 80, 8) * fadeIn(f, li, 6) : vis(f, w2 + 12, w3, 8);
    const hello = f < ys + 20 ? 'Hello' : '#%@&!';
    return (
      <>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, clipPath: 'inset(228px 360px 200px 380px)'}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${z})`, transformOrigin: '760px 560px'}}>
            {shelfP > 0 && (
              <Svg>
                <rect x={420} y={SH_Y + dip} width={1120 * shelfP} height={24} rx={6} fill="#C98B55" stroke={NAVY} strokeWidth={4} />
                <line x1={430} y1={SH_Y + 7 + dip} x2={410 + 1120 * shelfP} y2={SH_Y + 7 + dip} stroke="#E0A46E" strokeWidth={4} />
                {[446, 1514].map((x) => x <= 420 + 1120 * shelfP && <path key={x} d={`M ${x - 14} ${SH_Y + 24 + dip} L ${x + 14} ${SH_Y + 24 + dip} L ${x} ${SH_Y + 64 + dip} Z`} fill="#A86F40" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />)}
              </Svg>
            )}
            {LOCKS.map((k, i) => {
              if (f < drops[i] + 2) return null;
              const glow = i === 2 ? (f >= w2 + 50 ? 0.5 + 0.5 * pulse(f, ae, 2, 14) : 0) : i === 1 ? pulse(f, tk, 2, 14) : i === 3 ? 0.5 * fadeIn(f, w3 + 10, 8) : 0;
              return <P key={i} src={L(k.src)} x={k.x} y={lockY(i)} h={k.h} bottom style={{filter: glowF(i === 3 ? CYAN : i === 1 ? '#8FA3C7' : COL.green, glow)}} />;
            })}
            {/* the latch's hook flips open */}
            {f >= li + 82 && (
              <>
                <Svg><rect x={lL + lw * 0.26} y={lT + 120 * 0.26} width={lw * 0.42} height={120 * 0.33} rx={8} fill="#EDA655" /></Svg>
                <LatchHook px={lL + lw * 0.205} py={lT + 120 * 0.43} len={lw * 0.5} rot={hookRot} />
              </>
            )}
            <Burst f={f} at={li + 84} x={600} y={575} r={34} color={COL.red} />
            <Dust f={f} a={w2 + 14} x={1120} y={SH_Y} spread={90} />
            {/* envelope with a note that scrambles */}
            {f >= ys + 4 && f < wp + 20 && (
              <Grp op={outF(f, wp + 6, 10)} dx={120 * prog(f, wp, 16)} dy={-60 * prog(f, wp, 16)}>
                <div style={{position: 'absolute', left: 960 - 80, top: 286, width: 160, height: 70, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: f < ys + 20 ? FONT : 'Menlo, "DejaVu Sans Mono", monospace', fontWeight: 900, fontSize: 36, color: f < ys + 20 ? NAVY : COL.red, transform: `scale(${pop(f, ys + 4)}) rotate(${f >= ys + 20 && f < ys + 30 ? Math.sin(f * 2) * 6 : 0}deg)`}}>{hello}</div>
                <WEnv x={960} y={404} h={104} />
              </Grp>
            )}
            <Ear f={f} x={earP[0]} y={earP[1]} s={80} op={earOp} sc={pop(f, li)} />
            {f >= li + 30 && f < li + 56 && (
              <Svg>
                {[0, 1, 2, 3, 4, 5].map((i) => {
                  const q = prog(f, li + 30 + i * 2, 18), a = (i / 6) * Math.PI * 2;
                  return <circle key={i} cx={660 + Math.cos(a) * 70 * (1 - q)} cy={430 + Math.sin(a) * 50 * (1 - q)} r={5} fill={COL.yellow} stroke={NAVY} strokeWidth={2} opacity={1 - q * 0.6} />;
                })}
              </Svg>
            )}
            {f >= li + 46 && f < w1 && <P src={PO('l12_3')} x={keyP[0]} y={keyP[1]} h={64} rot={keyRot} sc={pop(f, li + 46)} op={outF(f, li + 96, 8)} />}
            <BigText f={f} at={w2 + 44} x={1250} y={372} text="?" size={60} color={COL.coral} out={w3} />
            <Check f={f} at={ae + 6} x={1120} y={392} size={52} />
            {LOCKS.map((k, i) => {
              const en = ['WEP', i === 1 && f >= tk ? 'WPA · TKIP' : 'WPA', i === 2 && f >= ae ? 'WPA2 · AES' : 'WPA2', 'WPA3'][i];
              const ru = ['хлипкий', 'крепче', 'стальной', 'новейший'][i];
              const bg = i === 1 && f >= tk ? '#E3E9F4' : i === 2 && f >= ae ? '#E6F7E0' : '#fff';
              const a = drops[i] + 12;
              const reA = i === 1 && f >= tk ? tk : i === 2 && f >= ae ? ae : a;
              return <Chip key={i + (reA !== a ? 10 : 0)} f={f} a={reA} x={k.x} y={720} en={en} ru={ru} size={27} bg={bg} dot={[COL.red, '#8FA3C7', COL.green, CYAN][i]} g={i === 2 ? pulse(f, ae, 2, 14) : 0} gc={COL.green} />;
            })}
          </div>
        </div>
        <TC f={f} a={ys} out={wp - 6} term="Encryption" def="Captured encrypted data cannot be deciphered in any reasonable time." hl={['encrypted', 'cannot be deciphered']} ru="без ключа перехваченные данные не прочесть" />
        <TC f={f} a={wp} out={tk - 6} term="WEP" def="The original Wi-Fi security: the key never changes, so it is easy to hack." hl={['key never changes', 'easy to hack']} ru="первый замок вайфая: ключ не меняется, ломают легко" />
        <TC f={f} a={tk} term="TKIP vs AES" def="WPA encrypts with TKIP; WPA2 uses AES, the strongest encryption." hl={['TKIP', 'AES']} ru="у WPA шифр TKIP, у WPA2 — AES, самый сильный" />
      </>
    );
  },
  bot: (f) => {
    const ys = C('b24.yes'), wp = C('b25.wep'), li = C('b25.listen'), w1 = C('b26.wpa'), w2 = C('b26.wpa2'), w3 = C('b26.wpa3'), tk = C('b27.tkip'), ae = C('b27.aes');
    return B({
      pose: ps(f, [[0, 'explain'], [wp, 'point'], [li, 'think'], [w1, 'point'], [w2, 'point'], [w3, 'point'], [tk, 'explain'], [ae, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [li, 'worried'], [w2, 'happy'], [tk, 'neutral'], [ae, 'happy']]),
      gaze: gz(f, [[0, [960, 380]], [ys, [960, 380]], [wp, [560, 580]], [li, [600, 450]], [w1, [840, 560]], [w2, [1120, 540]], [w3, [1400, 540]], [tk, [840, 720]], [ae, [1120, 720]]]),
    });
  },
  stu: (f) => {
    const li = C('b25.listen'), w1 = C('b26.wpa'), w2 = C('b26.wpa2'), tk = C('b27.tkip'), ae = C('b27.aes');
    return S({
      pose: ps(f, [[0, 'idle'], [w1, 'think'], [w2 + 44, 'thumb'], [tk, 'idle'], [ae + 6, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [li + 84, 'surprised'], [w1, 'think'], [w2 + 44, 'happy'], [tk, 'neutral'], [ae + 6, 'happy']]),
      gaze: gz(f, [[0, [960, 420]], [li, [600, 480]], [w1, [840, 560]], [w2, [1120, 540]], [tk, [980, 720]], [ae, [1120, 600]]]),
      jump: hop(f, li + 84, 12, 22) + hop(f, ae + 8, 14, 22),
    });
  },
};

/* =================================================================== 9 KEYS: one shared key vs personal cards */
/** small ID card with a photo colour */
const IDCard: React.FC<{x: number; y: number; c: string; op?: number; sc?: number; glow?: number}> = ({x, y, c, op = 1, sc = 1, glow = 0}) =>
  op <= 0 || sc <= 0.001 ? null : (
    <svg width={60} height={40} viewBox="0 0 60 40" style={{position: 'absolute', left: x - 30, top: y - 20, overflow: 'visible', opacity: op, transform: `scale(${sc})`, filter: glowF(COL.green, glow)}}>
      <rect x={2} y={2} width={56} height={36} rx={6} fill="#fff" stroke={NAVY} strokeWidth={3} />
      <rect x={8} y={8} width={17} height={22} rx={3} fill={c} stroke={NAVY} strokeWidth={2} />
      <rect x={30} y={11} width={22} height={5} rx={2} fill="#9AA6C2" />
      <rect x={30} y={21} width={16} height={5} rx={2} fill="#C9D1E0" />
    </svg>
  );
const Sticky: React.FC<{x: number; y: number; txt: string; strike?: number; op?: number; sc?: number}> = ({x, y, txt, strike = 0, op = 1, sc = 1}) =>
  op <= 0 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: x - 90, top: y - 50, width: 180, height: 100, background: '#FFE27A', border: `3px solid ${NAVY}`, borderRadius: 6, boxSizing: 'border-box', transform: `rotate(-4deg) scale(${sc})`, opacity: op, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 5px 0 rgba(33,41,63,0.12)'}}>
      <div style={{position: 'relative', fontFamily: 'Menlo, "DejaVu Sans Mono", monospace', fontWeight: 800, fontSize: 27, color: NAVY, whiteSpace: 'nowrap'}}>
        {txt}
        {strike > 0 && <div style={{position: 'absolute', left: -6, top: '50%', width: `calc(${strike * 100}% + 12px)`, height: 5, marginTop: -2, borderRadius: 3, background: COL.red}} />}
      </div>
    </div>
  );
const KY_SRV: P2 = [1430, 830];
const keys: SceneDef = {
  id: 'keys',
  tint: ['#F0F0FA', '#D9D9F0'],
  Stage: ({f}) => {
    const hm = C('b28.home'), pe = C('b28.personal'), fi = C('b29.fired'), en = C('b29.ent'), ow = C('b29.own'), ra = C('b29.radius'), ak = C('s08.ask'), gu = C('b30.guest'), df = C('b30.default');
    const ph1 = 1 - prog(f, gu, 12);
    const lvT = prog(f, fi, 30, (x) => x);
    const lvWalk = f >= fi && f < fi + 30;
    const lvX = lerp(800, 842, lvT);
    const lvW = wOf(L('leaver'), 190);
    const srvW = wOf(PO('l14_1'), 230);
    const cards: [number, string][] = [[1066, COL.coral], [1130, COL.yellow], [1194, COL.teal]];
    const srvIn: P2 = [KY_SRV[0] - srvW / 2 + 6, 700];
    const ru = soft(f, ra, 130);
    const strike = prog(f, df + 22, 10);
    return (
      <>
        <Grp op={ph1} sc={lerp(0.8, 1, ph1)} ox={960} oy={600}>
          <VSt f={f} a={[pe, en]} left={['Personal', 'один пароль на всех', COL.yellow]} right={['Enterprise', 'у каждого свой вход', COL.blue]} />
          {f >= hm && f < pe && <Svg op={fadeIn(f, hm, 8)}><line x1={960} y1={342} x2={960} y2={lerp(342, 840, prog(f, hm, 16))} stroke={NAVY} strokeOpacity={0.35} strokeWidth={5} strokeDasharray="14 12" /></Svg>}
          {/* left: one key copied for everybody */}
          <P src={PO('l12_3')} x={650} y={420 + osc(f, 1.6, 3)} h={110} sc={pop(f, hm + 4)} style={{filter: glowF(COL.yellow, 0.4 + 0.3 * Math.sin(f / 8))}} rot={-20} />
          {f >= hm + 8 && <P src={PO('l02_4')} x={600} y={830} h={160} bottom sc={pop(f, hm + 8)} />}
          {[[530, 628], [600, 614], [670, 628]].map(([tx, ty], i) => {
            const a0 = hm + 24 + i * 8, t = prog(f, a0, 18);
            if (f < a0) return null;
            const [x, y] = t < 1 ? arcPt(t, 650, 430, tx, ty, 40) : [tx, ty];
            return <P key={i} src={PO('l12_3')} x={x} y={y + (t >= 1 ? osc(f, 1.4, 2, i) : 0)} h={46} rot={-20 + 30 * t} />;
          })}
          {f >= fi && <P src={L('leaver')} x={lvX} y={830 + walkBob(f, lvWalk, 4)} h={190} bottom op={fadeIn(f, fi, 8)} rot={walkRot(f, lvWalk, 2)} />}
          {f >= fi + 10 && <P src={PO('l12_3')} x={lvX - lvW / 2 + lvW * 0.62} y={830 - 190 * 0.5} h={34} rot={-30} style={{filter: glowF(COL.red, 0.5 + 0.5 * pulse(f, fi + 30, 3, 14))}} />}
          {/* right: own login, checked by RADIUS */}
          {f >= en && <P src={PO('l02_4')} x={1130} y={830 + hop(f, ak, 12, 16)} h={160} bottom flip sc={pop(f, en + 2)} />}
          {cards.map(([x, c], i) => <IDCard key={i} x={x} y={626 + hop(f, ak + i * 2, 12, 16)} c={c} sc={pop(f, ow + i * 6)} glow={f >= ra + 16 + i * 10 ? 0.7 : 0} />)}
          {f >= ra && <P src={PO('l14_1')} x={KY_SRV[0]} y={KY_SRV[1] + 70 * (1 - ru)} h={230} bottom op={clamp01(ru * 2)} style={{filter: glowF(COL.green, pulse(f, ra + 26, 3, 10))}} />}
          {f >= ra + 16 && (
            <Svg>
              {cards.map(([x], i) => {
                const p = prog(f, ra + 16 + i * 10, 10);
                return <line key={i} x1={x + 30} y1={626} x2={lerp(x + 30, srvIn[0], p)} y2={lerp(626, srvIn[1], p)} stroke={COL.green} strokeWidth={5} strokeDasharray="10 8" strokeDashoffset={-f * 1.5} strokeLinecap="round" />;
              })}
            </Svg>
          )}
          <Chip f={f} a={ra + 8} x={KY_SRV[0]} y={545} en="RADIUS server" ru="сервер проверки" size={27} dot={COL.green} />
        </Grp>
        {/* phase 2: a separate guest Wi-Fi, no factory password */}
        {f >= gu + 6 && <Rings f={f} a={gu + 10} x={1220} y={500} r1={340} per={48} col={ORANGE} />}
        {f >= gu + 6 && <P src={L('ap')} x={1220} y={500 + osc(f, 2, 2)} h={110} sc={pop(f, gu + 6)} />}
        <Chip f={f} a={gu + 12} x={1220} y={612} en="Guest Wi-Fi" ru="гостевой вайфай" size={27} dot={ORANGE} />
        {f >= gu + 16 && <P src={PO('l02_4')} x={1220} y={830} h={110} bottom sc={pop(f, gu + 16)} />}
        {f >= df && <P src={L('home_router')} x={750} y={560 + osc(f, 2, 2)} h={120} sc={pop(f, df)} />}
        <Sticky x={740} y={706} txt={f < df + 34 ? 'admin / admin' : '••••••••'} strike={f < df + 34 ? strike : 0} sc={pop(f, df + 8)} />
        {f >= df + 4 && <P src={K('max')} x={480} y={830} h={260} bottom sc={pop(f, df + 4)} />}
        <Check f={f} at={df + 36} x={884} y={700} size={52} />
        <TC f={f} a={pe} out={ra - 6} term="WPA2 Personal" def="Users authenticate with a pre-shared key (PSK); no special server is needed." hl={['pre-shared key']} ru="один общий пароль на всех, сервер не нужен" />
        <TC f={f} a={ra} out={gu + 4} term="WPA2 Enterprise" def="Each user is checked by an AAA RADIUS server: harder to set up, more secure." hl={['AAA RADIUS server', 'more secure']} ru="каждого проверяет сервер RADIUS: сложнее, но надёжнее" />
      </>
    );
  },
  bot: (f) => {
    const hm = C('b28.home'), pe = C('b28.personal'), fi = C('b29.fired'), ra = C('b29.radius'), s8 = LS('s08'), gu = C('b30.guest'), df = C('b30.default');
    return B({
      pose: ps(f, [[0, 'explain'], [pe, 'point'], [fi, 'think'], [ra, 'point'], [s8, 'idle'], [gu, 'explain'], [df, 'point']]),
      emo: em(f, [[0, 'neutral'], [fi, 'worried'], [ra, 'neutral'], [df, 'happy']]),
      gaze: gz(f, [[0, [650, 420]], [hm, [650, 420]], [pe, [600, 740]], [fi, [842, 700]], [C('b29.ent'), [1130, 700]], [ra, [1430, 700]], [s8, STU_EYE()], [gu, [1220, 520]], [df, [740, 700]]]),
    });
  },
  stu: (f) => {
    const pe = C('b28.personal'), fi = C('b29.fired'), ak = C('s08.ask'), df = C('b30.default');
    return S({
      pose: ps(f, [[0, 'idle'], [pe, 'think'], [fi, 'idle'], [ak, 'hand'], [LE('s08') + 6, 'idle'], [df + 36, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [pe, 'think'], [fi, 'worried'], [ak, 'think'], [df + 36, 'happy']]),
      gaze: gz(f, [[0, [700, 520]], [fi, [842, 700]], [ak, BOT_EYE()], [LE('s08') + 6, [1220, 600]], [df, [740, 700]]]),
      jump: hop(f, df + 38, 14, 24),
    });
  },
};

/* =================================================================== 10 GUARDS: the airport */
const AG_Y = 828, GATE_X = 600, GATE_H = 220, WX0 = 478, WSTOP = 540, WX1 = 1488, WV = 7.5;
const DESK: P2 = [1040, 560], SW: P2 = [850, 530], CAM: P2 = [850, 620], SIREN: P2 = [1200, 522], GUARD_X = 1410, CAN_X = 1215;
type Walker = {s: number; k: number; v?: number; stop?: [number, number]; back?: boolean};
/** x, direction and opacity of a walker at frame f (null = not on stage) */
const walkerAt = (w: Walker, f: number): {x: number; dir: number; op: number; moving: boolean} | null => {
  if (f < w.s) return null;
  const v = w.v ?? WV;
  let x: number, dir = 1, moving = true;
  if (!w.stop) x = WX0 + v * (f - w.s);
  else {
    const reach = w.s + (WSTOP - WX0) / v;
    if (f < reach) x = WX0 + v * (f - w.s);
    else if (f < w.stop[1]) { x = WSTOP; moving = false; }
    else if (w.back) { x = WSTOP - v * (f - w.stop[1]); dir = -1; }
    else x = WSTOP + v * (f - w.stop[1]);
  }
  const op = Math.min(clamp01((f - w.s) / 8), clamp01((WX1 - x) / 30), w.back && dir < 0 ? clamp01((x - WX0 + 30) / 30) : 1);
  return op <= 0 ? null : {x, dir, op, moving};
};
/** ghost copy of a passenger (a copy of the traffic) */
const Ghost: React.FC<{x: number; y: number; op?: number; red?: boolean}> = ({x, y, op = 1, red}) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <circle cx={x} cy={y - 11} r={6} fill="rgba(255,255,255,0.8)" stroke={red ? COL.red : NAVY} strokeWidth={2.5} strokeDasharray="4 3" />
      <rect x={x - 8} y={y - 4} width={16} height={18} rx={6} fill="rgba(255,255,255,0.8)" stroke={red ? COL.red : NAVY} strokeWidth={2.5} strokeDasharray="4 3" />
    </g>
  );
const guards: SceneDef = {
  id: 'guards',
  tint: ['#EAF3FB', '#CFE3F5'],
  Stage: ({f}) => {
    const st = st0('guards');
    const ap = C('b31.airport'), gt = C('b32.gate'), fw = C('b32.fw'), cm = C('b33.cams'), al = C('b33.alarm'), id = C('b33.ids'), mr = C('b34.mirror'), pm = C('b34.pm'), gd = C('b35.guard'), gr = C('b35.grab'), ip = C('b35.ips');
    const z = 1 + 0.3 * prog(f, mr, 16) - 0.3 * prog(f, pm, 16);
    // walkers (passengers = packets)
    const ws: Walker[] = [];
    for (let s = ap + 14; s < gt - 70; s += 46) ws.push({s, k: ws.length % 3});
    const g1: Walker = {s: gt + 4 - (WSTOP - WX0) / WV, k: 0, stop: [gt + 4, gt + 44]};
    const g2: Walker = {s: gt + 64 - (WSTOP - WX0) / WV, k: 1, stop: [gt + 64, fw + 4], back: true};
    ws.push(g1, g2);
    for (let s = fw + 24; s < al - 50; s += 46) ws.push({s, k: ws.length % 3});
    const sus: Walker = {s: al - (GATE_X - WX0) / WV, k: -1};
    ws.push(sus);
    for (let s = al + 44; s < gr - 150; s += 46) ws.push({s, k: ws.length % 3});
    const sus2: Walker = {s: gr - (1239 - WX0) / 11, k: -1, v: 11};
    // lamp of the gate: green while someone passes, red for the wrong ticket
    const passing = ws.some((w) => { const p = walkerAt(w, f); return p && p.moving && p.dir > 0 && p.x > 500 && p.x < 640; });
    const red = f >= gt + 80 && f < fw + 24;
    const green = !red && ((f >= gt + 24 && f < gt + 60) || passing);
    // focus: dim the stations that are not explained
    const gateDim = f < cm ? 1 : lerp(1, 0.6, prog(f, cm, 10)) + 0.4 * prog(f, ip + 20, 10);
    const balDim = f < gt ? 1 : f < cm ? lerp(1, 0.6, prog(f, gt, 10)) : f < gd ? lerp(0.6, 1, prog(f, cm, 10)) : lerp(1, 0.6, prog(f, gd, 10)) + 0.4 * prog(f, ip + 20, 10);
    const gw = wOf(L('gate'), GATE_H), gL = GATE_X - gw / 2, gTop = 830 - GATE_H;
    const lamp: P2 = [gL + gw * 0.215, gTop + GATE_H * 0.07];
    const dw = wOf(L('cctv_desk'), 180), dL = DESK[0] - dw / 2, dT = DESK[1] - 180;
    const scr: [number, number, number, number][] = [[0.506, 0.68, 0.089, 0.273], [0.743, 0.929, 0.056, 0.265], [0.589, 0.857, 0.362, 0.507]];
    const sww = wOf(L('switch'), 60), swL = SW[0] - sww / 2, swT = SW[1] - 30;
    const lens: P2 = [CAM[0] - 21, CAM[1] + 6];
    const guardT = prog(f, gd, 12, (x) => x * x);
    const gH = 260, gWd = wOf(L('guard'), gH);
    // the second thief: walks fast into the guard, is pushed back and drops into the bin
    const s2 = f >= sus2.s ? Math.min(WX0 + 11 * (f - sus2.s), GUARD_X - gWd / 2 - 58) : -1;
    const push = prog(f, gr + 2, 8);
    const fall = prog(f, gr + 14, 14, (x) => x * x);
    const s2x = s2 - 30 * push + (CAN_X - (GUARD_X - gWd / 2 - 88)) * fall;
    const s2y = AG_Y - 90 * Math.sin(Math.PI * fall) - 26 * fall;
    const ghosts: React.ReactNode[] = [];
    if (f >= cm + 4 && f < gd + 20) {
      for (let s = cm + 4; s <= f; s += 26) {
        const t = (f - s) / 60;
        if (t < 0 || t > 1) continue;
        const red2 = s >= al - 26 && s < al + 26;
        const path: P2[] = [[760 + ((s * 37) % 220), 770], lens, [SW[0], SW[1] + 18], [SW[0] + 60, 552], [DESK[0] + 10, 552]];
        const [x, y] = along(path, t);
        ghosts.push(<Ghost key={s} x={x} y={y} op={Math.min(1, (1 - t) * 6, t * 8) * (f >= gd ? outF(f, gd + 8, 10) : 1)} red={red2} />);
      }
    }
    const drawWalker = (w: Walker, i: number) => {
      const p = walkerAt(w, f);
      if (!p) return null;
      const src = w.k < 0 ? L('suspect') : L('passenger');
      return (
        <P key={i} src={src} x={p.x} y={AG_Y + (p.moving ? walkBob(f + i * 7, true, 5) : 0)} h={w.k < 0 ? 150 : 140} bottom op={p.op} flip={p.dir < 0} rot={p.moving ? walkRot(f + i * 7, true, 2.5) : 0} style={w.k > 0 ? {filter: `hue-rotate(${w.k * 110}deg)`} : undefined} />
      );
    };
    return (
      <>
        <Frame f={f} a={st} s={z} ox={SW[0]} oy={560}>
          {/* hall: wall, windows, passage */}
          <Svg>
            <rect x={380} y={250} width={1180} height={600} fill="#EEF5FB" />
            {Array.from({length: 9}, (_, i) => <rect key={i} x={410 + i * 126} y={282} width={108} height={96} rx={6} fill="#D6EAF8" stroke="#B5CDE2" strokeWidth={3} />)}
            <rect x={380} y={790} width={1180} height={60} fill="#C9D1E0" />
            <line x1={380} y1={790} x2={1560} y2={790} stroke={NAVY} strokeWidth={4} />
            <line x1={380} y1={812} x2={1560} y2={812} stroke="#fff" strokeWidth={4} strokeDasharray="30 22" strokeDashoffset={-f * 1.2} />
            {[500, 700, 900, 1100, 1300, 1500].map((x) => <path key={x} d={`M ${x + ((f * 1.2) % 200) - 100} 830 l 12 6 l -12 6 Z`} fill="#9AA6C2" />)}
          </Svg>
          {/* balcony with the operator, the switch, the camera and the siren */}
          <Grp op={balDim}>
            {f >= cm && <Svg op={fadeIn(f, cm, 10) * (f >= gd ? outF(f, gd + 8, 10) : 1)}><path d={`M ${lens[0]} ${lens[1]} L 740 790 L 1000 790 Z`} fill="#7CC4F0" opacity={0.22} /></Svg>}
            <Svg>
              <rect x={800} y={560} width={440} height={16} rx={4} fill="#9AA6C2" stroke={NAVY} strokeWidth={4} />
              {[830, 1210].map((x) => <path key={x} d={`M ${x - 16} 576 L ${x + 16} 576 L ${x} 612 Z`} fill="#AEB8CC" stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />)}
              <path d={`M ${SW[0] + 4} ${CAM[1] - 38} L ${SW[0] + 4} ${SW[1] + 26}`} stroke={NAVY} strokeWidth={5} />
              <path d={`M ${swL + sww - 4} ${SW[1] + 18} L ${DESK[0] + 20} ${SW[1] + 18}`} stroke={f >= mr && f < pm + 20 ? COL.yellow : NAVY} strokeWidth={5} style={{filter: f >= mr && f < pm + 20 ? glowF(COL.yellow, 0.7) : undefined}} />
            </Svg>
            <P src={L('switch')} x={SW[0]} y={SW[1]} h={60} style={{filter: glowF(COL.yellow, f >= mr && f < pm + 10 ? 0.6 : 0)}} />
            {f >= mr && f < pm + 30 && <Svg>{Array.from({length: 9}, (_, i) => <circle key={i} cx={swL + sww * (0.135 + i * 0.091)} cy={swT + 60 * 0.32} r={3.5} fill={(Math.floor(f / 3) + i) % 3 === 0 ? COL.yellow : '#7CFC9A'} />)}</Svg>}
            <P src={PO('l10_5')} x={CAM[0]} y={CAM[1]} h={80} />
            <P src={L('cctv_desk')} x={DESK[0]} y={DESK[1]} h={180} bottom />
            {f >= cm && scr.map(([x0, x1, y0, y1], i) => {
              const sx = dL + dw * x0, sw2 = dw * (x1 - x0), sy = dT + 180 * y0, sh = 180 * (y1 - y0);
              const q = (((f - cm) / 50 + i * 0.3) % 1 + 1) % 1;
              const bad = f >= al + 6 && f < gd;
              return (
                <svg key={i} width={sw2} height={sh} style={{position: 'absolute', left: sx, top: sy, overflow: 'hidden', opacity: fadeIn(f, cm, 8)}}>
                  <circle cx={sw2 * q} cy={sh * 0.42} r={3} fill={NAVY} />
                  <rect x={sw2 * q - 3} y={sh * 0.52} width={6} height={sh * 0.3} rx={2} fill={NAVY} />
                  {bad && <rect x={sw2 * ((q + 0.45) % 1) - 6} y={sh * 0.22} width={12} height={sh * 0.66} rx={3} fill="none" stroke={COL.red} strokeWidth={2.5} />}
                </svg>
              );
            })}
            {f >= al && f < gd + 20 && (
              <Svg op={outF(f, gd + 10, 10)}>
                {[0, 1].map((i) => {
                  const a = ((f * 14 + i * 180) % 360) * (Math.PI / 180);
                  return <path key={i} d={`M ${SIREN[0]} ${SIREN[1] - 10} L ${SIREN[0] + 70 * Math.cos(a - 0.25)} ${SIREN[1] - 10 + 40 * Math.sin(a - 0.25)} L ${SIREN[0] + 70 * Math.cos(a + 0.25)} ${SIREN[1] - 10 + 40 * Math.sin(a + 0.25)} Z`} fill={COL.red} opacity={0.35} />;
                })}
              </Svg>
            )}
            <P src={PO('l12_9')} x={SIREN[0]} y={SIREN[1]} h={76} sc={1 + 0.08 * pulse(f, al, 3, 10)} style={{filter: glowF(COL.red, f >= al && f < gd ? 0.8 : 0)}} />
            <Burst f={f} at={al + 2} x={SIREN[0]} y={SIREN[1] - 20} r={44} color={COL.red} />
          </Grp>
          {/* ghost copies of the traffic go up to the operator */}
          <Svg>{ghosts}</Svg>
          {/* the gate (firewall) */}
          <Grp op={gateDim}>
            <P src={L('gate')} x={GATE_X} y={830} h={GATE_H} bottom sc={pop(f, ap + 6)} style={{filter: glowF(COL.green, f >= fw && f < cm ? 0.5 : 0)}} />
            {f >= ap + 10 && (
              <Svg>
                <rect x={lamp[0] - 22} y={lamp[1] - 9} width={44} height={20} rx={6} fill={red ? COL.red : green ? COL.green : '#5FD3C6'} stroke={NAVY} strokeWidth={3} style={{filter: glowF(red ? COL.red : COL.green, red || green ? 0.8 : 0)}} />
                {(red || green) && [-1, 0, 1].map((k) => <line key={k} x1={lamp[0] + k * 22} y1={lamp[1] - 18 + Math.abs(k) * 4} x2={lamp[0] + k * 30} y2={lamp[1] - 30 + Math.abs(k) * 4} stroke={red ? COL.red : COL.green} strokeWidth={5} strokeLinecap="round" />)}
              </Svg>
            )}
          </Grp>
          {ws.map(drawWalker)}
          {/* the guard (IPS) and the bin */}
          {f >= sus2.s && fall < 1 && <P src={L('suspect')} x={s2x} y={s2y} h={150} bottom sc={1 - 0.5 * fall} op={1 - clamp01((fall - 0.75) * 4)} rot={-14 * push - 50 * fall} />}
          {f >= gr + 4 && <P src={PO('l04_5')} x={CAN_X} y={830} h={90} bottom sc={pop(f, gr + 4)} />}
          <Burst f={f} at={gr + 26} x={CAN_X} y={748} r={36} color={COL.yellow} />
          {f >= gd && <P src={L('guard')} x={GUARD_X} y={830 - 100 * (1 - guardT) + hop(f, gd + 12, 8, 8)} h={gH} bottom rot={f >= gd + 20 && f < gr ? osc(f, 1.2, 2) : shk(f, gr, 12, 3)} />}
          <Dust f={f} a={gd + 12} x={GUARD_X} y={830} spread={120} />
          <SBub f={f} a={gt + 8} out={gt + 44} x={660} y={440} w={250} h={92} lines={['from: Internet', 'to: Shop']} tx={WSTOP + 10} ty={AG_Y - 150} size={27} />
          <SBub f={f} a={gt + 68} out={fw} x={660} y={440} w={270} h={92} lines={['from: Internet', 'to: Accounting']} tx={WSTOP + 10} ty={AG_Y - 150} size={27} />
        </Frame>
        <Chip f={f} a={fw + 4} x={GATE_X} y={530} en="Firewall" ru="проверка на входе" size={27} dot={COL.green} />
        <Chip f={f} a={id + 4} out={mr} x={DESK[0]} y={322} en="IDS" ru="сообщает" size={28} dot={COL.yellow} />
        <Chip f={f} a={pm + 16} x={DESK[0]} y={322} en="IDS" ru="сообщает" size={28} dot={COL.yellow} />
        <Chip f={f} a={ip + 2} x={GUARD_X} y={505} en="IPS" ru="блокирует" size={28} dot={COL.red} />
        <TC f={f} a={fw} out={id - 6} term="Firewall" def="Permits or denies traffic based on the source, the destination and the type of traffic." hl={['source', 'destination', 'type']} ru="пускать или нет: откуда, куда и что за трафик" />
        <TC f={f} a={id} out={pm - 6} term="IDS (Intrusion Detection System)" def="Works offline on a copy of the traffic: detects and alerts, but cannot stop it." hl={['copy', 'alerts']} ru="смотрит копию и поднимает тревогу, но не останавливает" />
        <TC f={f} a={pm} out={ip - 6} term="Port mirroring" def="The switch makes duplicate copies of the traffic and sends them to a monitor port." hl={['duplicate copies', 'monitor']} ru="коммутатор делает копию трафика для IDS" />
        <TC f={f} a={ip} term="IPS (Intrusion Prevention System)" def="Sits inline: traffic passes through it, and it drops malicious packets." hl={['inline', 'drops']} ru="стоит на пути и сам блокирует опасное" />
      </>
    );
  },
  bot: (f) => {
    const ap = C('b31.airport'), gt = C('b32.gate'), fw = C('b32.fw'), cm = C('b33.cams'), id = C('b33.ids'), mr = C('b34.mirror'), gd = C('b35.guard'), ip = C('b35.ips');
    return B({
      pose: ps(f, [[0, 'explain'], [gt, 'point'], [fw, 'explain'], [cm, 'point'], [id, 'think'], [mr, 'point'], [gd, 'point'], [ip, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [id, 'worried'], [mr, 'neutral'], [ip, 'happy']]),
      gaze: gz(f, [[0, [960, 700]], [ap, [960, 700]], [gt, [600, 650]], [cm, [1040, 470]], [id, [1300, 740]], [mr, [850, 530]], [gd, [1410, 650]], [ip, STU_EYE()]]),
    });
  },
  stu: (f) => {
    const fw = C('b32.fw'), al = C('b33.alarm'), id = C('b33.ids'), gr = C('b35.grab');
    return S({
      pose: ps(f, [[0, 'idle'], [fw, 'think'], [al, 'idle'], [id + 10, 'panic'], [id + 70, 'idle'], [gr + 14, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [fw, 'think'], [al, 'surprised'], [id + 10, 'worried'], [id + 70, 'neutral'], [gr + 14, 'happy']]),
      gaze: gz(f, [[0, [960, 700]], [fw, [600, 650]], [al, [1200, 520]], [id, [1300, 740]], [gr, [1250, 760]]]),
      jump: hop(f, al + 4, 12, 22) + hop(f, gr + 16, 14, 26),
    });
  },
};

/* =================================================================== 11 IDSIPS: side by side, host vs network */
const MiniRouter: React.FC<{x: number; y: number; op?: number; sc?: number}> = ({x, y, op = 1, sc = 1}) =>
  op <= 0 || sc <= 0.001 ? null : (
    <svg width={110} height={70} viewBox="0 0 110 70" style={{position: 'absolute', left: x - 55, top: y - 35, overflow: 'visible', opacity: op, transform: `scale(${sc})`}}>
      <line x1={30} y1={24} x2={22} y2={2} stroke={NAVY} strokeWidth={5} strokeLinecap="round" />
      <line x1={80} y1={24} x2={88} y2={2} stroke={NAVY} strokeWidth={5} strokeLinecap="round" />
      <rect x={4} y={22} width={102} height={42} rx={10} fill="#5D6A85" stroke={NAVY} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={34 + i * 14} cy={43} r={4} fill="#7CFC9A" />)}
    </svg>
  );
const IS_LAPS: P2[] = [[1440, 640], [1440, 725], [1440, 810]];
const idsips: SceneDef = {
  id: 'idsips',
  tint: ['#F4F1EA', '#E4DDCC'],
  Stage: ({f}) => {
    const gs = C('s09.guess'), sl = C('b36.slow'), cp = C('b36.copy'), ho = C('b37.host'), ne = C('b37.net');
    const ph1 = 1 - prog(f, ho, 10);
    const jerk = f >= sl ? Math.floor((f - sl) / 14) % 2 : 0;
    const qx = (i: number) => (f < sl ? 1010 + i * 40 : 1050 + i * 28 + (jerk ? 5 : 0));
    const flowIn = (f2: number, a: number, pts: P2[], per: number, n: number, col: string, key: string) =>
      f2 < a ? null : Array.from({length: n}, (_, i) => {
        const q = (((f2 - a) / per + i / n) % 1 + 1) % 1;
        const [x, y] = along(pts, q);
        return <circle key={key + i} cx={x} cy={y} r={7} fill={col} stroke={NAVY} strokeWidth={2.5} opacity={Math.min(1, q * 6, (1 - q) * 6)} />;
      });
    return (
      <>
        {/* phase 1: the table */}
        <Grp op={ph1} sc={lerp(0.9, 1, ph1)} ox={960} oy={540}>
          <VSt f={f} a={[gs, gs + 6]} left={['IDS', 'сообщает', COL.yellow]} right={['IPS', 'блокирует', COL.red]} />
          {f >= gs && <P src={L('cctv_desk')} x={680} y={445 + osc(f, 2, 2)} h={170} sc={pop(f, gs + 2)} />}
          {f >= gs && <P src={L('guard')} x={1240} y={445 + osc(f, 2, 2, 1)} h={180} sc={pop(f, gs + 8)} />}
          {f >= gs + 10 && f < cp + 14 && (
            <Grp op={0.5 * outF(f, cp, 12)} dy={-30 * prog(f, cp, 12)}>
              <StampX f={f} at={gs + 10} x={680} y={445} size={120} />
            </Grp>
          )}
          <BigText f={f} at={cp + 8} x={960} y={445} text="+" size={70} color={COL.green} />
          {f >= gs + 14 && <Svg>{[0, 1, 2].map((i) => <circle key={i} cx={qx(i)} cy={520} r={12} fill={COL.blue} stroke={NAVY} strokeWidth={3} />)}</Svg>}
          <Chip f={f} a={sl + 4} x={1240} y={600} w={360} en="inline" ru="стоит на пути" size={27} />
          <Chip f={f} a={sl + 16} x={1240} y={680} w={360} en="may slow traffic" ru="может тормозить" size={27} />
          <Chip f={f} a={cp + 2} x={680} y={600} w={360} en="copy of traffic" ru="смотрит копию" size={27} />
          <Chip f={f} a={cp + 14} x={680} y={680} w={360} en="no slowdown" ru="не тормозит" size={27} />
        </Grp>
        {/* phase 2: on one computer or for the whole network */}
        {f >= ho + 4 && <Svg op={fadeIn(f, ho + 4, 10)}><line x1={960} y1={300} x2={960} y2={lerp(300, 840, prog(f, ho + 4, 16))} stroke={NAVY} strokeOpacity={0.35} strokeWidth={5} strokeDasharray="14 12" /></Svg>}
        {f >= ho + 6 && <P src={L('laptop_b')} x={560} y={810} h={200} bottom sc={pop(f, ho + 6)} />}
        {f >= ho + 12 && <P src={L('guard')} x={780} y={810} h={150} bottom sc={pop(f, ho + 12)} rot={osc(f, 1.4, 1.5)} />}
        <Chip f={f} a={ho + 14} x={640} y={545} en="host-based" ru="на одном компьютере" size={27} />
        {f >= ne && (
          <Svg>
            {IS_LAPS.map(([x, y], i) => <line key={i} x1={1230} y1={725} x2={lerp(1230, x - 42, prog(f, ne + 8 + i * 4, 10))} y2={lerp(725, y, prog(f, ne + 8 + i * 4, 10))} stroke={NAVY} strokeWidth={5} />)}
            <line x1={978} y1={736} x2={1012} y2={736} stroke={NAVY} strokeWidth={5} strokeDasharray="10 7" opacity={fadeIn(f, ne + 4, 6)} />
            <line x1={1128} y1={730} x2={lerp(1128, 1180, prog(f, ne + 6, 8))} y2={727} stroke={NAVY} strokeWidth={5} />
            {flowIn(f, ne + 24, [[1180, 727], [1230, 725], [1398, 640]], 40, 2, COL.blue, 'n1')}
            {flowIn(f, ne + 30, [[1180, 727], [1230, 725], [1398, 810]], 40, 2, COL.blue, 'n2')}
          </Svg>
        )}
        <MiniRouter x={1230} y={725} sc={pop(f, ne + 2)} />
        {IS_LAPS.map(([x, y], i) => <LapSvg key={i} x={x} y={y} w={84} sc={pop(f, ne + 10 + i * 4)} />)}
        {f >= ne + 6 && <P src={L('guard')} x={1070} y={810} h={150} bottom sc={pop(f, ne + 6)} rot={osc(f, 1.4, 1.5, 2)} />}
        <Chip f={f} a={ne + 10} x={1230} y={545} en="network-based" ru="на всю сеть" size={27} />
        <TC f={f} a={gs} out={ho - 6} term="IDS vs IPS" def="IDS: offline, detects and alerts. IPS: inline, detects and stops the traffic." hl={['offline', 'inline', 'stops']} ru="IDS сообщает, IPS останавливает — их ставят вместе" />
        <TC f={f} a={ho} term="Host-based vs network-based" def="IDS/IPS software on one host, or a sensor for the whole network." hl={['on one host', 'whole network']} ru="на одном компьютере или на всю сеть" />
      </>
    );
  },
  bot: (f) => {
    const s9 = LS('s09'), sl = C('b36.slow'), cp = C('b36.copy'), ho = C('b37.host'), ne = C('b37.net');
    return B({
      pose: ps(f, [[0, 'idle'], [sl, 'point'], [cp, 'point'], [cp + 30, 'explain'], [ho, 'explain'], [ho + 20, 'point'], [ne, 'point']]),
      emo: em(f, [[0, 'neutral'], [cp, 'happy'], [ho, 'neutral'], [ne, 'happy']]),
      gaze: gz(f, [[0, STU_EYE()], [sl, [1240, 520]], [cp, [680, 520]], [ho, [640, 700]], [ne, [1230, 720]]]),
    });
  },
  stu: (f) => {
    const gs = C('s09.guess'), sl = C('b36.slow'), cp = C('b36.copy'), ho = C('b37.host'), ne = C('b37.net');
    return S({
      pose: ps(f, [[0, 'hand'], [LE('s09') + 6, 'idle'], [sl, 'think'], [cp + 14, 'thumb'], [ho, 'idle'], [ne + 14, 'thumb']]),
      emo: em(f, [[0, 'think'], [gs, 'think'], [cp + 14, 'happy'], [ho, 'neutral'], [ne + 14, 'happy']]),
      gaze: gz(f, [[0, BOT_EYE()], [LE('s09') + 6, [1240, 520]], [cp, [680, 600]], [ho, [640, 700]], [ne, [1230, 720]]]),
      jump: hop(f, cp + 16, 12, 20) + hop(f, ne + 16, 14, 24),
    });
  },
};

/* =================================================================== 12 VPN: a sealed pipe over a busy street */
const VP_X0 = 576, VP_X1 = 1246, VP_Y = 480, VP_N = 5, VP_WALL: P2 = [1290, 742];
const vpn: SceneDef = {
  id: 'vpn',
  tint: ['#EAF6F0', '#CDEBDD'],
  Stage: ({f}) => {
    const hm = C('b38.home'), sr = C('b38.street'), pp = C('b39.pipe'), lk = C('b39.lock'), vp = C('b39.vpn'), sm = C('s10.sum');
    const segW = (VP_X1 - VP_X0) / VP_N, segH = segW / ar(L('pipe'));
    const reveal = prog(f, pp, 24, (x) => x);
    const cafeK = prog(f, sm, 12);
    const elbowL = lerp(668, 630, cafeK);
    const hw = wOf(K('hacker'), 200);
    const hLap: P2 = [1140 + hw * 0.22, 830 - 200 * 0.53];
    const envT = f >= sr + 14 && f < pp ? (((f - sr - 14) / 50) % 1) : -1;
    const ghostT = prog(f, sr + 40, 20);
    const ghostP = arcPt(ghostT, 1100, 580, hLap[0], hLap[1], 20);
    const bodyH = segH * 0.56;
    return (
      <>
        {/* street */}
        {f >= hm + 6 && (
          <Svg>
            <rect x={814} y={790} width={lerp(0, 456, prog(f, hm + 6, 14))} height={40} fill="#8C96AB" />
            <line x1={826} y1={810} x2={814 + lerp(0, 444, prog(f, hm + 6, 14))} y2={810} stroke="#fff" strokeWidth={4} strokeDasharray="26 18" strokeDashoffset={-f * 0.8} />
          </Svg>
        )}
        {f >= hm && <P src={K('olga')} x={462} y={830} h={200} bottom sc={pop(f, hm)} />}
        {f >= hm + 4 && <P src={L('home')} x={672} y={830} h={280} bottom sc={pop(f, hm + 4)} op={1 - cafeK} />}
        {cafeK > 0 && <P src={L('cafe')} x={672} y={830} h={280} bottom op={cafeK} />}
        {f >= hm + 8 && <P src={K('factory')} x={1400} y={830} h={300} bottom sc={pop(f, hm + 8)} />}
        {f >= sr && <P src={PO('l02_4')} x={930} y={830} h={120} bottom sc={pop(f, sr)} />}
        {f >= sr + 4 && <P src={K('hacker')} x={1140} y={830 + hop(f, lk + 6, 14, 30)} h={200} bottom sc={pop(f, sr + 4)} />}
        {/* without the pipe: letters fly in the open, a copy drops to the hacker */}
        {envT >= 0 && <WEnv x={lerp(820, 1262, envT)} y={580 - 30 * Math.sin(Math.PI * envT)} h={36} op={Math.min(1, envT * 8, (1 - envT) * 8) * outF(f, pp - 6, 6)} />}
        {ghostT > 0 && ghostT < 1 && <WEnv x={ghostP[0]} y={ghostP[1]} h={34} op={0.7} />}
        {ghostT >= 1 && f < pp && <Svg><path d={`M ${hLap[0] + 22} ${hLap[1] - 40} l 6 -12 l 6 12 l -6 12 Z`} fill={COL.yellow} stroke={NAVY} strokeWidth={2} opacity={0.5 + 0.5 * Math.sin(f / 3)} /></Svg>}
        {/* the pipe: elbows into both roofs, armoured segments */}
        {reveal > 0 && (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, clipPath: `inset(0 ${1920 - lerp(VP_X0 - 30, VP_WALL[0] + 24, reveal)}px 0 0)`}}>
            <Svg>
              {[`M ${VP_X0} ${VP_Y} L ${VP_X0} ${elbowL}`, `M ${VP_X1} ${VP_Y} L ${VP_X1} ${VP_WALL[1] - 30} Q ${VP_X1} ${VP_WALL[1]} ${VP_X1 + 30} ${VP_WALL[1]} L ${VP_WALL[0]} ${VP_WALL[1]}`].map((d, i) => (
                <g key={i}>
                  <path d={d} stroke={NAVY} strokeWidth={bodyH + 8} fill="none" strokeLinejoin="round" />
                  <path d={d} stroke="#8E99AE" strokeWidth={bodyH} fill="none" strokeLinejoin="round" />
                  <path d={d} stroke="#C3CBDA" strokeWidth={5} fill="none" strokeLinejoin="round" transform="translate(-8 -2)" />
                </g>
              ))}
              <rect x={VP_X0 - bodyH / 2 - 7} y={elbowL - 14} width={bodyH + 14} height={16} rx={4} fill="#6B768C" stroke={NAVY} strokeWidth={4} />
              <rect x={VP_WALL[0] - 16} y={VP_WALL[1] - bodyH / 2 - 7} width={16} height={bodyH + 14} rx={4} fill="#6B768C" stroke={NAVY} strokeWidth={4} />
            </Svg>
            {Array.from({length: VP_N}, (_, i) => <P key={i} src={L('pipe')} x={VP_X0 + segW * (i + 0.5)} y={VP_Y} h={segH} />)}
            {f >= lk && Array.from({length: 3}, (_, i) => {
              const q = (((f - lk) / 46 + i / 3) % 1 + 1) % 1;
              return <div key={i} style={{position: 'absolute', left: lerp(VP_X0 + 10, VP_X1 - 10, q) - 9, top: VP_Y - 9, width: 18, height: 18, borderRadius: 9, background: '#9FF5E6', boxShadow: '0 0 12px 5px #5FE3CF', opacity: Math.min(1, q * 8, (1 - q) * 8)}} />;
            })}
            {f >= vp && f < vp + 30 && <div style={{position: 'absolute', left: VP_X0, top: VP_Y - segH / 2, width: VP_X1 - VP_X0, height: segH, borderRadius: segH / 2, boxShadow: `0 0 ${30 * pulse(f, vp, 1, 30)}px ${12 * pulse(f, vp, 1, 30)}px ${COL.teal}`}} />}
          </div>
        )}
        <Ic n="lock" x={(VP_X0 + VP_X1) / 2} y={VP_Y + 2} s={54} sc={pop(f, lk, 240, 12)} />
        <Chip f={f} a={sr + 8} x={1030} y={392} en="Internet" ru="чужая сеть" size={27} dot={COL.coral} />
        <SBub f={f} a={lk + 10} x={1140} y={575} w={70} h={64} lines={['?']} tx={1140} ty={628} size={40} />
        <TC f={f} a={vp} term="VPN" def="A private network created between two endpoints across a public network; the traffic is encrypted." hl={['private network', 'public network', 'encrypted']} ru="частная сеть между двумя точками поверх интернета, всё зашифровано" />
      </>
    );
  },
  bot: (f) => {
    const hm = C('b38.home'), sr = C('b38.street'), pp = C('b39.pipe'), vp = C('b39.vpn'), s10 = LS('s10');
    return B({
      pose: ps(f, [[0, 'explain'], [sr, 'point'], [pp, 'point'], [vp, 'cheer'], [s10, 'idle']]),
      emo: em(f, [[0, 'neutral'], [sr + 30, 'worried'], [pp, 'neutral'], [vp, 'happy']]),
      gaze: gz(f, [[0, [650, 700]], [hm, [650, 700]], [sr, [1150, 700]], [pp, [990, 480]], [vp, [990, 480]], [s10, STU_EYE()]]),
    });
  },
  stu: (f) => {
    const sr = C('b38.street'), pp = C('b39.pipe'), sm = C('s10.sum');
    return S({
      pose: ps(f, [[0, 'idle'], [pp, 'think'], [sm, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [sr + 40, 'worried'], [pp, 'think'], [sm, 'proud']]),
      gaze: gz(f, [[0, [650, 700]], [sr, [1150, 700]], [pp, [990, 480]], [sm, BOT_EYE()]]),
      jump: hop(f, sm, 14, 24),
    });
  },
};

/* =================================================================== 13 RECAP: four cards */
const RX = [550, 837, 1124, 1411], RW = 268, RH = 340, RY = 560;
const RCARDS: {en: string[]; ru: string[]}[] = [
  {en: ['Wi-Fi goes', 'through walls'], ru: ['вайфай слышно', 'за стенами']},
  {en: ['Rogue AP inside,', 'Evil twin', 'outside'], ru: ['чужая точка внутри,', 'подделка снаружи']},
  {en: ['WPA2 + AES', 'or WPA3'], ru: ['сильное шифрование']},
  {en: ['IDS alerts,', 'IPS blocks'], ru: ['IDS сообщает,', 'IPS блокирует']},
];
const recap: SceneDef = {
  id: 'recap',
  tint: ['#EEF1FB', '#D9DFF5'],
  Stage: ({f}) => {
    const r = [C('b40.r1'), C('b40.r2'), C('b40.r3'), C('b40.r4')], got = C('s11.got'), nx = C('b41.next');
    const away = prog(f, nx, 14);
    const cur = r.reduce((k, a, i) => (f >= a ? i : k), -1);
    const pic = (i: number, cx: number, top: number) => {
      const y = top + 72;
      if (i === 0) return (
        <>
          <Svg>
            {[0, 1].map((k) => { const q = ((f / 40 + k / 2) % 1 + 1) % 1; return <path key={k} d={`M ${cx - 46 + 70 * q} ${y - 40} Q ${cx - 26 + 70 * q} ${y} ${cx - 46 + 70 * q} ${y + 40}`} stroke={CYAN} strokeWidth={4} fill="none" opacity={0.7 * (1 - q)} />; })}
            <rect x={cx + 24} y={y - 52} width={26} height={104} fill="#C96B4B" stroke={NAVY} strokeWidth={3} />
            {[0, 1, 2, 3].map((k) => <line key={k} x1={cx + 24} y1={y - 26 + k * 26} x2={cx + 50} y2={y - 26 + k * 26} stroke="#8E4A33" strokeWidth={2} />)}
          </Svg>
          <P src={L('ap')} x={cx - 62} y={y} h={70} />
        </>
      );
      if (i === 1) return (
        <>
          <P src={L('home_router')} x={cx - 62} y={y + 10} h={50} />
          <Club x={cx + 62} by={y + 50} h={92} filter={glowF(COL.red, 0.5)} txt={0} />
        </>
      );
      if (i === 2) return <P src={L('steel_lock')} x={cx} y={y} h={112} style={{filter: glowF(COL.green, 0.4)}} />;
      return (
        <>
          <P src={L('guard')} x={cx - 30} y={y} h={112} />
          <P src={PO('l12_9')} x={cx + 72} y={y + 24} h={50} />
        </>
      );
    };
    return (
      <>
        <TC f={f} a={r[0] - 10} out={nx} term="Remember" ru="запомни главное" small />
        {away < 1 && RX.map((cx, i) => {
          if (f < r[i]) return null;
          const p = pop(f, r[i], 170, 13);
          const glow = i === cur && f < got;
          const bounce = hop(f, got + i * 3, 12, 16);
          const top = RY - RH / 2;
          const c = RCARDS[i];
          return (
            <div key={i} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: (1 - away) * clamp01(p * 3), transform: `translate(${(960 - cx) * away}px, ${bounce - 70 * (1 - Math.min(1, p))}px) scale(${1 - 0.5 * away})`, transformOrigin: `${cx}px ${RY}px`}}>
              <div style={{position: 'absolute', left: cx - RW / 2, top, width: RW, height: RH, background: '#fff', border: `5px solid ${NAVY}`, borderRadius: 18, boxSizing: 'border-box', boxShadow: glow ? `0 0 0 7px ${COL.yellow}, 0 8px 0 rgba(33,41,63,0.10)` : '0 8px 0 rgba(33,41,63,0.10)'}} />
              {pic(i, cx, top)}
              <div style={{position: 'absolute', left: cx - RW / 2 + 8, top: top + 152, width: RW - 16, textAlign: 'center', fontFamily: FONT}}>
                {c.en.map((t, k) => <div key={k} style={{fontSize: 26, fontWeight: 800, color: NAVY, lineHeight: 1.16, whiteSpace: 'nowrap'}}>{t}</div>)}
                <div style={{height: 6}} />
                {c.ru.map((t, k) => <div key={k} style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.2, whiteSpace: 'nowrap'}}>{t}</div>)}
              </div>
              <div style={{position: 'absolute', left: cx - RW / 2 - 14, top: top - 14, width: 42, height: 42, borderRadius: 21, background: COL.yellow, border: `4px solid ${NAVY}`, boxSizing: 'border-box', textAlign: 'center', fontFamily: FONT, fontSize: 22, fontWeight: 900, color: NAVY, lineHeight: '34px'}}>{i + 1}</div>
            </div>
          );
        })}
        {f >= nx + 10 && <P src={K('olga')} x={860} y={830} h={240} bottom sc={pop(f, nx + 10)} />}
        {f >= nx + 16 && (
          <div style={{position: 'absolute', left: 970, top: 600, width: 220, height: 186, transform: `scale(${pop(f, nx + 16)})`, transformOrigin: '50% 100%'}}>
            <div style={{position: 'absolute', left: 92, top: 146, width: 36, height: 26, background: '#9AA6C2', border: `4px solid ${NAVY}`, boxSizing: 'border-box'}} />
            <div style={{position: 'absolute', left: 50, top: 168, width: 120, height: 14, background: '#9AA6C2', border: `4px solid ${NAVY}`, borderRadius: 7, boxSizing: 'border-box'}} />
            <div style={{position: 'absolute', left: 0, top: 0, width: 220, height: 150, background: '#3B4766', border: `5px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box'}}>
              <div style={{position: 'absolute', left: 6, top: 6, right: 6, bottom: 6, borderRadius: 7, background: 'linear-gradient(160deg, #4F8DFF 0%, #2F5FD0 100%)'}}>
                <svg width={70} height={70} viewBox="0 0 70 70" style={{position: 'absolute', left: 69, top: 34}}>
                  {[[4, 4], [37, 4], [4, 37], [37, 37]].map(([x, y], k) => <rect key={k} x={x} y={y} width={29} height={29} rx={4} fill="#fff" opacity={0.92} />)}
                </svg>
              </div>
            </div>
          </div>
        )}
      </>
    );
  },
  bot: (f) => {
    const r = [C('b40.r1'), C('b40.r2'), C('b40.r3'), C('b40.r4')], s11 = LS('s11'), nx = C('b41.next');
    return B({
      pose: ps(f, [[0, 'explain'], [r[0] + 4, 'point'], [r[1] - 2, 'explain'], [r[1] + 4, 'point'], [r[2] - 2, 'explain'], [r[2] + 4, 'point'], [r[3] - 2, 'explain'], [r[3] + 4, 'point'], [s11, 'idle'], [nx, 'wave']]),
      emo: em(f, [[0, 'neutral'], [s11, 'happy']]),
      gaze: gz(f, [[0, [520, 560]], [r[1], [820, 560]], [r[2], [1120, 560]], [r[3], [1420, 560]], [s11, STU_EYE()], [nx + 10, [960, 680]]]),
    });
  },
  stu: (f) => {
    const got = C('s11.got'), nx = C('b41.next');
    return S({
      pose: ps(f, [[0, 'think'], [got, 'thumb'], [nx, 'idle']]),
      emo: em(f, [[0, 'think'], [got, 'happy'], [nx + 10, 'surprised']]),
      gaze: gz(f, [[0, [960, 560]], [got, BOT_EYE()], [nx + 10, [900, 680]]]),
      jump: hop(f, got, 16, 40),
    });
  },
};

export const LP03: LectureDef = {
  id: 'lp03',
  num: 3,
  title: 'Wireless and Network Devices',
  titleRu: 'Беспроводные сети и сетевые устройства',
  tl: TLJ,
  dir: 'lp03',
  man: {},
  scenes: [join, air, rogue, twin, jam, blue, hide, wpa, keys, guards, idsips, vpn, recap],
};
