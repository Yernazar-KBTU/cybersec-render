/* Part 1 of the main video: Threats and Attacks (the sample part). 15 scenes, one big metaphor each. */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import SIZES from '../data/img_sizes.json';
import TLJ from '../data/lp01_timeline.json';
import {C, COL, LS, NAVY, at, clamp01, fadeIn, getTL, lerp, osc, pop, prog, rnd, soft} from '../lib/anim';
import {BigText, Burst, Check, FONT, HL, HText, NoSign, StampX} from '../lib/ui';
import {Bar, Cap, Gauge, Ic, Packet, Paper, Phone, Pic, VS, Win, Zone, shake} from '../lib/kit';
import {Emo} from '../lib/Char';
import {B, BOT_EYE, LectureDef, S, STU_EYE, SceneDef} from '../scenes/common';

/* ------------------------------------------------------------------ small helpers */
type P2 = [number, number];
const SZ = SIZES as unknown as Record<string, [number, number]>;
const GR = '#66728C';
const ar = (src: string) => (SZ[src] ? SZ[src][0] / SZ[src][1] : 1);
const wOf = (src: string, h: number) => h * ar(src);
const L = (n: string) => 'lp01/' + n;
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
/** start frame of the first word of line `id` that starts with `w` (falls back to the line start) */
const wd = (id: string, w: string, off = 0): number => {
  const l = getTL().lines.find((x) => x.id === id);
  if (!l) return 0;
  const norm = (s: string) => s.toLowerCase().replace(/[^a-zа-яё0-9]/gi, '');
  const k = (l.words ?? []).find((x) => norm(x.w).startsWith(norm(w)));
  return Math.round((k ? k.s : l.start) * 30) + off;
};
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
  op <= 0 ? null : <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: op, ...style}}>{children}</svg>;
/** full-stage group: transform around (ox, oy) */
const Grp: React.FC<{sc?: number; op?: number; ox?: number; oy?: number; rot?: number; dx?: number; dy?: number; filter?: string; children?: React.ReactNode}> = ({sc = 1, op = 1, ox = 960, oy = 540, rot = 0, dx = 0, dy = 0, filter, children}) =>
  op <= 0.001 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: Math.min(1, op), transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${sc})`, transformOrigin: `${ox}px ${oy}px`, filter}}>{children}</div>
  );

/** label chip centred at (x, y): EN bold over a small RU line */
function Chip({f, a, out, x, y, en, ru, dot, check, g = 0, gc = COL.yellow, w, size = 28, bg = '#fff'}: {f: number; a: number; out?: number; x: number; y: number; en: string; ru?: string; dot?: string; check?: number; g?: number; gc?: string; w?: number; size?: number; bg?: string}) {
  if (f < a) return null;
  const p = pop(f, a, 180, 13);
  const op = out !== undefined ? outF(f, out) : 1;
  if (op <= 0) return null;
  const ck = check !== undefined && f >= check ? pop(f, check, 220, 12) : 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p * (1 + 0.07 * g)})`, opacity: op * clamp01(p * 2), fontFamily: FONT, whiteSpace: 'nowrap'}}>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, width: w, boxSizing: 'border-box', background: bg, border: `3px solid ${NAVY}`, borderRadius: 16, padding: '4px 18px 6px', boxShadow: `0 0 0 ${7 * g}px ${gc}99, 0 5px 0 rgba(33,41,63,0.10)`}}>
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

/** speech bubble box centred at (x, y) with a tail to (tx, ty) */
function SBub({f, a, out, x, y, w, h, lines, ru, tx, ty, size = 28, bg = '#fff', col = NAVY}: {f: number; a: number; out?: number; x: number; y: number; w: number; h: number; lines: string[]; ru?: string; tx?: number; ty?: number; size?: number; bg?: string; col?: string}) {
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
      <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', background: bg, border: `4px solid ${NAVY}`, borderRadius: 26, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, textAlign: 'center', boxShadow: '0 6px 0 rgba(33,41,63,0.10)'}}>
        {lines.map((t, i) => <div key={i} style={{fontSize: size, fontWeight: 800, color: col, lineHeight: 1.12, whiteSpace: 'nowrap'}}>{t}</div>)}
        {ru && <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.2, marginTop: 3, whiteSpace: 'nowrap'}}>{ru}</div>}
      </div>
      {tail && <Svg>{tail}</Svg>}
    </div>
  );
}

/** thought cloud centred at (x, y); small circles lead to (tx, ty); children in stage coordinates */
function Thought({f, a, out, x, y, w, h, tx, ty, children}: {f: number; a: number; out?: number; x: number; y: number; w: number; h: number; tx: number; ty: number; children?: React.ReactNode}) {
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

/** document sheet; scr = scrambled text, lock / ok = small badges (0..1) */
function Doc({x, y, w = 60, h = 76, op = 1, sc = 1, rot = 0, bg = '#fff', scr = 0, lock = 0, ok = 0}: {x: number; y: number; w?: number; h?: number; op?: number; sc?: number; rot?: number; bg?: string; scr?: number; lock?: number; ok?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  const c = Math.round(w * 0.24);
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: x - w / 2, top: y - h / 2, overflow: 'visible', opacity: op, transform: `rotate(${rot}deg) scale(${sc})`}}>
      <path d={`M3 3 H${w - c} L${w - 3} ${c} V${h - 3} H3 Z`} fill={bg} stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
      <path d={`M${w - c} 3 V${c} H${w - 3}`} fill="#DDE3EE" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
      {scr < 0.5
        ? [0.34, 0.49, 0.64, 0.79].map((t, i) => <rect key={i} x={w * 0.17} y={h * t} width={w * (i % 2 ? 0.5 : 0.64)} height={Math.max(3, h * 0.06)} rx={2} fill="#C2CCDC" />)
        : <text x={w / 2} y={h * 0.6} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={w * 0.3} fill={COL.red}>#%&@</text>}
      {lock > 0 && (
        <g transform={`translate(${w * 0.74} ${h * 0.84}) scale(${lock})`}>
          <path d="M-6 -5 V-10 A6 6 0 0 1 6 -10 V-5" fill="none" stroke={NAVY} strokeWidth={3} />
          <rect x={-10} y={-6} width={20} height={16} rx={4} fill={COL.yellow} stroke={NAVY} strokeWidth={3} />
        </g>
      )}
      {ok > 0 && (
        <g transform={`translate(${w * 0.76} ${h * 0.84}) scale(${ok})`}>
          <circle r={11} fill={COL.green} stroke={NAVY} strokeWidth={3} />
          <path d="M-5.5 0 L-1 4.5 L6 -4.5" stroke="#fff" strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}

/** glass pane (closed window); cross = white window bars */
const Glass: React.FC<{x: number; y: number; w: number; h: number; cross?: boolean; op?: number}> = ({x, y, w, h, cross = true, op = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: op, background: 'linear-gradient(140deg, #DDF3FF 0%, #9AD3F2 55%, #76BCE6 100%)', border: `3px solid ${NAVY}`, borderRadius: 3, boxSizing: 'border-box', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: '16%', top: '-12%', width: '13%', height: '124%', background: 'rgba(255,255,255,0.6)', transform: 'rotate(18deg)'}} />
    {cross && (
      <>
        <div style={{position: 'absolute', left: '50%', top: 0, width: 7, height: '100%', marginLeft: -3.5, background: '#fff', borderLeft: `2px solid ${NAVY}`, borderRight: `2px solid ${NAVY}`, boxSizing: 'border-box'}} />
        <div style={{position: 'absolute', top: '50%', left: 0, height: 7, width: '100%', marginTop: -3.5, background: '#fff', borderTop: `2px solid ${NAVY}`, borderBottom: `2px solid ${NAVY}`, boxSizing: 'border-box'}} />
      </>
    )}
  </div>
);
/** window leaf that swings open on its hinge (a 0..1) */
const Leaf: React.FC<{x: number; y: number; w: number; h: number; side: 0 | 1; a: number; col?: string}> = ({x, y, w, h, side, a, col}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transformOrigin: side ? '100% 50%' : '0% 50%', transform: `perspective(380px) rotateY(${(side ? -1 : 1) * 80 * a}deg)`, boxSizing: 'border-box', border: `3px solid ${NAVY}`, background: col ?? 'linear-gradient(140deg, #DDF3FF 0%, #9AD3F2 60%, #76BCE6 100%)', overflow: 'hidden'}}>
    {!col && <div style={{position: 'absolute', left: '24%', top: '-10%', width: '18%', height: '120%', background: 'rgba(255,255,255,0.65)', transform: 'rotate(16deg)'}} />}
  </div>
);

/* ------------------------------------------------------------------ the house (threat / vulnerability / exploit) */
const HSZ: P2 = [421, 451];
type HouseO = {f: number; x: number; by: number; h: number; op?: number; open?: number; tv?: number; tvLit?: number; ring?: number; ringCol?: string; planks?: number; plankDrop?: number; plankGlow?: number; crack?: number; door?: number; doorCol?: string; flick?: number; inside?: number};
const houseGeo = (x: number, by: number, h: number) => {
  const s = h / HSZ[1], w = HSZ[0] * s, left = x - w / 2, top = by - h;
  const X = (ix: number) => left + ix * s, Y = (iy: number) => top + iy * s;
  return {s, w, left, top, X, Y, win: {x0: X(103), x1: X(179), y0: Y(165), y1: Y(219)}, win2: {x0: X(251), x1: X(325), y0: Y(165), y1: Y(219)}, door: {x0: X(283), x1: X(349), y0: Y(309), y1: Y(434)}, chim: [X(300), Y(10)] as P2};
};
function House(o: HouseO) {
  const {f, x, by, h} = o;
  const op = o.op ?? 1;
  if (op <= 0) return null;
  const g = houseGeo(x, by, h);
  const {X, Y, win} = g;
  const ww = win.x1 - win.x0, wh = win.y1 - win.y0;
  const open = o.open ?? 0;
  const crackPts: P2[] = [[384, 300], [372, 326], [388, 350], [375, 376], [391, 402], [380, 436]];
  const cp = clamp01(o.crack ?? 0);
  const nC = Math.max(1, Math.ceil(cp * (crackPts.length - 1)));
  const crackD = crackPts.slice(0, nC + 1).map(([ix, iy], i) => {
    let px = X(ix), py = Y(iy);
    if (i === nC && cp < 1) {
      const k = cp * (crackPts.length - 1) - (nC - 1);
      px = lerp(X(crackPts[i - 1][0]), X(ix), k);
      py = lerp(Y(crackPts[i - 1][1]), Y(iy), k);
    }
    return (i ? 'L ' : 'M ') + px.toFixed(1) + ' ' + py.toFixed(1);
  }).join(' ');
  const dr = clamp01(o.door ?? 0);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: op}}>
      <Img src={staticFile(L('house_open') + '.png')} style={{position: 'absolute', left: g.left, top: g.top, width: g.w, height: h, filter: o.flick ? `hue-rotate(${o.flick * 150}deg) saturate(${1 + 1.5 * o.flick})` : undefined}} />
      <Glass x={X(111)} y={Y(306)} w={100 * g.s} h={92 * g.s} />
      {open > 0.001 && <div style={{position: 'absolute', left: win.x0, top: win.y0, width: ww, height: wh, background: '#1E2538'}} />}
      {open > 0.001 && (o.tv ?? 0) > 0 && <Pic src={L('tv_set')} x={(win.x0 + win.x1) / 2} y={win.y1 - 1} h={wh * 0.84} bottom sc={o.tv} style={{filter: `brightness(${0.45 + 0.55 * (o.tvLit ?? 0)})`}} />}
      {open > 0.001 && (
        <>
          <Leaf x={win.x0} y={win.y0} w={ww / 2} h={wh} side={0} a={open} />
          <Leaf x={win.x0 + ww / 2} y={win.y0} w={ww / 2} h={wh} side={1} a={open} />
        </>
      )}
      {(o.inside ?? 0) > 0 && (
        <div style={{position: 'absolute', left: g.win2.x0, top: g.win2.y0, width: g.win2.x1 - g.win2.x0, height: g.win2.y1 - g.win2.y0, overflow: 'hidden', background: '#1E2538', opacity: o.inside}}>
          <Img src={staticFile(L('burglar') + '.png')} style={{position: 'absolute', left: (g.win2.x1 - g.win2.x0) / 2 - wOf(L('burglar'), wh * 0.95) / 2, top: wh * 0.12, width: wOf(L('burglar'), wh * 0.95), height: wh * 0.95}} />
          <div style={{position: 'absolute', inset: 0, background: 'rgba(170,215,245,0.35)', borderLeft: `3px solid ${NAVY}`, borderRight: `3px solid ${NAVY}`}} />
        </div>
      )}
      {cp > 0 && (
        <Svg>
          <path d={crackD} stroke={NAVY} strokeWidth={12} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <path d={crackD} stroke="#0B1020" strokeWidth={6} fill="none" strokeLinejoin="round" />
        </Svg>
      )}
      {dr > 0 && (
        <>
          <div style={{position: 'absolute', left: g.door.x0, top: g.door.y0, width: g.door.x1 - g.door.x0, height: g.door.y1 - g.door.y0, background: o.doorCol ?? '#FFE08A', boxShadow: `0 0 ${24 * dr}px ${10 * dr}px ${o.doorCol ?? '#FFE08A'}`}} />
          <Leaf x={g.door.x0} y={g.door.y0} w={g.door.x1 - g.door.x0} h={g.door.y1 - g.door.y0} side={0} a={dr * 0.95} col="#8E6BE8" />
        </>
      )}
      {(o.ring ?? 0) > 0.02 && (
        <Svg>
          <rect x={win.x0 - 9} y={win.y0 - 9} width={ww + 18} height={wh + 18} rx={10} fill="none" stroke={o.ringCol ?? COL.yellow} strokeWidth={7} opacity={o.ring} />
        </Svg>
      )}
      {(o.planks ?? 0) > 0 && (
        <Pic src={L('planks')} x={(win.x0 + win.x1) / 2} y={(win.y0 + win.y1) / 2 - 90 * (1 - (o.plankDrop ?? 1))} h={wh * 2.1} op={o.planks} style={{filter: glowF(COL.green, o.plankGlow ?? 0)}} />
      )}
    </div>
  );
}

/** ladder standing on its foot (x, y); rot leans it; fall 0..1 = broken halves falling */
function Ladder({x, y, h, rot = 0, sy = 1, op = 1, fall = 0, filter}: {x: number; y: number; h: number; rot?: number; sy?: number; op?: number; fall?: number; filter?: string}) {
  if (op <= 0 || sy <= 0.001) return null;
  const w = wOf(L('ladder'), h);
  const piece = (clip: string | undefined, k: number) => (
    <div key={k} style={{position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, transformOrigin: '50% 100%', transform: `translate(${k * fall * 16}px, ${fall * fall * 150}px) rotate(${rot + k * fall * 14}deg) scaleY(${sy})`, opacity: op * (1 - clamp01((fall - 0.35) * 1.6)), clipPath: clip, filter}}>
      <Img src={staticFile(L('ladder') + '.png')} style={{width: w, height: h}} />
    </div>
  );
  return fall > 0 ? <>{piece('inset(0 50% 0 0)', -1)}{piece('inset(0 0 0 50%)', 1)}</> : piece(undefined, 0);
}

/* =================================================================== 1 HOOK: Monday 8:00 */
const hook: SceneDef = {
  id: 'hook',
  tint: ['#E9ECF8', '#CBD3EE'],
  Stage: ({f}) => {
    const cl = C('b01.clock'), fa = C('b01.factory'), ol = C('b01.olga'), red = C('b01.red'), lk = C('b01.lock'), ov = C('b01.ovens'), si = C('b01.site'), calm = C('b02.calm'), how = C('b02.how');
    const veil = 0.75 * (1 - prog(f, cl + 2, 12));
    const rw = prog(f, how, 12);
    const t = f - cl;
    const ring = t >= 0 && t < 40 && t % 13 < 10 ? Math.sin(t * 2.4) * 10 : 0;
    const facUp = soft(f, fa), shopUp = soft(f, fa + 10);
    const g1 = prog(f, ov, 12), g2 = prog(f, si, 12);
    const redA = f < red ? 0 : (f < red + 8 ? prog(f, red, 8) * 0.22 : lerp(0.22, 0.08, prog(f, red + 8, 20))) * (1 - prog(f, calm, 20));
    const olR = f < red ? 0 : -6 * prog(f, red, 5) * (1 - prog(f, red + 14, 24));
    const lockP = f >= lk ? 1 + 0.05 * Math.abs(Math.sin(((f - lk) / 26) * Math.PI)) : 1;
    const flash = f >= red && f < red + 6 ? 1 - (f - red) / 6 : 0;
    const smokeOp = f < fa + 8 ? 0 : outF(f, ov, 8);
    const desk = pop(f, ol + 4);
    const rwP = pop(f, how + 10, 200, 12), rwO = outF(f, how + 30, 10);
    return (
      <>
        {redA > 0 && <AbsoluteFill style={{background: COL.red, opacity: redA}} />}
        <Grp rot={-6 * rw} sc={1 - 0.4 * rw} op={1 - rw} ox={960} oy={560}>
          {/* clock */}
          <Pic src={PO('l13_1')} x={520} y={325} h={150} sc={pop(f, cl)} rot={ring} />
          <BigText f={f} at={cl + 6} x={722} y={305} text="8:00" size={96} />
          {f >= cl + 10 && <Cap x={722} y={360} en="Monday" ru="понедельник" size={28} sc={pop(f, cl + 10)} />}
          {/* factory with smoke */}
          <Svg op={smokeOp}>
            {[0, 1, 2].map((i) => {
              const q = (((f - fa) / 36 + i / 3) % 1 + 1) % 1;
              return <Puff key={i} x={672 + 16 * q} y={548 - 64 * q} r={9 + 12 * q} op={(1 - q) * 0.95} col="#F4F6FB" />;
            })}
          </Svg>
          <Pic src={K('factory')} x={580} y={840 + 80 * (1 - facUp)} h={310} bottom op={clamp01(facUp * 1.6)} style={{filter: g1 > 0 ? `grayscale(${0.8 * g1})` : undefined}} />
          {/* Olga at her desk */}
          <Pic src={K('olga')} x={835} y={840 + hop(f, red, 16, 30)} h={300} bottom sc={pop(f, ol)} rot={olR} />
          <Grp sc={desk} ox={1070} oy={840}>
            <Svg>
              <rect x={966} y={760} width={16} height={80} fill="#A86F40" stroke={NAVY} strokeWidth={4} />
              <rect x={1158} y={760} width={16} height={80} fill="#A86F40" stroke={NAVY} strokeWidth={4} />
              <rect x={950} y={748} width={240} height={18} rx={5} fill="#C98B55" stroke={NAVY} strokeWidth={4} />
            </Svg>
            {f < red && (
              <Mon x={1070} y={650} w={210} h={140} stand={14} scr="#BFD9FF">
                <svg width={198} height={128} style={{position: 'absolute', left: 0, top: 0}}>
                  <circle cx={99} cy={64} r={24} fill="none" stroke="#fff" strokeWidth={8} opacity={0.6} />
                  <path d="M 99 40 A 24 24 0 0 1 123 64" fill="none" stroke={COL.blue} strokeWidth={8} strokeLinecap="round" transform={`rotate(${f * 12} 99 64)`} />
                </svg>
              </Mon>
            )}
          </Grp>
          {f >= red && <Pic src={K('ransom_screen')} x={1070} y={666} h={172} sc={lockP * pop(f, red, 260, 14)} />}
          {flash > 0 && <div style={{position: 'absolute', left: 975, top: 585, width: 190, height: 130, borderRadius: 10, background: '#fff', opacity: flash}} />}
          <Burst f={f} at={red} x={1070} y={650} r={120} color={COL.red} n={10} />
          {/* web shop */}
          <Pic src={K('shop')} x={1390} y={840 + 80 * (1 - shopUp)} h={270} bottom op={clamp01(shopUp * 1.6)} style={{filter: g2 > 0 ? `grayscale(${0.8 * g2})` : undefined}} />
          <StampX f={f} at={si + 4} x={1354} y={764} size={90} />
          <Chip f={f} a={lk + 4} x={1090} y={520} en="Files encrypted" ru="файлы зашифрованы" />
          <Chip f={f} a={ov + 6} x={580} y={472} en="Ovens stopped" ru="печи встали" />
          <Chip f={f} a={si + 6} x={1390} y={508} en="Site down" ru="сайт не работает" />
        </Grp>
        {veil > 0 && <AbsoluteFill style={{background: NAVY, opacity: veil}} />}
        {f >= how + 10 && rwO > 0 && (
          <Svg op={rwO}>
            <g transform={`translate(960 560) scale(${rwP})`}>
              {[0, 1].map((i) => <path key={i} d={`M ${i * 78 - 4} -62 L ${i * 78 - 84} 0 L ${i * 78 - 4} 62 Z`} fill={COL.yellow} stroke={NAVY} strokeWidth={8} strokeLinejoin="round" />)}
            </g>
          </Svg>
        )}
      </>
    );
  },
  bot: (f) => {
    const ol = C('b01.olga'), red = C('b01.red'), si = C('b01.site'), s1 = LS('s01'), calm = C('b02.calm'), how = C('b02.how');
    return B({
      pose: ps(f, [[0, 'explain'], [red, 'point'], [si + 12, 'explain'], [calm, 'wave'], [how, 'point']]),
      emo: em(f, [[0, 'neutral'], [red, 'worried'], [calm, 'happy']]),
      gaze: gz(f, [[0, [520, 325]], [ol, [835, 640]], [red, [1070, 650]], [si, [1390, 700]], [s1, STU_EYE()], [how, [960, 560]]]),
    });
  },
  stu: (f) => {
    const red = C('b01.red'), pn = C('s01.panic'), calm = C('b02.calm'), how = C('b02.how');
    return S({
      pose: ps(f, [[0, 'idle'], [pn, 'panic'], [calm, 'think'], [how + 10, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [red, 'surprised'], [pn, 'worried'], [calm, 'think'], [how + 10, 'happy']]),
      gaze: gz(f, [[0, [580, 700]], [red, [1070, 650]], [calm, BOT_EYE()], [how, [960, 560]]]),
      jump: hop(f, pn, 14, 40) + hop(f, red, 10, 16),
    });
  },
};

/* =================================================================== 2 WORDS: thief, open window, ladder, TV */
const WX = 900, WHH = 470;
const words: SceneDef = {
  id: 'words',
  tint: ['#EEF6FF', '#D7E8FB'],
  Stage: ({f}) => {
    const hs = C('b03.house'), th = C('b03.thief'), thr = C('b03.threat'), wn = C('b04.window'), vu = C('b04.vuln'), ld = C('b05.ladder'), ex = C('b05.exploit'), tv = C('b06.tv'), rk = C('b06.risk'), gs = C('s02.guess'), no = C('b07.no'), wi = C('b07.win'), cs = C('b07.close'), dr = C('b07.drop');
    const hp = pop(f, hs + 4, 150, 12);
    const open = prog(f, wn, 10) * (1 - prog(f, cs, 6));
    const g = houseGeo(WX, 850, WHH);
    const wcx = (g.win.x0 + g.win.x1) / 2, wcy = (g.win.y0 + g.win.y1) / 2;
    // thief
    const tx = lerp(525, 545, prog(f, th, 30)) - 12 * prog(f, cs + 4, 8);
    const tip = f >= th && f < th + 30 ? -Math.abs(Math.sin(((f - th) / 15) * Math.PI)) * 6 : osc(f, 1.6, 1.5);
    const rub = f >= ld + 14 && f < ld + 44 ? Math.sin((f - ld) * 1.3) * 2.5 : 0;
    const sink = 8 * prog(f, cs + 6, 10);
    const thGlow = Math.max(pulse(f, thr, 2, 16), pulse(f, no, 2, 14));
    // ladder: rises upright, then leans on the window, breaks when the window slams
    const lrise = soft(f, ld, 160);
    const lrot = 22 * pop(f, ld + 12, 200, 14) - 6 * prog(f, cs, 4);
    const lfall = prog(f, cs + 4, 18, (x) => x);
    const lGlow = pulse(f, ex, 2, 16);
    const ringK = Math.max(pulse(f, wn + 6, 2, 16), pulse(f, wi, 2, 14));
    // gauge
    const v = f < dr ? 0.8 * soft(f, rk + 4, 90) : lerp(0.8, 0.15, soft(f, dr, 90));
    const streetW = 780 * prog(f, hs, 10);
    return (
      <>
        <Cam0 f={f} k={[[wn, 1.06], [ld, 1]]} ox={wcx} oy={wcy}>
          {streetW > 0 && (
            <Svg>
              <rect x={400} y={850} width={streetW} height={24} rx={8} fill="#B9C2D3" stroke={NAVY} strokeWidth={4} />
              <line x1={412} y1={862} x2={400 + streetW - 12} y2={862} stroke="#fff" strokeWidth={4} strokeDasharray="26 18" strokeDashoffset={-f * 0.6} />
            </Svg>
          )}
          {f >= hs + 4 && (
            <Grp dy={-80 * (1 - hp)} op={clamp01((f - hs - 4) / 4)}>
              <House f={f} x={WX} by={850} h={WHH} open={open} tv={open > 0.3 ? 1 : 0} tvLit={prog(f, tv, 8)} ring={ringK} />
            </Grp>
          )}
          {f >= tv && open > 0.5 && <Burst f={f} at={tv} x={wcx} y={wcy} r={60} color={COL.yellow} />}
          <Ladder x={706} y={850} h={250} rot={lrot} sy={lrise} op={f >= ld ? 1 : 0} fall={lfall} filter={glowF(COL.blue, lGlow)} />
          {f >= cs + 10 && f < cs + 24 && <Burst f={f} at={cs + 10} x={706} y={850} r={70} color="#B9C2D3" />}
          {f >= th && (
            <Pic src={L('burglar')} x={tx} y={850 + tip + sink} h={240} bottom op={fadeIn(f, th, 8)} rot={rub - 4 * prog(f, cs + 6, 8)} style={{filter: glowF(COL.red, thGlow)}} />
          )}
          <Thought f={f} a={tv + 6} out={gs - 10} x={565} y={500} w={190} h={120} tx={555} ty={604}>
            <Pic src={L('tv_set')} x={565} y={500} h={88} sc={pop(f, tv + 12)} />
          </Thought>
          <BigText f={f} at={gs} x={545} y={556} text="?" size={72} color={COL.coral} out={no} />
        </Cam0>
        <Chip f={f} a={thr + 4} x={1360} y={330} w={320} en="Threat" ru="угроза" dot={COL.red} g={pulse(f, no, 2, 14)} gc={COL.red} />
        <Chip f={f} a={vu + 4} x={1360} y={416} w={320} en="Vulnerability" ru="уязвимость" dot={COL.yellow} g={pulse(f, wi, 2, 14)} />
        <Chip f={f} a={ex + 4} x={1360} y={502} w={320} en="Exploit" ru="способ атаки" dot={COL.blue} />
        {f >= rk && <Gauge f={f} x={1360} y={720} v={v} r={95} en="Risk" ru="риск" sc={pop(f, rk)} />}
        <Check f={f} at={dr + 8} x={1510} y={680} size={70} />
        <TC f={f} a={thr} out={vu - 6} term="Threat" def="A potential danger to an asset, such as data or the network." hl={['potential danger']} ru="угроза — возможная опасность для ценного: данных, сети" />
        <TC f={f} a={vu} out={ex - 6} term="Vulnerability" def="A weakness in a system or its design that could be exploited by a threat." hl={['weakness']} ru="уязвимость — слабое место в системе или её устройстве" />
        <TC f={f} a={ex} out={rk - 6} term="Exploit" def="The mechanism used to leverage a vulnerability to compromise an asset." hl={['mechanism']} ru="способ воспользоваться уязвимостью" />
        <TC f={f} a={rk} term="Risk" def="The likelihood that a threat will exploit a vulnerability and cause harm." hl={['likelihood']} ru="риск — вероятность ущерба" />
      </>
    );
  },
  bot: (f) => {
    const th = C('b03.thief'), wn = C('b04.window'), ld = C('b05.ladder'), rk = C('b06.risk'), gs = LS('s02'), no = C('b07.no'), wi = C('b07.win'), dr = C('b07.drop');
    return B({
      pose: ps(f, [[0, 'explain'], [th, 'point'], [wn, 'explain'], [ld, 'point'], [rk - 20, 'explain'], [rk, 'point'], [gs, 'idle'], [no, 'explain'], [dr, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [th, 'surprised'], [th + 40, 'neutral'], [dr, 'happy']]),
      gaze: gz(f, [[0, [900, 600]], [th, [520, 700]], [wn, [827, 580]], [ld, [760, 720]], [rk, [1360, 680]], [gs, STU_EYE()], [no, [520, 700]], [wi, [827, 580]], [dr, [1360, 680]]]),
    });
  },
  stu: (f) => {
    const vu = C('b04.vuln'), gs = C('s02.guess'), wi = C('b07.win'), dr = C('b07.drop');
    return S({
      pose: ps(f, [[0, 'idle'], [vu, 'think'], [gs, 'hand'], [wi, 'idle'], [dr, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [gs, 'think'], [wi, 'neutral'], [dr, 'happy']]),
      gaze: gz(f, [[0, [900, 600]], [gs, BOT_EYE()], [wi, [827, 580]], [dr, [1360, 680]]]),
      jump: hop(f, dr + 2, 14, 26),
    });
  },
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

/** calendar page (fills its parent box) */
const CalPage: React.FC<{w: number; h: number; big: string; sub?: string; ring?: number}> = ({w, h, big, sub, ring = 0}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', overflow: 'hidden', fontFamily: FONT, textAlign: 'center', boxShadow: '0 6px 0 rgba(33,41,63,0.12)'}}>
    <div style={{height: h * 0.24, background: COL.red, borderBottom: `4px solid ${NAVY}`}} />
    <div style={{position: 'relative', display: 'inline-block', fontSize: h * 0.42, fontWeight: 900, color: NAVY, lineHeight: 1.05, marginTop: 2, padding: '0 10px'}}>
      {big}
      {ring > 0 && <svg style={{position: 'absolute', left: -6, top: -4, overflow: 'visible'}} width={10} height={10}><ellipse cx={(h * 0.42 * big.length * 0.62 + 20) / 2 + 6} cy={h * 0.24 + 4} rx={(h * 0.42 * big.length * 0.62 + 20) / 2 + 4} ry={h * 0.27} fill="none" stroke={COL.red} strokeWidth={5} strokeDasharray={`${300 * ring} 400`} /></svg>}
    </div>
    {sub && <div style={{fontSize: 21, fontWeight: 700, color: GR}}>{sub}</div>}
  </div>
);
const wavePath = (x0: number, x1: number, y: number, amp: number, ph: number, wl = 170, bottom = 870) => {
  let d = `M ${x0} ${bottom} L ${x0} ${y}`;
  for (let x = x0; x <= x1 + 1; x += 20) d += ` L ${x} ${(y + Math.sin((x / wl) * 2 * Math.PI + ph) * amp).toFixed(1)}`;
  return d + ` L ${x1} ${bottom} Z`;
};
/** envelope icon (svg group) with a symbol badge */
const Env: React.FC<{x: number; y: number; sym?: string; col?: string; rot?: number; sc?: number; bank?: boolean}> = ({x, y, sym, col = '#FFE08A', rot = 0, sc = 1, bank}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
    <rect x={-42} y={-29} width={84} height={58} rx={7} fill={col} stroke={NAVY} strokeWidth={4} />
    <path d="M -40 -26 L 0 3 L 40 -26" fill="none" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
    {sym && <><circle cx={25} cy={13} r={15} fill="#fff" stroke={NAVY} strokeWidth={3} /><text x={25} y={21} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill={COL.red}>{sym}</text></>}
    {bank && (
      <g transform="translate(0 12)">
        <path d="M -16 -6 L 0 -16 L 16 -6 Z" fill="#fff" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
        {[-10, 0, 10].map((cx) => <rect key={cx} x={cx - 2.5} y={-5} width={5} height={13} fill="#fff" stroke={NAVY} strokeWidth={2} />)}
        <rect x={-17} y={8} width={34} height={5} fill="#fff" stroke={NAVY} strokeWidth={2.5} />
      </g>
    )}
  </g>
);

/* =================================================================== 3 PATCH: band-aid, zero-day, the former tenant */
const PHX = 640, PHH = 380;
const patch: SceneDef = {
  id: 'patch',
  tint: ['#F2F7EC', '#DCEBD0'],
  Stage: ({f}) => {
    const so = C('b08.soft'), ve = C('b08.vendor'), ask = C('s03.ask'), cr = C('b09.crack'), ze = C('b09.zero'), ky = C('b10.key'), it = C('b10.internal'), xt = C('b11.external'), dg = C('b11.danger');
    const g = houseGeo(PHX, 850, PHH);
    const wc: P2 = [(g.win.x0 + g.win.x1) / 2, (g.win.y0 + g.win.y1) / 2];
    const dc: P2 = [(g.door.x0 + g.door.x1) / 2, (g.door.y0 + g.door.y1) / 2];
    const part1 = 1 - prog(f, ask, 14);
    const hole = pulse(f, so + 6, 2, 16);
    const bt = prog(f, ve + 6, 18);
    const [bx, by] = arcPt(bt, 1450, 400, 1220, 570, 60);
    const bsq = f >= ve + 24 ? 1 + 0.18 * (1 - prog(f, ve + 24, 8)) : 1;
    const sq = prog(f, cr + 18, 34);
    const calIn = pop(f, ze, 200, 12);
    const flip = prog(f, ze + 10, 12);
    const calOut = prog(f, ky, 12);
    const wk = prog(f, ky + 10, 40);
    const tnx = lerp(1200, 1080, wk);
    const step = f >= ky + 10 && f < ky + 50 ? -Math.abs(Math.sin(((f - ky - 10) / 10) * Math.PI)) * 7 : 0;
    const tw = wOf(L('ex_tenant'), 300), ts = 300 / 453;
    const keyP: P2 = [tnx + tw / 2 - 74 * ts, 550 + 93 * ts];
    const kt = prog(f, it + 2, 16);
    const [kx, ky2] = arcPt(kt, keyP[0], keyP[1], dc[0] + 6, dc[1] - 10, 80);
    return (
      <>
        <House f={f} x={PHX} by={850} h={PHH} op={fadeIn(f, so - 14, 8)} ring={hole} planks={f >= ve + 8 ? 1 : 0} plankDrop={pop(f, ve + 8, 200, 12)} crack={prog(f, cr, 16)} door={prog(f, it + 18, 12)} />
        <Burst f={f} at={ve + 16} x={wc[0] - 30} y={wc[1] - 20} r={36} color={COL.yellow} n={6} />
        <Burst f={f} at={ve + 22} x={wc[0] + 30} y={wc[1] + 20} r={36} color={COL.yellow} n={6} />
        <Grp sc={(0.7 + 0.3 * part1) * pop(f, so)} op={part1} ox={1220} oy={600}>
          <Svg>
            <path d="M 1010 705 L 1040 680 L 1400 680 L 1430 705 Z" fill="#9AA6C2" stroke={NAVY} strokeWidth={5} strokeLinejoin="round" />
            <rect x={1040} y={457} width={360} height={226} rx={16} fill="#3B4766" stroke={NAVY} strokeWidth={5} />
            <rect x={1052} y={469} width={336} height={202} rx={8} fill="#EEF2FA" />
            {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={1072 + (i % 2) * 24} y={486 + i * 28} width={[150, 96, 186, 84, 160, 110][i]} height={10} rx={5} fill={['#9CB4E8', '#F4A6A6', '#A8D8A0', '#9CB4E8', '#D7B8F0', '#A8D8A0'][i]} />)}
            <path d="M 1188 540 L 1206 548 L 1222 536 L 1238 552 L 1256 544 L 1250 566 L 1260 584 L 1240 590 L 1230 604 L 1214 594 L 1194 600 L 1192 580 L 1180 566 Z" fill="#11182A" stroke={COL.red} strokeWidth={4 + 3 * hole} strokeLinejoin="round" />
          </Svg>
          <BigText f={f} at={so + 6} x={935} y={650} text="=" size={80} color={COL.coral} />
          {f >= ve && <Pic src={PO('l02_2')} x={1450} y={335} h={165} sc={pop(f, ve)} />}
          {f >= ve + 6 && <Pic src={PO('l04_9')} x={bx} y={by} h={80} rot={-18 + 90 * (1 - bt)} sc={bsq} />}
          <Chip f={f} a={ve + 26} x={1220} y={765} en="Patch" ru="заплатка" />
        </Grp>
        <BigText f={f} at={ask + 6} x={872} y={700} text="?" size={70} color={COL.coral} out={cr} />
        {f >= cr && f < cr + 60 && (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '800px 850px', transform: `translateX(${-30 * sq}px) scaleX(${1 - 0.72 * sq})`, opacity: fadeIn(f, cr, 6) * (1 - prog(f, cr + 46, 12))}}>
            <Pic src={L('burglar')} x={880} y={850} h={220} bottom flip />
          </div>
        )}
        {f >= ze && calOut < 1 && (
          <div style={{position: 'absolute', left: 1075, top: 505 - 100 * (1 - calIn), width: 200, height: 200, opacity: clamp01(calIn * 2) * (1 - calOut), transform: `scaleY(${Math.max(0.02, Math.abs(Math.cos(Math.PI * flip)) * (1 - calOut))})`}}>
            <CalPage w={200} h={200} big={flip < 0.5 ? '?' : '0'} sub={flip < 0.5 ? '' : 'days · дней'} />
          </div>
        )}
        {f >= ze + 16 && calOut < 1 && <Pic src={PO('l04_9')} x={1430} y={600} h={84} rot={-14} sc={pop(f, ze + 16)} op={1 - calOut} style={{filter: 'grayscale(0.5)'}} />}
        <StampX f={f} at={ze + 26} x={1430} y={600} size={100} out={ky} />
        {f >= ze + 32 && calOut < 1 && <Cap x={1430} y={668} en="no patch" ru="заплатки нет" size={26} sc={pop(f, ze + 32)} op={1 - calOut} />}
        {f >= ky + 8 && <Pic src={L('ex_tenant')} x={tnx} y={850 + step} h={300} bottom flip op={fadeIn(f, ky + 8, 8)} />}
        {f >= it + 2 && kt < 1 && <Pic src={L('key_gold')} x={kx} y={ky2} h={30} rot={-360 * kt} />}
        <Chip f={f} a={it + 6} x={1080} y={495} w={290} en="Internal threat" ru="угроза изнутри" />
        {f >= xt && <Pic src={L('burglar')} x={1430} y={850} h={270} bottom flip sc={pop(f, xt)} />}
        <Chip f={f} a={xt + 6} x={1415} y={495} w={290} en="External threat" ru="внешняя угроза" />
        {f >= dg && (
          <>
            <Bar x={1080} y={425} v={0.9 * soft(f, dg, 90)} w={190} h={26} col={COL.red} />
            <Bar x={1415} y={425} v={0.55 * soft(f, dg, 90)} w={190} h={26} col="#FF9F43" />
            <Cap x={1248} y={382} en="damage" ru="ущерб" size={26} sc={pop(f, dg + 4)} />
          </>
        )}
        <Burst f={f} at={dg + 10} x={keyP[0]} y={keyP[1]} r={34} color={COL.yellow} n={6} />
        <Burst f={f} at={dg + 34} x={keyP[0]} y={keyP[1]} r={34} color={COL.yellow} n={6} />
        <TC f={f} a={ve} out={cr - 6} term="Patch" def="Security patches protect against known vulnerabilities: keep software up to date." hl={['patches', 'known']} ru="заплатка от производителя закрывает известную дыру" />
        <TC f={f} a={cr} out={ky} term="Zero-day" def="Exploits a vulnerability before it becomes known — there is no patch yet." hl={['before it becomes known']} ru="атака через дыру, о которой ещё не знают" />
        <TC f={f} a={it} term="Internal vs External threats" def="Internal: current or former employees, contract partners. External: amateur or skilled attackers." hl={['former employees']} ru="изнутри — свои, даже бывшие; снаружи — чужие хакеры" />
      </>
    );
  },
  bot: (f) => {
    const ve = C('b08.vendor'), s3 = LS('s03'), cr = C('b09.crack'), ze = C('b09.zero'), ky = C('b10.key'), it = C('b10.internal'), xt = C('b11.external'), dg = C('b11.danger');
    return B({
      pose: ps(f, [[0, 'point'], [ve, 'explain'], [s3, 'idle'], [cr, 'think'], [ky, 'point'], [dg, 'explain']]),
      emo: em(f, [[0, 'neutral'], [ze, 'surprised'], [ky, 'neutral'], [dg, 'worried']]),
      gaze: gz(f, [[0, [1220, 570]], [ve, [1450, 380]], [ve + 20, [600, 640]], [s3, STU_EYE()], [cr, [790, 785]], [ze, [1180, 610]], [ky, [1080, 650]], [it + 16, [728, 782]], [xt, [1430, 700]]]),
    });
  },
  stu: (f) => {
    const ask = C('s03.ask'), cr = C('b09.crack'), ze = C('b09.zero'), it = C('b10.internal'), dg = C('b11.danger');
    return S({
      pose: ps(f, [[0, 'idle'], [ask, 'hand'], [cr, 'idle'], [it, 'think'], [dg, 'shrug']]),
      emo: em(f, [[0, 'neutral'], [ask, 'think'], [ze, 'surprised'], [it, 'think'], [dg, 'worried']]),
      gaze: gz(f, [[0, [1220, 570]], [ask, BOT_EYE()], [cr, [790, 785]], [ze, [1180, 610]], [it, [1080, 650]], [dg, [1250, 425]]]),
      jump: hop(f, ze + 12, 12, 22),
    });
  },
};

/* =================================================================== 4 SOCIAL: the puppeteer pulls Olga's strings */
const PUP_A: P2[] = [[213, 385], [81, 402], [308, 402], [29, 355], [372, 306], [130, 322], [262, 330]];
const OL_T: P2[] = [[960, 545], [928, 652], [992, 652], [912, 720], [1012, 720], [946, 790], [976, 790]];
const social: SceneDef = {
  id: 'social',
  tint: ['#F6EEFB', '#E4D5F3'],
  Stage: ({f}) => {
    const lk = C('b12.lock'), ask = C('b12.ask'), se = C('b12.se'), call = C('b13.call'), voice = C('b13.voice'), str = C('b14.strings'), au = C('b14.auth'), ur = C('b14.urg'), inT = C('b14.intim'), more = C('b15.more');
    const right = [wd('b15', 'все'), wd('b15', 'осталось'), wd('b15', 'дружба'), wd('b15', 'доверие')];
    const tagAt = [au, ur, inT, ...right];
    const lockOut = prog(f, ask, 14);
    const rise = soft(f, ask + 4);
    const hb = 10 * soft(f, ask + 4) + osc(f, 2, 3) + (f >= str && f < str + 30 ? Math.sin((f - str) * 1.6) * 4 : 0);
    const hs = 165 / 410, hw = 439 * hs, hl = 960 - hw / 2, ht = 320 - 82.5 + hb;
    const jerk = f >= au && f < au + 16 ? -10 * Math.sin(((f - au) / 16) * Math.PI) : 0;
    const oRot = -2.5 * prog(f, call, 10) * (1 - prog(f, str, 14)) + (f >= au && f < au + 16 ? 3 * Math.sin(((f - au) / 16) * Math.PI) : 0);
    const ob = 60 * (1 - rise) + osc(f, 2.4, 2) + jerk + (f >= str ? osc(f, 0.9, 2.5) : 0);
    const ox = shake(f, inT + 2, 18, 8);
    const ring = f >= call && f < call + 60 && (f - call) % 20 < 14 ? Math.sin(f * 1.9) * 7 : 0;
    return (
      <>
        {f >= lk && lockOut < 1 && <Ic n="lock" x={960 - 80 * lockOut} y={540} s={200} sc={pop(f, lk)} op={1 - lockOut} />}
        <StampX f={f} at={lk + 14} x={960} y={540} size={160} out={ask} />
        {f >= ask && (
          <>
            <Svg>
              {PUP_A.map(([ax, ay], i) => {
                const x1 = hl + ax * hs, y1 = ht + ay * hs;
                const x2 = OL_T[i][0] + ox, y2 = OL_T[i][1] + ob;
                const lit = i < 3 ? f >= str : f >= tagAt[i];
                const tight = i < 3 ? prog(f, str, 10) : prog(f, tagAt[i], 8);
                const sag = 22 * (1 - tight) * (i % 2 ? 1 : -1);
                const fl = pulse(f, tagAt[i], 1, 16);
                const d = qPath(x1, y1, (x1 + x2) / 2 + sag, (y1 + y2) / 2, x2, y2, prog(f, ask + 8 + i * 2, 14));
                return (
                  <g key={i}>
                    {fl > 0 && <path d={d} stroke="#fff" strokeWidth={13} fill="none" opacity={fl} strokeLinecap="round" />}
                    <path d={d} stroke={lit ? COL.yellow : '#7C88A6'} strokeWidth={lit ? 5 : 3} fill="none" strokeLinecap="round" />
                  </g>
                );
              })}
            </Svg>
            <Pic src={K('olga')} x={960 + ox} y={850 + ob} h={320} bottom rot={oRot} op={clamp01(rise * 2)} />
            <Pic src={L('puppet_hand')} x={960} y={320 + hb} h={165} op={fadeIn(f, ask + 4, 10)} rot={f >= str && f < str + 30 ? Math.sin((f - str) * 1.6) * 3 : 0} />
          </>
        )}
        {f >= call && <Pic src={L('retro_phone')} x={520} y={850} h={130} bottom sc={pop(f, call)} rot={ring} />}
        <SBub f={f} a={voice} out={str} x={628} y={545} w={400} h={128} lines={['Security service!', 'Password — now!']} ru="служба безопасности: пароль!" tx={548} ty={700} />
        <Chip f={f} a={au + 2} out={more} x={670} y={470} w={260} en="Authority" ru="власть начальника" g={pulse(f, au + 2, 1, 16)} />
        <Chip f={f} a={ur + 2} out={more} x={670} y={565} w={260} en="Urgency" ru="спешка" g={pulse(f, ur + 2, 1, 16)} />
        <Chip f={f} a={inT + 2} out={more} x={670} y={660} w={260} en="Intimidation" ru="страх" g={pulse(f, inT + 2, 1, 16)} />
        <Chip f={f} a={right[0]} x={1260} y={400} w={270} en="Consensus" ru="все так делают" />
        <Chip f={f} a={right[1]} x={1260} y={495} w={270} en="Scarcity" ru="осталось мало" />
        <Chip f={f} a={right[2]} x={1260} y={590} w={270} en="Familiarity" ru="дружба" />
        <Chip f={f} a={right[3]} x={1260} y={685} w={270} en="Trust" ru="доверие" />
        <TC f={f} a={se} term="Social engineering" def="A non-technical strategy that manipulates people into actions or giving away confidential information." hl={['manipulates people']} ru="обман людей, а не компьютеров" />
      </>
    );
  },
  bot: (f) => {
    const ask = C('b12.ask'), se = C('b12.se'), call = C('b13.call'), voice = C('b13.voice'), s4 = LS('s04'), str = C('b14.strings'), au = C('b14.auth'), more = C('b15.more');
    return B({
      pose: ps(f, [[0, 'point'], [se, 'explain'], [call, 'point'], [s4, 'idle'], [str, 'point'], [more, 'think']]),
      emo: em(f, [[0, 'neutral'], [voice, 'worried'], [str, 'neutral']]),
      gaze: gz(f, [[0, [960, 540]], [ask, [960, 450]], [se, [960, 650]], [call, [520, 780]], [s4, STU_EYE()], [str, [960, 390]], [au, [670, 470]], [more, [1260, 540]]]),
    });
  },
  stu: (f) => {
    const voice = C('b13.voice'), sc = C('s04.scared'), au = C('b14.auth'), more = C('b15.more');
    return S({
      pose: ps(f, [[0, 'idle'], [sc, 'shrug'], [au, 'think'], [more, 'hand']]),
      emo: em(f, [[0, 'neutral'], [voice, 'surprised'], [sc, 'worried'], [au, 'think'], [more, 'neutral']]),
      gaze: gz(f, [[0, [960, 600]], [voice, [645, 545]], [sc, BOT_EYE()], [au, [670, 560]], [more, [1260, 540]]]),
      jump: hop(f, voice + 4, 12, 20),
    });
  },
};

/* =================================================================== 5 PRETEXT: made-up story vs trade */
const pretext: SceneDef = {
  id: 'pretext',
  tint: ['#FFF4E8', '#F8DFC4'],
  Stage: ({f}) => {
    const pre = C('b16.pre'), qpq = C('b17.qpq'), gift = C('b17.gift'), def = C('b18.defend'), press = C('b18.press');
    const bank = wd('b16', 'я', -4);
    const shrink = 1 - 0.15 * prog(f, press, 12);
    const maskUp = soft(f, pre + 10);
    const sw = prog(f, gift, 24);
    const [px, py] = arcPt(sw, 1110, 640, 1400, 640, 80);
    const [dx, dy] = arcPt(sw, 1400, 640, 1110, 640, -86);
    const divOp = fadeIn(f, pre, 10) * (1 - prog(f, press, 10));
    return (
      <>
        <Svg op={divOp}>
          <line x1={960} y1={255} x2={960} y2={255 + 585 * prog(f, pre, 16)} stroke={NAVY} strokeOpacity={0.35} strokeWidth={5} strokeDasharray="14 12" />
        </Svg>
        <Chip f={f} a={pre} x={670} y={290} w={400} en="Pretexting" ru="выдуманная история" />
        <Chip f={f} a={qpq} x={1250} y={290} w={400} en="Quid pro quo" ru="услуга за услугу" />
        <Grp sc={shrink} ox={640} oy={830}>
          {f >= pre + 4 && <Pic src={K('hacker')} x={640} y={830} h={340} bottom sc={pop(f, pre + 4)} />}
          {f >= pre + 10 && (
            <Svg op={clamp01(maskUp * 2)}>
              <g transform={`translate(636 ${549 + 110 * (1 - maskUp)}) rotate(${osc(f, 2.2, 3)}) scale(1.08)`}>
                <line x1={-42} y1={-6} x2={-62} y2={-14} stroke={NAVY} strokeWidth={4} />
                <line x1={42} y1={-6} x2={62} y2={-14} stroke={NAVY} strokeWidth={4} />
                <ellipse rx={42} ry={52} fill="#FFE3C8" stroke={NAVY} strokeWidth={4} />
                <ellipse cx={-15} cy={-12} rx={6} ry={7} fill={NAVY} />
                <ellipse cx={15} cy={-12} rx={6} ry={7} fill={NAVY} />
                <ellipse cx={-25} cy={8} rx={8} ry={5} fill="#FFB0A0" />
                <ellipse cx={25} cy={8} rx={8} ry={5} fill="#FFB0A0" />
                <path d="M -20 14 Q 0 36 20 14" stroke={NAVY} strokeWidth={4.5} fill="none" strokeLinecap="round" />
              </g>
            </Svg>
          )}
        </Grp>
        {f >= pre + 20 && (
          <Svg>
            <g transform={`translate(800 680) scale(1 ${soft(f, pre + 20)})`}>
              <rect x={-35} y={-45} width={70} height={90} rx={6} fill="#FFF7E0" stroke={NAVY} strokeWidth={4} />
              {[-26, -12, 2, 16].map((y, i) => <rect key={i} x={-22} y={y} width={i % 2 ? 30 : 44} height={6} rx={3} fill="#C8B98A" />)}
              <rect x={-41} y={-53} width={82} height={14} rx={7} fill="#E8D7A8" stroke={NAVY} strokeWidth={4} />
              <rect x={-41} y={39} width={82} height={14} rx={7} fill="#E8D7A8" stroke={NAVY} strokeWidth={4} />
            </g>
          </Svg>
        )}
        <SBub f={f} a={bank} x={690} y={406} w={420} h={128} lines={["I'm from the bank.", 'Card number, please!']} ru="я из банка, назовите номер карты" tx={630} ty={484} />
        <StampX f={f} at={def + 6} x={690} y={406} size={110} />
        {f >= gift && (
          <Svg op={vis(f, gift, gift + 40, 10)}>
            <path d={qPath(1110, 590, 1255, 500, 1400, 590)} stroke={COL.blue} strokeWidth={5} strokeDasharray="12 10" fill="none" />
            <path d={qPath(1400, 710, 1255, 810, 1110, 710)} stroke={COL.coral} strokeWidth={5} strokeDasharray="12 10" fill="none" />
          </Svg>
        )}
        {f >= qpq + 4 && <Paper x={px} y={py} en="password" ru="пароль" sc={1.25 * pop(f, qpq + 4)} rot={8 * Math.sin(sw * Math.PI)} />}
        {f >= qpq + 8 && <Pic src={K('donut')} x={dx} y={dy} h={140} sc={pop(f, qpq + 8)} rot={360 * sw} />}
        <SBub f={f} a={gift} x={1255} y={420} w={400} h={96} lines={['Password → a gift!']} ru="дай пароль — получишь подарок" />
        <NoSign f={f} at={def} x={1400} y={640} size={170} />
        <Chip f={f} a={press + 4} x={980} y={800} en="Never share your password" ru="пароль никому, не поддавайся давлению" check={press + 10} />
        <TC f={f} a={pre} out={qpq - 6} term="Pretexting" def="The attacker lies to gain access to privileged data." hl={['lies']} ru="выдуманная история, чтобы получить данные" />
        <TC f={f} a={qpq} term="Quid pro quo" def="A request for personal information in exchange for something, like a free gift." hl={['in exchange for something']} ru="услуга за услугу" />
      </>
    );
  },
  bot: (f) => {
    const pre = C('b16.pre'), qpq = C('b17.qpq'), gift = C('b17.gift'), def = C('b18.defend'), press = C('b18.press');
    return B({
      pose: ps(f, [[0, 'explain'], [pre, 'point'], [wd('b16', 'я', 10), 'explain'], [qpq, 'point'], [def, 'explain'], [press, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [press, 'proud']]),
      gaze: gz(f, [[0, [640, 650]], [qpq, [1250, 640]], [gift, [1260, 600]], [def, [690, 440]], [press, STU_EYE()]]),
    });
  },
  stu: (f) => {
    const gift = C('b17.gift'), def = C('b18.defend'), press = C('b18.press');
    return S({
      pose: ps(f, [[0, 'think'], [gift, 'thumb'], [def, 'shrug'], [press, 'thumb']]),
      emo: em(f, [[0, 'think'], [gift, 'happy'], [def, 'worried'], [press, 'happy']]),
      gaze: gz(f, [[0, [690, 440]], [C('b17.qpq'), [1250, 640]], [def, [1400, 640]], [press, BOT_EYE()]]),
      jump: hop(f, gift + 6, 12, 22),
    });
  },
};

/* =================================================================== 6 PHISHING: junk mail, then the sea */
const SPAM: [number, number, number, string, string][] = [
  [800, 600, -8, '%', '#FFE08A'], [890, 604, 6, '$', '#FFC2C2'], [980, 598, -4, '!', '#C8F0C0'], [1070, 602, 8, '%', '#FFE08A'],
  [1150, 600, -6, '$', '#D9C8FF'], [845, 548, 5, '!', '#FFC2C2'], [935, 552, -7, '$', '#C8F0C0'], [1025, 546, 4, '%', '#FFE08A'],
];
const phishing: SceneDef = {
  id: 'phishing',
  tint: ['#EAF8FA', '#CDEDF2'],
  Stage: ({f}) => {
    const sp = C('b19.spam'), fk = C('b20.fake'), ph = C('b20.phish'), nt = C('b21.net'), spr = C('b21.spear'), ol = C('b22.olga'), wh = C('b23.whale');
    const seaUp = soft(f, fk, 120);
    const bd = soft(f, fk + 10, 90), reel = prog(f, ph + 40, 20);
    const baitY = lerp(245, 520, bd) - (520 - 300) * reel + (f >= ph && reel < 1 ? osc(f, 0.8, 8) : 0);
    const baitOp = vis(f, fk + 10, ph + 56, 8);
    const whU = soft(f, wh, 140);
    const hp = pop(f, wh + 14, 220, 12);
    return (
      <>
        {f < fk + 10 && (
          <Win x={960} y={500} w={540} h={300} url="mail" sc={pop(f, sp)} op={outF(f, fk, 8)}>
            <svg width={530} height={250} style={{position: 'absolute', left: 0, top: 0}}>
              <g transform="translate(-690 -400)">
                {SPAM.map(([x, y, r, s, c], i) => {
                  const t0 = sp + 8 + i * 6;
                  if (f < t0) return null;
                  return <Env key={i} x={x} y={y - (1 - pop(f, t0, 220, 12)) * 150} sym={s} col={c} rot={r} />;
                })}
              </g>
            </svg>
          </Win>
        )}
        <Chip f={f} a={sp + 20} out={fk} x={960} y={705} en="Spam" ru="непрошеная реклама" />
        {f >= fk && (
          <Grp dy={60 * (1 - seaUp)} op={fadeIn(f, fk, 10)}>
            <Svg>
              <defs>
                <clipPath id="lp01sea"><rect x={420} y={440} width={1125} height={412} rx={30} /></clipPath>
              </defs>
              <g clipPath="url(#lp01sea)">
                <path d={wavePath(420, 1545, 492, 9, f * 0.08)} fill="#9ADCF2" stroke={NAVY} strokeWidth={4} />
                <path d={wavePath(420, 1545, 600, 7, -f * 0.06 + 1, 210)} fill="#7FCBEA" />
                <path d={wavePath(420, 1545, 730, 6, f * 0.05 + 2, 250)} fill="#62B6DE" />
              </g>
              <path d="M 420 852 L 1545 852" stroke={NAVY} strokeWidth={4} />
            </Svg>
          </Grp>
        )}
        {baitOp > 0 && (
          <Svg op={baitOp}>
            <line x1={960} y1={245} x2={960} y2={baitY - 30} stroke={NAVY} strokeWidth={3} />
            <Env x={960} y={baitY} bank col="#FFF6D8" rot={osc(f, 1.1, 5)} />
          </Svg>
        )}
        {f >= nt && <Pic src={L('fish_school')} x={590 + 20 * prog(f, nt, 40)} y={680} h={150} op={fadeIn(f, nt, 8)} rot={f >= nt + 28 ? osc(f, 0.3, 3) : 0} />}
        {f >= nt + 14 && <Pic src={L('fish_net')} x={610} y={665 - 255 * (1 - pop(f, nt + 14, 200, 12))} h={230} op={0.86 * fadeIn(f, nt + 14, 4)} />}
        <Chip f={f} a={nt + 34} x={610} y={320} en="Phishing" ru="одно письмо — тысячам" />
        {f >= spr && <Pic src={L('fish_glasses')} x={930} y={700 + osc(f, 1.4, 3)} h={140} sc={pop(f, spr)} flip={f >= ol} rot={f >= ol ? osc(f, 0.7, 4) : 0} />}
        {f >= spr + 8 && <Pic src={L('spear')} x={1095} y={540 - 80 * (1 - pop(f, spr + 8, 220, 12))} w={280} rot={-79 + (f >= spr + 14 ? 3 * Math.sin((f - spr - 14) * 0.9) * Math.max(0, 1 - (f - spr - 14) / 24) : 0)} />}
        {f >= spr + 16 && <Paper x={1205} y={455} en="Invoice" ru="счёт" sc={pop(f, spr + 16)} rot={osc(f, 0.8, f >= ol ? 9 : 3)} />}
        <Chip f={f} a={spr + 30} x={985} y={320} en="Spear phishing" ru="письмо одному" />
        {f >= wh && <Pic src={L('whale_tie')} x={1385} y={730 + 120 * (1 - whU)} h={200} op={fadeIn(f, wh, 6)} />}
        {f >= wh + 4 && f < wh + 40 && (
          <Svg>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const t = (f - wh - 4) / 30, ang = Math.PI * (0.15 + 0.14 * i);
              return <circle key={i} cx={1390 - Math.cos(ang) * 170 * t} cy={640 - Math.sin(ang) * 150 * t + 260 * t * t} r={8 - 4 * t} fill="#9ADCF2" stroke={NAVY} strokeWidth={3} opacity={1 - t} />;
            })}
          </Svg>
        )}
        {f >= wh + 14 && (
          <Grp dx={60 * (1 - hp)} dy={-60 * (1 - hp)} op={fadeIn(f, wh + 14, 4)}>
            <Svg><path d="M 1505 500 Q 1532 470 1552 462" stroke="#8A6A3C" strokeWidth={4} fill="none" strokeDasharray="7 4" /></Svg>
            <Pic src={L('spear')} x={1415} y={542} w={200} rot={-25} />
          </Grp>
        )}
        <Chip f={f} a={wh + 30} x={1385} y={320} en="Whaling" ru="охота на директоров" />
        <TC f={f} a={sp} out={ph - 6} term="Spam" def="Unsolicited email, usually a method of advertising." hl={['Unsolicited']} ru="непрошеные письма, обычно реклама" />
        <TC f={f} a={ph} out={spr - 6} term="Phishing" def="Contact by email or message from someone masquerading as a legitimate person or organization." hl={['masquerading as a legitimate']} ru="письмо-ловушка «от банка» или «от коллеги»" />
        <TC f={f} a={spr} out={wh - 6} term="Spear phishing" def="Customized emails to a specific person, based on what the attacker knows about them." hl={['Customized']} ru="письмо под одного человека, с его личными деталями" />
        <TC f={f} a={wh} term="Whaling" def="Phishing that targets high-profile individuals, such as senior executives." hl={['high-profile']} ru="охота на «китов»: директоров и важных людей" />
      </>
    );
  },
  bot: (f) => {
    const fk = C('b20.fake'), ph = C('b20.phish'), nt = C('b21.net'), spr = C('b21.spear'), ol = C('b22.olga'), wh = C('b23.whale');
    return B({
      pose: ps(f, [[0, 'point'], [fk, 'explain'], [nt, 'point'], [ol, 'think'], [wh, 'point']]),
      emo: em(f, [[0, 'neutral'], [ol, 'worried'], [wh, 'neutral']]),
      gaze: gz(f, [[0, [960, 500]], [fk, [960, 480]], [ph, [960, 520]], [nt, [585, 660]], [spr, [1000, 620]], [ol, [1192, 452]], [wh, [1390, 700]]]),
    });
  },
  stu: (f) => {
    const ph = C('b20.phish'), nt = C('b21.net'), spr = C('b21.spear'), ol = C('b22.olga'), wh = C('b23.whale');
    return S({
      pose: ps(f, [[0, 'idle'], [ph, 'think'], [spr, 'idle'], [wh, 'hand']]),
      emo: em(f, [[0, 'neutral'], [ph, 'think'], [spr, 'surprised'], [ol, 'worried'], [wh, 'think']]),
      gaze: gz(f, [[0, [960, 500]], [nt, [585, 660]], [spr, [930, 690]], [wh, [1390, 700]]]),
      jump: hop(f, spr + 4, 12, 20),
    });
  },
};

/* =================================================================== 7 VISHING: the same bait, by phone and by SMS */
const rotP = (p: P2, c: P2, deg: number): P2 => {
  const a = (deg * Math.PI) / 180, dx = p[0] - c[0], dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};
const coil = (a: P2, b: P2, n = 13, amp = 9) => {
  let d = '';
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
  for (let i = 0; i <= 140; i++) {
    const t = i / 140;
    const o = Math.sin(t * n * 2 * Math.PI) * amp * Math.min(1, t * 8, (1 - t) * 8);
    d += (i ? ' L ' : 'M ') + (a[0] + dx * t + nx * o).toFixed(1) + ' ' + (a[1] + dy * t + ny * o).toFixed(1);
  }
  return d;
};
const vishing: SceneDef = {
  id: 'vishing',
  tint: ['#EEF2FB', '#D3DDF4'],
  Stage: ({f}) => {
    const s5 = C('s05.phone'), vi = C('b24.vish'), sm = C('b24.sms'), de = C('b25.defend'), sc = C('b25.scan');
    const out = prog(f, de, 12);
    const dipA = 12 * (1 - soft(f, s5, 120)) + osc(f, 2.2, 1.5);
    const tipA = rotP([694.8, 246.7], [440, 470], dipA);
    const tipB = rotP([1225.1, 246.7], [1480, 470], -dipA);
    const phY = lerp(tipA[1] + 80, 655, pop(f, vi, 160, 10));
    const smY = lerp(tipB[1] + 160, 625, pop(f, sm, 160, 10));
    const ring = f >= vi + 8 && (f - vi) % 18 < 12 ? Math.sin(f * 2) * 6 : 0;
    const beam = prog(f, sc, 20);
    return (
      <>
        {f >= s5 && (
          <Grp sc={1 - 0.3 * out} op={(1 - out) * fadeIn(f, s5, 10)} ox={960} oy={560}>
            <Grp rot={dipA} ox={440} oy={470}><Pic src={L('fishing_rod')} x={567.4} y={363} h={240} /></Grp>
            <Grp rot={-dipA} ox={1480} oy={470}><Pic src={L('fishing_rod')} x={1352.5} y={363} h={240} flip /></Grp>
            <Svg>
              {f < vi && <line x1={tipA[0]} y1={tipA[1]} x2={tipA[0] + osc(f, 1.3, 6)} y2={tipA[1] + 120} stroke={NAVY} strokeWidth={3} />}
              {f >= vi && <path d={coil(tipA, [660, phY - 72])} stroke="#E0525A" strokeWidth={4} fill="none" />}
              <line x1={tipB[0]} y1={tipB[1]} x2={f < sm ? tipB[0] - osc(f, 1.3, 6) : tipB[0]} y2={f < sm ? tipB[1] + 120 : smY - 156} stroke={NAVY} strokeWidth={3} />
              {f >= sm && <path d={`M ${tipB[0]} ${smY - 158} L ${tipB[0]} ${smY - 140} Q ${tipB[0]} ${smY - 124} ${tipB[0] - 16} ${smY - 128}`} stroke="#8C96AE" strokeWidth={5} fill="none" strokeLinecap="round" />}
            </Svg>
            {f >= vi && <Pic src={L('retro_phone')} x={660} y={phY} h={160} rot={ring} />}
            {f >= sm && (
              <Phone x={tipB[0]} y={smY} w={260} h={280}>
                {f >= sm + 12 && (
                  <div style={{position: 'absolute', left: 12, top: 26, right: 12, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 16, padding: '8px 10px', transform: `scale(${pop(f, sm + 12)})`, transformOrigin: '0% 0%', fontFamily: FONT}}>
                    <div style={{fontSize: 26, fontWeight: 800, color: NAVY, lineHeight: 1.1}}>Tap the link!</div>
                    <div style={{fontSize: 20, fontWeight: 600, color: GR}}>жми ссылку!</div>
                    <svg width={150} height={30} style={{marginTop: 6}}>
                      <g stroke={COL.blue} strokeWidth={5} fill="none"><rect x={4} y={8} width={24} height={14} rx={7} /><rect x={20} y={8} width={24} height={14} rx={7} /></g>
                      <line x1={54} y1={22} x2={142} y2={22} stroke={COL.blue} strokeWidth={5} strokeLinecap="round" />
                    </svg>
                  </div>
                )}
              </Phone>
            )}
            <SBub f={f} a={vi + 10} out={vi + 75} x={905} y={560} w={250} h={84} lines={['Password, now!']} ru="пароль, срочно!" tx={748} ty={628} />
            <Chip f={f} a={vi + 16} x={660} y={800} en="Vishing" ru="голосом" />
            <Chip f={f} a={sm + 16} x={1225} y={820} en="SMiShing" ru="по SMS" />
          </Grp>
        )}
        {f >= de + 8 && (
          <Win x={960} y={575} w={720} h={340} url="mail" sc={pop(f, de + 8)}>
            <div style={{position: 'absolute', left: 24, top: 14, display: 'flex', alignItems: 'center', gap: 14, fontFamily: FONT}}>
              <div style={{width: 66, height: 66, borderRadius: 33, overflow: 'hidden', border: `3px solid ${NAVY}`, background: '#E3ECFA', position: 'relative', flex: 'none', boxSizing: 'border-box'}}>
                <Img src={staticFile(K('director') + '.png')} style={{position: 'absolute', left: 30 - wOf(K('director'), 170) / 2, top: 0, width: wOf(K('director'), 170), height: 170}} />
              </div>
              <div>
                <div style={{fontSize: 28, fontWeight: 800, color: NAVY, lineHeight: 1.1}}>From: Director</div>
                <div style={{fontSize: 21, fontWeight: 600, color: GR}}>от директора, знакомый</div>
              </div>
              <svg width={34} height={34} style={{flex: 'none'}}><circle cx={17} cy={17} r={15} fill={COL.green} stroke={NAVY} strokeWidth={3} /><path d="M9 17.5 L15 23 L25 11" stroke="#fff" strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
            <div style={{position: 'absolute', left: 26, top: 100, fontFamily: FONT, whiteSpace: 'nowrap'}}>
              <span style={{fontSize: 28, fontWeight: 800, color: NAVY}}>New invoice</span>
              <span style={{fontSize: 21, fontWeight: 600, color: GR}}>  · новый счёт</span>
            </div>
            <div style={{position: 'absolute', left: 26, top: 150, width: 430, height: 10, borderRadius: 5, background: '#D5DCE8'}} />
            <div style={{position: 'absolute', left: 26, top: 170, width: 300, height: 10, borderRadius: 5, background: '#D5DCE8'}} />
            <div style={{position: 'absolute', left: 24, top: 198, width: 662, height: 76, border: `3px solid ${NAVY}`, borderRadius: 16, background: '#F4F7FD', display: 'flex', alignItems: 'center', gap: 14, paddingLeft: 16, boxSizing: 'border-box', fontFamily: FONT}}>
              <svg width={30} height={52}><path d="M 18 8 L 18 38 A 7 7 0 0 1 4 38 L 4 12 A 11 11 0 0 1 26 12 L 26 40" stroke={NAVY} strokeWidth={4} fill="none" strokeLinecap="round" /></svg>
              <svg width={40} height={52}><path d="M3 3 H28 L37 12 V49 H3 Z" fill="#fff" stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" /><rect x={9} y={22} width={20} height={4} rx={2} fill="#C2CCDC" /><rect x={9} y={31} width={14} height={4} rx={2} fill="#C2CCDC" /></svg>
              <div style={{fontSize: 28, fontWeight: 700, color: NAVY, fontFamily: 'Menlo, "DejaVu Sans Mono", monospace'}}>invoice.pdf</div>
            </div>
            {f >= sc && beam < 1 && <div style={{position: 'absolute', left: 0, right: 0, top: lerp(-30, 290, beam), height: 30, background: 'rgba(115,199,92,0.45)', borderTop: '3px solid #4FA83A', borderBottom: '3px solid #4FA83A'}} />}
          </Win>
        )}
        {f >= sc && f < sc + 34 && <Ic n="search" x={lerp(700, 1180, beam)} y={690} s={120} op={vis(f, sc, sc + 26, 6)} />}
        {f >= sc + 22 && <Ic n="bug" x={1236} y={690} s={74} sc={pop(f, sc + 22)} />}
        <StampX f={f} at={sc + 34} x={1236} y={690} size={104} />
        <TC f={f} a={vi} out={sm - 6} term="Vishing" def="Voice phishing: criminals use voice calls to get information." hl={['voice calls']} ru="обман голосом, по телефону" />
        <TC f={f} a={sm} out={de - 6} term="SMiShing" def="Fake text messages lead you to a malicious website or phone number." hl={['Fake text messages']} ru="поддельные SMS со ссылкой или номером" />
        <TC f={f} a={de} term="Attachments" def="Never assume attachments are safe, even from a trusted contact. Always scan them before opening." hl={['Always scan']} ru="вложения сначала проверяй антивирусом" />
      </>
    );
  },
  bot: (f) => {
    const s5 = LS('s05'), vi = C('b24.vish'), sm = C('b24.sms'), de = C('b25.defend'), sc = C('b25.scan');
    return B({
      pose: ps(f, [[0, 'explain'], [s5, 'idle'], [vi, 'point'], [vi + 60, 'explain'], [sm, 'point'], [de, 'explain'], [sc + 24, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [sc + 24, 'proud']]),
      gaze: gz(f, [[0, [960, 500]], [s5, STU_EYE()], [vi, [640, 650]], [sm, [1263, 615]], [de, [960, 560]], [sc, [1236, 690]]]),
    });
  },
  stu: (f) => {
    const vi = C('b24.vish'), sm = C('b24.sms'), de = C('b25.defend'), sc = C('b25.scan');
    return S({
      pose: ps(f, [[0, 'hand'], [vi, 'think'], [sm, 'idle'], [sc + 24, 'thumb']]),
      emo: em(f, [[0, 'think'], [sm, 'surprised'], [de, 'neutral'], [sc + 24, 'happy']]),
      gaze: gz(f, [[0, BOT_EYE()], [vi, [640, 650]], [sm, [1263, 615]], [de, [960, 560]]]),
      jump: hop(f, sm + 4, 12, 20),
    });
  },
};

/* =================================================================== 8 OFFICE: one office, three tricks, the camera walks along it */
function Keypad({x, y, w, h, lit = -1, op = 1, sc = 1}: {x: number; y: number; w: number; h: number; lit?: number; op?: number; sc?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  const kw = (w - 36) / 3, kh = (h - 40) / 4;
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: x - w / 2, top: y - h / 2, overflow: 'visible', opacity: op, transform: `scale(${sc})`}}>
      <rect x={2} y={2} width={w - 4} height={h - 4} rx={12} fill="#5B6782" stroke={NAVY} strokeWidth={4} />
      {Array.from({length: 12}).map((_, i) => (
        <rect key={i} x={12 + (i % 3) * (kw + 6)} y={10 + Math.floor(i / 3) * (kh + 6)} width={kw} height={kh} rx={4} fill={i === lit ? COL.yellow : '#E8EDF6'} stroke={NAVY} strokeWidth={2.5} />
      ))}
    </svg>
  );
}
const Panel: React.FC<{x: number; y: number; w: number; h: number; sc: number}> = ({x, y, w, h, sc}) =>
  sc <= 0.001 ? null : <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, background: 'rgba(255,255,255,0.92)', border: `4px solid ${NAVY}`, borderRadius: 24, boxSizing: 'border-box', transform: `scale(${sc})`, boxShadow: '0 8px 0 rgba(33,41,63,0.10)'}} />;
const office: SceneDef = {
  id: 'office',
  tint: ['#FBF6E9', '#F0E5C6'],
  Stage: ({f}) => {
    const ask = C('s06.ask'), yes = C('b26.yes'), sh = C('b26.shoulder'), ss = C('b26.ss'), bi = C('b26.bino'), tr = C('b27.trash'), dd = C('b27.dd'), dr = C('b28.door'), pb = C('b28.pb'), de = C('b29.defend'), cv = C('b29.cover'), sd = C('b29.shred'), nd = C('b29.nodoor');
    const cc = 800 + 950 * prog(f, tr, 26) + 900 * prog(f, dr, 26);
    const off = 960 - cc;
    const fr = soft(f, ask, 140);
    const frOut = 1 - prog(f, de, 10);
    const lit = f >= sh && f < sh + 70 ? Math.floor((f - sh) / 5) % 12 : -1;
    const lean = 8 * prog(f, sh + 4, 12);
    const arcP = prog(f, sh + 16, 16);
    const pT = [prog(f, tr + 30, 18), prog(f, tr + 38, 18)];
    const inv = arcPt(pT[0], 1720, 610, 1480, 500, 90), pwd = arcPt(pT[1], 1780, 610, 2030, 490, 90);
    const hk = prog(f, dr + 26, 60);
    const green = f >= dr + 22;
    const hand = soft(f, cv, 130);
    const shredT = [prog(f, sd, 14), prog(f, sd + 12, 14)];
    const glass = prog(f, nd, 8);
    return (
      <>
        {f >= ask && frOut > 0 && (
          <div style={{position: 'absolute', left: 420, top: 245, width: 1125, height: 625, transform: `scale(${0.9 + 0.1 * fr})`, opacity: clamp01(fr * 2) * frOut, border: `4px solid ${NAVY}`, borderRadius: 30, overflow: 'hidden', background: '#FBF4E4', boxSizing: 'border-box', boxShadow: '0 8px 0 rgba(33,41,63,0.10)'}}>
            <div style={{position: 'absolute', left: -424, top: -249, width: 1920, height: 1080}}>
              <Svg>
                <rect x={0} y={836} width={1920} height={16} fill="#E9D9BC" stroke={NAVY} strokeWidth={3} />
                <rect x={0} y={852} width={1920} height={30} fill="#D6B98C" />
                {[1250, 2200, 3050].map((px) => (
                  <g key={px} transform={`translate(${px + off - 60} 330)`}>
                    <rect x={0} y={0} width={120} height={150} rx={8} fill="#FFFFFF" stroke={NAVY} strokeWidth={4} />
                    <rect x={10} y={10} width={100} height={130} rx={4} fill="#CFEAF8" />
                    <path d="M 10 140 L 46 78 L 70 112 L 86 92 L 110 140 Z" fill="#8BD07A" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
                    <circle cx={84} cy={40} r={12} fill={COL.yellow} stroke={NAVY} strokeWidth={3} />
                  </g>
                ))}
                <g transform={`translate(${off} 0)`}>
                  <rect x={300} y={310} width={200} height={140} rx={8} fill="#BFE4F8" stroke={NAVY} strokeWidth={5} />
                  <line x1={400} y1={310} x2={400} y2={450} stroke={NAVY} strokeWidth={4} />
                  <rect x={290} y={444} width={220} height={14} rx={5} fill="#E9D9BC" stroke={NAVY} strokeWidth={4} />
                  <rect x={756} y={746} width={16} height={92} fill="#A86F40" stroke={NAVY} strokeWidth={4} />
                  <rect x={1008} y={746} width={16} height={92} fill="#A86F40" stroke={NAVY} strokeWidth={4} />
                  <rect x={740} y={733} width={300} height={18} rx={5} fill="#C98B55" stroke={NAVY} strokeWidth={4} />
                </g>
              </Svg>
              {f >= bi && <Pic src={PO('l02_10')} x={400 + off} y={400 - 28 * soft(f, bi)} h={70} op={fadeIn(f, bi, 6)} />}
              <Burst f={f} at={bi + 10} x={430 + off} y={360} r={34} color="#fff" n={6} />
              <Keypad x={890 + off} y={683} w={150} h={100} lit={lit} />
              {f >= sh && <Pic src={K('hacker')} x={400 + off} y={850} h={310} bottom rot={lean} op={fadeIn(f, sh, 8)} />}
              {f >= yes && <Pic src={K('olga')} x={640 + off} y={850} h={290} bottom op={fadeIn(f, yes, 8)} />}
              {arcP > 0 && <Svg><path d={qPath(440 + off, 590, 670 + off, 440, 890 + off, 636, arcP)} stroke={COL.red} strokeWidth={5} strokeDasharray="12 9" fill="none" strokeLinecap="round" /></Svg>}
              <Pic src={L('dumpster_dive')} x={1750 + off} y={850} h={300} bottom rot={f >= tr + 22 ? osc(f, 0.35, f < tr + 60 ? 3 : 1) : 0} />
              {f >= tr + 30 && <Paper x={inv[0] + off} y={inv[1] + (pT[0] >= 1 ? osc(f, 1.6, 4) : 0)} en="invoice" ru="счёт" rot={-8 + 20 * (1 - pT[0])} sc={0.6 + 0.4 * pT[0]} />}
              {f >= tr + 38 && <Paper x={pwd[0] + off} y={pwd[1] + (pT[1] >= 1 ? osc(f, 1.6, 4, 1) : 0)} en="password" ru="пароль" rot={7 - 20 * (1 - pT[1])} sc={0.6 + 0.4 * pT[1]} />}
              <Pic src={L('badge_door')} x={2650 + off} y={850} h={420} bottom />
              <Svg>
                <circle cx={2793.6 + off} cy={588} r={11} fill={green ? '#5BE36B' : '#8C96AE'} stroke={NAVY} strokeWidth={3} style={{filter: green ? 'drop-shadow(0 0 8px #5BE36B)' : undefined}} />
              </Svg>
              <Burst f={f} at={dr + 22} x={2793.6 + off} y={588} r={30} color="#5BE36B" n={6} />
              {f >= dr + 10 && <Pic src={K('olga')} x={2380 + off} y={850} h={290} bottom op={fadeIn(f, dr + 10, 8)} />}
              {f >= dr + 26 && f < dr + 90 && <Pic src={K('hacker')} x={lerp(3040, 2700, hk) + off} y={850 - Math.abs(Math.sin(hk * Math.PI * 5)) * 6} h={300} bottom sc={1 - 0.1 * prog(f, dr + 66, 16)} op={fadeIn(f, dr + 26, 8) * (1 - prog(f, dr + 70, 14))} />}
            </div>
          </div>
        )}
        <Chip f={f} a={ss} out={tr} x={960} y={290} en="Shoulder surfing" ru="подглядывание" />
        <Chip f={f} a={dd} out={dr} x={960} y={290} en="Dumpster diving" ru="рыться в мусоре" />
        <Chip f={f} a={pb} out={de} x={960} y={290} en="Piggybacking / Tailgating" ru="пройти следом" />
        {f >= de && (
          <>
            {[590, 960, 1330].map((x, i) => <Panel key={i} x={x} y={605} w={340} h={470} sc={pop(f, de + 6 + i * 6)} />)}
            <Chip f={f} a={de + 10} x={590} y={300} en="Shoulder surfing" ru="подглядывание" />
            <Chip f={f} a={de + 16} x={960} y={300} en="Dumpster diving" ru="рыться в мусоре" />
            <Chip f={f} a={de + 22} x={1330} y={300} en="Tailgating" ru="пройти следом" />
            <Keypad x={590} y={680} w={200} h={130} sc={pop(f, de + 10)} />
            {f >= de + 14 && <Ic n="eye" x={692} y={440} s={70} sc={pop(f, de + 14)} />}
            {f >= de + 18 && (
              <Svg>
                {f < cv + 10 ? <line x1={672} y1={478} x2={612} y2={608} stroke={COL.red} strokeWidth={5} strokeDasharray="10 8" />
                  : <><line x1={672} y1={478} x2={652} y2={521} stroke="#9AA3B5" strokeWidth={5} strokeDasharray="10 8" /><line x1={632} y1={565} x2={612} y2={608} stroke="#9AA3B5" strokeWidth={5} strokeDasharray="10 8" /></>}
              </Svg>
            )}
            {f >= cv && <Pic src={PO('l10_1')} x={575} y={lerp(470, 640, hand)} h={120} op={fadeIn(f, cv, 6)} />}
            <StampX f={f} at={cv + 12} x={642} y={543} size={44} />
            {shredT[0] < 1 && <Paper x={960} y={lerp(440, 660, shredT[0])} en="invoice" ru="счёт" sc={(1 - 0.5 * shredT[0]) * pop(f, de + 16)} op={1 - shredT[0]} />}
            {shredT[1] < 1 && <Paper x={960} y={lerp(545, 660, shredT[1])} en="password" ru="пароль" sc={(1 - 0.5 * shredT[1]) * pop(f, de + 18)} op={1 - shredT[1]} />}
            <Pic src={L('shredder')} x={960 + shake(f, sd + 6, 30, 4)} y={735} h={170} sc={pop(f, de + 16)} />
            <Pic src={L('badge_door')} x={1275} y={820} h={230} bottom sc={pop(f, de + 22)} />
            {glass > 0 && (
              <div style={{position: 'absolute', left: 1186.7, top: 604.6, width: 136, height: 206, transformOrigin: '0% 50%', transform: `scaleX(${0.35 + 0.65 * glass})`, opacity: clamp01(glass * 3)}}>
                <Glass x={0} y={0} w={136} h={206} cross={false} />
                <div style={{position: 'absolute', left: 108, top: 92, width: 10, height: 34, borderRadius: 5, background: '#C4CBD9', border: `3px solid ${NAVY}`}} />
              </div>
            )}
            {f >= de + 22 && <Pic src={K('hacker')} x={1447 - 20 * prog(f, nd + 4, 8) + 20 * prog(f, nd + 14, 10) + shake(f, nd + 12, 14, 7)} y={820} h={140} bottom sc={pop(f, de + 26)} />}
            <NoSign f={f} at={nd + 14} x={1445} y={625} size={70} />
          </>
        )}
        <TC f={f} a={ss} out={dd - 6} term="Shoulder surfing" def="Looking over a target's shoulder to get PINs, access codes or card details." hl={['PINs, access codes']} ru="подглядывание через плечо" />
        <TC f={f} a={dd} out={pb - 6} term="Dumpster diving" def="Going through a target's trash to see what information was thrown out." hl={['trash']} ru="поиск ценного в мусоре" />
        <TC f={f} a={pb} out={de} term="Piggybacking / Tailgating" def="A criminal follows an authorized person into a secure area." hl={['follows an authorized person']} ru="пройти в закрытую зону следом за сотрудником" />
      </>
    );
  },
  bot: (f) => {
    const yes = C('b26.yes'), sh = C('b26.shoulder'), ss = C('b26.ss'), bi = C('b26.bino'), tr = C('b27.trash'), dd = C('b27.dd'), dr = C('b28.door'), pb = C('b28.pb'), de = C('b29.defend'), cv = C('b29.cover'), sd = C('b29.shred'), nd = C('b29.nodoor');
    return B({
      pose: ps(f, [[0, 'idle'], [yes, 'cheer'], [sh, 'point'], [ss, 'explain'], [bi, 'point'], [tr - 2, 'explain'], [tr + 26, 'point'], [dd, 'explain'], [dr + 26, 'point'], [pb, 'explain'], [cv, 'point'], [nd, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [yes, 'happy'], [sh, 'neutral'], [nd, 'proud']]),
      gaze: gz(f, [[0, STU_EYE()], [yes, [800, 700]], [sh, [1050, 683]], [bi, [560, 380]], [tr, [960, 650]], [dr, [960, 640]], [de, [960, 600]], [cv, [590, 650]], [sd, [960, 700]], [nd, [1330, 700]]]),
    });
  },
  stu: (f) => {
    const sh = C('b26.shoulder'), tr = C('b27.trash'), dr = C('b28.door'), de = C('b29.defend'), nd = C('b29.nodoor');
    return S({
      pose: ps(f, [[0, 'hand'], [sh, 'idle'], [tr, 'think'], [dr, 'idle'], [nd, 'thumb']]),
      emo: em(f, [[0, 'think'], [sh, 'surprised'], [tr, 'think'], [dr, 'worried'], [nd, 'happy']]),
      gaze: gz(f, [[0, BOT_EYE()], [sh, [900, 640]], [tr, [960, 650]], [dr, [960, 640]], [de, [960, 600]]]),
      jump: hop(f, sh + 10, 12, 20) + hop(f, nd + 2, 14, 26),
    });
  },
};

/* =================================================================== 9 VIRUS vs WORM: the burr and the mole */
const virus: SceneDef = {
  id: 'virus',
  tint: ['#F0F8EE', '#D3EBCB'],
  Stage: ({f}) => {
    const ml = C('b30.mal'), mw = C('b30.malware'), bu = C('b31.burr'), st = C('b31.stick'), pe = C('b31.person'), mo = C('b32.mole'), dg = C('b32.dig'), ho = C('b32.holes'), su = C('s07.sum'), ye = C('b33.yes');
    const tr = prog(f, bu, 16);
    const on = bu + 8;
    const stk = prog(f, st, 10);
    const ct = prog(f, pe + 8, 20);
    const carried = f >= pe + 8;
    const [cx, cy] = carried ? arcPt(ct, 540, 600, 815, 600, 110) : [540, 600];
    const docRed = f >= st + 6;
    const bX = stk > 0 ? lerp(540, cx + 18, stk) : lerp(600, 540, tr);
    const bY = stk > 0 ? lerp(462, cy - 24, stk) : lerp(560, 462, tr);
    const bH = stk > 0 ? lerp(80, 40, stk) : lerp(210, 80, tr);
    const handOp = vis(f, pe, pe + 30, 6);
    const grip: P2 = f < pe + 8 ? [540, lerp(520, 575, prog(f, pe, 8))] : [cx, cy - 25];
    const mPos = [1090, 1265, 1440];
    const mIdx = f < dg + 14 ? 0 : f < dg + 42 ? 1 : 2;
    const mA = [mo, dg + 14, dg + 42][mIdx];
    const sinkAt = mIdx === 0 ? dg : mIdx === 1 ? dg + 28 : 1e9;
    const mSc = f < mo ? 0 : pop(f, mA, 200, 12) * (1 - prog(f, sinkAt, 6));
    const red = [mo + 6, dg + 18, dg + 46];
    const holeK = pulse(f, ho, 2, 14);
    return (
      <>
        {f >= ml && tr < 1 && (
          <>
            <Pic src={L('gift_closed')} x={1320} y={560} h={210} sc={pop(f, ml + 12)} op={1 - prog(f, bu, 8)} style={{filter: 'brightness(0)'}} />
            {[0, 1, 2].map((i) => <BigText key={i} f={f} at={ml + 14 + i * 6} x={[600, 960, 1320][i]} y={405} text="?" size={56} color={COL.yellow} out={bu} rot={osc(f, 1.2, 8, i)} />)}
            <Pic src={L('mole')} x={lerp(960, 1090, tr)} y={lerp(560, 790, tr)} h={lerp(210, 100, tr)} sc={pop(f, ml + 6)} op={1 - tr} style={{filter: 'brightness(0)'}} />
          </>
        )}
        {f >= on && (
          <>
            <VS f={f} at={[on, on]} left={['Virus', 'вирус', COL.green]} right={['Worm', 'червь', COL.coral]} />
            <Svg op={fadeIn(f, on, 8)}>
              <rect x={1000} y={715} width={535} height={130} rx={20} fill="#B98A5E" stroke={NAVY} strokeWidth={4} />
              {Array.from({length: 22}).map((_, i) => <circle key={i} cx={1020 + rnd(i + 3) * 495} cy={752 + rnd(i + 40) * 80} r={4 + rnd(i) * 5} fill="#8E6440" />)}
              {mPos.map((x, i) => <ellipse key={i} cx={x} cy={727} rx={26} ry={8} fill={holeK > 0 ? COL.red : '#3A2A1C'} opacity={holeK > 0 ? 0.5 + 0.5 * holeK : 1} stroke={NAVY} strokeWidth={2} />)}
              {f >= dg && <path d={`M 1090 805 L ${lerp(1090, 1265, prog(f, dg, 14))} 805`} stroke="#5A3D24" strokeWidth={7} strokeDasharray="13 9" />}
              {f >= dg + 28 && <path d={`M 1265 805 L ${lerp(1265, 1440, prog(f, dg + 28, 14))} 805`} stroke="#5A3D24" strokeWidth={7} strokeDasharray="13 9" />}
            </Svg>
            <Mon x={540} y={600} w={200} h={150} stand={18} sc={pop(f, on)} />
            <Mon x={815} y={600} w={200} h={150} stand={18} sc={pop(f, on + 3)} />
            {mPos.map((x, i) => <Mon key={i} x={x} y={600} w={160} h={125} stand={16} sc={pop(f, on + 6 + i * 3)} scr={f >= red[i] ? '#FF9A9A' : '#CFE3FF'} />)}
            {[760, 870].map((x, i) => <Doc key={i} x={x} y={600} w={50} h={64} sc={pop(f, on + 6)} bg={f >= pe + 36 + i * 6 ? '#FFD6D6' : '#fff'} />)}
            {[760, 870].map((x, i) => (f >= pe + 36 + i * 6 ? <Pic key={i} src={L('burr')} x={x + 15} y={578} h={32} sc={pop(f, pe + 36 + i * 6)} /> : null))}
            <Doc x={cx} y={cy} w={56} h={72} sc={carried && ct >= 1 ? pop(f, pe + 28, 200, 12) : pop(f, on + 4)} bg={docRed ? '#FFD6D6' : '#fff'} />
            {mSc > 0.01 && <Pic src={L('mole')} x={mPos[mIdx]} y={835} h={115} bottom sc={mSc} />}
            {[mo, dg + 14, dg + 42].map((a, i) => <Burst key={i} f={f} at={a} x={mPos[i]} y={722} r={56} color="#8E6440" n={7} />)}
            {handOp > 0 && <Pic src={PO('l10_1')} x={grip[0] + 42} y={grip[1] - 42} h={120} op={handOp} />}
          </>
        )}
        {f >= ml && <Pic src={L('burr')} x={bX} y={bY} h={bH} sc={pop(f, ml)} rot={stk > 0 ? 0 : osc(f, 1.4, 5)} style={{filter: tr < 1 ? `brightness(${tr})` : undefined}} />}
        <Chip f={f} a={pe + 40} x={670} y={790} en="needs a person" ru="нужен человек" g={pulse(f, su, 2, 15)} check={ye + 2} />
        <Chip f={f} a={ho + 4} x={1265} y={470} en="by itself, through holes" ru="сам, через дыры" g={pulse(f, su + 30, 2, 15)} check={ye + 2} />
        <TC f={f} a={mw} out={bu - 6} term="Malware" def="Any code that can steal data, bypass access controls or harm a system." hl={['steal data, bypass access controls']} ru="любой вредный код" />
        <TC f={f} a={bu} out={mo - 6} term="Virus" def="Attaches its code to other files; it runs when the file is opened." hl={['Attaches its code to other files']} ru="вирус цепляется к файлу, запускает его человек" />
        <TC f={f} a={mo} term="Worm" def="Replicates by itself, exploiting vulnerabilities in networks." hl={['Replicates by itself']} ru="червь размножается сам, через дыры в сети" />
      </>
    );
  },
  bot: (f) => {
    const bu = C('b31.burr'), st = C('b31.stick'), pe = C('b31.person'), mo = C('b32.mole'), dg = C('b32.dig'), s7 = LS('s07'), ye = C('b33.yes');
    return B({
      pose: ps(f, [[0, 'explain'], [st, 'point'], [pe, 'explain'], [dg, 'point'], [s7, 'idle'], [ye, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [ye, 'happy']]),
      gaze: gz(f, [[0, [960, 560]], [bu, [540, 560]], [pe, [680, 520]], [mo, [1090, 760]], [dg, [1265, 700]], [s7, STU_EYE()], [ye, [960, 640]]]),
    });
  },
  stu: (f) => {
    const bu = C('b31.burr'), mo = C('b32.mole'), dg = C('b32.dig'), su = C('s07.sum'), ye = C('b33.yes');
    return S({
      pose: ps(f, [[0, 'think'], [bu, 'idle'], [su, 'hand'], [ye, 'thumb']]),
      emo: em(f, [[0, 'think'], [bu, 'neutral'], [dg, 'surprised'], [su, 'think'], [ye, 'happy']]),
      gaze: gz(f, [[0, [960, 560]], [bu, [680, 600]], [mo, [1265, 700]], [su, BOT_EYE()]]),
      jump: hop(f, dg + 16, 12, 22),
    });
  },
};

/* =================================================================== 10 TROJAN: the gift with a surprise */
const trojan: SceneDef = {
  id: 'trojan',
  tint: ['#FFF1EE', '#F7D6CF'],
  Stage: ({f}) => {
    const gi = C('b34.gift'), fr = C('b34.free'), ins = C('b34.inside'), ol = C('b35.olga'), ma = C('b35.mask'), gu = C('s08.guess'), ye = C('b36.yes'), ru = C('b36.rule');
    const inv = Math.max(wd('b34', 'счёт'), fr + 20);
    const flip = prog(f, inv, 10);
    const fly = prog(f, ol + 12, 22);
    const [gx, gy] = arcPt(fly, 820, 650, 1405, 655, 130);
    const hit = f >= ol + 34;
    const fadeR = 1 - prog(f, ru, 10);
    const ruV = [wd('b36', 'virus'), wd('b36', 'worm'), wd('b36', 'trojan')].map((v, i) => Math.max(v, ru + 4 + i * 8));
    const tagOp = vis(f, fr, ol, 8);
    const sy = Math.max(0.03, Math.abs(Math.cos(Math.PI * flip)));
    const front = flip < 0.5;
    return (
      <>
        {f >= gi && fly < 1 && (
          <Pic src={L(f < ins ? 'gift_closed' : 'gift_open')} x={gx} y={gy - (f < ins ? (1 - pop(f, gi, 200, 12)) * 110 : 0) + (f < ins ? 0 : -10)} h={f < ins ? 360 : 380} sc={lerp(1, 0.18, fly) * (f >= ins && f < ins + 10 ? 1 + 0.08 * (1 - (f - ins) / 10) : 1)} style={{filter: f >= ins ? glowF(COL.red, 0.4 + 0.4 * pulse(f, ins, 3, 16)) : undefined}} />
        )}
        <Burst f={f} at={gi + 8} x={820} y={650} r={190} color={COL.yellow} n={10} />
        <Burst f={f} at={ins} x={820} y={470} r={110} color={COL.coral} n={9} />
        {tagOp > 0 && (
          <>
            <Svg op={tagOp}><path d="M 1036 560 Q 1012 590 994 612" stroke={NAVY} strokeWidth={3} fill="none" /></Svg>
            <div style={{position: 'absolute', left: 1035, top: 520, width: 230, height: 82, opacity: tagOp * clamp01(pop(f, fr) * 2), transform: `scale(${pop(f, fr)}) scaleY(${sy})`, transformOrigin: '0% 50%'}}>
              <svg width={230} height={82} style={{position: 'absolute', left: 0, top: 0}}>
                <path d="M 22 3 H 224 V 79 H 22 L 3 41 Z" fill={front ? '#FFF4C2' : '#FFFFFF'} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
                <circle cx={24} cy={41} r={6} fill="#fff" stroke={NAVY} strokeWidth={3} />
              </svg>
              <div style={{position: 'absolute', left: 36, right: 6, top: 8, textAlign: 'center', fontFamily: FONT}}>
                <div style={{fontSize: 27, fontWeight: 800, color: NAVY, lineHeight: 1.1}}>{front ? 'free game' : 'invoice.pdf'}</div>
                <div style={{fontSize: 21, fontWeight: 600, color: GR}}>{front ? 'бесплатная игра' : 'счёт'}</div>
              </div>
            </div>
          </>
        )}
        {f >= ol && (
          <Grp op={fadeR}>
            <Mon x={1405} y={650} w={240} h={170} stand={20} sc={pop(f, ol)} scr={hit ? '#FF9A9A' : '#DCEBFF'}>
              {!hit && <Img src={staticFile(K('olga') + '.png')} style={{position: 'absolute', left: 109 - wOf(K('olga'), 150) / 2, top: 18, width: wOf(K('olga'), 150), height: 150}} />}
              {hit && <Img src={staticFile(L('gift_open') + '.png')} style={{position: 'absolute', left: 109 - wOf(L('gift_open'), 90) / 2, top: 26, width: wOf(L('gift_open'), 90), height: 90, transform: `scale(${pop(f, ol + 34)})`}} />}
            </Mon>
          </Grp>
        )}
        {hit && f < ol + 42 && <div style={{position: 'absolute', left: 1291, top: 571, width: 228, height: 158, borderRadius: 8, background: '#fff', opacity: 1 - (f - ol - 34) / 8}} />}
        {f >= ma && (
          <Grp op={fadeR}>
            <Pic src={L('gift_closed')} x={600} y={630} h={190} sc={pop(f, ma + 4)} op={0.32} style={{filter: 'grayscale(1)'}} />
            <Pic src={L('gift_closed')} x={1040} y={630} h={190} sc={pop(f, ma + 4)} op={0.32} style={{filter: 'grayscale(1)'}} />
            <Pic src={L('gift_closed')} x={820} y={630 + osc(f, 1.2, 3)} h={190} sc={pop(f, ma)} />
            <StampX f={f} at={ma + 10} x={600} y={630} size={110} />
            <StampX f={f} at={ma + 16} x={1040} y={630} size={110} />
            {f >= ma + 20 && <Cap x={820} y={748} en="no copies" ru="не размножается" size={28} sc={pop(f, ma + 20)} />}
          </Grp>
        )}
        <Thought f={f} a={gu} out={ye + 4} x={1468} y={405} w={184} h={140} tx={1640} ty={505}>
          <Pic src={L('horse_toy')} x={1468} y={405} h={106} sc={pop(f, gu + 6)} />
        </Thought>
        {f >= ruV[0] && (
          <>
            <Pic src={L('burr')} x={580} y={728} h={180} bottom sc={pop(f, ruV[0])} rot={osc(f, 1.1, 5)} />
            <Pic src={L('mole')} x={960} y={728 + osc(f, 0.9, 4)} h={165} bottom sc={pop(f, ruV[1])} />
            <Pic src={L('gift_open')} x={1340} y={728} h={185} bottom sc={pop(f, ruV[2]) * (1 + 0.03 * osc(f, 0.8, 1))} />
          </>
        )}
        <Chip f={f} a={ruV[0]} x={580} y={795} w={350} en="Virus — sticks" ru="цепляется" />
        <Chip f={f} a={ruV[1]} x={960} y={795} w={350} en="Worm — crawls" ru="ползёт сам" />
        <Chip f={f} a={ruV[2]} x={1340} y={795} w={350} en="Trojan — pretends" ru="притворяется" />
        <TC f={f} a={gi} term="Trojan horse" def="Carries out malicious operations by masking its true intent." hl={['masking its true intent']} ru="вредит, притворяясь полезной программой" />
      </>
    );
  },
  bot: (f) => {
    const ins = C('b34.inside'), ol = C('b35.olga'), ma = C('b35.mask'), s8 = LS('s08'), ye = C('b36.yes'), ru = C('b36.rule');
    return B({
      pose: ps(f, [[0, 'point'], [ins, 'explain'], [ol, 'point'], [ma, 'explain'], [s8, 'idle'], [ye, 'cheer'], [ru, 'explain']]),
      emo: em(f, [[0, 'neutral'], [ye, 'happy'], [ru, 'neutral']]),
      gaze: gz(f, [[0, [820, 650]], [ol, [1405, 650]], [ma, [820, 650]], [s8, STU_EYE()], [ru, [960, 700]]]),
    });
  },
  stu: (f) => {
    const ins = C('b34.inside'), ol = C('b35.olga'), gu = C('s08.guess'), ru = C('b36.rule');
    return S({
      pose: ps(f, [[0, 'think'], [ins, 'idle'], [gu, 'hand'], [ru, 'thumb']]),
      emo: em(f, [[0, 'think'], [ins, 'surprised'], [gu, 'happy'], [ru, 'happy']]),
      gaze: gz(f, [[0, [820, 650]], [ol, [1405, 650]], [gu, BOT_EYE()], [ru, [960, 700]]]),
      jump: hop(f, ins + 2, 12, 24),
    });
  },
};

/* =================================================================== 11 RANSOM: padlocked fridge, backups, the time bomb */
const ransom: SceneDef = {
  id: 'ransom',
  tint: ['#FDEFF1', '#F5D0D6'],
  Stage: ({f}) => {
    const rd = C('b37.red'), fz = C('b37.fridge'), rs = C('b37.ransom'), en = C('b38.encrypt'), ask = C('s09.ask'), ng = C('b39.nogo'), bk = C('b39.backup'), bo = C('b40.bomb'), bm = C('b40.boom');
    const boomX = Math.max(wd('b40', 'взрывается'), bm + 24);
    const mv = prog(f, fz, 16);
    const scrOut = prog(f, bo, 10);
    const fzIn = pop(f, fz, 200, 12);
    const fzShake = shake(f, fz + 8, 16, 8) + shake(f, ng + 22, 18, 9);
    const docsOld = 1 - prog(f, bk + 10, 10);
    const bombIn = pop(f, bo + 10, 200, 12);
    const bombDy = -(1 - bombIn) * 110;
    const ex = prog(f, boomX, 40, (x) => x);
    const flipC = prog(f, bm, 10);
    const ringC = f >= bm + 12 && f < boomX ? Math.sin(f * 2.2) * 5 : 0;
    return (
      <>
        {f >= rd && <AbsoluteFill style={{background: COL.red, opacity: 0.2 * (1 - prog(f, rd, 26))}} />}
        {f >= rd && scrOut < 1 && <Pic src={K('ransom_screen')} x={lerp(960, 1400, mv)} y={lerp(520, 360, mv)} h={240} sc={lerp(1, 0.625, mv) * pop(f, rd)} op={1 - scrOut} />}
        {f >= fz && <Pic src={L('fridge_lock')} x={620 + fzShake} y={850 + -(1 - fzIn) * 110} h={410} bottom op={fadeIn(f, fz, 4)} />}
        <Burst f={f} at={fz + 10} x={620} y={846} r={80} color="#C9CED9" n={8} />
        <Chip f={f} a={fz + 16} x={620} y={385} en="PAY → OPEN" ru="плати — открою" />
        {[0, 1, 2].map((i) => (f >= en + i * 4 ? <Doc key={i} x={890 + i * 125} y={650} w={100} h={125} sc={pop(f, en + i * 4)} op={docsOld} scr={f >= en + 14 + i * 4 ? 1 : 0} lock={f >= en + 18 + i * 4 ? pop(f, en + 18 + i * 4) : 0} /> : null))}
        <Chip f={f} a={en + 10} out={bk + 4} x={1015} y={525} en="encrypts files" ru="шифрует файлы" />
        <Svg>
          {[0, 1, 2, 3, 4].map((i) => {
            const a = ask + i * 4;
            if (f < a) return null;
            const gone = prog(f, ng + i * 4, 14);
            if (gone >= 1) return null;
            const yy = 838 - i * 10 - (1 - pop(f, a, 220, 12)) * 80;
            const [gx, gy] = arcPt(gone, 870, yy, 1400, 380, 60);
            return (
              <g key={i} opacity={1 - gone} transform={`translate(${gx} ${gy}) scale(${1 - 0.5 * gone})`}>
                <ellipse cx={0} cy={4} rx={32} ry={9} fill="#E0A82E" stroke={NAVY} strokeWidth={3} />
                <ellipse cx={0} cy={0} rx={32} ry={9} fill={COL.yellow} stroke={NAVY} strokeWidth={3} />
              </g>
            );
          })}
        </Svg>
        {f >= ng + 24 && scrOut < 1 && <Pic src={L('key_gold')} x={1400} y={492} h={52} sc={pop(f, ng + 24)} op={1 - scrOut} />}
        <StampX f={f} at={ng + 34} x={1400} y={492} size={84} out={bo} />
        {f >= bk && <Ic n="hdd" x={1015} y={790} s={110} sc={pop(f, bk)} />}
        {[0, 1, 2].map((i) => {
          const a = bk + 10 + i * 5;
          if (f < a) return null;
          const t = prog(f, a, 14);
          return <Doc key={i} x={lerp(1015, 890 + i * 125, t)} y={lerp(780, 650, t)} w={100} h={125} sc={0.4 + 0.6 * t} bg="#E2F6DA" ok={f >= a + 14 ? pop(f, a + 14) : 0} />;
        })}
        <Chip f={f} a={bk + 6} x={1015} y={525} en="backups" ru="резервные копии" check={bk + 12} />
        {f >= bo + 10 && ex < 0.15 && <Pic src={L('time_bomb')} x={1370 + ringC} y={850 + bombDy} h={250} bottom op={1 - prog(f, boomX, 4)} />}
        {f >= bo + 10 && f < boomX && (
          <Svg>
            <line x1={1369.6 + ringC} y1={760.5 + bombDy} x2={1369.6 + ringC + 24 * Math.sin((Math.floor((f - bo) / 6) * Math.PI) / 6)} y2={760.5 + bombDy - 24 * Math.cos((Math.floor((f - bo) / 6) * Math.PI) / 6)} stroke={COL.red} strokeWidth={4} strokeLinecap="round" />
          </Svg>
        )}
        {f >= bo + 16 && (
          <div style={{position: 'absolute', left: 1295, top: 445, width: 150, height: 120, transform: `scale(${pop(f, bo + 16)}) scaleY(${Math.max(0.03, Math.abs(Math.cos(Math.PI * flipC)))})`}}>
            <CalPage w={150} h={120} big={flipC < 0.5 ? '12' : '13'} ring={flipC >= 0.5 ? prog(f, bm + 6, 10) : 0} />
          </div>
        )}
        <Chip f={f} a={bo + 22} x={1370} y={375} en="trigger: date or event" ru="дата или событие" />
        <Burst f={f} at={boomX} x={1370} y={740} r={190} color="#FF9F43" n={14} />
        <Burst f={f} at={boomX + 3} x={1370} y={740} r={120} color={COL.yellow} n={10} />
        {f >= boomX && ex < 1 && (
          <Svg>
            {[[-70, -20], [0, -50], [70, -15], [-40, 30], [45, 35]].map(([dx, dy], i) => <Puff key={i} x={1370 + dx * (0.6 + ex)} y={740 + dy * (0.6 + ex) - 40 * ex} r={22 + 30 * ex} op={1 - ex} col="#DDE1EA" />)}
          </Svg>
        )}
        <TC f={f} a={rs} out={bo - 6} term="Ransomware" def="Holds a computer system or its data captive until a payment is made." hl={['captive until a payment']} ru="держит данные в заложниках, пока не заплатят" />
        <TC f={f} a={bo} term="Logic bomb" def="Waits for a trigger, such as a date or an event, to set off malicious code." hl={['trigger']} ru="ждёт условие — дату или событие — и срабатывает" />
      </>
    );
  },
  bot: (f) => {
    const fz = C('b37.fridge'), rs = C('b37.ransom'), en = C('b38.encrypt'), s9 = LS('s09'), ng = C('b39.nogo'), bk = C('b39.backup'), bo = C('b40.bomb'), bm = C('b40.boom');
    const bx = Math.max(wd('b40', 'взрывается'), bm + 24);
    return B({
      pose: ps(f, [[0, 'point'], [rs, 'explain'], [s9, 'idle'], [ng, 'think'], [bk, 'explain'], [bo, 'point']]),
      emo: em(f, [[0, 'neutral'], [ng, 'worried'], [bk, 'happy'], [bo, 'neutral'], [bx, 'surprised']]),
      gaze: gz(f, [[0, [960, 520]], [fz, [620, 650]], [en, [1010, 650]], [s9, STU_EYE()], [ng, [870, 800]], [bk, [1010, 720]], [bo, [1370, 720]]]),
    });
  },
  stu: (f) => {
    const fz = C('b37.fridge'), ask = C('s09.ask'), ng = C('b39.nogo'), bk = C('b39.backup'), bo = C('b40.bomb'), bm = C('b40.boom');
    const bx = Math.max(wd('b40', 'взрывается'), bm + 24);
    return S({
      pose: ps(f, [[0, 'idle'], [ask, 'hand'], [ng, 'shrug'], [bk, 'thumb'], [bo, 'idle'], [bx, 'panic']]),
      emo: em(f, [[0, 'worried'], [ask, 'think'], [ng, 'worried'], [bk, 'happy'], [bo, 'neutral'], [bx, 'surprised']]),
      gaze: gz(f, [[0, [960, 520]], [fz, [620, 650]], [ask, BOT_EYE()], [ng, [870, 800]], [bk, [1010, 720]], [bo, [1370, 720]]]),
      jump: hop(f, bx + 2, 16, 40),
    });
  },
};

/* =================================================================== 12 BACKDOOR: the secret door and the invisible thief */
const BDX = 690, BDH = 400;
const SD = {x0: 1004.1, x1: 1119, y0: 629.4, y1: 838.7};
const backdoor: SceneDef = {
  id: 'backdoor',
  tint: ['#F3F0EA', '#E2DACB'],
  Stage: ({f}) => {
    const fx = C('b41.fixed'), bk = C('b41.back'), gu = C('s10.guess'), sc = C('b42.secret'), bd = C('b42.bd'), st = C('b42.stays'), cl = C('b43.cloak'), fl = C('b43.files'), cm = C('b43.cams'), hd = C('b43.hard');
    const g = houseGeo(BDX, 850, BDH);
    const open = prog(f, sc + 4, 12);
    const redK = pulse(f, st, 2, 16);
    const peek = f >= sc + 16 && f < sc + 56 ? Math.sin(((f - sc - 16) / 40) * Math.PI) : 0;
    const walk = prog(f, cl + 10, 40);
    const inv = prog(f, cl + 52, 20);
    const bx = lerp(1062, 1310, walk);
    const flick = f >= fl && f < fl + 8 ? (Math.floor((f - fl) / 2) % 2 ? 1 : 0.45) : 0;
    const turn = prog(f, cm, 12);
    const fake = prog(f, cm + 10, 10);
    const pf = prog(f, gu, 40);
    const ledOn = Math.floor(f / 10) % 2 === 0;
    const mag = f >= hd ? 1310 + 46 * Math.sin(((f - hd) / 24) * Math.PI) : 0;
    return (
      <>
        <Cam0 f={f} k={[[sc, 1.08], [st, 1]]} ox={1060} oy={710}>
          <House f={f} x={BDX} by={850} h={BDH} op={fadeIn(f, fx - 14, 8)} planks={1} plankDrop={1} plankGlow={Math.max(pulse(f, st, 2, 16), pulse(f, fx + 6, 1, 12) * 0.6)} inside={vis(f, bk, sc, 8)} flick={flick} />
          <Pic src={L('secret_door')} x={1060} y={850} h={280} bottom op={fadeIn(f, fx - 14, 8)} />
          {open > 0 && <div style={{position: 'absolute', left: SD.x0, top: SD.y0, width: SD.x1 - SD.x0, height: SD.y1 - SD.y0, borderRadius: '57px 57px 4px 4px', boxShadow: `0 0 ${30 + 20 * redK}px ${12 + 8 * redK}px ${redK > 0.05 ? `rgba(242,84,91,${0.4 + 0.5 * redK})` : `rgba(255,214,102,${0.55 * open})`}`}} />}
          {peek > 0 && <Pic src={L('burglar')} x={1062 + 50 * peek} y={850} h={220} bottom op={clamp01(peek * 3)} />}
          <div style={{position: 'absolute', left: SD.x0, top: SD.y0, width: SD.x1 - SD.x0, height: SD.y1 - SD.y0, borderRadius: '57px 57px 3px 3px', border: `3px solid ${NAVY}`, boxSizing: 'border-box', background: 'repeating-linear-gradient(0deg, #D9614C 0px, #D9614C 19px, #A8452F 19px, #A8452F 22px)', transformOrigin: '0% 50%', transform: `perspective(420px) rotateY(${82 * open}deg)`, opacity: fadeIn(f, fx - 14, 8) * (open > 0.97 ? 0 : 1), filter: 'brightness(0.92)'}} />
          {f >= cl && inv < 1 && (
            <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: lerp(1, 0.22, inv) * fadeIn(f, cl, 8), filter: inv > 0 ? `drop-shadow(0 0 ${6 * inv}px #FFFFFF) hue-rotate(${f * 18 * inv}deg)` : undefined, transform: `skewX(${Math.sin(f * 0.5) * 4 * inv}deg)`, transformOrigin: `${bx}px 850px`}}>
              <Pic src={L('burglar')} x={bx} y={850 - (walk > 0 && walk < 1 ? Math.abs(Math.sin(walk * Math.PI * 5)) * 6 : 0)} h={220} bottom />
            </div>
          )}
          {f >= cl + 72 && (
            <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 0.22 + 0.06 * Math.sin(f * 0.4), filter: `drop-shadow(0 0 5px #FFFFFF) hue-rotate(${f * 18}deg)`, transform: `skewX(${Math.sin(f * 0.5) * 4}deg)`, transformOrigin: '1310px 850px'}}>
              <Pic src={L('burglar')} x={1310} y={850} h={220} bottom />
            </div>
          )}
          <BigText f={f} at={bk + 4} x={690} y={400} text="?" size={90} color={COL.coral} out={sc} />
          {f >= gu && pf < 1 && (
            <>
              <Svg><Puff x={lerp(770, 806, pf)} y={lerp(445, 392, pf)} r={lerp(14, 30, pf)} op={1 - pf * pf} col="#E6E8EE" /></Svg>
              <div style={{position: 'absolute', left: lerp(770, 806, pf) - 20, top: lerp(445, 392, pf) - 20, width: 40, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: lerp(14, 28, pf), color: NAVY, opacity: 1 - pf * pf}}>?</div>
            </>
          )}
          <Svg op={fadeIn(f, fx - 14, 8)}>
            <rect x={1508} y={492} width={14} height={358} rx={4} fill="#9AA6C2" stroke={NAVY} strokeWidth={4} />
            <rect x={1490} y={842} width={50} height={10} rx={4} fill="#9AA6C2" stroke={NAVY} strokeWidth={3} />
          </Svg>
          <Grp rot={-9 * turn} ox={1515} oy={470} op={fadeIn(f, fx - 14, 8)}>
            <Pic src={PO('l10_5')} x={1475} y={445} h={105} />
            <Svg>
              <circle cx={1500} cy={418} r={6} fill={f >= cm + 12 ? '#5BE36B' : ledOn ? COL.red : '#7A2B2E'} stroke={NAVY} strokeWidth={2} />
            </Svg>
          </Grp>
          {fake > 0 && (
            <Svg op={fake}>
              <g transform={`translate(${1428 + 40 * (1 - fake)} 440)`}>
                <rect x={-36} y={-26} width={72} height={52} rx={5} fill="#BFE4F8" stroke={NAVY} strokeWidth={3} />
                <rect x={-34} y={6} width={68} height={18} fill="#8BD07A" />
                <circle cx={20} cy={-12} r={7} fill={COL.yellow} />
              </g>
            </Svg>
          )}
          <Chip f={f} a={bd + 4} x={1060} y={515} en="Backdoor" ru="чёрный ход" />
        </Cam0>
        {f >= hd && <Ic n="search" x={mag} y={700} s={100} sc={pop(f, hd)} />}
        <Chip f={f} a={cl + 6} x={1380} y={330} en="Rootkit" ru="прячется глубоко" />
        <Chip f={f} a={hd + 10} x={800} y={290} en="usually: wipe and reinstall" ru="обычно: стереть и поставить заново" />
        <TC f={f} a={bd} out={cl - 6} term="Backdoor" def="Bypasses normal authentication; access stays even after the original hole is fixed." hl={['Bypasses normal authentication']} ru="чёрный ход в обход пароля" />
        <TC f={f} a={cl} term="Rootkit" def="Modifies system files and even monitoring tools, so it is very hard to detect." hl={['monitoring tools']} ru="меняет систему и программы наблюдения" />
      </>
    );
  },
  bot: (f) => {
    const bk = C('b41.back'), s10 = LS('s10'), sc = C('b42.secret'), st = C('b42.stays'), cl = C('b43.cloak'), cm = C('b43.cams'), hd = C('b43.hard');
    return B({
      pose: ps(f, [[0, 'explain'], [s10, 'idle'], [sc, 'point'], [st, 'explain'], [cl, 'think'], [cm, 'point']]),
      emo: em(f, [[0, 'neutral'], [cl, 'worried']]),
      gaze: gz(f, [[0, [690, 640]], [bk, [758, 620]], [s10, STU_EYE()], [sc, [1060, 720]], [st, [628, 620]], [cl, [1310, 740]], [cm, [1475, 445]], [hd, [1300, 720]]]),
    });
  },
  stu: (f) => {
    const bk = C('b41.back'), gu = C('s10.guess'), sc = C('b42.secret'), cl = C('b43.cloak'), cm = C('b43.cams'), hd = C('b43.hard');
    return S({
      pose: ps(f, [[0, 'idle'], [gu, 'think'], [sc, 'idle'], [hd, 'shrug']]),
      emo: em(f, [[0, 'neutral'], [bk, 'surprised'], [gu, 'think'], [sc, 'surprised'], [cm, 'worried']]),
      gaze: gz(f, [[0, [690, 640]], [bk, [758, 620]], [gu, BOT_EYE()], [sc, [1060, 720]], [cl, [1310, 740]], [cm, [1475, 445]]]),
      jump: hop(f, bk + 4, 12, 22),
    });
  },
};

/* =================================================================== 13 SPY: a beetle under the keyboard */
const KEYS = [12, 5, 23, 14, 3, 17, 26, 8, 21, 10];
const KCH = ['o', 'l', 'g', 'a', '•', '•', '•', '•', '•', '•'];
const KBX = 1060, KBY = 750, KBW = 600, KBH = 180;
const kbKey = (i: number): [number, number, number, number] => {
  const kw = (KBW - 30 - 9 * 8) / 10, kh = (KBH - 24 - 3 * 8) / 4;
  const r = Math.floor(i / 10), c = i % 10;
  if (r === 3) return [KBX - KBW / 2 + 15 + 2 * (kw + 8), KBY - KBH / 2 + 12 + 3 * (kh + 8), 6 * (kw + 8) - 8, kh];
  return [KBX - KBW / 2 + 15 + c * (kw + 8) + (r === 2 ? kw / 2 : 0), KBY - KBH / 2 + 12 + r * (kh + 8), kw, kh];
};
const noteChar = (j: number): P2 => (j < 4 ? [882 + (7 + j) * 15.6 + 7.8, 444] : [882 + (10 + j - 4) * 15.6 + 7.8, 494]);
const spy: SceneDef = {
  id: 'spy',
  tint: ['#EEF5F0', '#D2E6D9'],
  Stage: ({f}) => {
    const bg = C('b44.bug'), kl = C('b44.kl'), sd = C('b44.send'), sy = C('b45.spy'), gr = C('b45.gray'), ad = C('b45.ad');
    const kbUp = soft(f, bg);
    const kdy = 60 * (1 - kbUp);
    const press = (i: number) => {
      const j = KEYS.indexOf(i);
      if (j < 0) return 0;
      const a = kl + j * 5;
      return f >= a && f < a + 4 ? 1 : 0;
    };
    const fold = prog(f, sd, 8);
    const et = prog(f, sd + 8, 24);
    const [ex, ey] = arcPt(et, 1010, 470, 1440, 430, 90);
    const arrived = KCH.map((_, j) => f >= kl + j * 5 + 12);
    const typed = (a: number, b: number) => KCH.slice(a, b).filter((_, k) => arrived[a + k]).join('');
    return (
      <>
        {f >= bg + 8 && <Pic src={L('spy_bug')} x={lerp(1330, 1445, soft(f, bg + 8))} y={845} h={110} bottom op={fadeIn(f, bg + 8, 8)} rot={f >= bg + 22 && f < bg + 44 ? Math.sin(((f - bg - 22) / 22) * Math.PI * 2) * 8 : osc(f, 1.5, 2)} />}
        {f >= bg && (
          <Svg op={fadeIn(f, bg, 8)}>
            <g transform={`translate(0 ${kdy})`}>
              <rect x={KBX - KBW / 2} y={KBY - KBH / 2} width={KBW} height={KBH} rx={22} fill="#5B6782" stroke={NAVY} strokeWidth={5} />
              {Array.from({length: 31}).map((_, i) => {
                if (i === 29 || (i > 30)) return null;
                const idx = i === 30 ? 30 : i;
                if (Math.floor(idx / 10) === 2 && idx % 10 === 9) return null;
                const [x, y, w, h] = kbKey(idx);
                const p = press(idx);
                return <rect key={i} x={x} y={y + 3 * p} width={w} height={h} rx={6} fill={p ? '#C7D3EA' : '#EEF2FA'} stroke={NAVY} strokeWidth={2.5} />;
              })}
            </g>
          </Svg>
        )}
        {f >= kl && fold < 1 && (
          <div style={{position: 'absolute', left: 860, top: 395, width: 300, height: 150, background: '#FFFDF3', border: `4px solid ${NAVY}`, borderRadius: 12, boxSizing: 'border-box', transform: `scale(${pop(f, kl)}) scaleY(${1 - fold})`, boxShadow: '0 6px 0 rgba(33,41,63,0.10)', fontFamily: 'Menlo, "DejaVu Sans Mono", monospace', fontSize: 26, fontWeight: 700, color: NAVY, padding: '22px 0 0 18px', lineHeight: '50px', whiteSpace: 'pre'}}>
            <div>{'login: ' + typed(0, 4)}</div>
            <div>{'password: ' + typed(4, 10)}</div>
          </div>
        )}
        {KCH.map((ch, j) => {
          const a = kl + j * 5;
          if (f < a || f >= a + 12) return null;
          const [kx, ky, kw, kh] = kbKey(KEYS[j]);
          const t = prog(f, a, 12);
          const [tx, ty] = noteChar(j);
          return <div key={j} style={{position: 'absolute', left: lerp(kx + kw / 2, tx, t) - 14, top: lerp(ky + kh / 2, ty, t) - 18 - 50 * Math.sin(Math.PI * t), width: 28, textAlign: 'center', fontFamily: 'Menlo, monospace', fontSize: 30, fontWeight: 800, color: COL.red}}>{ch}</div>;
        })}
        {f >= sd + 6 && et < 1 && <Pic src={PO('l12_8')} x={ex} y={ey} h={100} sc={lerp(1, 0.4, et) * pop(f, sd + 6)} op={1 - prog(f, sd + 28, 4)} />}
        {f >= sd && <Pic src={K('hacker')} x={1440} y={430 + hop(f, sd + 32, 14, 20)} h={200} sc={pop(f, sd)} />}
        <Chip f={f} a={sy + 4} x={1440} y={590} en="Spyware" ru="программа-шпион" />
        {f >= gr && (
          <Phone x={540} y={600} w={200} h={320} sc={pop(f, gr)} screen="#E4F3DD">
            <svg width={172} height={244} style={{position: 'absolute', left: 0, top: 0}}>
              <path d="M 0 70 L 172 110 M 40 0 L 70 244 M 0 190 L 172 160" stroke="#fff" strokeWidth={12} />
              <g transform={`translate(${86 + 40 * Math.sin(f / 22)} ${150 + 26 * Math.cos(f / 17)})`}>
                <path d="M 0 0 C -14 -18 -14 -34 0 -34 C 14 -34 14 -18 0 0 Z" fill={COL.red} stroke={NAVY} strokeWidth={3} />
                <circle cx={0} cy={-23} r={5} fill="#fff" />
              </g>
            </svg>
            {[['SALE!', COL.red, 14, 22, gr + 10], ['WIN!', COL.yellow, 54, 96, gr + 20], ['-50%', COL.purple, 22, 170, gr + 30]].map(([t, c, x, y, a], i) => (
              f >= (a as number) ? <div key={i} style={{position: 'absolute', left: x as number, top: y as number, background: c as string, border: `3px solid ${NAVY}`, borderRadius: 12, padding: '4px 12px', fontFamily: FONT, fontSize: 26, fontWeight: 900, color: i === 1 ? NAVY : '#fff', transform: `scale(${pop(f, a as number)}) rotate(${(i - 1) * 6}deg)`}}>{t as string}</div> : null
            ))}
          </Phone>
        )}
        <Chip f={f} a={gr + 6} x={540} y={385} en="Grayware" ru="назойливое приложение" />
        <Chip f={f} a={ad + 4} x={575} y={815} en="Adware — shows ads" ru="показывает рекламу" />
        <TC f={f} a={kl} out={gr - 6} term="Keylogger" def="Records every keystroke and sends the log file to the criminal." hl={['keystroke']} ru="записывает нажатия клавиш и шлёт журнал преступнику" />
        <TC f={f} a={gr} term="Grayware" def="An unwanted application that behaves in an annoying or undesirable manner." hl={['unwanted application']} ru="ненужное назойливое приложение" />
      </>
    );
  },
  bot: (f) => {
    const kl = C('b44.kl'), sd = C('b44.send'), sy = C('b45.spy'), gr = C('b45.gray'), ad = C('b45.ad');
    return B({
      pose: ps(f, [[0, 'point'], [sd, 'idle'], [sy, 'explain'], [gr, 'point'], [ad, 'explain']]),
      emo: em(f, [[0, 'neutral'], [sd, 'worried'], [sy, 'neutral']]),
      gaze: gz(f, [[0, [1060, 750]], [kl, [1010, 480]], [sd, [1300, 420]], [sy, [1440, 500]], [gr, [540, 600]], [ad, [575, 815]]]),
    });
  },
  stu: (f) => {
    const kl = C('b44.kl'), sd = C('b44.send'), gr = C('b45.gray');
    return S({
      pose: ps(f, [[0, 'idle'], [kl, 'think'], [sd, 'idle'], [gr, 'shrug']]),
      emo: em(f, [[0, 'surprised'], [kl, 'think'], [sd, 'worried'], [gr, 'worried']]),
      gaze: gz(f, [[0, [1060, 750]], [kl, [1010, 480]], [sd, [1440, 430]], [gr, [540, 600]]]),
      jump: hop(f, C('b44.bug') + 14, 12, 20),
    });
  },
};

/* =================================================================== 14 DDOS: one prankster, then a zombie crowd at the shop door */
const ZB: P2[] = [[1020, 730], [1170, 730], [1320, 730], [1005, 790], [1155, 790], [1305, 790], [1030, 850], [1180, 850], [1330, 850]];
const ZF: P2[] = [[1350, 795], [1455, 795], [1305, 850], [1410, 850], [1510, 850]];
const ddos: SceneDef = {
  id: 'ddos',
  tint: ['#FFF6E5', '#FBE3B5'],
  Stage: ({f}) => {
    const si = C('b46.site'), pk = C('b46.prank'), wt = C('b46.wait'), ds = C('b46.dos'), fl = C('b47.flood'), bd = C('b47.bad'), cr = C('b47.crash'), ak = C('s11.ask'), cw = C('b48.crowd'), dd = C('b48.ddos'), zb = C('b49.zombie'), ay = C('b49.army'), ns = C('b50.nosteal'), df = C('b50.defend'), fi = C('b50.filter');
    const grey = prog(f, cr, 8) * (1 - prog(f, ak + 10, 12));
    const tilt = 3 * prog(f, cr, 8) * (1 - prog(f, ak + 10, 12));
    const shopShake = f >= fl && f < ak ? Math.sin(f * 1.7) * 2 : 0;
    const hookIn = prog(f, ak, 10);
    const pull = prog(f, ak + 12, 16);
    const zoom = f >= cw ? 1 + 0.05 * (1 - prog(f, cw, 20)) : 1;
    const shk = shake(f, cw + 20, 8, 6);
    const tr = prog(f, df, 18);
    const shopH = lerp(400, 180, tr), shopX = lerp(680, 695, tr);
    const winGlow = f >= ns ? 0.5 + 0.5 * Math.sin((f - ns) / 5) : 0;
    const hkY = -300 * (1 - hookIn) - 330 * pull;
    return (
      <>
        {f >= si && (
          <>
            <Pic src={K('shop')} x={shopX + shopShake} y={850} h={shopH} bottom sc={pop(f, si)} rot={-tilt} style={{filter: grey > 0 ? `grayscale(${0.85 * grey})` : undefined}} />
            {winGlow > 0 && tr < 1 && <div style={{position: 'absolute', left: 545, top: 692, width: 165, height: 101, borderRadius: 12, boxShadow: `0 0 ${20 + 14 * winGlow}px ${8 + 6 * winGlow}px rgba(255,214,102,0.8)`, opacity: 1 - tr}} />}
          </>
        )}
        {[500, 890].map((x, i) => (f >= df + 10 + i * 4 ? <Pic key={i} src={K('shop')} x={x} y={850} h={180} bottom sc={pop(f, df + 10 + i * 4)} /> : null))}
        {[500, 695, 890].map((x, i) => (f >= fi + 16 + i * 4 ? <Pic key={i} src={PO('l04_9')} x={x + 30} y={714} h={46} rot={-18} sc={pop(f, fi + 16 + i * 4)} /> : null))}
        {f >= si + 6 && f < ns + 10 && (
          <Win x={680} y={330} w={300} h={120} url="ponchik.shop" sc={pop(f, si + 6)} op={outF(f, ns, 8)}>
            <svg width={290} height={60} style={{position: 'absolute', left: 0, top: 0}}>
              {f < cr ? <g transform={`rotate(${f * 14} 145 33)`}><circle cx={145} cy={33} r={17} fill="none" stroke="#D5DCE8" strokeWidth={6} /><path d="M 145 16 A 17 17 0 0 1 162 33" fill="none" stroke={COL.blue} strokeWidth={6} strokeLinecap="round" /></g>
                : <g stroke={COL.red} strokeWidth={7} strokeLinecap="round"><line x1={131} y1={19} x2={159} y2={47} /><line x1={159} y1={19} x2={131} y2={47} /></g>}
            </svg>
          </Win>
        )}
        <Chip f={f} a={ns + 6} out={df + 4} x={680} y={330} en="nothing stolen" ru="ничего не украдено" check={ns + 12} />
        {f >= pk && f < ak + 30 && <Pic src={L('jester')} x={1030} y={850 + hop(f, pk, 14, 50) - 330 * pull} h={280} bottom sc={pop(f, pk) * (1 - 0.5 * pull)} op={1 - pull} />}
        {f >= pk + 10 && f < ak + 20 && (
          <Svg>
            {Array.from({length: 60}).map((_, i) => {
              const isPk = f >= fl;
              const step = 6;
              const a = pk + 10 + i * step;
              if (a > Math.min(f, fl)) return null;
              const t = (f - a) / 18;
              if (t < 0 || t > 1) return null;
              const [x, y] = arcPt(t, 975, 650, 627, 742, 40);
              return isPk && a >= fl - 18 ? null : (
                <g key={i} transform={`translate(${x} ${y})`} opacity={Math.min(1, (1 - t) * 5)}>
                  <rect x={-23} y={-17} width={46} height={34} rx={12} fill="#fff" stroke={NAVY} strokeWidth={3} />
                  <text x={0} y={9} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill={COL.purple}>{['?', '!', '??'][i % 3]}</text>
                </g>
              );
            })}
          </Svg>
        )}
        {f >= fl && f < ak + 14 && Array.from({length: 40}).map((_, i) => {
          const a = fl + i * 3;
          if (a > Math.min(f, ak)) return null;
          const t = (f - a) / 14;
          if (t < 0 || t > 1) return null;
          const [x, y] = arcPt(t, 975, 650, 627, 742, 30 + (i % 3) * 14);
          return <Packet key={i} x={x} y={y} op={Math.min(1, (1 - t) * 5)} />;
        })}
        {f >= bd && f < bd + 16 && (() => { const [x, y] = arcPt(prog(f, bd, 14, (v) => v), 975, 650, 627, 742, 60); return <Packet x={x} y={y} bad s={1.5} />; })()}
        <Burst f={f} at={bd + 14} x={627} y={742} r={54} color={COL.red} n={8} />
        <Burst f={f} at={cr} x={680} y={650} r={150} color={COL.red} n={12} />
        {f >= ak && f < ak + 30 && (
          <Svg>
            <defs><clipPath id="lp01cane"><rect x={900} y={238} width={400} height={700} /></clipPath></defs>
            <g clipPath="url(#lp01cane)">
              <path d={`M 1175 ${240 + hkY - 400} L 1175 ${612 + hkY} Q 1175 ${672 + hkY} 1115 ${672 + hkY} Q 1062 ${672 + hkY} 1062 ${630 + hkY}`} stroke={NAVY} strokeWidth={17} fill="none" strokeLinecap="round" />
              <path d={`M 1175 ${240 + hkY - 400} L 1175 ${612 + hkY} Q 1175 ${672 + hkY} 1115 ${672 + hkY} Q 1062 ${672 + hkY} 1062 ${630 + hkY}`} stroke="#B9834A" strokeWidth={10} fill="none" strokeLinecap="round" />
            </g>
          </Svg>
        )}
        <Chip f={f} a={ds + 4} out={ak} x={1045} y={515} en="DoS" ru="один источник" />
        {f >= wt && f < cw + 30 && (
          <>
            <Pic src={PO('l02_4')} x={1400} y={850} h={200} bottom sc={lerp(1, 0.8, prog(f, cw, 8))} op={vis(f, wt, cw, 8)} />
            <Pic src={PO('l13_1')} x={1400} y={590} h={60} rot={f % 20 < 10 ? 6 : -6} op={vis(f, wt + 6, cw, 8)} />
          </>
        )}
        {f >= cw && (
          <Grp sc={zoom} ox={960} oy={600} dx={shk}>
            {ZB.map(([zx, zbt], i) => {
              const a = cw + i * 5;
              if (f < a) return null;
              const fin = i < 5 ? ZF[i] : null;
              const h = fin ? lerp(150, 110, tr) : 150;
              const x = (fin ? lerp(zx - 10 * prog(f, cw + 40, 40), fin[0], tr) : zx - 10 * prog(f, cw + 40, 40)) + (fin ? shake(f, fi + 10, 14, 8) : 0);
              const y = (fin ? lerp(zbt, fin[1], tr) : zbt) + 60 * (1 - soft(f, a)) + osc(f, 0.8, 3, i);
              const op = fadeIn(f, a, 6) * (fin ? 1 : 1 - tr);
              if (op <= 0) return null;
              const k = h / 150, top = y - h;
              return (
                <React.Fragment key={i}>
                  <Pic src={L('zombie_pc')} x={x} y={y} h={h} bottom op={op} />
                  {f >= zb && <Svg op={op * (Math.floor((f - zb) / 6) % 2 ? 1 : 0.35)}><circle cx={x + 34.7 * k} cy={top + 30 * k} r={7 * k} fill={COL.red} stroke={NAVY} strokeWidth={2} /></Svg>}
                </React.Fragment>
              );
            })}
          </Grp>
        )}
        <Chip f={f} a={dd + 4} out={ay} x={1170} y={505} en="DDoS" ru="много источников" />
        <Chip f={f} a={ay + 2} out={df} x={1170} y={505} en="Botnet" ru="армия зомби" />
        <Zone f={f} at={ay} x={1174} y={722} w={532} h={300} col={COL.red} op={1 - tr} />
        {f >= ay && tr < 1 && (
          <>
            <Pic src={K('hacker')} x={1440} y={335} h={190} sc={pop(f, ay)} op={1 - tr} />
            <Svg op={1 - tr}>
              {[30, 55, 80].map((r, i) => {
                const a0 = (95 * Math.PI) / 180, a1 = (175 * Math.PI) / 180;
                const o = 0.25 + 0.75 * Math.max(0, Math.sin((f - ay) / 5 - i * 0.9));
                return <path key={i} d={`M ${1430 + r * Math.cos(a0)} ${420 + r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${1430 + r * Math.cos(a1)} ${420 + r * Math.sin(a1)}`} stroke={COL.red} strokeWidth={6} fill="none" strokeLinecap="round" opacity={o} />;
              })}
            </Svg>
          </>
        )}
        {f >= fi && <Pic src={PO('l14_3')} x={1110} y={850} h={180} bottom sc={pop(f, fi)} />}
        <TC f={f} a={ds} out={dd - 6} term="DoS" def="Overwhelming traffic or maliciously formatted packets make a device run slowly or crash." hl={['Overwhelming traffic']} ru="отказ в обслуживании: сервис тормозит или падает" />
        <TC f={f} a={dd} out={ay - 6} term="DDoS" def="Like DoS, but from multiple coordinated sources." hl={['multiple coordinated sources']} ru="то же самое, но сразу из многих источников" />
        <TC f={f} a={ay} out={df - 6} term="Botnet" def="A network of infected computers (zombies) controlled by the attacker." hl={['zombies']} ru="армия заражённых компьютеров" />
        <TC f={f} a={df} term="Defence against DoS" def="Firewalls, patches, distribute the workload across servers." hl={['distribute the workload']} ru="фильтр трафика, заплатки, несколько серверов" />
      </>
    );
  },
  bot: (f) => {
    const pk = C('b46.prank'), wt = C('b46.wait'), ds = C('b46.dos'), fl = C('b47.flood'), s11 = LS('s11'), cw = C('b48.crowd'), dd = C('b48.ddos'), ay = C('b49.army'), ns = C('b50.nosteal'), df = C('b50.defend'), fi = C('b50.filter');
    return B({
      pose: ps(f, [[0, 'explain'], [pk, 'point'], [ds, 'explain'], [s11, 'idle'], [cw, 'point'], [dd, 'explain'], [ay, 'point'], [ns, 'explain'], [fi, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [cw, 'worried'], [ns, 'neutral'], [fi, 'proud']]),
      gaze: gz(f, [[0, [700, 650]], [pk, [1030, 700]], [wt, [1400, 750]], [fl, [700, 700]], [s11, STU_EYE()], [cw, [1150, 720]], [ay, [1440, 335]], [ns, [700, 330]], [df, [900, 760]], [fi, [1100, 760]]]),
    });
  },
  stu: (f) => {
    const cr = C('b47.crash'), ak = C('s11.ask'), cw = C('b48.crowd'), ay = C('b49.army'), df = C('b50.defend'), fi = C('b50.filter');
    return S({
      pose: ps(f, [[0, 'think'], [ak, 'thumb'], [cw, 'panic'], [ay, 'think'], [fi, 'thumb']]),
      emo: em(f, [[0, 'think'], [cr, 'surprised'], [ak, 'happy'], [cw, 'worried'], [ay, 'think'], [fi, 'happy']]),
      gaze: gz(f, [[0, [700, 650]], [ak, BOT_EYE()], [cw, [1150, 720]], [ay, [1440, 335]], [df, [900, 760]]]),
      jump: hop(f, cw + 4, 14, 36),
    });
  },
};

/* =================================================================== 15 RECAP: four cards, then the lead-out to part 2 */
const RC: P2[] = [[690, 400], [1250, 400], [690, 700], [1250, 700]];
const CImg: React.FC<{src: string; x: number; y: number; h: number; rot?: number}> = ({src, x, y, h, rot = 0}) => {
  const w = wOf(src, h);
  return <Img src={staticFile(src + '.png')} style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg)`}} />;
};
const CARDS: {pics: [string, number, number, number][]; en: string[]; ru: string[]}[] = [
  {pics: [[L('house_open'), 62, 128, 105], [L('burglar'), 152, 158, 72]], en: ['Threat: who', 'Vulnerability: where', 'Exploit: how', 'Risk: how likely'], ru: ['кто · где · чем ·', 'насколько вероятно']},
  {pics: [[L('puppet_hand'), 105, 135, 125]], en: ['People are', 'tricked first'], ru: ['сначала обманывают', 'человека']},
  {pics: [[L('burr'), 100, 56, 62], [L('mole'), 100, 135, 62], [L('gift_open'), 100, 214, 62]], en: ['Virus sticks', 'Worm crawls', 'Trojan pretends'], ru: ['цепляется · ползёт ·', 'притворяется']},
  {pics: [[L('zombie_pc'), 62, 140, 95], [K('shop'), 158, 150, 80]], en: ['DoS blocks,', 'it does not steal'], ru: ['не крадёт,', 'а блокирует']},
];
const NODES: P2[] = [[-80, -50], [20, -70], [90, -10], [-40, 40], [60, 60]];
const EDGES: [number, number][] = [[0, 1], [1, 2], [2, 4], [4, 3], [3, 0], [1, 3]];
const recap: SceneDef = {
  id: 'recap',
  tint: ['#EEF1FB', '#D9DFF5'],
  Stage: ({f}) => {
    const r = [C('b51.r1'), C('b51.r2'), C('b51.r3'), C('b51.r4')], got = C('s12.got'), nx = C('b52.next');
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
            <div key={i} style={{position: 'absolute', left: x - 270, top: y - 135 + 60 * away + bounce, width: 540, height: 270, transform: `scaleX(${Math.max(0.02, p)})`, opacity: (1 - away) * clamp01(p * 3), background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 22, boxSizing: 'border-box', boxShadow: glow ? `0 0 0 7px ${COL.yellow}, 0 8px 0 rgba(33,41,63,0.10)` : '0 8px 0 rgba(33,41,63,0.10)', fontFamily: FONT}}>
              {c.pics.map(([src, px, py, ph], k) => <CImg key={k} src={src} x={px} y={py} h={ph} rot={glow ? osc(f, 1.2, 3, k) : 0} />)}
              <div style={{position: 'absolute', left: 202, top: 0, width: 322, height: 262, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
                {c.en.map((t, k) => <div key={k} style={{fontSize: 27, fontWeight: 800, color: NAVY, lineHeight: 1.16, whiteSpace: 'nowrap'}}>{t}</div>)}
                <div style={{height: 6}} />
                {c.ru.map((t, k) => <div key={k} style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.2, whiteSpace: 'nowrap'}}>{t}</div>)}
              </div>
              <div style={{position: 'absolute', left: -14, top: -14, width: 42, height: 42, borderRadius: 21, background: COL.yellow, border: `4px solid ${NAVY}`, boxSizing: 'border-box', textAlign: 'center', fontSize: 22, fontWeight: 900, color: NAVY, lineHeight: '34px'}}>{i + 1}</div>
            </div>
          );
        })}
        {f >= nx + 10 && <Pic src={K('hacker')} x={960} y={830} h={300} bottom sc={pop(f, nx + 10)} />}
        <BigText f={f} at={nx + 16} x={1110} y={440} text="?" size={110} color={COL.coral} />
        {f >= nx + 20 && (
          <Svg op={fadeIn(f, nx + 20, 10)}>
            {[650, 1270].map((cx, ci) => (
              <g key={ci}>
                {EDGES.map(([a, b], k) => <line key={k} x1={cx + NODES[a][0]} y1={600 + NODES[a][1]} x2={cx + NODES[b][0]} y2={600 + NODES[b][1]} stroke="#9AA6C2" strokeWidth={5} />)}
                {NODES.map(([dx, dy], k) => <circle key={k} cx={cx + dx} cy={600 + dy} r={17} fill={[COL.blue, COL.teal, COL.purple, COL.teal, COL.blue][k]} stroke={NAVY} strokeWidth={4} />)}
              </g>
            ))}
          </Svg>
        )}
        {f >= nx + 24 && [650, 1270].flatMap((cx, ci) => EDGES.map(([a, b], k) => {
          const t = (((f - nx) / 26 + k * 0.37 + ci * 0.5) % 1 + 1) % 1;
          return <Packet key={ci * 10 + k} x={cx + lerp(NODES[a][0], NODES[b][0], t)} y={600 + lerp(NODES[a][1], NODES[b][1], t)} s={0.62} bad={ci === 1 && k === 2} op={fadeIn(f, nx + 24, 8)} />;
        }))}
      </>
    );
  },
  bot: (f) => {
    const r = [C('b51.r1'), C('b51.r2'), C('b51.r3'), C('b51.r4')], s12 = LS('s12'), nx = C('b52.next');
    return B({
      pose: ps(f, [[0, 'explain'], [r[0] + 4, 'point'], [r[1] - 2, 'explain'], [r[1] + 4, 'point'], [r[2] - 2, 'explain'], [r[2] + 4, 'point'], [r[3] - 2, 'explain'], [r[3] + 4, 'point'], [s12, 'idle'], [nx, 'wave'], [nx + 30, 'point']]),
      emo: em(f, [[0, 'neutral'], [s12, 'happy'], [nx + 30, 'neutral']]),
      gaze: gz(f, [[0, [690, 400]], [r[1], [1250, 400]], [r[2], [690, 700]], [r[3], [1250, 700]], [s12, STU_EYE()], [nx + 30, [960, 650]]]),
    });
  },
  stu: (f) => {
    const got = C('s12.got'), nx = C('b52.next');
    return S({
      pose: ps(f, [[0, 'think'], [got, 'thumb'], [nx, 'idle']]),
      emo: em(f, [[0, 'think'], [got, 'happy'], [nx, 'surprised']]),
      gaze: gz(f, [[0, [960, 550]], [got, BOT_EYE()], [nx, [960, 650]]]),
      jump: hop(f, got, 16, 40),
    });
  },
};

export const LP01: LectureDef = {
  id: 'lp01',
  num: 1,
  title: 'Threats and Attacks',
  titleRu: 'Угрозы и атаки',
  tl: TLJ,
  dir: 'lp01',
  man: {},
  scenes: [hook, words, patch, social, pretext, phishing, vishing, office, virus, trojan, ransom, backdoor, spy, ddos, recap],
};
