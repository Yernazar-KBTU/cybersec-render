/* Part 10 of the main video: Cloud Security (m17). 9 scenes, one big metaphor each. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import SIZES from '../data/img_sizes.json';
import TLJ from '../data/lp10_timeline.json';
import {C, COL, LE, LS, NAVY, at, clamp01, fadeIn, getTL, lerp, osc, pop, prog, soft} from '../lib/anim';
import {BigText, Burst, FONT, HL, HText} from '../lib/ui';
import {Packet, Pic, Win} from '../lib/kit';
import {Emo} from '../lib/Char';
import {B, BOT_EYE, LectureDef, S, STU_EYE, SceneDef} from '../scenes/common';

/* ------------------------------------------------------------------ small helpers */
type P2 = [number, number];
const SZ = SIZES as unknown as Record<string, [number, number]>;
const GR = '#66728C';
const ORG = '#FF9F43';
const ar = (src: string) => (SZ[src] ? SZ[src][0] / SZ[src][1] : 1);
const wOf = (src: string, h: number) => h * ar(src);
const L = (n: string) => 'lp10/' + n;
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
const shk = (f: number, a: number, d = 14, amp = 9) => (f >= a && f < a + d ? Math.sin((f - a) * 2.3) * amp * (1 - (f - a) / d) : 0);
const SS = (id: string) => getTL().scenes.find((s) => s.id === id)!.startF;
const SE = (id: string) => getTL().scenes.find((s) => s.id === id)!.endF;
/** picture box from its bottom centre: relative point (0..1) → stage point */
const pb = (src: string, x: number, by: number, h: number) => {
  const w = wOf(src, h);
  return {w, h, x0: x - w / 2, y0: by - h, P: (rx: number, ry: number): P2 => [x - w / 2 + rx * w, by - h + ry * h]};
};
const poly = (pts: P2[]) => pts.map(([x, y], i) => (i ? 'L ' : 'M ') + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ') + ' Z';

const Svg: React.FC<{op?: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({op = 1, children, style}) =>
  op <= 0 ? null : <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: op, ...style}}>{children}</svg>;
/** full-stage group: transform around (ox, oy) */
const Grp: React.FC<{sc?: number; op?: number; ox?: number; oy?: number; rot?: number; dx?: number; dy?: number; filter?: string; children?: React.ReactNode}> = ({sc = 1, op = 1, ox = 960, oy = 540, rot = 0, dx = 0, dy = 0, filter, children}) =>
  op <= 0.001 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: Math.min(1, op), transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${sc})`, transformOrigin: `${ox}px ${oy}px`, filter}}>{children}</div>
  );

/** label chip centred at (x, y): EN bold over a small RU line */
function Chip({f, a, out, x, y, en, ru, g = 0, gc = COL.yellow, w, size = 28, bg = '#fff', col = NAVY, icon}: {f: number; a: number; out?: number; x: number; y: number; en: string; ru?: string; g?: number; gc?: string; w?: number; size?: number; bg?: string; col?: string; icon?: React.ReactNode}) {
  if (f < a) return null;
  const p = pop(f, a, 180, 13);
  const op = out !== undefined ? outF(f, out) : 1;
  if (op <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p * (1 + 0.07 * g)})`, opacity: op * clamp01(p * 2), fontFamily: FONT, whiteSpace: 'nowrap'}}>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, width: w, boxSizing: 'border-box', background: bg, border: `3px solid ${NAVY}`, borderRadius: 16, padding: '4px 18px 6px', boxShadow: `0 0 0 ${7 * g}px ${gc}99, 0 5px 0 rgba(33,41,63,0.10)`}}>
        {icon}
        <div style={{textAlign: 'center'}}>
          <div style={{fontSize: size, fontWeight: 800, color: col, lineHeight: 1.08}}>{en}</div>
          {ru && <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.15}}>{ru}</div>}
        </div>
      </div>
    </div>
  );
}

/** compact term card at the top (y 18 to at most ~213): term, slide definition, RU line */
function TC({f, a, out, term, def, ru, hl = [], small, wide}: {f: number; a: number; out?: number; term: string; def?: string; ru?: string; hl?: string[]; small?: boolean; wide?: boolean}) {
  if (f < a - 1) return null;
  const pin = pop(f, a, 150, 15);
  const op = Math.min(fadeIn(f, a, 7), out !== undefined ? outF(f, out, 7) : 1);
  if (op <= 0) return null;
  const H: HL[] = hl.map((s) => [s, a + 12]);
  return (
    <div style={{position: 'absolute', left: wide ? 140 : 260, top: 18, width: wide ? 1640 : 1400, display: 'flex', justifyContent: 'center', opacity: op, transform: `translateY(${(1 - pin) * 22}px) scale(${0.96 + 0.04 * pin})`, transformOrigin: '50% 0%'}}>
      <div style={{background: 'rgba(255,255,255,0.95)', border: `4px solid ${NAVY}`, borderRadius: 24, padding: small ? '9px 30px 10px' : '11px 34px 12px', boxShadow: '0 8px 0 rgba(33,41,63,0.10)', fontFamily: FONT, color: NAVY, textAlign: 'center', maxWidth: wide ? 1600 : 1360}}>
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

/** one-line caption: EN bold + RU */
const Cap1: React.FC<{x: number; y: number; en: string; ru: string; op?: number; sc?: number}> = ({x, y, en, ru, op = 1, sc = 1}) =>
  op <= 0 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${sc})`, opacity: op, fontFamily: FONT, whiteSpace: 'nowrap', textShadow: '0 0 6px #fff, 0 0 4px #fff'}}>
      <span style={{fontSize: 26, fontWeight: 800, color: NAVY}}>{en}</span>
      <span style={{fontSize: 21, fontWeight: 600, color: GR}}>{' · ' + ru}</span>
    </div>
  );

/** caption block: EN (may wrap inside w) over RU */
const CapW: React.FC<{x: number; y: number; w: number; en: string; ru: string; op?: number; sc?: number}> = ({x, y, w, en, ru, op = 1, sc = 1}) =>
  op <= 0 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, transform: `scale(${sc})`, transformOrigin: '50% 0%', opacity: op, fontFamily: FONT, textAlign: 'center', textShadow: '0 0 6px #fff, 0 0 4px #fff'}}>
      <div style={{fontSize: 26, fontWeight: 800, color: NAVY, lineHeight: 1.12}}>{en}</div>
      <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.2, marginTop: 2}}>{ru}</div>
    </div>
  );

/** list of white EN + RU rows that rise in one by one */
function Rows({f, a, rows, x, y, w, step = 8}: {f: number; a: number; rows: [string, string][]; x: number; y: number; w: number; step?: number}) {
  if (f < a) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, transform: 'translateY(-50%)', fontFamily: FONT}}>
      {rows.map(([en, ru], i) => {
        const p = soft(f, a + i * step, 130);
        return (
          <div key={i} style={{display: 'flex', gap: 14, alignItems: 'center', background: 'rgba(255,255,255,0.96)', border: `3px solid ${NAVY}`, borderRadius: 16, padding: '9px 18px', marginBottom: 12, opacity: clamp01(p * 1.5), transform: `translateY(${(1 - p) * 24}px)`, boxShadow: '0 5px 0 rgba(33,41,63,0.08)'}}>
            <div style={{width: 14, height: 14, borderRadius: 7, background: [COL.blue, COL.coral, COL.teal, COL.yellow][i % 4], border: `2.5px solid ${NAVY}`, flex: 'none'}} />
            <div>
              <div style={{fontSize: 27, fontWeight: 800, color: NAVY, lineHeight: 1.14}}>{en}</div>
              <div style={{fontSize: 21, fontWeight: 500, color: GR, lineHeight: 1.18}}>{ru}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** thought cloud centred at (x, y); small circles lead to (tx, ty) */
function Thought({f, a, out, x, y, w, h, tx, ty, children}: {f: number; a: number; out?: number; x: number; y: number; w: number; h: number; tx: number; ty: number; children?: React.ReactNode}) {
  if (f < a) return null;
  const p = pop(f, a, 190, 12);
  const op = out !== undefined ? outF(f, out, 8) : 1;
  if (op <= 0) return null;
  const ex = lerp(x, tx, 0.35), ey = ty > y ? y + h / 2 : y - h / 2;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: op, transform: `scale(${p})`, transformOrigin: `${tx}px ${ty}px`}}>
      <Svg>
        <circle cx={lerp(ex, tx, 0.4)} cy={lerp(ey, ty, 0.4)} r={9} fill="#fff" stroke={NAVY} strokeWidth={3.5} />
        <circle cx={lerp(ex, tx, 0.8)} cy={lerp(ey, ty, 0.8)} r={6} fill="#fff" stroke={NAVY} strokeWidth={3} />
      </Svg>
      <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: h / 2, boxSizing: 'border-box', boxShadow: '0 6px 0 rgba(33,41,63,0.10)'}} />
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

/* ------------------------------------------------------------------ small svg objects */
const Coin: React.FC<{x: number; y: number; r?: number; op?: number; spin?: number}> = ({x, y, r = 17, op = 1, spin = 1}) =>
  op <= 0 ? null : (
    <g opacity={op} transform={`translate(${x} ${y}) scale(${Math.max(0.18, Math.abs(spin))} 1)`}>
      <circle r={r} fill={COL.yellow} stroke={NAVY} strokeWidth={3.5} />
      <circle r={r * 0.6} fill="none" stroke="#E0A21F" strokeWidth={3} />
      <path d={`M ${-r * 0.4} ${-r * 0.52} A ${r * 0.68} ${r * 0.68} 0 0 1 ${r * 0.42} ${-r * 0.5}`} stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.85} />
    </g>
  );

/** small virtual-machine window (svg) centred at (x, y) */
const VmWin: React.FC<{x: number; y: number; w?: number; h?: number; col: string; sc?: number; op?: number; bad?: number}> = ({x, y, w = 92, h = 70, col, sc = 1, op = 1, bad = 0}) =>
  op <= 0 || sc <= 0.001 ? null : (
    <svg width={w} height={h} style={{position: 'absolute', left: x - w / 2, top: y - h / 2, overflow: 'visible', opacity: op, transform: `scale(${sc})`}}>
      <rect x={2} y={2} width={w - 4} height={h - 4} rx={9} fill="#fff" stroke={NAVY} strokeWidth={4} />
      <path d={`M 2 ${h * 0.27} V 11 A 9 9 0 0 1 11 2 H ${w - 11} A 9 9 0 0 1 ${w - 2} 11 V ${h * 0.27} Z`} fill={col} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
      <rect x={9} y={h * 0.27 + 6} width={w - 18} height={h * 0.73 - 15} rx={4} fill={col} opacity={0.3} />
      <rect x={15} y={h * 0.27 + 12} width={(w - 30) * 0.72} height={6} rx={3} fill={NAVY} opacity={0.45} />
      <rect x={15} y={h * 0.27 + 24} width={(w - 30) * 0.46} height={6} rx={3} fill={NAVY} opacity={0.45} />
      {bad > 0 && <rect x={2} y={2} width={w - 4} height={h - 4} rx={9} fill={COL.red} opacity={0.55 * bad} />}
    </svg>
  );

/** layer slab with a white EN word */
const Slab: React.FC<{x: number; y: number; w: number; h: number; col: string; en: string; op?: number; sc?: number; g?: number}> = ({x, y, w, h, col, en, op = 1, sc = 1, g = 0}) =>
  op <= 0 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: op, transform: `scale(${sc})`, background: col, border: `4px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 28, color: '#fff', boxShadow: `0 0 0 ${8 * g}px ${COL.yellow}B0, 0 5px 0 rgba(33,41,63,0.14)`, textShadow: '0 2px 0 rgba(33,41,63,0.35)', whiteSpace: 'nowrap'}}>{en}</div>
  );

/** laptop (svg), bottom centre (x, by) */
const Laptop: React.FC<{x: number; by: number; sc?: number; lit?: number}> = ({x, by, sc = 1, lit = 1}) =>
  sc <= 0.001 ? null : (
    <svg width={300} height={180} style={{position: 'absolute', left: x - 150, top: by - 180, overflow: 'visible', transform: `scale(${sc})`, transformOrigin: '50% 100%'}}>
      <rect x={20} y={2} width={260} height={160} rx={14} fill="#3B4766" stroke={NAVY} strokeWidth={5} />
      <rect x={33} y={15} width={234} height={134} rx={7} fill="#55607E" />
      <rect x={33} y={15} width={234} height={134} rx={7} fill="#CFE3FF" opacity={lit} />
      <rect x={44} y={24} width={70} height={8} rx={4} fill="#fff" opacity={0.6 * lit} />
      <rect x={2} y={160} width={296} height={18} rx={8} fill="#9AA6C2" stroke={NAVY} strokeWidth={4} />
      <rect x={120} y={161} width={60} height={7} rx={3} fill="#7C88A6" />
    </svg>
  );

/** operating-system icon: card with four panes */
const OsIcon: React.FC<{x: number; y: number; s?: number; g?: number}> = ({x, y, s = 64, g = 0}) => (
  <svg width={s} height={s} viewBox="0 0 64 64" style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', filter: glowF(COL.yellow, g)}}>
    <rect x={2} y={2} width={60} height={60} rx={13} fill="#fff" stroke={NAVY} strokeWidth={4} />
    {[[13, 13], [34, 13], [13, 34], [34, 34]].map(([px, py], i) => <rect key={i} x={px} y={py} width={17} height={17} rx={3} fill={COL.blue} stroke={NAVY} strokeWidth={2.5} />)}
  </svg>
);
/** application icon: 3 by 3 coloured tiles */
const AppIcon: React.FC<{x: number; y: number; s?: number; g?: number}> = ({x, y, s = 64, g = 0}) => (
  <svg width={s} height={s} viewBox="0 0 64 64" style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', filter: glowF(COL.yellow, g)}}>
    <rect x={2} y={2} width={60} height={60} rx={13} fill="#fff" stroke={NAVY} strokeWidth={4} />
    {[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => <rect key={r * 3 + c} x={11 + c * 15} y={11 + r * 15} width={12} height={12} rx={3} fill={[COL.coral, COL.teal, COL.yellow, COL.purple, COL.blue, COL.green][(r * 3 + c) % 6]} stroke={NAVY} strokeWidth={2} />))}
  </svg>
);

/** closed padlock (svg) centred at (x, y), height about 34·s */
const Lockette: React.FC<{x: number; y: number; s?: number; op?: number; col?: string}> = ({x, y, s = 1, op = 1, col = COL.yellow}) =>
  op <= 0 || s <= 0.001 ? null : (
    <g opacity={op} transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -7 -2 V -9 A 7 7 0 0 1 7 -9 V -2" fill="none" stroke={NAVY} strokeWidth={4.5} />
      <rect x={-11} y={-3} width={22} height={18} rx={4} fill={col} stroke={NAVY} strokeWidth={3.5} />
      <circle cx={0} cy={5} r={2.6} fill={NAVY} />
    </g>
  );

/** shield (svg) centred at (x, y) */
const Shield: React.FC<{x: number; y: number; s?: number; op?: number; col?: string; crack?: number}> = ({x, y, s = 1, op = 1, col = COL.blue, crack = 0}) =>
  op <= 0 || s <= 0.001 ? null : (
    <g opacity={op} transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M 0 -30 L 25 -20 V 2 C 25 18 13 27 0 33 C -13 27 -25 18 -25 2 V -20 Z" fill={col} stroke={NAVY} strokeWidth={4.5} strokeLinejoin="round" />
      <path d="M -13 -14 L 0 -19 V 20 C -8 15 -13 9 -13 2 Z" fill="#fff" opacity={0.35} />
      {crack > 0 && <path d={`M -4 -30 L 4 -12 L -6 0 L 5 14 L -2 33`} fill="none" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" opacity={crack} />}
    </g>
  );

/* =================================================================== 1 CLOUD: the shop flies up, the cloud stands on the ground */
const DCL: P2[] = [[0.382, 0.465], [0.554, 0.465], [0.699, 0.465], [0.394, 0.524], [0.553, 0.524], [0.711, 0.524], [0.382, 0.627], [0.554, 0.627], [0.699, 0.627], [0.394, 0.686], [0.554, 0.686], [0.712, 0.686], [0.394, 0.782], [0.554, 0.782], [0.711, 0.782]];
const cloud: SceneDef = {
  id: 'cloud',
  tint: ['#EAF4FF', '#CFE4FA'],
  Stage: ({f}) => {
    const fly = C('b01.fly'), gs = C('s01.guess'), gr = C('b02.ground'), dc = C('b02.dc'), rent = C('b02.rent'), tcOut = LE('b02') - 14;
    const zoom = lerp(1.06, 1, prog(f, 0, 28));
    const cp = pop(f, fly, 170, 12);
    const land = fly + 36;
    const t = prog(f, fly + 6, 30);
    const fade = prog(f, gr, 16);
    const cy = 388 + osc(f, 3.2, 4);
    const sq = f >= land && f < land + 14 ? Math.sin(((f - land) / 14) * Math.PI) : 0;
    const [sx, sy] = arcPt(t, 860, 745, 1250, cy + 14, 250);
    const sh = lerp(210, 104, t);
    const up = soft(f, gr + 2, 120);
    const g = pb(L('data_center'), 1250, 850, 320);
    const cab = prog(f, rent, 12);
    const ak = prog(f, gr + 14, 10);
    const ay0 = cy + 114, ay1 = 528;
    return (
      <>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${zoom})`, transformOrigin: '860px 745px'}}>
          {/* chimney smoke */}
          <Svg>
            {[0, 1, 2].map((i) => {
              const q = ((f / 42 + i / 3) % 1 + 1) % 1;
              return <Puff key={i} x={630 + 14 * q} y={540 - 62 * q} r={9 + 13 * q} op={(1 - q) * 0.9} col="#F4F6FB" />;
            })}
          </Svg>
          <Pic src={K('factory')} x={560} y={850} h={320} bottom />
          {/* the internet cable with coins (rent) and envelopes (data) */}
          {cab > 0 && (
            <Svg>
              <line x1={690} y1={770} x2={lerp(690, 1056, cab)} y2={770} stroke={NAVY} strokeWidth={11} strokeLinecap="round" />
              <line x1={690} y1={770} x2={lerp(690, 1056, cab)} y2={770} stroke="#8DB4F0" strokeWidth={4} strokeDasharray="14 12" strokeDashoffset={-f * 2} strokeLinecap="round" />
              {f >= rent + 16 && [0, 1, 2].map((i) => {
                const lt = f - rent - 16 - i * 13;
                if (lt < 0) return null;
                const q = (lt / 40) % 1;
                const [x, y] = arcPt(q, 730, 722, 1030, 722, 66);
                return <Coin key={i} x={x} y={y} op={Math.min(1, q * 6, (1 - q) * 6)} spin={Math.cos(q * Math.PI * 4)} />;
              })}
            </Svg>
          )}
          {f >= rent + 12 && [0, 1, 2, 3].map((i) => {
            const q = (((f - rent - 12) / 54 + i / 4) % 1 + 1) % 1;
            const x = i % 2 === 0 ? lerp(718, 1030, q) : lerp(1030, 718, q);
            return <Packet key={i} x={x} y={770} s={0.62} op={Math.min(1, q * 5, (1 - q) * 5) * fadeIn(f, rent + 12, 8)} />;
          })}
          <Cap1 x={878} y={809} en="internet" ru="интернет" op={fadeIn(f, rent + 8, 8)} sc={f >= rent + 8 ? pop(f, rent + 8, 180, 13) : 0} />
          {/* the data centre rises from the floor */}
          {f >= gr && (
            <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: clamp01(up * 2), transform: `translateY(${(1 - up) * 90}px)`}}>
              <Pic src={L('data_center')} x={1250} y={850} h={320} bottom />
              {f >= dc && (
                <Svg>
                  {DCL.map(([rx, ry], i) => {
                    const on = (Math.floor((f - dc) / 6) + i * 2) % 5 < 3;
                    const [x, y] = g.P(rx, ry);
                    return <circle key={i} cx={x} cy={y} r={on ? 6 : 3.5} fill={i % 3 === 1 ? '#8FF0FF' : '#B8FF8F'} opacity={(on ? 1 : 0.35) * fadeIn(f, dc, 6)} style={{filter: on ? 'drop-shadow(0 0 5px #C8FFA8)' : undefined}} />;
                  })}
                </Svg>
              )}
            </div>
          )}
          {/* the cloud: in the sky, then only a name for the building below */}
          {f >= fly && <Pic src={L('cloud_big')} x={1250} y={cy} h={220} sc={cp * (1 + 0.06 * sq)} op={lerp(1, 0.45, fade)} />}
          {ak > 0 && (
            <Svg op={fadeIn(f, gr + 14, 6)}>
              <line x1={1250} y1={ay0} x2={1250} y2={lerp(ay0, ay1 - 8, ak)} stroke={NAVY} strokeWidth={5} strokeDasharray="10 8" strokeLinecap="round" />
              {ak > 0.95 && <path d={`M 1238 ${ay1 - 16} L 1250 ${ay1} L 1262 ${ay1 - 16}`} fill="none" stroke={NAVY} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />}
            </Svg>
          )}
          {/* the web shop flies into the cloud */}
          {t > 0.04 && t < 0.98 && (
            <Svg>
              {[1, 2, 3].map((k) => {
                const tt = Math.max(0, t - 0.07 * k);
                const [px, py] = arcPt(tt, 860, 745, 1250, cy + 14, 250);
                return <Puff key={k} x={px - 10} y={py + 30} r={13 - 2.5 * k} op={0.8 - 0.2 * k} col="#fff" />;
              })}
            </Svg>
          )}
          {f < fly + 6 ? <Pic src={K('shop')} x={860} y={850} h={210} bottom /> : <Pic src={K('shop')} x={sx} y={sy} h={sh} rot={t < 1 ? -8 * Math.sin(Math.PI * t) : 0} />}
          <BigText f={f} at={gs} out={gr} x={1470} y={300} text="?" size={76} color={COL.blue} rot={osc(f, 0.9, 8)} />
          <Chip f={f} a={dc + 4} x={890} y={575} en="Servers" ru="серверы" />
        </div>
        <TC f={f} a={gr - 4} out={tcOut} term="Cloud computing" def="Computing, storage, software and servers through the internet." ru="облако: чужие серверы и программы, которые арендуют через интернет" hl={['Computing, storage, software and servers']} />
      </>
    );
  },
  bot: (f) => {
    const fly = C('b01.fly'), land = fly + 36, s1 = LS('s01'), gr = C('b02.ground'), dc = C('b02.dc'), rent = C('b02.rent');
    return B({
      pose: ps(f, [[0, 'wave'], [fly, 'point'], [s1, 'idle'], [gr, 'explain'], [dc, 'point'], [rent, 'explain']]),
      emo: em(f, [[0, 'happy'], [fly, 'neutral'], [gr, 'happy']]),
      gaze: gz(f, [[0, STU_EYE()], [fly, [1040, 520]], [land, [1250, 395]], [s1, STU_EYE()], [gr, [1250, 640]], [dc, [1250, 690]], [rent, [880, 750]]]),
    });
  },
  stu: (f) => {
    const fly = C('b01.fly'), land = fly + 36, gs = C('s01.guess'), gr = C('b02.ground'), rent = C('b02.rent');
    return S({
      pose: ps(f, [[0, 'idle'], [gs, 'hand'], [gr, 'shrug'], [rent, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [fly, 'surprised'], [gs, 'think'], [gr, 'happy']]),
      gaze: gz(f, [[0, [860, 745]], [fly, [1040, 480]], [land, [1250, 395]], [gs, BOT_EYE()], [gr + 10, [1250, 650]], [rent, [880, 760]]]),
      jump: hop(f, fly + 6, 14, 26),
    });
  },
};

/* =================================================================== 2 HYPER: one field, many plots; then where the hypervisor stands */
const FQ: P2[][] = [
  [[0.16, 0.11], [0.47, 0.11], [0.47, 0.39], [0.12, 0.39]],
  [[0.52, 0.11], [0.84, 0.11], [0.88, 0.39], [0.52, 0.39]],
  [[0.1, 0.51], [0.47, 0.51], [0.47, 0.83], [0.06, 0.83]],
  [[0.52, 0.51], [0.9, 0.51], [0.94, 0.83], [0.52, 0.83]],
];
const FC: P2[] = [[0.31, 0.25], [0.69, 0.25], [0.28, 0.67], [0.73, 0.67]];
const RLED = [0.237, 0.433, 0.629, 0.825];
const VMC = [COL.teal, COL.coral, COL.yellow];
/** blinking green lights on the purple rack pool/l14_1 (bottom centre x, by, height h) */
const RackLeds: React.FC<{f: number; x: number; by: number; h: number; op?: number}> = ({f, x, by, h, op = 1}) => {
  const r = pb(PO('l14_1'), x, by, h);
  return (
    <Svg op={op}>
      {RLED.map((ry, i) => {
        const on = (Math.floor(f / 8) + i) % 3 !== 0;
        const [cx, cy] = r.P(0.171, ry);
        return <circle key={i} cx={cx} cy={cy} r={h * 0.022} fill="#C8FF9A" opacity={on ? 0.95 : 0.2} style={{filter: on ? 'drop-shadow(0 0 5px #B6FF8F)' : undefined}} />;
      })}
    </Svg>
  );
};
const hyper: SceneDef = {
  id: 'hyper',
  tint: ['#F3EEFC', '#DDD2F4'],
  Stage: ({f}) => {
    const s0 = SS('hyper'), sg = C('s02.guess'), no = C('b03.no'), fld = C('b03.field'), vm = C('b03.vm'), mgr = C('b04.mgr'), t1 = C('b05.t1'), t2 = C('b05.t2');
    const p1 = 1 - prog(f, t1, 10);
    const rx = lerp(760, 520, prog(f, no + 4, 16));
    const rp = pop(f, s0 + 4, 170, 12);
    const fg = pb(L('field_plots'), 1045, 850, 360);
    const fp = soft(f, fld + 4, 120);
    const mx = lerp(1462, 1440, prog(f, mgr, 16));
    const tank = fg.P(0.5, 0.44);
    // part 2
    const r1 = pop(f, t1 + 12, 170, 11), h1 = pop(f, t1 + 20, 170, 11);
    const lp = pop(f, t2 + 2, 170, 12), w2 = pop(f, t2 + 10, 170, 11), h2 = pop(f, t2 + 18, 170, 11);
    const winG = pulse(f, t2 + 44, 2, 16);
    return (
      <>
        <TC f={f} a={vm} out={mgr - 2} term="Virtual machine" def="A computer that consists entirely of software, with its own operating system." ru="виртуальная машина — компьютер из программ, со своей системой" hl={['entirely of software']} />
        <TC f={f} a={mgr} out={t1 - 2} term="Hypervisor" def="Runs multiple independent operating systems on one physical system." ru="программа, которая делит один настоящий компьютер на виртуальные" hl={['multiple independent operating systems']} />
        <TC f={f} a={t1 + 4} term="Type 1 vs Type 2 hypervisor" def="Type 1 = hardware virtualization; Type 2 = hosted virtualization." ru="Type 1 — прямо на железе; Type 2 — программа поверх системы" hl={['hardware', 'hosted']} />
        <Grp op={p1} sc={1 - 0.1 * (1 - p1)} ox={960} oy={700}>
          {/* ghost racks: «every company has its own server?» */}
          {[1068, 1348].map((gx, i) => {
            const a = sg + i * 6;
            if (f < a) return null;
            const out = prog(f, no, 10);
            if (out >= 1) return null;
            const gp = pop(f, a, 170, 12) * (1 + 0.12 * out);
            const r = pb(PO('l14_1'), gx, 850, 300);
            return (
              <React.Fragment key={i}>
                <Pic src={PO('l14_1')} x={gx} y={850} h={300} bottom sc={gp} op={0.38 * (1 - out)} style={{filter: 'grayscale(1)'}} />
                <Svg op={1 - out}>
                  <rect x={r.x0 - 10} y={r.y0 - 8} width={r.w + 20} height={316} rx={16} fill="none" stroke={NAVY} strokeWidth={4} strokeDasharray="12 10" opacity={0.55} transform={`translate(${gx} 850) scale(${gp}) translate(${-gx} -850)`} />
                </Svg>
                <BigText f={f} at={a + 4} out={no} x={gx} y={498} text="?" size={60} color={COL.purple} />
              </React.Fragment>
            );
          })}
          {[1068, 1348].map((gx, i) => <Burst key={i} f={f} at={no} x={gx} y={700} r={110} color="#AEB6C8" n={9} />)}
          {/* the real rack: one server */}
          <Pic src={PO('l14_1')} x={rx} y={850} h={300} bottom sc={rp} />
          {f >= s0 + 10 && <RackLeds f={f} x={rx} by={850} h={300} />}
          <BigText f={f} at={fld} x={725} y={640} text="≈" size={92} color={COL.purple} />
          {/* the field = the same server, divided into plots */}
          {f >= fld + 4 && (
            <Grp sc={0.7 + 0.3 * fp} op={clamp01(fp * 2)} ox={1045} oy={850} dy={osc(f, 2.6, 1.5)}>
              <Pic src={L('field_plots')} x={1045} y={850} h={360} bottom />
              <Svg>
                {FQ.map((q, k) => {
                  const a = fld + 12 + 6 * k;
                  if (f < a) return null;
                  const o = 0.5 * (1 - prog(f, a, 18));
                  return o > 0 ? <path key={k} d={poly(q.map(([u, v]) => fg.P(u, v)))} fill={COL.yellow} opacity={o} /> : null;
                })}
                {f >= vm && f < t1 + 2 && (
                  <path d={poly(FQ[0].map(([u, v]) => fg.P(u, v)))} fill={COL.yellow} fillOpacity={0.16 + 0.08 * Math.sin(f / 6)} stroke={COL.yellow} strokeWidth={7} strokeLinejoin="round" opacity={fadeIn(f, vm, 8)} style={{filter: 'drop-shadow(0 0 6px #FFC940)'}} />
                )}
                {f >= mgr + 8 && FC.map((c, k) => [0, 1, 2].map((j) => {
                  const q = (((f - mgr - 8) / 26 + j / 3) % 1 + 1) % 1;
                  const [ex, ey] = fg.P(c[0], c[1]);
                  return <circle key={k * 3 + j} cx={lerp(tank[0], ex, q)} cy={lerp(tank[1], ey, q)} r={6} fill="#5FB8FF" stroke={NAVY} strokeWidth={2} opacity={Math.min(1, q * 5, (1 - q) * 5) * fadeIn(f, mgr + 8, 8)} />;
                }))}
              </Svg>
            </Grp>
          )}
          {/* the field manager = the hypervisor */}
          {f >= mgr && <Pic src={L('manager')} x={mx} y={850 + hop(f, mgr + 16, 12, 10) + (f > mgr + 30 ? osc(f, 2.2, 1.5) : 0)} h={300} bottom op={fadeIn(f, mgr, 10)} />}
          <Chip f={f} a={vm + 4} x={958} y={435} en="Virtual machine" ru="виртуальная машина" />
          <Chip f={f} a={mgr + 6} x={1440} y={497} en="Hypervisor" ru="управляющий" />
        </Grp>
        {/* Type 1: rack → hypervisor → VMs */}
        {f >= t1 + 12 && (
          <>
            <Pic src={PO('l14_1')} x={720} y={850 - 100 * (1 - r1)} h={270} bottom op={clamp01(r1 * 3)} />
            {f >= t1 + 26 && <RackLeds f={f} x={720} by={850} h={270} />}
            {f >= t1 + 20 && <Slab x={720} y={538 - 60 * (1 - h1)} w={380} h={64} col={COL.purple} en="Hypervisor" op={clamp01(h1 * 3)} />}
            {[598, 720, 842].map((x, i) => (f >= t1 + 28 + 4 * i ? <VmWin key={i} x={x} y={444 + osc(f, 2.4, 1.5, i)} w={106} h={80} col={VMC[i]} sc={pop(f, t1 + 28 + 4 * i, 200, 12)} /> : null))}
            <Chip f={f} a={t1 + 36} x={720} y={345} en="Type 1: hardware virtualization" ru="прямо на железе" size={27} />
          </>
        )}
        {/* Type 2: laptop → Windows → hypervisor → VMs */}
        {f >= t2 + 2 && (
          <>
            <Laptop x={1240} by={850} sc={1.15 * lp} lit={fadeIn(f, t2 + 6, 8)} />
            {f >= t2 + 10 && <Slab x={1240} y={603 - 60 * (1 - w2)} w={380} h={60} col={COL.blue} en="Windows" op={clamp01(w2 * 3)} g={winG} />}
            {f >= t2 + 18 && <Slab x={1240} y={533 - 60 * (1 - h2)} w={380} h={60} col={COL.purple} en="Hypervisor" op={clamp01(h2 * 3)} />}
            {[1178, 1302].map((x, i) => (f >= t2 + 26 + 4 * i ? <VmWin key={i} x={x} y={441 + osc(f, 2.4, 1.5, i + 1)} w={106} h={80} col={VMC[i + 1]} sc={pop(f, t2 + 26 + 4 * i, 200, 12)} /> : null))}
            <Chip f={f} a={t2 + 30} x={1240} y={345} en="Type 2: hosted virtualization" ru="программа поверх Windows" size={27} />
          </>
        )}
      </>
    );
  },
  bot: (f) => {
    const s2 = LS('s02'), no = C('b03.no'), fld = C('b03.field'), vm = C('b03.vm'), mgr = C('b04.mgr'), t1 = C('b05.t1'), t2 = C('b05.t2');
    return B({
      pose: ps(f, [[0, 'idle'], [no, 'explain'], [fld, 'point'], [mgr - 12, 'explain'], [mgr + 8, 'point'], [t1, 'explain'], [t1 + 22, 'point']]),
      emo: em(f, [[0, 'neutral'], [no, 'happy'], [vm, 'neutral'], [mgr, 'happy']]),
      gaze: gz(f, [[0, STU_EYE()], [s2, STU_EYE()], [no, [760, 650]], [fld, [1045, 650]], [vm, [958, 560]], [mgr, [1440, 700]], [t1, [720, 600]], [t2, [1240, 600]]]),
    });
  },
  stu: (f) => {
    const sg = C('s02.guess'), fld = C('b03.field'), mgr = C('b04.mgr'), t1 = C('b05.t1'), t2 = C('b05.t2');
    return S({
      pose: ps(f, [[0, 'idle'], [sg, 'hand'], [LE('s02') + 8, 'idle'], [mgr, 'think'], [t2 + 26, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [sg, 'think'], [fld, 'surprised'], [mgr, 'think'], [t2 + 26, 'happy']]),
      gaze: gz(f, [[0, [760, 700]], [sg, BOT_EYE()], [LE('s02'), [760, 650]], [fld, [1040, 650]], [mgr, [1430, 700]], [t1, [720, 620]], [t2, [1240, 620]]]),
      jump: hop(f, fld + 8, 14, 28),
    });
  },
};

/* =================================================================== 3 PIZZA: kitchen, base or ready pizza = IaaS, PaaS, SaaS */
const PCX = [580, 970, 1360];
const PTT = ['IaaS', 'PaaS', 'SaaS'];
const PCOL = [COL.blue, COL.teal, COL.coral];
const PBAR = [0.85, 0.5, 0.15];
const PCAP: [string, string][] = [['Infrastructure as a Service', 'серверы, диски, сеть'], ['Platform as a Service', 'платформа для своей программы'], ['Software as a Service', 'готовая программа']];
/** big title that turns from grey to its colour */
const Title: React.FC<{f: number; a: number; x: number; y: number; text: string; col: string; lit: number; size?: number}> = ({f, a, x, y, text, col, lit, size = 64}) => {
  if (f < a) return null;
  const p = pop(f, a, 170, 10);
  const st = (c: string, o: number): React.CSSProperties => ({position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${p * (1 + 0.1 * Math.sin(Math.PI * clamp01(lit < 1 ? lit : 1)))})`, opacity: o, fontFamily: FONT, fontWeight: 900, fontSize: size, color: c, WebkitTextStroke: `${Math.max(3, size / 22)}px ${NAVY}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap', lineHeight: 1, letterSpacing: -1});
  return (
    <>
      <div style={st('#C9CFDD', 1 - lit)}>{text}</div>
      {lit > 0 && <div style={st(col, lit)}>{text}</div>}
    </>
  );
};
const Plate: React.FC<{x: number; y: number; spin: number; op?: number}> = ({x, y, spin, op = 1}) =>
  op <= 0 ? null : (
    <g opacity={op} transform={`translate(${x} ${y}) scale(${Math.max(0.12, Math.abs(spin))} 1)`}>
      <ellipse cx={0} cy={6} rx={104} ry={26} fill="rgba(33,41,63,0.12)" />
      <ellipse cx={0} cy={0} rx={100} ry={24} fill="#fff" stroke={NAVY} strokeWidth={4} />
      <ellipse cx={0} cy={0} rx={64} ry={14} fill="#EEF2F8" stroke="#C9D2E2" strokeWidth={3} />
    </g>
  );
type Piece = 'mush' | 'olive' | 'sal';
const Topping: React.FC<{x: number; y: number; k: Piece; s?: number}> = ({x, y, k, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {k === 'mush' && (
      <>
        <rect x={-4} y={0} width={8} height={10} rx={3} fill="#F1E3CC" stroke={NAVY} strokeWidth={2.5} />
        <path d="M -12 2 A 12 10 0 0 1 12 2 Z" fill="#FFF6E8" stroke={NAVY} strokeWidth={2.5} strokeLinejoin="round" />
      </>
    )}
    {k === 'olive' && (
      <>
        <circle r={9} fill="#2D2B3A" stroke={NAVY} strokeWidth={2.5} />
        <circle r={3.8} fill="#C8423F" />
      </>
    )}
    {k === 'sal' && (
      <>
        <circle r={11} fill="#D9474B" stroke={NAVY} strokeWidth={2.5} />
        <circle cx={-4} cy={-3} r={2} fill="#F7B3AE" />
        <circle cx={4} cy={2} r={2} fill="#F7B3AE" />
        <circle cx={-1} cy={5} r={1.6} fill="#F7B3AE" />
      </>
    )}
  </g>
);
const PIECES: {k: Piece; from: P2; to: P2}[] = [
  {k: 'mush', from: [0.25, 0.27], to: [0.35, 0.25]},
  {k: 'olive', from: [0.7, 0.27], to: [0.6, 0.22]},
  {k: 'sal', from: [0.27, 0.66], to: [0.47, 0.44]},
  {k: 'mush', from: [0.25, 0.27], to: [0.64, 0.4]},
  {k: 'olive', from: [0.7, 0.27], to: [0.3, 0.42]},
  {k: 'sal', from: [0.27, 0.66], to: [0.5, 0.18]},
];
const Wrench: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(-40)`}>
    <rect x={-4} y={-2} width={8} height={22} rx={3} fill="#fff" stroke={NAVY} strokeWidth={2.5} />
    <path d="M -9 -14 A 10 10 0 1 0 9 -14 L 4 -9 L 0 -13 L -4 -9 Z" fill="#fff" stroke={NAVY} strokeWidth={2.5} strokeLinejoin="round" />
  </g>
);
const pizza: SceneDef = {
  id: 'pizza',
  tint: ['#FFF5E6', '#FADFB8'],
  Stage: ({f}) => {
    const q = C('b06.q'), pz = C('b06.pizza'), kit = C('b06.kitchen'), ia = C('b06.iaas'), mx = C('b06.max'), base = C('b07.base'), pa = C('b07.paas'), app = C('b07.app'), box = C('b08.box'), sa = C('b08.saas'), mail = C('b08.mail'), sum = C('s03.sum'), yes = C('b09.yes');
    const colOp = (i: number) => {
      let o = 1;
      const keys: [number, number][] = [[kit, i === 0 ? 1 : 0.35], [base, i === 1 ? 1 : 0.35], [box, i === 2 ? 1 : 0.35], [sum, 1]];
      for (const [a, v] of keys) {
        const t = prog(f, a, 10);
        if (t <= 0) break;
        o = lerp(o, v, t);
      }
      return o;
    };
    const lit = [ia, pa, sa].map((a) => prog(f, a, 10));
    const ex = 1 - prog(f, sum, 12);
    const arrive = [kit, base, box];
    // column A: kitchen, Max, OS and app icons
    const kp = pop(f, kit, 160, 11);
    const kg = pb(L('kitchen_rent'), 580, 636, 290);
    const fire = kg.P(0.69, 0.47);
    const shelf: P2[] = [[kg.P(0.2, 0.165)[0], kg.P(0.2, 0.165)[1] - 20], [kg.P(0.38, 0.165)[0], kg.P(0.38, 0.165)[1] - 20]];
    const icFrom: P2[] = [[478, 765], [682, 765]];
    const icA = [mx + 26, mx + 38];
    // column B: base, toppings tray, the shop
    const bp = prog(f, base, 16);
    const bg = pb(L('pizza_base'), 890, 650, 230);
    const tg = pb(L('toppings'), 1082, 470, 100);
    // column C: the box, Olga, mail in a browser
    const xp = pop(f, box, 170, 10);
    const xg = pb(L('pizza_box'), 1360, 640, 250);
    const env = prog(f, mail + 14, 12);
    return (
      <>
        <TC f={f} a={ia} out={base - 2} term="IaaS" def="Provides virtualized computing resources over the internet: servers, storage, network." ru="дают серверы, диски и сеть; систему и программы ставишь сам" hl={['virtualized computing resources']} />
        <TC f={f} a={pa} out={box - 2} term="PaaS" def="Remote access to the development tools and services used to deliver applications." ru="готовая платформа: на ней запускаешь свою программу" hl={['development tools and services']} />
        <TC f={f} a={sa} out={sum - 2} term="SaaS" def="Users access application software; the provider manages the infrastructure." ru="готовая программа через интернет" hl={['application software']} />
        <TC f={f} a={sum} term="Who manages what" def="From IaaS to SaaS the provider manages more and you manage less." ru="чем дальше, тем меньше работы тебе" hl={['provider manages more', 'you manage less']} />
        {PCX.map((cx, i) => (
          <Grp key={i} op={colOp(i)}>
            <Title f={f} a={q + 5 * i} x={cx} y={285} text={PTT[i]} col={PCOL[i]} lit={lit[i]} />
            <BigText f={f} at={q + 5 * i + 6} out={pz} x={cx} y={470} text="?" size={70} color="#C9CFDD" />
            {f >= pz && (
              <Svg op={outF(f, arrive[i] + 2, 8)}>
                <Plate x={cx} y={618} spin={Math.cos(2 * Math.PI * prog(f, pz + 3 * i, 22, (x) => x))} op={fadeIn(f, pz, 6)} />
              </Svg>
            )}
          </Grp>
        ))}
        {/* A: rent the kitchen = IaaS */}
        <Grp op={colOp(0)}>
          {f >= kit && <Pic src={L('kitchen_rent')} x={580} y={636 - 110 * (1 - kp)} h={290} bottom op={clamp01(kp * 3)} />}
          {f >= kit + 8 && (
            <Svg>
              <circle cx={fire[0]} cy={fire[1] + 4} r={22 + 5 * Math.sin(f / 2.3)} fill="#FFB347" opacity={0.35 + 0.15 * Math.sin(f / 1.7)} style={{filter: 'blur(6px)'}} />
            </Svg>
          )}
          {f >= mx && <Pic src={K('max')} x={580} y={832 + hop(f, mx + 22, 10, 12)} h={170} bottom sc={pop(f, mx, 180, 12)} op={ex} />}
          {[0, 1].map((i) => {
            const a0 = mx + 4 + 4 * i;
            if (f < a0) return null;
            const t = prog(f, icA[i], 16);
            const [x, y] = arcPt(t, icFrom[i][0], icFrom[i][1], shelf[i][0], shelf[i][1], 110);
            const s = lerp(64, 40, t) * pop(f, a0, 200, 12);
            const g = pulse(f, icA[i] + 16, 2, 12);
            return i === 0 ? <OsIcon key={i} x={x} y={y} s={s} g={g} /> : <AppIcon key={i} x={x} y={y} s={s} g={g} />;
          })}
        </Grp>
        {/* B: ready base + own toppings = PaaS */}
        <Grp op={colOp(1)}>
          {f >= base && <Pic src={L('pizza_base')} x={lerp(830, 890, bp)} y={650} h={230} bottom op={clamp01(bp * 2)} />}
          {f >= base + 4 && <Pic src={L('toppings')} x={1082} y={470} h={100} bottom sc={pop(f, base + 4, 180, 12)} op={ex} />}
          {f >= base + 18 && (
            <Svg>
              {PIECES.map((p, k) => {
                const a = base + 18 + 6 * k;
                if (f < a) return null;
                const t = prog(f, a, 14);
                const [x0, y0] = tg.P(p.from[0], p.from[1]);
                const [x1, y1] = bg.P(p.to[0], p.to[1]);
                const [x, y] = arcPt(t, x0, y0, x1, y1, 70);
                return <Topping key={k} x={x} y={y} k={p.k} s={1.15} />;
              })}
            </Svg>
          )}
          {f >= app && <Pic src={K('shop')} x={980} y={832} h={140} bottom sc={pop(f, app, 180, 12)} op={ex} />}
          {f >= app + 10 && (
            <Svg op={ex}>
              <line x1={982} y1={684} x2={lerp(982, 966, prog(f, app + 10, 10))} y2={lerp(684, 600, prog(f, app + 10, 10))} stroke={NAVY} strokeWidth={5} strokeDasharray="10 8" strokeLinecap="round" />
              {f >= app + 20 && <path d="M 955 612 L 966 596 L 975 614" fill="none" stroke={NAVY} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />}
            </Svg>
          )}
        </Grp>
        {/* C: ready pizza in a box = SaaS */}
        <Grp op={colOp(2)}>
          {f >= box && <Pic src={L('pizza_box')} x={1360} y={640} h={250} bottom sc={xp} rot={f < box + 20 ? 4 * Math.sin((f - box) / 2.5) * (1 - (f - box) / 20) : 0} />}
          {f >= box + 10 && (
            <Svg>
              {[0, 1, 2].map((i) => {
                const s = (((f - box - 10) / 34 + i / 3) % 1 + 1) % 1;
                const [bx, by] = xg.P(0.42 + 0.13 * i, 0.5);
                const y = by - 60 * s;
                const d = `M ${bx} ${y} q 10 -9 0 -18 q -10 -9 0 -18`;
                return <path key={i} d={d} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={Math.min(1, s * 4, (1 - s) * 3) * 0.95} />;
              })}
            </Svg>
          )}
          {f >= mail && <Pic src={K('olga')} x={1276} y={832} h={170} bottom sc={pop(f, mail, 180, 12)} op={ex} />}
          {f >= mail + 4 && (
            <Win x={1432} y={770} w={150} h={105} sc={pop(f, mail + 4, 180, 12)} op={ex} bar={COL.coral}>
              <svg width={140} height={45} style={{position: 'absolute', left: 0, top: 4, overflow: 'visible'}}>
                <rect x={42} y={6} width={56} height={36} rx={5} fill="#FFF6D8" stroke={NAVY} strokeWidth={3} />
                <path d={`M 42 ${6 + 18 * env} L 70 ${6 + 18 * env + (24 - 36 * env)} L 98 ${6 + 18 * env}`} transform={`translate(0 ${-18 * env})`} fill="#FFE08A" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
                {env > 0.6 && <rect x={52} y={14 - 14 * (env - 0.6) * 2.5} width={36} height={22} rx={3} fill="#fff" stroke={NAVY} strokeWidth={2.5} />}
              </svg>
            </Win>
          )}
        </Grp>
        {/* the end: three bars of «your work» and the full names */}
        {f >= sum + 8 && PCX.map((cx, i) => {
          const v = PBAR[i] * prog(f, sum + 10 + 6 * i, 18);
          const g = pulse(f, yes + 6 * i, 1, 16);
          return (
            <div key={i} style={{position: 'absolute', left: cx - 150, top: 658, width: 300, height: 44, borderRadius: 22, border: `4px solid ${NAVY}`, background: '#fff', boxSizing: 'border-box', overflow: 'hidden', opacity: fadeIn(f, sum + 8, 8), boxShadow: g > 0.02 ? `0 0 0 ${8 * g}px ${COL.yellow}B0` : undefined}}>
              <div style={{width: `${v * 100}%`, height: '100%', background: ORG, borderRight: v > 0.02 ? `4px solid ${NAVY}` : undefined, boxSizing: 'border-box'}} />
              <svg width={300} height={44} style={{position: 'absolute', left: 0, top: -4, overflow: 'visible'}}><Wrench x={24} y={22} s={0.85} /></svg>
            </div>
          );
        })}
        {PCX.map((cx, i) => <CapW key={i} x={cx} y={722} w={340} en={PCAP[i][0]} ru={PCAP[i][1]} op={fadeIn(f, sum + 16 + 6 * i, 8)} />)}
        {f >= yes + 4 && (
          <Svg>
            <line x1={470} y1={842} x2={lerp(470, 1450, prog(f, yes + 4, 18))} y2={842} stroke={NAVY} strokeWidth={13} strokeLinecap="round" />
            <line x1={470} y1={842} x2={lerp(470, 1450, prog(f, yes + 4, 18))} y2={842} stroke={COL.yellow} strokeWidth={6} strokeLinecap="round" />
            {f >= yes + 20 && <path d="M 1442 824 L 1474 842 L 1442 860 Z" fill={COL.yellow} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />}
          </Svg>
        )}
      </>
    );
  },
  bot: (f) => {
    const kit = C('b06.kitchen'), ia = C('b06.iaas'), mx = C('b06.max'), base = C('b07.base'), pa = C('b07.paas'), app = C('b07.app'), box = C('b08.box'), sa = C('b08.saas'), mail = C('b08.mail'), s3 = LS('s03'), yes = C('b09.yes');
    return B({
      pose: ps(f, [[0, 'explain'], [kit, 'point'], [ia, 'explain'], [mx, 'point'], [base - 10, 'explain'], [base + 4, 'point'], [pa, 'explain'], [app, 'point'], [box - 10, 'explain'], [box + 4, 'point'], [sa, 'explain'], [s3, 'idle'], [yes, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [kit, 'happy'], [s3, 'neutral'], [yes, 'proud']]),
      gaze: gz(f, [[0, [960, 450]], [kit, [580, 490]], [mx, [580, 740]], [base, [900, 540]], [app, [980, 760]], [box, [1360, 520]], [mail, [1400, 760]], [s3, STU_EYE()], [yes, [970, 680]]]),
    });
  },
  stu: (f) => {
    const kit = C('b06.kitchen'), base = C('b07.base'), box = C('b08.box'), sum = C('s03.sum'), yes = C('b09.yes');
    return S({
      pose: ps(f, [[0, 'think'], [box, 'idle'], [sum, 'hand'], [yes, 'thumb']]),
      emo: em(f, [[0, 'think'], [box, 'happy'], [sum, 'proud'], [yes, 'happy']]),
      gaze: gz(f, [[0, [580, 450]], [kit, [580, 480]], [base, [900, 520]], [box, [1360, 480]], [sum, BOT_EYE()], [yes, [970, 660]]]),
      jump: hop(f, box + 4, 14, 30),
    });
  },
};

/* =================================================================== 4 DEPLOY: own car, bus, both, a shared minibus */
/** stack of n coins (svg), the k-th drops in at frame a + 5k */
const CoinStack: React.FC<{f: number; a: number; x: number; by: number; n: number}> = ({f, a, x, by, n}) => (
  <g>
    {Array.from({length: n}).map((_, k) => {
      if (f < a + 5 * k) return null;
      const t = prog(f, a + 5 * k, 10, (v) => v * v);
      const y = by - 12 * k - 9;
      return (
        <g key={k} transform={`translate(${x} ${lerp(y - 70, y, t)})`} opacity={clamp01(t * 3)}>
          <path d="M -28 -4 V 5 A 28 9 0 0 0 28 5 V -4 Z" fill="#E0A21F" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
          <ellipse cx={0} cy={-4} rx={28} ry={9} fill={COL.yellow} stroke={NAVY} strokeWidth={3} />
        </g>
      );
    })}
  </g>
);
const Badge: React.FC<{x: number; y: number; ok: boolean; s?: number}> = ({x, y, ok, s = 1}) =>
  s <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={17} fill={ok ? COL.green : COL.red} stroke={NAVY} strokeWidth={3.5} />
      {ok ? <path d="M -8 0 L -2 6 L 8 -6" stroke="#fff" strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M -6 -6 L 6 6 M 6 -6 L -6 6" stroke="#fff" strokeWidth={4.5} strokeLinecap="round" />}
    </g>
  );
const Hosp: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) =>
  s <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={26} fill="#fff" stroke={NAVY} strokeWidth={4} />
      <path d="M -5 -15 H 5 V -5 H 15 V 5 H 5 V 15 H -5 V 5 H -15 V -5 H -5 Z" fill={COL.red} stroke={NAVY} strokeWidth={2.5} strokeLinejoin="round" />
    </g>
  );
const deploy: SceneDef = {
  id: 'deploy',
  tint: ['#ECF8F1', '#CDEBD9'],
  Stage: ({f}) => {
    const who = C('b10.who'), car = C('b10.car'), bus = C('b10.bus'), mix = C('b11.mix'), van = C('b11.van');
    const road = prog(f, who, 14);
    const cp = pop(f, car, 170, 12);
    const bx = lerp(912, 950, prog(f, bus, 22)), vx = lerp(1340, 1372, prog(f, van, 20));
    const busTilt = f >= bus + 22 && f < bus + 42 ? 2.2 * Math.sin(((f - bus - 22) / 20) * Math.PI) : 0;
    const hy = pulse(f, mix + 8, 2, 14);
    const h1 = prog(f, mix + 6, 20, (x) => x), h2 = prog(f, mix + 44, 20, (x) => x);
    let mxP: P2 | null = null;
    if (f >= mix + 6 && f < mix + 26) mxP = arcPt(h1, 676, 846, 762, 846, 80);
    if (f >= mix + 44 && f < mix + 64) mxP = arcPt(h2, 762, 846, 676, 846, 80);
    const honk = f >= car + 16 && f < car + 40;
    return (
      <>
        <TC f={f} a={car} out={bus - 2} term="Private cloud" def="Hosted on a private platform: more control over data, but more expensive." ru="своё облако: контроль твой, но дорого" hl={['more control', 'more expensive']} />
        <TC f={f} a={bus} out={mix - 2} term="Public cloud" def="Hosted by a service provider: costs less, but less control over data." ru="облако провайдера: дёшево, но руль чужой" hl={['costs less', 'less control']} />
        <TC f={f} a={mix} out={van + 22} term="Hybrid cloud" def="Combines the private and the public cloud." ru="смесь своего и общего облака" hl={['Combines']} />
        <TC f={f} a={van + 24} term="Community cloud" def="Several organizations of one industry (healthcare, energy) share one platform." ru="одно облако на несколько организаций одной отрасли" hl={['Several organizations']} />
        {/* the road */}
        {road > 0 && (
          <Svg>
            <rect x={422} y={800} width={1118 * road} height={66} fill="#8E98AE" />
            <line x1={422} y1={800} x2={422 + 1118 * road} y2={800} stroke={NAVY} strokeWidth={5} />
            <line x1={422} y1={868} x2={422 + 1118 * road} y2={868} stroke={NAVY} strokeWidth={6} />
            <rect x={422} y={871} width={1118 * road} height={8} fill="#C9D2E2" />
            <line x1={436} y1={834} x2={Math.max(436, 408 + 1118 * road)} y2={834} stroke="#fff" strokeWidth={6} strokeDasharray="44 36" strokeDashoffset={f * 5} strokeLinecap="round" />
          </Svg>
        )}
        {/* private: own car — the wheel is yours, but many coins */}
        {f >= car && (
          <>
            <Svg>
              {[0, 1, 2].map((k) => {
                const q = (((f - car) / 24 + k / 3) % 1 + 1) % 1;
                return <Puff key={k} x={442 - 6 * q} y={842 - 40 * q} r={7 + 9 * q} op={0.8 * (1 - q) * fadeIn(f, car, 6)} col="#EEF1F6" />;
              })}
            </Svg>
            <Pic src={L('car_private')} x={560} y={862 + osc(f, 1.2, 1.5)} h={200} bottom sc={cp} style={{filter: glowF(COL.yellow, hy)}} />
            {honk && (
              <Svg>
                {[0, 1, 2].map((k) => <path key={k} d={`M ${703 + k * 13} ${712 - k * 6} q 11 15 0 30`} fill="none" stroke={NAVY} strokeWidth={4} strokeLinecap="round" opacity={(Math.floor((f - car) / 4) + k) % 3 === 0 ? 0.2 : 0.9} />)}
              </Svg>
            )}
          </>
        )}
        {f >= car + 14 && (
          <>
            <Pic src={PO('l13_7')} x={495} y={470} h={100} sc={pop(f, car + 14, 190, 12)} rot={osc(f, 2.4, 6)} />
            <Svg>
              <Badge x={533} y={506} ok s={pop(f, car + 22, 220, 12)} />
              <CoinStack f={f} a={car + 26} x={637} by={522} n={4} />
            </Svg>
          </>
        )}
        {/* public: city bus — someone else drives, one coin */}
        {f >= bus && <Pic src={L('city_bus')} x={bx} y={862 + osc(f, 1.4, 1.2)} h={250} bottom op={fadeIn(f, bus, 8)} rot={busTilt} style={{transformOrigin: '90% 100%', filter: glowF(COL.yellow, hy)}} />}
        {f >= bus + 14 && (
          <>
            <Pic src={PO('l13_7')} x={880} y={420} h={90} sc={pop(f, bus + 14, 190, 12)} rot={osc(f, 2.4, 6, 1)} />
            <Svg>
              <Badge x={914} y={452} ok={false} s={pop(f, bus + 22, 220, 12)} />
              <CoinStack f={f} a={bus + 26} x={1022} by={466} n={1} />
            </Svg>
          </>
        )}
        {/* community: one minibus for several hospitals */}
        {f >= van && <Pic src={L('med_shuttle')} x={vx} y={862 + osc(f, 1.5, 1.2, 1)} h={210} bottom op={fadeIn(f, van, 8)} />}
        {f >= van + 14 && <Svg>{([[1298, 478], [1372, 456], [1446, 478]] as P2[]).map(([x, y], i) => <Hosp key={i} x={x} y={y + osc(f, 2, 2, i)} s={pop(f, van + 14 + 5 * i, 200, 12)} />)}</Svg>}
        {/* hybrid: Max rides one way by car, the other way by bus */}
        {mxP && <Pic src={K('max')} x={mxP[0]} y={mxP[1]} h={62} bottom rot={6 * Math.sin(f / 2)} />}
        <Chip f={f} a={car + 6} x={560} y={595} en="Private cloud" ru="своё облако" />
        <Chip f={f} a={bus + 6} x={950} y={548} en="Public cloud" ru="общее облако" />
        <BigText f={f} at={mix} x={757} y={585} text="+" size={84} color={COL.yellow} />
        <Chip f={f} a={van + 6} x={1372} y={588} en="Community cloud" ru="облако отрасли" />
      </>
    );
  },
  bot: (f) => {
    const who = C('b10.who'), car = C('b10.car'), bus = C('b10.bus'), mix = C('b11.mix'), van = C('b11.van');
    return B({
      pose: ps(f, [[0, 'idle'], [who, 'explain'], [car, 'point'], [bus - 8, 'explain'], [bus + 6, 'point'], [mix, 'explain'], [van, 'point']]),
      emo: em(f, [[0, 'neutral'], [car, 'happy'], [mix, 'neutral'], [van, 'happy']]),
      gaze: gz(f, [[0, STU_EYE()], [who, [960, 830]], [car, [560, 720]], [car + 20, [565, 490]], [bus, [950, 700]], [bus + 20, [950, 440]], [mix, [720, 760]], [van, [1372, 720]]]),
    });
  },
  stu: (f) => {
    const car = C('b10.car'), bus = C('b10.bus'), mix = C('b11.mix'), van = C('b11.van');
    return S({
      pose: ps(f, [[0, 'idle'], [car + 10, 'thumb'], [bus, 'idle'], [mix, 'think'], [van, 'idle']]),
      emo: em(f, [[0, 'neutral'], [car + 10, 'happy'], [bus, 'surprised'], [mix, 'think'], [van, 'happy']]),
      gaze: gz(f, [[0, [560, 760]], [bus, [950, 720]], [mix, [700, 780]], [van, [1372, 740]]]),
      jump: hop(f, bus + 4, 12, 22),
    });
  },
};

/* =================================================================== 5 SHARE: renting a flat = shared responsibility */
const ROOF: P2[] = [[0.01, 0.31], [0.2, 0.14], [0.8, 0.14], [0.99, 0.31]];
const PIPES: P2[][] = [[[0.49, 0.32], [0.49, 0.92]], [[0.1, 0.925], [0.81, 0.925]]];
const TABX = [1150, 1290, 1430];
const BRY = [412, 504, 596, 688];
const BRK: [string, string][] = [['Data', 'данные'], ['Application', 'программы'], ['Operating system', 'система'], ['Physical', 'железо и здания']];
const BLUE2 = '#8DB8FF';
const ORG2 = '#FFC48A';
/** small brick icons: 0 data sheet, 1 app tiles, 2 os window, 3 server */
const BrickIcon: React.FC<{k: number; x: number; y: number}> = ({k, x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    {k === 0 && (<><path d="M -11 -14 H 5 L 12 -7 V 14 H -11 Z" fill="#fff" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" /><line x1={-6} y1={-3} x2={7} y2={-3} stroke={NAVY} strokeWidth={2.5} /><line x1={-6} y1={4} x2={4} y2={4} stroke={NAVY} strokeWidth={2.5} /></>)}
    {k === 1 && [0, 1].flatMap((r) => [0, 1].map((c) => <rect key={r * 2 + c} x={-12 + c * 13} y={-12 + r * 13} width={11} height={11} rx={3} fill={[COL.coral, COL.teal, COL.yellow, COL.purple][r * 2 + c]} stroke={NAVY} strokeWidth={2.5} />))}
    {k === 2 && (<><rect x={-14} y={-12} width={28} height={24} rx={4} fill="#fff" stroke={NAVY} strokeWidth={3} /><rect x={-14} y={-12} width={28} height={7} rx={3} fill={COL.blue} stroke={NAVY} strokeWidth={3} /></>)}
    {k === 3 && (<><rect x={-11} y={-14} width={22} height={28} rx={3} fill="#7C6BD6" stroke={NAVY} strokeWidth={3} /><line x1={-6} y1={-6} x2={6} y2={-6} stroke="#fff" strokeWidth={2.5} /><line x1={-6} y1={1} x2={6} y2={1} stroke="#fff" strokeWidth={2.5} /><circle cx={-4} cy={8} r={2} fill="#B8FF8F" /></>)}
  </g>
);
const share: SceneDef = {
  id: 'share',
  tint: ['#FFF0EA', '#F8D5C6'],
  Stage: ({f}) => {
    const s0 = SS('share'), sg = C('s04.guess'), flat = C('b12.flat'), own = C('b12.owner'), ten = C('b12.tenant'), csp = C('b13.csp'), sr = C('b13.sr'), ia = C('b14.iaas'), sa = C('b14.saas'), dt = C('b14.data');
    const hg = pb(L('apartment_cut'), 860, 850, 480);
    const door = hg.P(0.809, 0.783);
    const lg = pb(L('landlord'), 495, 850, 300);
    const shrink = prog(f, ia + 8, 16);
    const gsc = lerp(1, 0.62, shrink);
    const blueK = f < own ? 0 : Math.min(1, (f < own + 40 ? 0.75 + 0.25 * Math.sin((f - own) / 4) : 0.7) + 0.6 * (pulse(f, sr, 1, 14) + pulse(f, sr + 28, 1, 14)));
    const orgK = f < ten ? 0 : Math.min(1, 0.45 + 0.55 * (pulse(f, sr + 14, 1, 14) + pulse(f, sr + 42, 1, 14)) + 0.5 * pulse(f, ten + 4, 1, 16));
    const wr = f >= own && f < own + 30 ? 4 * Math.sin((f - own) / 2.6) : 0;
    const keyRot = 90 * prog(f, ten + 8, 12);
    const shP = pop(f, sg + 4, 180, 12), shOut = prog(f, flat + 10, 12), crack = prog(f, flat, 6);
    // part 2: the stack
    const tabOn = (i: number) => (i === 0 ? vis(f, ia + 20, sa, 6) : i === 1 ? vis(f, sa, sa + 24, 6) : vis(f, sa + 24, 1e9, 6));
    const fillO = fadeIn(f, ia + 26, 10);
    const blueF = [0, prog(f, sa + 24, 14), prog(f, sa, 12), prog(f, ia + 26, 14)];
    const stripe = vis(f, sa, sa + 26, 6);
    const dataG = pulse(f, dt + 4, 2, 16);
    return (
      <>
        <TC f={f} a={own} out={sr - 2} term="CSP — Cloud Service Provider" def="Cloud computing involves cloud clients and Cloud Service Providers." ru="CSP — облачный провайдер, хозяин облака" hl={['cloud clients', 'Cloud Service Providers']} />
        <TC f={f} a={sr} term="Shared responsibility" def="The CSP is responsible for the cloud services; the client for the rest." ru="общая ответственность: провайдер — за свои сервисы, клиент — за остальное" hl={['CSP is responsible', 'the client for the rest']} />
        <Grp sc={gsc} ox={435} oy={850}>
          {/* the house: the landlord's part glows blue, the tenant's door orange */}
          <Pic src={L('apartment_cut')} x={860} y={850} h={480} bottom sc={pop(f, s0 + 2, 160, 12)} />
          {blueK > 0 && (
            <Svg>
              <path d={poly(ROOF.map(([u, v]) => hg.P(u, v)))} fill="#4FA3FF" fillOpacity={0.32 * blueK} stroke="#2F8CFF" strokeOpacity={blueK} strokeWidth={8} strokeLinejoin="round" style={{filter: 'drop-shadow(0 0 9px #6FB6FF)'}} />
              {PIPES.map((pp, i) => {
                const [a, b] = pp.map(([u, v]) => hg.P(u, v));
                return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#3FC0FF" strokeWidth={12} strokeLinecap="round" opacity={0.9 * blueK} style={{filter: 'drop-shadow(0 0 8px #3FC0FF)'}} />;
              })}
            </Svg>
          )}
          <Burst f={f} at={own + 12} x={hg.P(0.49, 0.62)[0]} y={hg.P(0.49, 0.62)[1]} r={46} color="#5FD0FF" n={8} />
          <Burst f={f} at={own + 22} x={hg.P(0.3, 0.925)[0]} y={hg.P(0.3, 0.925)[1]} r={40} color="#5FD0FF" n={7} />
          {orgK > 0 && (
            <Svg>
              <rect x={door[0] - 27} y={door[1] - 48} width={54} height={96} rx={6} fill="none" stroke={ORG} strokeWidth={6} opacity={orgK} style={{filter: 'drop-shadow(0 0 8px #FF9F43)'}} />
              <Lockette x={door[0] + 9} y={door[1] + 8} s={1.25 * pop(f, ten + 4, 220, 12)} />
            </Svg>
          )}
          <Burst f={f} at={ten + 6} x={door[0] + 9} y={door[1] + 8} r={40} color={ORG} n={8} />
          {/* landlord = CSP */}
          <Pic src={L('landlord')} x={495} y={850} h={300} bottom rot={wr} sc={pop(f, s0 + 6, 160, 12)} style={{filter: glowF('#5FB0FF', 0.7 * (pulse(f, sr, 1, 14) + pulse(f, sr + 28, 1, 14)))}} />
          {f >= csp + 4 && (
            <Svg>
              <g transform={`translate(${lg.P(0.36, 0.1)[0]} ${lg.P(0.36, 0.1)[1]}) scale(${pop(f, csp + 4, 220, 12)})`}>
                <path d="M -14 6 A 7 7 0 0 1 -10 -6 A 9 9 0 0 1 6 -8 A 8 8 0 0 1 15 6 Z" fill="#fff" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
              </g>
            </Svg>
          )}
          {/* Max = the client, with the key */}
          <Pic src={K('max')} x={1215} y={850} h={300} bottom sc={pop(f, s0 + 8, 160, 12)} style={{filter: glowF(ORG, 0.7 * (pulse(f, sr + 14, 1, 14) + pulse(f, sr + 42, 1, 14)))}} />
          <Pic src={PO('l14_7')} x={1360} y={640 + osc(f, 2.2, 3)} h={80} rot={keyRot} sc={pop(f, s0 + 12, 180, 12)} style={{filter: glowF(COL.yellow, f >= ten ? 0.5 + 0.5 * pulse(f, ten + 6, 2, 12) : 0)}} />
          {/* the student's idea: «the provider guards everything» */}
          {f >= sg + 4 && shOut < 1 && (
            <Svg op={1 - shOut}>
              <Shield x={495} y={440 + 40 * shOut + osc(f, 1.8, 3)} s={1.5 * shP} crack={crack} />
            </Svg>
          )}
          <Chip f={f} a={own + 4} out={ia} x={495} y={500} en="CSP" ru="провайдер" g={pulse(f, csp, 2, 14)} />
          <Chip f={f} a={ten + 4} out={ia} x={1215} y={495} en="Client" ru="клиент" />
        </Grp>
        <Chip f={f} a={flat + 6} out={ten} x={1320} y={330} en="Poor security architecture" ru="не поняли, кто за что отвечает" size={27} icon={<svg width={30} height={30}><circle cx={15} cy={15} r={13} fill={COL.red} stroke={NAVY} strokeWidth={3} /><path d="M10 10 L20 20 M20 10 L10 20" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" /></svg>} />
        {/* part 2: who is responsible for which layer */}
        {f >= ia + 16 && (
          <>
            {TABX.map((x, i) => {
              const on = tabOn(i);
              return (
                <div key={i} style={{position: 'absolute', left: x - 60, top: 300, width: 120, height: 46, borderRadius: 23, border: `4px solid ${NAVY}`, boxSizing: 'border-box', background: on > 0.5 ? COL.yellow : '#fff', transform: `scale(${pop(f, ia + 16 + 3 * i, 200, 12) * (1 + 0.08 * on)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 26, color: NAVY}}>{PTT[i]}</div>
              );
            })}
            {BRK.map(([en, ru], i) => {
              const a = ia + 20 + 4 * (3 - i);
              if (f < a) return null;
              const p = pop(f, a, 190, 12);
              const isData = i === 0;
              const g = isData ? dataG : 0;
              return (
                <div key={i} style={{position: 'absolute', left: 1090, top: BRY[i] - 40, width: 400, height: 80, borderRadius: 14, border: `4px solid ${NAVY}`, boxSizing: 'border-box', background: '#fff', overflow: 'hidden', transform: `scale(${p})`, boxShadow: g > 0.02 ? `0 0 0 ${8 * g}px ${ORG}AA` : '0 4px 0 rgba(33,41,63,0.10)', fontFamily: FONT}}>
                  <div style={{position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, background: ORG2, opacity: fillO}} />
                  <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${blueF[i] * 100}%`, background: BLUE2}} />
                  {i === 1 && stripe > 0 && <div style={{position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, opacity: stripe, background: `repeating-linear-gradient(135deg, ${BLUE2} 0px, ${BLUE2} 14px, ${ORG2} 14px, ${ORG2} 28px)`}} />}
                  <svg width={64} height={72} style={{position: 'absolute', left: 4, top: 0, overflow: 'visible'}}>
                    <BrickIcon k={i} x={28} y={36} />
                    {isData && f >= dt + 6 && <Lockette x={50} y={48} s={pop(f, dt + 6, 220, 12)} />}
                  </svg>
                  <div style={{position: 'absolute', left: 74, top: 8, whiteSpace: 'nowrap'}}>
                    <div style={{fontSize: 28, fontWeight: 800, color: NAVY, lineHeight: 1.1}}>{en}</div>
                    <div style={{fontSize: 21, fontWeight: 600, color: '#4A5470', lineHeight: 1.2}}>{isData && f >= dt + 6 ? 'данные — всегда на тебе' : ru}</div>
                  </div>
                </div>
              );
            })}
            {f >= ia + 30 && (
              <div style={{position: 'absolute', left: 1090, top: 752, width: 400, display: 'flex', justifyContent: 'center', gap: 34, fontFamily: FONT, opacity: fadeIn(f, ia + 30, 8)}}>
                {[[BLUE2, 'CSP', ''], [ORG2, 'you', ' · ты']].map(([c, en, ru], i) => (
                  <div key={i} style={{display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap'}}>
                    <div style={{width: 30, height: 30, borderRadius: 8, background: c, border: `3px solid ${NAVY}`}} />
                    <span style={{fontSize: 26, fontWeight: 800, color: NAVY}}>{en}</span>
                    {ru && <span style={{fontSize: 21, fontWeight: 600, color: GR}}>{ru}</span>}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </>
    );
  },
  bot: (f) => {
    const s4 = LS('s04'), flat = C('b12.flat'), own = C('b12.owner'), ten = C('b12.tenant'), csp = C('b13.csp'), sr = C('b13.sr'), ia = C('b14.iaas'), sa = C('b14.saas'), dt = C('b14.data');
    return B({
      pose: ps(f, [[0, 'idle'], [flat, 'explain'], [own, 'point'], [ten, 'point'], [csp + 10, 'explain'], [ia, 'point'], [dt, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [flat, 'think'], [own, 'neutral'], [sr, 'happy'], [dt, 'proud']]),
      gaze: gz(f, [[0, [700, 600]], [s4, STU_EYE()], [flat, [860, 620]], [own, [495, 650]], [ten, [1215, 650]], [csp, [495, 600]], [sr, [860, 620]], [ia, [1290, 560]], [sa, [1290, 520]], [dt, [1290, 412]]]),
    });
  },
  stu: (f) => {
    const sg = C('s04.guess'), flat = C('b12.flat'), own = C('b12.owner'), ia = C('b14.iaas'), dt = C('b14.data');
    return S({
      pose: ps(f, [[0, 'idle'], [sg, 'hand'], [flat, 'idle'], [own, 'think'], [ia, 'idle'], [dt + 6, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [sg, 'happy'], [flat, 'surprised'], [own, 'think'], [ia, 'neutral'], [dt + 6, 'happy']]),
      gaze: gz(f, [[0, [860, 620]], [sg, BOT_EYE()], [flat, [495, 470]], [own, [495, 650]], [ia, [1290, 560]]]),
      jump: hop(f, flat + 2, 12, 22),
    });
  },
};

/* =================================================================== 6 THREATS: the door, the key and the slot */
const FRM = {x0: 810, y0: 394, w: 300, h: 456};
const OPN = {x0: 826, y0: 410, w: 268, h: 440};
const SLOT: P2 = [OPN.x0 + 0.437 * OPN.w, OPN.y0 + 0.531 * OPN.h];
const Crown: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -28 14 L -30 -12 L -14 2 L 0 -18 L 14 2 L 30 -12 L 28 14 Z" fill={COL.yellow} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
    <circle cx={0} cy={4} r={4} fill={COL.coral} stroke={NAVY} strokeWidth={2} />
  </g>
);
const Globe: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={28} fill="#8FD0FF" stroke={NAVY} strokeWidth={4} />
    <ellipse rx={12} ry={28} fill="none" stroke={NAVY} strokeWidth={3} />
    <line x1={-28} y1={0} x2={28} y2={0} stroke={NAVY} strokeWidth={3} />
    <path d="M -24 -14 Q 0 -6 24 -14 M -24 14 Q 0 6 24 14" fill="none" stroke={NAVY} strokeWidth={2.5} />
  </g>
);
const threats: SceneDef = {
  id: 'threats',
  tint: ['#F8EEF1', '#EBD3DA'],
  Stage: ({f}) => {
    const s0 = SS('threats'), opn = C('b15.open'), mi = C('b15.misc'), ky = C('b16.key'), cc = C('b16.cc'), al = C('b16.all'), api = C('b17.api'), st = C('b17.street'), hit = C('b17.hit');
    const zoom = f < ky ? lerp(1, 1.06, prog(f, opn, 18)) : lerp(1.06, 1, prog(f, ky, 18));
    const openK = prog(f, opn + 4, 12) * (1 - prog(f, ky, 10));
    const dsx = lerp(1, 0.14, openK);
    const hOp = f < opn ? 0.6 : lerp(0.6, 1, prog(f, opn, 10));
    const toggleBad = (f >= opn + 2 && f < ky + 6) || f >= al;
    const icon = f < opn + 2 ? 'lock' : f < ky + 6 ? 'globe' : f < al ? 'lock' : 'mask';
    const keyG = Math.max(pulse(f, ky + 2, 2, 10), pulse(f, al, 1, 14));
    const copyK = prog(f, ky + 10, 12);
    const land = hit + 16;
    const dshake = shk(f, land, 16, 7);
    const redK = 0.16 * pulse(f, al + 2, 1, 22);
    const slotG = f >= api ? (f >= land ? 1 : 0.5 + 0.5 * Math.sin((f - api) / 4)) : 0;
    return (
      <>
        <TC f={f} a={opn + 20} out={ky - 2} term="Cloud misconfiguration" def="A cloud resource is set up incorrectly, which makes it vulnerable to attacks." ru="неверная настройка: например, хранилище открыто всем" hl={['set up incorrectly']} />
        <TC f={f} a={ky + 30} out={api - 2} term="Compromised account credentials" def="A hijacked account with high privileges can control all cloud resources." ru="украли пароль главного аккаунта — у хакера всё облако" hl={['high privileges', 'all cloud resources']} />
        <TC f={f} a={api} out={hit + 18} term="Insecure UI or API" def="The interfaces customers use with the cloud are the most exposed points to the internet." ru="окошко для команд облаку — его атакуют первым" hl={['most exposed points to the internet']} />
        <TC f={f} a={hit + 20} term="Other cloud threats" def="Data breaches, insider threats, poor cloud security architecture." ru="утечки данных, свои сотрудники, путаница в ответственности" hl={['Data breaches', 'insider threats']} />
        {redK > 0 && <AbsoluteFill style={{background: COL.red, opacity: redK}} />}
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${zoom})`, transformOrigin: '960px 440px'}}>
          {/* warm light from the open storage */}
          {openK > 0.05 && (
            <Svg op={openK}>
              <path d={`M ${OPN.x0 + 30} 850 L ${OPN.x0 + OPN.w} 850 L ${OPN.x0 + OPN.w + 60} 884 L ${OPN.x0 - 10} 884 Z`} fill="#FFE9A8" opacity={0.75} />
            </Svg>
          )}
          {/* the door frame with the storage room behind */}
          <Svg>
            <rect x={FRM.x0} y={FRM.y0} width={FRM.w} height={FRM.h} rx={8} fill="#B9814F" stroke={NAVY} strokeWidth={5} />
            <rect x={OPN.x0} y={OPN.y0} width={OPN.w} height={OPN.h} fill="#5A4636" stroke={NAVY} strokeWidth={4} />
          </Svg>
          <div style={{position: 'absolute', left: OPN.x0 + 4, top: OPN.y0 + 4, width: OPN.w - 8, height: OPN.h - 4, overflow: 'hidden'}}>
            <Pic src={L('room_shelves')} x={(OPN.w - 8) / 2} y={OPN.h - 6} h={400} bottom />
          </div>
          {/* papers fly out to the hacker: data breach (drawn before him, they vanish behind him) */}
          {f >= mi + 40 && f < ky && (
            <Svg>
              {[0, 1, 2].map((i) => {
                const t = prog(f, mi + 40 + 9 * i, 22, (x) => x);
                if (t <= 0 || t >= 1) return null;
                const [x, y] = arcPt(t, 950 + 20 * i, 600 + 30 * i, 1372, 700, 130);
                return (
                  <g key={i} transform={`translate(${x} ${y}) rotate(${t * 220 + i * 40})`}>
                    <rect x={-17} y={-22} width={34} height={44} rx={4} fill="#fff" stroke={NAVY} strokeWidth={3.5} />
                    <line x1={-9} y1={-10} x2={9} y2={-10} stroke="#B5BFD2" strokeWidth={3} />
                    <line x1={-9} y1={-1} x2={9} y2={-1} stroke="#B5BFD2" strokeWidth={3} />
                    <line x1={-9} y1={8} x2={4} y2={8} stroke="#B5BFD2" strokeWidth={3} />
                  </g>
                );
              })}
            </Svg>
          )}
          {/* the door leaf swings on its left hinge */}
          <div style={{position: 'absolute', left: OPN.x0 + dshake, top: OPN.y0, width: OPN.w, height: OPN.h, transform: `scaleX(${dsx})`, transformOrigin: '0% 50%', filter: dsx < 0.98 ? 'brightness(0.92)' : undefined}}>
            <Pic src={L('door_leaf')} x={OPN.w / 2} y={OPN.h} h={OPN.h} bottom />
          </div>
          {/* the slot glows: programs talk to the cloud through it */}
          {slotG > 0 && openK < 0.1 && (
            <Svg>
              <rect x={SLOT[0] - 52 + dshake} y={SLOT[1] - 17} width={104} height={34} rx={8} fill="none" stroke={f >= land ? COL.red : COL.yellow} strokeWidth={6} opacity={slotG} style={{filter: `drop-shadow(0 0 7px ${f >= land ? COL.red : COL.yellow})`}} />
            </Svg>
          )}
          <Burst f={f} at={land} x={SLOT[0]} y={SLOT[1]} r={70} color={COL.red} n={10} />
          {/* wall panel with the access switch */}
          <Svg>
            <rect x={675} y={580} width={90} height={120} rx={12} fill="#E9EDF5" stroke={NAVY} strokeWidth={4} />
            <rect x={705} y={596} width={30} height={46} rx={8} fill="#C9D2E2" stroke={NAVY} strokeWidth={3} />
            <rect x={710} y={toggleBad ? 620 : 600} width={20} height={18} rx={5} fill={toggleBad ? COL.red : COL.green} stroke={NAVY} strokeWidth={3} />
            <g transform="translate(720 672)">
              {icon === 'lock' && <Lockette x={0} y={0} s={1.15} col={COL.green} />}
              {icon === 'globe' && <Globe x={0} y={0} s={0.55} />}
              {icon === 'mask' && (
                <g>
                  <path d="M -18 -6 Q 0 -14 18 -6 Q 16 10 4 8 L 0 4 L -4 8 Q -16 10 -18 -6 Z" fill={NAVY} />
                  <circle cx={-8} cy={-2} r={3} fill="#fff" /><circle cx={8} cy={-2} r={3} fill="#fff" />
                </g>
              )}
            </g>
          </Svg>
          <Burst f={f} at={opn + 2} x={720} y={620} r={46} color={COL.yellow} n={8} />
          {/* the master key on its hook */}
          <Svg>
            <path d="M 712 436 Q 712 424 720 424 Q 728 424 728 434 L 728 446" fill="none" stroke={NAVY} strokeWidth={5} strokeLinecap="round" />
            <circle cx={720} cy={424} r={4} fill={NAVY} />
          </Svg>
          <Pic src={L('master_key')} x={720} y={496 + osc(f, 2.4, 1.5)} h={90} rot={osc(f, 2.4, 2)} style={{filter: glowF(COL.yellow, keyG)}} />
          {/* Max */}
          <Pic src={K('max')} x={560} y={850} h={270} bottom sc={pop(f, s0 + 4, 160, 12)} />
          {/* robots (programs) send their commands through the slot */}
          {f >= api && [0, 1].map((i) => {
            const y = i === 0 ? 700 : 800;
            const tilt = f >= land && f < land + 18 ? -10 * Math.sin(((f - land) / 18) * Math.PI) : osc(f, 1.6, 2, i);
            return <Pic key={i} src={PO(i === 0 ? 'l07_7' : 'l13_2')} x={1195} y={i === 0 ? 738 : 848} h={90} bottom sc={pop(f, api + 4 + 5 * i, 200, 12)} rot={tilt} />;
          })}
          {f >= api + 12 && (
            <Svg>
              {[0, 1].map((i) => {
                const t = prog(f, api + 12 + 10 * i, 16, (x) => x);
                if (t <= 0 || t >= 1) return null;
                const [x, y] = arcPt(t, 1162, i === 0 ? 690 : 800, SLOT[0] + 30, SLOT[1], 90);
                return <rect key={i} x={x - 13} y={y - 9} width={26} height={18} rx={3} fill="#fff" stroke={NAVY} strokeWidth={3} transform={`rotate(${t * 180} ${x} ${y})`} />;
              })}
              {f >= hit && f < land && (() => {
                const t = prog(f, hit, 16, (x) => x);
                const [x, y] = arcPt(t, 1330, 690, SLOT[0] + 30, SLOT[1], 110);
                return <rect x={x - 14} y={y - 10} width={28} height={20} rx={3} fill={COL.red} stroke={NAVY} strokeWidth={3} transform={`rotate(${t * 200} ${x} ${y})`} />;
              })()}
            </Svg>
          )}
          {/* the slot faces the internet */}
          {f >= st && (
            <Svg>
              <line x1={1114} y1={SLOT[1] - 6} x2={lerp(1114, 1183, prog(f, st + 6, 10))} y2={lerp(SLOT[1] - 6, 548, prog(f, st + 6, 10))} stroke={NAVY} strokeWidth={4} strokeDasharray="9 7" strokeLinecap="round" />
              <Globe x={1205} y={520} s={pop(f, st, 200, 12)} />
            </Svg>
          )}
          {/* the hacker */}
          <Pic src={K('hacker')} x={1380} y={850} h={270} bottom op={hOp} sc={1 + 0.012 * Math.sin(f / 9)} />
          {f >= opn + 6 && f < ky && <Pic src={PO('l02_10')} x={1382} y={632} h={60} sc={pop(f, opn + 6, 200, 12)} />}
          {f >= ky + 10 && (
            <>
              <Pic src={L('master_key')} x={1424} y={684} h={70} op={0.35 + 0.65 * copyK} rot={-20} style={{filter: glowF(COL.yellow, 0.4 + keyG)}} />
              <Burst f={f} at={ky + 12} x={1424} y={684} r={50} color={COL.yellow} n={8} />
            </>
          )}
          {f >= al && <Svg><Crown x={1380} y={574} s={pop(f, al, 220, 12)} /></Svg>}
        </div>
        <Chip f={f} a={mi + 4} out={api} x={960} y={300} en="Misconfiguration" ru="неверная настройка" />
        <Chip f={f} a={api + 2} x={960} y={300} en="Insecure API" ru="окошко для команд" />
        <Chip f={f} a={mi + 46} x={1380} y={300} en="Data breach" ru="утечка данных" />
        <Chip f={f} a={cc + 4} x={580} y={300} en="Compromised credentials" ru="украден главный пароль" />
      </>
    );
  },
  bot: (f) => {
    const opn = C('b15.open'), mi = C('b15.misc'), ky = C('b16.key'), al = C('b16.all'), api = C('b17.api'), hit = C('b17.hit');
    return B({
      pose: ps(f, [[0, 'idle'], [opn, 'point'], [mi, 'explain'], [ky, 'point'], [al - 6, 'explain'], [al + 4, 'point'], [api, 'point'], [hit, 'explain']]),
      emo: em(f, [[0, 'neutral'], [mi, 'worried'], [ky, 'neutral'], [al, 'surprised'], [api, 'neutral'], [hit, 'worried']]),
      gaze: gz(f, [[0, [960, 600]], [opn, [960, 620]], [mi + 40, [1200, 650]], [ky, [720, 496]], [al, [1380, 640]], [api, [943, 650]], [hit, [1330, 680]]]),
    });
  },
  stu: (f) => {
    const opn = C('b15.open'), ky = C('b16.key'), al = C('b16.all'), api = C('b17.api'), hit = C('b17.hit');
    return S({
      pose: ps(f, [[0, 'idle'], [ky, 'think'], [al, 'panic'], [api, 'think'], [hit + 16, 'shrug']]),
      emo: em(f, [[0, 'neutral'], [opn, 'surprised'], [ky, 'think'], [al, 'worried'], [api, 'think'], [hit + 16, 'worried']]),
      gaze: gz(f, [[0, [960, 620]], [opn + 30, [1250, 650]], [ky, [720, 500]], [al, [1380, 620]], [api, [1000, 650]], [hit, [960, 640]]]),
      jump: hop(f, opn + 4, 12, 22) + hop(f, al, 14, 36),
    });
  },
};

/* =================================================================== 7 SPRAWL: ten forgotten plots */
const SPC: P2[] = [[675, 548], [830, 548], [985, 548], [1140, 548], [1295, 548], [675, 698], [830, 698], [985, 698], [1140, 698], [1295, 698]];
const KEEP: P2[] = [[690, 650], [885, 650]];
const RMO = [5, 6, 7, 2, 8, 3, 9, 4];
const rmA = (k: number, fx: number) => fx + 16 + 4 * RMO.indexOf(k);
const CalPage: React.FC<{x: number; y: number; n: string; flip: number; sc?: number; op?: number}> = ({x, y, n, flip, sc = 1, op = 1}) =>
  op <= 0 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: x - 55, top: y - 55, width: 110, height: 110, opacity: op, transform: `scale(${sc}) scaleY(${Math.max(0.05, Math.abs(Math.cos(Math.PI * flip)))})`, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', overflow: 'hidden', fontFamily: FONT, textAlign: 'center', boxShadow: '0 6px 0 rgba(33,41,63,0.12)'}}>
      <div style={{height: 28, background: COL.red, borderBottom: `4px solid ${NAVY}`}} />
      <div style={{fontSize: 44, fontWeight: 900, color: NAVY, lineHeight: '70px'}}>{n}</div>
    </div>
  );
const sprawl: SceneDef = {
  id: 'sprawl',
  tint: ['#E8E9F5', '#C9CCE6'],
  Stage: ({f}) => {
    const ez = C('b18.easy'), te = C('b18.test'), old = C('b18.old'), ho = C('b18.holes'), sp = C('b19.sprawl'), fx = C('b19.fix'), gd = C('b19.guard');
    const zoom = f < sp ? lerp(1, 1.05, prog(f, ho, 18)) : lerp(1.05, 1, prog(f, sp, 18));
    const dusk = 0.14 * prog(f, old, 20) * (1 - prog(f, fx, 16));
    const flipMax = f >= te + 10 && f < fx;
    const pages = ['1', '30', '60', '90'];
    const calT = clamp01((f - old - 4) / 40);
    const calI = Math.min(3, Math.floor(calT * 4));
    const calFlip = (calT * 4) % 1;
    const move = prog(f, fx + 34, 18);
    return (
      <>
        <TC f={f} a={ho} out={fx - 2} wide term="VM sprawl" def="Many VM instances not properly managed: left running, they become outdated and vulnerable." ru="расползание: забытые машины работают без обновлений" hl={['not properly managed', 'outdated and vulnerable']} />
        <TC f={f} a={fx} term="Against VM sprawl" def="Log, monitor and audit the cloud resources; protect the VMs you need." ru="веди учёт: лишние удали, нужные защищай" hl={['Log, monitor and audit']} />
        {dusk > 0 && <AbsoluteFill style={{background: NAVY, opacity: dusk}} />}
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${zoom})`, transformOrigin: '1400px 740px'}}>
          {/* Max: makes test plots in a minute, then forgets them */}
          <Pic src={K('max')} x={500} y={850} h={260} bottom flip={flipMax} sc={pop(f, ez, 170, 12)} />
          {f >= ez && f < te + 14 && (
            <>
              <Pic src={PO('l13_1')} x={500} y={515} h={90} sc={pop(f, ez + 2, 200, 12)} op={outF(f, te + 6, 8)} rot={f < ez + 30 ? 6 * Math.sin((f - ez) / 1.6) : 0} />
              <Svg op={outF(f, te + 6, 8)}>
                <circle cx={500} cy={519} r={54} fill="none" stroke="#E4E8F2" strokeWidth={8} />
                <circle cx={500} cy={519} r={54} fill="none" stroke={COL.yellow} strokeWidth={8} strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 54 * prog(f, ez + 4, 24, (x) => x)} 400`} transform="rotate(-90 500 519)" />
              </Svg>
            </>
          )}
          <Thought f={f} a={te + 16} out={fx} x={500} y={522} w={116} h={64} tx={512} ty={598}>
            <Svg>{[0, 1, 2].map((i) => <circle key={i} cx={474 + 26 * i} cy={522} r={7} fill={NAVY} opacity={(Math.floor(f / 8) + i) % 3 === 0 ? 1 : 0.35} />)}</Svg>
          </Thought>
          {f >= fx && <Svg>
            <g transform={`translate(500 512) scale(${pop(f, fx, 200, 12)})`}>
              <rect x={-45} y={-60} width={90} height={120} rx={10} fill="#C98B55" stroke={NAVY} strokeWidth={4} />
              <rect x={-36} y={-46} width={72} height={98} rx={5} fill="#fff" stroke={NAVY} strokeWidth={3} />
              <rect x={-16} y={-66} width={32} height={14} rx={4} fill="#9AA6C2" stroke={NAVY} strokeWidth={3} />
              {[0, 1, 2].map((i) => {
                const k = prog(f, fx + 8 + 8 * i, 6);
                return (
                  <g key={i}>
                    <rect x={-6} y={-30 + 26 * i} width={34} height={6} rx={3} fill="#B5BFD2" />
                    {k > 0 && <path d={`M -28 ${-27 + 26 * i} l 6 6 l 10 -12`} fill="none" stroke={COL.green} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" opacity={k} />}
                  </g>
                );
              })}
            </g>
          </Svg>}
          {/* the plots */}
          {SPC.map(([px, py], k) => {
            const a = k === 0 ? ez + 30 : te + 3 * (k - 1);
            if (f < a) return null;
            const keep = k < 2;
            const rm = keep ? 0 : prog(f, rmA(k, fx), 10);
            if (rm >= 1) return null;
            const og = prog(f, old + 10 + 2 * k, 12) * (1 - (keep ? prog(f, fx + 40, 12) : 0));
            const ph = keep ? lerp(130, 150, move) : 130;
            const [x, y] = keep ? [lerp(px, KEEP[k][0], move), lerp(py, KEEP[k][1], move)] : [px, py];
            const sc = pop(f, a, 220, 12) * (1 - rm);
            const og2 = pb(L('overgrown_plot'), x, y + ph / 2, ph);
            const sprink = (f >= old && f < fx + 16) || (keep && f >= old);
            const spr = pb(L('fresh_plot'), x, y + ph / 2, ph).P(0.76, 0.16);
            return (
              <React.Fragment key={k}>
                <Pic src={L('fresh_plot')} x={x} y={y} h={ph} sc={sc} op={1 - og} />
                {og > 0 && <Pic src={L('overgrown_plot')} x={x} y={y} h={ph} sc={sc} op={og} />}
                {sprink && sc > 0.5 && (
                  <Svg>
                    {[0, 1].map((j) => {
                      const q = (((f - old) / 18 + j / 2 + k * 0.13) % 1 + 1) % 1;
                      const [dx, dy] = arcPt(q, spr[0], spr[1] - 6, spr[0] - 30, spr[1] + 10, 22);
                      return <circle key={j} cx={dx} cy={dy} r={3.5} fill="#5FB8FF" opacity={Math.min(1, (1 - q) * 3)} />;
                    })}
                  </Svg>
                )}
                {k >= 5 && f >= ho && f < fx + 16 && (
                  <Svg>
                    <rect x={og2.x0 + 0.31 * og2.w} y={og2.y0 + 0.72 * og2.h} width={0.33 * og2.w} height={0.2 * og2.h} rx={8} fill="none" stroke={COL.red} strokeWidth={4.5} opacity={(0.55 + 0.45 * Math.sin((f - ho) / 3 + k)) * outF(f, fx + 8, 6)} style={{filter: 'drop-shadow(0 0 5px #F2545B)'}} />
                  </Svg>
                )}
                {!keep && <Burst f={f} at={rmA(k, fx)} x={px} y={py} r={64} color="#AEB6C8" n={8} />}
              </React.Fragment>
            );
          })}
          {/* time passes */}
          {f >= old && f < fx + 10 && <CalPage x={985} y={400} n={pages[calI]} flip={calT < 1 ? calFlip : 0} sc={pop(f, old, 200, 12)} op={outF(f, fx, 8)} />}
          {/* the hacker finds the holes */}
          {f >= ho && f < fx + 14 && <Pic src={K('hacker')} x={1460} y={850} h={230} bottom op={fadeIn(f, ho, 10) * outF(f, fx + 2, 10)} sc={1 - 0.3 * prog(f, fx, 12)} rot={-8 * prog(f, ho + 8, 12)} />}
          {/* protect the two that are needed */}
          {f >= gd && KEEP.map(([x, y], i) => <Svg key={i}><Shield x={x} y={y + 62} s={1.15 * pop(f, gd + 5 * i, 220, 12)} /></Svg>)}
        </div>
        <Rows f={f} a={gd + 4} x={1272} y={620} w={480} rows={[['Close unneeded ports', 'закрой лишние порты и службы'], ['Antimalware, updated', 'антивирус с обновлениями'], ['Host firewall, IDS/IPS', 'свой файрвол и IDS/IPS'], ['Least privilege accounts', 'минимум прав у аккаунтов']]} />
      </>
    );
  },
  bot: (f) => {
    const ez = C('b18.easy'), te = C('b18.test'), old = C('b18.old'), ho = C('b18.holes'), sp = C('b19.sprawl'), fx = C('b19.fix'), gd = C('b19.guard');
    return B({
      pose: ps(f, [[0, 'idle'], [ez, 'explain'], [te, 'point'], [old, 'explain'], [ho, 'point'], [sp, 'explain'], [gd, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [old, 'worried'], [fx, 'neutral'], [gd, 'happy']]),
      gaze: gz(f, [[0, [500, 650]], [te, [985, 620]], [old, [985, 400]], [ho, [1400, 700]], [sp, STU_EYE()], [fx, [500, 520]], [gd, [1100, 620]]]),
    });
  },
  stu: (f) => {
    const te = C('b18.test'), ho = C('b18.holes'), fx = C('b19.fix'), gd = C('b19.guard');
    return S({
      pose: ps(f, [[0, 'idle'], [te, 'think'], [ho, 'panic'], [fx, 'idle'], [gd + 6, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [te, 'think'], [ho, 'worried'], [fx, 'neutral'], [gd + 6, 'happy']]),
      gaze: gz(f, [[0, [500, 650]], [te, [990, 620]], [ho, [1400, 720]], [fx, [780, 640]], [gd, [1250, 620]]]),
      jump: hop(f, ho + 4, 14, 34),
    });
  },
};

/* =================================================================== 8 MICRO: the egg carton */
const EGF: P2[] = [[0.132, 0.694], [0.281, 0.695], [0.426, 0.694], [0.568, 0.693], [0.716, 0.692], [0.863, 0.693]];
const EGBK: P2[] = [[0.166, 0.473], [0.302, 0.474], [0.432, 0.472], [0.561, 0.47], [0.691, 0.469], [0.828, 0.471]];
const CLX = [1084.5, 1181.5, 1278.5, 1375.5], CLY = [428.5, 521.5];
const WALLS: [P2, P2][] = [[[1036, 382], [1424, 382]], [[1424, 382], [1424, 568]], [[1424, 568], [1036, 568]], [[1036, 568], [1036, 382]], [[1133, 382], [1133, 568]], [[1230, 382], [1230, 568]], [[1327, 382], [1327, 568]], [[1036, 475], [1424, 475]]];
const CLOUD_C: [number, number, number][] = [[1065, 380, 58], [1180, 347, 74], [1310, 354, 67], [1415, 392, 52], [1002, 520, 48], [1460, 522, 44]];
/** cloud made of a body and bumps: navy outline under a white fill (clean union outline) */
const CloudShape: React.FC<{op?: number}> = ({op = 1}) => (
  <g opacity={op}>
    <rect x={996} y={372} width={468} height={232} rx={38} fill={NAVY} />
    {CLOUD_C.map(([x, y, r], i) => <circle key={'o' + i} cx={x} cy={y} r={r + 5} fill={NAVY} />)}
    <rect x={1001} y={377} width={458} height={222} rx={34} fill="#fff" />
    {CLOUD_C.map(([x, y, r], i) => <circle key={'w' + i} cx={x} cy={y} r={r} fill="#fff" />)}
  </g>
);
const micro: SceneDef = {
  id: 'micro',
  tint: ['#E8F7F8', '#C6E8EC'],
  Stage: ({f}) => {
    const eg = C('b20.eggs'), cr = C('b20.crack'), sf = C('b20.safe'), mi = C('b20.micro'), so = C('b20.soft'), ask = C('s05.ask'), yes = C('b21.yes');
    const cg = pb(L('egg_carton'), 660, 610, 280);
    const eggs = [...EGBK, ...EGF];
    const crackI = 7; // front row, second egg
    const cp = pop(f, eg, 170, 12);
    const cHop = hop(f, sf + 24, 14, 14);
    const ew = 0.13 * cg.w, eh = 0.21 * cg.h;
    const lineK = (i: number) => prog(f, so + 4 + 5 * i, 6, (x) => x);
    const curI = Math.min(WALLS.length - 1, Math.max(0, Math.floor((f - so - 4) / 5)));
    const curP: P2 = (() => {
      const [a, b] = WALLS[curI];
      const k = lineK(curI);
      return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
    })();
    const curOn = f >= so && f < so + 4 + 5 * WALLS.length + 10;
    const hx = CLX[1], hy0 = CLY[0];
    const hd = prog(f, ask, 12);
    const bump = shk(f, ask + 18, 12, 8) + shk(f, ask + 34, 12, 8);
    const redW = Math.max(pulse(f, ask + 18, 1, 12), pulse(f, ask + 34, 1, 12));
    return (
      <>
        <TC f={f} a={mi} wide term="Microsegmentation" def="Virtual network topologies run multiple, smaller, isolated networks without extra hardware costs." ru="сеть облака режут на много маленьких отдельных сетей — программно" hl={['multiple, smaller, isolated networks']} />
        {/* egg carton: one egg cracks, the others stay whole */}
        {f >= eg && (
          <Grp sc={cp} ox={660} oy={610} dy={cHop}>
            <Pic src={L('egg_carton')} x={660} y={610} h={280} bottom />
            <Svg>
              {eggs.map(([u, v], i) => {
                const a = eg + 10 + 3 * (i % 6) + (i >= 6 ? 2 : 0);
                const k = f >= a && f < a + 12 ? Math.sin(((f - a) / 12) * Math.PI) : 0;
                const [x, y] = cg.P(u, v);
                return k > 0 ? <ellipse key={i} cx={x + 6} cy={y - eh * 0.22} rx={7} ry={5} fill="#fff" opacity={k} /> : null;
              })}
              {f >= sf && eggs.map(([u, v], i) => {
                if (i === crackI) return null;
                const k = pulse(f, sf + 2 * (i % 6) + (i >= 6 ? 4 : 0), 1, 16) + (f >= yes ? 0 : 0);
                const [x, y] = cg.P(u, v);
                return k > 0.02 ? <ellipse key={'g' + i} cx={x} cy={y} rx={ew * 0.6} ry={eh * 0.58} fill="none" stroke={COL.green} strokeWidth={5} opacity={k} /> : null;
              })}
              {f >= cr && (() => {
                const [x, y] = cg.P(EGF[1][0], EGF[1][1]);
                return <ellipse cx={x} cy={y} rx={ew * 0.62} ry={eh * 0.6} fill="none" stroke={COL.red} strokeWidth={5} opacity={0.6 + 0.4 * Math.sin((f - cr) / 4)} style={{filter: 'drop-shadow(0 0 6px #F2545B)'}} />;
              })()}
            </Svg>
            {f >= cr && <Pic src={L('egg_cracked')} x={cg.P(EGF[1][0], EGF[1][1])[0] + shk(f, cr, 10, 4)} y={cg.P(EGF[1][0], EGF[1][1])[1] - 3} h={eh * 1.12} sc={pop(f, cr, 220, 12)} />}
          </Grp>
        )}
        <Burst f={f} at={cr + 2} x={cg.P(EGF[1][0], EGF[1][1])[0]} y={cg.P(EGF[1][0], EGF[1][1])[1]} r={52} color={COL.yellow} n={8} />
        {/* the cloud network gets walls drawn in software */}
        {f >= mi && (
          <Svg>
            <g transform={`translate(1230 470) scale(${pop(f, mi, 170, 12)}) translate(-1230 -470)`}><CloudShape op={fadeIn(f, mi, 6)} /></g>
            {WALLS.map(([a, b], i) => {
              const k = lineK(i);
              if (f < so || k <= 0) return null;
              const red = i < 4 ? 0 : 0;
              return <line key={i} x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], k)} y2={lerp(a[1], b[1], k)} stroke={red ? COL.red : NAVY} strokeWidth={5} strokeLinecap="round" />;
            })}
            {redW > 0.02 && <rect x={1133} y={382} width={97} height={93} fill="none" stroke={COL.red} strokeWidth={8} opacity={redW} style={{filter: 'drop-shadow(0 0 6px #F2545B)'}} />}
            {f >= yes && [0, 1].flatMap((r) => [0, 1, 2, 3].map((c) => {
              if (r === 0 && c === 1) return null;
              const k = pulse(f, yes + 3 * (r * 4 + c), 1, 18);
              return k > 0.02 ? <rect key={r * 4 + c} x={1036 + c * 97 + 4} y={382 + r * 93 + 4} width={89} height={85} rx={6} fill={COL.green} opacity={0.35 * k} /> : null;
            }))}
          </Svg>
        )}
        {f >= mi + 10 && CLY.flatMap((y, r) => CLX.map((x, c) => {
          const a = mi + 10 + 3 * (r * 4 + c);
          return f >= a ? <VmWin key={r * 4 + c} x={x} y={y} w={66} h={50} col={[COL.teal, COL.blue, COL.purple, COL.coral][c]} sc={pop(f, a, 200, 12)} bad={r === 0 && c === 1 ? prog(f, ask + 10, 8) : 0} /> : null;
        }))}
        {curOn && (
          <Svg>
            <g transform={`translate(${curP[0] + 4} ${curP[1] + 4})`}>
              <path d="M 0 0 L 0 30 L 8 23 L 14 36 L 20 33 L 14 21 L 25 21 Z" fill="#fff" stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
            </g>
          </Svg>
        )}
        {/* a hacker gets into one cell and is stuck there */}
        {f >= ask && <Pic src={K('hacker')} x={hx + bump} y={lerp(hy0 - 90, hy0 + 33, hd)} h={64} bottom op={fadeIn(f, ask, 6)} />}
        <Rows f={f} a={so + 30} x={950} y={745} w={1120} rows={[['CSA Security Guidance: 14 domains of cloud security', 'руководство по защите облака'], ['Cloud layers: hardware · infrastructure · platform · application', 'защиту ставят слоями — на каждом уровне']]} />
      </>
    );
  },
  bot: (f) => {
    const eg = C('b20.eggs'), cr = C('b20.crack'), sf = C('b20.safe'), mi = C('b20.micro'), so = C('b20.soft'), s5 = LS('s05'), yes = C('b21.yes');
    return B({
      pose: ps(f, [[0, 'idle'], [eg, 'explain'], [cr, 'point'], [sf + 20, 'explain'], [mi, 'point'], [so, 'explain'], [s5, 'idle'], [yes, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [cr, 'worried'], [sf, 'happy'], [mi, 'neutral'], [yes, 'proud']]),
      gaze: gz(f, [[0, [660, 470]], [cr, [565, 525]], [sf, [660, 470]], [mi, [1230, 470]], [so + 30, [950, 745]], [s5, STU_EYE()], [yes, [1230, 470]]]),
    });
  },
  stu: (f) => {
    const cr = C('b20.crack'), mi = C('b20.micro'), ask = C('s05.ask'), yes = C('b21.yes');
    return S({
      pose: ps(f, [[0, 'idle'], [mi, 'think'], [ask, 'hand'], [yes, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [cr, 'surprised'], [mi, 'think'], [ask, 'think'], [yes, 'happy']]),
      gaze: gz(f, [[0, [660, 470]], [mi, [1230, 470]], [ask, BOT_EYE()], [ask + 20, [1180, 440]], [yes, BOT_EYE()]]),
      jump: hop(f, cr + 2, 12, 26),
    });
  },
};

/* =================================================================== 9 RECAP: four cards, then the padlock teaser */
const RCX = [531, 817, 1103, 1389];
const RTXT: [string[], string][] = [[['One server,', 'many VMs'], 'сервер делит hypervisor'], [['IaaS → PaaS', '→ SaaS'], 'от кухни до пиццы'], [['Data is', 'always yours'], 'данные — на клиенте'], [['Forgotten VMs', '= holes'], 'забытые машины — дыры']];
const HELLO = 'Hello', SCR = 'x7#Q@';
function BigLock({x, y, close, op = 1, sc = 1}: {x: number; y: number; close: number; op?: number; sc?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  const lift = 48 * (1 - close);
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: x, top: y, overflow: 'visible', opacity: op, transform: `scale(${sc})`}}>
      <g transform={`translate(0 ${-lift}) rotate(${-22 * (1 - close)} 52 0)`}>
        <path d="M -52 12 V -36 A 52 52 0 0 1 52 -36 V 12" fill="none" stroke={NAVY} strokeWidth={30} strokeLinecap="round" />
        <path d="M -52 12 V -36 A 52 52 0 0 1 52 -36 V 12" fill="none" stroke="#C3CCDD" strokeWidth={18} strokeLinecap="round" />
      </g>
      <rect x={-88} y={0} width={176} height={144} rx={28} fill={COL.yellow} stroke={NAVY} strokeWidth={6} />
      <rect x={-72} y={14} width={64} height={18} rx={9} fill="#fff" opacity={0.55} />
      <circle cx={0} cy={60} r={17} fill={NAVY} />
      <rect x={-7} y={62} width={14} height={38} rx={6} fill={NAVY} />
    </svg>
  );
}
const recap: SceneDef = {
  id: 'recap',
  tint: ['#EEF1FB', '#D9DFF5'],
  Stage: ({f}) => {
    const r = [C('b22.r1'), C('b22.r2'), C('b22.r3'), C('b22.r4')], nx = C('b23.next');
    const away = prog(f, nx, 16);
    const cur = r.reduce((k, a, i) => (f >= a ? i : k), -1);
    const close = prog(f, nx + 26, 8);
    const scrN = Math.max(0, Math.min(5, Math.floor((f - nx - 36) / 4) + 1));
    const word = SCR.slice(0, scrN) + HELLO.slice(scrN);
    return (
      <>
        <TC f={f} a={r[0] - 10} out={nx} term="Remember" ru="запомни главное" small />
        {away < 1 && RCX.map((cx, i) => {
          if (f < r[i]) return null;
          const p = prog(f, r[i], 12);
          const glow = i === cur && f < nx;
          const left = cx - 131;
          return (
            <div key={i} style={{position: 'absolute', left, top: 280 + 40 * away, width: 262, height: 430, transform: `scaleX(${Math.max(0.02, p)})`, opacity: (1 - away) * clamp01(p * 3), background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 22, boxSizing: 'border-box', boxShadow: glow ? `0 0 0 7px ${COL.yellow}, 0 8px 0 rgba(33,41,63,0.10)` : '0 8px 0 rgba(33,41,63,0.10)', fontFamily: FONT}}>
              <div style={{position: 'absolute', left: 0, top: 0, width: 254, height: 200}}>
                {i === 0 && <Pic src={L('field_plots')} x={127} y={104} h={124} rot={glow ? osc(f, 1.4, 2) : 0} />}
                {i === 1 && [[L('kitchen_rent'), 46], [L('pizza_base'), 126], [L('pizza_box'), 204]].map(([s, x], k) => <Pic key={k} src={s as string} x={x as number} y={104} h={68} rot={glow ? osc(f, 1.2, 3, k) : 0} />)}
                {i === 2 && (
                  <>
                    <Pic src={L('apartment_cut')} x={127} y={104} h={136} />
                    <svg width={254} height={200} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
                      <Lockette x={127 + (0.809 - 0.5) * wOf(L('apartment_cut'), 136) + 4} y={104 - 68 + 0.783 * 136 + 4} s={1.05} />
                    </svg>
                  </>
                )}
                {i === 3 && <Pic src={L('overgrown_plot')} x={127} y={104} h={124} rot={glow ? osc(f, 1.4, 2) : 0} />}
              </div>
              <div style={{position: 'absolute', left: 14, top: 210, width: 226, textAlign: 'center'}}>
                {RTXT[i][0].map((t, k) => <div key={k} style={{fontSize: 27, fontWeight: 800, color: NAVY, lineHeight: 1.16, whiteSpace: 'nowrap'}}>{t}</div>)}
                <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.2, marginTop: 8}}>{RTXT[i][1]}</div>
              </div>
              <div style={{position: 'absolute', left: -14, top: -14, width: 42, height: 42, borderRadius: 21, background: COL.yellow, border: `4px solid ${NAVY}`, boxSizing: 'border-box', textAlign: 'center', fontSize: 22, fontWeight: 900, color: NAVY, lineHeight: '34px'}}>{i + 1}</div>
            </div>
          );
        })}
        {/* lead-out: encryption keeps the cloud safe */}
        {f >= nx + 12 && <BigLock x={760} y={480} close={close} sc={pop(f, nx + 12, 170, 12)} />}
        <Burst f={f} at={nx + 34} x={760} y={440} r={110} color={COL.yellow} n={10} />
        {f >= nx + 16 && (
          <div style={{position: 'absolute', left: 1040, top: 400, width: 240, height: 300, transform: `scale(${pop(f, nx + 16, 170, 12)}) rotate(3deg)`, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 12, boxSizing: 'border-box', boxShadow: '0 8px 0 rgba(33,41,63,0.10)', fontFamily: FONT, textAlign: 'center'}}>
            <div style={{fontSize: 58, fontWeight: 900, color: scrN > 0 ? COL.red : NAVY, marginTop: 104, letterSpacing: 1, fontFamily: scrN > 0 ? 'Menlo, "DejaVu Sans Mono", monospace' : FONT}}>{word}</div>
            {[0, 1, 2].map((k) => <div key={k} style={{height: 8, width: k === 2 ? '50%' : '74%', margin: '14px auto 0', borderRadius: 4, background: '#D5DCE8'}} />)}
          </div>
        )}
      </>
    );
  },
  bot: (f) => {
    const r = [C('b22.r1'), C('b22.r2'), C('b22.r3'), C('b22.r4')], nx = C('b23.next');
    return B({
      pose: ps(f, [[0, 'explain'], [r[0] + 4, 'point'], [r[1] - 2, 'explain'], [r[1] + 4, 'point'], [r[2] - 2, 'explain'], [r[2] + 4, 'point'], [r[3] - 2, 'explain'], [r[3] + 4, 'point'], [nx, 'wave'], [nx + 30, 'point']]),
      emo: em(f, [[0, 'neutral'], [r[0], 'happy'], [nx + 30, 'neutral']]),
      gaze: gz(f, [[0, [531, 495]], [r[1], [817, 495]], [r[2], [1103, 495]], [r[3], [1389, 495]], [nx, STU_EYE()], [nx + 30, [760, 520]]]),
    });
  },
  stu: (f) => {
    const r4 = C('b22.r4'), nx = C('b23.next');
    return S({
      pose: ps(f, [[0, 'think'], [r4 + 4, 'thumb'], [nx, 'idle']]),
      emo: em(f, [[0, 'think'], [r4 + 4, 'happy'], [nx, 'surprised']]),
      gaze: gz(f, [[0, [817, 495]], [r4, [1389, 495]], [nx, BOT_EYE()], [nx + 20, [960, 540]]]),
      jump: hop(f, r4 + 4, 14, 30),
    });
  },
};

export const LP10: LectureDef = {
  id: 'lp10',
  num: 10,
  title: 'Cloud Security',
  titleRu: 'Безопасность облака',
  tl: TLJ,
  dir: 'lp10',
  man: {},
  scenes: [cloud, hyper, pizza, deploy, share, threats, sprawl, micro, recap],
};
