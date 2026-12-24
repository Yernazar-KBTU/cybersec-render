/* Part 11 of the main video: Cryptography. 13 scenes, one big metaphor each.
   Visual language: gold key = one shared key; green key = public, red key = private.
   The strongbox keyhole always shows the colour of the key that can open it now. */
import React from 'react';
import {Img, staticFile} from 'remotion';
import SIZES from '../data/img_sizes.json';
import TLJ from '../data/lp11_timeline.json';
import {C, COL, LE, LS, NAVY, at, clamp01, fadeIn, lerp, osc, pop, prog, scene, soft} from '../lib/anim';
import {BigText, Burst, Check, FONT, HL, HText, NoSign, StampX} from '../lib/ui';
import {Cam, Gauge, Ic, Notes, Packet, Pic, Win, shake} from '../lib/kit';
import {Emo} from '../lib/Char';
import {B, BOT_EYE, LectureDef, S, STU_EYE, SceneDef} from '../scenes/common';

/* ------------------------------------------------------------------ small helpers */
type P2 = [number, number];
const SZ = SIZES as unknown as Record<string, [number, number]>;
const GR = '#66728C';
const MONO = 'Menlo, "DejaVu Sans Mono", "Liberation Mono", monospace';
const ar = (src: string) => (SZ[src] ? SZ[src][0] / SZ[src][1] : 1);
const wOf = (src: string, h: number) => h * ar(src);
const L = (n: string) => 'lp11/' + n;
const K = (n: string) => 'cast/' + n;
const PO = (n: string) => 'pool/' + n;
const GOLD = 'lp01/key_gold';
const gz = (f: number, k: [number, P2][]): P2 => at<P2>(f, k);
const ps = (f: number, k: [number, string][]): string => at<string>(f, k);
const em = (f: number, k: [number, Emo][]): Emo => at<Emo>(f, k);
const outF = (f: number, b: number, d = 8) => 1 - clamp01((f - b) / d);
const vis = (f: number, a: number, b = 1e9, d = 8) => (f < a ? 0 : Math.min(clamp01((f - a) / d), outF(f, b, d)));
const hop = (f: number, a: number, d = 14, h = 30) => (f >= a && f < a + d ? -h * Math.sin(((f - a) / d) * Math.PI) : 0);
const pulse = (f: number, a: number, n = 2, per = 14) => (f >= a && f < a + n * per ? Math.sin(((f - a) / per) * Math.PI) ** 2 : 0);
const glowF = (c: string, k: number) => (k > 0.02 ? `drop-shadow(0 0 ${3 + 11 * k}px ${c}) drop-shadow(0 0 ${2 + 5 * k}px ${c})` : undefined);
const arcPt = (t: number, x1: number, y1: number, x2: number, y2: number, hgt: number): P2 => [lerp(x1, x2, t), lerp(y1, y2, t) - hgt * Math.sin(Math.PI * clamp01(t))];
const mx = (...a: number[]) => Math.max(...a);
const SS = (id: string) => scene(id).startF;
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => {
  const A = hex(a), Bq = hex(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, Bq[i], clamp01(t)))).join(',')})`;
};
/** colour that cross-fades to each new key colour over d frames */
const colAt = (f: number, k: [number, string][], d = 6) => {
  let i = 0;
  for (let j = 1; j < k.length; j++) if (f >= k[j][0]) i = j;
  return i === 0 ? k[0][1] : mix(k[i - 1][1], k[i][1], (f - k[i][0]) / d);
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
const qPt = (t: number, x1: number, y1: number, cx: number, cy: number, x2: number, y2: number): P2 => [
  (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2,
  (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2,
];

const Svg: React.FC<{op?: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({op = 1, children, style}) =>
  op <= 0 ? null : <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: op, ...style}}>{children}</svg>;
/** full-stage group: transform around (ox, oy) */
const Grp: React.FC<{sc?: number; op?: number; ox?: number; oy?: number; rot?: number; dx?: number; dy?: number; filter?: string; children?: React.ReactNode}> = ({sc = 1, op = 1, ox = 960, oy = 540, rot = 0, dx = 0, dy = 0, filter, children}) =>
  op <= 0.001 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: Math.min(1, op), transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${sc})`, transformOrigin: `${ox}px ${oy}px`, filter}}>{children}</div>
  );
/** clip everything below the line y (things rise from behind a road / the floor line) */
const Clip: React.FC<{y: number; children?: React.ReactNode}> = ({y, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: y, overflow: 'hidden'}}>{children}</div>
);

/** label chip centred at (x, y): EN bold over a small RU line */
function Chip({f, a, out, x, y, en, ru, g = 0, gc = COL.yellow, w, size = 28, bg = '#fff', col = NAVY}: {f: number; a: number; out?: number; x: number; y: number; en: string; ru?: string; g?: number; gc?: string; w?: number; size?: number; bg?: string; col?: string}) {
  if (f < a) return null;
  const p = pop(f, a, 180, 13);
  const op = out !== undefined ? outF(f, out) : 1;
  if (op <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p * (1 + 0.07 * g)})`, opacity: op * clamp01(p * 2), fontFamily: FONT, whiteSpace: 'nowrap'}}>
      <div style={{width: w, boxSizing: 'border-box', background: bg, border: `3px solid ${NAVY}`, borderRadius: 16, padding: '4px 18px 6px', boxShadow: `0 0 0 ${7 * g}px ${gc}99, 0 5px 0 rgba(33,41,63,0.10)`, textAlign: 'center'}}>
        <div style={{fontSize: size, fontWeight: 800, color: col, lineHeight: 1.08}}>{en}</div>
        {ru && <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.15}}>{ru}</div>}
      </div>
    </div>
  );
}

/** compact term card at the top (y 18 to at most ~207): term, slide definition, RU line */
function TC({f, a, out, term, def, ru, hl = [], small, still}: {f: number; a: number; out?: number; term: string; def?: string; ru?: string; hl?: string[]; small?: boolean; still?: boolean}) {
  if (f < a - 1) return null;
  const pin = still ? 1 : pop(f, a, 150, 15);
  const op = Math.min(still ? 1 : fadeIn(f, a, 7), out !== undefined ? outF(f, out, 7) : 1);
  if (op <= 0) return null;
  const H: HL[] = hl.map((s) => [s, still ? a : a + 12]);
  return (
    <div style={{position: 'absolute', left: 260, top: 18, width: 1400, display: 'flex', justifyContent: 'center', opacity: op, transform: `translateY(${(1 - pin) * 22}px) scale(${0.96 + 0.04 * pin})`, transformOrigin: '50% 0%'}}>
      <div style={{background: 'rgba(255,255,255,0.95)', border: `4px solid ${NAVY}`, borderRadius: 24, padding: small ? '9px 30px 10px' : '11px 34px 12px', boxShadow: '0 8px 0 rgba(33,41,63,0.10)', fontFamily: FONT, color: NAVY, textAlign: 'center', maxWidth: 1360}}>
        <div style={{fontSize: small ? 38 : 46, fontWeight: 800, lineHeight: 1.08, letterSpacing: -0.5}}>{term}</div>
        {def && (
          <div style={{fontSize: def.length >= 89 && def.length <= 102 ? 26 : 29, fontWeight: 500, lineHeight: 1.25, marginTop: 5}}>
            <HText text={def} hl={H} f={f} />
          </div>
        )}
        {ru && <div style={{fontSize: 22, fontWeight: 500, color: GR, marginTop: 5, lineHeight: 1.2}}>{ru}</div>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ keys, keyholes, locks */
type KK = 'gold' | 'green' | 'red';
const KS: Record<KK, string> = {gold: GOLD, green: L('key_green'), red: L('key_red')};
const SLOT = {grey: '#A7AFC2', gold: '#F2B705', green: '#2FBF71', red: '#E5484D'};
const KC: Record<KK, string> = {gold: SLOT.gold, green: SLOT.green, red: SLOT.red};
/** round owner tag with a tiny picture (shop or director head) */
function OwnerTag({x, y, d, who}: {x: number; y: number; d: number; who: 'shop' | 'director'}) {
  const st: React.CSSProperties = who === 'shop'
    ? {position: 'absolute', left: d * 0.08, top: d * 0.07, width: d * 0.78, height: d * 0.78 * 1.04}
    : {position: 'absolute', left: -d * 0.31, top: d * 0.06, width: d * 1.55, height: d * 1.55 * 2.344};
  return (
    <>
      <svg style={{position: 'absolute', left: x - 2, top: y - 9, overflow: 'visible'}} width={4} height={10}><line x1={2} y1={0} x2={2} y2={10} stroke={NAVY} strokeWidth={2.5} /></svg>
      <div style={{position: 'absolute', left: x - d / 2, top: y, width: d, height: d, borderRadius: d / 2, background: who === 'shop' ? '#FFF4E0' : '#E7EEF9', border: `3px solid ${NAVY}`, boxSizing: 'border-box', overflow: 'hidden'}}>
        <Img src={staticFile(K(who) + '.png')} style={st} />
      </div>
    </>
  );
}
/** key picture: anchored by its centre, or by its tip (tip = right end; flip = bow on the right, tip on the left) */
function Key({k, x, y, h, tip = false, flip = false, rot = 0, op = 1, sc = 1, glow = 0, tag, grey = false}: {k: KK; x: number; y: number; h: number; tip?: boolean; flip?: boolean; rot?: number; op?: number; sc?: number; glow?: number; tag?: 'shop' | 'director'; grey?: boolean}) {
  if (op <= 0 || sc <= 0.001) return null;
  const src = KS[k], w = wOf(src, h);
  const left = tip ? (flip ? x : x - w * 0.985) : x - w / 2;
  const origin = tip ? (flip ? '1.5% 48%' : '98.5% 48%') : '50% 50%';
  const tagX = flip ? w * 0.82 : w * 0.18;
  return (
    <div style={{position: 'absolute', left, top: y - h * 0.48, width: w, height: h, opacity: op, transform: `rotate(${rot}deg) scale(${sc})`, transformOrigin: origin, filter: grey ? 'grayscale(1) brightness(1.15)' : glowF(KC[k], glow)}}>
      <Img src={staticFile(src + '.png')} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transform: flip ? 'scaleX(-1)' : undefined}} />
      {tag && <OwnerTag x={tagX} y={h + 6} d={Math.max(30, h * 0.7)} who={tag} />}
    </div>
  );
}
/** strongbox standing at (x, by); its keyhole slot shows the colour of the key that can open it */
const BOXK = {px: 0.501, py: 0.561, r: 0.17};
const khole = (x: number, by: number, h: number): P2 => [x + (BOXK.px - 0.5) * wOf(L('box_closed'), h), by - h + BOXK.py * h];
function SBox({x, by, h, open = 0, col = SLOT.grey, ring = 0, flash = 0, op = 1, sc = 1, rot = 0, sq = 0}: {x: number; by: number; h: number; open?: number; col?: string; ring?: number; flash?: number; op?: number; sc?: number; rot?: number; sq?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  const w = wOf(L('box_closed'), h);
  const isOpen = open > 0.5;
  const hh = isOpen ? w / ar(L('box_open')) : h;
  const r = BOXK.r * h, cx = BOXK.px * w, cy = BOXK.py * h;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: by - hh, width: w, height: hh, opacity: op, transformOrigin: '50% 100%', transform: `rotate(${rot}deg) scale(${sc * (1 + 0.07 * sq)}, ${sc * (1 - 0.1 * sq)})`}}>
      <Img src={staticFile(L(isOpen ? 'box_open' : 'box_closed') + '.png')} style={{position: 'absolute', left: 0, top: 0, width: w, height: hh}} />
      {!isOpen && (
        <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          {ring > 0 && ring < 1 && <circle cx={cx} cy={cy} r={r * (1 + 1.3 * ring)} fill="none" stroke={col} strokeWidth={6 * (1 - ring)} opacity={1 - ring} />}
          <circle cx={cx} cy={cy} r={r} fill="#FFD95A" stroke={NAVY} strokeWidth={4} style={{filter: glowF(col, flash)}} />
          <circle cx={cx} cy={cy - r * 0.22} r={r * 0.3} fill={col} stroke={NAVY} strokeWidth={3} />
          <path d={`M ${cx - r * 0.16} ${cy - r * 0.05} L ${cx - r * 0.26} ${cy + r * 0.58} L ${cx + r * 0.26} ${cy + r * 0.58} L ${cx + r * 0.16} ${cy - r * 0.05} Z`} fill={col} stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
          <circle cx={cx} cy={cy - r * 0.22} r={r * 0.3 - 2} fill={col} />
        </svg>
      )}
    </div>
  );
}
/** padlock (svg) centred at (x, y); s = body width; shut 0..1; slot = keyhole colour */
function Lock({x, y, s, shut = 1, slot = NAVY, op = 1, sc = 1, rot = 0, ring = 0}: {x: number; y: number; s: number; shut?: number; slot?: string; op?: number; sc?: number; rot?: number; ring?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  const up = (1 - clamp01(shut)) * s * 0.24;
  const sh = `M ${-0.28 * s} ${-0.06 * s - up} L ${-0.28 * s} ${-0.36 * s - up} A ${0.28 * s} ${0.28 * s} 0 0 1 ${0.28 * s} ${-0.36 * s - up} L ${0.28 * s} ${-0.06 * s - (1 - clamp01(shut)) * s * 0.36}`;
  const sw = Math.max(3, s * 0.05);
  return (
    <svg style={{position: 'absolute', left: x - s, top: y - s, overflow: 'visible', opacity: op, transform: `rotate(${rot}deg) scale(${sc})`}} width={2 * s} height={2 * s} viewBox={`${-s} ${-s} ${2 * s} ${2 * s}`}>
      <path d={sh} fill="none" stroke={NAVY} strokeWidth={s * 0.17} strokeLinecap="round" />
      <path d={sh} fill="none" stroke="#CED6E4" strokeWidth={s * 0.09} strokeLinecap="round" />
      <rect x={-0.46 * s} y={-0.1 * s} width={0.92 * s} height={0.72 * s} rx={0.13 * s} fill={COL.yellow} stroke={NAVY} strokeWidth={sw} />
      <rect x={-0.37 * s} y={-0.02 * s} width={0.12 * s} height={0.52 * s} rx={0.06 * s} fill="#FFE39A" />
      {ring > 0 && ring < 1 && <circle cx={0} cy={0.27 * s} r={0.2 * s * (1 + 1.4 * ring)} fill="none" stroke={slot} strokeWidth={sw * 1.4 * (1 - ring)} opacity={1 - ring} />}
      <circle cx={0} cy={0.2 * s} r={0.1 * s} fill={slot} stroke={NAVY} strokeWidth={sw * 0.7} />
      <path d={`M ${-0.05 * s} ${0.25 * s} L ${-0.085 * s} ${0.44 * s} L ${0.085 * s} ${0.44 * s} L ${0.05 * s} ${0.25 * s} Z`} fill={slot} stroke={NAVY} strokeWidth={sw * 0.7} strokeLinejoin="round" />
      <circle cx={0} cy={0.2 * s} r={0.1 * s - sw * 0.35} fill={slot} />
    </svg>
  );
}

/* ------------------------------------------------------------------ papers, tags, cards */
const Donut: React.FC<{cx: number; cy: number; r: number}> = ({cx, cy, r}) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill="#F2B36B" stroke={NAVY} strokeWidth={Math.max(2, r * 0.22)} />
    <path d={`M ${cx - r * 0.86} ${cy - r * 0.1} A ${r * 0.86} ${r * 0.86} 0 1 1 ${cx + r * 0.86} ${cy - r * 0.1} Q ${cx} ${cy + r * 0.55} ${cx - r * 0.86} ${cy - r * 0.1} Z`} fill="#FF8FB1" />
    <circle cx={cx} cy={cy} r={r * 0.33} fill="#fff" stroke={NAVY} strokeWidth={Math.max(1.5, r * 0.16)} />
  </g>
);
/** invoice: donut on top, a big amount, three scribble lines; w x h centred at (x, y) */
function Doc({x, y, w = 110, h = 140, amt = '100', amtCol = NAVY, op = 1, sc = 1, rot = 0, glow = 0, gc = COL.yellow, ghost = false}: {x: number; y: number; w?: number; h?: number; amt?: string; amtCol?: string; op?: number; sc?: number; rot?: number; glow?: number; gc?: string; ghost?: boolean}) {
  if (op <= 0 || sc <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: op, transform: `rotate(${rot}deg) scale(${sc})`, filter: glowF(gc, glow)}}>
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <rect x={2} y={2} width={w - 4} height={h - 4} rx={Math.min(14, w * 0.09)} fill={ghost ? 'rgba(255,255,255,0.6)' : '#fff'} stroke={NAVY} strokeWidth={4} strokeDasharray={ghost ? '10 7' : undefined} />
        <Donut cx={w * 0.24} cy={h * 0.17} r={w * 0.1} />
        <rect x={w * 0.42} y={h * 0.14} width={w * 0.42} height={h * 0.05} rx={h * 0.025} fill="#C9D1E0" />
        {[0.66, 0.77, 0.88].map((t, i) => <rect key={i} x={w * 0.16} y={h * t} width={w * [0.68, 0.52, 0.6][i]} height={Math.max(4, h * 0.04)} rx={h * 0.02} fill="#C9D1E0" />)}
      </svg>
      <div style={{position: 'absolute', left: 0, width: w, top: h * 0.3, textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: Math.round(w * (amt.length > 4 ? 0.19 : 0.24)), color: amtCol, lineHeight: 1.1}}>{amt}</div>
    </div>
  );
}
/** luggage tag with an 8-character hash code (gold rim = HMAC) */
function HTag({x, y, code, w = 230, h = 64, gold = false, op = 1, sc = 1, rot = 0, glow = 0, col = NAVY, dim = false}: {x: number; y: number; code: string; w?: number; h?: number; gold?: boolean; op?: number; sc?: number; rot?: number; glow?: number; col?: string; dim?: boolean}) {
  if (op <= 0 || sc <= 0.001) return null;
  const d = `M 2 ${h * 0.3} L ${h * 0.34} 2 L ${w - 2} 2 L ${w - 2} ${h - 2} L ${h * 0.34} ${h - 2} L 2 ${h * 0.7} Z`;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: op, transform: `rotate(${rot}deg) scale(${sc})`, transformOrigin: '0% 50%', filter: glowF(gold ? COL.yellow : '#7FB2FF', glow)}}>
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d={`M ${h * 0.3} ${h / 2} q -24 -6 -34 -30`} stroke={NAVY} strokeWidth={2.5} fill="none" />
        {gold && <path d={d} fill="none" stroke={NAVY} strokeWidth={11} strokeLinejoin="round" />}
        <path d={d} fill={dim ? '#E3E7EF' : '#fff'} stroke={gold ? '#F2B705' : NAVY} strokeWidth={gold ? 6 : 4} strokeLinejoin="round" />
        <circle cx={h * 0.3} cy={h / 2} r={h * 0.1} fill="#DDE3EE" stroke={NAVY} strokeWidth={2.5} />
      </svg>
      <div style={{position: 'absolute', left: h * 0.48, right: 8, top: 0, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontWeight: 800, fontSize: Math.round(h * 0.46), color: dim ? '#8A93A8' : col, letterSpacing: 0.5}}>{code}</div>
    </div>
  );
}
/** the two formula cards (exam core) */
const FX = {
  1: {k1: 'green' as KK, t1: 'Public Key (Encrypt)', k2: 'red' as KK, t2: 'Private Key (Decrypt)', r: 'Confidentiality', rc: '#2E9E5B', ru1: 'запер открытым, отпер личным — тайна', ru2: 'ключи получателя'},
  2: {k1: 'red' as KK, t1: 'Private Key (Encrypt)', k2: 'green' as KK, t2: 'Public Key (Decrypt)', r: 'Authentication', rc: '#3C6FE0', ru1: 'запер личным, отпер открытым — подлинность', ru2: 'ключи отправителя'},
};
function KeyIco({k}: {k: KK}) {
  const h = 30, w = wOf(KS[k], h);
  return <Img src={staticFile(KS[k] + '.png')} style={{width: w, height: h, flex: 'none'}} />;
}
function FCard({f, a, n, y, x = 960, out, dim = 1, res = 0, ru = 0, still = false, sy = 1, dy = 0}: {f: number; a: number; n: 1 | 2; y: number; x?: number; out?: number; dim?: number; res?: number; ru?: number; still?: boolean; sy?: number; dy?: number}) {
  if (f < a) return null;
  const p = still ? 1 : pop(f, a, 170, 14);
  const op = (out !== undefined ? outF(f, out, 8) : 1) * clamp01(p * 2) * dim;
  if (op <= 0 || sy <= 0.01) return null;
  const A = FX[n];
  return (
    <div style={{position: 'absolute', left: x, top: y + dy, transform: `translate(-50%,-50%) scale(${0.92 + 0.08 * p}, ${(0.92 + 0.08 * p) * sy})`, opacity: op, fontFamily: FONT, whiteSpace: 'nowrap'}}>
      <div style={{background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 18, padding: '9px 24px 9px', boxShadow: '0 7px 0 rgba(33,41,63,0.10)', textAlign: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9, fontSize: 28, fontWeight: 800, color: NAVY, lineHeight: 1.15}}>
          <KeyIco k={A.k1} /><span>{A.t1}</span><span style={{color: GR}}>+</span><KeyIco k={A.k2} /><span>{A.t2}</span><span style={{color: GR}}>=</span>
          <span style={{background: A.rc, color: '#fff', borderRadius: 12, padding: '2px 14px 3px', border: `3px solid ${NAVY}`, boxShadow: `0 0 0 ${8 * res}px ${A.rc}55`}}>{A.r}</span>
        </div>
        <div style={{fontSize: 22, fontWeight: 600, color: GR, marginTop: 4}}>
          {A.ru1} · <span style={{background: `rgba(255,201,64,${0.9 * ru})`, borderRadius: 7, padding: '0 6px', color: ru > 0.5 ? NAVY : GR}}>{A.ru2}</span>
        </div>
      </div>
    </div>
  );
}
/** bank card prop */
function BankCard({x, y, w = 110, op = 1, sc = 1, rot = 0}: {x: number; y: number; w?: number; op?: number; sc?: number; rot?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  const h = w * 0.63;
  return (
    <svg style={{position: 'absolute', left: x - w / 2, top: y - h / 2, overflow: 'visible', opacity: op, transform: `rotate(${rot}deg) scale(${sc})`}} width={w} height={h}>
      <rect x={2} y={2} width={w - 4} height={h - 4} rx={9} fill="#5B8DEF" stroke={NAVY} strokeWidth={4} />
      <rect x={2} y={h * 0.2} width={w - 4} height={h * 0.14} fill="#2B4C8C" />
      <rect x={w * 0.12} y={h * 0.44} width={w * 0.18} height={h * 0.2} rx={3} fill={COL.yellow} stroke={NAVY} strokeWidth={2} />
      <text x={w / 2} y={h * 0.86} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={w * 0.12} fill="#fff">4276 •• 9012</text>
    </svg>
  );
}
/** message card with three rows of numbers (or flickering gibberish) */
const NUMS = ['50 000', '42 000', '61 000'];
const GLY = ['#k9!Q@', 'x$7&%Z', '¤R@4!q', 'Q%8#w!', '@z!9&k', '7#q¤X$', 'k!@Z%9'];
function Sheet({f, x, y, typed = 1, glyph = false, ghost = false, op = 1, sc = 1, rot = 0}: {f: number; x: number; y: number; typed?: number; glyph?: boolean; ghost?: boolean; op?: number; sc?: number; rot?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  const w = 230, h = 150;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: op, transform: `rotate(${rot}deg) scale(${sc})`}}>
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <rect x={2} y={2} width={w - 4} height={h - 4} rx={14} fill={ghost ? 'rgba(255,255,255,0.62)' : '#fff'} stroke={ghost ? COL.purple : NAVY} strokeWidth={4} strokeDasharray={ghost ? '12 8' : undefined} />
        <Donut cx={28} cy={26} r={12} />
        <rect x={50} y={21} width={100} height={10} rx={5} fill="#C9D1E0" />
      </svg>
      {NUMS.map((t, i) => {
        const v = clamp01(typed * 3 - i);
        if (v <= 0) return null;
        const txt = glyph ? GLY[(i * 2 + Math.floor(f / 4)) % GLY.length] : t.slice(0, Math.ceil(t.length * v));
        return <div key={i} style={{position: 'absolute', left: 0, width: w, top: 46 + i * 33, textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 28, color: glyph ? '#7B4FD9' : NAVY, lineHeight: '32px'}}>{txt}</div>;
      })}
    </div>
  );
}
/** portrait badge: circle with the director's face and a green check */
function Badge({f, a, out, x, y, d = 84}: {f: number; a: number; out?: number; x: number; y: number; d?: number}) {
  if (f < a) return null;
  const p = pop(f, a, 200, 12);
  const op = out !== undefined ? outF(f, out) : 1;
  if (op <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, transform: `scale(${p})`, opacity: op}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: d, height: d, borderRadius: d / 2, background: '#E7EEF9', border: `4px solid ${NAVY}`, boxSizing: 'border-box', overflow: 'hidden'}}>
        <Img src={staticFile(K('director') + '.png')} style={{position: 'absolute', left: -d * 0.31, top: d * 0.05, width: d * 1.55, height: d * 1.55 * 2.344}} />
      </div>
      <Check f={f} at={a + 6} x={d * 0.86} y={d * 0.84} size={d * 0.42} />
    </div>
  );
}
/** meat grinder picture standing at (x, by) with a turning arrow round its crank */
const grdPts = (x: number, by: number, h: number) => {
  const w = wOf(L('grinder'), h), x0 = x - w / 2, y0 = by - h;
  return {fun: [x0 + 0.53 * w, y0 + 0.07 * h] as P2, noz: [x0 + 0.95 * w, y0 + 0.39 * h] as P2, piv: [x0 + 0.24 * w, y0 + 0.36 * h] as P2, w};
};
function Grinder({f, x, by, h, turn = -1, jam = -1, op = 1, sc = 1}: {f: number; x: number; by: number; h: number; turn?: number; jam?: number; op?: number; sc?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  const g = grdPts(x, by, h);
  const tOn = turn >= 0 && f >= turn && f < turn + 26;
  const jOn = jam >= 0 && f >= jam && f < jam + 22;
  const dx = jOn ? shake(f, jam, 18, 7) : 0;
  const ang = tOn ? ((f - turn) / 13) * 360 : jOn ? -18 * Math.sin(((f - jam) / 22) * Math.PI * 3) : 0;
  const R = h * 0.2;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: op, transform: `translateX(${dx}px) scale(${sc})`, transformOrigin: `${x}px ${by}px`}}>
      <Pic src={L('grinder')} x={x} y={by} h={h} bottom />
      {(tOn || jOn) && (
        <Svg>
          <g transform={`rotate(${ang} ${g.piv[0]} ${g.piv[1]})`}>
            <path d={`M ${g.piv[0] + R} ${g.piv[1]} A ${R} ${R} 0 1 1 ${g.piv[0]} ${g.piv[1] - R}`} fill="none" stroke={jOn ? COL.red : NAVY} strokeWidth={Math.max(4, h * 0.022)} strokeLinecap="round" strokeDasharray="10 9" opacity={0.85} />
            <path d={`M ${g.piv[0] - 9} ${g.piv[1] - R - 9} L ${g.piv[0] + 6} ${g.piv[1] - R} L ${g.piv[0] - 9} ${g.piv[1] - R + 9}`} fill="none" stroke={jOn ? COL.red : NAVY} strokeWidth={Math.max(4, h * 0.022)} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
          </g>
        </Svg>
      )}
    </div>
  );
}
/** glass jar with paint inside (fill 0..1, colour col) */
function Jar({x, by, h, fill = 0, col = '#FFD84D', op = 1, sc = 1, glow = 0}: {x: number; by: number; h: number; fill?: number; col?: string; op?: number; sc?: number; glow?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  const w = wOf(L('jar'), h);
  const top = h * (0.88 - 0.56 * clamp01(fill));
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: by - h, width: w, height: h, opacity: op, transform: `scale(${sc})`, transformOrigin: '50% 100%', filter: glowF(col.startsWith('#') ? col : COL.yellow, glow)}}>
      <Img src={staticFile(L('jar') + '.png')} style={{position: 'absolute', left: 0, top: 0, width: w, height: h}} />
      {fill > 0.01 && (
        <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
          <path d={`M ${w * 0.12} ${top} Q ${w * 0.5} ${top + h * 0.03} ${w * 0.88} ${top} L ${w * 0.88} ${h * 0.84} Q ${w * 0.86} ${h * 0.89} ${w * 0.78} ${h * 0.89} L ${w * 0.22} ${h * 0.89} Q ${w * 0.14} ${h * 0.89} ${w * 0.12} ${h * 0.84} Z`} fill={col} stroke={NAVY} strokeWidth={3} opacity={0.93} />
          <rect x={w * 0.2} y={top + h * 0.05} width={w * 0.07} height={Math.max(0, h * 0.84 - top - h * 0.1)} rx={w * 0.035} fill="#fff" opacity={0.35} />
        </svg>
      )}
    </div>
  );
}
/** road strip with moving dashes */
function Road({f, id, x0, x1, y, p = 1, op = 1}: {f: number; id: string; x0: number; x1: number; y: number; p?: number; op?: number}) {
  if (op <= 0 || p <= 0) return null;
  const xe = lerp(x0, x1, clamp01(p));
  const off = (f * 3) % 60;
  return (
    <Svg op={op}>
      <defs><clipPath id={'rd_' + id}><rect x={x0} y={y} width={Math.max(1, xe - x0)} height={34} rx={10} /></clipPath></defs>
      <rect x={x0} y={y} width={Math.max(1, xe - x0)} height={34} rx={10} fill="#5B6680" stroke={NAVY} strokeWidth={4} />
      <g clipPath={`url(#rd_${id})`}>
        {Array.from({length: Math.ceil((x1 - x0) / 60) + 2}, (_, i) => <rect key={i} x={x0 - 60 + i * 60 + off} y={y + 15} width={30} height={5} rx={2.5} fill="#fff" />)}
      </g>
    </Svg>
  );
}
/** a tiny puff of dust */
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
/** eye icon that blinks */
const Eye: React.FC<{f: number; x: number; y: number; s: number; sc?: number; op?: number; closed?: boolean; sy?: number}> = ({f, x, y, s, sc = 1, op = 1, closed = false, sy = 1}) => {
  if (op <= 0 || sc <= 0.001) return null;
  const bl = ((Math.floor(f / 9) % 11 === 0) ? 0.15 : 1) * Math.max(0.1, sy);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: op}}>
      <div style={{position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, transform: `scale(${sc}, ${sc * (closed ? 1 : bl)})`}}>
        <Ic n="eye" x={s / 2} y={s / 2} s={s} />
      </div>
      {closed && <Svg><path d={`M ${x - s * 0.46} ${y - s * 0.02} Q ${x} ${y + s * 0.36} ${x + s * 0.46} ${y - s * 0.02}`} fill="#F4F7FF" stroke={NAVY} strokeWidth={5} /><path d={`M ${x - s * 0.5} ${y - s * 0.02} L ${x + s * 0.5} ${y - s * 0.02}`} stroke={NAVY} strokeWidth={6} strokeLinecap="round" /></Svg>}
    </div>
  );
};

/* =================================================================== 1 CIPHER: the salary list is locked in a box on the road to the bank */
const C1 = {ox: 470, bk: 1395, bh: 230, rx0: 560, rx1: 1225, ry: 812, hx: 930, b0: 700, b2: 1150, bh2: 100};
const cipher: SceneDef = {
  id: 'cipher',
  tint: ['#EEF4FF', '#D6E4FA'],
  Stage: ({f}) => {
    const lk = C('b01.link'), hw = C('b01.how'), ol = C('b02.olga'), mi = C('b02.mitm'), pl = C('b03.plain'), ky = C('b03.key'), ci = C('b03.cipher'), fa = C('b04.fail');
    const bk = mx(C('b04.bank'), fa + 56);
    const tcOut = LE('b04') - 26;
    const p1 = 1 - prog(f, ol, 10);
    const ly = 540 - 100 * (1 - prog(f, lk, 12)) + hop(f, lk + 12, 10, 16);
    const shut = prog(f, lk + 24, 5);
    const tilt = f >= hw && f < hw + 48 ? 6 * Math.sin(((f - hw) / 24) * 2 * Math.PI) : 0;
    const hk = prog(f, mi, 14) * (1 - prog(f, fa + 50, 10));
    const toH = prog(f, fa + 4, 18), toB = prog(f, bk, 16);
    const bxx = lerp(lerp(C1.b0, C1.hx, toH), C1.b2, toB);
    const lift = f >= fa + 22 && f < fa + 52 ? prog(f, fa + 22, 8) * (1 - prog(f, fa + 44, 6)) : 0;
    const bby = C1.ry - 58 * lift;
    const bsh = shake(f, fa + 30, 12, 10);
    const open = f < ky + 18 || f >= bk + 40 ? 1 : 0;
    const sq = pulse(f, ky + 18, 1, 8) + pulse(f, fa + 50, 1, 8) + pulse(f, bk + 40, 1, 8);
    const slot = colAt(f, [[0, SLOT.grey], [ky + 44, SLOT.gold], [bk + 34, SLOT.grey]]);
    const ring = (f >= ky + 44 && f < ky + 60 ? (f - ky - 44) / 16 : 0) + (f >= bk + 34 && f < bk + 50 ? (f - bk - 34) / 16 : 0);
    const kh = khole(bxx + bsh, bby, C1.bh2);
    // Olga's key: hand -> keyhole -> turn -> back
    const hand: P2 = [556, 742];
    const k1 = prog(f, ky + 22, 16), k1b = prog(f, ky + 48, 14);
    const [k1x, k1y] = k1b > 0 ? arcPt(k1b, kh[0], kh[1], hand[0], hand[1], 50) : arcPt(k1, hand[0], hand[1], kh[0], kh[1], 50);
    const k1r = -90 * prog(f, ky + 38, 6) * (1 - prog(f, ky + 46, 4));
    // bank key: door -> keyhole -> turn
    const door: P2 = [C1.bk, C1.ry - 40];
    const k2 = prog(f, bk + 14, 16);
    const [k2x, k2y] = arcPt(k2, door[0], door[1], kh[0], kh[1], 60);
    const k2r = -90 * prog(f, bk + 30, 6);
    // the card
    const cardIn = prog(f, ky + 4, 14);
    const [cx1, cy1] = arcPt(cardIn, C1.b0, 560, C1.b0, C1.ry - 70, 40);
    const cOut = prog(f, bk + 42, 14);
    const [cx2, cy2] = arcPt(cOut, C1.b2, C1.ry - 70, 1130, 545, 30);
    return (
      <>
        {/* part 1: padlock and question */}
        <Grp op={p1} sc={0.6 + 0.4 * p1} ox={960} oy={540}>
          {f >= lk && <Lock x={880} y={ly} s={170} shut={shut} slot={NAVY} rot={tilt} sc={1 + 0.05 * pulse(f, lk + 24, 1, 6)} />}
          <BigText f={f} at={hw + 2} x={1080} y={540 + osc(f, 1.4, 6)} text="?" size={130} color={COL.coral} rot={osc(f, 1.1, 8)} />
        </Grp>
        {/* part 2 */}
        <Clip y={850}>
          {f >= ol && <Pic src={L('bank')} x={C1.bk} y={850 + C1.bh * (1 - prog(f, ol + 4, 20))} h={C1.bh} bottom />}
        </Clip>
        {f >= ol && <Pic src={K('olga')} x={C1.ox} y={850} h={270} bottom op={fadeIn(f, ol, 10)} />}
        <Clip y={846}>
          {f >= mi && hk > 0 && <Pic src={K('hacker')} x={C1.hx} y={836 + 230 * (1 - hk)} h={220} bottom />}
        </Clip>
        <Road f={f} id="c1" x0={C1.rx0} x1={C1.rx1} y={C1.ry} p={prog(f, ol + 6, 16)} />
        <Eye f={f} x={C1.hx} y={560} s={60} sc={pop(f, mi + 12)} op={f >= mi + 12 ? outF(f, pl, 8) : 0} />
        {/* the message card */}
        {f >= pl && cardIn < 1 && <Sheet f={f} x={cx1} y={cy1} typed={prog(f, pl + 4, 30, (x) => x)} sc={pop(f, pl, 190, 12) * lerp(1, 0.25, cardIn)} op={1 - prog(f, ky + 14, 4)} />}
        {f >= ci && <Sheet f={f} x={C1.b0} y={560} glyph ghost sc={pop(f, ci, 160, 14)} op={0.9 * outF(f, fa, 8)} />}
        {/* the strongbox */}
        {f >= ky && <SBox x={bxx + bsh} by={bby} h={C1.bh2} open={open} col={slot} ring={ring} sc={pop(f, ky, 200, 12)} sq={sq} />}
        {f >= ky && f < ky + 64 && <Key k="gold" x={k1x} y={k1y} h={40} tip rot={k1r} sc={pop(f, ky, 200, 12)} />}
        {f >= ky + 62 && f < bk + 14 && <Key k="gold" x={hand[0]} y={hand[1]} h={40} tip op={1 - prog(f, fa, 10)} />}
        {f >= bk + 12 && f < bk + 44 && <Key k="gold" x={k2x} y={k2y} h={40} tip rot={k2r} sc={pop(f, bk + 12, 200, 12)} op={1 - prog(f, bk + 38, 6)} />}
        {f >= bk + 42 && <Sheet f={f} x={cx2} y={cy2} typed={1} sc={lerp(0.25, 1, cOut)} />}
        <BigText f={f} at={fa + 30} x={1050} y={600} text="?" size={90} color={COL.coral} out={bk} rot={osc(f, 1, 8)} />
        {f >= fa + 34 && f < fa + 60 && <Svg><path d={`M 985 ${640 + (f - fa - 34) * 3} q 7 12 0 18 q -7 -6 0 -18 Z`} fill="#8EC5FF" stroke={NAVY} strokeWidth={2.5} opacity={1 - (f - fa - 34) / 26} /></Svg>}
        <Chip f={f} a={pl + 6} out={ky + 12} x={C1.b0} y={425} en="Plaintext" ru="обычный текст" w={300} />
        <Chip f={f} a={ci + 4} out={fa} x={C1.b0} y={425} en="Ciphertext" ru="тарабарщина" w={300} col="#7B4FD9" />
        <Chip f={f} a={bk + 50} x={1130} y={410} en="Plaintext" ru="обычный текст" w={300} />
        <Check f={f} at={bk + 58} x={1300} y={470} size={60} />
        <TC f={f} a={pl} out={tcOut} term="Encryption" def="Scrambling data so unauthorized people cannot read it: plaintext + key → ciphertext." hl={['plaintext', 'key', 'ciphertext']} ru="шифрование: запереть текст ключом" />
      </>
    );
  },
  bot: (f) => {
    const lk = C('b01.link'), hw = C('b01.how'), ol = C('b02.olga'), mi = C('b02.mitm'), pl = C('b03.plain'), ky = C('b03.key'), ci = C('b03.cipher'), fa = C('b04.fail'), bk = mx(C('b04.bank'), fa + 56);
    return B({
      pose: ps(f, [[0, 'idle'], [lk, 'wave'], [hw, 'think'], [ol, 'explain'], [mi, 'point'], [pl, 'point'], [ky, 'explain'], [fa, 'point'], [bk + 40, 'cheer']]),
      emo: em(f, [[0, 'happy'], [hw, 'think'], [ol, 'neutral'], [mi, 'worried'], [pl, 'neutral'], [ci, 'surprised'], [fa, 'happy']]),
      gaze: gz(f, [[0, [880, 540]], [ol, [470, 700]], [mi, [930, 640]], [pl, [700, 560]], [ky, [700, 760]], [ci, [700, 560]], [fa, [930, 700]], [bk, [1150, 700]], [bk + 44, [1130, 545]]]),
    });
  },
  stu: (f) => {
    const hw = C('b01.how'), mi = C('b02.mitm'), pl = C('b03.plain'), ci = C('b03.cipher'), fa = C('b04.fail'), bk = mx(C('b04.bank'), fa + 56);
    return S({
      pose: ps(f, [[0, 'idle'], [hw, 'think'], [mi, 'panic'], [pl, 'idle'], [ci, 'hand'], [fa + 30, 'thumb'], [bk, 'idle'], [bk + 56, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [hw, 'think'], [mi, 'worried'], [pl, 'neutral'], [ci, 'surprised'], [fa + 30, 'happy']]),
      gaze: gz(f, [[0, [880, 540]], [mi, [930, 640]], [pl, [700, 560]], [ci, [700, 560]], [fa, [930, 700]], [bk, [1150, 700]]]),
      jump: hop(f, mi + 2, 12, 26),
    });
  },
};

/* =================================================================== 2 SYMMETRIC: one gold key for two; fast; but the key must travel first */
const C2 = {ox: 480, bk: 1410, bh: 210, px0: 560, px1: 1252, py: 690, hx: 960};
function Pipe({f, a, x0, x1, y, p = 1, op = 1, badge = -1}: {f: number; a: number; x0: number; x1: number; y: number; p?: number; op?: number; badge?: number}) {
  if (op <= 0 || p <= 0) return null;
  const xe = lerp(x0, x1, clamp01(p));
  const mid = (x0 + x1) / 2;
  const items: React.ReactNode[] = [];
  for (let i = 0; i < 9; i++) {
    const t = (((f - a) / 30 + i / 9) % 1 + 1) % 1;
    const px = lerp(x0 + 30, x1 - 30, t);
    if (px > xe - 30) continue;
    const gold = badge >= 0 && f >= badge && Math.abs(px - mid) < 46;
    items.push(<div key={i} style={{position: 'absolute', left: 0, top: 0, filter: gold ? glowF(COL.yellow, 1) : undefined}}><Packet x={px} y={y + 30} s={0.9} /></div>);
  }
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: op}}>
      <Svg>
        <rect x={x0} y={y} width={xe - x0} height={60} rx={14} fill="#DDE7F7" stroke={NAVY} strokeWidth={5} />
        <rect x={x0 + 10} y={y + 9} width={Math.max(0, xe - x0 - 20)} height={8} rx={4} fill="#fff" opacity={0.85} />
        {[x0, xe - 18].map((xx, i) => <rect key={i} x={xx} y={y - 10} width={18} height={80} rx={6} fill="#9AA6C2" stroke={NAVY} strokeWidth={4} />)}
        {Array.from({length: 6}, (_, i) => <line key={i} x1={x0 + 40 + ((f * 9 + i * 120) % Math.max(60, xe - x0 - 80))} y1={y + 44} x2={x0 + 70 + ((f * 9 + i * 120) % Math.max(60, xe - x0 - 80))} y2={y + 44} stroke="#9CB4E8" strokeWidth={4} strokeLinecap="round" />)}
      </Svg>
      {items}
    </div>
  );
}
function AesShield({x, y, sc = 1, op = 1, shine = 0}: {x: number; y: number; sc?: number; op?: number; shine?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  return (
    <svg style={{position: 'absolute', left: x - 80, top: y - 95, overflow: 'visible', opacity: op, transform: `scale(${sc})`}} width={160} height={190}>
      <path d="M 80 6 L 150 30 L 146 100 Q 138 160 80 186 Q 22 160 14 100 L 10 30 Z" fill="#E8F7EC" stroke={NAVY} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 80 22 L 136 41 L 132 100 Q 125 148 80 170 Q 35 148 28 100 L 24 41 Z" fill="none" stroke={COL.green} strokeWidth={8} strokeLinejoin="round" />
      <text x={80} y={112} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill={NAVY}>AES</text>
      {shine > 0 && shine < 1 && <path d={`M ${30 + 110 * shine} 30 l 22 0 l -40 140 l -22 0 Z`} fill="#fff" opacity={0.6} />}
    </svg>
  );
}
const symmetric: SceneDef = {
  id: 'symmetric',
  tint: ['#F3EFFC', '#E0D8F5'],
  Stage: ({f}) => {
    const st = SS('symmetric'), on = C('b05.one'), sy = mx(C('b05.sym'), st + 66), fs = C('b06.fast'), vp = C('b06.vpn'), ae = C('b06.aes'), ask = C('s01.ask'), pre = C('b07.pre'), cp = C('b07.copy');
    const p1 = 1 - prog(f, fs, 10);
    const rise = prog(f, on + 4, 16);
    const rock = f >= sy ? 10 * Math.sin(((f - sy) / 16) * Math.PI) * clamp01(1 - (f - sy) / 64) : 0;
    const kg = pulse(f, sy, 2, 16);
    const p2 = f >= fs ? 1 - prog(f, ask, 10) : 0;
    const roadP = prog(f, ask + 4, 16);
    const hk = prog(f, ask + 10, 14);
    // envelope flight: Olga -> above the hacker (arrives at cp) -> bank door
    const eStart = pre + 18, eArr = mx(cp, eStart + 24);
    const e1 = prog(f, eStart, eArr - eStart, (x) => x);
    const rel = cp + 58;
    const e2 = prog(f, rel, 20);
    const jump = hop(f, cp - 4, 18, 40);
    const catchP: P2 = [C2.hx, 572];
    let [ex, ey] = arcPt(e1, 640, 700, catchP[0], catchP[1], 90);
    if (f >= rel) [ex, ey] = arcPt(e2, catchP[0], catchP[1], C2.bk, 790, 70);
    if (f >= eArr && f < rel) ey = catchP[1] + jump * 0.6;
    const keyIn = prog(f, pre + 6, 12);
    // key comes out, pressed into clay, copy appears, key goes back
    const kOut = prog(f, cp + 10, 10), kBack = prog(f, cp + 40, 10);
    const clay: P2 = [1092, 722];
    const kp: P2 = kBack > 0 ? arcPt(kBack, clay[0] - 20, clay[1] - 40, catchP[0], catchP[1], 30) : arcPt(kOut, catchP[0], catchP[1], clay[0] - 20, clay[1] - 40, 30);
    const press = pulse(f, cp + 22, 1, 10);
    return (
      <>
        {f >= on && <Pic src={K('olga')} x={C2.ox} y={850} h={240} bottom op={fadeIn(f, on, 10)} />}
        {f >= on && <Pic src={L('bank')} x={C2.bk} y={850} h={C2.bh} bottom op={fadeIn(f, on, 10)} />}
        {/* part 1: two identical keys */}
        <Grp op={p1} sc={0.7 + 0.3 * p1} ox={960} oy={480}>
          {f >= on + 4 && (
            <>
              <Svg op={prog(f, on + 14, 10)}>
                <path d="M 545 690 Q 600 600 668 528" fill="none" stroke={COL.purple} strokeWidth={4} strokeDasharray="10 9" />
                <path d="M 1330 650 Q 1300 590 1250 528" fill="none" stroke={COL.purple} strokeWidth={4} strokeDasharray="10 9" />
              </Svg>
              <Key k="gold" x={lerp(560, 740, rise)} y={lerp(690, 480, rise)} h={90} rot={rock} glow={kg} sc={pop(f, on + 4)} />
              <Key k="gold" x={lerp(1340, 1180, rise)} y={lerp(650, 480, rise)} h={90} flip rot={-rock} glow={kg} sc={pop(f, on + 4)} />
            </>
          )}
          <BigText f={f} at={sy + 4} x={960} y={480} text="=" size={100} color={COL.purple} />
        </Grp>
        {/* part 2: fast, VPN, AES */}
        {p2 > 0 && (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: p2}}>
            <Gauge f={f} x={690} y={470} r={90} v={0.05 + 0.9 * prog(f, fs + 6, 12)} sc={pop(f, fs, 190, 12)} en="Fast" ru="быстро" />
            <Pipe f={f} a={fs} x0={C2.px0} x1={C2.px1} y={C2.py} p={prog(f, fs + 8, 16)} badge={vp + 8} />
            {f >= vp && <Key k="gold" x={(C2.px0 + C2.px1) / 2} y={C2.py + 30} h={40} sc={pop(f, vp, 260, 11) * (1 + 0.25 * pulse(f, vp + 4, 1, 8))} />}
            {f >= vp && <Chip f={f} a={vp + 4} x={(C2.px0 + C2.px1) / 2} y={C2.py - 60} en="VPN" ru="защищённый туннель" size={27} />}
            {f >= ae && <AesShield x={950} y={440 - 60 * (1 - prog(f, ae, 10)) + hop(f, ae + 10, 10, 12)} sc={pop(f, ae)} shine={prog(f, ae + 16, 14)} />}
          </div>
        )}
        {f >= ae && f < pre + 10 && <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: outF(f, pre, 8)}}><Notes f={f} a={ae + 4} x={1320} y={440} w={440} items={[['AES', 'главный шифр · ключ 128–256 бит'], ['DES, 3DES', 'старые — не использовать'], ['Block / Stream cipher', 'шифр блоками / по одному биту']]} /></div>}
        {/* part 3: the key must travel */}
        <Clip y={846}>
          {f >= ask + 10 && <Pic src={K('hacker')} x={C2.hx} y={836 + 220 * (1 - hk) + jump} h={210} bottom />}
        </Clip>
        <Road f={f} id="c2" x0={C2.px0} x1={C2.px1} y={812} p={roadP} />
        {f >= pre && keyIn < 1 && <Key k="gold" x={lerp(556, 640, keyIn)} y={lerp(735, 700, keyIn) + hop(f, pre + 6, 12, 40)} h={36} sc={pop(f, pre)} op={1 - prog(f, pre + 15, 3)} />}
        {f >= pre + 10 && e2 < 1 && <Pic src={PO('l12_8')} x={ex} y={ey + osc(f, 0.5, 4)} h={76} rot={osc(f, 0.35, 6)} sc={pop(f, pre + 10) * (1 - 0.8 * prog(f, rel + 12, 8))} op={1 - prog(f, rel + 16, 4)} />}
        {f >= cp + 10 && kBack < 1 && <Key k="gold" x={kp[0]} y={kp[1]} h={36} />}
        {f >= cp + 16 && <Pic src={L('clay_key')} x={clay[0]} y={clay[1]} h={60} sc={pop(f, cp + 16) * (1 - 0.12 * press)} />}
        {f >= cp + 24 && f < cp + 38 && <Svg><Puff x={clay[0] + 30} y={clay[1] - 30} r={12 + (f - cp - 24)} op={1 - (f - cp - 24) / 14} /></Svg>}
        {f >= cp + 32 && <Key k="gold" x={836} y={722} h={36} grey sc={pop(f, cp + 32, 220, 11)} />}
        <Burst f={f} at={cp + 32} x={836} y={722} r={46} color="#C9D1E0" n={7} />
        <NoSign f={f} at={rel + 8} x={960} y={430} size={90} />
        <TC f={f} a={sy} out={pre} term="Symmetric encryption" def="Uses the same pre-shared key to encrypt and decrypt. Faster, less CPU → common for VPN traffic." hl={['same pre-shared key', 'Faster', 'VPN']} ru="один ключ на двоих; быстро — поэтому для VPN" />
        <TC f={f} a={pre} term="Pre-shared key" def="A secret key known by the sender and the receiver before any encrypted communication." hl={['before']} ru="ключ передают заранее — но как тайно?" />
      </>
    );
  },
  bot: (f) => {
    const on = C('b05.one'), sy = C('b05.sym'), fs = C('b06.fast'), ae = C('b06.aes'), ask = C('s01.ask'), pre = C('b07.pre'), cp = C('b07.copy');
    return B({
      pose: ps(f, [[0, 'explain'], [sy, 'point'], [fs, 'cheer'], [ae, 'point'], [ask, 'idle'], [pre, 'explain'], [cp, 'point']]),
      emo: em(f, [[0, 'neutral'], [fs, 'happy'], [ask, 'neutral'], [cp, 'worried']]),
      gaze: gz(f, [[0, [960, 480]], [on, [740, 480]], [fs, [690, 440]], [ae, [950, 440]], [ask, STU_EYE()], [pre, [700, 700]], [cp, [960, 600]]]),
    });
  },
  stu: (f) => {
    const sy = C('b05.sym'), fs = C('b06.fast'), ask = C('s01.ask'), pre = C('b07.pre'), cp = C('b07.copy');
    return S({
      pose: ps(f, [[0, 'idle'], [sy, 'thumb'], [fs, 'idle'], [ask, 'hand'], [pre, 'think'], [cp, 'panic']]),
      emo: em(f, [[0, 'neutral'], [fs, 'happy'], [ask, 'think'], [cp, 'surprised']]),
      gaze: gz(f, [[0, [960, 480]], [fs, [960, 700]], [ask, BOT_EYE()], [pre, [800, 650]], [cp, [960, 600]]]),
      jump: hop(f, cp + 2, 12, 26),
    });
  },
};

/* =================================================================== 3 PAIR: the shop's key pair; what one key locks, only the other opens */
const C3 = {cx: 520, bx: 780, bh: 150, hx: 1100, sx: 1420, sh: 240, ring: [1420, 440] as P2};
const SHW: P2 = [1305 + 0.37 * 231, 610 + 0.68 * 240]; // shop window
/** one mini demo row: key A locks the padlock, key B opens it */
function Demo({f, x, y, a, b, k1, k2, s = 40}: {f: number; x: number; y: number; a: number; b: number; k1: KK; k2: KK; s?: number}) {
  // a: key 1 locks (slot turns to the colour of key 2); b: key 2 opens (check)
  const in1 = prog(f, a, 10) * (1 - prog(f, a + 16, 8));
  const shut = f < a + 10 ? 0 : f < b + 12 ? 1 : 1 - prog(f, b + 12, 4);
  const slot = colAt(f, [[0, SLOT.grey], [a + 12, KC[k2]], [b + 14, SLOT.grey]]);
  const in2 = prog(f, b, 10) * (1 - prog(f, b + 20, 8));
  return (
    <>
      {f >= a - 4 && <Key k={k1} x={lerp(x - 2.3 * s, x - 0.85 * s, in1)} y={y + 0.1 * s} h={0.65 * s} tip sc={pop(f, a - 4)} />}
      <Lock x={x} y={y} s={s} shut={shut} slot={slot} ring={f >= a + 12 && f < a + 26 ? (f - a - 12) / 14 : 0} />
      {f >= b - 4 && <Key k={k2} x={lerp(x + 2.3 * s, x + 0.85 * s, in2)} y={y + 0.1 * s} h={0.65 * s} tip flip sc={pop(f, b - 4)} />}
      <Check f={f} at={b + 16} x={x + 1.25 * s} y={y - 0.65 * s} size={0.75 * s} />
    </>
  );
}
const pair: SceneDef = {
  id: 'pair',
  tint: ['#EAF7EE', '#CFEBD8'],
  Stage: ({f}) => {
    const by = C('b08.buyer'), nv = C('b08.never'), pk = C('b09.pairk'), pb = C('b09.pub'), pv = C('b09.priv'), ru = C('b10.rule'), ot = mx(C('b10.other'), C('b10.rule') + 34), lg = C('b11.lockg'), hk = C('b11.hack'), tr = mx(C('b11.try'), C('b11.hack') + 32), f1 = C('b12.f1'), rd = C('b12.red'), cf = mx(C('b12.conf'), C('b12.red') + 34), gs = C('s02.guess'), no = C('b13.no'), on = mx(C('b13.only'), C('b13.no') + 24), as = C('b13.asym');
    const kh = khole(C3.bx, 850, C3.bh);
    const open = f < lg || f >= rd + 36 ? 1 : 0;
    const sq = pulse(f, lg, 1, 8) + pulse(f, rd + 36, 1, 8);
    const slot = colAt(f, [[0, SLOT.grey], [lg + 28, SLOT.red], [rd + 32, SLOT.grey]]);
    const ring = (f >= lg + 28 && f < lg + 44 ? (f - lg - 28) / 16 : 0);
    const flash = pulse(f, tr + 4, 2, 10) + pulse(f, rd + 24, 1, 10);
    // customer's card into the box, later out to the shop
    const c1 = prog(f, by + 20, 12);
    const [ccx, ccy] = arcPt(c1, 655, 690, C3.bx, 760, 60);
    const c2 = prog(f, rd + 42, 20);
    const [ccx2, ccy2] = arcPt(c2, C3.bx, 760, SHW[0], SHW[1], 250);
    // ring and keys
    const ringOp = f >= pk ? outF(f, pv + 20, 10) : 0;
    const gDrop = prog(f, pk + 6, 10), rDrop = prog(f, pk + 12, 10);
    const sw = (ph: number) => 8 * Math.sin(f / 9 + ph) * clamp01((f - pk) / 20);
    const g1 = prog(f, pb + 8, 18), g2 = prog(f, pb + 12, 18);
    const cHand: P2 = [633, 692];
    const hx = C3.hx - 50 * prog(f, hk, 12);
    const hHand: P2 = [hx - 24, 744];
    const [gax, gay] = arcPt(g1, 1350, 495, cHand[0], cHand[1], 150);
    const [gbx, gby] = arcPt(g2, 1350, 495, hHand[0] + 50 * prog(f, hk, 12), hHand[1], 110);
    const rFly = prog(f, pv + 6, 12);
    const [rfx, rfy] = arcPt(rFly, 1495, 495, SHW[0], SHW[1], 40);
    // customer's green key: hand -> keyhole -> turn -> back
    const l1 = prog(f, lg + 6, 16), l1b = prog(f, lg + 32, 14);
    const [lkx, lky] = l1b > 0 ? arcPt(l1b, kh[0], kh[1], cHand[0], cHand[1], 50) : arcPt(l1, cHand[0], cHand[1], kh[0], kh[1], 50);
    const lkr = -90 * prog(f, lg + 22, 6) * (1 - prog(f, lg + 30, 4));
    // hacker's copy: hand -> keyhole (bump) -> back
    const h1 = prog(f, hk + 12, 16), h1b = prog(f, tr + 14, 14);
    const [hkx, hky] = h1b > 0 ? arcPt(h1b, kh[0], kh[1], hHand[0], hHand[1], 40) : arcPt(h1, hHand[0], hHand[1], kh[0], kh[1], 40);
    const bump = f >= tr && f < tr + 14 ? shake(f, tr, 14, 8) : 0;
    // red key: shop window -> keyhole -> turn -> back
    const r1 = prog(f, rd + 6, 18), r1b = prog(f, rd + 40, 14);
    const [rkx, rky] = r1b > 0 ? arcPt(r1b, kh[0], kh[1], SHW[0], SHW[1], 300) : arcPt(r1, SHW[0], SHW[1], kh[0], kh[1], 300);
    const rkr = 90 * prog(f, rd + 26, 6) * (1 - prog(f, rd + 36, 4));
    const winGlow = f >= pv + 16 ? 0.35 + 0.35 * Math.sin(f / 8) ** 2 : 0;
    // banner -> F1 flip
    const flip = prog(f, f1, 10);
    const bSy = 1 - clamp01(flip * 2), fSy = clamp01(flip * 2 - 1);
    const hShrug = tr + 20;
    return (
      <>
        {f >= by && <Pic src={L('customer')} x={C3.cx} y={850} h={250} bottom op={fadeIn(f, by, 10)} />}
        <Clip y={850}>
          {f >= by && <Pic src={K('shop')} x={C3.sx} y={850 + C3.sh * (1 - prog(f, by + 4, 18))} h={C3.sh} bottom />}
          {f >= by + 6 && <Pic src={K('hacker')} x={hx} y={850 + 210 * (1 - prog(f, by + 8, 16))} h={210} bottom rot={f >= hShrug && f < hShrug + 30 ? 5 * Math.sin(((f - hShrug) / 30) * Math.PI * 2) : 0} />}
        </Clip>
        {winGlow > 0 && <Svg><circle cx={SHW[0]} cy={SHW[1]} r={44} fill={SLOT.red} opacity={winGlow * 0.55} style={{filter: 'blur(6px)'}} /></Svg>}
        {f >= by + 2 && c1 < 1 && <BankCard x={ccx} y={ccy} sc={pop(f, by + 2) * lerp(1, 0.4, c1)} />}
        {f >= rd + 42 && c2 < 1 && <BankCard x={ccx2} y={ccy2} sc={lerp(0.4, 0.7, c2)} op={1 - prog(f, rd + 58, 4)} />}
        <Burst f={f} at={rd + 60} x={SHW[0]} y={SHW[1]} r={50} color={COL.green} n={8} />
        {f >= by + 10 && <SBox x={C3.bx} by={850} h={C3.bh} open={open} col={slot} ring={ring} flash={flash} sq={sq} sc={pop(f, by + 10, 200, 12)} />}
        {/* no shared key */}
        {f >= nv && (
          <Grp op={outF(f, pk, 8)}>
            <Svg><path d={`M 620 560 L ${lerp(620, 1290, prog(f, nv, 12))} 560`} stroke={GR} strokeWidth={4} strokeDasharray="12 10" /></Svg>
            <Key k="gold" x={930 + shake(f, nv + 14, 12, 6)} y={520} h={50} sc={pop(f, nv + 6)} />
            <StampX f={f} at={nv + 14} x={930} y={520} size={80} />
          </Grp>
        )}
        {/* the ring with the pair */}
        {ringOp > 0 && (
          <Grp op={ringOp}>
            <Svg><circle cx={C3.ring[0]} cy={C3.ring[1]} r={22} fill="none" stroke="#9AA6C2" strokeWidth={8} /><circle cx={C3.ring[0]} cy={C3.ring[1]} r={22} fill="none" stroke={NAVY} strokeWidth={3} /></Svg>
            {f >= pk + 6 && <Key k="green" x={1350} y={495 - 60 * (1 - gDrop)} h={46} rot={sw(0)} tag="shop" glow={pulse(f, pb, 2, 12)} />}
            {f >= pk + 12 && f < pv + 6 && <Key k="red" x={1495} y={495 - 60 * (1 - rDrop)} h={46} rot={sw(1.7)} tag="shop" glow={pulse(f, pv, 1, 8)} />}
          </Grp>
        )}
        {f >= pv + 6 && rFly < 1 && <Key k="red" x={rfx} y={rfy} h={46} sc={lerp(1, 0.4, rFly)} glow={0.8} />}
        {/* green copies */}
        {f >= pb + 8 && f < lg + 6 && <Key k="green" x={gax} y={gay} h={40} tag="shop" />}
        {f >= lg + 46 && <Key k="green" x={cHand[0]} y={cHand[1]} h={40} tag="shop" />}
        {f >= lg + 6 && f < lg + 46 && <Key k="green" x={lkx} y={lky} h={40} tip rot={lkr} />}
        {f >= pb + 12 && (f < hk + 12 || f >= tr + 28) && <Key k="green" x={f >= tr + 28 ? hHand[0] : gbx} y={f >= tr + 28 ? hHand[1] : gby} h={40} tag="shop" glow={pulse(f, gs, 3, 14)} />}
        {f >= hk + 12 && f < tr + 28 && <Key k="green" x={hkx + bump} y={hky} h={40} tip flip />}
        <NoSign f={f} at={tr + 8} x={C3.bx} y={648} size={60} />
        {f >= rd + 4 && f < rd + 54 && <Key k="red" x={rkx} y={rky} h={44} tip flip rot={rkr} sc={pop(f, rd + 4)} glow={pulse(f, rd + 24, 1, 10)} />}
        {/* the rule banner, then formula 1 */}
        {f >= ru && bSy > 0.01 && (
          <div style={{position: 'absolute', left: 960 - 530, top: 245, width: 1060, height: 180, transform: `scale(${pop(f, ru, 170, 14)}, ${pop(f, ru, 170, 14) * bSy})`, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 22, boxSizing: 'border-box', boxShadow: '0 7px 0 rgba(33,41,63,0.10)', fontFamily: FONT, textAlign: 'center'}}>
            <div style={{fontSize: 30, fontWeight: 800, color: NAVY, marginTop: 6}}>What one key locks, only the other one opens</div>
            <div style={{fontSize: 22, fontWeight: 600, color: GR}}>что запер один ключ, отпирает только другой</div>
          </div>
        )}
        {f >= ru && bSy > 0.01 && (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scaleY(${bSy})`, transformOrigin: '960px 335px', opacity: fadeIn(f, ru + 4, 6)}}>
            <Demo f={f} x={720} y={382} a={ru + 8} b={ot} k1="green" k2="red" />
            <Demo f={f} x={1200} y={382} a={ot + 30} b={ot + 58} k1="red" k2="green" />
            <Svg><line x1={960} y1={350} x2={960} y2={412} stroke="#C9D1E0" strokeWidth={4} /></Svg>
          </div>
        )}
        <FCard f={f} a={f1 + 5} n={1} y={300} sy={fSy} res={pulse(f, cf, 3, 14)} ru={prog(f, cf + 30, 10)} />
        {/* mini demo for the student's guess */}
        {f >= no && (
          <Grp op={outF(f, as, 8)}>
            <Demo f={f} x={870} y={530} a={no + 2} b={1e9} k1="green" k2="red" s={58} />
            <Check f={f} at={no + 16} x={942} y={492} size={44} />
            {f >= on && <Key k="green" x={lerp(1273, 1189, prog(f, on, 10))} y={536} h={38} tip flip sc={pop(f, on)} />}
            {f >= on && <Lock x={1140} y={530} s={58} shut={1} slot={SLOT.red} sc={pop(f, on)} rot={shake(f, on + 10, 12, 4)} />}
            <NoSign f={f} at={on + 12} x={1212} y={488} size={52} />
          </Grp>
        )}
        <TC f={f} a={pb} out={as} term="Public key · Private key" def="A key pair: the public key is given to everyone, the private key stays only with its owner." hl={['pair', 'given to everyone', 'only with its owner']} ru="открытый — для всех, личный — только у хозяина" />
        <TC f={f} a={as} term="Asymmetric encryption" def="The key that encrypts is different from the key that decrypts (public key algorithms)." hl={['different']} ru="асимметричное: два разных ключа" />
      </>
    );
  },
  bot: (f) => {
    const by = C('b08.buyer'), pk = C('b09.pairk'), pv = C('b09.priv'), ru = C('b10.rule'), lg = C('b11.lockg'), hk = C('b11.hack'), tr = mx(C('b11.try'), C('b11.hack') + 32), f1 = C('b12.f1'), rd = C('b12.red'), cf = mx(C('b12.conf'), C('b12.red') + 34), gs = C('s02.guess'), no = C('b13.no'), as = C('b13.asym');
    return B({
      pose: ps(f, [[0, 'explain'], [pk, 'point'], [ru, 'explain'], [lg, 'point'], [tr, 'idle'], [f1, 'point'], [cf, 'cheer'], [gs, 'idle'], [no, 'explain'], [as, 'point']]),
      emo: em(f, [[0, 'neutral'], [tr, 'happy'], [f1, 'neutral'], [cf, 'happy'], [gs, 'think'], [no, 'happy']]),
      gaze: gz(f, [[0, [520, 700]], [by + 20, [780, 760]], [pk, [1420, 470]], [pv, [1390, 770]], [ru, [960, 330]], [lg, [780, 780]], [hk, [1030, 740]], [f1, [960, 300]], [rd, [1100, 780]], [gs, STU_EYE()], [no, [1000, 556]], [as, [960, 120]]]),
    });
  },
  stu: (f) => {
    const ru = C('b10.rule'), tr = mx(C('b11.try'), C('b11.hack') + 32), cf = mx(C('b12.conf'), C('b12.red') + 34), gs = C('s02.guess'), no = C('b13.no'), as = C('b13.asym');
    return S({
      pose: ps(f, [[0, 'idle'], [ru, 'think'], [tr, 'idle'], [cf, 'thumb'], [gs, 'hand'], [no, 'shrug'], [as, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [ru, 'think'], [tr, 'surprised'], [cf, 'happy'], [gs, 'think'], [no, 'surprised'], [as, 'happy']]),
      gaze: gz(f, [[0, [780, 760]], [ru, [960, 330]], [tr, [780, 780]], [cf, [960, 300]], [gs, BOT_EYE()], [no, [1000, 556]], [as, BOT_EYE()]]),
      jump: hop(f, tr + 6, 12, 24),
    });
  },
};

/* =================================================================== 4 REVERSE: locked with the private key, anyone opens it: a proof, not a secret */
const C4 = {dx: 540, bx: 820, bh: 130, hx: 1110, ox: 1420};
const reverse: SceneDef = {
  id: 'reverse',
  tint: ['#FFF3E9', '#F9DFC8'],
  Stage: ({f}) => {
    const st = SS('reverse'), ask = C('s03.ask'), nt = C('b14.note'), an = C('b14.anyone'), sh = C('s04.shrug'), rt = C('b15.right'), ol = C('b15.only'), f2 = C('b16.f2'), au = C('b16.auth'), sl = C('b17.slow'), fs = C('b17.fast');
    const kh = khole(C4.bx, 850, C4.bh);
    const wB = wOf(L('box_closed'), C4.bh), hOpen = wB / ar(L('box_open'));
    const khO: P2 = [C4.bx, 850 - hOpen + 0.736 * hOpen];
    const open = f < nt + 22 || f >= an + 66 ? 1 : 0;
    const sq = pulse(f, nt + 22, 1, 8) + pulse(f, an + 66, 1, 8);
    const slot = colAt(f, [[0, SLOT.grey], [nt + 48, SLOT.green]]);
    const ring = f >= nt + 48 && f < nt + 64 ? (f - nt - 48) / 16 : 0;
    const p1 = f >= sl ? 1 - prog(f, sl, 10) : 1;
    const n1 = prog(f, nt + 8, 14);
    const [nx, ny] = arcPt(n1, 640, 640, C4.bx, 770, 60);
    const n2 = prog(f, an + 70, 14);
    const dHand: P2 = [640, 722];
    const r1 = prog(f, nt + 26, 16), r1b = prog(f, nt + 52, 14);
    const [rkx, rky] = r1b > 0 ? arcPt(r1b, kh[0], kh[1], dHand[0], dHand[1], 50) : arcPt(r1, dHand[0], dHand[1], kh[0], kh[1], 50);
    const rkr = -90 * prog(f, nt + 42, 6) * (1 - prog(f, nt + 50, 4));
    const oIn = f >= an + 6 ? fadeIn(f, an + 6, 10) * outF(f, rt, 8) : 0;
    const hUp = prog(f, an + 6, 14);
    const gk: P2[] = [[1362, 722], [C4.hx - 34, 738], [960, 560]];
    const gp = (i: number): P2 => arcPt(prog(f, an + 10 + i * 4, 18), 500 + 40 * i, 512, gk[i][0], gk[i][1], 90);
    const o1 = prog(f, an + 40, 16), o1b = prog(f, an + 68, 12);
    const [okx, oky] = o1b > 0 ? arcPt(o1b, kh[0], kh[1], gk[0][0], gk[0][1], 60) : arcPt(o1, gk[0][0], gk[0][1], kh[0], kh[1], 70);
    const okr = 90 * prog(f, an + 58, 6) * (1 - prog(f, an + 66, 3));
    const blink = 1 - pulse(f, sh, 2, 10);
    const arr = prog(f, ol + 14, 16);
    const cr = prog(f, sl + 4, 100, (x) => x);
    const snx = lerp(570, 620, cr);
    const rk = prog(f, fs, 14);
    const rkx2 = lerp(600, 650, rk);
    const f1Dim = f < ask ? 1 : f < f2 ? 1 - 0.45 * prog(f, ask, 10) : 0.55 + 0.45 * prog(f, f2, 10);
    return (
      <>
        <Cam f={f} k={[[ol, {s: 1.3}], [f2, {s: 1}]]} d={16} ox={700} oy={760}>
          <Grp op={p1}>
            <Clip y={850}>
              {f >= ask && <Pic src={K('director')} x={C4.dx} y={850 + 260 * (1 - prog(f, ask + 2, 16))} h={260} bottom />}
              {f >= an + 6 && <Pic src={K('hacker')} x={C4.hx} y={850 + 210 * (1 - hUp)} h={210} bottom />}
            </Clip>
            {f >= ask + 8 && f < nt + 26 && <Key k="red" x={dHand[0]} y={dHand[1]} h={44} tip tag="director" sc={pop(f, ask + 8)} />}
            {f >= nt + 26 && f < nt + 66 && <Key k="red" x={rkx} y={rky} h={44} tip rot={rkr} />}
            {f >= nt + 66 && <Key k="red" x={dHand[0]} y={dHand[1]} h={44} tip tag="director" glow={f >= ol ? 0.5 + 0.5 * Math.sin((f - ol) / 5) ** 2 : 0} />}
            {f >= an + 6 && <Pic src={K('olga')} x={C4.ox} y={850} h={250} bottom op={oIn} />}
            {f >= ask + 8 && <SBox x={C4.bx} by={850} h={C4.bh} open={open} col={slot} ring={ring} sq={sq} sc={pop(f, ask + 8, 200, 12)} />}
            {f >= nt && n1 < 1 && <Doc x={nx} y={ny} w={80} h={100} amt="" sc={pop(f, nt) * lerp(1, 0.3, n1)} />}
            {f >= an + 70 && <Doc x={C4.bx} y={lerp(790, 632, n2)} w={80} h={100} amt="" sc={lerp(0.3, 1, n2)} glow={f >= ol ? 0.6 : 0} />}
            {[0, 1, 2].map((i) => {
              if (f < an + i * 4) return null;
              if (i === 0 && f >= an + 40) return null;
              const [gx, gy] = gp(i);
              const o = i === 2 ? outF(f, rt, 8) : i === 0 ? 1 : 1;
              return <Key key={i} k="green" x={gx} y={gy + (i === 2 ? osc(f, 1.2, 5) : 0)} h={36} tag="director" sc={pop(f, an + i * 4)} op={o} />;
            })}
            {f >= an + 40 && f < an + 80 && <Key k="green" x={okx} y={oky} h={36} tip flip rot={okr} op={outF(f, rt, 8)} />}
            {f >= an + 80 && <Key k="green" x={gk[0][0]} y={gk[0][1]} h={36} tag="director" op={outF(f, rt, 8)} />}
            <Eye f={f} x={C4.ox} y={555} s={50} sc={pop(f, an + 84)} op={f >= an + 84 ? outF(f, rt, 8) : 0} sy={blink} />
            <Eye f={f} x={C4.hx} y={595} s={50} sc={pop(f, an + 88)} op={f >= an + 88 ? outF(f, rt, 8) : 0} sy={blink} />
            {f >= ol + 14 && (
              <Svg>
                <path d={qPath(khO[0], khO[1] - 8, 760, 640, dHand[0] + 6, dHand[1] + 26, arr)} fill="none" stroke={SLOT.red} strokeWidth={6} strokeDasharray="12 9" strokeLinecap="round" style={{filter: glowF(SLOT.red, 0.5 + 0.5 * Math.sin((f - ol) / 5) ** 2)}} />
                {arr >= 1 && <path d={`M ${dHand[0] - 10} ${dHand[1] + 46} L ${dHand[0] + 4} ${dHand[1] + 26} L ${dHand[0] + 26} ${dHand[1] + 38}`} fill="none" stroke={SLOT.red} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
              </Svg>
            )}
            <Badge f={f} a={ol + 24} x={965} y={640} />
          </Grp>
        </Cam>
        {/* part 2: slow pair, fast shared key */}
        {f >= sl + 4 && (
          <>
            <Pic src={L('snail')} x={snx} y={405} h={190} op={fadeIn(f, sl + 4, 12)} />
            <Key k="green" x={snx - 64} y={322 + osc(f, 1.6, 2)} h={34} rot={-8} op={fadeIn(f, sl + 8, 10)} />
            <Key k="red" x={snx + 12} y={329 + osc(f, 1.6, 2, 1)} h={34} rot={6} op={fadeIn(f, sl + 10, 10)} />
            <Notes f={f} a={sl + 6} x={1170} y={405} w={700} items={[['Asymmetric · 2 keys · 512–4096 bits', 'медленно — ею только начинают связь'], ['RSA, DSA/DSS, ElGamal, elliptic curves', 'в протоколах IKE · SSL/TLS · SSH · PGP']]} />
          </>
        )}
        {f >= fs && (
          <>
            <Svg op={fadeIn(f, fs + 4, 6)}>
              {[-22, 0, 22].map((dy, i) => <line key={i} x1={rkx2 - 155 - 10 * i} y1={690 + dy} x2={rkx2 - 205 - 10 * i - 20 * Math.sin(f / 3 + i)} y2={690 + dy} stroke="#F6A04D" strokeWidth={6} strokeLinecap="round" opacity={0.8} />)}
            </Svg>
            <Pic src={L('rocket')} x={rkx2} y={690 + osc(f, 0.4, 3)} h={140} rot={osc(f, 0.3, 1.5)} op={fadeIn(f, fs, 6)} />
            <Key k="gold" x={rkx2 - 8} y={636 + osc(f, 0.4, 3)} h={36} op={fadeIn(f, fs + 4, 6)} />
            <Notes f={f} a={fs + 4} x={1170} y={690} w={700} items={[['Symmetric · 1 key · 40–256 bits', 'быстро — везёт сами данные'], ['AES  (DES, 3DES — old)', 'VPN и большие потоки данных']]} />
          </>
        )}
        <FCard f={f} a={st - 30} n={1} y={300} still dim={f1Dim} out={sl} ru={f >= au + 30 ? prog(f, au + 30, 10) : 0} />
        <FCard f={f} a={f2 + 4} n={2} y={428} dy={-30 * (1 - prog(f, f2 + 4, 12))} out={sl} res={pulse(f, au, 3, 14)} ru={f >= au + 46 ? prog(f, au + 46, 10) : 0} />
        <TC f={f} a={st - 30} out={sl} still term="Asymmetric encryption" def="The key that encrypts is different from the key that decrypts (public key algorithms)." ru="асимметричное: два разных ключа" />
        <TC f={f} a={sl} term="Symmetric vs asymmetric" def="Asymmetric is slower: it starts secure connections. Symmetric is fast: it carries the bulk data." hl={['slower', 'starts', 'fast', 'bulk data']} ru="пара ключей — начать связь; общий ключ — везти данные" />
      </>
    );
  },
  bot: (f) => {
    const ask = C('s03.ask'), nt = C('b14.note'), an = C('b14.anyone'), sh = C('s04.shrug'), rt = C('b15.right'), ol = C('b15.only'), f2 = C('b16.f2'), au = C('b16.auth'), sl = C('b17.slow'), fs = C('b17.fast');
    return B({
      pose: ps(f, [[0, 'idle'], [nt, 'explain'], [an, 'point'], [sh, 'idle'], [rt, 'explain'], [ol, 'point'], [f2, 'point'], [au, 'cheer'], [sl, 'explain'], [fs, 'point']]),
      emo: em(f, [[0, 'neutral'], [sh, 'happy'], [ol, 'neutral'], [au, 'happy'], [sl, 'neutral']]),
      gaze: gz(f, [[0, STU_EYE()], [nt, [820, 760]], [an, [1300, 650]], [sh, STU_EYE()], [rt, [820, 700]], [ol, [900, 640]], [f2, [960, 428]], [sl, [600, 405]], [fs, [620, 690]]]),
    });
  },
  stu: (f) => {
    const ask = C('s03.ask'), nt = C('b14.note'), an = C('b14.anyone'), sh = C('s04.shrug'), ol = C('b15.only'), au = C('b16.auth'), sl = C('b17.slow');
    return S({
      pose: ps(f, [[0, 'idle'], [ask, 'hand'], [nt, 'think'], [an, 'idle'], [sh, 'shrug'], [ol, 'think'], [au, 'thumb'], [sl, 'idle']]),
      emo: em(f, [[0, 'neutral'], [ask, 'think'], [an, 'surprised'], [sh, 'worried'], [ol, 'think'], [au, 'happy']]),
      gaze: gz(f, [[0, [820, 700]], [ask, BOT_EYE()], [nt, [820, 760]], [an, [1100, 620]], [sh, BOT_EYE()], [ol, [900, 640]], [au, [960, 428]], [sl, [600, 405]]]),
      jump: hop(f, sl + 20, 14, 18),
    });
  },
};

/* =================================================================== 5 PAINT: Diffie-Hellman — mixing paint while the hacker watches */
const PY = '#FFD84D', POR = '#FF9A3C', PGN = '#5CC46E', PBR = '#8A5A35', POL = '#7E7A3C';
const C5 = {sx: 522, jl: 700, jr: 1240, hx: 970, mx: 1450};
function BrownKey({x, y, s = 70, sc = 1, spin = 0, glow = 0, op = 1}: {x: number; y: number; s?: number; sc?: number; spin?: number; glow?: number; op?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  const k = s / 70;
  return (
    <svg style={{position: 'absolute', left: x - s / 2, top: y - s * 0.25, overflow: 'visible', opacity: op, transform: `scale(${sc * Math.cos(spin * Math.PI * 2)}, ${sc})`, filter: glowF('#C8935F', glow)}} width={s} height={s * 0.5}>
      <circle cx={15 * k} cy={17 * k} r={12 * k} fill={PBR} stroke={NAVY} strokeWidth={3.5} />
      <circle cx={15 * k} cy={17 * k} r={4.5 * k} fill="#FFF3E4" stroke={NAVY} strokeWidth={2.5} />
      <path d={`M ${26 * k} ${13 * k} L ${66 * k} ${13 * k} L ${66 * k} ${21 * k} L ${60 * k} ${21 * k} L ${60 * k} ${30 * k} L ${53 * k} ${30 * k} L ${53 * k} ${21 * k} L ${46 * k} ${21 * k} L ${46 * k} ${27 * k} L ${40 * k} ${27 * k} L ${40 * k} ${21 * k} L ${26 * k} ${21 * k} Z`} fill={PBR} stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
    </svg>
  );
}
function Screen({x, by, up, op = 1}: {x: number; by: number; up: number; op?: number}) {
  if (up <= 0.01 || op <= 0) return null;
  const h = 200 * clamp01(up), w = 100;
  return (
    <svg style={{position: 'absolute', left: x - w / 2, top: by - h, overflow: 'visible', opacity: op}} width={w} height={h}>
      <path d={`M 4 4 L ${w / 2} 14 L ${w - 4} 4 L ${w - 4} ${h - 4} L ${w / 2} ${h - 14} L 4 ${h - 4} Z`} fill="#F7E3F1" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
      <line x1={w / 2} y1={14} x2={w / 2} y2={h - 14} stroke={NAVY} strokeWidth={3} />
      {Array.from({length: Math.floor(h / 34)}, (_, i) => <circle key={i} cx={i % 2 ? 72 : 28} cy={30 + i * 34} r={6} fill="#E9A8CF" />)}
    </svg>
  );
}
const paint: SceneDef = {
  id: 'paint',
  tint: ['#FFF9E3', '#F8EBB8'],
  Stage: ({f}) => {
    const ea = C('b18.ears'), ye = C('b19.yellow'), se = C('b19.secret'), sw = C('b20.swap'), ag = mx(C('b20.again'), C('b20.swap') + 32), br = mx(C('b20.brown'), ag + 24), gs = C('s05.guess'), no = C('b21.no'), dh = C('b21.dh'), us = C('b21.use');
    const pos = (x0: number, x1: number, railY: number): [number, number, number] => {
      const u1 = prog(f, sw, 8), u2 = prog(f, sw + 8, 14), u3 = prog(f, sw + 22, 8);
      const x = lerp(x0, x1, u2);
      const by = u3 > 0 ? lerp(railY, 850, u3) : lerp(850, railY, u1);
      const sc = u3 > 0 ? lerp(0.6, 1, u3) : lerp(1, 0.6, u1);
      return [x, by, sc];
    };
    const [lx, lby, lsc] = pos(C5.jl, C5.jr, 400);
    const [rx, rby, rsc] = pos(C5.jr, C5.jl, 520);
    const fill = 0.33 * prog(f, ye + 10, 16) + 0.3 * prog(f, se + 16, 12) + 0.3 * prog(f, ag + 12, 12);
    const colL = colAt(f, [[0, PY], [se + 16, POR], [br, PBR]], 12);
    const colR = colAt(f, [[0, PY], [se + 16, PGN], [br, PBR]], 12);
    const up = f < sw ? prog(f, se, 10) : f < ag - 8 ? 1 - prog(f, sw, 8) : prog(f, ag - 8, 8) * (1 - prog(f, br + 4, 10));
    const botOp = f < sw ? fadeIn(f, se + 2, 8) * (1 - prog(f, sw, 6)) : f >= ag - 6 ? fadeIn(f, ag - 6, 6) * (1 - prog(f, br + 4, 10)) : 0;
    const tiltB = (a: number) => 150 * prog(f, a, 10) * (1 - prog(f, a + 26, 8));
    const bt = f < sw ? tiltB(se + 2) : tiltB(ag);
    const dripA = f < sw ? se + 10 : ag + 8;
    const canOp = f >= ye ? fadeIn(f, ye, 6) * (1 - prog(f, se, 8)) : 0;
    const canY = 420 - 80 * (1 - prog(f, ye, 10));
    const canR = -28 * prog(f, ye + 8, 8);
    const pour = prog(f, ye + 12, 12) * (1 - prog(f, ye + 34, 8));
    const hFill = 0.6 * prog(f, gs + 14, 16);
    const bino: P2 = [982, 692];
    const tgt = (i: number): P2 => {
      if (f < ye) return [960 + (i ? 1 : -1) * 260 + 160 * Math.sin(f / 16), 480 + 40 * Math.cos(f / 21)];
      if (f < se) return i ? [1120, 560] : [820, 560];
      if (f < sw) return i ? [1102, 610] : [838, 610];
      if (f < sw + 30) return i ? [lx, lby - 60 * lsc] : [rx, rby - 60 * rsc];
      return i ? [1100, 600] : [840, 600];
    };
    const beamOp = f >= ea + 10 ? 0.2 * fadeIn(f, ea + 10, 10) * (1 - prog(f, br, 10)) : 0;
    return (
      <>
        {f >= ea && <Pic src={PO('l14_1')} x={C5.sx} y={850} h={190} bottom op={fadeIn(f, ea, 10)} />}
        {f >= ea && <Pic src={K('max')} x={C5.mx} y={850} h={240} bottom op={fadeIn(f, ea, 10)} />}
        <Clip y={850}>
          {f >= ea + 4 && <Pic src={K('hacker')} x={C5.hx} y={850 + 200 * (1 - prog(f, ea + 4, 14))} h={200} bottom rot={f >= no && f < no + 40 ? 4 * Math.sin(((f - no) / 10) * Math.PI) : 0} />}
        </Clip>
        {f >= ea + 14 && <Pic src={PO('l02_10')} x={bino[0]} y={bino[1]} h={44} sc={pop(f, ea + 14)} op={1 - prog(f, br, 10)} />}
        {beamOp > 0 && (
          <Svg op={beamOp}>
            {[0, 1].map((i) => {
              const [tx, ty] = tgt(i);
              const a = Math.atan2(ty - bino[1], tx - bino[0]) + Math.PI / 2;
              const dx = Math.cos(a) * 34, dy = Math.sin(a) * 34;
              return <path key={i} d={`M ${bino[0]} ${bino[1] - 8} L ${tx + dx} ${ty + dy} L ${tx - dx} ${ty - dy} Z`} fill={COL.yellow} />;
            })}
          </Svg>
        )}
        {/* paint can and yellow streams */}
        {canOp > 0 && <Pic src={L('paint_can')} x={970} y={canY} h={110} rot={canR} op={canOp} />}
        {pour > 0 && (
          <Svg op={canOp}>
            <path d={qPath(930, 455, 790, 470, C5.jl, 712, pour)} fill="none" stroke={NAVY} strokeWidth={14} strokeLinecap="round" />
            <path d={qPath(930, 455, 790, 470, C5.jl, 712, pour)} fill="none" stroke={PY} strokeWidth={8} strokeLinecap="round" />
            <path d={qPath(1010, 455, 1150, 470, C5.jr, 712, pour)} fill="none" stroke={NAVY} strokeWidth={14} strokeLinecap="round" />
            <path d={qPath(1010, 455, 1150, 470, C5.jr, 712, pour)} fill="none" stroke={PY} strokeWidth={8} strokeLinecap="round" />
          </Svg>
        )}
        <Eye f={f} x={1070} y={400} s={40} sc={pop(f, ye + 14)} op={f >= ye + 14 ? 1 - prog(f, se, 8) : 0} />
        {/* rails */}
        {f >= sw - 4 && (
          <Svg op={fadeIn(f, sw - 4, 6) * (1 - prog(f, sw + 32, 8))}>
            {[400, 520].map((y, i) => (
              <g key={i}>
                <line x1={C5.jl - 40} y1={y + 6} x2={C5.jr + 40} y2={y + 6} stroke={NAVY} strokeWidth={12} strokeLinecap="round" />
                <line x1={C5.jl - 40} y1={y + 6} x2={C5.jr + 40} y2={y + 6} stroke={i ? '#9CD9A5' : '#FFC98A'} strokeWidth={6} strokeLinecap="round" />
              </g>
            ))}
          </Svg>
        )}
        {/* jars */}
        {f >= ea + 6 && <Jar x={lx} by={lby} h={150} fill={fill} col={colL} sc={lsc * pop(f, ea + 6)} glow={pulse(f, br + 14, 2, 14) * 0.8} />}
        {f >= ea + 6 && <Jar x={rx} by={rby} h={150} fill={fill} col={colR} sc={rsc * pop(f, ea + 6)} glow={pulse(f, br + 14, 2, 14) * 0.8} />}
        {/* secrets behind screens */}
        {botOp > 0 && (
          <>
            <Pic src={L('bottle_red')} x={C5.jl} y={606} h={90} rot={-bt} op={botOp} />
            <Pic src={L('bottle_blue')} x={C5.jr} y={606} h={90} rot={bt} op={botOp} />
            <Svg op={botOp}>
              {[0, 1, 2].map((i) => {
                const t = ((f - dripA - i * 6) / 12);
                if (t < 0 || t > 1) return null;
                return (
                  <g key={i}>
                    <circle cx={C5.jl} cy={650 + 56 * t} r={6} fill={SLOT.red} stroke={NAVY} strokeWidth={2.5} />
                    <circle cx={C5.jr} cy={650 + 56 * t} r={6} fill="#3F7FE8" stroke={NAVY} strokeWidth={2.5} />
                  </g>
                );
              })}
            </Svg>
          </>
        )}
        <Screen x={838} by={740} up={up} />
        <Screen x={1102} by={740} up={up} />
        {/* brown keys: the shared key, never sent */}
        {f >= br + 10 && (
          <>
            <BrownKey x={C5.jl} y={660} sc={pop(f, br + 10)} spin={prog(f, br + 18, 20)} glow={f >= dh ? 0.5 + 0.5 * Math.sin((f - dh) / 7) ** 2 : 0} />
            <BrownKey x={C5.jr} y={660} sc={pop(f, br + 10)} spin={prog(f, br + 18, 20)} glow={f >= dh ? 0.5 + 0.5 * Math.sin((f - dh) / 7) ** 2 : 0} />
          </>
        )}
        <BigText f={f} at={br + 20} x={970} y={570} text="=" size={80} color={PBR} out={no} />
        {/* the hacker tries to mix */}
        {f >= gs && <Jar x={1090} by={850} h={90} fill={hFill} col={POL} sc={pop(f, gs)} />}
        {f >= gs + 8 && f < gs + 40 && (
          <Svg>
            {[[POR, 0], [PGN, 8]].map(([c, d], i) => {
              const t = (f - gs - 8 - (d as number)) / 14;
              if (t < 0 || t > 1) return null;
              return <circle key={i} cx={1080 + i * 20} cy={700 + 70 * t} r={9} fill={c as string} stroke={NAVY} strokeWidth={2.5} opacity={0.75} />;
            })}
          </Svg>
        )}
        <StampX f={f} at={no + 4} x={1090} y={805} size={70} />
        <Chip f={f} a={us} x={760} y={300} en="IPsec VPN" ru="защищённый туннель" w={330} />
        <Chip f={f} a={us + 10} x={1180} y={300} en="SSH" ru="удалённый вход" w={300} />
        <TC f={f} a={dh} term="Diffie-Hellman (DH)" def="An asymmetric algorithm: two computers generate an identical shared secret key without having communicated before." hl={['identical shared secret key']} ru="общий ключ без встречи: сам ключ не пересылают" />
      </>
    );
  },
  bot: (f) => {
    const ea = C('b18.ears'), ye = C('b19.yellow'), se = C('b19.secret'), sw = C('b20.swap'), ag = mx(C('b20.again'), C('b20.swap') + 32), br = mx(C('b20.brown'), ag + 24), gs = C('s05.guess'), no = C('b21.no'), us = C('b21.use');
    return B({
      pose: ps(f, [[0, 'explain'], [ye, 'point'], [se, 'think'], [sw, 'point'], [br, 'cheer'], [gs, 'idle'], [no, 'explain'], [us, 'point']]),
      emo: em(f, [[0, 'worried'], [ye, 'neutral'], [br, 'happy'], [gs, 'think'], [no, 'happy']]),
      gaze: gz(f, [[0, [970, 700]], [ye, [970, 430]], [se, [838, 640]], [sw, [970, 460]], [br, [970, 660]], [gs, STU_EYE()], [no, [1090, 800]], [us, [970, 300]]]),
    });
  },
  stu: (f) => {
    const ea = C('b18.ears'), se = C('b19.secret'), sw = C('b20.swap'), ag = mx(C('b20.again'), C('b20.swap') + 32), br = mx(C('b20.brown'), ag + 24), gs = C('s05.guess'), no = C('b21.no');
    return S({
      pose: ps(f, [[0, 'idle'], [ea, 'panic'], [se, 'think'], [sw, 'idle'], [br, 'thumb'], [gs, 'hand'], [no, 'idle'], [no + 20, 'thumb']]),
      emo: em(f, [[0, 'worried'], [se, 'think'], [sw, 'surprised'], [br, 'happy'], [gs, 'think'], [no, 'happy']]),
      gaze: gz(f, [[0, [970, 700]], [se, [1102, 640]], [sw, [970, 460]], [br, [1240, 700]], [gs, BOT_EYE()], [no, [1090, 800]]]),
      jump: hop(f, no + 6, 14, 22),
    });
  },
};

/* =================================================================== 6 GRINDER: a hash is minced data: same in, same out; never back */
const C6 = {gx: 840, gh: 340, px: 1160, t1: [1330, 640] as P2, t2: [1330, 550] as P2};
function Pen({x, y, op = 1, rot = 0}: {x: number; y: number; op?: number; rot?: number}) {
  if (op <= 0) return null;
  return (
    <svg style={{position: 'absolute', left: x - 6, top: y - 96, overflow: 'visible', opacity: op, transform: `rotate(${rot}deg)`, transformOrigin: '6px 96px'}} width={20} height={100}>
      <path d="M 0 0 L 18 0 L 18 78 L 9 96 L 0 78 Z" fill={COL.red} stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M 0 78 L 18 78" stroke={NAVY} strokeWidth={3} />
    </svg>
  );
}
const grinder: SceneDef = {
  id: 'grinder',
  tint: ['#FFF0F3', '#F9D6DE'],
  Stage: ({f}) => {
    const tk = C('b22.task'), gr = C('b23.grind'), stk = C('b23.steak'), nv = mx(C('b23.never'), C('b23.steak') + 40), hs = C('b24.hash'), sm = mx(C('b25.same'), C('b24.hash') + 50), dg = C('b25.digit'), df = mx(C('b25.diff'), C('b25.digit') + 36), ln = mx(C('b25.len'), df + 20), gs = C('s06.guess'), no = C('b26.no');
    const g = grdPts(C6.gx, 850, C6.gh);
    const gIn = prog(f, gr + 2, 18);
    const drop = (a: number, d = 12) => prog(f, a, d, (x) => x * x);
    const fall = (a: number, y0: number) => lerp(y0, g.fun[1] + 6, drop(a));
    const sStk = drop(stk);
    const mince = prog(f, stk + 14, 26);
    const minceOp = f >= hs ? 1 - prog(f, hs, 8) : 1;
    const backA = prog(f, nv, 12);
    const tagFly = (a: number, to: P2): [number, number, number] => {
      const t = prog(f, a, 16);
      const [x, y] = arcPt(t, g.noz[0] + 10, g.noz[1], to[0], to[1], 60);
      return [x, y, lerp(0.3, 1, t)];
    };
    const [t1x, t1y, t1s] = tagFly(hs + 24, C6.t1);
    const [t2x, t2y, t2s] = tagFly(sm + 24, C6.t2);
    const [t3x, t3y, t3s] = tagFly(df, C6.t2);
    const [t4x, t4y, t4s] = tagFly(ln + 26, C6.t2);
    const t2op = f < dg ? 1 : 1 - prog(f, dg, 8);
    const t3op = f < ln ? 1 : 1 - prog(f, ln, 8);
    const eqRed = f >= df + 16;
    const back2 = prog(f, no, 14);
    const bookShake = f >= ln + 12 && f < ln + 26 ? shake(f, ln + 12, 14, 8) : 0;
    return (
      <>
        {/* intro: how to prove a file was not changed? */}
        {f >= tk && f < gr + 12 && <Doc x={860} y={560} w={150} h={190} amt="100" sc={pop(f, tk)} op={1 - prog(f, gr, 10)} />}
        <BigText f={f} at={tk + 8} x={1040} y={540 + osc(f, 1.3, 6)} text="?" size={110} color={COL.coral} out={gr} rot={osc(f, 1.1, 8)} />
        <Cam f={f} k={[[gr, {s: 1.12}], [hs, {s: 1}]]} d={30} ox={860} oy={650}>
          <Clip y={850}>
            {f >= gr && <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${bookShake}px, ${340 * (1 - gIn)}px)`}}>
              <Grinder f={f} x={C6.gx} by={850} h={C6.gh} turn={f >= no ? -1 : f >= ln ? ln + 12 : f >= dg ? dg + 26 : f >= sm ? sm + 10 : f >= hs ? hs + 10 : stk + 10} jam={f >= no ? no + 14 : nv + 10} />
            </div>}
          </Clip>
          {f >= stk + 8 && <Pic src={L('mince_plate')} x={C6.px} y={850} h={80} bottom sc={pop(f, stk + 8)} />}
          {f >= stk + 14 && minceOp > 0 && (
            <Svg op={minceOp}>
              {[0, 1, 2].map((i) => {
                const d = qPath(g.noz[0] + 4, g.noz[1] - 8 + i * 9, 1110 + i * 12, g.noz[1] - 10, 1130 + i * 18, 790, mince);
                return (
                  <g key={i}>
                    <path d={d} fill="none" stroke={NAVY} strokeWidth={11} strokeLinecap="round" />
                    <path d={d} fill="none" stroke="#E8707E" strokeWidth={6} strokeLinecap="round" />
                  </g>
                );
              })}
            </Svg>
          )}
          {f >= stk && sStk < 1 && <Pic src={L('steak')} x={g.fun[0]} y={fall(stk, 380)} h={100} sc={lerp(1, 0.4, sStk)} rot={-20 * sStk} />}
          {f >= nv && f < hs + 8 && (
            <Svg op={1 - prog(f, hs, 8)}>
              <path d={qPath(C6.px, 768, 1130, 380, 882, 508, backA)} fill="none" stroke={GR} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" />
              {backA >= 1 && <path d="M 880 532 L 878 506 L 902 498" fill="none" stroke={GR} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
            </Svg>
          )}
          {f >= nv + 14 && f < hs + 8 && <NoSign f={f} at={nv + 14} x={1078} y={500} size={80} />}
        </Cam>
        {/* files dropping into the funnel */}
        {f >= hs && drop(hs + 2) < 1 && <Doc x={g.fun[0]} y={fall(hs + 2, 360)} w={110} h={140} amt="100" sc={pop(f, hs) * lerp(1, 0.35, drop(hs + 2))} />}
        {f >= sm && drop(sm + 2) < 1 && <Doc x={g.fun[0]} y={fall(sm + 2, 360)} w={110} h={140} amt="100" sc={pop(f, sm) * lerp(1, 0.35, drop(sm + 2))} />}
        {f >= dg && drop(dg + 16) < 1 && <Doc x={g.fun[0]} y={fall(dg + 16, 360)} w={110} h={140} amt={f >= dg + 8 ? '1000' : '100'} amtCol={f >= dg + 8 ? COL.red : NAVY} sc={pop(f, dg) * lerp(1, 0.35, drop(dg + 16))} />}
        {f >= dg + 2 && f < dg + 16 && <Pen x={g.fun[0] + 40 - 30 * prog(f, dg + 2, 10)} y={350} rot={20} />}
        {f >= ln && drop(ln + 2, 10) < 1 && <Pic src={PO('l12_6')} x={g.fun[0]} y={fall(ln + 2, 360)} h={100} sc={pop(f, ln) * lerp(1, 0.4, drop(ln + 2, 10))} />}
        {/* tags */}
        {f >= hs + 24 && <HTag x={t1x} y={t1y} code="e883aa0b" sc={t1s} glow={pulse(f, gs, 2, 16)} />}
        {f >= sm + 24 && f < dg + 8 && <HTag x={t2x} y={t2y} code="e883aa0b" sc={t2s} op={t2op} />}
        {f >= df && f < ln + 8 && <HTag x={t3x} y={t3y} code="7f21c9d4" sc={t3s} op={t3op} col={COL.red} />}
        {f >= ln + 26 && <HTag x={t4x} y={t4y} code="3b9e06aa" sc={t4s} glow={pulse(f, gs, 2, 16)} />}
        {f >= sm + 42 && !eqRed && <BigText f={f} at={sm + 42} x={1495} y={595} text="=" size={70} color={COL.green} out={dg} />}
        {eqRed && <BigText f={f} at={df + 16} x={1495} y={595} text="≠" size={70} color={COL.red} />}
        <Burst f={f} at={df + 16} x={1495} y={595} r={50} color={COL.red} n={7} />
        {f >= ln + 40 && (
          <Svg op={fadeIn(f, ln + 40, 8)} style={{filter: glowF(COL.yellow, 0.5 + 0.5 * Math.sin((f - ln) / 6) ** 2)}}>
            {[490, 702].map((y, i) => (
              <g key={i}>
                <line x1={1218} y1={y} x2={1442} y2={y} stroke={NAVY} strokeWidth={5} />
                <path d={`M 1232 ${y - 10} L 1216 ${y} L 1232 ${y + 10} M 1428 ${y - 10} L 1444 ${y} L 1428 ${y + 10}`} fill="none" stroke={NAVY} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            ))}
          </Svg>
        )}
        {f >= no && (
          <Svg>
            <path d={qPath(1212, 640, 1090, 410, 884, 508, back2)} fill="none" stroke={GR} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" />
            {back2 >= 1 && <path d="M 880 532 L 878 506 L 902 498" fill="none" stroke={GR} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
          </Svg>
        )}
        <NoSign f={f} at={no + 16} x={1056} y={470} size={80} />
        <TC f={f} a={hs} out={no} term="Hash" def="A one-way function: input of any length → a fixed-length hash (message digest). Two inputs almost never give the same hash." hl={['one-way', 'any length', 'fixed-length']} ru="отпечаток данных: назад не вернуть" />
        <TC f={f} a={no} term="MD5 · SHA" def="Well-known hash functions: MD5 (128-bit) and SHA-1 are legacy; use SHA-2 or SHA-3." hl={['legacy', 'SHA-2 or SHA-3']} ru="MD5 и SHA-1 устарели — берут SHA-2 и SHA-3" />
      </>
    );
  },
  bot: (f) => {
    const tk = C('b22.task'), gr = C('b23.grind'), stk = C('b23.steak'), nv = mx(C('b23.never'), C('b23.steak') + 40), hs = C('b24.hash'), sm = mx(C('b25.same'), C('b24.hash') + 50), df = mx(C('b25.diff'), C('b25.digit') + 36), ln = mx(C('b25.len'), df + 20), gs = C('s06.guess'), no = C('b26.no');
    return B({
      pose: ps(f, [[0, 'think'], [gr, 'explain'], [stk, 'point'], [nv, 'explain'], [hs, 'point'], [sm, 'explain'], [df, 'point'], [ln, 'point'], [gs, 'idle'], [no, 'explain']]),
      emo: em(f, [[0, 'think'], [gr, 'neutral'], [nv, 'happy'], [hs, 'neutral'], [df, 'surprised'], [ln, 'neutral'], [gs, 'think'], [no, 'happy']]),
      gaze: gz(f, [[0, [860, 560]], [gr, [840, 650]], [stk, [852, 420]], [nv, [1078, 500]], [hs, [1330, 640]], [sm, [1330, 550]], [df, [1495, 595]], [ln, [852, 420]], [gs, STU_EYE()], [no, [1056, 470]]]),
    });
  },
  stu: (f) => {
    const tk = C('b22.task'), stk = C('b23.steak'), nv = mx(C('b23.never'), C('b23.steak') + 40), hs = C('b24.hash'), df = mx(C('b25.diff'), C('b25.digit') + 36), gs = C('s06.guess'), no = C('b26.no');
    return S({
      pose: ps(f, [[0, 'think'], [stk, 'idle'], [nv, 'shrug'], [hs, 'thumb'], [df, 'idle'], [gs, 'hand'], [no + 20, 'thumb']]),
      emo: em(f, [[0, 'think'], [stk, 'happy'], [nv, 'neutral'], [df, 'surprised'], [gs, 'think'], [no + 20, 'happy']]),
      gaze: gz(f, [[0, [860, 560]], [stk, [1160, 790]], [hs, [1330, 640]], [df, [1495, 595]], [gs, BOT_EYE()], [no, [1056, 470]]]),
      jump: hop(f, df + 18, 12, 22),
    });
  },
};

/* =================================================================== 7 HMAC: a hash rides on a cable; the hacker re-hashes; a secret key stops him */
const C7 = {ox: 475, og: 620, bk: 1420, bg: 1195, hx: 915, pg: 1020, cy: 470, c0: 600, cm: 915, c1: 1130, ta: [990, 385] as P2, tb: [1300, 385] as P2};
type Run = {c: number; y: number; amt: string; red: boolean; tag: 0 | 1 | 2; tagOp: number; op: number};
const hmac: SceneDef = {
  id: 'hmac',
  tint: ['#EEF2F6', '#D6DEE8'],
  Stage: ({f}) => {
    const bl = C('b27.bill'), cm0 = mx(C('b27.cmp'), C('b27.bill') + 72), mi = C('b28.mitm'), nw = mx(C('b28.new'), C('b28.mitm') + 58), ok = mx(C('b28.ok'), nw + 54), wk = C('b29.weak'), ky = C('b30.key'), hm = C('b30.hmac'), c3 = mx(C('b30.nokey'), C('b30.key') + 162);
    const og = grdPts(C7.og, 850, 110), bg = grdPts(C7.bg, 850, 110), pg = grdPts(C7.pg, 850, 60);
    // the invoice on the cable, run by run
    let R: Run = {c: C7.c0, y: 548, amt: '100', red: false, tag: 0, tagOp: 0, op: 0};
    let rideP = 0;
    if (f >= bl && f < mi + 8) {
      rideP = prog(f, bl + 40, 30);
      R = {c: lerp(C7.c0, C7.c1, rideP), y: 548, amt: '100', red: false, tag: f >= bl + 36 ? 1 : 0, tagOp: f >= cm0 + 10 ? 0 : 1, op: fadeIn(f, bl, 8) * outF(f, mi, 8)};
    } else if (f >= mi + 8 && f < ky) {
      const r1 = prog(f, mi + 10, 24), dip = prog(f, mi + 34, 8) * (1 - prog(f, nw + 24, 10)), r2 = prog(f, nw + 34, 18);
      R = {c: lerp(lerp(C7.c0, C7.cm, r1), C7.c1, r2), y: 548 + 150 * dip, amt: f >= mi + 52 ? '1000' : '100', red: f >= wk && f < wk + 40 && Math.floor((f - wk) / 6) % 2 === 0, tag: f >= mi + 48 && f < nw + 22 ? 0 : 1, tagOp: f >= ok + 10 ? 0 : 1, op: fadeIn(f, mi + 8, 8)};
      rideP = r1 + r2;
    } else if (f >= ky) {
      const back = prog(f, ky, 14);
      const r1 = prog(f, ky + 62, 24), dip = prog(f, ky + 86, 8) * (1 - prog(f, ky + 132, 10)), r2 = prog(f, ky + 142, 18);
      const cc = back < 1 ? lerp(C7.c1, C7.c0, back) : lerp(lerp(C7.c0, C7.cm, r1), C7.c1, r2);
      const gone = prog(f, c3 + 56, 14);
      R = {c: cc, y: 548 + 150 * dip + 260 * gone * gone, amt: f >= ky + 7 && f < ky + 104 ? '100' : f < ky + 7 ? '1000' : '1000', red: false, tag: f < ky + 6 ? 1 : f < ky + 58 ? 0 : f < ky + 100 ? 2 : f < ky + 130 ? 0 : 1, tagOp: f >= c3 + 10 ? 0 : 1, op: 1 - prog(f, c3 + 62, 8)};
      rideP = back + r1 + r2;
    }
    const pulleyA = rideP * 720;
    // comparisons
    const cmpBlock = (a: number, codeA: string, codeB: string, goldA: boolean, goldB: boolean, eq: boolean, out: number) => {
      if (f < a) return null;
      const tA = prog(f, a + 10, 14), tB = prog(f, a + 14, 16);
      const [ax, ay] = arcPt(tA, R.c + 120, R.y, C7.ta[0], C7.ta[1], 40);
      const [bx, by2] = arcPt(tB, bg.noz[0] + 10, bg.noz[1], C7.tb[0], C7.tb[1], 60);
      const op = outF(f, out, 8);
      return (
        <>
          {f < a + 12 && <Doc x={bg.fun[0]} y={lerp(560, bg.fun[1], prog(f, a, 10, (x) => x * x))} w={70} h={90} amt="" ghost sc={0.8} op={1 - prog(f, a + 8, 3)} />}
          <HTag x={ax} y={ay} code={codeA} w={170} h={50} gold={goldA} sc={lerp(0.76, 1, tA)} op={op} />
          {f >= a + 14 && <HTag x={bx} y={by2} code={codeB} w={170} h={50} gold={goldB} sc={lerp(0.4, 1, tB)} op={op} />}
          {f >= a + 32 && <BigText f={f} at={a + 32} x={1150} y={385} text={eq ? '=' : '≠'} size={56} color={eq ? COL.green : COL.red} out={out} />}
        </>
      );
    };
    const hookTop = C7.cy + 4;
    const curTag = R.tag === 2 ? 'gold' : R.tag === 1 ? 'plain' : 'none';
    const tagCode = f >= ky ? (f < ky + 100 ? 'a1f9c27e' : '5d0b8e13') : f >= mi + 8 ? (f < nw + 22 ? 'e883aa0b' : '7f21c9d4') : 'e883aa0b';
    const hk = f >= mi + 10 ? prog(f, mi + 12, 14) : 0;
    const keysIn = f >= ky + 14;
    const okK = prog(f, ky + 24, 12, (x) => x * x);
    const bkK = prog(f, c3, 10, (x) => x * x);
    return (
      <>
        {f >= bl && <Pic src={K('olga')} x={C7.ox} y={850} h={230} bottom op={fadeIn(f, bl, 10)} />}
        {f >= bl && <Pic src={L('bank')} x={C7.bk} y={850} h={210} bottom op={fadeIn(f, bl, 10)} />}
        {f >= bl && <Grinder f={f} x={C7.og} by={850} h={110} turn={f >= ky ? ky + 32 : bl + 16} sc={pop(f, bl + 2)} />}
        {f >= bl && <Grinder f={f} x={C7.bg} by={850} h={110} turn={f >= c3 ? c3 + 8 : f >= ok ? ok + 8 : cm0 + 8} sc={pop(f, bl + 4)} />}
        <Clip y={850}>
          {f >= mi + 10 && <Pic src={K('hacker')} x={C7.hx} y={850 + 180 * (1 - hk)} h={180} bottom rot={f >= c3 + 44 ? 6 * Math.sin(Math.min(1, (f - c3 - 44) / 20) * Math.PI) : 0} />}
        </Clip>
        {f >= mi + 30 && <Grinder f={f} x={C7.pg} by={850} h={60} turn={f >= ky ? ky + 110 : nw} sc={pop(f, mi + 30)} />}
        {/* overhead cable */}
        {f >= bl && (
          <Svg op={fadeIn(f, bl, 10)}>
            <line x1={560} y1={C7.cy} x2={1290} y2={C7.cy} stroke={NAVY} strokeWidth={7} strokeLinecap="round" />
            <line x1={560} y1={C7.cy} x2={1290} y2={C7.cy} stroke="#B8C2D6" strokeWidth={3} strokeLinecap="round" />
            {[560, 1290].map((x, i) => (
              <g key={i} transform={`rotate(${pulleyA} ${x} ${C7.cy})`}>
                <circle cx={x} cy={C7.cy} r={16} fill="#DDE3EE" stroke={NAVY} strokeWidth={4} />
                <line x1={x - 10} y1={C7.cy} x2={x + 10} y2={C7.cy} stroke={NAVY} strokeWidth={3} />
                <line x1={x} y1={C7.cy - 10} x2={x} y2={C7.cy + 10} stroke={NAVY} strokeWidth={3} />
              </g>
            ))}
          </Svg>
        )}
        {R.op > 0 && (
          <>
            <Svg op={R.op}>
              <line x1={R.c} y1={hookTop} x2={R.c} y2={R.y - 58} stroke={NAVY} strokeWidth={3} />
              <path d={`M ${R.c} ${hookTop - 6} a 7 7 0 1 1 -7 7`} fill="none" stroke={NAVY} strokeWidth={4} />
            </Svg>
            <Doc x={R.c} y={R.y} w={90} h={115} amt={R.amt} amtCol={f >= wk && f < wk + 40 && f < ky ? (R.red ? COL.red : NAVY) : (f >= mi + 52 && f < ky + 7) || f >= ky + 104 ? COL.red : NAVY} op={R.op} rot={osc(f, 2, 2)} />
            {curTag !== 'none' && R.tagOp > 0 && <HTag x={R.c + 120} y={R.y} code={tagCode} w={130} h={40} gold={curTag === 'gold'} op={R.op} />}
          </>
        )}
        {/* ghost copy into Olga's grinder and the tag coming out */}
        {f >= bl + 4 && f < bl + 18 && <Doc x={og.fun[0]} y={lerp(600, og.fun[1], prog(f, bl + 4, 12, (x) => x * x))} w={70} h={90} amt="" ghost sc={0.8} op={1 - prog(f, bl + 14, 3)} />}
        {f >= bl + 24 && f < bl + 36 && <HTag x={lerp(og.noz[0] + 30, C7.c0 + 120, prog(f, bl + 24, 12))} y={lerp(og.noz[1], 548, prog(f, bl + 24, 12))} code="e883aa0b" w={130} h={40} sc={lerp(0.4, 1, prog(f, bl + 24, 12))} />}
        {/* the hacker: pen, torn tag, fresh tag */}
        {f >= mi + 42 && f < mi + 56 && <Pen x={C7.cm + 20 - 30 * prog(f, mi + 42, 12)} y={640} rot={18} />}
        {f >= mi + 48 && f < mi + 68 && <HTag x={C7.cm + 120} y={698 + 120 * prog(f, mi + 48, 20, (x) => x * x)} code="e883aa0b" w={130} h={40} rot={40 * prog(f, mi + 48, 20)} op={1 - prog(f, mi + 60, 8)} />}
        {f >= nw && f < nw + 12 && <Doc x={pg.fun[0]} y={lerp(700, pg.fun[1], prog(f, nw, 10, (x) => x * x))} w={50} h={64} amt="" ghost op={1 - prog(f, nw + 9, 3)} />}
        {f >= nw + 12 && f < nw + 22 && <HTag x={lerp(pg.noz[0] + 20, C7.cm + 120, prog(f, nw + 12, 10))} y={lerp(pg.noz[1], 698, prog(f, nw + 12, 10))} code="7f21c9d4" w={130} h={40} sc={lerp(0.4, 1, prog(f, nw + 12, 10))} />}
        {/* run 3: the secret key goes into the grinder too */}
        {keysIn && f < ky + 36 && <Key k="gold" x={lerp(745, og.fun[0], okK)} y={lerp(740, og.fun[1], okK)} h={36} sc={pop(f, ky + 14) * lerp(1, 0.4, okK)} />}
        {f >= ky + 36 && <Key k="gold" x={745} y={740} h={36} sc={pop(f, ky + 36)} />}
        {keysIn && f < c3 + 12 && <Key k="gold" x={lerp(1195, bg.fun[0], bkK)} y={lerp(700, bg.fun[1], bkK)} h={36} sc={pop(f, ky + 14) * lerp(1, 0.4, bkK)} />}
        {f >= c3 + 12 && <Key k="gold" x={1195} y={700} h={36} sc={pop(f, c3 + 12)} />}
        <Burst f={f} at={ky + 14} x={745} y={740} r={40} color={COL.yellow} n={6} />
        <Burst f={f} at={ky + 14} x={1195} y={700} r={40} color={COL.yellow} n={6} />
        {f >= ky + 24 && f < ky + 38 && <Doc x={og.fun[0]} y={lerp(600, og.fun[1], prog(f, ky + 24, 12, (x) => x * x))} w={70} h={90} amt="" ghost sc={0.8} op={1 - prog(f, ky + 34, 3)} />}
        {f >= ky + 46 && f < ky + 58 && <HTag x={lerp(og.noz[0] + 30, C7.c0 + 120, prog(f, ky + 46, 12))} y={lerp(og.noz[1], 548, prog(f, ky + 46, 12))} code="a1f9c27e" w={130} h={40} gold sc={lerp(0.4, 1, prog(f, ky + 46, 12))} />}
        {f >= ky + 94 && f < ky + 108 && <Pen x={C7.cm + 20 - 30 * prog(f, ky + 94, 12)} y={640} rot={18} />}
        {f >= ky + 100 && f < ky + 120 && <HTag x={C7.cm + 120} y={698 + 120 * prog(f, ky + 100, 20, (x) => x * x)} code="a1f9c27e" w={130} h={40} gold rot={40 * prog(f, ky + 100, 20)} op={1 - prog(f, ky + 112, 8)} />}
        {f >= ky + 110 && f < ky + 122 && <Doc x={pg.fun[0]} y={lerp(700, pg.fun[1], prog(f, ky + 110, 10, (x) => x * x))} w={50} h={64} amt="" ghost op={1 - prog(f, ky + 119, 3)} />}
        {f >= ky + 120 && f < ky + 130 && <HTag x={lerp(pg.noz[0] + 20, C7.cm + 120, prog(f, ky + 120, 10))} y={lerp(pg.noz[1], 698, prog(f, ky + 120, 10))} code="5d0b8e13" w={130} h={40} sc={lerp(0.4, 1, prog(f, ky + 120, 10))} />}
        {f >= ky && f < ky + 14 && <Svg>{[0, 1, 2].map((i) => <path key={i} d={`M ${1080 - i * 140} ${520 + i * 30} q -40 -20 -80 0`} fill="none" stroke={GR} strokeWidth={5} strokeLinecap="round" opacity={1 - (f - ky) / 14} />)}</Svg>}
        {/* comparisons at the bank */}
        {f < mi + 8 && cmpBlock(cm0, 'e883aa0b', 'e883aa0b', false, false, true, mi)}
        {f >= mi + 8 && f < ky && cmpBlock(ok, '7f21c9d4', '7f21c9d4', false, false, true, ky)}
        {f >= wk && f < ky && <Svg><rect x={1112} y={350} width={76} height={70} rx={14} fill="none" stroke={COL.red} strokeWidth={5} opacity={fadeIn(f, wk, 6)} /></Svg>}
        {f >= ky && cmpBlock(c3, '5d0b8e13', 'c03e7a91', false, true, false, 1e9)}
        <Burst f={f} at={c3 + 32} x={1150} y={385} r={48} color={COL.red} n={7} />
        <StampX f={f} at={c3 + 48} x={C7.c1} y={548 + 260 * prog(f, c3 + 56, 14) ** 2} size={80} out={c3 + 66} />
        <TC f={f} a={wk} out={hm} term="Hashing: the limit" def="Detects accidental changes, not deliberate ones: an attacker in the middle can recompute the hash." hl={['accidental', 'recompute the hash']} ru="простой отпечаток хакер пересчитает сам" />
        <TC f={f} a={hm} term="HMAC" def="A hash with an additional secret key: integrity + origin authentication. Used in SSL, IPsec, SSH." hl={['additional secret key', 'integrity + origin authentication']} ru="отпечаток с секретным ключом: целый и от своего" />
      </>
    );
  },
  bot: (f) => {
    const bl = C('b27.bill'), cm0 = mx(C('b27.cmp'), C('b27.bill') + 72), mi = C('b28.mitm'), nw = mx(C('b28.new'), C('b28.mitm') + 58), ok = mx(C('b28.ok'), nw + 54), wk = C('b29.weak'), ky = C('b30.key'), hm = C('b30.hmac'), c3 = mx(C('b30.nokey'), C('b30.key') + 162);
    return B({
      pose: ps(f, [[0, 'explain'], [cm0, 'point'], [mi, 'point'], [ok, 'think'], [wk, 'explain'], [ky, 'point'], [hm, 'explain'], [c3 + 40, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [mi, 'worried'], [wk, 'neutral'], [ky, 'happy'], [hm, 'neutral'], [c3 + 40, 'happy']]),
      gaze: gz(f, [[0, [475, 700]], [bl + 30, [800, 548]], [cm0, [1150, 385]], [mi, [915, 650]], [ok, [1150, 385]], [wk, [1130, 548]], [ky, [745, 740]], [ky + 60, [915, 600]], [c3, [1150, 385]]]),
    });
  },
  stu: (f) => {
    const cm0 = mx(C('b27.cmp'), C('b27.bill') + 72), nw = mx(C('b28.new'), C('b28.mitm') + 58), ok = mx(C('b28.ok'), nw + 54), wk = C('b29.weak'), ky = C('b30.key'), c3 = mx(C('b30.nokey'), C('b30.key') + 162);
    return S({
      pose: ps(f, [[0, 'idle'], [cm0 + 30, 'thumb'], [ok, 'panic'], [wk, 'think'], [ky, 'idle'], [c3 + 40, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [cm0 + 30, 'happy'], [ok, 'surprised'], [wk, 'think'], [ky, 'neutral'], [c3 + 40, 'happy']]),
      gaze: gz(f, [[0, [800, 548]], [cm0, [1150, 385]], [ok, [915, 650]], [wk, BOT_EYE()], [ky, [800, 548]], [c3, [1150, 385]]]),
      jump: hop(f, ok + 34, 12, 24),
    });
  },
};

/* =================================================================== 8 SALT: the stolen table of password hashes, the dictionary and the lottery machine */
const C8 = {tx: 860, ty: 470, tw: 480, hx: 1430, dx: 1240};
const T8 = {x0: 620, y0: 345, hd: 56, rh: 64, cols: [620, 770, 880, 1100]};
const rowY = (i: number) => T8.y0 + T8.hd + T8.rh * i + T8.rh / 2;
const WORDS = ['123456', 'qwerty', 'ponchik1'];
const ODO = 'abcdefghijklmnopqrstuvwxyz';
function PassTable({f, a, flash = [0, 0, 0], green = 0, hashes, salts, saltIn = [-1, -1, -1], op = 1, sc = 1, ox = C8.tx, oy = C8.ty, red = 0}: {f: number; a: number; flash?: number[]; green?: number; hashes: string[]; salts: string[]; saltIn?: number[]; op?: number; sc?: number; ox?: number; oy?: number; red?: number}) {
  if (op <= 0 || sc <= 0.001 || f < a) return null;
  const names = ['Anna', 'Boris', 'Vera'];
  const p = pop(f, a, 180, 13);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: op, transform: `scale(${sc * p})`, transformOrigin: `${ox}px ${oy}px`}}>
      <Svg>
        <rect x={T8.x0} y={T8.y0} width={480} height={T8.hd + 3 * T8.rh} rx={16} fill="#fff" stroke={red > 0 ? COL.red : NAVY} strokeWidth={red > 0 ? 6 : 4} />
        <rect x={T8.x0 + 2} y={T8.y0 + 2} width={476} height={T8.hd - 2} rx={14} fill="#E3E9F6" />
        {[0, 1, 2].map((i) => {
          const c = flash[i] > 0 ? (green && i === 0 ? '#BDEBC5' : '#FFC2C2') : null;
          return c ? <rect key={i} x={T8.x0 + 4} y={T8.y0 + T8.hd + T8.rh * i + 3} width={472} height={T8.rh - 6} rx={8} fill={c} opacity={flash[i]} /> : null;
        })}
        {[1, 2].map((i) => <line key={i} x1={T8.cols[i]} y1={T8.y0} x2={T8.cols[i]} y2={T8.y0 + T8.hd + 3 * T8.rh} stroke="#C9D1E0" strokeWidth={3} />)}
        {[0, 1, 2].map((i) => <line key={'h' + i} x1={T8.x0} y1={T8.y0 + T8.hd + T8.rh * i} x2={T8.x0 + 480} y2={T8.y0 + T8.hd + T8.rh * i} stroke="#C9D1E0" strokeWidth={3} />)}
      </Svg>
      {['user', 'salt', 'hash'].map((t, i) => <div key={t} style={{position: 'absolute', left: T8.cols[i], width: T8.cols[i + 1] - T8.cols[i], top: T8.y0 + 10, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 27, color: NAVY}}>{t}</div>)}
      {names.map((n, i) => {
        const v = prog(f, a + 6 + i * 6, 6);
        if (v <= 0) return null;
        return <div key={n} style={{position: 'absolute', left: T8.cols[0], width: 150, top: rowY(i) - 17, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 27, color: NAVY, opacity: v}}>{n}</div>;
      })}
      {hashes.map((h, i) => {
        const v = prog(f, a + 20 + i * 6, 6);
        if (v <= 0) return null;
        return <div key={i} style={{position: 'absolute', left: T8.cols[2], width: 220, top: rowY(i) - 16, textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 26, color: NAVY, opacity: v}}>{h}</div>;
      })}
      {salts.map((s, i) => (saltIn[i] >= 0 && f >= saltIn[i] ? <div key={i} style={{position: 'absolute', left: T8.cols[1], width: 110, top: rowY(i) - 16, textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 26, color: '#7B4FD9'}}>{s}</div> : null))}
    </div>
  );
}
const BALLC = [COL.coral, COL.teal, COL.purple];
const salt: SceneDef = {
  id: 'salt',
  tint: ['#FBF4E8', '#F1E2C5'],
  Stage: ({f}) => {
    const db = C('b31.db'), lg = C('b31.login'), stl = C('b32.steal'), dc = C('b32.dict'), bf = mx(C('b32.brute'), C('b32.dict') + 124), sa = C('b33.salt'), df = mx(C('b33.diff'), C('b33.salt') + 70), dd = mx(C('b33.dead'), df + 30);
    const tableRed = f >= stl + 6 && f < stl + 30 ? (Math.floor((f - stl - 6) / 6) % 2 === 0 ? 1 : 0) : 0;
    const salted = f >= df + 10;
    const hashes = salted ? ['51c0d2e7', 'c8e2b6f0', 'a94f3b10'] : ['e883aa0b', '7f21c9d4', 'e883aa0b'];
    const flash1 = f >= lg + 40 && f < lg + 70 ? 1 - prog(f, lg + 62, 8) : 0;
    const found = f >= dc + 116 && f < bf ? 0.5 + 0.5 * Math.sin((f - dc) / 5) ** 2 : 0;
    const flash = [Math.max(flash1, found), 0, found];
    const bandOp = f >= db + 40 ? fadeIn(f, db + 40, 8) : 0;
    const bandBreak = prog(f, df + 12, 18);
    const fieldMove = prog(f, lg + 20, 14);
    const g8 = grdPts(1045, 745, 80);
    const pocket = grdPts(1418, 790, 56);
    const tagT = prog(f, lg + 30, 12);
    // word cards
    const card = (i: number) => {
      const a = dc + 6 + i * 36;
      if (f < a || f >= a + 34) return null;
      const up = prog(f, a, 8);
      const t = prog(f, a + 16, 14);
      const [x, y] = arcPt(t, C8.dx, lerp(700, 662, up), pocket.fun[0], pocket.fun[1], 60);
      return <div key={i} style={{position: 'absolute', left: x - 60, top: y - 20, width: 120, height: 40, transform: `scale(${lerp(1, 0.3, t)}) rotateX(${(1 - up) * 80}deg)`, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 10, boxSizing: 'border-box', fontFamily: MONO, fontWeight: 800, fontSize: 24, color: i === 2 ? COL.red : NAVY, textAlign: 'center', lineHeight: '34px'}}>{WORDS[i]}</div>;
    };
    const mt = prog(f, dc + 100, 16);
    const [mtx, mty] = f < bf ? arcPt(mt, pocket.noz[0], pocket.noz[1], 1215, 497, 80) : arcPt(prog(f, bf, 14), 1215, 497, 1440, 584, 50);
    const odoOp = f >= bf ? fadeIn(f, bf, 8) * (1 - prog(f, sa, 10)) : 0;
    const odoN = f >= bf ? Math.floor(Math.pow(Math.max(0, f - bf), 1.6)) : 0;
    const odo = [3, 2, 1, 0].map((k) => ODO[Math.floor(odoN / Math.pow(26, k)) % 26]).join('');
    const hourR = 180 * prog(f, bf + 4, 10);
    const lotIn = prog(f, sa, 16);
    const ball = (i: number): React.ReactNode => {
      const a = sa + 20 + i * 10;
      if (f < a || f >= df + 10) return null;
      const t = prog(f, a, 16);
      const [x, y] = arcPt(t, 548, 820, 825, rowY(i), 140);
      if (t >= 1) return null;
      return (
        <svg key={i} style={{position: 'absolute', left: x - 22, top: y - 22, overflow: 'visible'}} width={44} height={44}>
          <circle cx={22} cy={22} r={20} fill={BALLC[i]} stroke={NAVY} strokeWidth={3.5} />
          <circle cx={15} cy={14} r={5} fill="#fff" opacity={0.6} />
        </svg>
      );
    };
    const saltIn = [sa + 36, sa + 46, sa + 56];
    const yawn = f >= bf + 20 && f < bf + 80 ? -6 * Math.sin(((f - bf - 20) / 60) * Math.PI) : 0;
    return (
      <>
        <Clip y={850}>
          {f >= db && <Pic src={PO('l13_3')} x={490} y={850 + 140 * (1 - prog(f, db, 14))} h={140} bottom op={1 - prog(f, sa, 10)} />}
          {f >= sa && <Pic src={L('lottery')} x={548} y={850 + 220 * (1 - lotIn)} h={220} bottom rot={f >= sa + 16 && f < df ? osc(f, 0.3, 2) : 0} />}
          {f >= stl && <Pic src={K('hacker')} x={C8.hx} y={850 + 220 * (1 - prog(f, stl, 14)) + (f >= dd ? 8 * prog(f, dd + 6, 10) : 0)} h={220} bottom rot={yawn} />}
        </Clip>
        <PassTable f={f} a={db + 4} hashes={hashes} salts={['x7', 'Qp', '9k']} saltIn={saltIn} flash={flash} green={flash1 > 0 ? 1 : 0} red={tableRed} />
        {/* the equality band between Anna and Vera */}
        {bandOp > 0 && (
          <Svg op={bandOp * (1 - bandBreak)}>
            <path d={`M 1104 ${rowY(0)} L 1120 ${rowY(0) + 60 * bandBreak} L 1120 ${(rowY(0) + rowY(2)) / 2 - 8 + 80 * bandBreak}`} fill="none" stroke={found > 0 ? COL.red : COL.yellow} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M 1104 ${rowY(2)} L 1120 ${rowY(2) + 60 * bandBreak} L 1120 ${(rowY(0) + rowY(2)) / 2 + 8 + 80 * bandBreak}`} fill="none" stroke={found > 0 ? COL.red : COL.yellow} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        )}
        {/* login: the typed password is hashed and compared */}
        {f >= lg && f < stl + 10 && (
          <div style={{position: 'absolute', left: lerp(820, g8.fun[0], fieldMove) - 130, top: lerp(700, g8.fun[1] - 8, fieldMove) - 28, width: 260, height: 56, transform: `scale(${pop(f, lg) * lerp(1, 0.2, fieldMove)})`, opacity: 1 - prog(f, lg + 32, 3), background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', fontFamily: MONO, fontWeight: 800, fontSize: 30, color: NAVY, textAlign: 'center', lineHeight: '46px'}}>{'••••••••'.slice(0, Math.ceil(8 * prog(f, lg + 2, 14, (x) => x)))}</div>
        )}
        {f >= lg && <Grinder f={f} x={1045} by={745} h={80} turn={lg + 30} sc={pop(f, lg + 4)} op={1 - prog(f, stl, 10)} />}
        {f >= lg + 30 && tagT < 1 && <HTag x={lerp(g8.noz[0], 990, tagT)} y={lerp(g8.noz[1], rowY(0), tagT)} code="e883aa0b" w={150} h={44} sc={lerp(0.4, 0.9, tagT)} />}
        {f >= lg + 44 && f < lg + 70 && <Check f={f} at={lg + 44} x={1070} y={rowY(0)} size={40} />}
        {/* the hacker steals a copy */}
        {f >= stl + 4 && f < stl + 24 && <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${560 * prog(f, stl + 6, 16)}px, ${270 * prog(f, stl + 6, 16)}px)`}}><PassTable f={f} a={stl + 4} hashes={['e883aa0b', '7f21c9d4', 'e883aa0b']} salts={[]} sc={lerp(1, 0.25, prog(f, stl + 6, 16))} op={0.7 * (1 - prog(f, stl + 20, 4))} /></div>}
        {f >= stl + 20 && f < dc + 10 && (
          <div style={{position: 'absolute', left: 1360, top: 712, width: 120, height: 62, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 8, boxSizing: 'border-box', transform: `scale(${pop(f, stl + 20)})`, opacity: outF(f, dc, 8)}}>
            {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 10, top: 10 + i * 15, width: 98, height: 6, borderRadius: 3, background: i === 1 ? '#C9D1E0' : '#FFB3B3'}} />)}
          </div>
        )}
        {f >= dc && <Grinder f={f} x={1418} by={790} h={56} turn={dc + 22 + 36 * Math.min(2, Math.floor((f - dc) / 36))} sc={pop(f, dc)} op={1 - prog(f, bf, 10)} />}
        {/* dictionary attack */}
        {f >= dc && <Pic src={L('dictionary')} x={C8.dx} y={850} h={140} bottom sc={pop(f, dc)} />}
        {[0, 1, 2].map(card)}
        {f >= dc + 100 && <HTag x={mtx} y={mty} code="e883aa0b" w={140} h={44} sc={lerp(0.4, 1, mt)} dim={f >= dd} glow={found * 0.8} />}
        {/* brute force */}
        {odoOp > 0 && (
          <div style={{position: 'absolute', left: 1130, top: 435, width: 300, height: 70, opacity: odoOp, transform: `scale(${pop(f, bf)})`, background: '#2E3650', border: `4px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10}}>
            {odo.split('').map((ch, i) => <div key={i} style={{width: 52, height: 50, background: '#fff', borderRadius: 8, fontFamily: MONO, fontWeight: 800, fontSize: 36, color: NAVY, textAlign: 'center', lineHeight: '50px', transform: `translateY(${i === 3 ? osc(f, 0.1, 3) : 0}px)`}}>{ch}</div>)}
          </div>
        )}
        {odoOp > 0 && <Pic src={L('hourglass')} x={1500} y={470} h={110} rot={hourR} op={odoOp} sc={pop(f, bf + 2)} />}
        {/* salt from the lottery machine */}
        {[0, 1, 2].map(ball)}
        {f >= df && f < df + 30 && <Svg>{[0, 1, 2].map((i) => <circle key={i} cx={lerp(640, 1080, prog(f, df + i * 4, 12))} cy={rowY(i)} r={10} fill="none" stroke={COL.purple} strokeWidth={4} opacity={1 - prog(f, df + i * 4 + 10, 4)} />)}</Svg>}
        <StampX f={f} at={dd} x={C8.dx} y={780} size={90} />
        <TC f={f} a={dc} out={sa} term="Dictionary attack · Brute-force attack" def="Dictionary: hashes of common passwords are compared with the stolen ones. Brute-force: every combination, very slow." hl={['common passwords', 'every combination']} ru="по словарю популярных паролей / перебор всего подряд" />
        <TC f={f} a={sa} term="Salt" def="A random value added to each password before hashing: identical passwords → different hashes. Best made by a CSPRNG." hl={['random', 'different hashes', 'CSPRNG']} ru="случайная добавка; её даёт надёжный генератор случайных чисел" />
      </>
    );
  },
  bot: (f) => {
    const db = C('b31.db'), lg = C('b31.login'), stl = C('b32.steal'), dc = C('b32.dict'), bf = mx(C('b32.brute'), C('b32.dict') + 124), sa = C('b33.salt'), df = mx(C('b33.diff'), C('b33.salt') + 70), dd = mx(C('b33.dead'), df + 30);
    return B({
      pose: ps(f, [[0, 'explain'], [lg, 'point'], [stl, 'explain'], [dc, 'point'], [bf, 'think'], [sa, 'point'], [df, 'explain'], [dd, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [stl, 'worried'], [bf, 'think'], [sa, 'neutral'], [dd, 'proud']]),
      gaze: gz(f, [[0, [860, 470]], [lg, [840, 700]], [stl, [1430, 700]], [dc, [1240, 700]], [bf, [1280, 470]], [sa, [548, 700]], [df, [860, 470]], [dd, [1240, 760]]]),
    });
  },
  stu: (f) => {
    const lg = C('b31.login'), stl = C('b32.steal'), dc = C('b32.dict'), bf = mx(C('b32.brute'), C('b32.dict') + 124), df = mx(C('b33.diff'), C('b33.salt') + 70), dd = mx(C('b33.dead'), df + 30);
    return S({
      pose: ps(f, [[0, 'idle'], [lg, 'think'], [stl, 'panic'], [dc, 'idle'], [bf, 'shrug'], [df, 'idle'], [dd, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [lg, 'think'], [stl, 'worried'], [dc, 'surprised'], [bf, 'neutral'], [dd, 'happy']]),
      gaze: gz(f, [[0, [860, 470]], [stl, [1430, 700]], [dc, [1240, 680]], [bf, [1280, 470]], [df, [860, 470]], [dd, [1240, 760]]]),
      jump: hop(f, dd + 6, 14, 24),
    });
  },
};

/* =================================================================== 9 SEAL: the digital wax seal = the hash locked with the private key */
const SealX: React.FC<{x: number; y: number; h: number; sc?: number; op?: number; rot?: number; kk?: boolean; fake?: boolean; glow?: number}> = ({x, y, h, sc = 1, op = 1, rot = 0, kk = false, fake = false, glow = 0}) => {
  if (op <= 0 || sc <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: op}}>
      <Pic src={L('wax_seal')} x={x} y={y} h={h} sc={sc} rot={rot} style={{filter: fake ? 'hue-rotate(-25deg) saturate(0.6) brightness(0.75)' : glowF(SLOT.red, glow)}} />
      {kk && sc > 0.3 && <Key k="red" x={x} y={y + 2} h={h * 0.28} sc={sc} rot={rot} />}
      {fake && sc > 0.3 && <Svg><path d={`M ${x - h * 0.22} ${y - h * 0.1} q ${h * 0.1} ${-h * 0.2} ${h * 0.2} 0 t ${h * 0.22} 0`} fill="none" stroke={NAVY} strokeWidth={4} strokeLinecap="round" /></Svg>}
    </div>
  );
};
const seal: SceneDef = {
  id: 'seal',
  tint: ['#FCF1EE', '#F3D9D0'],
  Stage: ({f}) => {
    const fk = C('b34.fake'), sg = C('b34.sig'), hd = C('b35.hashd'), lp = mx(C('b35.lockp'), C('b35.hashd') + 46), at2 = mx(C('b35.att'), lp + 30), op = C('b36.open'), cm = mx(C('b36.cmp'), C('b36.open') + 44), ma = C('b37.match'), ig = C('b37.integ'), nr = C('b38.nonrep'), hk = C('b38.hack'), nk = mx(C('b38.nokey'), C('b38.hack') + 40);
    const g9 = grdPts(930, 850, 150), g9o = grdPts(1210, 850, 120);
    // invoice A: centre and scale through the three parts
    const mA1 = prog(f, hd, 14), mA2 = prog(f, op, 16);
    const ax = lerp(lerp(760, 690, mA1), 1000, mA2), ay = lerp(lerp(560, 500, mA1), 560, mA2), as = lerp(1, 0.8, mA1);
    const intoFolder = prog(f, hk + 4, 14);
    const sealPos: P2 = [ax + 55 * as, ay + 80 * as];
    const stampY = f < sg ? 330 : f < sg + 10 ? lerp(330, sealPos[1] - 70, prog(f, sg, 10, (x) => x * x)) : lerp(sealPos[1] - 70, 300, prog(f, sg + 14, 12));
    // part 2: tag -> locked -> seal
    const tagIn = prog(f, hd + 34, 16);
    const [tgx, tgy] = arcPt(tagIn, g9.noz[0] + 20, g9.noz[1], 1110, 640, 50);
    const dHand: P2 = [565, 730];
    const kFly = prog(f, lp, 16);
    const tagKH: P2 = [1048, 640];
    const [kx, ky] = arcPt(kFly, dHand[0], dHand[1], tagKH[0], tagKH[1], 90);
    const kr = -90 * prog(f, lp + 16, 6);
    const fold = prog(f, lp + 24, 10);
    const sFly = prog(f, at2, 14);
    const [sx, sy] = arcPt(sFly, 1110, 640, sealPos[0], sealPos[1], 80);
    // part 3: Olga opens the seal
    const gKey: P2 = [1362, 724];
    const oKF = prog(f, op + 18, 16);
    const [okx, oky] = arcPt(oKF, gKey[0], gKey[1], sealPos[0] + 22, sealPos[1], 60);
    const lock2 = prog(f, op + 36, 10);
    const t1 = prog(f, op + 40, 16);
    const [t1x, t1y] = arcPt(t1, sealPos[0], sealPos[1], 780, 300, 40);
    const t2 = prog(f, cm + 22, 16);
    const [t2x, t2y] = arcPt(t2, g9o.noz[0] + 10, g9o.noz[1], 1140, 300, 60);
    const tagsOut = ma + 18;
    // fake
    const fkIn = prog(f, hk + 16, 16);
    const [fx, fy] = arcPt(fkIn, 1150, 700, 1000, 560, 60);
    const fkSeal: P2 = [fx + 44, fy + 64];
    const ok2 = prog(f, nk, 14);
    const [o2x, o2y] = arcPt(ok2, gKey[0], gKey[1], fkSeal[0] + 22, fkSeal[1], 60);
    const bump = f >= nk + 14 && f < nk + 34 ? shake(f, nk + 14, 20, 8) : 0;
    const p1 = f < hd ? 1 : 1 - prog(f, hd, 10);
    const dirOp = f >= hd ? fadeIn(f, hd, 10) * outF(f, op, 8) : 0;
    const olgaOp = f >= op ? fadeIn(f, op, 10) : 0;
    const dirSmall = f >= nr ? fadeIn(f, nr, 8) * outF(f, hk, 8) : 0;
    return (
      <>
        {/* part 1: two identical invoices */}
        {f >= fk && f < hd + 12 && <Doc x={1160} y={560 - 60 * (1 - prog(f, fk + 4, 10))} w={200} h={250} amt="50 000" op={fadeIn(f, fk + 4, 8) * p1} />}
        <BigText f={f} at={fk + 12} x={960} y={560 + osc(f, 1.3, 6)} text="?" size={110} color={COL.coral} out={sg} rot={osc(f, 1.1, 8)} />
        {f >= fk && intoFolder < 1 && <Doc x={lerp(ax, 1452, intoFolder)} y={f < fk + 14 ? 560 - 60 * (1 - prog(f, fk, 10)) : lerp(ay, 720, intoFolder)} w={200} h={250} amt="50 000" sc={as * lerp(1, 0.2, intoFolder)} op={fadeIn(f, fk, 8)} glow={f >= at2 + 14 && f < op ? 0.6 : 0} />}
        {f >= sg - 6 && f < sg + 26 && <Pic src={L('seal_stamp')} x={sealPos[0]} y={stampY} h={170} op={fadeIn(f, sg - 6, 6) * (1 - prog(f, sg + 20, 6))} />}
        {f >= sg + 10 && f < hd + 8 && <SealX x={sealPos[0]} y={sealPos[1]} h={70} sc={pop(f, sg + 10, 240, 12)} op={1 - prog(f, hd, 8)} />}
        {/* part 2: the director signs */}
        {dirOp > 0 && <Pic src={K('director')} x={470} y={850} h={250} bottom op={dirOp} />}
        <Clip y={850}>
          {f >= hd + 4 && f < op + 10 && <Grinder f={f} x={930} by={850 + 150 * (1 - prog(f, hd + 4, 14))} h={150} turn={hd + 26} op={outF(f, op, 8)} />}
        </Clip>
        {f >= hd + 14 && f < hd + 30 && <Doc x={g9.fun[0]} y={lerp(560, g9.fun[1], prog(f, hd + 14, 14, (x) => x * x))} w={90} h={115} amt="" ghost op={1 - prog(f, hd + 26, 4)} />}
        {f >= hd + 34 && fold < 1 && <HTag x={tgx} y={tgy} code="1c34d56f" w={170} h={48} sc={lerp(0.4, 1, tagIn) * (1 - fold)} />}
        {f >= lp + 12 && fold < 1 && <Svg><circle cx={tagKH[0]} cy={tagKH[1]} r={9} fill={SLOT.grey} stroke={NAVY} strokeWidth={3} /></Svg>}
        {f >= hd && f < lp && <Key k="red" x={dHand[0]} y={dHand[1]} h={44} tip tag="director" op={dirOp} />}
        {f >= lp && f < lp + 26 && <Key k="red" x={kx} y={ky} h={36} tip rot={kr} />}
        {f >= lp + 26 && f < op && <Key k="red" x={dHand[0]} y={dHand[1]} h={44} tip tag="director" sc={pop(f, lp + 26)} op={dirOp} />}
        {f >= lp + 24 && f < at2 + 14 && <SealX x={sx} y={sy} h={70} kk sc={fold} />}
        {f >= at2 + 14 && f < op + 36 && <SealX x={sealPos[0]} y={sealPos[1]} h={70} kk sc={1 + 0.15 * pulse(f, at2 + 14, 1, 8)} glow={f >= at2 + 14 ? 0.5 : 0} />}
        <Burst f={f} at={at2 + 14} x={sealPos[0]} y={sealPos[1]} r={50} color={SLOT.red} n={7} />
        {/* part 3: Olga checks */}
        {olgaOp > 0 && <Pic src={K('olga')} x={1430} y={850} h={250} bottom op={olgaOp} />}
        {f >= op + 10 && f < hk + 4 && <Key k="green" x={f < op + 18 ? gKey[0] : okx} y={f < op + 18 ? gKey[1] : oky} h={36} tip={f >= op + 18} flip={f >= op + 18} tag={f < op + 18 ? 'director' : undefined} sc={pop(f, op + 10)} op={f >= op + 52 ? outF(f, op + 52, 6) : 1} />}
        {f >= op + 58 && f < hk + 4 && <Key k="green" x={gKey[0]} y={gKey[1]} h={36} tag="director" sc={pop(f, op + 58)} />}
        {f >= op + 36 && f < hk + 4 && <SealX x={sealPos[0] - 10 * lock2} y={sealPos[1]} h={70} kk sc={1} rot={-30 * lock2} op={0.9} />}
        {f >= op + 40 && f < tagsOut + 8 && <HTag x={t1x} y={t1y} code="1c34d56f" w={170} h={48} sc={lerp(0.4, 1, t1)} op={outF(f, tagsOut, 8)} />}
        <Clip y={850}>
          {f >= cm && f < ma + 20 && <Grinder f={f} x={1210} by={850 + 120 * (1 - prog(f, cm, 12))} h={120} turn={cm + 16} op={outF(f, ma + 8, 8)} />}
        </Clip>
        {f >= cm + 8 && f < cm + 22 && <Doc x={g9o.fun[0]} y={lerp(580, g9o.fun[1], prog(f, cm + 8, 12, (x) => x * x))} w={70} h={90} amt="" ghost op={1 - prog(f, cm + 18, 4)} />}
        {f >= cm + 22 && f < tagsOut + 8 && <HTag x={t2x} y={t2y} code="1c34d56f" w={170} h={48} sc={lerp(0.4, 1, t2)} op={outF(f, tagsOut, 8)} />}
        {f >= cm + 40 && f < ma && <BigText f={f} at={cm + 40} x={960} y={300} text="=" size={64} color={COL.green} />}
        {f >= ma && f < tagsOut + 8 && <div style={{opacity: outF(f, tagsOut, 8)}}><Check f={f} at={ma} x={960} y={300} size={60} /></div>}
        <Badge f={f} a={ma + 20} out={hk} x={1150} y={500} d={80} />
        <Chip f={f} a={ma + 26} out={hk} x={720} y={300} en="Authenticity" ru="кто подписал" w={320} />
        <Chip f={f} a={ig} out={hk} x={1200} y={300} en="Integrity" ru="счёт цел" w={300} />
        <Chip f={f} a={nr + 20} out={hk} x={960} y={390} en="Non-repudiation" ru="не отказаться" w={360} />
        {dirSmall > 0 && <Pic src={K('director')} x={480} y={850} h={200} bottom op={dirSmall} />}
        {f >= nr + 6 && f < hk + 8 && (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: outF(f, hk, 8)}}>
            <div style={{position: 'absolute', left: 530, top: 550, width: 220, height: 80, transform: `scale(${pop(f, nr + 6)})`, transformOrigin: '20% 100%', background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 26, boxSizing: 'border-box', fontFamily: FONT, fontWeight: 800, fontSize: 30, color: NAVY, textAlign: 'center', lineHeight: '72px'}}>Это не я!</div>
            <Svg><path d="M 560 626 L 532 668 L 590 626" fill="#fff" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" /><rect x={562} y={620} width={26} height={8} fill="#fff" /></Svg>
            <StampX f={f} at={nr + 14} x={640} y={590} size={70} />
          </div>
        )}
        {/* the hacker's fake */}
        <Clip y={850}>
          {f >= hk + 6 && <Pic src={K('hacker')} x={1215} y={850 + 210 * (1 - prog(f, hk + 6, 14))} h={210} bottom rot={f >= nk + 40 ? -5 * prog(f, nk + 40, 10) : 0} />}
        </Clip>
        {f >= hk + 16 && <Doc x={fx} y={fy} w={160} h={200} amt="50 000" sc={lerp(0.5, 1, fkIn)} />}
        {f >= hk + 16 && <SealX x={fkSeal[0]} y={fkSeal[1]} h={60} fake sc={lerp(0.5, 1, fkIn)} />}
        {f >= nk && f < nk + 46 && <Key k="green" x={o2x + bump} y={o2y} h={36} tip flip op={1 - prog(f, nk + 40, 6)} />}
        <StampX f={f} at={nk + 34} x={1000} y={560} size={110} />
        <TC f={f} a={sg} out={ma} term="Digital signature" def="The signer's private key signs, anyone checks with the public key. Algorithms: DSA, RSA, ECDSA." hl={["private key signs", 'public key']} ru="цифровая подпись: печать, сделанная математикой" />
        <TC f={f} a={ma} term="What a signature gives" def="Authenticity, integrity, non-repudiation. Unalterable and not reusable on another document." hl={['Authenticity', 'integrity', 'non-repudiation']} ru="кто подписал, ничего не меняли, отказаться нельзя" />
      </>
    );
  },
  bot: (f) => {
    const fk = C('b34.fake'), sg = C('b34.sig'), hd = C('b35.hashd'), lp = mx(C('b35.lockp'), C('b35.hashd') + 46), at2 = mx(C('b35.att'), lp + 30), op = C('b36.open'), cm = mx(C('b36.cmp'), C('b36.open') + 44), ma = C('b37.match'), nr = C('b38.nonrep'), hk = C('b38.hack'), nk = mx(C('b38.nokey'), C('b38.hack') + 40);
    return B({
      pose: ps(f, [[0, 'think'], [sg, 'point'], [hd, 'explain'], [lp, 'point'], [at2, 'cheer'], [op, 'explain'], [cm, 'point'], [ma, 'cheer'], [nr, 'explain'], [hk, 'point'], [nk + 34, 'cheer']]),
      emo: em(f, [[0, 'think'], [sg, 'neutral'], [at2, 'happy'], [op, 'neutral'], [ma, 'happy'], [hk, 'worried'], [nk + 34, 'proud']]),
      gaze: gz(f, [[0, [960, 560]], [sg, [760, 560]], [hd, [930, 760]], [lp, [1050, 640]], [at2, [745, 580]], [op, [1300, 650]], [cm, [960, 300]], [ma, [960, 300]], [nr, [640, 590]], [hk, [1215, 700]], [nk, [1000, 560]]]),
    });
  },
  stu: (f) => {
    const fk = C('b34.fake'), at2 = mx(C('b35.att'), mx(C('b35.lockp'), C('b35.hashd') + 46) + 30), op = C('b36.open'), ma = C('b37.match'), nr = C('b38.nonrep'), hk = C('b38.hack'), nk = mx(C('b38.nokey'), C('b38.hack') + 40);
    return S({
      pose: ps(f, [[0, 'think'], [at2, 'thumb'], [op, 'idle'], [ma, 'thumb'], [nr, 'idle'], [hk, 'panic'], [nk + 34, 'thumb']]),
      emo: em(f, [[0, 'think'], [at2, 'happy'], [op, 'surprised'], [ma, 'happy'], [hk, 'worried'], [nk + 34, 'happy']]),
      gaze: gz(f, [[0, [960, 560]], [op, [1000, 560]], [ma, [960, 300]], [nr, [640, 590]], [hk, [1215, 700]], [nk, [1000, 560]]]),
      jump: hop(f, nr + 16, 12, 20),
    });
  },
};

/* =================================================================== 10 FOUR: signed programs; the four goals of secure communication */
function Laptop({f, x, y, a, chk, sc = 1, op = 1}: {f: number; x: number; y: number; a: number; chk: number; sc?: number; op?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  const mag = prog(f, a + 30, 40);
  return (
    <div style={{position: 'absolute', left: x - 170, top: y - 110, width: 340, height: 220, opacity: op, transform: `scale(${sc})`}}>
      <svg width={340} height={220} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <rect x={20} y={4} width={300} height={186} rx={14} fill="#3B4766" stroke={NAVY} strokeWidth={5} />
        <rect x={32} y={16} width={276} height={162} rx={6} fill="#EEF2FA" />
        <path d="M 0 196 L 20 186 L 320 186 L 340 196 L 340 206 Q 340 214 330 214 L 10 214 Q 0 214 0 206 Z" fill="#9AA6C2" stroke={NAVY} strokeWidth={5} strokeLinejoin="round" />
      </svg>
      {f >= a + 16 && f < chk && <Img src={staticFile(L('software_box') + '.png')} style={{position: 'absolute', left: 135, top: 40, width: 72, height: 70}} />}
      {f >= a + 16 && f < chk && <Img src={staticFile(L('wax_seal') + '.png')} style={{position: 'absolute', left: 175, top: 82, width: 26, height: 25}} />}
      {f >= a + 30 && f < chk && <Img src={staticFile(L('magnifier') + '.png')} style={{position: 'absolute', left: 110 + 70 * Math.sin(mag * Math.PI * 2), top: 70, width: 64, height: 56}} />}
      {f >= chk && (
        <div style={{position: 'absolute', left: 32, top: 16, width: 276, height: 162, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, transform: `scale(${pop(f, chk)})`}}>
          <svg width={56} height={56} viewBox="0 0 56 56"><circle cx={28} cy={28} r={25} fill={COL.green} stroke={NAVY} strokeWidth={3.5} /><path d="M 16 29 L 25 38 L 41 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div style={{fontSize: 26, fontWeight: 800, color: NAVY, marginTop: 4}}>Verified publisher</div>
          <div style={{fontSize: 20, fontWeight: 600, color: GR}}>издатель проверен</div>
        </div>
      )}
    </div>
  );
}
function Lab({f, a, x, y, en, ru}: {f: number; a: number; x: number; y: number; en: string[]; ru: string}) {
  if (f < a) return null;
  const p = pop(f, a, 190, 12);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, 0) scale(${p})`, transformOrigin: '50% 0%', fontFamily: FONT, textAlign: 'center', whiteSpace: 'nowrap', background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 16, padding: '5px 16px 7px', boxShadow: '0 5px 0 rgba(33,41,63,0.10)'}}>
      {en.map((t, i) => <div key={i} style={{fontSize: 27, fontWeight: 800, color: NAVY, lineHeight: 1.1}}>{t}</div>)}
      <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.2}}>{ru}</div>
    </div>
  );
}
const ICX = [560, 810, 1082, 1410];
const four: SceneDef = {
  id: 'four',
  tint: ['#EEF7F4', '#D3ECE5'],
  Stage: ({f}) => {
    const cd = C('b39.code'), fr = C('b40.four'), c = C('b40.c'), i = mx(C('b40.i'), C('b40.c') + 14), a = mx(C('b40.a'), i + 14), n = mx(C('b40.n'), a + 14);
    const p1 = f < fr ? 1 : 1 - prog(f, fr, 10);
    const chk = cd + 76;
    const mini = prog(f, cd + 22, 16);
    const lit = (k: number) => (f >= [c, i, a, n][k] ? 1 : 0.4);
    const glowK = (k: number) => (f >= [c, i, a, n][k] ? pulse(f, [c, i, a, n][k], 1, 14) + pulse(f, n + 20, 2, 14) : 0);
    return (
      <>
        <Grp op={p1}>
          <Clip y={850}>
            {f >= cd && <Pic src={L('software_box')} x={650} y={850 + 260 * (1 - prog(f, cd, 16))} h={260} bottom />}
          </Clip>
          {f >= cd + 12 && <Pic src={L('wax_seal')} x={650} y={772} h={64} sc={pop(f, cd + 12, 260, 11) * (1 + 0.2 * pulse(f, cd + 14, 1, 8))} />}
          <Laptop f={f} x={1180} y={700} a={cd} chk={chk} sc={pop(f, cd + 6)} />
          {f >= cd + 14 && (
            <Svg>
              <path d={`M 806 640 L ${lerp(806, 990, prog(f, cd + 14, 10))} 640`} stroke={GR} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" />
              {prog(f, cd + 14, 10) >= 1 && <path d="M 972 626 L 992 640 L 972 654" fill="none" stroke={GR} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
            </Svg>
          )}
          {f >= cd + 22 && mini < 1 && <Pic src={L('software_box')} x={lerp(800, 1180, mini)} y={lerp(620, 660, mini)} h={60} sc={lerp(1, 0.6, mini)} />}
        </Grp>
        {f >= fr && (
          <>
            <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: lit(0), filter: glowF(COL.yellow, glowK(0))}}>
              <SBox x={ICX[0]} by={605} h={130} col={SLOT.red} sc={pop(f, fr)} rot={f >= c && f < c + 16 ? shake(f, c, 16, 3) : 0} />
            </div>
            <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: lit(1)}}>
              <HTag x={ICX[1]} y={540} code="e883aa0b" w={200} h={64} sc={pop(f, fr + 4)} rot={f >= i ? 8 * Math.sin((f - i) / 5) * clamp01(1 - (f - i) / 40) : 0} glow={glowK(1)} />
            </div>
            <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: lit(2), filter: glowF(COL.yellow, glowK(2))}}>
              <Badge f={f} a={fr + 8} x={ICX[2]} y={540} d={130} />
            </div>
            <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: lit(3), filter: glowF(COL.yellow, glowK(3))}}>
              <Pic src={L('wax_seal')} x={ICX[3]} y={540} h={130} sc={pop(f, fr + 12)} />
            </div>
            <Lab f={f} a={c} x={ICX[0]} y={640} en={['Confidentiality']} ru="тайна" />
            <Lab f={f} a={i} x={ICX[1]} y={640} en={['Integrity']} ru="целостность" />
            <Lab f={f} a={a} x={ICX[2]} y={640} en={['Origin', 'authentication']} ru="подлинность" />
            <Lab f={f} a={n} x={ICX[3]} y={640} en={['Non-repudiation']} ru="отказаться нельзя" />
          </>
        )}
        <TC f={f} a={cd} out={fr} term="Code signing" def="Signed code is authentic (really from the publisher) and not modified since it was signed." hl={['authentic', 'not modified']} ru="программа от того издателя и не изменена" />
        <TC f={f} a={fr} term="Four elements of secure communications" ru="четыре цели защищённой связи" />
      </>
    );
  },
  bot: (f) => {
    const cd = C('b39.code'), fr = C('b40.four'), c = C('b40.c'), i = mx(C('b40.i'), C('b40.c') + 14), a = mx(C('b40.a'), i + 14), n = mx(C('b40.n'), a + 14);
    return B({
      pose: ps(f, [[0, 'point'], [cd + 76, 'cheer'], [fr, 'explain'], [c, 'point'], [n + 24, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [cd + 76, 'happy'], [fr, 'neutral'], [n + 24, 'proud']]),
      gaze: gz(f, [[0, [650, 720]], [cd + 20, [1180, 700]], [fr, [960, 560]], [c, [ICX[0], 560]], [i, [ICX[1], 560]], [a, [ICX[2], 560]], [n, [ICX[3], 560]]]),
    });
  },
  stu: (f) => {
    const cd = C('b39.code'), fr = C('b40.four'), n = mx(C('b40.n'), mx(C('b40.a'), mx(C('b40.i'), C('b40.c') + 14) + 14) + 14);
    return S({
      pose: ps(f, [[0, 'think'], [cd + 76, 'thumb'], [fr, 'idle'], [n, 'thumb']]),
      emo: em(f, [[0, 'think'], [cd + 76, 'happy'], [fr, 'happy']]),
      gaze: gz(f, [[0, [650, 720]], [cd + 20, [1180, 700]], [fr, [960, 560]], [n, [ICX[3], 560]]]),
    });
  },
};

/* =================================================================== 11 PASSPORT: the certificate authority issues a passport for the shop's public key */
const PCREAM = '#FDEFDD';
function Passport({f, x, y, h, open = 1, shop = 0, key = 0, stamp = 0, fake = false, glow = 0, op = 1, sc = 1, rot = 0}: {f: number; x: number; y: number; h: number; open?: number; shop?: number; key?: number; stamp?: number; fake?: boolean; glow?: number; op?: number; sc?: number; rot?: number}) {
  if (op <= 0 || sc <= 0.001 || open <= 0.01) return null;
  const w = wOf(L('passport'), h);
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: op, transform: `rotate(${rot}deg) scale(${sc * open}, ${sc})`}}>
      <Img src={staticFile(L('passport') + '.png')} style={{position: 'absolute', left: 0, top: 0, width: w, height: h}} />
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <rect x={w * 0.19} y={h * 0.236} width={w * 0.227} height={h * 0.36} rx={4} fill="#9FD8FF" />
        <rect x={w * 0.56} y={h * 0.12} width={w * 0.35} height={h * 0.76} fill={PCREAM} />
        {[0.2, 0.32].map((t, i) => <path key={i} d={`M ${w * 0.6} ${h * t} q ${w * 0.04} ${-h * 0.04} ${w * 0.08} 0 t ${w * 0.08} 0 t ${w * 0.08} 0`} fill="none" stroke="#B9A6E8" strokeWidth={3} />)}
      </svg>
      {shop > 0 && <Img src={staticFile((fake ? K('hacker') : K('shop')) + '.png')} style={{position: 'absolute', left: w * 0.21, top: h * 0.26, width: w * 0.18, height: w * 0.18 * (fake ? 1.763 : 1.04), transform: `scale(${shop})`, opacity: clamp01(shop * 2)}} />}
      {key > 0 && <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transform: `scale(${key})`, transformOrigin: `${w * 0.73}px ${h * 0.47}px`}}><Key k="green" x={w * 0.73} y={h * 0.47} h={h * 0.15} /></div>}
      {stamp > 0 && (
        <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', filter: glowF(COL.purple, glow)}}>
          <g transform={`translate(${w * 0.77} ${h * 0.72}) scale(${1.4 - 0.4 * clamp01(stamp)})`} opacity={clamp01(stamp * 2)}>
            {fake ? <path d={`M ${-h * 0.1} 0 q ${h * 0.05} ${-h * 0.12} ${h * 0.1} 0 t ${h * 0.1} 0`} fill="none" stroke="#5B3A2E" strokeWidth={4} strokeLinecap="round" />
              : <>
                <circle cx={0} cy={0} r={h * 0.13} fill="none" stroke={COL.purple} strokeWidth={4} />
                <circle cx={0} cy={0} r={h * 0.09} fill="none" stroke={COL.purple} strokeWidth={2} />
                <path d={`M 0 ${-h * 0.06} L ${h * 0.018} ${-h * 0.018} L ${h * 0.06} ${-h * 0.018} L ${h * 0.026} ${h * 0.01} L ${h * 0.04} ${h * 0.055} L 0 ${h * 0.028} L ${-h * 0.04} ${h * 0.055} L ${-h * 0.026} ${h * 0.01} L ${-h * 0.06} ${-h * 0.018} L ${-h * 0.018} ${-h * 0.018} Z`} fill={COL.purple} />
              </>}
          </g>
        </svg>
      )}
    </div>
  );
}
const CAStamp: React.FC<{x: number; y: number; r?: number; glow?: number}> = ({x, y, r = 18, glow = 0}) => (
  <g style={{filter: glowF(COL.purple, glow)}}>
    <circle cx={x} cy={y} r={r} fill="#fff" stroke={COL.purple} strokeWidth={4} />
    <path d={`M ${x} ${y - r * 0.5} L ${x + r * 0.15} ${y - r * 0.15} L ${x + r * 0.5} ${y - r * 0.15} L ${x + r * 0.22} ${y + r * 0.08} L ${x + r * 0.33} ${y + r * 0.45} L ${x} ${y + r * 0.23} L ${x - r * 0.33} ${y + r * 0.45} L ${x - r * 0.22} ${y + r * 0.08} L ${x - r * 0.5} ${y - r * 0.15} L ${x - r * 0.15} ${y - r * 0.15} Z`} fill={COL.purple} />
  </g>
);
const STN: {p: P2; en: string; ru: string}[] = [
  {p: [600, 480], en: 'issue', ru: 'выдать'}, {p: [740, 345], en: 'store', ru: 'хранить'}, {p: [1060, 345], en: 'check', ru: 'проверить'}, {p: [1170, 470], en: 'revoke', ru: 'отозвать'},
];
const passport: SceneDef = {
  id: 'passport',
  tint: ['#E9F6F8', '#C9E7EC'],
  Stage: ({f}) => {
    const ask = C('s07.ask'), ca = C('b41.ca'), ck = C('b41.check'), ce = C('b42.cert'), nm = C('b42.name'), sp = C('b42.stamp'), br = C('b43.browser'), vf = mx(C('b43.verify'), C('b43.browser') + 56), lk = mx(C('b43.lock'), vf + 24), pk = C('b44.pki');
    const toB = prog(f, br, 16), toP = prog(f, pk, 16);
    const offH = lerp(lerp(300, 210, toB), 280, toP), offX = lerp(lerp(690, 575, toB), 900, toP);
    const shopSlide = prog(f, ck, 16);
    const shopX = lerp(lerp(1400, 1110, shopSlide), 1460, toB), shopH = lerp(230, 170, toB);
    const shopOp = f >= pk ? 1 - prog(f, pk, 10) : 1;
    const winC: P2 = [offX - wOf(L('passport_office'), offH) / 2 + 0.47 * wOf(L('passport_office'), offH), 850 - offH + 0.62 * offH];
    const magT = prog(f, ck + 6, 40, (x) => x);
    const ppFly = prog(f, ce, 14);
    const [ppx, ppy] = arcPt(ppFly, winC[0], winC[1], 1110, 420, 60);
    const ppOpen = prog(f, ce + 14, 10);
    const bIn = prog(f, br + 4, 14);
    const bOp = f >= br ? fadeIn(f, br + 4, 8) * (1 - prog(f, pk, 10)) : 0;
    const fakeT = prog(f, br + 18, 14), fakeFall = prog(f, br + 42, 14);
    const realT = prog(f, vf, 12);
    const winGlow = f >= ca + 10 ? 0.4 + 0.3 * Math.sin(f / 9) ** 2 : 0;
    return (
      <>
        {/* the hacker pretends */}
        <Clip y={850}>
          {f >= ask && f < ca + 12 && <Pic src={K('hacker')} x={1060} y={850 + 220 * (1 - prog(f, ask, 14))} h={220} bottom op={1 - prog(f, ca, 10)} />}
          {f >= ca && <Pic src={L('passport_office')} x={offX} y={850 + offH * (1 - prog(f, ca, 18))} h={offH} bottom op={f >= pk + 40 ? 1 : 1} />}
        </Clip>
        {f >= ask + 10 && f < ca + 12 && <Key k="green" x={1000} y={600 + osc(f, 0.8, 4)} h={40} rot={-20} tag="shop" sc={pop(f, ask + 10)} op={1 - prog(f, ca, 10)} />}
        {winGlow > 0 && <Svg><circle cx={winC[0]} cy={winC[1]} r={offH * 0.16} fill={COL.yellow} opacity={winGlow * 0.5} style={{filter: 'blur(8px)'}} /></Svg>}
        {shopOp > 0 && <Pic src={K('shop')} x={shopX} y={850} h={shopH} bottom op={shopOp} />}
        {f >= ck + 6 && f < ce && <Pic src={L('magnifier')} x={1110 + 70 * Math.sin(magT * Math.PI * 4)} y={700} h={110} sc={pop(f, ck + 6)} op={1 - prog(f, ce - 6, 6)} />}
        {f >= ck + 46 && f < ce + 6 && <div style={{opacity: 1 - prog(f, ce, 6)}}><Check f={f} at={ck + 46} x={1110} y={574} size={44} /></div>}
        {/* the passport */}
        {f >= ce && f < br + 18 && <Passport f={f} x={lerp(ppx, 1030, bIn)} y={lerp(ppy, 560, bIn)} h={170} open={f < ce + 14 ? 0.15 : 0.15 + 0.85 * ppOpen} sc={lerp(1, 0.6, bIn)} shop={prog(f, nm, 10)} key={prog(f, nm + 8, 10)} stamp={prog(f, sp, 8)} op={1 - prog(f, br + 12, 6)} />}
        {f >= sp && f < sp + 16 && <Svg>{[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={1172 + Math.cos(k * 1.3) * (20 + (f - sp) * 2)} cy={457 + Math.sin(k * 1.3) * (20 + (f - sp) * 2)} r={4} fill={COL.purple} opacity={1 - (f - sp) / 16} />)}</Svg>}
        {/* the browser checks */}
        {bOp > 0 && (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: bOp, transform: `scale(${0.6 + 0.4 * bIn})`, transformOrigin: '1030px 520px'}}>
            <Win x={1030} y={520} w={580} h={340} bar={COL.teal} />
            <div style={{position: 'absolute', left: 1030 - 290 + 70, top: 350 + 9, width: 480, height: 32, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 10, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 8, padding: '0 10px', fontFamily: FONT, fontSize: 24, fontWeight: 700, color: NAVY}}>
              {f >= lk && <svg width={20} height={24} viewBox="0 0 20 24" style={{flex: 'none', transform: `scale(${pop(f, lk)})`}}><path d="M 4 11 L 4 7 A 6 6 0 0 1 16 7 L 16 11" fill="none" stroke={NAVY} strokeWidth={3} /><rect x={1} y={10} width={18} height={13} rx={3} fill={COL.green} stroke={NAVY} strokeWidth={2.5} /></svg>}
              {f >= lk ? <span><span style={{color: '#1E9E55'}}>https</span>://ponchik.shop</span> : <span style={{color: GR}}>ponchik.shop</span>}
            </div>
            <Svg>
              <line x1={1180} y1={470} x2={1310} y2={470} stroke="#9AA6C2" strokeWidth={5} strokeLinecap="round" />
              <CAStamp x={1203} y={446} glow={f >= vf + 12 ? 0.5 + 0.5 * Math.sin((f - vf) / 5) ** 2 : 0} />
              <CAStamp x={1245} y={446} />
              <CAStamp x={1287} y={446} />
            </Svg>
            {f >= br + 18 && fakeFall < 1 && <Passport f={f} x={lerp(780, 960, fakeT)} y={lerp(420, 580, fakeT) + 240 * fakeFall * fakeFall} h={100} rot={40 * fakeFall} shop={1} key={1} stamp={1} fake op={1 - prog(f, br + 50, 6)} />}
            {f >= br + 30 && f < br + 52 && (
              <svg style={{position: 'absolute', left: 1065, top: 545, overflow: 'visible', transform: `scale(${pop(f, br + 30)})`}} width={70} height={62}>
                <path d="M 35 4 L 66 58 L 4 58 Z" fill={COL.red} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
                <rect x={31} y={20} width={8} height={22} rx={3} fill="#fff" /><circle cx={35} cy={49} r={4.5} fill="#fff" />
              </svg>
            )}
            {f >= vf && <Passport f={f} x={lerp(1030, 960, realT)} y={lerp(560, 580, realT)} h={100} shop={1} key={1} stamp={1} glow={f >= vf + 12 ? 0.5 + 0.5 * Math.sin((f - vf) / 5) ** 2 : 0} sc={pop(f, vf, 180, 13)} />}
            {f >= vf + 12 && <Svg><path d={`M 1004 600 Q 1120 520 ${lerp(1004, 1203, prog(f, vf + 12, 12))} ${lerp(600, 462, prog(f, vf + 12, 12))}`} fill="none" stroke={COL.purple} strokeWidth={4} strokeDasharray="8 7" style={{filter: glowF(COL.purple, 0.6)}} /></Svg>}
            <Check f={f} at={vf + 22} x={1100} y={600} size={56} />
          </div>
        )}
        {/* PKI: the whole system */}
        {f >= pk + 8 && (
          <>
            <Svg op={fadeIn(f, pk + 20, 10)}>
              {[[0, 1], [1, 2], [2, 3]].map(([a2, b2], k) => {
                const A = STN[a2].p, Bp = STN[b2].p;
                const t = prog(f, pk + 24 + k * 8, 10);
                const mxp = (A[0] + Bp[0]) / 2, myp = Math.min(A[1], Bp[1]) - 40;
                return <path key={k} d={qPath(A[0] + 30, A[1] - 30, mxp, myp, Bp[0] - 30, Bp[1] - 30, t)} fill="none" stroke={GR} strokeWidth={5} strokeDasharray="12 9" strokeLinecap="round" />;
              })}
            </Svg>
            {STN.map((s, k) => {
              const a2 = pk + 8 + k * 8;
              if (f < a2) return null;
              const p = pop(f, a2, 200, 12);
              return (
                <div key={k} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}}>
                  <div style={{position: 'absolute', left: s.p[0] - 40, top: s.p[1] - 40, width: 80, height: 80, borderRadius: 40, background: '#fff', border: `4px solid ${NAVY}`, boxSizing: 'border-box', transform: `scale(${p})`, boxShadow: '0 5px 0 rgba(33,41,63,0.10)'}} />
                  {(k === 0 || k === 3) && <Pic src={L('passport')} x={s.p[0]} y={s.p[1]} h={36} sc={p} />}
                  {k === 1 && <Ic n="book" x={s.p[0]} y={s.p[1]} s={50} sc={p} />}
                  {k === 2 && <Ic n="search" x={s.p[0]} y={s.p[1]} s={50} sc={p} />}
                  <div style={{position: 'absolute', left: s.p[0] - 70, top: s.p[1] + 46, width: 140, textAlign: 'center', fontFamily: FONT, transform: `scale(${p})`}}>
                    <div style={{fontSize: 26, fontWeight: 800, color: NAVY, lineHeight: 1.05}}>{s.en}</div>
                    <div style={{fontSize: 20, fontWeight: 600, color: GR}}>{s.ru}</div>
                  </div>
                </div>
              );
            })}
            <StampX f={f} at={pk + 40} x={STN[3].p[0]} y={STN[3].p[1]} size={56} />
            <Notes f={f} a={pk + 30} x={1395} y={720} w={300} items={[['HTTPS · SSL/TLS', 'сайты'], ['Secure messaging', 'переписка'], ['USB drives', 'флешки']]} />
          </>
        )}
        <TC f={f} a={ca} out={ce} term="Certificate authority (CA)" def="A trusted third party that verifies an identity and issues digital certificates, signing them with its own key." hl={['trusted third party', 'issues digital certificates']} ru="доверенная контора: проверяет и выдаёт" />
        <TC f={f} a={ce} out={pk} term="Digital certificate" def="An electronic passport: binds an identity to its public key, signed by a CA. Standard: X.509." hl={['electronic passport', 'public key', 'X.509']} ru="паспорт открытого ключа" />
        <TC f={f} a={pk} term="PKI" def="Systems and tools to create, manage, distribute, use, store and revoke digital certificates." hl={['create', 'store', 'revoke']} ru="вся система сертификатов: выдать, хранить, проверить, отозвать" />
      </>
    );
  },
  bot: (f) => {
    const ask = C('s07.ask'), ca = C('b41.ca'), ck = C('b41.check'), ce = C('b42.cert'), nm = C('b42.name'), sp = C('b42.stamp'), br = C('b43.browser'), vf = mx(C('b43.verify'), C('b43.browser') + 56), lk = mx(C('b43.lock'), vf + 24), pk = C('b44.pki');
    return B({
      pose: ps(f, [[0, 'idle'], [ca, 'explain'], [ck, 'point'], [ce, 'point'], [nm, 'explain'], [br, 'point'], [lk, 'cheer'], [pk, 'explain']]),
      emo: em(f, [[0, 'neutral'], [sp, 'happy'], [br, 'neutral'], [lk, 'happy'], [pk, 'neutral']]),
      gaze: gz(f, [[0, STU_EYE()], [ca, [690, 700]], [ck, [1110, 700]], [ce, [1110, 420]], [br, [1030, 520]], [pk, [880, 420]]]),
    });
  },
  stu: (f) => {
    const ask = C('s07.ask'), ck = C('b41.check'), sp = C('b42.stamp'), br = C('b43.browser'), vf = mx(C('b43.verify'), C('b43.browser') + 56), lk = mx(C('b43.lock'), vf + 24), pk = C('b44.pki');
    return S({
      pose: ps(f, [[0, 'idle'], [ask, 'hand'], [ck, 'think'], [br + 30, 'panic'], [lk, 'thumb'], [pk, 'idle']]),
      emo: em(f, [[0, 'neutral'], [ask, 'worried'], [ck, 'think'], [sp, 'surprised'], [br + 30, 'worried'], [lk, 'happy'], [pk, 'neutral']]),
      gaze: gz(f, [[0, [1060, 650]], [ask, BOT_EYE()], [ck, [1110, 700]], [sp, [1110, 420]], [br, [1030, 520]], [pk, [880, 420]]]),
      jump: hop(f, lk + 4, 14, 24),
    });
  },
};

/* =================================================================== 12 HIDE: a mask on the data; a secret inside a painting */
const MASKN = [['Anna Smirnova', 'Kate Lee'], ['Boris Ivanov', 'Tom Ross'], ['Vera Kim', 'Mia Park']];
const MASKC = [['4276 1234', '5469 4301'], ['5469 3800', '4276 1812'], ['4400 4301', '—']];
const morph = (a: string, b: string, t: number) => {
  const n = Math.round(clamp01(t) * Math.max(a.length, b.length));
  return b.slice(0, n) + a.slice(n);
};
const hide: SceneDef = {
  id: 'hide',
  tint: ['#F5F0FA', '#E4DAF2'],
  Stage: ({f}) => {
    const ts = C('b45.test'), fk = C('b45.fake'), ms = C('b45.mask'), sg = C('b46.steg'), nb = C('b46.nobody'), sm = C('s08.sum'), ys = C('b47.yes');
    const mDrop = prog(f, fk, 10);
    const mOp = f >= fk ? 1 - prog(f, fk + 22, 10) : 0;
    const mt = prog(f, fk + 18, 30, (x) => x);
    const slide = 20 * prog(f, ms, 10);
    const hkIn = f >= sg ? fadeIn(f, sg + 10, 10) * (1 - prog(f, nb, 10)) : 0;
    const mag = prog(f, nb + 4, 20);
    const mx2 = lerp(1150, 1290, mag) + (f >= ys ? 6 * Math.sin((f - ys) / 4) * clamp01(1 - (f - ys) / 30) : 0), my2 = lerp(600, 520, mag);
    const mh = 140, mw = wOf(L('magnifier'), mh);
    const lens: P2 = [mx2 - mw / 2 + 0.362 * mw, my2 - mh / 2 + 0.418 * mh];
    const lr = 0.266 * mh - 4;
    return (
      <>
        {f >= ts && <Svg><line x1={960} y1={260} x2={960} y2={lerp(260, 840, prog(f, ts, 14))} stroke="#B7A8D6" strokeWidth={4} strokeDasharray="12 10" /></Svg>}
        <Chip f={f} a={ts + 4} x={670} y={290} en="Data masking" ru="подмена данных" w={340} />
        <Chip f={f} a={sg} x={1250} y={290} en="Steganography" ru="секрет в картинке" w={360} />
        {/* left: the masked table for programmers */}
        {f >= ts + 8 && <Pic src={PO('l02_7')} x={560} y={850 + hop(f, ms + 4, 14, 18)} h={160} bottom sc={pop(f, ts + 8)} />}
        {f >= ts + 12 && (
          <div style={{position: 'absolute', left: 460 - slide * 0.4, top: 370 + slide, width: 420, height: 200, transform: `scale(${pop(f, ts + 12, 180, 13)})`, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 16, boxSizing: 'border-box', fontFamily: FONT, overflow: 'hidden'}}>
            <div style={{display: 'flex', background: '#E3E9F6', height: 44, alignItems: 'center', fontWeight: 800, fontSize: 24, color: NAVY}}>
              <div style={{width: 230, textAlign: 'center'}}>name</div><div style={{width: 180, textAlign: 'center'}}>card</div>
            </div>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{display: 'flex', height: 50, alignItems: 'center', borderTop: '3px solid #E0E5EF', fontSize: 23, fontWeight: 700, color: f >= fk + 18 ? '#5B3FB0' : NAVY}}>
                <div style={{width: 230, textAlign: 'center', whiteSpace: 'nowrap'}}>{morph(MASKN[i][0], MASKN[i][1], mt)}</div>
                <div style={{width: 180, textAlign: 'center', fontFamily: MONO, fontSize: 22, whiteSpace: 'nowrap', transform: `translateY(${f >= fk + 18 && f < fk + 48 ? Math.sin((f - fk) * 1.3 + i) * 5 : 0}px)`}}>{mt < 0.5 ? MASKC[i][0] : MASKC[i][1]}</div>
              </div>
            ))}
          </div>
        )}
        {mOp > 0 && <Pic src={L('carnival_mask')} x={670} y={470 + hop(f, fk + 10, 10, 14)} h={120} op={mOp} sc={pop(f, fk, 220, 11) * (1 + 0.25 * prog(f, fk + 22, 10)) * lerp(1.3, 1, mDrop)} />}
        {f >= fk + 22 && f < fk + 44 && <Burst f={f} at={fk + 22} x={670} y={420} r={90} color={COL.purple} n={9} />}
        {/* right: a secret hidden in a painting */}
        <Clip y={850}>
          {f >= sg && <Pic src={L('donut_painting')} x={1240} y={510 + 200 * (1 - prog(f, sg, 16))} h={280} op={fadeIn(f, sg, 8)} />}
        </Clip>
        {hkIn > 0 && <Pic src={K('hacker')} x={lerp(1530, 1480, prog(f, sg + 10, 16))} y={850} h={200} bottom op={hkIn} rot={f >= sg + 40 ? 4 * Math.sin(((f - sg - 40) / 30) * Math.PI) * clamp01(1 - (f - sg - 40) / 30) : 0} />}
        {f >= sg + 44 && f < nb + 6 && <BigText f={f} at={sg + 44} x={1480} y={598} text="?" size={60} color={COL.coral} out={nb} />}
        {f >= nb + 4 && (
          <>
            <Svg>
              <defs><clipPath id="lens12"><circle cx={lens[0]} cy={lens[1]} r={lr} /></clipPath></defs>
              <g clipPath="url(#lens12)">
                <rect x={lens[0] - lr} y={lens[1] - lr} width={lr * 2} height={lr * 2} fill="#F7C9D8" />
                {Array.from({length: 49}, (_, k) => {
                  const gx = k % 7, gy = Math.floor(k / 7);
                  const c = ['#F48FB1', '#FFD180', '#B39DDB', '#F8BBD0', '#FFE0B2'][(gx * 3 + gy * 5) % 5];
                  return <rect key={k} x={lens[0] - lr + gx * (lr * 2 / 7)} y={lens[1] - lr + gy * (lr * 2 / 7)} width={lr * 2 / 7 - 1.5} height={lr * 2 / 7 - 1.5} fill={c} />;
                })}
                <rect x={lens[0] - 14} y={lens[1] - 10} width={28} height={20} rx={3} fill="#fff" stroke={NAVY} strokeWidth={2.5} />
                <path d={`M ${lens[0] - 14} ${lens[1] - 10} L ${lens[0]} ${lens[1] + 2} L ${lens[0] + 14} ${lens[1] - 10}`} fill="none" stroke={NAVY} strokeWidth={2.5} />
              </g>
            </Svg>
            <Pic src={L('magnifier')} x={mx2} y={my2} h={mh} sc={pop(f, nb + 4)} />
          </>
        )}
        {/* the student's summary: a locked box everyone sees vs. a secret nobody sees */}
        {f >= sm && <SBox x={810} by={850} h={100} col={SLOT.gold} sc={pop(f, sm)} />}
        <Eye f={f} x={790} y={698} s={56} sc={pop(f, sm + 4) * (1 + 0.15 * pulse(f, ys, 1, 12))} op={f >= sm + 4 ? 1 : 0} />
        <BigText f={f} at={sm + 8} x={846} y={698} text="!" size={44} color={COL.coral} />
        <Eye f={f} x={1240} y={700} s={56} sc={pop(f, sm + 14) * (1 + 0.15 * pulse(f, ys, 1, 12))} op={f >= sm + 14 ? 1 : 0} closed />
        <TC f={f} a={fk + 10} out={sg} term="Data masking" def="Replaces sensitive data with realistic fake data in non-production systems: substitution, shuffling, nulling out." hl={['realistic fake', 'non-production']} ru="подмена: выдуманные имена, перемешанные номера" />
        <TC f={f} a={sg} term="Steganography" def="Conceals data inside another file — an image, audio or video. The secret attracts no attention." hl={['inside another file', 'attracts no attention']} ru="секрет внутри картинки — его не замечают" />
      </>
    );
  },
  bot: (f) => {
    const ts = C('b45.test'), fk = C('b45.fake'), ms = C('b45.mask'), sg = C('b46.steg'), nb = C('b46.nobody'), sm = C('s08.sum'), ys = C('b47.yes');
    return B({
      pose: ps(f, [[0, 'explain'], [fk, 'point'], [ms, 'cheer'], [sg, 'point'], [nb, 'explain'], [sm, 'idle'], [ys, 'cheer']]),
      emo: em(f, [[0, 'neutral'], [ms, 'happy'], [sg, 'neutral'], [ys, 'happy']]),
      gaze: gz(f, [[0, [670, 470]], [fk, [670, 400]], [ms, [560, 760]], [sg, [1240, 510]], [nb, [1290, 520]], [sm, STU_EYE()], [ys, STU_EYE()]]),
    });
  },
  stu: (f) => {
    const fk = C('b45.fake'), ms = C('b45.mask'), nb = C('b46.nobody'), sm = C('s08.sum'), ys = C('b47.yes');
    return S({
      pose: ps(f, [[0, 'idle'], [fk, 'think'], [ms, 'thumb'], [nb, 'idle'], [sm, 'hand'], [ys, 'thumb']]),
      emo: em(f, [[0, 'neutral'], [fk, 'think'], [ms, 'happy'], [nb, 'surprised'], [sm, 'think'], [ys, 'happy']]),
      gaze: gz(f, [[0, [670, 470]], [nb, [1290, 520]], [sm, BOT_EYE()], [ys, [1240, 700]]]),
      jump: hop(f, ys + 4, 14, 22),
    });
  },
};

/* =================================================================== 13 RECAP: four cards, then the next part (logs and alerts) */
const RC: P2[] = [[695, 400], [1265, 400], [695, 690], [1265, 690]];
const RCX: {en: string[]; ru: string}[] = [
  {en: ['Symmetric: 1 key', 'Asymmetric: 2 keys'], ru: 'один общий ключ · пара ключей'},
  {en: ['Public → Confidentiality', 'Private → Authentication'], ru: 'открытым — тайна, личным — подлинность'},
  {en: ['Hash: a one-way', 'fingerprint'], ru: 'отпечаток в одну сторону'},
  {en: ['Certificate:', "a public key's passport"], ru: 'паспорт открытого ключа'},
];
const recap: SceneDef = {
  id: 'recap',
  tint: ['#EEF1FB', '#D9DFF5'],
  Stage: ({f}) => {
    const r = [C('b48.r1'), C('b48.r2'), C('b48.r3'), C('b48.r4')], got = C('s09.got'), nx = C('b49.next'), lg = C('b49.logs');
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
          const a = r[i];
          return (
            <div key={i} style={{position: 'absolute', left: x - 270, top: y - 125 + 30 * away + bounce, width: 540, height: 250, transform: `scaleX(${Math.max(0.02, p)})`, opacity: (1 - away) * clamp01(p * 3), background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 22, boxSizing: 'border-box', boxShadow: glow ? `0 0 0 7px ${COL.yellow}, 0 8px 0 rgba(33,41,63,0.10)` : '0 8px 0 rgba(33,41,63,0.10)', fontFamily: FONT}}>
              <div style={{position: 'absolute', left: 0, top: 0, width: 175, height: 246}}>
                {i === 0 && <>
                  <Key k="gold" x={88} y={70} h={40} rot={glow ? osc(f, 1.2, 6) : 0} />
                  <Key k="green" x={88} y={140} h={34} rot={glow ? osc(f, 1.2, 6, 1) : 0} />
                  <Key k="red" x={88} y={186} h={34} rot={glow ? osc(f, 1.2, 6, 2) : 0} />
                </>}
                {i === 1 && <>
                  <Key k="green" x={68} y={74} h={26} tip />
                  <Lock x={122} y={70} s={46} shut={prog(f, a + 10, 5)} slot={SLOT.red} />
                  <Key k="red" x={68} y={170} h={26} tip />
                  <Lock x={122} y={166} s={46} shut={prog(f, a + 22, 5)} slot={SLOT.green} />
                </>}
                {i === 2 && <>
                  <Grinder f={f} x={70} by={150} h={80} turn={a + 8} />
                  <HTag x={110} y={196} code="e883" w={100} h={34} rot={glow ? 6 * Math.sin(f / 6) : 0} />
                </>}
                {i === 3 && <Passport f={f} x={88} y={123} h={90} shop={1} key={1} stamp={prog(f, a + 12, 8)} />}
              </div>
              <div style={{position: 'absolute', left: 175, top: 0, width: 365, height: 246, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
                {RCX[i].en.map((t, k) => <div key={k} style={{fontSize: 27, fontWeight: 800, color: NAVY, lineHeight: 1.18, whiteSpace: 'nowrap'}}>{t}</div>)}
                <div style={{height: 8}} />
                <div style={{fontSize: 21, fontWeight: 600, color: GR, lineHeight: 1.2}}>{RCX[i].ru}</div>
              </div>
              <div style={{position: 'absolute', left: -14, top: -14, width: 42, height: 42, borderRadius: 21, background: COL.yellow, border: `4px solid ${NAVY}`, boxSizing: 'border-box', textAlign: 'center', fontSize: 22, fontWeight: 900, color: NAVY, lineHeight: '34px'}}>{i + 1}</div>
            </div>
          );
        })}
        {f >= nx + 10 && (
          <>
            <Svg op={fadeIn(f, nx + 14, 8)}>
              {[0, 1, 2, 3].map((k) => {
                const ang = (f / 4 + k * 90) * (Math.PI / 180) * 8;
                return <path key={k} d={`M 860 520 L ${860 + Math.cos(ang) * 150 - Math.sin(ang) * 26} ${520 + Math.sin(ang) * 100 + Math.cos(ang) * 16} L ${860 + Math.cos(ang) * 150 + Math.sin(ang) * 26} ${520 + Math.sin(ang) * 100 - Math.cos(ang) * 16} Z`} fill="#FF6B6B" opacity={0.18} />;
              })}
            </Svg>
            <Pic src={PO('l12_9')} x={860} y={560} h={160} sc={pop(f, nx + 10)} style={{filter: glowF(COL.red, 0.5 + 0.5 * Math.sin(f / 4) ** 2)}} />
          </>
        )}
        {f >= lg && (
          <div style={{position: 'absolute', left: 1050, top: 470, width: 160, height: 190 * prog(f, lg, 14), overflow: 'hidden', background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 10, boxSizing: 'border-box'}}>
            {Array.from({length: 9}, (_, k) => {
              const yy = ((k * 22 - (f - lg) * 1.6) % 198 + 198) % 198;
              return <div key={k} style={{position: 'absolute', left: 12, top: yy, width: [110, 80, 120, 70, 100, 90, 115, 60, 95][k], height: 8, borderRadius: 4, background: k === 4 ? '#FFB3B3' : '#C9D1E0'}} />;
            })}
          </div>
        )}
      </>
    );
  },
  bot: (f) => {
    const r = [C('b48.r1'), C('b48.r2'), C('b48.r3'), C('b48.r4')], s9 = LS('s09'), nx = C('b49.next');
    return B({
      pose: ps(f, [[0, 'explain'], [r[0] + 4, 'point'], [r[1] - 2, 'explain'], [r[1] + 4, 'point'], [r[2] - 2, 'explain'], [r[2] + 4, 'point'], [r[3] - 2, 'explain'], [r[3] + 4, 'point'], [s9, 'idle'], [nx, 'wave'], [nx + 30, 'point']]),
      emo: em(f, [[0, 'neutral'], [s9, 'happy'], [nx + 30, 'neutral']]),
      gaze: gz(f, [[0, RC[0]], [r[1], RC[1]], [r[2], RC[2]], [r[3], RC[3]], [s9, STU_EYE()], [nx + 30, [960, 560]]]),
    });
  },
  stu: (f) => {
    const got = C('s09.got'), nx = C('b49.next');
    return S({
      pose: ps(f, [[0, 'idle'], [got, 'thumb'], [nx, 'think']]),
      emo: em(f, [[0, 'neutral'], [got, 'happy'], [nx, 'surprised']]),
      gaze: gz(f, [[0, [960, 550]], [got, BOT_EYE()], [nx, [900, 560]]]),
      jump: hop(f, got, 16, 40),
    });
  },
};

export const LP11: LectureDef = {
  id: 'lp11',
  num: 11,
  title: 'Cryptography',
  titleRu: 'Криптография',
  tl: TLJ,
  dir: 'lp11',
  man: {},
  scenes: [cipher, symmetric, pair, reverse, paint, grinder, hmac, salt, seal, four, passport, hide, recap],
};
