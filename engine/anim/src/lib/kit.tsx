/* kit.tsx: building blocks for lecture scenes.
 Old helpers: Ic (SVG icon), Txt, Notes, Items/mk (concepts in turn + chips), big, Go (icon travels A→B again and again), Line (dashed moving line).
 Reusable parts from the approved module 1 (bottom of this file), use them with new objects:
   Pic     picture by path: <Pic src="lm01/zombie" x={900} y={560} h={300}/> (pool/l13_3 too). Sizes: data/img_sizes.json,
           run `engine/.venv/bin/python engine/cartoon/img_sizes.py` after cutting new objects.
   Cam     camera move over stage art (not over the TermCard): <Cam f={f} k={[[C('b09.lan'), {x: -380}], [C('b09.scan'), {s: 1.08}]]}>…</Cam>
   List    titled list of EN + RU rows (≤ 5 rows); Paged = several Lists that replace each other on cues.
   Steps   numbered process chips that light up on cues (handshake, attack steps…), StepsV = the same in a column;
           `travel` moves a thing along points at cue frames.
   Gauge   needle gauge 0..1 (damage, likelihood, load). Bar = filling bar (memory, traffic, progress).
   Split   breaking: the child splits into two halves that fall apart at frame a.
   Shake   shake(f, a) = small x-offset for a hit object. Zone = dashed rounded area with a title (LAN, domain, inside/outside).
   VS      side-by-side pair with a dashed divider and two titles (virus | worm, IDS | IPS).
   Box Cap Note  card with any content / caption EN+RU without a box / white note EN+RU (from module 1).
   Phone Msg Win  phone with a screen + chat bubble inside it / browser window with an address bar.
   Paper   sheet of paper with EN+RU (documents, trash, shredder). Packet + Stream = data packets flying A→B (bad = red).
*/
import React from 'react';
import {Img, staticFile} from 'remotion';
import SIZES from '../data/img_sizes.json';
import {C, COL, NAVY, clamp01, fadeIn, lerp, osc, pop, prog, rnd, soft} from './anim';
import {Burst, FONT, HText, TermCard} from './ui';
import {ICONS} from './icons';
import {B, S, SceneDef, during} from '../scenes/common';
import {CharState} from './Char';

type IcP = {n: string; x: number; y: number; s?: number; rot?: number; sc?: number; op?: number; flip?: boolean};
export function Ic({n, x, y, s = 200, rot = 0, sc = 1, op = 1, flip = false}: IcP) {
  if (!ICONS[n]) throw new Error('no icon ' + n);
  if (sc <= 0.001 || op <= 0) return null;
  return <svg viewBox="0 0 100 100" width={s} height={s} style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', opacity: op, transform: `rotate(${rot}deg) scale(${flip ? -sc : sc}, ${sc})`}}>{ICONS[n]}</svg>;
}
export function Txt({x, y, t, size = 30, col = NAVY, bg, op = 1, mono = false, sc = 1}: {x: number; y: number; t: string; size?: number; col?: string; bg?: string; op?: number; mono?: boolean; sc?: number}) {
  if (op <= 0 || sc <= 0.001) return null;
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${sc})`, opacity: op, whiteSpace: 'nowrap', fontFamily: mono ? 'Menlo, "DejaVu Sans Mono", monospace' : FONT, fontWeight: 800, fontSize: size, color: col, ...(bg ? {background: bg, border: `3px solid ${NAVY}`, borderRadius: 14, padding: '5px 16px'} : {})}}>{t}</div>;
}
/** stage art: gets the frame f, its own start a, and local time t (frames since start). Coordinates = full 1920x1080 stage; use the box x 400..1520, y 300..800 */
export type Art = (p: {f: number; a: number; t: number}) => React.ReactNode;
export type Item = {at: string; en: string; def?: string; ru: string; hl?: string[]; notes?: [string, string][]; art: Art; col?: string; short?: string; wide?: boolean; bot?: Partial<CharState>; stu?: Partial<CharState>};

/** right-hand list with the theory that is not spoken: EN + small RU */
export function Notes({f, a, items, x = 1335, y = 560, w = 480}: {f: number; a: number; items: [string, string][]; x?: number; y?: number; w?: number}) {
  const big = items.length <= 4;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, transform: 'translateY(-50%)', fontFamily: FONT}}>
      {items.map(([en, ru], i) => {
        const p = soft(f, a + 8 + i * 7, 130);
        return (
          <div key={i} style={{display: 'flex', gap: 14, alignItems: 'center', background: 'rgba(255,255,255,0.93)', border: `3px solid ${NAVY}`, borderRadius: 16, padding: big ? '10px 18px' : '6px 16px', marginBottom: big ? 12 : 7, opacity: clamp01(p * 1.5), transform: `translateX(${(1 - p) * 90}px)`}}>
            <div style={{width: 13, height: 13, borderRadius: 7, background: [COL.blue, COL.coral, COL.teal, COL.yellow, COL.purple][i % 5], border: `2.5px solid ${NAVY}`, flex: 'none'}} />
            <div><div style={{fontSize: big ? 27 : 24, fontWeight: 800, color: NAVY, lineHeight: 1.14}}>{en}</div><div style={{fontSize: big ? 21 : 19, fontWeight: 500, color: '#66728C', lineHeight: 1.18}}>{ru}</div></div>
          </div>
        );
      })}
    </div>
  );
}

const D = 9;
/** list of concepts: each gets the whole stage in turn; finished ones stay as chips at the bottom */
export function Items({f, items}: {f: number; items: Item[]}) {
  const st = items.map((i) => C(i.at));
  let k = -1;
  st.forEach((a, i) => { if (f >= a) k = i; });
  const chips = items.length > 1;
  const fs = items.length > 6 ? 21 : 25;
  return (
    <>
      {items.map((it, i) => {
        if (i > k || i < k - 1) return null;
        const a = st[i];
        const out = i < k ? prog(f, st[i + 1] - 1, D) : 0;
        if (out >= 1) return null;
        const p = pop(f, a, 150, 14);
        const split = !!it.notes?.length;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: Math.min(clamp01(p * 2), 1 - out), transform: `translate(${(split ? (it.wide ? -232 : -215) : 0) - out * 160}px, ${(1 - p) * 70}px) scale(${(split ? (it.wide ? 0.69 : 0.88) : 1.08) * (0.8 + 0.2 * p)})`, transformOrigin: '960px 560px'}}>
              {it.art({f, a, t: f - a})}
              <Burst f={f} at={a + 3} x={960} y={560} r={250} color={it.col ?? COL.yellow} n={10} />
            </div>
            {it.notes && <div style={{opacity: 1 - out}}><Notes f={f} a={a} items={it.notes} /></div>}
            <TermCard f={f} at={a} out={i < items.length - 1 ? st[i + 1] - 7 : undefined} term={it.en} def={it.def} ru={it.ru} small={!!it.def} w={1240} hl={(it.hl ?? []).map((h, j) => [h, a + 14 + j * 12] as [string, number])} />
          </React.Fragment>
        );
      })}
      {chips && (
        <div style={{position: 'absolute', left: 960, top: 868, transform: 'translateX(-50%)', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '9px 11px', width: 1180, fontFamily: FONT}}>
          {items.map((it, i) => {
            if (i > k) return null;
            const p = pop(f, st[i] + 4, 190, 13);
            return <div key={i} style={{background: i === k ? (it.col ?? COL.yellow) : '#fff', border: `3px solid ${NAVY}`, borderRadius: 14, padding: '5px 14px', fontSize: fs, fontWeight: 800, color: NAVY, transform: `scale(${p})`}}>{it.short ?? it.en}</div>;
          })}
        </div>
      )}
    </>
  );
}

const BP = ['explain', 'point', 'explain', 'think', 'point', 'wave'];
/** scene made of Items with lively default acting; `extra` draws on top */
export function mk(id: string, tint: [string, string], items: Item[], o: {extra?: Art; bot?: (f: number) => Partial<CharState>; stu?: (f: number) => Partial<CharState>; pre?: Art; preTill?: string} = {}): SceneDef {
  const cur = (f: number) => { let k = -1; items.forEach((i, j) => { if (f >= C(i.at)) k = j; }); return k; };
  return {
    id, tint,
    Stage: ({f}) => <>{o.pre && f < C(items[0].at) + 6 && <div style={{opacity: 1 - prog(f, C(items[0].at) - 3, 9)}}>{o.pre({f, a: 0, t: f})}</div>}<Items f={f} items={items} />{o.extra?.({f, a: 0, t: f})}</>,
    bot: (f) => { const k = cur(f); const base = k < 0 ? 'idle' : BP[(k + id.length) % BP.length]; return B({x: 185, pose: base, emo: k < 0 ? 'happy' : 'neutral', gaze: [900, 560], ...(k >= 0 ? items[k].bot : {}), ...(o.bot?.(f) ?? {})}); },
    stu: (f) => { const k = cur(f); const P = ['idle', 'think', 'idle', 'hand', 'idle', 'think']; return S({x: 1745, pose: k < 0 ? 'idle' : P[(k * 2 + id.length) % P.length], emo: k < 0 ? 'neutral' : (['neutral', 'think', 'surprised'] as const)[k % 3], gaze: k % 3 === 1 ? null : [1000, 560], ...(k >= 0 ? items[k].stu : {}), ...(o.stu?.(f) ?? {})}); },
  };
}
export {during, osc, pop, prog, rnd, soft, fadeIn, HText};

/* ---- small art helpers ---- */
/** one big icon that lands and keeps bobbing, optional satellites */
export const big = (n: string, sats: [string, number, number, number?][] = [], s = 360): Art => ({f, a}) => (
  <>
    <Ic n={n} x={960} y={565 + osc(f, 2.4, 9)} s={s} rot={osc(f, 3.4, 2.5)} />
    {sats.map(([m, x, y, z = 150], i) => <Ic key={i} n={m} x={960 + x} y={565 + y + osc(f, 1.9, 11, i * 1.7)} s={z} rot={osc(f, 2.3, 6, i)} sc={pop(f, a + 8 + i * 7, 180, 11)} />)}
  </>
);
/** an icon travels again and again from A to B */
export const Go: React.FC<{f: number; a: number; n: string; x1: number; y1: number; x2: number; y2: number; every?: number; d?: number; s?: number; count?: number; arc?: number}> = ({f, a, n, x1, y1, x2, y2, every = 24, d = 34, s = 80, count = 99, arc = 0}) => (
  <>{Array.from({length: Math.min(count, Math.floor(Math.max(0, f - a) / every) + 1)}).map((_, i) => {
    const q = (f - a - i * every) / d;
    if (q < 0 || q > 1) return null;
    return <Ic key={i} n={n} x={x1 + (x2 - x1) * q} y={y1 + (y2 - y1) * q - Math.sin(q * Math.PI) * arc} s={s} op={Math.min(1, q * 6, (1 - q) * 6)} />;
  })}</>
);
export const Line: React.FC<{x1: number; y1: number; x2: number; y2: number; f: number; col?: string; w?: number; op?: number}> = ({x1, y1, x2, y2, f, col = NAVY, w = 7, op = 1}) => (
  <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: op}} width={1} height={1}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={col} strokeWidth={w} strokeLinecap="round" strokeDasharray="18 16" strokeDashoffset={-f * 2} /></svg>
);

/* ===================== reusable parts (module 1) ===================== */
const SZ = SIZES as unknown as Record<string, [number, number]>;
/** picture from public/<src>.png positioned by its centre (or bottom), height h or width w */
export function Pic({src, x, y, h, w, rot = 0, sc = 1, op = 1, flip = false, bottom = false, style}: {src: string; x: number; y: number; h?: number; w?: number; rot?: number; sc?: number; op?: number; flip?: boolean; bottom?: boolean; style?: React.CSSProperties}) {
  const [nw, nh] = SZ[src] ?? [100, 100];
  const hh = h ?? (w ? (w * nh) / nw : nh);
  const ww = w ?? (hh * nw) / nh;
  if (op <= 0 || sc <= 0.001) return null;
  return <Img src={staticFile(src + '.png')} style={{position: 'absolute', left: x - ww / 2, top: bottom ? y - hh : y - hh / 2, width: ww, height: hh, opacity: op, transformOrigin: bottom ? '50% 100%' : '50% 50%', transform: `rotate(${rot}deg) scale(${sc * (flip ? -1 : 1)}, ${sc})`, ...style}} />;
}

type CamK = {x?: number; y?: number; s?: number};
/** camera: keyframes [frame, {x, y, s}] eased over d frames; wraps stage art only */
export function Cam({f, k, d = 26, ox = 960, oy = 560, children}: {f: number; k: [number, CamK][]; d?: number; ox?: number; oy?: number; children: React.ReactNode}) {
  let x = 0, y = 0, s = 1;
  for (const [a, v] of k) {
    const t = prog(f, a, d);
    if (t <= 0) break;
    x = lerp(x, v.x ?? x, t); y = lerp(y, v.y ?? y, t); s = lerp(s, v.s ?? s, t);
  }
  return <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${x}px, ${y}px) scale(${s})`, transformOrigin: `${ox}px ${oy}px`}}>{children}</div>;
}

const DOT = [COL.blue, COL.coral, COL.teal, COL.yellow, COL.purple];
/** list of EN + RU rows with an optional title chip; rows slide in one by one from frame a */
export function List({f, a, rows, x = 1335, y = 560, w = 480, title, col = NAVY, size = 27, gapF = 6}: {f: number; a: number; rows: [string, string?][]; x?: number; y?: number; w?: number; title?: string; col?: string; size?: number; gapF?: number}) {
  if (f < a) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, transform: 'translateY(-50%)', fontFamily: FONT}}>
      {title && <div style={{display: 'inline-block', background: col, color: '#fff', borderRadius: 12, padding: '4px 14px 5px', fontWeight: 800, fontSize: size - 1, marginBottom: 9, opacity: fadeIn(f, a, 6)}}>{title}</div>}
      {rows.map(([en, ru], i) => {
        const p = soft(f, a + 5 + i * gapF, 130);
        return (
          <div key={i} style={{display: 'flex', gap: 12, alignItems: 'center', background: 'rgba(255,255,255,0.95)', border: `3px solid ${NAVY}`, borderRadius: 14, padding: '5px 14px 6px', marginBottom: 8, opacity: clamp01(p * 1.5), transform: `translateX(${(1 - p) * 80}px)`}}>
            <div style={{width: 12, height: 12, borderRadius: 6, background: DOT[i % 5], border: `2.5px solid ${NAVY}`, flex: 'none'}} />
            <div><div style={{fontSize: size, fontWeight: 800, color: NAVY, lineHeight: 1.12}}>{en}</div>{ru && <div style={{fontSize: Math.max(20, size - 6), fontWeight: 500, color: '#66728C', lineHeight: 1.15}}>{ru}</div>}</div>
          </div>
        );
      })}
    </div>
  );
}
/** pages of List that replace each other at their frames */
export function Paged({f, pages, ...o}: {f: number; pages: {at: number; rows: [string, string?][]; title?: string; col?: string}[]; x?: number; y?: number; w?: number; size?: number}) {
  let k = -1;
  pages.forEach((p, i) => { if (f >= p.at) k = i; });
  return <>{pages.map((p, i) => {
    if (i !== k && i !== k - 1) return null;
    const out = i < k ? prog(f, pages[k].at - 5, 6) : 0;
    if (out >= 1) return null;
    return <div key={i} style={{opacity: 1 - out}}><List f={f} a={p.at} rows={p.rows} title={p.title} col={p.col} {...o} /></div>;
  })}</>;
}

/** numbered process chips in a row; chip i pops at at[i], the newest is highlighted */
export function Steps({f, at, labels, x = 960, y = 905, w = 1160, col = COL.yellow, size = 26}: {f: number; at: number[]; labels: [string, string?][]; x?: number; y?: number; w?: number; col?: string; size?: number}) {
  const n = labels.length, gap = w / n;
  let k = -1;
  at.forEach((a, i) => { if (f >= a) k = i; });
  return <>{labels.map(([en, ru], i) => {
    if (f < at[i]) return null;
    const p = pop(f, at[i], 190, 13);
    return (
      <div key={i} style={{position: 'absolute', left: x - w / 2 + gap * (i + 0.5), top: y, transform: `translate(-50%,-50%) scale(${p})`, fontFamily: FONT, whiteSpace: 'nowrap'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 10, background: i === k ? col : '#fff', border: `3px solid ${NAVY}`, borderRadius: 16, padding: '5px 14px 6px 8px'}}>
          <div style={{width: 36, height: 36, borderRadius: 18, background: NAVY, color: '#fff', fontWeight: 900, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}>{i + 1}</div>
          <div><div style={{fontSize: size, fontWeight: 800, color: NAVY, lineHeight: 1.1}}>{en}</div>{ru && <div style={{fontSize: 20, fontWeight: 500, color: '#66728C', lineHeight: 1.15}}>{ru}</div>}</div>
        </div>
      </div>
    );
  })}</>;
}
/** the same chips stacked in a column (left edge at x) */
export function StepsV({f, at, labels, x, y, rowH = 92, col = COL.yellow, size = 26, w = 330}: {f: number; at: number[]; labels: [string, string?][]; x: number; y: number; rowH?: number; col?: string; size?: number; w?: number}) {
  let k = -1;
  at.forEach((a, i) => { if (f >= a) k = i; });
  return <>{labels.map(([en, ru], i) => {
    if (f < at[i]) return null;
    const p = pop(f, at[i], 190, 13);
    return (
      <div key={i} style={{position: 'absolute', left: x, top: y + i * rowH, width: w, transform: `translateY(-50%) scale(${p})`, transformOrigin: '0% 50%', fontFamily: FONT}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 10, background: i === k ? col : '#fff', border: `3px solid ${NAVY}`, borderRadius: 16, padding: '5px 12px 6px 8px'}}>
          <div style={{width: 36, height: 36, borderRadius: 18, background: NAVY, color: '#fff', fontWeight: 900, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}>{i + 1}</div>
          <div><div style={{fontSize: size, fontWeight: 800, color: NAVY, lineHeight: 1.1}}>{en}</div>{ru && <div style={{fontSize: 20, fontWeight: 500, color: '#66728C', lineHeight: 1.15}}>{ru}</div>}</div>
        </div>
      </div>
    );
  })}</>;
}
/** position along points [x, y, startFrame]: each leg is eased over d frames, optional hop */
export const travel = (f: number, pts: [number, number, number?][], d = 18, hop = 0): [number, number] => {
  let x = pts[0][0], y = pts[0][1], dy = 0;
  for (let i = 1; i < pts.length; i++) {
    const t = prog(f, pts[i][2] ?? 0, d);
    if (t <= 0) break;
    x = lerp(x, pts[i][0], t); y = lerp(y, pts[i][1], t); dy = Math.sin(t * Math.PI) * hop;
  }
  return [x, y - dy];
};

/** needle gauge, v 0..1 (left = low, right = high) */
export function Gauge({f, x, y, v, r = 105, en, ru, sc = 1}: {f: number; x: number; y: number; v: number; r?: number; en?: string; ru?: string; sc?: number}) {
  if (sc <= 0.001) return null;
  const a = Math.PI * (1 - clamp01(v)) + osc(f, 0.6, 0.03);
  const arc = (a0: number, a1: number, c: string) => <path d={`M ${r + Math.cos(a0) * r * 0.8} ${r - Math.sin(a0) * r * 0.8} A ${r * 0.8} ${r * 0.8} 0 0 1 ${r + Math.cos(a1) * r * 0.8} ${r - Math.sin(a1) * r * 0.8}`} stroke={c} strokeWidth={r * 0.2} fill="none" />;
  return (
    <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, transform: `scale(${sc})`, transformOrigin: '50% 100%', fontFamily: FONT, textAlign: 'center'}}>
      <svg width={2 * r} height={r + 12} style={{overflow: 'visible'}}>
        <path d={`M 0 ${r} A ${r} ${r} 0 0 1 ${2 * r} ${r} Z`} fill="#fff" stroke={NAVY} strokeWidth={6} strokeLinejoin="round" />
        {arc(Math.PI, Math.PI * 0.66, COL.green)}{arc(Math.PI * 0.66, Math.PI * 0.33, COL.yellow)}{arc(Math.PI * 0.33, 0.02, COL.red)}
        <line x1={r} y1={r} x2={r + Math.cos(a) * r * 0.78} y2={r - Math.sin(a) * r * 0.78} stroke={NAVY} strokeWidth={8} strokeLinecap="round" />
        <circle cx={r} cy={r} r={12} fill={NAVY} />
      </svg>
      {en && <div style={{fontSize: 28, fontWeight: 800, color: NAVY, marginTop: 4, whiteSpace: 'nowrap'}}>{en}</div>}
      {ru && <div style={{fontSize: 20, fontWeight: 500, color: '#66728C', whiteSpace: 'nowrap'}}>{ru}</div>}
    </div>
  );
}
/** filling bar v 0..1 */
export function Bar({x, y, v, w = 300, h = 40, col = COL.red, en, op = 1}: {x: number; y: number; v: number; w?: number; h?: number; col?: string; en?: string; op?: number}) {
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, opacity: op, fontFamily: FONT}}>
      <div style={{height: h, border: `4px solid ${NAVY}`, borderRadius: h / 2, background: '#fff', overflow: 'hidden'}}><div style={{width: `${clamp01(v) * 100}%`, height: '100%', background: col, borderRight: v > 0.02 && v < 0.98 ? `4px solid ${NAVY}` : undefined}} /></div>
      {en && <div style={{fontSize: 26, fontWeight: 800, color: NAVY, textAlign: 'center', marginTop: 4, whiteSpace: 'nowrap'}}>{en}</div>}
    </div>
  );
}
/** the child (drawn in local box w×h) breaks into two halves at frame a */
export function Split({f, a, x, y, w, h, children, fall = 1}: {f: number; a: number; x: number; y: number; w: number; h: number; children: React.ReactNode; fall?: number}) {
  const t = prog(f, a, 20);
  return <>{[0, 1].map((i) => {
    const s = i ? 1 : -1;
    return <div key={i} style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, clipPath: i ? 'polygon(52% 0, 100% 0, 100% 100%, 46% 100%, 55% 55%, 47% 35%)' : 'polygon(0 0, 52% 0, 47% 35%, 55% 55%, 46% 100%, 0 100%)', transform: `translate(${s * t * 70}px, ${t * t * 140 * fall}px) rotate(${s * t * 16}deg)`, transformOrigin: '50% 100%'}}>{children}</div>;
  })}</>;
}
/** small decaying shake offset for a hit object */
export const shake = (f: number, a: number, d = 14, amp = 10) => (f >= a && f < a + d ? Math.sin((f - a) * 2.3) * amp * (1 - (f - a) / d) : 0);
/** dashed rounded area with a title chip */
export function Zone({f, at, x, y, w, h, en, ru, col = COL.blue, op = 1}: {f: number; at: number; x: number; y: number; w: number; h: number; en?: string; ru?: string; col?: string; op?: number}) {
  if (f < at) return null;
  const p = soft(f, at, 120);
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: p * op, transform: `scale(${0.94 + 0.06 * p})`, fontFamily: FONT}}>
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}><rect x={4} y={4} width={w - 8} height={h - 8} rx={34} fill="rgba(255,255,255,0.35)" stroke={col} strokeWidth={6} strokeDasharray="20 14" strokeDashoffset={-f * 1.5} /></svg>
      {en && <div style={{position: 'absolute', left: 26, top: -24, background: col, border: `3px solid ${NAVY}`, borderRadius: 14, padding: '3px 14px 4px', whiteSpace: 'nowrap'}}><span style={{fontSize: 27, fontWeight: 800, color: '#fff'}}>{en}</span>{ru && <span style={{fontSize: 20, fontWeight: 600, color: '#fff', opacity: 0.9}}>{'  ' + ru}</span>}</div>}
    </div>
  );
}
/** side-by-side pair: dashed divider and two titles; draw the art yourself at x≈660 and x≈1260 */
export function VS({f, at, left, right, y = 290, x = 960}: {f: number; at: [number, number]; left: [string, string, string?]; right: [string, string, string?]; y?: number; x?: number}) {
  const side = ([en, ru, c]: [string, string, string?], cx: number, a: number) => {
    if (f < a) return null;
    const p = pop(f, a, 170, 12);
    return <div style={{position: 'absolute', left: cx, top: y, transform: `translate(-50%,-50%) scale(${p})`, textAlign: 'center', fontFamily: FONT, whiteSpace: 'nowrap'}}><div style={{fontSize: 52, fontWeight: 900, color: c ?? COL.blue, WebkitTextStroke: `2px ${NAVY}`, paintOrder: 'stroke fill'}}>{en}</div><div style={{fontSize: 24, fontWeight: 600, color: '#66728C'}}>{ru}</div></div>;
  };
  return <>
    {f >= at[0] && <svg style={{position: 'absolute', left: x, top: y - 40, overflow: 'visible', opacity: fadeIn(f, at[0], 10)}} width={1} height={1}><line x1={0} y1={0} x2={0} y2={560 * prog(f, at[0], 16)} stroke={NAVY} strokeOpacity={0.35} strokeWidth={5} strokeDasharray="14 12" /></svg>}
    {side(left, x - 300, at[0])}{side(right, x + 300, at[1])}
  </>;
}

/* ---- module 1 helpers, shared (Box, Cap, Note, Phone, Msg, Win, Paper, Packet, Stream) ---- */
const KGREY = '#66728C';
const ktx = (size: number, weight = 800, color: string = NAVY): React.CSSProperties => ({fontSize: size, fontWeight: weight, color, lineHeight: 1.15});
export const Box: React.FC<{x: number; y: number; w: number; h: number; bg?: string; r?: number; op?: number; bw?: number; sc?: number; rot?: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({x, y, w, h, bg = '#fff', r = 18, op = 1, bw = 5, sc = 1, rot = 0, children, style}) =>
  sc <= 0.001 || op <= 0 ? null : (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, background: bg, border: `${bw}px solid ${NAVY}`, borderRadius: r, opacity: op, boxSizing: 'border-box', transform: `scale(${sc}) rotate(${rot}deg)`, fontFamily: FONT, color: NAVY, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', overflow: 'hidden', boxShadow: '0 6px 0 rgba(33,41,63,0.10)', ...style}}>{children}</div>
  );
/** caption without a box: EN + RU */
export const Cap: React.FC<{x: number; y: number; en: string; ru?: string; sc?: number; op?: number; col?: string; size?: number; w?: number}> = ({x, y, en, ru, sc = 1, op = 1, col = NAVY, size = 26, w}) =>
  sc <= 0.001 || op <= 0 ? null : (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, 0) scale(${sc})`, transformOrigin: '50% 0%', opacity: op, textAlign: 'center', fontFamily: FONT, width: w, whiteSpace: w ? 'normal' : 'nowrap', textShadow: '0 0 6px #fff, 0 0 3px #fff'}}>
      <div style={ktx(size, 800, col)}>{en}</div>
      {ru && <div style={ktx(Math.max(20, size - 6), 600, KGREY)}>{ru}</div>}
    </div>
  );
/** white note with EN + RU */
export const Note: React.FC<{x: number; y: number; en: string; ru?: string; op?: number; sc?: number; bg?: string; size?: number}> = ({x, y, en, ru, op = 1, sc = 1, bg = '#fff', size = 26}) =>
  op <= 0 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${sc})`, opacity: op, background: bg, border: `3px solid ${NAVY}`, borderRadius: 14, padding: '5px 16px 6px', fontFamily: FONT, textAlign: 'center', whiteSpace: 'nowrap', boxShadow: '0 5px 0 rgba(33,41,63,0.10)'}}>
      <div style={ktx(size)}>{en}</div>
      {ru && <div style={ktx(20, 500, KGREY)}>{ru}</div>}
    </div>
  );
export const Phone: React.FC<{x: number; y: number; w?: number; h?: number; rot?: number; sc?: number; op?: number; screen?: string; children?: React.ReactNode}> = ({x, y, w = 340, h = 600, rot = 0, sc = 1, op = 1, screen = '#F4F7FD', children}) =>
  sc <= 0.001 || op <= 0 ? null : (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: op, transform: `rotate(${rot}deg) scale(${sc})`, background: '#2C3550', border: `6px solid ${NAVY}`, borderRadius: 46, boxSizing: 'border-box', boxShadow: '0 12px 0 rgba(33,41,63,0.12)'}}>
      <div style={{position: 'absolute', left: 14, top: 38, right: 14, bottom: 38, background: screen, borderRadius: 18, overflow: 'hidden', fontFamily: FONT, color: NAVY}}>{children}</div>
      <div style={{position: 'absolute', left: w / 2 - 46, top: 12, width: 80, height: 12, borderRadius: 6, background: '#10162A'}} />
    </div>
  );
/** chat bubble inside a phone screen */
export const Msg: React.FC<{y: number; en: string; ru?: string; sc: number; bg?: string; right?: boolean}> = ({y, en, ru, sc, bg = '#fff', right}) =>
  sc <= 0.001 ? null : (
    <div style={{position: 'absolute', [right ? 'right' : 'left']: 12, top: y, maxWidth: 270, background: bg, border: `3px solid ${NAVY}`, borderRadius: 18, padding: '7px 13px 8px', transform: `scale(${sc})`, transformOrigin: right ? '100% 0%' : '0% 0%'} as React.CSSProperties}>
      <div style={ktx(26)}>{en}</div>
      {ru && <div style={ktx(20, 500, KGREY)}>{ru}</div>}
    </div>
  );
/** browser window with an address bar */
export const Win: React.FC<{x: number; y: number; w: number; h: number; url?: string; bar?: string; sc?: number; op?: number; children?: React.ReactNode}> = ({x, y, w, h, url, bar = COL.blue, sc = 1, op = 1, children}) =>
  sc <= 0.001 || op <= 0 ? null : (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: op, transform: `scale(${sc})`, background: '#fff', border: `5px solid ${NAVY}`, borderRadius: 20, boxSizing: 'border-box', overflow: 'hidden', fontFamily: FONT, color: NAVY, boxShadow: '0 8px 0 rgba(33,41,63,0.10)'}}>
      <div style={{height: 50, background: bar, borderBottom: `4px solid ${NAVY}`, display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px'}}>
        {[0, 1, 2].map((i) => <div key={i} style={{width: 13, height: 13, borderRadius: 7, background: '#fff', border: `2px solid ${NAVY}`}} />)}
        {url && <div style={{marginLeft: 10, flex: 1, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 10, padding: '1px 10px', ...ktx(24, 700)}}>{url}</div>}
      </div>
      <div style={{position: 'absolute', left: 0, top: 50, right: 0, bottom: 0}}>{children}</div>
    </div>
  );
export const Paper: React.FC<{x: number; y: number; en: string; ru?: string; rot?: number; sc?: number; op?: number}> = ({x, y, en, ru, rot = 0, sc = 1, op = 1}) =>
  sc <= 0.001 || op <= 0 ? null : (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`, opacity: op, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 6, padding: '6px 14px 8px', fontFamily: FONT, textAlign: 'center', whiteSpace: 'nowrap', boxShadow: '0 4px 0 rgba(33,41,63,0.12)'}}>
      <div style={ktx(26)}>{en}</div>
      {ru && <div style={ktx(20, 500, KGREY)}>{ru}</div>}
      <div style={{marginTop: 5, height: 6, borderRadius: 3, background: '#D5DCE8'}} />
      <div style={{marginTop: 4, height: 6, width: '70%', borderRadius: 3, background: '#D5DCE8'}} />
    </div>
  );
export const Packet: React.FC<{x: number; y: number; bad?: boolean; s?: number; op?: number}> = ({x, y, bad, s = 1, op = 1}) =>
  op <= 0 ? null : (
    <svg style={{position: 'absolute', left: x - 22, top: y - 16, overflow: 'visible', opacity: op, transform: `scale(${s})`}} width={44} height={32}>
      {bad ? <path d="M2 16 L10 2 L20 10 L30 0 L42 14 L34 30 L22 22 L8 30 Z" fill={COL.red} stroke={NAVY} strokeWidth={3.5} strokeLinejoin="round" />
        : <><rect x={2} y={2} width={40} height={28} rx={6} fill={COL.blue} stroke={NAVY} strokeWidth={3.5} /><line x1={10} y1={12} x2={34} y2={12} stroke="#fff" strokeWidth={3} /><line x1={10} y1={20} x2={26} y2={20} stroke="#fff" strokeWidth={3} /></>}
    </svg>
  );
/** packets from (x0,y0) to (x1,y1): one every `every` frames from a to b */
export const Stream: React.FC<{f: number; a: number; b: number; x0: number; y0: number; x1: number; y1: number; every?: number; d?: number; bad?: (i: number) => boolean}> = ({f, a, b, x0, y0, x1, y1, every = 5, d = 26, bad}) => {
  const out: React.ReactNode[] = [];
  for (let s = a, i = 0; s <= Math.min(b, f); s += every, i++) {
    const q = (f - s) / d;
    if (q < 0 || q > 1) continue;
    out.push(<Packet key={i} x={lerp(x0, x1, q)} y={lerp(y0, y1, q) + Math.sin(i * 1.7) * 14 * (1 - q)} bad={bad?.(i)} op={Math.min(1, (1 - q) * 6)} />);
  }
  return <>{out}</>;
};
