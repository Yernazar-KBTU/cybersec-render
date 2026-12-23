import React from 'react';
import tl from '../data/lm12_timeline.json';
import {LectureDef, SceneDef, B, S} from '../scenes/common';
import {Arrow, BigText, Bubble, Burst, Check, FONT, Hearts, Label, NoSign, StampX, TermCard} from '../lib/ui';
import {C, COL, NAVY, clamp01, fadeIn, lerp, osc, pop, prog, rnd, scene, soft} from '../lib/anim';
import {Bar, Box, Cam, Cap, Gauge, Go, Ic, Line, List, Msg, Note, Packet, Paged, Paper, Phone, Pic, Split, Steps, StepsV, Stream, Txt, VS, Win, Zone, shake, travel} from '../lib/kit';
import {Emo} from '../lib/Char';

/* Module 12. System and Network Defense. Plan: work/lecturem12/script.md */
const M = (n: string) => `lm12/${n}`;
const L = (n: string) => `lm01/${n}`;
const P = (n: string) => `pool/${n}`;
type K = [number, string, Emo?, [number, number]?];
const act = (f: number, ks: K[]) => {
  let pose = ks[0][1];
  let emo: Emo = ks[0][2] ?? 'neutral';
  let gaze: [number, number] | undefined = ks[0][3];
  for (const k of ks) if (f >= k[0]) { pose = k[1]; if (k[2]) emo = k[2]; if (k[3]) gaze = k[3]; }
  return {pose, emo, gaze};
};
const GREY = '#66728C';
const RED = COL.red, GRN = COL.green;
const tx = (size: number, weight = 800, color: string = NAVY): React.CSSProperties => ({fontSize: size, fontWeight: weight, color, lineHeight: 1.15});
const hopY = (f: number, a: number, h = 36) => -Math.sin(prog(f, a, 14) * Math.PI) * h;
/** right column notes (x 1115..1575) */
const NX = 1345;
const PG = (f: number, pages: {at: number; rows: [string, string?][]; title?: string}[], o: {y?: number; size?: number; x?: number; w?: number} = {}) => <Paged f={f} pages={pages} x={o.x ?? NX} w={o.w ?? 460} size={o.size ?? 25} y={o.y ?? 560} />;
/** small pill label */
const Pill: React.FC<{x: number; y: number; t: string; col?: string; sc?: number; op?: number; size?: number; fg?: string}> = ({x, y, t, col = '#fff', sc = 1, op = 1, size = 26, fg = NAVY}) =>
  sc <= 0.001 || op <= 0 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${sc})`, opacity: op, background: col, border: `3px solid ${NAVY}`, borderRadius: 30, padding: '3px 18px 4px', whiteSpace: 'nowrap', fontFamily: FONT, ...tx(size, 800, fg)}}>{t}</div>;
const Lamp: React.FC<{x: number; y: number; col: string; on: boolean; r?: number}> = ({x, y, col, on, r = 18}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r, background: on ? col : '#9AA3B5', border: `4px solid ${NAVY}`, boxSizing: 'border-box', boxShadow: on ? `0 0 ${r * 1.6}px ${col}` : undefined}} />
);
const Fing: React.FC<{x: number; y: number; s?: number; col?: string; op?: number}> = ({x, y, s = 160, col = NAVY, op = 1}) => (
  <svg viewBox="0 0 100 100" width={s} height={s} style={{position: 'absolute', left: x - s / 2, top: y - s / 2, opacity: op, overflow: 'visible'}} fill="none" stroke={col} strokeWidth={4.5} strokeLinecap="round">
    <path d="M20 60 Q18 25 50 18 Q82 25 80 60" /><path d="M30 70 Q28 36 50 30 Q72 36 70 66" /><path d="M40 82 Q38 48 50 42 Q62 48 60 72" /><path d="M50 90 L50 54" /><path d="M30 86 Q34 78 33 72" /><path d="M70 82 Q66 76 68 70" />
  </svg>
);
const Ecg: React.FC<{x: number; y: number; w?: number; h?: number; speed: number; f: number; col?: string}> = ({x, y, w = 260, h = 160, speed, f, col = GRN}) => {
  const Pd = 130;
  const off = (f * speed) % Pd;
  const d = Array.from({length: 4}).map((_, i) => `M${i * Pd} 80 L${i * Pd + 40} 80 L${i * Pd + 52} 50 L${i * Pd + 64} 120 L${i * Pd + 76} 25 L${i * Pd + 88} 80 L${i * Pd + Pd} 80`).join(' ');
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, background: '#10162A', border: `6px solid ${NAVY}`, borderRadius: 18, boxSizing: 'border-box', overflow: 'hidden', boxShadow: '0 8px 0 rgba(33,41,63,0.15)'}}>
      <svg width={w} height={h} style={{position: 'absolute', left: -off, top: 0}}><path d={d} fill="none" stroke={col} strokeWidth={5} strokeLinejoin="round" transform={`translate(0 ${(h - 160) / 2}) scale(1 ${h / 160})`} /></svg>
    </div>
  );
};
const Docu: React.FC<{x: number; y: number; w?: number; h?: number; rot?: number; sc?: number; op?: number; bad?: boolean; label?: string}> = ({x, y, w = 130, h = 170, rot = 0, sc = 1, op = 1, bad, label}) =>
  sc <= 0.001 || op <= 0 ? null : (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: op, transform: `rotate(${rot}deg) scale(${sc})`, background: '#fff', border: `5px solid ${NAVY}`, borderRadius: 10, boxSizing: 'border-box', padding: 14, boxShadow: '0 6px 0 rgba(33,41,63,0.12)'}}>
      {label && <div style={{...tx(22, 900), fontFamily: FONT}}>{label}</div>}
      {[0, 1, 2, 3].map((i) => <div key={i} style={{height: 8, marginTop: 11, borderRadius: 4, width: i === 2 ? '55%' : '100%', background: bad && i === 1 ? RED : '#D5DCE8'}} />)}
    </div>
  );
const Door: React.FC<{x: number; y: number; w?: number; h?: number; open: number; col?: string}> = ({x, y, w = 200, h = 300, open, col = '#A8742F'}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, background: '#2B3350', border: `6px solid ${NAVY}`, boxSizing: 'border-box', borderRadius: '12px 12px 0 0', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: w - 12, height: h - 6, background: col, borderRight: `5px solid ${NAVY}`, transformOrigin: '0% 50%', transform: `perspective(600px) rotateY(${-open * 80}deg)`}}>
      <div style={{position: 'absolute', right: 16, top: h * 0.5, width: 18, height: 18, borderRadius: 9, background: COL.yellow, border: `3px solid ${NAVY}`}} />
    </div>
  </div>
);
const Jar: React.FC<{x: number; y: number; en: string; sc?: number; col?: string; children?: React.ReactNode}> = ({x, y, en, sc = 1, col = '#CFE8FF', children}) =>
  sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: x - 120, top: y - 140, width: 240, height: 280, transform: `scale(${sc})`}}>
      <div style={{position: 'absolute', left: 30, top: 0, width: 180, height: 36, background: COL.coral, border: `5px solid ${NAVY}`, borderRadius: 12}} />
      <div style={{position: 'absolute', left: 8, top: 30, width: 224, height: 250, background: col, border: `6px solid ${NAVY}`, borderRadius: '30px 30px 50px 50px', opacity: 0.92, boxSizing: 'border-box'}}>
        <div style={{position: 'absolute', left: 14, right: 14, top: 90, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 10, textAlign: 'center', padding: '6px 0', ...tx(27, 900)}}>{en}</div>
      </div>
      {children}
    </div>
  );
const Cb: React.FC<{x: number; y: number; w?: number; t: string; sub?: string; sc?: number; op?: number; col?: string; fg?: string; mono?: boolean; rot?: number}> = ({x, y, w = 230, t, sub, sc = 1, op = 1, col = '#fff', fg = NAVY, mono, rot = 0}) =>
  sc <= 0.001 || op <= 0 ? null : (
    <div style={{position: 'absolute', left: x - w / 2, top: y - 40, width: w, minHeight: 80, opacity: op, transform: `scale(${sc}) rotate(${rot}deg)`, background: col, border: `4px solid ${NAVY}`, borderRadius: 12, boxSizing: 'border-box', padding: '6px 10px', textAlign: 'center', fontFamily: mono ? 'Menlo, monospace' : FONT, boxShadow: '0 5px 0 rgba(33,41,63,0.12)', display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
      <div style={tx(27, 800, fg)}>{t}</div>{sub && <div style={tx(20, 500, GREY)}>{sub}</div>}
    </div>
  );

/* ================= 1 hook ================= */
const hook: SceneDef = {
  id: 'hook', tint: ['#C9D3F2', '#FBE9B7'],
  Stage: ({f}) => {
    const d = C('s01.dark'), g = C('b01.gen'), l = C('b01.layers');
    const dark = prog(f, d, 6) * (1 - prog(f, g + 16, 10));
    const lit = 1 - dark;
    const speed = dark > 0.5 ? 0.9 : 3;
    const ring = (i: number) => soft(f, l + 4 + i * 16, 110);
    const names: [string, string, number, number][] = [['Physical', 'физическая', 700, 440], ['Application', 'приложения', 1289, 410], ['Network', 'сеть', 1358, 715], ['Resilience', 'устойчивость', 1250, 872]];
    return (
      <>
        <div style={{position: 'absolute', left: 760, top: 340, width: 400, height: 420, borderRadius: 200, background: 'radial-gradient(circle, rgba(255,214,90,0.85), rgba(255,214,90,0))', opacity: lit * 0.9}} />
        <Pic src={M('hospital')} x={960} y={560} h={430} sc={soft(f, 0, 120)} style={{filter: `brightness(${1 - 0.6 * dark})`}} />
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, background: 'rgba(10,16,40,0.42)', opacity: dark}} />
        <Ecg x={1380} y={560} speed={speed} f={f} col={dark > 0.5 ? RED : GRN} />
        <Cap x={1380} y={650} en="Monitor" ru="монитор пациента" op={soft(f, 4, 120)} />
        <Pic src={M('generator')} x={600} y={650} h={260} sc={pop(f, g - 4, 150, 12)} rot={shake(f, g, 40, 3)} />
        {f >= g && [0, 1, 2].map((i) => { const q = ((f - g + i * 14) % 42) / 42; return <div key={i} style={{position: 'absolute', left: 560 + i * 18 - q * 20, top: 480 - q * 110, width: 34 + q * 40, height: 34 + q * 40, borderRadius: '50%', background: '#9AA3B5', opacity: 0.7 * (1 - q)}} />; })}
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: fadeIn(f, g + 6, 6)}} width={1} height={1}>
          <path d="M 700 730 Q 740 790 790 740 T 880 720" fill="none" stroke={NAVY} strokeWidth={10} strokeLinecap="round" />
          {f >= g + 8 && f < g + 60 && (() => { const q = ((f - g - 8) % 26) / 26; const bx = lerp(700, 880, q), by = lerp(730, 720, q); return <polygon points={`${bx},${by - 26} ${bx - 14},${by + 4} ${bx - 2},${by + 4} ${bx - 8},${by + 28} ${bx + 14},${by - 8} ${bx + 2},${by - 8}`} fill={COL.yellow} stroke={NAVY} strokeWidth={3} />; })()}
        </svg>
        <Burst f={f} at={g + 20} x={900} y={560} r={110} color={COL.yellow} n={10} />
        {names.map(([en, ru, x, y], i) => (
          <React.Fragment key={en}>
            <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: 0.9}} width={1} height={1}><ellipse cx={960} cy={565} rx={(300 + i * 80) * ring(i)} ry={(215 + i * 47) * ring(i)} fill={['rgba(115,199,92,0.10)', 'rgba(64,133,255,0.10)', 'rgba(41,189,173,0.10)', 'rgba(255,201,64,0.12)'][i]} stroke={[COL.green, COL.blue, COL.teal, COL.yellow][i]} strokeWidth={7} strokeDasharray="22 12" strokeDashoffset={-f * 1.5} /></svg>
            <Cap x={x} y={y} en={en} ru={ru} sc={pop(f, l + 14 + i * 16, 180, 12)} size={28} />
          </React.Fragment>
        ))}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'idle', 'neutral', [960, 560]], [C('s01.dark'), 'think', 'worried', [960, 520]], [C('b01.gen'), 'explain', 'happy', [600, 650]], [C('b01.layers'), 'point', 'happy', [960, 520]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [960, 560]], [C('s01.dark'), 'panic', 'worried', [960, 520]], [C('b01.gen'), 'hand', 'surprised', [600, 650]], [C('b01.layers'), 'thumb', 'happy', [960, 520]]])),
};

/* ================= 2 fence ================= */
const fence: SceneDef = {
  id: 'fence', tint: ['#E4F4DC', '#C9EBB8'],
  Stage: ({f}) => {
    const s0 = scene('fence').startF;
    const fe = C('b02.fence'), bd = C('b02.badge'), rf = C('b02.rfid');
    const pan = prog(f, bd - 8, 26);
    const walk = ((f - fe - 20) % 90) / 90;
    const ix = f > fe + 20 ? 400 + Math.min(1, walk * 1.6) * 190 : 400;
    const bounce = f > fe + 20 && walk > 0.62 ? -(walk - 0.62) * 600 : 0;
    const iy = f > fe + 20 ? 700 - Math.sin(Math.min(1, walk * 3) * Math.PI) * 0 : 700;
    const ticks: [number, string, string][] = [[640, '1 m — deters casual trespassers', 'пугает случайных'], [520, '2 m — too high to climb', 'не перелезть'], [400, '2.5 m — delays a determined intruder', 'задерживает упорного']];
    const reader = (cx: number) => <div style={{position: 'absolute', left: cx - 36, top: 520, width: 72, height: 120, background: '#3A4466', border: `5px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box'}}><div style={{margin: '14px auto 0', width: 40, height: 14, borderRadius: 4, background: '#10162A'}} /><Lamp x={36} y={78} r={13} col={f >= bd + 80 ? GRN : COL.yellow} on /></div>;
    const bagX = lerp(1000, 1540, prog(f, rf + 8, 60));
    const frameGlow = f >= rf + 36 && f < rf + 100;
    return (
      <>
        <TermCard f={f} at={fe} out={bd - 10} term="Fencing / physical barriers" def="The outermost, most visible layer of defense." ru="забор — внешний слой защиты" small hl={[['outermost', fe + 12]]} />
        <Cam f={f} k={[[bd - 8, {x: -520}]]} d={26}>
          <div style={{opacity: 1 - prog(f, bd - 4, 16)}}>
            <Pic src={M('fence')} x={720} y={760} w={560} bottom sc={soft(f, s0 + 4, 120)} />
            <Pic src={L('hacker')} x={ix + bounce * 0.4} y={iy - 40} h={150} sc={pop(f, fe + 14, 170, 12)} rot={bounce * 0.05} />
            <Burst f={f} at={fe + 62} x={600} y={660} r={70} color={COL.yellow} n={8} />
            <Pic src={P('l15_5')} x={1086} y={560} h={96} rot={90} sc={0.001 + pop(f, fe + 16, 150, 14)} />
            {ticks.map(([y, en, ru], i) => (
              <React.Fragment key={i}>
                <div style={{position: 'absolute', left: 1050, top: y - 3, width: 66 * soft(f, fe + 24 + i * 28, 120), height: 6, background: NAVY}} />
                <Cap x={1140} y={y - 28} en="" sc={0} />
                <div style={{position: 'absolute', left: 1130, top: y - 34, opacity: soft(f, fe + 30 + i * 28, 120), fontFamily: FONT, whiteSpace: 'nowrap'}}><div style={tx(26)}>{en}</div><div style={tx(20, 500, GREY)}>{ru}</div></div>
              </React.Fragment>
            ))}
            <Cap x={690} y={790} en="barbed wire — top guard" ru="колючая проволока" op={fadeIn(f, fe + 70, 10)} />
          </div>
          <Door x={1420} y={620} w={190} h={330} open={prog(f, bd + 70, 20)} />
          {reader(1560)}
          <Txt x={1420} y={440} t="Access badge" size={28} bg="#fff" op={fadeIn(f, bd - 4, 8) * (1 - prog(f, rf - 8, 8))} />
          {f >= bd + 2 && f < bd + 80 && <div style={{position: 'absolute', left: lerp(1330, 1550, prog(f, bd + 6, 28)), top: 540 + lerp(0, 20, prog(f, bd + 6, 28)), width: 70, height: 46, background: COL.yellow, border: `4px solid ${NAVY}`, borderRadius: 8, opacity: 1 - prog(f, bd + 38, 10)}}><div style={{margin: '8px 8px 0', height: 8, background: NAVY}} /></div>}
          {/* RFID */}
          <svg style={{position: 'absolute', left: 1420, top: 620, overflow: 'visible', opacity: fadeIn(f, rf, 8)}} width={1} height={1}>
            {frameGlow && [0, 1, 2].map((i) => <ellipse key={i} cx={0} cy={-10} rx={60 + ((f - rf + i * 14) % 42) * 4} ry={120 + ((f - rf + i * 14) % 42) * 3} fill="none" stroke={COL.blue} strokeWidth={5} opacity={1 - ((f - rf + i * 14) % 42) / 42} />)}
          </svg>
          {f >= rf && <div style={{position: 'absolute', left: bagX - 70, top: 650 - Math.abs(Math.sin(f * 0.4)) * 10, opacity: fadeIn(f, rf, 6)}}>
            <svg width={140} height={130}><path d="M30 40 Q70 -20 110 40" fill="none" stroke={NAVY} strokeWidth={8} /><rect x={8} y={36} width={124} height={86} rx={16} fill={COL.coral} stroke={NAVY} strokeWidth={5} /><rect x={50} y={60} width={40} height={24} rx={5} fill={COL.yellow} stroke={NAVY} strokeWidth={3} strokeDasharray="6 4" /></svg>
          </div>}
          <Pic src={P('l13_8')} x={1420} y={410} h={110} sc={frameGlow ? 1 + osc(f, 4, 0.08) : 0.001} />
          <Label f={f} at={rf + 36} x={1400} y={800} en="RFID asset tag" ru="метку видно даже в сумке" size={28} />
        </Cam>
        {f >= bd && f < rf - 6 && <div style={{opacity: 1 - prog(f, rf - 12, 8)}}><StepsV f={f} at={[bd + 6, bd + 36, bd + 66, bd + 96, bd + 124]} labels={[['Swipe badge', 'провёл карту'], ['Reader reads number', 'считал номер'], ['Number to computer', 'номер в компьютер'], ['Access decision', 'решение'], ['Logged', 'запись в лог']]} x={400} y={340} rowH={96} w={340} size={25} /></div>}
        {f >= bd + 124 && f < rf - 6 && <Paper x={1010} y={800} en="Log: door 4 — OK" ru="новая строка" rot={-3} sc={pop(f, bd + 124, 170, 12)} />}
        {PG(f, [{at: bd + 20, rows: [['Guards — decide on the spot', 'решают на месте'], ['Guards — cost, human error', 'дорого, ошибаются'], ['Video surveillance — 24/7, cheaper', 'пишет круглые сутки'], ['Cameras: entrances, exits, stairs', 'на всех входах']]}, {at: rf + 30 + 112, rows: [['RFID — many tags at once', 'много меток сразу'], ['No line of sight needed', 'видеть метку не нужно'], ['Barriers: gates, bollards, shelters', 'ворота, столбики, будки'], ['Inspect fences, no cars near', 'проверяй забор']]}])}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'idle', 'neutral', [720, 600]], [C('b02.fence'), 'point', 'neutral', [720, 560]], [C('b02.badge'), 'explain', 'neutral', [1200, 600]], [C('b02.rfid'), 'point', 'happy', [1200, 600]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [720, 560]], [C('b02.fence'), 'think', 'neutral', [720, 560]], [C('b02.badge'), 'hand', 'neutral', [1200, 600]], [C('b02.rfid'), 'panic', 'surprised', [1040, 700]], [C('b02.rfid', 70), 'thumb', 'happy', [1200, 620]]])),
};

/* ================= 3 bio ================= */
const bio: SceneDef = {
  id: 'bio', tint: ['#EFE6FB', '#DCCEF5'],
  Stage: ({f}) => {
    const b = C('b03.bio'), t1 = C('b03.t1'), t2 = C('b03.t2'), ask = C('s02.ask'), cer = C('b04.cer'), low = C('b04.low');
    const lay = prog(f, cer - 4, 26);
    const SX = lerp(870, 500, lay), SY = lerp(565, 540, lay), SC = lerp(1, 0.62, lay);
    const door = prog(f, t2 + 10, 18);
    const chips: [string, string][] = [['Face', COL.blue], ['Fingerprint', COL.coral], ['Hand', COL.teal], ['Iris', COL.purple], ['Retina', COL.yellow], ['Signature', COL.green], ['Voice', COL.blue]];
    const dx = f < t1 ? 560 : f < t1 + 30 ? lerp(560, 740, prog(f, t1, 12)) : lerp(740, 560, prog(f, t1 + 14, 16));
    const hx = f < t2 ? 520 : lerp(520, 720, prog(f, t2 - 10, 14));
    const gx = (t: number) => { const q = prog(f, cer + 8, 60); return t; };
    const draw = prog(f, cer + 10, 60);
    const path = (fn: (t: number) => number) => Array.from({length: 21}).map((_, i) => `${i ? 'L' : 'M'}${(i / 20) * 400} ${300 * (1 - fn(i / 20))}`).join(' ');
    const dot2 = prog(f, low + 8, 24);
    return (
      <>
        <TermCard f={f} at={b} out={cer - 4} term="Biometrics" def="Physiological or behavioral characteristics used to identify a person." ru="вход по телу или поведению" small hl={[['Physiological', b + 20], ['behavioral', b + 40]]} />
        <div style={{opacity: 1}}>
          <div style={{position: 'absolute', left: SX - 190 * SC, top: SY - 220 * SC, width: 380 * SC, height: 440 * SC, background: '#B9A5E8', border: `6px solid ${NAVY}`, borderRadius: 14, transform: 'none', overflow: 'hidden', opacity: 1 - 0.0}}>
            <div style={{position: 'absolute', left: 0, top: 0, width: 380, height: 440, transformOrigin: '0 0', transform: `scale(${SC})`}}>
              <Door x={190} y={220} w={380} h={440} open={door} col="#C9A4E8" />
            </div>
          </div>
          <div style={{position: 'absolute', left: SX - 130 * SC, top: SY - 190 * SC, width: 260 * SC, height: 340 * SC, transform: `scale(${soft(f, b - 4, 130)})`, background: '#F4F1FF', border: `6px solid ${NAVY}`, borderRadius: 24, boxSizing: 'border-box', boxShadow: '0 8px 0 rgba(33,41,63,0.15)', opacity: 1 - door * 0}}>
            <Lamp x={70 * SC} y={34 * SC} col={RED} on={f >= t1 + 6 && f < t1 + 50} r={20 * SC} />
            <Lamp x={190 * SC} y={34 * SC} col={GRN} on={f >= t2 + 6} r={20 * SC} />
            <Fing x={130 * SC} y={170 * SC} s={150 * SC} col={f >= t2 ? RED : NAVY} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 255 * SC, textAlign: 'center', ...tx(34 * SC, 900, f >= t2 + 6 ? GRN : f >= t1 + 6 && f < t1 + 50 ? RED : GREY)}}>{f >= t2 + 6 ? 'OK' : f >= t1 + 6 && f < t1 + 50 ? 'DENIED' : 'SCAN'}</div>
          </div>
        </div>
        {chips.map(([t, c], i) => {
          const ang = (-72 + i * 24) * Math.PI / 180;
          return <Pill key={t} x={870 + 310 * Math.cos(ang) * 1.0} y={565 + 290 * Math.sin(ang)} t={t} col={c} fg={c === COL.yellow ? NAVY : '#fff'} sc={pop(f, b + 8 + i * 14, 180, 12) * (1 - prog(f, t1 - 6, 8))} />;
        })}
        <Ic n="user" x={dx} y={600} s={170} op={f >= t1 - 30 && f < t2 - 10 ? 1 : 0} sc={f >= t1 - 30 ? 1 : 0} />
        <div style={{position: 'absolute', left: dx + 20, top: 640, width: 46, height: 30, background: GRN, border: `4px solid ${NAVY}`, borderRadius: 6, opacity: f >= t1 - 30 && f < t2 - 10 ? 1 : 0}} />
        <Label f={f} at={t1 + 8} out={t2 - 8} x={640} y={800} en="Type I — false rejection" ru="своего не пустили" color={RED} size={28} />
        <Pic src={L('hacker')} x={hx} y={620} h={220} op={f >= t2 - 14 && f < cer - 2 ? 1 : 0} sc={f >= t2 - 14 ? pop(f, t2 - 14, 160, 12) : 0} />
        <Burst f={f} at={t2 + 8} x={870} y={560} r={150} color={RED} n={12} />
        <Label f={f} at={t2 + 8} out={cer - 4} x={640} y={810} en="Type II — false acceptance" ru="пустили чужого — опаснее" color={RED} size={28} />
        {f >= t2 + 8 && f < cer && <div style={{position: 'absolute', left: SX - 150, top: SY - 210, width: 300, height: 420, borderRadius: 20, border: `7px solid ${RED}`, opacity: 0.4 + 0.5 * Math.abs(Math.sin(f * 0.3)), pointerEvents: 'none'}} />}
        {/* CER graph */}
        {f >= cer && (
          <div style={{position: 'absolute', left: 660, top: 330, width: 440, height: 360, opacity: fadeIn(f, cer + 2, 8), fontFamily: FONT}}>
            <svg width={440} height={360} style={{overflow: 'visible'}}>
              <line x1={20} y1={320} x2={430} y2={320} stroke={NAVY} strokeWidth={5} /><line x1={20} y1={320} x2={20} y2={0} stroke={NAVY} strokeWidth={5} />
              <g transform="translate(20 10)">
                <path d={path((t) => 1 - t)} fill="none" stroke={COL.blue} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
                <path d={path((t) => t)} fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
                {f >= low && <><path d={path((t) => Math.pow(1 - t, 3))} fill="none" stroke={COL.blue} strokeWidth={6} strokeDasharray="10 8" /><path d={path((t) => Math.pow(t, 3))} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="10 8" /></>}
                <circle cx={200} cy={150 + dot2 * 112} r={17 * pop(f, cer + 66, 180, 10)} fill={COL.yellow} stroke={NAVY} strokeWidth={5} />
              </g>
            </svg>
            <div style={{position: 'absolute', left: 20, top: 332, ...tx(25, 800)}}>sensitivity <span style={{...tx(20, 500, GREY)}}> чувствительность</span></div>
            <div style={{position: 'absolute', left: 30, top: 2, ...tx(24, 800, COL.blue)}}>false acceptance</div>
            <div style={{position: 'absolute', left: 250, top: 190, ...tx(24, 800, RED)}}>false rejection</div>
          </div>
        )}
        <Cap x={880} y={dot2 > 0.2 ? 740 : 720} en="CER — Crossover Error Rate" ru="точка, где ошибки равны" sc={pop(f, cer + 66, 170, 12)} size={26} />
        <Txt x={600} y={800} t="" />
        <Label f={f} at={low + 20} x={640} y={810} en="Lower CER = more accurate" ru="ниже — точнее" size={26} />
        {PG(f, [{at: t2 + 30, rows: [['Accuracy — the most important', 'точность важнее всего'], ['Acceptance rate = % of impostors let in', 'доля пущенных чужих'], ['Also: speed, acceptability', 'скорость, удобство'], ['Storage cost, enrollment time', 'хранение, время записи']]}])}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [870, 560]], [C('b03.t1'), 'point', 'neutral', [740, 600]], [C('b03.t2'), 'point', 'worried', [720, 620]], [C('s02.ask'), 'idle', 'neutral', [870, 560]], [C('b04.cer'), 'point', 'neutral', [880, 520]], [C('b04.low'), 'explain', 'happy', [880, 600]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [870, 560]], [C('b03.t2'), 'panic', 'surprised', [720, 620]], [C('s02.ask'), 'think', 'think', [870, 560]], [C('b04.cer'), 'idle', 'neutral', [880, 520]], [C('b04.low'), 'thumb', 'happy', [880, 600]]])),
};

/* ================= 4 appdev ================= */
const appdev: SceneDef = {
  id: 'appdev', tint: ['#DFF0FF', '#BFDDF8'],
  Stage: ({f}) => {
    const dv = C('b05.dev'), st = C('b05.stage'), pd = C('b05.prod'), pv = C('b05.prov');
    const q = prog(f, pv - 6, 24);
    const [bx, by] = travel(f, [[540, 640], [790, 640, st - 4], [1040, 640, pd - 4]], 20, 40);
    const room = (x: number, en: string, ru: string, at: number, col: string, kids: React.ReactNode) => (
      <>
        <Box x={x} y={520} w={230} h={270} bg={col} r={22} sc={pop(f, at, 150, 13)}>{null}</Box>
        <Cap x={x} y={338} en={en} ru={ru} sc={pop(f, at + 4, 170, 12)} size={28} />
        {kids}
      </>
    );
    return (
      <>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '790px 520px', transform: `translate(0px, ${-250 * q}px) scale(${1 - 0.5 * q})`}}>
          <div style={{position: 'absolute', left: 430, top: 676, width: 720, height: 34, background: '#4A5373', border: `5px solid ${NAVY}`, borderRadius: 17, opacity: soft(f, dv - 4, 120)}}>
            {Array.from({length: 9}).map((_, i) => <div key={i} style={{position: 'absolute', left: 14 + i * 80 + ((f * 1.2) % 80), top: 7, width: 16, height: 16, borderRadius: 8, background: '#9AA3B5', opacity: 0.9, display: 14 + i * 80 + ((f * 1.2) % 80) > 690 ? 'none' : 'block'}} />)}
          </div>
          {room(540, 'Development', 'разработка', dv, '#FFF3D6', <>
            <Pic src={P('l12_2')} x={500} y={590} h={90} sc={pop(f, dv + 8, 150, 12)} />
            <Ic n="gear" x={580} y={500} s={84} rot={f * 5} sc={pop(f, dv + 10, 170, 12)} />
            <Ic n="gear" x={510} y={470} s={56} rot={-f * 7} sc={pop(f, dv + 14, 170, 12)} />
          </>)}
          {room(790, 'Staging', 'копия', st - 8, '#E6F1FF', <>
            <div style={{position: 'absolute', left: 700, top: 420, width: 180, height: 130, border: `5px dashed ${GREY}`, borderRadius: 14, opacity: fadeIn(f, st, 8)}} />
            <Pic src={L('magnifier')} x={830 + osc(f, 2, 10)} y={560 + osc(f, 2.6, 6)} h={130} sc={pop(f, st + 8, 150, 12)} />
            <Check f={f} at={st + 40} x={880} y={470} size={70} />
          </>)}
          {room(1040, 'Production', 'боевая', pd - 8, '#E4F8E6', <>
            <Win x={1040} y={500} w={180} h={130} sc={pop(f, pd, 160, 12)} bar={COL.green}>
              <div style={{position: 'absolute', left: 14, top: 14, width: 150, height: 54, background: '#EAF2FF', borderRadius: 6, border: `3px solid ${NAVY}`}}><svg width={150} height={54}><path d="M6 40 L30 30 L50 36 L80 14 L110 24 L142 8" stroke={RED} strokeWidth={4} fill="none" /></svg></div>
            </Win>
            <Ic n="heart" x={1040} y={590} s={64} sc={pop(f, pd + 14, 170, 8)} />
          </>)}
          {f >= dv + 6 && f < pv + 20 && <Box x={bx} y={by} w={96} h={96} bg={COL.yellow} r={14} sc={pop(f, dv + 6, 170, 12)} rot={f > st - 4 && f < st + 16 ? osc(f, 6, 6) : 0}><div style={tx(34, 900)}>{'</>'}</div></Box>}
          <Note x={600} y={790} en="Less restrictive, lower security" ru="меньше ограничений" sc={pop(f, dv + 34, 170, 12)} op={1 - prog(f, st + 30, 8)} size={24} />
          <Note x={790} y={790} en="Security settings OK" ru="проверка настроек" sc={pop(f, st + 44, 170, 12)} size={24} />
        </div>
        {f >= pv && (
          <>
            <Win x={790} y={600} w={540} h={290} url="portal.hospital.org" sc={pop(f, pv, 150, 12)}>
              <div style={{position: 'absolute', left: 24, top: 24, width: 210, height: 150, background: '#E6F1FF', border: `4px solid ${NAVY}`, borderRadius: 16, textAlign: 'center', paddingTop: 36, ...tx(26, 900)}}>Provisioning<div style={tx(20, 500, GREY)}>установить / обновить</div></div>
              <div style={{position: 'absolute', left: 276, top: 24, width: 210, height: 150, background: '#FFE6E4', border: `4px solid ${NAVY}`, borderRadius: 16, textAlign: 'center', paddingTop: 26, ...tx(26, 900)}}>Deprovisioning<div style={tx(20, 500, GREY)}>удалить</div></div>
            </Win>
            <Ic n="laptop" x={620} y={830} s={120} sc={pop(f, pv + 10, 150, 12)} />
            <Pic src={P('l04_5')} x={960} y={820} h={130} sc={pop(f, pv + 10, 150, 12)} />
            {f >= pv + 36 && f < pv + 66 && <Box x={lerp(620, 620, 0)} y={lerp(560, 800, prog(f, pv + 36, 24))} w={56} h={56} bg={COL.yellow} r={10} op={1 - prog(f, pv + 58, 8)}><div style={tx(22, 900)}>{'</>'}</div></Box>}
            {f >= pv + 70 && f < pv + 112 && <Box x={lerp(930, 960, prog(f, pv + 70, 36))} y={lerp(560, 810, prog(f, pv + 70, 36))} w={56} h={56} bg={COL.yellow} r={10} rot={prog(f, pv + 70, 36) * 80} op={1 - prog(f, pv + 100, 10)}><div style={tx(22, 900)}>{'</>'}</div></Box>}
            <Burst f={f} at={pv + 56} x={620} y={820} r={60} color={GRN} n={8} />
          </>
        )}
        {PG(f, [{at: st + 14, rows: [['Version control — tracks code changes', 'история изменений'], ['QA — finds defects early', 'тестеры находят ошибки рано'], ['App threats → countermeasures', 'BCP, DRP, патчи, MFA, логи, бэкапы']]}], {size: 24})}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'happy', [540, 560]], [C('b05.stage'), 'point', 'neutral', [790, 520]], [C('b05.prod'), 'point', 'happy', [1040, 520]], [C('b05.prov'), 'explain', 'neutral', [790, 600]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [540, 560]], [C('b05.stage'), 'think', 'think', [790, 520]], [C('b05.prod'), 'thumb', 'happy', [1040, 520]], [C('b05.prov'), 'idle', 'neutral', [790, 600]]])),
};

/* ================= 5 code ================= */
const code: SceneDef = {
  id: 'code', tint: ['#FFEBDD', '#FBD3B8'],
  Stage: ({f}) => {
    const mx = C('s03.mix'), ob = C('b06.obf'), cm = C('b06.cam'), nm = C('b06.norm');
    const jarsOp = 1 - prog(f, nm - 6, 10);
    const inY = (at: number) => lerp(330, 560, prog(f, at, 28));
    const cardOp = (at: number) => (f < at ? 1 : 1 - prog(f, at + 18, 8));
    const outAt = (at: number) => at + 30;
    const press = prog(f, nm + 30, 12) * (1 - prog(f, nm + 46, 12));
    return (
      <>
        <div style={{opacity: jarsOp}}>
          <Cam f={f} k={[[ob - 12, {s: 1.08, x: 80}], [cm - 8, {s: 1.05, x: -100}], [nm - 8, {s: 1, x: 0}]]} d={26}>
            <Jar x={620} y={560} en="Obfuscation" sc={pop(f, mx, 150, 12)} />
            <Jar x={1060} y={560} en="Camouflage" sc={pop(f, mx + 12, 150, 12)} col="#FFE3C7" />
            <Cb x={620} y={inY(ob + 4)} w={250} t="John Smith, 1985" op={f >= ob - 10 ? cardOp(ob + 4) : 0} sc={pop(f, ob - 10, 170, 12)} />
            <Cb x={620} y={790} w={250} t="x7#Qp!2k@9" sub="случайный мусор" mono col="#E4E7F2" sc={pop(f, outAt(ob + 4), 170, 12)} />
            <Cb x={1060} y={inY(cm + 4)} w={250} t="John Smith, 1985" op={f >= cm - 10 ? cardOp(cm + 4) : 0} sc={pop(f, cm - 10, 170, 12)} />
            <Cb x={1060} y={790} w={290} t="Anna Brown, 1990" sub="правдоподобная выдумка" col="#FFF3D6" sc={pop(f, outAt(cm + 4), 170, 12)} />
            <svg style={{position: 'absolute', left: 1230, top: 735, overflow: 'visible', opacity: soft(f, outAt(cm + 4) + 6, 120)}} width={60} height={60}><circle cx={30} cy={30} r={26} fill={COL.yellow} stroke={NAVY} strokeWidth={4} /><circle cx={21} cy={24} r={3.5} fill={NAVY} /><circle cx={39} cy={24} r={3.5} fill={NAVY} /><path d="M17 36 Q30 50 43 36" fill="none" stroke={NAVY} strokeWidth={4} strokeLinecap="round" /></svg>
          </Cam>
          <Pill x={620} y={300} t="random characters" col="#E4E7F2" sc={pop(f, cm + 40, 170, 12)} size={26} />
          <Pill x={1060} y={300} t="realistic fake data" col="#FFF3D6" sc={pop(f, cm + 48, 170, 12)} size={26} />
          <Note x={840} y={880} en="Both stop reverse engineering" ru="мешают разобрать программу" sc={pop(f, cm + 62, 170, 12)} />
        </div>
        {f >= nm - 6 && (
          <>
            <Box x={560} y={540} w={230} h={90} bg="#fff" sc={pop(f, nm, 170, 12)} op={1 - prog(f, nm + 26, 6)} style={{fontFamily: 'Menlo, monospace'}}><div style={tx(28, 800)}>  AdMiN%20</div></Box>
            <svg style={{position: 'absolute', left: 690, top: 330, overflow: 'visible', opacity: soft(f, nm + 8, 120)}} width={260} height={440}>
              <path d="M10 160 L250 160 L180 330 L80 330 Z" fill="#B7C3DE" stroke={NAVY} strokeWidth={6} strokeLinejoin="round" />
              <rect x={90} y={326} width={80} height={60} fill="#9AA8C8" stroke={NAVY} strokeWidth={6} />
              <rect x={30} y={40 + press * 110} width={200} height={50} rx={10} fill={COL.coral} stroke={NAVY} strokeWidth={6} />
              <rect x={122} y={0} width={16} height={40 + press * 110} fill={NAVY} />
            </svg>
            <Cb x={820} y={800} w={200} t="admin" sc={pop(f, nm + 44, 170, 12)} col="#DDF3D6" mono />
            <Cb x={1010} y={800} w={220} t="<script>" sc={pop(f, nm + 58, 170, 12)} col="#FFE1DF" fg={RED} mono />
            <StampX f={f} at={nm + 72} x={1010} y={800} size={120} />
            <Cap x={820} y={870} en="Normalization — simplest form" ru="ввод в простейшем виде" sc={pop(f, nm + 40, 170, 12)} size={26} />
          </>
        )}
        {PG(f, [{at: nm + 90, rows: [['Stored procedure — precompiled SQL', 'готовые SQL-команды в базе'], ['Code reuse — saves time, may bring holes', 'экономит время, но дыры'], ['SDK / third-party library — one hole hits many apps', 'одна дыра — во многих']]}], {size: 24})}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'idle', 'neutral', [840, 560]], [C('s03.mix'), 'think', 'neutral', [840, 560]], [C('b06.obf'), 'explain', 'neutral', [620, 560]], [C('b06.cam'), 'point', 'neutral', [1060, 560]], [C('b06.norm'), 'point', 'happy', [820, 520]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [840, 560]], [C('s03.mix'), 'shrug', 'think', [620, 560]], [C('b06.obf'), 'think', 'think', [620, 560]], [C('b06.cam'), 'thumb', 'happy', [1060, 560]], [C('b06.norm'), 'idle', 'neutral', [820, 520]]])),
};

/* ================= 6 valid ================= */
const valid: SceneDef = {
  id: 'valid', tint: ['#DDF7EA', '#BEEBD3'],
  Stage: ({f}) => {
    const s0 = scene('valid').startF;
    const at = C('b07.atk'), ru = C('b07.rule'), ok = C('b07.ok');
    const wob = f < ok ? Math.sin(f * 0.5) * 7 * (f > at + 24 ? 1 : 0.2) : 0;
    const GX = 720;
    const out: React.ReactNode[] = [];
    for (let s = at + 4, i = 0; s < ok + 80; s += 10, i++) {
      const bad = f < ru + 20 ? true : f < ok ? i % 2 === 0 : false;
      const q = (f - s) / 44;
      if (q < 0 || q > 1) continue;
      const qh = 0.44;
      const base = 600 + Math.sin(i * 1.9) * 40 * (1 - q);
      let x = lerp(560, 880, q), y = base;
      if (bad && f >= ru + 14) {
        if (q < qh) { x = lerp(560, 690, q / qh); }
        else { const r = (q - qh) / (1 - qh); x = 690 - r * 130; y = base + r * 150 - Math.sin(r * Math.PI) * 110; }
      }
      const op = 1;
      out.push(<Packet key={i} x={x} y={y} bad={bad} s={1.3} op={op} />);
    }
    const checks: [string, string, boolean][] = [['Size', 'длина', true], ['Format', 'формат', false], ['Range', 'диапазон', false]];
    return (
      <>
        <TermCard f={f} at={ru} term="Validation rule" def="Data must stay within the parameters set by the designer." ru="данные в заданных рамках" small hl={[['parameters', ru + 24]]} />
        <Pic src={L('hacker')} x={480} y={640} h={230} sc={pop(f, s0 + 6, 150, 12)} />
        <svg style={{position: 'absolute', left: 880 + wob, top: 400, overflow: 'visible', opacity: soft(f, s0 + 4, 120)}} width={200} height={300}>
          <ellipse cx={100} cy={260} rx={95} ry={32} fill="#6D8FD8" stroke={NAVY} strokeWidth={6} />
          <rect x={5} y={50} width={190} height={210} fill="#7FA0E6" />
          <line x1={5} y1={50} x2={5} y2={260} stroke={NAVY} strokeWidth={6} /><line x1={195} y1={50} x2={195} y2={260} stroke={NAVY} strokeWidth={6} />
          <path d="M5 150 Q100 185 195 150" fill="none" stroke={NAVY} strokeWidth={5} /><path d="M5 205 Q100 240 195 205" fill="none" stroke={NAVY} strokeWidth={5} />
          <ellipse cx={100} cy={50} rx={95} ry={32} fill="#A7C0F2" stroke={NAVY} strokeWidth={6} />
        </svg>
        <Cap x={980} y={720} en="Database" ru="база данных" sc={pop(f, s0 + 10, 170, 12)} size={26} />
        {f >= at + 24 && f < ok && <Txt x={980 + wob} y={380} t="??" size={70} col={RED} op={fadeIn(f, at + 24, 6)} />}
        {out}
        <Note x={720} y={870} en="Fake newsletter sign-ups flood the database" ru="тысячи фальшивых подписчиков" sc={pop(f, at + 40, 170, 12) * (1 - prog(f, ru - 4, 6))} size={25} />
        {f >= ru && <Pic src={P('l07_9')} x={GX} y={560 + (1 - prog(f, ru, 18)) * -300} h={250} sc={1} />}
        {f >= ru + 20 && (
          <Box x={720} y={320} w={560} h={96} bg="#fff" r={20} sc={pop(f, ru + 20, 170, 12)}>
            <div style={{display: 'flex', gap: 26}}>
              {checks.map(([en, rr, g], i) => {
                const lit = f >= ru + 36 + i * 22;
                return <div key={en} style={{display: 'flex', alignItems: 'center', gap: 8, opacity: lit ? 1 : 0.35}}><div style={{width: 34, height: 34, borderRadius: 17, background: lit ? (g || f >= ok ? GRN : RED) : '#9AA3B5', border: `3px solid ${NAVY}`, color: '#fff', ...tx(24, 900), textAlign: 'center', lineHeight: '30px'}}>{lit ? (g ? '✓' : '✗') : ''}</div><div><div style={tx(26)}>{en}</div><div style={tx(20, 500, GREY)}>{rr}</div></div></div>;
              })}
            </div>
          </Box>
        )}
        {f >= ok && ['complete', 'accurate', 'consistent'].map((w, i) => <Pill key={w} x={560 + i * 230} y={850} t={`${w}`} col="#DDF3D6" sc={pop(f, ok + 10 + i * 10, 170, 12)} size={26} />)}
        {f >= ok && <Cap x={1000} y={540} en="" sc={0} />}
        {PG(f, [{at: ru + 40, rows: [['Size', 'длина'], ['Format', 'формат'], ['Consistency', 'согласованность кодов'], ['Range', 'диапазон'], ['Check digit', 'контрольная цифра']]}, {at: ok + 40 + 4, rows: [['ISBN check digit: sum 233 + 9 = 242', 'кратно 11'], ['Valid data = complete, accurate, consistent', 'полные, точные, согласованные']]}], {size: 25})}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'idle', 'neutral', [480, 640]], [C('b07.atk'), 'explain', 'worried', [880, 560]], [C('b07.rule'), 'point', 'neutral', [720, 560]], [C('b07.ok'), 'cheer', 'happy', [980, 560]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [480, 640]], [C('b07.atk'), 'panic', 'surprised', [980, 540]], [C('b07.rule'), 'think', 'think', [720, 560]], [C('b07.ok'), 'thumb', 'happy', [980, 560]]])),
};

/* ================= 7 integ ================= */
const integ: SceneDef = {
  id: 'integ', tint: ['#FFF6DD', '#F8E7B5'],
  Stage: ({f}) => {
    const h = C('b08.hash'), cs = C('b08.cs'), sg = C('b08.sign', -28), sn = C('b08.sign');
    const s0 = scene('integ').startF;
    const moveDoc = prog(f, h + 60, 30);
    const sec = f >= cs + 24; // changed version
    const together = prog(f, cs, 24) * (1 - prog(f, cs + 50, 10));
    const app = f >= sg;
    const bad = false;
    const tagA = {x: 600, y: 360}, tagB = {x: 900, y: 360};
    const merge = prog(f, cs, 24);
    const un = prog(f, cs + 54, 14);
    return (
      <>
        <TermCard f={f} at={h} out={sg - 6} term="Integrity check" def="A hash snapshot shows the data has not changed." ru="слепок данных: не изменились ли" small hl={[['hash', h + 40]]} />
        <div style={{opacity: 1 - prog(f, sg - 8, 8)}}>
          <Docu x={lerp(480, 900, moveDoc)} y={560} sc={soft(f, s0 + 4, 120)} bad={sec} label={sec ? 'File*' : 'File'} />
          <div style={{position: 'absolute', left: 600 - 70, top: 520 - 40, width: 140, height: 110, background: '#B7C3DE', border: `5px solid ${NAVY}`, borderRadius: 18, opacity: soft(f, h, 110), boxSizing: 'border-box', textAlign: 'center', paddingTop: 52, ...tx(24, 800)}}>hash<div style={{position: 'absolute', left: 38, top: -26, width: 64, height: 34, background: '#3A4466', border: `5px solid ${NAVY}`, borderRadius: '10px 10px 0 0', boxSizing: 'border-box'}} /></div>
          <div style={{position: 'absolute', left: 900 - 70, top: 520 - 40, width: 140, height: 110, background: '#B7C3DE', border: `5px solid ${NAVY}`, borderRadius: 18, opacity: soft(f, h + 60, 110), boxSizing: 'border-box', textAlign: 'center', paddingTop: 52, ...tx(24, 800)}}>hash</div>
          <Arrow f={f} at={h + 50} x1={650} y1={720} x2={850} y2={720} width={8} />
          <Cb x={lerp(tagA.x, 760, merge) - 0} y={tagA.y} w={170} t="a3f9…" mono col={COL.yellow} sc={pop(f, h + 24, 170, 12)} />
          <Cb x={lerp(tagB.x, 840, merge)} y={tagB.y} w={170} t={sec ? '7c21…' : 'a3f9…'} mono col={sec ? '#FFE1DF' : COL.yellow} fg={sec ? RED : NAVY} sc={pop(f, h + 90, 170, 12)} />
          {f < cs + 24 && <Check f={f} at={cs + 12} x={800} y={470} size={90} />}
          {sec && <><StampX f={f} at={cs + 30} x={800} y={470} size={120} /><Txt x={900} y={680} t="changed!" size={34} col={RED} op={fadeIn(f, cs + 30, 8)} /></>}
          <Txt x={800} y={290} t={f >= cs + 12 && f < cs + 24 ? 'valid' : ''} size={32} col={GRN} />
          <Cap x={760} y={800} en="Checksum — an example of a hash" ru="контрольная сумма" sc={pop(f, cs + 4, 170, 12)} size={26} />
        </div>
        {app && (
          <>
            <Box x={800} y={580} w={190} h={190} bg="#EEF2FF" sc={pop(f, sg, 160, 12)} r={26}><Ic n="app" x={95} y={75} s={100} /><div style={tx(24, 800)}>app.exe</div></Box>
            <Txt x={800} y={440} t="?" size={90} col={RED} op={f < sn ? fadeIn(f, sg + 6, 6) : 0} />
            {f >= sn && <div style={{position: 'absolute', left: 800 - 80, top: 540 - 120 * (1 - prog(f, sn, 10)), transform: `scale(${1 + 0.5 * (1 - prog(f, sn, 10))})`, opacity: fadeIn(f, sn, 4)}}><svg width={160} height={160}><circle cx={80} cy={80} r={62} fill={COL.red} stroke={NAVY} strokeWidth={6} /><circle cx={80} cy={80} r={44} fill="none" stroke="#fff" strokeWidth={4} strokeDasharray="6 5" /><path d="M56 82 L74 100 L108 60" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></svg></div>}
            <Pill x={800} y={750} t="Signed by: Author ✓" col="#DDF3D6" sc={pop(f, sn + 10, 170, 12)} size={26} />
            <Label f={f} at={sn + 14} x={800} y={840} en="Code signing" ru="подлинный, не менялся" size={28} />
          </>
        )}
        {PG(f, [{at: cs + 10, rows: [['Hash functions: MD5, SHA-1, SHA-256, SHA-512', 'алгоритмы хеша'], ['Compare the hash after download', 'сверь хеш'], ['Version control — one editor at a time', 'остальным только чтение']]}, {at: sn + 6 + 191, rows: [['Secure cookies — only over HTTPS', 'куки только по HTTPS'], ['Verified backups keep integrity', 'проверенные бэкапы'], ['Authorization: read-only permissions', 'права только на чтение']]}], {size: 24})}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'idle', 'neutral', [600, 540]], [C('b08.hash'), 'explain', 'neutral', [600, 540]], [C('b08.cs'), 'point', 'neutral', [800, 470]], [C('b08.sign', -28), 'idle', 'neutral', [800, 580]], [C('b08.sign'), 'cheer', 'happy', [800, 580]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [600, 540]], [C('b08.cs'), 'think', 'think', [800, 470]], [C('b08.sign', -28), 'hand', 'surprised', [800, 580]], [C('b08.sign'), 'thumb', 'happy', [800, 580]]])),
};

/* ================= 8 ports ================= */
const PortDoor: React.FC<{x: number; y: number; n: number; open: number; w?: number; h?: number}> = ({x, y, n, open, w = 80, h = 112}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, background: '#1E2540', border: `5px solid ${NAVY}`, borderRadius: '10px 10px 0 0', boxSizing: 'border-box', overflow: 'hidden', fontFamily: FONT}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: w - 10, height: h - 5, background: COL.teal, borderRight: `4px solid ${NAVY}`, transformOrigin: '0% 50%', transform: `scaleX(${1 - open * 0.8})`}}><div style={{position: 'absolute', right: 8, top: h / 2, width: 10, height: 10, borderRadius: 5, background: COL.yellow}} /></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 6, textAlign: 'center', ...tx(22, 900, '#fff'), textShadow: `0 0 4px ${NAVY}`}}>{n}</div>
  </div>
);
const ports: SceneDef = {
  id: 'ports', tint: ['#D9F3F1', '#B7E6E1'],
  Stage: ({f}) => {
    const s0 = scene('ports').startF;
    const sc = C('b09.scan'), cl = C('b09.close'), sn = C('b09.snoop'), dn = C('b09.dnssec');
    const LY = 560;
    const nums = [21, 22, 23, 25, 53, 80, 110, 443];
    const open0 = [1, 0, 1, 1, 0, 1, 1, 1];
    const shutAt = (i: number) => ({0: cl + 6, 2: cl + 18, 3: cl + 30, 6: cl + 42} as Record<number, number>)[i];
    const dpos = (i: number): [number, number] => [800 + (i % 4) * 104, 470 + Math.floor(i / 4) * 170];
    const sweepY = lerp(400, 740, clamp01((f - sc - 6) / 80));
    const lan = 1 - prog(f, dn - 6, 8);
    const slip = (i: number) => { const s = sn + 14 + i * 16; const q = (f - s) / 30; return q < 0 || q > 1 ? null : q; };
    return (
      <>
        <TermCard f={f} at={sc} out={sn - 8} term="Port scanner" def="Knocks on every port and waits for a reply." ru="стучит в каждый порт" small hl={[['every port', sc + 12]]} />
        <Cam f={f} k={[[sn - 6, {y: -LY}]]} d={28}>
          <Pic src={P('l14_1')} x={560} y={570} h={330} sc={soft(f, s0 + 4, 120)} />
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: f >= sc + 4 && f < cl ? 0.9 : 0}} width={1} height={1}>
            <polygon points={`680,570 1140,${sweepY - 70} 1140,${sweepY + 70}`} fill="rgba(255,201,64,0.35)" />
          </svg>
          {nums.map((n, i) => {
            const [x, y] = dpos(i);
            const ans = sc + 14 + i * 8;
            const sh = shutAt(i);
            const open = open0[i] ? (sh && f >= sh ? 1 - prog(f, sh, 5) : prog(f, ans, 10)) : 0;
            return (
              <React.Fragment key={n}>
                <PortDoor x={x} y={y} n={n} open={open} />
                <Pill x={x} y={y - 84} t={open0[i] && !(sh && f >= sh) ? 'open' : 'closed'} col={open0[i] && !(sh && f >= sh) ? '#DDF3D6' : '#E4E7F2'} sc={pop(f, ans, 180, 12)} size={26} />
                {sh && <Burst f={f} at={sh + 3} x={x} y={y} r={55} color={COL.yellow} n={6} />}
              </React.Fragment>
            );
          })}
          <Pic src={L('hacker')} x={1300} y={380} h={170} sc={pop(f, cl - 6, 160, 12)} flip />
          <Line f={f} x1={1210} y1={400} x2={1150} y2={470} col={RED} w={6} op={fadeIn(f, cl - 2, 6) * (1 - prog(f, sn - 8, 6))} />
          <Label f={f} at={cl + 8} out={sn - 8} x={960} y={850} en="Expose only necessary ports" ru="лишние порты закрыть" size={28} />
          {/* LAN (after the pan) */}
          <div style={{opacity: lan}}>
            <Pic src={L('routerEvil')} x={560} y={LY + 470} h={190} sc={pop(f, sn, 150, 12)} />
            <svg style={{position: 'absolute', left: 750, top: LY + 520, overflow: 'visible', opacity: soft(f, sn + 4, 120)}} width={200} height={110}>
              <rect x={4} y={30} width={192} height={70} rx={12} fill="#6D8FD8" stroke={NAVY} strokeWidth={6} />
              {Array.from({length: 8}).map((_, i) => <rect key={i} x={18 + i * 21} y={50} width={14} height={20} rx={3} fill="#10162A" />)}
              <ellipse cx={100} cy={26} rx={52} ry={20} fill={COL.blue} stroke={NAVY} strokeWidth={5} /><path d="M52 28 Q100 54 148 28" fill="#2B5FBF" stroke={NAVY} strokeWidth={5} />
            </svg>
            {[0, 1, 2].map((i) => <Ic key={i} n="laptop" x={1040} y={LY + 400 + i * 150} s={96} sc={pop(f, sn + 6 + i * 4, 160, 12)} />)}
            {[0, 1, 2].map((i) => { const q = slip(i); if (q === null) return null; const x = lerp(640, 760, Math.min(1, q * 1.3)); return <Packet key={i} x={x} y={LY + 480 + i * 24} bad s={1.2} op={q > 0.8 ? 1 - (q - 0.8) * 5 : 1} />; })}
            <StampX f={f} at={sn + 52} x={850} y={LY + 540} size={150} />
            <Burst f={f} at={sn + 40} x={770} y={LY + 520} r={80} color={RED} n={10} />
            <Label f={f} at={sn + 8} x={780} y={LY + 330} en="DHCP snooping" ru="не пускает чужой DHCP" size={28} />
            <Note x={780} y={LY + 790} en="DHCP gives IP addresses (module 4)" ru="напоминание: DHCP выдаёт IP" sc={pop(f, sn + 24, 170, 12)} size={24} />
          </div>
          {f >= dn - 4 && (
            <>
              <Cb x={700} y={LY + 440} w={400} t="hospital.org = 203.0.113.5" sub="" mono sc={pop(f, dn, 160, 12)} col="#fff" />
              <svg style={{position: 'absolute', left: 840, top: LY + 450, overflow: 'visible', opacity: 1, transform: `scale(${pop(f, dn + 26, 200, 10)})`}} width={80} height={80}><circle cx={40} cy={40} r={32} fill={COL.red} stroke={NAVY} strokeWidth={5} /><path d="M24 42 L36 54 L58 26" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg>
              <Check f={f} at={dn + 34} x={540} y={LY + 440} size={70} />
              <Cb x={lerp(1000, 700, prog(f, dn + 52, 18)) + (f > dn + 90 ? (f - dn - 90) * 20 : 0)} y={LY + 600} w={400} t="hospital.org = 6.6.6.6" mono col="#FFE1DF" fg={RED} sc={pop(f, dn + 52, 160, 12)} op={1 - prog(f, dn + 100, 10)} />
              <StampX f={f} at={dn + 74} x={700} y={LY + 600} size={110} out={dn + 100} />
              <Label f={f} at={dn + 4} x={700} y={LY + 330} en="DNSSEC" ru="подпись на ответах DNS" size={30} />
            </>
          )}
        </Cam>
        {PG(f, [{at: sn + 16, title: 'DHCP checklist', rows: [['Lock the server room', 'закрой серверную'], ['Patch', 'патчи'], ['Behind a firewall', 'за файрволом'], ['Read DHCP logs', 'читай логи'], ['Close unused ports', 'закрой лишнее']]}, {at: dn + 64 + 43, title: 'DNS checklist', rows: [['Update software', 'обновления'], ['Hide the version', 'скрой версию'], ['Separate internal / external DNS', 'раздели внутренний и внешний'], ['Restrict zone transfers', 'ограничь передачу зон'], ['Enable logs, sign zones', 'логи и подпись зон']]}], {size: 25})}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'point', 'neutral', [560, 570]], [C('b09.close'), 'explain', 'neutral', [960, 560]], [C('b09.snoop'), 'point', 'neutral', [780, 520]], [C('b09.dnssec'), 'explain', 'happy', [700, 520]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [560, 570]], [C('b09.close'), 'thumb', 'happy', [960, 560]], [C('b09.snoop'), 'think', 'think', [780, 520]], [C('b09.dnssec'), 'idle', 'surprised', [700, 520]]])),
};

/* ================= 9 proto ================= */
const proto: SceneDef = {
  id: 'proto', tint: ['#F8EBCF', '#EFD7A4'],
  Stage: ({f}) => {
    const s0 = scene('proto').startF;
    const ic = C('b10.icmp'), rp = C('b10.rip'), nt = C('b10.ntp');
    const Y = [340, 540, 740];
    const lane = (y: number, en: string, ru: string, at: number) => (
      <>
        <div style={{position: 'absolute', left: 410, top: y - 78, width: 690 * soft(f, at, 110), height: 156, background: 'rgba(255,255,255,0.5)', border: `4px dashed ${NAVY}55`, borderRadius: 26}} />
        <Cap x={520} y={y + 62} en={en} ru={ru} sc={pop(f, at + 4, 170, 12)} size={28} />
      </>
    );
    // ICMP
    const pingQ = prog(f, ic + 4, 22), back = prog(f, ic + 28, 22);
    const px = f < ic + 28 ? lerp(600, 1000, pingQ) : lerp(1000, 600, back);
    const dotsOn = (i: number) => f >= ic + 52 + i * 5;
    const flood = prog(f, ic + 78, 30);
    const mesh = prog(f, ic + 104, 14);
    // RIP
    const hop = (i: number) => f >= rp + 10 + i * 14;
    // NTP
    const tick = (f % 30) / 30;
    const sync = (i: number) => f >= nt + 20 + i * 12;
    const fakeX = lerp(1180, 1000, prog(f, nt + 70, 20)) + (f > nt + 96 ? (f - nt - 96) * 14 : 0);
    return (
      <>
        {lane(Y[0], 'ICMP', 'ping и служебные сообщения', s0 + 2)}
        {lane(Y[1], 'RIP', 'протокол маршрутов', rp - 6)}
        {lane(Y[2], 'NTP', 'протокол времени', nt - 6)}
        {/* lane 1 */}
        <Ic n="laptop" x={520} y={Y[0] - 8} s={110} sc={soft(f, s0 + 6, 120)} />
        <Ic n="server" x={1020} y={Y[0] - 8} s={110} sc={soft(f, s0 + 10, 120)} />
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: f >= ic + 4 && f < ic + 52 ? 1 : 0}} width={1} height={1}><circle cx={px} cy={Y[0] - 8} r={20 + (f % 12) * 3} fill="none" stroke={COL.blue} strokeWidth={6} opacity={1 - (f % 12) / 12} /><circle cx={px} cy={Y[0] - 8} r={14} fill={COL.blue} stroke={NAVY} strokeWidth={4} /></svg>
        <Pill x={820} y={Y[0] - 56} t="reply" col="#DDF3D6" sc={pop(f, ic + 28, 170, 12)} op={1 - prog(f, ic + 50, 6)} size={26} />
        <Pic src={L('hacker')} x={640} y={Y[0] - 8} h={110} sc={pop(f, ic + 50, 160, 12)} op={f >= ic + 50 ? 1 : 0} />
        {[0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: 740 + i * 54, top: Y[0] - 30, width: 30, height: 30, borderRadius: 15, background: dotsOn(i) ? COL.yellow : '#C9D1E3', border: `4px solid ${NAVY}`, opacity: f >= ic + 50 && f < ic + 100 ? 1 : 0}} />)}
        <Pill x={860} y={Y[0] - 70} t="reconnaissance" col="#FFF3D6" sc={pop(f, ic + 56, 170, 12)} op={1 - prog(f, ic + 76, 6)} size={26} />
        <Bar x={860} y={Y[0] - 10} w={260} h={34} v={flood} col={RED} op={f >= ic + 78 && f < ic + 104 ? 1 : 0} />
        <Pill x={860} y={Y[0] - 56} t="DoS" col="#FFE1DF" fg={RED} sc={pop(f, ic + 90, 170, 12)} op={f < ic + 104 ? 1 : 0} size={26} />
        <svg style={{position: 'absolute', left: 700, top: Y[0] - 120 - (1 - mesh) * 90, overflow: 'visible', opacity: mesh}} width={320} height={200}>
          <rect x={4} y={20} width={312} height={130} rx={14} fill="rgba(41,189,173,0.25)" stroke={NAVY} strokeWidth={5} />
          {Array.from({length: 9}).map((_, i) => <line key={i} x1={4 + i * 39} y1={20} x2={4 + i * 39} y2={150} stroke={NAVY} strokeWidth={3} />)}
          {Array.from({length: 4}).map((_, i) => <line key={i} x1={4} y1={20 + i * 32} x2={316} y2={20 + i * 32} stroke={NAVY} strokeWidth={3} />)}
        </svg>
        <Pill x={880} y={Y[0] + 56} t="Filter ICMP" col={COL.teal} fg="#fff" sc={pop(f, ic + 112, 170, 12)} size={26} />
        {/* lane 2 */}
        {[0, 1, 2].map((i) => (
          <React.Fragment key={i}>
            <Pic src={L('router')} x={640 + i * 140} y={Y[1] - 12} h={100} sc={pop(f, rp, 160, 12)} />
            <div style={{position: 'absolute', left: 640 + i * 140 - 22, top: Y[1] + 38, width: 44, height: 44, borderRadius: 22, background: COL.yellow, border: `4px solid ${NAVY}`, textAlign: 'center', lineHeight: '36px', ...tx(26, 900), transform: `scale(${pop(f, rp + 10 + i * 14, 190, 12)})`}}>{i + 1}</div>
          </React.Fragment>
        ))}
        <Line f={f} x1={690} y1={Y[1] - 12} x2={730} y2={Y[1] - 12} col={COL.blue} w={5} op={fadeIn(f, rp + 4, 6)} />
        <Line f={f} x1={830} y1={Y[1] - 12} x2={870} y2={Y[1] - 12} col={COL.blue} w={5} op={fadeIn(f, rp + 4, 6)} />
        <Pill x={850} y={Y[1] - 80} t="Fewest hops = best route, max 15" col="#fff" sc={pop(f, rp + 40, 170, 12)} size={22} />
        <Pic src={L('hacker')} x={1030} y={Y[1] + 10} h={100} sc={pop(f, rp + 70, 160, 12)} flip />
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: fadeIn(f, rp + 76, 6) * (1 - prog(f, rp + 112, 8))}} width={1} height={1}><path d="M 1000 520 Q 920 440 880 500" fill="none" stroke={RED} strokeWidth={7} strokeDasharray="12 9" strokeLinecap="round" /></svg>
        <Pic src={P('l10_8')} x={900} y={Y[1] - 18} h={90} sc={pop(f, rp + 104, 160, 10)} />
        <Pill x={960} y={Y[1] + 62} t="authentication + patches" col="#DDF3D6" sc={pop(f, rp + 112, 170, 12)} size={24} />
        {/* lane 3 */}
        <Pic src={P('l13_1')} x={520} y={Y[2] - 12} h={118} sc={soft(f, nt - 4, 120)} rot={osc(f, 3, 3)} />
        {[0, 1, 2].map((i) => <React.Fragment key={i}>
          <Ic n="clock" x={760 + i * 120} y={Y[2] - 12} s={84} sc={pop(f, nt + 8 + i * 8, 170, 12)} />
          {sync(i) && <Check f={f} at={nt + 20 + i * 12} x={760 + i * 120} y={Y[2] - 70} size={36} />}
          {f >= nt && f < nt + 60 && <div style={{position: 'absolute', left: lerp(580, 740 + i * 120, ((f - nt + i * 6) % 24) / 24), top: Y[2] - 18, width: 14, height: 14, borderRadius: 7, background: COL.blue, border: `3px solid ${NAVY}`}} />}
        </React.Fragment>)}
        <Ic n="clock" x={fakeX} y={Y[2] - 12} s={84} sc={pop(f, nt + 60, 170, 12)} op={1 - prog(f, nt + 116, 8)} rot={f > nt + 96 ? 20 : 0} />
        <Ic n="idcard" x={1100} y={Y[2] - 60} s={70} sc={pop(f, nt + 70, 170, 12)} op={1 - prog(f, nt + 116, 8)} />
        <StampX f={f} at={nt + 90} x={1010} y={Y[2] - 12} size={90} out={nt + 116} />
        <Label f={f} at={nt + 40} x={870} y={Y[2] + 90} en="NTP authentication" ru="сервер времени свой" size={26} />
        {PG(f, [{at: nt + 20, rows: [['Correct time = correct logs and certificates', 'верное время — верные логи'], ['Attackers shift time to hide attacks', 'сбивают время, чтобы спрятать атаку']]}], {size: 25})}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [520, 340]], [C('b10.rip'), 'point', 'neutral', [800, 540]], [C('b10.ntp'), 'point', 'happy', [760, 740]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [520, 340]], [C('b10.rip'), 'think', 'think', [800, 540]], [C('b10.rip', 80), 'idle', 'neutral', [900, 540]], [C('b10.ntp'), 'hand', 'neutral', [760, 740]], [C('b10.ntp', 100), 'thumb', 'happy', [760, 740]]])),
};

/* ================= 10 ssh ================= */
const ssh: SceneDef = {
  id: 'ssh', tint: ['#FFE4EA', '#F8C8D4'],
  Stage: ({f}) => {
    const ak = C('s04.ask'), tl_ = C('b11.tel'), sh = C('b11.ssh'), sp = C('b11.scp'), ru = C('b12.rule'), nw = C('b12.new');
    const half = 1 - prog(f, ru - 6, 10);
    const trav = (at: number, x0: number, x1: number, y: number) => ((f - at) % 44) / 44 * (x1 - x0) + x0;
    const rows: [string, string, string, string, number][] = [
      ['SNMP', 'SNMPv3', 'шифрует: от подслушивания и подмены', '', 0],
      ['HTTP — port 80', 'HTTPS = SSL / TLS', 'TLS заменяет SSL', '', 1],
      ['FTP', 'FTPS', 'FTP + SSL/TLS', '', 2],
      ['POP 110 / IMAP 143', '+ SSL / TLS', 'почта по защищённому каналу', '', 3],
      ['Email', 'S/MIME', 'подпись + шифрование', '', 4],
    ];
    return (
      <>
        <div style={{opacity: half}}>
          <div style={{position: 'absolute', left: 960, top: 300, width: 0, height: 520, borderLeft: `5px dashed ${NAVY}44`, opacity: fadeIn(f, tl_, 10)}} />
          {f >= ak && f < tl_ + 10 && <><Pill x={1480} y={620} t="Telnet?" col="#FFE1DF" sc={pop(f, ak + 4, 170, 12)} size={30} /><Pill x={1480} y={700} t="SSH?" col="#DDF3D6" sc={pop(f, ak + 12, 170, 12)} size={30} /></>}
          {/* Telnet half */}
          <Ic n="laptop" x={470} y={610} s={120} sc={pop(f, tl_ - 6, 160, 12)} />
          <Pic src={L('router')} x={880} y={610} h={150} sc={pop(f, tl_ - 6, 160, 12)} />
          <Line f={f} x1={540} y1={640} x2={810} y2={640} col={NAVY} w={6} op={fadeIn(f, tl_, 8)} />
          {f >= tl_ && <Box x={trav(tl_, 560, 800, 0)} y={600} w={150} h={84} bg="#FFF3D6" r={8} rot={-4} bw={4}><div style={tx(24, 800, RED)}>admin</div><div style={tx(24, 800, RED)}>1234</div></Box>}
          <Pic src={L('magnifier')} x={680} y={500} h={190} sc={pop(f, tl_ + 8, 150, 12)} rot={osc(f, 3, 3)} />
          <Pill x={680} y={380} t="pass: 1234" col="#FFE1DF" fg={RED} sc={pop(f, tl_ + 24, 170, 12)} size={26} />
          <Cap x={680} y={290} en="Telnet — TCP 23 — plaintext" ru="открытый текст" sc={pop(f, tl_ + 4, 170, 12)} size={26} />
          <Cap x={680} y={770} en="Wireshark sees the admin password" ru="Wireshark видит пароль" sc={pop(f, tl_ + 36, 170, 12)} size={24} />
          {/* SSH half */}
          <Ic n="laptop" x={1050} y={610} s={120} sc={pop(f, sh - 6, 160, 12)} />
          <Pic src={L('router')} x={1440} y={610} h={150} sc={pop(f, sh - 6, 160, 12)} />
          <Line f={f} x1={1120} y1={640} x2={1370} y2={640} col={NAVY} w={6} op={fadeIn(f, sh, 8)} />
          {f >= sh && <Pic src={M('envelope')} x={trav(sh, 1130, 1370, 0)} y={600} h={84} />}
          <Pic src={L('magnifier')} x={1260} y={500} h={190} sc={pop(f, sh + 8, 150, 12)} rot={osc(f, 3, 3)} />
          <Pill x={1260} y={380} t="#@%&*" col="#E4E7F2" sc={pop(f, sh + 24, 170, 12)} size={30} />
          <Cap x={1260} y={290} en="SSH — TCP 22 — encrypted" ru="шифрует" sc={pop(f, sh + 4, 170, 12)} size={26} />
          <Check f={f} at={sh + 40} x={1260} y={790} size={90} />
          {f >= sp && <><Ic n="folder" x={lerp(1440, 1480, prog(f, sp, 20))} y={lerp(560, 800, prog(f, sp + 10, 26))} s={76} sc={pop(f, sp, 170, 12)} /><Ic n="server" x={1480} y={820} s={96} sc={pop(f, sp + 10, 160, 12)} /><Cap x={1330} y={870} en="SCP — secure copy over SSH" ru="файлы через SSH" sc={pop(f, sp + 14, 170, 12)} size={24} /></>}
        </div>
        {f >= ru - 6 && (
          <>
            <Pill x={640} y={290} t="Old — open" col="#E4E7F2" sc={pop(f, ru, 170, 12)} size={30} />
            <Pill x={1180} y={290} t="New — encrypted" col="#DDF3D6" sc={pop(f, ru, 170, 12)} size={30} />
            <Ic n="lock" x={470} y={290} s={70} sc={pop(f, ru + 4, 170, 12)} rot={-14} />
            <Ic n="lock" x={1420} y={290} s={70} sc={pop(f, ru + 4, 170, 12)} />
            {rows.map(([o, n, ru2, _x, i]) => {
              const at = ru + 14 + i * 18;
              const p = soft(f, at, 120);
              const glow = (i === 0 || i === 1) && f >= nw ? 1 : 0;
              return (
                <div key={i} style={{position: 'absolute', left: 430, top: 340 + i * 88, width: 1100, height: 76, opacity: clamp01(p * 1.4), transform: `translateX(${(1 - p) * 120}px)`}}>
                  <Box x={210} y={38} w={420} h={72} bg="#EEF0F6" r={14} bw={4}><div style={tx(28, 800, GREY)}>{o}</div></Box>
                  <div style={{position: 'absolute', left: 430, top: 12, ...tx(44, 900)}}>→</div>
                  <Box x={800} y={38} w={500} h={72} bg={glow ? '#C8F0C0' : '#E6F7E1'} r={14} bw={glow ? 6 : 4} style={glow ? {boxShadow: `0 0 26px ${GRN}`} : undefined}><div style={tx(28, 800)}>{n}</div><div style={tx(20, 500, GREY)}>{ru2}</div></Box>
                </div>
              );
            })}
            {f >= nw + 20 && <Win x={960} y={858} w={560} h={96} url="https://hospital.org" sc={pop(f, nw + 20, 160, 12)} />}
            {f >= nw + 20 && <Ic n="lock" x={680} y={872} s={44} sc={pop(f, nw + 34, 200, 10)} />}
          </>
        )}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'idle', 'neutral', [960, 560]], [C('s04.ask'), 'think', 'neutral', [1480, 660]], [C('b11.tel'), 'point', 'neutral', [680, 600]], [C('b11.ssh'), 'point', 'happy', [1260, 600]], [C('b11.scp'), 'explain', 'neutral', [1480, 800]], [C('b12.rule'), 'explain', 'neutral', [960, 520]], [C('b12.new'), 'cheer', 'happy', [960, 520]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [960, 560]], [C('s04.ask'), 'shrug', 'think', [1480, 660]], [C('b11.tel'), 'panic', 'surprised', [680, 600]], [C('b11.ssh'), 'thumb', 'happy', [1260, 600]], [C('b12.rule'), 'idle', 'neutral', [960, 520]], [C('b12.new'), 'thumb', 'happy', [960, 520]]])),
};

/* ================= 11 vlan ================= */
const VC = [COL.blue, COL.green, COL.coral];
const VLAN_OF = [0, 0, 1, 0, 1, 1, 2, 2, 1];
const Hall: React.FC<{f: number; cx: number; cy: number; sc: number; at: number; wr: number; people?: number[]; showSw?: boolean; op?: number}> = ({f, cx, cy, sc, at, wr, people = VLAN_OF, showSw = true, op = 1}) => {
  const pos = (i: number): [number, number] => [-250 + (i % 3) * 250, -110 + Math.floor(i / 3) * 110];
  return (
    <div style={{position: 'absolute', left: cx, top: cy, width: 0, height: 0, transform: `scale(${sc * soft(f, at, 110)})`, opacity: op}}>
      <div style={{position: 'absolute', left: -380, top: -210, width: 760, height: 420, borderRadius: 40, background: 'rgba(255,255,255,0.55)', border: `6px solid ${NAVY}`}} />
      {people.map((v, i) => {
        const [x, y] = pos(i);
        const on = f >= wr + i * 5;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: x - 64, top: y - 56, width: 128, height: 112, borderRadius: 30, background: on ? VC[v] + '33' : 'transparent'}} />
            <Ic n="user" x={x} y={y} s={92} />
            <div style={{position: 'absolute', left: x + 22, top: y + 18, width: 42, height: 16, borderRadius: 8, background: VC[v], border: `3px solid ${NAVY}`, transform: `scale(${on ? 1 : 0})`}} />
          </React.Fragment>
        );
      })}
      {showSw && (
        <svg style={{position: 'absolute', left: -230, top: 235, overflow: 'visible'}} width={460} height={90}>
          <rect x={4} y={10} width={452} height={70} rx={14} fill="#5C7BC4" stroke={NAVY} strokeWidth={6} />
          {Array.from({length: 24}).map((_, i) => <rect key={i} x={20 + (i % 12) * 35} y={22 + Math.floor(i / 12) * 28} width={24} height={20} rx={4} fill={i % 3 === 0 ? COL.yellow : '#10162A'} />)}
        </svg>
      )}
    </div>
  );
};
const vlan: SceneDef = {
  id: 'vlan', tint: ['#FFEFCF', '#FADD9A'],
  Stage: ({f}) => {
    const v = C('b13.vlan'), lg = C('b13.logic'), tr = C('b13.trunk'), sm = C('s05.sum');
    const shrink = prog(f, lg - 4, 24);
    const toLeft = prog(f, tr - 4, 24);
    const sc = lerp(1, 0.62, shrink);
    const cy = lerp(500, 400, shrink);
    const cx = lerp(900, lerp(900, 650, toLeft), 1);
    const fileT = ((f - v - 60) % 90) / 90;
    const fx = [lerp(0, 1, 0)];
    const path: [number, number][] = [[-250, -110], [0, -110], [-250, 0], [-250, -110]];
    const seg = Math.floor(fileT * 3), sq = fileT * 3 - seg;
    const px0 = path[seg], px1 = path[seg + 1];
    const fxy = [lerp(px0[0], px1[0], sq), lerp(px0[1], px1[1], sq)];
    const guestQ = prog(f, v + 120, 20);
    return (
      <>
        <TermCard f={f} at={v} out={lg - 6} term="VLAN" def="Groups devices logically inside one LAN." ru="логическая группа в одной сети" small hl={[['logically', v + 16]]} />
        <Hall f={f} cx={cx} cy={cy} sc={sc} at={v - 6} wr={v + 14} />
        {f >= v + 60 && (
          <div style={{position: 'absolute', left: cx, top: cy, width: 0, height: 0, transform: `scale(${sc})`}}>
            <Docu x={fxy[0]} y={fxy[1] - 56} w={50} h={64} sc={1} />
            <div style={{position: 'absolute', left: 250 - 30 - guestQ * 120 * (1 - guestQ * 0 ), top: 0 + 110 - 38, display: f >= v + 120 ? 'block' : 'none'}} />
          </div>
        )}
        {f >= v + 120 && (
          <div style={{position: 'absolute', left: cx, top: cy, width: 0, height: 0, transform: `scale(${sc})`}}>
            <Arrow f={f} at={v + 120} x1={-20} y1={110} x2={-170 + 20 * Math.sin(f * 0.5) * (f < v + 150 ? 1 : 0)} y2={30} width={7} head={18} color={COL.coral} />
            <StampX f={f} at={v + 144} x={-190} y={30} size={90} out={v + 175} />
          </div>
        )}
        {[['HR VLAN', 'отдел кадров', COL.blue], ['Doctors', 'врачи', COL.green], ['Guests', 'гости', COL.coral]].map(([en, r, c], i) => (
          <div key={en as string} style={{position: 'absolute', left: 680 + i * 210, top: lerp(274, 262, shrink), transform: `translate(-50%,-50%) scale(${pop(f, v + 14 + i * 5, 180, 12)})`, textAlign: 'center', background: c as string, border: `3px solid ${NAVY}`, borderRadius: 16, padding: '3px 16px 4px', fontFamily: FONT, opacity: 1 - toLeft * 0.0}}>
            <div style={tx(26, 900, '#fff')}>{en}</div><div style={tx(20, 600, '#fff')}>{r}</div>
          </div>
        ))}
        {/* LAN vs VLAN */}
        {f >= lg && (
          <>
            <Box x={640} y={800} w={440} h={110} bg="#fff" sc={pop(f, lg, 160, 12) * (1 - toLeft)} r={22}><div style={{display: 'flex', alignItems: 'center', gap: 14}}><Ic n="cable" x={0} y={0} s={0} /><svg width={60} height={50}><path d="M4 40 Q20 -6 30 25 T56 8" fill="none" stroke={NAVY} strokeWidth={7} strokeLinecap="round" /></svg><div><div style={tx(28)}>LAN — physical</div><div style={tx(21, 500, GREY)}>физически: провода</div></div></div></Box>
            <Box x={1190} y={800} w={440} h={110} bg="#fff" sc={pop(f, lg + 14, 160, 12) * (1 - toLeft)} r={22}><div style={{display: 'flex', alignItems: 'center', gap: 14}}><div style={{display: 'flex', gap: 4}}>{VC.map((c, i) => <div key={i} style={{width: 14, height: 40, borderRadius: 7, background: c, border: `3px solid ${NAVY}`}} />)}</div><div><div style={tx(28)}>VLAN — logical</div><div style={tx(21, 500, GREY)}>логически: настройки</div></div></div></Box>
            <div style={{position: 'absolute', left: 915, top: 748, ...tx(44, 900), opacity: 1 - toLeft}}>vs</div>
          </>
        )}
        {f >= tr - 4 && (
          <>
            <Hall f={f} cx={1210} cy={cy} sc={0.62} at={tr} wr={tr + 14} people={[0, 0, 1, 2, 1, 1, 0, 2, 1]} />
            <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: fadeIn(f, tr + 20, 8)}} width={1} height={1}>
              <path d={`M 650 ${cy + 190} Q 930 ${cy + 290} 1210 ${cy + 190}`} fill="none" stroke={NAVY} strokeWidth={22} strokeLinecap="round" />
              <path d={`M 650 ${cy + 190} Q 930 ${cy + 290} 1210 ${cy + 190}`} fill="none" stroke={COL.blue} strokeWidth={9} strokeLinecap="round" strokeDasharray="30 60" />
              <path d={`M 650 ${cy + 190} Q 930 ${cy + 290} 1210 ${cy + 190}`} fill="none" stroke={COL.green} strokeWidth={9} strokeLinecap="round" strokeDasharray="30 60" strokeDashoffset={-20} />
              <path d={`M 650 ${cy + 190} Q 930 ${cy + 290} 1210 ${cy + 190}`} fill="none" stroke={COL.coral} strokeWidth={9} strokeLinecap="round" strokeDasharray="30 60" strokeDashoffset={-40} />
            </svg>
            {[0, 1, 2].map((k) => { const q = ((f - tr - k * 10) % 50) / 50; const t = q; const x = lerp(650, 1210, t), y = cy + 190 + Math.sin(t * Math.PI) * 50; return f >= tr + 24 ? <div key={k} style={{position: 'absolute', left: x - 12, top: y - 12, width: 24, height: 24, borderRadius: 12, background: VC[k], border: `3px solid ${NAVY}`}} /> : null; })}
            <Label f={f} at={tr + 10} x={930} y={cy + 335} en="Trunk — carries many VLANs between switches" ru="везёт все VLAN" size={26} />
          </>
        )}
        {f >= sm - 40 && [
          ['Segment by function, team or app', 'по функции, команде, приложению'], ['Limits broadcast traffic', 'меньше широковещательного'], ['Protect: monitor, configure, patch', 'следить, настроить, патчить']].map(([en, ru], i) => <Note key={i} x={[760, 1190, 960][i]} y={[842, 842, 916][i]} en={en} ru={ru} sc={pop(f, tr + 60 + i * 20, 170, 12)} size={21} />)}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'happy', [900, 500]], [C('b13.logic'), 'explain', 'neutral', [900, 800]], [C('b13.trunk'), 'point', 'neutral', [930, 600]], [C('s05.sum'), 'idle', 'happy', [900, 500]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [900, 500]], [C('b13.vlan', 100), 'think', 'think', [900, 500]], [C('b13.logic'), 'think', 'think', [900, 800]], [C('b13.trunk'), 'idle', 'neutral', [930, 600]], [C('s05.sum'), 'thumb', 'happy', [900, 500]]])),
};

/* ================= 12 dmz ================= */
const dmz: SceneDef = {
  id: 'dmz', tint: ['#E2EEFA', '#C6DCF2'],
  Stage: ({f}) => {
    const s0 = scene('dmz').startF;
    const d = C('b14.dmz'), sv = C('b14.srv'), zt = C('b14.zt');
    const brick = (x: number, at: number) => (
      <div style={{position: 'absolute', left: x - 20, top: 380, width: 40, height: 360, borderRadius: 6, background: `repeating-linear-gradient(0deg, #D9684F 0 28px, #A9432E 28px 32px)`, border: `5px solid ${NAVY}`, boxSizing: 'border-box', transform: `scaleY(${soft(f, at, 110)})`, transformOrigin: '50% 100%'}} />
    );
    const walk = (i: number) => { const q = prog(f, sv + 8 + i * 22, 50); return [lerp(580 + i * 0, 800, q), 700 + Math.sin(i * 2) * 20] as [number, number]; };
    const hq = prog(f, sv + 70, 50);
    const bell = f >= sv + 40 && f < sv + 100;
    return (
      <>
        <TermCard f={f} at={d} out={sv - 4} term="DMZ" def="A small network between the trusted LAN and the internet." ru="между своей сетью и интернетом" small hl={[['small network', d + 14]]} />
        <Cam f={f} k={[[sv - 8, {x: -110, y: -85, s: 0.72}]]} d={30}>
          <Zone f={f} at={s0 + 2} x={540} y={560} w={300} h={430} en="Internet" ru="интернет" col={COL.purple} />
          <Zone f={f} at={d + 4} x={900} y={560} w={300} h={430} en="DMZ" ru="холл" col={COL.yellow} />
          <Zone f={f} at={d + 10} x={1290} y={560} w={240} h={430} en="Private LAN" ru="своя сеть" col={COL.green} />
          {brick(725, d + 6)}{brick(1100, d + 12)}
          <Cap x={725} y={780} en="Firewall" ru="файрвол" sc={pop(f, d + 14, 170, 12)} size={24} />
          <Ic n="cloud" x={620} y={520} s={150} sc={pop(f, s0 + 6, 150, 12)} />
          {[0, 1, 2].map((i) => <Ic key={i} n="user" x={575 + i * 52} y={660} s={56} sc={pop(f, s0 + 10 + i * 4, 150, 12)} op={f >= sv + 8 + i * 22 ? 0 : 1} />)}
          <Pic src={M('desk')} x={900} y={650} h={190} sc={pop(f, d + 8, 150, 12)} />
          <Ic n="server" x={830} y={450} s={96} sc={pop(f, d + 20, 160, 12)} /><Cap x={830} y={510} en="Web" sc={pop(f, d + 24, 170, 12)} size={24} />
          <Ic n="server" x={970} y={450} s={96} sc={pop(f, d + 28, 160, 12)} /><Cap x={970} y={510} en="Mail" sc={pop(f, d + 32, 170, 12)} size={24} />
          {bell && [0, 1].map((i) => <svg key={i} style={{position: 'absolute', left: 900, top: 590, overflow: 'visible', opacity: 1 - ((f - sv - 40 + i * 10) % 20) / 20}} width={1} height={1}><circle r={30 + ((f - sv - 40 + i * 10) % 20) * 2} fill="none" stroke={COL.yellow} strokeWidth={5} /></svg>)}
          {[0, 1, 2].map((i) => { const [x, y] = walk(i); return f >= sv + 8 + i * 22 ? <Ic key={i} n="user" x={x} y={y} s={64} op={1 - prog(f, sv + 66 + i * 10, 10)} /> : null; })}
          {f >= sv + 40 && f < sv + 110 && <Ic n="mail" x={820 + osc(f, 3, 4)} y={560 - Math.abs(Math.sin(f * 0.25)) * 18} s={46} op={0.9} />}
          <Pic src={L('hacker')} x={lerp(600, 1030, hq)} y={720} h={110} op={f >= sv + 70 ? 1 : 0} sc={f >= sv + 70 ? 1 : 0} />
          <Door x={1290} y={640} w={120} h={190} open={0} col="#8E6BE0" />
          <Ic n="lock" x={1290} y={650} s={64} rot={shake(f, sv + 120, 18, 14)} sc={f >= sv + 112 ? 1 : 0} />
          <StampX f={f} at={sv + 112} x={1160} y={640} size={100} />
          <Pic src={P('l15_2')} x={1300} y={460} h={0.001} sc={0} />
          <Ic n="folder" x={1290} y={470} s={80} sc={pop(f, d + 40, 150, 12)} /><Cap x={1290} y={800} en="Records" ru="карты пациентов" sc={pop(f, d + 44, 170, 12)} size={24} />
          {f >= zt && (() => {
            const [x, y] = travel(f, [[1240, 700], [1300, 610, zt + 40]], 40);
            return <>
              <Ic n="user" x={1240 + (x - 1240) * 0.0 + 0} y={y} s={70} op={0} />
              <Ic n="user" x={lerp(1190, 1260, prog(f, zt + 4, 30))} y={700} s={76} />
              <Ic n="eye" x={1190} y={590} s={64} sc={pop(f, zt + 32, 170, 12)} op={f >= zt + 70 ? 0 : 1} />
              <Txt x={1225} y={540} t="?" size={52} col={RED} op={f >= zt + 34 && f < zt + 70 ? 1 : 0} />
              <Check f={f} at={zt + 72} x={1230} y={560} size={70} />
            </>;
          })()}
        </Cam>
        <List f={f} a={sv + 20} title="Zones of risk (2 to 4)" rows={[['LAN — low risk, high trust', 'своя сеть'], ['Extranet — medium-low risk', 'для партнёров'], ['DMZ — medium-high risk', 'холл']]} x={790} y={850} w={350} size={22} />
        <List f={f} a={sv + 36} rows={[['Internet — high risk, low trust', 'интернет'], ['east-west = inside', 'north-south = in and out']]} x={1150} y={832} w={350} size={22} />
        <Label f={f} at={zt + 40} x={800} y={662} en="Zero Trust — monitor everyone, even insiders" ru="проверять всех, даже своих" size={26} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [720, 560]], [C('b14.dmz'), 'point', 'neutral', [900, 600]], [C('b14.srv'), 'explain', 'neutral', [570, 600]], [C('b14.zt'), 'point', 'happy', [960, 600]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [720, 560]], [C('b14.srv'), 'think', 'think', [570, 600]], [C('b14.srv', 70), 'thumb', 'happy', [570, 600]], [C('b14.zt'), 'idle', 'neutral', [960, 600]]])),
};

/* ================= 13 wifi ================= */
const wifi: SceneDef = {
  id: 'wifi', tint: ['#D8F6F6', '#B3E8EA'],
  Stage: ({f}) => {
    const w1 = C('b15.wpa'), w2 = C('b15.wpa2'), w3 = C('b15.wpa3'), wp = C('b15.wps');
    const stairs = 1 - prog(f, wp - 6, 12);
    const steps: [string, number, number][] = [['WEP', 740, w1 - 10], ['WPA', 670, w1 + 6], ['WPA2', 600, w2 - 4], ['WPA3', 530, w3 - 4]];
    const stepCol = ['#F8D0CF', '#E3EFFF', '#D7F2D9', '#FFF0C2'];
    const pin = Math.floor((f - wp - 8) * 7) % 10000;
    const found = f >= wp + 70;
    return (
      <>
        <div style={{opacity: stairs}}>
          {steps.map(([n, top, at], i) => (
            <div key={n} style={{position: 'absolute', left: 420 + i * 165, top: top, width: 160, height: 800 - top, background: stepCol[i], border: `5px solid ${NAVY}`, borderRadius: '14px 14px 0 0', boxSizing: 'border-box', transformOrigin: '50% 100%', transform: `scaleY(${soft(f, at, 110)})`, fontFamily: FONT, textAlign: 'center', paddingTop: 12, ...tx(34, 900)}}>{n}{i === 2 && <div style={tx(21, 600, GREY)}>2006</div>}</div>
          ))}
          <Ic n="lock" x={500} y={700} s={60} sc={pop(f, w1 - 6, 170, 12)} rot={-16} />
          <svg style={{position: 'absolute', left: 476, top: 674, overflow: 'visible', opacity: fadeIn(f, w1 + 2, 6)}} width={60} height={60}><path d="M24 0 L18 22 L32 28 L26 56" fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" /></svg>
          <Note x={500} y={845} en="Module 1: key cracked from traffic" ru="ключ вскрывали из трафика" sc={pop(f, w1 - 2, 170, 12)} size={22} />
          {['256-bit keys', 'MIC — integrity', 'TKIP'].map((t, k) => <Pill key={t} x={575} y={600 - k * 46} t={t} col="#fff" sc={pop(f, w1 + 16 + k * 12, 170, 12)} size={24} />)}
          <Pill x={800} y={470} t="AES mandatory" col="#DDF3D6" sc={pop(f, w2 + 4, 170, 12)} size={24} />
          <Pill x={800} y={424} t="CCMP replaced TKIP" col="#fff" sc={pop(f, w2 + 14, 170, 12)} size={24} />
          <Pill x={940} y={330} t="Better key exchange" col={COL.yellow} sc={pop(f, w3 + 6, 170, 12)} size={26} />
          <Ic n="lock" x={975} y={420} s={80} sc={pop(f, w3 + 12, 170, 12)} />
          <Check f={f} at={w3 + 24} x={1040} y={420} size={50} />
        </div>
        {f >= wp - 4 && (
          <>
            <Pic src={L('router')} x={600} y={560} h={240} sc={pop(f, wp, 150, 12)} />
            <Box x={950} y={520} w={320} h={300} bg="#2B3350" sc={pop(f, wp + 4, 150, 12)} r={26}>
              <div style={{...tx(26, 800, '#fff')}}>WPS PIN</div>
              <div style={{margin: '10px 0', background: '#10162A', border: `4px solid ${NAVY}`, borderRadius: 10, padding: '6px 20px', fontFamily: 'Menlo, monospace', ...tx(54, 900, found ? GRN : COL.yellow)}}>{found ? 'OPEN' : String(pin).padStart(4, '0')}</div>
              <div style={{display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', width: 230}}>{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <div key={n} style={{width: 66, height: 38, borderRadius: 8, background: f % 9 === n - 1 && !found ? COL.yellow : '#C9D1E3', border: `3px solid ${NAVY}`, ...tx(22, 800), textAlign: 'center', lineHeight: '32px'}}>{n}</div>)}</div>
            </Box>
            <Label f={f} at={wp + 6} x={780} y={850} en="WPS — PIN brute-forced: disable it" ru="подбирают перебором: выключи" size={26} />
            <svg style={{position: 'absolute', left: 1020, top: 690, overflow: 'visible', opacity: fadeIn(f, wp + 86, 8)}} width={150} height={80}>
              <rect x={4} y={10} width={140} height={60} rx={30} fill={f >= wp + 100 ? '#9AA3B5' : GRN} stroke={NAVY} strokeWidth={6} />
              <circle cx={f >= wp + 100 ? 36 : 112} cy={40} r={22} fill="#fff" stroke={NAVY} strokeWidth={5} />
            </svg>
            <Txt x={1090} y={660} t={f >= wp + 100 ? 'OFF' : 'ON'} size={30} col={f >= wp + 100 ? RED : GRN} op={fadeIn(f, wp + 86, 8)} />
            <StampX f={f} at={wp + 100} x={950} y={520} size={140} />
          </>
        )}
        {PG(f, [{at: w2 + 14, rows: [['Open system auth — anyone connects', 'пускает любого'], ['Shared key auth — authenticates and encrypts', 'проверяет и шифрует'], ['Best defense: authentication + encryption', 'лучшая защита: вход + шифр']]}], {size: 25})}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [600, 560]], [C('b15.wpa2'), 'point', 'neutral', [800, 560]], [C('b15.wpa3'), 'point', 'happy', [960, 520]], [C('b15.wps'), 'explain', 'worried', [950, 520]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [600, 560]], [C('b15.wpa3'), 'thumb', 'happy', [960, 520]], [C('b15.wps'), 'panic', 'surprised', [950, 520]], [C('b15.wps', 100), 'thumb', 'happy', [1020, 720]]])),
};

/* ================= 14 eap ================= */
const eap: SceneDef = {
  id: 'eap', tint: ['#EDE6FB', '#D9CCF4'],
  Stage: ({f}) => {
    const e = C('b16.eap'), t = C('b16.tls'), tw = C('s06.twin'), mu = C('b17.mutual');
    const dev = (1 - prog(f, t - 4, 10)) + prog(f, tw - 2, 10) * 1;
    const devOp = Math.min(1, dev);
    const table = prog(f, t, 20) * (1 - prog(f, tw - 4, 10));
    const hdr = ['', 'client cert', 'server cert', 'deploy', 'security'];
    const rows: [string, string, string, string, string][] = [['EAP-TLS', '✓', '✓', 'difficult', 'HIGH'], ['PEAP', '✗', '✓', 'moderate', 'medium'], ['EAP-TTLS', '✗', '✓', 'moderate', 'medium'], ['EAP-FAST', '✗', '✗', 'easy', 'medium']];
    const fakeX = f < mu + 50 ? 1260 : 1260 + (f - mu - 50) * 14;
    return (
      <>
        <TermCard f={f} at={e} out={t - 6} term="EAP" def="An authentication framework for wireless networks." ru="рамка входа по логину через сервер" small hl={[['authentication', e + 14]]} />
        <div style={{opacity: devOp}}>
          <Phone x={520} y={540} w={170} h={290} sc={pop(f, e - 4, 150, 12)}><div style={{position: 'absolute', left: 0, right: 0, top: 50, textAlign: 'center'}}><Ic n="wifi" x={70} y={30} s={70} /></div></Phone>
          <Pic src={L('router')} x={880} y={560} h={180} sc={pop(f, e, 150, 12)} />
          <Pic src={P('l13_3')} x={1260} y={560} h={250} sc={pop(f, e + 6, 150, 12)} op={f >= mu ? 0.0 : 1} />
          <Arrow f={f} at={e + 20} x1={620} y1={520} x2={800} y2={520} width={8} />
          <Arrow f={f} at={e + 40} x1={960} y1={520} x2={1160} y2={520} width={8} />
          {f >= e + 20 && f < t && [0, 1].map((i) => <Packet key={i} x={lerp(620, 1160, (((f - e - 20 - i * 24) % 72) / 72))} y={500} />)}
          <Pill x={520} y={340} t="user: nurse" col="#fff" sc={pop(f, e + 24, 170, 12)} size={24} />
          <Pill x={1260} y={380} t="Prove it!" col={COL.yellow} sc={pop(f, e + 44, 170, 12)} size={26} />
        </div>
        {f >= e + 20 && f < t + 10 && <Steps f={f} at={[e + 20, e + 44, e + 68, e + 92]} labels={[['Username', 'имя'], ['Server asks for proof', 'просит доказать'], ['Password', 'пароль'], ['Confirmed — connect', 'подтверждено']]} y={850} size={24} />}
        {table > 0 && (
          <Box x={960} y={510} w={1100} h={430} bg="#fff" sc={table} r={24} style={{justifyContent: 'flex-start', alignItems: 'stretch', padding: '14px 24px'}}>
            <div style={{display: 'flex', ...tx(24, 800, GREY), padding: '0 6px 8px'}}>{hdr.map((h, i) => <div key={i} style={{width: i === 0 ? 220 : 200, textAlign: i === 0 ? 'left' : 'center'}}>{h}</div>)}</div>
            {rows.map((r, i) => (
              <div key={i} style={{display: 'flex', alignItems: 'center', height: 70, borderRadius: 12, marginBottom: 6, background: i === 0 && f >= t + 40 ? '#FFF0C2' : '#F2F5FB', border: i === 0 && f >= t + 40 ? `4px solid ${COL.yellow}` : '4px solid transparent', padding: '0 6px', opacity: soft(f, t + 8 + i * 8, 120)}}>
                {r.map((c, j) => <div key={j} style={{width: j === 0 ? 220 : 200, textAlign: j === 0 ? 'left' : 'center', ...tx(j === 0 ? 30 : 27, j === 0 || c === 'HIGH' ? 900 : 700, c === '✓' ? GRN : c === '✗' ? RED : c === 'HIGH' ? COL.coral : NAVY)}}>{c}</div>)}
              </div>
            ))}
            <div style={{textAlign: 'center', ...tx(26, 800), marginTop: 2}}>Best: WPA2 with EAP <span style={tx(21, 500, GREY)}>  лучше всего: WPA2 с EAP</span></div>
          </Box>
        )}
        {f >= tw && (
          <>
            <Pic src={L('routerEvil')} x={fakeX} y={560} h={180} sc={pop(f, tw, 150, 12)} rot={f > mu + 50 ? 12 : 0} />
            <Pill x={1260} y={410} t="Free Wi-Fi" col={COL.yellow} sc={pop(f, tw + 8, 170, 12)} op={f > mu + 40 ? 0 : 1} size={30} />
            <Pic src={L('mask')} x={1260 + (f > mu + 30 ? (f - mu - 30) * 3 : 0)} y={f > mu + 30 ? 540 + (f - mu - 30) * 14 : 540} h={120} rot={f > mu + 30 ? (f - mu - 30) * 5 : 0} op={f >= tw + 6 && f < mu + 60 ? 1 : 0} />
          </>
        )}
        {f >= mu && (
          <>
            <Arrow f={f} at={mu} x1={640} y1={500} x2={800} y2={500} width={8} />
            <Arrow f={f} at={mu + 8} x1={800} y1={600} x2={640} y2={600} width={8} />
            <Ic n="idcard" x={720} y={430} s={70} sc={pop(f, mu + 4, 170, 12)} /><Ic n="idcard" x={720} y={670} s={70} sc={pop(f, mu + 12, 170, 12)} />
            <Check f={f} at={mu + 20} x={600} y={450} size={60} /><Check f={f} at={mu + 26} x={860} y={450} size={60} />
            <StampX f={f} at={mu + 40} x={1260} y={560} size={130} />
            <Label f={f} at={mu + 12} x={930} y={800} en="Mutual authentication — both sides check each other" ru="стороны проверяют друг друга" size={26} />
            <Note x={1260} y={760} en="Stops rogue AP and MitM" ru="против rogue AP и MitM" sc={pop(f, mu + 60, 170, 12)} size={24} />
          </>
        )}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [880, 560]], [C('b16.tls'), 'point', 'neutral', [960, 400]], [C('s06.twin'), 'think', 'neutral', [1260, 560]], [C('b17.mutual'), 'point', 'happy', [720, 560]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [880, 560]], [C('b16.tls'), 'think', 'think', [960, 400]], [C('s06.twin'), 'hand', 'surprised', [1260, 560]], [C('b17.mutual'), 'thumb', 'happy', [720, 560]]])),
};

/* ================= 15 mobile ================= */
const mobile: SceneDef = {
  id: 'mobile', tint: ['#FFE8E3', '#FBCBC2'],
  Stage: ({f}) => {
    const ct = C('b18.cont'), wi = C('b18.wipe'), jl = C('s07.jail'), jb = C('b19.jb'), sd = C('b19.side'), ot = C('b19.out');
    const big = 1 - prog(f, jb - 6, 14);
    const lay = prog(f, jb - 4, 22);
    const wipe = prog(f, wi + 22, 40);
    const handQ = prog(f, wi - 4, 20);
    const ios = travel(f, [[600, 640], [600, 440, jb + 14], [600, 640, jb + 34]], 18, 0);
    return (
      <>
        <TermCard f={f} at={ct} out={jl - 6} term="Containerization" def="An encrypted work area, separated from personal data." ru="рабочее отдельно и зашифровано" small hl={[['encrypted', ct + 20]]} />
        {big > 0 && (
          <div style={{opacity: big}}>
            <Phone x={760} y={570} w={300} h={540} sc={soft(f, ct - 4, 120)}>
              <div style={{position: 'absolute', left: 10, top: 10, right: 10, height: 150, background: '#FFF3D6', border: `3px solid ${NAVY}`, borderRadius: 14}}>
                <div style={{...tx(24, 800), padding: '4px 10px'}}>Personal <span style={tx(20, 500, GREY)}>личное</span></div>
                <Ic n="heart" x={60} y={100} s={56} /><Ic n="social" x={140} y={100} s={56} /><Ic n="cup" x={220} y={100} s={56} />
              </div>
              <div style={{position: 'absolute', left: 10, top: 176, right: 10, height: 190, background: '#DCE9FF', border: `4px solid ${COL.blue}`, borderRadius: 14, opacity: 1 - wipe * 0.0}}>
                <div style={{...tx(24, 800, COL.blue), padding: '4px 10px'}}>Work <span style={tx(20, 500, GREY)}>рабочее</span></div>
                {[0, 1, 2].map((i) => <Ic key={i} n="doc" x={50 + i * 78} y={100 + wipe * 30} s={58} op={1 - wipe} rot={wipe * (i - 1) * 30} />)}
                <Ic n="lock" x={238} y={110} s={62} />
              </div>
            </Phone>
            {f >= wi - 8 && <Pic src={P('l10_1')} x={lerp(1050, 880, handQ) + (f > wi + 40 ? (f - wi - 40) * 8 : 0)} y={lerp(450, 560, handQ)} h={190} rot={-10} op={f > wi + 80 ? 0 : 1} />}
            {f >= wi + 6 && <><Ic n="cloud" x={760} y={290} s={120} sc={pop(f, wi + 6, 160, 12)} />{[0, 1, 2].map((i) => <svg key={i} style={{position: 'absolute', left: 760, top: 330, overflow: 'visible', opacity: f >= wi + 14 && f < wi + 70 ? 1 - ((f - wi - 14 + i * 12) % 36) / 36 : 0}} width={1} height={1}><path d={`M ${-30 + i * 6} 0 L ${-30 + i * 6} ${40 + ((f - wi - 14 + i * 12) % 36) * 2.4}`} stroke={RED} strokeWidth={5} strokeDasharray="8 8" /></svg>)}</>}
            <Label f={f} at={wi + 10} x={760} y={860} en="Remote wipe" ru="удалённое стирание" size={28} />
          </div>
        )}
        {f >= jb - 4 && (
          <>
            {[600, 900].map((x, i) => (
              <React.Fragment key={i}>
                <svg style={{position: 'absolute', left: x - 140, top: 420, overflow: 'visible', transform: `scale(${soft(f, jb + i * 6, 110)})`, transformOrigin: '50% 100%'}} width={280} height={300}>
                  <rect x={10} y={30} width={260} height={250} rx={10} fill="rgba(115,199,92,0.22)" stroke={NAVY} strokeWidth={5} strokeDasharray={i ? '0' : '0'} />
                  {Array.from({length: 7}).map((_, k) => <path key={k} d={`M ${10 + k * 40} 280 L ${10 + k * 40} 18 L ${30 + k * 40} 4 L ${50 + k * 40} 18 L ${50 + k * 40} 280`} fill="#C79A5E" stroke={NAVY} strokeWidth={3} opacity={i && f >= jb + 38 && k >= 3 && k <= 4 ? 0 : 1} />).slice(0, 6)}
                </svg>
                <Phone x={x + (i ? 0 : 0)} y={i ? 590 : ios[1] - 20} w={110} h={200} sc={pop(f, jb + i * 6, 160, 12)} rot={i && f >= jb + 38 ? 14 : 0}>
                  <div style={{position: 'absolute', left: 0, right: 0, top: 60, textAlign: 'center', ...tx(26, 900)}}>{i ? 'Android' : 'iOS'}</div>
                </Phone>
              </React.Fragment>
            ))}
            <Cap x={600} y={780} en="Jailbreaking" ru="взлом запретов iOS" sc={pop(f, jb + 18, 170, 12)} size={28} />
            <Cap x={900} y={780} en="Rooting — full admin access" ru="полный доступ админа" sc={pop(f, jb + 40, 170, 12)} size={26} />
          </>
        )}
        {f >= sd && (
          <>
            <Ic n="app" x={1010} y={320} s={90} sc={pop(f, sd, 160, 12)} />
            <Cap x={1010} y={370} en="Store" ru="магазин" sc={pop(f, sd + 4, 170, 12)} size={24} />
            <Box x={lerp(1100, 750, prog(f, sd + 8, 40))} y={lerp(300, 380, prog(f, sd + 8, 40)) - Math.sin(prog(f, sd + 8, 40) * Math.PI) * 60} w={80} h={80} bg={COL.coral} r={12} sc={pop(f, sd + 6, 170, 12)} rot={prog(f, sd + 8, 40) * 20}><div style={tx(22, 900, '#fff')}>.apk</div></Box>
            <Cap x={750} y={250} en="Sideloading — apps around the store" ru="приложения мимо магазина" sc={pop(f, sd + 30, 170, 12)} size={24} />
          </>
        )}
        {f >= ot && (
          <>
            <Pic src={P('l07_9')} x={750} y={560} h={300} sc={1} rot={(1 - prog(f, ot, 16)) * -80} style={{transformOrigin: '10% 90%'}} />
            <div style={{position: 'absolute', left: 750, top: 540, transform: `translate(-50%,-50%) rotate(-10deg) scale(${1.6 - 0.6 * pop(f, ot + 14, 200, 12)})`, opacity: fadeIn(f, ot + 14, 4), border: `7px solid ${RED}`, borderRadius: 14, padding: '2px 18px', color: RED, background: 'rgba(255,255,255,0.9)', fontFamily: FONT, ...tx(44, 900)}}>NONCOMPLIANT<div style={tx(22, 700, RED)}>не соответствует</div></div>
          </>
        )}
        {PG(f, [
          {at: ct + 20, rows: [['Wi-Fi, Bluetooth — ways to connect', 'подключения'], ['NFC — contactless pay', 'бесконтактная оплата'], ['IR — short range, TV remote', 'ИК-пульт'], ['USB — the only wired one', 'единственный по проводу']]},
          {at: jb + 10 + 40, title: 'Safeguards', rows: [['Screen lock', 'блокировка экрана'], ['Biometrics', 'биометрия'], ['Context-aware authentication', 'по привычному поведению'], ['Remote wiping', 'удалённое стирание'], ['Full device encryption', 'шифрование']]},
          {at: ot + 10 + 34, rows: [['GPS — location to about 5 m', 'точность около 5 м'], ['Allow list of signed apps', 'только подписанные'], ['BYOD and COPE need a policy', 'свой телефон — по правилам']]},
        ], {size: 25})}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [760, 560]], [C('b18.wipe'), 'point', 'worried', [880, 560]], [C('s07.jail'), 'idle', 'neutral', [760, 560]], [C('b19.jb'), 'point', 'neutral', [600, 560]], [C('b19.side'), 'explain', 'neutral', [1010, 320]], [C('b19.out'), 'point', 'neutral', [750, 560]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [760, 560]], [C('b18.wipe'), 'panic', 'surprised', [880, 560]], [C('b18.wipe', 70), 'thumb', 'happy', [760, 560]], [C('s07.jail'), 'hand', 'happy', [760, 560]], [C('b19.jb'), 'think', 'think', [600, 560]], [C('b19.out'), 'shrug', 'neutral', [750, 560]]])),
};

/* ================= 16 nines ================= */
const nines: SceneDef = {
  id: 'nines', tint: ['#E4F7DA', '#C9EBB4'],
  Stage: ({f}) => {
    const h = C('b20.ha'), n = C('b20.nines');
    const digits = ['9', '9', '.', '9', '9', '9'];
    const lit = (i: number) => f >= n + i * 9;
    const slice = prog(f, n + 60, 20);
    return (
      <>
        <TermCard f={f} at={h} out={n - 6} term="High availability" def="Systems designed to avoid downtime." ru="почти без простоя" small hl={[['avoid downtime', h + 20]]} />
        <Pic src={P('l13_3')} x={540} y={600} h={290} sc={soft(f, h - 6, 120)} />
        <div style={{position: 'absolute', left: 540, top: 400, transform: `translate(-50%,-50%) scale(${pop(f, h + 4, 150, 12)})`, background: '#FFE9A8', border: `6px solid ${NAVY}`, borderRadius: 16, padding: '4px 22px 6px', ...tx(36, 900), boxShadow: `0 0 ${20 + osc(f, 3, 10)}px ${COL.yellow}`}}>OPEN 24/7</div>
        <Box x={880} y={f < n ? 540 : 420} w={340} h={130} bg="#10162A" r={18} sc={pop(f, h + 10, 150, 12)}>
          <div style={{display: 'flex', alignItems: 'baseline', fontFamily: 'Menlo, monospace', ...tx(64, 900, GRN)}}>
            {digits.map((d, i) => <span key={i} style={{opacity: f < n ? 1 : lit(i) || d === '.' ? 1 : 0.25, color: f >= n && lit(i) && d === '9' ? COL.yellow : GRN, transform: f >= n && lit(i) && f < n + i * 9 + 8 ? 'scale(1.3)' : 'none'}}>{d}</span>)}
            <span style={tx(40, 900, GRN)}> %</span>
          </div>
        </Box>
        {f >= n && (
          <>
            <svg style={{position: 'absolute', left: 780, top: 520, overflow: 'visible', opacity: soft(f, n + 40, 110)}} width={200} height={200}>
              <circle cx={100} cy={100} r={92} fill="#DDF3D6" stroke={NAVY} strokeWidth={6} />
              <path d={`M 100 100 L 100 8 A 92 92 0 0 1 ${100 + 92 * Math.sin(0.06)} ${100 - 92 * Math.cos(0.06)} Z`} fill={RED} stroke={NAVY} strokeWidth={4} transform={`scale(${1 + slice * 0.0})`} />
              {Array.from({length: 12}).map((_, i) => <line key={i} x1={100 + 80 * Math.sin(i * Math.PI / 6)} y1={100 - 80 * Math.cos(i * Math.PI / 6)} x2={100 + 92 * Math.sin(i * Math.PI / 6)} y2={100 - 92 * Math.cos(i * Math.PI / 6)} stroke={NAVY} strokeWidth={3} />)}
            </svg>
            <Cap x={780} y={745} en="≈ 5 minutes a year" ru="около пяти минут в год" sc={pop(f, n + 60, 170, 12)} size={26} />
            <Pic src={P('l13_1')} x={1020} y={620} h={130} sc={pop(f, n + 66, 160, 12)} rot={osc(f, 3, 4)} />
            <Pill x={1060} y={745} t="5.26 min" col={COL.yellow} sc={pop(f, n + 74, 170, 12)} size={26} />
            <Burst f={f} at={n + 58} x={780 + 100} y={520} r={80} color={RED} n={8} />
          </>
        )}
        {PG(f, [{at: h + 24, title: 'Three principles', rows: [['Eliminate single points of failure', 'нет единой точки отказа'], ['Reliable crossover', 'backup power, backup links'], ['Detect failures as they occur', 'сразу видеть сбой']]}, {at: n + 80 + 62, rows: [['Standardized systems — same parts', 'одинаковые детали'], ['Clustering — group = one device', 'группа как одно устройство'], ['Shared component systems', 'замена целой системой'], ['Fault tolerance: data mirroring', 'зеркалирование данных']]}], {size: 25})}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'happy', [540, 560]], [C('b20.nines'), 'point', 'neutral', [880, 560]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [540, 560]], [C('b20.nines'), 'think', 'surprised', [880, 560]], [C('b20.nines', 70), 'panic', 'surprised', [880, 600]]])),
};

/* ================= 17 spof ================= */
const spof: SceneDef = {
  id: 'spof', tint: ['#ECE8E2', '#D8D2C8'],
  Stage: ({f}) => {
    const s0 = scene('spof').startF;
    const sp = C('b21.spof'), n1 = C('b21.n1'), fx = C('s08.fix');
    const crack = sp + 50;
    const tip = prog(f, crack + 6, 22);
    const fade = 1 - prog(f, n1 - 6, 10);
    const chips: [string, string, number, number][] = [['router', 'роутер', 480, 330], ['process', 'процесс', 700, 290], ['data', 'данные', 930, 330], ['power', 'электричество', 1010, 470], ['one key expert', 'единственный специалист', 1040, 330]];
    const flat = prog(f, n1 + 90, 14);
    const spare = prog(f, n1 + 106, 26);
    return (
      <>
        <TermCard f={f} at={sp} out={n1 - 4} term="Single point of failure" def="It fails, and the whole system fails." ru="сломалась одна часть — встало всё" small hl={[['whole system', sp + 24]]} />
        <div style={{opacity: fade}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '760px 760px', transform: `rotate(${tip * 16}deg) translate(${tip * 20}px, ${tip * 0}px)`}}>
            <Pic src={M('table')} x={760} y={760} h={380} bottom sc={soft(f, s0 + 4, 120)} />
            <Ic n="laptop" x={690 + tip * 60} y={470 - 40 + tip * 360} s={110} rot={tip * 50} />
            <Ic n="doc" x={780 + tip * 120} y={480 + tip * 340} s={76} rot={tip * 80} />
            <Ic n="phone" x={850 + tip * 190} y={490 + tip * 300} s={76} rot={tip * 110} />
          </div>
          <svg style={{position: 'absolute', left: 740, top: 600, overflow: 'visible', opacity: f >= crack ? 1 : 0}} width={60} height={160}><path d="M26 0 L40 40 L16 74 L42 110 L24 156" fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" /></svg>
          <Burst f={f} at={crack + 22} x={760} y={800} r={90} color="#B7A88F" n={8} />
          {chips.map(([en, ru, x, y], i) => <Note key={en} x={x} y={y} en={en} ru={ru} sc={pop(f, sp + 14 + i * 12, 170, 12)} size={24} />)}
        </div>
        {f >= n1 - 4 && (
          <>
            <svg style={{position: 'absolute', left: 430, top: 380, overflow: 'visible', opacity: soft(f, n1 - 2, 110)}} width={360} height={400}>
              <rect x={10} y={20} width={300} height={40} rx={10} fill="#C79A5E" stroke={NAVY} strokeWidth={6} />
              {[30, 90, 210, 270].map((x, i) => <rect key={i} x={x} y={60} width={26} height={250 * pop(f, n1 + 4 + i * 6, 150, 14)} fill="#A8742F" stroke={NAVY} strokeWidth={5} />)}
              <rect x={332} y={60} width={26} height={250 * pop(f, n1 + 30, 150, 12)} fill="#8FD18A" stroke={NAVY} strokeWidth={5} strokeDasharray="8 6" />
            </svg>
            <Pill x={600} y={730} t="N + 1" col={COL.yellow} sc={pop(f, n1 + 30, 170, 12)} size={40} />
            <Cap x={620} y={790} en="spare leg" ru="запасная ножка" sc={pop(f, n1 + 40, 170, 12)} size={24} />
            {/* car */}
            <svg style={{position: 'absolute', left: 810, top: 450, overflow: 'visible', opacity: soft(f, n1 + 56, 110)}} width={330} height={230}>
              <path d="M10 140 L10 100 Q10 80 40 78 L90 76 L130 30 Q140 22 160 22 L230 22 Q250 24 260 50 L270 76 L300 82 Q320 86 320 110 L320 140 Z" fill="#5B8FE8" stroke={NAVY} strokeWidth={6} strokeLinejoin="round" />
              <path d="M120 74 L146 38 L225 38 L246 74 Z" fill="#CFE8FF" stroke={NAVY} strokeWidth={5} />
              <rect x={262} y={92} width={42} height={30} rx={6} fill="#B7C3DE" stroke={NAVY} strokeWidth={4} />
            </svg>
            {[890, 1040].map((x, i) => {
              const isFlat = i === 1;
              const ry = isFlat ? 38 - flat * 18 : 38;
              return <div key={i} style={{position: 'absolute', left: x - 38, top: 570 + (38 - ry), width: 76, height: ry * 2, borderRadius: '50%', background: isFlat && flat > 0.5 ? '#7B3B3B' : '#2B3350', border: `5px solid ${NAVY}`, boxSizing: 'border-box'}}><div style={{position: 'absolute', left: 20, top: ry - 16, width: 32, height: 32, borderRadius: 16, background: '#C9D1E3', border: `4px solid ${NAVY}`}} /></div>;
            })}
            <Pic src={M('tyre')} x={lerp(1160, 1040, spare)} y={lerp(540, 608, spare)} h={110} rot={spare * 360} sc={pop(f, n1 + 70, 150, 12)} op={f >= n1 + 70 ? 1 : 0} />
            <Label f={f} at={n1 + 6} x={760} y={310} en="N+1 — every component has at least one backup" ru="у каждой детали есть запасная" size={26} />
          </>
        )}
        {PG(f, [{at: n1 + 60, rows: [['N+1 in a data center: spare server, power supply, switch, router', 'запасные части'], ['N+1 is not fully redundant', 'не полная избыточность']]}], {size: 25})}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'point', 'neutral', [760, 560]], [C('b21.n1'), 'explain', 'happy', [620, 560]], [C('b21.n1', 100), 'point', 'neutral', [1000, 600]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [760, 560]], [C('b21.spof', 50), 'panic', 'surprised', [760, 600]], [C('b21.n1'), 'think', 'neutral', [620, 560]], [C('s08.fix'), 'thumb', 'happy', [620, 560]]])),
};

/* ================= 18 raid ================= */
const Disk: React.FC<{x: number; y: number; w?: number; sc?: number; op?: number; children?: React.ReactNode; rot?: number}> = ({x, y, w = 130, sc = 1, op = 1, children, rot = 0}) =>
  sc <= 0.001 || op <= 0 ? null : (
    <div style={{position: 'absolute', left: x - w / 2, top: y - 150, width: w, height: 300, opacity: op, transform: `scale(${sc}) rotate(${rot}deg)`, background: '#8C97B2', border: `6px solid ${NAVY}`, borderRadius: 18, boxSizing: 'border-box', boxShadow: '0 8px 0 rgba(33,41,63,0.15)'}}>
      <div style={{position: 'absolute', left: 14, right: 14, top: 14, height: 40, borderRadius: 8, background: '#5C6785', border: `4px solid ${NAVY}`}} />
      <div style={{position: 'absolute', left: 8, right: 8, top: 66, bottom: 10}}>{children}</div>
    </div>
  );
const Blk: React.FC<{t: string; col: string; y: number; w?: number; sc?: number}> = ({t, col, y, w = 100, sc = 1}) => sc <= 0.001 ? null : <div style={{position: 'absolute', left: (114 - w) / 2 - 8 + 8, top: y, width: w, height: 46, borderRadius: 8, background: col, border: `4px solid ${NAVY}`, textAlign: 'center', lineHeight: '38px', transform: `scale(${sc})`, ...tx(28, 900, '#fff')}}>{t}</div>;
const BC = [COL.blue, COL.coral, COL.teal, COL.purple];
const raid: SceneDef = {
  id: 'raid', tint: ['#E2E9F3', '#C8D4E8'],
  Stage: ({f}) => {
    const s0 = scene('raid').startF;
    const rd = C('b22.raid'), mi = C('b22.mir'), st = C('b22.str'), pa = C('b22.par'), gs = C('s09.guess'), r0 = C('b23.r0');
    const X = [640, 810, 980, 1150, 1320];
    const mode = f < mi ? 0 : f < st ? 1 : f < pa ? 2 : f < r0 ? 3 : 4;
    const boom = prog(f, r0 + 40, 10);
    const blocks = (d: number) => {
      const L4 = ['A', 'B', 'C', 'D'];
      if (mode <= 1) return d === 0 ? L4.map((t, i) => <Blk key={t} t={t} col={BC[i]} y={i * 54} />) : d === 1 && mode === 1 ? L4.map((t, i) => <Blk key={t} t={t} col={BC[i]} y={i * 54} sc={pop(f, mi + 6 + i * 6, 170, 12)} />) : null;
      if (mode === 2) return d < 4 ? <Blk t={L4[d]} col={BC[d]} y={0} sc={pop(f, st + 4 + d * 8, 170, 12)} /> : null;
      if (mode === 3) return d < 3 ? <Blk t={L4[d]} col={BC[d]} y={0} /> : d === 3 ? <><Blk t="D" col={BC[3]} y={0} /><Blk t="P" col={COL.yellow} y={54} sc={pop(f, pa + 8, 170, 12)} /></> : null;
      return d < 4 ? (d === 2 && f >= r0 + 40 ? null : <Blk t={L4[d]} col={BC[d]} y={0} />) : null;
    };
    const sx = (i: number) => (i === 0 ? X[0] : i === 1 ? lerp(1500, X[1], soft(f, rd + 6, 100)) : i === 2 ? lerp(1500, X[2], soft(f, rd + 14, 100)) : i === 3 ? lerp(1500, X[3], soft(f, rd + 22, 100)) : lerp(1500, X[4], soft(f, pa + 4, 100)));
    return (
      <>
        <TermCard f={f} at={rd} out={mi - 6} term="RAID" def="Spreads one disk's data across several drives." ru="данные на нескольких дисках" small hl={[['several drives', rd + 20]]} />
        <Cam f={f} k={[[r0 - 8, {s: 1.16, x: -50, y: -10}]]} d={24}>
          <Docu x={450} y={560} w={110} h={150} label="File" sc={soft(f, s0 + 4, 110)} />
          {[0, 1, 2, 3, 4].map((i) => (
            mode < 3 && i === 4 ? null : (mode === 4 && i === 4) ? null : (
              <Disk key={i} x={sx(i)} y={560} w={130} sc={i === 0 ? soft(f, s0 + 6, 110) : 1} rot={i === 2 && mode === 4 ? boom * 25 : 0} op={i === 2 && mode === 4 && f >= r0 + 44 ? 0 : 1}>{blocks(i)}</Disk>
            )
          ))}
          {f >= r0 + 40 && f < r0 + 64 && <Burst f={f} at={r0 + 40} x={X[2]} y={560} r={190} color={COL.yellow} n={14} />}
          {mode === 1 && <svg style={{position: 'absolute', left: 725, top: 400, overflow: 'visible'}} width={170} height={300}><line x1={85} y1={0} x2={85} y2={300} stroke={COL.teal} strokeWidth={6} strokeDasharray="14 10" /></svg>}
          {mode === 3 && <Pill x={1150} y={728} t="P = checksum" col="#FFF3D6" sc={1} size={24} />}
          {mode === 4 && f >= r0 + 50 && <div style={{position: 'absolute', left: X[2] - 55, top: 520, width: 110, height: 46, borderRadius: 8, border: `5px dashed ${RED}`, background: 'rgba(242,84,91,0.15)', opacity: 1}} />}
          {mode === 4 && <Docu x={450} y={560} w={110} h={150} label="File" bad />}
          {mode === 4 && f >= r0 + 54 && <div style={{position: 'absolute', left: 420, top: 590, width: 60, height: 30, borderRadius: 6, background: RED, opacity: 0.9}} />}
          <StampX f={f} at={r0 + 64} x={X[2]} y={470} size={150} />
        </Cam>
        {mode >= 1 && <Label f={f} at={mi} out={st} x={820} y={775} en="Mirroring — full copy" ru="копия" size={28} />}
        {mode >= 2 && <Label f={f} at={st} out={pa} x={900} y={775} en="Striping — pieces on different drives" ru="куски на разных дисках" size={28} />}
        {mode >= 3 && <Label f={f} at={pa} out={r0} x={1000} y={775} en="Parity — checksums for recovery" ru="контрольные суммы" size={28} />}
        {mode >= 4 && <Pill x={960} y={300} t="RAID 0" col={COL.coral} fg="#fff" sc={pop(f, r0, 170, 12)} size={44} />}
        {mode === 4 && <Cap x={960} y={800} en="no copy" ru="копий нет" sc={pop(f, r0 + 70, 170, 12)} size={30} col={RED} />}
        {f >= gs && f < r0 && <><Pill x={820} y={300} t="RAID 1?" col="#fff" sc={pop(f, gs + 4, 170, 12)} size={26} /><Pill x={1000} y={300} t="RAID 5?" col="#fff" sc={pop(f, gs + 14, 170, 12)} size={26} /></>}
        {f >= pa + 24 && <><Note x={720} y={895} en="Hardware RAID (controller) or software RAID (OS)" ru="аппаратный или программный" sc={pop(f, pa + 24, 170, 12)} size={24} /><Note x={1340} y={895} en="Faster reading from many drives" ru="быстрее чтение" sc={pop(f, pa + 34, 170, 12)} size={24} /></>}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [640, 560]], [C('b22.mir'), 'point', 'neutral', [810, 560]], [C('b22.str'), 'point', 'neutral', [980, 560]], [C('b22.par'), 'explain', 'neutral', [1320, 560]], [C('s09.guess'), 'idle', 'neutral', [980, 560]], [C('b23.r0'), 'point', 'worried', [980, 560]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [640, 560]], [C('b22.par'), 'think', 'think', [1320, 560]], [C('s09.guess'), 'hand', 'happy', [980, 560]], [C('b23.r0'), 'panic', 'surprised', [980, 560]]])),
};

/* ================= 19 stp ================= */
const stp: SceneDef = {
  id: 'stp', tint: ['#DDF5EF', '#BDEAE0'],
  Stage: ({f}) => {
    const s0 = scene('stp').startF;
    const lp = C('b24.loop'), sp = C('b24.stp'), fl = C('b24.fail'), gw = C('b24.gw');
    const up = prog(f, gw - 6, 24);
    const SW: [number, number][] = [[760, 340], [590, 570], [930, 570]];
    const edges: [number, number][] = [[0, 1], [1, 2], [0, 2]];
    const stopped = f >= sp + 14;
    const broken = f >= fl + 10;
    const copies = f < sp + 10 ? Math.min(8, 1 + Math.floor((f - lp - 16) / 24) * 1) : 0;
    const tri = (t: number): [number, number] => { const k = (t % 3 + 3) % 3, seg = Math.floor(k), q = k - seg; const a = SW[seg], b = SW[(seg + 1) % 3]; return [lerp(a[0], b[0], q), lerp(a[1], b[1], q)]; };
    const ec = (i: number) => {
      if (i === 1) return stopped && !broken ? '#9AA3B5' : broken ? GRN : f >= lp + 40 ? RED : NAVY;
      if (i === 2) return broken ? '#9AA3B5' : f >= lp + 40 && !stopped ? RED : NAVY;
      return f >= lp + 40 && !stopped ? RED : NAVY;
    };
    return (
      <>
        <TermCard f={f} at={sp} out={gw - 6} term="STP — Spanning Tree Protocol" def="Blocks redundant paths: one logical path." ru="закрывает лишний путь" small hl={[['redundant', sp + 20]]} />
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '760px 420px', transform: `translate(0px, ${-120 * up}px) scale(${1 - 0.38 * up})`}}>
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
            {edges.map(([a, b], i) => <line key={i} x1={SW[a][0]} y1={SW[a][1]} x2={SW[b][0]} y2={SW[b][1]} stroke={ec(i)} strokeWidth={10} strokeLinecap="round" strokeDasharray={ec(i) === '#9AA3B5' ? '16 14' : undefined} opacity={i === 2 && broken ? 0.0 : 1} />)}
            {broken && <><path d={`M ${(SW[0][0] + SW[2][0]) / 2 - 30} ${(SW[0][1] + SW[2][1]) / 2 - 10} L ${(SW[0][0] + SW[2][0]) / 2 - 6} ${(SW[0][1] + SW[2][1]) / 2 + 4}`} stroke={NAVY} strokeWidth={9} strokeLinecap="round" /><path d={`M ${(SW[0][0] + SW[2][0]) / 2 + 30} ${(SW[0][1] + SW[2][1]) / 2 + 14} L ${(SW[0][0] + SW[2][0]) / 2 + 8} ${(SW[0][1] + SW[2][1]) / 2 + 4}`} stroke={NAVY} strokeWidth={9} strokeLinecap="round" /></>}
          </svg>
          {SW.map(([x, y], i) => (
            <svg key={i} style={{position: 'absolute', left: x - 60, top: y - 34, overflow: 'visible', transform: `scale(${soft(f, s0 + 4 + i * 4, 120)})`}} width={120} height={70}>
              <rect x={4} y={6} width={112} height={58} rx={12} fill="#5C7BC4" stroke={NAVY} strokeWidth={6} />
              {Array.from({length: 4}).map((_, k) => <rect key={k} x={16 + k * 24} y={36} width={16} height={18} rx={3} fill="#10162A" />)}
              <circle cx={96} cy={22} r={6} fill={COL.yellow} />
            </svg>
          ))}
          {f >= lp + 6 && !stopped && Array.from({length: copies}).map((_, i) => { const [x, y] = tri((f - lp) * 0.04 + i * 0.37); return <Packet key={i} x={x} y={y} s={1.1} bad={i > 0} />; })}
          {stopped && !broken && <Packet x={tri((f - sp) * 0.02)[0] * 0 + SW[0][0] + (SW[1][0] - SW[0][0]) * (((f - sp) % 40) / 40)} y={SW[0][1] + (SW[1][1] - SW[0][1]) * (((f - sp) % 40) / 40)} />}
          {broken && <Packet x={SW[0][0] + (SW[1][0] - SW[0][0]) * (((f - fl) % 50) / 50 * 2 % 1)} y={SW[0][1] + (SW[1][1] - SW[0][1]) * (((f - fl) % 50) / 50 * 2 % 1)} />}
          <Pic src={P('l07_9')} x={760} y={570 - (1 - prog(f, sp, 16)) * 250} h={130} op={f >= sp && (!broken || f < fl + 10) ? 1 : (f < sp ? 0 : 1 - prog(f, fl + 10, 10))} />
          <Burst f={f} at={fl + 8} x={845} y={455} r={80} color={COL.yellow} n={8} />
          <Label f={f} at={lp + 20} out={sp - 4} x={760} y={750} en="Loop — frames run in circles" ru="петля: кадры по кругу" size={28} color={RED} />
          <Label f={f} at={fl + 6} out={gw - 6} x={760} y={750} en="Link fails → STP unblocks the spare" ru="порвался кабель — открывает запасной" size={26} />
        </div>
        {f >= gw && (
          <>
            {[['Forwarding', 'главный', 600, 0], ['Standby', 'резервный', 960, 1]].map(([en, ru, x, i]) => {
              const dead = i === 0 && f >= gw + 70;
              return (
                <React.Fragment key={en as string}>
                  <Pic src={L('router')} x={x as number} y={700} h={150} sc={pop(f, gw + (i as number) * 6, 150, 12)} style={{filter: dead ? 'grayscale(1) brightness(0.55)' : i === 1 && f >= gw + 80 ? 'drop-shadow(0 0 18px #FFC940)' : undefined}} />
                  <Cap x={x as number} y={790} en={en as string} ru={ru as string} sc={pop(f, gw + 6, 170, 12)} size={26} />
                </React.Fragment>
              );
            })}
            <Pill x={780} y={560} t="virtual IP 192.0.2.100" col="#fff" sc={pop(f, gw + 10, 170, 12)} size={26} />
            <Cap x={780} y={598} en="" sc={0} />
            {f < gw + 140 && [0, 1, 2].map((k) => { const q = ((f - gw - k * 12) % 36) / 36; const dead = f >= gw + 70; if (dead && q < 0) return null; const fromX = dead ? 960 : 600; return <div key={k} style={{position: 'absolute', left: lerp(fromX, 780, 0) + (fromX === 600 ? q * 180 : -q * 180) - 9, top: 690 - Math.sin(q * Math.PI) * 40 - 9 - 60, width: 18, height: 18, borderRadius: 9, background: RED, border: `3px solid ${NAVY}`, opacity: dead && f < gw + 80 ? 0 : 1}} />; })}
            <Cap x={780} y={850} en="Standby router — first-hop redundancy" ru="резервный роутер" sc={pop(f, gw + 90, 170, 12)} size={26} />
            <Ic n="laptop" x={780} y={880} s={0} />
          </>
        )}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'idle', 'neutral', [760, 450]], [C('b24.loop'), 'explain', 'worried', [760, 450]], [C('b24.stp'), 'point', 'neutral', [760, 570]], [C('b24.fail'), 'point', 'neutral', [845, 455]], [C('b24.gw'), 'explain', 'neutral', [780, 700]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [760, 450]], [C('b24.loop'), 'panic', 'surprised', [760, 450]], [C('b24.stp'), 'idle', 'neutral', [760, 570]], [C('b24.gw'), 'thumb', 'happy', [780, 700]]])),
};

/* ================= 20 sites ================= */
const sites: SceneDef = {
  id: 'sites', tint: ['#EDE6F8', '#D8CCEF'],
  Stage: ({f}) => {
    const s0 = scene('sites').startF;
    const sy = C('b25.sync'), as_ = C('b25.async'), pt = C('b25.pit'), bk = C('b25.back');
    const Bx = lerp(740, 900, prog(f, as_ - 4, 34));
    const pipeW = lerp(26, 10, prog(f, as_ - 4, 30));
    const AX = 520;
    const batch = (i: number) => f >= pt + 6 + i * 70 && f < pt + 6 + i * 70 + 50;
    const sync = f < as_ - 4;
    const dots = (k: number) => { const per = 24; const q = ((f - sy - k * 8) % per) / per; return q; };
    return (
      <>
        <TermCard f={f} at={sy} out={pt - 6} term={f < as_ ? 'Synchronous replication' : 'Asynchronous replication'} def={f < as_ ? 'Every change is copied to the second site at once.' : 'The copy arrives a moment later.'} ru={f < as_ ? 'сразу; близко' : 'чуть позже; можно далеко'} small />
        <div style={{position: 'absolute', left: 410, top: 340, width: 690, height: 440, borderRadius: 36, background: 'rgba(255,255,255,0.45)', border: `5px dashed ${NAVY}44`, opacity: soft(f, s0 + 2, 100)}} />
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: soft(f, s0 + 4, 100)}} width={1} height={1}><path d="M 420 760 Q 560 700 640 740 T 900 720 T 1090 770" fill="none" stroke="#9BC98A" strokeWidth={14} strokeLinecap="round" opacity={0.7} /></svg>
        <Pic src={P('l13_3')} x={AX} y={560} h={200} sc={soft(f, s0 + 4, 120)} />
        <Cap x={AX} y={680} en="Site A" ru="центр A" sc={pop(f, s0 + 8, 170, 12)} size={26} />
        <Pic src={P('l13_3')} x={Bx} y={560} h={200} sc={soft(f, s0 + 8, 120)} />
        <Cap x={Bx} y={680} en="Site B" ru="центр B" sc={pop(f, s0 + 12, 170, 12)} size={26} />
        {f >= pt - 20 && <Cap x={1000} y={700} en="" sc={0} />}
        <div style={{position: 'absolute', left: AX + 110, top: 560 - pipeW / 2, width: Bx - AX - 220, height: pipeW, background: '#9AA8C8', border: `${sync ? 5 : 4}px solid ${NAVY}`, borderRadius: pipeW, boxSizing: 'border-box', opacity: soft(f, sy - 4, 100)}} />
        {f >= sy && f < pt - 4 && [0, 1, 2].map((k) => { const q = dots(k); const lag = sync ? 0 : 0.22; const q2 = clamp01(q); return <div key={k} style={{position: 'absolute', left: lerp(AX + 110, Bx - 110, q2) - 11, top: 560 - 11, width: 22, height: 22, borderRadius: 4, background: BC[k], border: `3px solid ${NAVY}`}} />; })}
        {f >= sy && f < pt - 4 && [0, 1, 2].map((k) => { const q = clamp01(dots(k) - (sync ? 0.0 : 0.25) ); return q > 0 ? <div key={k} style={{position: 'absolute', left: Bx - 40 + k * 0, top: 470 - k * 0, width: 0, height: 0}} /> : null; })}
        <Label f={f} at={sy + 8} out={as_} x={760} y={830} en="Real time · high bandwidth · sites close" ru="сразу; толстый канал; близко" size={26} />
        <Label f={f} at={as_ + 8} out={pt - 4} x={760} y={830} en="Near real time · less bandwidth · can be far" ru="чуть позже; можно далеко" size={26} />
        {f >= pt && (
          <>
            <Pic src={P('l13_1')} x={760} y={380} h={130} sc={pop(f, pt, 150, 12)} rot={osc(f, 3, 4)} />
            {[0, 1].map((i) => batch(i) ? <Ic key={i} n="truck" x={lerp(AX + 60, Bx - 120, (f - pt - 6 - i * 70) / 50)} y={470} s={100} /> : null)}
            <Label f={f} at={pt + 4} out={bk - 4} x={760} y={830} en="Point-in-time — copies at set times" ru="по расписанию" size={26} />
          </>
        )}
        {f >= bk && (
          <>
            <Box x={AX + 190} y={440} w={96} h={80} bg={COL.yellow} r={12} sc={1} style={{transform: `translate(${prog(f, bk + 6, 50) * 330}px, ${prog(f, bk + 6, 50) * 365}px)`}}><Ic n="lock" x={0} y={0} s={0} /><div style={tx(24, 900)}>Backup</div></Box>
            <svg style={{position: 'absolute', left: 960, top: 730, overflow: 'visible', opacity: soft(f, bk, 110), transform: 'scale(0.82)'}} width={180} height={190}>
              <rect x={10} y={10} width={160} height={170} rx={16} fill="#8C97B2" stroke={NAVY} strokeWidth={7} />
              <circle cx={90} cy={95} r={44} fill="#C9D1E3" stroke={NAVY} strokeWidth={6} />
              {Array.from({length: 6}).map((_, i) => <line key={i} x1={90} y1={95} x2={90 + 40 * Math.cos(i * Math.PI / 3 + f * 0.03)} y2={95 + 40 * Math.sin(i * Math.PI / 3 + f * 0.03)} stroke={NAVY} strokeWidth={5} />)}
            </svg>
            <Cap x={700} y={800} en="Backups — off-site, validated" ru="вне здания, проверены" sc={pop(f, bk + 20, 170, 12)} size={26} />
          </>
        )}
        {PG(f, [{at: as_ + 24, title: 'Backups', rows: [['Frequency — full + partial', 'полные и частичные'], ['Storage — off-site rotation', 'хранение вне здания'], ['Security — password', 'пароль'], ['Validation', 'проверка копий']]}, {at: bk + 40 + 58, rows: [['Resilient design = redundancy that fits the business', 'запас под нужды бизнеса'], ['App resilience: fault-tolerant hardware, cluster, backup and restore', ''], ['Cisco IOS resilient config: protected copy of image + config', 'защищённая копия']]}], {size: 24, x: 1250, w: 460})}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [520, 560]], [C('b25.async'), 'point', 'neutral', [1010, 560]], [C('b25.pit'), 'point', 'neutral', [760, 380]], [C('b25.back'), 'explain', 'happy', [1030, 700]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [520, 560]], [C('b25.async'), 'think', 'neutral', [1010, 560]], [C('b25.back'), 'thumb', 'happy', [1030, 700]]])),
};

/* ================= 21 power ================= */
const Tower: React.FC<{x: number; y: number; sc?: number}> = ({x, y, sc = 1}) => sc <= 0.001 ? null : (
  <svg style={{position: 'absolute', left: x - 45, top: y - 80, overflow: 'visible', transform: `scale(${sc})`}} width={90} height={160}>
    <path d="M45 10 L15 150 M45 10 L75 150 M25 90 L65 90 M32 55 L58 55 M8 40 L82 40" fill="none" stroke={NAVY} strokeWidth={6} strokeLinecap="round" /><circle cx={45} cy={10} r={8} fill={COL.yellow} stroke={NAVY} strokeWidth={4} />
  </svg>
);
const power: SceneDef = {
  id: 'power', tint: ['#FFF7CC', '#FBE98F'],
  Stage: ({f}) => {
    const s0 = scene('power').startF;
    const up = C('b26.ups'), sk = C('b26.spike'), hv = C('b26.hvac');
    const g1 = 1 - prog(f, sk - 6, 10);
    const bar = 1 - prog(f, up + 50, 60) * 0.85;
    const flick = f >= up + 40 && f < up + 110 ? (Math.floor(f / 3) % 2 ? 0.25 : 1) : 1;
    const scope = prog(f, sk, 80);
    const path = (t: number) => { const pts: [number, number][] = [[0, 150], [120, 150], [140, 150], [150, 30], [170, 30], [180, 150], [250, 150], [270, 90], [450, 90], [470, 150], [520, 150]]; return pts.filter((p) => p[0] <= t * 520).map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' '); };
    const ac = soft(f, hv, 110);
    return (
      <>
        <div style={{opacity: g1}}>
          <Tower x={470} y={400} sc={soft(f, s0 + 2, 110)} /><Tower x={470} y={650} sc={soft(f, s0 + 8, 110)} />
          <Pic src={M('generator')} x={470} y={810} h={120} sc={pop(f, s0 + 14, 150, 12)} />
          <Cap x={470} y={240} en="Feed 1" ru="ввод 1" sc={pop(f, s0 + 6, 170, 12)} size={24} /><Cap x={470} y={492} en="Feed 2" ru="ввод 2" sc={pop(f, s0 + 12, 170, 12)} size={24} />
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: soft(f, up, 100)}} width={1} height={1}>
            {[[520, 400], [520, 650], [540, 810]].map(([x, y], i) => <path key={i} d={`M ${x} ${y} L 640 ${y} L 640 520 L 680 520`} fill="none" stroke={i === 2 ? COL.coral : COL.blue} strokeWidth={8} strokeLinecap="round" strokeDasharray={i === 2 ? '10 10' : undefined} opacity={i === 0 && f >= up + 40 ? 0.25 : 1} />)}
            <path d="M 780 520 L 850 520" stroke={NAVY} strokeWidth={10} strokeLinecap="round" />
          </svg>
          <Box x={730} y={520} w={110} h={150} bg="#D7F2D9" r={16} sc={pop(f, up, 150, 12)}><div style={tx(26, 900)}>UPS</div><div style={{width: 70, height: 20, border: `3px solid ${NAVY}`, borderRadius: 6, marginTop: 6, background: '#fff', overflow: 'hidden', textAlign: 'left'}}><div style={{width: `${bar * 100}%`, height: '100%', background: bar > 0.4 ? GRN : RED}} /></div></Box>
          <Box x={970} y={520} w={240} h={280} bg={`rgba(255,246,200,${flick})`} r={20} sc={pop(f, up + 4, 150, 12)} style={{background: flick < 1 ? '#8F96A8' : '#FFF6C8'}}>
            <div style={{display: 'flex', gap: 14}}>{[0, 1, 2].map((i) => <Ic key={i} n="server" x={0} y={0} s={0} />)}</div>
          </Box>
          {[0, 1, 2].map((i) => <Ic key={i} n="server" x={930 + (i % 2) * 70} y={450 + Math.floor(i / 2) * 110 + (i === 2 ? 0 : 0)} s={78} sc={pop(f, up + 8 + i * 4, 160, 12)} op={f >= up + 70 + i * 20 ? 0.25 : 1} />)}
          <Label f={f} at={up + 12} x={780} y={760} en="Two feeds + UPS" ru="два ввода и бесперебойник" size={28} />
          <Pic src={P('l13_8')} x={970} y={330} h={90} sc={f >= up + 40 && f < up + 110 ? 1 : 0.001} />
        </div>
        {f >= sk - 4 && (
          <div style={{opacity: 1 - prog(f, hv - 6, 8)}}>
            <Box x={800} y={520} w={600} h={330} bg="#10162A" r={24} sc={pop(f, sk - 2, 150, 12)} style={{alignItems: 'flex-start', justifyContent: 'flex-start'}}>
              <svg width={600} height={330}>
                {Array.from({length: 6}).map((_, i) => <line key={i} x1={0} y1={50 + i * 50} x2={600} y2={50 + i * 50} stroke="#2E3A5E" strokeWidth={2} />)}
                <g transform="translate(40 60)"><path d={path(scope)} fill="none" stroke={GRN} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" /></g>
              </svg>
            </Box>
            <Label f={f} at={sk + 22} x={780} y={310} en="Spike — momentary high voltage" ru="короткий скачок" size={26} color={RED} />
            <Label f={f} at={sk + 58} x={1000} y={830} en="Surge — prolonged" ru="долгий скачок" size={26} color={COL.coral} />
          </div>
        )}
        {f >= hv && (
          <>
            <div style={{position: 'absolute', inset: 0, background: '#FFF7CC', opacity: 1 - 0, display: 'none'}} />
            <Box x={780} y={520} w={640} h={360} bg="#F5F8FF" r={28} sc={ac} />
            <svg style={{position: 'absolute', left: 520, top: 360, overflow: 'visible', opacity: ac}} width={300} height={110}>
              <rect x={4} y={4} width={290} height={84} rx={16} fill="#fff" stroke={NAVY} strokeWidth={6} />
              {Array.from({length: 7}).map((_, i) => <line key={i} x1={26 + i * 36} y1={58} x2={26 + i * 36} y2={76} stroke={NAVY} strokeWidth={5} />)}
              <circle cx={250} cy={34} r={9} fill={GRN} stroke={NAVY} strokeWidth={3} />
            </svg>
            {[0, 1, 2].map((i) => <svg key={i} style={{position: 'absolute', left: 560 + i * 80, top: 470, overflow: 'visible', opacity: ac}} width={70} height={140}><path d={`M35 0 L35 ${60 + ((f * 2 + i * 30) % 80)}`} stroke={COL.blue} strokeWidth={6} strokeDasharray="10 10" strokeLinecap="round" opacity={0.7} /></svg>)}
            {[0, 1].map((i) => <Pic key={i} src={P('l14_1')} x={1010} y={600 + i * 0} h={0.001} sc={0} />)}
            <Pic src={P('l14_1')} x={920} y={650} h={190} sc={ac} />
            <Pic src={P('l13_3')} x={1040} y={650} h={190} sc={ac} />
            <svg style={{position: 'absolute', left: 560, top: 640, overflow: 'visible', opacity: ac}} width={60} height={160}><rect x={20} y={4} width={22} height={110} rx={11} fill="#fff" stroke={NAVY} strokeWidth={5} /><circle cx={31} cy={130} r={20} fill={COL.red} stroke={NAVY} strokeWidth={5} /><rect x={26} y={50 + prog(f, hv + 20, 40) * 60} width={10} height={90 - prog(f, hv + 20, 40) * 60} fill={COL.red} /></svg>
            <Ic n="drop" x={680} y={730} s={60} op={ac} />
            <Label f={f} at={hv + 10} x={780} y={850} en="HVAC — temperature, humidity, airflow" ru="температура, влажность, воздух" size={26} />
          </>
        )}
        {PG(f, [{at: sk + 20, rows: [['Fault — momentary loss of power', 'короткая потеря'], ['Blackout — complete loss', 'полная потеря'], ['Sag / dip — momentary low voltage', 'короткая просадка'], ['Brownout — prolonged low voltage', 'долгая просадка'], ['Inrush current — initial surge', 'пусковой скачок']]}, {at: hv + 20 + 245, rows: [['Data center on its own power supply', 'своё питание'], ['Power conditioning, backup power', 'стабилизация, резерв'], ['Follow specs: temperature, humidity', 'по паспорту оборудования'], ['Smart HVAC run by contractors = more access', 'больше доступа, меньше защиты']]}], {size: 24})}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [730, 520]], [C('b26.spike'), 'point', 'neutral', [800, 420]], [C('b26.hvac'), 'point', 'happy', [780, 520]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [730, 520]], [C('b26.ups', 70), 'panic', 'worried', [970, 500]], [C('b26.spike'), 'think', 'think', [800, 420]], [C('b26.hvac'), 'thumb', 'happy', [780, 520]]])),
};

/* ================= 22 scada ================= */
const scada: SceneDef = {
  id: 'scada', tint: ['#DCE8F4', '#BCD2E8'],
  Stage: ({f}) => {
    const s0 = scene('scada').startF;
    const ak = C('s10.ask'), sx = C('b27.stux'), sg = C('b27.seg');
    const wq = prog(f, sx + 10, 44) * (1 - prog(f, sg, 8)) + (f >= sg + 20 ? 0 : 0);
    const hit = f >= sx + 54 && f < sg;
    const wormX = f < sg ? lerp(500, 790, prog(f, sx + 10, 44)) : lerp(790, 620, prog(f, sg + 6, 6)) - shake(f, sg + 12, 14, 8) * 0;
    const reached = f >= sx + 54 && f < sg + 2;
    return (
      <>
        <TermCard f={f} at={sx} out={sg - 6} term="SCADA" def="Systems that control and monitor industrial processes." ru="управляют заводами" small hl={[['control and monitor', sx + 14]]} />
        <Pic src={P('l15_1')} x={960} y={620} h={330} sc={soft(f, s0 + 2, 120)} />
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: soft(f, s0 + 4, 100)}} width={1} height={1}><path d="M 830 760 L 650 760 L 650 700" fill="none" stroke="#7B87A6" strokeWidth={26} strokeLinecap="round" /><path d="M 830 760 L 650 760 L 650 700" fill="none" stroke="#B7C3DE" strokeWidth={10} strokeLinecap="round" strokeDasharray="22 26" strokeDashoffset={-f * (reached ? 0 : 3)} /></svg>
        <Pic src={M('valve')} x={650} y={700} h={190} rot={reached ? f * 12 : 0} sc={soft(f, s0 + 6, 120)} />
        {f >= sx + 54 && f < sg && [0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 640 + i * 30, top: 760, width: 14, height: 14 + ((f + i * 4) % 12), borderRadius: 7, background: '#7FB5FF', opacity: 0.8, transform: `translateX(${Math.sin(f * 0.8 + i) * 6}px)`}} />)}
        <Ic n="laptop" x={480} y={330} s={110} sc={pop(f, s0 + 8, 150, 12)} /><Cap x={480} y={395} en="Office PC" ru="офисный ПК" sc={pop(f, s0 + 10, 170, 12)} size={24} />
        <Line f={f} x1={540} y1={330} x2={780} y2={330} col={NAVY} w={7} op={fadeIn(f, sx, 8)} />
        <Box x={900} y={340} w={240} h={170} bg="#16203A" r={14} sc={pop(f, sx - 4, 150, 12)} style={{boxShadow: '0 6px 0 rgba(33,41,63,0.2)'}}>
          <svg width={200} height={110}>{[0, 1, 2].map((i) => <g key={i} transform={`translate(${i * 66 + 3} 10)`}><circle cx={30} cy={40} r={28} fill="none" stroke={f >= sx + 54 && f < sg ? RED : GRN} strokeWidth={6} /><line x1={30} y1={40} x2={30 + 22 * Math.cos(f >= sx + 54 && f < sg ? -0.2 + osc(f, 6, 0.3) : -2.3)} y2={40 + 22 * Math.sin(f >= sx + 54 && f < sg ? -0.2 + osc(f, 6, 0.3) : -2.3)} stroke="#fff" strokeWidth={5} strokeLinecap="round" /></g>)}</svg>
          <div style={tx(24, 800, '#fff')}>SCADA panel</div>
        </Box>
        <Pic src={L('worm')} x={wormX} y={330 + Math.sin(f * 0.4) * 5} h={110} sc={f >= sx + 4 ? pop(f, sx + 4, 160, 12) : 0} flip={f >= sg + 6} rot={f >= sg + 6 ? shake(f, sg + 12, 14, 12) : 0} />
        <Pic src={P('l14_6')} x={1010} y={400} h={130} sc={pop(f, sx + 54, 160, 12)} op={f < sg ? 1 : 0.4} />
        <Zone f={f} at={sg} x={540} y={430} w={250} h={290} en="Office LAN" ru="офис" col={COL.blue} />
        <Zone f={f} at={sg + 2} x={920} y={430} w={300} h={290} en="SCADA" ru="сеть SCADA" col={COL.green} />
        {f >= sg && <div style={{position: 'absolute', left: 686, top: 250 + (1 - prog(f, sg, 12)) * -200, width: 30, height: 400, background: '#6B7592', border: `5px solid ${NAVY}`, borderRadius: 8, boxSizing: 'border-box'}} />}
        <Label f={f} at={sg + 14} x={760} y={850} en="Separate SCADA from the LAN" ru="отдели SCADA от офиса" size={28} />
        {PG(f, [{at: sx + 30, rows: [['Could stop power plants, transport, telecom, finance', 'электростанции, транспорт, связь, банки'], ['SCADA was designed offline, now it is connected', 'строили без интернета']]}], {size: 24})}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'idle', 'neutral', [960, 620]], [C('b27.stux'), 'point', 'worried', [820, 340]], [C('b27.seg'), 'cheer', 'happy', [686, 450]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [960, 620]], [C('s10.ask'), 'think', 'think', [650, 700]], [C('b27.stux'), 'panic', 'surprised', [820, 340]], [C('b27.seg'), 'thumb', 'happy', [686, 450]]])),
};

/* ================= 23 iot ================= */
const iot: SceneDef = {
  id: 'iot', tint: ['#FFEBD6', '#FAD3A8'],
  Stage: ({f}) => {
    const s0 = scene('iot').startF;
    const io = C('b28.iot'), pw = C('b28.pw'), tm = C('b28.time');
    const room = 1 - prog(f, pw - 6, 12);
    const count = Math.min(8, Math.floor(Math.max(0, f - io - 10) / 12));
    const devs: [string, number, number, React.ReactNode][] = [
      ['camera', 600, 450, <Pic key="c" src={P('l10_5')} x={600} y={470} h={120} />],
      ['lock', 800, 450, <Pic key="l" src={P('l10_8')} x={800} y={470} h={110} />],
      ['sensor', 1000, 450, <Ic key="s" n="wifi" x={1000} y={480} s={100} />],
      ['TV', 640, 660, <svg key="t" style={{position: 'absolute', left: 580, top: 620, overflow: 'visible'}} width={120} height={90}><rect x={4} y={4} width={112} height={66} rx={8} fill="#2B3350" stroke={NAVY} strokeWidth={6} /><rect x={44} y={72} width={32} height={12} fill={NAVY} /><path d="M14 40 L40 20 L60 44 L80 24 L104 44" stroke={COL.teal} strokeWidth={5} fill="none" /></svg>],
      ['pump', 900, 660, <svg key="p" style={{position: 'absolute', left: 860, top: 610, overflow: 'visible'}} width={90} height={110}><rect x={26} y={0} width={38} height={60} rx={10} fill="#DDF3D6" stroke={NAVY} strokeWidth={5} /><rect x={8} y={50} width={74} height={52} rx={8} fill="#8C97B2" stroke={NAVY} strokeWidth={5} /><circle cx={45} cy={76} r={10} fill={COL.yellow} stroke={NAVY} strokeWidth={4} /></svg>],
    ];
    const dpos: [number, number][] = [[600, 340], [800, 340], [1000, 340], [640, 560], [900, 560]];
    const stick = f >= pw + 6;
    const lap = (f - tm) % 120;
    return (
      <>
        <TermCard f={f} at={io} out={pw - 8} term="IoT — Internet of Things" def="Everyday devices connected to the internet." ru="вещи в интернете" small hl={[['connected', io + 14]]} />
        <div style={{opacity: room, transformOrigin: '800px 560px', transform: `scale(${1 - 0.0 * room})`}}>
          <div style={{position: 'absolute', left: 480, top: 300, width: 640, height: 500, borderRadius: 24, background: 'rgba(255,255,255,0.6)', border: `6px solid ${NAVY}`, opacity: soft(f, s0 + 2, 100)}} />
          <Cap x={800} y={800} en="Hospital ward" ru="палата" sc={pop(f, s0 + 8, 170, 12)} size={24} />
          {devs.map(([n, x, y, el], i) => <div key={n} style={{opacity: pop(f, io + 4 + i * 6, 160, 12)}}>{el}</div>)}
          {dpos.map(([x, y], i) => (
            <div key={i} style={{position: 'absolute', left: x - 22, top: y - 22 - (i < 3 ? 0 : 0), width: 44, height: 56, background: '#2B3350', border: `4px solid ${NAVY}`, borderRadius: '8px 8px 0 0', boxSizing: 'border-box', overflow: 'hidden', transform: `scale(${pop(f, io + 14 + i * 12, 190, 12)})`}}>
              <div style={{width: 40, height: 52, background: COL.coral, transformOrigin: '0% 50%', transform: `scaleX(${1 - prog(f, io + 26 + i * 12, 10) * 0.85})`}} />
            </div>
          ))}
          <Box x={1000} y={720} w={200} h={110} bg="#fff" sc={pop(f, io + 14, 170, 12)} r={18}><div style={tx(54, 900, RED)}>{count} doors</div><div style={tx(20, 500, GREY)}>каждый — новый вход</div></Box>
        </div>
        {f >= pw - 4 && f < tm - 6 && (
          <>
            <Pic src={P('l10_5')} x={720} y={540} h={300} sc={pop(f, pw - 2, 150, 12)} />
            <div style={{position: 'absolute', left: 790, top: 520, width: 190, height: 120, background: '#FFF3A8', border: `4px solid ${NAVY}`, transform: 'rotate(4deg)', fontFamily: 'Menlo, monospace', ...tx(30, 800), textAlign: 'center', paddingTop: 26, boxSizing: 'border-box'}}><span style={{textDecoration: f >= pw + 22 ? 'line-through' : 'none', textDecorationColor: RED, textDecorationThickness: 5}}>admin / admin</span></div>
            {f >= pw + 22 && <div style={{position: 'absolute', left: 800, top: 690, width: 200, background: '#DDF3D6', border: `4px solid ${NAVY}`, padding: '4px 10px', transform: `rotate(-3deg) scale(${pop(f, pw + 22, 180, 12)})`, ...tx(26, 800), textAlign: 'center'}}>strong password</div>}
            <Ic n="update" x={1030} y={350} s={100} rot={f * 5} sc={pop(f, pw + 34, 160, 12)} />
            <Cap x={1030} y={430} en="firmware update" ru="прошивка" sc={pop(f, pw + 40, 170, 12)} size={24} />
            <Label f={f} at={pw + 8} x={780} y={830} en="Change default passwords, update firmware" ru="смени заводской пароль, обнови прошивку" size={26} />
            <Note x={780} y={290} en="Infected IoT launched huge DDoS attacks" ru="огромные DDoS" sc={pop(f, pw + 50, 170, 12)} size={24} />
          </>
        )}
        {f >= tm - 6 && (
          <>
            <Pic src={L('hacker')} x={520} y={600} h={230} sc={pop(f, tm - 4, 150, 12)} />
            <Pic src={P('l13_1')} x={640} y={500} h={120} sc={pop(f, tm, 150, 12)} rot={osc(f, 3, 6)} />
            <Ic n="chip" x={900} y={560} s={190} sc={pop(f, tm - 2, 150, 12)} />
            {[['10 ms', 0], ['10 ms', 1], ['80 ms', 2]].map(([t, i], k) => <Pill key={k} x={700 + (k as number) * 130} y={400} t={t as string} col={k === 2 ? COL.yellow : '#fff'} sc={pop(f, tm + 20 + k * 22, 170, 12)} size={28} />)}
            <Burst f={f} at={tm + 84} x={960} y={400} r={80} color={COL.yellow} n={10} />
            <Pill x={960} y={400} t="80 ms" col={COL.yellow} sc={f >= tm + 84 ? 1 + osc(f, 5, 0.08) : 0} size={32} />
            <Pill x={960} y={500} t="found!" col="#DDF3D6" sc={pop(f, tm + 88, 170, 12)} size={34} />
            <Label f={f} at={tm + 4} x={820} y={820} en="Timing attack — measures response time" ru="замеряет время ответа" size={26} />
            <Note x={820} y={300} en="Side-channel: time, power, sound" ru="по побочным признакам" sc={pop(f, tm + 40, 170, 12)} size={24} />
          </>
        )}
        {PG(f, [{at: pw + 30, rows: [['Embedded: smart TV, HVAC, medical, cars', 'встроенные системы'], ['RTOS — real-time OS', 'время важнее скорости'], ['SoC — Raspberry Pi, Arduino', 'маленькая плата'], ['FPGA — reprogrammed in the field', 'перепрограммируется']]}, {at: tm + 60 + 182, rows: [['Shodan — IoT scanner', 'сканер устройств'], ['Zigbee, 4G, 5G, radio', 'радиосвязь'], ['Big Data', 'большие данные'], ['Secure IoT: know every device, secure Wi-Fi and apps', 'знай каждое устройство']]}], {size: 24})}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [800, 560]], [C('b28.pw'), 'point', 'neutral', [790, 540]], [C('b28.time'), 'explain', 'worried', [900, 560]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [800, 560]], [C('b28.iot', 60), 'panic', 'surprised', [1000, 720]], [C('b28.pw'), 'thumb', 'happy', [790, 540]], [C('b28.time', 30), 'hand', 'surprised', [900, 560]]])),
};

/* ================= 24 special ================= */
const special: SceneDef = {
  id: 'special', tint: ['#F5E6EE', '#E6CCDB'],
  Stage: ({f}) => {
    const s0 = scene('special').startF;
    const vp = C('b29.voip'), dv = C('b29.dev');
    const q = prog(f, dv - 6, 20);
    const tiles: [string, string, string, number, number, React.ReactNode][] = [
      ['Medical', 'patient safety, record leaks', 'безопасность пациента', 560, 510, <Ic key="a" n="heart" x={560} y={500} s={84} />],
      ['Vehicles', 'tracking, jamming, spoofing', 'шифруй, ставь файрвол', 870, 520, <Ic key="b" n="car" x={870} y={500} s={84} />],
      ['Aircraft', 'hard-coded logins, backdoors', 'зашитые пароли', 560, 770, <svg key="c" style={{position: 'absolute', left: 520, top: 722, overflow: 'visible'}} width={80} height={80}><path d="M40 4 L48 34 L76 50 L76 58 L48 50 L46 70 L56 76 L56 80 L40 76 L24 80 L24 76 L34 70 L32 50 L4 58 L4 50 L32 34 Z" fill="#CFE8FF" stroke={NAVY} strokeWidth={4} strokeLinejoin="round" /></svg>],
      ['Drones', 'hijacking, GPS spoofing, jamming', 'перехват, подмена GPS', 870, 770, <Pic key="d" src={P('l12_7')} x={870} y={742} h={90} />],
    ];
    const shake1 = vp + 60;
    return (
      <>
        {f < dv && (
          <>
            <Box x={690} y={500} w={560} h={420} bg="#fff" r={30} sc={soft(f, s0 + 2, 120) * (1 - q)}>{null}</Box>
            <svg style={{position: 'absolute', left: 520, top: 330, overflow: 'visible', transform: `scale(${soft(f, s0 + 4, 120)}) rotate(${f >= shake1 ? shake(f, shake1, 20, 5) : 0}deg)`}} width={340} height={220}>
              <path d="M30 120 Q30 40 100 40 L240 40 Q310 40 310 120 L310 140 L250 140 L250 110 L90 110 L90 140 L30 140 Z" fill={COL.blue} stroke={NAVY} strokeWidth={8} strokeLinejoin="round" />
              <rect x={110} y={130} width={120} height={60} rx={10} fill="#2B3350" stroke={NAVY} strokeWidth={6} />
              {Array.from({length: 6}).map((_, i) => <rect key={i} x={122 + (i % 3) * 36} y={142 + Math.floor(i / 3) * 22} width={24} height={14} rx={3} fill="#C9D1E3" />)}
            </svg>
            <svg style={{position: 'absolute', left: 560, top: 640, overflow: 'visible', opacity: soft(f, vp + 8, 100)}} width={260} height={60}>
              <path d={`M0 30 L${f >= shake1 ? 110 : 260} 30`} stroke={NAVY} strokeWidth={10} strokeLinecap="round" />
              {f >= shake1 && <path d="M150 30 L260 30" stroke={NAVY} strokeWidth={10} strokeLinecap="round" strokeDasharray="14 12" opacity={0.4} />}
              {f >= shake1 && <path d="M118 8 L132 32 L120 40 L136 58" stroke={RED} strokeWidth={7} fill="none" strokeLinecap="round" />}
            </svg>
            <Box x={880} y={420} w={260} h={110} bg="#E6F1FF" sc={pop(f, vp + 14, 160, 12) * (f >= shake1 + 6 ? 0.0 : 1)} r={30} rot={-4}><div style={tx(28, 800)}>Hello?...</div></Box>
            {f >= shake1 + 6 && <Split f={f} a={shake1 + 6} x={880} y={420} w={260} h={110}><div style={{width: 260, height: 110, background: '#E6F1FF', border: `5px solid ${NAVY}`, borderRadius: 30, boxSizing: 'border-box', textAlign: 'center', lineHeight: '100px', ...tx(28, 800)}}>Hello?...</div></Split>}
            <TermCard f={f} at={vp} out={dv - 6} term="VoIP — voice over IP" def="Only as secure as the network under it." ru="надёжен как сама сеть" small hl={[['secure as the network', vp + 20]]} />
            {['encrypt voice packets', 'SSH for gateways', 'change default passwords', 'IDS', 'strong authentication', 'VoIP-aware firewall'].map((t, i) => <Pill key={t} x={500 + (i % 3) * 270 + (i % 3 === 1 ? 20 : 0)} y={780 + Math.floor(i / 3) * 56} t={t} col="#fff" sc={pop(f, vp + 70 + i * 12, 170, 12)} size={24} />)}
          </>
        )}
        {f >= dv - 6 && (
          <>
            <Box x={720} y={300} w={360} h={74} bg="#E6F1FF" sc={pop(f, dv - 4, 160, 12)} r={20}><div style={tx(28, 800)}>VoIP — only as secure as the network</div></Box>
            {tiles.map(([en, sub, ru, x, y, ic], i) => {
              const at = dv + 4 + i * 14;
              return (
                <React.Fragment key={en}>
                  <Box x={x + 5} y={y + 10} w={300} h={240} bg="#fff" sc={pop(f, at, 150, 12)} r={22}>{null}</Box>
                  <div style={{opacity: pop(f, at, 150, 12)}}>{ic}</div>
                  <Cap x={x} y={y - 85} en={en} sc={pop(f, at + 2, 170, 12)} size={28} />
                  <div style={{position: 'absolute', left: x - 128, top: y + 38, width: 280, textAlign: 'center', opacity: fadeIn(f, at + 8, 8), ...tx(20, 700)}}>{sub}{ru && <div style={tx(20, 500, GREY)}>{ru}</div>}</div>
                  <div style={{position: 'absolute', left: x + 120, top: y - 96, width: 24, height: 24, borderRadius: 12, background: f >= at + 40 + i * 6 ? GRN : RED, border: `3px solid ${NAVY}`, transform: `scale(${pop(f, at + 14, 190, 10)})`}} />
                  <Ic n="shield" x={x - 112} y={y - 84} s={50} sc={pop(f, at + 40 + i * 6, 190, 10)} />
                </React.Fragment>
              );
            })}
          </>
        )}
        {PG(f, [{at: vp + 40, rows: [['Attacks: registration spoofing, proxy impersonating, call hijacking', 'подмена регистрации, прокси, перехват звонка'], ['Network down = phones down', 'сеть упала — звонков нет']]}], {size: 24})}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [690, 520]], [C('b29.dev'), 'point', 'worried', [720, 520]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [690, 520]], [C('b29.dev'), 'panic', 'surprised', [720, 520]], [C('b29.dev', 110), 'shrug', 'worried', [720, 520]]])),
};

/* ================= 25 deceive ================= */
const deceive: SceneDef = {
  id: 'deceive', tint: ['#FFF1C2', '#FADF86'],
  Stage: ({f}) => {
    const s0 = scene('deceive').startF;
    const ho = C('b30.honey'), lg = C('b30.log'), nt = C('b30.net'), sk = C('s11.sink'), s2 = C('b31.sink2');
    const jarOp = 1 - prog(f, nt - 4, 10) * 0;
    const hx = f < lg - 20 ? lerp(1000, 760, prog(f, ho + 14, 50)) : 760;
    const stuck = f >= lg;
    const sinkPh = f >= sk - 8;
    const sh = prog(f, nt, 30);
    const lines = ['10:02 scan', '10:03 login try', '10:05 copy'];
    const jars: [number, number][] = [[560, 440], [760, 440], [960, 440], [660, 680], [860, 680]];
    return (
      <>
        <TermCard f={f} at={ho} out={nt - 4} term="Honeypot" def="A decoy server left exposed on purpose to lure attackers." ru="приманка: ложный сервер" small hl={[['decoy', ho + 14]]} />
        {!sinkPh && f < nt && (
          <>
            <Ic n="server" x={1000} y={450} s={100} sc={soft(f, s0 + 2, 110)} /><Ic n="server" x={1000} y={580} s={100} sc={soft(f, s0 + 6, 110)} />
            <Cap x={1000} y={650} en="Real servers" ru="настоящие серверы" sc={pop(f, s0 + 10, 170, 12)} size={24} />
            <Pic src={M('honey')} x={600} y={560} h={300} sc={pop(f, ho - 4, 150, 12)} rot={stuck ? osc(f, 4, 2) : 0} />
            <div style={{position: 'absolute', left: 600, top: 350, transform: `translate(-50%,-50%) rotate(-4deg) scale(${pop(f, ho + 6, 170, 12)})`, background: '#fff', border: `5px solid ${NAVY}`, borderRadius: 10, padding: '2px 14px', ...tx(26, 900, RED)}}>DATABASE — OPEN</div>
            <Pic src={L('hacker')} x={hx} y={680 - (stuck ? 20 : 0)} h={190} sc={pop(f, ho + 12, 150, 12)} flip rot={stuck ? osc(f, 3, 4) : 0} />
            {stuck && [0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 700 + i * 30, top: 640 + i * 10 + ((f * 2) % 14), width: 20, height: 30 + i * 8, borderRadius: 12, background: '#F6B400', border: `3px solid ${NAVY}`, opacity: 0.9}} />)}
            <Pic src={P('l10_5')} x={900} y={340} h={120} sc={pop(f, lg, 150, 12)} rot={-8} />
            {f >= lg && <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: 0.4 + 0.4 * Math.abs(Math.sin(f * 0.2))}} width={1} height={1}><polygon points="860,360 640,480 800,560" fill="rgba(242,84,91,0.2)" /></svg>}
            {f >= lg && <Paper x={1000} y={790} en="" rot={2} />}
            {f >= lg && <div style={{position: 'absolute', left: 860, top: 760, width: 260, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 6, padding: '4px 12px', fontFamily: 'Menlo, monospace'}}>{lines.map((l, i) => <div key={l} style={{...tx(21, 700), opacity: fadeIn(f, lg + 10 + i * 26, 6)}}>{l}</div>)}</div>}
            <Label f={f} at={lg + 8} x={650} y={850} en="Activity logged and monitored" ru="каждый шаг записан" size={26} />
          </>
        )}
        {f >= nt - 4 && !sinkPh && (
          <>
            {jars.map(([x, y], i) => <Pic key={i} src={M('honey')} x={x + (1 - sh) * 0} y={y} h={170} sc={pop(f, nt + i * 8, 150, 12)} />)}
            <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: fadeIn(f, nt + 30, 10)}} width={1} height={1}>
              {[[0, 1], [1, 2], [0, 3], [1, 3], [1, 4], [2, 4], [3, 4]].map(([a, b], i) => <line key={i} x1={jars[a][0]} y1={jars[a][1] + 90} x2={jars[b][0]} y2={jars[b][1] + 90} stroke={NAVY} strokeWidth={6} strokeDasharray="12 8" strokeDashoffset={-f * 2} />)}
            </svg>
            <Label f={f} at={nt + 4} x={760} y={310} en="Honeynet — many honeypots" ru="сеть приманок" size={30} />
            <Note x={760} y={830} en="Honeyfiles — dummy files" ru="файлы-пустышки" sc={pop(f, nt + 40, 170, 12)} size={26} />
          </>
        )}
        {sinkPh && (
          <>
            <Bubble f={f} at={sk + 4} out={s2 - 4} x={1560} y={620} text="?" size={60} tail="down-right" />
            {f >= s2 - 4 && (
              <>
                <Win x={560} y={500} w={300} h={210} url="bad-site.biz" sc={pop(f, s2 - 2, 150, 12)}><Ic n="user" x={150} y={90} s={90} /></Win>
                <Ic n="search" x={860} y={440} s={110} sc={pop(f, s2 + 4, 150, 12)} /><Cap x={860} y={500} en="DNS" ru="книга адресов" sc={pop(f, s2 + 6, 170, 12)} size={26} />
                <Ic n="skull" x={1060} y={440} s={110} sc={pop(f, s2 + 4, 150, 12)} />
                {(() => { const q = prog(f, s2 + 14, 40); const back = prog(f, s2 + 62, 30); return <>
                  <Packet x={lerp(700, 860, Math.min(1, q * 1.6))} y={lerp(470, f < s2 + 54 ? 470 + 0 : 470, 1) + (q > 0.6 ? (q - 0.6) * 650 : 0)} s={1.3} op={back > 0 ? 0 : 1} />
                  <svg style={{position: 'absolute', left: 860, top: 700, overflow: 'visible', opacity: soft(f, s2 + 8, 100)}} width={1} height={1}>
                    <ellipse cx={0} cy={0} rx={110} ry={44} fill="#5C6785" stroke={NAVY} strokeWidth={7} />
                    <ellipse cx={0} cy={0} rx={80} ry={28} fill="#2B3350" />
                    {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={0} cy={0} rx={70 - i * 16} ry={22 - i * 5} fill="none" stroke="#7FB5FF" strokeWidth={4} transform={`rotate(${f * (6 + i * 2)} 0 0)`} strokeDasharray="30 14" />)}
                  </svg>
                  <Ic n="user" x={lerp(700, 640, back)} y={640} s={0} />
                  <Arrow f={f} at={s2 + 62} x1={560} y1={650} x2={470} y2={650} width={8} color={GRN} />
                </>; })()}
                <Label f={f} at={s2 + 20} x={860} y={830} en="DNS sinkhole — no address for bad URLs" ru="нет адреса для вредного сайта" size={26} />
              </>
            )}
          </>
        )}
        {PG(f, [{at: ho + 40, rows: [['Deception: distract, learn methods, warn', 'отвлечь, изучить, предупредить']]}], {size: 25})}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'wave', 'neutral', [600, 560]], [C('b30.log'), 'point', 'happy', [760, 640]], [C('b30.net'), 'explain', 'neutral', [760, 440]], [C('b31.sink2'), 'point', 'neutral', [860, 700]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [600, 560]], [C('b30.log'), 'thumb', 'happy', [760, 640]], [C('s11.sink'), 'hand', 'think', [860, 560]], [C('b31.sink2'), 'idle', 'surprised', [860, 700]]])),
};

/* ================= 26 recap ================= */
const recap: SceneDef = {
  id: 'recap', tint: ['#FFF0C4', '#FBDD8C'],
  Stage: ({f}) => {
    const rc = C('b32.recap'), rs = [1, 2, 3, 4, 5].map((i) => C(`b32.r${i}`)), got = C('s12.got'), bye = C('b33.bye');
    const lit = rs.filter((a) => f >= a).length;
    const rows: [string, string, React.ReactNode][] = [
      ['Defense in layers', 'слои защиты', <><Pic src={M('fence')} x={42} y={42} h={52} /><Fing x={108} y={42} s={56} /></>],
      ['SSH, not Telnet', 'шифр вместо открытки', <><Pic src={M('envelope')} x={42} y={42} h={44} /><Ic n="lock" x={108} y={42} s={54} /></>],
      ['VLAN and DMZ split networks', 'делим сеть', <><Pic src={M('desk')} x={42} y={42} h={56} /><Ic n="user" x={108} y={42} s={54} /></>],
      ['No single point of failure', 'нет одной точки отказа', <><Pic src={M('table')} x={42} y={42} h={56} /><Pic src={M('tyre')} x={108} y={42} h={52} /></>],
      ['A honeypot lures attackers', 'приманка для хакера', <Pic src={M('honey')} x={75} y={42} h={64} />],
    ];
    const ringCol = [COL.green, COL.blue, COL.teal, COL.yellow, COL.coral];
    const blink = f >= got && f < got + 40 ? (Math.floor((f - got) / 5) % 2 ? 0.4 : 1) : 1;
    return (
      <>
        <BigText f={f} at={rc} x={690} y={280} text="Main points" size={86} />
        <Cap x={760} y={330} en="" sc={0} />
        <Cap x={690} y={350} en="итак, главное" sc={pop(f, rc + 4, 170, 12)} size={26} />
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
          {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={690} cy={620} rx={230 + i * 38} ry={150 + i * 28} fill="none" stroke={ringCol[i]} strokeWidth={lit > i ? 10 : 5} strokeDasharray={lit > i ? undefined : '18 12'} opacity={lit > i ? 0.95 : 0.35} />)}
        </svg>
        <Pic src={M('hospital')} x={690} y={620} h={300} sc={soft(f, rc - 4, 110)} style={{filter: `brightness(${blink})`}} />
        {f >= got && <Pic src={M('generator')} x={500} y={780} h={100} sc={pop(f, got, 150, 12)} rot={osc(f, 8, 2)} />}
        <Burst f={f} at={got + 2} x={690} y={620} r={200} color={COL.yellow} n={14} />
        {rows.map(([en, ru, pics], i) => {
          const a = rs[i];
          if (f < a) return null;
          const p = pop(f, a, 170, 13);
          return (
            <div key={i} style={{position: 'absolute', left: 1080, top: 320 + i * 100, width: 540, height: 88, transform: `scale(${p})`, transformOrigin: '0% 50%', background: '#fff', border: `4px solid ${i === lit - 1 ? ringCol[Math.min(i, 3)] : NAVY}`, borderRadius: 20, boxShadow: '0 5px 0 rgba(33,41,63,0.12)', display: 'flex', alignItems: 'center'}}>
              <div style={{position: 'relative', width: 150, height: 84, flex: 'none'}}>{pics}</div>
              <div style={{whiteSpace: 'nowrap'}}><div style={tx(i === 2 ? 25 : 28)}>{en}</div><div style={tx(21, 500, GREY)}>{ru}</div></div>
            </div>
          );
        })}
        {f >= bye && Array.from({length: 46}).map((_, i) => {
          const t = f - bye - (i % 12) * 2;
          if (t < 0) return null;
          const x = 400 + rnd(i + 1) * 1150 + Math.sin(t * 0.1 + i) * 20, y = -20 + t * (5 + rnd(i + 7) * 4);
          return y > 1000 ? null : <div key={i} style={{position: 'absolute', left: x, top: y, width: 14, height: 22, borderRadius: 3, background: [COL.blue, COL.coral, COL.teal, COL.yellow, COL.purple, COL.green][i % 6], transform: `rotate(${t * 9 + i * 20}deg)`}} />;
        })}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'happy', [760, 520]], [C('b32.r1'), 'point', 'neutral', [1300, 360]], [C('b32.r3'), 'explain', 'neutral', [1300, 560]], [C('b32.r5'), 'point', 'happy', [1300, 760]], [C('s12.got'), 'think', 'happy', [1725, 700]], [C('b33.bye'), 'wave', 'happy', [960, 500]], [C('b33.bye', 40), 'cheer', 'happy', [960, 500]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [760, 520]], [C('b32.r2'), 'think', 'think', [1300, 440]], [C('b32.r4'), 'idle', 'happy', [1300, 660]], [C('s12.got'), 'thumb', 'proud', [760, 600]], [C('b33.bye'), 'hand', 'happy', [960, 500]]])),
};

export const LEC: LectureDef = {
  id: 'lm12', num: 12, title: 'System and Network Defense', titleRu: 'Защита систем и сетей', tl, dir: 'lm12', man: {},
  scenes: [hook, fence, bio, appdev, code, valid, integ, ports, proto, ssh, vlan, dmz, wifi, eap, mobile, nines, spof, raid, stp, sites, power, scada, iot, special, deceive, recap],
};
