/* Part 9 of the main video: ACLs and Firewalls. 15 scenes, one big physical metaphor each. */
import React from 'react';
import {Img, staticFile} from 'remotion';
import SIZES from '../data/img_sizes.json';
import TLJ from '../data/lp09_timeline.json';
import {C, COL, LE, LS, NAVY, at, clamp01, fadeIn, getTL, lerp, osc, pop, prog, soft} from '../lib/anim';
import {Burst, Check, FONT, HL, HText, StampX} from '../lib/ui';
import {Pic, shake} from '../lib/kit';
import {Emo} from '../lib/Char';
import {B, BOT_EYE, LectureDef, S, STU_EYE, SceneDef} from '../scenes/common';

/* ------------------------------------------------------------------ small helpers */
type P2 = [number, number];
const SZ = SIZES as unknown as Record<string, [number, number]>;
const GR = '#66728C';
const PER = '#3BB273', DEN = '#E5484D';
const ar = (src: string) => (SZ[src] ? SZ[src][0] / SZ[src][1] : 1);
const wOf = (src: string, h: number) => h * ar(src);
const L = (n: string) => 'lp09/' + n;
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
const st = (id: string) => getTL().scenes.find((s) => s.id === id)!.startF;
const sEnd = (id: string) => getTL().scenes.find((s) => s.id === id)!.endF;
const win = (f: number, a: number, b: number) => (f >= a && f < b ? 1 : 0);
/** y offset of a thing that falls h px and bounces a little */
const drop = (f: number, a: number, h = 80, d = 12) => {
  if (f < a) return -h;
  const t = (f - a) / d;
  if (t < 1) return -h * (1 - t * t);
  const u = f - a - d;
  return u < 12 ? -7 * Math.sin((u / 12) * Math.PI) : 0;
};
type KF = [number, number, number, number?, number?]; // frame, x, y, duration, arc height
/** position along keyframes: each key starts at its frame and arrives after its duration */
const mv = (f: number, k: KF[]): P2 => {
  let x = k[0][1], y = k[0][2], dy = 0;
  for (let i = 1; i < k.length; i++) {
    const [a, tx, ty, d = 14, h = 0] = k[i];
    const t = prog(f, a, d);
    if (t <= 0) break;
    x = lerp(x, tx, t); y = lerp(y, ty, t); dy = h * Math.sin(Math.PI * t);
  }
  return [x, y - dy];
};

const Svg: React.FC<{op?: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({op = 1, children, style}) =>
  op <= 0 ? null : <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: Math.min(1, op), ...style}}>{children}</svg>;
/** full-stage group: transform around (ox, oy) */
const Grp: React.FC<{sc?: number; op?: number; ox?: number; oy?: number; rot?: number; dx?: number; dy?: number; filter?: string; children?: React.ReactNode}> = ({sc = 1, op = 1, ox = 960, oy = 540, rot = 0, dx = 0, dy = 0, filter, children}) =>
  op <= 0.001 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: Math.min(1, op), transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${sc})`, transformOrigin: `${ox}px ${oy}px`, filter}}>{children}</div>
  );
/** camera zoom over stage art: keys [frame, scale] around (ox, oy) */
function Zoom({f, k, ox, oy, d = 24, children}: {f: number; k: [number, number][]; ox: number; oy: number; d?: number; children?: React.ReactNode}) {
  let s = 1;
  for (const [a, v] of k) {
    const t = prog(f, a, d);
    if (t <= 0) break;
    s = lerp(s, v, t);
  }
  return <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: `${ox}px ${oy}px`}}>{children}</div>;
}

/** label chip centred at (x, y): EN bold over a small RU line */
function Chip({f, a, out, x, y, en, ru, g = 0, gc = COL.yellow, w, size = 28, bg = '#fff', mono = false, flipAt, en2, ru2, bg2, op: opx = 1}: {f: number; a: number; out?: number; x: number; y: number; en: string; ru?: string; g?: number; gc?: string; w?: number; size?: number; bg?: string; mono?: boolean; flipAt?: number; en2?: string; ru2?: string; bg2?: string; op?: number}) {
  if (f < a) return null;
  const p = pop(f, a, 180, 13);
  const op = out !== undefined ? outF(f, out) : 1;
  if (op <= 0) return null;
  let sy = 1, e = en, r = ru, b = bg;
  if (flipAt !== undefined && f >= flipAt) {
    const t = clamp01((f - flipAt) / 12);
    sy = Math.abs(Math.cos(t * Math.PI));
    if (t >= 0.5) { e = en2 ?? en; r = ru2 ?? ru; b = bg2 ?? bg; }
  }
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p * (1 + 0.07 * g)}, ${p * (1 + 0.07 * g) * Math.max(0.02, sy)})`, opacity: op * opx * clamp01(p * 2), fontFamily: FONT, whiteSpace: 'nowrap'}}>
      <div style={{width: w, boxSizing: 'border-box', background: b, border: `3px solid ${NAVY}`, borderRadius: 16, padding: '4px 18px 6px', boxShadow: `0 0 0 ${7 * g}px ${gc}99, 0 5px 0 rgba(33,41,63,0.10)`, textAlign: 'center'}}>
        {e.split('\n').map((t, i) => <div key={i} style={{fontSize: size, fontWeight: 800, color: NAVY, lineHeight: 1.1, fontFamily: mono ? 'Menlo, "DejaVu Sans Mono", monospace' : FONT}}>{t}</div>)}
        {r && <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.15}}>{r}</div>}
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

/** speech bubble centred at (x, y) with a tail to (tx, ty) */
function SBub({f, a, out, x, y, w, h, en, ru, tx, ty, size = 27}: {f: number; a: number; out?: number; x: number; y: number; w: number; h: number; en: string; ru?: string; tx: number; ty: number; size?: number}) {
  if (f < a) return null;
  const p = pop(f, a, 200, 12);
  const op = out !== undefined ? outF(f, out, 6) : 1;
  if (op <= 0) return null;
  const bx = Math.max(x - w / 2 + 34, Math.min(x + w / 2 - 34, lerp(x, tx, 0.6)));
  const by = ty > y ? y + h / 2 - 3 : y - h / 2 + 3;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: op, transform: `scale(${p})`, transformOrigin: `${tx}px ${ty}px`}}>
      <Svg><path d={`M ${bx - 15} ${by} L ${tx} ${ty} L ${bx + 15} ${by}`} fill="#fff" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" /></Svg>
      <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, textAlign: 'center', boxShadow: '0 6px 0 rgba(33,41,63,0.10)'}}>
        <div style={{fontSize: size, fontWeight: 800, color: NAVY, lineHeight: 1.1, whiteSpace: 'nowrap'}}>{en}</div>
        {ru && <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.15, whiteSpace: 'nowrap'}}>{ru}</div>}
      </div>
      <Svg><path d={`M ${bx - 13} ${by} L ${bx + 13} ${by}`} stroke="#fff" strokeWidth={5} /></Svg>
    </div>
  );
}

/** round ✓ / ✕ mark */
function Mk({x, y, ok, d = 40, sc = 1, op = 1}: {x: number; y: number; ok: boolean; d?: number; sc?: number; op?: number}) {
  if (sc <= 0.001 || op <= 0) return null;
  return (
    <svg width={d} height={d} viewBox="0 0 40 40" style={{position: 'absolute', left: x - d / 2, top: y - d / 2, overflow: 'visible', opacity: Math.min(1, op), transform: `scale(${sc})`}}>
      <circle cx={20} cy={20} r={18} fill={ok ? PER : DEN} stroke={NAVY} strokeWidth={3.5} />
      {ok ? <path d="M11 20.5 L17.5 27 L29 14" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M13.5 13.5 L26.5 26.5 M26.5 13.5 L13.5 26.5" stroke="#fff" strokeWidth={5} strokeLinecap="round" />}
    </svg>
  );
}

/** small coloured data packet (an envelope) */
const Pk: React.FC<{x: number; y: number; c?: string; s?: number; op?: number}> = ({x, y, c = COL.blue, s = 1, op = 1}) =>
  op <= 0 ? null : (
    <svg width={44} height={32} style={{position: 'absolute', left: x - 22, top: y - 16, overflow: 'visible', opacity: Math.min(1, op), transform: `scale(${s})`}}>
      <rect x={2} y={2} width={40} height={28} rx={6} fill={c} stroke={NAVY} strokeWidth={3.5} />
      <path d="M6 7 L22 18 L38 7" fill="none" stroke="#fff" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );

/* avatars: who sent the envelope / whom a rule is about */
const AVS: Record<string, [string, number, number, number, string]> = {
  // picture, picture height in circle diameters (0 = fit whole), centre x and y as fractions of the picture, background
  hacker: [K('hacker'), 2.6, 0.45, 0.19, '#D9DFEC'],
  supplier: [L('supplier'), 2.4, 0.37, 0.22, '#FFEFD0'],
  stranger: [L('stranger'), 2.5, 0.46, 0.23, '#E3E6EE'],
  courier: [L('pizza_courier'), 2.4, 0.43, 0.2, '#FFE1DA'],
  crowd: [PO('l02_4'), 1.15, 0.5, 0.45, '#E2F4DC'],
  office: [L('office_pcs'), 0, 0.5, 0.5, '#DCEBFF'],
  flour: [L('flour_sack'), 0, 0.5, 0.5, '#FFF4DA'],
};
const AV_ICON: Record<string, React.ReactNode> = {
  door5: (
    <g>
      <rect x={11} y={5} width={18} height={30} rx={2} fill="#C0804F" stroke={NAVY} strokeWidth={2.6} />
      <circle cx={25} cy={21} r={1.8} fill={COL.yellow} />
      <text x={19} y={19} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={12} fill="#fff">5</text>
    </g>
  ),
  sonar: (
    <g fill="none" stroke={NAVY} strokeWidth={3} strokeLinecap="round">
      <circle cx={10} cy={20} r={4} fill={COL.red} />
      <path d="M17 13 A9 9 0 0 1 17 27" /><path d="M22 9 A15 15 0 0 1 22 31" /><path d="M27 5 A21 21 0 0 1 27 35" />
    </g>
  ),
  pizza: (
    <g>
      <path d="M8 10 L32 10 L20 34 Z" fill="#FFCF6B" stroke={NAVY} strokeWidth={2.6} strokeLinejoin="round" />
      <circle cx={16} cy={15} r={3} fill={COL.red} /><circle cx={24} cy={16} r={3} fill={COL.red} /><circle cx={20} cy={24} r={2.6} fill={COL.red} />
    </g>
  ),
  key: (
    <g>
      <circle cx={13} cy={20} r={7} fill={COL.yellow} stroke={NAVY} strokeWidth={2.6} />
      <circle cx={13} cy={20} r={2.4} fill="#fff" stroke={NAVY} strokeWidth={1.6} />
      <path d="M20 20 H34 M29 20 V26 M33 20 V25" stroke={NAVY} strokeWidth={3} strokeLinecap="round" />
    </g>
  ),
};
AV_ICON.redirect = (
  <g fill="none" stroke={NAVY} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 30 V17 A8 8 0 0 1 26 17 V27" stroke={COL.red} />
    <path d="M21 23 L26 29 L31 23" stroke={COL.red} />
  </g>
);
function Av({k, x, y, d = 52, op = 1, sc = 1, ring = NAVY, bw = 3}: {k: string; x: number; y: number; d?: number; op?: number; sc?: number; ring?: string; bw?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  const inner = d - 2 * bw;
  const box: React.CSSProperties = {position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: d / 2, overflow: 'hidden', border: `${bw}px solid ${ring}`, boxSizing: 'border-box', opacity: Math.min(1, op), transform: `scale(${sc})`};
  if (AV_ICON[k]) return <div style={{...box, background: '#FFF6E2'}}><svg width={inner} height={inner} viewBox="0 0 40 40" style={{position: 'absolute', left: 0, top: 0}}>{AV_ICON[k]}</svg></div>;
  const [src, hk, cx, cy, bg] = AVS[k];
  const a = ar(src);
  const ih = hk > 0 ? inner * hk : a >= 1 ? (inner * 0.8) / a : inner * 0.8;
  const iw = ih * a;
  return (
    <div style={{...box, background: bg}}>
      <Img src={staticFile(src + '.png')} style={{position: 'absolute', left: inner / 2 - cx * iw, top: inner / 2 - cy * ih, width: iw, height: ih}} />
    </div>
  );
}

/** envelope 150×96 centred at (x, y): sender avatar on the left, "to" house on the right */
function Env({x, y, who, bad = false, sc = 1, rot = 0, op = 1, g = 0, gc = COL.yellow, fill = '#fff', avSc = 1, avOp = 1, stamp, fo = [1, 1, 1], fh = [0, 0, 0], children}: {x: number; y: number; who?: string | null; bad?: boolean; sc?: number; rot?: number; op?: number; g?: number; gc?: string; fill?: string; avSc?: number; avOp?: number; stamp?: string; fo?: number[]; fh?: number[]; children?: React.ReactNode}) {
  if (op <= 0 || sc <= 0.001) return null;
  const W = 150, H = 96;
  return (
    <div style={{position: 'absolute', left: x - W / 2, top: y - H / 2, width: W, height: H, opacity: Math.min(1, op), transform: `rotate(${rot}deg) scale(${sc})`, filter: glowF(gc, g)}}>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <rect x={3} y={6} width={W - 4} height={H - 4} rx={11} fill="rgba(33,41,63,0.10)" />
        <rect x={2} y={2} width={W - 4} height={H - 4} rx={11} fill={fill} stroke={bad ? DEN : NAVY} strokeWidth={bad ? 5.5 : 4} />
        <path d={`M10 10 L${W / 2} ${H * 0.52} L${W - 10} 10`} fill="none" stroke="#C3CBDB" strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round" />
        {fh[0] > 0.01 && <circle cx={42} cy={H / 2 + 4} r={36} fill={COL.yellow} opacity={0.85 * fh[0]} />}
        {fh[1] > 0.01 && <circle cx={W - 34} cy={H - 27} r={27} fill={COL.yellow} opacity={0.85 * fh[1]} />}
        {stamp && fh[2] > 0.01 && <rect x={W - 74} y={3} width={70} height={36} rx={8} fill={COL.yellow} opacity={0.85 * fh[2]} />}
        {stamp && (
          <g opacity={fo[2]}>
            <rect x={W - 69} y={8} width={60} height={26} rx={4} fill="#FFF1F1" stroke={DEN} strokeWidth={2.5} strokeDasharray="4 3" />
            <text x={W - 39} y={26} textAnchor="middle" fontFamily='Menlo, "DejaVu Sans Mono", monospace' fontWeight={800} fontSize={15.5} fill={DEN}>{stamp}</text>
          </g>
        )}
        <g transform={`translate(${W - 52} ${H - 44})`} opacity={fo[1]}>
          <path d="M2 15 L18 3 L34 15" fill={COL.coral} stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
          <rect x={7} y={14} width={22} height={19} fill="#FFE7B0" stroke={NAVY} strokeWidth={3} />
          <rect x={15} y={22} width={7} height={11} fill={NAVY} />
        </g>
      </svg>
      {who && <Av k={who} x={42} y={H / 2 + 4} d={56} sc={avSc} op={avOp * fo[0]} />}
      {children}
    </div>
  );
}

/** one rule (ACE) as a strip: number badge, Permit/Deny pill, avatar, optional ✓/✕ at the right end */
function Row({x, y, w = 360, h = 72, n, act, who, op = 1, g = 0, gc = COL.yellow, dim = 0, actP = 1, whoP = 1, mark, markP = 0, sy = 1, bg = '#FFFDF7'}: {x: number; y: number; w?: number; h?: number; n?: number; act?: 'Permit' | 'Deny' | null; who?: string | null; op?: number; g?: number; gc?: string; dim?: number; actP?: number; whoP?: number; mark?: 'ok' | 'no' | null; markP?: number; sy?: number; bg?: string}) {
  if (op <= 0 || sy <= 0.001) return null;
  const bd = Math.max(30, Math.round(h * 0.47));
  const fs = Math.max(26, Math.round(h * 0.4));
  const pw = Math.round(fs * 4.7), ph = Math.round(fs * 1.42);
  const ad = h - 16;
  const px = 10 + bd + 12;
  const flt = [dim > 0.01 ? `grayscale(${dim})` : '', glowF(gc, g) ?? ''].join(' ').trim();
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: Math.min(1, op) * (1 - 0.6 * dim), transform: `scaleY(${sy})`, filter: flt || undefined, fontFamily: FONT}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, background: bg, border: `3.5px solid ${NAVY}`, borderRadius: 16, boxSizing: 'border-box', boxShadow: '0 4px 0 rgba(33,41,63,0.10)'}} />
      {n !== undefined && (
        <div style={{position: 'absolute', left: 10, top: h / 2 - bd / 2, width: bd, height: bd, borderRadius: bd / 2, background: COL.yellow, border: `3px solid ${NAVY}`, boxSizing: 'border-box', textAlign: 'center', fontSize: Math.round(bd * 0.6), fontWeight: 900, color: NAVY, lineHeight: `${bd - 6}px`}}>{n}</div>
      )}
      {act && actP > 0.01 && (
        <div style={{position: 'absolute', left: px, top: h / 2 - ph / 2, width: pw, height: ph, borderRadius: ph / 2, background: act === 'Permit' ? PER : DEN, border: `3px solid ${NAVY}`, boxSizing: 'border-box', textAlign: 'center', fontSize: fs, fontWeight: 800, color: '#fff', lineHeight: `${ph - 6}px`, transform: `scale(${actP})`}}>{act}</div>
      )}
      {who && whoP > 0.01 && <Av k={who} x={px + pw + 14 + ad / 2} y={h / 2} d={ad} sc={whoP} />}
      {mark && markP > 0.01 && <Mk x={w - 12 - 18} y={h / 2} ok={mark === 'ok'} d={36} sc={markP} />}
    </div>
  );
}

/** doorway in a small facade: warm light inside, a donut sign, the leaf swings open (open 0..1) */
function Door({x0, y0, w, h, open = 0, light = 0, flash = 0, fc = DEN, op = 1}: {x0: number; y0: number; w: number; h: number; open?: number; light?: number; flash?: number; fc?: string; op?: number}) {
  if (op <= 0) return null;
  const fw = 12, ix = x0 + fw, iy = y0 + fw, iw = w - 2 * fw, ih = h - fw;
  const lw = iw * (1 - 0.84 * clamp01(open));
  const id = 'dg' + Math.round(x0) + '_' + Math.round(y0);
  return (
    <Svg op={op}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF4CC" />
          <stop offset="1" stopColor="#FFCF70" />
        </linearGradient>
      </defs>
      <rect x={x0 - 16} y={y0 - 16} width={w + 32} height={h + 16} rx={12} fill="#EADBC8" stroke={NAVY} strokeWidth={4} />
      <rect x={x0} y={y0} width={w} height={h} rx={6} fill="#8B5A3C" stroke={NAVY} strokeWidth={4} />
      <rect x={ix} y={iy} width={iw} height={ih} fill={`url(#${id})`} stroke={NAVY} strokeWidth={3} />
      {light > 0.01 && <rect x={ix} y={iy} width={iw} height={ih} fill="#FFFBE6" opacity={0.75 * Math.min(1, light)} />}
      <rect x={ix + 2} y={y0 + h - 30} width={iw - 4} height={28} fill="#E2AE62" opacity={0.75} />
      <g transform={`translate(${ix + iw / 2} ${iy + 64})`}>
        <circle r={22} fill="#F59AC0" stroke={NAVY} strokeWidth={3.5} />
        <circle r={8} fill="#FFE6A6" stroke={NAVY} strokeWidth={3} />
        {[[-12, -9, 30], [10, -12, -40], [13, 8, 60], [-9, 12, -20]].map(([dx, dy, r], i) => <rect key={i} x={dx - 4} y={dy - 1.5} width={8} height={3} rx={1.5} fill={[COL.yellow, COL.blue, '#fff', COL.teal][i]} transform={`rotate(${r} ${dx} ${dy})`} />)}
      </g>
      {flash > 0.01 && <rect x={ix} y={iy} width={iw} height={ih} fill={fc} opacity={Math.min(1, flash)} />}
      <rect x={ix} y={iy} width={lw} height={ih} fill="#C0804F" stroke={NAVY} strokeWidth={4} />
      {lw > 50 && (
        <g>
          <rect x={ix + lw * 0.16} y={iy + 22} width={lw * 0.68} height={ih * 0.36} rx={6} fill="none" stroke="#8B5A3C" strokeWidth={4} />
          <rect x={ix + lw * 0.16} y={iy + ih * 0.5} width={lw * 0.68} height={ih * 0.4} rx={6} fill="none" stroke="#8B5A3C" strokeWidth={4} />
          <circle cx={ix + lw - 18} cy={iy + ih * 0.52} r={7} fill={COL.yellow} stroke={NAVY} strokeWidth={3} />
        </g>
      )}
    </Svg>
  );
}

/** small ACL clipboard 64×80 with a number */
function Clip({x, y, n, tint = '#FFFBEF', sc = 1, op = 1, rot = 0, g = 0, gc = COL.yellow}: {x: number; y: number; n: string; tint?: string; sc?: number; op?: number; rot?: number; g?: number; gc?: string}) {
  if (op <= 0 || sc <= 0.001) return null;
  return (
    <svg width={64} height={80} style={{position: 'absolute', left: x - 32, top: y - 40, overflow: 'visible', opacity: Math.min(1, op), transform: `rotate(${rot}deg) scale(${sc})`, filter: glowF(gc, g)}}>
      <rect x={3} y={6} width={58} height={72} rx={8} fill="#B07A4F" stroke={NAVY} strokeWidth={3.5} />
      <rect x={9} y={14} width={46} height={58} rx={4} fill={tint} stroke={NAVY} strokeWidth={2.5} />
      <rect x={20} y={1} width={24} height={12} rx={4} fill="#AEB8CC" stroke={NAVY} strokeWidth={3} />
      <text x={32} y={40} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill={NAVY}>{n}</text>
      {[50, 58, 66].map((yy, i) => <rect key={i} x={15} y={yy - 2} width={i === 2 ? 22 : 34} height={4} rx={2} fill="#C2CCDC" />)}
    </svg>
  );
}

/* =================================================================== 1 BORDER: a new router lets everyone through */
const border: SceneDef = {
  id: 'border',
  tint: ['#EEF3FA', '#D6E2F3'],
  Stage: ({f}) => {
    const mp = C('b01.map'), ed = C('b01.edge'), nt = C('b01.net'), rt = C('b02.router'), ev = C('b02.env'), ask = C('s01.ask'), yes = C('b03.yes'), emp = C('b03.empty');
    const tcard = LE('b03') - 14; // the title card of the part comes: the top chips leave
    const sC = soft(f, mp), sR = soft(f, mp + 6), sP = soft(f, mp + 12);
    const lineP = prog(f, ed, 14);
    const pk: React.ReactNode[] = [];
    for (let e = nt, i = 0; e <= f; e += 10, i++) {
      const q = (f - e) / 22;
      if (q < 1) {
        pk.push(<Pk key={'a' + i} x={lerp(725, 850, q)} y={lerp(470, 560, q)} s={0.9} op={Math.min(1, q * 5)} />);
        continue;
      }
      if (e + 22 < ev) continue; // swallowed by the router before b02.env
      const q2 = (f - e - 26) / 24;
      if (q2 < 0 || q2 > 1) continue;
      const toOffice = i % 2 === 0;
      pk.push(<Pk key={'b' + i} x={lerp(1072, toOffice ? 1300 : 1185, q2)} y={lerp(toOffice ? 545 : 615, toOffice ? 470 : 700, q2)} s={0.9} op={Math.min(1, (1 - q2) * 5, q2 * 6)} />);
    }
    // the hacker's envelope
    let bx = 0, by = 0, bo = 0, bs = 0.6;
    if (f >= ask && f < yes + 8) {
      const t = prog(f, ask, 22);
      bx = lerp(540, 752, t); by = lerp(690, 642, t) - 40 * Math.sin(Math.PI * t) + (t >= 1 ? osc(f, 0.8, 4) : 0); bs = lerp(0.3, 0.6, t); bo = 1;
      if (f >= yes) { const u = prog(f, yes, 8); bx = lerp(752, 850, u); by = lerp(642, 590, u); bo = 1 - u; }
    } else if (f >= yes + 10 && f < emp + 3) {
      const u = prog(f, yes + 10, Math.max(8, emp - yes - 10));
      bx = lerp(1072, 1300, u); by = lerp(548, 472, u); bo = Math.min(1, (f - yes - 10) / 3);
    }
    const ring = f >= rt && f < rt + 40 ? (f - rt) / 40 : -1;
    const ofX = shake(f, emp + 2, 18, 9);
    const zeroOp = 1 - 0.85 * pulse(f, emp + 14, 2, 14);
    return (
      <>
        {/* the border line */}
        <Svg op={fadeIn(f, ed, 4)}>
          <line x1={960} y1={280} x2={960} y2={280 + 175 * clamp01(lineP * 1.6)} stroke="#F59E3B" strokeWidth={7} strokeDasharray="18 12" strokeLinecap="round" />
          {lineP > 0.62 && <line x1={960} y1={790} x2={960} y2={790 + 60 * clamp01((lineP - 0.62) / 0.38)} stroke="#F59E3B" strokeWidth={7} strokeDasharray="18 12" strokeLinecap="round" />}
          {f >= ed + 14 && f < ed + 44 && <circle cx={960} cy={lerp(280, 850, (f - ed - 14) / 30)} r={14} fill="#FFD27A" opacity={0.85} />}
        </Svg>
        <Pic src={L('internet_cloud')} x={560} y={470 - 60 * (1 - sC) + osc(f, 3, 3)} h={240} op={clamp01(sC * 1.6)} />
        {ring >= 0 && <Svg><circle cx={960} cy={580} r={130 + 70 * ring} fill="none" stroke={COL.yellow} strokeWidth={10 * (1 - ring)} opacity={1 - ring} /></Svg>}
        <Pic src={L('router')} x={960} y={580 - 60 * (1 - sR)} h={200} op={clamp01(sR * 1.6)} style={{filter: glowF(COL.yellow, pulse(f, rt, 2, 16))}} />
        <Pic src={L('office_pcs')} x={1420 + ofX} y={440 - 60 * (1 - sP)} h={130} op={clamp01(sP * 1.6)} style={{filter: f >= emp + 2 && f < emp + 30 ? glowF(DEN, 1 - (f - emp - 2) / 28) : undefined}} />
        <Pic src={K('factory')} x={1290} y={850 - 60 * (1 - sP)} h={260} bottom op={clamp01(sP * 1.6)} />
        <Pic src={K('hacker')} x={480} y={850 + 40 * (1 - soft(f, nt))} h={200} bottom op={fadeIn(f, nt, 8)} />
        <Pic src={PO('l02_4')} x={665} y={850 + 40 * (1 - soft(f, nt + 5))} h={140} bottom op={fadeIn(f, nt + 5, 8)} />
        {pk}
        <Env x={bx} y={by} who="hacker" bad sc={bs} op={bo} />
        <Burst f={f} at={emp + 2} x={1305} y={470} r={50} color={DEN} />
        {/* the empty rule list */}
        {f >= emp && (
          <svg width={122} height={160} style={{position: 'absolute', left: 1099, top: 280 + drop(f, emp, 80, 12), overflow: 'visible', opacity: fadeIn(f, emp, 4)}}>
            <rect x={3} y={8} width={116} height={150} rx={12} fill="#B07A4F" stroke={NAVY} strokeWidth={4} />
            <rect x={12} y={20} width={98} height={128} rx={6} fill="#FFFBEF" stroke={NAVY} strokeWidth={3} />
            <rect x={38} y={1} width={46} height={16} rx={5} fill="#AEB8CC" stroke={NAVY} strokeWidth={3} />
            <text x={61} y={88} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill="#9AA6C2" opacity={zeroOp}>0</text>
            <text x={61} y={116} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={NAVY}>rules</text>
            <text x={61} y={138} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={20} fill={GR}>правил</text>
          </svg>
        )}
        <Chip f={f} a={mp + 10} out={tcard} x={560} y={292} en="Internet" ru="интернет" />
        <Chip f={f} a={mp + 16} out={tcard} x={1420} y={320} en="Ponchik" ru="компания «Пончик»" />
        <Chip f={f} a={rt + 4} x={960} y={735} en="Router" ru="роутер" />
      </>
    );
  },
  bot: (f) => {
    const ed = C('b01.edge'), nt = C('b01.net'), rt = C('b02.router'), s1 = LS('s01'), yes = C('b03.yes'), emp = C('b03.empty');
    return B({
      pose: ps(f, [[0, 'explain'], [ed, 'point'], [nt + 20, 'explain'], [rt, 'point'], [s1, 'idle'], [yes, 'explain'], [emp + 6, 'point']]),
      emo: em(f, [[0, 'neutral'], [yes, 'think'], [emp, 'worried']]),
      gaze: gz(f, [[0, [560, 470]], [ed, [960, 400]], [nt, [560, 600]], [rt, [960, 580]], [s1, STU_EYE()], [yes, [960, 580]], [emp, [1160, 360]]]),
    });
  },
  stu: (f) => {
    const ask = C('s01.ask'), yes = C('b03.yes'), emp = C('b03.empty');
    return S({
      pose: ps(f, [[0, 'idle'], [ask, 'hand'], [yes, 'think'], [emp, 'shrug']]),
      emo: em(f, [[0, 'neutral'], [ask, 'think'], [yes, 'surprised'], [emp, 'worried']]),
      gaze: gz(f, [[0, [960, 580]], [ask, BOT_EYE()], [yes, [960, 580]], [emp, [1305, 470]]]),
      jump: hop(f, yes, 12, 18),
    });
  },
};

/* =================================================================== 2 DOORMAN: the list at the router's door */
const BRD = {x: 830, y: 500, w: 400, h: 480};
const RY = [412, 500];
const HIDY = 680;
const LANE = 1130;
const doorman: SceneDef = {
  id: 'doorman',
  tint: ['#F3F0FA', '#DFD8F2'],
  Stage: ({f}) => {
    const s0 = st('doorman');
    const dm = C('b04.doorman'), acl = Math.max(C('b04.acl'), s0 + 66), ln = C('b05.line'), pm = C('b06.permit'), dn = C('b06.deny'),
      top = C('b07.top'), mt = C('b07.match'), stp = C('b07.stop'), hk = C('b08.hack'), l1 = C('b08.l1'), bin = C('b08.bin'),
      sup = C('b09.sup'), l1s = C('b09.l1s'), l2 = C('b09.l2'), pas = C('b09.pass'), ask = C('s02.ask'), hid = C('b10.hidden'), all = C('b10.all'), imp = C('b10.implicit');
    const maxOut = dm + 22, dmIn = dm + 30;
    const brA = Math.max(dm + 40, s0 + 66);
    const brP = soft(f, brA);
    // envelopes in the checking lane
    const fly = (a: number): [number, number, number] => {
      const t = prog(f, a, 18);
      return [lerp(1440, LANE, t), 300 - 26 * Math.sin(Math.PI * t), lerp(0.35, 1, t)];
    };
    let e1: {x: number; y: number; s: number; o: number} | null = null;
    if (f >= top && f < bin + 15) {
      const [x, y0, s] = fly(top);
      let y = y0, sc = s, o = 1;
      if (f >= mt) y = lerp(300, RY[0], prog(f, mt, 12));
      if (f >= bin) { const u = clamp01((f - bin) / 14); y = lerp(RY[0], 800, u * u); sc = lerp(1, 0.42, u); o = u < 0.8 ? 1 : (1 - u) / 0.2; }
      e1 = {x, y, s: sc, o};
    }
    let e2: {x: number; y: number; s: number; o: number} | null = null;
    if (f >= sup && f < pas + 28) {
      const [x0, y0, s] = fly(sup);
      let x = x0, y = y0, sc = s, o = 1;
      if (f >= l1s) y = lerp(300, RY[0], prog(f, l1s, 12));
      if (f >= l2) y = lerp(RY[0], RY[1], prog(f, l2, 12));
      x += shake(f, l1s + 14, 14, 8);
      if (f >= pas + 6) { const u = prog(f, pas + 6, 18); x = lerp(LANE, 1395, u); y = lerp(RY[1], 660, u) - 40 * Math.sin(Math.PI * u); sc = lerp(1, 0.5, u); o = u < 0.75 ? 1 : (1 - u) / 0.25; }
      e2 = {x, y, s: sc, o};
    }
    let e3: {x: number; y: number; s: number; o: number} | null = null;
    if (f >= ask && f < imp + 20) {
      const [x, y0, s] = fly(ask);
      let y = y0, sc = s, o = 1;
      if (f >= hid) y = mv(f, [[hid, LANE, 300], [hid, LANE, RY[0], 10], [hid + 14, LANE, RY[1], 10], [hid + 28, LANE, 590, 10]])[1];
      if (f >= all + 6) y = lerp(590, HIDY, prog(f, all + 6, 12));
      if (f >= imp + 4) { const u = clamp01((f - imp - 4) / 14); y = lerp(HIDY, 800, u * u); sc = lerp(1, 0.42, u); o = u < 0.8 ? 1 : (1 - u) / 0.2; }
      e3 = {x, y, s: sc, o};
    }
    // row states
    const rowIn = (i: number) => prog(f, ln + 8 * i, 12);
    const r1g = f >= mt + 10 && f < l1 ? 1 : f >= l1 && f < bin + 6 ? 0.6 + 0.4 * Math.abs(Math.sin((f - l1) / 5)) : 0;
    const r1c = f >= l1 ? DEN : COL.yellow;
    const r1x = win(f, l1s + 10, l2) || win(f, hid + 8, hid + 26);
    const r2x = win(f, hid + 22, hid + 40);
    const r2dim = f >= stp && f < bin ? clamp01((f - stp) / 8) : 0;
    const r2ok = win(f, l2 + 10, pas + 24);
    const hidOp = fadeIn(f, hid + 30, 10);
    const hidTxt = prog(f, all, 14);
    const hidG = f >= all + 18 && f < imp + 16 ? 1 : 0;
    const doorOpen = prog(f, pas, 10) - prog(f, pas + 30, 10);
    const binRot = shake(f, bin + 12, 16, 7) + shake(f, imp + 16, 16, 7);
    const noteP = pop(f, ln + 16);
    return (
      <>
        {/* Max puts the doorman in place */}
        {f < maxOut + 8 && <Pic src={K('max')} x={500} y={850} h={300} bottom sc={pop(f, dm)} rot={f >= dm + 6 && f < dm + 18 ? 5 * Math.sin(((f - dm - 6) / 12) * Math.PI * 2) : 0} op={outF(f, maxOut, 8)} />}
        {f >= dmIn && <Pic src={L('doorman')} x={500} y={850 + drop(f, dmIn, 80, 12) + osc(f, 2.6, 2)} h={330} bottom op={fadeIn(f, dmIn, 5)} />}
        {/* the giant list board on an easel */}
        {brP > 0.01 && (
          <Grp sc={brP} op={clamp01(brP * 1.5)} ox={BRD.x} oy={850}>
            <Svg>
              <line x1={700} y1={700} x2={668} y2={850} stroke="#8B5A3C" strokeWidth={14} strokeLinecap="round" />
              <line x1={960} y1={700} x2={992} y2={850} stroke="#8B5A3C" strokeWidth={14} strokeLinecap="round" />
              <rect x={BRD.x - BRD.w / 2} y={BRD.y - BRD.h / 2} width={BRD.w} height={BRD.h} rx={26} fill="#B07A4F" stroke={NAVY} strokeWidth={5} />
              <rect x={BRD.x - BRD.w / 2 + 18} y={BRD.y - BRD.h / 2 + 30} width={BRD.w - 36} height={BRD.h - 48} rx={10} fill="#FFFBEF" stroke={NAVY} strokeWidth={3.5} />
              <rect x={BRD.x - 70} y={BRD.y - BRD.h / 2 - 14} width={140} height={40} rx={10} fill="#AEB8CC" stroke={NAVY} strokeWidth={4} />
              <circle cx={BRD.x} cy={BRD.y - BRD.h / 2 - 2} r={8} fill="#fff" stroke={NAVY} strokeWidth={3} />
            </Svg>
            <div style={{position: 'absolute', left: BRD.x - 160, top: 292, width: 320, textAlign: 'center', fontFamily: FONT, clipPath: `inset(0 ${100 - 100 * prog(f, acl, 16)}% 0 0)`}}>
              <div style={{fontSize: 38, fontWeight: 900, color: NAVY, lineHeight: 1}}>ACL</div>
              <div style={{fontSize: 22, fontWeight: 600, color: GR, lineHeight: 1.3}}>список правил</div>
            </div>
          </Grp>
        )}
        <Row x={BRD.x} y={RY[0] - 30 * (1 - rowIn(0))} n={1} act="Deny" who="hacker" actP={pop(f, dn)} whoP={pop(f, dn + 6)} op={rowIn(0)} g={Math.max(r1g, 0.8 * pulse(f, ln + 14, 1, 16), 0.9 * pulse(f, l1s + 2, 1, 12))} gc={f >= l1s && f < l2 ? '#9AA6C2' : r1c} mark="no" markP={r1x ? pop(f, r1x && f < hid ? l1s + 10 : hid + 8) : 0} />
        <Row x={BRD.x} y={RY[1] - 30 * (1 - rowIn(1))} n={2} act="Permit" who="supplier" actP={pop(f, pm)} whoP={pop(f, pm + 6)} op={rowIn(1)} dim={r2dim} g={Math.max(r2ok, 0.8 * pulse(f, ln + 14, 1, 16))} gc={r2ok ? PER : COL.yellow} mark={r2ok ? 'ok' : r2x ? 'no' : null} markP={r2ok ? pop(f, l2 + 10) : r2x ? pop(f, hid + 22) : 0} />
        {/* the hidden last line: deny any */}
        {hidOp > 0 && (
          <div style={{position: 'absolute', left: BRD.x - 180, top: HIDY - 36, width: 360, height: 72, opacity: hidOp, border: `4px dashed ${hidG ? DEN : '#9AA6C2'}`, borderRadius: 16, boxSizing: 'border-box', background: hidG ? 'rgba(229,72,77,0.12)' : 'rgba(255,255,255,0.4)', textAlign: 'center', fontFamily: FONT, filter: glowF(DEN, hidG * (0.6 + 0.4 * Math.sin(f / 4)))}}>
            <div style={{clipPath: `inset(0 ${100 - 100 * hidTxt}% 0 0)`, paddingTop: 5}}>
              <div style={{fontSize: 27, fontWeight: 800, color: DEN, lineHeight: 1.05}}>deny any</div>
              <div style={{fontSize: 20, fontWeight: 600, color: GR, lineHeight: 1.2}}>всем остальным нельзя</div>
            </div>
          </div>
        )}
        {/* note on the paper: each line is one ACE */}
        {f >= ln + 16 && f < top + 8 && (
          <div style={{position: 'absolute', left: BRD.x, top: 592, transform: `translate(-50%,-50%) scale(${noteP})`, opacity: outF(f, top, 8), textAlign: 'center', fontFamily: FONT, whiteSpace: 'nowrap'}}>
            <div style={{fontSize: 30, fontWeight: 900, color: COL.purple, lineHeight: 1.05}}>each line = ACE</div>
            <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.25}}>каждая строка списка</div>
          </div>
        )}
        {/* door, router sign, small internet, bin */}
        {brP > 0.01 && (
          <>
            <Door x0={1300} y0={490} w={190} h={360} open={doorOpen} light={pulse(f, pas + 26, 1, 20)} op={clamp01(soft(f, brA + 5) * 1.5)} />
            <Pic src={L('router')} x={1395} y={430} h={70} sc={pop(f, brA + 10)} />
            <Pic src={L('internet_cloud')} x={1460} y={300 + osc(f, 3, 3)} h={90} sc={pop(f, brA + 15)} />
          </>
        )}
        {e1 && <Env x={e1.x} y={e1.y} who="hacker" bad sc={e1.s} op={e1.o} avSc={1 + 0.2 * pulse(f, hk, 2, 12)} g={f >= l1 && f < bin ? 0.8 : 0} gc={DEN} />}
        {e2 && <Env x={e2.x} y={e2.y} who="supplier" sc={e2.s} op={e2.o} g={win(f, l2 + 10, pas + 6)} gc={PER} />}
        {e3 && <Env x={e3.x} y={e3.y} who="stranger" fill="#F1F2F6" sc={e3.s} op={e3.o} g={f >= all + 18 && f < imp + 4 ? 0.8 : 0} gc={DEN} />}
        {brP > 0.01 && <Pic src={PO('l04_5')} x={LANE} y={850} h={100} bottom sc={pop(f, brA + 12)} rot={binRot} />}
        {f >= top + 18 && f < mt + 6 && (
          <Svg op={0.4 + 0.6 * Math.abs(Math.sin((f - top) / 5))}>
            <path d={`M ${LANE - 20} 360 L ${LANE + 20} 360 L ${LANE} 384 Z`} fill={COL.yellow} stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
          </Svg>
        )}
        <TC f={f} a={acl} out={top - 4} term="ACL — Access Control List" def="A sequential list of permit or deny statements (ACEs) that filter packets by the packet header." hl={['sequential list of permit or deny', 'packet header']} ru="список правил: какой пакет пропустить, какой — нет" />
        <TC f={f} a={top} out={imp - 4} term="Top-down, first match" def="Each packet is compared with the ACEs in order; after the first match the rest is not checked." hl={['in order', 'first match']} ru="сверху вниз; первое совпадение решает" />
        <TC f={f} a={imp} term="Implicit deny" def="The hidden last ACE is deny any: traffic that matched nothing is dropped." hl={['deny any']} ru="невидимая последняя строка: всем остальным нельзя" />
      </>
    );
  },
  bot: (f) => {
    const dm = C('b04.doorman'), acl = C('b04.acl'), pm = C('b06.permit'), top = C('b07.top'), bin = C('b08.bin'), l2 = C('b09.l2'), s2 = LS('s02'), hid = C('b10.hidden'), imp = C('b10.implicit');
    return B({
      pose: ps(f, [[0, 'explain'], [acl, 'point'], [pm + 20, 'explain'], [top, 'point'], [bin, 'point'], [l2, 'explain'], [s2, 'idle'], [hid, 'explain'], [imp, 'point']]),
      emo: em(f, [[0, 'neutral'], [bin, 'happy'], [l2, 'neutral'], [imp, 'proud']]),
      gaze: gz(f, [[0, [500, 650]], [acl, [830, 330]], [pm, [830, 500]], [top, [1130, 320]], [bin, [1130, 790]], [l2, [1130, 500]], [s2, STU_EYE()], [hid, [830, 680]]]),
    });
  },
  stu: (f) => {
    const ln = C('b05.line'), bin = C('b08.bin'), pas = C('b09.pass'), ask = C('s02.ask'), imp = C('b10.implicit');
    return S({
      pose: ps(f, [[0, 'idle'], [ln, 'think'], [bin, 'idle'], [pas, 'thumb'], [ask, 'hand'], [imp, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [ln, 'think'], [bin, 'surprised'], [pas, 'happy'], [ask, 'think'], [imp, 'happy']]),
      gaze: gz(f, [[0, [830, 450]], [bin, [1130, 790]], [pas, [1395, 650]], [ask, BOT_EYE()], [C('b10.hidden'), [830, 680]]]),
      jump: hop(f, bin, 12, 16) + hop(f, imp, 14, 22),
    });
  },
};

/* =================================================================== 3 ORDER: the sorting cabinet */
const CBX = 980, CBL = 790, CBR = 1170;
const SY = [392, 532, 672, 812]; // shelf strips (3 = the hidden floor: deny any)
const restY = (k: number) => SY[k] - 64;
const CHX = 722, RLX = 1216;
const ESC = 0.56;
type Jn = {who: string; bad?: boolean; fly: number; land: number[]; sh: number[]; out: number; ex: 'L' | 'R'};
type JP = {x: number; y: number; r: number; s: number; o: number; layer: 0 | 1 | 2};
const TAN12 = Math.tan((12 * Math.PI) / 180);
const jTimes = (j: Jn) => {
  const ry = restY(j.sh[j.sh.length - 1]);
  const tR = j.out + 20;
  const tD = tR + Math.max(4, Math.round((735 - (ry + 60)) / 30));
  return {ry, tR, tD, tE: tD + 9};
};
function jPos(f: number, j: Jn): JP | null {
  if (f < j.fly) return null;
  if (f < j.fly + 16) {
    const t = prog(f, j.fly, 16);
    return {x: lerp(615, CBX, t), y: lerp(330, 264, t) - 26 * Math.sin(Math.PI * t), r: 0, s: lerp(0.3, ESC, t), o: Math.min(1, t * 4), layer: 1};
  }
  let y = 264;
  for (let i = 0; i < j.sh.length; i++) {
    const a = j.land[i] - 8;
    if (f < a) return {x: CBX, y, r: 0, s: ESC, o: 1, layer: 1};
    if (f < j.land[i]) { const t = (f - a) / 8; return {x: CBX, y: lerp(y, restY(j.sh[i]), t * t), r: 0, s: ESC, o: 1, layer: i > 0 ? 0 : 1}; }
    y = restY(j.sh[i]);
  }
  const {ry, tR, tD, tE} = jTimes(j);
  const dir = j.ex === 'R' ? 1 : -1;
  if (f < j.out) return {x: CBX, y: ry, r: 0, s: ESC, o: 1, layer: 1};
  if (f < j.out + 6) return {x: CBX, y: ry, r: 12 * dir * prog(f, j.out, 6), s: ESC, o: 1, layer: 1};
  const wallX = j.ex === 'R' ? CBR : CBL;
  if (f < j.out + 14) {
    const t = (f - j.out - 6) / 8;
    const x = lerp(CBX, wallX, t * t);
    return {x, y: ry + Math.abs(x - CBX) * TAN12, r: 12 * dir, s: ESC, o: 1, layer: 1};
  }
  const sx = j.ex === 'R' ? RLX : CHX;
  if (f < tR) { const t = prog(f, j.out + 14, 6); return {x: lerp(wallX, sx, t), y: lerp(ry + 40, ry + 60, t), r: lerp(12 * dir, 90 * dir, t), s: lerp(ESC, 0.5, t), o: 1, layer: 2}; }
  if (f < tD) { const t = clamp01((f - tR) / (tD - tR)); return {x: sx, y: lerp(ry + 60, 735, t * t), r: 90 * dir, s: 0.5, o: 1, layer: 2}; }
  if (f < tE) {
    const t = (f - tD) / 9;
    if (j.ex === 'R') return {x: lerp(RLX, 1350, t), y: lerp(735, 790, t), r: lerp(90, 0, t), s: lerp(0.5, 0.4, t), o: 1 - t * t, layer: 2};
    return {x: CHX, y: lerp(735, 800, t), r: -90, s: lerp(0.5, 0.36, t), o: 1 - t * t, layer: 2};
  }
  return null;
}
const order: SceneDef = {
  id: 'order',
  tint: ['#FFF4EC', '#F9DFCB'],
  Stage: ({f}) => {
    const ord = C('b11.order'), wr = C('b11.wrong'), add = C('b12.add'), bot = C('b12.bottom'), come = C('b13.come'), first = C('b13.first'), inn = C('b13.in'),
      shock = C('s03.shock'), nev = C('b14.never'), rule = C('b14.rule'), gen = C('b14.general'), guess = C('s04.guess'), none = C('b15.none'), hid = C('b15.hid'), need = C('b15.need');
    const g0 = Math.max(gen, rule + 40);
    const n5 = none + 26;
    const fl5 = Math.max(hid + 4, n5 + 64);
    const J: Jn[] = [
      {who: 'hacker', bad: true, fly: come, land: [Math.max(first, come + 24)], sh: [0], out: Math.max(inn, come + 30), ex: 'R'},
      {who: 'hacker', bad: true, fly: rule + 12, land: [rule + 36], sh: [0], out: rule + 44, ex: 'L'},
      {who: 'supplier', fly: g0, land: [g0 + 24, g0 + 38], sh: [0, 1], out: g0 + 46, ex: 'R'},
      {who: 'hacker', bad: true, fly: none, land: [none + 24], sh: [0], out: none + 32, ex: 'L'},
      {who: 'supplier', fly: n5, land: [n5 + 24, n5 + 38, n5 + 52, fl5], sh: [0, 1, 2, 3], out: fl5 + 12, ex: 'L'},
      {who: 'supplier', fly: need, land: [need + 24, need + 34, need + 44], sh: [0, 1, 2], out: need + 50, ex: 'R'},
    ];
    // shelf contents by phase
    const flipT = (a: number) => (f >= a && f < a + 10 ? Math.abs(Math.cos(((f - a) / 10) * Math.PI)) : 1);
    type SC = {act: 'Permit' | 'Deny' | null; who: string | null};
    const phase = f < rule + 5 ? 0 : f < guess + 5 ? 1 : 2;
    const content: SC[] = phase === 0
      ? [{act: 'Permit', who: 'crowd'}, {act: f >= bot ? 'Deny' : null, who: f >= bot ? 'hacker' : null}, {act: null, who: null}]
      : phase === 1
        ? [{act: 'Deny', who: 'hacker'}, {act: 'Permit', who: 'crowd'}, {act: null, who: null}]
        : [{act: 'Deny', who: 'hacker'}, {act: 'Deny', who: 'stranger'}, {act: f >= need ? 'Permit' : null, who: f >= need ? 'supplier' : null}];
    const sy = [flipT(rule) * flipT(guess), flipT(rule) * flipT(guess), 1];
    // per-shelf effects from the journeys
    const tilt = [0, 0, 0, 0], g = [0, 0, 0, 0], gcol = [COL.yellow, COL.yellow, COL.yellow, COL.yellow], xm = [0, 0, 0, 0], gap = [0, 0, 0, 0];
    let doorOpen = 0, doorFlash = 0, doorC = DEN, binRot = 0;
    for (const j of J) {
      const last = j.sh.length - 1, k = j.sh[last], dir = j.ex === 'R' ? 1 : -1;
      tilt[k] += 12 * dir * (prog(f, j.out, 6) - prog(f, j.out + 14, 8));
      const matchC = j.ex === 'R' ? PER : DEN;
      if (f >= j.land[last] && f < j.out + 14) { g[k] = Math.max(g[k], 1); gcol[k] = matchC; }
      for (let i = 0; i < last; i++) {
        const s = j.sh[i];
        if (f >= j.land[i] + 2 && f < j.land[i + 1] - 2) xm[s] = Math.max(xm[s], pop(f, j.land[i] + 2));
        if (f >= j.land[i + 1] - 10 && f < j.land[i + 1] - 1) gap[s] = 1;
        if (f >= j.land[i] && f < j.land[i] + 10) { g[s] = Math.max(g[s], 0.7); gcol[s] = '#9AA6C2'; }
      }
      const {tD, tE} = jTimes(j);
      if (j.ex === 'R') {
        doorOpen = Math.max(doorOpen, prog(f, tD - 4, 6) - prog(f, tE + 6, 8));
        if (f >= tE - 2 && f < tE + 22) { doorFlash = Math.max(doorFlash, (1 - (f - tE + 2) / 24) * 0.75); doorC = j.bad ? DEN : PER; }
      } else binRot += shake(f, tE - 2, 16, 7);
    }
    const shock2 = pulse(f, shock, 2, 10);
    const s2grey = f >= nev && f < rule + 5 ? clamp01((f - nev) / 10) : 0;
    const floorOn = f >= hid;
    const flTxt = prog(f, hid, 14);
    const maxY = 850 + (f >= add && f < bot ? osc(f, 0.5, 3) : 0) + hop(f, inn + 18, 16, 22);
    const maxR = shake(f, inn + 18, 18, 6) + (f >= rule && f < rule + 24 ? 4 * Math.sin(((f - rule) / 12) * Math.PI * 2) : 0);
    const cabP = soft(f, ord, 120);
    const jp = J.map((j) => jPos(f, j));
    const envOf = (p: JP | null, j: Jn, key: number) => (p ? <Env key={key} x={p.x} y={p.y} who={j.who} bad={j.bad} sc={p.s} rot={p.r} op={p.o} /> : null);
    return (
      <>
        <Pic src={L('internet_cloud')} x={560} y={330 + osc(f, 3, 3)} h={90} sc={pop(f, ord + 8)} />
        <Pic src={K('max')} x={480} y={maxY} h={280} bottom sc={pop(f, ord + 4)} rot={maxR} />
        {/* chute (deny) on the left, rail (permit) on the right */}
        <Svg op={fadeIn(f, ord + 6, 10)}>
          <rect x={CHX - 22} y={330} width={44} height={410} rx={12} fill="#F4D6C8" stroke={NAVY} strokeWidth={4} />
          <line x1={CHX} y1={344} x2={CHX} y2={726} stroke="#E8B9A6" strokeWidth={6} strokeDasharray="10 12" />
          <rect x={RLX - 22} y={330} width={44} height={410} rx={12} fill="#D7EEDC" stroke={NAVY} strokeWidth={4} />
          <line x1={RLX} y1={344} x2={RLX} y2={726} stroke="#A9D8B3" strokeWidth={6} strokeDasharray="10 12" />
          <path d={`M ${RLX - 10} 722 Q ${RLX + 30} 790 1342 792`} fill="none" stroke={NAVY} strokeWidth={14} strokeLinecap="round" />
          <path d={`M ${RLX - 10} 722 Q ${RLX + 30} 790 1342 792`} fill="none" stroke="#D7EEDC" strokeWidth={7} strokeLinecap="round" />
        </Svg>
        <Door x0={1330} y0={510} w={170} h={340} open={doorOpen} flash={doorFlash} fc={doorC} op={fadeIn(f, ord + 8, 10)} />
        <Pic src={L('router')} x={1415} y={430} h={70} sc={pop(f, ord + 12)} />
        {/* the cabinet */}
        <Grp sc={1} dy={(1 - cabP) * 60} op={clamp01(cabP * 1.4)}>
          <Svg>
            <rect x={CBL} y={248} width={CBR - CBL} height={602} rx={16} fill="#F6E7D2" stroke={NAVY} strokeWidth={5} />
            <rect x={CBL} y={248} width={20} height={602} fill="#B07A4F" stroke={NAVY} strokeWidth={4} />
            <rect x={CBR - 20} y={248} width={20} height={602} fill="#B07A4F" stroke={NAVY} strokeWidth={4} />
            {SY.map((y, k) => (
              <g key={k}>
                <rect x={CBL + 2} y={y - 98} width={16} height={66} fill="#5B3B26" />
                <rect x={CBR - 18} y={y - 98} width={16} height={66} fill="#5B3B26" />
              </g>
            ))}
            <path d={`M ${CBX - 100} 252 L ${CBX + 100} 252 L ${CBX + 46} 292 L ${CBX - 46} 292 Z`} fill="#E3C9A8" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
          </Svg>
        </Grp>
        {/* envelopes falling through a shelf pass behind its strip */}
        {jp.map((p, i) => (p && p.layer === 0 ? envOf(p, J[i], i) : null))}
        {[0, 1, 2].map((k) => {
          const c = content[k];
          const wrIn = k === 0 ? prog(f, wr, 14) : k === 1 ? (phase === 0 ? prog(f, bot, 14) : 1) : phase === 2 && f >= need ? prog(f, need, 14) : 1;
          return (
            <React.Fragment key={k}>
              <Row x={CBX} y={SY[k]} w={320} h={62} n={k + 1} act={c.act} who={c.who} actP={c.act ? clamp01(wrIn * 1.5) : 0} whoP={c.who ? clamp01(wrIn * 1.5 - 0.3) : 0} op={cabP} sy={sy[k]} dim={k === 1 ? s2grey : 0} g={Math.max(g[k], k === 1 ? shock2 : 0)} gc={k === 1 && shock2 > 0.05 ? DEN : gcol[k]} mark="no" markP={xm[k]} />
            </React.Fragment>
          );
        })}
        {/* the hidden floor: deny any */}
        <div style={{position: 'absolute', left: CBX - 160, top: SY[3] - 31, width: 320, height: 62, opacity: cabP * (floorOn ? 1 : 0.35), border: `4px dashed ${floorOn ? DEN : '#C9B79F'}`, borderRadius: 14, boxSizing: 'border-box', background: floorOn ? 'rgba(229,72,77,0.10)' : 'transparent', textAlign: 'center', fontFamily: FONT, filter: glowF(DEN, g[3])}}>
          <div style={{clipPath: `inset(0 ${100 - 100 * flTxt}% 0 0)`, paddingTop: 3}}>
            <div style={{fontSize: 26, fontWeight: 800, color: DEN, lineHeight: 1.05}}>deny any</div>
            <div style={{fontSize: 20, fontWeight: 600, color: GR, lineHeight: 1.15}}>всем остальным нельзя</div>
          </div>
        </div>
        {/* trays (the envelopes lie on them); they tilt, and open in the middle as trapdoors */}
        <Svg op={cabP}>
          {SY.map((y, k) => (
            <g key={k} transform={`rotate(${tilt[k]} ${CBX} ${y - 34})`}>
              <rect x={CBX - 160} y={y - 40} width={320} height={8} rx={3} fill="#C99263" stroke={NAVY} strokeWidth={3} />
              {gap[k] > 0 && <rect x={CBX - 52} y={y - 41} width={104} height={10} fill="#3A2A20" />}
            </g>
          ))}
        </Svg>
        {/* envelopes on the shelves */}
        {jp.map((p, i) => (p && p.layer === 1 ? envOf(p, J[i], i) : null))}
        {/* envelopes on the chute / rail, then the bin in front of them */}
        {jp.map((p, i) => (p && p.layer === 2 ? envOf(p, J[i], i) : null))}
        <Pic src={PO('l04_5')} x={CHX} y={850} h={110} bottom sc={pop(f, ord + 10)} rot={binRot} />
        {/* pencil writes the new line at the bottom */}
        {f >= add && f < bot + 10 && (
          <Svg op={outF(f, bot + 2, 8)}>
            <g transform={`translate(${CBX - 60 + 70 * Math.sin((f - add) / 4)} ${SY[1] - 6}) rotate(-35)`}>
              <rect x={-8} y={-70} width={16} height={62} rx={3} fill={COL.yellow} stroke={NAVY} strokeWidth={3} />
              <rect x={-8} y={-80} width={16} height={12} rx={3} fill="#F59AC0" stroke={NAVY} strokeWidth={3} />
              <path d="M -8 -8 L 0 8 L 8 -8 Z" fill="#F3D7B0" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
            </g>
          </Svg>
        )}
        {/* cobweb: the deny line is never reached */}
        {f >= nev && f < rule + 8 && (
          <Svg op={outF(f, rule, 8)}>
            <g transform={`translate(${CBR - 20} ${SY[0] + 33}) scale(${-prog(f, nev, 16)}, ${prog(f, nev, 16)})`}>
              {[16, 30, 44].map((r, i) => <path key={i} d={`M ${r} 0 Q ${r * 0.8} ${r * 0.8} 0 ${r}`} fill="none" stroke="#8C96AA" strokeWidth={2.5} />)}
              {[0, 30, 60, 90].map((a, i) => <line key={'l' + i} x1={0} y1={0} x2={48 * Math.cos((a * Math.PI) / 180)} y2={48 * Math.sin((a * Math.PI) / 180)} stroke="#8C96AA" strokeWidth={2.5} />)}
            </g>
          </Svg>
        )}
        <Chip f={f} a={bot + 4} out={inn + 10} x={530} y={470} en="new ACE → bottom" ru="новая строка — в конец" />
        <TC f={f} a={bot} out={rule - 4} term="New ACE → bottom" def="New statements are added to the bottom of an existing ACL." hl={['added to the bottom']} ru="новая строка встаёт в конец списка" />
        <TC f={f} a={rule} out={need - 4} term="Most specific first" def="Filter from the most specific to the most generic: deny one host, then permit the rest." hl={['most specific', 'most generic']} ru="сначала точное правило, потом общее" />
        <TC f={f} a={need} term="At least one permit" def="An ACL with no permit statement denies all traffic." hl={['no permit', 'denies all']} ru="без permit не пройдёт никто" />
      </>
    );
  },
  bot: (f) => {
    const wr = C('b11.wrong'), bot = C('b12.bottom'), inn = C('b13.in'), s3 = LS('s03'), nev = C('b14.never'), rule = C('b14.rule'), s4 = LS('s04'), none = C('b15.none'), need = C('b15.need');
    return B({
      pose: ps(f, [[0, 'explain'], [wr, 'point'], [bot, 'point'], [inn, 'think'], [s3, 'idle'], [nev, 'explain'], [rule, 'cheer'], [rule + 40, 'explain'], [s4, 'idle'], [none, 'point'], [need, 'explain']]),
      emo: em(f, [[0, 'neutral'], [inn, 'worried'], [rule, 'happy'], [s4, 'neutral'], [need, 'proud']]),
      gaze: gz(f, [[0, [980, 450]], [wr, [980, 392]], [bot, [980, 532]], [inn, [1400, 700]], [s3, STU_EYE()], [nev, [980, 532]], [rule, [980, 420]], [s4, STU_EYE()], [none, [722, 760]], [need, [980, 672]]]),
    });
  },
  stu: (f) => {
    const inn = C('b13.in'), shock = C('s03.shock'), rule = C('b14.rule'), guess = C('s04.guess'), none = C('b15.none'), need = C('b15.need');
    return S({
      pose: ps(f, [[0, 'idle'], [shock, 'panic'], [rule, 'think'], [guess, 'hand'], [none, 'shrug'], [need, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [inn, 'surprised'], [shock, 'worried'], [rule, 'think'], [none, 'worried'], [need, 'happy']]),
      gaze: gz(f, [[0, [980, 450]], [inn + 20, [1400, 700]], [shock, BOT_EYE()], [rule, [980, 420]], [guess, BOT_EYE()], [none, [980, 600]], [need, [1400, 700]]]),
      jump: hop(f, inn + 20, 12, 20) + hop(f, shock, 14, 26),
    });
  },
};

/* =================================================================== 4 DOORS: interface and direction */
const DLY = [548, 622]; // upper lane = into the router, lower lane = out of it
const DRH = 270; // router height
const DCL = 640, DOF = 1272; // cable ends at the cloud and at the office
const doors: SceneDef = {
  id: 'doors',
  tint: ['#EAF6F2', '#CDEBE0'],
  Stage: ({f}) => {
    const pt = C('b16.ports'), nets = C('b16.nets'), hang = C('b17.hang'), inn = C('b17.in'), out = C('b17.out'), one = C('b18.one');
    const rtW = wOf(L('router'), DRH);
    const rL = 960 - rtW / 2 + 10, rR = 960 + rtW / 2 - 10;
    const cab = prog(f, pt + 6, 12);
    // clipboard 10: inbound lane, then outbound lane
    const c10 = f < hang ? null : mv(f, [[hang, 720, 420], [hang, 720, 494, 12], [out, 720, 676, 16, 90]]);
    const c10y = f >= hang && f < hang + 12 ? 494 + drop(f, hang, 80, 12) : c10 ? c10[1] : 0;
    const onIn = f >= hang + 12 && f < out;
    const onOut = f >= out + 16;
    // clipboard 11 bounces off, clipboard 12 goes to another interface
    const c11 = f >= one && f < one + 40 ? mv(f, [[one, 470, 774], [one, 668, 680, 14, 50], [one + 16, 536, 776, 14, 30]]) : null;
    const c12 = f >= one + 34 ? mv(f, [[one + 34, 1188, 420], [one + 34, 1188, 494, 12]]) : null;
    const lanes: [number, number, number, number, boolean][] = [
      // x0, x1, y, emission offset, paused at the clipboard?
      [DCL, rL, DLY[0], 0, false], [rL, DCL, DLY[1], 5, false], [DOF, rR, DLY[0], 9, false], [rR, DOF, DLY[1], 3, false],
    ];
    const pk: React.ReactNode[] = [];
    lanes.forEach(([x0, x1, y, off], li) => {
      for (let e = nets + off, i = 0; e <= f; e += 14, i++) {
        const tt = f - e, d = 34;
        const tc = (d * (720 - x0)) / (x1 - x0);
        const passT = e + tc;
        const paused = (li === 0 && passT >= hang + 12 && passT < out) || (li === 1 && passT >= out + 16);
        let t = tt;
        if (paused && tt > tc) t = tt < tc + 6 ? tc : tt - 6;
        if (t > d) continue;
        const x = lerp(x0, x1, t / d);
        pk.push(<Pk key={li * 1000 + i} x={x} y={y} s={0.8} op={Math.min(1, t / 4, (d - t) / 4)} c={paused && tt > tc && tt < tc + 6 ? COL.yellow : COL.blue} />);
      }
    });
    const flash10 = (() => {
      for (let li = 0; li < 2; li++) {
        const [x0, x1, , off] = lanes[li];
        for (let e = nets + off; e <= f; e += 14) {
          const tc = (34 * (720 - x0)) / (x1 - x0);
          const passT = e + tc;
          const paused = (li === 0 && passT >= hang + 12 && passT < out) || (li === 1 && passT >= out + 16);
          if (paused && f >= passT && f < passT + 6) return 1;
        }
      }
      return 0;
    })();
    const tips = pulse(f, pt + 18, 3, 12);
    return (
      <>
        {/* cables: two lanes each */}
        <Svg op={cab > 0 ? 1 : 0}>
          {[[rL, DCL], [rR, DOF]].map(([xa, xb], s) => (
            <g key={s}>
              {DLY.map((y, k) => {
                const xe = lerp(xa, xb, cab);
                return (
                  <g key={k}>
                    <line x1={xa} y1={y} x2={xe} y2={y} stroke={NAVY} strokeWidth={18} strokeLinecap="round" />
                    <line x1={xa} y1={y} x2={xe} y2={y} stroke={k === 0 ? '#7FB7FF' : '#9FE0C8'} strokeWidth={10} strokeLinecap="round" />
                  </g>
                );
              })}
              {cab >= 1 && DLY.map((y, k) => {
                const goRight = (s === 0) === (k === 0);
                const cx = (xa + xb) / 2 + (s === 0 ? -30 : 30);
                return <path key={'h' + k} d={goRight ? `M ${cx - 7} ${y - 9} L ${cx + 5} ${y} L ${cx - 7} ${y + 9}` : `M ${cx + 7} ${y - 9} L ${cx - 5} ${y} L ${cx + 7} ${y + 9}`} fill="none" stroke={NAVY} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" opacity={0.55} />;
              })}
            </g>
          ))}
          {tips > 0.02 && [rL, rR].flatMap((x) => DLY.map((y) => <circle key={x + '_' + y} cx={x} cy={y} r={10 + 6 * tips} fill={COL.yellow} stroke={NAVY} strokeWidth={3} opacity={0.4 + 0.6 * tips} />))}
        </Svg>
        <Pic src={L('internet_cloud')} x={520} y={585 + osc(f, 3, 3)} h={190} sc={pop(f, pt + 4)} />
        <Pic src={L('office_pcs')} x={1400} y={585} h={170} sc={pop(f, pt + 8)} />
        <Pic src={L('router')} x={960} y={585 + drop(f, pt, 70, 12)} h={DRH} op={fadeIn(f, pt, 5)} style={{filter: glowF(COL.yellow, tips)}} />
        {pk}
        {c10 && <Clip x={c10[0]} y={c10y} n="10" sc={1.25} g={Math.max(flash10, onIn || onOut ? 0 : 0)} op={fadeIn(f, hang, 4)} rot={shake(f, one + 14, 14, 6)} />}
        {c11 && <Clip x={c11[0]} y={c11[1]} n="11" sc={1.25} tint="#FFD9D9" op={outF(f, one + 30, 8)} rot={f > one + 14 ? -18 : 0} />}
        {c11 && f >= one + 16 && <Mk x={c11[0]} y={c11[1]} ok={false} sc={pop(f, one + 16)} op={outF(f, one + 30, 8)} />}
        {c12 && <Clip x={c12[0]} y={c12[1]} n="12" sc={1.25} tint="#D8F3DF" op={fadeIn(f, one + 34, 4)} />}
        {f >= one + 48 && <Mk x={1244} y={444} ok d={36} sc={pop(f, one + 48)} />}
        <Chip f={f} a={pt + 14} x={960} y={376} en="Interface" ru="разъём" />
        <Chip f={f} a={inn} x={720} y={380} en="Inbound" ru="на вход" g={onIn ? 0.6 : 0} />
        <Chip f={f} a={out + 6} x={720} y={792} en="Outbound" ru="на выход" g={onOut ? 0.6 : 0} />
        <Chip f={f} a={inn + 8} x={1180} y={792} en="ip access-group 10 in" mono size={26} flipAt={out + 8} en2="ip access-group 10 out" />
        <TC f={f} a={pt} out={hang - 4} term="Interface" def="A router connection to one network; ACLs are applied on interfaces." hl={['on interfaces']} ru="разъём роутера, к которому подключена сеть" />
        <TC f={f} a={hang} out={one - 4} term="Inbound vs Outbound" def="Inbound: packets entering the interface, before routing. Outbound: packets leaving it, after routing." hl={['before routing', 'after routing']} ru="на вход — до выбора пути; на выход — после" />
        <TC f={f} a={one} term="One ACL per interface" def="Only one ACL per interface, per protocol, per direction." hl={['one ACL per interface, per protocol, per direction']} ru="один разъём и одно направление — один список" />
      </>
    );
  },
  bot: (f) => {
    const pt = C('b16.ports'), hang = C('b17.hang'), out = C('b17.out'), one = C('b18.one');
    return B({
      pose: ps(f, [[0, 'explain'], [pt + 14, 'point'], [hang, 'point'], [out, 'explain'], [one, 'think'], [one + 40, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [one, 'think'], [one + 40, 'happy']]),
      gaze: gz(f, [[0, [960, 585]], [pt + 14, [860, 585]], [hang, [720, 494]], [out, [720, 676]], [one, [700, 680]], [one + 34, [1188, 494]]]),
    });
  },
  stu: (f) => {
    const inn = C('b17.in'), one = C('b18.one');
    return S({
      pose: ps(f, [[0, 'idle'], [inn, 'think'], [one + 14, 'shrug'], [one + 48, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [inn, 'think'], [one + 14, 'surprised'], [one + 48, 'happy']]),
      gaze: gz(f, [[0, [960, 585]], [inn, [720, 494]], [one, [700, 680]], [one + 34, [1188, 494]]]),
      jump: hop(f, one + 16, 12, 16),
    });
  },
};

/* =================================================================== 5 TWO: the doorman and the inspector */
const two: SceneDef = {
  id: 'two',
  tint: ['#F5F0E6', '#E8DCC4'],
  Stage: ({f}) => {
    const sd = C('b19.std'), s = C('b19.s'), fr = C('b19.from'), ex = C('b20.ext'), all = C('b20.all'), port = C('b20.port'), num = C('b21.num'), n1 = C('b21.n1'), n2 = C('b21.n2'), name = C('b22.name'), why = C('b22.why');
    const div = prog(f, sd, 16);
    const title = (x: number, a: number, en: string, ru: string, c: string) =>
      f < a ? null : (
        <div style={{position: 'absolute', left: x, top: 290, transform: `translate(-50%,-50%) scale(${pop(f, a, 170, 12)})`, textAlign: 'center', fontFamily: FONT, whiteSpace: 'nowrap'}}>
          <div style={{fontSize: 44, fontWeight: 900, color: c, WebkitTextStroke: `2px ${NAVY}`, paintOrder: 'stroke fill', lineHeight: 1.05}}>{en}</div>
          <div style={{fontSize: 22, fontWeight: 600, color: GR}}>{ru}</div>
        </div>
      );
    const lFo = f >= fr ? [1, lerp(1, 0.35, prog(f, fr, 10)), lerp(1, 0.35, prog(f, fr, 10))] : [1, 1, 1];
    const lFh = [f >= fr ? 0.6 + 0.4 * Math.sin((f - fr) / 6) : 0, 0, 0];
    const rFh = [win(f, port, port + 60) * prog(f, port, 6), win(f, port + 6, port + 60) * prog(f, port + 6, 6), win(f, port + 12, port + 60) * prog(f, port + 12, 6)];
    const glint = pulse(f, all + 4, 2, 12);
    const inspW = wOf(L('inspector'), 290);
    return (
      <>
        <Svg op={fadeIn(f, sd, 6)}>
          <line x1={960} y1={335} x2={960} y2={335 + 515 * div} stroke={NAVY} strokeOpacity={0.35} strokeWidth={5} strokeDasharray="14 12" />
        </Svg>
        {title(670, sd + 4, 'Standard ACL', 'стандартный', COL.blue)}
        {title(1250, ex, 'Extended ACL', 'расширенный', COL.purple)}
        {/* left: the doorman reads only where the letter is from */}
        {f >= sd + 8 && <Pic src={L('doorman')} x={540} y={850 + drop(f, sd + 8, 80, 12) + osc(f, 2.6, 2)} h={290} bottom op={fadeIn(f, sd + 8, 5)} />}
        {f >= s && <Env x={790} y={560 + drop(f, s, 80, 14)} rot={f < s + 26 ? 6 * Math.sin((f - s) / 3) * (1 - (f - s) / 26) : 0} who="supplier" sc={1.667} stamp="TCP 80" fo={lFo} fh={lFh} op={fadeIn(f, s, 5)} />}
        <SBub f={f} a={fr} out={ex} x={540} y={468} w={214} h={78} en="Where from?" ru="откуда ты?" tx={560} ty={556} />
        <Chip f={f} a={fr + 8} x={790} y={700} en="source address" ru="адрес отправителя" />
        {/* right: the inspector reads everything */}
        {f >= ex + 4 && <Pic src={L('inspector')} x={1385} y={850 + drop(f, ex + 4, 80, 12) + osc(f, 2.4, 2, 1)} h={290} bottom op={fadeIn(f, ex + 4, 5)} />}
        {f >= ex + 10 && <Env x={1120} y={560 + drop(f, ex + 10, 80, 14)} rot={f < ex + 36 ? -6 * Math.sin((f - ex - 10) / 3) * (1 - (f - ex - 10) / 26) : 0} who="supplier" sc={1.667} stamp="TCP 80" fh={rFh} op={fadeIn(f, ex + 10, 5)} />}
        {glint > 0.02 && (
          <Svg>
            <g transform={`translate(${1385 - inspW / 2 + inspW * 0.2} ${850 - 290 * 0.77}) scale(${0.5 + glint})`} opacity={glint}>
              <path d="M0 -18 L4 -4 L18 0 L4 4 L0 18 L-4 4 L-18 0 L-4 -4 Z" fill="#fff" stroke={NAVY} strokeWidth={2.5} strokeLinejoin="round" />
            </g>
          </Svg>
        )}
        <SBub f={f} a={all} out={port + 30} x={1392} y={466} w={252} h={78} en="From? To? Why?" ru="откуда, куда, зачем?" tx={1372} ty={566} />
        <Chip f={f} a={port + 14} x={1120} y={706} en={'addresses,\nprotocol, port'} ru="адреса, протокол, порт" size={26} />
        {/* numbers, then names */}
        <Chip f={f} a={num} x={670} y={380} en="1–99 · 1300–1999" ru="номера standard" g={Math.max(pulse(f, n1, 2, 12), pulse(f, why, 1, 14))} flipAt={name} en2="NO-HACKER" ru2="имя = назначение" bg2="#FFE27A" op={1} />
        <Chip f={f} a={num + 6} x={1250} y={380} en="100–199 · 2000–2699" ru="номера extended" g={Math.max(pulse(f, n2, 2, 12), pulse(f, why + 4, 1, 14))} flipAt={name + 4} en2="WEB-ONLY" ru2="имя = назначение" bg2="#FFE27A" />
        <TC f={f} a={s} out={ex - 4} term="Standard ACL" def="Filters at Layer 3 using the source IPv4 address only." hl={['source IPv4 address only']} ru="смотрит только, откуда пакет" />
        <TC f={f} a={ex} out={name - 4} term="Extended ACL" def="Filters by source and destination address, protocol and port (Layers 3 and 4)." hl={['source and destination', 'protocol and port']} ru="откуда, куда, протокол и порт" />
        <TC f={f} a={name} term="Named ACL" def="Preferred: the name shows the purpose. IPv6 ACLs are always named and have no standard type." hl={['name shows the purpose', 'IPv6 ACLs are always named']} ru="имя говорит, зачем список" />
      </>
    );
  },
  bot: (f) => {
    const s = C('b19.s'), ex = C('b20.ext'), num = C('b21.num'), name = C('b22.name');
    return B({
      pose: ps(f, [[0, 'explain'], [s, 'point'], [ex, 'point'], [ex + 40, 'explain'], [num, 'explain'], [num + 20, 'point'], [name, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [name, 'happy']]),
      gaze: gz(f, [[0, [600, 600]], [s, [790, 560]], [ex, [1120, 560]], [num, [670, 380]], [C('b21.n2'), [1250, 380]], [name, [960, 380]]]),
    });
  },
  stu: (f) => {
    const ex = C('b20.ext'), port = C('b20.port'), name = C('b22.name');
    return S({
      pose: ps(f, [[0, 'idle'], [ex, 'idle'], [port, 'think'], [name, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [ex, 'surprised'], [port, 'think'], [name, 'happy']]),
      gaze: gz(f, [[0, [790, 560]], [ex, [1120, 560]], [C('b21.num'), [960, 380]]]),
      jump: hop(f, name + 6, 14, 20),
    });
  },
};

/* =================================================================== 6 PLACE: where the checkpoint stands */
const RD_F: P2[] = [[589, 560], [900, 560]];
const PATH_B: P2[] = [[589, 560], [900, 560], [900, 340], [1334, 340]];
const PATH_O: P2[] = [[589, 560], [900, 560], [900, 740], [1346, 740]];
const plen = (p: P2[]) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
const along = (p: P2[], d: number): P2 => {
  let r = Math.max(0, d);
  for (let i = 1; i < p.length; i++) {
    const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (r <= l) return [lerp(p[i - 1][0], p[i][0], r / l), lerp(p[i - 1][1], p[i][1], r / l)];
    r -= l;
  }
  return p[p.length - 1];
};
const polyD = (p: P2[]) => p.map((q, i) => (i ? 'L' : 'M') + q[0] + ' ' + q[1]).join(' ');
/** checkpoint: the booth (its own arm cut away), a badge, and an SVG pole across the road */
function Booth({x, y, kind, sc = 1, op = 1, flipAt, f}: {x: number; y: number; kind: 'ext' | 'std'; sc?: number; op?: number; flipAt?: number; f: number}) {
  if (sc <= 0.001 || op <= 0) return null;
  const h = 100, w = wOf(PO('l14_3'), h);
  let k = kind, bsy = 1;
  if (flipAt !== undefined && f >= flipAt) {
    const t = clamp01((f - flipAt) / 12);
    bsy = Math.abs(Math.cos(t * Math.PI));
    if (t >= 0.5) k = kind === 'ext' ? 'std' : 'ext';
  }
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: Math.min(1, op), transform: `scale(${sc})`, transformOrigin: `${x}px ${y + h / 2}px`}}>
      <Img src={staticFile(PO('l14_3') + '.png')} style={{position: 'absolute', left: x - w * 0.32, top: y - h / 2, width: w, height: h, clipPath: 'inset(0 35% 0 0)'}} />
      <svg width={44} height={44} viewBox="0 0 44 44" style={{position: 'absolute', left: x - w * 0.32 + 4, top: y - h / 2 + 30, overflow: 'visible', transform: `scaleY(${Math.max(0.03, bsy)})`}}>
        <circle cx={22} cy={22} r={19} fill={k === 'ext' ? '#DDEBFF' : '#ECEEF3'} stroke={NAVY} strokeWidth={3.5} />
        {k === 'ext'
          ? <g><circle cx={19} cy={19} r={8} fill="#fff" stroke={COL.blue} strokeWidth={4} /><line x1={25} y1={25} x2={32} y2={32} stroke={COL.blue} strokeWidth={5} strokeLinecap="round" /></g>
          : <g><path d="M10 22 L18 15 L26 22" fill="none" stroke="#7A859E" strokeWidth={3.5} strokeLinejoin="round" /><rect x={12} y={21} width={12} height={10} fill="#fff" stroke="#7A859E" strokeWidth={3} /><path d="M27 26 H35 M31 22 L35 26 L31 30" fill="none" stroke="#7A859E" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" /></g>}
      </svg>
    </div>
  );
}
/** red-white pole: pivot (px, py) on the road's upper edge; closed hangs down across the road; open lies along the edge, pointing left */
const Pole: React.FC<{px: number; py: number; open: number; op?: number; red?: number}> = ({px, py, open, op = 1, red = 0}) =>
  op <= 0 ? null : (
    <Svg op={op}>
      <g transform={`rotate(${90 * clamp01(open)} ${px} ${py})`}>
        <rect x={px - 6} y={py} width={12} height={54} rx={5} fill="#fff" stroke={NAVY} strokeWidth={3.5} />
        {[10, 30].map((d) => <rect key={d} x={px - 4} y={py + d} width={8} height={10} fill={DEN} />)}
        {red > 0.02 && <rect x={px - 10} y={py - 4} width={20} height={62} rx={8} fill="none" stroke={DEN} strokeWidth={4} opacity={red} />}
      </g>
      <circle cx={px} cy={py} r={8} fill={COL.yellow} stroke={NAVY} strokeWidth={3.5} />
    </Svg>
  );
const place: SceneDef = {
  id: 'place',
  tint: ['#EDF7E8', '#D2EBC6'],
  Stage: ({f}) => {
    const q = C('b23.q'), src = C('b23.src'), dst = C('b23.dst'), task = C('b24.task'), web = C('b24.web'), ext = C('b25.ext'), near = C('b25.near'), early = C('b25.early'),
      guess = C('s05.guess'), no = C('b26.no'), block = C('b26.block'), inet = C('b26.inet'), dst2 = C('b27.dst'), acc = C('b27.acc'), rule = C('b28.rule'), rule2 = C('b28.rule2');
    const end = sEnd('place');
    const road = prog(f, q, 18);
    const V = 9, dA = 112, dB = 826, AX = 730, BX = 1262;
    const aExt = (t: number) => (t >= near && t < no) || t >= rule + 12;
    const aStd = (t: number) => t >= no && t < dst2;
    const bOn = (t: number) => t >= dst2 + 12;
    const pk: React.ReactNode[] = [];
    let liftA = 0, redA = 0, redB = 0, webHit = 0;
    for (let e = task, i = 0; e <= Math.min(f, end - 30); e += 16, i++) {
      const blue = i % 2 === 0;
      const P = blue ? PATH_B : PATH_O, tot = plen(P);
      const tA = e + dA / V, tB = e + dB / V;
      let back: [number, number] | null = null; // [stop distance, stop time]
      if (aStd(tA) || (aExt(tA) && !blue)) back = [dA, tA];
      else if (!blue && bOn(tB)) back = [dB, tB];
      if (blue && aExt(tA) && f >= tA - 6 && f < tA + 8) liftA = Math.max(liftA, prog(f, tA - 6, 5) - prog(f, tA + 3, 5));
      const t = f - e;
      let d = V * t, o = Math.min(1, t / 3);
      if (back) {
        const [ds, ts] = back;
        if (f >= ts) {
          if (ds === dA) redA = Math.max(redA, f < ts + 10 ? 1 - (f - ts) / 10 : 0);
          else redB = Math.max(redB, f < ts + 10 ? 1 - (f - ts) / 10 : 0);
          d = f < ts + 6 ? ds : ds - V * (f - ts - 6);
          if (d < 8) continue;
          o = Math.min(o, d / 30);
        }
      } else if (d > tot) {
        if (blue && d < tot + 30) webHit = Math.max(webHit, 1 - (d - tot) / 30);
        continue;
      } else o = Math.min(o, (tot - d) / 20 + 0.2);
      const [x, y] = along(P, d);
      pk.push(<Pk key={i} x={x} y={y} s={0.8} c={blue ? COL.blue : '#FF9F43'} op={o} />);
    }
    const aOn = (f >= ext && f < dst2 + 10) || f >= rule;
    const aOp = f < dst2 ? fadeIn(f, ext, 8) : f < rule ? outF(f, dst2, 10) : fadeIn(f, rule, 8);
    const aKind: 'ext' | 'std' = f >= rule ? 'ext' : 'ext';
    const poleA = !aOn ? 0 : f < near && f < rule ? 1 - prog(f, near - 10, 10) : aStd(f) ? 0 : liftA;
    const bOp = f >= dst2 ? fadeIn(f, dst2, 8) : 0;
    const downRed = f >= task && f < early ? 0.55 + 0.45 * Math.sin((f - task) / 6) : f >= early && f < early + 10 ? 1 - (f - early) / 10 : 0;
    const upGreen = f >= task ? 1 : 0;
    const fRed = f >= block && f < dst2 ? fadeIn(f, block, 8) * outF(f, dst2, 10) : 0;
    const cloudDim = f >= inet && f < acc ? 0.6 : 1;
    const facX = shake(f, block, 16, 8);
    return (
      <>
        <Svg>
          {[PATH_B.slice(1), PATH_O.slice(1), RD_F].map((seg, k) => {
            const pts = k === 2 ? seg : [[900, 560] as P2, ...seg];
            return (
              <g key={k} opacity={road}>
                <path d={polyD(pts)} fill="none" stroke={NAVY} strokeWidth={54} strokeLinejoin="round" />
                <path d={polyD(pts)} fill="none" stroke={k === 2 && fRed > 0 ? `rgba(229,72,77,${0.35 + 0.4 * fRed})` : '#8A93A6'} strokeWidth={46} strokeLinejoin="round" />
                <path d={polyD(pts)} fill="none" stroke="#fff" strokeWidth={4} strokeDasharray="16 14" strokeLinejoin="round" opacity={0.85} />
              </g>
            );
          })}
          {downRed > 0.02 && <path d={polyD([[900, 590], [900, 740], [1346, 740]])} fill="none" stroke={DEN} strokeWidth={60} strokeLinejoin="round" opacity={0.28 * downRed} />}
          {upGreen > 0 && f < no && <path d={polyD([[900, 530], [900, 340], [1334, 340]])} fill="none" stroke={PER} strokeWidth={60} strokeLinejoin="round" opacity={0.16 * fadeIn(f, task, 10)} />}
        </Svg>
        <Pic src={K('factory')} x={495 + facX} y={560} h={220} sc={pop(f, q + 6)} style={{filter: glowF(COL.yellow, pulse(f, src, 2, 14))}} />
        <Pic src={L('internet_cloud')} x={1425} y={340 + osc(f, 3, 3)} h={150} sc={pop(f, q + 10)} op={cloudDim} style={{filter: glowF(PER, webHit * 0.8)}} />
        <Pic src={L('accounting_office')} x={1430} y={745} h={190} sc={pop(f, q + 14)} style={{filter: glowF(f >= acc ? PER : COL.yellow, Math.max(pulse(f, dst, 2, 14), f >= acc ? 0.7 : 0))}} />
        {pk}
        <Booth f={f} x={AX - 26} y={455} kind={aKind} sc={pop(f, f >= rule ? rule : ext)} op={aOp} flipAt={f >= rule ? undefined : guess} />
        <Pole px={AX} py={537} open={1 - (aOn ? 1 - poleA : 0)} op={aOp} red={redA} />
        <Booth f={f} x={BX - 26} y={640} kind="std" sc={pop(f, dst2)} op={bOp} />
        <Pole px={BX} py={717} open={0} op={bOp} red={redB} />
        {f >= early && <Mk x={968} y={650} ok sc={pop(f, early)} op={outF(f, guess, 8)} />}
        <StampX f={f} at={inet} out={dst2} x={1110} y={430} size={70} />
        <Chip f={f} a={src} x={495} y={722} en="source" ru="источник" />
        <Chip f={f} a={dst} x={1430} y={592} en="destination" ru="цель" />
        <Chip f={f} a={ext + 6} out={dst2} x={690} y={350} en="Extended ACL" ru="у источника" flipAt={guess} en2="Standard ACL" ru2="у источника?" />
        <Chip f={f} a={rule} x={690} y={350} en="Extended ACL" ru="у источника" g={pulse(f, rule + 6, 2, 14)} />
        <Chip f={f} a={dst2 + 6} x={1180} y={525} en="Standard ACL" ru="у цели" g={Math.max(pulse(f, rule + 6, 2, 14), pulse(f, rule2, 2, 14))} />
        <TC f={f} a={near} out={dst2 - 4} term="Extended ACL → near the source" def="Place extended ACLs as close to the source as possible: unwanted traffic does not cross the network." hl={['as close to the source']} ru="extended — у источника" />
        <TC f={f} a={dst2} term="Standard ACL → near the destination" def="Place standard ACLs as close to the destination as possible." hl={['as close to the destination']} ru="standard — у цели" />
      </>
    );
  },
  bot: (f) => {
    const src = C('b23.src'), dst = C('b23.dst'), task = C('b24.task'), ext = C('b25.ext'), s5 = LS('s05'), no = C('b26.no'), dst2 = C('b27.dst'), rule = C('b28.rule');
    return B({
      pose: ps(f, [[0, 'explain'], [src, 'point'], [dst, 'point'], [task, 'explain'], [ext, 'point'], [s5, 'idle'], [no, 'explain'], [dst2, 'point'], [rule, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [no, 'surprised'], [dst2, 'neutral'], [rule, 'happy']]),
      gaze: gz(f, [[0, [900, 560]], [src, [495, 560]], [dst, [1430, 745]], [task, [900, 560]], [ext, [700, 470]], [s5, STU_EYE()], [no, [700, 520]], [dst2, [1240, 650]], [rule, [960, 450]]]),
    });
  },
  stu: (f) => {
    const task = C('b24.task'), guess = C('s05.guess'), block = C('b26.block'), acc = C('b27.acc');
    return S({
      pose: ps(f, [[0, 'idle'], [task, 'think'], [guess, 'hand'], [block, 'panic'], [acc, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [task, 'think'], [guess, 'happy'], [block, 'worried'], [acc, 'happy']]),
      gaze: gz(f, [[0, [900, 560]], [guess, BOT_EYE()], [block, [600, 560]], [acc, [1430, 745]]]),
      jump: hop(f, block, 14, 24),
    });
  },
};

/* =================================================================== 7 STENCIL: the wildcard mask */
const TX = [560, 800, 1040, 1280];
const TY = 470;
function Mon({x, y, w, h, scr = '#CFE3FF', op = 1, sc = 1, rot = 0, stand = 18, children}: {x: number; y: number; w: number; h: number; scr?: string; op?: number; sc?: number; rot?: number; stand?: number; children?: React.ReactNode}) {
  if (op <= 0 || sc <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h + stand + 12, opacity: Math.min(1, op), transform: `rotate(${rot}deg) scale(${sc})`, transformOrigin: '50% 100%'}}>
      <div style={{position: 'absolute', left: w / 2 - w * 0.08, top: h - 6, width: w * 0.16, height: stand + 8, background: '#9AA6C2', border: `4px solid ${NAVY}`, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: w / 2 - w * 0.22, top: h + stand - 2, width: w * 0.44, height: 14, background: '#9AA6C2', border: `4px solid ${NAVY}`, borderRadius: 7, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, background: '#3B4766', border: `5px solid ${NAVY}`, borderRadius: 12, boxSizing: 'border-box', boxShadow: '0 6px 0 rgba(33,41,63,0.12)'}}>
        <div style={{position: 'absolute', left: 5, top: 5, right: 5, bottom: 5, background: scr, borderRadius: 6, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{children}</div>
      </div>
    </div>
  );
}
const PCS: [string, string][] = [['10.', '5'], ['10.', '25'], ['10.', '77'], ['10.', '200']];
const stencil: SceneDef = {
  id: 'stencil',
  tint: ['#FFF8E1', '#F8E8B0'],
  Stage: ({f}) => {
    const q = C('b29.q'), addr = C('b29.addr'), street = C('b29.street'), sten = C('b30.stencil'), zero = C('b30.zero'), full = C('b30.full'), lay = C('b31.lay'), check = C('b31.check'), any = C('b31.any'), office = C('b31.office'), bits = C('b32.bits'), one = C('b32.one');
    const stP = f >= sten ? drop(f, sten, 80, 12) : -999;
    const shut = prog(f, full + 4, 10);
    const cyc = ['25', '5', '77', '200'];
    const ci = f >= any ? Math.min(3, Math.floor((f - any) / 8)) : 0;
    const t4 = f >= any ? cyc[ci] : '25';
    const pcOk = (i: number) => (f >= any ? [8, 0, 16, 24][i] <= f - any : false);
    const outsider = f >= office;
    const stOp = fadeIn(f, sten, 4);
    const winG = Math.max(pulse(f, zero, 2, 12), f >= lay && f < lay + 24 ? 1 - (f - lay) / 24 : 0);
    const flashAll = pulse(f, one, 2, 12);
    const sx0 = 430, sy0 = 340 + (stP > -999 ? stP : 0);
    const winR = (x: number): [number, number, number, number] => [x - 105, sy0 + 55, 210, 150];
    const sPath = `M ${sx0} ${sy0} h 980 v 260 h -980 Z ` + TX.map((x) => { const [wx, wy, ww, wh] = winR(x); return `M ${wx} ${wy} h ${ww} v ${wh} h ${-ww} Z`; }).join(' ');
    return (
      <>
        <Zoom f={f} k={[[full, 1.05], [lay, 1]]} ox={1280} oy={470}>
          {/* the address on four tiles */}
          {TX.map((x, i) => {
            const a = q + 5 * i;
            if (f < a) return null;
            const glowB = i < 3 ? (f >= street ? 0.6 + 0.4 * Math.sin((f - street) / 7) : 0) * outF(f, sten, 10) : 0;
            const wink = f >= check && f < check + 14 && i < 3 ? 1 + 0.08 * Math.sin(((f - check) / 14) * Math.PI) : 1;
            const txt = i === 3 ? t4 : i === 2 && outsider && f < bits ? '20' : ['192', '168', '10', '25'][i];
            const red = i === 2 && outsider && f < bits;
            return (
              <div key={i} style={{position: 'absolute', left: x - 100, top: TY - 65 + drop(f, a, 60, 10), width: 200, height: 130, opacity: fadeIn(f, a, 5), transform: `scale(${(1 + 0.06 * pulse(f, addr + 6 * i, 1, 12)) * wink})`, background: '#FFF6DE', border: `5px solid ${NAVY}`, borderRadius: 18, boxSizing: 'border-box', boxShadow: `0 6px 0 rgba(33,41,63,0.12)${glowB > 0.02 ? `, 0 0 0 ${8 * glowB}px rgba(64,133,255,0.45)` : ''}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 64, fontWeight: 900, color: red ? DEN : NAVY}}>{txt}</div>
            );
          })}
          <Svg op={fadeIn(f, q + 18, 6)}>{[680, 920, 1160].map((x) => <circle key={x} cx={x} cy={TY + 30} r={8} fill={NAVY} />)}</Svg>
          {/* the stencil: translucent orange plastic with windows; a shutter over the last number */}
          {f >= sten && (
            <Svg op={stOp}>
              <path d={sPath} fill="rgba(255,150,40,0.42)" fillRule="evenodd" stroke={NAVY} strokeWidth={5} />
              {TX.slice(0, 3).map((x, i) => { const [wx, wy, ww, wh] = winR(x); return <rect key={i} x={wx} y={wy} width={ww} height={wh} rx={6} fill="none" stroke={COL.yellow} strokeWidth={6 + 5 * winG} opacity={0.95} />; })}
              {(() => {
                const [wx, wy, ww, wh] = winR(TX[3]);
                return (
                  <g>
                    <rect x={wx} y={wy} width={ww} height={wh} rx={6} fill="none" stroke="#C9792A" strokeWidth={6} />
                    {shut > 0 && (
                      <g>
                        <rect x={wx} y={wy} width={ww} height={wh * shut} fill="#E0893A" opacity={0.93} stroke={NAVY} strokeWidth={4} />
                        {[0.2, 0.4, 0.6, 0.8].filter((r) => r < shut).map((r) => <line key={r} x1={wx + 8} y1={wy + wh * r} x2={wx + ww - 8} y2={wy + wh * r} stroke="#B9651F" strokeWidth={4} />)}
                        {flashAll > 0.02 && <rect x={wx} y={wy} width={ww} height={wh * shut} fill={COL.yellow} opacity={0.6 * flashAll} />}
                      </g>
                    )}
                  </g>
                );
              })()}
              <rect x={sx0 + 30} y={sy0 + 8} width={300} height={10} rx={5} fill="#fff" opacity={0.45} />
              {[[sx0 - 6, sy0 - 6, -20], [sx0 + 950, sy0 - 6, 20], [sx0 - 6, sy0 + 236, 20], [sx0 + 950, sy0 + 236, -20]].map(([x, y, r], i) => <rect key={i} x={x} y={y} width={46} height={26} rx={4} fill="#FFF7D6" opacity={0.85} stroke={NAVY} strokeWidth={2} transform={`rotate(${r} ${x + 23} ${y + 13})`} />)}
            </Svg>
          )}
          {/* mask digits on the stencil margin */}
          {TX.map((x, i) => {
            const a = i < 3 ? zero + 4 * i : full + 12;
            if (f < a) return null;
            return <div key={'m' + i} style={{position: 'absolute', left: x, top: sy0 + 233, transform: `translate(-50%,-50%) scale(${pop(f, a)})`, fontFamily: FONT, fontSize: 34, fontWeight: 900, color: i < 3 ? '#1E7A3E' : '#9A4A0E', whiteSpace: 'nowrap', textShadow: '0 0 6px #fff, 0 0 3px #fff'}}>{i < 3 ? '0' : '255'}</div>;
          })}
          {/* office computers */}
          {PCS.map(([a, b], i) => (
            <React.Fragment key={i}>
              <Mon x={TX[i]} y={755} w={150} h={88} sc={pop(f, q + 14 + 4 * i)} scr={pcOk(i) ? '#DDF6E2' : '#DCE9FF'}>
                <div style={{fontFamily: 'Menlo, "DejaVu Sans Mono", monospace', fontSize: 27, fontWeight: 800, whiteSpace: 'nowrap'}}>
                  <span style={{color: f >= street ? COL.blue : NAVY}}>{a}</span>
                  <span style={{color: f >= street ? '#D9700B' : NAVY}}>{b}</span>
                </div>
              </Mon>
              {pcOk(i) && <Mk x={TX[i] + 72} y={713} ok d={36} sc={pop(f, any + [8, 0, 16, 24][i])} />}
            </React.Fragment>
          ))}
          <Mon x={1470} y={755 + 0} w={150} h={88} sc={pop(f, q + 30)} rot={shake(f, office + 6, 16, 3)} scr="#FFE1E1">
            <div style={{fontFamily: 'Menlo, "DejaVu Sans Mono", monospace', fontSize: 27, fontWeight: 800, color: DEN, whiteSpace: 'nowrap'}}>20.7</div>
          </Mon>
          {outsider && <Mk x={1470 + 72} y={713} ok={false} d={36} sc={pop(f, office + 6)} />}
        </Zoom>
        <Chip f={f} a={zero + 10} out={office + 4} x={700} y={655} en="0 = check" ru="проверь" />
        <Chip f={f} a={full + 16} out={office + 4} x={1230} y={655} en="255 = ignore" ru="не смотри" />
        <Chip f={f} a={office + 12} out={bits} x={920} y={655} en="access-list 10 permit 192.168.10.0 0.0.0.255" mono size={26} />
        {f >= bits + 6 && (
          <>
            <div style={{position: 'absolute', left: 640, top: 655, transform: `translate(-50%,-50%) scale(${pop(f, bits + 6)})`, fontFamily: FONT, fontSize: 40, fontWeight: 900, color: '#9A4A0E', whiteSpace: 'nowrap'}}>255 =</div>
            {Array.from({length: 8}, (_, i) => {
              const a = bits + 10 + 3 * i;
              if (f < a) return null;
              const t = clamp01((f - a) / 8);
              return <div key={i} style={{position: 'absolute', left: 700 + 52 * i, top: 629, width: 50, height: 52, transform: `scaleX(${Math.max(0.05, Math.abs(Math.cos((1 - t) * Math.PI / 2)))})`, background: flashAll > 0.05 ? '#FFE27A' : '#FFF6DE', border: `3px solid ${NAVY}`, borderRadius: 8, boxSizing: 'border-box', textAlign: 'center', fontFamily: FONT, fontSize: 34, fontWeight: 900, color: NAVY, lineHeight: '46px'}}>1</div>;
            })}
          </>
        )}
        <Chip f={f} a={one} x={1305} y={655} en="bit 1 = ignore" ru="бит 1 — не смотри" />
        <TC f={f} a={sten} out={bits - 4} term="Wildcard mask" def="A 32-bit mask that tells the ACE which bits of the address to check." hl={['which bits of the address to check']} ru="трафарет: какие части адреса проверять" />
        <TC f={f} a={bits} term="Bit 0 = match, bit 1 = ignore" def="In a wildcard mask, bit 0 means match and bit 1 means ignore; 255 = 11111111." hl={['0 means match', '1 means ignore']} ru="ноль — проверь, единица — не смотри" />
      </>
    );
  },
  bot: (f) => {
    const street = C('b29.street'), sten = C('b30.stencil'), full = C('b30.full'), lay = C('b31.lay'), office = C('b31.office'), bits = C('b32.bits');
    return B({
      pose: ps(f, [[0, 'explain'], [street, 'point'], [sten, 'point'], [full, 'point'], [lay, 'explain'], [office, 'cheer'], [bits, 'explain']]),
      emo: em(f, [[0, 'neutral'], [office, 'happy'], [bits, 'neutral']]),
      gaze: gz(f, [[0, [920, 470]], [street, [800, 470]], [sten, [920, 470]], [full, [1280, 470]], [lay, [920, 470]], [office, [1470, 755]], [bits, [900, 655]]]),
    });
  },
  stu: (f) => {
    const sten = C('b30.stencil'), full = C('b30.full'), office = C('b31.office'), bits = C('b32.bits');
    return S({
      pose: ps(f, [[0, 'idle'], [sten, 'think'], [full, 'idle'], [office, 'thumb'], [bits, 'think']]),
      emo: em(f, [[0, 'neutral'], [sten, 'think'], [full, 'surprised'], [office, 'happy'], [bits, 'think']]),
      gaze: gz(f, [[0, [920, 470]], [full, [1280, 470]], [office, [1470, 755]], [bits, [900, 655]]]),
      jump: hop(f, office + 6, 14, 20),
    });
  },
};

/* =================================================================== 8 HOSTANY: two short words and the mirror */
const MT = [530, 630, 730, 830];
const RX = [680, 850, 1020, 1190];
const hostany: SceneDef = {
  id: 'hostany',
  tint: ['#EEF0FB', '#D7DBF4'],
  Stage: ({f}) => {
    const two = C('b33.two'), host = C('b33.host'), one = C('b33.one'), any = C('b34.any'), all = C('b34.all'), ask = C('s06.ask'), sub = C('b35.sub'), rev = C('b35.rev'), minus = C('b36.minus'), res = C('b36.res');
    const ph1 = 1 - prog(f, ask, 14);
    const card = (cx: number, a: number, fill: number, kind: 'host' | 'any') => {
      if (f < a) return null;
      const p = pop(f, a, 170, 12);
      const nums = ['192', '168', '10', '25'];
      return (
        <div key={kind} style={{position: 'absolute', left: cx - 250, top: 305, width: 500, height: 230, transform: `scale(${p})`, background: '#fff', border: `5px solid ${NAVY}`, borderRadius: 22, boxSizing: 'border-box', boxShadow: '0 8px 0 rgba(33,41,63,0.10)'}}>
          {f >= fill && (
            <div style={{position: 'absolute', left: 250 - 70, top: 16, width: 140, height: 50, borderRadius: 25, background: kind === 'host' ? PER : '#FF9F43', border: `4px solid ${NAVY}`, boxSizing: 'border-box', textAlign: 'center', fontFamily: FONT, fontSize: 32, fontWeight: 900, color: '#fff', lineHeight: '42px', transform: `scale(${pop(f, fill)})`}}>{kind}</div>
          )}
          {MT.map((mx, i) => {
            const lx = mx - (cx - 250) - (kind === 'any' ? 0 : 0) - 50 + (cx - 680);
            const sh = kind === 'any' ? prog(f, fill + 3 * i, 10) : 0;
            return (
              <div key={i} style={{position: 'absolute', left: lx + 6, top: 88, width: 88, height: 64, background: '#FFF6DE', border: `4px solid ${kind === 'host' && f >= fill ? COL.yellow : NAVY}`, borderRadius: 10, boxSizing: 'border-box', overflow: 'hidden', textAlign: 'center', fontFamily: FONT, fontSize: 34, fontWeight: 900, color: NAVY, lineHeight: '56px'}}>
                {nums[i]}
                {sh > 0 && <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: 56 * sh, background: '#E0893A', borderBottom: `3px solid ${NAVY}`, backgroundImage: 'repeating-linear-gradient(0deg, #E0893A 0 10px, #C9792A 10px 13px)'}} />}
              </div>
            );
          })}
          {f >= fill && MT.map((mx, i) => (
            <div key={'d' + i} style={{position: 'absolute', left: mx - (cx - 250) + (cx - 680), top: 190, transform: `translate(-50%,-50%) scale(${pop(f, fill + 6 + 3 * i)})`, fontFamily: FONT, fontSize: 34, fontWeight: 900, color: kind === 'host' ? '#1E7A3E' : '#9A4A0E', whiteSpace: 'nowrap'}}>{kind === 'host' ? '0' : '255'}</div>
          ))}
        </div>
      );
    };
    // phase 2 rows of tiles
    const tile = (x: number, y: number, t: string, bg: string, key: string, sc = 1, rx = 0, g = 0) => (
      <div key={key} style={{position: 'absolute', left: x - 75, top: y - 38, width: 150, height: 76, transform: `scale(${sc}) rotateX(${rx}deg)`, background: bg, border: `4px solid ${NAVY}`, borderRadius: 12, boxSizing: 'border-box', textAlign: 'center', fontFamily: FONT, fontSize: 38, fontWeight: 900, color: NAVY, lineHeight: '68px', boxShadow: `0 5px 0 rgba(33,41,63,0.10)${g > 0.02 ? `, 0 0 0 ${8 * g}px rgba(255,201,64,0.7)` : ''}`}}>{t}</div>
    );
    const R2 = ['255', '255', '255', '0'], R3 = ['0', '0', '0', '255'];
    const colFlash = (i: number) => pulse(f, minus + 16 + 8 * i, 1, 10);
    return (
      <>
        {ph1 > 0.01 && (
          <>
            <Grp sc={lerp(0.6, 1, ph1)} op={ph1} ox={680} oy={520}>
              {card(680, two, host, 'host')}
              <Mon x={610} y={640} w={124} h={80} sc={pop(f, one)} scr="#DDF6E2"><div style={{fontFamily: 'Menlo, "DejaVu Sans Mono", monospace', fontSize: 26, fontWeight: 800, color: NAVY}}>10.25</div></Mon>
              <Mon x={772} y={640} w={124} h={80} sc={pop(f, one + 6)} scr="#FFE1E1"><div style={{fontFamily: 'Menlo, "DejaVu Sans Mono", monospace', fontSize: 26, fontWeight: 800, color: DEN}}>10.26</div></Mon>
              {f >= one + 10 && <Mk x={672} y={600} ok d={36} sc={pop(f, one + 10)} />}
              {f >= one + 16 && <Mk x={834} y={600} ok={false} d={36} sc={pop(f, one + 16)} />}
              <Chip f={f} a={one + 20} x={690} y={776} en="host = 0.0.0.0" ru="один адрес" />
            </Grp>
            <Grp sc={lerp(0.6, 1, ph1)} op={ph1} ox={1220} oy={520}>
              {card(1220, two + 6, any, 'any')}
              {[1020, 1120, 1220, 1320, 1420].map((x, i) => (
                <React.Fragment key={i}>
                  <Mon x={x} y={636} w={80} h={56} stand={12} sc={pop(f, all + 5 * i)} scr="#DDF6E2" />
                  {f >= all + 5 * i + 6 && <Mk x={x + 32} y={606} ok d={30} sc={pop(f, all + 5 * i + 6)} />}
                </React.Fragment>
              ))}
              <Chip f={f} a={all + 28} x={1220} y={776} en="any = 255.255.255.255" ru="любой адрес" />
            </Grp>
          </>
        )}
        {f >= sub && (
          <>
            {f >= minus && RX.map((x, i) => tile(x, 360 + drop(f, minus + 2 * i, 60, 10), '255', '#E9ECF3', 'a' + i, 1, 0, colFlash(i)))}
            {RX.map((x, i) => tile(x, 470 + drop(f, sub + 3 * i, 70, 10), R2[i], '#CFE2FF', 'b' + i, 1, 0, colFlash(i)))}
            {f >= rev && RX.map((x, i) => {
              const a = rev + 4 * i, t = prog(f, a, 14);
              if (f < a) return null;
              return tile(x, lerp(470, 600, t), t < 0.5 ? R2[i] : R3[i], t < 0.5 ? '#CFE2FF' : '#FFD9B0', 'c' + i, 1 + 0.08 * pulse(f, res, 2, 12), t < 0.5 ? 180 * t : 180 * (t - 1), Math.max(colFlash(i), 0.8 * pulse(f, res, 2, 12)));
            })}
            {f >= minus + 4 && (
              <Svg op={fadeIn(f, minus + 4, 6)}>
                <line x1={592} y1={535} x2={592 + 688 * prog(f, minus + 4, 12)} y2={535} stroke={NAVY} strokeWidth={6} strokeLinecap="round" />
              </Svg>
            )}
            {f >= minus + 4 && <div style={{position: 'absolute', left: 540, top: 470, transform: `translate(-50%,-50%) scale(${pop(f, minus + 4)})`, fontFamily: FONT, fontSize: 64, fontWeight: 900, color: NAVY}}>−</div>}
            {f >= minus + 10 && <div style={{position: 'absolute', left: 540, top: 600, transform: `translate(-50%,-50%) scale(${pop(f, minus + 10)})`, fontFamily: FONT, fontSize: 64, fontWeight: 900, color: NAVY}}>=</div>}
            <Chip f={f} a={sub + 12} x={1420} y={470} en="Subnet mask" ru="маска подсети" />
            <Chip f={f} a={rev + 16} x={1420} y={600} en="Wildcard mask" ru="трафарет" g={0.8 * pulse(f, res, 2, 12)} />
            <Check f={f} at={res + 4} x={540} y={700} size={60} />
          </>
        )}
        <TC f={f} a={host} out={any - 4} term="host" def="Keyword for the mask 0.0.0.0: match one exact address." hl={['one exact address']} ru="ровно один компьютер" />
        <TC f={f} a={any} out={sub - 4} term="any" def="Keyword for the mask 255.255.255.255: match any address." hl={['any address']} ru="любой адрес" />
        <TC f={f} a={sub} term="Subnet mask vs wildcard" def="A wildcard mask is the reverse of a subnet mask: 255.255.255.255 − subnet mask." hl={['reverse of a subnet mask']} ru="вычти маску подсети из 255" />
      </>
    );
  },
  bot: (f) => {
    const host = C('b33.host'), any = C('b34.any'), s6 = LS('s06'), sub = C('b35.sub'), minus = C('b36.minus'), res = C('b36.res');
    return B({
      pose: ps(f, [[0, 'explain'], [host, 'point'], [any, 'point'], [s6, 'idle'], [sub, 'explain'], [minus, 'point'], [res, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [res, 'happy']]),
      gaze: gz(f, [[0, [960, 420]], [host, [680, 420]], [any, [1220, 420]], [s6, STU_EYE()], [sub, [930, 470]], [minus, [930, 400]], [res, [930, 600]]]),
    });
  },
  stu: (f) => {
    const one = C('b33.one'), all = C('b34.all'), ask = C('s06.ask'), rev = C('b35.rev'), res = C('b36.res');
    return S({
      pose: ps(f, [[0, 'idle'], [one, 'thumb'], [all, 'idle'], [ask, 'hand'], [rev, 'think'], [res, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [one, 'happy'], [all, 'surprised'], [ask, 'think'], [res, 'happy']]),
      gaze: gz(f, [[0, [680, 420]], [C('b34.any'), [1220, 420]], [ask, BOT_EYE()], [C('b35.sub'), [930, 470]], [rev, [930, 600]]]),
      jump: hop(f, res + 6, 14, 20),
    });
  },
};

/* =================================================================== 9 ATTACKS: what the list stops, and how the hacker cheats it */
const RS = [810, 470]; // reading spot
const attacks: SceneDef = {
  id: 'attacks',
  tint: ['#FCEEEE', '#F3D3D3'],
  Stage: ({f}) => {
    const help = C('b37.help'), need = C('b37.need'), fake = C('b37.fake'), ping = C('b38.ping'), icmp = C('b38.icmp'), ask = C('s07.ask'), no = C('b39.no'), scan = C('b39.scan'), mask = C('b39.mask');
    const CR = [1265, 1535], CRY = [283, 345, 407];
    // the spoofed envelope: office face on top, hacker underneath
    const e1 = f >= fake && f < fake + 116 ? mv(f, [[fake, 560, 690], [fake, RS[0], RS[1], 20, 50]]) : null;
    const e1y = e1 && f >= fake + 98 ? lerp(RS[1], 800, clamp01((f - fake - 98) / 14) ** 2) : e1 ? e1[1] : 0;
    const e1s = e1 && f >= fake + 98 ? lerp(1, 0.42, clamp01((f - fake - 98) / 14)) : lerp(0.4, 1, prog(f, fake, 20));
    const peel = prog(f, fake + 40, 16);
    const e2 = f >= icmp && f < icmp + 46 ? mv(f, [[icmp, 560, 690], [icmp, RS[0], RS[1], 18, 50]]) : null;
    const e2y = e2 && f >= icmp + 30 ? lerp(RS[1], 800, clamp01((f - icmp - 30) / 14) ** 2) : e2 ? e2[1] : 0;
    const e3 = f >= mask ? mv(f, [[mask, 560, 690], [mask + 12, RS[0], RS[1], 18, 50], [mask + 38, 1240, 690, 16, 40]]) : null;
    const e3op = f >= mask + 48 ? outF(f, mask + 50, 6) : fadeIn(f, mask, 4);
    const doorOpen = prog(f, mask + 34, 8) - prog(f, mask + 60, 10);
    const sightP = prog(f, scan, 14);
    const sweepY = f < scan + 14 ? CRY[0] : lerp(CRY[0], CRY[2], prog(f, scan + 16, 22));
    const proud = f >= ask && f < ask + 40 ? 1 + 0.03 * Math.sin(((f - ask) / 20) * Math.PI) : 1;
    const binRot = shake(f, fake + 110, 16, 7) + shake(f, icmp + 42, 16, 7);
    const dmW = wOf(L('doorman'), 300);
    return (
      <>
        <Pic src={K('hacker')} x={470} y={850} h={260} bottom sc={pop(f, help)} />
        {f >= no && <Pic src={PO('l02_10')} x={606} y={600} h={60} sc={pop(f, no)} rot={f >= scan ? osc(f, 1.2, 4) : 0} />}
        <div style={{position: 'absolute', left: 1000 - dmW / 2, top: 550, width: dmW, height: 300, transform: `scale(${proud * pop(f, help + 4)})`, transformOrigin: '50% 100%'}}>
          <Img src={staticFile(L('doorman') + '.png')} style={{width: dmW, height: 300, transform: 'scaleX(-1)'}} />
        </div>
        <Door x0={1150} y0={510} w={180} h={340} open={doorOpen} flash={f >= mask + 54 && f < mask + 80 ? 0.75 * (1 - (f - mask - 54) / 26) : 0} op={fadeIn(f, help + 6, 8)} />
        <Pic src={PO('l04_5')} x={RS[0]} y={850} h={100} bottom sc={pop(f, help + 8)} rot={binRot} />
        {/* the list card */}
        {f >= help + 10 && (
          <div style={{position: 'absolute', left: CR[0] - 15, top: 245, width: 300, height: 200, transform: `scale(${pop(f, help + 10)})`, background: '#FFFBEF', border: `4px solid ${NAVY}`, borderRadius: 18, boxSizing: 'border-box', boxShadow: '0 6px 0 rgba(33,41,63,0.10)'}} />
        )}
        {f >= help + 14 && (
          <>
            <Row x={1400} y={CRY[0]} w={280} h={52} n={1} act="Deny" who="office" g={Math.max(pulse(f, fake + 26, 2, 10), sightP >= 1 && Math.abs(sweepY - CRY[0]) < 20 && f < mask ? 0.5 : 0)} gc={DEN} op={fadeIn(f, help + 14, 6)} />
            <Row x={1400} y={CRY[1]} w={280} h={52} n={2} act="Deny" who="sonar" g={Math.max(pulse(f, ping + 20, 2, 10), pulse(f, icmp + 16, 2, 10))} gc={DEN} op={fadeIn(f, help + 18, 6)} />
            <Row x={1400} y={CRY[2]} w={280} h={52} n={3} act="Permit" who="flour" g={Math.max(f >= need && f < fake ? 0.8 : 0, f >= scan + 30 && f < mask + 30 ? 0.9 : 0, f >= mask + 30 && f < mask + 60 ? 1 : 0)} gc={f >= scan + 30 && f < mask + 30 ? COL.yellow : PER} op={fadeIn(f, help + 22, 6)} />
          </>
        )}
        {/* sonar pings fizzle before the doorman */}
        {f >= ping && f < ping + 30 && (
          <Svg>
            {[0, 1, 2].map((i) => {
              const t = (f - ping - i * 5) / 22;
              if (t < 0 || t > 1) return null;
              const cx = lerp(560, 860, t), cy = lerp(680, 480, t);
              return <path key={i} d={`M ${cx - 10} ${cy - 30} A 34 34 0 0 1 ${cx - 10} ${cy + 30}`} fill="none" stroke={DEN} strokeWidth={6} strokeLinecap="round" opacity={1 - t * 0.6} />;
            })}
          </Svg>
        )}
        <Burst f={f} at={ping + 24} x={868} y={476} r={26} color={DEN} n={7} />
        {e1 && (
          <Env x={e1[0]} y={e1y} sc={e1s} who="hacker" bad={peel > 0.5} op={f >= fake + 98 ? 1 - clamp01((f - fake - 106) / 6) : 1}>
            {peel < 1 && (
              <div style={{position: 'absolute', left: 42 - 28, top: 52 - 28, width: 56, height: 56, transform: `translate(${60 * peel}px, ${70 * peel}px) rotate(${80 * peel}deg)`, transformOrigin: '0% 0%', opacity: 1 - peel}}>
                <Av k="office" x={28} y={28} d={56} />
              </div>
            )}
          </Env>
        )}
        {e2 && <Env x={e2[0]} y={e2y} sc={f >= icmp + 30 ? lerp(1, 0.42, clamp01((f - icmp - 30) / 14)) : lerp(0.4, 1, prog(f, icmp, 18))} who="redirect" op={f >= icmp + 30 ? 1 - clamp01((f - icmp - 38) / 6) : 1} />}
        {e3 && (
          <Env x={e3[0]} y={e3[1]} sc={f >= mask + 38 ? lerp(1, 0.5, prog(f, mask + 38, 16)) : lerp(0.4, 1, prog(f, mask, 12))} who="hacker" op={e3op}>
            {f >= mask + 4 && <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${lerp(-60, 0, prog(f, mask + 4, 10))}px, ${lerp(-80, 0, prog(f, mask + 4, 10))}px)`}}><Av k="flour" x={42} y={52} d={56} /></div>}
          </Env>
        )}
        {f >= scan && f < mask + 30 && (
          <Svg op={outF(f, mask + 20, 10)}>
            <line x1={646} y1={598} x2={lerp(646, CR[0] - 8, sightP)} y2={lerp(598, sweepY, sightP)} stroke={COL.yellow} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" />
          </Svg>
        )}
        <Burst f={f} at={mask + 54} x={1240} y={650} r={60} color={DEN} />
        <Chip f={f} a={fake + 44} out={ask} x={590} y={360} en="spoofing" ru="подделка адреса" flipAt={icmp + 10} en2="ICMP echo · redirect" ru2="снаружи нельзя" />
        <Chip f={f} a={mask + 48} x={590} y={300} en="false sense of security" ru="ложное чувство безопасности" />
        <TC f={f} a={help} out={mask - 4} term="ACLs vs attacks" def="Mitigate spoofing and DoS: permit only needed traffic, block inbound ICMP echo and redirect, filter SNMP from unauthorized hosts." hl={['permit only needed traffic', 'ICMP echo and redirect']} ru="пропускать только нужное" />
        <TC f={f} a={mask} term="Limits of ACLs" def="Attackers learn what ACLs allow and spoof it: ACLs alone give a false sense of security." hl={['learn what ACLs allow', 'false sense of security']} ru="одного списка мало" />
      </>
    );
  },
  bot: (f) => {
    const need = C('b37.need'), fake = C('b37.fake'), ping = C('b38.ping'), s7 = LS('s07'), no = C('b39.no'), scan = C('b39.scan'), mask = C('b39.mask');
    return B({
      pose: ps(f, [[0, 'explain'], [need, 'point'], [fake + 40, 'point'], [ping, 'explain'], [s7, 'idle'], [no, 'think'], [scan, 'point'], [mask + 20, 'explain']]),
      emo: em(f, [[0, 'neutral'], [no, 'worried']]),
      gaze: gz(f, [[0, [470, 700]], [need, [1400, 407]], [fake, [810, 470]], [fake + 98, [810, 800]], [ping, [700, 600]], [s7, STU_EYE()], [no, [470, 650]], [scan, [900, 480]], [mask + 30, [1240, 650]]]),
    });
  },
  stu: (f) => {
    const fake = C('b37.fake'), icmp = C('b38.icmp'), ask = C('s07.ask'), mask = C('b39.mask');
    return S({
      pose: ps(f, [[0, 'idle'], [fake + 40, 'think'], [icmp, 'thumb'], [ask, 'hand'], [mask + 30, 'panic']]),
      emo: em(f, [[0, 'neutral'], [fake + 40, 'surprised'], [icmp, 'happy'], [ask, 'happy'], [C('b39.no'), 'think'], [mask + 30, 'worried']]),
      gaze: gz(f, [[0, [810, 470]], [ask, BOT_EYE()], [C('b39.scan'), [1400, 345]], [mask + 30, [1240, 650]]]),
      jump: hop(f, fake + 44, 12, 18) + hop(f, mask + 56, 14, 26),
    });
  },
};

/* ------------------------------------------------------------------ the apartment building door and the concierge levels */
const bdGeo = (cx: number, by: number, h: number) => {
  const s = h / 423, w = 382 * s, x0 = cx - w / 2, y0 = by - h;
  return {x0, y0, w, s, dx0: x0 + 100 * s, dx1: x0 + 245 * s, dy0: y0 + 135 * s, dy1: y0 + 345 * s, lamp: [x0 + 191 * s, y0 + 85 * s] as P2};
};
/** the building door picture with an open doorway overlay (open 0..1), a red flash, a lamp glow */
function BDoor({cx, by, h, open = 0, flash = 0, lamp = 0, sc = 1, dy = 0, op = 1}: {cx: number; by: number; h: number; open?: number; flash?: number; lamp?: number; sc?: number; dy?: number; op?: number}) {
  if (sc <= 0.001 || op <= 0) return null;
  const g = bdGeo(cx, by, h);
  return (
    <Grp sc={sc} ox={cx} oy={by} dy={dy} op={op}>
      <Pic src={L('building_door')} x={cx} y={by} h={h} bottom />
      <Svg>
        <defs>
          <linearGradient id="bdin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3A4568" />
            <stop offset="1" stopColor="#FFC766" />
          </linearGradient>
        </defs>
        {lamp > 0.02 && <circle cx={g.lamp[0]} cy={g.lamp[1] + 6} r={36} fill="#FFE27A" opacity={0.55 * lamp} />}
        {open > 0.02 && (
          <g opacity={Math.min(1, open)}>
            <rect x={g.dx0} y={g.dy0} width={g.dx1 - g.dx0} height={g.dy1 - g.dy0} fill="url(#bdin)" stroke={NAVY} strokeWidth={4} />
            <rect x={g.dx0} y={g.dy0} width={(g.dx1 - g.dx0) * 0.16} height={g.dy1 - g.dy0} fill="#8FD0FF" stroke={NAVY} strokeWidth={3} />
          </g>
        )}
        {flash > 0.02 && <rect x={g.dx0} y={g.dy0} width={g.dx1 - g.dx0} height={g.dy1 - g.dy0} fill={DEN} opacity={Math.min(1, flash)} />}
      </Svg>
    </Grp>
  );
}
const LVX = [1230, 1325, 1420, 1515];
function Levels({f, lit, a, glow = 0}: {f: number; lit: number[]; a: number; glow?: number}) {
  return (
    <>
      {LVX.map((x, i) => {
        const on = f >= lit[i];
        const p = pop(f, a + 4 * i);
        if (p <= 0.001) return null;
        const g = Math.max(pulse(f, lit[i], 1, 16), glow);
        return (
          <div key={i} style={{position: 'absolute', left: x - 38, top: 285 - 38, width: 76, height: 76, borderRadius: 38, background: on ? COL.yellow : '#DADFEA', border: `4px solid ${NAVY}`, boxSizing: 'border-box', textAlign: 'center', fontFamily: FONT, fontSize: 34, fontWeight: 900, color: on ? NAVY : '#8A93A8', lineHeight: '68px', transform: `scale(${p * (1 + 0.12 * g)})`, boxShadow: g > 0.02 ? `0 0 0 ${8 * g}px rgba(255,201,64,0.55)` : '0 4px 0 rgba(33,41,63,0.10)'}}>{i + 1}</div>
        );
      })}
    </>
  );
}
/** walking: x from a to b over d frames with a step bob */
const walk = (f: number, a: number, x0: number, x1: number, d: number): [number, number] => {
  const t = prog(f, a, d);
  const moving = f >= a && f < a + d;
  return [lerp(x0, x1, t), moving ? -Math.abs(Math.sin(((f - a) / 6) * Math.PI)) * 8 : 0];
};

/* =================================================================== 10 CONCIERGE: stateless and stateful */
const concierge: SceneDef = {
  id: 'concierge',
  tint: ['#EFF6FB', '#D3E6F4'],
  Stage: ({f}) => {
    const fw = C('b40.fw'), house = C('b40.house'), c1 = C('b41.c1'), pf = C('b41.pf'), c2 = C('b42.c2'), reply = C('b42.reply'), sf = C('b42.sf'), guess = C('s08.guess'), yes = C('b43.yes'), strg = C('b43.stranger');
    const g = bdGeo(960, 850, 400);
    const dcx = (g.dx0 + g.dx1) / 2;
    // level 1: courier then the hacker with a pizza box, both get in
    const cA = pf + 4, hA = pf + 66;
    const cur1 = f >= cA && f < cA + 64 ? (() => {
      const [x, b] = walk(f, cA, 470, 590, 16);
      if (f < cA + 34) return {x, y: 850 + b, s: 1, o: fadeIn(f, cA, 6)};
      const [x2, b2] = walk(f, cA + 34, 590, dcx, 22);
      return {x: x2, y: 850 + b2, s: lerp(1, 0.72, prog(f, cA + 34, 22)), o: outF(f, cA + 50, 8)};
    })() : null;
    const hk1 = f >= hA && f < hA + 56 ? (() => {
      if (f < hA + 28) return {x: 590, y: 850 + drop(f, hA, 0, 1), s: pop(f, hA), o: 1};
      const [x2, b2] = walk(f, hA + 28, 590, dcx, 20);
      return {x: x2, y: 850 + b2, s: lerp(1, 0.72, prog(f, hA + 28, 20)), o: outF(f, hA + 42, 8)};
    })() : null;
    const open1 = Math.max(prog(f, cA + 30, 6) - prog(f, cA + 60, 6), prog(f, hA + 24, 6) - prog(f, hA + 54, 6));
    const flash1 = f >= hA + 46 && f < hA + 70 ? 0.8 * (1 - (f - hA - 46) / 24) : 0;
    // level 2: the order goes out, the reply comes in, the stranger does not
    const ordE = f >= reply && f < reply + 40 ? mv(f, [[reply, dcx, 640], [reply, dcx, 380, 14], [reply + 14, 480, 380, 22]]) : null;
    const cur2 = f >= sf + 4 ? (() => {
      const [x, b] = walk(f, sf + 4, 470, 590, 16);
      if (f < yes + 6) return {x, y: 850 + b, s: 1, o: fadeIn(f, sf + 4, 6)};
      const [x2, b2] = walk(f, yes + 6, 590, dcx, 22);
      return {x: x2, y: 850 + b2, s: lerp(1, 0.72, prog(f, yes + 6, 22)), o: outF(f, yes + 22, 8)};
    })() : null;
    const open2 = prog(f, yes + 2, 6) - prog(f, yes + 32, 6);
    const hk2 = f >= strg + 4 ? (() => {
      const [x, b] = walk(f, strg + 4, 470, 600, 16);
      const bounce = f >= strg + 26 ? -20 * Math.sin(Math.PI * clamp01((f - strg - 26) / 10)) : 0;
      return {x: x + bounce + shake(f, strg + 26, 14, 6), y: 850 + b, s: 1, o: fadeIn(f, strg + 4, 6), slump: f >= strg + 36 ? 5 * prog(f, strg + 36, 10) : 0};
    })() : null;
    const slam = f >= strg + 22 && f < strg + 32 ? shake(f, strg + 22, 10, 6) : 0;
    const cardFlip = f >= c2 && f < c2 + 12 ? Math.abs(Math.cos(((f - c2) / 12) * Math.PI)) : 1;
    const lvl2 = f >= c2 + 6;
    const lineW = prog(f, reply + 4, 12);
    const pageShake = shake(f, strg + 20, 16, 7);
    const cardP = pop(f, c1 + 6);
    const rowG = Math.max(pulse(f, cA + 18, 1, 14), pulse(f, hA + 10, 1, 14));
    return (
      <>
        <Zoom f={f} k={[[house, 1.04], [strg + 30, 1]]} ox={1000} oy={600}>
          <BDoor cx={960} by={850} h={400} open={Math.max(open1, open2)} flash={flash1} lamp={f >= house ? 0.6 + 0.4 * Math.sin((f - house) / 9) : 0} dy={(1 - soft(f, fw)) * 50 + slam} op={fadeIn(f, fw, 8)} />
          {f >= c1 && <Pic src={L(lvl2 ? 'concierge_notebook' : 'concierge_list')} x={1300} y={850} h={280} bottom sc={lvl2 ? pop(f, c2 + 6) : pop(f, c1)} />}
          {cur1 && <Pic src={L('pizza_courier')} x={cur1.x} y={cur1.y} h={250} bottom flip sc={cur1.s} op={cur1.o} />}
          {hk1 && (
            <>
              <Pic src={K('hacker')} x={hk1.x} y={hk1.y} h={240} bottom sc={hk1.s} op={hk1.o} />
              <Svg op={hk1.o}>
                <g transform={`translate(${hk1.x + 40 * hk1.s} ${hk1.y - 120 * hk1.s}) scale(${hk1.s})`}>
                  <rect x={-34} y={-12} width={68} height={22} rx={4} fill="#fff" stroke={NAVY} strokeWidth={3.5} />
                  <rect x={-34} y={-12} width={68} height={8} rx={3} fill={DEN} stroke={NAVY} strokeWidth={3} />
                </g>
              </Svg>
            </>
          )}
          {cur2 && <Pic src={L('pizza_courier')} x={cur2.x} y={cur2.y} h={250} bottom flip sc={cur2.s} op={cur2.o} style={{filter: glowF(COL.yellow, pulse(f, guess, 3, 14))}} />}
          {hk2 && <Pic src={K('hacker')} x={hk2.x} y={hk2.y} h={240} bottom op={hk2.o} rot={-hk2.slump} />}
          {ordE && <Env x={ordE[0]} y={ordE[1]} who="door5" sc={0.8} op={Math.min(fadeIn(f, reply, 4), outF(f, reply + 30, 8))} />}
        </Zoom>
        <Levels f={f} lit={[c1, c2, 1e9, 1e9]} a={fw + 6} />
        {/* the concierge's card: a list (level 1), then a notebook page (level 2) */}
        {cardP > 0.01 && (
          <div style={{position: 'absolute', left: 1210, top: 350, width: 260, height: 180, transform: `translateX(${pageShake}px) scale(${cardP * cardFlip}, ${cardP})`, background: lvl2 ? '#FFFDF4' : '#FFFBEF', border: `4px solid ${NAVY}`, borderRadius: 16, boxSizing: 'border-box', boxShadow: '0 6px 0 rgba(33,41,63,0.10)', fontFamily: FONT, overflow: 'hidden', backgroundImage: lvl2 ? 'repeating-linear-gradient(0deg, transparent 0 33px, #D6E2F3 33px 35px)' : undefined}}>
            {!lvl2 ? (
              <>
                <Row x={128} y={46} w={232} h={56} act="Permit" who="courier" g={rowG} gc={PER} />
                <div style={{position: 'absolute', left: 12, top: 96, width: 232, display: 'flex', alignItems: 'center', gap: 10}}>
                  <svg width={46} height={52} viewBox="0 0 46 52" style={{flex: 'none'}}>
                    <rect x={6} y={4} width={34} height={44} rx={4} fill="#9475EB" stroke={NAVY} strokeWidth={3} />
                    <line x1={2} y1={48} x2={44} y2={4} stroke={DEN} strokeWidth={5} strokeLinecap="round" />
                  </svg>
                  <div>
                    <div style={{fontSize: 26, fontWeight: 800, color: NAVY, lineHeight: 1.05}}>no memory</div>
                    <div style={{fontSize: 20, fontWeight: 600, color: GR}}>без памяти</div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div style={{position: 'absolute', left: 0, top: 8, width: 252, textAlign: 'center'}}>
                  <div style={{fontSize: 26, fontWeight: 800, color: NAVY, lineHeight: 1.05}}>state table</div>
                  <div style={{fontSize: 20, fontWeight: 600, color: GR}}>кто кому писал</div>
                </div>
                <div style={{position: 'absolute', left: 22, top: 74, width: 210, height: 50, clipPath: `inset(0 ${100 - 100 * lineW}% 0 0)`, filter: glowF(COL.yellow, pulse(f, guess, 3, 14))}}>
                  <Av k="door5" x={24} y={25} d={46} />
                  <svg width={70} height={20} style={{position: 'absolute', left: 56, top: 15}}><path d="M2 10 H60 M50 2 L62 10 L50 18" fill="none" stroke={NAVY} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /></svg>
                  <Av k="pizza" x={146} y={25} d={46} />
                </div>
                {f >= yes && <Mk x={226} y={99} ok d={34} sc={pop(f, yes)} />}
                {f >= strg + 20 && (
                  <div style={{position: 'absolute', left: 22, top: 128, display: 'flex', alignItems: 'center', gap: 10, transform: `scale(${pop(f, strg + 20)})`, transformOrigin: '0% 50%'}}>
                    <Av k="hacker" x={22} y={22} d={44} />
                    <div style={{width: 44}} />
                    <Mk x={84} y={22} ok={false} d={34} />
                  </div>
                )}
              </>
            )}
          </div>
        )}
        <Chip f={f} a={strg + 34} x={600} y={405} en={'established:\nonly replies'} ru="в ACL: только ответы" />
        <TC f={f} a={fw} out={pf - 4} term="Firewall" def="A system that enforces an access control policy between networks." hl={['access control policy']} ru="граница между сетями (часть 3)" />
        <TC f={f} a={pf} out={sf - 4} term="Packet filtering (stateless) firewall" def="Filters at Layer 3 (sometimes 4) by a simple rule table; remembers nothing." hl={['remembers nothing']} ru="сверяет список, ничего не помнит" />
        <TC f={f} a={sf} term="Stateful firewall" def="Allows or blocks traffic by state, port and protocol, using a state table of connections." hl={['state table']} ru="помнит, кто начал разговор; пускает ответы" />
      </>
    );
  },
  bot: (f) => {
    const c1 = C('b41.c1'), pf = C('b41.pf'), reply = C('b42.reply'), s8 = LS('s08'), yes = C('b43.yes'), strg = C('b43.stranger');
    return B({
      pose: ps(f, [[0, 'explain'], [c1, 'point'], [pf, 'point'], [pf + 66, 'explain'], [reply, 'point'], [s8, 'idle'], [yes, 'cheer'], [strg, 'point']]),
      emo: em(f, [[0, 'neutral'], [pf + 100, 'worried'], [reply, 'neutral'], [yes, 'happy'], [strg, 'proud']]),
      gaze: gz(f, [[0, [960, 650]], [c1, [1230, 285]], [pf, [1300, 700]], [pf + 6, [600, 700]], [reply, [1340, 440]], [s8, STU_EYE()], [yes, [800, 700]], [strg, [600, 700]]]),
    });
  },
  stu: (f) => {
    const pf = C('b41.pf'), reply = C('b42.reply'), guess = C('s08.guess'), yes = C('b43.yes');
    return S({
      pose: ps(f, [[0, 'idle'], [pf + 110, 'shrug'], [reply, 'think'], [guess, 'hand'], [yes, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [pf + 110, 'surprised'], [reply, 'think'], [guess, 'happy'], [yes, 'happy']]),
      gaze: gz(f, [[0, [960, 650]], [pf + 66, [700, 700]], [reply, [1340, 440]], [guess, BOT_EYE()], [yes, [800, 700]]]),
      jump: hop(f, pf + 112, 12, 20),
    });
  },
};

/* =================================================================== 11 PROXY: the concierge fetches the parcel; the one with an X-ray */
const CHK: P2 = [720, 460];
function Parcel({x, y, s = 1, op = 1, lid = 0, xray = 0, inside}: {x: number; y: number; s?: number; op?: number; lid?: number; xray?: number; inside?: 'bomb' | 'phone'}) {
  if (op <= 0 || s <= 0.001) return null;
  const h = 90, w = wOf(L('parcel_box'), h);
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: Math.min(1, op), transform: `scale(${s})`}}>
      <Img src={staticFile(L('parcel_box') + '.png')} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, filter: xray > 0.02 ? `grayscale(${xray}) brightness(${1 + 0.2 * xray})` : undefined}} />
      {lid > 0.02 && (
        <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <path d={`M ${w * 0.08} ${h * 0.3} L ${w * 0.08 - 26 * lid} ${h * 0.3 - 30 * lid} L ${w * 0.45} ${h * 0.3 - 34 * lid} L ${w * 0.5} ${h * 0.3} Z`} fill="#D9A066" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
          <path d={`M ${w * 0.92} ${h * 0.3} L ${w * 0.92 + 26 * lid} ${h * 0.3 - 30 * lid} L ${w * 0.55} ${h * 0.3 - 34 * lid} L ${w * 0.5} ${h * 0.3} Z`} fill="#E3B07A" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
        </svg>
      )}
      {xray > 0.02 && (
        <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: xray}}>
          <rect x={2} y={2} width={w - 4} height={h - 4} rx={8} fill="rgba(64,133,255,0.72)" stroke="#BFE0FF" strokeWidth={3} />
          {inside === 'bomb' && (
            <g fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round">
              <circle cx={w / 2 - 4} cy={h / 2 + 6} r={20} />
              <path d={`M ${w / 2 + 10} ${h / 2 - 10} q 10 -14 22 -8`} />
              <path d={`M ${w / 2 + 34} ${h / 2 - 22} l 5 -5 M ${w / 2 + 34} ${h / 2 - 14} l 7 0`} stroke={COL.yellow} />
            </g>
          )}
          {inside === 'phone' && (
            <g>
              <rect x={w / 2 - 17} y={h / 2 - 30} width={34} height={60} rx={6} fill="none" stroke="#fff" strokeWidth={4} />
              <circle cx={w / 2} cy={h / 2 - 2} r={11} fill={DEN} stroke="#fff" strokeWidth={2.5} />
              <text x={w / 2} y={h / 2 + 4} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={16} fill="#fff">!</text>
            </g>
          )}
        </svg>
      )}
    </div>
  );
}
const proxy: SceneDef = {
  id: 'proxy',
  tint: ['#F7EEF8', '#E9D4EC'],
  Stage: ({f}) => {
    const c3 = C('b44.c3'), opn = C('b44.open'), nev = C('b44.never'), ag = C('b44.ag'), c4 = C('b45.c4'), ngfw = C('b45.ngfw'), ips = C('b46.ips'), apps = C('b46.apps');
    const g = bdGeo(1130, 850, 380);
    const dc: P2 = [(g.dx0 + g.dx1) / 2, (g.dy0 + g.dy1) / 2];
    const stX = 470 + (f >= nev && f < nev + 30 ? Math.min(60, (f - nev) * 6) - (f >= nev + 10 ? Math.min(60, (f - nev - 10) * 5) : 0) : 0);
    const bump = shake(f, nev + 10, 14, 6);
    const lvl4 = f >= c4 + 4;
    // parcel 1: opened and carried inside
    const p1 = f >= c3 + 10 && f < nev + 36 ? mv(f, [[c3 + 10, 560, 560], [opn, CHK[0], CHK[1], 14, 40], [nev + 8, dc[0], dc[1], 20, 50]]) : null;
    const lid1 = prog(f, opn + 14, 8);
    const q1 = f >= opn + 18 && f < nev + 8;
    // parcel 2: X-ray shows a bomb → bin; parcel 3: X-ray shows a risky app → bin
    const toBin = (a: number): KF[] => [[a, CHK[0], CHK[1]], [a, 880, 450, 10], [a + 10, 880, 735, 12]];
    const p2 = f >= c4 + 8 && f < ips + 34 ? mv(f, [[c4 + 8, 560, 560], [c4 + 8, CHK[0], CHK[1], 16, 40], ...toBin(ips + 6).slice(1)]) : null;
    const p3 = f >= apps && f < apps + 60 ? mv(f, [[apps, 560, 560], [apps, CHK[0], CHK[1], 14, 40], ...toBin(apps + 32).slice(1)]) : null;
    const binS = (a: number) => (f >= a + 10 ? lerp(1, 0.7, prog(f, a + 10, 12)) : 1);
    const binRot = shake(f, ips + 28, 16, 7) + shake(f, apps + 54, 16, 7);
    const open = prog(f, nev + 22, 6) - prog(f, nev + 40, 8);
    return (
      <>
        <BDoor cx={1130} by={850} h={380} open={open} />
        <Svg op={fadeIn(f, c3 + 6, 8)}>
          <line x1={580} y1={792} x2={580} y2={850} stroke={DEN} strokeWidth={7} strokeDasharray="12 9" strokeLinecap="round" />
        </Svg>
        {f >= c3 + 6 && <Pic src={L('stranger')} x={stX + bump} y={850 + 60 * (1 - soft(f, c3 + 6))} h={250} bottom op={fadeIn(f, c3 + 6, 8)} />}
        {f >= c3 && <Pic src={L(lvl4 ? 'concierge_xray' : 'concierge_parcel')} x={720} y={850} h={280} bottom sc={lvl4 ? pop(f, c4 + 4) : pop(f, c3)} />}
        <Pic src={PO('l04_5')} x={880} y={850} h={90} bottom sc={pop(f, c3 + 8)} rot={binRot} />
        {p1 && <Parcel x={p1[0]} y={p1[1]} lid={lid1} s={f >= nev + 8 ? lerp(1, 0.6, prog(f, nev + 8, 20)) : 1} op={f >= nev + 22 ? outF(f, nev + 26, 8) : fadeIn(f, c3 + 10, 6)} />}
        {q1 && (
          <div style={{position: 'absolute', left: CHK[0], top: CHK[1] - 70 - 10 * prog(f, opn + 18, 10), transform: `translate(-50%,-50%) scale(${pop(f, opn + 18)})`, fontFamily: FONT, fontSize: 46, fontWeight: 900, color: f >= opn + 34 ? PER : COL.yellow, WebkitTextStroke: `2px ${NAVY}`, paintOrder: 'stroke fill'}}>{f >= opn + 34 ? '✓' : '?'}</div>
        )}
        {p2 && <Parcel x={p2[0]} y={p2[1]} s={binS(ips + 6)} xray={prog(f, ngfw + 4, 10)} inside="bomb" op={f >= ips + 22 ? outF(f, ips + 24, 6) : fadeIn(f, c4 + 8, 6)} />}
        {f >= ips && f < ips + 14 && <Svg><rect x={CHK[0] - 70} y={CHK[1] - 60} width={140} height={120} rx={20} fill={DEN} opacity={0.4 * (1 - (f - ips) / 14)} /></Svg>}
        {p3 && <Parcel x={p3[0]} y={p3[1]} s={binS(apps + 32)} xray={prog(f, apps + 16, 10)} inside="phone" op={f >= apps + 48 ? outF(f, apps + 50, 6) : fadeIn(f, apps, 6)} />}
        <Levels f={f} lit={[-100, -100, c3, c4]} a={-200} glow={pulse(f, apps + 40, 1, 20)} />
        <Chip f={f} a={ips + 2} out={apps} x={720} y={350} en="IPS" ru="ловит атаки" />
        <Chip f={f} a={apps + 18} x={720} y={350} en="risky app" ru="опасное приложение" />
        <TC f={f} a={ag} out={ngfw - 4} term="Application gateway (proxy) firewall" def="Filters at Layers 3, 4, 5 and 7; it connects to the server on behalf of the client." hl={['on behalf of the client']} ru="сам ходит за посылкой и смотрит внутрь" />
        <TC f={f} a={ngfw} term="NGFW — Next-generation firewall" def="Beyond stateful: integrated IPS, application awareness and control, future threat feeds." hl={['integrated IPS', 'application awareness and control']} ru="плюс ловит атаки и опасные приложения" />
      </>
    );
  },
  bot: (f) => {
    const c3 = C('b44.c3'), nev = C('b44.never'), c4 = C('b45.c4'), ips = C('b46.ips'), apps = C('b46.apps');
    return B({
      pose: ps(f, [[0, 'explain'], [c3, 'point'], [nev, 'point'], [c4, 'explain'], [ips, 'point'], [apps + 30, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [apps + 30, 'happy']]),
      gaze: gz(f, [[0, [900, 600]], [c3, [720, 700]], [nev, [580, 820]], [c4, [720, 460]], [ips, [720, 460]], [apps + 30, [1420, 285]]]),
    });
  },
  stu: (f) => {
    const opn = C('b44.open'), ngfw = C('b45.ngfw'), apps = C('b46.apps');
    return S({
      pose: ps(f, [[0, 'idle'], [opn + 18, 'idle'], [ngfw, 'think'], [apps + 30, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [opn + 18, 'surprised'], [ngfw, 'think'], [apps + 30, 'happy']]),
      gaze: gz(f, [[0, [720, 600]], [opn, [720, 460]], [C('b46.ips'), [880, 760]], [apps + 30, [1420, 285]]]),
      jump: hop(f, opn + 20, 12, 18),
    });
  },
};

/* =================================================================== 12 DMZ: the bakery cut open */
const SH = {cx: 1150, by: 850, h: 340};
const shS = SH.h / 634, shX0 = SH.cx - (1433 * shS) / 2, shY0 = SH.by - SH.h;
const SP = (px: number, py: number): P2 => [shX0 + px * shS, shY0 + py * shS];
const FD = SP(40, 520), IDP = SP(757, 470), SV1 = SP(423, 352), SV2 = SP(530, 352), DK = SP(1085, 455), SAFE = SP(1272, 462);
const dmz: SceneDef = {
  id: 'dmz',
  tint: ['#FDF3E7', '#F5DFC0'],
  Stage: ({f}) => {
    const q = C('b47.q'), cust = C('b47.cust'), back = C('b47.back'), shop = C('b48.shop'), floor = C('b48.floor'), safe = C('b48.safe'), inn = C('b49.in'), out = C('b49.out'),
      rule = C('b50.rule'), block = C('b50.block'), dm = C('b51.dmz'), small = C('b51.small'), srv = C('b51.srv'), ask = C('s09.ask'), stuck = C('b52.stuck'), wall = C('b52.wall');
    const end = sEnd('dmz');
    const shP = soft(f, q, 110);
    // customers' envelopes: street → front door → servers
    const pk: React.ReactNode[] = [];
    for (let e = cust, i = 0; e <= Math.min(f, end - 50); e += 22, i++) {
      const t = f - e;
      const tgt = i % 2 ? SV2 : SV1;
      const p = t < 26 ? mv(f, [[e, 545, 790], [e, FD[0] + 10, 790, 26]]) : mv(f, [[e + 26, FD[0] + 10, 790], [e + 26, tgt[0], tgt[1] + 34, 24, 30]]);
      if (t > 54) continue;
      pk.push(<Pk key={'c' + i} x={p[0]} y={p[1]} s={0.7} op={Math.min(1, t / 4, (54 - t) / 4)} />);
      if (t > 50 && f >= srv) pk.push(<Burst key={'s' + i} f={f} at={e + 50} x={tgt[0]} y={tgt[1]} r={30} color={PER} n={6} />);
    }
    // office → internet and back
    const offOut = f >= rule && f < rule + 50 ? mv(f, [[rule, DK[0], DK[1]], [rule, IDP[0], IDP[1] + 40, 14], [rule + 14, FD[0] + 10, 780, 20], [rule + 34, 560, 580, 16, 30]]) : null;
    const offBack = f >= rule + 48 && f < rule + 100 ? mv(f, [[rule + 48, 560, 580], [rule + 48, FD[0] + 10, 790, 16, 30], [rule + 64, IDP[0], IDP[1] + 50, 18], [rule + 82, DK[0], DK[1], 14]]) : null;
    // the hacker's envelope bounces off the locked inner door
    const hk = f >= block && f < block + 52 ? mv(f, [[block, 660, 720], [block, FD[0] + 10, 790, 14, 30], [block + 14, IDP[0] - 46, IDP[1] + 40, 16], [block + 30, IDP[0] - 110, 790, 14, 40]]) : null;
    // s09: the hacker hacks a server; then the server's red envelope bounces off the inner door too
    const hk2 = f >= ask && f < ask + 40 ? mv(f, [[ask, 660, 720], [ask, FD[0] + 10, 790, 14, 30], [ask + 14, SV1[0], SV1[1] + 30, 16, 30]]) : null;
    const srvRed = f >= ask + 30 ? fadeIn(f, ask + 30, 8) : 0;
    const hk3 = f >= stuck && f < stuck + 44 ? mv(f, [[stuck, SV1[0] + 20, SV1[1] + 20], [stuck, IDP[0] - 46, IDP[1] + 30, 16, 30], [stuck + 16, IDP[0] - 120, IDP[1] + 90, 14, 40]]) : null;
    const lockG = f >= rule + 10 && f < rule + 24 ? 1 : f >= rule + 70 && f < rule + 84 ? 1 : 0;
    const lockR = Math.max(f >= block + 28 && f < block + 42 ? 1 : 0, f >= stuck + 14 && f < stuck + 28 ? 1 : 0);
    const padY = f >= safe ? IDP[1] + 26 + drop(f, safe, 30, 8) : 0;
    const salesGlow = f >= floor ? fadeIn(f, floor, 12) : 0;
    const outline = f >= small ? 0.6 + 0.4 * Math.sin((f - small) / 7) : 0;
    const backG = Math.max(pulse(f, back, 2, 14), f >= stuck + 20 && f < wall + 20 ? 0.6 : 0);
    const barP = prog(f, wall, 18);
    return (
      <>
        <Zoom f={f} k={[[shop, 1.04], [dm, 1]]} ox={1100} oy={660}>
          <Pic src={PO('l02_4')} x={470} y={850} h={120} bottom sc={pop(f, q + 6)} style={{filter: glowF(COL.yellow, pulse(f, cust, 2, 14))}} />
          <Pic src={K('hacker')} x={640} y={850} h={200} bottom sc={pop(f, q + 10)} />
          <Pic src={L('internet_cloud')} x={540} y={560 + osc(f, 3, 3)} h={110} sc={pop(f, q + 14)} />
          <Grp dy={(1 - shP) * 60} op={clamp01(shP * 1.5)}>
            <Pic src={L('shop_cutaway')} x={SH.cx} y={SH.by} h={SH.h} bottom style={{filter: glowF(PER, backG * 0)}} />
            <Svg>
              {salesGlow > 0 && <rect x={SP(62, 220)[0]} y={SP(62, 220)[1]} width={573 * shS} height={375 * shS} fill="#FFE9A8" opacity={0.28 * salesGlow} />}
              {outline > 0 && <rect x={SP(58, 218)[0]} y={SP(58, 218)[1]} width={580 * shS} height={384 * shS} rx={10} fill="none" stroke="#FF9F43" strokeWidth={7} opacity={outline} />}
              {backG > 0.02 && <rect x={SP(884, 218)[0]} y={SP(884, 218)[1]} width={520 * shS} height={384 * shS} rx={10} fill="none" stroke={PER} strokeWidth={7} opacity={backG} />}
              {srvRed > 0 && <rect x={SV1[0] - 26} y={SV1[1] - 25} width={52} height={50} rx={6} fill={DEN} opacity={0.5 * srvRed} />}
              {f >= srv && f < srv + 40 && [SV1, SV2].map(([x, y], i) => <circle key={i} cx={x + 14} cy={y - 10} r={6} fill={PER} opacity={Math.abs(Math.sin((f - srv) / 4 + i))} />)}
            </Svg>
          </Grp>
          {pk}
          {offOut && <Pk x={offOut[0]} y={offOut[1]} s={0.75} c={PER} />}
          {offBack && <Pk x={offBack[0]} y={offBack[1]} s={0.75} c={PER} />}
          {hk && <Pk x={hk[0]} y={hk[1]} s={0.75} c={DEN} op={f >= block + 30 ? outF(f, block + 36, 10) : 1} />}
          {hk2 && <Pk x={hk2[0]} y={hk2[1]} s={0.75} c={DEN} op={outF(f, ask + 30, 6)} />}
          {hk3 && <Pk x={hk3[0]} y={hk3[1]} s={0.75} c={DEN} op={f >= stuck + 18 ? outF(f, stuck + 26, 10) : 1} />}
          {f >= safe && <Pic src={L('padlock_closed')} x={IDP[0]} y={padY} h={60} op={fadeIn(f, safe, 4)} style={{filter: lockG ? glowF(PER, 1) : lockR ? glowF(DEN, 1) : undefined}} />}
        </Zoom>
        {barP > 0 && (
          <Svg>
            <defs>
              <linearGradient id="riskbar" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor={DEN} />
                <stop offset="0.5" stopColor="#FF9F43" />
                <stop offset="1" stopColor={PER} />
              </linearGradient>
            </defs>
            <rect x={450} y={319} width={1000 * barP} height={22} rx={11} fill="url(#riskbar)" stroke={NAVY} strokeWidth={3.5} />
            {[540, 950, 1380].map((x) => (x - 450 < 1000 * barP ? <line key={x} x1={x} y1={344} x2={x} y2={360} stroke={NAVY} strokeWidth={4} strokeLinecap="round" /> : null))}
          </Svg>
        )}
        <Chip f={f} a={out} x={540} y={410} en="Outside" ru="чужая сеть" />
        <Chip f={f} a={dm + 6} x={950} y={410} en="DMZ" ru="торговый зал" g={outline * 0.5} gc="#FF9F43" />
        <Chip f={f} a={inn + 6} x={1380} y={410} en="Inside" ru="доверенная сеть" />
        <TC f={f} a={inn} out={dm - 4} term="Inside / Outside" def="Inside: private, trusted network. Outside: public, untrusted network." hl={['trusted', 'untrusted']} ru="своя сеть — доверенная, интернет — чужой" />
        <TC f={f} a={dm} out={wall - 4} term="DMZ" def="A small network between the trusted private network and the internet; web and mail servers live there." hl={['small network between', 'web and mail servers']} ru="демилитаризованная зона — «торговый зал» сети" />
        <TC f={f} a={wall} term="Zones of risk" def="Most networks have 2–4 zones: trusted LAN, extranet, DMZ, internet. Firewalls in layers guard the borders." hl={['2–4 zones', 'Firewalls in layers']} ru="чем дальше от офиса, тем меньше доверия" />
      </>
    );
  },
  bot: (f) => {
    const floor = C('b48.floor'), inn = C('b49.in'), out = C('b49.out'), rule = C('b50.rule'), dm = C('b51.dmz'), s9 = LS('s09'), stuck = C('b52.stuck');
    return B({
      pose: ps(f, [[0, 'explain'], [floor, 'point'], [inn, 'point'], [out, 'point'], [rule, 'explain'], [dm, 'point'], [s9, 'idle'], [stuck, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [stuck, 'proud']]),
      gaze: gz(f, [[0, [560, 700]], [floor, [950, 700]], [inn, [1380, 700]], [out, [540, 650]], [rule, [1100, 740]], [dm, [950, 410]], [s9, STU_EYE()], [stuck, [1172, 740]]]),
    });
  },
  stu: (f) => {
    const floor = C('b48.floor'), block = C('b50.block'), ask = C('s09.ask'), wall = C('b52.wall');
    return S({
      pose: ps(f, [[0, 'idle'], [floor, 'think'], [block, 'idle'], [ask, 'hand'], [wall, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [floor, 'think'], [block + 20, 'surprised'], [ask, 'worried'], [wall, 'happy']]),
      gaze: gz(f, [[0, [800, 700]], [block, [1150, 760]], [ask, BOT_EYE()], [C('b52.stuck'), [1172, 740]], [wall, [950, 330]]]),
      jump: hop(f, block + 30, 12, 18),
    });
  },
};

/* ------------------------------------------------------------------ floor plan pieces (zones, defaults) */
type Room = {x: number; y: number; w: number; h: number; fill: string; en: string; ru?: string; door: 'L' | 'R'; dy0: number; dy1: number};
function Rooms({f, a, rooms, fillAt, pulseAt = [], glow = []}: {f: number; a: number; rooms: Room[]; fillAt: number[]; pulseAt?: number[]; glow?: number[]}) {
  const wall = prog(f, a, 18);
  if (wall <= 0) return null;
  return (
    <>
      <Svg>
        {rooms.map((r, i) => {
          const fo = fadeIn(f, fillAt[i], 10);
          const per = 2 * (r.w + r.h);
          const pz = Math.max(pulse(f, pulseAt[i] ?? -999, 1, 16), glow[i] ?? 0);
          const dx = r.door === 'L' ? r.x : r.x + r.w;
          return (
            <g key={i}>
              <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={10} fill={r.fill} opacity={fo} />
              {pz > 0.02 && <rect x={r.x - 8} y={r.y - 8} width={r.w + 16} height={r.h + 16} rx={16} fill="none" stroke={COL.yellow} strokeWidth={8} opacity={pz} />}
              <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={10} fill="none" stroke={NAVY} strokeWidth={10} strokeDasharray={`${per * wall} ${per}`} />
              {fo > 0 && <rect x={dx - 7} y={r.dy0} width={14} height={r.dy1 - r.dy0} fill={r.fill} />}
            </g>
          );
        })}
      </Svg>
      {rooms.map((r, i) =>
        f < fillAt[i] ? null : (
          <div key={'t' + i} style={{position: 'absolute', left: r.x + r.w / 2, top: r.y + 38, transform: `translate(-50%,-50%) scale(${pop(f, fillAt[i])})`, textAlign: 'center', fontFamily: FONT, whiteSpace: 'nowrap'}}>
            <div style={{fontSize: 27, fontWeight: 900, color: NAVY, lineHeight: 1.05}}>{r.en}</div>
            {r.ru && <div style={{fontSize: 21, fontWeight: 600, color: GR}}>{r.ru}</div>}
          </div>
        ),
      )}
    </>
  );
}
const ZR: Room[] = [
  {x: 400, y: 300, w: 240, h: 520, fill: '#D5EFD0', en: 'Inside', ru: 'офис', door: 'R', dy0: 540, dy1: 600},
  {x: 880, y: 300, w: 240, h: 240, fill: '#FFE1BF', en: 'DMZ', door: 'L', dy0: 400, dy1: 460},
  {x: 880, y: 580, w: 240, h: 240, fill: '#FBD2D2', en: 'Internet', ru: 'интернет', door: 'L', dy0: 640, dy1: 700},
];
const ZPATH: P2[] = [[600, 570], [709, 570], [811, 590], [880, 670], [962, 716]];
const rev = (p: P2[]) => [...p].reverse();
/** a packet along a polyline: starts at a, speed v px/frame, optional stop distance (it waits there) */
const onPath = (f: number, a: number, p: P2[], v = 14, stopD?: number): {x: number; y: number; done: boolean; stopped: boolean} | null => {
  if (f < a) return null;
  const tot = plen(p);
  let d = (f - a) * v;
  let stopped = false;
  if (stopD !== undefined && d >= stopD) { d = stopD; stopped = true; }
  const [x, y] = along(p, Math.min(d, tot));
  return {x, y, done: d >= tot, stopped};
};
function Memo({x, y, sc = 1, ok = 0}: {x: number; y: number; sc?: number; ok?: number}) {
  if (sc <= 0.001) return null;
  return (
    <svg width={44} height={52} style={{position: 'absolute', left: x - 22, top: y - 26, overflow: 'visible', transform: `scale(${sc})`, filter: glowF(PER, ok)}}>
      <rect x={3} y={6} width={38} height={44} rx={5} fill="#FFFBEF" stroke={NAVY} strokeWidth={3.5} />
      <rect x={12} y={1} width={20} height={9} rx={3} fill="#AEB8CC" stroke={NAVY} strokeWidth={3} />
      {[20, 29, 38].map((yy) => <line key={yy} x1={10} y1={yy} x2={34} y2={yy} stroke="#C2CCDC" strokeWidth={3} />)}
      {ok > 0.02 && <path d="M12 30 L19 37 L32 22" stroke={PER} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ok} />}
    </svg>
  );
}

/* =================================================================== 13 ZONES: rooms, a pair of rooms, three guards */
const zones: SceneDef = {
  id: 'zones',
  tint: ['#EEF5EE', '#D5E8D6'],
  Stage: ({f}) => {
    const zpf = C('b53.zpf'), zone = C('b54.zone'), z = C('b54.z'), pair = C('b55.pair'), zp = C('b55.zp'), three = C('b56.three'), insp = C('b56.insp'), back = C('b56.back'),
      drp = C('b57.drop'), pas = C('b57.pass'), guess = C('s10.guess'), yes = C('b58.yes'), often = C('b58.often');
    const cab = prog(f, zone + 20, 14);
    const a1 = prog(f, pair, 16), a2 = prog(f, yes, 16);
    // envelopes
    const eIn = f < drp ? onPath(f, insp + 10, ZPATH) : null;
    const eInBack = f >= back && f < drp ? onPath(f, back, rev(ZPATH)) : null;
    const eDrop = f >= drp + 6 && f < drp + 40 ? onPath(f, drp + 6, ZPATH, 14, 109) : null;
    const dropT = drp + 6 + Math.ceil(109 / 14);
    const ePass = f >= pas + 6 && f < guess ? onPath(f, pas + 6, ZPATH) : null;
    const passRet = pas + 6 + Math.ceil(plen(ZPATH) / 14) + 6;
    const eRet = f >= passRet && f < yes + 8 ? onPath(f, passRet, rev(ZPATH), 14, 198) : f >= yes + 8 ? onPath(f, yes + 8 - Math.round(198 / 14), rev(ZPATH)) : null;
    const retStopT = passRet + Math.ceil(198 / 14);
    const guard = f >= pas ? 'guard_pass' : f >= drp ? 'guard_drop' : 'guard_inspect';
    const gA = f >= pas ? pas : f >= drp ? drp : insp;
    const act = f >= pas ? 2 : f >= drp ? 1 : f >= insp ? 0 : -1;
    const memoOn = f >= insp + 30 && f < drp;
    const selP = pop(f, three, 170, 13);
    const rowsSel: [string, string][] = [['Inspect', 'запомнить'], ['Drop', 'выбросить'], ['Pass', 'без памяти']];
    const star = f >= often;
    return (
      <>
        <Rooms f={f} a={zpf} rooms={ZR} fillAt={[zone, zone + 10, zone + 20]} pulseAt={[z, z + 16, z + 32]} />
        <Svg op={cab > 0 ? 1 : 0}>
          {([[[709, 570], [640, 570]], [[811, 540], [880, 430]], [[811, 590], [880, 670]]] as [P2, P2][]).map(([p0, p1], i) => (
            <g key={i}>
              <line x1={p0[0]} y1={p0[1]} x2={lerp(p0[0], p1[0], cab)} y2={lerp(p0[1], p1[1], cab)} stroke={NAVY} strokeWidth={11} strokeLinecap="round" />
              <line x1={p0[0]} y1={p0[1]} x2={lerp(p0[0], p1[0], cab)} y2={lerp(p0[1], p1[1], cab)} stroke="#9FD3FF" strokeWidth={5} strokeLinecap="round" />
            </g>
          ))}
        </Svg>
        {f >= zone && <Pic src={L('office_pcs')} x={520} y={560} h={100} sc={pop(f, zone)} />}
        {f >= zone + 10 && <Pic src={PO('l14_1')} x={1000} y={440} h={120} sc={pop(f, zone + 10)} />}
        {f >= zone + 20 && <Pic src={L('internet_cloud')} x={1000} y={730 + osc(f, 3, 2)} h={90} sc={pop(f, zone + 20)} />}
        <Pic src={L('router')} x={760} y={560} h={90} sc={pop(f, zpf + 8)} style={{filter: glowF(DEN, f >= drp + 12 && f < drp + 30 ? 0.8 : f >= retStopT && f < yes + 4 ? 0.5 + 0.5 * Math.sin((f - retStopT) / 4) : 0)}} />
        {/* zone-pair arrows: one direction each */}
        {a1 > 0 && (
          <Svg>
            <path d={qPathZ(650, 640, 760, 655, 868, 688, a1)} fill="none" stroke={COL.purple} strokeWidth={9} strokeLinecap="round" />
            {a1 >= 1 && <path d="M 850 672 L 878 692 L 846 700 Z" fill={COL.purple} stroke={NAVY} strokeWidth={3} strokeLinejoin="round" transform={`scale(${1 + 0.25 * pulse(f, zp, 2, 12)})`} style={{transformOrigin: '866px 690px'}} />}
          </Svg>
        )}
        {a2 > 0 && (
          <Svg>
            <path d={qPathZ(870, 732, 760, 712, 658, 690, a2)} fill="none" stroke={COL.teal} strokeWidth={9} strokeLinecap="round" />
            {a2 >= 1 && <path d="M 676 676 L 648 690 L 678 704 Z" fill={COL.teal} stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />}
          </Svg>
        )}
        {eIn && !eIn.done && <Pk x={eIn.x} y={eIn.y} s={0.6} />}
        {eInBack && !eInBack.done && <Pk x={eInBack.x} y={eInBack.y} s={0.6} c={PER} />}
        {eDrop && <Pk x={eDrop.x} y={eDrop.y} s={0.6 * (f >= dropT + 6 ? 1 - prog(f, dropT + 6, 10) : 1)} c={f >= dropT + 2 ? DEN : COL.blue} op={f >= dropT + 14 ? 0 : 1} />}
        {f >= dropT + 4 && f < dropT + 30 && <Mk x={709} y={500} ok={false} d={34} sc={pop(f, dropT + 4)} op={outF(f, dropT + 22, 8)} />}
        {ePass && !ePass.done && <Pk x={ePass.x} y={ePass.y} s={0.6} />}
        {f >= passRet - 4 && f < passRet + 30 && <Mk x={1062} y={668} ok d={30} sc={pop(f, passRet - 4)} op={outF(f, passRet + 20, 8)} />}
        {eRet && !eRet.done && <Pk x={eRet.x} y={eRet.y} s={0.6} c={f >= yes + 8 ? PER : COL.blue} op={f >= guess && f < yes ? 0.4 + 0.6 * Math.abs(Math.cos((f - guess) / 5)) : 1} />}
        {f >= retStopT && f < yes + 8 && <Mk x={840} y={640} ok={false} d={34} sc={pop(f, retStopT)} />}
        {/* the guard panel */}
        <Chip f={f} a={zp} x={1350} y={338} en={'Zone pair:\ninside → internet'} ru="пара зон" size={26} flipAt={yes} en2={'Zone pairs:\nboth ways'} ru2="в обе стороны" />
        {selP > 0.01 && (
          <div style={{position: 'absolute', left: 1185, top: 412, width: 330, height: 216, transform: `scale(${selP})`, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 18, boxSizing: 'border-box', boxShadow: '0 6px 0 rgba(33,41,63,0.10)', fontFamily: FONT}}>
            {rowsSel.map(([en, ru], i) => {
              const on = act === i;
              const gold = i === 0 && star;
              return (
                <div key={i} style={{position: 'absolute', left: 10, top: 8 + 68 * i, width: 302, height: 62, borderRadius: 12, background: on ? '#FFF1B8' : gold ? '#FFF6D6' : 'transparent', border: on ? `3px solid ${NAVY}` : '3px solid transparent', boxSizing: 'border-box', opacity: fadeIn(f, three + 6 * i, 6), boxShadow: gold ? '0 0 0 5px rgba(255,201,64,0.8)' : undefined}}>
                  <div style={{position: 'absolute', left: 14, top: 13, width: 30, height: 30, borderRadius: 15, background: [PER, DEN, COL.blue][i], border: `3px solid ${NAVY}`, boxSizing: 'border-box'}} />
                  <div style={{position: 'absolute', left: 58, top: 3}}>
                    <div style={{fontSize: 27, fontWeight: 800, color: NAVY, lineHeight: 1.05}}>{en}</div>
                    <div style={{fontSize: 20, fontWeight: 600, color: GR, lineHeight: 1.15}}>{ru}</div>
                  </div>
                  {gold && <svg width={34} height={34} viewBox="0 0 34 34" style={{position: 'absolute', right: 12, top: 13, transform: `scale(${pop(f, often)})`}}><path d="M17 2 L21.5 12 L32 13 L24 20.5 L26.5 31 L17 25.5 L7.5 31 L10 20.5 L2 13 L12.5 12 Z" fill={COL.yellow} stroke={NAVY} strokeWidth={2.5} strokeLinejoin="round" /></svg>}
                </div>
              );
            })}
          </div>
        )}
        {f >= insp && <Pic src={L(guard)} x={1350} y={850 + 50 * (1 - soft(f, gA))} h={180} bottom op={fadeIn(f, gA, 6)} />}
        <Memo x={1478} y={716} sc={memoOn ? pop(f, insp + 30) : 0} ok={f >= back + 26 ? 1 : 0} />
        <TC f={f} a={zpf} out={zone - 4} term="ZPF — Zone-based policy firewall" def="Interfaces are assigned to zones; policies apply to traffic moving between zones." hl={['moving between zones']} ru="правила между зонами" />
        <TC f={f} a={zone} out={pair - 4} term="Zone" def="A group of one or more interfaces with similar functions and security requirements." hl={['security requirements']} ru="группа разъёмов с одинаковыми требованиями" />
        <TC f={f} a={pair} out={insp - 4} term="Zone pair" def="A policy from a source zone to a destination zone — one direction." hl={['one direction']} ru="пара зон в одну сторону" />
        <TC f={f} a={insp} term="Inspect · Drop · Pass" def="Inspect: stateful, replies allowed. Drop: discard (can be logged). Pass: allow, no state." hl={['replies allowed', 'no state']} ru="запомнить · выбросить · пропустить без памяти" />
      </>
    );
  },
  bot: (f) => {
    const z = C('b54.z'), pair = C('b55.pair'), insp = C('b56.insp'), drp = C('b57.drop'), pas = C('b57.pass'), s10 = LS('s10'), yes = C('b58.yes'), often = C('b58.often');
    return B({
      pose: ps(f, [[0, 'explain'], [z, 'point'], [pair, 'point'], [insp, 'point'], [drp, 'point'], [pas, 'explain'], [s10, 'idle'], [yes, 'explain'], [often, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [often, 'happy']]),
      gaze: gz(f, [[0, [760, 560]], [z, [520, 560]], [z + 16, [1000, 420]], [z + 32, [1000, 700]], [pair, [760, 660]], [insp, [1350, 700]], [drp, [760, 560]], [pas, [900, 640]], [s10, STU_EYE()], [yes, [760, 710]], [often, [1350, 450]]]),
    });
  },
  stu: (f) => {
    const pair = C('b55.pair'), back = C('b56.back'), pas = C('b57.pass'), guess = C('s10.guess'), often = C('b58.often');
    return S({
      pose: ps(f, [[0, 'idle'], [pair, 'think'], [back, 'thumb'], [pas, 'idle'], [guess, 'hand'], [often, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [pair, 'think'], [back, 'happy'], [pas + 40, 'surprised'], [guess, 'think'], [often, 'happy']]),
      gaze: gz(f, [[0, [760, 560]], [back, [600, 570]], [pas, [900, 640]], [guess, BOT_EYE()], [C('b58.yes'), [760, 710]], [often, [1350, 450]]]),
      jump: hop(f, back + 20, 12, 16),
    });
  },
};
function qPathZ(x1: number, y1: number, cx: number, cy: number, x2: number, y2: number, p = 1, n = 30) {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * clamp01(p);
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
    d += (i ? ' L ' : 'M ') + x.toFixed(1) + ' ' + y.toFixed(1);
  }
  return d;
}

/* =================================================================== 14 DEFAULTS: no rules; the self zone; five steps */
const DR: Room[] = [
  {x: 820, y: 300, w: 220, h: 520, fill: '#D5EFD0', en: 'Inside', door: 'R', dy0: 530, dy1: 590},
  {x: 1290, y: 300, w: 250, h: 240, fill: '#FFE1BF', en: 'DMZ', door: 'L', dy0: 410, dy1: 470},
  {x: 1290, y: 580, w: 250, h: 240, fill: '#FBD2D2', en: 'Internet', door: 'L', dy0: 650, dy1: 710},
];
const RULES: [string, string, string][] = [
  ['same zone: ', 'pass', 'внутри одной зоны — можно'],
  ['zone → zone: ', 'drop', 'между зонами без правила — нельзя'],
  ['zone ↔ no zone: ', 'drop', 'зона и разъём без зоны — нельзя'],
  ['no zone ↔ no zone: ', 'pass', 'оба без зоны — можно'],
];
const STEPX = [500, 730, 960, 1190, 1420];
const STEPS: {en: [string, string]; ru: string}[] = [
  {en: ['Create', 'zones'], ru: 'зоны'},
  {en: ['class-map:', 'traffic'], ru: 'трафик'},
  {en: ['policy-map:', 'action'], ru: 'действие'},
  {en: ['zone pair', '+ policy'], ru: 'пары зон'},
  {en: ['interfaces', '→ zones'], ru: 'разъёмы в зоны'},
];
const stepIcon = (i: number) => {
  switch (i) {
    case 0: return <g>{[[-34, '#D5EFD0'], [0, '#FFE1BF'], [34, '#FBD2D2']].map(([dx, c]) => <rect key={dx as number} x={(dx as number) - 14} y={-14} width={28} height={28} rx={5} fill={c as string} stroke={NAVY} strokeWidth={3} />)}</g>;
    case 1: return <g><rect x={-24} y={-16} width={48} height={32} rx={6} fill={COL.blue} stroke={NAVY} strokeWidth={3} /><path d="M-20 -10 L0 4 L20 -10" fill="none" stroke="#fff" strokeWidth={3} /></g>;
    case 2: return <g><circle cx={0} cy={-12} r={9} fill="#3B4A7A" stroke={NAVY} strokeWidth={3} /><path d="M-16 18 Q-16 -2 0 -2 Q16 -2 16 18 Z" fill="#3B4A7A" stroke={NAVY} strokeWidth={3} /><rect x={-11} y={-24} width={22} height={7} rx={3} fill="#2A3560" /></g>;
    case 3: return <g><rect x={-40} y={-12} width={24} height={24} rx={5} fill="#D5EFD0" stroke={NAVY} strokeWidth={3} /><rect x={16} y={-12} width={24} height={24} rx={5} fill="#FBD2D2" stroke={NAVY} strokeWidth={3} /><path d="M-12 0 H8 M2 -6 L9 0 L2 6" fill="none" stroke={COL.purple} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /></g>;
    default: return <g><rect x={-22} y={-12} width={44} height={24} rx={5} fill="#5B6E99" stroke={NAVY} strokeWidth={3} />{[-12, -4, 4, 12].map((x) => <circle key={x} cx={x} cy={2} r={2.6} fill={COL.yellow} />)}<path d="M-22 0 H-38 M22 0 H38" stroke={NAVY} strokeWidth={4} strokeLinecap="round" /></g>;
  }
};
const defaults: SceneDef = {
  id: 'defaults',
  tint: ['#F0EEF8', '#DAD5EE'],
  Stage: ({f}) => {
    const s0 = st('defaults');
    const none = C('b59.none'), same = C('b59.same'), diff = C('b60.diff'), until = C('b60.until'), noz = C('b60.nozone'), self = C('b61.self'), free = C('b61.free'), sum = C('s11.sum'), door = C('s11.door'),
      yes = C('b62.yes'), steps = C('b62.steps'), sk = [C('b62.s1'), C('b62.s2'), C('b62.s3'), C('b62.s4'), C('b62.s5')];
    const ph = 1 - prog(f, yes, 12);
    const camS = f < none ? 1.03 : lerp(1.03, 1, prog(f, none, 20));
    const RX0 = 1160, RY0 = 560;
    // inside one zone: two envelopes hop between the office and the factory
    const hopE = (k: number) => {
      if (f < same + 4 + 8 * k) return null;
      const t = ((f - same - 4 - 8 * k) % 40) / 40;
      const up = Math.floor((f - same - 4 - 8 * k) / 40) % 2 === 0;
      const y = up ? lerp(640, 480, t) : lerp(480, 640, t);
      return {x: 930 + (k ? 40 : -40), y, t};
    };
    const eDiff = f >= diff && f < diff + 60 ? mv(f, [[diff, 990, 470], [diff, 1080, 560, 12], [diff + 12, RX0, RY0 - 20, 10], [diff + 22, 1268, 440, 12], [diff + 38, 1230, 470, 10]]) : null;
    const eNz = f >= noz && f < noz + 50 ? mv(f, [[noz, RX0, 765], [noz, RX0, 650, 14], [noz + 22, RX0, 690, 10]]) : null;
    const eKey = f >= self + 14 ? mv(f, [[self + 14, 990, 450], [self + 14, 1080, 560, 14], [self + 28, RX0 - 30, RY0, 10]]) : null;
    const barDrop = (i: number) => drop(f, none + 6 + 6 * i, 40, 8);
    const barWob = shake(f, door, 16, 6);
    const barRed = (f >= until && f < until + 28 && Math.floor((f - until) / 7) % 2 === 0) || (f >= diff + 22 && f < diff + 34);
    const selfP = prog(f, self, 14);
    return (
      <>
        {ph > 0.01 && (
          <Grp op={ph} sc={camS} ox={960} oy={560}>
            {/* rules panel */}
            {RULES.map(([en, verdict, ru], i) => {
              const a = [same, diff, noz, noz + 10][i];
              if (f < a) return null;
              const p = pop(f, a, 170, 13);
              return (
                <div key={i} style={{position: 'absolute', left: 395, top: 372 + 92 * i, width: 400, height: 80, transform: `scale(${p})`, transformOrigin: '0% 50%', background: '#fff', border: `3.5px solid ${NAVY}`, borderRadius: 16, boxSizing: 'border-box', boxShadow: '0 5px 0 rgba(33,41,63,0.10)', padding: '8px 16px', fontFamily: FONT, whiteSpace: 'nowrap'}}>
                  <div style={{fontSize: 26, fontWeight: 800, color: NAVY, lineHeight: 1.1}}>{en}<span style={{color: verdict === 'pass' ? PER : DEN}}>{verdict}</span></div>
                  <div style={{fontSize: 20, fontWeight: 600, color: GR, lineHeight: 1.25}}>{ru}</div>
                </div>
              );
            })}
            <Rooms f={f} a={s0 - 30} rooms={DR} fillAt={[s0 - 30, s0 - 30, s0 - 30]} glow={[f >= sum && f < door ? 0.5 + 0.5 * Math.sin((f - sum) / 6) : 0, 0, 0]} />
            <Svg>
              <line x1={830} y1={560} x2={1030} y2={560} stroke={NAVY} strokeOpacity={0.4} strokeWidth={4} strokeDasharray="12 10" />
              {([[[1040, 560], [RX0 - 45, RY0]], [[RX0 + 45, RY0 - 20], [1290, 440]], [[RX0 + 45, RY0 + 20], [1290, 680]], [[RX0, RY0 + 40], [RX0, 720]]] as [P2, P2][]).map(([p0, p1], i) => (
                <g key={i}>
                  <line x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={NAVY} strokeWidth={11} strokeLinecap="round" />
                  <line x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke="#9FD3FF" strokeWidth={5} strokeLinecap="round" />
                </g>
              ))}
              {/* bars on the doorways of the other rooms: no policy yet */}
              {[[1290, 410, 470], [1290, 650, 710]].map(([x, y0, y1], i) => (
                <g key={i} transform={`translate(${barWob} ${barDrop(i)})`} opacity={fadeIn(f, none + 6 + 6 * i, 4)}>
                  {[0.2, 0.5, 0.8].map((r) => <line key={r} x1={x - 16} y1={lerp(y0, y1, r)} x2={x + 16} y2={lerp(y0, y1, r)} stroke={barRed && i === 0 ? DEN : '#7A859E'} strokeWidth={8} strokeLinecap="round" />)}
                </g>
              ))}
              {selfP > 0 && <circle cx={RX0} cy={RY0} r={85} fill={f >= free ? 'rgba(59,178,115,0.16)' : 'none'} stroke={f >= free ? PER : COL.purple} strokeWidth={6} strokeDasharray="14 10" pathLength={100} strokeDashoffset={0} opacity={selfP} />}
            </Svg>
            <Pic src={L('office_pcs')} x={930} y={430} h={80} />
            <Pic src={K('factory')} x={930} y={690} h={120} />
            <Pic src={PO('l14_1')} x={1415} y={440} h={110} />
            <Pic src={L('internet_cloud')} x={1415} y={720 + osc(f, 3, 2)} h={90} />
            <Pic src={L('lonely_pc')} x={RX0} y={765} h={90} rot={shake(f, noz + 16, 14, 4)} />
            <Pic src={L('router')} x={RX0} y={RY0} h={80} style={{filter: glowF(f >= free ? PER : DEN, f >= free && f < sum ? 0.7 : f >= noz + 14 && f < noz + 30 ? 0.8 : 0)}} />
            {[0, 1].map((k) => { const e = hopE(k); return e && f < diff ? <React.Fragment key={k}><Pk x={e.x} y={e.y} s={0.6} c={PER} /></React.Fragment> : null; })}
            {f >= same + 44 && f < diff && <Mk x={1005} y={560} ok d={30} sc={pop(f, same + 44)} />}
            {eDiff && <Pk x={eDiff[0]} y={eDiff[1]} s={0.6} c={f >= diff + 34 ? DEN : COL.blue} op={f >= diff + 44 ? outF(f, diff + 48, 8) : 1} />}
            {f >= diff + 34 && f < diff + 70 && <Mk x={1232} y={410} ok={false} d={32} sc={pop(f, diff + 34)} op={outF(f, diff + 62, 8)} />}
            {eNz && <Pk x={eNz[0]} y={eNz[1]} s={0.6} c={f >= noz + 14 ? DEN : COL.blue} op={f >= noz + 30 ? outF(f, noz + 34, 8) : 1} />}
            {f >= noz + 14 && f < noz + 60 && <Mk x={RX0 + 60} y={650} ok={false} d={32} sc={pop(f, noz + 14)} op={outF(f, noz + 52, 8)} />}
            {eKey && f < self + 60 && <Env x={eKey[0]} y={eKey[1]} who="key" sc={0.5} op={f >= self + 38 ? outF(f, self + 42, 10) : fadeIn(f, self + 14, 4)} />}
            {f >= self + 40 && f < self + 90 && <Mk x={RX0 + 54} y={RY0 - 62} ok d={32} sc={pop(f, self + 40)} op={outF(f, self + 82, 8)} />}
            <Chip f={f} a={self + 6} x={RX0} y={420} en="Self zone" ru="сам роутер" />
          </Grp>
        )}
        {/* the five steps */}
        {f >= yes + 6 && STEPX.map((x, i) => {
          const a = yes + 6 + 4 * i;
          if (f < a) return null;
          const t = prog(f, a, 12);
          const lit = f >= sk[i];
          const cur = lit && (i === 4 || f < sk[i + 1]);
          return (
            <div key={i} style={{position: 'absolute', left: x - 100, top: 425, width: 200, height: 270, transform: `scaleX(${Math.max(0.02, t)})`, background: lit ? '#FFF1B8' : '#fff', border: `4px solid ${NAVY}`, borderRadius: 18, boxSizing: 'border-box', boxShadow: cur ? `0 0 0 7px ${COL.yellow}, 0 6px 0 rgba(33,41,63,0.10)` : '0 6px 0 rgba(33,41,63,0.10)', fontFamily: FONT, textAlign: 'center'}}>
              <svg width={192} height={120} style={{position: 'absolute', left: 0, top: 6}}><g transform="translate(96 62) scale(1.55)">{stepIcon(i)}</g></svg>
              <div style={{position: 'absolute', left: 0, top: 134, width: 192}}>
                {STEPS[i].en.map((tx, k) => <div key={k} style={{fontSize: 28, fontWeight: 800, color: NAVY, lineHeight: 1.1, whiteSpace: 'nowrap'}}>{tx}</div>)}
                <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.25, marginTop: 2}}>{STEPS[i].ru}</div>
              </div>
              <div style={{position: 'absolute', left: -14, top: -14, width: 40, height: 40, borderRadius: 20, background: COL.yellow, border: `4px solid ${NAVY}`, boxSizing: 'border-box', fontSize: 21, fontWeight: 900, color: NAVY, lineHeight: '32px'}}>{i + 1}</div>
              {lit && !cur && <Mk x={176} y={22} ok d={28} sc={pop(f, i === 4 ? 1e9 : sk[i + 1])} />}
            </div>
          );
        })}
        {f >= yes + 26 && (
          <Svg op={fadeIn(f, yes + 26, 8)}>
            {STEPX.slice(0, 4).map((x) => <path key={x} d={`M ${x + 104} 560 H ${x + 124} M ${x + 117} 552 L ${x + 126} 560 L ${x + 117} 568`} fill="none" stroke={NAVY} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />)}
          </Svg>
        )}
        {f >= steps && (() => {
          let x = STEPX[0], y = 366;
          sk.forEach((a, i) => { if (i > 0 && f >= a) { const t = prog(f, a, 10); x = lerp(STEPX[i - 1], STEPX[i], t); y = 366 - 40 * Math.sin(Math.PI * t); } });
          return <Pic src={L('router')} x={x} y={y} h={76} sc={pop(f, steps)} />;
        })()}
        <TC f={f} a={none} out={self - 4} term="Default rules" def="Same zone: pass. Zone to zone without a policy: drop. Zone ↔ interface with no zone: drop." hl={['pass', 'drop']} ru="без правил: внутри зоны можно, между зонами — нельзя" />
        <TC f={f} a={self} out={yes - 4} term="Self zone" def="The router itself: traffic to or from it passes by default, unless a zone pair with a policy exists." hl={['router itself', 'passes by default']} ru="сам роутер: к нему и от него — можно" />
        <TC f={f} a={yes} term="Configure a ZPF" def="Zones → class-map → policy-map → zone pair → interfaces." hl={['class-map', 'policy-map']} ru="пять шагов настройки" />
      </>
    );
  },
  bot: (f) => {
    const same = C('b59.same'), diff = C('b60.diff'), noz = C('b60.nozone'), self = C('b61.self'), s11 = LS('s11'), yes = C('b62.yes'), sk = [C('b62.s1'), C('b62.s2'), C('b62.s3'), C('b62.s4'), C('b62.s5')];
    return B({
      pose: ps(f, [[0, 'explain'], [same, 'point'], [diff, 'point'], [noz, 'point'], [self, 'point'], [s11, 'idle'], [yes, 'cheer'], [sk[0], 'explain'], [sk[2], 'point'], [sk[4], 'explain']]),
      emo: em(f, [[0, 'neutral'], [yes, 'happy'], [sk[0], 'neutral']]),
      gaze: gz(f, [[0, [1100, 560]], [same, [930, 560]], [diff, [1260, 440]], [noz, [1160, 700]], [self, [1160, 560]], [s11, STU_EYE()], [yes, [960, 560]], ...sk.map((a, i) => [a, [STEPX[i], 540]] as [number, P2])]),
    });
  },
  stu: (f) => {
    const diff = C('b60.diff'), noz = C('b60.nozone'), sum = C('s11.sum'), s5 = C('b62.s5');
    return S({
      pose: ps(f, [[0, 'idle'], [diff, 'think'], [noz + 14, 'idle'], [sum, 'hand'], [C('b62.yes'), 'idle'], [s5, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [diff, 'think'], [noz + 14, 'surprised'], [sum, 'happy'], [s5, 'happy']]),
      gaze: gz(f, [[0, [1100, 560]], [noz, [1160, 700]], [sum, BOT_EYE()], [C('b62.yes'), [960, 560]]]),
      jump: hop(f, noz + 16, 12, 16) + hop(f, s5 + 8, 14, 20),
    });
  },
};

/* =================================================================== 15 RECAP */
const RC: P2[] = [[690, 400], [1250, 400], [690, 700], [1250, 700]];
const CARDS: {en: string[]; ru: string[]}[] = [
  {en: ['Top-down,', 'first match;', 'implicit deny'], ru: ['сверху до совпадения,', 'внизу скрытый запрет']},
  {en: ['Extended →', 'source;', 'Standard →', 'destination'], ru: ['extended у источника,', 'standard у цели']},
  {en: ['Wildcard:', '0 = check', '255 = ignore'], ru: ['ноль — проверь,', '255 — не смотри']},
  {en: ['Stateful', 'remembers the', 'conversation'], ru: ['помнит разговор']},
];
function CardPic({i}: {i: number}) {
  if (i === 0) return (
    <>
      <Pic src={L('doorman')} x={70} y={135} h={150} />
      <svg width={64} height={84} style={{position: 'absolute', left: 122, top: 92}}>
        <rect x={3} y={6} width={58} height={74} rx={8} fill="#B07A4F" stroke={NAVY} strokeWidth={3.5} />
        <rect x={9} y={14} width={46} height={60} rx={4} fill="#FFFBEF" stroke={NAVY} strokeWidth={2.5} />
        {[24, 38, 52].map((y, k) => <rect key={k} x={14} y={y} width={36} height={9} rx={3} fill={k === 1 ? PER : DEN} />)}
        <rect x={14} y={63} width={36} height={7} rx={3} fill="none" stroke={DEN} strokeWidth={2} strokeDasharray="3 2" />
      </svg>
    </>
  );
  if (i === 1) return (
    <>
      <Img src={staticFile(PO('l14_3') + '.png')} style={{position: 'absolute', left: 40, top: 40, width: wOf(PO('l14_3'), 80), height: 80, clipPath: 'inset(0 35% 0 0)'}} />
      <Img src={staticFile(PO('l14_3') + '.png')} style={{position: 'absolute', left: 40, top: 148, width: wOf(PO('l14_3'), 80), height: 80, clipPath: 'inset(0 35% 0 0)'}} />
      <svg width={40} height={40} viewBox="0 0 44 44" style={{position: 'absolute', left: 118, top: 60}}><circle cx={22} cy={22} r={19} fill="#DDEBFF" stroke={NAVY} strokeWidth={3.5} /><circle cx={19} cy={19} r={8} fill="#fff" stroke={COL.blue} strokeWidth={4} /><line x1={25} y1={25} x2={32} y2={32} stroke={COL.blue} strokeWidth={5} strokeLinecap="round" /></svg>
      <svg width={40} height={40} viewBox="0 0 44 44" style={{position: 'absolute', left: 118, top: 168}}><circle cx={22} cy={22} r={19} fill="#ECEEF3" stroke={NAVY} strokeWidth={3.5} /><path d="M10 22 L18 15 L26 22" fill="none" stroke="#7A859E" strokeWidth={3.5} strokeLinejoin="round" /><rect x={12} y={21} width={12} height={10} fill="#fff" stroke="#7A859E" strokeWidth={3} /><path d="M27 26 H35 M31 22 L35 26 L31 30" fill="none" stroke="#7A859E" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" /></svg>
    </>
  );
  if (i === 2) return (
    <svg width={176} height={100} style={{position: 'absolute', left: 14, top: 82}}>
      <rect x={3} y={3} width={170} height={94} rx={14} fill="rgba(255,150,40,0.42)" stroke={NAVY} strokeWidth={4} />
      {[0, 1, 2, 3].map((k) => <rect key={k} x={12 + 40 * k} y={14} width={33} height={40} rx={4} fill={k === 3 ? '#E0893A' : '#FFF6DE'} stroke={k === 3 ? NAVY : COL.yellow} strokeWidth={3} />)}
      {['0', '0', '0', '255'].map((t, k) => <text key={k} x={28 + 40 * k} y={84} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={k === 3 ? 19 : 24} fill={k === 3 ? '#9A4A0E' : '#1E7A3E'}>{t}</text>)}
    </svg>
  );
  return <Pic src={L('concierge_notebook')} x={100} y={135} h={150} />;
}
const recap: SceneDef = {
  id: 'recap',
  tint: ['#EEF1FB', '#D9DFF5'],
  Stage: ({f}) => {
    const r = [C('b63.r1'), C('b63.r2'), C('b63.r3'), C('b63.r4')], r1b = C('b63.r1b'), got = C('s12.got'), nx = C('b64.next'), cl = C('b64.cloud');
    const away = prog(f, nx, 16);
    const cur = r.reduce((k, a, i) => (f >= a ? i : k), -1);
    const shopUp = prog(f, cl + 14, 24, (x) => x * x);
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
            <div key={i} style={{position: 'absolute', left: x - 270, top: y - 135 + 60 * away + bounce, width: 540, height: 270, transform: `perspective(900px) rotateY(${90 * (1 - p)}deg)`, opacity: (1 - away) * clamp01(p * 3), background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 22, boxSizing: 'border-box', boxShadow: glow ? `0 0 0 7px ${COL.yellow}, 0 8px 0 rgba(33,41,63,0.10)` : '0 8px 0 rgba(33,41,63,0.10)', fontFamily: FONT}}>
              <CardPic i={i} />
              <div style={{position: 'absolute', left: 205, top: 0, width: 322, height: 262, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
                {c.en.map((t, k) => <div key={k} style={{fontSize: 27, fontWeight: 800, color: NAVY, lineHeight: 1.14, whiteSpace: 'nowrap', background: i === 0 && k === 2 && f >= r1b && f < r[1] ? 'linear-gradient(transparent 55%, #FFE27A 55%)' : undefined, alignSelf: 'flex-start'}}>{t}</div>)}
                <div style={{height: 6}} />
                {c.ru.map((t, k) => <div key={k} style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.2, whiteSpace: 'nowrap'}}>{t}</div>)}
              </div>
              <div style={{position: 'absolute', left: -14, top: -14, width: 42, height: 42, borderRadius: 21, background: COL.yellow, border: `4px solid ${NAVY}`, boxSizing: 'border-box', textAlign: 'center', fontSize: 22, fontWeight: 900, color: NAVY, lineHeight: '34px'}}>{i + 1}</div>
            </div>
          );
        })}
        {f >= nx + 10 && <Pic src={L('padlock_closed')} x={700} y={600 + drop(f, nx + 10, 80, 12)} h={190} op={fadeIn(f, nx + 10, 4)} />}
        {f >= cl && <Pic src={L('internet_cloud')} x={1150} y={400 + osc(f, 3, 3)} h={250} sc={pop(f, cl) * (1 + 0.08 * pulse(f, cl + 38, 1, 14))} />}
        {f >= nx + 16 && <Pic src={K('shop')} x={1150} y={830 - 380 * shopUp} h={290 * (1 - 0.6 * shopUp)} bottom sc={pop(f, nx + 16)} op={1 - prog(f, cl + 32, 8)} />}
        {f >= cl + 62 && <Clip x={1400} y={470 + drop(f, cl + 62, 90, 12)} n="?" sc={1.9} g={pulse(f, cl + 80, 2, 16)} />}
        <Chip f={f} a={cl + 74} x={1400} y={614} en="own rules" ru="свои правила" />
        {f >= cl + 36 && (
          <Svg op={outF(f, cl + 60, 12)}>
            {[[-80, 0], [0, -30], [80, 0]].map(([dx, dy], i) => <circle key={i} cx={1150 + dx * (1 + prog(f, cl + 36, 20))} cy={440 + dy} r={26 * (1 - prog(f, cl + 36, 24))} fill="#fff" stroke={NAVY} strokeWidth={3} />)}
          </Svg>
        )}
      </>
    );
  },
  bot: (f) => {
    const r = [C('b63.r1'), C('b63.r2'), C('b63.r3'), C('b63.r4')], s12 = LS('s12'), nx = C('b64.next'), cl = C('b64.cloud');
    return B({
      pose: ps(f, [[0, 'explain'], [r[0] + 4, 'point'], [r[1] - 2, 'explain'], [r[1] + 4, 'point'], [r[2] - 2, 'explain'], [r[2] + 4, 'point'], [r[3] - 2, 'explain'], [r[3] + 4, 'point'], [s12, 'idle'], [nx, 'wave'], [cl, 'point']]),
      emo: em(f, [[0, 'neutral'], [s12, 'happy'], [cl, 'neutral']]),
      gaze: gz(f, [[0, [690, 400]], [r[1], [1250, 400]], [r[2], [690, 700]], [r[3], [1250, 700]], [s12, STU_EYE()], [nx, [700, 560]], [cl, [1150, 400]], [cl + 62, [1400, 480]]]),
    });
  },
  stu: (f) => {
    const got = C('s12.got'), cl = C('b64.cloud');
    return S({
      pose: ps(f, [[0, 'think'], [got, 'thumb'], [cl, 'idle']]),
      emo: em(f, [[0, 'think'], [got, 'happy'], [cl, 'surprised']]),
      gaze: gz(f, [[0, [960, 550]], [got, BOT_EYE()], [cl, [1150, 420]]]),
      jump: hop(f, got, 16, 40),
    });
  },
};

export const LP09: LectureDef = {
  id: 'lp09',
  num: 9,
  title: 'ACLs and Firewalls',
  titleRu: 'Списки доступа и межсетевые экраны',
  tl: TLJ,
  dir: 'lp09',
  man: {},
  scenes: [border, doorman, order, doors, two, place, stencil, hostany, attacks, concierge, proxy, dmz, zones, defaults, recap],
};
