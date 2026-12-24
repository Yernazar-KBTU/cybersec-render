/* Part 4 of the main video: Windows. 10 scenes, one big metaphor each:
   intro (network guarded, Olga's PC) · kitchen (kernel = chef, kernel mode = kitchen, user mode = hall, HAL = translator) ·
   boot (pre-flight check: BIOS, POST, NTFS, shut down) · registry (filing cabinet) · keys (accounts) · least (least privilege, groups) ·
   ports (apartment house, netstat = intercom) · tasks (Task Manager, Resource Monitor, Event Viewer) · tools (PowerShell, WMI, SMB, Update) · recap */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import SIZES from '../data/img_sizes.json';
import TLJ from '../data/lp04_timeline.json';
import {C, COL, LS, NAVY, at, clamp01, fadeIn, getTL, lerp, osc, pop, prog, scene, soft} from '../lib/anim';
import {Arrow, BigText, Burst, Check, FONT, HL, HText, NoSign, StampX} from '../lib/ui';
import {Ic, Packet, Pic} from '../lib/kit';
import {Emo} from '../lib/Char';
import {B, BOT_EYE, BOT_X, LectureDef, S, STU_EYE, SceneDef} from '../scenes/common';

/* ------------------------------------------------------------------ small helpers */
type P2 = [number, number];
const SZ = SIZES as unknown as Record<string, [number, number]>;
const GR = '#66728C';
const GREY = 'grayscale(1) brightness(0.93)';
const ar = (src: string) => (SZ[src] ? SZ[src][0] / SZ[src][1] : 1);
const wOf = (src: string, h: number) => h * ar(src);
const L = (n: string) => 'lp04/' + n;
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
const qPt = (t: number, a: P2, c: P2, b: P2): P2 => {
  const u = clamp01(t);
  return [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]];
};
/** point on a polyline at progress t (0..1), equal time per segment */
const polyPt = (t: number, pts: P2[]): P2 => {
  const n = pts.length - 1;
  const u = clamp01(t) * n;
  const i = Math.min(n - 1, Math.floor(u));
  const k = u - i;
  const e = k * k * (3 - 2 * k);
  return [lerp(pts[i][0], pts[i + 1][0], e), lerp(pts[i][1], pts[i + 1][1], e)];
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
const Grp: React.FC<{sc?: number; op?: number; ox?: number; oy?: number; rot?: number; dx?: number; dy?: number; filter?: string; children?: React.ReactNode}> = ({sc = 1, op = 1, ox = 960, oy = 540, rot = 0, dx = 0, dy = 0, filter, children}) =>
  op <= 0.001 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: Math.min(1, op), transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${sc})`, transformOrigin: `${ox}px ${oy}px`, filter}}>{children}</div>
  );
/** picture centred at x with its bottom at y (or centred at y when mid); flip mirrors it; org = transform origin */
function Im({src, x, y, h, rot = 0, sc = 1, op = 1, flip = false, mid = false, filter, org, sx = 1}: {src: string; x: number; y: number; h: number; rot?: number; sc?: number; op?: number; flip?: boolean; mid?: boolean; filter?: string; org?: string; sx?: number}) {
  if (op <= 0 || sc <= 0.001 || h <= 0) return null;
  const w = wOf(src, h);
  return <Img src={staticFile(src + '.png')} style={{position: 'absolute', left: x - w / 2, top: mid ? y - h / 2 : y - h, width: w, height: h, opacity: Math.min(1, op), transformOrigin: org ?? (mid ? '50% 50%' : '50% 100%'), transform: `rotate(${rot}deg) scale(${sc * sx * (flip ? -1 : 1)}, ${sc})`, filter}} />;
}

/** label chip centred at (x, y): EN bold over a small RU line */
function Chip({f, a, out, x, y, en, ru, g = 0, gc = COL.yellow, w, size = 28, bg = '#fff', col = NAVY, mono = false}: {f: number; a: number; out?: number; x: number; y: number; en: string; ru?: string; g?: number; gc?: string; w?: number; size?: number; bg?: string; col?: string; mono?: boolean}) {
  if (f < a) return null;
  const p = pop(f, a, 180, 13);
  const op = out !== undefined ? outF(f, out) : 1;
  if (op <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p * (1 + 0.06 * g)})`, opacity: op * clamp01(p * 2), fontFamily: FONT, whiteSpace: 'nowrap'}}>
      <div style={{width: w, boxSizing: 'border-box', background: bg, border: `3px solid ${NAVY}`, borderRadius: 16, padding: '4px 18px 6px', textAlign: 'center', boxShadow: `0 0 0 ${7 * g}px ${gc}99, 0 5px 0 rgba(33,41,63,0.10)`}}>
        <div style={{fontSize: size, fontWeight: 800, color: col, lineHeight: 1.08, fontFamily: mono ? 'Menlo, "DejaVu Sans Mono", monospace' : FONT}}>{en}</div>
        {ru && <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.15}}>{ru}</div>}
      </div>
    </div>
  );
}

/** compact term card at the top (y 18 to at most ~205): term, slide definition, RU line */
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

/** speech bubble box centred at (x, y) with a tail to (tx, ty); children in stage coordinates */
function SBub({f, a, out, x, y, w, h, tx, ty, children}: {f: number; a: number; out?: number; x: number; y: number; w: number; h: number; tx: number; ty: number; children?: React.ReactNode}) {
  if (f < a) return null;
  const p = pop(f, a, 200, 12);
  const op = out !== undefined ? outF(f, out, 6) : 1;
  if (op <= 0) return null;
  const bx = Math.max(x - w / 2 + 34, Math.min(x + w / 2 - 34, lerp(x, tx, 0.6)));
  const by = ty > y ? y + h / 2 - 3 : y - h / 2 + 3;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: op, transform: `scale(${p})`, transformOrigin: `${tx}px ${ty}px`}}>
      <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 26, boxShadow: '0 6px 0 rgba(33,41,63,0.10)'}} />
      <Svg><path d={`M ${bx - 15} ${by} L ${tx} ${ty} L ${bx + 15} ${by}`} fill="#fff" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" /></Svg>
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

/** flickering flame standing at (x, y) (bottom), height h; lean bends the tip sideways */
const Flame: React.FC<{x: number; y: number; h: number; f: number; ph?: number; col?: string; inner?: string; lean?: number; op?: number}> = ({x, y, h, f, ph = 0, col = '#FF8A3D', inner = COL.yellow, lean = 0, op = 1}) => {
  if (h <= 2 || op <= 0) return null;
  const one = (hh0: number, w: number, fill: string, sw: number) => {
    const hh = hh0 * (1 + 0.09 * Math.sin(f * 0.85 + ph) + 0.05 * Math.sin(f * 1.9 + ph * 1.7));
    const tip = lean * hh0 * 0.55 + Math.sin(f * 0.6 + ph) * hh0 * 0.05;
    const r = w / 2;
    return <path d={`M ${x - r} ${y - r * 0.9} C ${x - r} ${y - hh * 0.55} ${x - r * 0.15 + tip * 0.4} ${y - hh * 0.72} ${x + tip} ${y - hh} C ${x + r * 0.3 + tip * 0.4} ${y - hh * 0.66} ${x + r} ${y - hh * 0.52} ${x + r} ${y - r * 0.9} A ${r} ${r * 0.9} 0 0 1 ${x - r} ${y - r * 0.9} Z`} fill={fill} stroke={NAVY} strokeWidth={sw} strokeLinejoin="round" />;
  };
  return (
    <g opacity={op}>
      {one(h, h * 0.62, col, 4)}
      {one(h * 0.56, h * 0.34, inner, 0)}
    </g>
  );
};

/** desktop monitor: screen w×h centred at (x, y), stand below; children fill the screen */
function Mon({x, y, w, h, scr = '#CFE3FF', op = 1, sc = 1, rot = 0, stand = 18, filter, children}: {x: number; y: number; w: number; h: number; scr?: string; op?: number; sc?: number; rot?: number; stand?: number; filter?: string; children?: React.ReactNode}) {
  if (op <= 0 || sc <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h + stand + 12, opacity: Math.min(1, op), transform: `rotate(${rot}deg) scale(${sc})`, transformOrigin: '50% 100%', filter}}>
      <div style={{position: 'absolute', left: w / 2 - w * 0.08, top: h - 6, width: w * 0.16, height: stand + 8, background: '#9AA6C2', border: `4px solid ${NAVY}`, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: w / 2 - w * 0.22, top: h + stand - 2, width: w * 0.44, height: 14, background: '#9AA6C2', border: `4px solid ${NAVY}`, borderRadius: 7, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, background: '#3B4766', border: `5px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', boxShadow: '0 6px 0 rgba(33,41,63,0.12)'}}>
        <div style={{position: 'absolute', left: 6, top: 6, right: 6, bottom: 6, background: scr, borderRadius: 7, overflow: 'hidden'}}>{children}</div>
      </div>
    </div>
  );
}
/** a plain desktop (no logo): three windows and a task bar; fills its parent; red = alarm tint */
const Desktop: React.FC<{op?: number; red?: number; k?: number}> = ({op = 1, red = 0, k = 1}) =>
  op <= 0 ? null : (
    <div style={{position: 'absolute', inset: 0, opacity: op, background: 'linear-gradient(160deg, #E3EFFF 0%, #B7D3FA 100%)'}}>
      {([[0.07, 0.1, 0.4, 0.44, COL.blue], [0.52, 0.16, 0.4, 0.36, COL.teal], [0.24, 0.52, 0.44, 0.3, COL.purple]] as [number, number, number, number, string][]).map(([x, y, w, h, c], i) => (
        <div key={i} style={{position: 'absolute', left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%`, background: '#fff', border: `${Math.max(2, 3 * k)}px solid ${NAVY}`, borderRadius: 5 * k, boxSizing: 'border-box', overflow: 'hidden', transform: `scale(${clamp01(k * 3 - i)})`}}>
          <div style={{height: '24%', background: c, borderBottom: `${Math.max(2, 3 * k)}px solid ${NAVY}`}} />
          {[0, 1].map((j) => <div key={j} style={{margin: '7% 10% 0', height: '11%', width: `${j ? 46 : 70}%`, borderRadius: 3, background: '#D3DBE8'}} />)}
        </div>
      ))}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: '10%', background: '#2C3550'}} />
      {red > 0 && <div style={{position: 'absolute', inset: 0, background: COL.red, opacity: 0.6 * red}} />}
    </div>
  );

/** small paper slip (order) centred at (x, y) */
const Slip: React.FC<{x: number; y: number; rot?: number}> = ({x, y, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-20} y={-26} width={40} height={52} rx={4} fill="#fff" stroke={NAVY} strokeWidth={3.5} />
    {[-12, -2, 8].map((dy, i) => <line key={i} x1={-11} y1={dy} x2={i === 2 ? 4 : 11} y2={dy} stroke="#B9C3D6" strokeWidth={4} strokeLinecap="round" />)}
  </g>
);
/** kitchen knife: handle on top, blade down (before rotation) */
const Knife: React.FC<{x: number; y: number; rot?: number; s?: number}> = ({x, y, rot = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-6} y={-32} width={12} height={22} rx={4} fill="#8A5A3B" stroke={NAVY} strokeWidth={3} />
    <path d="M -8 -10 L 8 -10 L 8 22 Q 1 36 -8 22 Z" fill="#E4EAF3" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
    <line x1={-3} y1={-4} x2={-3} y2={18} stroke="#fff" strokeWidth={3} strokeLinecap="round" />
  </g>
);
/** four-point sparkle */
const Spark: React.FC<{x: number; y: number; r: number; op?: number}> = ({x, y, r, op = 1}) =>
  op <= 0 || r <= 0 ? null : <path d={`M ${x} ${y - r} L ${x + r * 0.25} ${y - r * 0.25} L ${x + r} ${y} L ${x + r * 0.25} ${y + r * 0.25} L ${x} ${y + r} L ${x - r * 0.25} ${y + r * 0.25} L ${x - r} ${y} L ${x - r * 0.25} ${y - r * 0.25} Z`} fill="#fff" stroke={NAVY} strokeWidth={2.5} opacity={op} />;

/* =================================================================== 1 INTRO: the network is guarded, but the attack began on Olga's Windows PC */
const SH: P2 = [720, 490];
const OLX = 800, DK = {x0: 930, x1: 1290, y: 790}, MONC: P2 = [1110, 666];
const intro: SceneDef = {
  id: 'intro',
  tint: ['#EEF3FA', '#D6E2F2'],
  Stage: ({f}) => {
    const nt = C('b01.net'), ol = C('b01.olga'), atk = wd('b01', 'атака', -2);
    const shP = pop(f, nt), away = prog(f, ol, 12);
    const desk = pop(f, ol + 4, 170, 13), scr = prog(f, ol + 10, 10);
    const alarm = f < atk ? 0 : Math.max(pulse(f, atk, 3, 12), 0.35 * clamp01((f - atk - 36) / 10));
    return (
      <>
        <Grp sc={1 - 0.45 * away} op={1 - away} ox={SH[0]} oy={SH[1]}>
          {/* red packets from outside bounce off the shield */}
          {[0, 1, 2, 3].map((i) => {
            const a = nt + 10 + i * 9, t = (f - a) / 16;
            if (t < 0 || t > 1.6) return null;
            const y0 = [430, 520, 470, 560][i];
            const x = t < 1 ? lerp(410, 545, t) : lerp(545, 455, (t - 1) / 0.6);
            return <Packet key={i} x={x} y={y0 + (t > 1 ? (t - 1) * 40 : 0)} bad s={1.1} op={t < 1 ? 1 : 1 - (t - 1) / 0.6} />;
          })}
          {[0, 1, 2, 3].map((i) => <Burst key={i} f={f} at={nt + 26 + i * 9} x={556} y={[430, 520, 470, 560][i]} r={30} color={COL.red} n={6} />)}
          <div style={{position: 'absolute', left: 0, top: osc(f, 2.4, 3), width: 1920, height: 1080}}>
            <Ic n="shield" x={SH[0]} y={SH[1]} s={330} sc={shP} />
            <Check f={f} at={nt + 10} x={SH[0]} y={SH[1] + 8} size={110} />
          </div>
          <Chip f={f} a={nt + 6} x={SH[0]} y={715} en="Network guarded" ru="сеть под охраной" />
        </Grp>
        {/* Olga at her Windows PC */}
        <Im src={K('olga')} x={OLX} y={850 + hop(f, atk + 2, 14, 18)} h={300} op={fadeIn(f, ol, 10)} />
        <Grp sc={desk} ox={1110} oy={850}>
          <Svg>
            <rect x={DK.x0 + 16} y={DK.y + 10} width={16} height={850 - DK.y - 10} fill="#A86F40" stroke={NAVY} strokeWidth={4} />
            <rect x={DK.x1 - 32} y={DK.y + 10} width={16} height={850 - DK.y - 10} fill="#A86F40" stroke={NAVY} strokeWidth={4} />
            <rect x={DK.x0} y={DK.y} width={DK.x1 - DK.x0} height={18} rx={5} fill="#C98B55" stroke={NAVY} strokeWidth={4} />
          </Svg>
          <Mon x={MONC[0]} y={MONC[1]} w={300} h={190} stand={20} scr="#2C3550">
            <Desktop op={scr} k={scr} red={alarm} />
            {f >= atk && (
              <svg width={288} height={178} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
                <g transform={`translate(144 84) scale(${pop(f, atk, 220, 12) * (1 + 0.08 * Math.sin((f - atk) * 0.5))})`}>
                  <path d="M 0 -40 L 40 32 L -40 32 Z" fill={COL.yellow} stroke={NAVY} strokeWidth={6} strokeLinejoin="round" />
                  <rect x={-4} y={-16} width={8} height={28} rx={3} fill={NAVY} />
                  <circle cx={0} cy={22} r={5} fill={NAVY} />
                </g>
              </svg>
            )}
          </Mon>
        </Grp>
        <Chip f={f} a={ol + 14} x={MONC[0]} y={508} en="Olga's PC" ru="компьютер Ольги" />
      </>
    );
  },
  bot: (f) => {
    const nt = C('b01.net'), ol = C('b01.olga');
    return B({
      pose: ps(f, [[0, 'idle'], [nt, 'explain'], [ol + 4, 'point']]),
      emo: em(f, [[0, 'neutral'], [nt, 'happy'], [ol + 4, 'worried']]),
      gaze: gz(f, [[0, SH], [ol + 4, MONC]]),
    });
  },
  stu: (f) => {
    const nt = C('b01.net'), ol = C('b01.olga'), atk = wd('b01', 'атака');
    return S({
      pose: ps(f, [[0, 'idle'], [nt + 20, 'thumb'], [ol, 'idle'], [atk + 4, 'think']]),
      emo: em(f, [[0, 'neutral'], [nt + 20, 'happy'], [atk, 'surprised'], [atk + 30, 'worried']]),
      gaze: gz(f, [[0, SH], [ol, MONC]]),
      jump: hop(f, atk + 2, 14, 22),
    });
  },
};

/* =================================================================== 2 KITCHEN: Windows = a restaurant; chef = Kernel; kitchen = Kernel mode; hall = User mode; HAL = translator */
const MON0 = {x0: 690, y0: 400, x1: 1250, y1: 760};
const RM = {x0: 390, y0: 360, x1: 1550, y1: 850};
const PIL = {x0: 885, x1: 955, h0: 545, h1: 625};
const GUE: [string, number][] = [[L('guest_game'), 476], [L('guest_globe'), 640], [L('guest_mail'), 796]];
const GH = 140;
const CH1: P2 = [1075, 850], CH2: P2 = [560, 850];
const ST1: P2 = [1278, 850];
const STV2: [string, number, number][] = [[L('stove_gas'), 1065, 190], [L('stove_electric'), 1275, 190], [L('stove_wood'), 1475, 210]];
const RX = 1470;
const KNIFE: P2[] = [[1238, 424], [1278, 424], [1318, 424]];
const KNIFE_END: [number, number, number][] = [[1418, 790, -35], [1468, 768, -12], [1505, 800, 24]];
const TRX = 810;
const TOKEN_END: P2[] = [[1065, 640], [1275, 640], [1475, 622]];
const TOKEN_PEAK = [70, 130, 175];
const kitchen: SceneDef = {
  id: 'kitchen',
  tint: ['#FFF3E6', '#F8DCC2'],
  Stage: ({f}) => {
    const K0 = scene('kitchen').startF;
    const rest = C('b02.rest'), kc = C('b02.kitchen'), kn = C('b02.kernel'), km = C('b03.kmode'), us = C('b03.user'), od = C('b03.order');
    const gs = C('s01.guess'), no = C('b04.no'), fl = C('b04.fall'), fi = C('b04.fire'), ev = C('b04.evil'), st = C('b05.stoves'), hal = C('b05.hal');
    const D = Math.max(rest + 4, K0 + 10);
    const knifeA = wd('b02', 'ножи'), memA = wd('b02', 'память');
    const ex = prog(f, D, 18);
    const room = fadeIn(f, D + 6, 12);
    const lay = prog(f, st, 16);
    const hallOp = room * (1 - lay);
    const dead = f >= fi + 14 && f < ev + 6;
    const veil = f < fi + 14 ? 0 : 0.6 * prog(f, fi + 14, 8) * (1 - prog(f, ev, 10));
    const flt = dead ? GREY : undefined;
    const sh = f >= fi + 14 && f < fi + 26 ? Math.sin((f - fi - 14) * 2.6) * 9 * (1 - (f - fi - 14) / 12) : 0;
    const cam = 1 + 0.03 * (prog(f, st, 16) - prog(f, hal + 40, 20));
    const bob = (ph: number, amp = 3, per = 0.6) => (dead ? 0 : osc(f, per, amp, ph));
    // monitor -> room
    const r = {x0: lerp(MON0.x0, RM.x0, ex), y0: lerp(MON0.y0, RM.y0, ex), x1: lerp(MON0.x1, RM.x1, ex), y1: lerp(MON0.y1, RM.y1, ex)};
    const clip = ex < 1 ? `inset(${r.y0}px ${1920 - r.x1}px ${1080 - r.y1}px ${r.x0}px round 14px)` : undefined;
    // chef
    const chefIn = f < kn ? 0 : 1;
    const chefDrop = f < kn ? 0 : -80 * (1 - pop(f, kn, 160, 10));
    const turnStove = f >= od + 22 && f < od + 44;
    const chX = lerp(CH1[0], CH2[0], lay), chH = lerp(250, 300, lay);
    const chFlip = lay < 0.5 ? !turnStove : false;
    const tap = f >= kn + 10 && f < kn + 34 ? Math.sin(((f - kn - 10) / 12) * Math.PI * 2) * 7 : 0;
    // gas stove (lit from b02.kitchen, off during the layout change, lit again by HAL)
    const tokA = (i: number) => hal + 34 + i * 7;
    const tokArr = (i: number) => tokA(i) + 18;
    const gasLit = (f >= kc && f < st) || f >= tokArr(0);
    const stX = lerp(ST1[0], STV2[0][1], lay), stH = lerp(180, 190, lay);
    const flare = pulse(f, kc, 2, 12) + pulse(f, od + 24, 1, 16);
    // guests
    const crash = prog(f, fl, 10);
    const lean = f >= gs + 6 && f < no + 4 ? 3 * prog(f, gs + 6, 8) : 3 * (1 - prog(f, no + 4, 8)) * (f >= no + 4 && f < no + 12 ? 1 : 0);
    // fire and the gremlin
    const fireOp = f < fi ? 0 : 1 - prog(f, ev, 12);
    const flameH = (k: number, h: number) => (f < fi + 6 + k * 5 ? 0 : h * prog(f, fi + 6 + k * 5, 10)) * (1 - prog(f, ev, 12));
    const grA = ev + 4;
    const knA = (i: number) => ev + 12 + i * 5;
    const malA = knA(2) + 14 + 16;
    const redK = f >= ev + 10 && f < st ? pulse(f, ev + 10, 2, 16) : 0;
    const fireLean = f >= grA && f < st ? 0.6 * prog(f, grA, 10) : 0;
    return (
      <>
        <Grp sc={cam} ox={1100} oy={700} dx={sh}>
          {/* ---------- the monitor at the start (Olga's screen, close up) */}
          {room < 1 && (
            <>
              {f < D + 8 && (
                <Svg op={1 - prog(f, D, 6)}>
                  <rect x={940} y={MON0.y1} width={60} height={60} fill="#9AA6C2" stroke={NAVY} strokeWidth={4} />
                  <rect x={860} y={MON0.y1 + 56} width={220} height={18} rx={8} fill="#9AA6C2" stroke={NAVY} strokeWidth={4} />
                </Svg>
              )}
              <div style={{position: 'absolute', left: r.x0 - 10, top: r.y0 - 10, width: r.x1 - r.x0 + 20, height: r.y1 - r.y0 + 20, background: '#3B4766', border: `6px solid ${NAVY}`, borderRadius: 20, boxSizing: 'border-box', opacity: 1 - room, boxShadow: '0 8px 0 rgba(33,41,63,0.12)'}}>
                <div style={{position: 'absolute', left: 4, top: 4, right: 4, bottom: 4, borderRadius: 10, overflow: 'hidden'}}>
                  <Desktop op={1} k={1} />
                </div>
              </div>
            </>
          )}
          {/* ---------- the room */}
          {room > 0 && (
            <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, clipPath: clip, opacity: room}}>
              <Svg>
                <defs>
                  <pattern id="p4tile" width={46} height={46} patternUnits="userSpaceOnUse" x={RM.x0} y={RM.y0}>
                    <rect width={46} height={46} fill="#FFFFFF" />
                    <path d="M 46 0 L 0 0 0 46" fill="none" stroke="#DDE4EE" strokeWidth={3} />
                  </pattern>
                  <pattern id="p4wall" width={44} height={44} patternUnits="userSpaceOnUse" x={RM.x0} y={RM.y0}>
                    <rect width={44} height={44} fill="#FFF3DF" />
                    <rect width={14} height={44} fill="#F8E5C6" />
                  </pattern>
                </defs>
                <rect x={RM.x0} y={RM.y0} width={RM.x1 - RM.x0} height={RM.y1 - RM.y0} rx={14} fill="url(#p4tile)" />
                <g opacity={1 - lay}>
                  <rect x={RM.x0} y={RM.y0} width={PIL.x0 - RM.x0} height={RM.y1 - RM.y0} fill="url(#p4wall)" />
                  <rect x={RM.x0} y={RM.y0} width={PIL.x0 - RM.x0} height={RM.y1 - RM.y0} fill="#7FB2FF" opacity={0.2 * prog(f, us, 10)} />
                </g>
                <rect x={PIL.x1} y={RM.y0} width={RM.x1 - PIL.x1} height={RM.y1 - RM.y0} fill={redK > 0.01 ? COL.red : '#FF9F5A'} opacity={Math.max(0.2 * prog(f, km, 10) * (1 - lay), 0.28 * redK)} />
                <rect x={RM.x0} y={RM.y0} width={RM.x1 - RM.x0} height={RM.y1 - RM.y0} rx={14} fill="none" stroke={NAVY} strokeWidth={5} />
                <rect x={RM.x0 - 8} y={RM.y1} width={RM.x1 - RM.x0 + 16} height={14} rx={5} fill="#C9A27A" stroke={NAVY} strokeWidth={4} />
              </Svg>
            </div>
          )}
          {/* pillar with the serving hatch */}
          {hallOp > 0 && f >= D + 10 && (
            <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - lay, transform: `translateY(${(1 - soft(f, D + 10)) * 60}px)`, filter: flt}}>
              <Svg>
                <rect x={PIL.x0} y={RM.y0} width={PIL.x1 - PIL.x0} height={PIL.h0 - RM.y0} fill="#E7C49A" stroke={NAVY} strokeWidth={4} />
                <rect x={PIL.x0} y={PIL.h1} width={PIL.x1 - PIL.x0} height={RM.y1 - PIL.h1} fill="#E7C49A" stroke={NAVY} strokeWidth={4} />
                <rect x={PIL.x0 + 4} y={PIL.h0} width={PIL.x1 - PIL.x0 - 8} height={PIL.h1 - PIL.h0} fill="#FFE7B8" opacity={0.55} />
                <rect x={PIL.x0 - 8} y={PIL.h1} width={PIL.x1 - PIL.x0 + 16} height={15} rx={4} fill="#B07A4A" stroke={NAVY} strokeWidth={4} />
              </Svg>
            </div>
          )}
          {hallOp > 0 && f >= D + 14 && (
            <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - lay}}>
              <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${1 + 0.3 * pulse(f, no, 1, 14)})`, transformOrigin: '920px 460px', opacity: f >= gs + 4 && f < no ? 0.55 + 0.45 * Math.abs(Math.cos((f - gs) * 0.25)) : 1}}>
                <NoSign f={f} at={D + 14} x={920} y={460} size={56} />
              </div>
            </div>
          )}
          {/* knife rack */}
          {room > 0 && f >= D + 12 && (
            <Svg op={(1 - lay) * fadeIn(f, D + 12, 8)} style={{filter: flt}}>
              <rect x={1203} y={386} width={150} height={14} rx={5} fill="#5D6A85" stroke={NAVY} strokeWidth={4} />
              {KNIFE.map(([x, y], i) => (f < knA(i) ? <Knife key={i} x={x} y={y} /> : null))}
              {f >= knifeA && f < knifeA + 16 && KNIFE.map(([x, y], i) => <Spark key={'g' + i} x={x - 3} y={y + 8} r={12 * Math.sin(((f - knifeA - i * 3) / 10) * Math.PI)} op={f - knifeA - i * 3 >= 0 && f - knifeA - i * 3 <= 10 ? 1 : 0} />)}
            </Svg>
          )}
          {/* guests in the hall */}
          {hallOp > 0 && GUE.map(([src, x], i) => {
            const a = D + 18 + i * 6;
            if (f < a) return null;
            const up = soft(f, a);
            const wave = hop(f, us + 4 + i * 4, 12, 12) + hop(f, gs + i * 4, 14, 14) + hop(f, od + 66, 14, 14) * (i === 2 ? 1 : 0);
            const isCrash = i === 0 && f >= fl;
            const rot = isCrash ? -12 * crash : i < 2 ? -lean : 0;
            const fil = isCrash && f >= fl + 6 ? GREY : flt;
            const op = (isCrash ? 1 - 0.55 * prog(f, fl + 34, 12) : 1) * clamp01(up * 1.5) * (1 - lay);
            return <Im key={i} src={src} x={x} y={850 + (1 - up) * 70 + wave + (isCrash ? 0 : bob(i * 2.1, 2.5))} h={GH} rot={rot} op={op} filter={fil} org={isCrash ? '0% 100%' : '50% 100%'} />;
          })}
          {/* order slip -> chef, plate with a donut -> guest */}
          {f >= od && f < od + 24 && (
            <Svg>
              {(() => {
                const [x, y] = qPt((f - od) / 22, [850, 738], [925, 470], [1010, 684]);
                return <Slip x={x} y={y} rot={(f - od) * 6} />;
              })()}
            </Svg>
          )}
          {f >= od + 44 && f < od + 68 && (() => {
            const [x, y] = qPt((f - od - 44) / 22, [1010, 662], [925, 470], [846, 728]);
            return (
              <>
                <Svg><ellipse cx={x} cy={y + 12} rx={34} ry={10} fill="#fff" stroke={NAVY} strokeWidth={3.5} /></Svg>
                <Im src={K('donut')} x={x} y={y + 8} h={40} />
              </>
            );
          })()}
          {f >= od + 66 && f < fl + 4 && <Im src={K('donut')} x={846} y={736} h={34} op={1 - prog(f, gs, 10)} filter={flt} />}
          {/* the crashed guest: his plate flies up and breaks */}
          {f >= fl && f < fl + 16 && <Svg>{(() => { const [x, y] = arcPt((f - fl) / 14, 520, 742, 452, 700, 70); return <ellipse cx={x} cy={y} rx={22} ry={7} fill="#fff" stroke={NAVY} strokeWidth={3} transform={`rotate(${(f - fl) * 25} ${x} ${y})`} />; })()}</Svg>}
          <Burst f={f} at={fl + 14} x={452} y={700} r={34} color={COL.coral} n={7} />
          <StampX f={f} at={fl + 8} x={478} y={772} size={78} out={st} />
          {/* menu board on the hall wall */}
          {f >= us + 8 && (
            <div style={{position: 'absolute', left: 637, top: 450, transform: `translate(-50%,-50%) scale(${pop(f, us + 8, 180, 13)})`, opacity: outF(f, fl, 8) * (1 - lay), background: '#2F5F4E', border: `5px solid ${NAVY}`, borderRadius: 14, padding: '8px 22px 10px', fontFamily: FONT, textAlign: 'center', whiteSpace: 'nowrap', boxShadow: '0 6px 0 rgba(33,41,63,0.12)', filter: flt}}>
              <div style={{fontSize: 26, fontWeight: 800, color: '#fff', lineHeight: 1.18}}>Each program: own memory</div>
              <div style={{fontSize: 26, fontWeight: 700, color: '#FFE39A', lineHeight: 1.18}}>32-bit: up to 4 GB</div>
              <div style={{fontSize: 26, fontWeight: 700, color: '#FFE39A', lineHeight: 1.18}}>64-bit: up to 8 TB</div>
              <div style={{fontSize: 20, fontWeight: 600, color: '#CFEBDD', lineHeight: 1.25, marginTop: 2}}>у каждой программы своя память</div>
            </div>
          )}
          {/* ---------- kitchen: the gas stove (part 1) */}
          {f >= D + 12 && (
            <>
              <Im src={L('stove_gas')} x={stX} y={850 + (1 - soft(f, D + 12)) * 60} h={stH} op={fadeIn(f, D + 12, 8)}
                filter={gasLit && !dead ? glowF(lay > 0.5 ? '#7CC4FF' : '#FFB347', 0.35 + 0.5 * flare + (f >= tokArr(0) ? pulse(f, tokArr(0), 1, 16) : 0)) : GREY} />
              {gasLit && !dead && (
                <Svg>
                  {[0, 1].map((k) => <Flame key={k} f={f} ph={k * 2} x={stX + (k ? 0.17 : -0.19) * wOf(L('stove_gas'), stH)} y={850 - stH * 0.9} h={(16 + 14 * flare) * (lay > 0.5 ? 1 : 1)} col="#5AA9FF" inner="#D9F0FF" lean={fireLean * 1.4} />)}
                </Svg>
              )}
            </>
          )}
          {/* the chef = Kernel */}
          {chefIn > 0 && (
            <Im src={L('chef')} x={chX} y={850 + chefDrop + (lay > 0 && lay < 1 ? hop(f, st, 16, 40) : 0)} h={chH} flip={chFlip} rot={tap} filter={flt} op={fadeIn(f, kn, 4)} />
          )}
          <Chip f={f} a={Math.max(memA, D + 24)} out={km} x={1290} y={520} en="Memory & devices" ru="память и устройства" />
          {/* the cook trips with a burning pan; fire spreads */}
          {f >= fi && fireOp > 0 && <Im src={L('cook_fire')} x={RX} y={850} h={120} sc={pop(f, fi, 200, 12)} op={fireOp} filter={dead ? GREY : undefined} />}
          <Burst f={f} at={fi + 4} x={1500} y={760} r={110} color={COL.red} n={10} />
          {f >= fi && (
            <Svg>
              <Flame f={f} x={1528} y={792} h={flameH(0, 95)} ph={0.3} />
              <Flame f={f} x={1278} y={676} h={flameH(1, 125)} ph={1.7} />
              <Flame f={f} x={1405} y={712} h={flameH(2, 85)} ph={3.1} />
              {[0, 1, 2].map((k) => {
                const a = ev + 6 + k * 4, t = (f - a) / 30;
                if (t < 0 || t > 1) return null;
                const [sx, sy] = [[1528, 740], [1278, 600], [1405, 660]][k];
                return <Puff key={k} x={sx + 10 * t} y={sy - 90 * t} r={16 + 16 * t} op={1 - t} col="#EEF1F7" />;
              })}
            </Svg>
          )}
          {/* the gremlin (malware) grabs the knives */}
          {f >= grA && <Im src={L('gremlin')} x={RX} y={850 + osc(f, 0.8, 2)} h={150} flip sc={pop(f, grA, 200, 11)} op={1 - lay} />}
          {f >= knA(0) && (
            <Svg op={1 - lay}>
              {KNIFE.map(([x, y], i) => {
                if (f < knA(i)) return null;
                const t = clamp01((f - knA(i)) / 14);
                const [ex2, ey2, er] = KNIFE_END[i];
                const [px, py] = arcPt(t, x, y, ex2, ey2, 90);
                return <Knife key={i} x={px} y={py + (t >= 1 ? osc(f, 0.8, 2) : 0)} rot={lerp(0, er + 360, t)} />;
              })}
            </Svg>
          )}
          <Chip f={f} a={malA} out={st} x={1405} y={560} en="Malware" ru="вредная программа" gc={COL.red} g={pulse(f, malA + 6, 1, 16)} />
          {/* veil: the whole restaurant stops */}
          {veil > 0 && <Svg><rect x={RM.x0} y={RM.y0} width={RM.x1 - RM.x0} height={RM.y1 - RM.y0 + 12} rx={14} fill={NAVY} opacity={veil} /></Svg>}
          {/* ---------- part 2: stoves and the translator (HAL) */}
          {f >= st && STV2.slice(1).map(([src, x, h], i) => {
            const a = st + 8 + i * 6;
            if (f < a) return null;
            const lit = f >= tokArr(i + 1);
            const flick = lit ? pulse(f, tokArr(i + 1), 1, 16) : 0;
            return <Im key={src} src={src} x={x} y={850 + (1 - soft(f, a)) * 70} h={h} op={fadeIn(f, a, 8)} filter={lit ? glowF(i ? '#FF9F43' : '#FF6B6B', 0.35 + 0.6 * flick) : GREY} />;
          })}
          {f >= tokArr(2) && <Svg><Flame f={f} x={1468} y={850 - 210 * 0.3} h={34 + 6 * Math.sin(f * 0.7)} ph={2.2} op={0.9} /></Svg>}
          {f >= hal && <Im src={L('translator')} x={TRX} y={850} h={250} sc={pop(f, hal, 190, 11)} />}
          <Chip f={f} a={hal + 8} x={TRX} y={540} en="HAL" ru="переводчик" />
          <SBub f={f} a={hal + 4} out={hal + 26} x={600} y={455} w={140} h={100} tx={598} ty={556}>
            <Svg><Flame f={f} x={600} y={488} h={52} ph={0.5} /></Svg>
          </SBub>
          {f >= hal + 18 && f < hal + 34 && <Svg>{(() => { const [x, y] = arcPt((f - hal - 18) / 14, 600, 470, 790, 640, 60); return <Flame f={f} x={x} y={y} h={40} />; })()}</Svg>}
          {f >= tokA(0) && (
            <Svg>
              {TOKEN_END.map(([tx, ty], i) => {
                const t = (f - tokA(i)) / 18;
                if (t < 0 || t > 1) return null;
                const [x, y] = arcPt(t, 906, 676, tx, ty, TOKEN_PEAK[i] + 40);
                if (i === 0) return <Flame key={i} f={f} x={x} y={y + 16} h={36} col="#5AA9FF" inner="#D9F0FF" />;
                if (i === 1) return <g key={i}><circle cx={x} cy={y} r={20} fill="#FFD9D2" stroke={NAVY} strokeWidth={3.5} /><path d={`M ${x - 11} ${y} a 11 11 0 1 1 11 11 a 6 6 0 1 1 -6 -6`} fill="none" stroke={COL.red} strokeWidth={4} strokeLinecap="round" /></g>;
                return <g key={i} transform={`rotate(${t * 200} ${x} ${y})`}><rect x={x - 24} y={y - 10} width={48} height={20} rx={9} fill="#A86F40" stroke={NAVY} strokeWidth={3.5} /><circle cx={x + 20} cy={y} r={6} fill="#E8C49A" stroke={NAVY} strokeWidth={2.5} /></g>;
              })}
            </Svg>
          )}
        </Grp>
        {/* labels above the room (outside the camera group) */}
        <Chip f={f} a={us + 2} out={st} x={637} y={300} en="User mode" ru="режим пользователя" />
        <Chip f={f} a={km + 4} out={st} x={1255} y={300} en="Kernel mode" ru="режим ядра" />
        <TC f={f} a={kn} out={km} term="Kernel" def="The core of the operating system: controls the whole computer." ru="ядро — главный в компьютере: память, устройства, запросы" hl={['core']} />
        <TC f={f} a={km} out={us} term="Kernel mode" def="Direct, unrestricted access to the hardware and memory." ru="режим ядра: доступно всё" hl={['unrestricted access']} />
        <TC f={f} a={us} out={fl} term="User mode" def="Most programs run here: no direct access to the hardware — they go through the OS." ru="режим пользователя: всё через систему" hl={['no direct access', 'through the OS']} />
        <TC f={f} a={fl} out={hal} term="Crashes" def="A crash in user mode stops only that application; in kernel mode — the whole computer." ru="упала программа — закрылась одна; упал код ядра — встал весь компьютер" hl={['only that application', 'the whole computer']} />
        <TC f={f} a={hal} term="HAL · Hardware Abstraction Layer" def="Handles all communication between the hardware and the kernel." ru="переводчик между ядром и устройствами" hl={['all communication']} />
      </>
    );
  },
  bot: (f) => {
    const rest = C('b02.rest'), kn = C('b02.kernel'), km = C('b03.kmode'), us = C('b03.user'), s1 = LS('s01'), no = C('b04.no'), fl = C('b04.fall'), fi = C('b04.fire'), ev = C('b04.evil'), st = C('b05.stoves'), hal = C('b05.hal');
    // Boti steps 20 px back while the restaurant is open, so his pointing hand never touches its left wall
    const back = 20 * prog(f, scene('kitchen').startF + 40, 14) * (1 - prog(f, st - 8, 14));
    return B({
      x: BOT_X - back,
      pose: ps(f, [[0, 'point'], [rest + 20, 'wave'], [kn, 'point'], [km, 'explain'], [us, 'point'], [s1, 'think'], [no, 'explain'], [fl, 'point'], [fi + 4, 'idle'], [ev, 'point'], [st, 'explain'], [hal + 10, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [rest + 20, 'happy'], [kn, 'neutral'], [no, 'worried'], [fi + 4, 'surprised'], [ev, 'worried'], [st, 'neutral'], [hal + 10, 'happy']]),
      gaze: gz(f, [[0, [970, 580]], [kn, [1075, 680]], [km, [1250, 600]], [us, [640, 760]], [s1, STU_EYE()], [no, [920, 470]], [fl, [476, 770]], [fi, [1420, 720]], [ev, [1470, 760]], [st, [1270, 740]], [hal, [810, 700]]]),
    });
  },
  stu: (f) => {
    const kn = C('b02.kernel'), od = C('b03.order'), gs = C('s01.guess'), no = C('b04.no'), fl = C('b04.fall'), fi = C('b04.fire'), ev = C('b04.evil'), hal = C('b05.hal');
    return S({
      pose: ps(f, [[0, 'idle'], [kn, 'think'], [od, 'idle'], [gs, 'thumb'], [no + 6, 'idle'], [fi + 4, 'panic'], [ev + 10, 'shrug'], [hal + 40, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [kn, 'think'], [od, 'neutral'], [gs, 'happy'], [fl, 'surprised'], [fi + 4, 'worried'], [ev + 10, 'think'], [hal + 40, 'happy']]),
      gaze: gz(f, [[0, [970, 580]], [kn, [1075, 680]], [od, [900, 620]], [gs, BOT_EYE()], [fl, [476, 770]], [fi, [1420, 720]], [ev, [1470, 760]], [hal, [1100, 700]]]),
      jump: hop(f, gs, 14, 26) + hop(f, fi + 6, 14, 36),
    });
  },
};

/* =================================================================== 3 BOOT: power-on = pre-flight check: BIOS wakes, POST checks the devices, Windows loads; NTFS; shut down properly */
const PLANE: P2 = [640, 440], PILOT_X = 500, LISTC: P2 = [730, 720];
const TOWER = {x0: 930, x1: 1070, y0: 600};
const BIOSC: P2 = [1125, 430], POSTC: P2 = [1415, 470], MON3: P2 = [1345, 718];
const POST_ROWS = [410, 470, 530];
const DISK: P2 = [720, 580];
const FOLD: P2[] = [[660, 433], [720, 433], [780, 433], [660, 391], [720, 391], [780, 391]];
const OLB = 1080, SOCK: P2 = [1290, 800], MENU: P2 = [1400, 520];
/** small folder icon centred at (x, y) */
const Folder: React.FC<{x: number; y: number; w?: number; col?: string; rot?: number; glow?: number}> = ({x, y, w = 50, col = COL.yellow, rot = 0, glow = 0}) => {
  const h = w * 0.76;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} style={{filter: glowF(COL.green, glow)}}>
      <path d={`M ${-w / 2} ${-h / 2 + 6} h ${w * 0.38} l 5 -6 h ${w * 0.62 - 5} v ${h} h ${-w} Z`} fill={col} stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
      <path d={`M ${-w / 2} ${-h / 2 + 12} H ${w / 2}`} stroke={NAVY} strokeWidth={3} />
    </g>
  );
};
const boot: SceneDef = {
  id: 'boot',
  tint: ['#EAF3FF', '#CFE2FA'],
  Stage: ({f}) => {
    const pi = C('b06.pilot'), bi = C('b06.bios'), po = C('b06.post'), ld = C('b06.load'), nt = C('b07.ntfs'), of = C('b07.off'), sf = C('b07.safe');
    const p1 = 1 - prog(f, nt, 12), s1 = 1 - 0.12 * prog(f, nt, 12);
    const tk = prog(f, ld + 8, 34);
    const btn = f >= pi + 30 ? pop(f, pi + 30, 260, 12) : 0;
    const stretch = pulse(f, bi + 6, 1, 18);
    const bar = prog(f, ld, 24, (x) => x);
    const winOn = f >= ld + 24;
    const tick = (i: number) => po + 6 + i * 8;
    const beamRow = f >= po + 2 && f < tick(2) + 8 ? Math.min(2, Math.floor((f - po - 2) / 8)) : -1;
    const shakeF = (i: number) => (f >= of + 6 && f < of + 30 ? Math.sin((f - of) * 1.9 + i) * 4 : 0);
    const safeG = f >= sf ? 0.5 + 0.5 * pulse(f, sf, 2, 16) : 0;
    const lean = f >= of && f < sf ? 8 * prog(f, of, 8) : 8 * (1 - prog(f, sf, 10)) * (f >= sf ? 1 : 0);
    return (
      <>
        {/* ---------- part 1: pilot and plane | PC, BIOS, POST */}
        <Grp op={p1} sc={s1} ox={960} oy={600}>
          <Svg op={fadeIn(f, pi, 6)}>
            <line x1={900} y1={300} x2={900} y2={300 + 540 * prog(f, pi, 14)} stroke="#9AA6C2" strokeWidth={5} strokeDasharray="14 12" strokeLinecap="round" />
          </Svg>
          {f >= pi && <Im src={L('small_plane')} x={PLANE[0] + 80 * tk} y={PLANE[1] - 80 * tk + osc(f, 1.6, 4) * (1 - tk)} h={170} mid rot={-10 * tk} sc={pop(f, pi, 170, 12)} />}
          {f >= ld + 8 && f < ld + 50 && (
            <Svg op={1 - prog(f, ld + 30, 20)}>
              {[0, 1, 2].map((k) => <line key={k} x1={PLANE[0] - 150 + 80 * tk - k * 26} y1={PLANE[1] + 30 - 80 * tk + k * 18} x2={PLANE[0] - 90 + 80 * tk - k * 26} y2={PLANE[1] + 30 - 80 * tk + k * 18} stroke="#fff" strokeWidth={7} strokeLinecap="round" />)}
            </Svg>
          )}
          {f >= pi + 4 && <Im src={L('pilot_check')} x={PILOT_X} y={850} h={260} sc={pop(f, pi + 4, 170, 12)} rot={hop(f, ld, 14, 4)} />}
          {/* the pilot's checklist: wheel, wing, fuel */}
          {f >= pi + 6 && (
            <Svg op={fadeIn(f, pi + 6, 6)}>
              <g transform={`translate(${LISTC[0]} ${LISTC[1]}) scale(${pop(f, pi + 6, 180, 12)})`}>
                <rect x={-95} y={-85} width={190} height={170} rx={14} fill="#fff" stroke={NAVY} strokeWidth={4} />
                {[-50, 0, 50].map((dy, i) => {
                  const done = f >= pi + 12 + i * 6;
                  const pl = pulse(f, tick(i), 1, 12);
                  return (
                    <g key={i} transform={`translate(0 ${dy})`}>
                      {i === 0 && <g transform="translate(-55 0)"><circle r={16} fill="#3B4766" stroke={NAVY} strokeWidth={3} /><circle r={6} fill="#C9D2E3" stroke={NAVY} strokeWidth={2.5} /></g>}
                      {i === 1 && <path d="M -78 6 L -30 -12 L -32 2 L -72 14 Z" fill={COL.blue} stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />}
                      {i === 2 && <g transform="translate(-55 0)"><rect x={-13} y={-14} width={26} height={30} rx={4} fill={COL.red} stroke={NAVY} strokeWidth={3} /><path d="M 6 -14 L 14 -22" stroke={NAVY} strokeWidth={4} strokeLinecap="round" /></g>}
                      <rect x={-18} y={-6} width={60} height={12} rx={5} fill="#D3DBE8" />
                      <rect x={52} y={-17} width={34} height={34} rx={6} fill={pl > 0.05 ? '#E9FBE3' : '#fff'} stroke={NAVY} strokeWidth={3.5} />
                      {done && <path d={`M 59 1 L 66 9 L 80 -8`} stroke={COL.green} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={40} strokeDashoffset={40 * (1 - prog(f, pi + 12 + i * 6, 6))} transform={`scale(${1 + 0.25 * pl})`} style={{transformOrigin: '69px 0px'}} />}
                    </g>
                  );
                })}
              </g>
            </Svg>
          )}
          {/* PC tower with the power button */}
          {f >= pi + 20 && (
            <Svg op={fadeIn(f, pi + 20, 6)}>
              <g transform={`translate(0 ${(1 - soft(f, pi + 20)) * 50})`}>
                <rect x={TOWER.x0} y={TOWER.y0} width={TOWER.x1 - TOWER.x0} height={850 - TOWER.y0} rx={14} fill="#DCE3EE" stroke={NAVY} strokeWidth={4} />
                <rect x={TOWER.x0 + 18} y={TOWER.y0 + 92} width={104} height={14} rx={4} fill="#B9C3D6" stroke={NAVY} strokeWidth={3} />
                <rect x={TOWER.x0 + 18} y={TOWER.y0 + 116} width={104} height={14} rx={4} fill="#B9C3D6" stroke={NAVY} strokeWidth={3} />
                {[0, 1, 2, 3].map((k) => <line key={k} x1={TOWER.x0 + 30} y1={TOWER.y0 + 180 + k * 14} x2={TOWER.x1 - 30} y2={TOWER.y0 + 180 + k * 14} stroke="#9AA6C2" strokeWidth={4} strokeLinecap="round" />)}
                <circle cx={1000} cy={650} r={20 * (1 - 0.15 * Math.sin(Math.PI * clamp01((f - pi - 30) / 8)))} fill={btn > 0 ? '#BFF3B0' : '#fff'} stroke={NAVY} strokeWidth={4} style={{filter: btn > 0 ? glowF(COL.green, 0.6 + 0.3 * Math.sin(f * 0.2)) : undefined}} />
                <path d="M 1000 638 V 650 M 992 643 A 11 11 0 1 0 1008 643" fill="none" stroke={NAVY} strokeWidth={3.5} strokeLinecap="round" />
              </g>
            </Svg>
          )}
          {/* BIOS: the sleepy chip wakes up */}
          {f >= bi && (
            <>
              <Svg op={fadeIn(f, bi + 4, 8)}>
                <line x1={1012} y1={596} x2={1078} y2={522} stroke="#9AA6C2" strokeWidth={4} strokeDasharray="8 9" strokeLinecap="round" />
                {[0, 1, 2].map((k) => {
                  const t = (f - bi - 6 - k * 9) / 30;
                  if (t < 0 || t > 1) return null;
                  return <text key={k} x={1200 + 26 * t + k * 6} y={368 - 60 * t} fontFamily={FONT} fontWeight={900} fontSize={26 + k * 4} fill="#8796B8" opacity={1 - t}>z</text>;
                })}
              </Svg>
              <Im src={L('chip_wake')} x={BIOSC[0]} y={BIOSC[1] + osc(f, 1.4, 3)} h={175} mid sc={pop(f, bi, 190, 11) * (1 + 0.1 * stretch)} sx={1 - 0.16 * stretch} />
            </>
          )}
          <Chip f={f} a={bi + 8} x={BIOSC[0]} y={290} en="BIOS" ru="первая программа" />
          {/* POST card: the BIOS checks every device */}
          {f >= po && (
            <>
              {beamRow >= 0 && (
                <Svg>
                  <path d={`M 1215 ${BIOSC[1] - 20} L 1296 ${POST_ROWS[beamRow] - 26} L 1296 ${POST_ROWS[beamRow] + 26} L 1215 ${BIOSC[1] + 20} Z`} fill={COL.yellow} opacity={0.45} />
                </Svg>
              )}
              <Svg op={fadeIn(f, po, 6)}>
                <g transform={`translate(${POSTC[0]} ${POSTC[1]}) scale(${pop(f, po, 180, 12)}) translate(${-POSTC[0]} ${-POSTC[1]})`}>
                  <rect x={1290} y={360} width={250} height={220} rx={16} fill="#fff" stroke={NAVY} strokeWidth={4} />
                  {POST_ROWS.map((y, i) => (
                    <g key={i}>
                      {i === 1 && <g><rect x={1318} y={y - 13} width={56} height={26} rx={3} fill={COL.green} stroke={NAVY} strokeWidth={3} />{[0, 1, 2, 3].map((k) => <rect key={k} x={1325 + k * 12} y={y - 6} width={8} height={11} fill="#245B2A" />)}</g>}
                      <rect x={1392} y={y - 6} width={68} height={12} rx={5} fill="#D3DBE8" />
                      <rect x={1478} y={y - 18} width={36} height={36} rx={6} fill="#fff" stroke={NAVY} strokeWidth={3.5} />
                      {f >= tick(i) && <path d={`M ${1486} ${y + 1} L ${1493} ${y + 9} L ${1507} ${y - 8}`} stroke={COL.green} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={40} strokeDashoffset={40 * (1 - prog(f, tick(i), 6))} />}
                    </g>
                  ))}
                </g>
              </Svg>
              {f >= po + 2 && <Ic n="keyb" x={1346} y={POST_ROWS[0]} s={64} sc={pop(f, po + 2)} />}
              {f >= po + 2 && <Ic n="hdd" x={1346} y={POST_ROWS[2]} s={54} sc={pop(f, po + 2)} />}
            </>
          )}
          <Chip f={f} a={po + 4} x={POSTC[0]} y={290} en="POST" ru="самопроверка" />
          {/* monitor: Windows loads */}
          {f >= ld && (
            <Mon x={MON3[0]} y={MON3[1]} w={270} h={170} stand={35} scr="#1F2740" sc={pop(f, ld, 180, 12)}>
              {!winOn && (
                <div style={{position: 'absolute', left: 39, top: 70, width: 180, height: 20, border: '3px solid #fff', borderRadius: 8, boxSizing: 'border-box'}}>
                  <div style={{width: `${bar * 100}%`, height: '100%', background: COL.blue, borderRadius: 4}} />
                </div>
              )}
              {winOn && <Desktop k={prog(f, ld + 24, 10)} />}
            </Mon>
          )}
        </Grp>
        {/* ---------- part 2: the disk (NTFS) and a proper shutdown */}
        {f >= nt + 6 && (
          <>
            <Ic n="hdd" x={DISK[0]} y={DISK[1]} s={300} sc={pop(f, nt + 6, 170, 12)} />
            <Svg>
              {FOLD.map(([x, y], i) => {
                const a = nt + 14 + i * 4;
                if (f < a) return null;
                const t = prog(f, a, 12);
                const [px, py] = arcPt(t, 1000, 420 + (i % 3) * 30, x, y, 90);
                return <Folder key={i} x={px + shakeF(i)} y={py} rot={(1 - t) * 40 + shakeF(i + 2) * 2} col={[COL.yellow, '#8DB8FF', COL.coral][i % 3]} glow={safeG} />;
              })}
            </Svg>
          </>
        )}
        <Chip f={f} a={nt + 12} x={DISK[0]} y={768} en="NTFS" ru="файловая система Windows" />
        {f >= of && <Im src={K('olga')} x={OLB} y={850} h={280} op={fadeIn(f, of, 8)} rot={lean} />}
        {f >= of + 2 && <Im src={PO('l04_10')} x={SOCK[0]} y={SOCK[1]} h={100} mid sc={pop(f, of + 2)} />}
        <Burst f={f} at={of + 8} x={1352} y={790} r={40} color={COL.yellow} n={8} />
        <NoSign f={f} at={of + 16} x={SOCK[0]} y={SOCK[1]} size={100} />
        {f >= of + 22 && (
          <div style={{position: 'absolute', left: MENU[0] - 115, top: MENU[1] - 85, width: 230, height: 170, transform: `scale(${pop(f, of + 22, 180, 12)})`, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 16, boxSizing: 'border-box', overflow: 'hidden', fontFamily: FONT, boxShadow: '0 6px 0 rgba(33,41,63,0.10)'}}>
            {[0, 1, 2].map((k) => (
              <div key={k} style={{display: 'flex', alignItems: 'center', gap: 10, padding: '9px 16px 0'}}>
                <div style={{width: 22, height: 22, borderRadius: 5, background: [COL.blue, COL.teal, COL.purple][k], border: `2.5px solid ${NAVY}`}} />
                <div style={{height: 10, width: k === 1 ? 90 : 120, borderRadius: 4, background: '#D3DBE8'}} />
              </div>
            ))}
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 52, borderTop: `3px solid ${NAVY}`, background: f >= of + 30 ? '#DDF6D4' : '#F2F5FA', display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', boxShadow: f >= of + 30 ? `inset 0 0 ${10 + 6 * Math.sin(f * 0.25)}px ${COL.green}` : undefined}}>
              <svg width={28} height={28} viewBox="0 0 28 28"><path d="M 14 3 V 13 M 7 7 A 10 10 0 1 0 21 7" fill="none" stroke={NAVY} strokeWidth={3.5} strokeLinecap="round" /></svg>
              <div style={{fontSize: 26, fontWeight: 800, color: NAVY}}>Shut down</div>
            </div>
          </div>
        )}
        <Arrow f={f} at={of + 30} x1={1172} y1={612} x2={1278} y2={575} color={COL.green} width={8} head={18} bend={-0.15} />
        <Check f={f} at={sf + 4} x={922} y={580} size={80} />
        {/* term cards */}
        <TC f={f} a={bi} out={po} term="BIOS" def="Runs first at power-on. Newer PCs use UEFI." ru="первая программа при включении; в новых компьютерах — UEFI" hl={['first', 'UEFI']} />
        <TC f={f} a={po} out={nt} term="POST" def="Power-On Self-Test: BIOS checks that all devices work, then locates and loads Windows." ru="самопроверка устройств, потом запуск Windows" hl={['Power-On Self-Test', 'locates and loads Windows']} />
        <TC f={f} a={nt} out={of} term="NTFS" def="The most widely used Windows file system." ru="самая распространённая файловая система Windows" hl={['most widely used']} />
        <TC f={f} a={of} term="Shut down properly" def="Cutting the power without telling Windows can damage open files." ru="выключай через меню" hl={['damage open files']} />
      </>
    );
  },
  bot: (f) => {
    const pi = C('b06.pilot'), bi = C('b06.bios'), po = C('b06.post'), ld = C('b06.load'), nt = C('b07.ntfs'), of = C('b07.off'), sf = C('b07.safe');
    const bs = scene('boot');
    const back = 28 * prog(f, bs.startF + 6, 12) * (1 - prog(f, bs.endF - 22, 12));
    return B({
      x: BOT_X - back,
      pose: ps(f, [[0, 'explain'], [pi, 'point'], [bi, 'point'], [po, 'explain'], [ld + 20, 'cheer'], [nt, 'point'], [of, 'explain'], [sf, 'idle']]),
      emo: em(f, [[0, 'neutral'], [ld + 20, 'happy'], [nt, 'neutral'], [of, 'worried'], [sf, 'happy']]),
      gaze: gz(f, [[0, PLANE], [bi, BIOSC], [po, POSTC], [ld, MON3], [nt, DISK], [of, SOCK], [of + 22, MENU], [sf, DISK]]),
    });
  },
  stu: (f) => {
    const bi = C('b06.bios'), po = C('b06.post'), ld = C('b06.load'), of = C('b07.off'), sf = C('b07.safe');
    return S({
      pose: ps(f, [[0, 'idle'], [po, 'think'], [ld + 24, 'thumb'], [of + 8, 'shrug'], [sf + 6, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [bi + 6, 'surprised'], [po, 'think'], [ld + 24, 'happy'], [of + 8, 'worried'], [sf + 6, 'happy']]),
      gaze: gz(f, [[0, PLANE], [bi, BIOSC], [po, POSTC], [ld, MON3], [of, SOCK], [sf, DISK]]),
      jump: hop(f, bi + 6, 12, 18),
    });
  },
};

/* =================================================================== 4 REGISTRY: one giant filing cabinet; hive -> key -> subkey -> value; HKLM startup list */
const CAB = {x: 560, h: 500};
const DRW = [435, 527, 617, 702, 785];
const CAB_X0 = 441, CAB_X1 = 679;
const STC = {x0: 790, x1: 1130, y0: 470, y1: 750};
const ST_ROWS = [555, 610, 665, 720];
const HIVES: [string, string][] = [['HKEY_CLASSES_ROOT', 'HKEY_CURRENT_USER'], ['HKEY_LOCAL_MACHINE', 'HKEY_USERS'], ['HKEY_CURRENT_CONFIG', '']];
const MAXX = 1330;
const registry: SceneDef = {
  id: 'registry',
  tint: ['#F3F0FB', '#DCD4F0'],
  Stage: ({f}) => {
    const cb = C('b08.cab'), al = C('b08.all'), hv = C('b09.hive'), ky = C('b09.key'), sb = C('b09.sub'), vl = C('b09.val'), hk = C('b10.hklm');
    const gs = C('s02.guess'), ys = C('b11.yes'), ck = C('b11.check');
    const rgA = wd('b08', 'Registry'), pwA = wd('b10', 'включении') - 8;
    const blinkB = f >= pwA && f < pwA + 44 ? ((f - pwA) % 16 < 8 ? 1 : 0) : 0;
    const drop = f < cb ? 0 : -100 * (1 - pop(f, cb, 160, 12));
    const thud = f >= cb + 8 && f < cb + 30;
    const chain = 1 - prog(f, hk, 10);
    const hiveOut = ck;
    const flyIcon: [string, number, number][] = [['chip', 420, 2], ['sw', 520, 0], ['user', 620, 1]];
    const wA = [wd('b08', 'устройства'), wd('b08', 'программы'), wd('b08', 'пользователи')];
    const iconA = (i: number) => wA[i] + 16;
    const glowD = (d: number) => {
      let g = 0;
      flyIcon.forEach(([, , dd], i) => { if (dd === d) g = Math.max(g, pulse(f, iconA(i) + 12, 1, 12)); });
      g = Math.max(g, pulse(f, hv + d * 6, 1, 12));
      if (d === 2 && f >= ky && f < ck) g = Math.max(g, f >= hk ? 0.75 + 0.25 * Math.sin(f * 0.2) : 0.6);
      return g;
    };
    // gremlin
    const grIn = gs + 2, grX = f < grIn ? 1390 : lerp(1390, MAXX, prog(f, grIn, 20));
    const flick = grIn + 22;
    const row4 = f >= flick + 8;
    const grGone = prog(f, flick + 10, 12);
    const blink = f >= ys && f < ys + 48 ? ((f - ys) % 16 < 8 ? 1 : 0) : 0;
    // check by Max
    const mxA = ck + 10;
    const lens: P2[] = [[1250, 700], [1000, ST_ROWS[0]], [1000, ST_ROWS[1]], [1000, ST_ROWS[2]], [1000, ST_ROWS[3]], [1150, 640]];
    const lensT = (f - mxA - 6) / 64;
    const rowChecked = (i: number) => f >= mxA + 6 + (i + 1) * 12.8 + 4;
    const cut = mxA + 6 + 4 * 12.8 + 6;
    const fall = prog(f, cut + 8, 16);
    const cardH = row4 ? (f >= cut + 20 ? lerp(280, 225, prog(f, cut + 20, 12)) : 280) : 225;
    return (
      <>
        {/* the cabinet */}
        {f >= cb && (
          <Im src={L('filing_cabinet')} x={CAB.x} y={850 + drop} h={CAB.h} rot={thud ? Math.sin((f - cb) * 1.5) * 0.6 : 0} />
        )}
        {f >= cb && (
          <Svg>
            {DRW.map((y, d) => {
              const g = glowD(d);
              return g > 0.02 ? <rect key={d} x={CAB_X0} y={y - 40 + drop} width={CAB_X1 - CAB_X0} height={80} rx={8} fill={COL.yellow} opacity={0.42 * g} /> : null;
            })}
            {[0, 1].map((k) => {
              const t = (f - cb - 10) / 22;
              if (t < 0 || t > 1) return null;
              return <Puff key={k} x={CAB.x + (k ? 1 : -1) * (170 + 40 * t)} y={842 - 14 * t} r={14 + 12 * t} op={1 - t} col="#EDE8F7" />;
            })}
          </Svg>
        )}
        {/* devices, programs, users fly into their drawers */}
        {flyIcon.map(([n, y, d], i) => {
          if (f < wA[i]) return null;
          const t = prog(f, iconA(i), 12);
          if (t >= 1) return null;
          const [x2, y2] = [CAB.x, DRW[d]];
          return <Ic key={n} n={n} x={lerp(900, x2, t)} y={lerp(y, y2, t) - 40 * Math.sin(Math.PI * t)} s={130} sc={pop(f, wA[i]) * (1 - 0.6 * t)} op={1 - 0.5 * t} />;
        })}
        <Chip f={f} a={rgA} out={hv} x={CAB.x} y={290} en="Registry" ru="реестр" />
        {/* hive -> key -> subkey -> value */}
        <Grp op={chain} sc={1 - 0.1 * (1 - chain)} ox={1100} oy={600}>
          {f >= ky && (() => {
            const t = prog(f, ky, 16);
            const x = lerp(CAB.x, 880, t), y = lerp(DRW[2], 600, t);
            return <Im src={L('file_folder')} x={x} y={y} h={170} mid sc={0.3 + 0.7 * t} rot={hop(f, ky + 16, 10, 5)} />;
          })()}
          <Arrow f={f} at={sb} x1={986} y1={600} x2={1034} y2={600} width={7} head={16} />
          {f >= sb + 4 && <Im src={L('file_folder')} x={1110} y={600} h={120} mid sc={pop(f, sb + 4)} />}
          <Arrow f={f} at={vl} x1={1188} y1={600} x2={1236} y2={600} width={7} head={16} />
          {f >= vl + 4 && (
            <Svg>
              <g transform={`translate(1320 600) scale(${pop(f, vl + 4)})`}>
                <rect x={-72} y={-52} width={144} height={104} rx={8} fill="#fff" stroke={NAVY} strokeWidth={4} />
                {[0, 1, 2].map((k) => <rect key={k} x={-52} y={-30 + k * 22} width={(k === 2 ? 50 : 92) * prog(f, vl + 10 + k * 5, 8)} height={10} rx={4} fill="#B9C3D6" />)}
                <g transform="translate(46 26)">
                  <circle r={13} fill={COL.yellow} stroke={NAVY} strokeWidth={3} />
                  <circle r={5} fill="#fff" stroke={NAVY} strokeWidth={2.5} />
                </g>
              </g>
            </Svg>
          )}
          <Chip f={f} a={ky + 10} x={880} y={460} en="Key" ru="папка" />
          <Chip f={f} a={sb + 6} x={1110} y={460} en="Subkey" ru="папка в папке" />
          <Chip f={f} a={vl + 6} x={1330} y={460} en="Value" ru="сама настройка" />
        </Grp>
        {/* the five hives */}
        {f >= hk && (
          <div style={{position: 'absolute', left: 1060 - 330, top: 346 - 80, width: 660, height: 160, transform: `scale(${pop(f, hk, 180, 12)})`, opacity: outF(f, hiveOut, 8), background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 16, boxSizing: 'border-box', padding: '10px 18px', fontFamily: FONT, boxShadow: '0 6px 0 rgba(33,41,63,0.10)'}}>
            <div style={{fontSize: 26, fontWeight: 800, color: NAVY, lineHeight: 1.2, whiteSpace: 'nowrap'}}>Five hives <span style={{fontSize: 21, fontWeight: 600, color: GR}}>· пять ящиков</span></div>
            {HIVES.map(([a, b], i) => (
              <div key={i} style={{fontSize: 26, fontWeight: 700, lineHeight: 1.24, whiteSpace: 'nowrap', fontFamily: 'Menlo, "DejaVu Sans Mono", monospace', color: NAVY}}>
                <span style={i === 1 ? {background: f >= hk + 8 ? '#FFE27A' : 'transparent', borderRadius: 6, padding: '0 4px', fontWeight: 800} : undefined}>{a}</span>
                {b && <span style={{color: GR}}> · </span>}{b}
              </div>
            ))}
          </div>
        )}
        {/* startup list of HKEY_LOCAL_MACHINE */}
        <Arrow f={f} at={hk + 14} x1={712} y1={DRW[2]} x2={784} y2={DRW[2]} width={7} head={16} color="#C79A1E" />
        {f >= hk + 18 && (
          <div style={{position: 'absolute', left: STC.x0, top: STC.y0, width: STC.x1 - STC.x0, height: cardH, transform: `scale(${pop(f, hk + 18, 180, 12)})`, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 18, boxSizing: 'border-box', fontFamily: FONT, boxShadow: '0 6px 0 rgba(33,41,63,0.10)'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 8, textAlign: 'center', whiteSpace: 'nowrap'}}>
              <span style={{fontSize: 26, fontWeight: 800, color: NAVY}}>Startup</span>
              <span style={{fontSize: 21, fontWeight: 600, color: GR}}> · автозапуск</span>
            </div>
            <div style={{position: 'absolute', left: 14, right: 14, top: 48, height: 3, background: '#E3E8F1'}} />
          </div>
        )}
        {f >= hk + 18 && (
          <Svg>
            {ST_ROWS.slice(0, 3).map((y, i) => {
              const a = hk + 24 + i * 5;
              if (f < a) return null;
              return (
                <g key={i} transform={`translate(0 ${(1 - prog(f, a, 8)) * 10})`} opacity={fadeIn(f, a, 6)}>
                  <rect x={810} y={y - 22} width={300} height={44} rx={10} fill={COL.yellow} opacity={0.6 * pulse(f, pwA + 4 + i * 8, 1, 14)} />
                  <rect x={868} y={y - 6} width={150} height={12} rx={5} fill="#D3DBE8" />
                  {!rowChecked(i) && <circle cx={1080} cy={y} r={12} fill={COL.green} stroke={NAVY} strokeWidth={3} />}
                </g>
              );
            })}
            {row4 && fall < 1 && (
              <g opacity={1 - fall}>
                {f < cut ? (
                  <g style={{filter: glowF(COL.red, blink)}}>
                    <rect x={810} y={ST_ROWS[3] - 22} width={300} height={44} rx={10} fill={blink ? '#FFC9C9' : '#FFE1E1'} stroke={COL.red} strokeWidth={3} />
                    <rect x={868} y={ST_ROWS[3] - 6} width={150} height={12} rx={5} fill="#F2A8A8" />
                    <circle cx={1080} cy={ST_ROWS[3]} r={12} fill={COL.red} stroke={NAVY} strokeWidth={3} />
                  </g>
                ) : (
                  [0, 1].map((k) => (
                    <g key={k} transform={`translate(${(k ? 1 : -1) * 30 * fall} ${110 * fall * fall}) rotate(${(k ? 1 : -1) * 18 * fall} ${k ? 1035 : 885} ${ST_ROWS[3]})`}>
                      <rect x={k ? 960 : 810} y={ST_ROWS[3] - 22} width={150} height={44} rx={10} fill="#FFE1E1" stroke={COL.red} strokeWidth={3} />
                    </g>
                  ))
                )}
              </g>
            )}
          </Svg>
        )}
        {f >= hk + 18 && ST_ROWS.slice(0, 3).map((y, i) => (f >= hk + 24 + i * 5 ? <Ic key={i} n={['update', 'shield', 'mail'][i]} x={838} y={y} s={40} sc={pop(f, hk + 24 + i * 5)} /> : null))}
        {row4 && f < cut + 2 && <Ic n="bug" x={838} y={ST_ROWS[3]} s={40} sc={pop(f, flick + 8)} />}
        {ST_ROWS.slice(0, 3).map((y, i) => (rowChecked(i) ? <Check key={i} f={f} at={mxA + 10 + (i + 1) * 12.8} x={1080} y={y} size={36} /> : null))}
        <StampX f={f} at={cut - 4} x={1080} y={ST_ROWS[3]} size={60} out={cut + 14} />
        {/* power icon: the startup list runs at every boot */}
        {f >= hk + 30 && f < ck + 10 && (
          <Svg op={fadeIn(f, hk + 30, 8) * outF(f, ck, 8)}>
            <g transform="translate(1180 560)" style={{filter: glowF(COL.yellow, Math.max(blink, blinkB))}}>
              <circle r={26} fill={blink || blinkB ? '#FFF2B8' : '#fff'} stroke={NAVY} strokeWidth={4} />
              <path d="M 0 -14 V 0 M -9 -8 A 13 13 0 1 0 9 -8" fill="none" stroke={NAVY} strokeWidth={4} strokeLinecap="round" />
            </g>
          </Svg>
        )}
        {/* the gremlin slips its own card into the list */}
        {f >= grIn && grGone < 1 && (() => {
          const t = grGone;
          const x = lerp(grX, 960, t), y = lerp(850, ST_ROWS[3] + 60, t);
          return <Im src={L('gremlin')} x={x} y={y + (t === 0 ? Math.abs(Math.sin((f - grIn) * 0.45)) * -6 : 0)} h={150} flip sc={(1 - t) * pop(f, grIn, 200, 12)} />;
        })()}
        {f >= flick && f < flick + 10 && (
          <Svg>{(() => { const [x, y] = arcPt((f - flick) / 9, MAXX - 40, 760, 960, ST_ROWS[3], 60); return <rect x={x - 22} y={y - 14} width={44} height={28} rx={5} fill="#FFE1E1" stroke={COL.red} strokeWidth={3} transform={`rotate(${(f - flick) * 30} ${x} ${y})`} />; })()}</Svg>
        )}
        {/* Max checks every startup entry */}
        {f >= mxA && <Im src={K('max')} x={MAXX} y={850} h={300} sc={pop(f, mxA, 180, 12)} />}
        {f >= mxA + 6 && lensT <= 1.15 && (() => {
          const [x, y] = polyPt(clamp01(lensT), lens);
          return <Ic n="search" x={x + 10} y={y + 10} s={100} op={lensT > 1 ? 1 - (lensT - 1) / 0.15 : 1} />;
        })()}
        {/* term cards */}
        <TC f={f} a={cb} out={hv} term="Registry" def="A hierarchical database of all information about hardware, applications, users and settings." ru="реестр: картотека всех настроек Windows" hl={['hierarchical database']} />
        <TC f={f} a={hv} out={hk} term="Hive → Key → Subkey" def="The top level is a hive, below it keys, then subkeys; values store the data." ru="ящик → папка → папка в папке → настройка" hl={['hive', 'values']} />
        <TC f={f} a={hk} out={ck} term="HKEY_LOCAL_MACHINE" def="System information, including the services that start with each boot." ru="данные системы и автозапуск" hl={['services that start with each boot']} />
        <TC f={f} a={ck} term="Startup check" def="Malware hides in startup keys. Every item must be known and safe." ru="каждая запись автозапуска должна быть знакома" hl={['hides in startup keys', 'known and safe']} />
      </>
    );
  },
  bot: (f) => {
    const cb = C('b08.cab'), al = C('b08.all'), hv = C('b09.hive'), ky = C('b09.key'), vl = C('b09.val'), hk = C('b10.hklm'), s2 = LS('s02'), ys = C('b11.yes'), ck = C('b11.check');
    return B({
      pose: ps(f, [[0, 'explain'], [cb, 'point'], [al, 'explain'], [hv, 'point'], [ky, 'point'], [vl, 'explain'], [hk, 'point'], [s2, 'idle'], [ys, 'think'], [ck + 30, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [ys, 'worried'], [ck + 30, 'proud']]),
      gaze: gz(f, [[0, [560, 600]], [al, [900, 520]], [hv, [560, 600]], [ky, [880, 600]], [vl, [1320, 600]], [hk, [600, 617]], [hk + 18, [960, 600]], [s2, STU_EYE()], [ys, [1180, 560]], [ck, [960, 620]]]),
    });
  },
  stu: (f) => {
    const hv = C('b09.hive'), vl = C('b09.val'), gs = C('s02.guess'), ys = C('b11.yes'), ck = C('b11.check');
    return S({
      pose: ps(f, [[0, 'idle'], [hv, 'think'], [vl, 'thumb'], [gs, 'hand'], [ys + 4, 'idle'], [ck + 50, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [hv, 'think'], [vl, 'happy'], [gs, 'surprised'], [ys, 'worried'], [ck + 50, 'happy']]),
      gaze: gz(f, [[0, [560, 600]], [vl, [1100, 600]], [gs, BOT_EYE()], [gs + 26, [1330, 760]], [ys, [960, 700]], [ck, [1000, 640]]]),
      jump: hop(f, gs, 14, 22),
    });
  },
};

/* =================================================================== 5 KEYS: master key (Administrator), office key (Standard user), visitor badge (Guest); a program gets its starter's rights */
const DX = [1005, 1220, 1435];
const DH = 196, DW = DH * (290 / 299);
const KH = (i: number): P2 => [DX[i] - 53, 795];
const ROWY = [355, 525, 715];
const CHX = 745;
const OLK = 480, GIFTX = 650, GRX = 845, MAXK = 680;
const OLHAND: P2 = [560, 690];
const OLCHIP: P2 = [525, 505];
/** one office door: frame, doorway with warm light, a leaf that swings toward the hinge; lock = padlock 0..1 */
function Door({x, f, open, lock = 0, shakeA = -99, plaque, plA}: {x: number; f: number; open: number; lock?: number; shakeA?: number; plaque: string; plA: number}) {
  const x0 = x - DW / 2, y0 = 850 - DH;
  const lx0 = x0 + 0.131 * DW, lx1 = x0 + 0.869 * DW, ly0 = y0 + 0.104 * DH, ly1 = y0 + 0.977 * DH;
  const sh = f >= shakeA && f < shakeA + 14 ? Math.sin((f - shakeA) * 2.4) * 5 * (1 - (f - shakeA) / 14) : 0;
  return (
    <>
      <Svg>
        <rect x={lx0} y={ly0} width={lx1 - lx0} height={ly1 - ly0} fill="#2E3350" />
        <rect x={lx0 + 8} y={ly0 + 8} width={lx1 - lx0 - 16} height={ly1 - ly0 - 8} fill="#FFD77A" opacity={0.55 * open} />
      </Svg>
      <Img src={staticFile(L('door_frame') + '.png')} style={{position: 'absolute', left: x0, top: y0, width: DW, height: DH}} />
      <Img src={staticFile(L('door_leaf') + '.png')} style={{position: 'absolute', left: lx0 + sh, top: ly0, width: lx1 - lx0, height: ly1 - ly0, transformOrigin: '100% 50%', transform: `perspective(700px) rotateY(${-68 * open}deg)`, filter: open > 0.05 ? `brightness(${1 - 0.25 * open})` : undefined}} />
      {lock > 0.01 && <Ic n="lock" x={x + 4 + sh} y={760} s={62} sc={lock} />}
      {f >= plA && (
        <Svg>
          <g transform={`translate(${x} 606) scale(${pop(f, plA)})`}>
            <circle r={27} fill="#fff" stroke={NAVY} strokeWidth={4} />
          </g>
        </Svg>
      )}
      {f >= plA && <Ic n={plaque} x={x} y={606} s={36} sc={pop(f, plA)} />}
    </>
  );
}
/** key lying (pointing right); mk = master key, else office key; w = long side */
const KeyPic: React.FC<{mk?: boolean; x: number; y: number; w: number; rot?: number; op?: number; filter?: string; sc?: number}> = ({mk, x, y, w, rot = 0, op = 1, filter, sc = 1}) => (
  <Im src={L(mk ? 'master_key' : 'office_key')} x={x} y={y} h={w} mid rot={-90 + rot} op={op} filter={filter} sc={sc} />
);
const keys: SceneDef = {
  id: 'keys',
  tint: ['#FFF8E3', '#F5E4B0'],
  Stage: ({f}) => {
    const rg = C('b12.ring'), all = C('b12.all'), sd = C('b12.std'), gu = C('b12.guest'), ol = C('b13.olga'), tj = C('b13.troj'), cp = C('b13.copy');
    const sm = C('s03.sum'), ys = C('b14.yes'), fx = C('b14.fix');
    const legOut = prog(f, ol, 10);
    // flights from the legend to door 1, then hops along the doors
    const fl1 = all + 4, fl2 = sd + 10, fl3 = gu + 10;
    const pathTo = (row: number): P2[] => row === 0 ? [[500, 355], [500, 440], [905, 440], [917, 795]] : row === 1 ? [[500, 525], [500, 605], [905, 605], [917, 795]] : [[500, 715], [500, 818], [880, 818], [917, 800]];
    const flight = (a: number, row: number, hops: number): {p: P2; rot: number; op: number} | null => {
      const T1 = 12, H = 7;
      const t = f - a;
      if (t < 0) return null;
      const pts = pathTo(row);
      if (t < T1) {
        const u = t / T1;
        const seg = Math.min(2, Math.floor(u * 3));
        return {p: polyPt(u, pts), rot: seg === 1 ? 0 : 90 * (seg === 2 ? 1 - clamp01((u * 3 - 2) * 2) : 1), op: 1};
      }
      let tt = t - T1;
      for (let k = 0; k < hops; k++) {
        if (tt < 5) return {p: [KH(k)[0] - 35, KH(k)[1]], rot: 0, op: 1};
        tt -= 5;
        if (k < hops - 1) {
          if (tt < H) return {p: arcPt(tt / H, KH(k)[0] - 35, KH(k)[1], KH(k + 1)[0] - 35, KH(k + 1)[1], 46), rot: 0, op: 1};
          tt -= H;
        }
      }
      const back = tt / 8;
      if (back > 1) return null;
      return {p: [KH(hops - 1)[0] - 35, KH(hops - 1)[1] - 20 * back], rot: 0, op: 1 - back};
    };
    const arriveAt = (a: number, k: number) => a + 12 + k * 12;
    // door states
    const openTo = (i: number): number => {
      let o = 0;
      if (f >= arriveAt(fl1, i) + 2 && f < sd) o = prog(f, arriveAt(fl1, i) + 2, 8);
      if (f >= sd && f < sd + 8 && f >= arriveAt(fl1, i)) o = 1 - prog(f, sd, 6);
      if (i === 0 && f >= arriveAt(fl2, 0) + 2 && f < gu) o = prog(f, arriveAt(fl2, 0) + 2, 8) * (1 - prog(f, gu - 6, 6));
      if (f >= grRun(i) && f < ys + 2) o = prog(f, grRun(i), 8) * (1 - prog(f, ys, 8));
      if (i === 0 && f >= gr2Run(0) && f < fx + 120) o = prog(f, gr2Run(0), 8);
      return o;
    };
    const gr0 = cp + 26;
    const grRun = (i: number) => gr0 + 10 + i * 12;
    const grBack = grRun(2) + 12;
    const gr2 = fx + 46;
    const gr2Run = (i: number) => gr2 + 10 + i * 12;
    const lockOf = (i: number): number => {
      if (i === 0) return 0;
      if (f >= arriveAt(fl2, i) && f < gu) return pop(f, arriveAt(fl2, i), 240, 12) * outF(f, gu - 8, 8);
      if (i >= 1 && f >= gr2Run(i)) return pop(f, gr2Run(i), 240, 12);
      return 0;
    };
    const lockGuest = f >= arriveAt(fl3, 0) && f < ol ? pop(f, arriveAt(fl3, 0), 240, 12) * outF(f, ol - 8, 8) : 0;
    const shakeOf = (i: number) => (i === 0 ? (f >= arriveAt(fl3, 0) && f < ol ? arriveAt(fl3, 0) : -99) : f >= gr2Run(i) ? gr2Run(i) : f >= arriveAt(fl2, i) && f < gu ? arriveAt(fl2, i) : -99);
    // gremlin path
    const jump = prog(f, cp, 14);
    let grx = lerp(GIFTX, GRX, jump), gry = 850 - 110 * Math.sin(Math.PI * jump);
    const runX = (a: number, b: number, t: number) => lerp(a, b, clamp01(t));
    if (f >= gr0 && f < grBack + 16) {
      if (f < grRun(0)) grx = runX(GRX, DX[0] - 60, (f - gr0) / 10);
      else if (f < grRun(1)) grx = runX(DX[0] - 60, DX[1] - 60, (f - grRun(0) - 2) / 10);
      else if (f < grRun(2)) grx = runX(DX[1] - 60, DX[2] - 60, (f - grRun(1) - 2) / 10);
      else grx = runX(DX[2] - 60, GRX, (f - grBack) / 16);
      gry = 850 - Math.abs(Math.sin((f - gr0) * 0.5)) * 8;
    }
    if (f >= gr2 && f < gr2Run(2) + 30) {
      if (f < gr2Run(0)) grx = runX(GRX, DX[0] - 60, (f - gr2) / 10);
      else if (f < gr2Run(1)) grx = runX(DX[0] - 60, DX[1] - 60, (f - gr2Run(0) - 2) / 10);
      else if (f < gr2Run(2)) grx = runX(DX[1] - 60, DX[2] - 60, (f - gr2Run(1) - 2) / 10);
      else grx = runX(DX[2] - 60, GRX, (f - gr2Run(2) - 12) / 16);
      gry = 850 - Math.abs(Math.sin((f - gr2) * 0.5)) * 8;
    }
    const grFlip = (f >= grBack && f < grBack + 16) || (f >= gr2Run(2) + 12 && f < gr2Run(2) + 28);
    const grSilver = f >= fx + 30;
    const keyCopyT = prog(f, cp + 14, 12);
    const sameG = f >= sm ? 0.6 + 0.4 * Math.sin((f - sm) * 0.25) : 0;
    const olKeyT = prog(f, ol, 14);
    const toBox = prog(f, fx + 10, 12), toOl = prog(f, fx + 22, 12);
    const flights = [flight(fl1, 0, 3), f < gu ? flight(fl2, 1, 3) : null, f < ol ? flight(fl3, 2, 1) : null];
    return (
      <>
        {/* doors with plaques: own office, system, all files */}
        {DX.map((x, i) => {
          const a = rg + i * 6;
          if (f < a) return null;
          const up = soft(f, a);
          return (
            <div key={i} style={{position: 'absolute', left: 0, top: (1 - up) * 70, width: 1920, height: 1080, opacity: clamp01(up * 1.5)}}>
              <Door x={x} f={f} open={openTo(i)} lock={Math.max(lockOf(i), i === 0 ? lockGuest : 0)} shakeA={shakeOf(i)} plaque={['user', 'server', 'db'][i]} plA={a + 6} />
            </div>
          );
        })}
        {/* admin password prompt when the office key bounces off the system door */}
        {f >= arriveAt(fl2, 1) + 2 && f < gu && (
          <div style={{position: 'absolute', left: DX[1] - 125, top: 452, width: 250, transform: `scale(${pop(f, arriveAt(fl2, 1) + 2, 200, 12)})`, opacity: outF(f, gu - 8, 8), background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 14, overflow: 'hidden', fontFamily: FONT, textAlign: 'center', boxShadow: '0 6px 0 rgba(33,41,63,0.10)'}}>
            <div style={{height: 14, background: COL.blue, borderBottom: `3px solid ${NAVY}`}} />
            <div style={{fontSize: 26, fontWeight: 800, color: NAVY, padding: '4px 10px 0', whiteSpace: 'nowrap'}}>Admin password?</div>
            <div style={{margin: '4px auto 8px', width: 150, height: 26, border: `3px solid ${NAVY}`, borderRadius: 7, fontSize: 20, lineHeight: '22px', color: NAVY, letterSpacing: 3}}>••••</div>
          </div>
        )}
        {/* legend: three ways in */}
        <Grp op={1 - legOut}>
          {f >= sd && <KeyPic x={500} y={ROWY[1] + osc(f, 2, 2)} w={150} sc={pop(f, sd)} />}
          {f >= gu && <Im src={L('visitor_badge')} x={500} y={ROWY[2]} h={150} mid sc={pop(f, gu)} rot={Math.sin((f - gu) * 0.18) * 7 * Math.exp(-(f - gu) / 50)} org="50% 0%" />}
          <Chip f={f} a={sd + 4} x={CHX} y={ROWY[1]} en="Standard user" ru="свой кабинет" />
          <Chip f={f} a={gu + 4} x={CHX} y={ROWY[2]} en="Guest" ru="пропуск без пароля" />
        </Grp>
        {/* the master key: legend row 1, then Olga's key */}
        {f >= rg + 8 && (() => {
          const t = olKeyT;
          const gone = toBox;
          if (gone >= 1) return null;
          const x = lerp(500, OLHAND[0], t), y = lerp(ROWY[0], OLHAND[1], t) - 60 * Math.sin(Math.PI * t);
          const [bx, by] = [lerp(x, MAXK - 54, gone), lerp(y, 792, gone) - 50 * Math.sin(Math.PI * gone)];
          return <KeyPic mk x={bx} y={by + (t === 0 ? osc(f, 2, 2) : 0)} w={lerp(190, 74, t)} sc={pop(f, rg + 8, 200, 12) * (1 - 0.7 * gone)} filter={glowF(COL.yellow, Math.max(f < rg + 30 ? pulse(f, rg + 10, 1, 20) : 0, sameG))} />;
        })()}
        {f >= fx + 22 && <KeyPic x={lerp(MAXK - 20, OLHAND[0], toOl)} y={lerp(700, OLHAND[1], toOl) - 50 * Math.sin(Math.PI * toOl)} w={64} />}
        <Chip f={f} a={rg + 10} out={ol} x={CHX} y={ROWY[0]} en="Administrator" ru="ключ от всех дверей" />
        <Chip f={f} a={ol + 16} out={fx + 18} x={OLCHIP[0]} y={OLCHIP[1]} en="Administrator" ru="ключ от всех дверей" />
        <Chip f={f} a={fx + 20} x={OLCHIP[0]} y={OLCHIP[1]} en="Standard user" ru="свой кабинет" g={pulse(f, fx + 26, 1, 16)} />
        {/* flying copies */}
        {flights.map((q, i) => {
          if (!q) return null;
          const [x, y] = q.p;
          if (i === 2) return <Im key={i} src={L('visitor_badge')} x={x} y={y} h={76} mid op={q.op} />;
          return <KeyPic key={i} mk={i === 0} x={x} y={y} w={i === 0 ? 90 : 70} rot={q.rot} op={q.op} />;
        })}
        {/* part 2: Olga, the Trojan gift, the gremlin, Max */}
        {f >= ol && <Im src={K('olga')} x={OLK} y={850} h={290} op={fadeIn(f, ol, 10)} rot={f >= tj && f < cp + 20 ? 6 * prog(f, tj, 8) * (1 - prog(f, cp + 8, 10)) : 0} />}
        {f >= tj && <Im src={'lp01/gift_open'} x={GIFTX} y={850} h={150} sc={pop(f, tj, 200, 12)} op={outF(f, fx, 10)} />}
        <Burst f={f} at={tj + 4} x={GIFTX} y={720} r={70} color={COL.purple} n={9} />
        {f >= cp && (
          <Im src={L('gremlin')} x={grx} y={gry} h={120} flip={grFlip} sc={pop(f, cp, 220, 12)} />
        )}
        {f >= cp + 14 && (() => {
          const k = keyCopyT;
          const [x, y] = k < 1 ? arcPt(k, OLHAND[0], OLHAND[1], GRX + 30, 806, 80) : [grx + 30, gry - 44];
          return (
            <>
              <KeyPic mk x={x} y={y} w={64} op={grSilver ? 1 - prog(f, fx + 30, 10) : 1} filter={glowF(COL.yellow, sameG)} />
              {grSilver && <KeyPic x={x} y={y} w={56} op={prog(f, fx + 30, 10)} />}
            </>
          );
        })()}
        <Chip f={f} a={sm + 2} out={fx} x={790} y={600} en="Same rights" ru="те же права" g={pulse(f, ys, 1, 16)} />
        {f >= fx + 2 && <Im src={K('max')} x={MAXK} y={850} h={270} sc={pop(f, fx + 2, 190, 12)} />}
        {/* term cards */}
        <TC f={f} a={rg} out={sd} term="Administrator" def="Full rights to the whole computer." ru="ключ от всех дверей" hl={['Full rights']} />
        <TC f={f} a={sd} out={gu} term="Standard user" def="Everyday work without admin rights; admin tasks ask for a password." ru="работать можно, менять систему — нельзя" hl={['without admin rights', 'ask for a password']} />
        <TC f={f} a={gu} out={ol} term="Guest" def="No password, very limited rights. Do not enable it." ru="пропуск гостя без пароля" hl={['No password', 'not enable']} />
        <TC f={f} a={ol} out={fx} term="Rights are inherited" def="A program run as Administrator gets administrative privileges — malware too." ru="программа получает права того, кто её запустил" hl={['gets administrative privileges']} />
        <TC f={f} a={fx} term="Log on as a standard user" def="Admin rights give malware access to all files." ru="Ольга теперь Standard user" hl={['access to all files']} />
      </>
    );
  },
  bot: (f) => {
    const rg = C('b12.ring'), all = C('b12.all'), sd = C('b12.std'), gu = C('b12.guest'), ol = C('b13.olga'), cp = C('b13.copy'), s3 = LS('s03'), ys = C('b14.yes'), fx = C('b14.fix');
    const ks = scene('keys');
    const back = 28 * prog(f, ks.startF + 6, 12) * (1 - prog(f, ks.endF - 22, 12));
    return B({
      x: BOT_X - back,
      pose: ps(f, [[0, 'explain'], [rg + 6, 'point'], [all + 10, 'idle'], [sd, 'point'], [gu, 'explain'], [ol, 'point'], [cp, 'think'], [s3, 'idle'], [ys, 'cheer'], [fx + 4, 'point']]),
      emo: em(f, [[0, 'neutral'], [all + 10, 'surprised'], [sd, 'neutral'], [cp, 'worried'], [ys, 'happy'], [fx + 4, 'proud']]),
      gaze: gz(f, [[0, [500, 355]], [all + 6, [1220, 740]], [sd, [500, 525]], [gu, [500, 715]], [ol, [480, 700]], [cp, [1000, 760]], [s3, STU_EYE()], [ys, [1220, 740]], [fx + 4, [680, 700]]]),
    });
  },
  stu: (f) => {
    const all = C('b12.all'), gu = C('b12.guest'), cp = C('b13.copy'), sm = C('s03.sum'), fx = C('b14.fix');
    return S({
      pose: ps(f, [[0, 'idle'], [gu, 'think'], [cp + 30, 'panic'], [sm, 'hand'], [fx + 40, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [all + 10, 'surprised'], [gu, 'think'], [cp + 30, 'worried'], [sm, 'think'], [fx + 40, 'happy']]),
      gaze: gz(f, [[0, [1220, 740]], [gu, [500, 715]], [cp, [1000, 780]], [sm, BOT_EYE()], [fx, [680, 700]], [fx + 46, [1220, 760]]]),
      jump: hop(f, cp + 30, 14, 30),
    });
  },
};

/* =================================================================== 6 LEAST: only the keys you need (least privilege); rights given to a group; Guest stays off */
const OLL = 600, BUNCH: P2 = [725, 725];
const KB: P2 = [1300, 545], KBH = 400;
const HOOKS: P2[] = [[1275, 497], [1336, 497], [1398, 497], [1275, 581]];
const KTINT = ['sepia(1) saturate(6) hue-rotate(-38deg)', 'sepia(1) saturate(5) hue-rotate(175deg)', 'sepia(1) saturate(5) hue-rotate(55deg)', 'sepia(1) saturate(5) hue-rotate(225deg)'];
const GOLD = 'sepia(1) saturate(4) hue-rotate(5deg) brightness(1.08)';
const GB = {x: 930, y: 560, w: 420, h: 280};
const AV1: P2 = [830, 545], AV2: P2 = [1030, 545];
const GHOOK: P2[] = [[890, 612], [970, 612]];
const NWX = 1300;
/** simple face avatar in a circle; glasses for Olga */
const Avatar: React.FC<{x: number; y: number; r?: number; olga?: boolean; sc?: number}> = ({x, y, r = 35, olga, sc = 1}) =>
  sc <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <circle r={r} fill={olga ? '#DDF2D6' : '#DCE9FF'} stroke={NAVY} strokeWidth={4} />
      <circle cy={4} r={r * 0.52} fill="#F6CFA8" stroke={NAVY} strokeWidth={3} />
      <path d={olga ? `M ${-r * 0.56} ${-2} Q ${-r * 0.5} ${-r * 0.62} 0 ${-r * 0.6} Q ${r * 0.5} ${-r * 0.62} ${r * 0.56} ${-2} Q ${r * 0.3} ${-r * 0.34} 0 ${-r * 0.36} Q ${-r * 0.3} ${-r * 0.34} ${-r * 0.56} ${-2} Z` : `M ${-r * 0.52} ${-4} Q ${-r * 0.45} ${-r * 0.62} 0 ${-r * 0.58} Q ${r * 0.48} ${-r * 0.6} ${r * 0.52} ${-6} Q ${r * 0.2} ${-r * 0.36} ${-r * 0.52} ${-4} Z`} fill={olga ? '#8A5A3B' : '#6B4A2E'} stroke={NAVY} strokeWidth={2.5} />
      {olga ? (
        <g fill="none" stroke={NAVY} strokeWidth={2.5}>
          <circle cx={-r * 0.2} cy={4} r={r * 0.15} />
          <circle cx={r * 0.2} cy={4} r={r * 0.15} />
        </g>
      ) : (
        <g fill={NAVY}><circle cx={-r * 0.18} cy={4} r={2.6} /><circle cx={r * 0.18} cy={4} r={2.6} /></g>
      )}
      <path d={`M ${-r * 0.14} ${r * 0.24} Q 0 ${r * 0.34} ${r * 0.14} ${r * 0.24}`} fill="none" stroke={NAVY} strokeWidth={2.5} strokeLinecap="round" />
    </g>
  );
const least: SceneDef = {
  id: 'least',
  tint: ['#EDF7EC', '#D2EAD0'],
  Stage: ({f}) => {
    const ru = C('b15.rule'), mn = C('b15.min'), gr = C('b16.group'), ac = C('b16.acc'), ng = C('b16.noguest');
    const keyA = (i: number) => mn + 4 + i * 5;
    const light = prog(f, keyA(3) + 12, 8);
    const bent = 7 * (1 - prog(f, keyA(3) + 10, 10));
    const mv = prog(f, gr, 12);
    const olH = lerp(310, 220, mv), olX = lerp(OLL, 520, mv);
    const ringP: P2 = [lerp(705, 588, mv), lerp(672, 735, mv)];
    const boxA = gr + 14;
    const toBox = (i: number) => prog(f, boxA + 10 + i * 5, 14);
    const ringGone = prog(f, boxA + 26, 8);
    const walk = prog(f, ac, 14);
    const nwX = lerp(1390, NWX, walk);
    const avT = prog(f, ac + 14, 16);
    const keysToNw = (i: number) => prog(f, ac + 34 + i * 5, 14);
    const swing = (a: number) => (f >= a ? Math.sin((f - a) * 0.5) * 16 * Math.exp(-(f - a) / 14) : 0);
    return (
      <>
        {/* ---------- part 1: Olga bent under six keys; four go back to the cabinet */}
        <Grp op={1 - prog(f, gr, 10)}>
          {f >= ru + 4 && <Im src={L('key_board')} x={KB[0]} y={KB[1]} h={KBH} mid sc={pop(f, ru + 4, 170, 12)} />}
          {HOOKS.map(([hx, hy], i) => {
            if (f < keyA(i)) return null;
            const t = prog(f, keyA(i), 14);
            const [x, y] = arcPt(t, BUNCH[0] + 30, BUNCH[1] - 20, hx, hy + 24, 120);
            return <Im key={i} src={L('office_key')} x={x} y={y} h={48} mid rot={t < 1 ? (1 - t) * 160 : swing(keyA(i) + 14)} org="50% 0%" filter={KTINT[i]} />;
          })}
          <BigText f={f} at={ru + 10} out={mn + 30} x={770} y={572} text="6" size={90} color={COL.coral} />
          <BigText f={f} at={mn + 30} x={770} y={572} text="2" size={90} color={COL.green} />
        </Grp>
        {/* ---------- part 2: the group "Accounting" */}
        {f >= boxA && (
          <div style={{position: 'absolute', left: GB.x - GB.w / 2, top: GB.y - GB.h / 2, width: GB.w, height: GB.h, transform: `scale(${pop(f, boxA, 180, 12)})`, background: '#fff', border: `5px solid ${NAVY}`, borderRadius: 22, boxSizing: 'border-box', boxShadow: '0 8px 0 rgba(33,41,63,0.10)', fontFamily: FONT, textAlign: 'center'}}>
            <div style={{marginTop: 10, whiteSpace: 'nowrap'}}>
              <span style={{fontSize: 27, fontWeight: 800, color: NAVY}}>Accounting</span>
              <span style={{fontSize: 21, fontWeight: 600, color: GR}}> · Бухгалтерия</span>
            </div>
          </div>
        )}
        {f >= boxA && (
          <Svg>
            <g transform={`translate(${GB.x} ${GB.y}) scale(${pop(f, boxA, 180, 12)}) translate(${-GB.x} ${-GB.y})`}>
              <Avatar x={AV1[0]} y={AV1[1]} olga />
              {avT < 1 && <circle cx={AV2[0]} cy={AV2[1]} r={35} fill="#F5F7FB" stroke="#9AA6C2" strokeWidth={4} strokeDasharray="9 8" />}
              {GHOOK.map(([x, y], i) => <path key={i} d={`M ${x} ${y - 14} V ${y - 2} Q ${x} ${y + 8} ${x + 9} ${y + 4}`} fill="none" stroke="#C79A1E" strokeWidth={6} strokeLinecap="round" />)}
            </g>
            {f >= boxA + 14 && f < boxA + 44 && <path d={qPathD(OLH(520), AV1)} fill="none" stroke={COL.blue} strokeWidth={5} strokeDasharray="12 10" strokeDashoffset={-f * 2} opacity={1 - prog(f, boxA + 34, 10)} />}
          </Svg>
        )}
        {/* Olga (bent, then straight; later smaller at the left) */}
        {f >= ru && <Im src={K('olga')} x={olX} y={850 + 8 * bent / 7 + hop(f, keyA(3) + 10, 14, 15)} h={olH} rot={bent} op={fadeIn(f, ru, 8)} />}
        {f >= ru && light < 1 && (
          <Im src={PO('l12_1')} x={BUNCH[0]} y={BUNCH[1]} h={150} mid op={(1 - light) * fadeIn(f, ru, 8)} rot={Math.sin((f - ru) * 0.12) * 6} org="45% 12%" />
        )}
        {light > 0 && ringGone < 1 && (
          <>
            <Svg op={light * (1 - ringGone)}><circle cx={ringP[0]} cy={ringP[1]} r={22} fill="none" stroke="#9AA6C2" strokeWidth={7} /><circle cx={ringP[0]} cy={ringP[1]} r={22} fill="none" stroke={NAVY} strokeWidth={2} /></Svg>
            {[0, 1].map((i) => {
              const t = toBox(i);
              const [x, y] = t > 0 ? arcPt(t, ringP[0] + (i ? 14 : -14), ringP[1] + 38, GHOOK[i][0], GHOOK[i][1] + 28, 110) : [ringP[0] + (i ? 14 : -14), ringP[1] + 38];
              return <Im key={i} src={L('office_key')} x={x} y={y} h={64} mid rot={t > 0 ? 0 : (i ? -12 : 12) + Math.sin(f * 0.1 + i) * 3} org="50% 0%" op={light} filter={i ? undefined : GOLD} />;
            })}
          </>
        )}
        {ringGone >= 1 && GHOOK.map(([x, y], i) => <Im key={i} src={L('office_key')} x={x} y={y + 28} h={64} mid rot={swing(boxA + 24 + i * 5)} org="50% 0%" filter={i ? undefined : GOLD} />)}
        {/* the new accountant joins the group */}
        {f >= ac && <Im src={L('new_worker')} x={nwX} y={850 - Math.abs(Math.sin((f - ac) * 0.45)) * (walk < 1 ? 8 : 0)} h={250} op={fadeIn(f, ac, 8)} />}
        {f >= ac + 14 && (
          <Svg>
            {(() => {
              const [x, y] = arcPt(avT, NWX - 12, 630, AV2[0], AV2[1], 90);
              return <Avatar x={x} y={y} sc={lerp(0.6, 1, avT)} />;
            })()}
          </Svg>
        )}
        <Check f={f} at={ac + 32} x={1100} y={510} size={40} />
        {f >= ac + 34 && GHOOK.map(([gx, gy], i) => {
          const t = keysToNw(i);
          if (t <= 0) return null;
          const [x, y] = arcPt(t, gx, gy + 28, NWX - 52 + i * 18, 742, 70);
          return <Im key={i} src={L('office_key')} x={x} y={y} h={52} mid op={clamp01(t * 4)} filter={i ? undefined : GOLD} rot={t * (i ? 20 : -20)} />;
        })}
        {/* Guest stays off; lusrmgr.msc */}
        {f >= ng && <Im src={L('visitor_badge')} x={1430} y={400} h={150} mid sc={pop(f, ng, 190, 12)} />}
        <NoSign f={f} at={ng + 8} x={1430} y={412} size={130} />
        {f >= ng + 14 && (
          <div style={{position: 'absolute', left: 545 - 150, top: 360 - 48, width: 300, height: 96, transform: `scale(${pop(f, ng + 14, 180, 12)})`, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 14, overflow: 'hidden', boxSizing: 'border-box', fontFamily: FONT, textAlign: 'center', boxShadow: '0 6px 0 rgba(33,41,63,0.10)'}}>
            <div style={{height: 42, background: '#2C3550', color: '#fff', fontSize: 26, fontWeight: 800, lineHeight: '40px', fontFamily: 'Menlo, "DejaVu Sans Mono", monospace'}}>lusrmgr.msc</div>
            <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: '44px', whiteSpace: 'nowrap'}}>пользователи и группы</div>
          </div>
        )}
        <TC f={f} a={ru} out={gr} term="Principle of least privilege" def="Users get the minimum access required to do their work." ru="каждому — только нужные для работы права" hl={['minimum access']} />
        <TC f={f} a={gr} out={ng} term="Groups" def="A group has permissions; a user placed into it gets them." ru="права дают группе, а не каждому отдельно" hl={['a user placed into it gets them']} />
        <TC f={f} a={ng} term="lusrmgr.msc" def="Local users and groups. Keep Guest disabled." ru="пользователи и группы; Guest — выключен" hl={['Local users and groups', 'Guest']} />
      </>
    );
  },
  bot: (f) => {
    const ru = C('b15.rule'), mn = C('b15.min'), gr = C('b16.group'), ac = C('b16.acc'), ng = C('b16.noguest');
    return B({
      pose: ps(f, [[0, 'explain'], [mn, 'point'], [mn + 30, 'cheer'], [gr, 'point'], [ac, 'idle'], [ng, 'point']]),
      emo: em(f, [[0, 'neutral'], [mn + 30, 'happy'], [gr, 'neutral'], [ac, 'happy'], [ng, 'neutral']]),
      gaze: gz(f, [[0, [600, 650]], [ru + 4, [1300, 545]], [mn, [1000, 560]], [gr, [930, 560]], [ac, [1300, 700]], [ng, [1430, 400]]]),
    });
  },
  stu: (f) => {
    const mn = C('b15.min'), gr = C('b16.group'), ac = C('b16.acc'), ng = C('b16.noguest');
    return S({
      pose: ps(f, [[0, 'think'], [mn + 26, 'thumb'], [gr, 'idle'], [ng + 10, 'thumb']]),
      emo: em(f, [[0, 'think'], [mn + 26, 'happy'], [gr, 'neutral'], [ac, 'surprised'], [ng + 10, 'happy']]),
      gaze: gz(f, [[0, [650, 700]], [mn, [1300, 520]], [gr, [930, 560]], [ac, [1300, 700]], [ng, [1430, 420]]]),
      jump: hop(f, mn + 26, 14, 24),
    });
  },
};
/** Olga's hand when she is small at the left (part 2 of `least`) */
const OLH = (x: number): P2 => [x + 40, 700];
/** dashed curve path from a to b */
const qPathD = (a: P2, b: P2) => `M ${a[0]} ${a[1]} Q ${(a[0] + b[0]) / 2} ${Math.min(a[1], b[1]) - 60} ${b[0]} ${b[1]}`;

/* =================================================================== 7 PORTS: one address, many numbered doors; malware opens its own door; netstat = intercom panel */
const HB = {x: 720, h: 480}, HB2 = {x: 590, h: 400};
const HW = 426 / 434;
const DOORS_R: [number, number, number, number][] = [[0.265, 0.438, 0.70, 0.93], [0.499, 0.672, 0.70, 0.93], [0.418, 0.60, 0.29, 0.47]];
const PLATES_R: P2[] = [[0.347, 0.65], [0.587, 0.65], [0.5, 0.235]];
const PNUM = ['135', '3389', '445'];
const RES = ['mail', 'update', 'doc'];
const CLOUD: P2 = [1390, 420];
const DD = {x: 1050, h: 170}, DD2 = {x: 860, h: 130};
const HACK = 1430;
const ICM: P2 = [1125, 560], ICH = 520;
const ICW = ICH * (283 / 429);
const IC_ROWS = [0.418, 0.555, 0.694, 0.826].map((r) => ICM[1] - ICH / 2 + r * ICH);
const IC_SLOT_X = ICM[0] - ICW / 2 + 0.615 * ICW;
const IC_BTN_X = ICM[0] - ICW / 2 + 0.22 * ICW;
const NAMES: [string, string, boolean][] = [['135', 'svchost.exe', false], ['445', 'System', false], ['3389', 'svchost.exe', false], ['4444', '???', true]];
/** envelope with a big door number on it */
const Env: React.FC<{x: number; y: number; n: string; bad?: boolean; rot?: number; sc?: number}> = ({x, y, n, bad, rot = 0, sc = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
    <rect x={-46} y={-30} width={92} height={60} rx={7} fill={bad ? '#FFD0CC' : '#FFF3C4'} stroke={bad ? COL.red : NAVY} strokeWidth={4} />
    <path d="M -44 -27 L 0 4 L 44 -27" fill="none" stroke={bad ? COL.red : NAVY} strokeWidth={3} strokeLinejoin="round" />
    <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill={bad ? COL.red : NAVY}>{n}</text>
  </g>
);
const ports: SceneDef = {
  id: 'ports',
  tint: ['#EEF2F8', '#D3DEEC'],
  Stage: ({f}) => {
    const hs = C('b17.house'), ad = C('b17.addr'), mny = C('b17.many'), fl = C('b17.flat'), pt = C('b17.port'), bd = C('b18.bad'), cm = C('b18.cmd');
    const ak = C('s04.ask'), ns = C('b19.ns'), pn = C('b19.panel'), sg = C('b19.strange');
    const lay = prog(f, ns + 4, 16);
    const hx = lerp(HB.x, HB2.x, lay), hh = lerp(HB.h, HB2.h, lay), hw = hh * HW;
    const hp = (rx: number, ry: number): P2 => [hx - hw / 2 + rx * hw, 850 - hh + ry * hh];
    const up = f < hs ? 0 : soft(f, hs);
    const ddx = lerp(DD.x, DD2.x, lay), ddh = lerp(DD.h, DD2.h, lay);
    const p1Out = 1 - prog(f, ns, 10);
    const envA = (i: number) => pt + 8 + i * 14;
    const hide = f >= sg + 6 ? 1 - 0.4 * prog(f, sg + 6, 10) : 1;
    const typed = 'C:\\> netstat';
    const nT = f < ns + 14 ? 0 : Math.min(typed.length, Math.floor((f - ns - 14) / 2));
    return (
      <>
        {/* the house: one address, three numbered doors */}
        {f >= hs && (
          <div style={{position: 'absolute', left: 0, top: (1 - up) * 90, width: 1920, height: 1080, opacity: clamp01(up * 1.6)}}>
            <Im src={L('apartment_block')} x={hx} y={850} h={hh} />
            <Svg>
              {[[0.19, 0.29], [0.70, 0.82]].map(([a, b], i) => {
                const on = f >= hs + 12 + i * 6;
                const [x0, y0] = hp(a, 0.30), [x1, y1] = hp(b, 0.42);
                return on ? <rect key={i} x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={4} fill="#FFE27A" opacity={0.55 * fadeIn(f, hs + 12 + i * 6, 6)} /> : null;
              })}
              {f >= ad && (() => { const [x, y] = hp(0.135, 0.755); const g = pulse(f, ad, 2, 14); return g > 0.02 ? <circle cx={x} cy={y} r={46} fill={COL.yellow} opacity={0.45 * g} /> : null; })()}
              {DOORS_R.map(([a, b, c, d], i) => {
                const fa = mny + i * 5;
                const g = f >= fa && f < fa + 12 ? Math.sin(((f - fa) / 12) * Math.PI) : 0;
                const [x0, y0] = hp(a, c), [x1, y1] = hp(b, d);
                const ra = fl + i * 5;
                const openD = f >= ra ? prog(f, ra, 6) : 0;
                return (
                  <g key={i}>
                    {g > 0.02 && <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={6} fill="#fff" opacity={0.6 * g} />}
                    {openD > 0 && <rect x={x0 + 5} y={y0 + 5} width={(x1 - x0 - 10) * openD} height={y1 - y0 - 8} rx={4} fill="#2E3350" stroke={NAVY} strokeWidth={3} />}
                    {openD > 0 && <rect x={x0 + 10} y={y0 + 10} width={(x1 - x0 - 20) * openD} height={y1 - y0 - 18} rx={3} fill="#FFD77A" opacity={0.5} />}
                  </g>
                );
              })}
              {PLATES_R.map(([rx, ry], i) => {
                const fa = mny + i * 5 + 2;
                if (f < fa) return null;
                const [x, y] = hp(rx, ry);
                const n = Math.min(PNUM[i].length, Math.floor((f - fa) / 2) + 1);
                return (
                  <g key={i}>
                    <rect x={x - 36} y={y - 17} width={72} height={34} rx={8} fill="#fff" stroke={NAVY} strokeWidth={3.5} />
                    <text x={x} y={y + 10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill={NAVY}>{PNUM[i].slice(0, n)}</text>
                  </g>
                );
              })}
            </Svg>
            {DOORS_R.map(([a, b, c, d], i) => {
              const ra = fl + i * 5;
              if (f < ra + 3) return null;
              const [x, y] = hp((a + b) / 2, (c + d) / 2 + (i === 2 ? 0.02 : 0.03));
              const take = i === 2 ? hop(f, envA(0) + 14, 10, 10) + hop(f, envA(1) + 14, 10, 10) : 0;
              return <Ic key={i} n={RES[i]} x={x} y={y + osc(f, 1.2, 2, i) + take} s={lerp(50, 42, lay)} sc={pop(f, ra + 3, 220, 12)} />;
            })}
          </div>
        )}
        <Chip f={f} a={ad} out={ns} x={720} y={310} en="192.168.1.7" ru="адрес компьютера" />
        {/* internet cloud, envelopes to door 445 */}
        <Grp op={p1Out}>
          {f >= pt && <Ic n="cloud" x={CLOUD[0]} y={CLOUD[1] + osc(f, 2.2, 3)} s={150} sc={pop(f, pt)} />}
          {f >= envA(0) && (
            <Svg>
              {[0, 1].map((i) => {
                const t = (f - envA(i)) / 14;
                if (t < 0 || t > 1) return null;
                const [tx, ty] = hp(0.51, 0.39);
                const [x, y] = arcPt(t, CLOUD[0] - 20, 470, tx, ty, 70);
                return <Env key={i} x={x} y={y} n="445" sc={lerp(1, 0.7, t)} />;
              })}
            </Svg>
          )}
          {f >= cm + 4 && (
            <Svg>
              {[0, 1, 2].map((i) => {
                const t = (f - cm - 10 - i * 9) / 16;
                if (t < 0 || t > 1) return null;
                return <Env key={i} x={lerp(HACK - 50, DD.x + 50, t)} y={745 + Math.sin(t * Math.PI) * -18} n="!" bad sc={0.62} />;
              })}
              {[0, 1].map((i) => {
                const t = (f - cm - 46 - i * 10) / 18;
                if (t < 0 || t > 1) return null;
                const [x, y] = arcPt(t, DD.x + 20, 690, CLOUD[0] - 40, 480, 60);
                return <Env key={'o' + i} x={x} y={y} n="!" bad sc={0.62} />;
              })}
            </Svg>
          )}
          {f >= cm && <Im src={K('hacker')} x={HACK} y={850} h={210} op={fadeIn(f, cm, 10)} />}
          <BigText f={f} at={ak} x={1190} y={560} text="?" size={90} color={COL.coral} />
        </Grp>
        <Chip f={f} a={pt + 22} out={bd} x={1180} y={640} en="Port" ru="номер двери" />
        {/* the gremlin's own dark door 4444 */}
        {f >= bd && (
          <>
            <div style={{position: 'absolute', left: 0, top: (1 - soft(f, bd)) * 80, width: 1920, height: 1080, opacity: clamp01(soft(f, bd) * 1.6)}}>
              <Im src={L('dark_door')} x={ddx} y={850} h={ddh} filter={glowF(COL.red, 0.5 + 0.3 * Math.sin(f * 0.2))} />
              <Svg>
                <rect x={ddx - 42} y={850 - ddh - 34} width={84} height={30} rx={8} fill="#2E2238" stroke={COL.red} strokeWidth={3} />
                <text x={ddx} y={850 - ddh - 10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill="#FF6B6B">{'4444'.slice(0, Math.min(4, Math.max(0, Math.floor((f - bd - 8) / 2) + 1)))}</text>
              </Svg>
            </div>
            {f >= bd + 14 && <Im src={L('gremlin')} x={ddx + lerp(34, 24, lay)} y={850} h={lerp(110, 84, lay) * hide} flip sc={pop(f, bd + 14, 220, 12)} />}
          </>
        )}
        {/* ---------- netstat: the terminal and the intercom panel */}
        {f >= ns + 10 && (
          <div style={{position: 'absolute', left: 600 - 210, top: 330 - 50, width: 420, height: 100, transform: `scale(${pop(f, ns + 10, 180, 12)})`, background: '#1B2236', border: `5px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', overflow: 'hidden', boxShadow: '0 6px 0 rgba(33,41,63,0.12)'}}>
            <div style={{height: 26, background: '#3B4766', color: '#D7DEEC', fontFamily: FONT, fontSize: 18, fontWeight: 700, paddingLeft: 12, lineHeight: '26px'}}>cmd</div>
            <div style={{padding: '10px 16px', fontFamily: 'Menlo, "DejaVu Sans Mono", monospace', fontSize: 28, fontWeight: 700, color: '#9FF0B5', whiteSpace: 'nowrap'}}>
              {typed.slice(0, nT)}<span style={{opacity: Math.floor(f / 8) % 2 ? 1 : 0}}>▌</span>
            </div>
          </div>
        )}
        {f >= pn && <Im src={L('intercom_panel')} x={ICM[0]} y={ICM[1]} h={ICH} mid sc={pop(f, pn, 170, 12)} />}
        {f >= pn + 6 && (
          <Svg>
            {NAMES.map(([n, , bad], i) => {
              const a = pn + 8 + i * 6;
              if (f < a) return null;
              const y = IC_ROWS[i];
              const lit = pulse(f, a, 1, 10) + (bad && f >= sg ? 0.5 + 0.5 * Math.sin((f - sg) * 0.3) : 0);
              return (
                <g key={i}>
                  {lit > 0.02 && <circle cx={IC_BTN_X} cy={y} r={24} fill={bad ? COL.red : COL.yellow} opacity={0.55 * Math.min(1, lit)} />}
                  <text x={IC_SLOT_X} y={y + 10} textAnchor="middle" fontFamily='Menlo, "DejaVu Sans Mono", monospace' fontWeight={800} fontSize={26} fill={bad ? COL.red : NAVY} opacity={fadeIn(f, a, 5)}>{n}</text>
                  <line x1={ICM[0] + ICW / 2 + 6} y1={y} x2={ICM[0] + ICW / 2 + 6 + 30 * prog(f, a + 2, 6)} y2={y} stroke="#9AA6C2" strokeWidth={4} strokeDasharray="6 6" />
                </g>
              );
            })}
          </Svg>
        )}
        {NAMES.map(([, name, bad], i) => (
          <Chip key={i} f={f} a={pn + 10 + i * 6} x={1440} y={IC_ROWS[i]} en={name} mono size={26} w={210} bg={bad ? '#FFE1E1' : '#fff'} col={bad ? COL.red : NAVY} g={bad && f >= sg ? pulse(f, sg, 3, 14) : 0} gc={COL.red} />
        ))}
        {f >= sg + 4 && <Ic n="search" x={1440 + 70} y={IC_ROWS[3] + 26} s={90} sc={pop(f, sg + 4, 200, 12)} />}
        <TC f={f} a={pt} out={bd} term="Port" def="A numbered network resource where a program listens for messages." ru="номер двери, за которой программа ждёт сообщения" hl={['numbered', 'listens']} />
        <TC f={f} a={bd} out={ns} term="Malware opens ports" def="Malware opens communication ports to communicate and spread." ru="вредная программа открывает себе порт" hl={['communicate and spread']} />
        <TC f={f} a={ns} term="netstat" def="Shows all open ports and the processes behind them, so unknown software can be found." ru="все открытые порты и чьи они" hl={['all open ports', 'processes']} />
      </>
    );
  },
  bot: (f) => {
    const hs = C('b17.house'), mny = C('b17.many'), pt = C('b17.port'), bd = C('b18.bad'), cm = C('b18.cmd'), s4 = LS('s04'), ns = C('b19.ns'), pn = C('b19.panel'), sg = C('b19.strange');
    return B({
      pose: ps(f, [[0, 'explain'], [hs, 'point'], [mny, 'explain'], [pt, 'point'], [bd, 'point'], [cm, 'idle'], [s4, 'idle'], [ns, 'explain'], [pn, 'point'], [sg, 'think']]),
      emo: em(f, [[0, 'neutral'], [bd, 'worried'], [ns, 'neutral'], [sg, 'think']]),
      gaze: gz(f, [[0, [720, 600]], [pt, [720, 560]], [bd, [1050, 760]], [cm, [1430, 740]], [s4, STU_EYE()], [ns, [600, 330]], [pn, [1125, 560]], [sg, [1440, 730]]]),
    });
  },
  stu: (f) => {
    const pt = C('b17.port'), bd = C('b18.bad'), cm = C('b18.cmd'), ak = C('s04.ask'), pn = C('b19.panel'), sg = C('b19.strange');
    return S({
      pose: ps(f, [[0, 'idle'], [pt, 'think'], [bd, 'idle'], [cm + 10, 'panic'], [ak, 'hand'], [pn + 20, 'thumb'], [sg, 'idle']]),
      emo: em(f, [[0, 'neutral'], [pt, 'think'], [bd, 'surprised'], [cm + 10, 'worried'], [ak, 'think'], [pn + 20, 'happy'], [sg, 'worried']]),
      gaze: gz(f, [[0, [720, 600]], [bd, [1050, 760]], [cm, [1300, 740]], [ak, BOT_EYE()], [pn, [1300, 600]], [sg, [1440, 730]]]),
      jump: hop(f, bd + 6, 12, 18),
    });
  },
};

/* =================================================================== 8 TASKS: Task Manager (what runs), Resource Monitor (details), Event Viewer (what happened and when) */
const TMW = {x: 850, y: 560, w: 640, h: 460};
const TROWS: [string, string, number, number][] = [['mail', 'Mail', 0.25, 0.3], ['doc', 'Editor', 0.15, 0.22], ['update', 'Update', 0.35, 0.18], ['bug', '????.exe', 0.97, 0.95]];
const MAXT = 1330;
const BOOK: P2 = [860, 520];
const EROWS: [string, string, string, string][] = [['i', '08:00 · Windows started', 'включение', COL.blue], ['!', '08:05 · disk almost full', 'диск почти полон', COL.yellow], ['moon', '02:13 · logon', 'вход в систему ночью', '#2C3A72']];
const EY = [410, 500, 590];
const LVLX = [620, 800, 960, 1110];
const LVL: [string, string][] = [['Information', COL.blue], ['Warning', COL.yellow], ['Error', COL.red], ['Critical', '#8E1B2E']];
/** level sticker: i / ! / × / !! */
const Sticker: React.FC<{x: number; y: number; k: number; s?: number}> = ({x, y, k, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {k === 0 && <><circle r={40} fill={COL.blue} stroke={NAVY} strokeWidth={5} /><circle cy={-17} r={6} fill="#fff" /><rect x={-5} y={-5} width={10} height={28} rx={4} fill="#fff" /></>}
    {k === 1 && <><path d="M 0 -42 L 44 36 L -44 36 Z" fill={COL.yellow} stroke={NAVY} strokeWidth={5} strokeLinejoin="round" /><rect x={-5} y={-16} width={10} height={30} rx={4} fill={NAVY} /><circle cy={24} r={5.5} fill={NAVY} /></>}
    {k === 2 && <><circle r={40} fill={COL.red} stroke={NAVY} strokeWidth={5} /><path d="M -15 -15 L 15 15 M 15 -15 L -15 15" stroke="#fff" strokeWidth={9} strokeLinecap="round" /></>}
    {k === 3 && <><path d="M -17 -41 H 17 L 41 -17 V 17 L 17 41 H -17 L -41 17 V -17 Z" fill="#8E1B2E" stroke={NAVY} strokeWidth={5} strokeLinejoin="round" /><rect x={-15} y={-22} width={9} height={28} rx={3} fill="#fff" /><rect x={6} y={-22} width={9} height={28} rx={3} fill="#fff" /><circle cx={-10.5} cy={16} r={5} fill="#fff" /><circle cx={10.5} cy={16} r={5} fill="#fff" /></>}
  </g>
);
const Moon: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
  <path d={`M ${x + r * 0.35} ${y - r} A ${r} ${r} 0 1 0 ${x + r * 0.35} ${y + r} A ${r * 1.3} ${r * 1.3} 0 0 1 ${x + r * 0.35} ${y - r} Z`} fill={COL.yellow} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
);
const tasks: SceneDef = {
  id: 'tasks',
  tint: ['#F8EFF5', '#EAD3E5'],
  Stage: ({f}) => {
    const tm = C('b20.tm'), sp = C('b20.stop'), rm = C('b20.rm'), ev = C('b21.ev'), nt = C('b21.night'), lv = C('b21.lvl');
    const p1 = 1 - prog(f, ev, 10);
    const flip = f < rm ? 0 : prog(f, rm, 16, (x) => x);
    const ang = flip < 0.5 ? flip * 180 : (1 - flip) * 180;
    const isRM = flip >= 0.5;
    const curA = sp + 4;
    const cur: P2[] = [[1262, 700], [900, 664], [1072, 747]];
    const cT = (f - curA) / 30;
    const click = curA + 32;
    const killed = f >= click + 4;
    const fall = prog(f, click + 6, 16);
    const lvA = [wd('b21', 'Information'), wd('b21', 'Warning'), wd('b21', 'Error'), wd('b21', 'Critical')];
    const rowsOut = lv;
    const cpu = (x: number, hi: boolean) => 40 - (hi ? 22 : 8) * (0.5 + 0.5 * Math.sin(x * 0.09 + f * 0.18)) - (hi ? 6 : 2) * Math.sin(x * 0.23 + f * 0.31);
    return (
      <>
        <Grp op={p1} sc={1 - 0.1 * (1 - p1)} ox={900} oy={560}>
          {f >= tm && (
            <div style={{position: 'absolute', left: TMW.x - TMW.w / 2, top: TMW.y - TMW.h / 2, width: TMW.w, height: TMW.h, transform: `perspective(1400px) rotateY(${ang}deg) scale(${0.9 + 0.1 * pop(f, tm, 170, 12)})`, opacity: fadeIn(f, tm, 6), background: '#fff', border: `5px solid ${NAVY}`, borderRadius: 20, boxSizing: 'border-box', overflow: 'hidden', fontFamily: FONT, color: NAVY, boxShadow: '0 8px 0 rgba(33,41,63,0.10)'}}>
              <div style={{height: 50, background: isRM ? COL.teal : COL.blue, borderBottom: `4px solid ${NAVY}`, display: 'flex', alignItems: 'center', gap: 10, padding: '0 18px', whiteSpace: 'nowrap'}}>
                <span style={{fontSize: 26, fontWeight: 800, color: '#fff'}}>{isRM ? 'Resource Monitor' : 'Task Manager'}</span>
                <span style={{fontSize: 21, fontWeight: 600, color: '#E8F0FF'}}>{isRM ? '· монитор ресурсов' : '· диспетчер задач'}</span>
              </div>
              {!isRM && (
                <>
                  <svg width={600} height={64} style={{position: 'absolute', left: 16, top: 60}}>
                    <rect x={0} y={0} width={600} height={60} rx={8} fill="#F1F5FB" stroke="#C9D2E3" strokeWidth={2} />
                    <polyline points={Array.from({length: 61}, (_, k) => `${k * 10},${12 + cpu(k * 10, !killed) + (killed ? 6 * prog(f, click, 20) : 0)}`).join(' ')} fill="none" stroke={killed ? COL.green : COL.red} strokeWidth={4} strokeLinejoin="round" />
                  </svg>
                  {TROWS.map(([ic, name, c, m], i) => {
                    const a = tm + 6 + i * 4;
                    if (f < a) return null;
                    const bad = i === 3;
                    if (bad && fall >= 1) return null;
                    const sel = bad && f >= curA + 14 && !killed;
                    const blink = bad && !killed && f >= tm + 20 ? 0.5 + 0.5 * Math.sin(f * 0.35) : 0;
                    const g = prog(f, a, 10);
                    return (
                      <div key={i} style={{position: 'absolute', left: 16, top: 136 + i * 56, width: 600, height: 50, borderRadius: 10, background: bad ? `rgba(242,84,91,${0.12 + 0.18 * blink + (sel ? 0.2 : 0)})` : i % 2 ? '#F7F9FC' : '#fff', border: sel ? `3px solid ${COL.red}` : '3px solid transparent', boxSizing: 'border-box', opacity: bad && killed ? 1 - fall : 1, transform: bad && killed ? `translateY(${26 * fall * fall}px) rotate(${6 * fall}deg)` : undefined}}>
                        <div style={{position: 'absolute', left: 64, top: 7, fontSize: 26, fontWeight: 800, color: bad ? COL.red : NAVY, fontFamily: bad ? 'Menlo, "DejaVu Sans Mono", monospace' : FONT}}>{name}</div>
                        <div style={{position: 'absolute', left: 330, top: 16, width: 110, height: 16, borderRadius: 8, background: '#E3E8F1'}}><div style={{width: `${c * g * 100}%`, height: '100%', borderRadius: 8, background: bad ? COL.red : COL.blue}} /></div>
                        <div style={{position: 'absolute', left: 460, top: 16, width: 110, height: 16, borderRadius: 8, background: '#E3E8F1'}}><div style={{width: `${m * g * 100}%`, height: '100%', borderRadius: 8, background: bad ? COL.red : COL.purple}} /></div>
                      </div>
                    );
                  })}
                  <div style={{position: 'absolute', right: 18, bottom: 14, padding: '6px 18px', borderRadius: 12, background: f >= click && f < click + 6 ? '#FFB3B3' : '#FFE1E1', border: `3px solid ${NAVY}`, fontSize: 26, fontWeight: 800, color: NAVY, transform: `scale(${f >= click && f < click + 6 ? 0.92 : 1})`, whiteSpace: 'nowrap'}}>End task</div>
                </>
              )}
              {isRM && (
                <svg width={630} height={400} style={{position: 'absolute', left: 0, top: 50}}>
                  {['CPU', 'Memory', 'Disk', 'Network'].map((n, i) => {
                    const y0 = 18 + i * 96;
                    const col = [COL.blue, COL.purple, COL.teal, COL.coral][i];
                    return (
                      <g key={n}>
                        <rect x={16} y={y0} width={590} height={70} rx={10} fill="#F4F7FC" stroke="#C9D2E3" strokeWidth={2} />
                        <text x={30} y={y0 + 44} fontFamily={FONT} fontWeight={800} fontSize={26} fill={NAVY}>{n}</text>
                        <polyline points={Array.from({length: 43}, (_, k) => `${176 + k * 10},${y0 + 38 - (14 + 6 * i) * (0.5 + 0.5 * Math.sin(k * (0.35 + i * 0.07) + f * (0.15 + i * 0.03) + i))}`).join(' ')} fill="none" stroke={col} strokeWidth={4} strokeLinejoin="round" />
                      </g>
                    );
                  })}
                </svg>
              )}
            </div>
          )}
          {f >= tm + 4 && <Im src={K('max')} x={MAXT} y={850} h={300} sc={pop(f, tm + 4, 180, 12)} />}
          {f >= curA && f < rm && cT < 1.3 && (() => {
            const [x, y] = polyPt(clamp01(cT), cur);
            return (
              <Svg>
                <path d={`M ${x} ${y} l 0 40 l 10 -10 l 9 18 l 8 -4 l -9 -18 l 14 0 Z`} fill="#fff" stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" transform={`scale(${f >= click && f < click + 5 ? 0.88 : 1})`} style={{transformOrigin: `${x}px ${y}px`}} />
              </Svg>
            );
          })()}
          <Burst f={f} at={click} x={1072} y={TMW.y + TMW.h / 2 - 44} r={46} color={COL.green} n={8} />
        </Grp>
        {/* ---------- Event Viewer: the logbook */}
        {f >= ev + 4 && <Im src={L('logbook')} x={BOOK[0]} y={BOOK[1]} h={330} mid sc={pop(f, ev + 4, 190, 11)} />}
        {f >= ev + 10 && (
          <Svg>
            {[0, 1, 2, 3].map((k) => {
              const a = ev + 10 + k * 7;
              const w = 110 * prog(f, a, 10);
              const x0 = k < 2 ? 700 : 915, y0 = 430 + (k % 2) * 46;
              return <line key={k} x1={x0} y1={y0} x2={x0 + w} y2={y0} stroke="#3D5AB8" strokeWidth={5} strokeLinecap="round" />;
            })}
            {f >= nt + 6 && <line x1={700} y1={560} x2={700 + 120 * prog(f, nt + 6, 10)} y2={560} stroke="#2C3A72" strokeWidth={7} strokeLinecap="round" style={{filter: glowF('#6C8BFF', 0.6 + 0.3 * Math.sin(f * 0.25))}} />}
          </Svg>
        )}
        {EROWS.map(([k, en, ru2, col], i) => {
          const a = i < 2 ? ev + 16 + i * 6 : nt;
          if (f < a) return null;
          const night = i === 2;
          return (
            <div key={i} style={{position: 'absolute', left: 1100, top: EY[i] - 32, width: 450, height: 64, transform: `translateX(${(1 - prog(f, a, 10)) * -40}px)`, opacity: fadeIn(f, a, 8) * outF(f, rowsOut, 8), background: night ? '#2C3A72' : '#fff', border: `3px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', fontFamily: FONT, boxShadow: night ? `0 0 ${10 + 8 * Math.sin(f * 0.25)}px #6C8BFF` : '0 5px 0 rgba(33,41,63,0.10)'}}>
              <svg width={44} height={44} style={{position: 'absolute', left: 12, top: 7, overflow: 'visible'}}>
                {k === 'moon' ? <Moon x={22} y={22} r={17} /> : <Sticker x={22} y={22} k={k === 'i' ? 0 : 1} s={0.5} />}
              </svg>
              <div style={{position: 'absolute', left: 66, top: 4, fontSize: 26, fontWeight: 800, color: night ? '#fff' : NAVY, whiteSpace: 'nowrap', lineHeight: 1.1}}>{en}</div>
              <div style={{position: 'absolute', left: 66, top: 34, fontSize: 21, fontWeight: 600, color: night ? '#C9D4FF' : GR, whiteSpace: 'nowrap'}}>{ru2}</div>
            </div>
          );
        })}
        {f >= nt + 4 && <Svg op={outF(f, rowsOut, 8)}><g transform={`translate(1515 320) scale(${pop(f, nt + 4)}) translate(-1515 -320)`}><Moon x={1515} y={320} r={34} /></g></Svg>}
        {LVLX.map((x, i) => (f >= lvA[i] ? (
          <React.Fragment key={i}>
            <Svg><g transform={`translate(${x} 760) scale(${pop(f, lvA[i], 220, 11)}) translate(${-x} -760)`}><Sticker x={x} y={760} k={i} /></g></Svg>
            <div style={{position: 'absolute', left: x, top: 832, transform: `translate(-50%,-50%) scale(${pop(f, lvA[i] + 2)})`, fontFamily: FONT, fontSize: 26, fontWeight: 800, color: NAVY, whiteSpace: 'nowrap'}}>{LVL[i][0]}</div>
          </React.Fragment>
        ) : null))}
        <TC f={f} a={tm} out={rm} term="Task Manager" def="Shows what is running and the general performance; a process can be ended here." ru="диспетчер задач" hl={['running', 'general performance']} />
        <TC f={f} a={rm} out={ev} term="Resource Monitor" def="More detailed resource usage: CPU, memory, disk, network." ru="подробно: кто сколько тратит" hl={['More detailed']} />
        <TC f={f} a={ev} out={lv} term="Event Viewer" def="Logs the history of application, security and system events: what happened and when." ru="журнал событий" hl={['events', 'what happened and when']} />
        <TC f={f} a={lv} term="Event levels" def="Information · Warning · Error · Critical" ru="информация · предупреждение · ошибка · критично" hl={['Information', 'Warning', 'Error', 'Critical']} />
      </>
    );
  },
  bot: (f) => {
    const tm = C('b20.tm'), sp = C('b20.stop'), rm = C('b20.rm'), ev = C('b21.ev'), nt = C('b21.night'), lv = C('b21.lvl');
    return B({
      pose: ps(f, [[0, 'explain'], [tm, 'point'], [sp, 'idle'], [sp + 40, 'cheer'], [rm, 'explain'], [ev, 'point'], [nt, 'point'], [lv, 'explain']]),
      emo: em(f, [[0, 'neutral'], [sp + 40, 'happy'], [rm, 'neutral'], [nt, 'surprised'], [lv, 'neutral']]),
      gaze: gz(f, [[0, [850, 545]], [sp, [950, 620]], [rm, [850, 545]], [ev, [860, 520]], [nt, [1325, 590]], [lv, [860, 770]]]),
    });
  },
  stu: (f) => {
    const sp = C('b20.stop'), rm = C('b20.rm'), nt = C('b21.night'), lv = C('b21.lvl');
    return S({
      pose: ps(f, [[0, 'think'], [sp + 40, 'thumb'], [rm, 'idle'], [nt, 'idle'], [lv, 'think']]),
      emo: em(f, [[0, 'think'], [sp + 40, 'happy'], [rm, 'neutral'], [nt, 'surprised'], [lv, 'think']]),
      gaze: gz(f, [[0, [850, 545]], [rm, [850, 545]], [nt, [1325, 590]], [lv, [860, 770]]]),
      jump: hop(f, sp + 40, 14, 22) + hop(f, nt + 4, 12, 16),
    });
  },
};

/* =================================================================== 9 TOOLS: forty computers: PowerShell script vs plain CLI; WMI = remote control; SMB = shared folder; Windows Update at night */
const GRIDC: P2 = [1240, 560], GRID2: P2 = [1340, 520], GS2 = 0.85;
const gridPos = (i: number): P2 => [GRIDC[0] + ((i % 8) - 3.5) * 58, GRIDC[1] + (Math.floor(i / 8) - 2) * 56];
const PSW = {x: 700, y: 450, w: 440, h: 210}, CMW = {x: 700, y: 700, w: 330, h: 120};
const REM: P2 = [740, 435], SRV = 700, FOLDER: P2 = [940, 770], CLOCK: P2 = [700, 540];
const WMI_I = 10, SMB_I = 32;
/** tiny monitor of the grid; scr = screen colour; mark: 0 none, 1 tick, 2 gear, 3 update arrow; bar = progress 0..1 */
const MiniMon: React.FC<{x: number; y: number; sc: number; scr: string; mark?: number; bar?: number; glow?: number}> = ({x, y, sc, scr, mark = 0, bar = -1, glow = 0}) =>
  sc <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      {glow > 0.02 && <rect x={-30} y={-24} width={60} height={46} rx={10} fill={COL.yellow} opacity={0.6 * glow} />}
      <rect x={-4} y={15} width={8} height={7} fill="#9AA6C2" stroke={NAVY} strokeWidth={2} />
      <rect x={-11} y={21} width={22} height={5} rx={2} fill="#9AA6C2" stroke={NAVY} strokeWidth={2} />
      <rect x={-23} y={-19} width={46} height={34} rx={5} fill={scr} stroke={NAVY} strokeWidth={3} />
      {mark === 1 && <path d="M -8 -2 L -2 4 L 9 -8" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      {mark === 2 && <g><circle r={8} fill="none" stroke={NAVY} strokeWidth={5} strokeDasharray="4 3" /><circle r={3} fill={NAVY} /></g>}
      {mark === 3 && <path d="M 0 8 V -8 M -6 -2 L 0 -9 L 6 -2" stroke={NAVY} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      {bar >= 0 && <g><rect x={-16} y={4} width={32} height={6} rx={3} fill="#fff" stroke={NAVY} strokeWidth={1.5} /><rect x={-16} y={4} width={32 * bar} height={6} rx={3} fill={COL.green} /></g>}
    </g>
  );
/** dark console window with a title */
function Console({x, y, w, h, title, bg, sc, op = 1, children}: {x: number; y: number; w: number; h: number; title: string; bg: string; sc: number; op?: number; children?: React.ReactNode}) {
  if (sc <= 0.001 || op <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `scale(${sc})`, opacity: op, background: bg, border: `5px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', overflow: 'hidden', boxShadow: '0 6px 0 rgba(33,41,63,0.12)'}}>
      <div style={{height: 34, background: '#3B4766', color: '#fff', fontFamily: FONT, fontSize: 26, fontWeight: 800, paddingLeft: 14, lineHeight: '34px', whiteSpace: 'nowrap'}}>{title}</div>
      <div style={{position: 'relative', padding: '10px 16px'}}>{children}</div>
    </div>
  );
}
const tools: SceneDef = {
  id: 'tools',
  tint: ['#E9F7F5', '#CBEAE4'],
  Stage: ({f}) => {
    const fo = C('b22.forty'), pw = C('b22.ps'), cl = C('b22.cli'), wm = C('b23.wmi'), sm = C('b23.smb'), up = C('b24.upd'), tm = C('b24.time');
    const g0 = Math.min(fo, scene('tools').startF + 3), pwPop = Math.min(pw, fo + 20);
    const g2 = prog(f, wm, 14) * (1 - prog(f, up, 14));
    const gsc = lerp(1, GS2, g2), gc: P2 = [lerp(GRIDC[0], GRID2[0], g2), lerp(GRIDC[1], GRID2[1], g2)];
    const winOut = prog(f, wm, 10);
    const p2Out = prog(f, up, 10);
    const veil = 0.25 * prog(f, tm, 12);
    const fileA = (i: number) => sm + 14 + i * 6;
    const smbLit = f >= fileA(2) + 16;
    const hands = prog(f, tm + 8, 16);
    const ps3 = (k: number) => prog(f, pw + 6 + k * 6, 6);
    const cmdBar = prog(f, cl + 6, 20, (x) => x);
    return (
      <>
        {veil > 0 && <AbsoluteFill style={{background: NAVY, opacity: veil}} />}
        {/* the grid of forty computers */}
        {f >= g0 && (
          <Svg>
            <g transform={`translate(${gc[0]} ${gc[1]}) scale(${gsc}) translate(${-GRIDC[0]} ${-GRIDC[1]})`}>
              {Array.from({length: 40}, (_, i) => {
                const a = g0 + Math.floor(i / 1.5);
                if (f < a) return null;
                const [x, y] = gridPos(i);
                const greenA = pw + 22 + i;
                let scr = '#B9C6DD', mark = 0, bar = -1, glow = 0;
                if (f >= greenA && f < cl + 4) { scr = COL.green; mark = 1; }
                if (f >= cl + 4 && f < cl + 10 && f >= greenA) scr = COL.green;
                if (i === 0 && f >= cl + 26 && f < wm + 10) { scr = '#7FB2FF'; glow = pulse(f, cl + 26, 1, 14); }
                if (i === WMI_I && f >= wm + 22 && f < up + 4) { scr = '#FFE27A'; mark = 2; glow = pulse(f, wm + 22, 2, 12); }
                if (i === SMB_I && smbLit && f < up + 4) { scr = '#8DE0D5'; glow = pulse(f, fileA(2) + 16, 1, 14); }
                if (f >= up + 12 + i * 0.6 && f < tm + 16 + i * 0.6) mark = 3;
                if (f >= tm + 16 + i * 0.6) { bar = prog(f, tm + 16 + i * 0.6, 14); scr = '#DDE6F5'; }
                if (f >= tm + 34 + i * 0.6) { bar = -1; scr = COL.green; mark = 1; }
                return <MiniMon key={i} x={x} y={y} sc={pop(f, a, 220, 12)} scr={scr} mark={mark} bar={bar} glow={glow} />;
              })}
            </g>
          </Svg>
        )}
        <BigText f={f} at={fo + 4} out={pw} x={1240} y={345} text="40" size={90} color={COL.teal} />
        {/* PowerShell vs the plain command line */}
        <Console x={PSW.x} y={PSW.y} w={PSW.w} h={PSW.h} title="PowerShell" bg="#173A7A" sc={f >= pwPop ? pop(f, pwPop, 180, 12) * (1 - 0.3 * winOut) : 0} op={1 - winOut}>
          <div style={{fontFamily: 'Menlo, "DejaVu Sans Mono", monospace', fontSize: 26, fontWeight: 700, color: '#E8EEFF'}}>{'PS C:\\>'}</div>
          {[0, 1, 2].map((k) => <div key={k} style={{marginTop: 12, height: 14, width: `${[78, 60, 70][k] * ps3(k)}%`, borderRadius: 6, background: ['#9FD4FF', '#FFE08A', '#B8F0C0'][k]}} />)}
        </Console>
        <Console x={CMW.x} y={CMW.y} w={CMW.w} h={CMW.h} title="cmd" bg="#11151F" sc={f >= cl ? pop(f, cl, 180, 12) * (1 - 0.3 * winOut) : 0} op={1 - winOut}>
          <div style={{display: 'flex', alignItems: 'center', gap: 12, fontFamily: 'Menlo, "DejaVu Sans Mono", monospace', fontSize: 26, fontWeight: 700, color: '#E8EEFF', whiteSpace: 'nowrap'}}>
            {'C:\\>'}
            <div style={{height: 14, width: 120 * cmdBar, borderRadius: 6, background: '#C9D2E3'}} />
            <span style={{opacity: Math.floor(f / 9) % 2 ? 1 : 0, color: '#9FF0B5'}}>▌</span>
          </div>
        </Console>
        {/* WMI: a remote control reaches one far computer */}
        <Grp op={1 - p2Out}>
          {f >= wm + 11 && <Im src={L('remote_control')} x={REM[0]} y={REM[1]} h={250} mid rot={35} sc={pop(f, wm + 11, 190, 12)} op={1 - prog(f, sm, 8)} />}
          {f >= wm + 14 && f < sm && (
            <Svg>
              {(() => {
                const tip: P2 = [REM[0] + 72, REM[1] - 100];
                const [tx0, ty0] = gridPos(WMI_I);
                const tgt: P2 = [GRID2[0] + (tx0 - GRIDC[0]) * GS2, GRID2[1] + (ty0 - GRIDC[1]) * GS2];
                const ang = (Math.atan2(tgt[1] - tip[1], tgt[0] - tip[0]) * 180) / Math.PI;
                return [0, 1, 2].map((k) => {
                  const q = (((f - wm - 14) / 30 + k / 3) % 1 + 1) % 1;
                  const d = 30 + q * (Math.hypot(tgt[0] - tip[0], tgt[1] - tip[1]) - 60);
                  return <path key={k} d={`M ${d * Math.cos(-0.35)} ${d * Math.sin(-0.35)} A ${d} ${d} 0 0 1 ${d * Math.cos(0.35)} ${d * Math.sin(0.35)}`} transform={`translate(${tip[0]} ${tip[1]}) rotate(${ang})`} fill="none" stroke={COL.teal} strokeWidth={6} strokeLinecap="round" opacity={(1 - q) * 0.9} />;
                });
              })()}
            </Svg>
          )}
          {/* SMB: the server shares a folder */}
          {f >= sm && <Im src={PO('l14_1')} x={SRV} y={850 + (1 - soft(f, sm)) * 80} h={280} op={clamp01(soft(f, sm) * 1.6)} />}
          {f >= sm + 6 && (
            <Svg>
              <g transform={`translate(${FOLDER[0]} ${FOLDER[1]}) scale(${1.3 * pop(f, sm + 6)})`}>
                <path d="M -60 -38 h 44 l 8 -8 h 68 v 90 h -120 Z" fill="#7FB2FF" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
                <path d="M -60 -26 H 60" stroke={NAVY} strokeWidth={3.5} />
                <path d="M -18 6 h 36 M -18 20 h 26" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
              </g>
            </Svg>
          )}
          {[0, 1, 2].map((i) => {
            const t = (f - fileA(i)) / 16;
            if (t < 0 || t > 1) return null;
            const [tx0, ty0] = gridPos(SMB_I);
            const tgt: P2 = [GRID2[0] + (tx0 - GRIDC[0]) * GS2, GRID2[1] + (ty0 - GRIDC[1]) * GS2];
            const [x, y] = qPt(t, [FOLDER[0] + 40, FOLDER[1] - 20], [1090, 800], tgt);
            return <Ic key={i} n="doc" x={x} y={y} s={45} sc={1 - 0.4 * t} />;
          })}
          <Chip f={f} a={sm + 10} x={SRV} y={492} en="Windows Server" ru="Windows для серверов" />
        </Grp>
        {/* Windows Update at the set hour */}
        {f >= up + 4 && (
          <>
            <Im src={PO('l13_1')} x={CLOCK[0]} y={CLOCK[1]} h={190} mid sc={pop(f, up + 4, 190, 12)} rot={f >= tm + 26 && f < tm + 50 ? Math.sin((f - tm - 26) * 2.2) * 6 * (1 - (f - tm - 26) / 24) : 0} />
            <Svg>
              <g transform={`translate(${CLOCK[0]} ${CLOCK[1] + 9}) scale(${pop(f, up + 4, 190, 12)})`}>
                <circle r={47} fill="#FFF8EA" />
                {[0, 1, 2, 3].map((k) => <circle key={k} cx={38 * Math.cos((k * Math.PI) / 2)} cy={38 * Math.sin((k * Math.PI) / 2)} r={4} fill={NAVY} />)}
                <line x1={0} y1={0} x2={22 * Math.sin(lerp(4, 2, hands) * Math.PI / 6 + hands * 2 * Math.PI)} y2={-22 * Math.cos(lerp(4, 2, hands) * Math.PI / 6 + hands * 2 * Math.PI)} stroke={NAVY} strokeWidth={7} strokeLinecap="round" />
                <line x1={0} y1={0} x2={34 * Math.sin(hands * 24 * Math.PI)} y2={-34 * Math.cos(hands * 24 * Math.PI)} stroke={COL.red} strokeWidth={4.5} strokeLinecap="round" />
                <circle r={6} fill={NAVY} />
              </g>
            </Svg>
          </>
        )}
        {f >= tm + 2 && <Svg><g transform={`translate(860 380) scale(${pop(f, tm + 2)}) translate(-860 -380)`}><Moon x={860} y={380} r={42} /></g></Svg>}
        <Check f={f} at={tm + 44} x={CLOCK[0]} y={720} size={90} />
        <TC f={f} a={pw} out={wm} term="PowerShell" def="Creates scripts that automate tasks the regular CLI cannot." ru="скрипты: команды выполняются сами" hl={['scripts', 'CLI']} />
        <TC f={f} a={wm} out={sm} term="WMI" def="Windows Management Instrumentation: used to manage remote computers." ru="управление компьютерами издалека" hl={['manage remote computers']} />
        <TC f={f} a={sm} out={up} term="SMB" def={'Shares files on remote hosts. Path in UNC format: \\\\server\\share\\file'} ru="общие файлы по сети" hl={['files on remote hosts', '\\\\server\\share\\file']} />
        <TC f={f} a={up} term="Windows Update" def="Download and install updates automatically; install and restart only at set hours." ru="обновления сами, в заданные часы" hl={['automatically', 'set hours']} />
      </>
    );
  },
  bot: (f) => {
    const fo = C('b22.forty'), pw = C('b22.ps'), cl = C('b22.cli'), wm = C('b23.wmi'), sm = C('b23.smb'), up = C('b24.upd'), tm = C('b24.time');
    return B({
      pose: ps(f, [[0, 'explain'], [fo, 'explain'], [pw, 'point'], [cl, 'think'], [wm + 6, 'point'], [sm, 'point'], [up, 'explain'], [tm + 30, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [pw + 30, 'happy'], [cl, 'think'], [wm, 'neutral'], [tm + 30, 'happy']]),
      gaze: gz(f, [[0, [1240, 560]], [pw, [700, 450]], [pw + 24, [1240, 560]], [cl, [700, 700]], [wm, [720, 420]], [sm, [700, 740]], [up, [700, 540]], [tm + 16, [1240, 560]]]),
    });
  },
  stu: (f) => {
    const fo = C('b22.forty'), pw = C('b22.ps'), cl = C('b22.cli'), wm = C('b23.wmi'), sm = C('b23.smb'), tm = C('b24.time');
    return S({
      pose: ps(f, [[0, 'idle'], [pw + 30, 'thumb'], [cl, 'shrug'], [wm, 'think'], [sm, 'idle'], [tm + 40, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [fo, 'surprised'], [pw + 30, 'happy'], [cl, 'think'], [wm, 'think'], [sm, 'neutral'], [tm + 40, 'happy']]),
      gaze: gz(f, [[0, [1240, 560]], [cl, [700, 700]], [wm, [1000, 480]], [sm, [1100, 700]], [tm, [1240, 560]]]),
      jump: hop(f, fo + 6, 12, 18) + hop(f, pw + 30, 14, 24),
    });
  },
};

/* =================================================================== 10 RECAP: four cards, then the shop's Linux server (lead to part 5) */
const RC: P2[] = [[690, 400], [1250, 400], [690, 700], [1250, 700]];
const CImg: React.FC<{src: string; x: number; y: number; h: number; rot?: number}> = ({src, x, y, h, rot = 0}) => {
  const w = wOf(src, h);
  return <Img src={staticFile(src + '.png')} style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg)`}} />;
};
const CARDS: {pics: [string, number, number, number][]; en: string[]; ru: string[]}[] = [
  {pics: [[L('chef'), 72, 112, 150], [L('guest_globe'), 150, 205, 78]], en: ['User mode: programs', 'Kernel mode: the kernel'], ru: ['гости в зале,', 'ядро на кухне']},
  {pics: [[L('filing_cabinet'), 100, 135, 205]], en: ['Registry =', 'all settings'], ru: ['реестр хранит', 'все настройки']},
  {pics: [[L('office_key'), 100, 135, 160]], en: ['Least privilege:', 'minimum rights'], ru: ['каждому — минимум прав']},
  {pics: [[L('intercom_panel'), 100, 135, 200]], en: ['netstat →', 'open ports'], ru: ['открытые порты', 'и чьи они']},
];
const recap: SceneDef = {
  id: 'recap',
  tint: ['#F0F0F8', '#DADCEC'],
  Stage: ({f}) => {
    const r = [C('b25.r1'), C('b25.r2'), C('b25.r3'), C('b25.r4')], got = C('s05.got'), nx = C('b26.next');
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
            <div key={i} style={{position: 'absolute', left: x - 270, top: y - 135 + 40 * away + bounce, width: 540, height: 270, transform: `perspective(1200px) rotateY(${90 * (1 - p)}deg)`, opacity: (1 - away) * clamp01(p * 3), background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 22, boxSizing: 'border-box', boxShadow: glow ? `0 0 0 7px ${COL.yellow}, 0 8px 0 rgba(33,41,63,0.10)` : '0 8px 0 rgba(33,41,63,0.10)', fontFamily: FONT}}>
              {c.pics.map(([src, px, py, ph], k) => <CImg key={k} src={src} x={px} y={py} h={ph} rot={glow ? osc(f, 1.2, 3, k) : 0} />)}
              <div style={{position: 'absolute', left: 196, top: 0, width: 330, height: 262, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
                {c.en.map((t, k) => <div key={k} style={{fontSize: 27, fontWeight: 800, color: NAVY, lineHeight: 1.16, whiteSpace: 'nowrap'}}>{t}</div>)}
                <div style={{height: 6}} />
                {c.ru.map((t, k) => <div key={k} style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.2, whiteSpace: 'nowrap'}}>{t}</div>)}
              </div>
              <div style={{position: 'absolute', left: -14, top: -14, width: 42, height: 42, borderRadius: 21, background: COL.yellow, border: `4px solid ${NAVY}`, boxSizing: 'border-box', textAlign: 'center', fontSize: 22, fontWeight: 900, color: NAVY, lineHeight: '34px'}}>{i + 1}</div>
            </div>
          );
        })}
        {f >= nx + 10 && <Im src={K('shop')} x={760} y={830} h={260} sc={pop(f, nx + 10, 190, 12)} />}
        {f >= nx + 16 && <Im src={PO('l13_3')} x={1130} y={830} h={230} sc={pop(f, nx + 16, 190, 12)} />}
        {f >= nx + 22 && (
          <Svg>
            <line x1={892} y1={760} x2={892 + 140 * prog(f, nx + 22, 12)} y2={760} stroke="#9AA6C2" strokeWidth={8} strokeDasharray="14 10" strokeLinecap="round" />
          </Svg>
        )}
        {f >= nx + 34 && [0, 1, 2].map((k) => {
          const t = (((f - nx - 34) / 34 + k / 3) % 1 + 1) % 1;
          const right = k !== 1;
          return <Packet key={k} x={right ? lerp(905, 1020, t) : lerp(1020, 905, t)} y={740} s={0.75} op={Math.min(1, Math.sin(Math.PI * t) * 3)} />;
        })}
        <BigText f={f} at={nx + 26} x={1130} y={470} text="Linux" size={90} color={COL.yellow} />
      </>
    );
  },
  bot: (f) => {
    const r = [C('b25.r1'), C('b25.r2'), C('b25.r3'), C('b25.r4')], s5 = LS('s05'), nx = C('b26.next');
    return B({
      pose: ps(f, [[0, 'explain'], [r[0] + 4, 'point'], [r[1] - 2, 'explain'], [r[1] + 4, 'point'], [r[2] - 2, 'explain'], [r[2] + 4, 'point'], [r[3] - 2, 'explain'], [r[3] + 4, 'point'], [s5, 'idle'], [nx, 'wave'], [nx + 30, 'point']]),
      emo: em(f, [[0, 'neutral'], [s5, 'happy'], [nx + 30, 'neutral']]),
      gaze: gz(f, [[0, RC[0]], [r[1], RC[1]], [r[2], RC[2]], [r[3], RC[3]], [s5, STU_EYE()], [nx + 30, [1130, 700]]]),
    });
  },
  stu: (f) => {
    const got = C('s05.got'), nx = C('b26.next');
    return S({
      pose: ps(f, [[0, 'think'], [got, 'thumb'], [nx, 'idle']]),
      emo: em(f, [[0, 'think'], [got, 'happy'], [nx, 'surprised']]),
      gaze: gz(f, [[0, [960, 550]], [got, BOT_EYE()], [nx, [1000, 700]]]),
      jump: hop(f, got, 16, 40),
    });
  },
};

export const LP04: LectureDef = {
  id: 'lp04',
  num: 4,
  title: 'Windows',
  titleRu: 'Как устроена Windows',
  tl: TLJ,
  dir: 'lp04',
  man: {},
  scenes: [intro, kitchen, boot, registry, keys, least, ports, tasks, tools, recap],
};
