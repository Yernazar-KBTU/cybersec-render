import React from 'react';
import {C, COL, NAVY, clamp01, fadeIn, osc, pop, prog, rnd, soft} from './anim';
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
