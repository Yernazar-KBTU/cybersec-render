import React from 'react';
import tl from '../data/lm04_timeline.json';
import {LectureDef, SceneDef, B, S} from '../scenes/common';
import {Arrow, BigText, Bubble, Burst, Check, FONT, Label, NoSign, StampX, TermCard} from '../lib/ui';
import {C, COL, NAVY, clamp01, fadeIn, lerp, osc, pop, prog, rnd, soft} from '../lib/anim';
import {Bar, Box, Cam, Cap, Gauge, Ic, Line, List, Note, Packet, Paged, Paper, Phone, Pic, Steps, Stream, Win, Zone, shake, travel} from '../lib/kit';
import {Emo} from '../lib/Char';

/* Module 4. Attacking What We Do. Plan: work/lecturem04/script.md */
const M = (n: string) => `lm04/${n}`;
const M1 = (n: string) => `lm01/${n}`;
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
const tx = (size: number, weight = 800, color: string = NAVY): React.CSSProperties => ({fontSize: size, fontWeight: weight, color, lineHeight: 1.15});
const RED = COL.red;
/** term card shorthand */
const TC = (f: number, at: number, out: number | undefined, term: string, ru: string, def?: string, hl?: string) =>
  <TermCard f={f} at={at} out={out} term={term} def={def} ru={ru} small={!!def} hl={hl ? [[hl, at + 16]] : undefined} />;
/** small mono text */
const Mono: React.FC<{x: number; y: number; t: string; size?: number; col?: string; op?: number; sc?: number; bg?: string; rot?: number}> = ({x, y, t, size = 26, col = NAVY, op = 1, sc = 1, bg, rot = 0}) =>
  op <= 0 || sc <= 0.001 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`, opacity: op, whiteSpace: 'nowrap', fontFamily: 'Menlo, "DejaVu Sans Mono", monospace', fontWeight: 800, fontSize: size, color: col, ...(bg ? {background: bg, border: `3px solid ${NAVY}`, borderRadius: 10, padding: '3px 12px'} : {})}}>{t}</div>;
/** expanding broadcast rings */
const Rings: React.FC<{f: number; a: number; x: number; y: number; col?: string; n?: number; max?: number}> = ({f, a, x, y, col = COL.coral, n = 3, max = 520}) =>
  <>{Array.from({length: n}).map((_, i) => {
    const q = ((f - a - i * 9) % 40) / 40;
    if (f < a + i * 9) return null;
    return <svg key={i} style={{position: 'absolute', left: x, top: y, overflow: 'visible', opacity: 1 - q}} width={1} height={1}><circle r={30 + q * max} fill="none" stroke={col} strokeWidth={9 - q * 5} /></svg>;
  })}</>;
/** device with an IP plate underneath */
const Dev: React.FC<{n: string; x: number; y: number; s?: number; plate?: string; sc?: number; rot?: number; dy?: number}> = ({n, x, y, s = 140, plate, sc = 1, rot = 0, dy = 0}) =>
  sc <= 0.001 ? null : <>
    <Ic n={n} x={x} y={y + dy} s={s} sc={sc} rot={rot} />
    {plate && <div style={{position: 'absolute', left: x, top: y + s * 0.5 + 8, transform: `translate(-50%,0) scale(${sc})`, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 10, padding: '1px 12px', fontFamily: 'Menlo, monospace', fontWeight: 800, fontSize: 24, color: NAVY, whiteSpace: 'nowrap'}}>{plate}</div>}
  </>;
/** notebook table with rows [left, right, color?] */
const Tbl: React.FC<{x: number; y: number; w?: number; title?: string; rows: [string, string, string?, number?][]; f: number; sc?: number; size?: number}> = ({x, y, w = 330, title, rows, f, sc = 1, size = 22}) =>
  sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, transform: `scale(${sc})`, transformOrigin: '50% 0', background: '#FFFBE8', border: `4px solid ${NAVY}`, borderRadius: 12, fontFamily: 'Menlo, monospace', boxShadow: '0 5px 0 rgba(33,41,63,0.14)', overflow: 'hidden'}}>
      {title && <div style={{background: COL.yellow, borderBottom: `3px solid ${NAVY}`, padding: '2px 10px', fontFamily: FONT, fontWeight: 800, fontSize: 22, color: NAVY}}>{title}</div>}
      {rows.map(([a, b, c, at], i) => {
        const p = at === undefined ? 1 : pop(f, at, 190, 13);
        return p <= 0.01 ? null : <div key={i} style={{display: 'flex', justifyContent: 'space-between', gap: 8, padding: '2px 10px', fontWeight: 800, fontSize: size, color: c ?? NAVY, borderBottom: i < rows.length - 1 ? '2px solid #E3D9A8' : undefined, transform: `scaleY(${p})`, opacity: clamp01(p)}}><span>{a}</span><span>{b}</span></div>;
      })}
    </div>
  );
/** a house-like tiny building for streets */
const Hut: React.FC<{x: number; y: number; w?: number; col?: string; lair?: boolean; plate?: string; sc?: number}> = ({x, y, w = 150, col = '#fff', lair, plate, sc = 1}) =>
  <div style={{position: 'absolute', left: x - w / 2, top: y - w * 0.8, width: w, transform: `scale(${sc})`, transformOrigin: '50% 100%'}}>
    <svg width={w} height={w * 0.8} viewBox="0 0 100 80" style={{overflow: 'visible'}}>
      <path d="M6 36 L50 4 L94 36 Z" fill={lair ? RED : COL.coral} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
      <rect x={14} y={36} width={72} height={42} fill={lair ? '#FFD9D6' : col} stroke={NAVY} strokeWidth={4} />
      <rect x={42} y={50} width={16} height={28} fill={lair ? '#3B0F10' : COL.blue} stroke={NAVY} strokeWidth={3} />
      <rect x={20} y={44} width={14} height={14} fill={lair ? '#FF5A4D' : '#CFE8FF'} stroke={NAVY} strokeWidth={3} />
    </svg>
    {plate && <div style={{textAlign: 'center', fontFamily: 'Menlo, monospace', fontWeight: 800, fontSize: 22, color: NAVY, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 8, marginTop: 4}}>{plate}</div>}
  </div>;
/** wall and floor of a room */
const Room: React.FC<{x: number; y: number; w: number; h: number; col?: string; op?: number}> = ({x, y, w, h, col = '#FFF1F6', op = 1}) =>
  <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, background: col, border: `6px solid ${NAVY}`, borderRadius: 18, boxSizing: 'border-box', opacity: op, boxShadow: '0 8px 0 rgba(33,41,63,0.12)'}}>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 44, background: 'rgba(33,41,63,0.1)', borderTop: `4px solid ${NAVY}`}} />
  </div>;
const Eyes: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) =>
  <svg style={{position: 'absolute', left: x - 18 * s, top: y - 8 * s, overflow: 'visible'}} width={36 * s} height={16 * s}>{[8, 28].map((cx) => <g key={cx}><circle cx={cx * s} cy={8 * s} r={7 * s} fill="#fff" stroke={NAVY} strokeWidth={2.5} /><circle cx={cx * s + 1.5} cy={8 * s} r={3 * s} fill={NAVY} /></g>)}</svg>;
const Burstc = Burst;

/* ================= 1 hook ================= */
const hook: SceneDef = {
  id: 'hook', tint: ['#F1ECFF', '#FBE3EF'],
  Stage: ({f}) => {
    const wf = C('s01.wifi'), sf = C('s01.safe'), lp = C('b01.laptop'), go = C('b01.go');
    const bend = prog(f, lp + 6, 16);
    const [px, py] = travel(f, [[960, 340], [1280, 560, lp + 14], [700, 600, lp + 40]], 24);
    const [qx, qy] = travel(f, [[960, 340], [700, 600, wf + 2]], 26);
    const crack = prog(f, lp + 30, 18);
    return (
      <Cam f={f} k={[[lp + 8, {x: -70, s: 1.05}], [go - 6, {x: 0, s: 1}]]}>
        <Room x={700} y={600} w={440} h={400} col="#EDF4FF" />
        <Room x={1280} y={600} w={440} h={400} col="#FFE9EF" />
        <Cap x={700} y={400} en="Your room" ru="твоя комната" size={26} op={fadeIn(f, 0, 10)} />
        <Cap x={1280} y={400} en="Neighbour" ru="сосед" size={26} op={fadeIn(f, lp, 10)} />
        {/* router on corridor wall */}
        <Pic src={M1('router')} x={990} y={330} h={150} sc={pop(f, 2, 160, 12)} />
        <Ic n="laptop" x={700} y={640} s={200} sc={pop(f, 4, 160, 12)} />
        <Gauge f={f} x={560} y={600} v={f < wf ? 0.1 : 0.96} r={70} sc={pop(f, wf - 4, 170, 12)} />
        {/* direct line */}
        <Line f={f} x1={960} y1={360} x2={700} y2={600} col={COL.teal} w={9} op={f >= wf ? 1 - bend : 0} />
        {f >= wf && f < lp + 24 && <Packet x={qx} y={qy} s={1.3} />}
        <Note x={700} y={470} en="Fast Wi-Fi!" ru="вайфай летает" sc={pop(f, wf + 4, 170, 12)} op={1 - prog(f, lp, 8)} size={30} />
        {/* bent line */}
        <Line f={f} x1={990} y1={360} x2={1280} y2={560} col={RED} w={9} op={bend} />
        <Line f={f} x1={1280} y1={600} x2={700} y2={640} col={RED} w={9} op={bend} />
        <Pic src={M1('hacker')} x={1280} y={600} h={290} sc={pop(f, lp + 2, 150, 12)} />
        <Ic n="laptopRed" x={1230} y={700} s={150} sc={pop(f, lp + 4, 160, 12)} />
        {f >= lp + 12 && f < lp + 50 && <><Packet x={px} y={py} s={1.4} /><Eyes x={px} y={py - 4} s={1.3} /></>}
        {/* shield */}
        <Pic src={M1('shield')} x={800 + crack * 40} y={540 + crack * crack * 240} h={110} rot={crack * 30} sc={pop(f, sf, 170, 11)} op={1 - prog(f, lp + 44, 8)} />
        {crack > 0.05 && crack < 0.9 && <Mono x={730} y={470} t="CRACK" col={RED} size={28} op={1 - crack} />}
        {/* title chips */}
        {['ARP', 'DNS', 'DHCP', 'Web', 'Email'].map((t, i) => <Note key={t} x={560 + i * 200} y={880} en={t} sc={pop(f, go + 2 + i * 4, 180, 12)} size={30} bg={[COL.yellow, '#CFE8FF', '#D9F5D0', '#FFD9D6', '#EBDCFF'][i]} />)}
        <Cap x={960} y={940} en="Network services" ru="службы сети" size={26} op={fadeIn(f, go + 16, 8)} />
      </Cam>
    );
  },
  bot: (f) => B(act(f, [[0, 'idle', 'happy', [900, 560]], [C('b01.laptop'), 'point', 'worried', [1280, 600]], [C('b01.go'), 'wave', 'happy', [960, 500]]])),
  stu: (f) => S(act(f, [[0, 'thumb', 'happy', [700, 600]], [C('s01.safe'), 'thumb', 'proud', [700, 560]], [C('b01.laptop'), 'panic', 'surprised', [1280, 600]], [C('b01.go'), 'think', 'neutral', [960, 560]]])),
};

const Printer: React.FC<{x: number; y: number; plate: string; sc?: number}> = ({x, y, plate, sc = 1}) =>
  sc <= 0.001 ? null : <>
    <svg viewBox="0 0 100 100" width={140} height={140} style={{position: 'absolute', left: x - 70, top: y - 70, overflow: 'visible', transform: `scale(${sc})`}}>
      <rect x={28} y={10} width={44} height={30} rx={3} fill="#fff" stroke={NAVY} strokeWidth={4} /><line x1={36} y1={20} x2={64} y2={20} stroke="#B9C2D6" strokeWidth={3} /><line x1={36} y1={28} x2={58} y2={28} stroke="#B9C2D6" strokeWidth={3} />
      <rect x={10} y={36} width={80} height={36} rx={9} fill="#8FA4C8" stroke={NAVY} strokeWidth={5} /><circle cx={78} cy={48} r={4} fill={COL.green} stroke={NAVY} strokeWidth={2} />
      <rect x={24} y={62} width={52} height={28} rx={3} fill="#fff" stroke={NAVY} strokeWidth={4} />
    </svg>
    <div style={{position: 'absolute', left: x, top: y + 78, transform: `translate(-50%,0) scale(${sc})`, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 10, padding: '1px 12px', fontFamily: 'Menlo, monospace', fontWeight: 800, fontSize: 24, color: NAVY, whiteSpace: 'nowrap'}}>{plate}</div>
  </>;

/* ================= 2 arp ================= */
const arp: SceneDef = {
  id: 'arp', tint: ['#E6FAF2', '#D2F2E4'],
  Stage: ({f}) => {
    const rq = C('b02.req'), rp = C('b02.rep'), gs = C('s02.guess'), gr = C('b03.grat'), bt = C('b03.boot'), an = C('b03.any');
    const X = [500, 720, 940, 1160];
    const dev: [string, string, string][] = [['laptop', '.5', 'asker'], ['phone', '.6', ''], ['printer', '.7', ''], ['server', '.9', '']];
    const phase2 = f >= gr;
    const hand = soft(f, rp + 16, 140);
    const phoneX = lerp(1700, 1380, soft(f, gr - 6, 100));
    const hackerIn = prog(f, an, 14);
    return (
      <>
        {TC(f, rq, rp - 4, 'ARP request', 'крик всем: у кого этот IP?')}
        {TC(f, rp, gs - 4, 'ARP reply', 'отвечает только владелец')}
        {TC(f, gr, an - 4, 'Gratuitous ARP', 'ответ без вопроса')}
        {TC(f, an, undefined, 'Anyone can claim any IP/MAC', 'назваться может любой')}
        <Cam f={f} k={[[0, {s: 1.15}]]}>
        {dev.map(([n, ip], i) => {
          const sh = f >= rp && f < rp + 40 && i > 0 && i !== 2 ? Math.sin((f - rp) * 0.9) * 10 * (1 - (f - rp) / 40) : 0;
          return n === 'printer' ? <Printer key={i} x={X[i]} y={560 - (i === 2 ? hand * 26 : 0)} plate={'192.168.1' + ip} sc={pop(f, rq - 12 + i * 3, 160, 12)} /> : <Dev key={i} n={n} x={X[i] + sh} y={560 - (i === 2 ? hand * 26 : 0)} s={i === 3 ? 130 : 140} plate={'192.168.1' + ip} sc={pop(f, rq - 12 + i * 3, 160, 12)} />;
        })}
        {/* megaphone + rings */}
        <Pic src={M('megaphone')} x={620 - 10 + prog(f, rq, 10) * 0} y={470 - prog(f, rq, 12) * 40} h={170} rot={-12} sc={pop(f, rq, 170, 12)} op={phase2 ? 0 : 1} />
        {f >= rq + 8 && f < rp - 2 && <Rings f={f} a={rq + 8} x={640} y={440} n={3} max={640} />}
        <Bubble f={f} at={rq + 6} out={rp - 2} x={760} y={330} text="Who has 192.168.1.7?" size={34} tail="down-left" />
        <Note x={720} y={420} en="This isn't me" ru="не я" sc={pop(f, rp + 4, 170, 12)} op={1 - prog(f, gr - 8, 8)} size={22} />
        <Note x={1160} y={420} en="This isn't me" ru="не я" sc={pop(f, rp + 6, 170, 12)} op={1 - prog(f, gr - 8, 8)} size={22} />
        {f >= rp + 12 && <Line f={f} x1={900} y1={560} x2={580} y2={560} col={COL.green} w={8} op={(1 - prog(f, gr - 8, 8)) * fadeIn(f, rp + 12, 6)} />}
        <Note x={1060} y={800} en="192.168.1.7 is at MAC 7C:…" ru="я владелец, вот мой MAC" sc={pop(f, rp + 18, 170, 12)} op={1 - prog(f, gr - 8, 8)} size={26} />
        {/* ARP cache notebooks */}
        <Tbl f={f} x={720} y={705} w={290} title="ARP cache" size={21} sc={pop(f, rp + 20, 170, 12) * (1 - prog(f, gr - 6, 8))} rows={[['IP', 'MAC'], ['…7', '7C:…', COL.green, rp + 30]]} />
        {/* gratuitous: new phone */}
        <Dev n="phone" x={phoneX} y={560} s={150} plate="192.168.1.12" sc={phase2 ? 1 : 0} />
        {phase2 && <Pic src={M('megaphone')} x={phoneX - 70} y={470} h={150} rot={12} flip op={1 - hackerIn} />}
        {f >= gr + 10 && f < an && <Rings f={f} a={gr + 10} x={phoneX - 90} y={450} n={3} max={720} col={COL.blue} />}
        <Bubble f={f} at={gr + 6} out={an - 2} x={1340} y={340} text="I am 192.168.1.12!" size={32} tail="down-right" />
        {phase2 && [0, 1, 2, 3].map((i) => <Tbl key={i} f={f} x={X[i]} y={690} w={200} size={20} sc={pop(f, gr + 14 + i * 4, 170, 12)} rows={[['.12', 'AA:AA…', COL.blue, gr + 16 + i * 4]]} />)}
        <Ic n="update" x={1380} y={700} s={74} sc={pop(f, bt, 180, 12)} op={1 - hackerIn} />
        <Cap x={1380} y={750} en="sent at boot-up" ru="при включении" sc={pop(f, bt + 4, 180, 12)} op={1 - hackerIn} size={24} />
        {/* hacker grabs it */}
        <Pic src={M1('hacker')} x={1380} y={560} h={240} sc={hackerIn} />
        <Bubble f={f} at={an + 6} x={1330} y={330} text="I am 192.168.1.1!" size={32} tail="down-right" color={RED} />
        {f >= an && <svg style={{position: 'absolute', left: 1380, top: 560, overflow: 'visible', opacity: 0.45 + 0.2 * Math.sin(f * 0.4)}} width={1} height={1}><circle r={170} fill={RED} opacity={0.3} /></svg>}
        <Bubble f={f} at={gs + 4} out={gr - 2} x={1440} y={360} text="no question?" size={34} />
        </Cam>
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [620, 500]], [C('b02.rep'), 'point', 'neutral', [940, 560]], [C('s02.guess'), 'think', 'think', [1500, 500]], [C('b03.grat'), 'point', 'happy', [1380, 540]], [C('b03.any'), 'explain', 'worried', [1380, 560]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [800, 520]], [C('b02.rep'), 'think', 'think', [940, 560]], [C('s02.guess'), 'hand', 'surprised', [960, 500]], [C('b03.grat'), 'idle', 'neutral', [1380, 540]], [C('b03.any'), 'panic', 'surprised', [1380, 560]]])),
};

/* ================= 3 poison ================= */
const POLY: [number, number][] = [[600, 440], [960, 680], [1320, 440]];
const onPoly = (q: number): [number, number] => {
  const k = q < 0.5 ? 0 : 1, t = q < 0.5 ? q * 2 : (q - 0.5) * 2;
  return [lerp(POLY[k][0], POLY[k + 1][0], t), lerp(POLY[k][1], POLY[k + 1][1], t)];
};
const poison: SceneDef = {
  id: 'poison', tint: ['#FFE9EE', '#FAD3DE'],
  Stage: ({f}) => {
    const lie = C('b04.lie'), pc = C('b04.pc'), rt = C('b04.rt'), mid = C('b04.mid'), oh = C('s03.oh'), pas = C('b05.pas'), act2 = C('b05.act');
    const lay = prog(f, pas - 2, 14); // layout change
    const [e1x, e1y] = travel(f, [[960, 690], [640, 480, lie + 6]], 22);
    const [e2x, e2y] = travel(f, [[960, 690], [1280, 480, lie + 10]], 22);
    const hy = lerp(660, 420, lay);
    return (
      <>
        {TC(f, lie, pc - 4, 'ARP cache poisoning', 'отравление ARP-кэша')}
        {TC(f, pc, mid - 4, 'Default gateway = the exit from your LAN', 'шлюз — выход из локальной сети')}
        {TC(f, mid, pas - 4, 'Man-in-the-middle (MitM)', 'человек посередине')}
      <Cam f={f} k={[[mid, {s: 1.08, y: -20}], [pas - 4, {s: 1, y: 0}]]}>
        <div style={{opacity: 1 - lay}}>
          <Ic n="laptop" x={560} y={430} s={170} sc={pop(f, lie - 12, 160, 12)} />
          <Cap x={560} y={330} en="PC-A" ru="192.168.10.10" size={26} op={fadeIn(f, lie - 8, 8)} />
          <Pic src={M1('router')} x={1360} y={430} h={160} sc={pop(f, lie - 10, 160, 12)} />
          <Cap x={1360} y={330} en="R1 (gateway)" ru="192.168.10.1" size={26} op={fadeIn(f, lie - 8, 8)} />
          <Line f={f} x1={650} y1={430} x2={1270} y2={430} col={COL.teal} w={8} op={fadeIn(f, lie - 6, 8) * (1 - prog(f, mid, 16))} />
          <Tbl f={f} x={560} y={540} w={330} title="PC-A ARP cache" size={20} sc={pop(f, lie - 4, 160, 12)} rows={[['10.1', f >= pc + 12 ? 'EE:EE…' : 'A1:A1…', f >= pc + 12 ? RED : COL.green]]} />
          {f >= pc && f < pc + 12 && <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}><line x1={640} y1={581} x2={640 + 110 * prog(f, pc, 8)} y2={581} stroke={RED} strokeWidth={6} /></svg>}
          <Tbl f={f} x={1360} y={540} w={330} title="R1 ARP cache" size={20} sc={pop(f, lie - 4, 160, 12)} rows={[['10.10', f >= rt + 12 ? 'EE:EE…' : 'AA:AA…', f >= rt + 12 ? RED : COL.green]]} />
          {f >= rt && f < rt + 12 && <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}><line x1={1440} y1={581} x2={1440 + 110 * prog(f, rt, 8)} y2={581} stroke={RED} strokeWidth={6} /></svg>}
          <Note x={560} y={650} en="Gateway = hacker" ru="шлюз — это хакер" sc={pop(f, pc + 14, 170, 12)} size={26} bg="#FFD9D6" />
          <Note x={1360} y={650} en="PC-A = hacker" ru="ноутбук — это хакер" sc={pop(f, rt + 14, 170, 12)} size={26} bg="#FFD9D6" />
          {/* bent traffic */}
          {f >= mid + 6 && [0, 1, 2].map((i) => { const q = ((f - mid - i * 18) % 54) / 54; return f - mid - i * 18 < 6 ? null : <Packet key={i} x={onPoly(q)[0]} y={onPoly(q)[1] + 10} s={1.2} />; })}
          {f >= mid && POLY.slice(0, 2).map((p, i) => <Line key={i} f={f} x1={p[0]} y1={p[1] + 30} x2={POLY[i + 1][0]} y2={POLY[i + 1][1] + 30} col={RED} w={7} op={fadeIn(f, mid, 10)} />)}
        </div>
        {f >= lie + 4 && f < mid && <>
          <Pic src={M('envelope')} x={e1x} y={e1y} h={80} sc={f < lie + 28 ? 1 : 0} style={{filter: 'hue-rotate(-40deg) saturate(2)'}} />
          <Pic src={M('envelope')} x={e2x} y={e2y} h={80} sc={f < lie + 32 ? 1 : 0} style={{filter: 'hue-rotate(-40deg) saturate(2)'}} />
        </>}
        <Note x={960} y={845} en="Gratuitous ARP Reply" ru="ложные ответы" sc={pop(f, lie + 2, 170, 12)} op={(1 - prog(f, pc, 8)) * (1 - lay)} size={26} bg="#FFD9D6" />
        <Pic src={M1('hacker')} x={960} y={hy} h={lerp(240, 230, lay)} sc={pop(f, lie - 8, 150, 12)} />
        <Cap x={960} y={hy + 130} en="neighbour" ru="сосед" size={24} op={fadeIn(f, oh, 6) * (1 - lay)} />
        {/* passive / active */}
        <Box x={700} y={690} w={440} h={250} sc={pop(f, pas, 170, 12)} bg="#EAF7FF" r={20} style={{justifyContent: 'flex-start', padding: '12px 10px'}}>
          <div style={tx(30)}>Passive</div><div style={tx(24, 500, GREY)}>steals confidential data</div><div style={tx(21, 500, GREY)}>тихо читает</div>
        </Box>
        {f >= pas && <><Ic n="mail" x={640} y={780} s={80} sc={pop(f, pas + 6, 170, 12)} /><Pic src={M1('magnifier')} x={730 + osc(f, 1.4, 14)} y={775} h={100} sc={pop(f, pas + 10, 170, 12)} /></>}
        <Box x={1220} y={690} w={440} h={250} sc={pop(f, act2, 170, 12)} bg="#FFEDEA" r={20} style={{justifyContent: 'flex-start', padding: '12px 10px'}}>
          <div style={tx(30)}>Active</div><div style={tx(23, 500, GREY)}>modifies data or injects malicious data</div><div style={tx(21, 500, GREY)}>меняет или подмешивает</div>
        </Box>
        {f >= act2 && <>
          <Paper x={1130} y={790} en={f < act2 + 24 ? 'Pay $10' : 'Pay $1000'} sc={pop(f, act2 + 6, 170, 12)} />
          <Pic src={M1('virus')} x={1340 + Math.max(0, 1 - prog(f, act2 + 30, 14)) * -60} y={785} h={70} sc={pop(f, act2 + 30, 170, 12)} />
        </>}
        <Note x={960} y={868} en="dsniff · Cain & Abel · ettercap · Yersinia" ru="инструменты" sc={pop(f, act2 + 24, 170, 12)} size={24} />
        <Bubble f={f} at={oh + 4} out={mid + 80} x={1480} y={340} text="neighbour!" size={38} />
      </Cam></>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [960, 600]], [C('b04.pc'), 'point', 'neutral', [560, 450]], [C('b04.rt'), 'point', 'neutral', [1360, 450]], [C('b04.mid'), 'point', 'worried', [960, 680]], [C('b05.pas'), 'explain', 'neutral', [700, 700]], [C('b05.act'), 'point', 'neutral', [1220, 700]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [960, 560]], [C('b04.mid'), 'idle', 'surprised', [960, 640]], [C('s03.oh'), 'hand', 'surprised', [960, 680]], [C('b05.pas'), 'idle', 'neutral', [700, 700]], [C('b05.act', 30), 'think', 'think', [1220, 700]], [C('b05.act', 80), 'shrug', 'neutral', [1220, 700]]])),
};

/* ================= desk (help desk / pizza shop) ================= */
const Desk: React.FC<{x: number; y: number; w?: number; col?: string; sc?: number; clerk?: boolean; rot?: number; label?: string}> = ({x, y, w = 360, col = COL.blue, sc = 1, clerk = true, rot = 0, label}) =>
  sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: x - w / 2, top: y - w * 0.5, width: w, height: w * 0.5, transform: `scale(${sc}) rotate(${rot}deg)`, transformOrigin: '50% 100%'}}>
      {clerk && <Pic src={P('l07_7')} x={w / 2} y={w * 0.2} h={w * 0.46} />}
      <div style={{position: 'absolute', left: 0, right: 0, top: w * 0.26, height: w * 0.24, background: col, border: `5px solid ${NAVY}`, borderRadius: 14, boxShadow: '0 6px 0 rgba(33,41,63,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: Math.max(22, w * 0.07), color: '#fff', whiteSpace: 'nowrap'}}>{label}</div>
    </div>
  );
const Person: React.FC<{x: number; y: number; s?: number; col?: string; sc?: number; flip?: boolean}> = ({x, y, s = 90, col = COL.blue, sc = 1, flip}) =>
  sc <= 0.001 ? null : <svg viewBox="0 0 100 100" width={s} height={s} style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', transform: `scale(${flip ? -sc : sc}, ${sc})`}}><circle cx={50} cy={26} r={18} fill="#FFD9B0" stroke={NAVY} strokeWidth={5} /><path d="M18 92 Q18 52 50 52 Q82 52 82 92 Z" fill={col} stroke={NAVY} strokeWidth={5} strokeLinejoin="round" /></svg>;

/* ================= 4 dns ================= */
const dns: SceneDef = {
  id: 'dns', tint: ['#E6F3FF', '#D3E7FA'],
  Stage: ({f}) => {
    const bk = C('b06.book'), op = C('b06.open'), q = C('s04.q'), ye = C('b07.yes'), po = C('b07.poison'), fk = C('b07.fake');
    const shrink = soft(f, op, 100);
    const flags = [COL.coral, COL.green, COL.purple, COL.yellow, COL.teal];
    const [fx, fy] = travel(f, [[1280, 760], [640, 700, fk + 6]], 40);
    return (
      <>
        {TC(f, bk, op - 4, 'Resource records (RR)', 'записи ответов DNS: тип каждого ответа')}
        {TC(f, op, po - 4, 'Open resolver', 'отвечает любому, даже чужому', 'Answers queries from anyone, outside its own domain.')}
        {TC(f, po, undefined, 'DNS cache poisoning', 'resolver кормят ложными записями', 'A falsified record is fed to the resolver; can also send it to a malicious name server.')}
        <Cam f={f} k={[[0, {s: 1.15}]]}>
        <Pic src={P('l02_9')} x={lerp(760, 560, shrink)} y={lerp(560, 600, shrink)} h={lerp(400, 230, shrink)} sc={pop(f, bk - 10, 160, 12)} op={1 - prog(f, po, 10)} />
        {f >= bk + 12 && f < po && <Note x={lerp(780, 560, shrink)} y={lerp(520, 780, shrink)} en="www.cisco.com → IPv4 / IPv6" ru="имя → адрес" size={24} sc={pop(f, bk + 12, 170, 12)} />}
        {['A', 'AAAA', 'MX', 'TXT'].map((t, i) => <Note key={t} x={lerp(640, 440, shrink) + i * lerp(110, 60, shrink)} y={lerp(790, 790, shrink)} en={t} sc={pop(f, bk + 30 + i * 5, 190, 12)} op={1 - prog(f, op, 8)} size={26} bg={[COL.yellow, '#CFE8FF', '#D9F5D0', '#FFD9D6'][i]} />)}
        {/* desk */}
        <Desk x={1020} y={640} w={380} sc={pop(f, op + 4, 150, 12)} label="Open resolver" />
        <Note x={1020} y={360} en="8.8.8.8 (Google DNS)" ru="отвечает всем" size={26} sc={pop(f, op + 10, 170, 12)} />
        {/* queue */}
        {f >= op + 10 && Array.from({length: 5}).map((_, i) => {
          const walk = ((f - op - i * 14) % 90) / 90;
          const x = lerp(1560, 1230, Math.min(1, walk * 1.4)), y = 740 - Math.sin(Math.min(1, walk * 1.4) * Math.PI) * 6;
          return f - op - i * 14 < 0 ? null : <Person key={i} x={x} y={y} s={78} col={flags[i % 5]} sc={1 - prog(f, po, 10) * 0.0} flip />;
        })}
        {f >= op + 24 && <Note x={1400} y={820} en="people from all over the world" ru="кто угодно" size={22} sc={pop(f, op + 24, 170, 12)} op={1 - prog(f, ye, 8)} />}
        {/* hacker joins */}
        <Pic src={M1('hacker')} x={lerp(1620, 1330, soft(f, ye - 6, 100))} y={730} h={130} sc={f >= q + 6 ? 1 : 0} op={1} />
        <Ic n="siren" x={1330} y={640} s={64} sc={pop(f, ye + 6, 190, 12)} rot={osc(f, 0.4, 14)} />
        {/* forged page */}
        {f >= po && <>
          <Paper x={lerp(1330, 1400, soft(f, po + 6, 100))} y={lerp(700, 560, soft(f, po + 6, 100))} en="www.bank.com → 6.6.6.6" ru="ложная запись" rot={-6} sc={pop(f, po, 170, 12)} op={1 - prog(f, po + 28, 8)} />
          <Box x={1400} y={450} w={330} h={110} sc={pop(f, po + 18, 170, 12)} bg="#FFF6D9" r={14}><div style={tx(26)}>Resolver cache</div><div style={{...tx(22, 800, RED), fontFamily: 'Menlo, monospace'}}>{f >= po + 30 ? 'bank.com → 6.6.6.6' : '…'}</div></Box>
        </>}
        {f >= fk && <>
          <Pic src={M1('facade')} x={560} y={620} h={250} sc={pop(f, fk, 170, 12)} />
          <Person x={fx} y={fy} s={86} col={COL.blue} flip />
          <Note x={560} y={780} en="bank.com (fake)" ru="фальшивый сайт" sc={pop(f, fk + 14, 170, 12)} size={26} bg="#FFD9D6" />
          <StampX f={f} at={fk + 40} x={560} y={560} size={170} />
        </>}
        <Bubble f={f} at={q + 4} out={ye + 10} x={1500} y={430} text="even the hacker?" size={34} />
        </Cam>
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [760, 560]], [C('b06.open'), 'point', 'neutral', [1020, 600]], [C('s04.q'), 'think', 'neutral', [1500, 500]], [C('b07.yes'), 'point', 'worried', [1330, 700]], [C('b07.poison'), 'explain', 'neutral', [1020, 450]], [C('b07.fake'), 'point', 'worried', [560, 620]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [760, 560]], [C('s04.q'), 'think', 'think', [1330, 700]], [C('b07.yes'), 'hand', 'surprised', [1330, 700]], [C('b07.fake'), 'panic', 'surprised', [560, 620]]])),
};

/* ================= 5 amp ================= */
const amp: SceneDef = {
  id: 'amp', tint: ['#FFEEDF', '#FBDDC2'],
  Stage: ({f}) => {
    const pz = C('b08.pizza'), am = C('b08.amp'), bg = C('b08.big'), rs = C('b08.res');
    const grow = soft(f, bg, 70);
    const DY = [380, 560, 740];
    const [nx, ny] = travel(f, [[580, 650], [790, 560, am + 14]], 24);
    return (
      <>
        {TC(f, pz, am - 4, 'Callback: module 3', 'помнишь сто пицц на чужой адрес?')}
        {TC(f, am, rs - 4, 'DNS amplification and reflection', 'усиление и отражение')}
        {TC(f, rs, undefined, 'DNS resource utilization', 'душат сам resolver', 'DoS on the resolver itself; may need a reboot or service restart.')}
      <Cam f={f} k={[[rs - 6, {x: 180}]]} d={30}>
        <Pic src={M1('hacker')} x={500} y={620} h={230} sc={pop(f, pz - 10, 150, 12)} />
        <Ic n="phone" x={610} y={680} s={90} sc={pop(f, pz, 170, 12)} />
        <Paper x={nx + 10} y={ny - 70} en="tiny query" ru="маленький вопрос" sc={f >= pz + 4 ? 1 : 0} op={f >= am + 14 + 18 ? 0 : 1} />
        <Note x={560} y={460} en="From: victim's IP" ru="от имени жертвы" sc={pop(f, am + 2, 170, 12)} bg="#FFD9D6" size={24} />
        {DY.map((y, i) => <Desk key={i} x={800} y={y + 50} w={250} sc={pop(f, am + 8 + i * 4, 150, 12)} label={i === 0 ? 'Open resolver' : 'resolver'} col={COL.coral} />)}
        {/* pizza stacks */}
        {DY.map((y, i) => f >= bg + i * 4 && f < rs && <Pic key={i} src={M('pizza')} x={lerp(980, 1170, soft(f, bg + 16 + i * 4, 80))} y={y} h={lerp(90, 300, grow) * (i === 0 ? 1 : 0.6)} />)}
        {f >= bg && f < rs && <Cap x={1030} y={820} en="Small query → big answer" ru="маленький вопрос — большой ответ" size={26} sc={pop(f, bg + 10, 170, 12)} />}
        <Pic src={P('l14_1')} x={1370} y={560} h={300} op={1 - prog(f, rs - 6, 8)} rot={bg + 40 < f ? Math.min(14, (f - bg - 40) * 1.2) : 0} sc={pop(f, am, 150, 12)} style={{filter: f >= bg + 40 ? 'hue-rotate(-30deg) saturate(2)' : undefined}} />
        <Cap x={1370} y={730} en="Victim" ru="жертва" size={26} op={fadeIn(f, am + 6, 8) * (1 - prog(f, rs - 6, 8))} />
        <Note x={1160} y={330} en="Hides the true source" ru="настоящий источник скрыт" sc={pop(f, bg + 30, 170, 12)} op={1 - prog(f, rs - 6, 8)} size={24} />
        {/* resource utilization */}
        {f >= rs - 8 && Array.from({length: 18}).map((_, i) => {
          const t = f - rs - i * 3;
          if (t < 0) return null;
          const x = 800 + (rnd(i + 3) - 0.5) * 220, y = 400 + (1 - Math.min(1, t / 26)) * -200 + (rnd(i + 9)) * 230;
          return <Paper key={i} x={x} y={y} en="?" sc={0.7} rot={(rnd(i) - 0.5) * 40} />;
        })}
        <Gauge f={f} x={1080} y={600} v={f >= rs ? 0.98 : 0.1} r={80} sc={pop(f, rs, 170, 12)} />
        <Box x={1080} y={720} w={190} h={64} sc={pop(f, rs + 20, 190, 12)} bg={osc(f, 0.5, 1) > 0 ? COL.red : '#FFD9D6'} r={14}><div style={tx(28, 800, '#fff')}>Restart</div></Box>
        <Note x={800} y={830} en="may need reboot or service restart" ru="перезапуск службы" sc={pop(f, rs + 26, 170, 12)} size={24} />
      </Cam></>
    );
  },
  bot: (f) => B(act(f, [[0, 'wave', 'happy', [500, 600]], [C('b08.amp'), 'explain', 'neutral', [800, 560]], [C('b08.big'), 'point', 'worried', [1150, 560]], [C('b08.res'), 'point', 'neutral', [1000, 560]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'happy', [500, 600]], [C('b08.amp'), 'idle', 'neutral', [800, 560]], [C('b08.big'), 'panic', 'surprised', [1370, 560]], [C('b08.res'), 'think', 'worried', [1000, 560]]])),
};

/* ================= 6 flux ================= */
const NAMES = ['qx7f-k2.com', 'zzap9.net', 'b3m1ro.org', 'p0ixw.biz', 'k9d-aa7.info', 'hh2lq.ru'];
const flux: SceneDef = {
  id: 'flux', tint: ['#ECEFF6', '#D9DEEA'],
  Stage: ({f}) => {
    const fa = C('b09.fast'), db = C('b09.double'), dg = C('b09.dga');
    const hx = [470, 710, 950, 1190, 1430];
    const lair = Math.floor(Math.max(0, f - fa - 14) / 17) % 5;
    const street = 1 - prog(f, dg - 4, 12);
    const kx = f >= db ? (Math.floor((f - db) / 30) % 2 ? 1330 : 600) : 960;
    const pick = f >= dg + 70;
    const nm = pick ? NAMES[2] : NAMES[Math.floor((f - dg) / 3) % NAMES.length];
    const [vx, vy] = travel(f, [[760, 640], [1250, 560, dg + 74]], 26, 40);
    return (
      <>
        {TC(f, fa, db - 4, 'Fast flux', 'IP меняется каждые несколько минут', 'The IP address of the malicious server changes every few minutes.')}
        {TC(f, db, dg - 4, 'Double IP flux', 'меняет ещё и name server')}
        {TC(f, dg, undefined, 'Domain generation algorithms (DGA)', 'случайные имена для связи с C&C')}
        <Cam f={f} k={[[0, {s: 1.15}]]}>
        <div style={{opacity: street}}>
          <svg style={{position: 'absolute', left: 380, top: 720, overflow: 'visible'}} width={1200} height={10}><rect x={0} y={0} width={1200} height={16} rx={8} fill="#B9C2D6" stroke={NAVY} strokeWidth={4} /></svg>
          {hx.map((x, i) => <Hut key={i} x={x} y={712} w={170} lair={i === lair && f >= fa + 10} plate={`10.0.0.${i + 11}`} sc={pop(f, fa - 8 + i * 3, 160, 12)} />)}
          {f >= fa + 10 && <Pic src={M1('hacker')} x={hx[lair]} y={600} h={110} sc={1} style={{}} />}
          <Pic src={P('l13_1')} x={1380} y={420} h={150} rot={f * 14} sc={pop(f, fa, 170, 12)} />
          <Note x={1380} y={540} en="every few minutes" ru="каждые несколько минут" size={22} sc={pop(f, fa + 8, 170, 12)} />
          <Note x={800} y={820} en="botnets use it · hides phishing & malware sites" ru="ботнеты, фишинг, вредные сайты" size={22} sc={pop(f, fa + 40, 170, 12)} />
          {f >= db && <>
            <div style={{position: 'absolute', left: kx - 110, top: 330, width: 220, transition: 'none'}}>
              <Box x={110} y={60} w={220} h={100} bg="#FFF6D9" r={14}><div style={tx(24)}>Name server</div><div style={tx(20, 500, GREY)}>authoritative</div></Box>
              <Ic n="server" x={110} y={-10} s={64} />
            </div>
            <Note x={960} y={250} en="authoritative name server = main DNS server for the name" ru="главный DNS-сервер имени" size={22} sc={pop(f, db + 16, 170, 12)} op={1 - prog(f, dg - 6, 8)} />
            {Math.abs(kx - 960) > 1 && <Line f={f} x1={kx} y1={440} x2={hx[lair]} y2={600} col={RED} w={5} op={0.7} />}
          </>}
        </div>
        {f >= dg && <>
          <Box x={640} y={560} w={360} h={300} sc={pop(f, dg, 160, 12)} bg="#EFE9FF" r={22}>
            <div style={tx(24, 800, GREY)}>name generator</div>
            {[-1, 0, 1].map((o) => <div key={o} style={{...tx(o === 0 ? 34 : 24, 800, o === 0 ? (pick ? RED : NAVY) : '#9AA3B8'), fontFamily: 'Menlo, monospace', margin: '5px 0', background: o === 0 ? '#fff' : undefined, border: o === 0 ? `3px solid ${NAVY}` : undefined, padding: '2px 12px', borderRadius: 10}}>{o === 0 ? nm : NAMES[(NAMES.indexOf(nm) + o + 12) % NAMES.length]}</div>)}
          </Box>
          <Pic src={M1('virus')} x={vx} y={vy} h={90} sc={pop(f, dg + 40, 170, 12)} />
          <Pic src={P('l13_3')} x={1300} y={560} h={240} sc={pop(f, dg + 6, 150, 12)} />
          <Note x={1300} y={720} en="C&C server" ru="командный сервер" size={24} sc={pop(f, dg + 10, 170, 12)} />
          {pick && <Mono x={1030} y={420} t={'→ ' + nm} size={26} col={RED} bg="#fff" sc={pop(f, dg + 74, 170, 12)} />}
          <Note x={960} y={830} en="new names all the time — hard to block" ru="имён много, не заблокируешь" size={22} sc={pop(f, dg + 40, 170, 12)} />
        </>}
        </Cam>
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [800, 600]], [C('b09.double'), 'explain', 'neutral', [960, 400]], [C('b09.dga'), 'explain', 'neutral', [640, 560]], [C('b09.dga', 80), 'point', 'neutral', [1300, 560]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [800, 600]], [C('b09.fast', 30), 'think', 'think', [900, 650]], [C('b09.dga'), 'idle', 'surprised', [640, 560]]])),
};

/* ================= 7 shadow ================= */
const shadow: SceneDef = {
  id: 'shadow', tint: ['#FBF1DC', '#F4E2BB'],
  Stage: ({f}) => {
    const st = C('b10.steal'), sb = C('b10.sub'), nw = C('b10.new'), mx = C('s05.mix'), ys = C('b11.yes');
    const ROOMS: [string, number][] = [['x1.example.com', 330], ['pay.example.com', 430], ['a7.example.com', 530], ['m3.example.com', 630], ['z9.example.com', 730]];
    const dim = prog(f, mx - 2, 10);
    const [kx, ky] = travel(f, [[760, 560], [1040, 500, st + 18]], 28, 40);
    return (
      <>
        {TC(f, st, sb - 4, 'Domain shadowing', 'логин от домена украли → тайные поддомены')}
        {TC(f, sb, nw - 4, 'Subdomains point to malicious servers', 'хозяин не замечает')}
        {TC(f, nw, mx - 4, 'Defence', 'защита')}
      <Cam f={f} k={[[sb, {s: 1.1, x: -60}], [nw + 40, {s: 1, x: 0}]]} ox={800} oy={520}>
        <div style={{opacity: 1 - dim * 0.95}}>
          <Pic src={M('house')} x={640} y={500} h={330} sc={pop(f, st - 10, 150, 12)} />
          <Note x={640} y={330} en="example.com" ru="дом владельца" size={26} sc={pop(f, st - 4, 170, 12)} />
          <Person x={820} y={580} s={100} col={COL.teal} sc={pop(f, st - 6, 160, 12)} />
          <Cap x={820} y={640} en="owner" ru="владелец" size={22} op={fadeIn(f, st, 8)} />
          <Pic src={M1('hacker')} x={900} y={560} h={150} sc={pop(f, st + 4, 150, 12)} />
          {f >= st + 12 && f < st + 50 && <><Ic n="key" x={kx} y={ky} s={70} /></>}
          <Note x={1100} y={430} en="registrar login" ru="логин у регистратора" size={24} sc={pop(f, st + 20, 170, 12)} bg="#FFF6D9" op={1 - prog(f, sb, 8)} />
          {/* secret rooms */}
          {ROOMS.map(([pl, y], i) => {
            const a = i < 3 ? sb + 6 + i * 10 : nw + 10;
            const a2 = i === 3 ? nw + 6 : a;
            const p = pop(f, i === 3 ? nw + 6 : i === 4 ? nw + 12 : a, 170, 12);
            const dead = i === 0 && f >= nw;
            return <React.Fragment key={i}>
              {f >= a2 && <Line f={f} x1={1130} y1={y} x2={1410} y2={560} col={RED} w={6} op={dead ? 0.15 : 0.85} />}
              <Box x={1010} y={y} w={240} h={78} sc={p} bg={dead ? '#E3E3E3' : '#2B2B3A'} r={12} bw={4}><div style={{...tx(22, 800, dead ? GREY : '#FFD9D6'), fontFamily: 'Menlo, monospace'}}>{pl}</div></Box>
              {dead && <StampX f={f} at={nw + 2} x={1010} y={y} size={90} />}
            </React.Fragment>;
          })}
          <Pic src={P('l13_3')} x={1450} y={560} h={220} sc={pop(f, sb + 4, 150, 12)} />
          <Cap x={1450} y={690} en="hacker's server" ru="сервер хакера" size={22} op={fadeIn(f, sb + 8, 8)} />
          <Cap x={640} y={700} en="Owner keeps smiling" ru="хозяин ничего не видит" size={22} op={fadeIn(f, sb + 36, 8)} />
          {f >= nw + 20 && <List f={f} a={nw + 20} x={640} y={800} w={440} size={22} gapF={14} rows={[['Strong passwords + 2FA'], ['Check unauthorized subdomains'], ['Web proxy · Cisco Umbrella']]} />}
        </div>
        {f >= mx && <Box x={960} y={540} w={940} h={330} sc={pop(f, mx + 2, 160, 12)} bg="#FFFDF4" r={24}>
          <div style={{display: 'flex', width: '100%', height: '100%'}}>
            <div style={{flex: 1, borderRight: `4px dashed ${NAVY}55`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
              <div style={{position: 'relative', width: 300, height: 120}}>{[0, 1, 2].map((i) => <Hut key={i} x={50 + i * 100} y={110} w={90} lair={Math.floor(f / 14) % 3 === i} />)}</div>
              <div style={tx(32)}>Flux</div><div style={tx(24, 500, GREY)}>changes addresses</div>
            </div>
            <div style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
              <div style={{position: 'relative', width: 300, height: 120}}><Pic src={M('house')} x={90} y={60} h={110} />{[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 170 + (i % 2) * 60, top: 20 + i * 30, width: 56, height: 24, background: '#2B2B3A', border: `3px solid ${NAVY}`, borderRadius: 6, transform: `scale(${pop(f, mx + 12 + i * 8, 190, 12)})`}} />)}</div>
              <div style={tx(32)}>Shadowing</div><div style={tx(24, 500, GREY)}>new subdomains</div>
            </div>
          </div>
        </Box>}
        {f >= ys && <Check f={f} at={ys} x={1390} y={330} size={120} />}
        {f >= ys + 6 && ['Fast flux', 'Double IP flux', 'Domain shadowing'].map((t, i) => <Note key={t} x={620 + i * 340} y={800} en={t} sc={pop(f, ys + 6 + i * 6, 180, 12)} size={28} bg={[COL.yellow, '#CFE8FF', '#FFD9D6'][i]} />)}
      </Cam></>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [640, 520]], [C('b10.sub'), 'point', 'worried', [1010, 520]], [C('b10.new'), 'explain', 'neutral', [640, 790]], [C('s05.mix'), 'think', 'think', [1500, 500]], [C('b11.yes'), 'cheer', 'happy', [960, 540]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [640, 520]], [C('b10.sub'), 'idle', 'surprised', [1010, 520]], [C('s05.mix'), 'think', 'think', [960, 540]], [C('b11.yes'), 'thumb', 'happy', [960, 540]]])),
};

/* ================= 8 tunnel ================= */
const tunnel: SceneDef = {
  id: 'tunnel', tint: ['#E0F6F4', '#C9ECE8'],
  Stage: ({f}) => {
    const tn = C('b12.tun'), ct = C('b12.cut'), bk = C('b12.back'), fl = C('b12.filter');
    const ov = (1 - prog(f, ct - 2, 10) * 0.88) + prog(f, bk - 2, 10) * 0.88 * (f >= bk ? 1 : 0);
    const big = soft(f, ct, 90) * (1 - prog(f, bk - 2, 10));
    const cut = prog(f, ct + 28, 20);
    return (
      <>
        {TC(f, tn, ct - 4, 'DNS tunneling', 'чужие данные внутри DNS-запросов', 'Non-DNS traffic is hidden inside DNS queries and replies.')}
        {TC(f, ct, bk - 4, 'Data cut into pieces', 'куски данных в имени поддомена')}
        {TC(f, bk, fl - 4, 'Replies carry commands', 'ответы несут команды боту')}
        {TC(f, fl, undefined, 'DNS filter', 'фильтр DNS: подозрительны длинные запросы')}
        <Cam f={f} k={[[0, {s: 1.12}]]}>
        <div style={{opacity: Math.min(1, ov)}}>
          <Ic n="laptopRed" x={440} y={560} s={190} sc={pop(f, tn - 8, 160, 12)} />
          <Pic src={M1('virus')} x={500} y={500} h={70} sc={pop(f, tn + 2, 170, 12)} />
          <Box x={680} y={580} w={140} h={150} sc={pop(f, tn, 160, 12)} bg="#E6FBE6" r={14}><div style={tx(24)}>firewall</div><div style={tx(24, 800, COL.green)}>DNS = OK</div></Box>
          <Ic n="antenna" x={1090} y={540} s={130} sc={pop(f, tn + 6, 160, 12)} />
          <Cap x={1090} y={620} en="ISP DNS" ru="DNS провайдера" size={22} op={fadeIn(f, tn + 8, 8)} />
          <Pic src={P('l13_3')} x={1400} y={540} h={230} sc={pop(f, tn + 4, 150, 12)} />
          <Cap x={1400} y={660} en="attacker's name server" ru="сервер хакера" size={22} op={fadeIn(f, tn + 8, 8)} />
          {/* envelopes out */}
          {[0, 1, 2, 3, 4].map((i) => {
            const t = (f - tn - 8 - i * 20);
            if (t < 0) return null;
            const q = (t % 100) / 100;
            const bad = f >= fl + 24 && i === 2 && q > 0.2;
            const x = bad ? lerp(440, 800, 0.2 / 1) + 80 : lerp(470, 1360, Math.min(1, q * 1.15));
            return <Pic key={i} src={M('envelope')} x={f >= fl + 24 && i === 2 ? 800 : x} y={500 + Math.sin(i) * 18} h={f >= fl + 24 && i === 2 ? 110 : 70} op={f >= bk && f < fl ? 0.3 : 1} style={f >= fl + 24 && i === 2 ? {filter: 'hue-rotate(-50deg) saturate(3)'} : undefined} />;
          })}
          {f >= bk && Array.from({length: 4}).map((_, i) => {
            const t = f - bk - i * 22;
            if (t < 0) return null;
            const q = (t % 90) / 90;
            return <Paper key={i} x={lerp(1360, 520, q)} y={640 + Math.sin(i) * 14} en="TXT: run cmd…" sc={0.62} op={Math.min(1, q * 8, (1 - q) * 8)} />;
          })}
          {f >= bk + 20 && <Ic n="gear" x={470} y={680} s={80} rot={f * 6} />}
          {f >= bk + 12 && <Note x={960} y={330} en="Replies carry commands → malware runs them" ru="ответы — это команды" size={24} sc={pop(f, bk + 12, 170, 12)} op={1 - prog(f, fl - 6, 8)} />}
          {f >= bk + 36 && f < fl + 24 && <Note x={960} y={800} en="TXT · MX · SRV · NULL · A · CNAME" ru="типы записей" size={24} sc={pop(f, bk + 36, 170, 12)} />}
          {/* filter gate */}
          {f >= fl && <>
            <svg style={{position: 'absolute', left: 880, top: 380, overflow: 'visible', transform: `scale(${pop(f, fl, 150, 12)})`, transformOrigin: '50% 100%'}} width={150} height={260}><path d="M10 260 V90 Q75 -20 140 90 V260" fill="none" stroke={NAVY} strokeWidth={14} strokeLinecap="round" /><path d="M10 260 V90 Q75 -20 140 90 V260" fill="none" stroke={COL.green} strokeWidth={6} strokeLinecap="round" /><rect x={20} y={110 + 50 * Math.sin(f * 0.2) } width={110} height={7} fill={COL.green} opacity={0.8} /></svg>
            <Note x={960} y={330} en="Cisco Umbrella blocks much tunneling" ru="блокирует часть туннелей" size={24} sc={pop(f, fl + 18, 170, 12)} />
            <Note x={960} y={800} en="Dynamic DNS domains = highly suspect" ru="домены dynamic DNS — под подозрением" size={24} sc={pop(f, fl + 30, 170, 12)} />
            <Mono x={800} y={430} t="a8f3k2b9…….example" size={22} col={RED} bg="#fff" sc={pop(f, fl + 24, 170, 12)} />
          </>}
        </div>
        {/* zoom: the envelope */}
        {f >= ct && f < bk + 4 && <div style={{opacity: big}}>
          <Pic src={M('envelope')} x={760} y={540} h={330} sc={0.6 + 0.4 * big} />
          <Paper x={lerp(700, 560, cut)} y={lerp(380, 320, cut)} en="passwords.txt" ru="украденные данные" rot={-4 - cut * 6} sc={pop(f, ct + 4, 170, 12)} />
          {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 520 + i * 70, top: 420 + cut * 80 + i * 4, width: 56, height: 36, background: ['#CFE8FF', '#FFD9D6', '#D9F5D0'][i], border: `3px solid ${NAVY}`, borderRadius: 6, opacity: cut, transform: `rotate(${(i - 1) * 8}deg)`}} />)}
          <svg style={{position: 'absolute', left: 480 + 220 * prog(f, ct + 8, 22), top: 330 + Math.sin(f * 0.8) * 8, overflow: 'visible', opacity: 1 - cut}} width={60} height={60}><path d="M5 5 L45 45 M5 45 L45 5" stroke={NAVY} strokeWidth={6} strokeLinecap="round" /><circle cx={8} cy={8} r={7} fill="none" stroke={RED} strokeWidth={5} /><circle cx={8} cy={42} r={7} fill="none" stroke={RED} strokeWidth={5} /></svg>
          <Box x={1210} y={420} w={640} h={92} sc={pop(f, ct + 30, 170, 12)} bg="#fff" r={12}><div style={{...tx(28, 800), fontFamily: 'Menlo, monospace'}}><span style={{background: '#FFE08A', padding: '0 4px'}}>a8f3k2</span>.files.bad-domain.example</div></Box>
          <Note x={1210} y={500} en="chunk in the subdomain label" ru="кусок в имени поддомена" size={22} sc={pop(f, ct + 40, 170, 12)} />
        </div>}
        <Steps f={f} at={[tn + 20, ct + 14, ct + 48, bk + 6, bk + 18]} labels={[['split · encode'], ['chunk in name'], ['ISP forwards'], ['attacker NS'], ['cmds back']]} size={22} w={1180} y={915} />
        </Cam>
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [440, 560]], [C('b12.cut'), 'point', 'neutral', [960, 500]], [C('b12.back'), 'explain', 'neutral', [1400, 540]], [C('b12.filter'), 'point', 'happy', [900, 480]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [440, 560]], [C('b12.cut'), 'think', 'think', [960, 500]], [C('b12.filter'), 'thumb', 'happy', [900, 480]]])),
};

/* ================= 9 dhcp ================= */
const dhcp: SceneDef = {
  id: 'dhcp', tint: ['#FFF7DE', '#FBEBBE'],
  Stage: ({f}) => {
    const dh = C('b13.dhcp'), d = C('b13.d'), o = C('b13.o'), r = C('b13.r'), a = C('b13.a');
    const [cx, cy] = travel(f, [[560, 345], [600, 640, o + 24]], 20);
    const cardGot = f >= o + 22;
    return (
      <>
        {TC(f, dh, undefined, 'DHCP', 'выдаёт адрес, шлюз и DNS', 'Provides IP configuration to hosts automatically.')}
        <Cam f={f} k={[[0, {s: 1.15}]]}>
        <Pic src={M('reception')} x={1150} y={600} h={380} sc={pop(f, dh - 8, 150, 12)} />
        <Pic src={P('l07_7')} x={1150} y={470} h={190} sc={pop(f, dh - 4, 150, 12)} />
        <Cap x={1150} y={810} en="DHCP server" ru="администратор отеля" size={24} op={fadeIn(f, dh, 8)} />
        <Ic n="laptop" x={560} y={640} s={170} sc={pop(f, dh - 4, 150, 12)}  />
        <Ic n="box" x={440} y={700} s={90} sc={pop(f, dh + 4, 170, 12)} />
        {/* key card */}
        {!cardGot && f >= dh + 10 && <Box x={cx + 10} y={cy} w={450} h={200} sc={pop(f, dh + 10, 160, 12)} bg="#FFFBE8" r={12} bw={4} style={{alignItems: 'stretch', padding: 12}}>
          <div style={tx(26)}>Key card</div>
          {[['IP', '192.168.10.15'], ['Mask', '255.255.255.0'], ['Gateway', '192.168.10.1'], ['DNS', '192.168.10.2'], ['Lease', '3 days']].map(([k, v], i) => <div key={k} style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Menlo, monospace', fontSize: 19, fontWeight: 800, textAlign: 'left'}}><span>{k}</span><span style={{color: GREY}}>{v}</span></div>)}
        </Box>}
        {cardGot && <Box x={600} y={500} w={220} h={50} sc={pop(f, o + 22, 170, 12)} bg={f >= a + 6 ? '#D9F5D0' : '#FFFBE8'} r={10} bw={3}><div style={{...tx(22), fontFamily: 'Menlo, monospace'}}>192.168.10.15</div></Box>}
        {/* D */}
        {f >= d && f < o && <Rings f={f} a={d} x={620} y={600} n={3} max={640} col={COL.coral} />}
        {f >= d && <Note x={1150} y={300} en="DHCPDISCOVER (broadcast)" ru="1. есть сервер?" sc={pop(f, d, 170, 12)} op={1 - prog(f, o - 4, 8)} size={26} />}
        {/* O */}
        {f >= o && <Line f={f} x1={1020} y1={640} x2={700} y2={640} col={COL.green} w={7} op={f < r ? 1 : 0.2} />}
        {f >= o && <Note x={1150} y={300} en="DHCPOFFER (unicast)" ru="2. вот адрес" sc={pop(f, o, 170, 12)} op={1 - prog(f, r - 4, 8)} size={26} />}
        {/* R */}
        {f >= r && f < a && <Rings f={f} a={r} x={600} y={560} n={3} max={640} col={COL.blue} />}
        {f >= r && <Note x={1150} y={300} en="DHCPREQUEST (broadcast)" ru="3. беру" sc={pop(f, r, 170, 12)} op={1 - prog(f, a - 4, 8)} size={26} />}
        {f >= a && <><Line f={f} x1={1020} y1={640} x2={700} y2={640} col={COL.green} w={7} /><Note x={1150} y={300} en="DHCPACK (unicast)" ru="4. готово" sc={pop(f, a, 170, 12)} size={26} bg="#D9F5D0" /><StampX f={f} at={a + 6} x={1010} y={560} size={110} /></>}
        <Steps f={f} at={[d, o, r, a]} labels={[['Discover', 'есть сервер?'], ['Offer', 'вот адрес'], ['Request', 'беру'], ['Acknowledgment', 'готово']]} size={26} w={1200} y={905} />
        </Cam>
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [1150, 540]], [C('b13.d'), 'point', 'neutral', [560, 640]], [C('b13.o'), 'point', 'neutral', [1150, 540]], [C('b13.r'), 'explain', 'neutral', [560, 600]], [C('b13.a'), 'point', 'happy', [1010, 560]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [800, 600]], [C('b13.o'), 'idle', 'neutral', [600, 640]], [C('b13.a'), 'think', 'happy', [1010, 560]]])),
};

/* ================= 10 rogue ================= */
const rogue: SceneDef = {
  id: 'rogue', tint: ['#FFE9E3', '#FAD2C7'],
  Stage: ({f}) => {
    const tw = C('s06.two'), sp = C('b14.spoof'), fi = C('b14.first'), gw = C('b14.gw'), dn = C('b14.dns'), ip = C('b14.ip');
    const eff = prog(f, gw - 8, 12);
    const rogueCard = soft(f, fi + 8, 100);
    return (
      <>
        {TC(f, sp, gw - 4, 'DHCP spoofing', 'фальшивый DHCP-сервер', 'A rogue DHCP server gives false IP settings to clients.')}
        {TC(f, gw, undefined, 'Wrong settings = attack', 'ложные настройки — это атака')}
      <Cam f={f} k={[[sp, {x: 170}], [gw - 10, {x: 0}]]}>
        <div style={{opacity: 1 - eff}}>
          <Ic n="door" x={430} y={560} s={230} sc={pop(f, sp - 6, 150, 12)} />
          <Pic src={M('reception')} x={1250} y={600} h={300} sc={pop(f, tw - 8, 150, 12)} />
          <Pic src={P('l07_7')} x={1250} y={500} h={150} sc={pop(f, tw - 8, 150, 12)} />
          <Cap x={1250} y={780} en="Real DHCP server" ru="настоящий" size={24} op={fadeIn(f, tw, 8)} />
          <Pic src={M('reception')} x={760} y={620} h={300} sc={pop(f, sp, 150, 12)} style={{filter: 'hue-rotate(90deg) saturate(1.5)'}} />
          <Pic src={M1('hacker')} x={760} y={500} h={170} sc={pop(f, sp + 4, 150, 12)} />
          <Pic src={M1('mask')} x={760} y={440} h={70} sc={pop(f, sp + 8, 170, 12)} />
          <Cap x={760} y={800} en="Rogue DHCP server" ru="фальшивый, у двери" size={24} op={fadeIn(f, sp + 6, 8)} />
          <Ic n="laptop" x={470} y={700} s={150} sc={pop(f, fi - 6, 160, 12)} />
          {f >= fi && f < fi + 40 && <Rings f={f} a={fi} x={500} y={640} n={2} max={600} col={COL.coral} />}
          {f >= fi + 10 && <Box x={lerp(700, 560, rogueCard)} y={lerp(560, 640, rogueCard)} w={150} h={64} sc={pop(f, fi + 8, 180, 12)} bg="#FFD9D6" r={10} bw={4}><div style={tx(22)}>offer</div><div style={tx(18, 500, RED)}>rogue</div></Box>}
          {f >= fi + 16 && <Box x={lerp(1150, 1060, prog(f, fi + 30, 14))} y={lerp(640, 800, prog(f, fi + 30, 14) ** 2)} w={140} h={60} bg="#E6FBE6" r={10} bw={4} rot={prog(f, fi + 30, 14) * 40} sc={pop(f, fi + 16, 180, 12)}><div style={tx(22)}>offer</div></Box>}
          {f >= fi + 6 && <><Ic n="clock" x={640} y={400} s={70} /><Mono x={640} y={460} t="rogue 0.1 s" size={22} col={RED} sc={pop(f, fi + 8, 170, 12)} /><Mono x={1250} y={410} t="real 0.4 s" size={22} col={GREY} sc={pop(f, fi + 12, 170, 12)} /></>}
          <Note x={1000} y={330} en="client takes the first offer" ru="берёт первое предложение" size={22} sc={pop(f, fi + 20, 170, 12)} />
          <Note x={1000} y={885} en="only the rogue sends ACK" ru="ACK шлёт только фальшивый" size={22} sc={pop(f, fi + 34, 170, 12)} />
        </div>
        {/* effects */}
        {f >= gw - 8 && <>
          <Box x={960} y={360} w={520} h={190} sc={pop(f, gw - 6, 160, 12)} bg="#FFFBE8" r={12} bw={4} style={{alignItems: 'stretch', padding: '10px 16px'}}>
            <div style={tx(26)}>Key card from the rogue</div>
            {[['IP', 'wrong', ip], ['Gateway', '= hacker', gw], ['DNS', '= fake', dn]].map(([k, v, at], i) => <div key={k as string} style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Menlo, monospace', fontSize: 26, fontWeight: 800, textAlign: 'left', color: f >= (at as number) ? RED : NAVY, transform: f >= (at as number) && f < (at as number) + 8 ? 'scale(1.06)' : undefined}}><span>{k}</span><span>{f >= (at as number) ? v : 'ok'}</span></div>)}
          </Box>
          <Ic n="laptop" x={470} y={700} s={150} />
          <Pic src={M1('hacker')} x={820} y={700} h={170} sc={pop(f, gw + 4, 160, 12)} />
          <Line f={f} x1={540} y1={690} x2={740} y2={700} col={RED} w={7} op={fadeIn(f, gw + 6, 6)} />
          <Line f={f} x1={900} y1={700} x2={1060} y2={700} col={RED} w={7} op={fadeIn(f, gw + 10, 6)} />
          <Ic n="router" x={1130} y={700} s={110} sc={pop(f, gw + 8, 160, 12)} />
          <Note x={820} y={800} en="Wrong gateway → MitM" ru="хакер посередине" size={24} sc={pop(f, gw + 8, 170, 12)} bg="#FFD9D6" />
          <Pic src={M1('facade')} x={1380} y={600} h={180} sc={pop(f, dn + 2, 160, 12)} />
          <Line f={f} x1={1130} y1={590} x2={1320} y2={590} col={RED} w={7} op={fadeIn(f, dn + 4, 6)} />
          <Note x={1380} y={720} en="Wrong DNS → malicious website" ru="вредный сайт" size={24} sc={pop(f, dn + 8, 170, 12)} bg="#FFD9D6" />
          {f >= ip && <><StampX f={f} at={ip + 2} x={470} y={700} size={140} /><Note x={470} y={820} en="Wrong IP → DoS" ru="нет связи" size={24} sc={pop(f, ip + 8, 170, 12)} bg="#FFD9D6" /></>}
        </>}
        <Bubble f={f} at={tw + 4} out={sp + 10} x={1460} y={420} text="two admins?" size={34} />
      </Cam></>
    );
  },
  bot: (f) => B(act(f, [[0, 'idle', 'neutral', [1250, 560]], [C('b14.spoof'), 'point', 'worried', [760, 560]], [C('b14.first'), 'explain', 'neutral', [600, 620]], [C('b14.gw'), 'point', 'neutral', [820, 700]], [C('b14.dns'), 'point', 'neutral', [1380, 600]], [C('b14.ip'), 'point', 'worried', [470, 700]]])),
  stu: (f) => S(act(f, [[0, 'hand', 'think', [1250, 560]], [C('b14.spoof'), 'idle', 'surprised', [760, 560]], [C('b14.gw'), 'idle', 'neutral', [820, 700]], [C('b14.ip'), 'panic', 'surprised', [470, 700]]])),
};

/* ================= 11 drive ================= */
const CHUTE: [number, number][] = [[900, 620], [980, 690], [1080, 700], [1180, 760], [1250, 780]];
const drive: SceneDef = {
  id: 'drive', tint: ['#F0F9DF', '#DDEFB9'],
  Stage: ({f}) => {
    const dr = C('b15.drive'), rd = C('b15.redir'), kt = C('b15.kit'), cl = C('s07.click'), ye = C('b16.yes'), ids = C('b16.ids');
    const [ax, ay] = travel(f, [[420, 590], [880, 590, dr + 6], ...CHUTE.slice(0).map((p, i) => [p[0], p[1], rd + 8 + i * 8] as [number, number, number])], 26);
    const fall = f >= rd + 8;
    const trap = prog(f, rd, 10);
    const cellar = pop(f, rd + 4, 150, 12);
    const out = prog(f, ids - 2, 10);
    return (
      <>
        {TC(f, dr, kt - 4, 'Drive-by download', 'заражение от простого визита')}
        {TC(f, kt, ids - 4, 'Exploit kit', 'ищет дыру в программах и ставит вирус')}
        {TC(f, ids, undefined, 'IDS checks downloads', 'IDS = intrusion detection system (module 6)')}
        <Cam f={f} k={[[0, {s: 1.15}]]}>
        <div style={{opacity: 1 - out}}>
          <svg style={{position: 'absolute', left: 380, top: 616, overflow: 'visible'}} width={1180} height={20}><rect width={1180} height={16} rx={8} fill="#CBD2E0" stroke={NAVY} strokeWidth={4} /></svg>
          {/* shop */}
          <div style={{position: 'absolute', left: 560, top: 400, width: 250, height: 216, background: '#FFF', border: `5px solid ${NAVY}`, borderRadius: 14, transform: `scale(${pop(f, dr - 8, 150, 12)})`, transformOrigin: '50% 100%'}}>
            <div style={{height: 56, background: COL.coral, borderBottom: `5px solid ${NAVY}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...tx(20, 800, '#fff'), fontFamily: 'Menlo, monospace'}}>favourite-news.example</div>
            <Ic n="news" x={125} y={130} s={90} />
          </div>
          <Ic n="laptop" x={ax} y={ay - 60} s={100} rot={fall ? (f - rd) * 8 : osc(f, 0.5, 4)} />
          <svg style={{position: 'absolute', left: ax - 30, top: ay - 18, overflow: 'visible', opacity: fall ? 0 : 1}} width={1} height={1}>{[0, 1].map((i) => <line key={i} x1={i * 40} y1={0} x2={i * 40 + Math.sin(f * 0.6 + i * 3) * 10} y2={24} stroke={NAVY} strokeWidth={7} strokeLinecap="round" />)}</svg>
          <Pic src={M('trapdoor')} x={900} y={640} h={110} rot={0} sc={pop(f, rd, 150, 12)} />
          {f >= rd + 6 && <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}><path d={`M${CHUTE.map((p) => p.join(',')).join(' L')}`} fill="none" stroke="#9AA3B8" strokeWidth={46} strokeLinecap="round" strokeLinejoin="round" opacity={0.7} /><path d={`M${CHUTE.map((p) => p.join(',')).join(' L')}`} fill="none" stroke={NAVY} strokeWidth={4} strokeDasharray="14 12" /></svg>}
          {[960, 1170].map((x, i) => <Box key={i} x={x} y={550} w={190} h={84} sc={pop(f, rd + 14 + i * 8, 170, 12)} bg="#FFD9D6" r={12} bw={4}><div style={tx(24)}>compromised</div><div style={tx(24)}>server</div></Box>)}
          <Box x={1290} y={770} w={400} h={170} sc={cellar} bg="#2B2B3A" r={20} />
          <Cap x={1420} y={545} en="attacker's page" ru="страница хакера" size={22} op={fadeIn(f, rd + 20, 8)} />
          <Pic src={P('l13_2')} x={1370} y={775} h={140} sc={pop(f, kt, 160, 12)} />
          {['OS?', 'Java?', 'Flash?'].map((t, i) => <Mono key={t} x={1180} y={725 + i * 34} t={t} size={22} col={t === 'Flash?' && f >= kt + 46 ? RED : '#fff'} op={fadeIn(f, kt + 10 + i * 12, 6)} />)}
          {f >= kt + 56 && <Pic src={M1('virus')} x={1280} y={lerp(670, 780, prog(f, kt + 56, 14))} h={60} />}
          <Note x={1290} y={875} en="exploit kit (PHP)" ru="набор эксплойтов" size={20} sc={pop(f, kt + 4, 170, 12)} />
          <Bubble f={f} at={cl + 4} out={ye + 10} x={1500} y={420} text="I didn't click!" size={34} />
          {f >= ye && <>
            <div style={{position: 'absolute', left: 1000, top: 300, transform: `translateX(-50%) scale(${pop(f, ye, 170, 12)})`}}><div style={{background: COL.yellow, border: `5px solid ${NAVY}`, borderRadius: 12, padding: '4px 18px', ...tx(28), whiteSpace: 'nowrap'}}>Just visiting is enough</div><div style={{textAlign: 'center', ...tx(22, 500, GREY)}}>хватит просто зайти</div></div>
          </>}
          <Note x={760} y={800} en="Business needs the web: blocking it is not an option" ru="без веба бизнес не работает" size={22} sc={pop(f, dr + 30, 170, 12)} />
        </div>
        {/* IDS */}
        {f >= ids && <>
          <Pic src={P('l10_5')} x={1000} y={500} h={190} sc={pop(f, ids, 160, 12)} />
          <Stream f={f} a={ids} b={ids + 60} x0={560} y0={560} x1={940} y1={540} every={9} bad={(i) => i === 3} />
          <Ic n="siren" x={1000} y={380} s={80} rot={osc(f, 0.4, 12)} sc={pop(f, ids + 30, 190, 12)} />
          <Box x={1330} y={540} w={330} h={200} sc={pop(f, ids + 20, 160, 12)} bg="#10162A" r={12} bw={4} style={{alignItems: 'flex-start', padding: 12}}>
            {['GET /a.js ok', 'GET /x.exe  ALERT', 'logged for analysis'].map((t, i) => <div key={i} style={{fontFamily: 'Menlo, monospace', fontSize: 20, fontWeight: 800, color: i === 1 ? RED : '#B8F5B8', opacity: fadeIn(f, ids + 24 + i * 8, 6)}}>{t}</div>)}
          </Box>
          <Note x={1330} y={690} en="logged for analysis" ru="записано в лог" size={22} sc={pop(f, ids + 44, 170, 12)} />
        </>}
        </Cam>
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [700, 500]], [C('b15.redir'), 'point', 'worried', [1000, 650]], [C('b15.kit'), 'point', 'neutral', [1400, 760]], [C('s07.click'), 'think', 'think', [1500, 500]], [C('b16.yes'), 'explain', 'neutral', [760, 340]], [C('b16.ids'), 'point', 'neutral', [1000, 500]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [700, 500]], [C('b15.redir'), 'panic', 'surprised', [1000, 650]], [C('s07.click'), 'shrug', 'surprised', [1000, 600]], [C('b16.ids'), 'thumb', 'happy', [1000, 500]]])),
};

/* ================= 12 codes ================= */
const LOG: [string, number][] = [['GET /login 200', 2], ['GET /old 302', 3], ['GET /admin 404', 4], ['POST /search 500', 5], ['GET /logo.png 200', 2], ['GET /wait 100', 1], ['GET /x.php 404', 4], ['GET /home 301', 3]];
const codes: SceneDef = {
  id: 'codes', tint: ['#FFF6D6', '#F8E6A8'],
  Stage: ({f}) => {
    const cd = C('b17.codes');
    const ds = ['b17.d1', 'b17.d2', 'b17.d3', 'b17.d4', 'b17.d5'].map((c) => C(c));
    let k = 0;
    ds.forEach((a, i) => { if (f >= a) k = i + 1; });
    const CARDS: [string, string, string, string, string][] = [['1xx', 'Informational', 'информация', 'Hold on…', '#CFE8FF'], ['2xx', 'Successful', 'успех', 'Here you go!', '#D9F5D0'], ['3xx', 'Redirection', 'перенаправление', "It's at the next table", '#FFF1B8'], ['4xx', 'Client Error', 'ошибка клиента', "That's not on the menu", '#FFD9B8'], ['5xx', 'Server Error', 'ошибка сервера', 'The kitchen broke', '#FFC9C4']];
    return (
      <>
        {TC(f, cd, undefined, 'Server connection logs', 'логи выдают скан или атаку', 'The first digit of the HTTP status code tells what happened.')}
        <Box x={640} y={560} w={500} h={520} sc={pop(f, cd - 6, 150, 12)} bg="#1F2536" r={16} bw={5} style={{justifyContent: 'flex-start', alignItems: 'flex-start', padding: '14px 16px', gap: 4}}>
          <div style={{...tx(22, 800, '#9AA3B8'), fontFamily: 'Menlo, monospace'}}>access.log</div>
          {LOG.map(([t, d], i) => {
            const lit = k > 0 && d === k;
            return <div key={i} style={{fontFamily: 'Menlo, monospace', fontWeight: 800, fontSize: 26, color: lit ? '#fff' : '#9FE6A8', background: lit ? CARDS[k - 1][4] === '#FFC9C4' ? RED : '#3B6FD4' : undefined, borderRadius: 6, padding: '0 8px', width: 468, transform: lit ? 'scale(1.03)' : undefined, opacity: fadeIn(f, cd + i * 3, 6)}}>{t}</div>;
          })}
        </Box>
        <Pic src={M1('magnifier')} x={840} y={330 + (Math.sin(f * 0.07) * 0.5 + 0.5) * 380} h={150} sc={pop(f, cd + 6, 170, 12)} />
        {CARDS.map(([n, en, ru, q, bg], i) => {
          if (f < ds[i]) return null;
          const p = pop(f, ds[i], 180, 13);
          const cur = k === i + 1;
          return <div key={n} style={{position: 'absolute', left: 1000, top: 290 + i * 108, width: 540, height: 98, background: bg, border: `${cur ? 6 : 4}px solid ${NAVY}`, borderRadius: 18, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 16, padding: '0 16px', transform: `scale(${p * (cur ? 1.03 : 1)})`, transformOrigin: '0 50%', fontFamily: FONT, boxShadow: cur ? '0 6px 0 rgba(33,41,63,0.2)' : undefined}}>
            <div style={{...tx(46, 900), minWidth: 90}}>{n}</div>
            <div style={{flex: 1}}><div style={tx(28)}>{en}</div><div style={tx(21, 500, GREY)}>{ru}</div></div>
            <div style={{...tx(22, 700, GREY), maxWidth: 170, textAlign: 'right', fontStyle: 'italic'}}>“{q}”</div>
          </div>;
        })}
                {f >= ds[2] + 20 && <Note x={640} y={850} en="3xx: watch for infinite redirect loops" ru="бесконечные переадресации — тревога" size={22} sc={pop(f, ds[2] + 20, 170, 12)} />}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [640, 520]], [C('b17.d1'), 'point', 'neutral', [1250, 340]], [C('b17.d3'), 'point', 'neutral', [1250, 560]], [C('b17.d5'), 'point', 'neutral', [1250, 770]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [640, 520]], [C('b17.d2'), 'think', 'think', [1250, 450]], [C('b17.d5', 40), 'thumb', 'happy', [1250, 770]]])),
};

/* ================= 13 iframe ================= */
const ADS: [number, number, number, number][] = [[562, 505, 190, 125], [832, 455, 190, 56], [802, 652, 125, 90]];
const iframe: SceneDef = {
  id: 'iframe', tint: ['#E9EEF7', '#D5DDEC'],
  Stage: ({f}) => {
    const ifr = C('b18.ifr'), ti = C('b18.tiny');
    const zoom = soft(f, ti + 4, 90);
    return (
      <>
        {TC(f, ifr, ti - 4, 'iFrame', 'окошко с чужим сайтом', 'An HTML element that loads a page from another source.')}
        {TC(f, ti, undefined, 'Malicious iFrame', 'крошечное окошко шлёт вирус')}
        <Cam f={f} k={[[0, {s: 1.1}]]}>
        <Pic src={M('newspaper')} x={700} y={540} h={430} sc={pop(f, ifr - 8, 150, 12)} />
        {ADS.map(([dx, dy, w, h], i) => <div key={i} style={{position: 'absolute', left: dx - w / 2, top: dy - h / 2, width: w, height: h, background: ['#FFE08A', '#CFE8FF', '#D9F5D0'][i], border: `4px solid ${NAVY}`, borderRadius: 8, transform: `scale(${pop(f, ifr + 6 + i * 6, 180, 12)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...tx(22, 800), fontFamily: FONT}}>AD</div>)}
        {ADS.map(([dx, dy, w], i) => <React.Fragment key={i}><Line f={f} x1={dx + w / 2} y1={dy} x2={1010} y2={400 + i * 90} col="#7C8AA8" w={4} op={fadeIn(f, ifr + 14 + i * 6, 8)} /><Ic n="server" x={1050} y={400 + i * 90} s={64} sc={pop(f, ifr + 14 + i * 6, 180, 12)} /></React.Fragment>)}
        <Cap x={1050} y={290} en="ad servers" ru="чужие серверы" size={22} op={fadeIn(f, ifr + 20, 8)} />
        {/* hacker box */}
        <Pic src={M1('hacker')} x={lerp(1250, 1020, soft(f, ti, 80))} y={640} h={130} sc={f >= ti - 4 ? 1 : 0} />
        <div style={{position: 'absolute', left: 925, top: 710, width: 10, height: 10, background: RED, border: `2px solid ${NAVY}`, transform: `scale(${pop(f, ti + 6, 190, 12)})`}} />
        {f >= ti + 14 && <>
          <svg style={{position: 'absolute', left: 930, top: 715, overflow: 'visible', opacity: zoom}} width={1} height={1}><circle r={74} fill="#fff" stroke={NAVY} strokeWidth={5} /></svg>
          <div style={{position: 'absolute', left: 930 - 30, top: 715 - 30, width: 60, height: 60, background: RED, transform: `scale(${zoom})`, opacity: zoom}} />
          <Mono x={1090} y={700} t="1×1 px" size={26} col={RED} bg="#fff" sc={pop(f, ti + 20, 170, 12)} />
        </>}
        {f >= ti + 22 && <>
          {[M1('virus'), 'icon:mail', 'icon:bug'].map((s, i) => {
            const t = ((f - ti - 22 - i * 16) % 60) / 60;
            if (f - ti - 22 - i * 16 < 0) return null;
            const x = lerp(930, 1000, t), y = lerp(720, 800, t);
            return s.startsWith('icon:') ? <Ic key={i} n={s.slice(5)} x={x} y={y} s={60} op={Math.min(1, (1 - t) * 4)} /> : <Pic key={i} src={s} x={x} y={y} h={60} op={Math.min(1, (1 - t) * 4)} />;
          })}
          <Ic n="laptopRed" x={1030} y={810} s={100} sc={pop(f, ti + 26, 170, 12)} />
          <Cap x={1150} y={800} en="Reader" ru="читатель" size={22} op={fadeIn(f, ti + 26, 8)} />
        </>}
        {f >= ti + 30 && <List f={f} a={ti + 30} x={1385} y={560} w={420} size={24} gapF={14} rows={[['Use a web proxy'], ['Developers avoid iFrames'], ['Cisco Umbrella'], ['Teach users what an iFrame is']]} />}
        </Cam>
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [700, 540]], [C('b18.tiny'), 'point', 'worried', [880, 640]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [700, 540]], [C('b18.tiny'), 'panic', 'surprised', [880, 640]], [C('b18.tiny', 80), 'think', 'think', [1385, 560]]])),
};

/* ================= 14 cushion ================= */
const SIGNS: [number, string][] = [[640, '302 Found → site2'], [1060, '302 → site3'], [1480, '302 → site4']];
const cushion: SceneDef = {
  id: 'cushion', tint: ['#E0F6FA', '#C6ECF3'],
  Stage: ({f}) => {
    const cu = C('b19.cush'), hp = C('b19.hops'), hd = C('b19.hard');
    const [cx, cy] = travel(f, [[430, 620], [640, 620, cu + 4], [660, 680, cu + 22], [1060, 640, hp + 4], [1480, 700, hp + 24], [1840, 640, hp + 46]], 20);
    const legit = prog(f, hd, 16);
    return (
      <>
        {TC(f, cu, hp - 4, 'HTTP 302 cushioning', 'цепочка переадресаций', 'Code 302 Found tells the browser: go to another address.')}
        {TC(f, hp, hd - 4, 'Hop after hop', 'прыжок за прыжком до эксплойта')}
        {TC(f, hd, undefined, 'Hard to detect', 'честных переадресаций много')}
        <Cam f={f} k={[[hp + 4, {x: -420}], [hp + 30, {x: -700}], [hd, {x: -260, s: 0.82, y: 40}]]} d={34} ox={960} oy={560}>
          <svg style={{position: 'absolute', left: 300, top: 700, overflow: 'visible'}} width={1700} height={30}><rect width={1700} height={26} rx={13} fill="#B9C2D6" stroke={NAVY} strokeWidth={5} /><line x1={10} y1={13} x2={1690} y2={13} stroke="#fff" strokeWidth={4} strokeDasharray="30 24" /></svg>
          {SIGNS.map(([x, t], i) => {
            const a = i === 0 ? cu : hp + 8 + (i - 1) * 22;
            return <React.Fragment key={i}><Pic src={M('detour')} x={x} y={500} h={230} sc={pop(f, a, 160, 12)} /><Note x={x} y={360} en={t} ru={i === 0 ? 'иди туда' : undefined} size={24} sc={pop(f, a + 6, 170, 12)} /></React.Fragment>;
          })}
          <div style={{position: 'absolute', left: 1750, top: 440, width: 240, height: 250, background: '#FFD9D6', border: `6px solid ${NAVY}`, borderRadius: 16, transform: `scale(${pop(f, hp + 40, 150, 12)})`, transformOrigin: '50% 100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', ...tx(26), fontFamily: FONT}}>exploit page<Pic src={M('trapdoor')} x={120} y={190} h={80} /></div>
          {/* car */}
          <svg viewBox="0 0 120 70" width={150} height={88} style={{position: 'absolute', left: cx - 75, top: cy - 70, overflow: 'visible', transform: `rotate(${Math.sin(f * 0.3) * 1.5}deg)`}}><path d="M6 44 L16 24 Q20 16 30 16 H78 Q88 16 94 26 L110 36 Q116 40 116 48 V54 H6 Z" fill={COL.blue} stroke={NAVY} strokeWidth={5} strokeLinejoin="round" /><rect x={30} y={22} width={22} height={14} fill="#E6F3FF" stroke={NAVY} strokeWidth={3} /><rect x={58} y={22} width={22} height={14} fill="#E6F3FF" stroke={NAVY} strokeWidth={3} /><circle cx={34} cy={56} r={11} fill="#2B2B3A" stroke={NAVY} strokeWidth={4} /><circle cx={92} cy={56} r={11} fill="#2B2B3A" stroke={NAVY} strokeWidth={4} /><text x={64} y={50} textAnchor="middle" fontFamily="Menlo, monospace" fontWeight={800} fontSize={16} fill="#fff">www</text></svg>
          {/* legit redirects */}
          {legit > 0.02 && [[560, 800], [900, 390], [1240, 800], [1560, 390], [1000, 840]].map(([x, y], i) => <React.Fragment key={i}><svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: legit}} width={1} height={1}><line x1={x} y1={y - 80} x2={x + 20} y2={715} stroke="#B9C2D6" strokeWidth={14} strokeLinecap="round" /></svg><Pic src={M('detour')} x={x} y={y} h={110} sc={legit} style={{filter: 'hue-rotate(160deg) saturate(1.4)'}} /></React.Fragment>)}
        </Cam>
        {f >= hp + 30 && f < hd && <Note x={760} y={830} en="Legit use: moved pages, old bookmarks still work" ru="честное применение" size={22} sc={pop(f, hp + 30, 170, 12)} />}
        {f >= hd + 20 && ['Web proxy', 'Cisco Umbrella', 'Teach users about 302 chains'].map((t, i) => <Note key={t} x={600 + i * 380} y={880} en={t} size={24} sc={pop(f, hd + 20 + i * 14, 180, 12)} bg="#E6FBE6" />)}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [640, 500]], [C('b19.hops'), 'point', 'neutral', [1000, 600]], [C('b19.hard'), 'point', 'worried', [960, 560]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [640, 500]], [C('b19.hops'), 'idle', 'surprised', [1000, 600]], [C('b19.hard'), 'think', 'think', [960, 560]]])),
};

/* ================= 15 webdef ================= */
const CHAIN: [string, string][] = [['compromised site', 'взломанный сайт'], ['302 cushioning', 'цепочка 302'], ['domain shadowing', 'теневые поддомены'], ['exploit kit page', 'страница эксплойтов'], ['malware download', 'загрузка вируса']];
const webdef: SceneDef = {
  id: 'webdef', tint: ['#EFE9FA', '#E0D6F3'],
  Stage: ({f}) => {
    const df = C('b20.def'), px = C('b20.proxy'), ed = C('b20.edu'), ow = C('b20.owasp'), tn = C('b20.ten');
    const XS = [490, 725, 960, 1195, 1430];
    const lit = (i: number) => f >= df - 40 + i * 8;
    const gate = soft(f, px, 100);
    return (
      <>
        {TC(f, df - 40, px - 4, 'Typical web attack chain', 'типичная цепочка')}
        {TC(f, px, ow - 4, 'Web defences', 'патчи · web proxy · обучение')}
        {TC(f, ow, undefined, 'OWASP Top 10', 'Open Web Application Security Project')}
        <Cam f={f} k={[[0, {s: 1.1}]]}>
        <svg style={{position: 'absolute', left: 380, top: 408, overflow: 'visible'}} width={1180} height={40}><rect width={1180} height={30} rx={15} fill="#9AA3B8" stroke={NAVY} strokeWidth={5} /><line x1={14} y1={15} x2={1166} y2={15} stroke="#fff" strokeWidth={4} strokeDasharray="22 18" strokeDashoffset={-f * 2} /></svg>
        {CHAIN.map(([en, ru], i) => <Box key={i} x={XS[i]} y={335} w={226} h={96} sc={pop(f, df - 44 + i * 6, 170, 12)} bg={lit(i) ? '#FFE08A' : '#fff'} r={14} bw={4}><div style={{...tx(20), whiteSpace: 'nowrap'}}>{en}</div><div style={{...tx(18, 500, GREY), whiteSpace: 'nowrap'}}>{ru}</div></Box>)}
        {XS.slice(0, 4).map((x, i) => <svg key={i} style={{position: 'absolute', left: x + 108, top: 325, overflow: 'visible'}} width={20} height={20}><path d="M0 0 L16 10 L0 20" fill="none" stroke={NAVY} strokeWidth={5} strokeLinecap="round" /></svg>)}
        {/* parcels on belt */}
        {[0, 1, 2].map((i) => { const t = ((f - df + 40 - i * 40) % 130) / 130; const stop = f >= px + 20; const x = lerp(430, 1520, t); const blocked = stop && x > 1080; return f - df + 40 - i * 40 < 0 ? null : <Pic key={i} src={M1('virus')} x={blocked ? 1060 - (x - 1080) * 0.3 : x} y={blocked ? 420 - Math.sin((x - 1080) / 20) * 20 : 420} h={46} rot={blocked ? (x - 1080) : 0} />; })}
        {/* defences */}
        <Pic src={P('l04_9')} x={500} y={412} h={80} rot={-10} sc={pop(f, df, 190, 12) * (1 + 0)} />
        <Note x={500} y={500} en="Patch OS & browsers" ru="патчи" size={24} sc={pop(f, df + 4, 170, 12)} />
        <Box x={1080} y={448 - (1 - gate) * 120} w={30} h={84} bg={COL.red} r={6} bw={4} op={gate} />
        <Box x={1080} y={525} w={290} h={90} sc={pop(f, px + 6, 170, 12)} bg="#E6FBE6" r={14}><div style={tx(24)}>Web proxy</div><div style={tx(17, 500, GREY)}>Cisco WSA · Cloud Web Security</div></Box>
        {f >= ed && <>
          <Box x={640} y={720} w={360} h={190} sc={pop(f, ed, 160, 12)} bg="#2B6B4F" r={14}><div style={tx(26, 800, '#fff')}>Educate users</div><div style={tx(21, 500, '#CFE8D8')}>обучение людей</div></Box>
          <Ic n="user" x={880} y={740} s={110} sc={pop(f, ed + 8, 170, 12)} />
        </>}
        {f >= ow && <>
          <Box x={1200} y={730} w={400} h={270} sc={pop(f, ow, 160, 12)} bg="#FFFDF0" r={8} rot={-2} style={{justifyContent: 'flex-start', padding: '8px 14px', alignItems: 'stretch'}}>
            <div style={{...tx(26), textAlign: 'center'}}>OWASP Top 10</div>
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3px 14px', marginTop: 4}}>{Array.from({length: 10}).map((_, i) => { const on = f >= tn + i * 8; return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 8, ...tx(24, 800, on ? RED : '#B8BFD0')}}>{i + 1}{on ? ' ☠' : ' ·'}<div style={{flex: 1, height: 8, borderRadius: 4, background: on ? '#FFC9C4' : '#E6E9F2'}} /></div>; })}</div>
          </Box>
          <Cap x={1200} y={868} en="risks for developers" ru="главные риски веб-приложений" size={22} op={fadeIn(f, tn, 8)} />
        </>}
        </Cam>
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [960, 400]], [C('b20.def'), 'point', 'neutral', [500, 420]], [C('b20.proxy'), 'point', 'neutral', [1080, 480]], [C('b20.edu'), 'explain', 'happy', [640, 720]], [C('b20.owasp'), 'point', 'neutral', [1200, 680]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [960, 400]], [C('b20.edu'), 'idle', 'neutral', [640, 720]], [C('b20.ten'), 'thumb', 'happy', [1200, 680]]])),
};

/* ================= 16 email ================= */
const email: SceneDef = {
  id: 'email', tint: ['#FFFAD6', '#FBF0A8'],
  Stage: ({f}) => {
    const at = C('b22.att'), sp = C('b22.spoof'), rl = C('b22.relay'), ho = C('b22.homo'), ze = C('s09.zero'), es = C('b23.esa'), ls = C('b23.last');
    const win = (a: number, b: number) => Math.min(fadeIn(f, a, 8), 1 - clamp01((f - b) / 8));
    const peel = soft(f, sp + 20, 90);
    const bl = osc(f, 0.5, 1) > 0;
    return (
      <>
        {TC(f, at - 20, sp - 4, 'Attachment-based attack', 'вредное вложение «от IT-отдела»')}
        {TC(f, sp, rl - 4, 'Email spoofing', 'подделка отправителя')}
        {TC(f, rl, ho - 4, 'Open mail relay', 'SMTP-сервер, которым может пользоваться любой')}
        {TC(f, ho, ze - 4, 'Homoglyphs', 'символы-двойники: O/0, l/1')}
        {TC(f, es, ls - 4, 'Email Security Appliance (Cisco ESA)', 'фильтр почты + патчи SMTP')}
        {TC(f, ls, undefined, 'End user = last line of defence', 'последний рубеж — ты')}
        <Cam f={f} k={[[0, {s: 1.08}]]}>
        <Pic src={M1('mailbox')} x={540} y={600} h={300} sc={pop(f, at - 24, 150, 12)} op={1 - prog(f, es, 8)} />
        <Note x={700} y={820} en="100+ billion corporate emails a day" ru="HTML-почта на устройствах вне фаервола" size={22} sc={pop(f, at - 14, 170, 12)} op={1 - prog(f, rl, 8)} />
        {/* att */}
        <div style={{opacity: win(at, sp - 2)}}>
          <Box x={1040} y={560} w={420} h={300} bg="#fff" r={14} sc={pop(f, at, 160, 12)} style={{alignItems: 'stretch', padding: '14px 18px'}}>
            <div style={{...tx(24, 600, GREY), textAlign: 'left'}}>From: IT department</div>
            <div style={{...tx(28), textAlign: 'left', marginTop: 6}}>Please install the update</div>
            <div style={{height: 8, borderRadius: 4, background: '#E1E6F0', margin: '10px 0 4px'}} /><div style={{height: 8, width: '60%', borderRadius: 4, background: '#E1E6F0'}} />
          </Box>
          <Pic src={M1('virus')} x={1130} y={lerp(560, 410, soft(f, at + 16, 90))} h={110} sc={pop(f, at + 10, 160, 12)} />
          <Box x={1040} y={640} w={230} h={60} bg="#FFE08A" r={12} bw={4} sc={pop(f, at + 4, 170, 12)}><div style={tx(24)}>update.docx</div></Box>
        </div>
        {/* spoof */}
        <div style={{opacity: win(sp, rl - 2)}}>
          <Box x={1040} y={560} w={420} h={300} bg="#fff" r={14} sc={pop(f, sp, 160, 12)} style={{alignItems: 'stretch', padding: '14px 18px'}}>
            <div style={{display: 'flex', gap: 14, alignItems: 'center'}}><div style={{width: 64, height: 64, borderRadius: 12, background: COL.blue, border: `4px solid ${NAVY}`, color: '#fff', ...tx(40, 900), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>$</div><div style={tx(26)}>Your Bank</div></div>
            <div style={{height: 8, borderRadius: 4, background: '#E1E6F0', margin: '16px 0 4px'}} /><div style={{height: 8, width: '70%', borderRadius: 4, background: '#E1E6F0'}} />
            <div style={{height: 8, width: '40%', borderRadius: 4, background: '#E1E6F0', marginTop: 8}} />
          </Box>
          <Mono x={1040} y={680} t="x7@evil.example" size={26} col={RED} sc={pop(f, sp + 20, 170, 12)} />
          <div style={{position: 'absolute', left: 900, top: 650, background: '#D9F5D0', border: `3px solid ${NAVY}`, borderRadius: 8, padding: '3px 12px', ...tx(24, 800), fontFamily: 'Menlo, monospace', transform: `translate(${peel * 120}px, ${peel * -10}px) rotate(${peel * 28}deg)`, transformOrigin: '0 100%', opacity: 1 - prog(f, sp + 40, 10) * 0, boxShadow: '0 4px 0 rgba(0,0,0,0.12)'}}>From: support@bank.com</div>
        </div>
        {/* relay */}
        <div style={{opacity: win(rl, ho - 2)}}>
          <Ic n="server" x={900} y={580} s={190} sc={pop(f, rl, 160, 12)} />
          <Box x={900} y={725} w={330} h={56} bg="#FFD9D6" r={10} bw={4} sc={pop(f, rl + 6, 170, 12)}><div style={tx(22)}>open: anyone can send</div></Box>
          {f >= rl + 8 && Array.from({length: 9}).map((_, i) => { const t = ((f - rl - 8 - i * 6) % 54) / 54; if (f - rl - 8 - i * 6 < 0) return null; return <Ic key={i} n="mailRed" x={lerp(1000, 1500, t)} y={560 + Math.sin(i * 2.1) * 90} s={58} op={Math.min(1, (1 - t) * 5)} />; })}
          <Pic src={M1('worm')} x={lerp(1000, 1480, prog(f, rl + 26, 40))} y={640} h={70} sc={pop(f, rl + 26, 160, 12)} />
          <Note x={1200} y={780} en="spam: ads / malware · a reply confirms your address" ru="ответ подтверждает, что адрес живой" size={22} sc={pop(f, rl + 28, 170, 12)} />
        </div>
        {/* homo */}
        <div style={{opacity: win(ho, es - 4)}}>
          {[['PAYPAL.COM', 'real', false], ['PAYPA1.C0M', 'fake', true]].map(([u, t, bad], i) => <Box key={i} x={1040} y={470 + i * 150} w={500} h={110} bg={bad ? '#FFE6E3' : '#E6FBE6'} r={16} sc={pop(f, ho + i * 12, 160, 12)}>
            <div style={{display: 'flex', ...tx(54, 800), fontFamily: 'Menlo, monospace', letterSpacing: 3}}>{String(u).split('').map((ch, j) => <span key={j} style={{color: bad && (ch === '1' || ch === '0') ? (bl ? RED : NAVY) : NAVY, background: bad && (ch === '1' || ch === '0') && bl ? '#FFD0CC' : undefined}}>{ch}</span>)}</div>
          </Box>)}
          <Pic src={M1('magnifier')} x={1250 + osc(f, 1.6, 16)} y={610} h={130} sc={pop(f, ho + 16, 160, 12)} />
        </div>
        {/* esa */}
        {f >= es && <>
          <Ic n="server" x={780} y={580} s={160} sc={pop(f, es, 160, 12)} />
          <Pic src={P('l04_9')} x={840} y={520} h={70} rot={-14} sc={pop(f, es + 8, 190, 12)} />
          <Note x={780} y={700} en="Patch SMTP" ru="обновить SMTP" size={24} sc={pop(f, es + 10, 170, 12)} />
          <Box x={1220} y={580} w={250} h={190} bg="#E6FBE6" r={18} sc={pop(f, es + 6, 160, 12)}><div style={tx(24)}>Email Security</div><div style={tx(24)}>Appliance</div><div style={tx(20, 500, GREY)}>Cisco ESA</div></Box>
          {['phishing', 'spam', 'malware'].map((t, i) => { const a = es + 20 + i * 14; const q = prog(f, a, 16); return f < a ? null : <Note key={t} x={lerp(900, 1100, q)} y={lerp(430 + i * 150, 460 + i * 130, q) + (q >= 1 ? (f - a - 16) * 6 : 0)} en={t} size={22} bg="#FFD9D6" op={q >= 1 ? Math.max(0, 1 - (f - a - 16) / 14) : 1} />; })}
          
        </>}
        {/* last line */}
        {f >= ls && <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, background: `radial-gradient(circle at 1725px 700px, rgba(0,0,0,0) 150px, rgba(33,41,63,${0.5 * soft(f, ls, 100)}) 330px)`, pointerEvents: 'none'}} />}
        <Bubble f={f} at={ze + 4} out={es} x={1480} y={420} text="0 instead of O?!" size={34} />
        </Cam>
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [1040, 560]], [C('b22.spoof'), 'point', 'neutral', [1040, 560]], [C('b22.relay'), 'point', 'worried', [900, 580]], [C('b22.homo'), 'point', 'neutral', [1040, 470]], [C('s09.zero'), 'think', 'think', [1500, 500]], [C('b23.esa'), 'point', 'happy', [1220, 580]], [C('b23.last'), 'point', 'proud', [1725, 600]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [1040, 560]], [C('b22.relay'), 'idle', 'surprised', [900, 580]], [C('s09.zero'), 'shrug', 'surprised', [1040, 470]], [C('b23.esa'), 'idle', 'neutral', [1220, 580]], [C('b23.last'), 'thumb', 'proud', [1000, 500]]])),
};

/* ================= 17 db ================= */
const dbs: SceneDef = {
  id: 'db', tint: ['#E3F7F0', '#CCEBE8'],
  Stage: ({f}) => {
    const cd = C('b24.code'), sq = C('b24.sql'), wy = C('b24.why');
    const [c1x, c1y] = travel(f, [[560, 400], [930, 570, cd + 30]], 26);
    const [c2x, c2y] = travel(f, [[560, 470], [930, 570, sq + 24], [1320, 570, sq + 44]], 22);
    const sieve = prog(f, wy, 20);
    return (
      <>
        {TC(f, cd - 30, sq - 4, 'Code injection', 'команды серверу через поле ввода', 'OS commands run through the web app, with the app’s permissions.')}
        {TC(f, sq, wy - 4, 'SQL injection', 'запрос к базе вместо данных', 'A SQL query hidden in the input; analysts look for suspicious queries and the user ID used.')}
        {TC(f, wy, undefined, 'No input validation', 'ввод не проверяют')}
        <Cam f={f} k={[[0, {s: 1.12}]]}>
        <Win x={560} y={580} w={340} h={360} url="shop.example" sc={pop(f, cd - 34, 150, 12)}>
          <div style={{padding: 14, fontFamily: FONT}}>
            <div style={tx(24)}>Name</div>
            <div style={{height: 44, border: `3px solid ${NAVY}`, borderRadius: 8, background: f >= cd ? '#FFF6D9' : '#fff', ...tx(20, 800, RED), fontFamily: 'Menlo, monospace', padding: '6px 8px', overflow: 'hidden', whiteSpace: 'nowrap'}}>{f >= cd ? '; cat /etc/passwd'.slice(0, Math.floor((f - cd) / 1.6)) : ''}</div>
            <div style={{...tx(24), marginTop: 12}}>Search</div>
            <div style={{height: 44, border: `3px solid ${NAVY}`, borderRadius: 8, background: f >= sq ? '#FFF6D9' : '#fff', ...tx(20, 800, RED), fontFamily: 'Menlo, monospace', padding: '6px 8px', overflow: 'hidden', whiteSpace: 'nowrap'}}>{f >= sq ? "' OR 1=1 --".slice(0, Math.floor((f - sq) / 1.6)) : ''}</div>
            <Box x={170} y={250} w={120} h={46} bg={COL.green} r={10} bw={3}><div style={tx(22, 800, '#fff')}>Submit</div></Box>
          </div>
        </Win>
        <Pic src={P('l14_1')} x={930} y={560} h={250} sc={pop(f, cd - 30, 150, 12)} />
        <Ic n="gear" x={930} y={470} s={80} rot={f >= cd + 30 ? f * 6 : 0} sc={f >= cd + 30 ? pop(f, cd + 30, 190, 12) : 0} />
        <Cap x={930} y={700} en="web server" ru="сервер сайта" size={22} op={fadeIn(f, cd - 20, 8)} />
        <Ic n="db" x={1330} y={560} s={200} sc={pop(f, cd - 28, 150, 12)} />
        <Cap x={1330} y={700} en="relational database" ru="база данных" size={22} op={fadeIn(f, cd - 20, 8)} />
        <Pic src={M1('hacker')} x={560} y={330} h={110} sc={pop(f, cd - 20, 160, 12)} />
        {f >= cd + 10 && f < cd + 56 && <Mono x={c1x} y={c1y} t="; cat /etc/passwd" size={22} col={RED} bg="#fff" />}
        {f >= sq + 6 && f < sq + 50 && <Mono x={c2x} y={c2y} t="' OR 1=1 --" size={22} col={RED} bg="#fff" />}
        {f >= cd + 36 && <Note x={930} y={800} en="OS commands · app's permissions" ru="права самого приложения" size={22} sc={pop(f, cd + 36, 170, 12)} op={1 - prog(f, sq, 8)} />}
        {f >= sq + 30 && <div style={{position: 'absolute', left: 1450, top: 380, width: 130, display: 'flex', flexDirection: 'column', gap: 8}}>{['read', 'modify', 'admin', 'even OS'].map((t, i) => <div key={t} style={{background: '#FFE08A', border: `3px solid ${NAVY}`, borderRadius: 10, padding: '2px 10px', ...tx(24), transform: `translateX(${(1 - pop(f, sq + 30 + i * 8, 180, 12)) * -80}px) scale(${pop(f, sq + 30 + i * 8, 180, 12)})`, opacity: clamp01(pop(f, sq + 30 + i * 8, 180, 12))}}>{t}</div>)}</div>}
        <Note x={1100} y={800} en="Web apps ↔ relational databases = sensitive data" ru="частая цель атак" size={22} sc={pop(f, cd - 26, 170, 12)} op={1 - prog(f, wy, 8)} />
        {/* sieve */}
        {f >= wy && <>
          <svg style={{position: 'absolute', left: 735, top: 470, overflow: 'visible', transform: `scale(${pop(f, wy, 160, 12)})`, transformOrigin: '50% 50%'}} width={90} height={190}><ellipse cx={45} cy={95} rx={26} ry={88} fill={sieve > 0.5 ? '#FFD9D6' : '#E6F3FF'} stroke={NAVY} strokeWidth={6} />{[40, 70, 120, 150].map((y, i) => <circle key={i} cx={45 + (i % 2 ? 8 : -8)} cy={y} r={5} fill={NAVY} />)}<circle cx={45} cy={95} r={16 + sieve * 4} fill="#fff" stroke={RED} strokeWidth={5} /></svg>
          <Cap x={815} y={668} en="no validation" ru="проверки нет" size={20} op={fadeIn(f, wy + 6, 8)} />
        </>}
        </Cam>
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [560, 560]], [C('b24.code'), 'point', 'neutral', [930, 560]], [C('b24.sql'), 'point', 'neutral', [1330, 560]], [C('b24.why'), 'point', 'worried', [780, 560]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [560, 560]], [C('b24.sql'), 'think', 'think', [1330, 560]], [C('b24.why'), 'panic', 'surprised', [780, 560]]])),
};

/* ================= 18 xss ================= */
const xss: SceneDef = {
  id: 'xss', tint: ['#FFEAE4', '#FAD6D3'],
  Stage: ({f}) => {
    const xs = C('b25.xss'), st = C('b25.stored'), rf = C('b25.refl'), sm = C('s10.sum'), ye = C('b26.yes');
    const VIS = [0, 1, 2];
    const splash = (x: number, y: number, a: number, s = 70) => f < a ? null : <svg key={a} style={{position: 'absolute', left: x, top: y, overflow: 'visible', transform: `scale(${pop(f, a, 200, 10)})`}} width={1} height={1}><path d="M0 -s L18 -22 L34 -8 L28 14 L6 26 L-16 18 L-30 -6 L-14 -24 Z" transform={`scale(${s / 40})`} fill={COL.green} stroke={NAVY} strokeWidth={3} opacity={0.85} /></svg>;
    return (
      <>
        {TC(f, xs, st - 4, 'XSS — cross-site scripting', 'скрипт в браузере жертвы')}
        {TC(f, st, rf - 4, 'Stored (persistent) XSS', 'на сервере, бьёт всех')}
        {TC(f, rf, sm - 4, 'Reflected (non-persistent) XSS', 'в ссылке, нужен клик')}
        <Cam f={f} k={[[0, {s: 1.1}]]}>
        <svg style={{position: 'absolute', left: 960, top: 300, overflow: 'visible', opacity: fadeIn(f, xs, 10)}} width={1} height={1}><line x1={0} y1={0} x2={0} y2={540} stroke={NAVY} strokeOpacity={0.3} strokeWidth={5} strokeDasharray="16 14" /></svg>
        {/* left board */}
        <Box x={660} y={470} w={470} h={250} sc={pop(f, xs - 6, 150, 12)} bg="#E9F6FF" r={14} style={{justifyContent: 'flex-start', padding: '8px 12px', alignItems: 'stretch'}}>
          <div style={{...tx(24), textAlign: 'center'}}>Comments</div>
          {['nice post!', 'thanks', 'great'].map((t, i) => <div key={i} style={{...tx(22, 600, GREY), borderBottom: '2px solid #CFD8E8', padding: '2px 0'}}>{t}</div>)}
          <div style={{...tx(22, 800, '#fff'), fontFamily: 'Menlo, monospace', background: COL.green, border: `3px solid ${NAVY}`, borderRadius: 8, marginTop: 6, padding: '2px 8px', transform: `scale(${pop(f, xs + 8, 190, 12)})`}}>&lt;script&gt;…&lt;/script&gt;</div>
        </Box>
        <Pic src={M1('hacker')} x={500} y={730} h={110} sc={pop(f, xs, 160, 12)} />
        <Cap x={660} y={640} en="public comment board" ru="публичная доска" size={22} op={fadeIn(f, xs + 6, 8)} />
        {VIS.map((i) => { const a = st + i * 24; const t = prog(f, a, 36); const x = lerp(420, 900, t); return f < a ? null : <React.Fragment key={i}><Person x={x} y={780} s={86} col={[COL.blue, COL.teal, COL.purple][i]} />{t > 0.45 && splash(x - 4, 744, a + 16, 56)}</React.Fragment>; })}
        <Note x={660} y={838} en="kept on the server → hits every visitor" ru="лежит на сервере — бьёт каждого" size={22} sc={pop(f, st + 4, 170, 12)} />
        {/* right chat */}
        <Box x={1260} y={450} w={460} h={170} sc={pop(f, rf - 4, 150, 12)} bg="#fff" r={20} style={{alignItems: 'flex-start', padding: '10px 16px'}}>
          <div style={tx(24, 600, GREY)}>Look, cute cats!</div>
          <div style={{...tx(22, 800, '#3B6FD4'), fontFamily: 'Menlo, monospace', textDecoration: 'underline', marginTop: 4}}>cute-cats.example/?q=&lt;script&gt;</div>
        </Box>
        {[0, 1, 2].map((i) => { const x = 1130 + i * 130; const click = i === 1; const a = rf + 14 + i * 12; return f < rf ? null : <React.Fragment key={i}><Person x={x} y={700} s={92} col={[COL.blue, COL.coral, COL.teal][i]} sc={pop(f, a - 8, 170, 12)} />{click && f >= rf + 40 && <><Ic n="share" x={x} y={620} s={50} sc={pop(f, rf + 40, 190, 12)} />{splash(x - 4, 664, rf + 52, 66)}</>}{!click && f >= rf + 44 && <Check f={f} at={rf + 44 + i * 4} x={x + 40} y={650} size={46} />}</React.Fragment>; })}
        <Note x={1260} y={838} en="lives in a link → must be clicked" ru="живёт в ссылке — нужен клик" size={22} sc={pop(f, rf + 8, 170, 12)} />
        {f >= sm && <>{[['Stored = everyone', '#FFD9D6'], ['Reflected = clickers', '#CFE8FF']].map(([t, bg], i) => <Note key={t} x={660 + i * 600} y={300} en={t} size={30} bg={bg} sc={pop(f, sm + i * 10, 180, 12)} />)}</>}
        {f >= ye && <Check f={f} at={ye} x={960} y={330} size={110} />}
        {f >= ye + 10 && ['IPS · web proxy · Cisco Umbrella', 'Teach users: report to infosec'].map((t, i) => <Note key={t} x={700 + i * 560} y={895} en={t} size={22} sc={pop(f, ye + 10 + i * 8, 180, 12)} bg="#E6FBE6" />)}
        </Cam>
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [660, 470]], [C('b25.stored'), 'point', 'neutral', [660, 760]], [C('b25.refl'), 'point', 'neutral', [1260, 520]], [C('b26.yes'), 'cheer', 'happy', [960, 500]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [660, 470]], [C('b25.refl'), 'think', 'think', [1260, 520]], [C('s10.sum'), 'thumb', 'happy', [960, 500]]])),
};

/* ================= 19 habits ================= */
const HAB1: [string, string][] = [['Written security policy', 'письменная политика'], ['Educate staff, verify identities', 'обучение, проверка личности'], ['Control physical access', 'физический доступ'], ['Strong passwords, change often', 'сильные пароли'], ['Encrypt sensitive data', 'шифровать важное']];
const HAB2: [string, string][] = [['Firewall, IPS, VPN, antivirus, filter', 'защита на границе и на ПК'], ['Backups + test them', 'копии и их проверка'], ['Shut unused services & ports', 'закрыть лишнее'], ['Patch weekly or daily', 'обновления'], ['Security audits', 'аудиты']];
const habits: SceneDef = {
  id: 'habits', tint: ['#E6F8E4', '#D0EECB'],
  Stage: ({f}) => {
    const tn = C('b27.ten'), av = C('b27.av'), ho = C('b27.host'), ed = C('b27.edge');
    const shr = soft(f, av - 2, 90);
    const col = (rows: [string, string][], x: number, a: number) => <div style={{position: 'absolute', left: x - 235, top: 0, width: 470}}>{rows.map(([en, ru], i) => {
      const p = pop(f, a + i * 5, 190, 13);
      return <div key={i} style={{position: 'absolute', left: 0, top: 300 + i * 100, width: 470, height: 88, display: 'flex', alignItems: 'center', gap: 12, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: 16, padding: '0 14px', boxSizing: 'border-box', transform: `scale(${p})`, opacity: clamp01(p * 1.5)}}>
        <div style={{width: 40, height: 40, borderRadius: 20, background: COL.green, border: `3px solid ${NAVY}`, flex: 'none', ...tx(26, 900, '#fff'), display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, a + i * 5 + 8, 220, 10)})`}}>✓</div>
        <div><div style={tx(25)}>{en}</div><div style={tx(20, 500, GREY)}>{ru}</div></div></div>;
    })}</div>;
    const walk = travel(f, [[420, 640], [1000, 640, ho], [1100, 640, ho + 30]], 40);
    const mut = f >= ed + 70;
    const [ex, ey] = travel(f, [[420, 700], [800, 700, ed + 10]], 30);
    const [mx, my] = travel(f, [[420, 700], [1000, 700, ed + 76]], 36);
    return (
      <>
        {TC(f, tn, av - 4, '10 best practices', '10 привычек безопасности')}
        {TC(f, av, ed - 4, 'Antivirus', 'вирусы и трояны; базы всегда свежие', 'Host-based: protects one computer, keep the definitions updated.')}
        {TC(f, ed, undefined, 'Perimeter devices', 'граница сети: блок по IOC', 'Block known malware by IOC; malware mutates, so no defence is 100%.')}
        <div style={{transform: `translate(${-shr * 570 + 0}px, ${-shr * 150}px) scale(${1 - shr * 0.55})`, transformOrigin: '960px 560px', opacity: 1 - shr * 0.25}}>
          {col(HAB1, 700, tn)}{col(HAB2, 1220, tn + 18)}
        </div>
        <Cap x={480} y={600} en="10 best practices" ru="10 привычек" size={22} op={shr} />
        {f >= av && <>
          <svg style={{position: 'absolute', left: 820, top: 300, overflow: 'visible', transform: `scale(${pop(f, av, 150, 12)})`, transformOrigin: '0 100%'}} width={740} height={500}><rect x={4} y={4} width={732} height={492} rx={26} fill="rgba(255,255,255,0.55)" stroke={NAVY} strokeWidth={9} />{Array.from({length: 7}).map((_, i) => <rect key={i} x={20 + i * 100} y={-14} width={56} height={30} rx={6} fill="#B9C2D6" stroke={NAVY} strokeWidth={5} />)}</svg>
          <Note x={1190} y={332} en="company network" ru="сеть компании" size={22} sc={pop(f, av + 4, 170, 12)} />
          {[1000, 1190, 1380].map((x, i) => <React.Fragment key={i}>
            <Ic n="laptop" x={x} y={560} s={110} sc={pop(f, av + 6 + i * 6, 170, 12)} />
            <Pic src={M1('shield')} x={x + 52} y={500 + osc(f, 1.6, 5, i)} h={66} sc={pop(f, av + 14 + i * 6, 170, 12)} />
            <Ic n="update" x={x - 52} y={500} s={44} rot={f * 5} sc={pop(f, av + 24 + i * 6, 170, 12)} />
          </React.Fragment>)}
          <Note x={1190} y={440} en="definitions: today" ru="свежие базы" size={22} sc={pop(f, av + 28, 170, 12)} />
          <Note x={1190} y={750} en="Symantec · McAfee · Trend Micro" size={22} sc={pop(f, av + 44, 170, 12)} />
        </>}
        {/* host: virus walks past shields */}
        {f >= ho && f < ed && <>
          <Pic src={M1('virus')} x={Math.min(1380, 840 + (f - ho) * 8)} y={650 + Math.sin(f * 0.4) * 5} h={70} />
          <Note x={1190} y={690} en="host-based: does not stop malware entering the network" ru="только на компьютере" size={22} sc={pop(f, ho + 10, 170, 12)} />
        </>}
        {/* edge */}
        {f >= ed && <>
          <svg style={{position: 'absolute', left: 810, top: 400, overflow: 'visible', transform: `scale(${pop(f, ed, 150, 12)})`, transformOrigin: '50% 100%'}} width={60} height={300}><rect width={40} height={300} x={4} fill="#9AA3B8" stroke={NAVY} strokeWidth={6} rx={8} /><rect x={8} y={90 + 60 * Math.sin(f * 0.18)} width={32} height={8} fill={COL.green} /></svg>
          <Cap x={730} y={600} en="gate scanner" ru="IOC" size={22} op={fadeIn(f, ed + 6, 8)} />
          {f < ed + 70 && <Pic src={M1('virus')} x={f < ed + 30 ? ex : 760 - (f - ed - 30) * 6} y={ey - (f >= ed + 30 ? (f - ed - 30) * 3 : 0)} h={64} rot={f >= ed + 30 ? (f - ed) * 12 : 0} />}
          {f >= ed + 30 && f < ed + 70 && <Burst f={f} at={ed + 30} x={820} y={680} r={90} color={RED} />}
          {mut && <Pic src={M1('virus')} x={mx} y={my} h={64} style={{filter: 'hue-rotate(120deg)'}} />}
          <Note x={1190} y={440} en="Malware mutates — no defence is 100%" ru="100% защиты нет" size={22} sc={pop(f, ed + 76, 170, 12)} />
          <Note x={1190} y={790} en="Cleaning up costs more than updating" ru="чистить дороже, чем обновлять" size={22} sc={pop(f, ed + 40, 170, 12)} />
        </>}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [960, 500]], [C('b27.av'), 'explain', 'neutral', [1190, 560]], [C('b27.host'), 'point', 'neutral', [1190, 640]], [C('b27.edge'), 'point', 'neutral', [830, 560]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'happy', [960, 500]], [C('b27.edge'), 'think', 'think', [1190, 560]], [C('b27.edge', 90), 'thumb', 'neutral', [1190, 560]]])),
};

/* ================= 20 worm ================= */
const SEG: [number, number][] = [[600, 380], [960, 380], [1320, 380], [600, 610], [960, 610], [1320, 610]];
const pcsOf = (s: number): [number, number][] => [[SEG[s][0] - 90, SEG[s][1] + 20], [SEG[s][0], SEG[s][1] + 20], [SEG[s][0] + 90, SEG[s][1] + 20]];
const worm: SceneDef = {
  id: 'worm', tint: ['#FFEADB', '#F9D5BC'],
  Stage: ({f}) => {
    const q = C('s11.q'), ep = C('b28.epi'), ct = C('b28.cont'), ino = C('b28.inoc'), qu = C('b28.quar'), tr = C('b28.treat');
    const sick = [0, 1];
    const [wx, wy] = travel(f, [[500, 560], [960, 500, q + 20], [1300, 650, q + 50], [700, 400, ep - 10]], 34);
    const [sx, sy] = travel(f, [[420, 800], ...[2, 3, 4, 5].flatMap((s) => pcsOf(s).slice(1, 2)).map((p, i) => [p[0], p[1] - 50, ino + 8 + i * 12] as [number, number, number])], 14, 60);
    const bed = (i: number) => f >= qu + 14 + i * 8;
    return (
      <>
        {TC(f, ep, ct - 4, 'Worm response: 4 phases', 'как при эпидемии')}
        {TC(f, ct, ino - 4, 'Containment', 'сдерживание', 'Limit the spread: cut off the infected segments (ACL in + out).')}
        {TC(f, ino, qu - 4, 'Inoculation', 'прививка', 'Patch uninfected systems; parallel to or after containment.')}
        {TC(f, qu, tr - 4, 'Quarantine', 'изоляция', 'Find the infected machines and disconnect them from the network.')}
        {TC(f, tr, undefined, 'Treatment', 'лечение', 'Disinfect the machines, or reinstall them.')}
      <Cam f={f} k={[[0, {s: 1.12}], [tr, {s: 1}]]} d={40}>
        {SEG.map(([x, y], i) => <Box key={i} x={x} y={y} w={320} h={190} bg={sick.includes(i) && f >= ep ? '#FFEAE8' : '#fff'} r={22} bw={4} sc={pop(f, q - 12 + i * 3, 160, 12)}>{null}</Box>)}
        {SEG.map((_, i) => pcsOf(i).map(([x, y], j) => {
          const infected = sick.includes(i) && f >= ep + j * 6 && !(f >= tr + 14 + j * 10 && !(i === 1 && j === 2));
          const moved = sick.includes(i) && bed(i * 3 + j - 0) && f < tr + 14 + j * 10;
          const gone = moved && f >= qu + 14;
          const reinstall = i === 1 && j === 2 && f >= tr + 50;
          return <React.Fragment key={i + '_' + j}>
            {!(sick.includes(i) && f >= qu + 14 + (i * 3 + j) * 0 && f < tr) && <Ic n={infected ? 'laptopRed' : 'laptop'} x={x} y={y} s={78} sc={pop(f, q - 8 + i * 3 + j, 170, 12)} />}
            {infected && f < qu && <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible', opacity: 0.55}} width={1} height={1}><circle r={34 + osc(f, 0.8, 4)} fill={RED} /></svg>}
            {!sick.includes(i) && f >= ino + 14 + (i - 2) * 12 + j * 0 && j === 1 && <div style={{position: 'absolute', left: x + 26, top: y - 50, width: 30, height: 30, borderRadius: 15, background: COL.green, border: `3px solid ${NAVY}`, ...tx(20, 900, '#fff'), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>✓</div>}
            {reinstall && <Note x={x} y={y + 64} en="reinstall" ru="переустановка" size={20} sc={pop(f, tr + 50, 170, 12)} />}
          </React.Fragment>;
        }))}
        {f < ep && <Pic src={M1('worm')} x={wx} y={wy} h={f < q + 4 ? 130 : 130} sc={pop(f, q - 4, 150, 12)} rot={Math.sin(f * 0.4) * 8} />}
        {/* fences */}
        {f >= ct && f < tr + 6 && [[600, 292], [960, 292], [600, 470], [960, 470], [440, 380], [1130, 380]].map(([x, y], i) => <Pic key={i} src={P('l07_9')} x={x} y={y - (1 - pop(f, ct + i * 4, 170, 12)) * 90} h={86} sc={1} op={Math.min(1, (f - ct - i * 4 + 4) / 6)} />)}
        {f >= ct && f < tr && <Note x={960} y={495} en="ACL in + out" ru="на роутерах" size={22} sc={pop(f, ct + 14, 170, 12)} />}
        {/* syringe */}
        {f >= ino && f < qu && <Pic src={M('syringe')} x={sx} y={sy} h={90} rot={-30} />}
        {/* sick bay */}
        {f >= qu && <>
          <Box x={960} y={805} w={560} h={120} bg="#FFF6D9" r={16} sc={pop(f, qu, 160, 12)} style={{justifyContent: 'flex-start', padding: '4px 0'}}><div style={tx(24)}>sick bay · изолятор</div></Box>
          {[0, 1, 2].map((j) => <Ic key={j} n="laptopRed" x={lerp(760, 880 + j * 110, 1)} y={825} s={60} sc={pop(f, qu + 14 + j * 8, 170, 12)} op={f >= tr + 14 + j * 10 ? 0.0 : 1} />)}
          {f >= qu + 34 && <StampX f={f} at={qu + 34} out={tr + 4} x={760} y={800} size={80} />}
        </>}
        {/* treatment */}
        {f >= tr && <>
          <Pic src={P('l04_4')} x={lerp(520, 1000, prog(f, tr + 4, 40))} y={330 + Math.sin(f * 0.5) * 12} h={100} rot={-20 + Math.sin(f * 0.5) * 14} />
          <Pic src={M1('worm')} x={900} y={800 - prog(f, tr + 14, 20) * 0} h={90} op={1 - prog(f, tr + 20, 14)} />
          {[0, 1, 2].map((j) => <Ic key={j} n="laptop" x={880 + j * 110} y={825} s={60} op={prog(f, tr + 14 + j * 10, 8)} />)}
        </>}
        <Steps f={f} at={[ct, ino, qu, tr]} labels={[['1 Containment', 'сдерживание'], ['2 Inoculation', 'прививка'], ['3 Quarantine', 'изоляция'], ['4 Treatment', 'лечение']]} size={24} w={1180} y={915} />
        <Bubble f={f} at={q + 4} out={ep} x={1500} y={430} text="a worm!" size={42} />
      </Cam></>
    );
  },
  bot: (f) => B(act(f, [[0, 'idle', 'neutral', [960, 560]], [C('b28.epi'), 'explain', 'worried', [780, 380]], [C('b28.cont'), 'point', 'neutral', [780, 380]], [C('b28.inoc'), 'point', 'neutral', [1200, 560]], [C('b28.quar'), 'point', 'neutral', [960, 800]], [C('b28.treat'), 'explain', 'happy', [960, 560]]])),
  stu: (f) => S(act(f, [[0, 'panic', 'surprised', [960, 500]], [C('b28.epi'), 'idle', 'worried', [960, 500]], [C('b28.treat'), 'thumb', 'happy', [960, 560]]])),
};

/* ================= 21 mitig ================= */
const mitig: SceneDef = {
  id: 'mitig', tint: ['#ECE8F7', '#DAD3EE'],
  Stage: ({f}) => {
    const rc = C('b29.recon'), pa = C('b29.pass'), tr = C('b29.trust'), ds = C('b29.dos');
    const win = (a: number, b: number) => Math.min(fadeIn(f, a, 8), 1 - clamp01((f - b) / 8));
    const ping = (f - rc) % 24;
    const ok = f >= pa + 40;
    const dosv = 0.2 + 0.7 * prog(f, ds + 10, 40);
    const bgs: [string, number][] = [['Reconnaissance', rc], ['Access attacks', pa], ['DoS', ds]];
    return (
      <>
        {TC(f, rc, pa - 4, 'Reconnaissance', 'разведка: тревоги и шифрование')}
        {TC(f, pa, tr - 4, 'Access attacks', 'доступ: пароли и MFA')}
        {TC(f, tr, ds - 4, 'Principle of minimum trust', 'не доверять без нужды')}
        {TC(f, ds, undefined, 'DoS', 'мониторинг нагрузки — всегда включён')}
        {/* recon */}
        <div style={{opacity: win(rc, pa - 2)}}>
          <Pic src={P('l02_10')} x={520} y={560} h={220} sc={pop(f, rc, 160, 12)} />
          <Ic n="server" x={900} y={560} s={150} sc={pop(f, rc + 4, 160, 12)} />
          {Array.from({length: 3}).map((_, i) => { const t = ((f - rc - i * 8) % 24) / 24; return f - rc - i * 8 < 0 ? null : <Packet key={i} x={lerp(640, 820, t)} y={560 + (i - 1) * 24} op={Math.min(1, (1 - t) * 6)} />; })}
          <Ic n="siren" x={720} y={380} s={90} rot={osc(f, 0.4, 14)} sc={pop(f, rc + 20, 170, 12)} />
          <Mono x={720} y={450} t="ICMP/sec > limit" size={22} col={RED} bg="#fff" sc={pop(f, rc + 24, 170, 12)} />
          <svg style={{position: 'absolute', left: 520, top: 700, overflow: 'visible', opacity: fadeIn(f, rc + 40, 8)}} width={1} height={1}><path d="M0 0 Q180 60 380 0" fill="none" stroke={NAVY} strokeWidth={5} strokeDasharray="10 8" /></svg>
          <Mono x={720} y={745} t="#$%&" size={30} col={NAVY} bg="#FFE08A" sc={pop(f, rc + 44, 170, 12)} />
          <Cap x={720} y={790} en="sniffer sees only noise" ru="шифрование обезвреживает sniffer" size={22} op={fadeIn(f, rc + 48, 8)} />
          <Paged f={f} x={1340} y={560} w={470} size={25} pages={[{at: rc + 8, rows: [['Authentication'], ['Anti-sniffer tools'], ['Switched network']]}, {at: rc + 76, rows: [['Firewall + IPS'], ["Port scans: can't stop, only limit"], ['Ping sweep off = no diagnostics']]}]} />
        </div>
        {/* pass */}
        <div style={{opacity: win(pa, tr - 2)}}>
          <Box x={620} y={520} w={380} h={330} bg="#fff" r={20} sc={pop(f, pa, 160, 12)} style={{alignItems: 'stretch', padding: '16px 20px'}}>
            <div style={tx(26)}>Login</div>
            <div style={{height: 46, margin: '10px 0', border: `3px solid ${NAVY}`, borderRadius: 8, background: ok ? '#E6FBE6' : '#fff', ...tx(26, 800, ok ? COL.green : RED), fontFamily: 'Menlo, monospace', padding: '6px 10px'}}>{ok ? 'Kq7!x9Pz' : f >= pa + 14 ? '••••' + '•'.repeat(Math.floor((f - pa) / 12) % 3) : ''}</div>
            <div style={{display: 'flex', gap: 10}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 44, height: 44, borderRadius: 22, background: f >= pa + 14 + i * 8 ? RED : '#E3E7F0', border: `3px solid ${NAVY}`, ...tx(26, 900, '#fff'), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{f >= pa + 14 + i * 8 ? '×' : ''}</div>)}<div style={{...tx(22, 500, GREY), alignSelf: 'center'}}>3 wrong tries</div></div>
          </Box>
          <Ic n="lock" x={620} y={lerp(300, 540, pop(f, pa + 38, 150, 10))} s={130} sc={f >= pa + 36 && !ok ? 1 : 0} />
          <Note x={620} y={780} en="account disabled" ru="учётка заблокирована" size={24} sc={pop(f, pa + 40, 170, 12)} op={1 - prog(f, pa + 60, 8)} />
          <Phone x={1000} y={540} w={190} h={320} sc={pop(f, pa + 50, 160, 12)}><div style={{...tx(34, 900), textAlign: 'center', marginTop: 70, fontFamily: 'Menlo, monospace'}}>481 902</div><div style={{...tx(20, 600, GREY), textAlign: 'center'}}>one-time code</div></Phone>
          <Note x={1000} y={760} en="MFA" ru="второй фактор" size={28} sc={pop(f, pa + 56, 170, 12)} bg="#D9F5D0" />
          <Paged f={f} x={1375} y={560} w={420} size={24} pages={[{at: pa + 10, rows: [['≥ 8 chars, upper, lower, digits, symbols'], ['Encrypt remote access & routing'], ['Review logs for failed logins']]}]} />
        </div>
        {/* trust */}
        <div style={{opacity: win(tr, ds - 2)}}>
          <Ic n="server" x={620} y={560} s={180} sc={pop(f, tr, 160, 12)} />
          <Cap x={620} y={680} en="trusted server" ru="доверенный" size={24} op={fadeIn(f, tr + 4, 8)} />
          <Ic n="serverRed" x={1300} y={560} s={180} sc={pop(f, tr + 4, 160, 12)} />
          <Cap x={1300} y={680} en="web server (untrusted)" ru="недоверенный" size={24} op={fadeIn(f, tr + 8, 8)} />
          <Ic n="door" x={800} y={560} s={190} sc={pop(f, tr + 10, 160, 12)} />
          <Line f={f} x1={1210} y1={560} x2={900} y2={560} col={RED} w={8} op={fadeIn(f, tr + 16, 8)} />
          <StampX f={f} at={tr + 26} x={900} y={560} size={110} />
          <Note x={960} y={340} en="closed door toward untrusted systems" ru="не верить без нужды" size={24} sc={pop(f, tr + 20, 170, 12)} />
        </div>
        {/* dos */}
        <div style={{opacity: fadeIn(f, ds, 8)}}>
          <Pic src={P('l14_8')} x={680} y={540} h={280} sc={pop(f, ds, 160, 12)} />
          <svg style={{position: 'absolute', left: 540, top: 480, overflow: 'visible'}} width={300} height={140}><polyline points={Array.from({length: 24}).map((_, i) => `${i * 12},${110 - (i < 8 ? 10 + (i % 3) * 4 : (i - 8) * 6 * dosv + 14) * (1 + 0)}`).join(' ')} fill="none" stroke={RED} strokeWidth={6} /></svg>
          <Ic n="siren" x={940} y={420} s={90} rot={osc(f, 0.4, 14)} sc={pop(f, ds + 30, 170, 12)} />
          <Note x={680} y={790} en="Network utilization monitoring" ru="мониторинг нагрузки" size={24} sc={pop(f, ds + 6, 170, 12)} />
          <Paged f={f} x={1355} y={540} w={450} size={24} pages={[{at: ds + 14, rows: [['First sign: users complain, slow network'], ['May hit routers on the way — even regions']]}, {at: ds + 62, rows: [['Port security'], ['DHCP snooping'], ['IP Source Guard'], ['Dynamic ARP Inspection'], ['ACLs']], title: 'Antispoofing'}]} />
        </div>
        {bgs.map(([t, a], i) => f >= a + 40 ? <Note key={t} x={560 + i * 400} y={905} en={t} size={24} sc={pop(f, a + 40, 180, 12)} bg={i === 0 ? '#CFE8FF' : i === 1 ? '#D9F5D0' : '#FFD9D6'} /> : null)}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [720, 500]], [C('b29.pass'), 'point', 'neutral', [620, 520]], [C('b29.trust'), 'explain', 'neutral', [800, 560]], [C('b29.dos'), 'point', 'neutral', [680, 540]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [720, 500]], [C('b29.pass', 50), 'thumb', 'happy', [1000, 540]], [C('b29.dos'), 'think', 'think', [680, 540]]])),
};

/* ================= 22 recap ================= */
const RECAP: [string, string[], string, string][] = [
  ['b32.r1', [M('megaphone'), M('reception')], 'ARP and DHCP trust any reply', 'верят любому ответу'],
  ['b32.r2', [P('l07_7'), M('pizza')], 'Open resolver answers anyone', 'отвечает даже хакеру'],
  ['b32.r3', [M('house'), M('envelope')], 'Flux · shadowing · tunneling', 'прячут хакера в DNS'],
  ['b32.r4', ['icon:search'], 'Validate input on websites', 'ввод проверяй'],
  ['b32.r5', [M('syringe'), P('l07_9')], 'Worm: 4 phases', 'сдержать, привить, изолировать, лечить'],
];
const hr = (n: number) => rnd(n);
const recap: SceneDef = {
  id: 'recap', tint: ['#FFF3D1', '#FDE39C'],
  Stage: ({f}) => {
    const rc = C('b32.recap'), gt = C('s12.got'), by = C('b33.bye');
    const out = 1 - prog(f, by - 2, 10);
    return (
      <>
        <TermCard f={f} at={rc} term="Main points" ru="итак, главное" />
        {RECAP.map(([c, pics, en, ru], i) => {
          const a = C(c);
          if (f < a) return null;
          const p = pop(f, a, 180, 13);
          return (
            <div key={c} style={{position: 'absolute', left: 400, top: 292 + i * 108, width: 700, height: 96, opacity: clamp01(p * 1.4) * out, transform: `translateX(${(1 - p) * -60}px)`, background: 'rgba(255,255,255,0.95)', border: `4px solid ${NAVY}`, borderRadius: 18, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 14, padding: '0 16px', fontFamily: FONT}}>
              <div style={{position: 'relative', width: 150, height: 84, flex: 'none'}}>
                {pics.map((s, j) => { const x = pics.length === 1 ? 75 : 42 + j * 66; return s.startsWith('icon:') ? <Ic key={s} n={s.slice(5)} x={x} y={42} s={70} /> : <Pic key={s} src={s} x={x} y={42} h={70} />; })}
              </div>
              <div style={{whiteSpace: 'nowrap'}}><div style={tx(26)}>{en}</div><div style={tx(21, 500, GREY)}>{ru}</div></div>
            </div>
          );
        })}
        {f >= gt - 4 && <div style={{opacity: out}}>
          <Box x={1340} y={560} w={420} h={440} sc={pop(f, gt - 4, 170, 12)} bg="#F4F7FD" r={22} />
          <Pic src={M1('router')} x={1490} y={410} h={100} sc={pop(f, gt, 170, 12)} />
          <Ic n="laptop" x={1200} y={430} s={120} sc={pop(f, gt, 170, 12)} />
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}><path d={f < gt + 14 ? 'M1260 430 L1440 410' : 'M1260 430 L1440 410'} stroke={COL.teal} strokeWidth={8} strokeDasharray="16 12" strokeDashoffset={-f * 2} fill="none" opacity={prog(f, gt + 10, 10)} /></svg>
          <Pic src={M1('hacker')} x={1330} y={650} h={150} sc={pop(f, gt, 170, 12)} />
          <Ic n="laptopRed" x={1330} y={740} s={90} sc={pop(f, gt, 170, 12)} />
          <Note x={1330} y={820} en="neighbour's laptop" ru="ноутбук соседа" size={22} sc={pop(f, gt + 6, 170, 12)} />
          <StampX f={f} at={gt + 20} x={1330} y={700} size={150} />
          <Note x={1340} y={318} en="BLOCKED" ru="больше не шлюз" size={28} sc={pop(f, gt + 24, 170, 12)} bg="#D9F5D0" />
        </div>}
        {f >= by && Array.from({length: 46}).map((_, i) => {
          const t = f - by - (i % 12) * 2;
          if (t < 0) return null;
          const x = 400 + hr(i + 1) * 1150 + Math.sin(t * 0.1 + i) * 20, y = -20 + t * (5 + hr(i + 7) * 4);
          return y > 1000 ? null : <div key={i} style={{position: 'absolute', left: x, top: y, width: 14, height: 22, borderRadius: 3, background: [COL.blue, COL.coral, COL.teal, COL.yellow, COL.purple, COL.green][i % 6], transform: `rotate(${t * 9 + i * 40}deg)`}} />;
        })}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'happy', [750, 500]], [C('b32.r1'), 'point', 'neutral', [750, 340]], [C('b32.r3'), 'explain', 'neutral', [750, 560]], [C('b32.r5'), 'point', 'happy', [750, 770]], [C('s12.got'), 'think', 'happy', [1340, 560]], [C('b33.bye'), 'wave', 'happy', [960, 500]], [C('b33.bye', 40), 'cheer', 'happy', [960, 500]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [750, 500]], [C('b32.r2'), 'think', 'think', [750, 450]], [C('b32.r4'), 'idle', 'happy', [750, 660]], [C('s12.got'), 'thumb', 'proud', [1340, 560]], [C('b33.bye'), 'hand', 'happy', [960, 500]]])),
};

export const LEC: LectureDef = {
  id: 'lm04', num: 4, title: 'Attacking What We Do', titleRu: 'Атаки на то, что мы делаем', tl, dir: 'lm04', man: {},
  scenes: [hook, arp, poison, dns, amp, flux, shadow, tunnel, dhcp, rogue, drive, codes, iframe, cushion, webdef, email, dbs, xss, habits, worm, mitig, recap],
};
