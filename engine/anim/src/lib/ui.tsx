import React from 'react';
import {Img, staticFile} from 'remotion';
import manifest from '../data/manifest.json';
import {COL, NAVY, clamp01, pop, prog, fadeIn, osc, lecDir, lecMan} from './anim';

const MAN = manifest as unknown as Record<string, [number, number]>;
export const FONT = 'Inter, "Helvetica Neue", Arial, sans-serif';

/* ---------- image object, positioned by its centre (or bottom) ---------- */
export function Obj({name, x, y, h, w, bottom = false, rot = 0, sc = 1, op = 1, flip = false, style}: {
  name: string; x: number; y: number; h?: number; w?: number; bottom?: boolean; rot?: number; sc?: number; op?: number; flip?: boolean; style?: React.CSSProperties;
}) {
  const local = lecMan()[name];
  const [nw, nh] = local ?? MAN[name] ?? [100, 100];
  const hh = h ?? (w ? (w * nh) / nw : nh);
  const ww = w ?? (hh * nw) / nh;
  if (op <= 0 || sc <= 0.001) return null;
  return (
    <Img
      src={staticFile(local ? `${lecDir()}/${name}.png` : `l1/${name}.png`)}
      style={{
        position: 'absolute',
        left: x - ww / 2,
        top: bottom ? y - hh : y - hh / 2,
        width: ww,
        height: hh,
        opacity: op,
        transformOrigin: bottom ? '50% 100%' : '50% 50%',
        transform: `rotate(${rot}deg) scale(${sc * (flip ? -1 : 1)}, ${sc})`,
        ...style,
      }}
    />
  );
}
export const objSize = (name: string): [number, number] => lecMan()[name] ?? MAN[name] ?? [100, 100];

/* ---------- highlighted text ---------- */
export type HL = [string, number, string?]; // [substring, frame, colour]
export function HText({text, hl = [], f}: {text: string; hl?: HL[]; f: number}) {
  if (!hl.length) return <>{text}</>;
  const parts: React.ReactNode[] = [];
  let rest = text;
  let key = 0;
  const sorted = [...hl].sort((a, b) => text.indexOf(a[0]) - text.indexOf(b[0]));
  for (const [sub, at, col] of sorted) {
    const i = rest.indexOf(sub);
    if (i < 0) continue;
    parts.push(<span key={key++}>{rest.slice(0, i)}</span>);
    const p = prog(f, at, 10);
    parts.push(
      <span
        key={key++}
        style={{
          backgroundImage: `linear-gradient(${col ?? '#FFE27A'}, ${col ?? '#FFE27A'})`,
          backgroundRepeat: 'no-repeat',
          backgroundPosition: '0 88%',
          backgroundSize: `${p * 100}% 42%`,
          fontWeight: p > 0.5 ? 700 : undefined,
        }}
      >
        {sub}
      </span>,
    );
    rest = rest.slice(i + sub.length);
  }
  parts.push(<span key={key++}>{rest}</span>);
  return <>{parts}</>;
}

/* ---------- caption card: EN term + slide definition + RU ---------- */
export function TermCard({f, at, out, term, def, ru, hl, x = 960, y = 44, w = 1480, termColor = NAVY, small = false}: {
  f: number; at: number; out?: number; term: string; def?: string; ru?: string; hl?: HL[]; x?: number; y?: number; w?: number; termColor?: string; small?: boolean;
}) {
  if (f < at - 1) return null;
  const pin = pop(f, at, 150, 15);
  const op = Math.min(fadeIn(f, at, 7), out !== undefined ? 1 - clamp01((f - out) / 8) : 1);
  if (op <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - w / 2,
        top: y,
        width: w,
        display: 'flex',
        justifyContent: 'center',
        opacity: op,
        transform: `translateY(${(1 - pin) * 26}px) scale(${0.96 + 0.04 * pin})`,
        transformOrigin: '50% 0%',
      }}
    >
      <div
        style={{
          background: 'rgba(255,255,255,0.94)',
          border: `4px solid ${NAVY}`,
          borderRadius: 26,
          padding: small ? '14px 30px 14px' : '20px 40px 18px',
          boxShadow: '0 10px 0 rgba(33,41,63,0.10)',
          fontFamily: FONT,
          color: NAVY,
          maxWidth: w,
          textAlign: 'center',
        }}
      >
        <div style={{fontSize: small ? 40 : 50, fontWeight: 800, letterSpacing: -0.5, lineHeight: 1.1, color: termColor}}>{term}</div>
        {def && (
          <div style={{fontSize: small ? 29 : 33, fontWeight: 500, lineHeight: 1.32, marginTop: 8}}>
            <HText text={def} hl={hl} f={f} />
          </div>
        )}
        {ru && <div style={{fontSize: small ? 23 : 26, fontWeight: 500, color: '#66728C', marginTop: 8, lineHeight: 1.25}}>{ru}</div>}
      </div>
    </div>
  );
}

/* ---------- small label under an object ---------- */
export function Label({f, at, x, y, en, ru, color = NAVY, size = 30, bg = '#FFFFFF', out, maxW}: {
  f: number; at: number; x: number; y: number; en: string; ru?: string; color?: string; size?: number; bg?: string; out?: number; maxW?: number;
}) {
  if (f < at) return null;
  const p = pop(f, at, 180, 13);
  const op = out !== undefined ? 1 - clamp01((f - out) / 8) : 1;
  if (op <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, 0) scale(${p})`,
        transformOrigin: '50% 0%',
        opacity: op * clamp01(p * 2),
        textAlign: 'center',
        fontFamily: FONT,
        whiteSpace: maxW ? 'normal' : 'nowrap',
        width: maxW,
      }}
    >
      <div style={{display: 'inline-block', background: bg, border: `3px solid ${NAVY}`, borderRadius: 16, padding: '6px 16px 7px', boxShadow: '0 5px 0 rgba(33,41,63,0.10)'}}>
        <div style={{fontSize: size, fontWeight: 800, color, lineHeight: 1.12}}>{en}</div>
        {ru && <div style={{fontSize: Math.round(size * 0.68), fontWeight: 500, color: '#66728C', lineHeight: 1.2, marginTop: 2}}>{ru}</div>}
      </div>
    </div>
  );
}

/* ---------- big plain text ---------- */
export function BigText({f, at, x, y, text, size = 120, color = COL.yellow, stroke = NAVY, weight = 900, out, rot = 0}: {
  f: number; at: number; x: number; y: number; text: string; size?: number; color?: string; stroke?: string; weight?: number; out?: number; rot?: number;
}) {
  if (f < at) return null;
  const p = pop(f, at, 170, 10);
  const op = out !== undefined ? 1 - clamp01((f - out) / 8) : 1;
  if (op <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${p}) rotate(${rot}deg)`,
        opacity: op,
        fontFamily: FONT,
        fontWeight: weight,
        fontSize: size,
        color,
        WebkitTextStroke: `${Math.max(3, size / 22)}px ${stroke}`,
        paintOrder: 'stroke fill',
        whiteSpace: 'nowrap',
        lineHeight: 1,
        letterSpacing: -1,
      }}
    >
      {text}
    </div>
  );
}

/* ---------- red X stamp ---------- */
export function StampX({f, at, x, y, size = 180, out}: {f: number; at: number; x: number; y: number; size?: number; out?: number}) {
  if (f < at) return null;
  const p = pop(f, at, 260, 12);
  const sc = 1.8 - 0.8 * p;
  const op = Math.min(clamp01((f - at) / 3), out !== undefined ? 1 - clamp01((f - out) / 8) : 1);
  const s = size;
  return (
    <svg style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', opacity: op, transform: `scale(${sc}) rotate(-8deg)`}} width={s} height={s}>
      {[
        [0.15, 0.15, 0.85, 0.85],
        [0.85, 0.15, 0.15, 0.85],
      ].map(([a, b, c, d], i) => (
        <g key={i}>
          <line x1={a * s} y1={b * s} x2={c * s} y2={d * s} stroke={NAVY} strokeWidth={s * 0.2} strokeLinecap="round" />
          <line x1={a * s} y1={b * s} x2={c * s} y2={d * s} stroke={COL.red} strokeWidth={s * 0.13} strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}

/* ---------- green check ---------- */
export function Check({f, at, x, y, size = 120}: {f: number; at: number; x: number; y: number; size?: number}) {
  if (f < at) return null;
  const p = pop(f, at, 220, 11);
  const s = size;
  const draw = prog(f, at, 10);
  const len = s * 1.4;
  return (
    <svg style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', transform: `scale(${p})`}} width={s} height={s}>
      <circle cx={s / 2} cy={s / 2} r={s * 0.48} fill={COL.green} stroke={NAVY} strokeWidth={s * 0.05} />
      <path d={`M ${s * 0.27} ${s * 0.52} L ${s * 0.43} ${s * 0.68} L ${s * 0.74} ${s * 0.35}`} stroke="#fff" strokeWidth={s * 0.11} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
    </svg>
  );
}

/* ---------- prohibition sign ---------- */
export function NoSign({f, at, x, y, size = 200}: {f: number; at: number; x: number; y: number; size?: number}) {
  if (f < at) return null;
  const p = pop(f, at, 240, 12);
  const s = size;
  return (
    <svg style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', transform: `scale(${1.6 - 0.6 * p})`, opacity: clamp01((f - at) / 3)}} width={s} height={s}>
      <circle cx={s / 2} cy={s / 2} r={s * 0.43} fill="none" stroke={NAVY} strokeWidth={s * 0.14} />
      <circle cx={s / 2} cy={s / 2} r={s * 0.43} fill="none" stroke={COL.red} strokeWidth={s * 0.09} />
      <line x1={s * 0.2} y1={s * 0.8} x2={s * 0.8} y2={s * 0.2} stroke={NAVY} strokeWidth={s * 0.14} />
      <line x1={s * 0.2} y1={s * 0.8} x2={s * 0.8} y2={s * 0.2} stroke={COL.red} strokeWidth={s * 0.09} />
    </svg>
  );
}

/* ---------- arrow (straight or curved), drawn progressively ---------- */
export function Arrow({f, at, d = 12, x1, y1, x2, y2, bend = 0, color = NAVY, width = 9, head = 22, dash}: {
  f: number; at: number; d?: number; x1: number; y1: number; x2: number; y2: number; bend?: number; color?: string; width?: number; head?: number; dash?: string;
}) {
  if (f < at) return null;
  const p = prog(f, at, d);
  const mx = (x1 + x2) / 2 - (y2 - y1) * bend;
  const my = (y1 + y2) / 2 + (x2 - x1) * bend;
  // point along quadratic
  const q = (t: number) => [
    (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2,
    (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2,
  ];
  const n = 24;
  const pts: number[][] = [];
  for (let i = 0; i <= n; i++) pts.push(q((i / n) * p));
  const path = 'M ' + pts.map((pt) => pt.join(' ')).join(' L ');
  const [ex, ey] = pts[pts.length - 1];
  const [px, py] = pts[Math.max(0, pts.length - 3)];
  const ang = Math.atan2(ey - py, ex - px);
  const h1 = [ex - head * Math.cos(ang - 0.5), ey - head * Math.sin(ang - 0.5)];
  const h2 = [ex - head * Math.cos(ang + 0.5), ey - head * Math.sin(ang + 0.5)];
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
      <path d={path} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeDasharray={dash} />
      {p > 0.15 && <path d={`M ${h1[0]} ${h1[1]} L ${ex} ${ey} L ${h2[0]} ${h2[1]}`} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}

/* ---------- speech bubble with short text ---------- */
export function Bubble({f, at, out, x, y, text, size = 46, tail = 'down-right', color = NAVY, bg = '#fff'}: {
  f: number; at: number; out?: number; x: number; y: number; text: string; size?: number; tail?: 'down-right' | 'down-left'; color?: string; bg?: string;
}) {
  if (f < at) return null;
  const p = pop(f, at, 200, 12);
  const op = out !== undefined ? 1 - clamp01((f - out) / 6) : 1;
  if (op <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) scale(${p})`, transformOrigin: tail === 'down-right' ? '80% 120%' : '20% 120%', opacity: op}}>
      <div style={{position: 'relative', background: bg, border: `4px solid ${NAVY}`, borderRadius: 30, padding: '10px 26px 12px', fontFamily: FONT, fontWeight: 800, fontSize: size, color, whiteSpace: 'nowrap', boxShadow: '0 6px 0 rgba(33,41,63,0.1)'}}>
        {text}
        <svg style={{position: 'absolute', bottom: -30, [tail === 'down-right' ? 'right' : 'left']: 34, overflow: 'visible'} as React.CSSProperties} width={40} height={32}>
          <path d={tail === 'down-right' ? 'M 0 -2 L 30 30 L 30 -2' : 'M 40 -2 L 10 30 L 10 -2'} fill={bg} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
          <rect x={tail === 'down-right' ? 2 : 12} y={-8} width={26} height={9} fill={bg} />
        </svg>
      </div>
    </div>
  );
}

/* ---------- sparkle burst ---------- */
export function Burst({f, at, x, y, r = 90, color = COL.yellow, n = 8}: {f: number; at: number; x: number; y: number; r?: number; color?: string; n?: number}) {
  if (f < at || f > at + 18) return null;
  const p = prog(f, at, 16);
  return (
    <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible', opacity: 1 - p}} width={1} height={1}>
      {Array.from({length: n}).map((_, i) => {
        const a = (i / n) * Math.PI * 2;
        const r1 = r * (0.45 + 0.6 * p);
        const r2 = r * (0.7 + 0.7 * p);
        return <line key={i} x1={Math.cos(a) * r1} y1={Math.sin(a) * r1} x2={Math.cos(a) * r2} y2={Math.sin(a) * r2} stroke={color} strokeWidth={8} strokeLinecap="round" />;
      })}
    </svg>
  );
}

/* ---------- floating hearts ---------- */
export function Hearts({f, at, x, y, n = 3}: {f: number; at: number; x: number; y: number; n?: number}) {
  if (f < at || f > at + 45) return null;
  return (
    <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible'}} width={1} height={1}>
      {Array.from({length: n}).map((_, i) => {
        const t = clamp01((f - at - i * 5) / 32);
        if (t <= 0) return null;
        const hx = (i - (n - 1) / 2) * 46 + osc(f, 1, 8, i);
        const hy = -t * 150;
        const s = 26 * (0.6 + 0.4 * Math.min(1, t * 3));
        return (
          <path key={i} transform={`translate(${hx} ${hy}) scale(${s / 20})`} opacity={1 - t} d="M 0 6 C -10 -6 -22 4 0 18 C 22 4 10 -6 0 6 Z" fill={COL.coral} stroke={NAVY} strokeWidth={2.5} />
        );
      })}
    </svg>
  );
}
