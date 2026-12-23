import React from 'react';
import tl from '../data/lm05_timeline.json';
import {LectureDef, SceneDef, B, S} from '../scenes/common';
import {Arrow, Burst, Check, FONT, Label, TermCard} from '../lib/ui';
import {C, COL, LE, NAVY, clamp01, fadeIn, lerp, osc, pop, prog, rnd, soft} from '../lib/anim';
import {Box, Cam, Cap, Ic, List, Note, Paper, Pic, Steps, Stream, Txt, shake, travel} from '../lib/kit';
import {Emo} from '../lib/Char';

/* Module 5. Wireless Network Communication. Plan: work/lecturem05/script.md */
const M = (n: string) => `lm05/${n}`;
const L1 = (n: string) => `lm01/${n}`;
const P = (n: string) => `pool/${n}`;
type K = [number, string, Emo?, [number, number]?];
const act = (f: number, ks: K[]) => {
  let pose = ks[0][1];
  let emo: Emo = ks[0][2] ?? 'neutral';
  let gaze: [number, number] | undefined = ks[0][3];
  for (const k of ks) if (f >= k[0]) { pose = k[1]; if (k[2]) emo = k[2]; if (k[3]) gaze = k[3]; }
  return {pose, emo, gaze};
};
const hopY = (f: number, a: number, h = 36) => -Math.sin(prog(f, a, 14) * Math.PI) * h;
const GREY = '#66728C';
const hr = (n: number) => rnd(n);
const tx = (size: number, weight = 800, color: string = NAVY): React.CSSProperties => ({fontSize: size, fontWeight: weight, color, lineHeight: 1.15});
const pp = (f: number, a: number) => pop(f, a, 180, 12);

/** Wi-Fi waves: arcs pulse outward from a point. angles in degrees (0 = right, -90 = up, 90 = down) */
const Waves: React.FC<{f: number; x: number; y: number; col?: string; a0?: number; a1?: number; n?: number; per?: number; r0?: number; gap?: number; op?: number; w?: number}> = ({f, x, y, col = COL.teal, a0 = -55, a1 = 55, n = 4, per = 27, r0 = 34, gap = 36, op = 1, w = 7}) => {
  if (op <= 0) return null;
  return (
    <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible', opacity: op}} width={1} height={1}>
      {Array.from({length: n}).map((_, k) => {
        const q = (f / per + k / n) % 1;
        const r = r0 + q * gap * n;
        const p = (a: number) => `${Math.cos((a * Math.PI) / 180) * r} ${Math.sin((a * Math.PI) / 180) * r}`;
        return <path key={k} d={`M ${p(a0)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p(a1)}`} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" opacity={Math.min(1, (1 - q) * 2.2)} />;
      })}
    </svg>
  );
};
/** signal meter with bars */
const Sig: React.FC<{f: number; x: number; y: number; bars: number; sc?: number; col?: string}> = ({f, x, y, bars, sc = 1, col = COL.green}) =>
  sc <= 0.001 ? null : (
    <svg style={{position: 'absolute', left: x - 55, top: y - 45, overflow: 'visible', transform: `scale(${sc})`}} width={110} height={90}>
      <rect x={-8} y={-8} width={126} height={106} rx={16} fill="#fff" stroke={NAVY} strokeWidth={4} />
      {[0, 1, 2, 3, 4].map((i) => {
        const on = i < bars;
        const hh = 16 + i * 14 + (on && i === bars - 1 ? osc(f, 0.8, 3) : 0);
        return <rect key={i} x={6 + i * 20} y={86 - hh} width={14} height={hh} rx={3} fill={on ? col : '#DDE3EE'} stroke={NAVY} strokeWidth={3} />;
      })}
    </svg>
  );
/** envelope (data); k = colour of a key badge, lk = padlock on it */
const Env: React.FC<{x: number; y: number; s?: number; rot?: number; op?: number; k?: string; lk?: boolean; bad?: boolean}> = ({x, y, s = 1, rot = 0, op = 1, k, lk, bad}) =>
  op <= 0 || s <= 0.001 ? null : (
    <svg style={{position: 'absolute', left: x - 36, top: y - 26, overflow: 'visible', opacity: op, transform: `rotate(${rot}deg) scale(${s})`}} width={72} height={52}>
      <rect x={3} y={6} width={66} height={42} rx={6} fill={bad ? '#FFE1DF' : '#fff'} stroke={NAVY} strokeWidth={4} />
      <path d="M4 8 L36 32 L68 8" fill="none" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
      {k && <><circle cx={58} cy={40} r={11} fill={k} stroke={NAVY} strokeWidth={3} /><circle cx={58} cy={40} r={3.5} fill="#fff" /></>}
      {lk && <><rect x={24} y={22} width={26} height={22} rx={4} fill={COL.yellow} stroke={NAVY} strokeWidth={3.5} /><path d="M29 22 V16 A8 8 0 0 1 45 16 V22" fill="none" stroke={NAVY} strokeWidth={3.5} /></>}
    </svg>
  );
/** speech bubble with short text */
const Say: React.FC<{x: number; y: number; t: string; sc?: number; bg?: string; size?: number; col?: string; tail?: 'l' | 'r'; op?: number}> = ({x, y, t, sc = 1, bg = '#fff', size = 30, col = NAVY, tail = 'l', op = 1}) =>
  sc <= 0.001 || op <= 0 ? null : (
    <div style={{position: 'absolute', left: x, top: y, opacity: op, transform: `translate(-50%,-100%) scale(${sc})`, transformOrigin: '50% 100%', background: bg, border: `4px solid ${NAVY}`, borderRadius: 22, padding: '4px 18px 6px', whiteSpace: 'nowrap', fontFamily: FONT, ...tx(size, 800, col)}}>
      {t}
      <div style={{position: 'absolute', bottom: -16, [tail === 'l' ? 'left' : 'right']: 22, width: 0, height: 0, borderLeft: '12px solid transparent', borderRight: '12px solid transparent', borderTop: `16px solid ${NAVY}`}} />
    </div>
  );
/** the café's Wi-Fi sign (picture) with the network name on a tag under it. (x, y) = centre of the picture */
const Sign: React.FC<{x: number; y: number; h?: number; text?: string; sc?: number; op?: number; rot?: number; hot?: boolean; tag?: boolean}> = ({x, y, h = 150, text = "Bob's Latte", sc = 1, op = 1, rot = 0, hot, tag = true}) =>
  sc <= 0.001 || op <= 0 ? null : (
    <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, opacity: op, transform: `rotate(${rot}deg) scale(${sc})`}}>
      <Pic src={M('sign')} x={0} y={0} h={h} style={hot ? {filter: 'hue-rotate(-32deg) saturate(2.4)'} : undefined} />
      {tag && <div style={{position: 'absolute', left: 0, top: h * 0.5 + 4, transform: 'translateX(-50%)', background: hot ? '#FFD9D6' : '#FFF8E0', border: `4px solid ${NAVY}`, borderRadius: 12, padding: '0 12px 2px', whiteSpace: 'nowrap', fontFamily: FONT, ...tx(26, 900, hot ? '#7A1018' : NAVY)}}>{text}</div>}
    </div>
  );
/** paper notes sheet that drops over the art at frame a: EN + RU rows appear one by one */
const Sheet: React.FC<{f: number; a: number; rows: [string, string?][]; title?: string; x?: number; y?: number; w?: number; col?: string; gap?: number; out?: number}> = ({f, a, rows, title, x = 960, y = 560, w = 1000, col = COL.blue, gap = 14, out}) => {
  if (f < a) return null;
  const p = pop(f, a, 150, 13);
  const op = out === undefined ? 1 : 1 - prog(f, out, 8);
  if (op <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, opacity: op, transform: `translateY(calc(-50% + ${(1 - p) * -520}px)) rotate(${-1.2 * (1 - 0.5 * p)}deg)`, background: '#FFFDF4', border: `5px solid ${NAVY}`, borderRadius: 14, padding: '16px 28px 8px', boxSizing: 'border-box', boxShadow: '0 14px 0 rgba(33,41,63,0.18)', fontFamily: FONT}}>
      {title && <div style={{display: 'inline-block', background: col, borderRadius: 12, padding: '3px 16px 5px', ...tx(28, 800, '#fff'), marginBottom: 10}}>{title}</div>}
      {rows.map(([en, ru], i) => {
        const q = soft(f, a + 14 + i * gap, 140);
        return (
          <div key={i} style={{display: 'flex', gap: 14, alignItems: 'center', marginBottom: 10, opacity: clamp01(q * 1.6), transform: `translateX(${(1 - q) * 60}px)`}}>
            <div style={{width: 16, height: 16, borderRadius: 8, background: [COL.blue, COL.coral, COL.teal, COL.yellow, COL.purple][i % 5], border: `3px solid ${NAVY}`, flex: 'none'}} />
            <div><div style={tx(28)}>{en}</div>{ru && <div style={tx(21, 500, GREY)}>{ru}</div>}</div>
          </div>
        );
      })}
    </div>
  );
};
/** rubber stamp with text */
const Stamp: React.FC<{f: number; at: number; x: number; y: number; t: string; ru?: string; col?: string; rot?: number; out?: number; size?: number}> = ({f, at, x, y, t, ru, col = COL.red, rot = -10, out, size = 48}) => {
  if (f < at) return null;
  const p = pop(f, at, 260, 12);
  const op = out === undefined ? 1 : 1 - prog(f, out, 8);
  return <div style={{position: 'absolute', left: x, top: y, opacity: op, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${1.8 - 0.8 * p})`, border: `7px solid ${col}`, borderRadius: 14, padding: '2px 20px 4px', fontFamily: FONT, textAlign: 'center', color: col, background: 'rgba(255,255,255,0.85)', whiteSpace: 'nowrap'}}><div style={tx(size, 900, col)}>{t}</div>{ru && <div style={tx(22, 700, col)}>{ru}</div>}</div>;
};
const Pill: React.FC<{x: number; y: number; t: string; bg?: string; sc?: number; col?: string; size?: number}> = ({x, y, t, bg = COL.green, sc = 1, col = '#fff', size = 28}) =>
  sc <= 0.001 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${sc})`, background: bg, border: `4px solid ${NAVY}`, borderRadius: 30, padding: '2px 20px 4px', whiteSpace: 'nowrap', fontFamily: FONT, ...tx(size, 900, col)}}>{t}</div>;
/** hand-drawn padlock (svg) */
const Lock: React.FC<{x: number; y: number; s?: number; col?: string; open?: boolean; spin?: number; sc?: number}> = ({x, y, s = 120, col = COL.yellow, open, spin, sc = 1}) =>
  sc <= 0.001 ? null : (
    <svg viewBox="0 0 100 120" width={s} height={s * 1.2} style={{position: 'absolute', left: x - s / 2, top: y - s * 0.6, overflow: 'visible', transform: `scale(${sc})`}}>
      <path d={open ? 'M28 52 V34 A22 22 0 0 1 72 28' : 'M28 52 V34 A22 22 0 0 1 72 34 V52'} fill="none" stroke={NAVY} strokeWidth={9} strokeLinecap="round" />
      <rect x={14} y={50} width={72} height={58} rx={10} fill={col} stroke={NAVY} strokeWidth={6} />
      {spin !== undefined ? <g transform={`translate(50 79) rotate(${spin})`}><circle r={17} fill="#fff" stroke={NAVY} strokeWidth={4} />{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-2.5} y={-15} width={5} height={7} fill={NAVY} transform={`rotate(${i * 60})`} />)}</g> : <><circle cx={50} cy={74} r={8} fill={NAVY} /><rect x={46} y={76} width={8} height={18} rx={3} fill={NAVY} /></>}
    </svg>
  );
const Q: React.FC<{x: number; y: number; sc?: number; col?: string; size?: number}> = ({x, y, sc = 1, col = COL.coral, size = 90}) =>
  sc <= 0.001 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${sc})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color: col, WebkitTextStroke: `4px ${NAVY}`, paintOrder: 'stroke fill'} as React.CSSProperties}>?</div>;

/* ================= 1 hook: two Wi-Fi signs with one name ================= */
const hook: SceneDef = {
  id: 'hook', tint: ['#FFF1DC', '#F7DDBB'],
  Stage: ({f}) => {
    const ca = C('s01.cafe'), pk = C('s01.pick'), st = C('b01.stop'), tr = C('b01.trap');
    const drop = (a: number) => 1 - pop(f, a, 120, 13);
    const t1 = clamp01((f - st) / 12), t2 = clamp01((f - (tr + 46)) / 12);
    const sx = f < st ? 1 : f < tr + 46 ? Math.abs(Math.cos(Math.PI * t1)) : Math.abs(Math.cos(Math.PI * t2));
    const red = f >= st + 6 && f < tr + 52;
    const sw = f >= st + 14 && f < st + 60 ? Math.sin((f - st) * 0.5) * 6 * (1 - (f - st - 14) / 46) : 0;
    const tap = prog(f, pk - 8, 10);
    return (
      <>
        <Pic src={M('cafe')} x={900} y={650} h={400} sc={soft(f, 0, 120)} />
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
          <line x1={640} y1={262} x2={1220} y2={262} stroke={NAVY} strokeWidth={8} strokeLinecap="round" opacity={fadeIn(f, ca, 8)} />
        </svg>
        <Sign x={760} y={370 + drop(ca) * -220} h={170} sc={f >= ca ? 1 : 0} />
        <div style={{position: 'absolute', left: 1050, top: 370 + drop(ca + 8) * -220, width: 0, height: 0, transform: `rotate(${sw}deg) scaleX(${f >= ca + 8 ? Math.max(sx, 0.001) : 0.001})`}}>
          <Sign x={0} y={0} h={170} hot={red} />
          {red && <Pic src={L1('hacker')} x={74} y={-30} h={96} sc={pop(f, st + 8, 200, 12)} />}
        </div>
        <Sig f={f} x={560} y={400} bars={2} sc={pp(f, ca + 16)} col={COL.coral} />
        <Sig f={f} x={1290} y={400} bars={4} sc={pp(f, ca + 24)} />
        <Waves f={f} x={760} y={330} a0={-150} a1={-30} n={3} r0={110} gap={14} w={5} op={fadeIn(f, ca + 6, 8)} col={COL.coral} />
        <Waves f={f} x={1050} y={330} a0={-150} a1={-30} n={4} r0={110} gap={14} w={6} op={fadeIn(f, ca + 14, 8)} />
        <Ic n="laptop" x={1610} y={800} s={120} rot={-6} sc={pp(f, 0)} />
        <Pic src={P('l15_6')} x={1100 + (1 - tap) * 70} y={450 + (1 - tap) * 120 - Math.sin(tap * Math.PI) * 12} h={150} rot={-20} op={f >= pk - 8 && f < pk + 40 ? 1 : 0} />
        <Burst f={f} at={pk} x={1050} y={380} r={70} color={COL.green} n={8} />
        {f >= pk + 4 && f < pk + 56 && (() => { const q = prog(f, pk + 4, 40); return <Pill x={lerp(1050, 1610, q)} y={lerp(420, 730, q) - Math.sin(q * Math.PI) * 120} t="Connected" />; })()}
        <Pill x={1610} y={710} t="Connected ✓" sc={pp(f, pk + 46)} />
        <Q x={1050} y={250} sc={f >= tr ? pop(f, tr, 220, 10) * (1 - prog(f, tr + 80, 10)) : 0} col={COL.red} size={170} />
        <Label f={f} at={tr + 4} x={1050} y={780} en="Trap?" ru="ловушка?" color={COL.red} out={tr + 80} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'idle', 'neutral', [900, 520]], [C('b01.stop'), 'point', 'worried', [1050, 380]], [C('b01.trap'), 'explain', 'worried', [1050, 380]]])),
  stu: (f) => S({jump: hopY(f, C('s01.pick'), 36), ...act(f, [[0, 'idle', 'neutral', [800, 500]], [C('s01.cafe'), 'think', 'think', [900, 340]], [C('s01.pick'), 'thumb', 'happy', [1050, 380]], [C('b01.stop'), 'panic', 'surprised', [1050, 380]], [C('b01.trap') + 20, 'shrug', 'worried', [1050, 380]]])}),
};

/* ================= 2 wlan: wireless vs wired LAN ================= */
const wlan: SceneDef = {
  id: 'wlan', tint: ['#E3F1FF', '#C9E3F8'],
  Stage: ({f}) => {
    const w0 = C('b02.wlan'), sd = C('b02.std'), ap = C('b02.ap'), wl = C('b02.wall'), end = LE('b02');
    const tb = end + 6, fr = end + 128;
    const room = 1 - prog(f, tb - 6, 10);
    const bricks: React.ReactNode[] = [];
    for (let r = 0; r < 10; r++) for (let c = 0; c < 2; c++) bricks.push(<rect key={r * 2 + c} x={1290 + c * 32 + (r % 2) * 16} y={330 + r * 37} width={32} height={37} fill={r % 2 ? '#D88B63' : '#E29A72'} stroke="#9B5A3A" strokeWidth={2.5} />);
    const tbl: [string, string, string, string][] = [['Media access', 'доступ к среде', 'Collision avoidance', 'Collision detection'], ['Availability', 'кто может войти', 'Anyone in range with a wireless NIC', 'Cable needed'], ['Interference', 'помехи', 'Yes', 'Minimal'], ['Regulation', 'регулирование', 'Differs by country', 'IEEE standard']];
    const fields: [string, string, string][] = [['Frame Control', 'type, security', COL.blue], ['Duration', 'time to next frame', COL.teal], ['Address 1', 'receiver', COL.coral], ['Address 2', 'sender', COL.yellow], ['Address 3', 'gateway', COL.purple], ['Sequence Control', 'order, fragments', COL.green], ['Address 4', 'ad hoc only', '#C9D3E8'], ['Payload', 'data', '#fff'], ['FCS', 'error check', COL.coral]];
    return (
      <>
        <TermCard f={f} at={w0} out={tb} term="WLAN — wireless LAN" def="A local network that works by radio waves instead of a cable." ru="локальная сеть по радио" small />
        <Cam f={f} k={[[wl - 4, {s: 1.07, x: -170}], [tb - 8, {s: 1, x: 0}]]} d={34}>
          <div style={{opacity: room}}>
            <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: soft(f, w0, 110)}} width={1} height={1}>
              <rect x={400} y={320} width={890} height={380} fill="#F7FAFF" stroke={NAVY} strokeWidth={6} />
              <rect x={400} y={700} width={1300} height={26} fill="#B8C3D9" stroke={NAVY} strokeWidth={5} />
              {bricks}
              <rect x={1290} y={330} width={64} height={370} fill="none" stroke={NAVY} strokeWidth={6} />
              <path d="M1354 726 H1700 V760 H1354 Z" fill="#9DA9BF" stroke={NAVY} strokeWidth={4} />
              <path d="M590 640 H700" stroke={NAVY} strokeWidth={9} strokeLinecap="round" />
              <path d="M590 640 H700" stroke={COL.yellow} strokeWidth={4} strokeLinecap="round" strokeDasharray="12 14" strokeDashoffset={-f * 1.6} />
            </svg>
            <Pic src={P('l04_6')} x={520} y={600} h={190} sc={pp(f, w0 + 6)} />
            <Ic n="sw" x={770} y={630} s={150} sc={pp(f, w0 + 12)} />
            <Cap x={640} y={742} en="802.3 Ethernet — cable" ru="провод" sc={pp(f, sd + 10)} size={26} />
            <Ic n="laptop" x={1050} y={620} s={150} sc={pp(f, w0 + 18)} />
            <Waves f={f} x={1050} y={600} col={COL.teal} a0={-50} a1={50} n={7} r0={70} gap={34} op={fadeIn(f, w0 + 24, 8)} />
            <Pic src={L1('router')} x={1050} y={440} h={170} sc={pp(f, ap)} />
            <Cap x={1050} y={330} en="Access point (AP)" ru="точка доступа вместо switch" sc={pp(f, ap + 10)} />
            <Cap x={770} y={545} en="switch" sc={pp(f, ap + 14)} size={26} />
            <Burst f={f} at={sd} x={1050} y={745} r={110} color={COL.yellow} n={10} />
            <div style={{position: 'absolute', left: 1050, top: 765, transform: `translate(-50%,-50%) rotate(-4deg) scale(${f >= sd ? 1.75 - 0.75 * pop(f, sd, 260, 12) : 0})`, background: COL.blue, border: `6px solid ${NAVY}`, borderRadius: 16, padding: '2px 22px 4px', fontFamily: FONT, ...tx(46, 900, '#fff')}}>IEEE 802.11</div>
            <Pill x={640} y={470} t="802.3" bg="#9DA9BF" sc={pp(f, sd + 8)} />
            <Note x={1010} y={840} en="same 802 LAN/MAN family" ru="одна семья стандартов" sc={pp(f, sd + 22)} />
            <Pic src={M('van')} x={1560 + (1 - prog(f, wl + 14, 40)) * 260} y={640} h={190} sc={f >= wl + 8 ? 1 : 0} />
            <Waves f={f} x={1360} y={600} col={COL.teal} a0={-45} a1={45} n={4} r0={20} gap={42} op={fadeIn(f, wl, 10)} />
            <Ic n="eye" x={1580} y={500} s={70} sc={pp(f, wl + 54)} />
            <Cap x={1500} y={780} en="RF reaches outside the building" ru="радио слышно и снаружи" sc={pp(f, wl + 24)} />
          </div>
        </Cam>
        {f >= tb && f < fr + 4 && (
          <div style={{position: 'absolute', left: 960, top: 560, transform: `translate(-50%,-50%) scale(${pop(f, tb, 150, 13)})`, opacity: 1 - prog(f, fr - 6, 8), width: 1080, background: '#fff', border: `5px solid ${NAVY}`, borderRadius: 18, overflow: 'hidden', fontFamily: FONT}}>
            <div style={{display: 'flex', background: NAVY, padding: '8px 14px'}}>
              <div style={{width: 250}} />
              <div style={{flex: 1, ...tx(30, 900, COL.yellow)}}>802.11 WLAN</div>
              <div style={{flex: 1, ...tx(30, 900, '#BFD0F2')}}>802.3 Ethernet</div>
            </div>
            {tbl.map(([en, ru, a, b], i) => (
              <div key={i} style={{display: 'flex', alignItems: 'center', padding: '8px 14px', borderTop: `3px solid ${NAVY}`, background: i % 2 ? '#F2F6FD' : '#fff', opacity: fadeIn(f, tb + 8 + i * 16, 8), transform: `translateX(${(1 - fadeIn(f, tb + 8 + i * 16, 10)) * 50}px)`}}>
                <div style={{width: 250}}><div style={tx(26)}>{en}</div><div style={tx(20, 500, GREY)}>{ru}</div></div>
                <div style={{flex: 1, ...tx(26, 700)}}>{a}</div>
                <div style={{flex: 1, ...tx(26, 700, '#3C4660')}}>{b}</div>
              </div>
            ))}
          </div>
        )}
        {f >= fr && (
          <>
            <Cap x={960} y={262} en="802.11 frame" ru="как Ethernet, но полей больше: header · payload · FCS" sc={pp(f, fr)} size={32} />
            {fields.map(([en, hint, col], i) => (
              <div key={i} style={{position: 'absolute', left: 405 + (i < 5 ? i : i - 5) * 232 + (i < 5 ? 0 : 116), top: i < 5 ? 390 : 570, width: 220, transform: `scale(${pp(f, fr + 6 + i * 5)})`, transformOrigin: '50% 0%', fontFamily: FONT, textAlign: 'center'}}>
                <div style={{height: 84, background: col, border: `4px solid ${NAVY}`, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', ...tx(28, 800), padding: 4, boxSizing: 'border-box'}}>{en}</div>
                <div style={{...tx(22, 500, GREY), marginTop: 8}}>{hint}</div>
              </div>
            ))}
            <Cap x={600} y={355} en="Header fields" sc={pp(f, fr + 30)} size={26} col={COL.blue} />
            <Cap x={1100} y={535} en="Payload + FCS" ru="данные и проверка" sc={pp(f, fr + 40)} size={26} col={COL.coral} />
            <Note x={960} y={810} en="Battery devices: a wireless NIC drains the battery" ru="беспроводная сетевая карта быстро садит батарею" sc={pp(f, fr + 62)} />
          </>
        )}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [1050, 600]], [C('b02.ap'), 'point', 'neutral', [1050, 430]], [C('b02.wall'), 'explain', 'worried', [1500, 650]], [LE('b02') + 10, 'point', 'happy', [960, 560]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [1050, 600]], [C('b02.std'), 'think', 'think', [1050, 700]], [C('b02.wall') + 10, 'panic', 'surprised', [1500, 650]], [LE('b02') + 10, 'idle', 'neutral', [960, 560]]])),
};

/* ================= 3 csma: polite dinner table ================= */
const csma: SceneDef = {
  id: 'csma', tint: ['#FFEBDD', '#FBD3B8'],
  Stage: ({f}) => {
    const on = C('b03.one'), de = C('b03.deaf'), ca = C('b03.ca'), tb = C('s02.table'), ye = C('b04.yes'), li = C('b04.listen'), rt = C('b04.rts'), ct = C('b04.cts'), sn = C('b04.send'), ak = C('b04.ack');
    const LX = [640, 800, 960], LY = [585, 530, 585];
    const dim = (i: number) => (f >= on && f < de ? (i === 1 ? 1 : 0.4) : 1);
    const RX = 1230, RY = 600;
    const flag = (x: number, y: number, col: string, p: number) => p > 0.01 && (
      <g transform={`translate(${x} ${y}) scale(${p})`}>
        <line x1={0} y1={0} x2={0} y2={-70} stroke={NAVY} strokeWidth={6} strokeLinecap="round" />
        <path d={`M0 -70 L${74 + Math.sin(f * 0.3) * 4} -56 L0 -40 Z`} fill={col} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
      </g>
    );
    const ackQ = prog(f, ak, 24);
    const replay = f >= ak + 70;
    const hideTop = 1 - prog(f, ye - 4, 8);
    return (
      <>
        <TermCard f={f} at={ca} term="CSMA/CA — collision avoidance" def="Wi-Fi does not detect collisions: it avoids them." ru="не ловит столкновения, а избегает их" small />
        <Pic src={M('table')} x={800} y={620} h={400} sc={soft(f, on - 8, 110)} />
        {[0, 1, 2].map((i) => <Ic key={i} n="laptop" x={LX[i]} y={LY[i] + (f >= de && f < ca && i !== 1 ? shake(f, de + 4, 22, 5) : 0)} s={105} sc={pp(f, on + i * 5)} op={dim(i)} />)}
        <Pic src={L1('router')} x={RX} y={RY} h={150} sc={pp(f, on + 14)} />
        <Waves f={f} x={RX} y={RY - 30} col={COL.teal} a0={-170} a1={-100} n={3} r0={50} gap={22} w={5} op={fadeIn(f, on + 14, 8)} />
        <Cap x={RX} y={RY + 85} en="Router (host)" sc={pp(f, on + 14)} size={26} />
        {f >= on && f < de && <Say x={LX[1] + 20} y={LY[1] - 55} t="Hello!" sc={pp(f, on + 2)} />}
        {f >= de && f < ca + 40 && (
          <>
            <Say x={LX[0] + 40} y={LY[0] - 60} t="Hi!" sc={pp(f, de) * (1 - prog(f, ca + 30, 8))} />
            <Say x={LX[2] - 20} y={LY[2] - 60} t="Hey!" sc={pp(f, de + 2) * (1 - prog(f, ca + 30, 8))} tail="r" />
            <Burst f={f} at={de + 14} x={800} y={440} r={90} color={COL.red} n={10} />
            {[0, 2].map((i) => (
              <svg key={i} style={{position: 'absolute', left: LX[i] - 50, top: LY[i] - 118, overflow: 'visible', opacity: fadeIn(f, de + 16, 6) * (1 - prog(f, ca + 30, 8))}} width={100} height={60}>
                <path d="M10 56 A40 40 0 0 1 90 56" fill="none" stroke={NAVY} strokeWidth={8} strokeLinecap="round" /><rect x={0} y={42} width={22} height={30} rx={9} fill={COL.red} stroke={NAVY} strokeWidth={4} /><rect x={78} y={42} width={22} height={30} rx={9} fill={COL.red} stroke={NAVY} strokeWidth={4} />
              </svg>
            ))}
            <Cap x={800} y={800} en="can't hear while sending" ru="передавая, не слышит" sc={pp(f, de + 20)} col={COL.red} />
          </>
        )}
        <Note x={1400} y={330} en="Half-duplex: one talks at a time" ru="говорит только один" sc={pp(f, on + 6) * hideTop * (1 - prog(f, ca - 4, 6))} />
        <Note x={1400} y={430} en="Shared media: one radio channel" ru="один радиоканал на всех" sc={pp(f, on + 22) * hideTop} />
        {f >= ca && (
          <div style={{position: 'absolute', left: 1400, top: 330, transform: `translate(-50%,-50%) scale(${pp(f, ca + 20)})`, opacity: hideTop}}>
            <Note x={0} y={0} en="CSMA/CD — detection" ru="обнаружение столкновений: проводной Ethernet" bg="#E3E8F1" />
            <svg style={{position: 'absolute', left: -230, top: -40, overflow: 'visible', opacity: fadeIn(f, ca + 34, 6)}} width={460} height={80}><line x1={4} y1={40} x2={456} y2={40} stroke={COL.red} strokeWidth={8} strokeLinecap="round" /></svg>
          </div>
        )}
        {f >= tb && f < ye + 30 && <Say x={1050} y={380} t="Shh!" sc={pp(f, tb + 4)} bg={COL.yellow} />}
        {f >= li && (
          <>
            <svg style={{position: 'absolute', left: LX[1] - 44, top: LY[1] - 215, overflow: 'visible', opacity: fadeIn(f, li, 6) * (1 - prog(f, rt - 4, 6))}} width={90} height={110}>
              <path d="M45 6 C10 6 8 40 22 56 C30 66 28 80 42 82 C58 84 60 66 52 60 C70 50 84 8 45 6 Z" fill="#F7C9A0" stroke={NAVY} strokeWidth={5} /><path d="M40 28 C30 28 34 48 46 48" fill="none" stroke={NAVY} strokeWidth={4} />
            </svg>
            <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: fadeIn(f, li, 6)}} width={1} height={1}>
              <line x1={LX[1] + 60} y1={LY[1] + 60} x2={RX - 80} y2={RY + 70} stroke={f < rt ? '#9DA9BF' : COL.green} strokeWidth={8} strokeDasharray="14 12" strokeDashoffset={-f * 1.4} strokeLinecap="round" />
            </svg>
            <Note x={1020} y={730} en="idle?" ru="тихо?" sc={pp(f, li + 6) * (f < rt ? 1 : 0)} />
          </>
        )}
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
          {flag(LX[1] + 40, LY[1] - 70, COL.yellow, pop(f, rt, 190, 12))}
          {flag(RX, RY - 90, COL.green, pop(f, ct, 190, 12))}
        </svg>
        {f >= rt && f < sn + 20 && <Note x={900} y={330} en="RTS — ready to send" ru="прошу слово" sc={pp(f, rt)} bg="#FFF3C4" />}
        {f >= ct && f < sn + 20 && <Note x={1260} y={430} en="CTS — clear to send" ru="говори" sc={pp(f, ct)} bg="#DDF3D6" />}
        {f >= sn && f < ak + 6 && [0, 1, 2].map((i) => { const q = prog(f, sn + i * 9, 26); return q > 0 && q < 1 ? <Env key={i} x={lerp(LX[1] + 20, RX - 20, q)} y={lerp(LY[1] - 30, RY - 20, q) - Math.sin(q * Math.PI) * 60} s={0.75} /> : null; })}
        {f >= ak && !replay && (
          <>
            <Pill x={lerp(RX, LX[1] + 30, ackQ)} y={lerp(RY - 80, LY[1] - 90, ackQ)} t="ACK" bg={COL.green} sc={ackQ < 1 ? 1 : 0} />
            <Check f={f} at={ak + 22} x={LX[1]} y={LY[1] - 130} size={90} />
          </>
        )}
        {replay && (
          <>
            <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: fadeIn(f, ak + 70, 8)}} width={1} height={1}>
              <path d={`M ${LX[1] - 70} ${LY[1] - 130} C ${LX[1] - 190} ${LY[1] - 260} ${LX[1] + 90} ${LY[1] - 270} ${LX[1] + 5} ${LY[1] - 135}`} fill="none" stroke={COL.red} strokeWidth={9} strokeLinecap="round" />
              <path d={`M ${LX[1] - 10} ${LY[1] - 160} L ${LX[1] + 8} ${LY[1] - 132} L ${LX[1] + 34} ${LY[1] - 152}`} fill="none" stroke={COL.red} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <Cap x={800} y={262} en="no ACK → restart" ru="заново" col={COL.red} sc={pp(f, ak + 72)} />
            <Note x={1350} y={330} en="no CTS → wait a random time" ru="нет CTS — ждать случайное время" sc={pp(f, ak + 90)} />
            <svg style={{position: 'absolute', left: 1330, top: 400, overflow: 'visible', transform: `rotate(${prog(f, ak + 90, 30) * 540}deg)`, opacity: fadeIn(f, ak + 90, 6)}} width={80} height={80}><rect x={4} y={4} width={72} height={72} rx={14} fill="#fff" stroke={NAVY} strokeWidth={5} />{[[22, 22], [58, 58], [40, 40], [58, 22], [22, 58]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={6} fill={NAVY} />)}</svg>
          </>
        )}
        <Steps f={f} at={[li, rt, ct, sn, ak]} labels={[['Listen', 'тихо?'], ['RTS', 'прошу слово'], ['CTS', 'говори'], ['Send', 'отправка'], ['ACK', 'подтверждение']]} x={960} y={900} w={1160} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [800, 560]], [C('b03.deaf'), 'think', 'worried', [800, 520]], [C('b03.ca'), 'explain', 'neutral', [1400, 330]], [C('b04.yes'), 'point', 'happy', [800, 560]], [C('b04.cts'), 'point', 'neutral', [1230, 560]], [C('b04.ack'), 'cheer', 'happy', [960, 500]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [800, 560]], [C('b03.deaf'), 'panic', 'surprised', [800, 440]], [C('s02.table'), 'hand', 'happy', [800, 560]], [C('b04.yes'), 'idle', 'happy', [800, 560]], [C('b04.ack'), 'thumb', 'happy', [1230, 560]]])),
};

/* ================= 4 join: discover, authenticate, associate ================= */
const join: SceneDef = {
  id: 'join', tint: ['#DFF6EA', '#BFE8D3'],
  Stage: ({f}) => {
    const th = C('b05.three'), di = C('b05.disc'), au = C('b05.auth'), as = C('b05.assoc'), end = LE('b05'), nt = end + 24;
    const art = 1 - prog(f, nt - 4, 10);
    const [lx, ly] = travel(f, [[470, 700], [560, 700, di - 6], [960, 700, au - 14], [1360, 700, as - 14]], 26, 28);
    const open = prog(f, au + 24, 16);
    return (
      <>
        <TermCard f={f} at={th} out={nt - 6} term="Join a WLAN: 3 steps" def="Every client must pass the same three steps before it can send data." ru="три шага подключения" small />
        <div style={{opacity: art}}>
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
            <path d="M420 742 Q760 690 960 742 T1520 742" fill="none" stroke="#B9A486" strokeWidth={34} strokeLinecap="round" opacity={0.7 * prog(f, th, 30)} />
            <path d="M420 742 Q760 690 960 742 T1520 742" fill="none" stroke="#FFF" strokeWidth={5} strokeDasharray="4 22" strokeLinecap="round" opacity={prog(f, th, 30)} />
          </svg>
          <Sign x={560} y={520} h={230} sc={f >= th + 8 ? pp(f, th + 8) : 0} tag={false} />
          <Waves f={f} x={560} y={700} a0={-125} a1={-55} n={3} r0={30} gap={24} op={fadeIn(f, di, 8)} />
          <Pic src={L1('magnifier')} x={660 + osc(f, 1.6, 6)} y={620} h={150} rot={-15} sc={pp(f, di)} />
          <Pic src={P('l15_2')} x={960} y={540} h={270} sc={f >= th + 14 ? pp(f, th + 14) : 0} style={{transform: `scaleX(${1 - 0.7 * open})`, transformOrigin: '0% 50%'}} />
          <Pic src={L1('router')} x={1085} y={650} h={110} sc={pp(f, au)} />
          <Paper x={lerp(890, 1030, prog(f, au + 6, 18))} y={lerp(690, 640, prog(f, au + 6, 18)) - 40} en="password" ru="пароль" sc={pp(f, au) * (1 - prog(f, au + 26, 8))} rot={-6} />
          <Check f={f} at={au + 28} x={960} y={400} size={90} />
          <Note x={960} y={300} en="open or shared key" ru="открытый или общий ключ" sc={pp(f, au + 20)} size={24} />
          <Pic src={M('table')} x={1360} y={600} h={230} sc={f >= th + 20 ? pp(f, th + 20) : 0} />
          <div style={{position: 'absolute', left: 1360, top: 470 + (1 - pp(f, as + 20)) * -120, transform: 'translate(-50%,-50%)', opacity: pp(f, as + 20) > 0.05 ? 1 : 0}}><Pill x={0} y={0} t="AID 1" bg={COL.purple} /></div>
          <Note x={1240} y={385} en="AP MAC (BSSID)" sc={pp(f, as + 34)} />
          <Note x={1490} y={385} en="client MAC" sc={pp(f, as + 38)} />
          <Arrow f={f} at={as + 44} x1={1350} y1={425} x2={1420} y2={425} width={6} head={14} />
          <Ic n="laptop" x={lx} y={ly - 70} s={120} rot={f >= as + 10 ? 0 : osc(f, 0.5, 5)} />
          <Cap x={540} y={800} en="1 Discover — find the AP" ru="найти сеть" w={360} sc={pp(f, di)} />
          <Cap x={960} y={800} en="2 Authenticate — prove you may join" ru="доказать право" w={460} sc={pp(f, au)} />
          <Cap x={1420} y={800} en="3 Associate — get your place" ru="занять место" w={360} sc={pp(f, as)} />
        </div>
        <Sheet f={f} a={nt} title="Both sides must agree on" gap={22} rows={[['SSID — network name', 'имя сети'], ['Password', 'пароль'], ['Network mode: 802.11a/b/g/n/ac/ad', 'или Mixed mode: сразу несколько стандартов'], ['Security mode: WEP, WPA, WPA2', 'ставь самый высокий'], ['Channel: frequency band', 'авто или вручную']]} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [960, 600]], [C('b05.disc'), 'point', 'neutral', [560, 560]], [C('b05.auth'), 'point', 'neutral', [960, 540]], [C('b05.assoc'), 'point', 'happy', [1360, 600]], [LE('b05') + 24, 'explain', 'neutral', [960, 560]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [470, 700]], [C('b05.disc'), 'think', 'think', [560, 600]], [C('b05.auth'), 'hand', 'neutral', [960, 540]], [C('b05.assoc') + 20, 'thumb', 'happy', [1360, 600]]])),
};

/* ================= 5 scan: SSID, passive vs active ================= */
const scan: SceneDef = {
  id: 'scan', tint: ['#EDE6FB', '#D9CCF4'],
  Stage: ({f}) => {
    const ss = C('b06.ssid'), pa = C('b06.pas'), ac = C('b06.act'), rs = C('b06.resp'), sm = C('s03.sum');
    const passive = f >= pa && f < ac;
    const q = (n: number) => ((f - pa + n * 22) % 66) / 66;
    return (
      <>
        <Sign x={720} y={430} h={300} sc={soft(f, ss, 120)} />
        <Pill x={720} y={690} t="SSID — network name" bg={COL.blue} sc={pp(f, ss + 6)} />
        <Cap x={720} y={715} en="имя сети" sc={pp(f, ss + 6)} size={26} />
        <Pic src={L1('router')} x={720} y={800} h={120} sc={pp(f, ss + 12)} />
        <Note x={1430} y={300} en="Big firms: each SSID = one VLAN" ru="у больших компаний" sc={pp(f, ss + 18)} />
        <Note x={1430} y={390} en="Many APs can share one SSID" ru="одно имя на много точек" sc={pp(f, ss + 30)} />
        <Ic n="laptop" x={1370} y={745} s={175} sc={pp(f, pa - 20)} />
        {passive && (
          <>
            <Waves f={f} x={780} y={800} col={COL.purple} a0={-50} a1={50} n={5} r0={50} gap={42} />
            {(() => { const t = ((f - pa) % 60) / 60; return <div style={{position: 'absolute', left: lerp(930, 1140, t), top: 760 - Math.sin(t * Math.PI) * 50, transform: 'translate(-50%,-50%)', opacity: Math.min(1, t * 8, (1 - t) * 5)}}><Box x={0} y={0} w={270} h={74} r={12} bw={4} bg="#FFF3C4"><div style={{...tx(22, 800), padding: '0 4px', textAlign: 'center', lineHeight: 1.1, marginTop: 6}}>Beacon: SSID<br />standards · security</div></Box></div>; })()}
            <Cap x={1110} y={835} en="Passive mode: AP broadcasts beacons" ru="точка сама рассылает beacon, вывеску с именем" sc={pp(f, pa + 6)} w={640} />
            <Ic n="eye" x={1370} y={630} s={70} sc={pp(f, pa + 20)} />
          </>
        )}
        {f >= ac && (
          <>
            {[0, 1, 2].map((i) => { const t = prog(f, ac + 8 + i * 30, 28); return <div key={i} style={{position: 'absolute', left: lerp(1120, 930, t), top: lerp(740, 765, t) - (i - 1) * 30 * Math.sin(t * Math.PI), transform: 'translate(-50%,-50%)', opacity: Math.min(1, t * 8, (1 - t) * 6)}}><Box x={0} y={0} w={290} h={78} r={12} bw={4} bg="#E3F1FF"><div style={{...tx(22, 800), textAlign: 'center', lineHeight: 1.1, marginTop: 8}}>Probe request:<br />Bob's Latte? · standards</div></Box></div>; })}
            <Cap x={1110} y={835} en="Active mode: client asks" ru="клиент спрашивает на нескольких каналах" sc={pp(f, ac + 6)} w={640} op={1 - prog(f, rs + 4, 6)} />
            {f >= rs && <div style={{position: 'absolute', left: lerp(930, 1130, prog(f, rs, 34)), top: lerp(765, 745, prog(f, rs, 34)) - Math.sin(prog(f, rs, 34) * Math.PI) * 60, transform: 'translate(-50%,-50%)', opacity: Math.min(1, (1 - prog(f, rs + 26, 10)) * 3)}}><Box x={0} y={0} w={330} h={78} r={12} bw={4} bg="#DDF3D6"><div style={{...tx(22, 800), textAlign: 'center', lineHeight: 1.1, marginTop: 8}}>Probe response:<br />SSID · standards · security</div></Box></div>}
            <Note x={1300} y={480} en="Needed when beacons are off" sc={pp(f, rs + 6)} />
          </>
        )}
        {f >= rs + 22 && <Note x={1280} y={570} en="Probe without SSID lists nearby networks" sc={pp(f, rs + 22)} size={24} />}
        {f >= sm && (
          <div style={{position: 'absolute', left: 1000, top: 320, transform: `translate(-50%,-50%) scale(${pp(f, sm + 4)})`, width: 250, height: 100, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 24}}>
            <Pic src={M('sign')} x={62} y={50} h={80} />
            <div style={{position: 'absolute', left: 120, top: 16, ...tx(54, 900, COL.purple)}}>|</div>
            <div style={{position: 'absolute', left: 160, top: 8, ...tx(70, 900, COL.coral)}}>?</div>
          </div>
        )}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [720, 430]], [C('b06.pas'), 'point', 'neutral', [1000, 700]], [C('b06.act'), 'explain', 'neutral', [1230, 730]], [C('s03.sum'), 'cheer', 'happy', [1500, 400]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [720, 430]], [C('b06.pas'), 'think', 'think', [1300, 740]], [C('b06.act'), 'hand', 'neutral', [1230, 730]], [C('s03.sum'), 'hand', 'happy', [720, 430]]])),
};

/* ================= 6 wlc: autonomous APs vs controller ================= */
const wlc: SceneDef = {
  id: 'wlc', tint: ['#FFF6D2', '#FBE59A'],
  Stage: ({f}) => {
    const ho = C('b07.home'), au = C('b07.auto'), wc = C('b07.wlc'), lw = C('b07.lwap'), bs = C('s04.boss');
    const XS = [510, 760, 1010, 1260, 1510];
    const street = prog(f, au, 22);
    const press = wc + 50;
    const green = f >= press + 8;
    const lwap = f >= lw;
    return (
      <>
        <TermCard f={f} at={wc} term="WLC — Wireless LAN Controller" def="One device that configures and monitors all access points at once." ru="управляет всеми точками сразу" small />
        <Cam f={f} k={[[0, {s: 1.12}], [au, {s: 1}]]} d={34}>
          <div style={{opacity: 1 - street}}>
            <Pic src={P('l02_2')} x={620} y={560} h={300} sc={soft(f, ho, 110)} />
            <Pic src={L1('router')} x={850} y={650} h={190} sc={pp(f, ho + 8)} />
            <Waves f={f} x={850} y={610} col={COL.teal} a0={-60} a1={60} n={4} r0={60} gap={30} op={fadeIn(f, ho + 12, 8)} />
            <Cap x={960} y={790} en="Home wireless router = router + switch + AP" ru="дома всё в одном" sc={pp(f, ho + 12)} w={900} />
            <Note x={1430} y={400} en="WLAN = APs + clients" ru="клиенты с беспроводными картами" sc={pp(f, ho + 28)} />
          </div>
          {XS.map((x, i) => {
            const a = au + 4 + i * 5;
            const turn = f >= au + 20 + i * 24 && f < au + 44 + i * 24;
            return (
              <React.Fragment key={i}>
                <Pic src={M('cafe')} x={x} y={725} h={165} sc={f >= au ? pp(f, a) : 0} />
                <Pic src={L1('router')} x={x} y={600} h={70} sc={f >= au ? pp(f, a + 6) : 0} />
                {!lwap && <Ic n="gear" x={x + 60} y={590} s={56} rot={turn ? f * 9 : 0} sc={f >= au ? pp(f, a + 8) : 0} op={1 - prog(f, lw, 6)} />}
                {lwap && <Pill x={x} y={560} t="LWAP" bg={COL.blue} size={22} sc={pp(f, lw + 4 + i * 3)} />}
                {green && <svg style={{position: 'absolute', left: x, top: 600, overflow: 'visible', opacity: f < lw ? 1 - prog(f, press + 30, 20) : 0}} width={1} height={1}><circle r={30 + prog(f, press + 8, 20) * 24} fill="none" stroke={COL.green} strokeWidth={7} /></svg>}
              </React.Fragment>
            );
          })}
          <Ic n="clock" x={1480} y={410} s={110} sc={pp(f, au + 20) * (1 - prog(f, wc, 8))} rot={f * 3} />
          <Cap x={960} y={830} en="Autonomous APs — configured one by one" ru="каждую настраивают отдельно" sc={pp(f, au + 12) * (1 - prog(f, wc - 4, 8))} w={900} />
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
            {XS.map((x, i) => <path key={i} d={`M 1010 480 C 1010 560 ${x} 520 ${x} 585`} fill="none" stroke={NAVY} strokeWidth={6} strokeLinecap="round" opacity={prog(f, wc + 6 + i * 3, 12)} strokeDasharray={lwap ? '12 12' : undefined} strokeDashoffset={-f * 1.5} />)}
          </svg>
          <Pic src={M('console')} x={1010} y={390} h={250} sc={f >= wc ? pp(f, wc) : 0} />
          <Pic src={P('l15_6')} x={1135} y={470 - Math.sin(prog(f, press - 12, 20) * Math.PI) * 40} h={110} rot={-30} op={f >= wc + 20 && f < press + 40 ? 1 : 0} />
          <Burst f={f} at={press} x={1055} y={420} r={90} color={COL.green} n={10} />
          {lwap && XS.map((x, i) => <Stream key={i} f={f} a={lw + 20 + i * 4} b={lw + 400} x0={x} y0={585} x1={1010} y1={490} every={26} d={30} />)}
          <Note x={1500} y={340} en="SSIDs + authentication set on the WLC" sc={pp(f, wc + 16)} size={24} />
          <Cap x={960} y={830} en="LWAP — lightweight AP: only forwards data" ru="только передаёт данные" sc={pp(f, lw + 6)} w={1000} />
          <Ic n="crown" x={1010} y={236} s={110} sc={pp(f, bs)} rot={osc(f, 1.2, 6)} />
          <Note x={1400} y={470} en="Simple configuration and monitoring" ru="проще настраивать и следить" sc={pp(f, bs + 8)} />
        </Cam>
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [850, 650]], [C('b07.auto'), 'explain', 'neutral', [980, 730]], [C('b07.wlc'), 'point', 'happy', [985, 390]], [C('b07.lwap'), 'point', 'neutral', [980, 640]], [C('s04.boss'), 'idle', 'happy', [985, 390]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [850, 650]], [C('b07.auto'), 'think', 'worried', [980, 730]], [C('b07.wlc'), 'idle', 'surprised', [985, 390]], [C('s04.boss'), 'thumb', 'happy', [985, 330]]])),
};

/* ================= 7 threats: the Wi-Fi dome ================= */
const threats: SceneDef = {
  id: 'threats', tint: ['#E4ECF6', '#C8D6E8'],
  Stage: ({f}) => {
    const ca = C('b08.car'), fo = C('b08.four'), en = C('b08.enc'), lg = C('b08.login');
    const domeP = prog(f, ca - 6, 24);
    const chips: [number, number, string, string, string][] = [[560, 330, 'Interception of data', 'перехват', 'mail'], [1370, 330, 'Wireless intruders', 'чужаки', 'human'], [560, 745, 'DoS attacks', 'отказ в обслуживании', 'err'], [1370, 745, 'Rogue APs', 'чужие точки', 'routerRed']];
    const encP = prog(f, en, 16);
    const intr = travel(f, [[1380, 340], [1290, 470, lg + 18], [1400, 400, lg + 40]], 16);
    return (
      <>
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
          <ellipse cx={960} cy={585} rx={470 * domeP} ry={285 * domeP} fill="rgba(60,190,190,0.2)" stroke={COL.teal} strokeWidth={7} strokeDasharray="22 14" strokeDashoffset={-f * 1.2} />
        </svg>
        <Waves f={f} x={800} y={640} col={COL.teal} a0={0} a1={359} n={3} r0={150} gap={100} w={4} op={domeP * 0.5} />
        <Pic src={M('cafe')} x={800} y={660} h={250} sc={pp(f, ca - 4)} />
        <Pic src={M('van')} x={1190 + (1 - prog(f, ca + 14, 36)) * 500} y={700} h={190} sc={f >= ca + 10 ? 1 : 0} />
        <Ic n="eye" x={1190} y={570} s={64} sc={pp(f, ca + 50)} />
        <Cap x={960} y={815} en="In range = in the network" ru="в радиусе — значит, внутри" sc={pp(f, ca + 20)} op={1 - prog(f, en - 4, 6)} />
        <Note x={960} y={400} en="outsiders · angry employees · by accident" ru="чужие, обиженные сотрудники, случайные люди" sc={pp(f, ca + 40)} size={24} op={1 - prog(f, fo, 6)} />
        {chips.map(([x, y, t, ru, ic], i) => (
          <React.Fragment key={i}>
            <Box x={x} y={y} w={390} h={96} r={18} sc={pp(f, fo + i * 14)} bg="#fff">
              <Ic n={ic} x={52} y={48} s={64} />
              <div style={{position: 'absolute', left: 96, top: 14, whiteSpace: 'nowrap'}}><div style={tx(24, 800)}>{t}</div><div style={tx(20, 500, GREY)}>{ru}</div></div>
            </Box>
            <Arrow f={f} at={fo + 10 + i * 14} x1={x + (x < 960 ? 150 : -150)} y1={y + (y < 560 ? 50 : -50)} x2={x < 960 ? x + 290 : x - 290} y2={y < 560 ? y + 105 : y - 105} width={6} head={14} color={COL.red} />
          </React.Fragment>
        ))}
        {f >= en - 8 && [0, 1, 2].map((i) => { const q = ((f - en + i * 22) % 66) / 66; return <Env key={i} x={lerp(800, 1190, q)} y={lerp(640, 690, q) - Math.sin(q * Math.PI) * 70} s={0.8} lk={encP > 0.4} op={Math.min(1, q * 6, (1 - q) * 6)} />; })}
        {f >= en && <Txt x={1190} y={610} t="#&%@" size={38} col={COL.red} mono sc={pp(f, en + 14)} />}
        <Pic src={P('l10_8')} x={960} y={520} h={110} sc={pp(f, en + 6)} />
        <Check f={f} at={en + 24} x={1030} y={500} size={70} />
        <Label f={f} at={en + 6} x={960} y={815} en="Encryption vs interception" ru="шифрование против перехвата" out={lg - 2} />
        {f >= lg && (
          <svg style={{position: 'absolute', left: 1290, top: 420, overflow: 'visible', transform: `scale(${pp(f, lg)})`}} width={1} height={1}>
            <rect x={-12} y={-10} width={24} height={150} rx={8} fill="#C9D3E8" stroke={NAVY} strokeWidth={5} />
            {[0, 1, 2].map((i) => <line key={i} x1={0} y1={30} x2={Math.cos(f * 0.04 + i * 2.09) * 60} y2={30 + Math.sin(f * 0.04 + i * 2.09) * 12} stroke={NAVY} strokeWidth={8} strokeLinecap="round" />)}
          </svg>
        )}
        {f >= lg && <div style={{position: 'absolute', left: intr[0], top: intr[1], transform: 'translate(-50%,-50%)', opacity: f < lg + 40 ? 1 : 0}}><Ic n="human" x={0} y={0} s={70} /></div>}
        <Burst f={f} at={lg + 18} x={1280} y={470} r={60} color={COL.red} n={8} />
        <Label f={f} at={lg + 6} x={960} y={815} en="Authentication vs intruders" ru="проверка входа против чужаков" />
        <Note x={1340} y={600} en="Rogue APs: found with management software" ru="ищут программой управления" sc={pp(f, lg + 30)} size={24} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [800, 660]], [C('b08.four'), 'point', 'worried', [960, 340]], [C('b08.enc'), 'explain', 'happy', [950, 540]], [C('b08.login'), 'point', 'happy', [1290, 480]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [800, 660]], [C('b08.car'), 'think', 'worried', [1190, 700]], [C('b08.four'), 'panic', 'surprised', [960, 340]], [C('b08.enc'), 'idle', 'neutral', [950, 540]], [C('b08.login') + 20, 'thumb', 'happy', [1290, 480]]])),
};

/* ================= 8 dos: two lanes in the air ================= */
const dos: SceneDef = {
  id: 'dos', tint: ['#FFEBD3', '#FFD0A0'],
  Stage: ({f}) => {
    const d0 = C('b09.dos'), ev = C('b09.evil'), ac = C('b09.acc'), bd = C('b10.band'), fv = C('b10.five'), end = LE('b10'), nt = end + 24;
    const LY1 = 500, LY2 = 700, X0 = 580, X1 = 1330;
    const stop1 = d0 + 70, fix = ev - 6;
    const drive = (t: number) => X0 + ((t * 4.2) % (X1 - X0));
    let cx: number, cy = LY1;
    if (f < stop1) cx = drive(f - d0);
    else if (f < fix) cx = drive(stop1 - d0);
    else if (f < ev + 26) cx = lerp(drive(stop1 - d0), 900, prog(f, fix, 16));
    else if (f < fv) cx = 900;
    else { const q = prog(f, fv, 34); cx = lerp(900, X1 - 40, q); cy = f < fv + 14 ? lerp(LY1, LY2, prog(f, fv, 14)) : LY2; }
    const dial = f < fix ? 150 : f < ev ? lerp(150, -30, prog(f, fix, 10)) : -30;
    const crowded = f >= bd && f < fv + 20;
    const art = 1 - prog(f, nt - 6, 8);
    return (
      <>
        <TermCard f={f} at={d0} out={nt - 6} term="Wireless DoS" def="The wireless network stops working: signal blocked, jammed or misconfigured." ru="беспроводная сеть перестаёт работать" small />
        <div style={{opacity: art}}>
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: prog(f, d0, 14)}} width={1} height={1}>
            {[LY1, LY2].map((y, i) => <g key={i}><rect x={X0 - 60} y={y - 46} width={X1 - X0 + 120} height={92} rx={16} fill={i === 0 && crowded ? '#F8B9B4' : '#7C879C'} stroke={NAVY} strokeWidth={6} /><line x1={X0 - 40} y1={y} x2={X1 + 40} y2={y} stroke="#fff" strokeWidth={5} strokeDasharray="30 24" strokeDashoffset={-f * 2} /></g>)}
          </svg>
          <Pill x={X0 + 20} y={LY1 - 70} t="2.4 GHz" bg={crowded ? COL.red : COL.coral} size={26} sc={pp(f, d0 + 6)} />
          <Pill x={X0 + 20} y={LY2 + 70} t="5 GHz" bg={COL.teal} size={26} sc={pp(f, d0 + 10)} />
          <Ic n="laptop" x={470} y={600} s={130} sc={pp(f, d0)} />
          <Pic src={L1('router')} x={1440} y={600} h={170} sc={pp(f, d0 + 4)} />
          <svg style={{position: 'absolute', left: 1440, top: 500, overflow: 'visible', opacity: prog(f, d0 + 20, 10)}} width={1} height={1}>
            <circle r={34} fill="#fff" stroke={NAVY} strokeWidth={5} /><line x1={0} y1={0} x2={Math.cos((dial * Math.PI) / 180 - Math.PI / 2) * 26} y2={Math.sin((dial * Math.PI) / 180 - Math.PI / 2) * 26} stroke={f < fix ? COL.red : COL.green} strokeWidth={7} strokeLinecap="round" />
          </svg>
          <Ic n="gear" x={1440 + shake(f, d0 + 24, 20, 5)} y={430} s={80} rot={f < fix ? f * 8 : 0} sc={pp(f, d0 + 24) * (1 - prog(f, fix, 8))} />
          <Waves f={f} x={540} y={600} col={COL.teal} a0={-45} a1={45} n={3} r0={30} gap={26} w={5} op={f < stop1 || f >= ev + 30 ? 1 : 0.2} />
          <div style={{position: 'absolute', left: cx, top: cy - 36, transform: 'translate(-50%,0)', opacity: prog(f, d0 + 8, 8)}}>
            <Env x={0} y={0} s={1.05} />
            <svg style={{position: 'absolute', left: -36, top: 8, overflow: 'visible'}} width={72} height={50}><circle cx={14} cy={42} r={11} fill="#2C3550" stroke={NAVY} strokeWidth={3} /><circle cx={58} cy={42} r={11} fill="#2C3550" stroke={NAVY} strokeWidth={3} /></svg>
          </div>
          <Cap x={960} y={290} en="Improperly configured device" ru="ошибка в настройке: админа или чужака с его правами" sc={pp(f, d0 + 30) * (1 - prog(f, ev - 8, 8))} w={900} />
          <Pic src={L1('hacker')} x={900} y={350} h={190} sc={pp(f, ev)} op={f < ac - 6 ? 1 : 1 - prog(f, ac - 6, 8)} />
          <Pic src={P('l10_9')} x={900} y={LY1 - 20 + (1 - prog(f, ev + 12, 10)) * -150} h={90} sc={f >= ev + 10 ? 1 : 0} op={f < ac ? 1 : 1 - prog(f, ac, 8)} rot={12} />
          <Burst f={f} at={ev + 22} x={900} y={LY1} r={80} color={COL.red} n={8} />
          <Cap x={1190} y={290} en="Malicious user — interferes on purpose" ru="злоумышленник мешает нарочно" sc={pp(f, ev + 14) * (1 - prog(f, ac - 8, 8))} w={560} />
          <Pic src={M('microwave')} x={1060 + (1 - prog(f, ac, 20)) * 400} y={LY1 - 56} h={130} sc={f >= ac ? 1 : 0} />
          <Ic n="phone" x={940 + (1 - prog(f, ac + 6, 20)) * -300} y={LY1 - 40} s={74} sc={f >= ac + 6 ? 1 : 0} />
          <svg style={{position: 'absolute', left: 1180 + (1 - prog(f, ac + 12, 20)) * 360, top: LY1 - 66, overflow: 'visible', opacity: f >= ac + 12 ? 1 : 0}} width={70} height={64}>
            <line x1={46} y1={4} x2={52} y2={-22} stroke={NAVY} strokeWidth={4} /><rect x={6} y={8} width={58} height={50} rx={10} fill="#fff" stroke={NAVY} strokeWidth={5} /><circle cx={25} cy={30} r={9} fill={COL.blue} stroke={NAVY} strokeWidth={3} /><circle cx={47} cy={30} r={9} fill={COL.blue} stroke={NAVY} strokeWidth={3} />
          </svg>
          {f >= ac + 24 && f < fv && [0, 1, 2].map((i) => <svg key={i} style={{position: 'absolute', left: 1060, top: LY1 - 56, overflow: 'visible', opacity: Math.max(0, 1 - ((f - ac + i * 12) % 36) / 36)}} width={1} height={1}><circle r={50 + ((f - ac + i * 12) % 36) * 3} fill="none" stroke={COL.red} strokeWidth={4} /></svg>)}
          <Cap x={1130} y={290} en="Accidental interference" ru="случайные помехи" sc={pp(f, ac + 8) * (1 - prog(f, fv, 8))} />
          <Cap x={1290} y={806} en="2.4 GHz — crowded" ru="шумно" col={COL.red} sc={pp(f, bd)} op={1 - prog(f, fv + 30, 8)} />
          <Cap x={960} y={806} en="5 GHz — empty" ru="свободно" col={COL.green} sc={pp(f, fv + 6)} />
          <Check f={f} at={fv + 40} x={1330} y={LY2 - 100} size={100} />
        </div>
        <Sheet f={f} a={nt} title="Defend" w={820} gap={20} rows={[['Harden devices', 'настроить и обновить устройства'], ['Strong passwords', 'сильные пароли'], ['Backups', 'резервные копии'], ['Changes off-hours', 'менять настройки вне рабочего времени'], ['Monitor for interference', 'следить за помехами в эфире']]} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [1440, 600]], [C('b09.evil'), 'point', 'worried', [900, 400]], [C('b09.acc'), 'explain', 'neutral', [1060, 450]], [C('b10.almost'), 'think', 'happy', [1060, 450]], [C('b10.almost') + 14, 'point', 'happy', [1060, 450]], [C('b10.five'), 'point', 'happy', [1100, 700]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [1440, 600]], [C('s05.mw'), 'panic', 'surprised', [1060, 450]], [C('s05.mw') + 28, 'shrug', 'worried', [1060, 450]], [C('b10.five'), 'thumb', 'happy', [1330, 700]]])),
};

/* ================= 9 rogue: an unauthorized tap on the pipe ================= */
const rogue: SceneDef = {
  id: 'rogue', tint: ['#FBE3EC', '#F4C3D6'],
  Stage: ({f}) => {
    const rg = C('b11.rogue'), ch = C('b11.cheap'), st = C('b11.steal'), pl = C('b11.pol'), end = LE('b11');
    const TX = 997, TY = 500; // top of the tap
    const closed = f >= pl + 40;
    const spray = f >= rg + 34 && !closed;
    const cups = [['MAC addresses', 'MAC-адреса'], ['Data packets', 'пакеты данных'], ['Network access', 'доступ в сеть'], ['MitM', 'человек посередине']];
    return (
      <>
        <TermCard f={f} at={rg} term="Rogue AP" def="An access point connected to the network without explicit authorization." ru="точка доступа без разрешения" small />
        <Cam f={f} k={[[st - 6, {x: -300}], [pl - 2, {x: 0}]]} d={40}>
          <Pic src={P('l02_2')} x={450} y={620} h={270} sc={soft(f, rg - 6, 110)} />
          <Pic src={M('pipe')} x={920} y={650} w={640} sc={soft(f, rg - 6, 110)} />
          {[0, 1, 2, 3, 4, 5].map((i) => { const q = ((f * 2.6 + i * 110) % 660) / 660; return <div key={i} style={{position: 'absolute', left: 610 + q * 620, top: 650, width: 24, height: 24, borderRadius: 12, background: COL.blue, border: `3px solid ${NAVY}`, transform: 'translate(-50%,-50%)', opacity: 0.85}} />; })}
          <Pic src={L1('routerEvil')} x={TX} y={TY - 130 + (1 - prog(f, rg + 14, 22)) * -300} h={170} sc={f >= rg + 10 ? 1 : 0} />
          <Burst f={f} at={rg + 34} x={TX} y={TY - 40} r={80} color={COL.red} n={10} />
          {spray && [0, 1, 2, 3].map((i) => { const q = ((f * 0.9 + i * 9) % 30) / 30; return <div key={i} style={{position: 'absolute', left: TX + 40 + q * (80 + i * 40), top: 720 + q * q * 90, width: 18, height: 18, borderRadius: 9, background: COL.blue, border: `3px solid ${NAVY}`}} />; })}
          <Pill x={TX - 300} y={TY - 230} t="$20 wireless router" bg={COL.coral} sc={pp(f, ch) * (1 - prog(f, pl - 2, 6))} />
          <Pill x={TX + 330} y={TY - 230} t="hotspot on a work laptop" bg={COL.purple} sc={pp(f, ch + 14) * (1 - prog(f, pl - 2, 6))} />
          <Ic n="laptop" x={TX + 120} y={TY - 230} s={64} sc={pp(f, ch + 14) * (1 - prog(f, pl - 2, 6))} />
          <Cap x={TX + 330} y={TY - 190} en="well-meaning or malicious" ru="из добрых намерений или со злым умыслом" sc={pp(f, ch + 24) * (1 - prog(f, pl - 2, 6))} w={420} />
          {cups.map(([en, ru], i) => (
            <React.Fragment key={i}>
              <Ic n="cup" x={TX + 150 + i * 150} y={800} s={90} sc={f >= st ? pp(f, st + i * 8) : 0} />
              <Cap x={TX + 150 + i * 150} y={832} en={en} ru={ru} size={24} w={140} sc={pp(f, st + 12 + i * 8)} col={i === 3 ? COL.red : NAVY} />
            </React.Fragment>
          ))}
          {closed && <Check f={f} at={pl + 40} x={TX + 20} y={700} size={90} />}
        </Cam>
        {f >= pl && (
          <>
            <Pic src={M('console')} x={620} y={350} h={200} sc={pp(f, pl)} />
            <svg style={{position: 'absolute', left: 620, top: 350, overflow: 'visible', opacity: prog(f, pl + 6, 8)}} width={1} height={1}>
              <path d={`M0 0 L ${Math.cos(f * 0.12) * 120 + 380} ${Math.sin(f * 0.12) * 20 + 260} L ${Math.cos(f * 0.12 + 0.4) * 120 + 380} ${Math.sin(f * 0.12 + 0.4) * 20 + 260} Z`} fill="rgba(255,60,60,0.14)" />
            </svg>
            <Stamp f={f} at={pl + 22} x={TX} y={TY - 60} t="ROGUE" rot={-8} out={end + 40} />
            <Label f={f} at={pl + 4} x={1260} y={285} en="WLC rogue AP policies + radio monitoring" ru="правила на WLC и слежка за эфиром" maxW={560} />
          </>
        )}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [997, 600]], [C('b11.cheap'), 'point', 'neutral', [997, 330]], [C('b11.steal'), 'explain', 'worried', [1300, 900]], [C('b11.pol'), 'point', 'happy', [620, 350]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [997, 600]], [C('b11.steal'), 'panic', 'surprised', [1300, 900]], [C('b11.pol') + 30, 'thumb', 'happy', [997, 600]]])),
};

/* ================= 10 twin: the hacker's identical sign ================= */
const twin: SceneDef = {
  id: 'twin', tint: ['#FFE8EE', '#FAC9D6'],
  Stage: ({f}) => {
    const bk = C('s06.back'), tw = C('b12.twin'), sg = C('b12.strong'), rl = C('b12.relay'), bl = C('b12.blind'), end = LE('b12'), nt = end + 24;
    const art = 1 - prog(f, nt - 6, 8);
    const near = prog(f, sg + 8, 40);
    const LXp = lerp(1090, 1170, near), LYp = lerp(740, 650, near);
    const t1 = clamp01((f - tw) / 12);
    const sx = f < tw ? 1 : Math.abs(Math.cos(Math.PI * t1));
    const red = f >= tw + 6;
    return (
      <>
        <TermCard f={f} at={tw} out={nt - 6} term="Evil twin AP" def="A rogue access point that copies the SSID of a real one." ru="двойник с тем же именем" small />
        <div style={{opacity: art}}>
          <Pic src={M('cafe')} x={640} y={650} h={330} />
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}><line x1={470} y1={300} x2={980} y2={300} stroke={NAVY} strokeWidth={8} strokeLinecap="round" /></svg>
          <Sign x={560} y={385} h={140} sc={pp(f, bk)} />
          <div style={{position: 'absolute', left: 860, top: 385, width: 0, height: 0, transform: `scaleX(${Math.max(0.001, sx)})`, opacity: f >= bk + 6 ? 1 : 0}}>
            <Sign x={0} y={0} h={140} hot={red} sc={pp(f, bk + 6)} />
            {red && <Pic src={L1('hacker')} x={62} y={-30} h={80} sc={pp(f, tw + 8)} />}
          </div>
          <Sig f={f} x={430} y={395} bars={2} col={COL.coral} sc={pp(f, bk + 10)} />
          <Sig f={f} x={1030} y={395} bars={f >= sg ? 5 : 3} sc={pp(f, bk + 14)} col={f >= sg ? COL.red : COL.green} />
          <Pic src={L1('router')} x={900} y={720} h={100} sc={pp(f, bk + 8)} />
          <Ic n="cloudBlue" x={900} y={560} s={110} sc={pp(f, rl)} />
          <Cap x={1010} y={545} en="Internet" sc={pp(f, rl)} size={26} />
          <Pic src={L1('routerEvil')} x={1290} y={510} h={150} sc={pp(f, tw + 10)} />
          <Pic src={L1('hacker')} x={1450} y={560} h={230} sc={pp(f, tw + 14)} />
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: fadeIn(f, tw + 16, 8)}} width={1} height={1}>
            <path d="M 930 440 Q 1090 400 1230 480" fill="none" stroke={COL.red} strokeWidth={5} strokeDasharray="12 12" strokeDashoffset={-f * 1.6} />
            <path d="M1260 700 L1270 790 L1380 790 L1390 700 Z" fill="#C9A06B" stroke={NAVY} strokeWidth={5} strokeLinejoin="round" />
          </svg>
          <Waves f={f} x={1290} y={510} col={COL.red} a0={-200} a1={-140} n={3} r0={50} gap={20} w={5} op={fadeIn(f, tw + 16, 8)} />
          <Ic n="laptop" x={LXp} y={LYp} s={130} />
          {f >= rl && [0, 1, 2].map((i) => {
            const t0 = rl + i * 26;
            const q1 = prog(f, t0, 22), q2 = prog(f, t0 + 24, 40);
            const cx = f < t0 + 24 ? lerp(LXp, 1290, q1) : lerp(1290, 900, q2);
            const cy = f < t0 + 24 ? lerp(LYp, 540, q1) : lerp(540, 700, q2) - Math.sin(q2 * Math.PI) * 60;
            const copy = prog(f, t0 + 20, 16);
            return (
              <React.Fragment key={i}>
                {q2 < 1 && <Env x={cx} y={cy} s={0.8} />}
                {copy > 0 && copy < 1 && <Env x={lerp(1290, 1320, copy)} y={lerp(540, 750, copy)} s={0.7} bad />}
                {copy > 0.95 && <Burst f={f} at={t0 + 34} x={1300} y={720} r={40} color={COL.yellow} n={6} />}
              </React.Fragment>
            );
          })}
          {f >= rl && <Cap x={860} y={838} en="Wireless MITM: reads or changes data in the middle" ru="человек посередине" sc={pp(f, rl + 10)} w={700} size={26} />}
          {f >= bl && <Pill x={LXp - 40} y={LYp + 95} t="Connected ✓" sc={pp(f, bl)} />}
          {f >= bl && <List f={f} a={bl + 4} x={1450} y={800} w={300} title="Hacker's basket" col={COL.red} size={24} rows={[['passwords'], ['personal info'], ['device access']]} />}
          <Note x={1430} y={310} en="Remember m01: two café signs" ru="помнишь из первого модуля" sc={pp(f, tw + 36)} size={24} />
        </div>
        <Sheet f={f} a={nt} title="Evil twin" w={900} gap={26} rows={[['Popular: airports, cafes, restaurants', 'там чаще всего открытый вход (open authentication)'], ['Defend: authenticate users', 'проверять пользователей'], ['Know your legit devices', 'знать свои настоящие устройства'], ['Monitor for the odd ones', 'следить за лишними точками']]} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'idle', 'neutral', [860, 380]], [C('b12.twin'), 'explain', 'worried', [860, 380]], [C('b12.strong'), 'point', 'worried', [1030, 395]], [C('b12.relay'), 'point', 'neutral', [1290, 520]], [C('b12.blind'), 'think', 'worried', [1170, 650]]])),
  stu: (f) => S(act(f, [[0, 'think', 'think', [860, 380]], [C('b12.twin'), 'think', 'surprised', [860, 380]], [C('b12.strong'), 'idle', 'happy', [1030, 395]], [C('b12.blind'), 'panic', 'worried', [1290, 560]]])),
};

/* ================= 11 hide: no sign, guest list, fake name tag ================= */
const hide: SceneDef = {
  id: 'hide', tint: ['#E6F6E3', '#CBEBC6'],
  Stage: ({f}) => {
    const hi = C('s07.hide'), cl = C('b13.cloak'), mc = C('b13.mac'), wk = C('b13.weak'), fd = C('b13.find'), bs = C('b13.best'), end = LE('b13');
    const fall = prog(f, hi + 8, 26);
    const best = prog(f, bs - 6, 10);
    const walkQ = prog(f, cl + 24, 90);
    const bounce = prog(f, mc + 30, 40);
    const hx = travel(f, [[1800, 640], [1440, 640, wk]], 30)[0];
    const inQ = prog(f, fd + 50, 40);
    const lapX = lerp(1520, 1230, prog(f, mc + 18, 20)) + (bounce > 0.4 ? (bounce - 0.4) * 300 : 0);
    return (
      <>
        <div style={{opacity: 1 - best}}>
          <Pic src={M('cafe')} x={820} y={640} h={360} />
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}><line x1={700} y1={300} x2={940} y2={300} stroke={NAVY} strokeWidth={8} strokeLinecap="round" /></svg>
          <Sign x={820 - fall * 300} y={370 + fall * fall * 440} h={150} rot={fall * -70} op={f >= hi ? 1 - prog(f, hi + 40, 12) : 1} />
          <Waves f={f} x={820} y={400} a0={-130} a1={-50} n={4} r0={50} gap={30} op={f < cl ? 1 : 1 - prog(f, cl, 14)} />
          <Label f={f} at={cl + 4} x={820} y={840} en="SSID cloaking — beacon off" ru="точка не шлёт beacon: имя вводят вручную" maxW={700} />
          <Ic n="human" x={lerp(420, 700, walkQ)} y={800} s={100} sc={pp(f, cl + 18)} op={1 - prog(f, cl + 100, 12)} />
          <Q x={lerp(420, 700, walkQ)} y={720} sc={f >= cl + 44 && f < cl + 110 ? pp(f, cl + 44) : 0} size={60} />
          <Box x={1180} y={480} w={250} h={230} rot={4} sc={pp(f, mc)} bg="#FFF8E0">
            <div style={{padding: '8px 14px', fontFamily: FONT}}>
              <div style={tx(24, 900)}>Allowed MAC</div>
              <div style={{...tx(22, 700, GREY), marginBottom: 4}}>список разрешённых</div>
              {['AA:11…', 'BB:22…'].map((m, i) => <div key={i} style={{...tx(28, 800, '#2E8B57'), fontFamily: 'Menlo, monospace'}}>✓ {m}</div>)}
              <div style={{...tx(28, 800, COL.red), fontFamily: 'Menlo, monospace', opacity: bounce > 0.2 ? 1 : 0.2}}>✗ CC:33…</div>
            </div>
          </Box>
          <Ic n="laptop" x={lapX} y={760} s={100} sc={pp(f, mc + 10)} />
          <Pill x={lapX} y={700} t="CC:33" bg={COL.coral} size={24} sc={pp(f, mc + 12)} />
          <Label f={f} at={mc + 4} x={1250} y={290} en="MAC filtering" ru="пускают по списку MAC-адресов" maxW={460} />
          <Pic src={L1('hacker')} x={hx} y={620} h={230} sc={f >= wk ? 1 : 0} />
          <Pic src={L1('magnifier')} x={hx - 130 + osc(f, 1.4, 8)} y={560} h={150} rot={-20} sc={pp(f, fd)} op={f < fd + 70 ? 1 : 0} />
          {f >= fd && f < fd + 80 && <div style={{position: 'absolute', left: 1450, top: 440, transform: 'translate(-50%,-50%)', fontFamily: FONT, fontWeight: 900, fontSize: 44, color: COL.purple, WebkitTextStroke: `2px ${NAVY}`, paintOrder: 'stroke fill', opacity: fadeIn(f, fd + 6, 8)} as React.CSSProperties}>Bob's Latte</div>}
          <Ic n="laptopRed" x={lerp(hx - 20, 1050, inQ)} y={lerp(820, 760, inQ)} s={100} sc={pp(f, fd + 14)} />
          <Pill x={lerp(hx - 20, 1050, inQ)} y={lerp(760, 700, inQ)} t="AA:11…" bg={COL.purple} size={24} sc={pp(f, fd + 22)} />
          <Cap x={1560} y={262} en="SSID easily found" ru="имя находят" col={COL.red} sc={pp(f, fd + 30)} />
          <Cap x={1560} y={340} en="MAC can be spoofed" ru="MAC подделывают" col={COL.red} sc={pp(f, fd + 44)} />
        </div>
        {f >= bs - 6 && (
          <>
            <Box x={700} y={560} w={420} h={400} r={26} sc={pp(f, bs)} bg="#FFF">
              <Pic src={P('l10_8')} x={210} y={150} h={200} />
              <div style={{position: 'absolute', left: 0, right: 0, top: 270, textAlign: 'center', fontFamily: FONT}}><div style={tx(40, 900, COL.green)}>Encryption</div><div style={tx(24, 600, GREY)}>шифрование</div></div>
            </Box>
            <Box x={1220} y={560} w={420} h={400} r={26} sc={pp(f, bs + 10)} bg="#FFF">
              <svg style={{position: 'absolute', left: 210, top: 150, overflow: 'visible'}} width={1} height={1}>
                <rect x={-14} y={-90} width={28} height={190} rx={10} fill="#C9D3E8" stroke={NAVY} strokeWidth={6} />
                {[0, 1, 2].map((i) => <line key={i} x1={0} y1={-40} x2={Math.cos(f * 0.05 + i * 2.09) * 90} y2={-40 + Math.sin(f * 0.05 + i * 2.09) * 18} stroke={NAVY} strokeWidth={12} strokeLinecap="round" />)}
              </svg>
              <div style={{position: 'absolute', left: 0, right: 0, top: 270, textAlign: 'center', fontFamily: FONT}}><div style={tx(40, 900, COL.green)}>Authentication</div><div style={tx(24, 600, GREY)}>проверка входа</div></div>
            </Box>
            <Cap x={960} y={290} en="The reliable pair" ru="надёжно — только это" sc={pp(f, bs + 4)} size={32} />
            <Note x={960} y={830} en="Radio passes walls: like Ethernet ports everywhere, even outside" ru="розетки Ethernet на каждом углу, даже на улице" sc={pp(f, end + 10)} size={24} />
          </>
        )}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'idle', 'neutral', [820, 340]], [C('b13.cloak'), 'explain', 'neutral', [820, 640]], [C('b13.mac'), 'point', 'neutral', [1110, 560]], [C('b13.weak'), 'think', 'worried', [1380, 640]], [C('b13.find'), 'explain', 'worried', [1380, 640]], [C('b13.best'), 'cheer', 'happy', [960, 560]]])),
  stu: (f) => S({jump: hopY(f, C('s07.hide'), 30), ...act(f, [[0, 'hand', 'happy', [820, 340]], [C('b13.cloak'), 'idle', 'neutral', [820, 640]], [C('b13.find'), 'panic', 'surprised', [1380, 640]], [C('b13.best'), 'idle', 'worried', [960, 560]]])}),
};

/* ================= 12 locks: a row of doors, locks getting better ================= */
const locks: SceneDef = {
  id: 'locks', tint: ['#FFF3CE', '#F9DE8E'],
  Stage: ({f}) => {
    const op = C('b14.open'), vp = C('b14.vpn'), sh = C('b14.shared'), wp = C('b15.wep'), cr = C('b15.crack'), wa = C('b15.wpa'), w2 = C('b15.wpa2'), pk = C('s08.pick'), end = LE('s08'), nt = end + 20;
    const DX = [480, 780, 1080, 1380], DY = 420;
    const art = 1 - prog(f, nt - 6, 8);
    const walk = prog(f, vp, 50);
    const fallQ = prog(f, cr + 16, 30);
    const envs = (a: number, cols: string[]) => cols.map((k, i) => { const q = ((f - a - i * 24) % 78) / 78; return f >= a + i * 24 && q >= 0 ? <Env key={i} x={lerp(740, 1400, q)} y={825 - Math.sin(q * Math.PI) * 18} s={0.9} k={k} op={Math.min(1, q * 8, (1 - q) * 8)} /> : null; });
    const kq = ((f - sh) % 90) / 90;
    return (
      <>
        <div style={{opacity: art}}>
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}><rect x={380} y={540} width={1180} height={22} rx={8} fill="#B8C3D9" stroke={NAVY} strokeWidth={5} opacity={fadeIn(f, op, 10)} /></svg>
          {DX.map((x, i) => (
            <Pic key={i} src={P('l15_2')} x={x} y={DY} h={220} sc={i === 0 ? pp(f, op) : f >= sh ? pp(f, sh + (i - 1) * 8) : 0} />
          ))}
          <Ic n="unlock" x={DX[0] + 70} y={DY + 10} s={70} sc={pp(f, op + 12)} />
          <Cap x={DX[0]} y={560} en="Open — no password, anyone joins" ru="вход без пароля" w={290} sc={pp(f, op + 6)} size={26} />
          <Note x={470} y={262} en="Free Wi-Fi: cafes, hotels" ru="кафе, отели, глушь" sc={pp(f, op + 30)} size={24} />
          {f >= vp && <div style={{position: 'absolute', left: lerp(330, 560, walk), top: 480, transform: 'translate(-50%,-50%)', opacity: 1 - prog(f, vp + 70, 10)}}>
            <svg style={{position: 'absolute', left: -75, top: -75, overflow: 'visible'}} width={150} height={150}><circle cx={75} cy={75} r={70} fill="rgba(60,190,190,0.28)" stroke={COL.teal} strokeWidth={6} /></svg>
            <Ic n="laptop" x={0} y={0} s={90} /><Pill x={0} y={64} t="VPN" bg={COL.teal} size={24} />
          </div>}
          <Cap x={DX[0]} y={705} en="You protect yourself" ru="клиент отвечает за защиту сам" sc={pp(f, vp + 40)} size={24} w={290} />
          <Cap x={1080} y={262} en="Shared key: WEP · WPA · WPA2 · WPA3" ru="общий пароль у клиента и точки" sc={pp(f, sh)} op={1 - prog(f, pk, 8)} w={800} />
          {f >= sh && <>
            <Ic n="laptop" x={680} y={825} s={90} sc={pp(f, sh)} />
            <Pic src={L1('router')} x={1470} y={825} h={90} sc={pp(f, sh + 4)} />
            <Pic src={P('l12_3')} x={lerp(760, 1390, kq < 0.5 ? kq * 2 : 2 - kq * 2)} y={825} h={56} sc={pp(f, sh + 10)} op={f < wp ? 1 : 0} />
            <Note x={1050} y={895} en="pre-shared password" ru="общий пароль" sc={pp(f, sh + 12)} size={24} op={f < wp ? 1 : 0} />
          </>}
          {f >= wp && f < wa && envs(wp, [COL.yellow, COL.yellow, COL.yellow])}
          <Pic src={M('oldlock')} x={DX[1] + 56 + fallQ * 120} y={DY + 20 + fallQ * fallQ * 330} h={130} rot={fallQ * 90} sc={f >= wp ? pp(f, wp) : 0} op={1 - prog(f, cr + 44, 8)} />
          <Cap x={DX[1]} y={560} en="WEP — RC4, static key" ru="ключ никогда не меняется" w={280} sc={pp(f, wp + 6)} size={26} />
          {f >= cr && f < wa + 50 && <>
            <Pic src={L1('magnifier')} x={lerp(700, 1000, prog(f, cr, 40))} y={800} h={130} op={f < wa ? 1 : 0} rot={-15} sc={pp(f, cr)} />
            <Burst f={f} at={cr + 40} x={DX[1] + 140} y={DY + 330} r={80} color={COL.coral} n={10} />
            <Stamp f={f} at={cr + 12} x={DX[1] + 230} y={740} t="Never use" ru="не использовать" rot={-8} size={34} out={wa + 50} />
          </>}
          {f >= wa && f < w2 + 40 && envs(wa, [COL.coral, COL.blue, COL.green])}
          {f >= wa && <Lock x={DX[2] + 56} y={DY + 20} s={90} col={COL.coral} spin={f * 5} sc={pp(f, wa)} />}
          <Cap x={DX[2]} y={560} en="WPA — TKIP: new key per packet" ru="новый ключ на каждый пакет" w={280} sc={pp(f, wa + 6)} size={26} />
          <Note x={DX[2]} y={725} en="MIC checks the message" ru="uses WEP inside · supports old devices" sc={pp(f, wa + 40)} size={24} op={f < w2 ? 1 : 0} />
          {f >= w2 && <>
            <svg style={{position: 'absolute', left: DX[3] + 56, top: DY + 20, overflow: 'visible', opacity: osc(f, 1.4, 0.35, 0) + 0.55}} width={1} height={1}><circle r={74} fill="rgba(80,150,255,0.25)" /></svg>
            <Pic src={M('newlock')} x={DX[3] + 56} y={DY + 20} h={140} sc={pp(f, w2)} />
            <Burst f={f} at={w2 + 8} x={DX[3] + 56} y={DY + 20} r={90} color="#7FB2FF" n={10} />
            <Cap x={DX[3]} y={560} en="WPA2 — AES, strongest" ru="самый сильный" w={280} sc={pp(f, w2 + 6)} size={26} />
            <Note x={DX[3]} y={725} en="CCMP: detects altered bits" ru="current industry standard" sc={pp(f, w2 + 36)} size={24} />
          </>}
          {f >= pk && <Pill x={960} y={330} t="WPA2 + AES ✓" bg={COL.green} size={44} sc={pp(f, pk + 4)} />}
        </div>
        <Sheet f={f} a={nt} title="Which one?" w={900} gap={22} rows={[['Home routers: WPA or WPA2', 'WPA2 — сильнее'], ['Use WPA2 until WPA3 is everywhere', 'WPA2, пока WPA3 не стал везде'], ['Encrypted data cannot be read in a reasonable time', 'зашифрованное не прочесть за разумное время']]} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [480, 450]], [C('b14.vpn'), 'point', 'neutral', [480, 540]], [C('b14.shared'), 'explain', 'neutral', [1080, 300]], [C('b15.wep'), 'point', 'worried', [780, 450]], [C('b15.crack'), 'think', 'worried', [780, 600]], [C('b15.wpa'), 'point', 'neutral', [1080, 450]], [C('b15.wpa2'), 'point', 'happy', [1380, 450]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [480, 450]], [C('b14.vpn'), 'think', 'think', [480, 540]], [C('b15.crack'), 'panic', 'surprised', [780, 600]], [C('b15.wpa2'), 'idle', 'happy', [1380, 450]], [C('s08.pick'), 'thumb', 'proud', [960, 330]]])),
};

/* ================= 13 modes: one code for all vs personal badge ================= */
const modes: SceneDef = {
  id: 'modes', tint: ['#E4E6FA', '#C8CCF2'],
  Stage: ({f}) => {
    const pe = C('b16.pers'), en = C('b16.ent'), rd = C('b16.rad'), hd = C('b16.hard'), end = LE('s09'), nt = end + 20;
    const art = 1 - prog(f, nt - 6, 8);
    const code = (f - pe - 10) / 12;
    return (
      <>
        <TermCard f={f} at={rd} out={nt - 6} term="RADIUS = AAA server" def="Authentication, Authorization, Accounting: each user logs in on the server." ru="сервер проверяет каждого по отдельности" small />
        <div style={{opacity: art}}>
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}><line x1={960} y1={300} x2={960} y2={850} stroke={NAVY} strokeOpacity={0.35} strokeWidth={5} strokeDasharray="16 14" /></svg>
          <Pic src={P('l15_2')} x={640} y={500} h={260} sc={soft(f, pe, 110)} />
          <Box x={790} y={500} w={110} h={150} r={14} sc={pp(f, pe + 6)} bg="#2C3550">
            <div style={{margin: '10px auto 0', width: 86, height: 34, background: '#9FE3B0', border: `3px solid ${NAVY}`, borderRadius: 6, textAlign: 'center', ...tx(26, 800), fontFamily: 'Menlo, monospace'}}>{'1234'.slice(0, Math.max(0, Math.min(4, Math.floor(code))))}</div>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5, padding: '8px 10px'}}>{Array.from({length: 9}).map((_, i) => <div key={i} style={{height: 18, background: '#E3E8F1', border: `2px solid ${NAVY}`, borderRadius: 4}} />)}</div>
          </Box>
          <Pic src={P('l02_4')} x={lerp(450, 640, prog(f, pe + 24, 40))} y={700 - prog(f, pe + 24, 40) * 130} h={120} sc={pp(f, pe)} op={1 - prog(f, pe + 70, 10)} />
          <Cap x={670} y={760} en="Personal — one pre-shared key (PSK)" ru="один пароль на всех" w={520} sc={pp(f, pe + 10)} />
          <Note x={670} y={850} en="Home, small office: no server needed" ru="дом, малый офис" sc={pp(f, pe + 34)} size={24} />
          {f >= rd + 50 && <Note x={640} y={330} en="Left the company, still knows 1234!" ru="уволился, а пароль помнит" sc={pp(f, rd + 50)} bg="#FFE1DF" size={24} />}
          {f >= rd + 56 && <Ic n="stop" x={640} y={500} s={110} sc={pp(f, rd + 56)} />}
          <Pic src={P('l14_3')} x={1190} y={560} h={250} sc={f >= en ? pp(f, en) : 0} />
          {f >= en && ['anna', 'tim'].map((n, i) => {
            const q = prog(f, en + 20 + i * 70, 50);
            return <div key={n} style={{position: 'absolute', left: lerp(1010, 1120, q), top: 700 - q * 60, transform: 'translate(-50%,-50%)', opacity: Math.min(1, q * 8) * (1 - prog(f, en + 80 + i * 70, 10))}}><Ic n="idcard" x={0} y={0} s={80} /><div style={{position: 'absolute', left: -60, top: 38, width: 120, textAlign: 'center', ...tx(22, 800)}}>user: {n}</div></div>;
          })}
          <Cap x={1250} y={760} en="Enterprise — own login for each user" ru="у каждого свой логин" w={520} sc={pp(f, en + 10)} />
          <Pic src={P('l13_3')} x={1470} y={470} h={210} sc={f >= rd ? pp(f, rd) : 0} />
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: prog(f, rd + 6, 10)}} width={1} height={1}><path d="M1260 560 C1330 560 1380 520 1420 520" fill="none" stroke={NAVY} strokeWidth={7} strokeLinecap="round" /><path d="M1260 560 C1330 560 1380 520 1420 520" fill="none" stroke={COL.yellow} strokeWidth={3} strokeDasharray="10 12" strokeDashoffset={-f * 2} /></svg>
          {f >= rd && <>
            {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 1428, top: 408 + i * 26, width: 14, height: 14, borderRadius: 7, background: f >= rd + 40 ? COL.green : '#8890A5', border: `2px solid ${NAVY}`, opacity: f >= rd + 40 ? 1 : (Math.floor(f / 5) % 3 === i ? 1 : 0.4)}} />)}
            <Check f={f} at={rd + 44} x={1190} y={380} size={80} />
            <Note x={1470} y={640} en="RADIUS server" ru="сервер AAA" sc={pp(f, rd + 4)} size={24} />
          </>}
          {f >= hd && <><Pic src={L1('shield')} x={1480} y={290} h={130} sc={pp(f, hd)} /><Cap x={1250} y={262} en="more setup, more security" ru="сложнее, но надёжнее" sc={pp(f, hd + 6)} w={320} size={24} /></>}
        </div>
        <Sheet f={f} a={nt} title="Enterprise login" w={940} gap={24} rows={[['User login: 802.1X with EAP', 'EAP договаривается о ключе для TKIP или AES'], ['UDP 1812 authentication · 1813 accounting', 'или старые порты 1645 / 1646'], ['AP ↔ RADIUS: server IP + shared key', 'на клиентах это не задаётся'], ['Client → AP → RADIUS server', 'клиент входит через точку, точка спрашивает сервер']]} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [640, 500]], [C('b16.ent'), 'point', 'neutral', [1190, 540]], [C('b16.rad'), 'point', 'happy', [1470, 470]], [C('b16.hard'), 'explain', 'happy', [1470, 310]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [640, 500]], [C('b16.rad'), 'think', 'think', [1470, 470]], [C('s09.badge'), 'hand', 'happy', [1190, 540]]])),
};

/* ================= 14 wpa3: the next lock ================= */
const wpa3: SceneDef = {
  id: 'wpa3', tint: ['#DDF5F3', '#B8E8E4'],
  Stage: ({f}) => {
    const w3 = C('b17.wpa3'), sa = C('b17.sae'), ow = C('b17.owe'), end = LE('b17'), nt = end + 22;
    const a1 = 1 - prog(f, sa - 4, 8), a2 = prog(f, sa, 8) * (1 - prog(f, ow - 4, 8)), a3 = prog(f, ow, 8) * (1 - prog(f, nt - 6, 8));
    const span = ow - sa, open2 = f >= sa + span * 0.33;
    const tries = ['qwerty', '123456', 'letmein', 'wifi2020', 'password', 'dragon', 'cafe1234'];
    const w3t = sa + Math.round(span * 0.5);
    return (
      <>
        <TermCard f={f} at={w3} out={sa - 6} term="WPA3 — next generation" def="WPA2 is no longer considered secure: use WPA3 if the device supports it." ru="следующее поколение" small />
        <div style={{opacity: a1}}>
          <Pic src={M('newlock')} x={900} y={560} h={320} sc={pp(f, w3)} />
          <Burst f={f} at={w3 + 6} x={900} y={560} r={170} color="#7FB2FF" n={14} />
          <div style={{position: 'absolute', left: 1040, top: 420, transform: `translate(-50%,-50%) scale(${pp(f, w3 + 12)}) rotate(8deg)`, width: 96, height: 96, borderRadius: 48, background: COL.red, border: `6px solid ${NAVY}`, textAlign: 'center', lineHeight: '86px', ...tx(66, 900, '#fff')}}>3</div>
        </div>
        <div style={{opacity: a2}}>
          {[0, 1].map((row) => {
            const y = row === 0 ? 420 : 690;
            const col = row === 0 ? COL.red : COL.green;
            const T = row === 0 ? sa + 20 : w3t;
            const st = row === 0 ? sa : w3t - 10;
            return (
              <React.Fragment key={row}>
                <Box x={700} y={y} w={640} h={230} r={22} bg="#fff" sc={f >= st ? pp(f, st) : 0} />
                <Cap x={700} y={y - 108} en={row === 0 ? 'WPA2-Personal' : 'WPA3-Personal'} col={col} size={28} sc={pp(f, st)} />
                <Ic n="laptop" x={480} y={y - 20} s={90} sc={f >= st ? 1 : 0} />
                <Pic src={L1('router')} x={920} y={y - 20} h={90} sc={f >= st ? 1 : 0} />
                {[0, 1].map((k) => { const q = ((f - T + k * 30) % 60) / 60; return f >= T && q >= 0 ? <Env key={k} x={lerp(540, 860, k === 0 ? q : 1 - q)} y={y - 40 + k * 28} s={0.6} k={COL.yellow} op={Math.min(1, q * 8, (1 - q) * 8)} /> : null; })}
                <svg style={{position: 'absolute', left: 620, top: y + 10, overflow: 'visible', opacity: f >= T + 10 ? 1 : 0}} width={160} height={44}>
                  <rect x={0} y={0} width={160} height={44} rx={10} fill="#3A4260" stroke={NAVY} strokeWidth={4} />
                  <circle cx={34} cy={22} r={12} fill="#fff" stroke={NAVY} strokeWidth={3} /><circle cx={126} cy={22} r={12} fill="#fff" stroke={NAVY} strokeWidth={3} />
                  <line x1={46} y1={22} x2={114} y2={22} stroke={row === 0 ? COL.yellow : '#8890A5'} strokeWidth={5} strokeDasharray={row === 0 ? undefined : '3 9'} />
                </svg>
                {row === 1 && f >= w3t + 20 && [0, 1, 2, 3].map((i) => <svg key={i} style={{position: 'absolute', left: 640 + i * 32 + osc(f, 2, 8, i), top: y + 30, overflow: 'visible', opacity: 0.85}} width={1} height={1}><ellipse rx={34} ry={20} fill="#C9D3E8" /></svg>)}
                <Cap x={700} y={y + 62} en={row === 0 ? 'hacker records the handshake' : 'only fog on the tape'} ru={row === 0 ? 'подслушал рукопожатие' : 'записывать нечего'} size={24} sc={pp(f, T + 12)} col={col} w={560} />
                <Box x={1290} y={y} w={380} h={190} r={22} bg="#fff" sc={f >= T + 14 ? pp(f, T + 14) : 0}>
                  <Lock x={80} y={96} s={80} col={row === 0 && open2 ? COL.green : COL.yellow} open={row === 0 && open2} spin={row === 0 ? f * 12 : 0} />
                  <div style={{position: 'absolute', left: 150, top: 16, fontFamily: 'Menlo, monospace', ...tx(24, 800, row === 0 ? NAVY : '#B6BDCB')}}>
                    {row === 0 ? (open2 ? <span style={{color: '#2E8B57'}}>cafe1234 ✓</span> : tries[Math.floor(f / 4) % tries.length]) : '— — — —'}
                  </div>
                  <div style={{position: 'absolute', left: 150, top: 64, ...tx(22, 700, GREY)}}>{row === 0 ? 'brute force PSK' : 'nothing to try'}</div>
                  <div style={{position: 'absolute', left: 150, top: 118, ...tx(26, 900, row === 0 ? COL.red : COL.green)}}>{row === 0 ? (open2 ? 'cracked!' : 'trying…') : 'safe'}</div>
                </Box>
              </React.Fragment>
            );
          })}
          <Label f={f} at={w3t + 40} x={1290} y={840} en="SAE — PSK is never exposed" ru="пароль не раскрывается" />
        </div>
        <div style={{opacity: a3}}>
          <Pic src={M('cafe')} x={700} y={620} h={300} />
          {[0, 1, 2].map((i) => { const q = ((f - ow - 20 + i * 34) % 100) / 100; const sealed = q > 0.4; return f >= ow + 20 && q >= 0 ? <Env key={i} x={lerp(1250, 780, q)} y={640 - Math.sin(q * Math.PI) * 40 + i * 24} s={0.9} lk={sealed} op={Math.min(1, q * 8, (1 - q) * 6)} /> : null; })}
          {f >= ow + 20 && <Say x={1260} y={560} t="hi, my card…" sc={pp(f, ow + 20)} size={26} />}
          <Label f={f} at={ow + 6} x={960} y={805} en="OWE — encrypts open Wi-Fi" ru="шифрует открытый вайфай (входа по логину всё равно нет)" maxW={900} />
        </div>
        {f >= nt && (
          <>
            <Pic src={M('newlock')} x={960} y={560} h={230} sc={pp(f, nt)} />
            {([[640, 340, 'Personal: SAE', 'пароль не раскрывается'], [1280, 340, 'Enterprise: 802.1X/EAP, 192-bit (CNSA)', 'сильное шифрование для компаний'], [640, 770, 'Open networks: OWE', 'шифрует открытый вайфай'], [1280, 770, 'IoT onboarding: DPP', 'скан QR-кода устройства, заменяет WPS (уязвим)']] as [number, number, string, string][]).map(([x, y, en, ru], i) => (
              <Box key={i} x={x} y={y} w={540} h={116} r={18} sc={pp(f, nt + 10 + i * 24)} bg="#fff">
                <div style={{padding: '10px 18px', fontFamily: FONT}}><div style={tx(27)}>{en}</div><div style={tx(21, 500, GREY)}>{ru}</div></div>
              </Box>
            ))}
            <Note x={960} y={880} en="Requires Protected Management Frames (PMF) · no legacy protocols" ru="IoT-устройства часто без экрана (headless)" sc={pp(f, nt + 120)} size={24} />
          </>
        )}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'happy', [900, 560]], [C('b17.sae'), 'point', 'neutral', [640, 400]], [C('b17.sae') + 200, 'explain', 'happy', [640, 650]], [C('b17.owe'), 'point', 'happy', [860, 640]], [LE('b17') + 22, 'explain', 'happy', [960, 560]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'happy', [900, 560]], [C('b17.sae'), 'think', 'think', [640, 400]], [C('b17.owe'), 'thumb', 'happy', [860, 640]], [LE('b17') + 22, 'idle', 'neutral', [960, 560]]])),
};

/* ================= 15 recap ================= */
const RECAP: [string, string[], string, string][] = [
  ['b18.r1', [M('table')], 'Wi-Fi avoids collisions: CSMA/CA', 'не ловит столкновения, а избегает'],
  ['b18.r2', ['icon:search', 'icon:key', 'icon:handshake'], 'Discover → Authenticate → Associate', 'три шага входа в сеть'],
  ['b18.r3', [M('sign'), L1('hacker')], 'Evil twin = rogue AP with the same SSID', 'двойник с тем же именем'],
  ['b18.r4', [M('cafe'), 'icon:mask'], 'Cloaking and MAC filtering stop only casual users', 'хакера не держат'],
  ['b18.r5', [M('newlock'), 'icon:server'], 'WPA2/WPA3 with AES · Enterprise = RADIUS', 'надёжные замок и вход'],
];
const recap: SceneDef = {
  id: 'recap', tint: ['#FFF3D1', '#FDE39C'],
  Stage: ({f}) => {
    const rc = C('b18.recap'), gt = C('s10.got'), by = C('b19.bye');
    const out = 1 - prog(f, by - 2, 10);
    return (
      <>
        <TermCard f={f} at={rc} term="Main points" ru="итак, главное" />
        {RECAP.map(([c, pics, en, ru], i) => {
          const a = C(c);
          if (f < a) return null;
          const p = pop(f, a, 180, 13);
          return (
            <div key={c} style={{position: 'absolute', left: 400, top: 292 + i * 108, width: 840, height: 96, opacity: clamp01(p * 1.4) * out, transform: `translateX(${(1 - p) * -60}px)`, background: 'rgba(255,255,255,0.95)', border: `4px solid ${NAVY}`, borderRadius: 18, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 14, padding: '0 16px', fontFamily: FONT}}>
              <div style={{position: 'relative', width: 150, height: 84, flex: 'none'}}>
                {pics.map((s, j) => {
                  const x = pics.length === 1 ? 75 : pics.length === 2 ? 40 + j * 70 : 28 + j * 48;
                  return s.startsWith('icon:') ? <Ic key={s} n={s.slice(5)} x={x} y={42} s={64} /> : <Pic key={s} src={s} x={x} y={42} h={70} />;
                })}
              </div>
              <div style={{whiteSpace: 'nowrap'}}><div style={tx(26)}>{en}</div><div style={tx(21, 500, GREY)}>{ru}</div></div>
            </div>
          );
        })}
        {f >= gt - 6 && (
          <>
            <Pic src={M('cafe')} x={1410} y={600} h={250} sc={pp(f, gt - 6)} op={out} />
            <Sign x={1340} y={400} h={100} sc={pp(f, gt - 4)} op={out} tag={false} />
            <Sign x={1480} y={400} h={100} hot sc={pp(f, gt - 2)} op={out} tag={false} />
            <Stamp f={f} at={gt + 24} x={1480} y={440} t="BLOCKED" rot={-14} out={by - 2} />
            <div style={{position: 'absolute', left: 1410, top: 780, opacity: out}}>
              <svg style={{position: 'absolute', left: -90, top: -90, overflow: 'visible', transform: `scale(${pp(f, gt + 8)})`}} width={180} height={180}><circle cx={90} cy={90} r={84} fill="rgba(60,190,190,0.28)" stroke={COL.teal} strokeWidth={6} /></svg>
              <Ic n="laptop" x={0} y={0} s={100} /><Pill x={0} y={70} t="VPN" bg={COL.teal} size={24} />
            </div>
          </>
        )}
        {f >= by && Array.from({length: 46}).map((_, i) => {
          const t = f - by - (i % 12) * 2;
          if (t < 0) return null;
          const x = 400 + hr(i + 1) * 1150 + Math.sin(t * 0.1 + i) * 20, y = -20 + t * (5 + hr(i + 7) * 4);
          return y > 1000 ? null : <div key={i} style={{position: 'absolute', left: x, top: y, width: 14, height: 22, borderRadius: 3, background: [COL.blue, COL.coral, COL.teal, COL.yellow, COL.purple, COL.green][i % 6], transform: `rotate(${t * 9 + i * 40}deg)`}} />;
        })}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'happy', [830, 500]], [C('b18.r1'), 'point', 'neutral', [830, 346]], [C('b18.r3'), 'explain', 'neutral', [830, 558]], [C('b18.r5'), 'point', 'happy', [830, 770]], [C('s10.got'), 'think', 'happy', [1410, 600]], [C('b19.bye'), 'wave', 'happy', [960, 500]], [C('b19.bye') + 40, 'cheer', 'happy', [960, 500]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [830, 500]], [C('b18.r2'), 'think', 'think', [830, 452]], [C('b18.r4'), 'idle', 'happy', [830, 664]], [C('s10.got'), 'thumb', 'proud', [1410, 600]], [C('b19.bye'), 'hand', 'happy', [960, 500]]])),
};

export const LEC: LectureDef = {
  id: 'lm05', num: 5, title: 'Wireless Network Communication', titleRu: 'Беспроводные сети', tl, dir: 'lm05', man: {},
  scenes: [hook, wlan, csma, join, scan, wlc, threats, dos, rogue, twin, hide, locks, modes, wpa3, recap],
};
