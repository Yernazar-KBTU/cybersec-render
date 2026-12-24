/* Part 13 of the main video: Governance, Testing and Risk. 21 scenes, one big metaphor each. */
import React from 'react';
import {Img, staticFile} from 'remotion';
import SIZES from '../data/img_sizes.json';
import TLJ from '../data/lp13_timeline.json';
import {C, COL, LE, LS, NAVY, at, clamp01, fadeIn, getTL, lerp, osc, pop, prog, rnd, soft} from '../lib/anim';
import {Arrow, BigText, Bubble, Burst, Check, FONT, HL, HText, NoSign, StampX} from '../lib/ui';
import {Ic, Packet, Pic, Split, shake} from '../lib/kit';
import {Emo} from '../lib/Char';
import {B, BOT_EYE, LectureDef, S, STU_EYE, SceneDef} from '../scenes/common';

/* ------------------------------------------------------------------ small helpers */
type P2 = [number, number];
const SZ = SIZES as unknown as Record<string, [number, number]>;
const GR = '#66728C';
const GOLD = '#F4B63F';
const ar = (src: string) => (SZ[src] ? SZ[src][0] / SZ[src][1] : 1);
const wOf = (src: string, h: number) => h * ar(src);
const L = (n: string) => 'lp13/' + n;
const K = (n: string) => 'cast/' + n;
const PO = (n: string) => 'pool/' + n;
const L1 = (n: string) => 'lp01/' + n;
const gz = (f: number, k: [number, P2][]): P2 => at<P2>(f, k);
const ps = (f: number, k: [number, string][]): string => at<string>(f, k);
const em = (f: number, k: [number, Emo][]): Emo => at<Emo>(f, k);
const outF = (f: number, b: number, d = 8) => 1 - clamp01((f - b) / d);
const vis = (f: number, a: number, b = 1e9, d = 8) => (f < a ? 0 : Math.min(clamp01((f - a) / d), outF(f, b, d)));
const hop = (f: number, a: number, d = 14, h = 30) => (f >= a && f < a + d ? -h * Math.sin(((f - a) / d) * Math.PI) : 0);
const pulse = (f: number, a: number, n = 2, per = 14) => (f >= a && f < a + n * per ? Math.sin(((f - a) / per) * Math.PI) ** 2 : 0);
const glowF = (c: string, k: number) => (k > 0.02 ? `drop-shadow(0 0 ${3 + 11 * k}px ${c}) drop-shadow(0 0 ${2 + 5 * k}px ${c})` : undefined);
const arcPt = (t: number, x1: number, y1: number, x2: number, y2: number, hgt: number): P2 => [lerp(x1, x2, t), lerp(y1, y2, t) - hgt * Math.sin(Math.PI * clamp01(t))];
const eOut = (x: number) => 1 - (1 - x) ** 3;
const lin = (x: number) => x;
/** short fall from h px above with a small bounce: y offset (0 at rest) */
const dropY = (f: number, a: number, h = 110, d = 12) => {
  if (f < a) return -h;
  const t = clamp01((f - a) / d);
  if (t < 1) return -h * (1 - t * t);
  const b = f - a - d;
  return b < 10 ? -Math.sin((b / 10) * Math.PI) * h * 0.07 : 0;
};
/** start frame of the first word of line `id` that starts with `w` (falls back to the line start) */
const wd = (id: string, w: string, off = 0): number => {
  const l = getTL().lines.find((x) => x.id === id);
  if (!l) return 0;
  const norm = (s: string) => s.toLowerCase().replace(/[^a-zа-яё0-9]/gi, '');
  const k = (l.words ?? []).find((x) => norm(x.w).startsWith(norm(w)));
  return Math.round((k ? k.s : l.start) * 30) + off;
};

const Svg: React.FC<{op?: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({op = 1, children, style}) =>
  op <= 0 ? null : <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: Math.min(1, op), ...style}}>{children}</svg>;
/** full-stage group: transform around (ox, oy) */
const Grp: React.FC<{sc?: number; op?: number; ox?: number; oy?: number; rot?: number; dx?: number; dy?: number; filter?: string; clip?: string; children?: React.ReactNode}> = ({sc = 1, op = 1, ox = 960, oy = 540, rot = 0, dx = 0, dy = 0, filter, clip, children}) =>
  op <= 0.001 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: Math.min(1, op), transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${sc})`, transformOrigin: `${ox}px ${oy}px`, filter, clipPath: clip}}>{children}</div>
  );
/** picture standing on its bottom centre (x, by) */
const PB: React.FC<{src: string; x: number; by: number; h: number; sc?: number; rot?: number; op?: number; flip?: boolean; filter?: string; ox?: string}> = ({src, x, by, h, sc = 1, rot = 0, op = 1, flip = false, filter, ox}) => {
  if (op <= 0 || sc <= 0.001) return null;
  const w = wOf(src, h);
  return <Img src={staticFile(src + '.png')} style={{position: 'absolute', left: x - w / 2, top: by - h, width: w, height: h, opacity: Math.min(1, op), transformOrigin: ox ?? '50% 100%', transform: `rotate(${rot}deg) scale(${sc * (flip ? -1 : 1)}, ${sc})`, filter}} />;
};

/** label chip centred at (x, y): EN bold over a small RU line */
function Chip({f, a, out, x, y, en, ru, dot, check, g = 0, gc = COL.yellow, w, size = 28, bg = '#fff', sc = 1}: {f: number; a: number; out?: number; x: number; y: number; en: string; ru?: string; dot?: string; check?: number; g?: number; gc?: string; w?: number; size?: number; bg?: string; sc?: number}) {
  if (f < a) return null;
  const p = pop(f, a, 180, 13);
  const op = out !== undefined ? outF(f, out) : 1;
  if (op <= 0) return null;
  const ck = check !== undefined && f >= check ? pop(f, check, 220, 12) : 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p * sc * (1 + 0.07 * g)})`, opacity: op * clamp01(p * 2), fontFamily: FONT, whiteSpace: 'nowrap'}}>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, width: w, boxSizing: 'border-box', background: bg, border: `3px solid ${NAVY}`, borderRadius: 16, padding: '4px 16px 6px', boxShadow: `0 0 0 ${7 * g}px ${gc}99, 0 5px 0 rgba(33,41,63,0.10)`}}>
        {dot && <div style={{width: 18, height: 18, borderRadius: 9, background: dot, border: `3px solid ${NAVY}`, flex: 'none'}} />}
        {ck > 0 && (
          <svg width={34 * Math.min(1, ck)} height={34} viewBox="0 0 34 34" style={{flex: 'none', overflow: 'visible'}}>
            <circle cx={17} cy={17} r={15} fill={COL.green} stroke={NAVY} strokeWidth={3} />
            <path d="M9 17.5 L15 23 L25 11" stroke="#fff" strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
        <div style={{textAlign: 'center'}}>
          <div style={{fontSize: size, fontWeight: 800, color: NAVY, lineHeight: 1.08}}>{en}</div>
          {ru && <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.15}}>{ru}</div>}
        </div>
      </div>
    </div>
  );
}

/** compact term card at the top (y 18 to at most ~207): term, definition (1-2 lines), RU line */
function TC({f, a, out, term, def, lines, ru, hl = [], small, size = 29}: {f: number; a: number; out?: number; term: string; def?: string; lines?: string[]; ru?: string; hl?: (string | [string, number])[]; small?: boolean; size?: number}) {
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
          <div style={{fontSize: size, fontWeight: 500, lineHeight: 1.25, marginTop: 5}}>
            <HText text={def} hl={H} f={f} />
          </div>
        )}
        {lines && lines.map((t, i) => (
          <div key={i} style={{fontSize: size, fontWeight: 500, lineHeight: 1.25, marginTop: i ? 0 : 5, whiteSpace: 'nowrap'}}>
            <HText text={t} hl={H} f={f} />
          </div>
        ))}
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
/** dust puffs left and right of a landing point */
const Dust: React.FC<{f: number; a: number; x: number; y: number; spread?: number}> = ({f, a, x, y, spread = 120}) => {
  if (f < a || f > a + 22) return null;
  const t = prog(f, a, 22, eOut);
  return (
    <Svg>
      <Puff x={x - spread * (0.6 + 0.4 * t)} y={y - 10 - 14 * t} r={20 * (1 - t * 0.5)} op={1 - t} col="#F3EEE4" />
      <Puff x={x + spread * (0.6 + 0.4 * t)} y={y - 10 - 14 * t} r={20 * (1 - t * 0.5)} op={1 - t} col="#F3EEE4" />
    </Svg>
  );
};

/** simple camera: scale keyframes [frame, scale] eased over d frames around (ox, oy) */
function Cam0({f, k, ox, oy, d = 18, children}: {f: number; k: [number, number][]; ox: number; oy: number; d?: number; children?: React.ReactNode}) {
  let s = 1;
  for (const [a, v] of k) {
    const t = prog(f, a, d);
    if (t <= 0) break;
    s = lerp(s, v, t);
  }
  return <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: `${ox}px ${oy}px`}}>{children}</div>;
}

/** gold coin (svg group) */
const Coin: React.FC<{x: number; y: number; r?: number; op?: number; rot?: number}> = ({x, y, r = 17, op = 1, rot = 0}) =>
  op <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={op}>
      <circle r={r} fill={GOLD} stroke={NAVY} strokeWidth={3.5} />
      <circle r={r * 0.62} fill="none" stroke="#C98A1E" strokeWidth={2.5} />
      <path d={`M ${-r * 0.5} ${-r * 0.35} A ${r * 0.62} ${r * 0.62} 0 0 1 ${r * 0.2} ${-r * 0.6}`} stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} />
    </g>
  );

/** small paper card centred at (x, y): EN 26 bold over RU 20, folded corner */
function Card({x, y, w, en, ru, rot = 0, sc = 1, op = 1, bg = '#fff', mark}: {x: number; y: number; w: number; en: string; ru?: string; rot?: number; sc?: number; op?: number; bg?: string; mark?: string}) {
  if (op <= 0 || sc <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, transform: `translateY(-50%) rotate(${rot}deg) scale(${sc})`, opacity: Math.min(1, op), fontFamily: FONT}}>
      <div style={{position: 'relative', background: bg, border: `3px solid ${NAVY}`, borderRadius: 8, padding: '5px 14px 6px 14px', textAlign: 'center', boxShadow: '0 5px 0 rgba(33,41,63,0.12)', whiteSpace: 'nowrap'}}>
        {mark && <div style={{position: 'absolute', left: 10, top: '50%', marginTop: -13, width: 26, height: 26, borderRadius: 13, background: mark, border: `3px solid ${NAVY}`, boxSizing: 'border-box'}} />}
        <div style={{fontSize: 26, fontWeight: 800, color: NAVY, lineHeight: 1.1}}>{en}</div>
        {ru && <div style={{fontSize: 20, fontWeight: 600, color: GR, lineHeight: 1.15}}>{ru}</div>}
        <div style={{position: 'absolute', right: -3, top: -3, width: 18, height: 18, background: '#DDE3EE', borderLeft: `3px solid ${NAVY}`, borderBottom: `3px solid ${NAVY}`, borderBottomLeftRadius: 4}} />
      </div>
    </div>
  );
}

/** sheet with a red "!" (fake papers, warnings) */
const BadSheet: React.FC<{x: number; y: number; rot?: number; sc?: number; op?: number}> = ({x, y, rot = 0, sc = 1, op = 1}) =>
  op <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={op}>
      <rect x={-26} y={-34} width={52} height={68} rx={5} fill="#fff" stroke={NAVY} strokeWidth={3.5} />
      <rect x={-17} y={-22} width={34} height={5} rx={2} fill="#C2CCDC" />
      <circle cx={0} cy={10} r={14} fill={COL.red} stroke={NAVY} strokeWidth={3} />
      <rect x={-2.5} y={1} width={5} height={10} rx={2} fill="#fff" />
      <circle cx={0} cy={16} r={2.6} fill="#fff" />
    </g>
  );

/** check box row mark: green tick or grey dash */
const Tick: React.FC<{x: number; y: number; k: number; s?: number}> = ({x, y, k, s = 1}) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s * k})`}>
      <circle r={15} fill={COL.green} stroke={NAVY} strokeWidth={3} />
      <path d="M -7 0.5 L -2 6 L 8 -6" stroke="#fff" strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

/** calendar page (svg group) centred at (x, y) */
const CalP: React.FC<{x: number; y: number; w: number; h: number; n: string; fill?: string; op?: number; sc?: number; size?: number}> = ({x, y, w, h, n, fill = '#fff', op = 1, sc = 1, size = 30}) =>
  op <= 0 || sc <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={op}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={9} fill={fill} stroke={NAVY} strokeWidth={4} />
      <path d={`M ${-w / 2 + 2} ${-h / 2 + h * 0.26} H ${w / 2 - 2}`} stroke={NAVY} strokeWidth={4} />
      <rect x={-w / 2 + 2} y={-h / 2 + 2} width={w - 4} height={h * 0.26 - 2} rx={7} fill={COL.red} />
      <circle cx={-w * 0.22} cy={-h / 2 + 2} r={4} fill="#fff" stroke={NAVY} strokeWidth={2.5} />
      <circle cx={w * 0.22} cy={-h / 2 + 2} r={4} fill="#fff" stroke={NAVY} strokeWidth={2.5} />
      <text x={0} y={h * 0.3} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={NAVY}>{n}</text>
    </g>
  );

/** desktop monitor (div) */
function Mon({x, y, w, h, scr = '#CFE3FF', op = 1, sc = 1, children}: {x: number; y: number; w: number; h: number; scr?: string; op?: number; sc?: number; children?: React.ReactNode}) {
  if (op <= 0 || sc <= 0.001) return null;
  const stand = 16;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h + stand + 12, opacity: op, transform: `scale(${sc})`, transformOrigin: '50% 100%'}}>
      <div style={{position: 'absolute', left: w / 2 - w * 0.08, top: h - 6, width: w * 0.16, height: stand + 8, background: '#9AA6C2', border: `4px solid ${NAVY}`, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: w / 2 - w * 0.22, top: h + stand - 2, width: w * 0.44, height: 14, background: '#9AA6C2', border: `4px solid ${NAVY}`, borderRadius: 7, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, background: '#3B4766', border: `5px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', boxShadow: '0 6px 0 rgba(33,41,63,0.12)'}}>
        <div style={{position: 'absolute', left: 6, top: 6, right: 6, bottom: 6, background: scr, borderRadius: 7, overflow: 'hidden'}}>{children}</div>
      </div>
    </div>
  );
}

/** clipboard (div) with a title and rows; rows: [en, ru, tick 0..1 (−1 = grey dash), slide 0..1, glow] */
function Clipboard({x, y, w, h, title, titleRu, rows, sc = 1, op = 1, rowH = 64, glow = 0, rowSize = 26, inset = 28}: {x: number; y: number; w: number; h: number; title?: string; titleRu?: string; rows: {en: string; ru?: string; tick?: number; dash?: number; k: number; hl?: number; q?: number; pos?: number}[]; sc?: number; op?: number; rowH?: number; glow?: number; rowSize?: number; inset?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: Math.min(1, op), transform: `scale(${sc})`, fontFamily: FONT, filter: glowF(COL.yellow, glow)}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, background: '#C98F52', border: `5px solid ${NAVY}`, borderRadius: 20, boxSizing: 'border-box', boxShadow: '0 8px 0 rgba(33,41,63,0.12)'}} />
      <div style={{position: 'absolute', left: 16, top: 26, width: w - 32, height: h - 42, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 10, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: w / 2 - 50, top: -12, width: 100, height: 38, background: '#B9C2D3', border: `5px solid ${NAVY}`, borderRadius: 10, boxSizing: 'border-box'}} />
      {title && (
        <div style={{position: 'absolute', left: 16, top: 34, width: w - 32, textAlign: 'center'}}>
          <div style={{fontSize: 26, fontWeight: 900, color: NAVY, lineHeight: 1.1}}>{title}</div>
          {titleRu && <div style={{fontSize: 20, fontWeight: 600, color: GR, lineHeight: 1.15}}>{titleRu}</div>}
        </div>
      )}
      {rows.map((r, i) => {
        if (r.k <= 0) return null;
        const top = (title ? 96 : 44) + (r.pos ?? i) * rowH;
        return (
          <div key={i} style={{position: 'absolute', left: inset, top, width: w - 2 * inset, height: rowH - 8, display: 'flex', alignItems: 'center', gap: 10, opacity: clamp01(r.k * 1.5), transform: `translateX(${(1 - r.k) * 40}px)`, background: (r.hl ?? 0) > 0.02 ? `rgba(255,226,122,${0.9 * (r.hl ?? 0)})` : undefined, borderRadius: 8}}>
            <svg width={34} height={34} style={{flex: 'none', overflow: 'visible'}}>
              <rect x={2} y={2} width={30} height={30} rx={6} fill="#fff" stroke={NAVY} strokeWidth={3} />
              {(r.tick ?? 0) > 0 && <g transform={`translate(17 17) scale(${r.tick})`}><path d="M -9 0 L -3 7 L 10 -8" stroke={COL.green} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>}
              {(r.dash ?? 0) > 0 && <path d={`M 9 17 H ${9 + 16 * (r.dash ?? 0)}`} stroke="#9AA6C2" strokeWidth={5} strokeLinecap="round" />}
            </svg>
            <div style={{whiteSpace: 'nowrap', flex: 1}}>
              <div style={{fontSize: rowSize, fontWeight: 800, color: NAVY, lineHeight: 1.08}}>{r.en}</div>
              {r.ru && <div style={{fontSize: 20, fontWeight: 600, color: GR, lineHeight: 1.12}}>{r.ru}</div>}
            </div>
            {(r.q ?? 0) !== 0 && (
              <svg width={34} height={34} style={{flex: 'none', overflow: 'visible'}}>
                {(r.q ?? 0) > 0 ? (
                  <g opacity={r.q}><circle cx={17} cy={17} r={15} fill="#E4E8F0" stroke="#9AA6C2" strokeWidth={3} /><text x={17} y={25} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill="#7D879E">?</text></g>
                ) : (
                  <g transform={`translate(17 17) scale(${-(r.q ?? 0)})`}><circle r={15} fill={COL.green} stroke={NAVY} strokeWidth={3} /><path d="M -7 0.5 L -2 6 L 8 -6" stroke="#fff" strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
                )}
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** wavy water fill from y top down to bottom, x0..x1 (svg path) */
const wavePath = (x0: number, x1: number, y: number, amp: number, ph: number, wl = 140, bottom = 850) => {
  let d = `M ${x0} ${bottom} L ${x0} ${y}`;
  for (let x = x0; x <= x1 + 1; x += 14) d += ` L ${Math.min(x, x1)} ${(y + Math.sin((x / wl) * 2 * Math.PI + ph) * amp).toFixed(1)}`;
  return d + ` L ${x1} ${bottom} Z`;
};

/* =================================================================== 1 GOVERN: the ship's wheel */
const PX = 1190, PY = 555, PR = 230, PRI = 208;
const DIRX = 470, DIRH = 300;
const govern: SceneDef = {
  id: 'govern',
  tint: ['#EAF3FB', '#CFE3F5'],
  Stage: ({f}) => {
    const q = C('b01.q'), dr = C('b01.dir'), gov = C('b02.gov'), ans = C('b02.ans'), wat = C('b02.watch'), crs = C('b02.course'), law = C('b02.law');
    const tcOut = LE('b02') - 18;
    const ent = soft(f, 0, 120);
    const rock = f >= dr && f < dr + 46 ? Math.sin(((f - dr) / 23) * Math.PI * 2) * 20 * (1 - (f - dr) / 70) : 0;
    const wheelRot = rock + 180 * prog(f, crs, 24, eOut) + osc(f, 3.2, 1.5);
    const tilt = rock * 0.15 + osc(f, 4, 0.6);
    const slide = -700 * prog(f, crs, 36);
    const dirIn = fadeIn(f, q, 10);
    const dirX = lerp(DIRX - 30, DIRX, prog(f, q, 14));
    const capT = clamp01((f - ans) / 12);
    const capY = 552 + dropY(f, ans, 120, 12);
    const rimG = pulse(f, law + 4, 2, 16);
    const redK = f >= wat ? (0.55 + 0.45 * Math.sin((f - wat) / 5)) * outF(f, crs + 10, 10) : 0;
    const sight = prog(f, wat + 4, 12) * outF(f, crs + 6, 8);
    const buoyR = soft(f, law, 120);
    const bob = (ph: number) => osc(f, 2.2, 4, ph);
    const papers: [string, string][] = [['Master policy', 'главная политика'], ['System-specific', 'для систем'], ['Issue-specific', 'для отдельных вопросов']];
    // view strip (inside the porthole), strip x0 = porthole centre
    const sx = (k: number) => PX + k + slide;
    const Buoy = ({x, k}: {x: number; k: number}) => (
      <>
        <Svg op={k}>
          <g transform={`translate(${x} ${612 + 46 * (1 - k) + bob(x)})`}>
            <path d="M -20 0 L -14 -52 L 14 -52 L 20 0 Z" fill="#fff" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
            <path d="M -18 -16 L 18 -16 L 16 -34 L -16 -34 Z" fill={COL.red} />
            <path d="M -20 0 L -14 -52 L 14 -52 L 20 0 Z" fill="none" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
            <ellipse cx={0} cy={2} rx={28} ry={7} fill="#3E8FD8" stroke={NAVY} strokeWidth={3} />
          </g>
        </Svg>
        <PB src={PO('l15_7')} x={x} by={560 + 46 * (1 - k) + bob(x)} h={34} op={k} />
      </>
    );
    return (
      <>
        {/* deck */}
        <Svg op={ent}>
          <rect x={382} y={834} width={480} height={18} rx={4} fill="#C9935A" stroke={NAVY} strokeWidth={4} />
          {[470, 560, 650, 740].map((x) => <line key={x} x1={x} y1={836} x2={x} y2={850} stroke="#8E5E30" strokeWidth={3} />)}
          <rect x={676} y={742} width={28} height={94} rx={6} fill={GOLD} stroke={NAVY} strokeWidth={4} />
          <rect x={684} y={750} width={6} height={78} rx={3} fill="#FFE29A" />
        </Svg>
        {/* the wheel */}
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ent}}>
          <Pic src={L('ship_wheel')} x={690} y={640} h={220} rot={wheelRot} sc={0.9 + 0.1 * ent} />
        </div>
        {/* porthole view */}
        <Grp op={ent} clip={`circle(${PRI}px at ${PX}px ${PY}px)`}>
          <Grp rot={tilt} ox={PX} oy={PY}>
            <div style={{position: 'absolute', left: PX - 300, top: PY - 300, width: 600, height: 300, background: 'linear-gradient(#CDEBFF, #EAF6FF)'}} />
            <div style={{position: 'absolute', left: PX - 300, top: 600, width: 600, height: 260, background: 'linear-gradient(#5FB0EA, #3B86CF)'}} />
            <Svg>
              <circle cx={PX + 110} cy={430} r={34} fill="#FFE08A" opacity={0.85} />
              {[0, 1, 2].map((i) => {
                const y = 640 + i * 42, ph = (f / 20) + i * 1.7;
                let d = '';
                for (let x = PX - 260; x <= PX + 260; x += 16) d += (x === PX - 260 ? 'M ' : ' L ') + x + ' ' + (y + Math.sin(x / 38 + ph) * 5).toFixed(1);
                return <path key={i} d={d} stroke="#fff" strokeWidth={4} fill="none" opacity={0.7} strokeLinecap="round" />;
              })}
              {/* island */}
              <g transform={`translate(${sx(700)} 0)`}>
                <path d="M -110 612 Q -60 562 0 560 Q 70 560 110 612 Z" fill="#7CCB66" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
                <path d="M -70 590 Q -30 572 10 574" stroke="#B7E79F" strokeWidth={5} fill="none" strokeLinecap="round" />
                <rect x={36} y={470} width={7} height={96} rx={3} fill="#8E5E30" stroke={NAVY} strokeWidth={2.5} />
              </g>
            </Svg>
            <PB src={PO('l07_2')} x={sx(700) + 40 + wOf(PO('l07_2'), 70) / 2} by={540} h={70} rot={osc(f, 1.3, 2)} ox="0% 50%" />
            <PB src={K('donut')} x={sx(700) - 34} by={584} h={44} />
            <Buoy x={sx(550)} k={buoyR} />
            <Buoy x={sx(850)} k={buoyR} />
            {/* rocks ahead */}
            <PB src={L('rocks')} x={sx(0)} by={668 + osc(f, 1.8, 3)} h={120} filter={glowF(COL.red, redK)} />
            {redK > 0 && <BigText f={f} at={wat + 6} x={sx(0) + 70} y={540} text="!" size={56} color={COL.red} out={crs + 8} />}
          </Grp>
        </Grp>
        {/* porthole ring */}
        <Svg op={ent} style={{filter: glowF(COL.green, rimG)}}>
          <circle cx={PX} cy={PY} r={PR - 11} fill="none" stroke={NAVY} strokeWidth={30} />
          <circle cx={PX} cy={PY} r={PR - 11} fill="none" stroke={GOLD} strokeWidth={22} />
          <circle cx={PX} cy={PY} r={PR - 15} fill="none" stroke="#FFE29A" strokeWidth={4} strokeDasharray="60 260" />
          {Array.from({length: 12}).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return <circle key={i} cx={PX + Math.cos(a) * (PR - 11)} cy={PY + Math.sin(a) * (PR - 11)} r={5} fill="#FFE29A" stroke={NAVY} strokeWidth={2.5} />;
          })}
        </Svg>
        {/* binoculars + sight line */}
        {f >= wat && <Pic src={PO('l02_10')} x={1500} y={380 + osc(f, 2, 2)} h={70} sc={pop(f, wat)} rot={-12} />}
        {sight > 0 && (
          <Svg op={sight}>
            <path d={`M 1462 404 L ${lerp(1462, 1235, prog(f, wat + 4, 12))} ${lerp(404, 600, prog(f, wat + 4, 12))}`} stroke={COL.red} strokeWidth={5} strokeDasharray="14 10" strokeDashoffset={-f * 1.2} fill="none" strokeLinecap="round" />
          </Svg>
        )}
        {/* the director */}
        {dirIn > 0 && <PB src={K('director')} x={dirX} by={850} h={DIRH} op={dirIn} />}
        {f >= ans && (
          <Svg op={clamp01(capT * 3)}>
            <g transform={`translate(${dirX - 4} ${capY})`}>
              <path d="M -52 8 Q -50 -30 0 -34 Q 50 -30 52 8 Z" fill="#26304D" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
              <rect x={-58} y={4} width={116} height={14} rx={7} fill="#1A2136" stroke={NAVY} strokeWidth={3} />
              <path d="M -58 18 Q 0 30 58 18" stroke={NAVY} strokeWidth={4} fill="#3B4766" />
              <circle cx={0} cy={-12} r={10} fill={GOLD} stroke={NAVY} strokeWidth={3} />
            </g>
          </Svg>
        )}
        <Burst f={f} at={ans + 12} x={dirX - 4} y={548} r={50} color={COL.yellow} />
        <BigText f={f} at={q + 4} x={690} y={450} text="?" size={90} color={COL.coral} out={dr} rot={osc(f, 0.8, 8)} />
        {papers.map(([en, ru], i) => {
          const a = ans + 10 + i * 8;
          if (f < a) return null;
          return <Card key={i} x={560} y={307 + i * 76 + dropY(f, a, 60, 10)} w={300} en={en} ru={ru} op={fadeIn(f, a, 5)} rot={i % 2 ? 1.5 : -1.5} />;
        })}
        <TC f={f} a={gov} out={tcOut} term="Governance" def="Determines who is authorized to make decisions about cybersecurity risks: accountability and oversight." hl={[['who is authorized to make decisions', gov + 8], ['accountability', ans], ['oversight', wat]]} ru="кто решает о рисках, отвечает за них и следит за ними" />
      </>
    );
  },
  bot: (f) => {
    const dr = C('b01.dir'), ans = C('b02.ans'), crs = C('b02.course'), law = C('b02.law');
    return B({
      pose: ps(f, [[0, 'explain'], [dr, 'point'], [ans, 'explain'], [crs, 'point'], [law, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [law, 'happy']]),
      gaze: gz(f, [[0, [470, 640]], [dr, [690, 640]], [ans, [466, 552]], [crs, [1190, 555]], [law, [1190, 600]]]),
    });
  },
  stu: (f) => {
    const q = C('b01.q'), ans = C('b02.ans'), crs = C('b02.course'), law = C('b02.law');
    return S({
      pose: ps(f, [[0, 'idle'], [q, 'think'], [ans, 'idle'], [law, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [q, 'think'], [ans, 'surprised'], [crs, 'neutral'], [law, 'happy']]),
      gaze: gz(f, [[0, [690, 640]], [ans, [466, 552]], [crs, [1190, 555]]]),
      jump: hop(f, law + 2, 14, 22),
    });
  },
};

/* =================================================================== 2 OWNER: mother, teacher, the list */
/** the pick-up list: paper with two people and checks; (x, y) centre, s = scale (1 = 170×210) */
const PickList: React.FC<{x: number; y: number; s: number; glow?: number; op?: number}> = ({x, y, s, glow = 0, op = 1}) =>
  op <= 0 ? null : (
    <div style={{position: 'absolute', left: x - 85, top: y - 105, width: 170, height: 210, transform: `scale(${s})`, opacity: Math.min(1, op), filter: glowF(COL.yellow, glow)}}>
      <svg width={170} height={210} style={{overflow: 'visible'}}>
        <rect x={3} y={3} width={164} height={204} rx={10} fill="#fff" stroke={NAVY} strokeWidth={5} />
        <rect x={60} y={-6} width={50} height={18} rx={5} fill={COL.red} stroke={NAVY} strokeWidth={3.5} />
        {[0, 1].map((i) => (
          <g key={i} transform={`translate(0 ${40 + i * 82})`}>
            <circle cx={52} cy={30} r={27} fill={i ? '#FFD9B0' : '#CFE3FF'} stroke={NAVY} strokeWidth={4} />
            <circle cx={52} cy={23} r={9} fill="#fff" stroke={NAVY} strokeWidth={3} />
            <path d="M 37 48 Q 52 30 67 48" fill="#fff" stroke={NAVY} strokeWidth={3} />
            <circle cx={122} cy={30} r={18} fill={COL.green} stroke={NAVY} strokeWidth={3.5} />
            <path d="M 113 30 L 119 37 L 131 23" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
      </svg>
    </div>
  );
const owner: SceneDef = {
  id: 'owner',
  tint: ['#FFF4E8', '#FBE0C4'],
  Stage: ({f}) => {
    const mom = C('b03.mom'), tch = C('b03.teach'), lst = C('b03.list'), own = C('b04.owner'), cus = C('b04.cust'), gs = C('s01.guess'), no = C('b05.no'), olg = C('b05.olga');
    const stIn = lst + 24, stX = Math.min(lst + 60, own - 30), stOut = own - 16;
    const aOut = prog(f, gs - 10, 8);
    // list path
    const momW = wOf(L('mom_list'), 330);
    const hand: P2 = [560 - momW / 2 + momW * 0.85, 619];
    let lx = hand[0], ly = hand[1], ls = 0.45;
    if (f >= lst) {
      const t = prog(f, lst, 16);
      [lx, ly] = arcPt(t, hand[0], hand[1], 1345, 400, 120);
      ls = lerp(0.45, 1, t);
    }
    if (f >= own + 6) {
      const t = prog(f, own + 6, 16);
      [lx, ly] = arcPt(t, 1345, 400, 960, 690, 40);
      ls = lerp(1, 0.5, t);
    }
    const momOp = f < own ? fadeIn(f, mom, 6) * outF(f, lst + 8, 18) : fadeIn(f, own, 10);
    const momX = 560 - 40 * prog(f, lst + 8, 18) * (f < own ? 1 : 0);
    const stK = vis(f, stIn, stOut, 10);
    const stPos = 560 + 55 * prog(f, stIn + 4, 26) - 50 * prog(f, stX + 14, 16);
    const tiptoe = f >= stIn && f < stX ? -Math.abs(Math.sin((f - stIn) / 5)) * 6 : 0;
    const listGlow = Math.max(pulse(f, stX - 14, 2, 10), pulse(f, cus + 4, 2, 14) * 0.6);
    const tkGlow = pulse(f, cus + 2, 2, 16);
    // part B
    const bIn = (d: number) => pop(f, gs + d, 170, 12);
    const crownT = prog(f, no, 18);
    const [crx, cry] = arcPt(crownT, 1320, 470, 600, 470, 90);
    return (
      <>
        {/* ---------------- part A */}
        <Grp op={1 - aOut} sc={1 - 0.12 * aOut} ox={960} oy={700}>
          {f >= tch && <PB src={L('kinder_gate')} x={960} by={850} h={300} sc={pop(f, tch, 160, 13)} />}
          {f >= tch + 6 && <PB src={L('teacher_kid')} x={1345} by={850 + hop(f, cus + 2, 14, 12)} h={320} sc={pop(f, tch + 6, 160, 13)} rot={osc(f, 1.6, 1.2)} filter={glowF(COL.yellow, tkGlow)} />}
          {momOp > 0 && <PB src={L('mom_list')} x={momX} by={850} h={330} sc={f < own ? pop(f, mom, 170, 11) : 1} op={momOp} rot={f >= lst && f < lst + 30 ? Math.sin((f - lst) / 3) * 3 : osc(f, 2, 0.8)} />}
          {stK > 0 && <PB src={L1('burglar')} x={stPos} by={850 + tiptoe} h={230} op={stK} />}
          <StampX f={f} at={stX} x={615} y={540} size={110} out={stOut - 4} />
          {f >= lst && <PickList x={lx} y={ly} s={ls} glow={listGlow} />}
          <Chip f={f} a={own + 4} x={560} y={470} en="Data owner" ru="решает" dot={COL.coral} />
          <Chip f={f} a={cus + 4} x={1345} y={470} en="Data custodian" ru="хранит и защищает" dot={COL.blue} />
        </Grp>
        {/* ---------------- part B */}
        {f >= gs && (
          <>
            <PB src={K('olga')} x={600} by={850} h={320} sc={bIn(0)} rot={osc(f, 2.2, 0.8)} />
            <PB src={PO('l14_1')} x={960} by={850} h={220} sc={bIn(5)} />
            {f >= gs + 5 && (
              <div style={{position: 'absolute', left: 860, top: 508, width: 200, height: 120, transform: `scale(${bIn(8)})`, transformOrigin: '50% 100%', filter: glowF(COL.yellow, f >= olg ? 0.4 + 0.4 * Math.sin((f - olg) / 6) : 0)}}>
                <svg width={200} height={120} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
                  <path d="M 4 22 L 4 116 L 196 116 L 196 30 L 96 30 L 82 12 L 14 12 Q 4 12 4 22 Z" fill="#FFC940" stroke={NAVY} strokeWidth={5} strokeLinejoin="round" />
                  <rect x={4} y={40} width={192} height={76} rx={6} fill="#FFD866" stroke={NAVY} strokeWidth={5} />
                </svg>
                <div style={{position: 'absolute', left: 0, top: 46, width: 200, textAlign: 'center', fontFamily: FONT}}>
                  <div style={{fontSize: 26, fontWeight: 800, color: NAVY, lineHeight: 1.1}}>Salaries</div>
                  <div style={{fontSize: 20, fontWeight: 600, color: '#6B5A2A', lineHeight: 1.15}}>зарплаты</div>
                </div>
              </div>
            )}
            <PB src={K('max')} x={1320} by={850} h={320} sc={bIn(10)} rot={osc(f, 2.4, 0.8, 1)} />
            {f >= gs + 14 && <Ic n="crown" x={crx} y={cry + osc(f, 1.4, 3)} s={80} sc={pop(f, gs + 14)} rot={f >= no && f < no + 18 ? Math.sin((f - no) / 2) * 12 : 0} />}
            {f >= olg && <Burst f={f} at={olg + 4} x={600} y={470} r={56} color={COL.yellow} />}
            {f >= no + 10 && <Ic n="shield" x={1320} y={470 + osc(f, 1.6, 3)} s={80} sc={pop(f, no + 10)} />}
            <Chip f={f} a={no + 14} x={1320} y={380} en="custodian" ru="хранит" dot={COL.blue} />
            <Chip f={f} a={olg} x={600} y={380} en="owner" ru="решает" dot={COL.coral} />
            {f >= olg + 4 && (
              <Svg op={fadeIn(f, olg + 4, 6)}>
                <path d={`M 684 640 L ${lerp(684, 852, prog(f, olg + 4, 12))} ${lerp(640, 585, prog(f, olg + 4, 12))}`} stroke={COL.coral} strokeWidth={6} strokeDasharray="14 10" strokeDashoffset={-f * 1.2} fill="none" strokeLinecap="round" />
              </Svg>
            )}
          </>
        )}
        <TC f={f} a={own} out={cus - 6} term="Data owner" def="Assigns the classification of the data and decides who may access it; answers for it." hl={['classification', 'who may access']} ru="хозяин данных: решает, насколько секретно и кому доступ" />
        <TC f={f} a={cus} out={gs - 6} term="Data custodian" def="Implements the classification and security controls by the owner's rules: technical control of the data." hl={['security controls']} ru="хранитель: хранит и защищает по правилам хозяина" />
        <TC f={f} a={gs} term="More data roles" size={26} lines={['Controller: why and how personal data is used · Processor: processes it for the controller', 'Steward: data serves business needs and the law · Data protection officer: oversees protection']} hl={['Controller', 'Processor', 'Steward', 'Data protection officer']} ru="кто решает, зачем данные; кто обрабатывает; кто следит за пользой и законом; кто отвечает за защиту" />
      </>
    );
  },
  bot: (f) => {
    const mom = C('b03.mom'), lst = C('b03.list'), own = C('b04.owner'), cus = C('b04.cust'), s01 = LS('s01'), no = C('b05.no'), olg = C('b05.olga');
    return B({
      pose: ps(f, [[0, 'explain'], [lst, 'point'], [lst + 40, 'explain'], [own, 'point'], [cus, 'point'], [s01, 'idle'], [no, 'explain'], [olg, 'point']]),
      emo: em(f, [[0, 'neutral'], [lst + 30, 'worried'], [own, 'neutral'], [olg, 'happy']]),
      gaze: gz(f, [[mom, [560, 640]], [lst, [1345, 420]], [lst + 30, [620, 700]], [own, [560, 480]], [cus, [1345, 620]], [s01, STU_EYE()], [no, [1320, 520]], [olg, [600, 560]]]),
    });
  },
  stu: (f) => {
    const lst = C('b03.list'), own = C('b04.owner'), gs = C('s01.guess'), no = C('b05.no'), olg = C('b05.olga');
    const stX = Math.min(lst + 60, own - 30);
    return S({
      pose: ps(f, [[0, 'idle'], [stX, 'thumb'], [own, 'idle'], [gs, 'hand'], [no, 'shrug'], [olg, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [lst + 28, 'surprised'], [stX, 'happy'], [own, 'neutral'], [gs, 'think'], [no, 'surprised'], [olg, 'happy']]),
      gaze: gz(f, [[0, [1100, 650]], [lst + 28, [620, 700]], [own, [1000, 640]], [gs, [1320, 600]], [no, BOT_EYE()], [olg, [600, 560]]]),
      jump: hop(f, stX, 14, 20),
    });
  },
};

/* =================================================================== 3 DUTIES: a safe with two keys */
const SAFE_H = 380;
const safeGeo = () => {
  const w = wOf(L('safe_two'), SAFE_H), left = 960 - w / 2, top = 850 - SAFE_H;
  return {w, left, top, kh: [[left + w * KH[0][0], top + SAFE_H * KH[0][1]], [left + w * KH[1][0], top + SAFE_H * KH[1][1]]] as P2[], hub: [left + w * KH[2][0], top + SAFE_H * KH[2][1]] as P2};
};
const KH: P2[] = [[0.193, 0.465], [0.729, 0.465], [0.455, 0.465]];
const duties: SceneDef = {
  id: 'duties',
  tint: ['#EEF7EE', '#D3EBD3'],
  Stage: ({f}) => {
    const sf = C('b06.safe'), ky = C('b06.keys'), al = C('b07.alone'), sod = C('b07.sod'), ask = C('s02.ask'), vac = C('b08.vac'), rot = C('b08.rot'), sw = C('b08.swap'), fd = C('b08.find');
    const g = safeGeo();
    const aOut = prog(f, ask - 8, 10);
    const sY = dropY(f, sf, 120, 12);
    const shk = shake(f, sf + 12, 12, 4);
    // keys: both in (ky..ky+14), turn (ky+14..ky+22); back at al; olga alone al+14; director alone a2
    const a2 = Math.min(al + 50, sod - 26);
    const handO: P2 = [705, 650], handD: P2 = [1222, 650];
    const keyPos = (who: 0 | 1): [number, number, number] => {
      const hand = who ? handD : handO, kh = g.kh[who];
      const inT = prog(f, ky, 14), back = prog(f, al, 12);
      let t = inT * (1 - back);
      const solo = who ? a2 : al + 14;
      t = Math.max(t, prog(f, solo, 12) * (1 - prog(f, solo + 30, 10)));
      const both = prog(f, sod, 12);
      t = Math.max(t, both);
      const [x, y] = arcPt(t, hand[0], hand[1], kh[0], kh[1], 60);
      const turn = 90 * Math.max(prog(f, ky + 14, 8) * (1 - back), prog(f, solo + 13, 8) * (1 - prog(f, solo + 30, 10)), prog(f, sod + 13, 8));
      return [x, y, turn];
    };
    const [ox, oy, ot] = keyPos(0), [dx, dy, dt] = keyPos(1);
    const open = prog(f, ky + 22, 10) * (1 - prog(f, al, 10));
    const handleRot = 200 * open + 360 * prog(f, sod + 22, 16) + (f >= al + 27 && f < al + 42 ? Math.sin((f - al) * 1.6) * 8 : 0) + (f >= a2 + 13 && f < a2 + 28 ? Math.sin((f - a2) * 1.6) * 8 : 0);
    const lockK = f >= al + 27 ? outF(f, sod, 8) : 0;
    const lockShake = shake(f, al + 27, 14, 8) + shake(f, a2 + 13, 14, 8);
    const khGlow = pulse(f, sod + 20, 2, 14);
    // part B
    const bIn = f >= ask + 4;
    const dsW = wOf(L('desk_drawer'), 260);
    const drawer: P2 = [900 + dsW * DRW[0] - dsW / 2, 850 - 260 + 260 * DRW[1]];
    const coinT = prog(f, ask + 14, 16);
    const peek = f >= ask + 32 && f < ask + 62 ? Math.sin(((f - ask - 32) / 30) * Math.PI) : 0;
    const swT = prog(f, rot + 8, 24);
    const olgX = lerp(540, 620, prog(f, sw, 24));
    const papT = (i: number) => prog(f, fd + 2 + i * 3, 26, eOut);
    return (
      <>
        {/* ---------------- part A */}
        <Grp op={1 - aOut}>
          {f >= sf && (
            <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${shk}px, ${sY}px)`, opacity: fadeIn(f, sf, 4)}}>
              <PB src={L('safe_two')} x={960} by={850} h={SAFE_H} />
              <Svg>
                <g transform={`translate(${g.hub[0]} ${g.hub[1]}) rotate(${handleRot})`}>
                  <circle r={58} fill="#C9D0DE" stroke={NAVY} strokeWidth={6} />
                  <circle r={44} fill="none" stroke="#8792AB" strokeWidth={6} />
                  {[0, 120, 240].map((r) => <rect key={r} x={-6} y={-50} width={12} height={50} rx={5} fill="#8792AB" stroke={NAVY} strokeWidth={3} transform={`rotate(${r})`} />)}
                  <circle r={15} fill={GOLD} stroke={NAVY} strokeWidth={4} />
                </g>
                {g.kh.map(([x, y], i) => khGlow > 0.02 && <circle key={i} cx={x} cy={y} r={30} fill="none" stroke={COL.green} strokeWidth={7} opacity={khGlow} />)}
              </Svg>
            </div>
          )}
          <Dust f={f} a={sf + 12} x={960} y={850} spread={190} />
          {f >= ky - 4 && (
            <>
              <PB src={K('olga')} x={630} by={850} h={320} sc={pop(f, ky - 4)} rot={osc(f, 2.2, 0.8)} />
              <PB src={K('director')} x={1290} by={850} h={330} sc={pop(f, ky)} rot={osc(f, 2.5, 0.8, 1)} />
              <Pic src={PO('l12_3')} x={ox} y={oy} h={70} rot={ot} sc={pop(f, ky - 2) * (1 - 0.25 * prog(f, ky, 14))} />
              <Pic src={PO('l14_7')} x={dx} y={dy} h={70} rot={dt} sc={pop(f, ky + 2) * (1 - 0.25 * prog(f, ky, 14))} />
              <Burst f={f} at={ky + 2} x={705} y={640} r={40} color={COL.yellow} />
            </>
          )}
          {f >= ky + 22 && f < al + 30 && (
            <Svg>
              {Array.from({length: 6}).map((_, i) => {
                const t = clamp01((f - ky - 22 - i * 2) / 30);
                if (t <= 0 || t >= 1) return null;
                const x = 960 + (i - 2.5) * 34 * t * 1.6;
                const y = g.top + 10 - Math.sin(t * Math.PI) * (70 + (i % 3) * 18);
                return <Coin key={i} x={x} y={y} r={17} rot={t * 360} op={t < 0.9 ? 1 : (1 - t) * 10} />;
              })}
            </Svg>
          )}
          {lockK > 0 && <div style={{position: 'absolute', left: lockShake, top: 0, width: 1920, height: 1080, filter: glowF(COL.red, 0.8)}}><Ic n="lock" x={960} y={410} s={70} sc={pop(f, al + 27)} op={lockK} /></div>}
          <Chip f={f} a={sod + 10} x={960} y={400} en="Two people" ru="двое" dot={COL.green} />
        </Grp>
        {/* ---------------- part B */}
        {bIn && (
          <>
            <div style={{position: 'absolute', left: 0, top: dropY(f, ask + 4, 110, 12), width: 1920, height: 1080, opacity: fadeIn(f, ask + 4, 4), filter: glowF(COL.red, pulse(f, fd, 2, 10))}}>
              <PB src={L('desk_drawer')} x={900} by={850} h={260} />
            </div>
            {coinT > 0 && coinT < 1 && <Svg><Coin x={lerp(1480, drawer[0], coinT)} y={drawer[1] - 70 * Math.sin(coinT * Math.PI) - 10} r={16} rot={coinT * 400} /></Svg>}
            {peek > 0 && <Svg><BadSheet x={drawer[0] - 26} y={drawer[1] - 26 * peek} rot={-10} sc={0.7} op={peek} /><BadSheet x={drawer[0] + 26} y={drawer[1] - 30 * peek} rot={8} sc={0.7} op={peek} /></Svg>}
            {f >= vac && (
              <>
                <PB src={L('suitcase')} x={1300} by={850} h={150} sc={pop(f, vac)} />
                <Svg op={fadeIn(f, vac + 6, 8)}>
                  <g transform={`translate(1450 ${lerp(800, 760, soft(f, vac + 6, 90))}) rotate(${f * 0.8})`}>
                    {Array.from({length: 8}).map((_, i) => <rect key={i} x={-3} y={-35} width={6} height={12} rx={3} fill={COL.yellow} stroke={NAVY} strokeWidth={2} transform={`rotate(${i * 45})`} />)}
                    <circle r={20} fill={COL.yellow} stroke={NAVY} strokeWidth={4} />
                  </g>
                </Svg>
              </>
            )}
            <Chip f={f} a={vac + 4} x={1300} y={640} en="Mandatory vacations" ru="обязательный отпуск" dot={COL.yellow} />
            {f >= rot && (
              <>
                <Svg op={fadeIn(f, rot, 6)}>
                  {[730, 1190].map((x, i) => (
                    <g key={i} transform={`translate(${x} 340) scale(${1.3 * pop(f, rot + i * 4)})`}>
                      <rect x={-60} y={4} width={120} height={14} rx={4} fill="#C9935A" stroke={NAVY} strokeWidth={4} />
                      <rect x={-50} y={18} width={10} height={22} fill="#8E5E30" stroke={NAVY} strokeWidth={3} />
                      <rect x={40} y={18} width={10} height={22} fill="#8E5E30" stroke={NAVY} strokeWidth={3} />
                      <rect x={-30} y={-26} width={40} height={28} rx={4} fill="#3B4766" stroke={NAVY} strokeWidth={3} />
                    </g>
                  ))}
                  <path d={qPath(770, 290, 960, 234, 1150, 290, prog(f, rot + 4, 12))} stroke={COL.purple} strokeWidth={6} fill="none" strokeDasharray="14 9" />
                  <path d={qPath(1150, 394, 960, 434, 770, 394, prog(f, rot + 4, 12))} stroke={COL.purple} strokeWidth={6} fill="none" strokeDasharray="14 9" />
                </Svg>
                {(() => {
                  const [ax, ay] = arcPt(swT, 770, 330, 1150, 330, 80);
                  const [bx, by] = arcPt(swT, 1150, 330, 770, 330, -50);
                  return (
                    <>
                      <Ic n="user" x={ax} y={ay} s={66} sc={pop(f, rot + 2)} />
                      <Ic n="insider" x={bx} y={by} s={66} sc={pop(f, rot + 6)} />
                    </>
                  );
                })()}
              </>
            )}
            <Chip f={f} a={rot + 10} x={960} y={486} en="Job rotation" ru="смена мест" dot={COL.purple} />
            {f >= sw - 2 && <PB src={K('olga')} x={olgX} by={850 + hop(f, fd + 4, 14, 20) + (f < sw + 24 ? -Math.abs(Math.sin((f - sw) / 4)) * 5 : 0)} h={300} op={fadeIn(f, sw - 2, 8)} />}
            {f >= fd && (
              <Svg>
                {Array.from({length: 5}).map((_, i) => {
                  const t = papT(i);
                  if (t <= 0) return null;
                  const tx = 780 + i * 62, ty = 512 + (i % 2) * 48;
                  return <BadSheet key={i} x={lerp(drawer[0], tx, t)} y={lerp(drawer[1], ty, t) + osc(f, 1.2, 5, i)} rot={(i - 2) * 9 + osc(f, 1, 6, i)} sc={0.55 + 0.35 * t} />;
                })}
              </Svg>
            )}
            <Burst f={f} at={fd} x={drawer[0]} y={drawer[1]} r={80} color={COL.red} />
          </>
        )}
        <TC f={f} a={sod} out={ask - 6} term="Separation of duties" def="A task is split between people so that one person alone cannot commit fraud." hl={['one person alone cannot commit fraud']} ru="разделение обязанностей: одному не открыть и не украсть" />
        <TC f={f} a={vac} term="Mandatory vacations · Job rotation" def="Someone else takes over the job for a while — and notices hidden fraud." hl={['takes over the job']} ru="обязательный отпуск и смена мест: коллега замечает обман" />
      </>
    );
  },
  bot: (f) => {
    const sf = C('b06.safe'), ky = C('b06.keys'), al = C('b07.alone'), sod = C('b07.sod'), s02 = LS('s02'), vac = C('b08.vac'), rot = C('b08.rot'), fd = C('b08.find');
    return B({
      pose: ps(f, [[0, 'explain'], [sf, 'point'], [ky, 'explain'], [al, 'think'], [sod, 'cheer'], [s02, 'idle'], [vac, 'point'], [rot, 'point'], [fd, 'explain']]),
      emo: em(f, [[0, 'neutral'], [al, 'think'], [sod, 'happy'], [s02, 'neutral'], [fd, 'surprised']]),
      gaze: gz(f, [[0, [960, 650]], [ky, [900, 640]], [al, [960, 520]], [sod, [960, 640]], [s02, STU_EYE()], [vac, [1300, 760]], [rot, [960, 340]], [fd, [900, 560]]]),
    });
  },
  stu: (f) => {
    const ky = C('b06.keys'), ask = C('s02.ask'), vac = C('b08.vac'), fd = C('b08.find');
    return S({
      pose: ps(f, [[0, 'idle'], [ask, 'hand'], [vac, 'think'], [fd, 'idle'], [fd + 30, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [ky + 22, 'surprised'], [ky + 60, 'neutral'], [ask, 'think'], [vac, 'neutral'], [fd, 'surprised'], [fd + 30, 'happy']]),
      gaze: gz(f, [[0, [960, 650]], [ask, BOT_EYE()], [vac, [1300, 760]], [fd, [900, 560]]]),
      jump: hop(f, fd + 2, 14, 18),
    });
  },
};
const DRW: P2 = [0.5, 0.635];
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

/* =================================================================== 4 STAFF: before, first day, last day */
const DOOR_H = 320;
const staff: SceneDef = {
  id: 'staff',
  tint: ['#F3F0FF', '#DDD6F7'],
  Stage: ({f}) => {
    const hi = C('b09.hire'), on = C('b09.on'), off = C('b09.off'), aha = C('s03.aha'), yes = C('b10.yes'), cl = C('b10.clean');
    const s1 = vis(f, hi, on - 10, 6), s2 = vis(f, on, cl - 10, 6), s3 = fadeIn(f, cl, 8);
    const mag = f >= hi + 6 ? prog(f, hi + 6, 50, lin) : 0;
    const magX = 780 + Math.sin(mag * Math.PI * 4) * 90, magY = 545 + Math.cos(mag * Math.PI * 4) * 40;
    const dw = wOf(L1('badge_door'), DOOR_H), dl = 1120 - dw / 2, dt = 850 - DOOR_H;
    const light: P2 = [dl + dw * 0.9, dt + DOOR_H * 0.46];
    const goT = prog(f, on + 8, 22), backT = prog(f, off + 2, 22);
    const tOut = (t: number): P2 => arcPt(t, 690, 585, 1060, 650, 120);
    const cardT = goT * (1 - backT);
    const lightCol = f >= off + 20 ? COL.red : f >= on + 26 ? COL.green : '#9AA6C2';
    const exK = vis(f, aha, yes + 16, 8);
    const exShake = f >= yes ? Math.sin((f - yes) / 2) * 6 * (1 - prog(f, yes, 14)) : 0;
    // station 3
    const peel = prog(f, cl + 16, 10), fly = prog(f, cl + 24, 26);
    const shW = wOf(L1('shredder'), 200);
    const slot: P2 = [1250, 850 - 200 + 14];
    const [nx, ny] = f < cl + 24 ? [884, 578] : arcPt(fly, 884, 578, slot[0], slot[1], 130);
    return (
      <>
        {/* station 1 */}
        <Grp op={s1}>
          <Ic n="folder" x={780} y={560 + osc(f, 2, 3)} s={300} sc={pop(f, hi)} />
          {f >= hi + 6 && <Ic n="search" x={magX} y={magY} s={190} sc={pop(f, hi + 6)} rot={-10} />}
          {f >= hi + 30 && <Pic src={PO('l02_2')} x={1140} y={400} h={125} sc={pop(f, hi + 30)} />}
          {f >= hi + 36 && <Ic n="coin" x={1140} y={555} s={125} sc={pop(f, hi + 36)} />}
          {f >= hi + 42 && <Pic src={PO('l02_3')} x={1140} y={705} h={110} sc={pop(f, hi + 42)} />}
          <Chip f={f} a={hi + 10} x={780} y={790} en="Background check" ru="проверка прошлого" dot={COL.purple} />
        </Grp>
        {/* station 2 */}
        <Grp op={s2}>
          <Svg op={fadeIn(f, on, 8)}>
            <rect x={500} y={470} width={240} height={180} rx={14} fill="#C9935A" stroke={NAVY} strokeWidth={5} />
            <rect x={512} y={482} width={216} height={156} rx={9} fill="none" stroke="#8E5E30" strokeWidth={3} />
            {[570, 680].map((x) => <path key={x} d={`M ${x} 520 L ${x} 536 Q ${x} 548 ${x + 10} 546`} stroke={NAVY} strokeWidth={5} fill="none" strokeLinecap="round" />)}
            <path d={qPath(700, 560, 880, 430, 1060, 650, prog(f, on + 2, 14))} stroke="#7D879E" strokeWidth={5} strokeDasharray="12 10" fill="none" />
          </Svg>
          <PB src={L1('badge_door')} x={1120} by={850} h={DOOR_H} sc={pop(f, on, 160, 14)} />
          <Svg>
            <circle cx={light[0]} cy={light[1]} r={9} fill={lightCol} stroke={NAVY} strokeWidth={3} style={{filter: glowF(lightCol, lightCol === '#9AA6C2' ? 0 : 0.7)}} />
          </Svg>
          {(() => {
            const pa = cardT > 0 && cardT < 1 ? tOut(cardT) : null;
            const homeOp = cardT <= 0.02 ? 1 : 0;
            const inside = goT >= 1 && backT <= 0;
            const p1: P2 = pa ?? [570, 585];
            const p2: P2 = pa ? [pa[0] + 70, pa[1] + 6] : [680, 585];
            return (
              <>
                {!inside && <Ic n="idcard" x={p1[0]} y={p1[1]} s={80} op={homeOp || (cardT < 0.92 ? 1 : (1 - cardT) * 12)} rot={pa ? -10 : osc(f, 1.4, 4)} />}
                {!inside && <Pic src={PO('l12_3')} x={p2[0]} y={p2[1]} h={64} op={homeOp || (cardT < 0.92 ? 1 : (1 - cardT) * 12)} rot={pa ? 20 : osc(f, 1.4, 4, 1)} />}
              </>
            );
          })()}
          <Burst f={f} at={off + 24} x={625} y={585} r={60} color={COL.green} />
          <Chip f={f} a={on + 6} out={off} x={620} y={720} en="Onboarding" ru="выдали" dot={COL.green} />
          <Chip f={f} a={off + 4} x={620} y={720} en="Offboarding" ru="забрали" dot={COL.red} />
          {exK > 0 && (
            <>
              <PB src={L1('ex_tenant')} x={1430 + exShake} by={850} h={300} op={exK} sc={f < yes ? pop(f, aha) : 1} />
              <Svg op={exK}>
                <circle cx={1430 - wOf(L1('ex_tenant'), 300) / 2 + wOf(L1('ex_tenant'), 300) * 0.8 + exShake} cy={850 - 300 + 300 * 0.1} r={50 + 4 * Math.sin(f / 4)} fill="none" stroke={COL.red} strokeWidth={6} />
                <path d={`M ${1318} 700 L ${1268} 700`} stroke={COL.red} strokeWidth={5} strokeDasharray="10 8" opacity={0.5 + 0.5 * Math.sin(f / 3)} />
              </Svg>
            </>
          )}
        </Grp>
        {/* station 3 */}
        <Grp op={s3}>
          {f >= cl && (
            <>
              <PB src={L('desk_drawer')} x={820} by={850} h={240} sc={pop(f, cl, 170, 13)} />
              <Mon x={820} y={612} w={200} h={150} sc={pop(f, cl + 4)} scr="#CFE3FF" />
              <PB src={L1('shredder')} x={1250} by={850 + shake(f, cl + 50, 30, 3)} h={200} sc={pop(f, cl + 6)} />
              <Svg>
                {f >= cl + 50 && Array.from({length: 6}).map((_, i) => {
                  const t = clamp01((f - cl - 50 - i * 3) / 20);
                  if (t <= 0 || t >= 1) return null;
                  return <rect key={i} x={1196 + i * 18} y={700 + t * 110} width={8} height={30} rx={3} fill="#FFE08A" stroke={NAVY} strokeWidth={2} opacity={1 - t * 0.3} />;
                })}
              </Svg>
              {fly < 1 && (
                <div style={{position: 'absolute', left: nx - 55, top: ny - 40, width: 110, height: 80, background: '#FFE27A', border: `3px solid ${NAVY}`, borderRadius: 6, boxSizing: 'border-box', transform: `rotate(${-6 + 30 * peel + 200 * fly}deg) scale(${pop(f, cl + 8) * (1 - 0.6 * fly)})`, fontFamily: FONT, fontWeight: 900, fontSize: 28, color: NAVY, textAlign: 'center', lineHeight: '74px', boxShadow: '0 4px 0 rgba(33,41,63,0.15)'}}>1234</div>
              )}
              <Chip f={f} a={cl + 12} x={1400} y={585} en="Clean desk" ru="чистый стол" dot={COL.teal} />
            </>
          )}
        </Grp>
        <TC f={f} a={hi} out={on - 6} term="Background check" def="Screening before hiring: past employment, credit history, criminal history." hl={['past employment, credit history, criminal history']} ru="проверка прошлого до найма" />
        <TC f={f} a={on} out={cl - 6} term="Onboarding · Offboarding" def="Give badge and accounts on the first day; take everything back on the last day." hl={[['first day', on + 10], ['last day', off]]} ru="пришёл — выдали, ушёл — забрали" />
        <TC f={f} a={cl} term="Clean desk" def="Nothing secret is left on the desk: no passwords, no papers." hl={['Nothing secret']} ru="чистый стол: ни паролей, ни секретных бумаг" />
      </>
    );
  },
  bot: (f) => {
    const hi = C('b09.hire'), on = C('b09.on'), off = C('b09.off'), s03 = LS('s03'), yes = C('b10.yes'), cl = C('b10.clean');
    return B({
      pose: ps(f, [[0, 'explain'], [hi, 'point'], [on, 'explain'], [off, 'point'], [s03, 'idle'], [yes, 'explain'], [cl, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [yes, 'worried'], [cl, 'happy']]),
      gaze: gz(f, [[0, [800, 560]], [on, [1120, 680]], [off, [620, 580]], [s03, STU_EYE()], [yes, [1430, 650]], [cl, [1250, 750]]]),
    });
  },
  stu: (f) => {
    const hi = C('b09.hire'), on = C('b09.on'), aha = C('s03.aha'), cl = C('b10.clean');
    return S({
      pose: ps(f, [[0, 'think'], [on, 'idle'], [aha, 'hand'], [cl, 'thumb']]),
      emo: em(f, [[0, 'think'], [on, 'neutral'], [aha, 'surprised'], [cl, 'happy']]),
      gaze: gz(f, [[hi, [800, 560]], [on, [1120, 680]], [aha, [1430, 650]], [cl, [1000, 600]]]),
      jump: hop(f, aha, 14, 24),
    });
  },
};

/* =================================================================== 5 BOOKS: catalogue, photo, video, staircase */
const books: SceneDef = {
  id: 'books',
  tint: ['#FDF6E3', '#F2E3B8'],
  Stage: ({f}) => {
    const iso = C('b11.iso'), soa = C('b11.soa'), soc = C('b12.soc'), t1 = C('b12.t1'), t2 = C('b12.t2'), cm = C('b13.cmmc');
    const pA = vis(f, iso, soc - 10, 6), pB = vis(f, soc, cm - 10, 6), pC = fadeIn(f, cm, 8);
    const catY = dropY(f, iso + 8, 90, 12);
    const rows = [0, 1, 2, 3, 4].map((i) => ({k: soft(f, soa + 6 + i * 5, 140), tick: i < 3 ? pop(f, soa + 34 + i * 7) : 0, dash: i >= 3 ? prog(f, soa + 34 + i * 7, 8) : 0}));
    const flash = f >= t1 && f < t1 + 6 ? 1 - (f - t1) / 6 : 0;
    const dev = prog(f, t1 + 4, 20);
    const rec = f >= t2 && Math.floor((f - t2) / 12) % 2 === 0;
    const stepK = (i: number) => soft(f, cm + i * 6, 150);
    const hopIdx = Math.min(4, Math.max(0, Math.floor((f - cm - 32) / 10)));
    const hopT = f >= cm + 32 ? clamp01(((f - cm - 32) % 10) / 10) : 0;
    const stepTop = (i: number) => 800 - 56 * i, stepX = (i: number) => 635 + 150 * i;
    let fx = stepX(0), fy = stepTop(0);
    if (f >= cm + 32) {
      const i = hopIdx, done = f >= cm + 32 + 40;
      if (done) { fx = stepX(4); fy = stepTop(4); } else { [fx, fy] = arcPt(hopT, stepX(i), stepTop(i), stepX(i + 1), stepTop(i + 1), 40); }
    }
    return (
      <>
        {/* part A: catalogue -> our list */}
        <Grp op={pA}>
          {f >= iso && <PB src={PO('l12_6')} x={600} by={850} h={170} sc={pop(f, iso)} />}
          {f >= iso + 8 && <PB src={PO('l14_4')} x={600} by={686 + catY} h={200} op={fadeIn(f, iso + 8, 4)} rot={osc(f, 2, 1)} />}
          <Chip f={f} a={iso + 30} x={600} y={420} en="Also: NIST · CIS controls" ru="и другие наборы мер" dot={COL.blue} size={26} />
          {f >= soa && <Clipboard x={1160} y={600} w={300} h={360} sc={pop(f, soa)} rows={rows.map((r) => ({en: '', k: r.k, tick: r.tick, dash: r.dash}))} rowH={58} />}
          {f >= soa && (
            <Svg>
              {[0, 1, 2, 3].map((i) => {
                const t = prog(f, soa + 8 + i * 6, 18);
                if (t <= 0 || t >= 1) return null;
                const [x, y] = arcPt(t, 740, 560, 1060, 520, 90);
                return <g key={i} transform={`translate(${x} ${y}) rotate(${t * 40 - 20})`}><rect x={-30} y={-40} width={60} height={80} rx={5} fill="#fff" stroke={NAVY} strokeWidth={3.5} /><rect x={-20} y={-24} width={40} height={6} rx={3} fill="#C2CCDC" /><rect x={-20} y={-10} width={30} height={6} rx={3} fill="#C2CCDC" /></g>;
              })}
            </Svg>
          )}
          {f >= soa && [0, 1, 2, 3, 4].map((i) => (rows[i].k > 0.05 ? <div key={i} style={{position: 'absolute', left: 1078, top: 452 + 58 * i + 13 + 12, width: 170 * rows[i].k, height: 10, borderRadius: 5, background: i < 3 ? '#C2CCDC' : '#E4E8F0'}} /> : null))}
          <Chip f={f} a={soa + 6} x={1160} y={365} en="SOA · Statement of Applicability" ru="наш список мер" dot={COL.green} size={26} />
        </Grp>
        {/* part B: SOC report, photo vs video */}
        <Grp op={pB}>
          {f >= soc && (
            <div style={{position: 'absolute', left: 860, top: 270 + dropY(f, soc, 50, 10), width: 200, height: 120, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 10, boxSizing: 'border-box', fontFamily: FONT, textAlign: 'center', boxShadow: '0 6px 0 rgba(33,41,63,0.12)', opacity: fadeIn(f, soc, 5)}}>
              <div style={{fontSize: 26, fontWeight: 800, color: NAVY, marginTop: 14, lineHeight: 1.1}}>SOC report</div>
              <div style={{fontSize: 20, fontWeight: 600, color: GR}}>отчёт аудитора</div>
              {f >= soc + 14 && <div style={{position: 'absolute', right: -16, bottom: -16, width: 50, height: 50, borderRadius: 25, background: COL.red, border: `4px solid ${NAVY}`, boxSizing: 'border-box', transform: `scale(${1.6 - 0.6 * pop(f, soc + 14, 260, 12)}) rotate(-12deg)`, color: '#fff', fontWeight: 900, fontSize: 24, lineHeight: '42px'}}>✓</div>}
            </div>
          )}
          {f >= t1 && (
            <div style={{position: 'absolute', left: 560, top: 420, width: 280, height: 320, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 10, boxSizing: 'border-box', transform: `scale(${pop(f, t1)}) rotate(-3deg)`, boxShadow: '0 8px 0 rgba(33,41,63,0.12)'}}>
              <div style={{position: 'absolute', left: 18, top: 18, width: 236, height: 220, background: '#DDE9F7', border: `3px solid ${NAVY}`, overflow: 'hidden'}}>
                <div style={{position: 'absolute', inset: 0, filter: `saturate(${dev}) brightness(${1 + 0.8 * (1 - dev)})`}}>
                  <Img src={staticFile(L('safe_two') + '.png')} style={{position: 'absolute', left: 118 - wOf(L('safe_two'), 150) / 2, top: 50, width: wOf(L('safe_two'), 150), height: 150}} />
                </div>
                {dev > 0.6 && <svg width={236} height={220} style={{position: 'absolute', left: 0, top: 0}}><Tick x={196} y={40} k={pop(f, t1 + 22)} s={1.3} /></svg>}
              </div>
              <div style={{position: 'absolute', left: 0, right: 0, bottom: 22, textAlign: 'center', fontFamily: FONT, fontSize: 26, fontWeight: 800, color: NAVY}}>1 day</div>
            </div>
          )}
          {flash > 0 && <div style={{position: 'absolute', left: 540, top: 400, width: 320, height: 360, background: '#fff', borderRadius: 20, opacity: flash, filter: 'blur(6px)'}} />}
          <Chip f={f} a={t1 + 8} x={700} y={790} en="Type I · one day" ru="один день" dot={COL.blue} />
          {f >= t2 && (
            <>
              <PB src={L('video_cam')} x={1050} by={850} h={300} sc={pop(f, t2)} />
              <Svg>
                {rec && <circle cx={1050 + wOf(L('video_cam'), 300) * 0.12} cy={850 - 300 * 0.62} r={10} fill={COL.red} stroke={NAVY} strokeWidth={3} />}
                <g opacity={fadeIn(f, t2 + 6, 8)}>
                  <rect x={1195} y={415} width={330} height={110} rx={8} fill="#2C3550" stroke={NAVY} strokeWidth={4} />
                  <clipPath id="filmclip"><rect x={1199} y={419} width={322} height={102} /></clipPath>
                  <g clipPath="url(#filmclip)">
                    {Array.from({length: 8}).map((_, i) => {
                      const x = 1205 + ((i * 64 - (f - t2) * 1.6) % 512 + 512) % 512 - 64;
                      return (
                        <g key={i} transform={`translate(${x} 470)`}>
                          <rect x={-26} y={-32} width={52} height={64} rx={4} fill="#DDE9F7" stroke="#11182B" strokeWidth={2} />
                          <rect x={-12} y={-18} width={24} height={30} rx={3} fill="#9AA6C2" stroke={NAVY} strokeWidth={2} />
                          <circle cx={13} cy={-20} r={7} fill={COL.green} />
                        </g>
                      );
                    })}
                  </g>
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => <rect key={i} x={1203 + i * 32} y={420} width={12} height={8} rx={2} fill="#fff" opacity={0.8} />)}
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => <rect key={'b' + i} x={1203 + i * 32} y={512} width={12} height={8} rx={2} fill="#fff" opacity={0.8} />)}
                </g>
                {[0, 1, 2, 3, 4, 5].map((i) => <CalP key={i} x={1235 + i * 54} y={560} w={42} h={46} n={String(i + 1)} size={26} sc={pop(f, t2 + 14 + i * 10)} op={f >= t2 + 14 + i * 10 ? 1 : 0} />)}
              </Svg>
            </>
          )}
          <Chip f={f} a={t2 + 8} x={1385} y={640} en="Type II · 6+ months" ru="полгода и дольше" dot={COL.red} />
        </Grp>
        {/* part C: CMMC staircase */}
        <Grp op={pC}>
          <Svg>
            {[0, 1, 2, 3, 4].map((i) => {
              const k = stepK(i);
              if (k <= 0.01) return null;
              const x0 = 560 + 150 * i, top = stepTop(i);
              const hgt = (850 - top) * k;
              return (
                <g key={i}>
                  <rect x={x0} y={850 - hgt} width={150} height={hgt} fill={['#9FD3F5', '#8FC7EE', '#7FBBE6', '#6FAFDE', '#5FA3D6'][i]} stroke={NAVY} strokeWidth={4} />
                  <rect x={x0} y={850 - hgt} width={150} height={12} fill="#fff" opacity={0.45} />
                  {k > 0.6 && <text x={x0 + 75} y={850 - hgt + 46} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={NAVY}>{i + 1}</text>}
                </g>
              );
            })}
          </Svg>
          {f >= cm + 26 && <PB src={PO('l15_1')} x={fx} by={fy} h={110} sc={pop(f, cm + 26)} />}
          {f >= cm + 74 && <Ic n="shield" x={1400} y={520 + osc(f, 1.6, 3)} s={90} sc={pop(f, cm + 74)} />}
          <Burst f={f} at={cm + 74} x={1235} y={540} r={70} color={COL.yellow} />
          <Chip f={f} a={cm + 10} x={550} y={670} en="CMMC · 5 levels" ru="5 уровней" dot={COL.yellow} />
        </Grp>
        <TC f={f} a={iso} out={soa - 6} term="ISO 27000" def="A universal framework of security controls for every type of organization." hl={['universal framework']} ru="мировой каталог мер защиты" />
        <TC f={f} a={soa} out={soc - 6} term="SOA · Statement of Applicability" def="The organization chooses the controls that apply to it." hl={['chooses the controls']} ru="свой список мер из каталога" />
        <TC f={f} a={soc} out={cm - 6} term="SOC report" def="An auditor confirms the controls: Type I at a point in time, Type II over at least six months." hl={[['Type I', t1], ['Type II', t2]]} ru="отчёт аудитора: один день или полгода" />
        <TC f={f} a={cm} term="CMMC" def="Certification for suppliers of the US Department of Defense: five levels, from basic cyber hygiene to defence against APTs." hl={['US Department of Defense']} ru="пять уровней защиты для поставщиков армии США" />
      </>
    );
  },
  bot: (f) => {
    const iso = C('b11.iso'), soa = C('b11.soa'), t1 = C('b12.t1'), t2 = C('b12.t2'), cm = C('b13.cmmc');
    return B({
      pose: ps(f, [[0, 'explain'], [iso, 'point'], [soa, 'explain'], [t1, 'point'], [t2, 'point'], [cm, 'explain'], [cm + 70, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [cm + 70, 'happy']]),
      gaze: gz(f, [[0, [600, 650]], [soa, [1160, 600]], [t1, [700, 580]], [t2, [1060, 680]], [cm, [900, 700]], [cm + 60, [1235, 540]]]),
    });
  },
  stu: (f) => {
    const soa = C('b11.soa'), t1 = C('b12.t1'), t2 = C('b12.t2'), cm = C('b13.cmmc');
    return S({
      pose: ps(f, [[0, 'think'], [soa, 'idle'], [t2, 'think'], [cm + 60, 'thumb']]),
      emo: em(f, [[0, 'think'], [soa, 'neutral'], [t1, 'surprised'], [t1 + 30, 'neutral'], [t2, 'think'], [cm + 60, 'happy']]),
      gaze: gz(f, [[0, [600, 650]], [soa, [900, 520]], [t1, [700, 580]], [t2, [1250, 500]], [cm, [1100, 650]]]),
    });
  },
};

/* =================================================================== 6 RISK: a jar of sand */
const JAR_H = 400;
const JAR = {x0: 950, x1: 1250, y0: 540, y1: 822};
const risk: SceneDef = {
  id: 'risk',
  tint: ['#FFF0F0', '#F7D5D5'],
  Stage: ({f}) => {
    const q = C('b14.q'), no = C('b14.no'), rk = C('b14.risk'), imp = C('b14.impact'), ln = C('b15.line'), fr = C('b16.frame'), as = C('b16.assess'), rs = C('b16.respond');
    const spots: P2[] = [[500, 650], [610, 640], [560, 720], [480, 790], [630, 790], [560, 615]];
    const coinTo = [0, 2, 4];
    const level = f < rk ? JAR.y1 : f < rs + 10 ? lerp(JAR.y1, 590, prog(f, rk + 6, 90, lin)) : lerp(590, 720, prog(f, rs + 10, 40)) + osc(f, 1.4, 2);
    const pour = f >= rk + 6;
    const fShake = shake(f, imp, 16, 6);
    const crack = prog(f, imp + 2, 12);
    const frameY = dropY(f, fr, 60, 10);
    const magT = prog(f, fr + 6, 44, lin);
    const marker = f >= as + 8 ? lerp(805, 592, prog(f, as + 10, 24)) : 805;
    const tapOpen = prog(f, rs + 6, 8);
    const above = f >= ln ? 0.55 + 0.45 * Math.sin((f - ln) / 5) : 0;
    const green = f >= rs + 50 ? 0.5 + 0.5 * Math.sin((f - rs) / 6) : 0;
    const blink = f >= fr && f < fr + 50 ? (Math.floor((f - fr) / 5) % 2 === 0 ? 1 : 0.3) : 1;
    const bucket = prog(f, rs + 12, 60);
    return (
      <>
        {/* factory with red spots */}
        {f >= q && (
          <div style={{position: 'absolute', left: fShake, top: 0, width: 1920, height: 1080}}>
            <PB src={K('factory')} x={560} by={850} h={250} sc={pop(f, q, 160, 13)} />
            <Svg>
              {crack > 0 && <path d={qPath(600, 700, 588, 735, 606, 770, crack)} stroke={NAVY} strokeWidth={6} fill="none" strokeLinecap="round" />}
              {spots.map(([x, y], i) => {
                const a = q + 8 + i * 4;
                if (f < a) return null;
                const ci = coinTo.indexOf(i);
                const covered = ci >= 0 && f >= no + 10 + ci * 6 + 24;
                const k = pop(f, a, 220, 12);
                const pl = covered ? 0 : 0.6 + 0.4 * Math.sin((f - a) / 4);
                return (
                  <g key={i} transform={`translate(${x} ${y}) scale(${k})`} opacity={covered ? 0 : blink}>
                    <path d="M 0 -20 L 19 14 L -19 14 Z" fill={COL.red} stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" style={{filter: glowF(COL.red, pl * 0.6)}} />
                    <rect x={-2.5} y={-8} width={5} height={12} rx={2} fill="#fff" />
                    <circle cx={0} cy={8} r={2.6} fill="#fff" />
                  </g>
                );
              })}
              {coinTo.map((si, ci) => {
                const a = no + 6 + ci * 6;
                if (f < a || f >= no + 10 + ci * 6 + 24) return null;
                const t = prog(f, a + 6, 22, eOut);
                const [x, y] = arcPt(t, 1000 + ci * 14, 640, spots[si][0], spots[si][1], 150);
                return <Coin key={ci} x={x} y={y} r={20 * pop(f, a)} rot={t * 360} />;
              })}
            </Svg>
            {coinTo.map((si, ci) => <Burst key={ci} f={f} at={no + 34 + ci * 6} x={spots[si][0]} y={spots[si][1]} r={34} color={COL.green} />)}
          </div>
        )}
        {f >= no - 6 && f < rk && <PB src={L('money_bag')} x={1010} by={850} h={290} op={vis(f, no - 6, rk - 12, 8)} sc={pop(f, no - 6, 170, 12)} rot={osc(f, 1.4, 1.2)} />}
        {f >= fr && (
          <Svg op={fadeIn(f, fr, 5)}>
            <rect x={440} y={560 + frameY} width={240} height={290} rx={18} fill="none" stroke={NAVY} strokeWidth={20} />
            <rect x={440} y={560 + frameY} width={240} height={290} rx={18} fill="none" stroke={GOLD} strokeWidth={13} />
          </Svg>
        )}
        {f >= fr + 6 && f < fr + 56 && <Ic n="search" x={560 + Math.cos(magT * Math.PI * 4) * 55} y={700 + Math.sin(magT * Math.PI * 4) * 60} s={80} sc={pop(f, fr + 6)} rot={-10} />}
        {/* the jar */}
        {f >= rk && (
          <>
            <Svg>
              <defs>
                <clipPath id="jarIn"><rect x={JAR.x0} y={JAR.y0} width={JAR.x1 - JAR.x0} height={JAR.y1 - JAR.y0} rx={44} /></clipPath>
              </defs>
              <g clipPath="url(#jarIn)">
                <path d={wavePath(JAR.x0 - 10, JAR.x1 + 10, level, 4, f / 10, 90, JAR.y1 + 10)} fill="#F2C46D" />
                {level < 660 && <rect x={JAR.x0} y={level + 4} width={JAR.x1 - JAR.x0} height={660 - level - 4} fill={COL.red} opacity={0.45 * above} />}
                {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <circle key={i} cx={JAR.x0 + 20 + ((i * 37) % 260)} cy={Math.max(level + 14, 600) + ((i * 53) % 200)} r={3} fill="#D9A24A" />)}
              </g>
            </Svg>
            <PB src={L('jar')} x={1100} by={850} h={JAR_H} sc={pop(f, rk, 170, 10)} filter={glowF(COL.green, green * 0.7)} />
            {f >= rk + 4 && (
              <Svg op={fadeIn(f, rk + 4, 6)}>
                <path d="M 1030 357 L 1170 357 L 1112 430 L 1112 452 L 1088 452 L 1088 430 Z" fill="#B9C2D3" stroke={NAVY} strokeWidth={5} strokeLinejoin="round" />
                <path d="M 1046 366 L 1154 366" stroke="#fff" strokeWidth={4} opacity={0.7} />
                {pour && Array.from({length: 10}).map((_, i) => {
                  const k = ((f * (f >= rs + 10 ? 0.5 : 1)) / 14 + i / 10) % 1;
                  const y = lerp(455, level, k);
                  return <circle key={i} cx={1100 + Math.sin(i * 2.1) * 4} cy={y} r={f >= rs + 10 ? 3 : 5} fill="#E3AE4E" stroke={NAVY} strokeWidth={1.5} />;
                })}
              </Svg>
            )}
          </>
        )}
        {f >= ln && (
          <Svg>
            <line x1={930} y1={660} x2={lerp(930, 1270, prog(f, ln, 12))} y2={660} stroke={COL.red} strokeWidth={6} strokeDasharray="16 10" />
            {f >= ln + 8 && <path d={`M 1352 552 L 1272 652`} stroke={COL.red} strokeWidth={4} strokeDasharray="8 7" opacity={fadeIn(f, ln + 8, 6)} />}
          </Svg>
        )}
        <Chip f={f} a={ln + 8} x={1415} y={520} en="Acceptable level" ru="приемлемый уровень" dot={COL.red} />
        {f >= as && (
          <>
            <Pic src={PO('l15_5')} x={872} y={660} w={300} rot={-90} sc={pop(f, as)} />
            <Svg op={fadeIn(f, as + 6, 6)}>
              <path d={`M 916 ${marker} L 940 ${marker - 12} L 940 ${marker + 12} Z`} fill={COL.red} stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
            </Svg>
          </>
        )}
        {f >= rs && (
          <>
            <Svg>
              <rect x={1272} y={778} width={34} height={18} rx={5} fill="#B9C2D3" stroke={NAVY} strokeWidth={4} />
              <g transform={`translate(1290 774) rotate(${-70 * tapOpen})`}><rect x={-4} y={-22} width={8} height={22} rx={3} fill={COL.red} stroke={NAVY} strokeWidth={3} /></g>
              <path d="M 1288 852 L 1292 794 L 1356 794 L 1352 852 Z" fill="#9FB4CC" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" transform="translate(0 -2)" />
              <rect x={1292} y={848 - 50 * bucket} width={58} height={50 * bucket} fill="#F2C46D" opacity={0.9} />
              {tapOpen > 0.5 && Array.from({length: 5}).map((_, i) => {
                const k = ((f / 9) + i / 5) % 1;
                return <circle key={i} cx={1304} cy={lerp(798, 840, k)} r={4} fill="#E3AE4E" stroke={NAVY} strokeWidth={1.5} />;
              })}
            </Svg>
            <PB src={K('max')} x={1460} by={850} h={260} sc={pop(f, rs)} rot={osc(f, 1.2, 1.5)} />
          </>
        )}
        <StepsRow f={f} at={[fr, as, rs]} labels={[['Frame', 'найти угрозы'], ['Assess', 'оценить'], ['Respond', 'ответить']]} y={285} xs={[560, 960, 1360]} w={320} />
        <TC f={f} a={rk} out={imp - 6} term="Risk" def="The probability of loss due to a threat or an event." hl={['probability of loss']} ru="вероятность потерь из-за угрозы" />
        <TC f={f} a={imp} out={ln - 6} term="Risk impact" def="The damage done by the event: lost assets or stopped services." hl={['damage']} ru="сам ущерб" />
        <TC f={f} a={ln} term="Risk management" def="Reduce risk to an acceptable level and keep it there: frame → assess → respond." hl={['acceptable level']} ru="держать риск ниже черты: найти, оценить, ответить" />
      </>
    );
  },
  bot: (f) => {
    const q = C('b14.q'), no = C('b14.no'), rk = C('b14.risk'), ln = C('b15.line'), fr = C('b16.frame'), as = C('b16.assess'), rs = C('b16.respond');
    return B({
      pose: ps(f, [[0, 'explain'], [q, 'point'], [no, 'think'], [rk, 'point'], [ln, 'explain'], [fr, 'point'], [as, 'point'], [rs, 'point'], [rs + 50, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [no, 'worried'], [rk, 'neutral'], [rs + 50, 'happy']]),
      gaze: gz(f, [[0, [560, 700]], [rk, [1100, 650]], [ln, [1100, 660]], [fr, [560, 300]], [fr + 20, [560, 700]], [as, [960, 300]], [as + 20, [872, 620]], [rs, [1360, 300]], [rs + 20, [1300, 800]]]),
    });
  },
  stu: (f) => {
    const q = C('b14.q'), rk = C('b14.risk'), rs = C('b16.respond');
    return S({
      pose: ps(f, [[0, 'think'], [q + 20, 'idle'], [rs + 44, 'thumb']]),
      emo: em(f, [[0, 'think'], [q + 20, 'worried'], [rk, 'neutral'], [rk + 50, 'surprised'], [rs + 44, 'happy']]),
      gaze: gz(f, [[0, [560, 700]], [rk, [1100, 650]], [rs, [1300, 800]], [rs + 40, [1100, 700]]]),
      jump: hop(f, rs + 44, 14, 20),
    });
  },
};
/** a row of step chips at fixed centres; chip i pops at at[i], the newest is yellow; extra = optional third line */
function StepsRow({f, at: ats, labels, y, xs, w, extra, extraAt}: {f: number; at: number[]; labels: [string, string][]; y: number; xs: number[]; w: number; extra?: string[]; extraAt?: number}) {
  let k = -1;
  ats.forEach((a, i) => { if (f >= a) k = i; });
  return <>{labels.map(([en, ru], i) => {
    if (f < ats[i]) return null;
    const p = pop(f, ats[i], 190, 13);
    const ex = extra && extraAt !== undefined && f >= extraAt + i * 6 ? soft(f, extraAt + i * 6, 140) : 0;
    return (
      <div key={i} style={{position: 'absolute', left: xs[i], top: y, width: w, transform: `translate(-50%,-50%) scale(${p})`, fontFamily: FONT}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 10, background: i === k ? COL.yellow : '#fff', border: `3px solid ${NAVY}`, borderRadius: 16, padding: '5px 12px 6px 8px', boxShadow: '0 5px 0 rgba(33,41,63,0.10)'}}>
          <div style={{width: 36, height: 36, borderRadius: 18, background: NAVY, color: '#fff', fontWeight: 900, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}>{i + 1}</div>
          <div style={{whiteSpace: 'nowrap'}}>
            <div style={{fontSize: 27, fontWeight: 800, color: NAVY, lineHeight: 1.08}}>{en}</div>
            <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.12}}>{ru}</div>
            {ex > 0 && extra && <div style={{fontSize: 26, fontWeight: 700, color: COL.purple, lineHeight: 1.12, opacity: ex, height: 30 * ex, overflow: 'hidden'}}>{extra[i]}</div>}
          </div>
        </div>
      </div>
    );
  })}</>;
}

/* =================================================================== 7 SOURCES: four kinds of trouble */
const sources: SceneDef = {
  id: 'sources',
  tint: ['#EEF4FF', '#D6E2FA'],
  Stage: ({f}) => {
    const q = C('b17.q'), adv = C('b17.adv'), acc = C('b17.acc'), str = C('b17.str'), env = C('b17.env');
    const hits = [adv + 16, acc + 18, str + 14, env + 16];
    const fsh = hits.reduce((s, a) => s + shake(f, a + 10, 14, 4), 0);
    const glowAll = pulse(f, env + 34, 1, 18);
    const frame = (cx: number, cy: number, a: number, en: string, ru: string, art: React.ReactNode, i: number) => {
      if (f < a) return null;
      const p = pop(f, a, 180, 13);
      return (
        <div key={i} style={{position: 'absolute', left: cx - 150, top: cy - 105, width: 300, height: 210, transform: `scale(${p})`, filter: glowF(COL.yellow, glowAll)}}>
          <div style={{position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.85)', border: `4px solid ${NAVY}`, borderRadius: 20, boxShadow: '0 6px 0 rgba(33,41,63,0.10)', overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${-(cx - 150)}px, ${-(cy - 105)}px)`}}>{art}</div>
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 62, background: '#fff', borderTop: `3px solid ${NAVY}`, textAlign: 'center', fontFamily: FONT}}>
              <div style={{fontSize: 26, fontWeight: 800, color: NAVY, lineHeight: 1.1, marginTop: 5}}>{en}</div>
              <div style={{fontSize: 20, fontWeight: 600, color: GR, lineHeight: 1.1}}>{ru}</div>
            </div>
          </div>
        </div>
      );
    };
    const hookT = prog(f, adv + 6, 12);
    const tip = prog(f, acc + 6, 10);
    const smoke = f >= str ? (f - str) / 30 : 0;
    const wave = prog(f, env + 4, 24);
    return (
      <>
        <div style={{position: 'absolute', left: fsh, top: 0, width: 1920, height: 1080}}>
          {f >= q && <PB src={K('factory')} x={960} by={850} h={260} sc={pop(f, q, 160, 13)} />}
        </div>
        <BigText f={f} at={q + 6} x={960} y={520} text="?" size={80} color={COL.coral} out={adv} rot={osc(f, 0.8, 8)} />
        {frame(560, 360, adv, 'Adversarial', 'враг', (
          <>
            <PB src={K('hacker')} x={520} by={395} h={130} rot={-6 * hookT} />
            <Ic n="hook" x={lerp(566, 640, hookT)} y={lerp(330, 300, hookT) + 10 * Math.sin(hookT * Math.PI)} s={50} rot={hookT * 90} />
          </>
        ), 0)}
        {frame(1360, 360, acc, 'Accidental', 'ошибка без умысла', (
          <>
            <PB src={K('olga')} x={1280} by={395} h={130} />
            <Ic n={tip > 0.8 ? 'laptopRed' : 'laptop'} x={1420} y={364} s={76} />
            <Ic n="cup" x={lerp(1330, 1398, tip)} y={lerp(330, 316, tip)} s={46} rot={-110 * tip} />
            {tip > 0.6 && (
              <Svg>
                {[0, 1, 2, 3].map((i) => <circle key={i} cx={1404 + i * 10} cy={334 + ((f - acc) % 12) * 2 + i * 4} r={4} fill="#8B5A2B" opacity={0.8} />)}
              </Svg>
            )}
          </>
        ), 1)}
        {frame(560, 690, str, 'Structural', 'поломка техники', (
          <>
            <Ic n="hdd" x={560 + shake(f, str + 4, 30, 3)} y={650} s={100} />
            <Svg>
              {[0, 1, 2].map((i) => {
                const k = (smoke + i / 3) % 1;
                return <Puff key={i} x={590 + 12 * Math.sin(k * 6 + i)} y={620 - 50 * k} r={10 + 10 * k} op={smoke > 0 ? 0.8 * (1 - k) : 0} col="#C9CED8" />;
              })}
            </Svg>
            {f >= str + 4 && <Burst f={f} at={str + 4 + Math.floor((f - str - 4) / 12) * 12} x={530} y={640} r={26} color={COL.yellow} />}
          </>
        ), 2)}
        {frame(1360, 690, env, 'Environmental', 'стихия', (
          <>
            <Ic n="fire" x={1310} y={650 + osc(f, 0.4, 2)} s={70} sc={1 + 0.06 * Math.sin(f / 2)} />
            <Svg>
              <path d={wavePath(1212, 1508, lerp(725, 655, wave), 6, f / 6, 60, 730)} fill="#5FB0EA" stroke={NAVY} strokeWidth={3} opacity={wave > 0 ? 0.9 : 0} />
            </Svg>
            <Ic n="drop" x={1420} y={620 + osc(f, 0.6, 4)} s={40} op={wave > 0 ? 1 : 0} />
          </>
        ), 3)}
        <Arrow f={f} at={hits[0]} x1={720} y1={380} x2={840} y2={600} color={COL.red} width={8} />
        <Arrow f={f} at={hits[1]} x1={1200} y1={380} x2={1080} y2={600} color={COL.red} width={8} />
        <Arrow f={f} at={hits[2]} x1={720} y1={690} x2={838} y2={720} color={COL.red} width={8} />
        <Arrow f={f} at={hits[3]} x1={1200} y1={690} x2={1082} y2={720} color={COL.red} width={8} />
        <TC f={f} a={adv} term="Threat sources" def="Adversarial · Accidental · Structural · Environmental — internal or external." hl={[['Adversarial', adv], ['Accidental', acc], ['Structural', str], ['Environmental', env]]} ru="враг · ошибка · поломка · стихия; изнутри или снаружи" />
      </>
    );
  },
  bot: (f) => {
    const adv = C('b17.adv'), acc = C('b17.acc'), str = C('b17.str'), env = C('b17.env');
    return B({
      pose: ps(f, [[0, 'explain'], [adv, 'point'], [acc, 'point'], [str, 'point'], [env, 'point'], [env + 40, 'explain']]),
      gaze: gz(f, [[0, [960, 640]], [adv, [560, 360]], [acc, [1360, 360]], [str, [560, 690]], [env, [1360, 690]], [env + 40, [960, 650]]]),
    });
  },
  stu: (f) => {
    const acc = C('b17.acc'), str = C('b17.str'), env = C('b17.env');
    return S({
      pose: ps(f, [[0, 'idle'], [str, 'think'], [env, 'panic']]),
      emo: em(f, [[0, 'neutral'], [acc + 10, 'surprised'], [str, 'think'], [env, 'worried']]),
      gaze: gz(f, [[0, [960, 640]], [acc, [1360, 360]], [str, [560, 690]], [env, [1360, 690]]]),
    });
  },
};

/* =================================================================== 8 SLE: the flooded basement */
const SRV_X = 820, SRV_H = 280;
const sle: SceneDef = {
  id: 'sle',
  tint: ['#E8F6F8', '#C9E7EC'],
  Stage: ({f}) => {
    const qn = C('b18.quant'), sv = C('b18.srv'), av = C('b18.av'), fl = C('b19.flood'), ef = C('b19.ef'), mul = C('b20.mul'), sl = C('b20.sle');
    const walls = prog(f, sv, 12);
    const srvY = dropY(f, sv + 8, 110, 12);
    const waterTop = f < fl ? 852 : lerp(850, 710, prog(f, fl + 4, 40));
    const swing = f >= av ? Math.sin((f - av) / 6) * 26 * Math.exp(-(f - av) / 26) : 0;
    const tagIn = f >= av ? clamp01((f - av) / 6) : 0;
    const sp = prog(f, mul + 10, 18);
    const fallT = prog(f, mul + 16, 30, (x) => x * x);
    const boardRows: {en: string; ru: string; a: number; hl?: boolean}[] = [
      {en: 'AV = $10 000', ru: 'Asset value · цена актива', a: av + 6},
      {en: 'EF = 0.5', ru: 'Exposure factor · доля ущерба', a: ef + 6},
      {en: '$10 000 × 0.5 = $5 000', ru: 'цена × доля', a: mul + 6},
      {en: 'SLE = AV × EF = $5 000', ru: 'ущерб от одной беды', a: sl + 4, hl: true},
    ];
    const stream = f >= fl && f < fl + 50;
    return (
      <>
        <Cam0 f={f} k={[[fl, 1.04], [mul, 1]]} ox={820} oy={700} d={24}>
          {f >= sv && (
            <Svg>
              <rect x={400} y={300} width={680 * walls} height={20} fill="#7CCB66" stroke={NAVY} strokeWidth={4} />
              <rect x={400} y={850 - 530 * walls} width={16} height={530 * walls} fill="#B9C2D3" stroke={NAVY} strokeWidth={4} />
              <rect x={1064} y={850 - 530 * walls} width={16} height={530 * walls} fill="#B9C2D3" stroke={NAVY} strokeWidth={4} />
              <rect x={416} y={850 - 530 * walls + 20} width={648} height={Math.max(0, 530 * walls - 20)} fill="#E5E9F0" opacity={0.85} />
              {walls >= 1 && (
                <>
                  <rect x={940} y={336} width={120} height={50} rx={6} fill="#CDEBFF" stroke={NAVY} strokeWidth={4} />
                  <line x1={1000} y1={338} x2={1000} y2={384} stroke={NAVY} strokeWidth={3} />
                  {Array.from({length: 8}).map((_, i) => {
                    const k = prog(f, sv + 6 + i * 2, 6);
                    if (k <= 0) return null;
                    const x = 416 + i * 18, y = 320 + i * 66;
                    return <rect key={i} x={x} y={y} width={36 * k} height={66} fill="#C9935A" stroke={NAVY} strokeWidth={3} />;
                  })}
                </>
              )}
            </Svg>
          )}
          {f >= sv + 8 && (
            <div style={{position: 'absolute', left: 0, top: srvY, width: 1920, height: 1080, opacity: fadeIn(f, sv + 8, 4)}}>
              <PB src={PO('l14_1')} x={SRV_X} by={850} h={SRV_H} />
            </div>
          )}
          <Dust f={f} a={sv + 20} x={SRV_X} y={850} spread={140} />
          {f >= fl && (
            <Svg>
              {stream && <path d={`M 1000 386 Q 1010 ${420 + 20 * Math.sin(f / 3)} 1020 ${waterTop}`} stroke="#5FB0EA" strokeWidth={16} fill="none" opacity={0.85} />}
              <path d={wavePath(416, 1064, waterTop, 5, f / 7, 110, 850)} fill="#4A9FE0" opacity={0.62} />
              <path d={wavePath(416, 1064, waterTop, 5, f / 7, 110, waterTop + 6)} fill="none" stroke="#fff" strokeWidth={4} opacity={0.8} />
              {[0, 1, 2, 3, 4].map((i) => {
                const k = ((f - fl) / 40 + i / 5) % 1;
                return <circle key={i} cx={560 + i * 110} cy={lerp(840, waterTop + 10, k)} r={5} fill="none" stroke="#fff" strokeWidth={2.5} opacity={waterTop < 840 ? 0.9 : 0} />;
              })}
            </Svg>
          )}
          {[0, 1, 2].map((i) => <Burst key={i} f={f} at={fl + 30 + i * 9} x={760 + i * 60} y={780 - (i % 2) * 30} r={30} color={COL.yellow} />)}
          {f >= ef && (
            <Svg op={fadeIn(f, ef, 6)}>
              <path d="M 690 712 L 678 712 L 678 848 L 690 848" stroke={NAVY} strokeWidth={5} fill="none" strokeLinejoin="round" />
            </Svg>
          )}
          <BigText f={f} at={ef + 4} x={648} y={780} text="½" size={44} color={COL.yellow} />
          {/* price tag on a string */}
          {tagIn > 0 && (
            <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: tagIn, transform: `rotate(${swing}deg)`, transformOrigin: `${SRV_X}px 336px`}}>
              <Svg>
                <line x1={SRV_X} y1={336} x2={SRV_X} y2={424} stroke={NAVY} strokeWidth={4} />
                <circle cx={SRV_X} cy={336} r={6} fill="#9AA6C2" stroke={NAVY} strokeWidth={3} />
              </Svg>
              {sp <= 0.02 ? (
                <div style={{position: 'absolute', left: SRV_X - 130, top: 424, width: 260, height: 92, background: '#FFE27A', border: `4px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', fontFamily: FONT, fontWeight: 900, fontSize: 44, color: NAVY, textAlign: 'center', lineHeight: '84px', boxShadow: '0 6px 0 rgba(33,41,63,0.12)'}}>$10 000</div>
              ) : (
                [0, 1].map((i) => {
                  const s = i ? 1 : -1;
                  const fall = i ? fallT : 0;
                  const op = i ? 1 - prog(f, mul + 40, 12) : 1;
                  return (
                    <div key={i} style={{position: 'absolute', left: SRV_X - 130 + i * 130, top: 424, width: 130, height: 92, background: '#FFE27A', border: `4px solid ${NAVY}`, borderRadius: i ? '0 14px 14px 0' : '14px 0 0 14px', boxSizing: 'border-box', fontFamily: FONT, fontWeight: 900, fontSize: 30, color: NAVY, textAlign: 'center', lineHeight: '84px', opacity: op, transform: `translate(${s * 10 * sp + (i ? 40 * fall : 0)}px, ${i ? 300 * fall : 0}px) rotate(${s * 5 * sp + (i ? 30 * fall : 0)}deg)`}}>$5 000</div>
                  );
                })
              )}
            </div>
          )}
          {f >= mul + 40 && <Burst f={f} at={mul + 40} x={SRV_X + 120} y={716} r={50} color="#fff" />}
        </Cam0>
        {f >= qn && f < sv && <Ic n="coin" x={800} y={570} s={280} sc={pop(f, qn) * outF(f, sv - 10, 8)} rot={osc(f, 1.6, 6)} />}
        {/* the board */}
        {f >= av - 4 && (
          <div style={{position: 'absolute', left: 1110, top: 325, width: 440, height: 470, background: '#fff', border: `5px solid ${NAVY}`, borderRadius: 20, boxSizing: 'border-box', transform: `scale(${pop(f, av - 4)})`, fontFamily: FONT, boxShadow: '0 8px 0 rgba(33,41,63,0.10)'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 12, textAlign: 'center'}}>
              <span style={{display: 'inline-block', background: NAVY, color: '#fff', borderRadius: 12, padding: '4px 16px 5px', fontSize: 27, fontWeight: 800}}>In money</span>
              <div style={{fontSize: 20, fontWeight: 600, color: GR, marginTop: 2}}>в деньгах</div>
            </div>
            {boardRows.map((r, i) => {
              if (f < r.a) return null;
              const k = soft(f, r.a, 150);
              const n = Math.round(r.en.length * prog(f, r.a, 14, lin));
              return (
                <div key={i} style={{position: 'absolute', left: 18, right: 18, top: 100 + i * 88, height: 78, borderRadius: 12, background: r.hl ? `rgba(255,201,64,${0.9 * prog(f, r.a + 4, 10)})` : '#F4F6FA', border: `3px solid ${r.hl ? NAVY : '#DDE3EE'}`, boxSizing: 'border-box', opacity: clamp01(k * 1.5), padding: '6px 12px', whiteSpace: 'nowrap'}}>
                  <div style={{fontSize: 28, fontWeight: 900, color: NAVY, lineHeight: 1.15}}>{r.en.slice(0, n)}</div>
                  <div style={{fontSize: 20, fontWeight: 600, color: GR, lineHeight: 1.2}}>{r.ru}</div>
                </div>
              );
            })}
          </div>
        )}
        <Burst f={f} at={sl + 10} x={1330} y={398 + 3 * 88 + 39} r={70} color={COL.yellow} />
        <TC f={f} a={qn} out={sl - 6} term="Quantitative analysis" def="Assigns numbers to risk: asset value, exposure factor, SLE, ARO, ALE." hl={['numbers']} ru="оценка риска в деньгах" />
        <TC f={f} a={sl} term="SLE · Single loss expectancy" def="SLE = asset value × exposure factor: the loss from one event." hl={['SLE = asset value × exposure factor']} ru="ущерб от одной беды" />
      </>
    );
  },
  bot: (f) => {
    const qn = C('b18.quant'), sv = C('b18.srv'), av = C('b18.av'), fl = C('b19.flood'), ef = C('b19.ef'), mul = C('b20.mul'), sl = C('b20.sle');
    return B({
      pose: ps(f, [[0, 'explain'], [sv, 'point'], [av, 'point'], [fl, 'explain'], [ef, 'point'], [mul, 'explain'], [sl, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [fl, 'surprised'], [ef, 'neutral'], [sl, 'happy']]),
      gaze: gz(f, [[qn, [800, 570]], [sv, [820, 700]], [av, [820, 470]], [fl, [820, 760]], [ef, [670, 780]], [mul, [1330, 620]], [sl, [1330, 700]]]),
    });
  },
  stu: (f) => {
    const av = C('b18.av'), fl = C('b19.flood'), mul = C('b20.mul'), sl = C('b20.sle');
    return S({
      pose: ps(f, [[0, 'think'], [av, 'idle'], [fl, 'panic'], [mul, 'think'], [sl, 'thumb']]),
      emo: em(f, [[0, 'think'], [av, 'neutral'], [fl, 'worried'], [mul, 'think'], [sl, 'happy']]),
      gaze: gz(f, [[0, [800, 570]], [av, [820, 470]], [fl, [820, 760]], [mul, [1330, 620]]]),
    });
  },
};

/* =================================================================== 9 ALE: ten years and a scale */
const SCL_H = 330, SCL_S = 330 / 345, SCL_W = 477 * (330 / 345), SCL_L = 960 - (477 * (330 / 345)) / 2, SCL_T = 850 - 330;
const sclPt = (x: number, y: number): P2 => [SCL_L + x * SCL_S, SCL_T + y * SCL_S];
/** balance scale with a beam that tilts by `deg` (right side down = positive) and pans that stay level */
function Scale({deg, sc = 1, left, right}: {deg: number; sc?: number; left?: React.ReactNode; right?: React.ReactNode}) {
  if (sc <= 0.001) return null;
  const s = SCL_S, src = staticFile(L('balance_scale') + '.png');
  const arm = 153 * s, dyR = arm * Math.sin((deg * Math.PI) / 180), dx = arm * (1 - Math.cos((deg * Math.PI) / 180));
  const base: React.CSSProperties = {position: 'absolute', left: SCL_L, top: SCL_T, width: SCL_W, height: SCL_H};
  const px = (v: number) => `${(v * s).toFixed(1)}px`;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${sc})`, transformOrigin: '960px 850px'}}>
      <Img src={src} style={{...base, clipPath: `polygon(${px(200)} 0, ${px(278)} 0, ${px(278)} ${px(250)}, ${px(294)} ${px(250)}, ${px(294)} ${px(277)}, ${px(372)} ${px(277)}, ${px(372)} ${px(345)}, ${px(106)} ${px(345)}, ${px(106)} ${px(277)}, ${px(194)} ${px(277)}, ${px(194)} ${px(250)}, ${px(200)} ${px(250)})`}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${dx}px, ${-dyR}px)`}}>
        <Img src={src} style={{...base, clipPath: `inset(${px(96)} ${px(477 - 182)} ${px(345 - 277)} 0)`}} />
        {left}
      </div>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${-dx}px, ${dyR}px)`}}>
        <Img src={src} style={{...base, clipPath: `inset(${px(96)} 0 ${px(345 - 277)} ${px(294)})`}} />
        {right}
      </div>
      <Img src={src} style={{...base, clipPath: `inset(${px(48)} ${px(22)} ${px(345 - 112)} ${px(22)})`, transform: `rotate(${deg}deg)`, transformOrigin: `${px(238)} ${px(85)}`}} />
    </div>
  );
}
const ale: SceneDef = {
  id: 'ale',
  tint: ['#F1F8E9', '#D9EDC2'],
  Stage: ({f}) => {
    const cal = C('b21.cal'), aro = C('b21.aro'), mul = C('b22.mul'), al = C('b22.ale'), ask = C('s04.ask'), pump = C('b23.pump');
    const aOut = prog(f, ask - 8, 10);
    const dropT = prog(f, cal + 34, 14, (x) => x * x);
    const blue = f >= cal + 48;
    const split = mul + 22;
    const stackK = f >= mul ? pop(f, mul) * (f < split + 2 ? 1 : 0) : 0;
    const formN = (t: string) => Math.round(t.length * prog(f, mul + 48, 20, lin));
    const form = 'ALE = SLE × ARO = 5 000 × 0.1 = $500';
    const deg = f < ask + 14 ? 0 : f < pump + 10 ? -4 * soft(f, ask + 14, 120) : lerp(-4, 14, pop(f, pump + 10, 120, 7));
    const [lpx, lpy] = sclPt(85, 222), [rpx, rpy] = sclPt(392, 222);
    const pumpY = dropY(f, pump, 110, 10);
    return (
      <>
        {/* part A */}
        <Grp op={1 - aOut}>
          <Svg>
            {Array.from({length: 10}).map((_, i) => {
              const a = cal + i * 3;
              if (f < a) return null;
              const isF = i === 6;
              return <CalP key={i} x={466 + 108 * i} y={340 + (isF ? hop(f, cal + 48, 12, 10) : 0)} w={88} h={104} n={String(i + 1)} fill={isF && blue ? '#9FD3F5' : '#fff'} sc={pop(f, a)} />;
            })}
            {f >= cal + 34 && dropT < 1 && <g transform={`translate(1114 ${lerp(250, 330, dropT)})`}><path d="M 0 -26 Q 18 0 18 10 A 18 18 0 0 1 -18 10 Q -18 0 0 -26 Z" fill={COL.blue} stroke={NAVY} strokeWidth={3.5} /></g>}
            {f >= aro && f < mul + 10 && (
              <g opacity={outF(f, mul, 8)}>
                <path d={`M 422 404 L 422 ${404 + 14 * prog(f, aro, 10)} L ${lerp(422, 1482, prog(f, aro, 14))} ${404 + 14 * prog(f, aro, 10)}`} stroke={NAVY} strokeWidth={5} fill="none" />
                {prog(f, aro, 14) >= 1 && <path d="M 1482 418 L 1482 404" stroke={NAVY} strokeWidth={5} />}
              </g>
            )}
            {f >= split && Array.from({length: 10}).map((_, i) => {
              const t = prog(f, split + i * 3, 20);
              if (t <= 0) return null;
              const [x, y] = arcPt(t, 952, 640, 466 + 108 * i, 430, 120);
              return <Coin key={i} x={x} y={y} r={17} rot={t * 300} />;
            })}
            {stackK > 0 && (
              <g transform={`translate(952 710) scale(${stackK})`}>
                {Array.from({length: 7}).map((_, i) => (
                  <g key={i} transform={`translate(0 ${-i * 19})`}>
                    <ellipse cx={0} cy={0} rx={45} ry={13} fill="#C98A1E" stroke={NAVY} strokeWidth={3.5} />
                    <ellipse cx={0} cy={-6} rx={45} ry={13} fill={GOLD} stroke={NAVY} strokeWidth={3.5} />
                  </g>
                ))}
              </g>
            )}
          </Svg>
          <BigText f={f} at={aro + 8} x={952} y={470} text="1 / 10 = 0.1" size={56} color={COL.blue} out={mul} />
          {stackK > 0 && <BigText f={f} at={mul + 4} x={952} y={752} text="$5 000" size={40} color={COL.yellow} out={split} />}
          {Array.from({length: 10}).map((_, i) => (f >= split + i * 3 + 20 ? <div key={i} style={{position: 'absolute', left: 466 + 108 * i - 40, top: 455, width: 80, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 26, color: NAVY, opacity: fadeIn(f, split + i * 3 + 20, 6)}}>$500</div> : null))}
          {f >= mul + 46 && (
            <div style={{position: 'absolute', left: 652, top: 520, width: 600, height: 80, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 16, boxSizing: 'border-box', transform: `scale(${pop(f, mul + 46)})`, fontFamily: FONT, fontWeight: 900, fontSize: 30, color: NAVY, textAlign: 'center', lineHeight: '72px', whiteSpace: 'nowrap', boxShadow: '0 6px 0 rgba(33,41,63,0.10)'}}>{form.slice(0, formN(form))}</div>
          )}
          <BigText f={f} at={al} x={952} y={680} text="$500 / year" size={70} color={COL.yellow} />
        </Grp>
        {/* part B */}
        {f >= ask && (
          <>
            <Scale deg={deg} sc={pop(f, ask + 2, 160, 13)}
              left={
                <>
                  <Svg>
                    {[0, 1, 2].map((i) => {
                      const a = ask + 8 + i * 4;
                      if (f < a) return null;
                      const t = prog(f, a, 10, (x) => x * x);
                      return <Coin key={i} x={lpx - 24 + i * 24} y={lerp(560, lpy - 14 - (i === 1 ? 14 : 0), t)} r={16} />;
                    })}
                  </Svg>
                  {f >= ask + 14 && <div style={{position: 'absolute', left: lpx - 292, top: lpy - 4, width: 200, height: 42, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 10, boxSizing: 'border-box', fontFamily: FONT, fontWeight: 800, fontSize: 26, color: NAVY, textAlign: 'center', lineHeight: '36px', transform: `scale(${pop(f, ask + 14)})`, whiteSpace: 'nowrap'}}>$500 / year</div>}
                </>
              }
              right={
                f >= pump ? (
                  <>
                    <div style={{position: 'absolute', left: 0, top: pumpY, width: 1920, height: 1080, opacity: fadeIn(f, pump, 4)}}>
                      <PB src={L('water_pump')} x={rpx} by={rpy - 4} h={100} />
                    </div>
                    {f >= pump + 10 && <div style={{position: 'absolute', left: rpx + 106, top: rpy - 4, width: 236, height: 42, background: '#FFE27A', border: `3px solid ${NAVY}`, borderRadius: 10, boxSizing: 'border-box', fontFamily: FONT, fontWeight: 800, fontSize: 26, color: NAVY, textAlign: 'center', lineHeight: '36px', transform: `scale(${pop(f, pump + 10)})`, whiteSpace: 'nowrap'}}>$5 000 / year</div>}
                  </>
                ) : null
              }
            />
            <Dust f={f} a={pump + 10} x={rpx} y={rpy + 60} spread={60} />
          </>
        )}
        <Chip f={f} a={pump + 16} x={1290} y={470} en="Not worth it" ru="не окупится" dot={COL.red} />
        <TC f={f} a={aro} out={al - 6} term="ARO · Annualized rate of occurrence" def="How many times a year the event happens: once in 10 years = 0.1." hl={['0.1']} ru="сколько раз в год" />
        <TC f={f} a={al} out={pump - 6} term="ALE · Annualized loss expectancy" def="ALE = SLE × ARO: the expected loss per year." hl={['ALE = SLE × ARO']} ru="потеря в среднем за год" />
        <TC f={f} a={pump} term="Spend wisely" def="Protection must cost less than the loss it prevents: ALE guides the budget." hl={['cost less than the loss']} ru="защита не дороже потерь" />
      </>
    );
  },
  bot: (f) => {
    const cal = C('b21.cal'), aro = C('b21.aro'), mul = C('b22.mul'), al = C('b22.ale'), s04 = LS('s04'), pump = C('b23.pump');
    return B({
      pose: ps(f, [[0, 'explain'], [cal, 'point'], [aro, 'explain'], [mul, 'point'], [al, 'cheer'], [s04, 'idle'], [pump, 'point']]),
      emo: em(f, [[0, 'neutral'], [al, 'happy'], [s04, 'neutral'], [pump, 'proud']]),
      gaze: gz(f, [[0, [950, 340]], [cal + 30, [1114, 340]], [aro, [952, 470]], [mul, [952, 600]], [mul + 26, [950, 430]], [al, [952, 680]], [s04, STU_EYE()], [pump, [1107, 720]]]),
    });
  },
  stu: (f) => {
    const mul = C('b22.mul'), ask = C('s04.ask'), pump = C('b23.pump');
    return S({
      pose: ps(f, [[0, 'think'], [mul, 'idle'], [ask, 'hand'], [pump + 14, 'thumb']]),
      emo: em(f, [[0, 'think'], [mul + 22, 'surprised'], [mul + 70, 'neutral'], [ask, 'think'], [pump + 14, 'happy']]),
      gaze: gz(f, [[0, [950, 340]], [mul, [952, 600]], [ask, BOT_EYE()], [pump, [1107, 720]]]),
      jump: hop(f, pump + 14, 14, 20),
    });
  },
};

/* =================================================================== 10 MATRIX: a heat-map board */
const MX = 705, MY = 372, CW = 150, CH = 125;
const cellCol = (c: number, r: number) => {
  const s = c + (2 - r);
  return ['#8FD98A', '#C8E06B', '#FFD45C', '#FFA35C', '#F26D6D'][s];
};
const matrix: SceneDef = {
  id: 'matrix',
  tint: ['#FFF8E1', '#FCE7AE'],
  Stage: ({f}) => {
    const rep = C('b24.rep'), qual = C('b24.qual'), lk = C('b24.like'), im = C('b24.imp'), gr = C('b25.grid'), rd = C('b25.red');
    const grid = prog(f, qual, 12);
    const toks: {n: string; y: number; to: P2; badge: number}[] = [
      {n: 'heart', y: 400, to: [930, 434], badge: 2},
      {n: 'hacker', y: 510, to: [1080, 434], badge: 1},
      {n: 'hdd', y: 620, to: [930, 560], badge: 3},
      {n: 'laptop', y: 730, to: [780, 560], badge: 4},
    ];
    return (
      <>
        <Svg>
          {f >= qual && [0, 1, 2].map((r) => [0, 1, 2].map((c) => {
            const k = prog(f, qual + 8 + (c + (2 - r)) * 4, 8);
            return <rect key={r * 3 + c} x={MX + c * CW} y={MY + r * CH} width={CW} height={CH} fill={cellCol(c, r)} opacity={k} />;
          }))}
          {grid > 0 && (
            <g opacity={Math.min(1, grid * 2)}>
              <rect x={MX} y={MY} width={3 * CW * grid} height={3 * CH} fill="none" stroke={NAVY} strokeWidth={5} rx={6} />
              {[1, 2].map((i) => <line key={'v' + i} x1={MX + i * CW} y1={MY} x2={MX + i * CW} y2={MY + 3 * CH * grid} stroke={NAVY} strokeWidth={4} />)}
              {[1, 2].map((i) => <line key={'h' + i} x1={MX} y1={MY + i * CH} x2={MX + 3 * CW * grid} y2={MY + i * CH} stroke={NAVY} strokeWidth={4} />)}
            </g>
          )}
          {f >= lk && <Arrow f={f} at={lk} x1={MX} y1={770} x2={MX + 3 * CW} y2={770} width={6} head={18} />}
          {f >= im && <Arrow f={f} at={im} x1={675} y1={MY + 3 * CH} x2={675} y2={MY} width={6} head={18} />}
        </Svg>
        <Chip f={f} a={lk + 6} x={930} y={822} en="Likelihood" ru="вероятность" />
        {f >= im + 6 && (
          <div style={{position: 'absolute', left: 625, top: 560, transform: `translate(-50%,-50%) rotate(-90deg) scale(${pop(f, im + 6)})`, fontFamily: FONT, whiteSpace: 'nowrap', background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 16, padding: '2px 16px 4px', textAlign: 'center', boxShadow: '0 5px 0 rgba(33,41,63,0.10)'}}>
            <div style={{fontSize: 28, fontWeight: 800, color: NAVY, lineHeight: 1.08}}>Impact</div>
          </div>
        )}
        {f >= im + 6 && <div style={{position: 'absolute', left: 580, top: 690, transform: `translate(-50%,-50%) rotate(-90deg)`, fontFamily: FONT, fontSize: 21, fontWeight: 600, color: GR, opacity: fadeIn(f, im + 10, 6), whiteSpace: 'nowrap'}}>ущерб</div>}
        {toks.map((t, i) => {
          const a = i === 0 ? rep : qual + 14 + i * 4;
          if (f < a) return null;
          const h = gr + 4 + i * 6;
          const k = prog(f, h, 10);
          const mv = i === 0 ? prog(f, qual - 2, 20) : 1;
          const home: P2 = i === 0 ? [lerp(960, 1330, mv), lerp(560, t.y, mv)] : [1330, t.y];
          const [x, y] = k > 0 ? arcPt(k, 1330, t.y, t.to[0], t.to[1], 90) : [home[0], home[1] + osc(f, 1.5, 3, i)];
          const s = lerp(1, 0.9, k) * pop(f, a, 200, 11) * (i === 0 ? lerp(3.1, 1, mv) : 1) * (i === 0 && f < qual ? 1 + 0.04 * Math.abs(Math.sin((f - rep) / 5)) : 1);
          const hot = i === 1 && f >= rd ? 0.5 + 0.5 * Math.sin((f - rd) / 4) : 0;
          return (
            <div key={i} style={{position: 'absolute', left: x - 48, top: y - 48, width: 96, height: 96, transform: `scale(${s})`, filter: glowF(COL.red, hot)}}>
              <svg width={96} height={96} style={{position: 'absolute', left: 0, top: 0}}><circle cx={48} cy={48} r={44} fill="#fff" stroke={NAVY} strokeWidth={5} /></svg>
              <Ic n={t.n} x={48} y={48} s={60} />
              {f >= rd + i * 5 && (
                <svg width={44} height={44} style={{position: 'absolute', right: -14, top: -14, overflow: 'visible', transform: `scale(${pop(f, rd + (t.badge - 1) * 6)})`}}>
                  <circle cx={22} cy={22} r={20} fill={GOLD} stroke={NAVY} strokeWidth={4} />
                  <text x={22} y={31} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill={NAVY}>{t.badge}</text>
                </svg>
              )}
            </div>
          );
        })}
        {f >= rep + 8 && f < qual + 40 && (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: outF(f, qual + 2, 8)}}>
            <Ic n="coin" x={1320} y={560} s={190} sc={pop(f, rep + 8)} />
            <NoSign f={f} at={rep + 18} x={1320} y={560} size={210} />
          </div>
        )}
        <TC f={f} a={qual} out={gr - 6} term="Qualitative analysis" def="In words: likelihood against impact. For intangible assets like reputation; quantitative suits servers and buildings." hl={['likelihood against impact', 'reputation']} ru="оценка словами: насколько вероятно и насколько больно" />
        <TC f={f} a={gr} term="Risk matrix" def="Ranks risks to decide which need a response first; colour-coded = heat map." hl={['which need a response first']} ru="таблица рисков: красный угол — первым" />
      </>
    );
  },
  bot: (f) => {
    const rep = C('b24.rep'), qual = C('b24.qual'), lk = C('b24.like'), gr = C('b25.grid'), rd = C('b25.red');
    return B({
      pose: ps(f, [[0, 'explain'], [rep, 'think'], [qual, 'point'], [lk, 'explain'], [gr, 'point'], [rd, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [rep, 'think'], [qual, 'neutral'], [rd, 'happy']]),
      gaze: gz(f, [[0, [960, 560]], [qual, [930, 560]], [lk, [930, 770]], [lk + 40, [675, 560]], [gr, [1330, 560]], [gr + 20, [930, 500]], [rd, [1080, 434]]]),
    });
  },
  stu: (f) => {
    const rep = C('b24.rep'), qual = C('b24.qual'), rd = C('b25.red');
    return S({
      pose: ps(f, [[0, 'idle'], [rep + 18, 'shrug'], [qual, 'think'], [rd + 30, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [rep + 18, 'surprised'], [qual, 'think'], [rd, 'surprised'], [rd + 30, 'happy']]),
      gaze: gz(f, [[0, [960, 560]], [rep + 18, [1320, 560]], [qual, [930, 560]], [rd, [1080, 434]]]),
    });
  },
};

/* =================================================================== 11 RESPOND: four basements, one flood */
const PANX = [405, 691, 977, 1263];
const PSRV = [535, 760, 1107, 1393];
const respond: SceneDef = {
  id: 'respond',
  tint: ['#E3F2FD', '#BBDEFB'],
  Stage: ({f}) => {
    const fo = C('b26.four'), wy = C('b26.ways'), up = C('b27.up'), av = C('b27.avoid'), pu = C('b28.pump'), re = C('b28.reduce'), ins = C('b29.ins'), tr = C('b29.transfer'), ch = C('b30.cheap'), ac = C('b30.accept'), wt = C('b30.watch'), gs = C('s05.guess'), no = C('b31.no'), pay = C('b31.pay'), alt = C('b31.alt');
    const wl = (fin: number) => (f < no ? 752 : lerp(750, fin, prog(f, no + 4, 40)));
    const lv = [wl(640), wl(720), wl(670), wl(670)];
    const upT = prog(f, up, 30);
    const s1: P2 = upT <= 0 ? [535, 746] : [lerp(535, 535, upT), lerp(746, 518, upT) - 30 * Math.sin(upT * Math.PI)];
    const capF = (i: number) => [av, re, tr, ac][i];
    const capEn = ['Avoidance', 'Reduction', 'Transfer', 'Acceptance'];
    const capRu = ['избежать', 'снизить', 'передать', 'принять'];
    const capAlt = ['', '', '= sharing', '= retention'];
    const bagT = prog(f, pay, 18);
    const [bx, by] = bagT > 0 ? arcPt(bagT, 1186, 518, 1186, 698, 50) : [1186, 518];
    return (
      <>
        <Cam0 f={f} k={[[no, 1.03]]} ox={964} oy={535} d={60}>
          {PANX.map((x0, i) => {
            const a = fo + i * 5;
            if (f < a) return null;
            const p = pop(f, a, 170, 13);
            const badge = f >= wy + i * 8 ? pulse(f, wy + i * 8, 1, 14) : 0;
            const srvOp = i === 0 ? 1 : 1;
            return (
              <div key={i} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${p})`, transformOrigin: `${x0 + 130}px 535px`}}>
                <Svg>
                  <rect x={x0} y={320} width={260} height={430} rx={14} fill="rgba(255,255,255,0.8)" stroke={NAVY} strokeWidth={4} />
                  <rect x={x0 + 4} y={324} width={252} height={196} rx={10} fill="#FFF6E5" />
                  <rect x={x0} y={520} width={260} height={16} fill="#9AA6C2" stroke={NAVY} strokeWidth={4} />
                  <rect x={x0 + 4} y={536} width={252} height={210} fill="#C9CED8" />
                  <rect x={x0} y={320} width={260} height={430} rx={14} fill="none" stroke={NAVY} strokeWidth={4} />
                  <circle cx={x0 + 30} cy={350} r={20} fill={COL.yellow} stroke={NAVY} strokeWidth={4} style={{filter: glowF(COL.yellow, badge)}} />
                  <text x={x0 + 30} y={360} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill={NAVY}>{i + 1}</text>
                  {i === 0 && (
                    <g>
                      {Array.from({length: 7}).map((_, k) => <rect key={k} x={630 - (k + 1) * 28} y={746 - (k + 1) * 32} width={28} height={(k + 1) * 32} fill="#C9935A" stroke={NAVY} strokeWidth={2.5} opacity={0.9} />)}
                    </g>
                  )}
                </Svg>
                {i === 0 ? <PB src={PO('l14_1')} x={s1[0]} by={s1[1]} h={140} rot={upT > 0 && upT < 1 ? -8 * Math.sin(upT * Math.PI) : 0} /> : <PB src={PO('l14_1')} x={PSRV[i]} by={746} h={140} op={srvOp} />}
              </div>
            );
          })}
          {/* panel 2: pump + sensor */}
          {f >= pu && (
            <>
              <PB src={L('water_pump')} x={898} by={746} h={60} sc={pop(f, pu, 200, 11)} />
              <Svg>
                <path d="M 878 696 L 878 600 L 946 600" stroke="#7D879E" strokeWidth={9} fill="none" opacity={fadeIn(f, pu + 4, 6)} />
                <rect x={905} y={565} width={30} height={30} rx={6} fill="#fff" stroke={NAVY} strokeWidth={3} opacity={fadeIn(f, pu + 6, 6)} />
                <circle cx={920} cy={580} r={7} fill={COL.red} opacity={f >= pu + 6 && Math.floor((f - pu) / 8) % 2 === 0 ? 1 : 0.3} />
                {f >= no + 10 && [0, 1, 2].map((k) => {
                  const t = ((f - no) / 14 + k / 3) % 1;
                  return <circle key={k} cx={946 + 18 * t} cy={600 + 30 * t * t} r={5} fill="#4A9FE0" opacity={1 - t} />;
                })}
              </Svg>
            </>
          )}
          {/* panel 3: insurance + money bag */}
          {f >= ins && (
            <div style={{position: 'absolute', left: 1025, top: 375 + dropY(f, ins, 30, 8), width: 70, height: 90, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 6, boxSizing: 'border-box', opacity: fadeIn(f, ins, 4), boxShadow: '0 4px 0 rgba(33,41,63,0.12)'}}>
              <svg width={64} height={84} style={{position: 'absolute', left: 0, top: 0}}>
                <path d="M 12 40 Q 32 14 52 40 Z" fill={COL.blue} stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
                <path d="M 32 40 L 32 60 Q 32 66 26 64" stroke={NAVY} strokeWidth={3} fill="none" strokeLinecap="round" />
                <rect x={12} y={70} width={40} height={5} rx={2} fill="#C2CCDC" />
              </svg>
              <div style={{position: 'absolute', left: 26, top: -10, width: 14, height: 14, borderRadius: 7, background: COL.red, border: `3px solid ${NAVY}`, boxSizing: 'border-box'}} />
            </div>
          )}
          {f >= ins + 10 && <PB src={L('money_bag')} x={bx} by={by + dropY(f, ins + 10, 60, 10) * (bagT > 0 ? 0 : 1)} h={80} op={fadeIn(f, ins + 10, 4)} />}
          {f >= pay + 16 && <Svg>{Array.from({length: 5}).map((_, k) => <Coin key={k} x={1158 + k * 14} y={704 + ((k * 7) % 12)} r={10} />)}</Svg>}
          <Burst f={f} at={pay + 16} x={1186} y={690} r={46} color={COL.yellow} />
          {/* panel 4: small pump crossed, coin $500, calendar */}
          {f >= ch && (
            <>
              <PB src={L('water_pump')} x={1340} by={500} h={60} sc={pop(f, ch)} />
              <StampX f={f} at={ch + 8} x={1340} y={470} size={50} />
              <Ic n="coin" x={1478} y={436} s={38} sc={pop(f, ch + 4)} />
              <div style={{position: 'absolute', left: 1478 - 34, top: 462, width: 68, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 26, color: NAVY, opacity: fadeIn(f, ch + 6, 6)}}>$500</div>
            </>
          )}
          {f >= wt && (
            <>
              <Ic n="calendar" x={1440} y={368} s={50} sc={pop(f, wt)} />
              <Svg op={fadeIn(f, wt + 4, 6)}>
                <g transform={`translate(1440 368) rotate(${360 * prog(f, wt + 4, 24)}) scale(0.78)`}>
                  <path d="M 40 0 A 40 40 0 1 1 28 -28" stroke={COL.purple} strokeWidth={5} fill="none" strokeLinecap="round" />
                  <path d="M 28 -28 L 30 -14 M 28 -28 L 14 -26" stroke={COL.purple} strokeWidth={5} strokeLinecap="round" />
                </g>
              </Svg>
            </>
          )}
          {/* water in all four basements */}
          <Svg>
            {PANX.map((x0, i) => (lv[i] < 750 ? <path key={i} d={wavePath(x0 + 4, x0 + 256, lv[i], 4, f / 7 + i, 70, 746)} fill="#4A9FE0" opacity={0.6} /> : null))}
          </Svg>
          {f >= no + 44 && (
            <>
              <Check f={f} at={no + 44} x={535} y={590} size={60} />
              <Check f={f} at={no + 50} x={821} y={440} size={60} />
              <div style={{position: 'absolute', left: 1393 - 50, top: lerp(600, 560, prog(f, no + 46, 24)), width: 100, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 26, color: COL.red, opacity: fadeIn(f, no + 46, 6), WebkitTextStroke: '0.5px #fff'}}>−$500</div>
            </>
          )}
        </Cam0>
        {PANX.map((x0, i) => {
          const a = capF(i);
          if (f < a) return null;
          const sw = capAlt[i] && f >= alt ? prog(f, alt, 10) : 0;
          return (
            <div key={i} style={{position: 'absolute', left: x0 + 130, top: 810, width: 260, transform: `translate(-50%,-50%) scale(${pop(f, a, 180, 13)})`, fontFamily: FONT, textAlign: 'center'}}>
              <div style={{background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 16, padding: '4px 10px 6px', boxShadow: `0 0 0 ${7 * pulse(f, alt + 4, 1, 16) * (capAlt[i] ? 1 : 0)}px ${COL.yellow}99, 0 5px 0 rgba(33,41,63,0.10)`}}>
                <div style={{fontSize: 27, fontWeight: 800, color: NAVY, lineHeight: 1.08}}>{capEn[i]}</div>
                <div style={{position: 'relative', height: 26}}>
                  <div style={{position: 'absolute', left: 0, right: 0, fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.2, opacity: 1 - sw}}>{capRu[i]}</div>
                  {sw > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: -3, fontSize: 26, fontWeight: 800, color: COL.purple, lineHeight: 1.15, opacity: sw}}>{capAlt[i]}</div>}
                </div>
              </div>
            </div>
          );
        })}
        <BigText f={f} at={gs + 4} x={1107} y={272} text="?" size={60} color={COL.coral} out={no} rot={osc(f, 0.8, 8)} />
        <TC f={f} a={fo} out={av - 6} term="Risk responses" def="Avoid · Reduce · Transfer · Accept" hl={[['Avoid', up], ['Reduce', pu], ['Transfer', ins], ['Accept', ch]]} ru="четыре ответа на риск" />
        <TC f={f} a={av} out={re - 6} term="Risk avoidance" def="Stop the activity that creates the risk." hl={['Stop the activity']} ru="отказаться от опасного" />
        <TC f={f} a={re} out={tr - 6} term="Risk reduction (mitigation)" def="Controls make the loss smaller or less likely." hl={['Controls']} ru="снизить: беда меньше и реже" />
        <TC f={f} a={tr} out={ac - 6} term="Risk transfer (sharing)" def="A third party pays: insurance, outsourcing." hl={['A third party']} ru="передать: ущерб оплатит другой" />
        <TC f={f} a={ac} out={no - 6} term="Risk acceptance (retention)" def="Accept the risk and its consequences; reassess periodically." hl={['reassess periodically']} ru="принять и иногда пересматривать" />
        <TC f={f} a={no} term="Risk transfer (sharing)" def="A third party pays: insurance, outsourcing." hl={['A third party']} ru="передать: вода та же, платит другой" />
      </>
    );
  },
  bot: (f) => {
    const fo = C('b26.four'), up = C('b27.up'), pu = C('b28.pump'), ins = C('b29.ins'), ch = C('b30.cheap'), s05 = LS('s05'), no = C('b31.no'), pay = C('b31.pay'), alt = C('b31.alt');
    return B({
      pose: ps(f, [[0, 'explain'], [fo, 'explain'], [up, 'point'], [pu, 'point'], [ins, 'point'], [ch, 'point'], [s05, 'idle'], [no, 'explain'], [pay, 'point'], [alt, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [alt, 'happy']]),
      gaze: gz(f, [[0, [964, 535]], [up, [535, 620]], [pu, [821, 650]], [ins, [1107, 450]], [ch, [1393, 450]], [s05, STU_EYE()], [no, [964, 700]], [pay, [1107, 650]], [alt, [1250, 810]]]),
    });
  },
  stu: (f) => {
    const fo = C('b26.four'), up = C('b27.up'), pu = C('b28.pump'), ins = C('b29.ins'), ch = C('b30.cheap'), gs = C('s05.guess'), no = C('b31.no'), alt = C('b31.alt');
    return S({
      pose: ps(f, [[0, 'think'], [up, 'idle'], [gs, 'hand'], [no, 'idle'], [alt, 'thumb']]),
      emo: em(f, [[0, 'think'], [up, 'neutral'], [gs, 'think'], [no + 10, 'surprised'], [alt, 'happy']]),
      gaze: gz(f, [[fo, [964, 535]], [up, [535, 620]], [pu, [821, 650]], [ins, [1107, 450]], [ch, [1393, 450]], [gs, BOT_EYE()], [no, [964, 700]]]),
    });
  },
};

/* =================================================================== shared: the bicycle (frame picture + svg wheels) */
const BK_H = 170, BK_S = 170 / 322, BK_R = 72;
const bikeGeo = (cx: number) => {
  const left = cx - 225 * BK_S, hubY = 850 - BK_R, top = hubY - 258 * BK_S;
  return {left, top, hubY, rear: [left + 32 * BK_S, hubY] as P2, front: [left + 418 * BK_S, hubY] as P2, w: wOf(L('bike_frame'), BK_H)};
};
const Wheel: React.FC<{x: number; y: number; rot: number; op?: number; sc?: number}> = ({x, y, rot, op = 1, sc = 1}) =>
  op <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={op}>
      <circle r={BK_R - 6} fill="none" stroke={NAVY} strokeWidth={15} />
      <circle r={BK_R - 6} fill="none" stroke="#3B4766" strokeWidth={8} />
      <circle r={BK_R - 16} fill="none" stroke="#DDE3EE" strokeWidth={5} />
      {Array.from({length: 12}).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={0} y1={0} x2={Math.cos(a) * (BK_R - 18)} y2={Math.sin(a) * (BK_R - 18)} stroke="#9AA6C2" strokeWidth={2.5} />;
      })}
      <circle r={10} fill="#DDE3EE" stroke={NAVY} strokeWidth={3.5} />
    </g>
  );
/** bicycle standing on y 850, centre x cx; front: 1 = wheel on, 0 = missing; frontAt = loose front wheel position */
function Bike({cx, spin, front = 1, frontAt, frontRot, op = 1, dx = 0, sticker = 0, glow}: {cx: number; spin: number; front?: number; frontAt?: P2; frontRot?: number; op?: number; dx?: number; sticker?: number; glow?: string}) {
  if (op <= 0) return null;
  const g = bikeGeo(cx + dx);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: Math.min(1, op), filter: glow}}>
      <Svg>
        <Wheel x={g.rear[0]} y={g.rear[1]} rot={spin} />
        {front > 0 && <Wheel x={g.front[0]} y={g.front[1]} rot={spin} />}
        {frontAt && <Wheel x={frontAt[0]} y={frontAt[1]} rot={frontRot ?? spin} />}
      </Svg>
      <Img src={staticFile(L('bike_frame') + '.png')} style={{position: 'absolute', left: g.left, top: g.top, width: g.w, height: BK_H}} />
      {sticker > 0 && (
        <Svg>
          <g transform={`translate(${g.left + 262 * BK_S} ${g.top + 196 * BK_S}) scale(${sticker})`}>
            <circle r={28} fill="#fff" stroke={NAVY} strokeWidth={4} />
            <rect x={-15} y={-9} width={24} height={18} rx={4} fill="#3B4766" />
            <path d="M 9 -5 L 18 -10 L 18 10 L 9 5 Z" fill="#3B4766" />
            <circle cx={-3} cy={0} r={5} fill="#9FD3F5" />
            <circle cx={12} cy={-16} r={3.5} fill={COL.red} />
          </g>
        </Svg>
      )}
    </div>
  );
}

/* =================================================================== 12 PREVENT: the bike: sticker, lock, siren */
const prevent: SceneDef = {
  id: 'prevent',
  tint: ['#F3E5F5', '#E1BEE7'],
  Stage: ({f}) => {
    const bk = C('b32.bike'), st = C('b33.sticker'), de = C('b33.deter'), lk = C('b34.lock'), pv = C('b34.prev'), sw = C('b35.saw'), sr = C('b35.siren'), dt = C('b35.detect'), nt = C('b36.net');
    const roll = prog(f, bk + 6, 30, eOut);
    const cx = lerp(1100, 1040, roll);
    const spin = -((f >= bk + 6 ? Math.min(f - bk - 6, 30) : 0) * 7);
    const g = bikeGeo(1040);
    // thief: in at st+6 -> 1390; back 40 at de+8; forward to 1350 at de+28
    const thX = f < st + 6 ? 1440 : lerp(1440, 1390, prog(f, st + 6, 24)) + 40 * prog(f, de + 8, 10) - 80 * prog(f, de + 30, 18);
    const thOp = fadeIn(f, st + 6, 10);
    const tiptoe = (f >= st + 6 && f < st + 30) || (f >= de + 30 && f < de + 48) ? -Math.abs(Math.sin((f - st) / 4)) * 6 : 0;
    const scratch = f >= de + 10 && f < de + 28 ? Math.sin((f - de) / 2) * 5 : 0;
    const tug = f >= lk + 10 && f < lk + 34 ? Math.sin((f - lk - 10) / 3) * 4 : 0;
    const lean = f >= lk + 10 && f < lk + 34 ? 6 : 0;
    const sirenOn = f >= sr;
    const jump = hop(f, sr + 2, 16, 30);
    const freeze = f >= sr + 18 ? shake(f, sr + 18, 30, 3) : 0;
    const lockK = f >= lk ? 1.3 - 0.3 * pop(f, lk, 260, 12) : 0;
    const lockPos: P2 = [g.front[0] + 6, g.front[1] - 26];
    return (
      <>
        {/* shop + siren */}
        {f >= bk && <PB src={K('shop')} x={680} by={850} h={280} sc={pop(f, bk, 160, 13)} />}
        {f >= bk + 4 && (
          <>
            <Svg op={fadeIn(f, bk + 4, 6)}>
              <rect x={422} y={556} width={16} height={294} rx={5} fill="#9AA6C2" stroke={NAVY} strokeWidth={4} />
              {sirenOn && [0, 1].map((i) => {
                const a = ((f - sr) * 9 + i * 180) % 360;
                const r = (a * Math.PI) / 180;
                return <path key={i} d={`M 430 515 L ${430 + Math.cos(r - 0.25) * 150} ${515 + Math.sin(r - 0.25) * 60} L ${430 + Math.cos(r + 0.25) * 150} ${515 + Math.sin(r + 0.25) * 60} Z`} fill={COL.red} opacity={0.25} />;
              })}
              {sirenOn && <circle cx={430} cy={515} r={52 + 10 * Math.sin((f - sr) / 3)} fill="none" stroke={COL.red} strokeWidth={5} opacity={0.6} />}
            </Svg>
            <Pic src={PO('l12_9')} x={430} y={515} h={90} sc={pop(f, bk + 4)} style={{filter: sirenOn ? glowF(COL.red, 0.6 + 0.4 * Math.sin((f - sr) / 3)) : undefined}} />
          </>
        )}
        {/* bike */}
        {f >= bk && <div style={{position: 'absolute', left: tug, top: 0, width: 1920, height: 1080}}><Bike cx={cx} spin={spin} op={fadeIn(f, bk, 6)} sticker={f >= st ? pop(f, st, 220, 10) : 0} /></div>}
        {lockK > 0 && <div style={{position: 'absolute', left: tug, top: 0, width: 1920, height: 1080}}><Pic src={L('u_lock')} x={lockPos[0]} y={lockPos[1]} h={80} sc={lockK} rot={-12} /></div>}
        {/* thief */}
        {thOp > 0 && (
          <div style={{position: 'absolute', left: freeze, top: jump, width: 1920, height: 1080}}>
            <PB src={L1('burglar')} x={thX} by={850 + tiptoe} h={230} flip op={thOp} rot={scratch + lean} />
          </div>
        )}
        {f >= de && f < de + 10 && <Burst f={f} at={de} x={g.left + 262 * BK_S} y={g.top + 196 * BK_S} r={40} color={COL.yellow} />}
        {f >= sw && (
          <Svg op={fadeIn(f, sw, 6) * outF(f, sr + 30, 10)}>
            <g transform={`translate(${lockPos[0] + 40 + Math.sin((f - sw) / 2) * 10} ${lockPos[1] - 4}) rotate(-8)`}>
              <rect x={0} y={-8} width={110} height={16} rx={3} fill="#DDE3EE" stroke={NAVY} strokeWidth={3} />
              {Array.from({length: 9}).map((_, i) => <path key={i} d={`M ${6 + i * 11} 8 L ${11 + i * 11} 14 L ${16 + i * 11} 8`} fill="#DDE3EE" stroke={NAVY} strokeWidth={2} />)}
              <rect x={104} y={-14} width={30} height={28} rx={8} fill="#C9935A" stroke={NAVY} strokeWidth={3} />
            </g>
          </Svg>
        )}
        {f >= sw + 4 && f < sr + 4 && <Burst f={f} at={sw + 4 + Math.floor((f - sw - 4) / 6) * 6} x={lockPos[0] + 30} y={lockPos[1] + 6} r={30} color={COL.coral} />}
        {/* network analogs */}
        {f >= nt && (
          <div style={{position: 'absolute', left: 520, top: 380, width: 160, height: 90, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 12, boxSizing: 'border-box', transform: `scale(${pop(f, nt)})`, overflow: 'hidden', boxShadow: '0 5px 0 rgba(33,41,63,0.10)'}}>
            <div style={{height: 24, background: COL.yellow, borderBottom: `3px solid ${NAVY}`, display: 'flex', alignItems: 'center', paddingLeft: 8, gap: 6}}>
              <div style={{width: 14, height: 14, borderRadius: 7, background: COL.red, border: `2px solid ${NAVY}`, color: '#fff', fontSize: 11, fontWeight: 900, lineHeight: '11px', textAlign: 'center', fontFamily: FONT}}>!</div>
              <div style={{width: 90, height: 6, borderRadius: 3, background: NAVY, opacity: 0.5}} />
            </div>
            <div style={{margin: '8px 14px 0', height: 14, border: `2.5px solid ${NAVY}`, borderRadius: 5}} />
            <div style={{margin: '6px 14px 0', height: 14, border: `2.5px solid ${NAVY}`, borderRadius: 5}} />
          </div>
        )}
        {f >= nt + 6 && <Ic n="wall" x={960} y={425} s={90} sc={pop(f, nt + 6)} />}
        {f >= nt + 12 && <Ic n="eye" x={1360} y={425 + osc(f, 1.5, 2)} s={90} sc={pop(f, nt + 12)} />}
        <StepsRow f={f} at={[de, pv, dt]} labels={[['Deterrent', 'отпугивает'], ['Preventive', 'не пускает'], ['Detective', 'замечает']]} y={305} xs={[560, 960, 1360]} w={330} extra={['e.g. login banner', 'e.g. firewall', 'e.g. IDS']} extraAt={nt} />
        <TC f={f} a={bk} out={de - 6} term="Security controls" def="Safeguards that avoid, detect, counteract or minimize risks. By type: administrative, technical, physical (part 8)." hl={['avoid, detect, counteract or minimize']} ru="меры защиты: по виду — из части 8, теперь — по задаче" />
        <TC f={f} a={de} out={pv - 6} term="Deterrent" def="Discourages an attack, but cannot stop it completely." hl={['Discourages']} ru="отпугивает" />
        <TC f={f} a={pv} out={dt - 6} term="Preventive" def="Stops unauthorized activity from happening." hl={['Stops']} ru="не пускает" />
        <TC f={f} a={dt} term="Detective" def="Discovers a breach after it has happened." hl={['Discovers']} ru="замечает случившееся" />
      </>
    );
  },
  bot: (f) => {
    const bk = C('b32.bike'), st = C('b33.sticker'), de = C('b33.deter'), lk = C('b34.lock'), sr = C('b35.siren'), nt = C('b36.net');
    return B({
      pose: ps(f, [[0, 'explain'], [bk, 'explain'], [st, 'point'], [lk, 'point'], [sr, 'point'], [nt, 'explain'], [nt + 40, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [de + 30, 'surprised'], [lk, 'neutral'], [sr, 'surprised'], [nt, 'happy']]),
      gaze: gz(f, [[0, [1040, 750]], [st, [1040, 735]], [de + 30, [1350, 700]], [lk, [1146, 752]], [sr, [430, 515]], [nt, [960, 330]]]),
    });
  },
  stu: (f) => {
    const st = C('b33.sticker'), de = C('b33.deter'), sw = C('b35.saw'), sr = C('b35.siren');
    return S({
      pose: ps(f, [[0, 'idle'], [st, 'think'], [de + 30, 'idle'], [sw, 'panic'], [sr + 6, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [st, 'think'], [de + 30, 'surprised'], [sw, 'worried'], [sr + 6, 'happy']]),
      gaze: gz(f, [[0, [1040, 750]], [st + 10, [1390, 700]], [sw, [1146, 752]], [sr, [430, 515]]]),
      jump: hop(f, sr + 6, 14, 20),
    });
  },
};

/* =================================================================== 13 RESTORE: new lock, spare wheel, a barking light */
const SNS_H = 150, SNS_S = 150 / 301;
const restore: SceneDef = {
  id: 'restore',
  tint: ['#E0F7FA', '#B2EBF2'],
  Stage: ({f}) => {
    const br = C('b37.broke'), fx = C('b37.fix'), co = C('b37.corr'), av = C('b37.av'), wh = C('b38.wheel'), rc = C('b38.rec'), bu = C('b38.backup'), dg = C('b39.dog'), bk = C('b39.bark'), cp = C('b39.comp');
    const aOut = prog(f, dg - 10, 10);
    const gA = bikeGeo(720);
    const lockPos: P2 = [gA.front[0] + 6, gA.front[1] - 26];
    // thief grabs the front wheel at br+16, runs right and fades by x 1200
    const run = prog(f, br + 20, 30, lin);
    const thX = lerp(1060, 1230, run);
    const thOp = fadeIn(f, br - 4, 6) * outF(f, br + 40, 10);
    const grab = prog(f, br + 12, 10);
    const loose: P2 | undefined = f >= br + 12 && f < br + 52 ? [lerp(gA.front[0], thX - 70, grab), lerp(gA.front[1], 760, grab) + (run > 0 ? Math.sin(run * 20) * 3 : 0)] : undefined;
    const roll = prog(f, wh, 26, eOut);
    const spare: P2 | undefined = f >= wh && roll < 1 ? [lerp(1120, gA.front[0], roll), gA.front[1]] : undefined;
    const ride = f >= wh + 30 ? Math.sin(clamp01((f - wh - 30) / 40) * Math.PI) * 40 : 0;
    const spin = (f >= wh ? -(f - wh) * 9 : 0) + (f >= wh + 30 && f < wh + 70 ? -ride * 2 : 0);
    const newLock = f >= fx ? lockPos[1] + dropY(f, fx, 190, 12) : 0;
    const zap = prog(f, av + 10, 12);
    const virusK = f < av + 22 ? 1 : 1 - prog(f, av + 22, 10);
    const scrGreen = f >= av + 26;
    // part B
    const gB = bikeGeo(620);
    const snsL = 1108, snsT = 425, snsW = wOf(L('sensor_light'), SNS_H);
    const beamOn = f >= bk + 30;
    const thB = f < bk + 8 ? 1430 : f < bk + 34 ? lerp(1430, 1390, prog(f, bk + 8, 22)) : lerp(1390, 1500, prog(f, bk + 40, 18, (x) => x * x));
    const thBOp = fadeIn(f, bk + 8, 8) * outF(f, bk + 48, 10);
    const jumpB = hop(f, bk + 34, 12, 30);
    return (
      <>
        {/* ---------------- part A */}
        <Grp op={1 - aOut}>
          <div style={{position: 'absolute', left: ride, top: 0, width: 1920, height: 1080}}>
            <Bike cx={720} spin={spin} front={f < br + 12 ? 1 : roll >= 1 ? 1 : 0} frontAt={loose ?? spare} frontRot={spare ? -(f - wh) * 12 : undefined} />
            {f < br + 30 && (
              f < br + 4 ? <Pic src={L('u_lock')} x={lockPos[0]} y={lockPos[1]} h={80} rot={-12} /> : (
                <Split f={f} a={br + 4} x={lockPos[0]} y={lockPos[1]} w={80} h={84}>
                  <Img src={staticFile(L('u_lock') + '.png')} style={{width: 80, height: 84, transform: 'rotate(-12deg)'}} />
                </Split>
              )
            )}
            {f >= fx && <Pic src={L('u_lock')} x={lockPos[0]} y={newLock} h={80} rot={-12} op={fadeIn(f, fx, 4)} style={{filter: glowF(COL.green, pulse(f, fx + 12, 2, 12))}} />}
          </div>
          <Burst f={f} at={br + 4} x={lockPos[0]} y={lockPos[1]} r={46} color={COL.red} />
          <Burst f={f} at={fx + 12} x={lockPos[0]} y={lockPos[1]} r={40} color={COL.green} />
          {thOp > 0 && <PB src={L1('burglar')} x={thX} by={850} h={220} flip={f < br + 16} op={thOp} rot={f >= br + 20 ? -4 : 0} />}
          {f >= av && (
            <>
              <Ic n="laptop" x={1300} y={570} s={250} sc={pop(f, av)} />
              <Svg>
                <rect x={1234} y={486} width={132} height={85} rx={8} fill={scrGreen ? '#9BE38A' : '#DCE6F5'} opacity={0.95} />
                {scrGreen && <Tick x={1300} y={529} k={pop(f, av + 26)} s={1.6} />}
              </Svg>
              {virusK > 0 && <Ic n="virus" x={1300} y={529} s={82} sc={pop(f, av + 2) * virusK} rot={f * 2} />}
              {f >= av + 8 && zap < 1 && <Ic n="shield" x={lerp(1470, 1320, zap)} y={lerp(400, 515, zap)} s={100} />}
            </>
          )}
          <Burst f={f} at={av + 22} x={1300} y={529} r={85} color={COL.green} />
          {f >= bu && (
            <>
              <Ic n="hdd" x={1500} y={760} s={120} sc={pop(f, bu)} />
              <Svg>
                {[0, 1, 2].map((i) => {
                  const t = prog(f, bu + 8 + i * 6, 18);
                  if (t <= 0 || t >= 1) return null;
                  const [x, y] = arcPt(t, 1500, 725, 1300, 545, 90);
                  return <g key={i} transform={`translate(${x} ${y}) rotate(${t * 30})`}><rect x={-14} y={-18} width={28} height={36} rx={4} fill="#fff" stroke={NAVY} strokeWidth={3} /><rect x={-8} y={-8} width={16} height={4} rx={2} fill="#C2CCDC" /><rect x={-8} y={0} width={12} height={4} rx={2} fill="#C2CCDC" /></g>;
                })}
              </Svg>
            </>
          )}
          <Burst f={f} at={bu + 30} x={1300} y={535} r={70} color={COL.yellow} />
          <Chip f={f} a={co} x={720} y={470} en="Corrective" ru="исправить вред" dot={COL.green} />
          <Chip f={f} a={rc} x={720} y={390} en="Recovery" ru="вернуть норму" dot={COL.blue} />
        </Grp>
        {/* ---------------- part B */}
        {f >= dg && (
          <>
            <Bike cx={620} spin={0} op={fadeIn(f, dg, 8)} />
            <PB src={L('doghouse')} x={960 + shake(f, dg + 12, 16, 5)} by={850} h={230} sc={pop(f, dg + 4, 170, 12)} />
            <NoSign f={f} at={dg + 12} x={960} y={750} size={150} />
          </>
        )}
        {f >= bk && (
          <>
            <Svg op={fadeIn(f, bk, 6)}>
              <rect x={1120} y={545} width={16} height={305} rx={5} fill="#9AA6C2" stroke={NAVY} strokeWidth={4} />
              {beamOn && <path d={`M ${snsL + 230 * SNS_S} ${snsT + 70 * SNS_S} L ${thB - 140} 850 L ${thB + 120} 850 L ${snsL + 330 * SNS_S} ${snsT + 30 * SNS_S} Z`} fill="#FFF3A6" opacity={0.45 * outF(f, bk + 70, 14)} />}
            </Svg>
            <div style={{position: 'absolute', left: shake(f, bk + 30, 24, 4), top: 0, width: 1920, height: 1080}}>
              <Img src={staticFile(L('sensor_light') + '.png')} style={{position: 'absolute', left: snsL, top: snsT, width: snsW, height: SNS_H, transform: `scale(${pop(f, bk, 170, 12)})`, transformOrigin: '10% 60%', filter: beamOn ? glowF('#FFE27A', 0.6 * outF(f, bk + 70, 14)) : undefined}} />
            </div>
            <Svg><circle cx={snsL + 175 * SNS_S} cy={snsT + 230 * SNS_S} r={6} fill={COL.red} opacity={f >= bk + 20 && f < bk + 34 && Math.floor((f - bk) / 4) % 2 === 0 ? 1 : 0} /></Svg>
            {thBOp > 0 && <div style={{position: 'absolute', left: 0, top: jumpB, width: 1920, height: 1080}}><PB src={L1('burglar')} x={thB} by={850 + (f < bk + 34 ? -Math.abs(Math.sin((f - bk) / 4)) * 6 : 0)} h={210} flip={f < bk + 38} op={thBOp} /></div>}
            <Bubble f={f} at={bk + 32} x={1360} y={396} text="WOOF! WOOF!" size={40} tail="down-left" />
          </>
        )}
        <Chip f={f} a={cp} x={760} y={470} en="Compensative" ru="замена нужной меры" dot={COL.purple} />
        <TC f={f} a={co} out={rc - 6} term="Corrective" def="Counteracts the damage and restores protection — e.g. antivirus removes the virus." hl={['Counteracts the damage']} ru="исправить вред" />
        <TC f={f} a={rc} out={cp - 6} term="Recovery" def="Brings resources back to normal — e.g. restore from backup." hl={['back to normal']} ru="вернуть норму" />
        <TC f={f} a={cp} term="Compensative" def="An alternative when the ideal control is not possible." hl={['alternative']} ru="замена, когда нужной меры нет" />
      </>
    );
  },
  bot: (f) => {
    const br = C('b37.broke'), fx = C('b37.fix'), av = C('b37.av'), wh = C('b38.wheel'), bu = C('b38.backup'), dg = C('b39.dog'), bk = C('b39.bark'), cp = C('b39.comp');
    return B({
      pose: ps(f, [[0, 'explain'], [br, 'explain'], [fx, 'point'], [av, 'point'], [wh, 'cheer'], [bu, 'point'], [dg, 'think'], [bk, 'point'], [cp, 'explain']]),
      emo: em(f, [[0, 'neutral'], [br, 'worried'], [fx, 'neutral'], [wh, 'happy'], [bu, 'neutral'], [dg, 'think'], [bk, 'neutral'], [bk + 34, 'happy']]),
      gaze: gz(f, [[0, [720, 750]], [br, [900, 760]], [fx, [828, 750]], [av, [1300, 560]], [wh, [828, 778]], [bu, [1500, 740]], [dg, [960, 760]], [bk, [1220, 500]], [cp, [760, 600]]]),
    });
  },
  stu: (f) => {
    const br = C('b37.broke'), wh = C('b38.wheel'), dg = C('b39.dog'), bk = C('b39.bark');
    return S({
      pose: ps(f, [[0, 'idle'], [br, 'panic'], [br + 50, 'idle'], [wh + 30, 'thumb'], [dg + 12, 'shrug'], [bk + 34, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [br, 'worried'], [br + 50, 'neutral'], [wh + 30, 'happy'], [dg + 12, 'surprised'], [bk + 34, 'happy']]),
      gaze: gz(f, [[0, [720, 750]], [br, [1000, 760]], [wh, [828, 778]], [dg, [960, 760]], [bk + 30, [1390, 700]]]),
      jump: hop(f, bk + 36, 14, 22),
    });
  },
};

/* =================================================================== 14 SCAN: the coach with a clipboard */
const GL_H = 260, GL_S = 260 / 295;
const glGeo = (cx: number) => {
  const w = wOf(L('goal_net'), GL_H), left = cx - w / 2, top = 850 - GL_H;
  return {w, left, top, tear: [left + 137 * GL_S, top + 210 * GL_S] as P2, post: [left + 45 * GL_S, top + 150 * GL_S] as P2, right: left + w};
};
const Pitch: React.FC<{op?: number}> = ({op = 1}) => (
  <Svg op={op}>
    <rect x={380} y={830} width={1180} height={22} rx={6} fill="#7CCB66" stroke={NAVY} strokeWidth={4} />
    <line x1={392} y1={846} x2={1548} y2={846} stroke="#fff" strokeWidth={3} opacity={0.8} />
  </Svg>
);
const scan: SceneDef = {
  id: 'scan',
  tint: ['#E8F5E9', '#C8E6C9'],
  Stage: ({f}) => {
    const co = C('b40.coach'), ho = C('b40.hole'), vs = C('b41.vs'), li = C('b41.list'), it = C('b42.intr'), cr = C('b42.cred'), mo = C('b42.more');
    const g = glGeo(860);
    const coachX = f < it + 4 ? 530 : lerp(530, 600, prog(f, it + 4, 10)) - 70 * prog(f, it + 40, 14);
    const walk = f >= co && f < it ? Math.abs(Math.sin((f - co) / 6)) * -4 : 0;
    const kick = it + 14;
    const tilt = f >= kick ? 6 * Math.sin(clamp01((f - kick) / 24) * Math.PI) * (f < kick + 24 ? 1 : 0) : 0;
    const xray = f >= cr + 10 && f < cr + 46 ? Math.min(prog(f, cr + 10, 6), outF(f, cr + 40, 6)) : 0;
    const magT = prog(f, ho + 2, 40, lin);
    const magX = lerp(g.left + 40, g.right - 40, (Math.sin(magT * Math.PI * 2 - Math.PI / 2) + 1) / 2);
    const fb = (i: number) => soft(f, ho + 14 + i * 10, 140) * outF(f, vs + 4, 10);
    const sr = (i: number) => soft(f, li + i * 8, 140);
    const cardT = prog(f, cr + 2, 14);
    const qk = f < mo ? 1 : -pop(f, mo + 4);
    const rows = [
      {en: 'Hole in the net', ru: 'дыра в сетке', k: fb(0), pos: 0, tick: 0},
      {en: 'Loose post', ru: 'штанга шатается', k: fb(1), pos: 1, tick: 0},
      {en: 'Old software', ru: 'старые программы', k: sr(0), pos: 0, tick: pop(f, li + 6)},
      {en: 'Open ports', ru: 'открытые порты', k: sr(1), pos: 1, tick: pop(f, li + 14), q: f >= li + 8 ? qk : 0},
      {en: 'Default passwords', ru: 'простые пароли', k: sr(2), pos: 2, tick: pop(f, li + 22)},
      {en: 'Tripwire: settings', ru: 'настройки против правил', k: soft(f, cr + 16, 140), pos: 3, tick: pop(f, cr + 22)},
      {en: 'L0phtCrack: passwords', ru: 'проверка паролей', k: soft(f, cr + 24, 140), pos: 4, tick: pop(f, cr + 30)},
    ];
    return (
      <>
        <Cam0 f={f} k={[[ho, 1.04], [vs, 1]]} ox={860} oy={740} d={20}>
          {f >= co && (
            <div style={{position: 'absolute', left: shake(f, kick, 16, 5), top: 0, width: 1920, height: 1080, transform: `rotate(${tilt}deg) scale(${pop(f, co, 160, 13)})`, transformOrigin: `${g.right}px 850px`, opacity: 1 - 0.4 * xray, filter: xray > 0 ? `sepia(1) hue-rotate(170deg) saturate(${1 + 2 * xray})` : undefined}}>
              <PB src={L('goal_net')} x={860} by={850} h={GL_H} />
              <Svg>
                {f >= ho + 10 && [g.tear, [g.post[0], g.post[1] - 20] as P2].map(([x, y], i) => (
                  <circle key={i} cx={x} cy={y} r={38 * pop(f, ho + 10 + i * 8)} fill="none" stroke={COL.red} strokeWidth={5} strokeDasharray="10 7" strokeDashoffset={-f} />
                ))}
                {xray > 0 && [800, 960].map((x, i) => <path key={i} d={`M ${x - 18} 600 L ${x - 6} 616 L ${x + 6} 602 L ${x + 18} 620`} stroke={COL.red} strokeWidth={5} fill="none" opacity={xray} style={{filter: glowF(COL.red, xray)}} />)}
              </Svg>
            </div>
          )}
          {f >= ho && f < ho + 46 && <Ic n="search" x={magX} y={700 + Math.sin(magT * Math.PI * 4) * 30} s={110} sc={pop(f, ho)} rot={-10} />}
        </Cam0>
        {f >= kick && f < kick + 22 && <Burst f={f} at={kick} x={g.post[0]} y={820} r={50} color="#B9C2D3" />}
        <Pitch op={f >= co ? fadeIn(f, co, 6) : 0} />
        {f >= co && <PB src={L('coach')} x={coachX} by={850 + walk} h={250} sc={pop(f, co + 4, 170, 13)} rot={f >= kick - 4 && f < kick + 8 ? -6 : 0} />}
        {f >= cr + 2 && <Ic n="idcard" x={lerp(1150, coachX + 60, cardT)} y={lerp(420, 700, cardT) - 60 * Math.sin(cardT * Math.PI)} s={70} rot={cardT * 360} />}
        {f >= co + 6 && (
          <Clipboard x={1340} y={545} w={440} h={450} title="Nessus" titleRu="сканер уязвимостей" sc={pop(f, co + 6)} rows={rows} inset={20} glow={pulse(f, mo + 6, 1, 18)} />
        )}
        <TC f={f} a={vs} out={it - 6} term="Vulnerability scanner" def="Assesses computers, networks or applications for weaknesses. Types: network, application, web application." hl={['for weaknesses']} ru="ищет слабые места по списку" />
        <TC f={f} a={it} out={cr - 6} term="Intrusive scan" def="Tries to exploit the weakness — may even crash the target." hl={['Tries to exploit']} ru="пробует дыру на деле" />
        <TC f={f} a={cr} term="Credentialed scan" def="Logs in with a username and password: more information, fewer false positives and negatives." hl={['Logs in']} ru="входит с паролем: видит больше, ошибается реже" />
      </>
    );
  },
  bot: (f) => {
    const co = C('b40.coach'), ho = C('b40.hole'), li = C('b41.list'), it = C('b42.intr'), cr = C('b42.cred'), mo = C('b42.more');
    return B({
      pose: ps(f, [[0, 'explain'], [co, 'point'], [ho, 'explain'], [li, 'point'], [it, 'explain'], [cr, 'point'], [mo, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [it + 14, 'surprised'], [cr, 'neutral'], [mo, 'happy']]),
      gaze: gz(f, [[0, [860, 700]], [co, [530, 700]], [ho, [860, 720]], [li, [1340, 545]], [it, [700, 760]], [cr, [600, 700]], [mo, [1340, 545]]]),
    });
  },
  stu: (f) => {
    const ho = C('b40.hole'), it = C('b42.intr'), mo = C('b42.more');
    return S({
      pose: ps(f, [[0, 'think'], [ho, 'idle'], [it + 14, 'panic'], [it + 50, 'idle'], [mo, 'thumb']]),
      emo: em(f, [[0, 'think'], [ho, 'neutral'], [it + 14, 'worried'], [it + 50, 'neutral'], [mo, 'happy']]),
      gaze: gz(f, [[0, [860, 700]], [ho, [1340, 545]], [it, [860, 720]], [mo, [1340, 545]]]),
    });
  },
};

/* =================================================================== 15 PENTEST: a real shot, with permission */
const pentest: SceneDef = {
  id: 'pentest',
  tint: ['#FFF3E0', '#FFE0B2'],
  Stage: ({f}) => {
    const on = C('b43.only'), pn = C('b43.pen'), pm = C('b43.perm'), kk = C('b43.kick'), gl = C('b43.goal'), fr = C('b43.far'), ask = C('s06.ask'), et = C('b44.ethic');
    const aOut = prog(f, ask - 10, 8);
    const GH = 290, GS = 290 / 295, gw = wOf(L('goal_net'), GH), gLeft = 1010 - gw / 2, gTop = 850 - GH;
    const tear: P2 = [gLeft + 137 * GS, gTop + 210 * GS];
    const kT = prog(f, kk + 6, 12, lin);
    const rollA = Math.max(fr, gl + 12);
    const rT = prog(f, rollA, 34, lin);
    const goalOut = Math.max(fr, gl + 30);
    let ball: P2 = [732, 822];
    if (f >= kk + 6) ball = arcPt(kT, 732, 822, tear[0], tear[1], 90);
    if (f >= kk + 18) ball = [lerp(tear[0], 1150, prog(f, kk + 18, 12)), lerp(tear[1], 826, prog(f, kk + 18, 12))];
    if (f >= rollA) ball = [lerp(1150, 1392, rT), 826];
    const bulge = pulse(f, kk + 18, 1, 14);
    const srvFlash = f >= rollA + 34 ? 0.5 + 0.5 * Math.sin((f - rollA) / 3) : 0;
    const swing = f >= kk && f < kk + 12 ? -6 * Math.sin(((f - kk) / 12) * Math.PI) : 0;
    const stamp = f >= pm + 10 ? 1.6 - 0.6 * pop(f, pm + 10, 260, 12) : 0;
    const ethicChips: [string, string][] = [['Utilitarian', 'важны последствия'], ['Rights', 'права человека'], ['Common good', 'польза всем']];
    return (
      <>
        <Pitch op={1} />
        {/* ---------------- part A */}
        <Grp op={1 - aOut}>
          {f >= on && <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${1 + 0.03 * bulge})`, transformOrigin: `${tear[0]}px ${tear[1]}px`}}><PB src={L('goal_net')} x={1010} by={850} h={GH} sc={pop(f, on, 160, 13)} /></div>}
          {f >= on + 6 && <Svg><circle cx={tear[0]} cy={tear[1]} r={38 + 3 * Math.sin(f / 4)} fill="none" stroke={COL.red} strokeWidth={5} strokeDasharray="10 7" strokeDashoffset={-f} opacity={outF(f, kk + 18, 8)} /></Svg>}
          {f >= on + 10 && (
            <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: outF(f, kk, 8)}}>
              <Ic n="docBad" x={tear[0]} y={505 + osc(f, 1.4, 3)} s={50} sc={pop(f, on + 10)} />
            </div>
          )}
          {f >= rollA - 4 && (
            <>
              <Svg op={fadeIn(f, rollA - 4, 6)}>
                <line x1={1196} y1={834} x2={1396} y2={834} stroke="#8E5E30" strokeWidth={4} strokeDasharray="12 9" />
                {[1250, 1300, 1350].map((x, i) => <line key={x} x1={x} y1={814} x2={x} y2={830} stroke={ball[0] >= x ? COL.red : '#8E5E30'} strokeWidth={5} strokeLinecap="round" />)}
              </Svg>
              <PB src={PO('l13_3')} x={1450} by={850} h={110} sc={pop(f, rollA - 4)} filter={glowF(COL.red, srvFlash)} />
            </>
          )}
          {f >= on && <PB src={L('striker')} x={560} by={850 + (f >= pn && f < kk ? osc(f, 0.5, 4) : 0)} h={270} sc={pop(f, on + 4, 170, 13)} rot={swing} />}
          {f >= on && f < rollA + 60 && (
            <Svg>
              <g transform={`translate(${ball[0]} ${ball[1]}) rotate(${f * 12})`}>
                <circle r={26} fill="#fff" stroke={NAVY} strokeWidth={4} />
                <path d="M 0 -9 L 9 -3 L 6 8 L -6 8 L -9 -3 Z" fill={NAVY} />
                <path d="M 0 -9 L 0 -24 M 9 -3 L 23 -8 M 6 8 L 14 21 M -6 8 L -14 21 M -9 -3 L -23 -8" stroke={NAVY} strokeWidth={2.5} />
              </g>
              {f >= kk + 6 && f < kk + 18 && [0, 1, 2].map((i) => <line key={i} x1={ball[0] - 36 - i * 4} y1={ball[1] - 10 + i * 10} x2={ball[0] - 60 - i * 6} y2={ball[1] - 6 + i * 10} stroke={NAVY} strokeWidth={4} strokeLinecap="round" opacity={0.6} />)}
            </Svg>
          )}
          {f >= pm && (
            <div style={{position: 'absolute', left: 490, top: 370, width: 140, height: 180, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 8, boxSizing: 'border-box', transform: `scale(${pop(f, pm)}) rotate(-3deg)`, boxShadow: '0 6px 0 rgba(33,41,63,0.12)'}}>
              <svg width={132} height={172} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
                {[24, 44, 64, 84].map((y, i) => <rect key={y} x={16} y={y} width={i % 2 ? 70 : 96} height={7} rx={3} fill="#C2CCDC" />)}
                <path d="M 18 124 Q 30 104 42 124 T 66 120 T 90 118" stroke={COL.blue} strokeWidth={3.5} fill="none" strokeLinecap="round" />
                {stamp > 0 && <g transform={`translate(98 132) scale(${stamp}) rotate(-14)`}><circle r={24} fill="none" stroke={COL.green} strokeWidth={5} /><path d="M -10 0 L -3 8 L 11 -9" stroke={COL.green} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>}
              </svg>
            </div>
          )}
          <Burst f={f} at={kk + 18} x={tear[0]} y={tear[1]} r={70} color={COL.yellow} />
          <BigText f={f} at={gl} x={1010} y={500} text="GOAL!" size={70} color={COL.yellow} out={goalOut} />
        </Grp>
        {/* ---------------- part B */}
        {f >= ask && (
          <>
            <PB src={L('striker')} x={760} by={850} h={270} sc={pop(f, ask, 170, 13)} />
            <PB src={K('hacker')} x={1160} by={850} h={280} sc={pop(f, ask + 5, 170, 13)} filter={f >= et ? `brightness(${1 - 0.2 * prog(f, et, 10)})` : undefined} />
            <BigText f={f} at={ask + 10} x={990} y={700} text="=" size={90} color={COL.blue} />
            {f >= et && <div style={{position: 'absolute', left: 0, top: dropY(f, et, 80, 10), width: 1920, height: 1080, filter: glowF(COL.green, 0.5 + 0.3 * Math.sin((f - et) / 6))}}><Ic n="shield" x={772} y={668} s={80} op={fadeIn(f, et, 4)} /></div>}
            {ethicChips.map(([en, ru], i) => {
              const a = et + 10 + i * 6;
              if (f < a) return null;
              const cx = [560, 960, 1360][i];
              return (
                <div key={i} style={{position: 'absolute', left: cx - 170, top: 260, width: 340, height: 80, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 16, boxSizing: 'border-box', transform: `scale(${pop(f, a, 180, 13)})`, fontFamily: FONT, boxShadow: '0 5px 0 rgba(33,41,63,0.10)'}}>
                  <div style={{position: 'absolute', left: 8, top: 6, width: 70, height: 62}}>
                    {i === 0 && (
                      <svg width={70} height={62}>
                        {[0, 1, 2, 3].map((k) => {
                          const fall = clamp01((f - a - 8 - k * 4) / 8);
                          return <rect key={k} x={8 + k * 15} y={14} width={9} height={36} rx={2} fill={[COL.coral, COL.yellow, COL.teal, COL.purple][k]} stroke={NAVY} strokeWidth={2.5} transform={`rotate(${55 * fall} ${17 + k * 15} 50)`} />;
                        })}
                      </svg>
                    )}
                    {i === 1 && (
                      <div style={{position: 'relative', width: 70, height: 62}}>
                        <Ic n="user" x={28} y={32} s={52} />
                        <Ic n="shield" x={52} y={44} s={28} />
                      </div>
                    )}
                    {i === 2 && <Img src={staticFile(PO('l02_4') + '.png')} style={{position: 'absolute', left: 2, top: 12, width: wOf(PO('l02_4'), 42), height: 42}} />}
                  </div>
                  <div style={{position: 'absolute', left: 84, right: 8, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', whiteSpace: 'nowrap'}}>
                    <div style={{fontSize: 27, fontWeight: 800, color: NAVY, lineHeight: 1.08}}>{en}</div>
                    <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.15}}>{ru}</div>
                  </div>
                </div>
              );
            })}
          </>
        )}
        <TC f={f} a={pn} out={ask - 6} term="Penetration testing" def="Simulates a real attack, with permission, to see how well the organization would tolerate it." hl={['Simulates a real attack, with permission']} ru="настоящая атака с разрешения" />
        <TC f={f} a={et} term="Ethics" def="A specialist has the same skills as a cybercriminal — ethics sets you apart." hl={['the same skills']} ru="навыки те же — отличает этика" />
      </>
    );
  },
  bot: (f) => {
    const on = C('b43.only'), pn = C('b43.pen'), pm = C('b43.perm'), gl = C('b43.goal'), fr = C('b43.far'), s06 = LS('s06'), et = C('b44.ethic');
    return B({
      pose: ps(f, [[0, 'explain'], [on, 'point'], [pn, 'explain'], [pm, 'point'], [gl, 'cheer'], [Math.max(fr, gl + 12), 'point'], [s06, 'idle'], [et, 'explain']]),
      emo: em(f, [[0, 'neutral'], [gl, 'happy'], [s06, 'neutral'], [et, 'proud']]),
      gaze: gz(f, [[0, [900, 700]], [on, [916, 766]], [pm, [560, 460]], [gl, [1010, 600]], [Math.max(fr, gl + 12), [1300, 820]], [s06, STU_EYE()], [et, [960, 600]]]),
    });
  },
  stu: (f) => {
    const gl = C('b43.goal'), ask = C('s06.ask'), et = C('b44.ethic');
    return S({
      pose: ps(f, [[0, 'idle'], [gl, 'thumb'], [ask, 'hand'], [et, 'think'], [et + 50, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [gl, 'happy'], [ask, 'surprised'], [et, 'think'], [et + 50, 'happy']]),
      gaze: gz(f, [[0, [900, 700]], [gl, [1010, 600]], [ask, BOT_EYE()], [et, [960, 600]]]),
      jump: hop(f, gl + 2, 16, 30),
    });
  },
};

/* =================================================================== 16 PHASES: the route and the snowball fight */
const STX = [520, 820, 1120, 1420];
const phases: SceneDef = {
  id: 'phases',
  tint: ['#EDE7F6', '#D1C4E9'],
  Stage: ({f}) => {
    const p = [C('b45.p1'), C('b45.p2'), C('b45.p3'), C('b45.p4')], sn = C('b46.snow'), rd = C('b46.red'), bl = C('b46.blue');
    const aOut = prog(f, sn - 10, 10);
    const road = prog(f, p[0], 14);
    let wx = STX[0] - 90;
    for (let i = 1; i < 4; i++) wx = lerp(wx, STX[i] - 90, prog(f, p[i], 20));
    const walking = [1, 2, 3].some((i) => f >= p[i] && f < p[i] + 20);
    const flagY = (i: number) => lerp(592, 290, soft(f, p[i] + 2, 120));
    const balls = [0, 1, 2].map((i) => rd + 8 + i * 12);
    const back = bl + 10;
    const whistle = bl + 25;
    return (
      <>
        {/* ---------------- part A */}
        <Grp op={1 - aOut}>
          <Svg>
            {road > 0 && (
              <>
                <path d={qPath(420, 590, 980, 576, 1540, 590, road)} stroke={NAVY} strokeWidth={58} fill="none" strokeLinecap="round" />
                <path d={qPath(420, 590, 980, 576, 1540, 590, road)} stroke="#9AA6C2" strokeWidth={50} fill="none" strokeLinecap="round" />
                <path d={qPath(420, 590, 980, 576, 1540, 590, road)} stroke="#fff" strokeWidth={5} fill="none" strokeDasharray="20 16" />
              </>
            )}
            {STX.map((x, i) => (f >= p[i] ? <rect key={i} x={x - 5} y={flagY(i)} width={10} height={592 - flagY(i)} rx={3} fill="#8E5E30" stroke={NAVY} strokeWidth={2.5} /> : null))}
          </Svg>
          {STX.map((x, i) => {
            if (f < p[i]) return null;
            const y = flagY(i);
            const fw = wOf(PO('l07_2'), 120);
            return (
              <div key={i} style={{position: 'absolute', left: x + 5, top: y, width: fw, height: 120, transform: `rotate(${osc(f, 1.2, 2, i)}deg)`, transformOrigin: '0% 50%'}}>
                <Img src={staticFile(PO('l07_2') + '.png')} style={{position: 'absolute', left: 0, top: 0, width: fw, height: 120}} />
                <div style={{position: 'absolute', left: 0, top: 18, width: fw - 8, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 50, color: NAVY}}>{i + 1}</div>
              </div>
            );
          })}
          {f >= p[0] && <Ic n="doc" x={520} y={712} s={130} sc={pop(f, p[0] + 4)} />}
          {f >= p[0] + 10 && <Svg><Tick x={566} y={750} k={pop(f, p[0] + 10)} s={1.4} /></Svg>}
          {f >= p[1] && <Pic src={PO('l02_10')} x={790} y={712} h={125} sc={pop(f, p[1] + 4)} rot={f >= p[1] + 10 && f < p[1] + 40 ? Math.sin((f - p[1]) / 5) * 10 : 0} />}
          {f >= p[1] && <TagM f={f} a={p[1] + 10} x={918} y={712} t="Nmap" />}
          {f >= p[2] && (
            <Svg>
              {(() => {
                const t = prog(f, p[2] + 4, 16, eOut);
                const x = lerp(1075, 1105, t);
                return (
                  <g transform={`translate(${x} 712) rotate(${t * 200}) scale(1.5)`}>
                    <circle r={30} fill="#fff" stroke={NAVY} strokeWidth={4} />
                    <path d="M 0 -10 L 10 -3 L 6 9 L -6 9 L -10 -3 Z" fill={NAVY} />
                  </g>
                );
              })()}
              {f < p[2] + 30 && [0, 1, 2].map((i) => <line key={i} x1={1020 - i * 4} y1={698 + i * 12} x2={990 - i * 6} y2={698 + i * 12} stroke={NAVY} strokeWidth={4} strokeLinecap="round" opacity={0.6 * outF(f, p[2] + 22, 8)} />)}
            </Svg>
          )}
          {f >= p[2] && <TagM f={f} a={p[2] + 10} x={1256} y={712} t="Metasploit" />}
          {f >= p[3] && (
            <Svg>
              <g transform={`translate(1420 ${712 + 24 * (1 - prog(f, p[3] + 4, 14))}) scale(${1.3 * pop(f, p[3] + 4)}) translate(-50 -50)`}>
                <path d="M20 8 H62 L82 28 V92 H20 Z" fill="#fff" stroke={NAVY} strokeWidth={3.6} strokeLinejoin="round" />
                <path d="M62 8 V28 H82" fill="#DDE3EE" stroke={NAVY} strokeWidth={3.6} strokeLinejoin="round" />
                <rect x={30} y={36} width={38} height={5} rx={2.5} fill="#B8C4DA" />
                <rect x={30} y={46} width={28} height={5} rx={2.5} fill="#B8C4DA" />
                <rect x={30} y={72} width={9} height={14} fill={COL.blue} stroke={NAVY} strokeWidth={2} />
                <rect x={43} y={64} width={9} height={22} fill={COL.coral} stroke={NAVY} strokeWidth={2} />
                <rect x={56} y={56} width={9} height={30} fill={COL.green} stroke={NAVY} strokeWidth={2} />
              </g>
            </Svg>
          )}
          {f >= p[0] + 6 && <PB src={L('striker')} x={wx} by={594 + (walking ? -Math.abs(Math.sin(f / 3)) * 6 : 0)} h={160} sc={pop(f, p[0] + 6)} />}
          <Chip f={f} a={p[0] + 6} x={520} y={812} w={280} en="Planning" ru="правила" size={26} />
          <Chip f={f} a={p[1] + 6} x={820} y={812} w={280} en="Discovery" ru="разведка" size={26} />
          <Chip f={f} a={p[2] + 6} x={1120} y={812} w={280} en="Attack" ru="атака" size={26} />
          <Chip f={f} a={p[3] + 6} x={1420} y={812} w={280} en="Reporting" ru="отчёт" size={26} />
        </Grp>
        {/* ---------------- part B */}
        {f >= sn && (
          <>
            <PB src={L('snow_red')} x={600} by={850} h={240} sc={pop(f, sn, 170, 13)} rot={balls.some((b) => f >= b - 4 && f < b + 2) ? -5 : 0} />
            <PB src={L('snow_fort')} x={1110} by={850 + (f >= bl && f < back ? 10 : 0)} h={220} sc={pop(f, sn + 5, 170, 13)} />
            <PB src={L('referee')} x={1435} by={850} h={230} sc={pop(f, sn + 10, 170, 13)} rot={f >= whistle && f < whistle + 20 ? osc(f, 0.3, 3) : 0} />
            <Svg>
              {balls.map((b, i) => {
                const t = prog(f, b, 16, lin);
                if (t <= 0 || t >= 1) return null;
                const [x, y] = arcPt(t, 700, 650, 990 + i * 20, 700 - i * 14, 100);
                return <circle key={i} cx={x} cy={y} r={15} fill="#fff" stroke={NAVY} strokeWidth={3.5} />;
              })}
              {f >= back && prog(f, back, 18, lin) < 1 && (() => {
                const [x, y] = arcPt(prog(f, back, 18, lin), 1000, 640, 712, 682, 90);
                return <circle cx={x} cy={y} r={15} fill="#fff" stroke={NAVY} strokeWidth={3.5} />;
              })()}
              {f >= whistle && f < whistle + 40 && [0, 1, 2].map((i) => {
                const t = ((f - whistle) / 20 + i / 3) % 1;
                return <path key={i} d={`M ${1395 - 10 - 30 * t} ${700 - 20 * t} q 6 -8 12 0 t 12 0`} stroke={NAVY} strokeWidth={3.5} fill="none" opacity={1 - t} />;
              })}
            </Svg>
            {balls.map((b, i) => <Burst key={i} f={f} at={b + 16} x={990 + i * 20} y={700 - i * 14} r={30} color="#fff" />)}
            <Burst f={f} at={back + 18} x={712} y={682} r={30} color="#fff" />
          </>
        )}
        <Chip f={f} a={rd} x={600} y={560} en="Red team" ru="нападает" dot={COL.red} />
        <Chip f={f} a={bl} x={1110} y={580} en="Blue team" ru="защищается" dot={COL.blue} />
        <Chip f={f} a={whistle} x={1445} y={470} en="White team" ru="судья" dot="#fff" />
        <TC f={f} a={p[0]} out={sn - 6} term="Pen test phases" def="Planning (rules of engagement) → Discovery (reconnaissance) → Attack → Reporting." hl={[['Planning', p[0] + 6], ['Discovery', p[1]], ['Attack', p[2]], ['Reporting', p[3]]]} ru="правила → разведка → атака → отчёт" />
        <TC f={f} a={sn} term="Red team vs Blue team" def="Longer exercises: the red team attacks, the blue team defends; a white team referees." hl={[['red team attacks', rd], ['blue team defends', bl], ['white team referees', whistle]]} ru="красные нападают, синие защищаются" />
      </>
    );
  },
  bot: (f) => {
    const p = [C('b45.p1'), C('b45.p2'), C('b45.p3'), C('b45.p4')], sn = C('b46.snow'), rd = C('b46.red'), bl = C('b46.blue');
    return B({
      pose: ps(f, [[0, 'explain'], [p[0], 'point'], [p[1], 'explain'], [p[3], 'point'], [sn, 'cheer'], [rd, 'point'], [bl, 'point']]),
      emo: em(f, [[0, 'neutral'], [sn, 'happy'], [rd, 'neutral']]),
      gaze: gz(f, [[0, [520, 650]], [p[1], [820, 650]], [p[2], [1120, 650]], [p[3], [1420, 650]], [sn, [960, 700]], [rd, [600, 720]], [bl, [1110, 720]]]),
    });
  },
  stu: (f) => {
    const p = [C('b45.p1'), C('b45.p2'), C('b45.p3')], rd = C('b46.red'), bl = C('b46.blue');
    return S({
      pose: ps(f, [[0, 'think'], [p[1], 'idle'], [rd + 10, 'thumb'], [bl + 10, 'panic'], [bl + 40, 'thumb']]),
      emo: em(f, [[0, 'think'], [p[1], 'neutral'], [rd + 10, 'happy'], [bl + 10, 'surprised'], [bl + 40, 'happy']]),
      gaze: gz(f, [[0, [520, 650]], [p[1], [820, 600]], [p[2], [1120, 600]], [rd, [800, 650]], [bl + 10, [760, 680]]]),
    });
  },
};
/** tool name tag (mono) */
function TagM({f, a, x, y, t}: {f: number; a: number; x: number; y: number; t: string}) {
  if (f < a) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${pop(f, a, 200, 12)})`, background: NAVY, color: '#fff', borderRadius: 10, padding: '3px 10px 4px', fontFamily: 'Menlo, "DejaVu Sans Mono", monospace', fontWeight: 800, fontSize: 26, whiteSpace: 'nowrap', boxShadow: `0 0 0 ${6 * pulse(f, a + 4, 2, 12)}px ${COL.yellow}99`}}>{t}</div>
  );
}

/* =================================================================== 17 INTEL: rotten flour, IOC, shared warnings */
const BOOTH_H = 170, BOOTH_X = 1150;
/** checkpoint booth (left part of pool/l14_3) + an svg barrier arm reaching left; lamp colour */
function Gate({f, lamp, armDown = 1, op = 1, bump = 0}: {f: number; lamp: string; armDown?: number; op?: number; bump?: number}) {
  if (op <= 0) return null;
  const w = wOf(PO('l14_3'), BOOTH_H), left = BOOTH_X - w * 0.28, top = 850 - BOOTH_H;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: Math.min(1, op)}}>
      <Img src={staticFile(PO('l14_3') + '.png')} style={{position: 'absolute', left, top, width: w, height: BOOTH_H, clipPath: 'inset(0 46% 0 0)'}} />
      <Svg>
        <g transform={`translate(${left + 6} 774) rotate(${(1 - armDown) * 70 + bump})`}>
          <rect x={-150} y={-9} width={150} height={18} rx={8} fill="#fff" stroke={NAVY} strokeWidth={4} />
          {[0, 1, 2].map((i) => <rect key={i} x={-140 + i * 46} y={-7} width={22} height={14} fill={COL.red} />)}
        </g>
        <circle cx={left + 6} cy={774} r={10} fill="#9AA6C2" stroke={NAVY} strokeWidth={3} />
        <circle cx={BOOTH_X - w * 0.28 + w * 0.27} cy={top + 6} r={11} fill={lamp} stroke={NAVY} strokeWidth={3} style={{filter: lamp === COL.red || lamp === COL.green ? glowF(lamp, 0.7 + 0.3 * Math.sin(f / 4)) : undefined}} />
      </Svg>
    </div>
  );
}
const intel: SceneDef = {
  id: 'intel',
  tint: ['#FBE9E7', '#FFCCBC'],
  Stage: ({f}) => {
    const fl = C('b47.flour'), lt = C('b47.lot'), st = C('b47.stop'), io = C('b48.ioc'), ip = C('b48.ip'), hs = C('b48.hash'), sv = C('b49.svc'), ai = C('b50.ais'), sd = C('b50.std');
    const aOut = prog(f, io - 8, 8), bOut = prog(f, ai - 10, 8);
    const cardFly = prog(f, lt + 18, 20);
    const [cx, cy] = cardFly > 0 ? arcPt(cardFly, 910, 300, BOOTH_X, 690, 60) : [910, 300];
    const slide = prog(f, st, 26);
    const bumpA = st + 26;
    const back = prog(f, bumpA + 4, 16, eOut);
    const sackX = lerp(600, 895, slide) - 100 * back;
    const tipR = -18 * back;
    const lampA = f >= st + 20 ? COL.red : f >= lt + 38 ? COL.yellow : '#9AA6C2';
    // part B
    const shrink = prog(f, sv + 6, 14);
    const copyT = prog(f, sv + 22, 18);
    const envT = prog(f, sv + 40, 18, lin);
    const envBack = prog(f, sv + 58, 14);
    const lampB = f >= sv + 38 ? COL.red : COL.yellow;
    const thShake = shake(f, sv + 58, 16, 6);
    // part C
    const corp: [string, number, number][] = [[K('factory'), 1060, 170], [PO('l15_1'), 1275, 170], [K('shop'), 1470, 150]];
    const route = (i: number) => {
      const [, x] = corp[i];
      return {x1: 715, y1: 520, cx: lerp(715, x, 0.5), cy: 400 - i * 50, x2: x, y2: 484 + (i === 2 ? 22 : 0)};
    };
    const std = prog(f, sd, 12);
    return (
      <>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(1.2)', transformOrigin: '1100px 780px', opacity: 1 - bOut}}>
        {/* our factory and its gate stay in place for parts A and B */}
        {f >= fl + 4 && (
          <>
            <PB src={K('factory')} x={1370} by={850} h={230} sc={pop(f, fl + 4, 160, 13)} />
            <Gate f={f} lamp={f < io ? lampA : lampB} bump={f >= bumpA && f < bumpA + 14 ? Math.sin((f - bumpA) * 1.5) * 4 : 0} op={fadeIn(f, fl + 4, 8)} />
          </>
        )}
        {/* ---------------- part A: rotten flour */}
        <Grp op={1 - aOut}>
          <Svg op={fadeIn(f, fl, 8)}><ellipse cx={650} cy={528} rx={270} ry={20} fill="#CFE8B8" stroke={NAVY} strokeWidth={4} /></Svg>
          {f >= fl && <PB src={PO('l13_6')} x={540 + shake(f, fl + 20, 16, 5)} by={520} h={190} sc={pop(f, fl, 160, 13)} />}
          {f >= fl + 6 && (
            <>
              <PB src={L('flour_sack')} x={730} by={520} h={130} sc={pop(f, fl + 6, 170, 12)} />
              <Svg>
                {[0, 1, 2].map((i) => {
                  const k = ((f - fl) / 30 + i / 3) % 1;
                  return <path key={i} d={`M ${700 + i * 26} ${386 - 50 * k} q 8 -10 0 -20 t 0 -20`} stroke="#7BB661" strokeWidth={5} fill="none" opacity={(1 - k) * fadeIn(f, fl + 10, 8)} strokeLinecap="round" />;
                })}
              </Svg>
              <div style={{position: 'absolute', left: 760, top: 452, width: 110, height: 44, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 8, boxSizing: 'border-box', fontFamily: FONT, fontWeight: 900, fontSize: 26, color: NAVY, textAlign: 'center', lineHeight: '38px', transform: `rotate(${6 + osc(f, 1.5, 3)}deg) scale(${pop(f, fl + 12)})`, transformOrigin: '0% 0%'}}>LOT 77</div>
            </>
          )}
          {f >= st && (
            <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${shake(f, bumpA, 12, 6)}px, 0)`}}>
              <PB src={L('flour_sack')} x={sackX} by={850} h={110} rot={tipR} op={fadeIn(f, st, 6)} />
              <div style={{position: 'absolute', left: sackX + 30, top: 770, width: 100, height: 40, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 8, boxSizing: 'border-box', fontFamily: FONT, fontWeight: 900, fontSize: 26, color: NAVY, textAlign: 'center', lineHeight: '34px', opacity: fadeIn(f, st, 6), transform: `rotate(${tipR + 6}deg)`}}>LOT 77</div>
            </div>
          )}
          <StampX f={f} at={bumpA + 8} x={sackX} y={640} size={90} />
          {f >= lt && cardFly < 1 && (
            <div style={{position: 'absolute', left: cx - 110, top: cy - 65, width: 220, height: 130, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', overflow: 'hidden', fontFamily: FONT, textAlign: 'center', transform: `scale(${pop(f, lt) * (1 - 0.75 * cardFly)})`, boxShadow: '0 6px 0 rgba(33,41,63,0.12)'}}>
              <div style={{background: COL.red, color: '#fff', fontWeight: 900, fontSize: 26, lineHeight: '44px', borderBottom: `3px solid ${NAVY}`}}>WARNING</div>
              <div style={{fontWeight: 900, fontSize: 34, color: NAVY, lineHeight: '74px'}}>LOT 77</div>
            </div>
          )}
          {f >= lt + 18 && [0, 1].map((i) => {
            const t = prog(f, lt + 18 + i * 4, 22);
            if (t <= 0 || t >= 1) return null;
            const [x, y] = arcPt(t, 910, 300, 1420, 300 - i * 10, 50);
            return <div key={i} style={{position: 'absolute', left: x - 55, top: y - 32, width: 110, height: 64, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 10, boxSizing: 'border-box', overflow: 'hidden', opacity: 1 - t * t}}><div style={{height: 22, background: COL.red}} /></div>;
          })}
        </Grp>
        {/* ---------------- part B: IOC card, antenna */}
        <Grp op={Math.min(fadeIn(f, io, 10), 1 - bOut)}>
          {f >= io && (
            <>
              <Svg><ellipse cx={560} cy={528} rx={250} ry={20} fill="#CFE8B8" stroke={NAVY} strokeWidth={4} opacity={fadeIn(f, io, 8)} /></Svg>
              <PB src={PO('l15_1')} x={520} by={520} h={190} sc={pop(f, io, 160, 13)} />
              {shrink < 1 && (
                <div style={{position: 'absolute', left: 630, top: 346, width: 380, height: 200, background: '#fff', border: `5px solid ${NAVY}`, borderRadius: 18, boxSizing: 'border-box', fontFamily: FONT, transform: `translate(${(1260 - 820) * shrink}px, ${(360 - 420) * shrink}px) scale(${pop(f, io + 4) * (1 - 0.8 * shrink)})`, opacity: 1 - shrink * shrink, boxShadow: '0 8px 0 rgba(33,41,63,0.10)'}}>
                  <div style={{background: COL.purple, borderBottom: `4px solid ${NAVY}`, textAlign: 'center', padding: '4px 0 5px'}}>
                    <span style={{fontSize: 26, fontWeight: 900, color: '#fff'}}>IOC</span>
                    <span style={{fontSize: 20, fontWeight: 600, color: '#fff', opacity: 0.9}}>{'  приметы взлома'}</span>
                  </div>
                  {[['IP 203.0.113.66', 'server', ip], ['file  a3f9…e1', 'finger', hs]].map(([t, icon, a], i) => (
                    <div key={i} style={{position: 'absolute', left: 14, right: 14, top: 62 + i * 62, height: 52, display: 'flex', alignItems: 'center', gap: 12, borderRadius: 10, background: f >= (a as number) ? `rgba(255,226,122,${0.95 * prog(f, a as number, 8)})` : '#F4F6FA', opacity: fadeIn(f, io + 10 + i * 6, 6)}}>
                      <div style={{position: 'relative', width: 40, height: 40, flex: 'none'}}>
                        {icon === 'server' ? <Ic n="serverRed" x={20} y={20} s={38} /> : (
                          <svg width={40} height={40} style={{transform: `rotate(${f >= hs ? 360 * prog(f, hs + 4, 20) : 0}deg)`}}>
                            {[6, 11, 16].map((r) => <path key={r} d={`M ${20 - r} 22 A ${r} ${r} 0 0 1 ${20 + r} 22`} stroke={NAVY} strokeWidth={3} fill="none" strokeLinecap="round" />)}
                            <path d="M 20 22 L 20 34" stroke={NAVY} strokeWidth={3} strokeLinecap="round" />
                          </svg>
                        )}
                      </div>
                      <div style={{fontFamily: 'Menlo, "DejaVu Sans Mono", monospace', fontSize: 26, fontWeight: 800, color: NAVY, whiteSpace: 'nowrap'}}>{t}</div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
          {f >= ip && <PB src={K('hacker')} x={640 + thShake} by={850} h={220} op={fadeIn(f, ip, 10)} />}
          {f >= sv && (
            <>
              <Ic n="antenna" x={1260} y={420} s={140} sc={pop(f, sv)} />
              <Svg>
                {[0, 1, 2].map((i) => {
                  const k = ((f - sv) / 24 + i / 3) % 1;
                  const r = 60 + 80 * k;
                  return (
                    <g key={i} opacity={(1 - k) * 0.9}>
                      <path d={`M ${1260 - r * Math.cos(0.6)} ${400 - r * Math.sin(0.6)} A ${r} ${r} 0 0 0 ${1260 - r * Math.cos(0.6)} ${400 + r * Math.sin(0.6)}`} stroke={COL.purple} strokeWidth={5} fill="none" strokeLinecap="round" />
                      <path d={`M ${1260 + r * Math.cos(0.6)} ${400 - r * Math.sin(0.6)} A ${r} ${r} 0 0 1 ${1260 + r * Math.cos(0.6)} ${400 + r * Math.sin(0.6)}`} stroke={COL.purple} strokeWidth={5} fill="none" strokeLinecap="round" />
                    </g>
                  );
                })}
              </Svg>
              {copyT > 0 && copyT < 1 && (() => {
                const [x, y] = arcPt(copyT, 1260, 480, BOOTH_X, 700, 40);
                return <div style={{position: 'absolute', left: x - 40, top: y - 24, width: 80, height: 48, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 8, boxSizing: 'border-box', overflow: 'hidden'}}><div style={{height: 16, background: COL.purple}} /></div>;
              })()}
              {f >= sv + 40 && envT < 1 + 1e-6 && f < sv + 76 && (
                <Packet x={lerp(lerp(640, 948, envT), 760, envBack)} y={lerp(lerp(720, 770, envT), 740, envBack) - 30 * Math.sin(envBack * Math.PI)} bad s={1.3} op={outF(f, sv + 70, 6)} />
              )}
            </>
          )}
          <Burst f={f} at={sv + 58} x={948} y={770} r={46} color={COL.red} />
        </Grp>
        </div>
        {/* ---------------- part C: AIS, one language */}
        {f >= ai && (
          <>
            <PB src={PO('l02_2')} x={600} by={660} h={250} sc={pop(f, ai, 160, 13)} />
            {corp.map(([src, x, h], i) => <PB key={i} src={src} x={x} by={660} h={h} sc={pop(f, ai + 6 + i * 5, 170, 13)} />)}
            <Svg>
              {[0, 1, 2].map((i) => {
                const r = route(i);
                const d = qPath(r.x1, r.y1, r.cx, r.cy, r.x2, r.y2, prog(f, ai + 12 + i * 4, 14));
                return (
                  <g key={i}>
                    {std > 0 && <path d={d} stroke={NAVY} strokeWidth={14} fill="none" opacity={std} strokeLinecap="round" />}
                    {std > 0 && <path d={d} stroke="#B9C2D3" strokeWidth={8} fill="none" opacity={std} strokeLinecap="round" />}
                    <path d={d} stroke={COL.purple} strokeWidth={4} fill="none" strokeDasharray="12 9" strokeDashoffset={-f} opacity={1 - std} />
                  </g>
                );
              })}
              {f >= ai + 26 && [0, 1, 2].flatMap((i) => [0, 1].map((dir) => {
                const r = route(i);
                const k = (((f - ai - 26) / 46 + i * 0.3 + dir * 0.5) % 1 + 1) % 1;
                const t = dir ? 1 - k : k;
                const x = (1 - t) * (1 - t) * r.x1 + 2 * (1 - t) * t * r.cx + t * t * r.x2;
                const y = (1 - t) * (1 - t) * r.y1 + 2 * (1 - t) * t * r.cy + t * t * r.y2;
                const cols = [COL.coral, COL.teal, COL.yellow];
                const c = std > 0.5 ? COL.purple : cols[(i + dir) % 3];
                return (
                  <g key={i * 2 + dir} transform={`translate(${x} ${y}) rotate(${std > 0.5 ? 0 : (i * 2 + dir) * 9 - 10})`}>
                    <rect x={-30} y={-20} width={60} height={40} rx={6} fill="#fff" stroke={NAVY} strokeWidth={3} />
                    <rect x={-28} y={-18} width={56} height={11} rx={4} fill={c} />
                    {std > 0.5 ? [0, 1, 2].map((s) => <rect key={s} x={-20} y={-2 + s * 6} width={40 - s * 8} height={3} rx={1.5} fill="#9AA6C2" />) : <circle cx={0} cy={6} r={5 + ((i + dir) % 3)} fill={c} />}
                  </g>
                );
              }))}
            </Svg>
          </>
        )}
        <Chip f={f} a={ai + 10} x={620} y={725} en="AIS · USA, free" ru="США, бесплатно" dot={COL.blue} />
        <Chip f={f} a={sd + 20} x={640} y={815} en="CVE · kept by MITRE" ru="каталог дыр ведёт MITRE" dot={COL.coral} />
        <TC f={f} a={io} out={sv - 6} term="IOC · Indicator of compromise" def="Evidence of a breach: malware file signatures, IP addresses of attack servers, domain names." hl={['Evidence of a breach']} ru="приметы взлома" />
        <TC f={f} a={sv} out={ai - 6} term="Threat intelligence services" def="Share IOCs and send firewall rules to subscribed devices automatically." hl={['send firewall rules to subscribed devices']} ru="службы обмена приметами" />
        <TC f={f} a={ai} out={sd - 6} term="AIS · Automated Indicator Sharing" def="Free US service: real-time exchange of threat indicators between the government and companies." hl={['Free US service']} ru="бесплатный обмен приметами в США" />
        <TC f={f} a={sd} term="STIX · TAXII · CybOX" def="Open standards to share threat intelligence in one machine-readable format (TAXII carries it over HTTPS)." hl={['in one machine-readable format']} ru="общий язык примет для машин" />
      </>
    );
  },
  bot: (f) => {
    const fl = C('b47.flour'), lt = C('b47.lot'), st = C('b47.stop'), io = C('b48.ioc'), sv = C('b49.svc'), ai = C('b50.ais'), sd = C('b50.std');
    return B({
      pose: ps(f, [[0, 'explain'], [fl, 'explain'], [lt, 'point'], [st + 34, 'cheer'], [io, 'point'], [sv, 'point'], [ai, 'explain'], [sd, 'point']]),
      emo: em(f, [[0, 'neutral'], [st + 34, 'happy'], [io, 'neutral']]),
      gaze: gz(f, [[0, [600, 450]], [lt, [910, 300]], [st, [900, 780]], [io, [820, 420]], [sv, [1260, 360]], [sv + 40, [950, 760]], [ai, [560, 560]], [sd, [1000, 470]]]),
    });
  },
  stu: (f) => {
    const fl = C('b47.flour'), st = C('b47.stop'), io = C('b48.ioc'), sv = C('b49.svc'), ai = C('b50.ais');
    return S({
      pose: ps(f, [[0, 'idle'], [fl + 10, 'shrug'], [st + 34, 'thumb'], [io, 'think'], [sv + 58, 'thumb'], [ai, 'idle']]),
      emo: em(f, [[0, 'neutral'], [fl + 10, 'worried'], [st + 34, 'happy'], [io, 'think'], [sv + 58, 'happy'], [ai, 'neutral']]),
      gaze: gz(f, [[0, [600, 450]], [st, [900, 780]], [io, [820, 420]], [sv + 40, [950, 760]], [ai, [1000, 560]]]),
      jump: hop(f, sv + 60, 14, 20),
    });
  },
};

/* =================================================================== 18 DRP: fire in the server room, a spare kitchen */
const drp: SceneDef = {
  id: 'drp',
  tint: ['#FDEDEC', '#F5C6C0'],
  Stage: ({f}) => {
    const fi = C('b51.fire'), dr = C('b51.drp'), stp = C('b51.steps'), bc = C('b52.bcp'), sp = C('b52.spare'), rp = C('b52.repair'), bi = C('b53.bia'), cr = C('b53.crit');
    const aOut = prog(f, bc - 10, 8);
    const rowAt = [0, 1, 2, 3].map((i) => stp + i * 14);
    const flame = f < rowAt[2] ? 1 : 1 - prog(f, rowAt[2], 16);
    const smokeOp = f < rowAt[2] ? 1 : 1 - prog(f, rowAt[2] + 8, 20);
    const green = f >= rowAt[3];
    const redGlow = f >= fi && flame > 0 ? (0.35 + 0.25 * Math.sin((f - fi) / 4)) * flame : 0;
    const magT = prog(f, rowAt[0], 26, lin);
    const disk = prog(f, rowAt[1], 20);
    const kitchenGrey = f < rp ? 0.5 : lerp(0.5, 0.2, prog(f, rp, 60));
    const rows: [string, string, string][] = [['Assess', 'оценить', 'search'], ['Salvage', 'спасти', 'box'], ['Repair', 'починить', 'gear'], ['Restore', 'восстановить', 'plug']];
    const order = f < cr + 4 ? [2, 0, 1] : [0, 1, 2];
    const bia: [string, string, string][] = [['Orders', 'заказы', COL.red], ['Ovens', 'печи', COL.red], ['Payroll', 'зарплаты', COL.yellow]];
    const sortT = prog(f, cr + 4, 18);
    const kx = 981.5, ky = 590, ks = 260 / 308;
    const tray: P2 = [kx + 375 * ks, ky + 128 * ks];
    return (
      <>
        {/* ---------------- part A */}
        <Grp op={1 - aOut}>
          {f >= fi && (
            <>
              <Svg op={fadeIn(f, fi, 6)}>
                <rect x={420} y={480} width={560} height={370} rx={10} fill="#E5E9F0" stroke={NAVY} strokeWidth={5} />
                <rect x={424} y={484} width={552} height={362} rx={8} fill={COL.red} opacity={redGlow} />
                <rect x={420} y={836} width={560} height={14} fill="#9AA6C2" stroke={NAVY} strokeWidth={4} />
              </Svg>
              <PB src={PO('l14_1')} x={560} by={840} h={220} filter={green ? glowF(COL.green, 0.5 + 0.3 * Math.sin(f / 5)) : flame > 0.3 ? 'brightness(0.8)' : undefined} />
              <PB src={PO('l13_3')} x={830} by={840} h={220} filter={green ? glowF(COL.green, 0.5 + 0.3 * Math.cos(f / 5)) : flame > 0.3 ? 'brightness(0.8)' : undefined} />
              {flame > 0.02 && [560, 830].map((x, i) => <Ic key={i} n="fire" x={x + osc(f, 0.3, 3, i)} y={600 - 20 * (1 - flame)} s={110} sc={pop(f, fi + i * 4) * flame * (1 + 0.08 * Math.sin(f / 2 + i))} />)}
              <Svg>
                {smokeOp > 0 && [0, 1, 2, 3].map((i) => {
                  const k = ((f - fi) / 36 + i / 4) % 1;
                  return <Puff key={i} x={520 + i * 110 + 14 * Math.sin(k * 5)} y={lerp(560, 510, k)} r={14 + 14 * k} op={0.7 * (1 - k) * smokeOp * fadeIn(f, fi + 6, 10)} col="#B9C2D3" />;
                })}
                {green && [0, 1, 2].map((i) => <circle key={i} cx={606} cy={660 + i * 50} r={6} fill={COL.green} stroke={NAVY} strokeWidth={2} />)}
              </Svg>
              <Burst f={f} at={fi + 2} x={560} y={600} r={80} color={COL.coral} />
              <Burst f={f} at={fi + 6} x={830} y={600} r={80} color={COL.coral} />
            </>
          )}
          {f >= rowAt[0] && f < rowAt[0] + 30 && <Ic n="search" x={lerp(480, 920, magT)} y={700 + Math.sin(magT * Math.PI * 3) * 40} s={80} rot={-10} />}
          {f >= rowAt[1] && disk < 1 && <Ic n="hdd" x={700} y={760 - 300 * disk} s={50} op={1 - disk * disk} />}
          {f >= dr && (
            <div style={{position: 'absolute', left: 1010, top: 360, width: 480, height: 400, background: 'rgba(255,255,255,0.7)', border: `4px solid ${NAVY}`, borderRadius: 22, boxSizing: 'border-box', transform: `scale(${pop(f, dr)})`}} />
          )}
          {rows.map(([en, ru, ic], i) => {
            if (f < dr + 6) return null;
            const done = f >= rowAt[i];
            return (
              <div key={i} style={{position: 'absolute', left: 1030, top: 380 + i * 94, width: 440, height: 80, background: done && i === [0, 1, 2, 3].filter((k) => f >= rowAt[k]).length - 1 ? COL.yellow : '#fff', border: `3px solid ${NAVY}`, borderRadius: 16, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 12, padding: '0 14px', fontFamily: FONT, transform: `scale(${pop(f, dr + 6 + i * 4)})`, boxShadow: '0 5px 0 rgba(33,41,63,0.10)'}}>
                <div style={{width: 36, height: 36, borderRadius: 18, background: NAVY, color: '#fff', fontWeight: 900, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}>{i + 1}</div>
                <div style={{position: 'relative', width: 50, height: 50, flex: 'none'}}><Ic n={ic} x={25} y={25} s={48} /></div>
                <div style={{flex: 1, whiteSpace: 'nowrap'}}>
                  <div style={{fontSize: 27, fontWeight: 800, color: NAVY, lineHeight: 1.08}}>{en}</div>
                  <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.12}}>{ru}</div>
                </div>
                <svg width={34} height={34} style={{flex: 'none', overflow: 'visible'}}><Tick x={17} y={17} k={done ? pop(f, rowAt[i]) : 0} /></svg>
              </div>
            );
          })}
          <Chip f={f} a={rowAt[3] + 24} x={700} y={430} en="Measures: prevent · detect · correct" ru="предотвратить · заметить · исправить" dot={COL.green} size={26} />
        </Grp>
        {/* ---------------- part B + C */}
        {f >= bc && (
          <>
            <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: fadeIn(f, bc, 10), filter: `grayscale(${kitchenGrey * 2})`}}>
              <PB src={K('factory')} x={620} by={850} h={280} />
            </div>
            <Svg op={fadeIn(f, bc + 6, 8)}>
              {[520, 620, 720].map((x) => <line key={x} x1={x} y1={560} x2={x} y2={850} stroke="#8E5E30" strokeWidth={7} />)}
              {[620, 720, 800].map((y) => <line key={y} x1={505} y1={y} x2={735} y2={y} stroke="#8E5E30" strokeWidth={7} />)}
              <path d="M 520 620 L 620 720 M 620 620 L 720 720" stroke="#8E5E30" strokeWidth={5} />
              {f >= rp && <g transform={`translate(700 780) rotate(${Math.sin((f - rp) / 4) * 40})`}><rect x={-6} y={-40} width={12} height={46} rx={4} fill="#9AA6C2" stroke={NAVY} strokeWidth={3} /><circle cx={0} cy={-44} r={12} fill="none" stroke={NAVY} strokeWidth={6} /></g>}
            </Svg>
            <div style={{position: 'absolute', left: 560, top: 688, width: 120, height: 46, background: COL.red, border: `3px solid ${NAVY}`, borderRadius: 8, boxSizing: 'border-box', color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 26, textAlign: 'center', lineHeight: '40px', transform: `rotate(${-4 + osc(f, 1.6, 2)}deg) scale(${pop(f, bc + 10)})`}}>CLOSED</div>
          </>
        )}
        {f >= sp && (
          <>
            <PB src={L('spare_kitchen')} x={1180} by={850} h={260} sc={pop(f, sp, 160, 13)} filter={glowF('#FFB347', 0.4 + 0.3 * Math.sin(f / 5))} />
            <Arrow f={f} at={sp + 6} x1={760} y1={640} x2={970} y2={640} dash="16 12" color={COL.green} width={8} />
            <Pic src={PO('l02_4')} x={1440} y={450} h={100} sc={pop(f, sp + 10)} />
            {f >= sp + 16 && [0, 1, 2, 3].map((i) => {
              const k = ((f - sp - 16) / 36 + i / 4) % 1;
              const [x, y] = arcPt(k, tray[0], tray[1] - 20, 1430, 505, 120);
              return <Pic key={i} src={K('donut')} x={x} y={y} h={50 * (1 - 0.3 * k)} op={k < 0.85 ? 1 : (1 - k) * 6} />;
            })}
          </>
        )}
        {f >= bi && (
          <div style={{position: 'absolute', left: 680, top: 260, width: 560, height: 180, background: '#fff', border: `5px solid ${NAVY}`, borderRadius: 18, boxSizing: 'border-box', transform: `scale(${pop(f, bi)})`, fontFamily: FONT, boxShadow: '0 8px 0 rgba(33,41,63,0.10)'}}>
            {bia.map(([en, ru, c], i) => {
              const from = order.indexOf(i);
              const startPos = [2, 0, 1].indexOf(i);
              const pos = f < cr + 4 ? startPos : lerp(startPos, i, sortT);
              void from;
              return (
                <div key={i} style={{position: 'absolute', left: 20, right: 20, top: 14 + pos * 52, height: 46, display: 'flex', alignItems: 'center', gap: 14, background: f >= cr && i < 2 ? `rgba(242,84,91,${0.18 + 0.1 * Math.sin((f - cr) / 4)})` : '#F4F6FA', borderRadius: 12, padding: '0 14px', whiteSpace: 'nowrap'}}>
                  <div style={{width: 22, height: 22, borderRadius: 11, background: c, border: `3px solid ${NAVY}`, flex: 'none', transform: `scale(${f >= cr && i < 2 ? 1 + 0.15 * Math.sin((f - cr) / 3) : 1})`}} />
                  <span style={{fontSize: 27, fontWeight: 800, color: NAVY}}>{en}</span>
                  <span style={{fontSize: 21, fontWeight: 600, color: GR}}>{ru}</span>
                </div>
              );
            })}
          </div>
        )}
        <TC f={f} a={dr} out={bc - 6} term="DRP · Disaster recovery plan" def="Assess, salvage, repair and restore damaged facilities and assets after a natural or human-caused disaster." hl={['Assess, salvage, repair and restore']} ru="план восстановления после беды" />
        <TC f={f} a={bc} out={bi - 6} term="BCP · Business continuity plan" def="Broader than a DRP: critical work goes on, even at another location, while repairs are made." hl={['critical work goes on']} ru="работа не встаёт" />
        <TC f={f} a={bi} term="BIA · Business impact analysis" def="Finds the critical processes and resources and what their interruption would cost." hl={['critical processes and resources']} ru="что важнее всего и чем грозит остановка" />
      </>
    );
  },
  bot: (f) => {
    const fi = C('b51.fire'), dr = C('b51.drp'), stp = C('b51.steps'), sp = C('b52.spare'), bi = C('b53.bia'), cr = C('b53.crit');
    return B({
      pose: ps(f, [[0, 'explain'], [fi, 'point'], [dr, 'explain'], [stp, 'point'], [sp, 'point'], [bi, 'point'], [cr, 'explain']]),
      emo: em(f, [[0, 'neutral'], [fi, 'worried'], [dr, 'neutral'], [sp, 'happy'], [bi, 'neutral']]),
      gaze: gz(f, [[0, [700, 650]], [dr, [1250, 450]], [stp, [1250, 560]], [stp + 30, [700, 650]], [sp, [1180, 700]], [bi, [960, 350]]]),
    });
  },
  stu: (f) => {
    const fi = C('b51.fire'), stp = C('b51.steps'), sp = C('b52.spare'), bi = C('b53.bia');
    return S({
      pose: ps(f, [[0, 'idle'], [fi, 'panic'], [fi + 40, 'idle'], [stp + 32, 'thumb'], [bi, 'think']]),
      emo: em(f, [[0, 'neutral'], [fi, 'worried'], [fi + 40, 'neutral'], [stp + 32, 'happy'], [sp + 20, 'happy'], [bi, 'think']]),
      gaze: gz(f, [[0, [700, 650]], [stp, [700, 650]], [sp, [1300, 600]], [bi, [960, 350]]]),
    });
  },
};

/* =================================================================== 19 RTO: one time axis */
const AX = 900, HR = 130;
const rto: SceneDef = {
  id: 'rto',
  tint: ['#E8EAF6', '#C5CAE9'],
  Stage: ({f}) => {
    const si = C('b54.site'), rt = C('b54.rto'), hr = C('b54.hour'), rp = C('b54.rpo'), gs = C('s07.guess'), no = C('b55.no');
    const ax = prog(f, si, 16);
    const bar = prog(f, rt + 4, 40, lin);
    const full = f >= rt + 44;
    const labels = ['−3h', '−2h', '−1h', '0', '+1h', '+2h', '+3h', '+4h'];
    const fallT = (i: number) => prog(f, rp + 4 + i * 3, 18, (x) => x * x);
    const flashT = pulse(f, no + 4, 2, 12), flashR = pulse(f, no + 20, 2, 12);
    return (
      <>
        <Svg>
          {ax > 0 && (
            <>
              <line x1={420} y1={620} x2={lerp(420, 1530, ax)} y2={620} stroke={NAVY} strokeWidth={7} strokeLinecap="round" />
              {ax >= 1 && <path d="M 1514 606 L 1540 620 L 1514 634" stroke={NAVY} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
              {labels.map((t, i) => {
                const x = AX + (i - 3) * HR;
                if (lerp(420, 1530, ax) < x) return null;
                return (
                  <g key={i}>
                    <line x1={x} y1={606} x2={x} y2={634} stroke={NAVY} strokeWidth={i === 3 ? 7 : 4} />
                    <text x={x} y={670} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={i === 3 ? COL.red : NAVY}>{t}</text>
                  </g>
                );
              })}
            </>
          )}
          {f >= rt && (
            <g>
              <rect x={1004} y={502} width={416} height={36} rx={18} fill="#fff" stroke={NAVY} strokeWidth={4} />
              <defs><linearGradient id="rtoG" x1="0" x2="1"><stop offset="0" stopColor={COL.red} /><stop offset="1" stopColor={COL.green} /></linearGradient></defs>
              <rect x={1008} y={506} width={408 * bar} height={28} rx={14} fill="url(#rtoG)" style={{filter: glowF(COL.yellow, flashT)}} />
            </g>
          )}
          {f >= rp && (
            <g opacity={fadeIn(f, rp + 6, 6)} style={{filter: glowF(COL.yellow, flashR)}}>
              <path d={`M ${AX - HR} 752 L ${AX - HR} 766 L ${lerp(AX - HR, AX, prog(f, rp + 6, 12))} 766`} stroke={COL.purple} strokeWidth={6} fill="none" />
              {prog(f, rp + 6, 12) >= 1 && <path d={`M ${AX} 766 L ${AX} 752`} stroke={COL.purple} strokeWidth={6} />}
            </g>
          )}
        </Svg>
        {f >= si + 8 && <Ic n="fire" x={AX} y={520 + osc(f, 0.4, 2)} s={180} sc={pop(f, si + 8) * (1 + 0.05 * Math.sin(f / 2))} />}
        {f >= si + 14 && <PB src={K('shop')} x={1480} by={472} h={190} sc={pop(f, si + 14)} filter={full ? undefined : 'grayscale(1) brightness(0.9)'} />}
        {full && <Check f={f} at={rt + 44} x={1580} y={262} size={52} />}
        {f >= rt && <Ic n="clock" x={1008 + 408 * bar} y={520} s={60} rot={f * 4} sc={1 + 0.2 * flashT} />}
        {[0, 1, 2].map((i) => (f >= hr + i * 6 ? <Ic key={i} n="hdd" x={AX - (3 - i) * HR} y={548} s={100} sc={pop(f, hr + i * 6)} /> : null))}
        {[0, 1, 2, 3].map((i) => {
          const a = hr + 20 + i * 4;
          if (f < a) return null;
          const t = fallT(i);
          if (t >= 1) return null;
          return <Ic key={i} n="doc" x={796 + i * 28 + (f >= rp && f < rp + 4 + i * 3 ? Math.sin(f * 2) * 3 : 0)} y={720 + 90 * t} s={54} sc={pop(f, a)} op={1 - t} rot={40 * t * (i % 2 ? 1 : -1)} />;
        })}
        {f >= no + 18 && f < no + 50 && <Ic n="doc" x={835} y={724} s={54} sc={pop(f, no + 18)} op={outF(f, no + 44, 6)} />}
        <Chip f={f} a={rt + 44} x={1200} y={440} en="RTO · time: 4 hours" ru="время: 4 часа" dot={COL.green} size={26} />
        <Chip f={f} a={rp + 14} x={835} y={815} en="RPO · data: 1 hour" ru="данные: час" dot={COL.purple} size={26} />
        {f >= gs + 6 && (
          <div style={{position: 'absolute', left: 1274, top: 762, transform: `translate(-50%,-50%) scale(${pop(f, gs + 6)})`, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 14, padding: '6px 18px 8px', fontFamily: FONT, whiteSpace: 'nowrap', boxShadow: '0 5px 0 rgba(33,41,63,0.10)'}}>
            <div style={{fontSize: 26, color: NAVY, lineHeight: 1.12}}><b style={{fontWeight: 900}}>MTTR</b><span style={{fontWeight: 600}}> — average time to repair</span></div>
            <div style={{fontSize: 20, fontWeight: 600, color: GR, lineHeight: 1.15, marginBottom: 4}}>среднее время ремонта</div>
            <div style={{fontSize: 26, color: NAVY, lineHeight: 1.12}}><b style={{fontWeight: 900}}>MTBF</b><span style={{fontWeight: 600}}> — average time between failures</span></div>
            <div style={{fontSize: 20, fontWeight: 600, color: GR, lineHeight: 1.15}}>среднее время между поломками</div>
          </div>
        )}
        <BigText f={f} at={gs + 2} x={1200} y={360} text="?" size={60} color={COL.coral} out={no} rot={osc(f, 0.8, 8)} />
        <TC f={f} a={rt} out={rp - 6} term="RTO · Recovery time objective" def="The maximum time a system may be unavailable after a failure or disaster." hl={['maximum time']} ru="сколько можно простоять" />
        <TC f={f} a={rp} term="RPO · Recovery point objective" def="How much data may be lost: how old the last backup may be." hl={['data']} ru="сколько данных можно потерять" />
      </>
    );
  },
  bot: (f) => {
    const si = C('b54.site'), rt = C('b54.rto'), hr = C('b54.hour'), rp = C('b54.rpo'), s07 = LS('s07'), no = C('b55.no');
    return B({
      pose: ps(f, [[0, 'explain'], [si, 'point'], [rt, 'point'], [hr, 'point'], [rp, 'explain'], [s07, 'idle'], [no, 'explain'], [no + 40, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [no + 40, 'happy']]),
      gaze: gz(f, [[0, [900, 600]], [rt, [1200, 520]], [hr, [640, 560]], [rp, [835, 740]], [s07, STU_EYE()], [no, [1200, 520]], [no + 20, [835, 760]]]),
    });
  },
  stu: (f) => {
    const rt = C('b54.rto'), gs = C('s07.guess'), no = C('b55.no');
    return S({
      pose: ps(f, [[0, 'idle'], [rt, 'think'], [gs, 'hand'], [no + 24, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [rt, 'think'], [gs, 'think'], [no + 24, 'happy']]),
      gaze: gz(f, [[0, [900, 600]], [rt, [1200, 520]], [gs, BOT_EYE()], [no, [1200, 520]], [no + 20, [835, 760]]]),
    });
  },
};

/* =================================================================== 20 DRILL: three rehearsals */
const drill: SceneDef = {
  id: 'drill',
  tint: ['#FCE4EC', '#F8BBD0'],
  Stage: ({f}) => {
    const pl = C('b56.play'), tb = C('b56.table'), fn = C('b56.func'), fu = C('b56.full');
    const t1 = vis(f, tb, fn, 10);
    const others = f < fn ? t1 : f < fu ? 0 : fadeIn(f, fu + 4, 10);
    const maxX = f < fn ? 1090 : f < fu ? lerp(1090, 880, prog(f, fn, 20)) : lerp(880, 970, prog(f, fu, 16));
    const spot = vis(f, fn + 6, fu, 8);
    const warm = fadeIn(f, fu, 10);
    const dark = f >= fu + 16 && f < fu + 50;
    const bubble = (i: number) => tb + 10 + i * 14;
    const dirX = f < fu ? 830 : 745, olgX = f < fu ? 960 : 852;
    return (
      <>
        <Cam0 f={f} k={[[fu, 1.04]]} ox={960} oy={560} d={24}>
          {f >= pl && <PB src={L('theatre_stage')} x={960} by={850} h={500} sc={pop(f, pl, 150, 14)} filter={warm > 0 ? `brightness(${1 + 0.12 * warm})` : spot > 0 ? `brightness(${1 - 0.3 * spot})` : undefined} />}
          {spot > 0 && (
            <Svg op={spot}>
              <path d={`M ${maxX - 30} 440 L ${maxX + 30} 440 L ${maxX + 110} 766 L ${maxX - 110} 766 Z`} fill="#FFF3A6" opacity={0.55} />
            </Svg>
          )}
          {others > 0 && (
            <>
              <PB src={K('director')} x={dirX} by={f < fn ? 745 : 760} h={190} op={others} rot={osc(f, 2, 1)} />
              <PB src={K('olga')} x={olgX} by={f < fn ? 745 : 760} h={180} op={others} rot={osc(f, 2.2, 1, 1)} />
            </>
          )}
          {f >= tb && <PB src={K('max')} x={maxX} by={f < fn ? 745 : 760} h={185} op={fadeIn(f, tb, 10)} rot={osc(f, 1.8, 1, 2)} />}
          {t1 > 0 && (
            <Svg op={t1}>
              <rect x={780} y={690} width={360} height={30} rx={8} fill="#C9935A" stroke={NAVY} strokeWidth={4} />
              <rect x={800} y={718} width={320} height={30} fill="#A8743F" stroke={NAVY} strokeWidth={4} />
              {[860, 960, 1060].map((x, i) => <g key={x} transform={`translate(${x} 692) rotate(${(i - 1) * 6})`}><rect x={-26} y={-12} width={52} height={14} rx={2} fill="#fff" stroke={NAVY} strokeWidth={2.5} /></g>)}
            </Svg>
          )}
          {t1 > 0 && [830, 960, 1090].map((x, i) => <Bubble key={i} f={f} at={bubble(i)} out={bubble(i) + 22} x={x} y={530} text="…" size={34} />)}
          {spot > 0 && (
            <>
              <Ic n="hdd" x={1000} y={700} s={60} sc={pop(f, fn + 10)} />
              <Arrow f={f} at={fn + 16} x1={1036} y1={700} x2={1074} y2={700} width={6} head={14} color={COL.green} />
              <PB src={PO('l13_3')} x={1130} by={760} h={120} sc={pop(f, fn + 12)} filter={f >= fn + 28 ? glowF(COL.green, 0.6) : undefined} />
            </>
          )}
          {f >= fu + 6 && (
            <>
              <PB src={K('shop')} x={1145} by={760} h={130} sc={pop(f, fu + 6)} filter={dark ? 'grayscale(1) brightness(0.55)' : undefined} />
              {dark && (
                <>
                  <Ic n="plug" x={1145} y={560} s={60} />
                  <Svg><line x1={1115} y1={590} x2={1175} y2={530} stroke={COL.red} strokeWidth={7} strokeLinecap="round" /></Svg>
                </>
              )}
              <Burst f={f} at={fu + 50} x={1145} y={690} r={70} color={COL.yellow} />
            </>
          )}
        </Cam0>
        <StepsRow f={f} at={[tb, fn, fu]} labels={[['Tabletop', 'обсуждение'], ['Functional', 'часть плана'], ['Full operational', 'всерьёз']]} y={290} xs={[640, 960, 1280]} w={300} />
        <TC f={f} a={pl} out={tb - 6} term="Exercising the plan" def="Tabletop → Functional test → Full operational exercise" hl={[['Tabletop', tb], ['Functional test', fn], ['Full operational exercise', fu]]} ru="от разговора до настоящего отключения" />
        <TC f={f} a={tb} out={fn - 6} term="Tabletop exercise" def="Participants discuss a scenario at a table; nothing is actually run." hl={['discuss']} ru="читка за столом: только обсуждают" />
        <TC f={f} a={fn} out={fu - 6} term="Functional test" def="Certain parts of the plan are tested to see how well they work." hl={['Certain parts']} ru="репетиция части плана" />
        <TC f={f} a={fu} term="Full operational exercise" def="Services are interrupted to verify the whole plan." hl={['Services are interrupted']} ru="генеральная: службы правда отключают" />
      </>
    );
  },
  bot: (f) => {
    const pl = C('b56.play'), tb = C('b56.table'), fn = C('b56.func'), fu = C('b56.full');
    return B({
      pose: ps(f, [[0, 'explain'], [pl, 'explain'], [tb, 'point'], [fn, 'point'], [fu, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [fu, 'happy']]),
      gaze: gz(f, [[0, [960, 600]], [tb, [960, 650]], [fn, [880, 650]], [fu, [1145, 680]]]),
    });
  },
  stu: (f) => {
    const tb = C('b56.table'), fu = C('b56.full');
    return S({
      pose: ps(f, [[0, 'idle'], [tb, 'think'], [fu + 16, 'idle'], [fu + 50, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [tb, 'think'], [fu + 16, 'surprised'], [fu + 50, 'happy']]),
      gaze: gz(f, [[0, [960, 600]], [tb, [960, 650]], [fu, [1145, 680]]]),
      jump: hop(f, fu + 50, 14, 20),
    });
  },
};

/* =================================================================== 21 RECAP: four cards, then the red screen */
const RCX = [534, 818, 1102, 1386];
const recap: SceneDef = {
  id: 'recap',
  tint: ['#EEF1FB', '#D9DFF5'],
  Stage: ({f}) => {
    const r = [C('b57.r1'), C('b57.r2'), C('b57.r3'), C('b57.r4')], got = C('s08.got'), nx = C('b58.next'), iv = C('b58.inv');
    const away = prog(f, nx, 16);
    const cur = r.reduce((k, a, i) => (f >= a ? i : k), -1);
    const cards: {en: string[]; ru: string[]; pic: (x: number) => React.ReactNode}[] = [
      {en: ['Owner decides', 'Custodian keeps'], ru: ['владелец решает', 'хранитель хранит'], pic: (x) => (
        <>
          <PB src={L('mom_list')} x={x - 58} by={505} h={120} />
          <PB src={L('teacher_kid')} x={x + 50} by={505} h={120} />
        </>
      )},
      {en: ['ALE = SLE × ARO', 'loss per year'], ru: ['потери за год'], pic: (x) => (
        <Svg>
          <CalP x={x - 40} y={440} w={84} h={96} n="1" />
          <Coin x={x + 40} y={480} r={18} />
          <Coin x={x + 62} y={462} r={18} />
          <Coin x={x + 44} y={440} r={18} />
        </Svg>
      )},
      {en: ['Avoid, Reduce,', 'Transfer, Accept'], ru: ['избежать · снизить', 'передать · принять'], pic: (x) => (
        <>
          <Svg>
            {[0, 1, 2, 3].map((k) => <rect key={k} x={x - 82 + (k % 2) * 86} y={392 + Math.floor(k / 2) * 62} width={78} height={54} rx={10} fill="#F4F6FA" stroke={NAVY} strokeWidth={3} />)}
            <path d={`M ${x - 43} 432 L ${x - 43} 404 M ${x - 55} 416 L ${x - 43} 404 L ${x - 31} 416`} stroke={COL.green} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
          <Pic src={L('water_pump')} x={x + 43} y={419} h={36} />
          <Pic src={L('money_bag')} x={x - 43} y={481} h={40} />
          <Ic n="calendar" x={x + 43} y={481} s={40} />
        </>
      )},
      {en: ['Pen test = attack', 'with permission'], ru: ['атака с разрешения'], pic: (x) => (
        <>
          <PB src={L('goal_net')} x={x} by={500} h={110} />
          <Svg><circle cx={x - 40} cy={480} r={12} fill="#fff" stroke={NAVY} strokeWidth={3} /></Svg>
        </>
      )},
    ];
    return (
      <>
        <TC f={f} a={r[0] - 10} out={nx} term="Remember" ru="запомни главное" small />
        {away < 1 && RCX.map((x, i) => {
          if (f < r[i]) return null;
          const p = prog(f, r[i], 12);
          const glow = i === cur && f < got;
          const bounce = hop(f, got + i * 3, 12, 16);
          const c = cards[i];
          return (
            <div key={i} style={{position: 'absolute', left: 0, top: 60 * away + bounce, width: 1920, height: 1080, opacity: (1 - away) * clamp01(p * 3)}}>
              <div style={{position: 'absolute', left: x - 130, top: 330, width: 260, height: 400, transform: `perspective(900px) rotateY(${90 * (1 - p)}deg)`, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 22, boxSizing: 'border-box', boxShadow: glow ? `0 0 0 7px ${COL.yellow}, 0 8px 0 rgba(33,41,63,0.10)` : '0 8px 0 rgba(33,41,63,0.10)', fontFamily: FONT}}>
                <div style={{position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center'}}>
                  {c.en.map((t, k) => <div key={k} style={{fontSize: 26, fontWeight: 800, color: NAVY, lineHeight: 1.18, whiteSpace: 'nowrap'}}>{t}</div>)}
                  <div style={{height: 8}} />
                  {c.ru.map((t, k) => <div key={k} style={{fontSize: 20, fontWeight: 600, color: GR, lineHeight: 1.22, whiteSpace: 'nowrap'}}>{t}</div>)}
                </div>
                <div style={{position: 'absolute', left: -14, top: -14, width: 42, height: 42, borderRadius: 21, background: COL.yellow, border: `4px solid ${NAVY}`, boxSizing: 'border-box', textAlign: 'center', fontSize: 22, fontWeight: 900, color: NAVY, lineHeight: '34px'}}>{i + 1}</div>
              </div>
              {p > 0.6 && <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: clamp01((p - 0.6) * 2.5)}}>{c.pic(x)}</div>}
            </div>
          );
        })}
        {f >= nx + 10 && (
          <>
            <Pic src={K('ransom_screen')} x={960} y={570} h={380} sc={pop(f, nx + 10)} style={{filter: glowF(COL.red, 0.5 + 0.4 * Math.sin((f - nx) / 5))}} />
            {f >= iv && <Ic n="search" x={lerp(840, 1070, prog(f, iv, 30))} y={570 + Math.sin(prog(f, iv, 30) * Math.PI * 2) * 40} s={210} sc={pop(f, iv)} rot={-12} />}
          </>
        )}
        <BigText f={f} at={iv + 14} x={1300} y={400} text="?" size={120} color={COL.coral} rot={osc(f, 0.8, 8)} />
      </>
    );
  },
  bot: (f) => {
    const r = [C('b57.r1'), C('b57.r2'), C('b57.r3'), C('b57.r4')], s08 = LS('s08'), nx = C('b58.next'), iv = C('b58.inv');
    return B({
      pose: ps(f, [[0, 'explain'], [r[0] + 4, 'point'], [r[1] - 2, 'explain'], [r[1] + 4, 'point'], [r[2] - 2, 'explain'], [r[2] + 4, 'point'], [r[3] - 2, 'explain'], [r[3] + 4, 'point'], [s08, 'idle'], [nx, 'think'], [iv, 'point']]),
      emo: em(f, [[0, 'neutral'], [s08, 'happy'], [nx, 'worried'], [iv, 'neutral']]),
      gaze: gz(f, [[0, [534, 500]], [r[1], [818, 500]], [r[2], [1102, 500]], [r[3], [1386, 500]], [s08, STU_EYE()], [nx, [960, 560]], [iv, [960, 560]]]),
    });
  },
  stu: (f) => {
    const got = C('s08.got'), nx = C('b58.next'), iv = C('b58.inv');
    return S({
      pose: ps(f, [[0, 'think'], [got, 'thumb'], [nx, 'idle'], [iv, 'hand']]),
      emo: em(f, [[0, 'think'], [got, 'happy'], [nx, 'surprised'], [iv, 'think']]),
      gaze: gz(f, [[0, [960, 500]], [got, BOT_EYE()], [nx, [960, 560]]]),
      jump: hop(f, got, 16, 40),
    });
  },
};

export const LP13: LectureDef = {
  id: 'lp13',
  num: 13,
  title: 'Governance, Testing and Risk',
  titleRu: 'Управление, проверки и риски',
  tl: TLJ,
  dir: 'lp13',
  man: {},
  scenes: [govern, owner, duties, staff, books, risk, sources, sle, ale, matrix, respond, prevent, restore, scan, pentest, phases, intel, drp, rto, drill, recap],
};
