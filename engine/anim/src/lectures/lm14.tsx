import React from 'react';
import tl from '../data/lm14_timeline.json';
import SIZES from '../data/img_sizes.json';
import {LectureDef, SceneDef, B, S} from '../scenes/common';
import {Arrow, BigText, Bubble, Burst, Check, FONT, Label, NoSign, StampX, TermCard} from '../lib/ui';
import {C, COL, NAVY, at, clamp01, fadeIn, lerp, osc, pop, prog, rnd, soft} from '../lib/anim';
import {Bar, Box, Cam, Cap, Gauge, Go, Ic, Line, List, Note, Packet, Paged, Paper, Pic, Steps, StepsV, Txt, Win, Zone, shake, travel} from '../lib/kit';
import {Emo} from '../lib/Char';

/* Module 14. Access Control Lists. Plan: work/lecturem14/script.md */
const M = (n: string) => `lm14/${n}`;
const L = (n: string) => `lm01/${n}`;
const P = (n: string) => `pool/${n}`;
const SZ = SIZES as unknown as Record<string, [number, number]>;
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
const MONO = 'Menlo, "DejaVu Sans Mono", monospace';
const OKG = '#2E9E4F';
const tx = (size: number, weight = 800, color: string = NAVY): React.CSSProperties => ({fontSize: size, fontWeight: weight, color, lineHeight: 1.15});
const ctr = (a: number, b: number) => (a + b) / 2;

/** terminal panel: rows appear (typed) at their frame; keywords in yellow */
const KW = new Set(['permit', 'deny', 'access-list', 'ip', 'ipv6', 'access-group', 'access-class', 'interface', 'standard', 'extended', 'any', 'host', 'eq', 'log', 'established', 'remark', 'tcp', 'udp', 'icmp', 'line', 'no', 'in', 'out', 'range', 'traffic-filter', 'snmp-server', 'show', 'access-lists']);
const Term: React.FC<{f: number; x: number; y: number; w?: number; rows: {t: string; at: number; p?: string; col?: string; dy?: number; op?: number}[]; size?: number; op?: number; sc?: number; title?: string}> = ({f, x, y, w = 560, rows, size = 24, op = 1, sc = 1, title}) => {
  if (f < rows[0].at - 2 || op <= 0) return null;
  const p = pop(f, rows[0].at - 2, 190, 13);
  const rh = size * 1.5;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, opacity: op, transform: `scale(${p * sc})`, transformOrigin: '50% 0%', background: '#1B2236', border: `4px solid ${NAVY}`, borderRadius: 18, padding: '12px 18px 14px', boxShadow: '0 8px 0 rgba(33,41,63,0.18)', fontFamily: MONO, boxSizing: 'border-box'}}>
      <div style={{display: 'flex', gap: 7, marginBottom: 8}}>{[COL.coral, COL.yellow, COL.green].map((c, i) => <div key={i} style={{width: 13, height: 13, borderRadius: 7, background: c}} />)}{title && <div style={{marginLeft: 10, fontFamily: FONT, fontSize: 18, color: '#9AA6C2', fontWeight: 600}}>{title}</div>}</div>
      {rows.map((r, i) => {
        const n = r.t.length;
        const shown = Math.floor(n * clamp01((f - r.at) / Math.min(26, 6 + n * 0.5)));
        if (f < r.at) return <div key={i} style={{height: rh}} />;
        const toks = r.t.slice(0, shown).split(/(\s+)/);
        return (
          <div key={i} style={{height: rh, fontSize: size, lineHeight: `${rh}px`, whiteSpace: 'pre', color: '#fff', opacity: r.op ?? 1, transform: `translateY(${r.dy ?? 0}px)`}}>
            {r.p && <span style={{color: '#7C88A8'}}>{r.p} </span>}
            {toks.map((tk, j) => <span key={j} style={{color: r.col ?? (KW.has(tk) ? COL.yellow : '#fff')}}>{tk}</span>)}
          </div>
        );
      })}
    </div>
  );
};

/** pass card: key / value rows, rows in `lit` stay bright, the rest covered by grey tape */
const Pass: React.FC<{x: number; y: number; rows: [string, string][]; w?: number; sc?: number; op?: number; rot?: number; lit?: number[]; bg?: string; size?: number; hi?: number}> = ({x, y, rows, w = 330, sc = 1, op = 1, rot = 0, lit, bg = '#FFFDF3', size = 26, hi = -1}) =>
  sc <= 0.001 || op <= 0 ? null : (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, transform: `translateY(-50%) rotate(${rot}deg) scale(${sc})`, opacity: op, background: bg, border: `4px solid ${NAVY}`, borderRadius: 14, padding: '8px 14px 10px', fontFamily: FONT, boxShadow: '0 7px 0 rgba(33,41,63,0.12)', boxSizing: 'border-box'}}>
      {rows.map(([k, v], i) => {
        const off = lit && !lit.includes(i);
        return (
          <div key={i} style={{display: 'flex', justifyContent: 'space-between', gap: 10, padding: '2px 4px', borderBottom: i < rows.length - 1 ? '2px dashed #D9D2B8' : 'none', position: 'relative', background: hi === i ? '#FFE9A0' : 'transparent', borderRadius: 6}}>
            <span style={{...tx(size - 5, 600, GREY)}}>{k}</span><span style={{...tx(size, 800)}}>{v}</span>
            {off && <div style={{position: 'absolute', left: -6, right: -6, top: 1, bottom: 1, background: 'repeating-linear-gradient(45deg,#B9C0CF,#B9C0CF 8px,#CBD1DD 8px,#CBD1DD 16px)', borderRadius: 4, opacity: 0.96}} />}
          </div>
        );
      })}
    </div>
  );

/** small car with a pass text on its windshield */
const Car: React.FC<{x: number; y: number; h?: number; flip?: boolean; pass?: string; rot?: number; sc?: number; op?: number; bad?: boolean; mask?: boolean; flag?: string; moving?: number; f?: number; tint?: number}> = ({x, y, h = 150, flip, pass, rot = 0, sc = 1, op = 1, bad, mask, flag, moving = 0, f = 0, tint}) => {
  if (sc <= 0.001 || op <= 0) return null;
  const [nw, nh] = SZ['lm14/car'];
  const w = (h * nw) / nh;
  const s = flip ? -1 : 1;
  const bob = moving ? Math.sin(f * 0.9) * 2.2 * moving : 0;
  return (
    <div style={{position: 'absolute', left: x, top: y + bob, width: 0, height: 0, opacity: op, transform: `rotate(${rot}deg) scale(${sc})`}}>
      <Pic src={M('car')} x={0} y={0} h={h} flip={flip} style={bad || tint !== undefined ? {filter: `hue-rotate(${tint ?? 150}deg) saturate(1.2)`} : undefined} />
      {pass && <div style={{position: 'absolute', left: s * w * 0.1, top: -h * 0.2, transform: 'translate(-50%,-50%)', width: w * 0.46, textAlign: 'center', fontFamily: FONT, ...tx(Math.max(15, h * 0.1), 800), whiteSpace: 'pre-line'}}>{pass}</div>}
      {mask && <Pic src={L('mask')} x={s * w * 0.1} y={-h * 0.2} h={h * 0.3} />}
      {flag && <div style={{position: 'absolute', left: s * w * 0.12, top: -h * 0.56, transform: 'translate(-50%,-50%)', background: COL.green, border: `3px solid ${NAVY}`, borderRadius: 8, padding: '0 8px', fontFamily: FONT, ...tx(Math.max(18, h * 0.14), 900, '#fff')}}>{flag}</div>}
    </div>
  );
};

/** barrier arm on a post (flipped: the arm hangs to the left over the road). open 0..1 */
const Barrier: React.FC<{x: number; y: number; h?: number; open?: number; sc?: number; op?: number; wob?: number; flip?: boolean}> = ({x, y, h = 190, open = 0, sc = 1, op = 1, wob = 0, flip = true}) => {
  if (sc <= 0.001 || op <= 0) return null;
  const [nw, nh] = SZ['pool/l07_9'];
  const w = (h * nw) / nh;
  const dx = (flip ? 0.3 : -0.3) * w, dy = -0.2 * h;
  const rot = (open * 72 + wob) * (flip ? 1 : -1);
  return <div style={{position: 'absolute', left: x + dx, top: y + dy, width: 0, height: 0, opacity: op, transform: `rotate(${rot}deg) scale(${sc})`}}><Pic src={P('l07_9')} x={-dx} y={-dy} h={h} flip={flip} /></div>;
};

/** clipboard stretched to w×h with ACE rows laid over its ruled lines (rows: [text, colour, frame, ghost?]) */
type CRow = {t: string; col?: string; at: number; ghost?: boolean; dim?: number; hl?: number; out?: number; slot?: number; node?: React.ReactNode};
const Clip: React.FC<{x: number; y: number; w: number; h: number; rows: CRow[]; f: number; rot?: number; sc?: number; op?: number; size?: number; f0?: number}> = ({x, y, w, h, rows, f, rot = 0, sc = 1, op = 1, size = 24}) => {
  if (sc <= 0.001 || op <= 0) return null;
  const ys = [0.31, 0.43, 0.55, 0.67, 0.79];
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: op, transform: `rotate(${rot}deg) scale(${sc})`}}>
      <Pic src={M('clipboard')} x={w / 2} y={h / 2} w={w} h={h} />
      {rows.map((r, i) => {
        if (f < r.at) return null;
        const p = soft(f, r.at, 150);
        const hl = r.hl ? clamp01(1 - Math.abs(f - r.hl) / 20) : 0;
        const o = r.out !== undefined ? 1 - clamp01((f - r.out) / 8) : 1;
        if (o <= 0) return null;
        const yy = ys[r.slot ?? i];
        return (
          <div key={i} style={{position: 'absolute', left: w * 0.15, top: h * yy - h * 0.052, width: w * 0.74, height: h * 0.104, background: r.ghost ? '#F0F2F7' : hl > 0 ? `rgba(255,230,140,${0.5 + hl * 0.5})` : '#fff', border: r.ghost ? `3px dashed ${GREY}` : `3px solid ${hl > 0 ? NAVY : 'rgba(33,41,63,0.35)'}`, borderRadius: 8, opacity: clamp01(p * 1.6) * (r.dim ?? 1) * o, transform: `translateX(${(1 - p) * 30}px)`, display: 'flex', alignItems: 'center', paddingLeft: 12, fontFamily: MONO, fontSize: size, fontWeight: 800, color: r.col ?? NAVY, whiteSpace: 'nowrap', overflow: 'hidden'}}>{r.node ?? r.t}</div>
        );
      })}
    </div>
  );
};
/** hand-drawn pointer finger (pool hand) travelling down the list */
const Dot: React.FC<{x: number; y: number; col?: string; r?: number; op?: number}> = ({x, y, col = COL.red, r = 12, op = 1}) =>
  op <= 0 ? null : <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r, background: col, border: `3px solid ${NAVY}`, opacity: op, boxSizing: 'border-box'}} />;
/** road band */
const Road: React.FC<{x1: number; x2: number; y: number; h?: number; f?: number; op?: number}> = ({x1, x2, y, h = 70, f = 0, op = 1}) => (
  <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: op}} width={1} height={1}>
    <rect x={x1} y={y - h / 2} width={x2 - x1} height={h} rx={14} fill="#8E98AE" stroke={NAVY} strokeWidth={5} />
    <line x1={x1 + 16} y1={y} x2={x2 - 16} y2={y} stroke="#fff" strokeWidth={5} strokeDasharray="30 24" strokeDashoffset={-f * 0.5} strokeLinecap="round" />
  </svg>
);
const Ghost: React.FC<{x: number; y: number; w?: number; text: string; op?: number; sc?: number; col?: string}> = ({x, y, w = 360, text, op = 1, sc = 1, col = GREY}) =>
  op <= 0 || sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: x - w / 2, top: y - 24, width: w, height: 48, border: `3px dashed ${col}`, borderRadius: 10, background: 'rgba(240,242,247,0.85)', opacity: op, transform: `scale(${sc})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 24, fontWeight: 800, color: col}}>{text}</div>
  );
const Chip: React.FC<{x: number; y: number; en: string; ru?: string; col?: string; sc?: number; op?: number; tc?: string; size?: number; rot?: number}> = ({x, y, en, ru, col = COL.yellow, sc = 1, op = 1, tc = NAVY, size = 26, rot = 0}) =>
  sc <= 0.001 || op <= 0 ? null : (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`, opacity: op, background: col, border: `3px solid ${NAVY}`, borderRadius: 16, padding: '5px 16px 6px', fontFamily: FONT, textAlign: 'center', whiteSpace: 'nowrap', boxShadow: '0 5px 0 rgba(33,41,63,0.12)'}}>
      <div style={tx(size, 800, tc)}>{en}</div>
      {ru && <div style={tx(20, 500, tc === '#fff' ? '#E8EEFF' : GREY)}>{ru}</div>}
    </div>
  );
/** red / green stamp text */
const Verdict: React.FC<{f: number; at: number; x: number; y: number; t: string; col?: string; out?: number; size?: number}> = ({f, at: a, x, y, t, col = COL.red, out, size = 58}) => {
  if (f < a) return null;
  const p = pop(f, a, 240, 12);
  const op = Math.min(clamp01((f - a) / 3), out !== undefined ? 1 - clamp01((f - out) / 8) : 1);
  return <div style={{position: 'absolute', left: x, top: y, opacity: op, transform: `translate(-50%,-50%) rotate(-8deg) scale(${1.7 - 0.7 * p})`, border: `7px solid ${col}`, borderRadius: 14, padding: '2px 20px', fontFamily: FONT, ...tx(size, 900, col), background: 'rgba(255,255,255,0.88)', whiteSpace: 'nowrap'}}>{t}</div>;
};

/* ================= 1 hook ================= */
const hook: SceneDef = {
  id: 'hook', tint: ['#EEE8FD', '#F8DEEC'],
  Stage: ({f}) => {
    const lp = C('s01.laptop'), gr = C('s01.grade'), gt = C('b01.gate'), gd = C('b01.guard');
    const [cx, cy] = travel(f, [[560, 728], [700, 728, lp + 8], [768, 728, gt + 8], [560, 728, gt + 22]], 18);
    const drop = prog(f, gt, 14);
    return (
      <>
        <Road x1={450} x2={1330} y={765} f={f} op={soft(f, 0, 120)} />
        <Pic src={P('l02_2')} x={520} y={610} h={250} sc={pop(f, 0, 150, 13)} />
        <Cap x={520} y={385} en="Dorm LAN" ru="общага" sc={pop(f, 6, 180, 12)} />
        <Pic src={P('l14_1')} x={1470} y={640} h={220} sc={pop(f, 0, 150, 13)} />
        <Cap x={1470} y={285} en="Dean's office" ru="деканат" sc={pop(f, 6, 180, 12)} />
        <Box x={1450} y={470} w={200} h={130} sc={pop(f, 4, 160, 13)} r={14} bw={4}>
          <div style={tx(24, 700, GREY)}>Grades</div>
          <div style={tx(64, 900, COL.red)}>D</div>
        </Box>
        <Box x={1450} y={470} w={200} h={130} sc={pop(f, gr, 190, 12) * (1 - prog(f, gt + 8, 8))} r={14} bw={4} bg="rgba(221,243,214,0.9)" style={{borderStyle: 'dashed'}} rot={osc(f, 1.2, 3)}>
          <div style={tx(24, 700, GREY)}>Grades</div>
          <div style={tx(64, 900, OKG)}>A</div>
        </Box>
        {/* student's wish */}
        <Box x={1665} y={400} w={190} h={130} sc={pop(f, lp, 170, 12) * (1 - prog(f, gt + 6, 8))} r={40} bw={4}>
          <Ic n="laptop" x={95} y={52} s={92} />
        </Box>
        {[0, 1].map((i) => <Dot key={i} x={1712 + i * 14} y={485 + i * 24} col="#fff" r={9 - i * 2} op={pop(f, lp + 4 + i * 3, 200, 12) * (1 - prog(f, gt + 6, 8))} />)}
        {/* car leaves the dorm */}
        <Car f={f} x={cx} y={cy} h={140} flip pass={'To:\nGrades'} rot={shake(f, gt + 14, 16, 9)} sc={pop(f, lp, 180, 12)} moving={f < gt ? 1 : 0} />
        <Barrier x={1000} y={700 - (1 - drop) * 520} h={190} sc={f >= gt ? 1 : 0} wob={f > gt + 16 ? osc(f, 1.4, 1.2) : 0} />
        <Burst f={f} at={gt + 14} x={880} y={690} r={70} color={COL.red} />
        <Verdict f={f} at={gt + 14} x={820} y={560} t="DENY" out={gd + 60} />
        <Pic src={M('guard')} x={1215 + (1 - prog(f, gd, 16)) * 90} y={752} h={270} bottom sc={pop(f, gd, 170, 13)} />
        <Cap x={1130} y={440} en="R1 + ACL" ru="роутер со списком" sc={pop(f, gd + 12, 180, 12)} />
        <Note x={1020} y={300} en="Goal: filter traffic, stop attacks" ru="цель: фильтровать трафик и мешать атакам" sc={pop(f, gd + 24, 170, 12)} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'idle', 'neutral', [700, 600]], [C('b01.gate'), 'point', 'neutral', [1000, 650]], [C('b01.guard'), 'wave', 'happy', [1215, 620]]])),
  stu: (f) => S({jump: hopY(f, C('b01.gate'), 24), ...act(f, [[0, 'hand', 'happy', [700, 600]], [C('s01.laptop'), 'think', 'think', [1600, 420]], [C('s01.grade'), 'thumb', 'happy', [1470, 470]], [C('b01.gate'), 'panic', 'surprised', [900, 690]], [C('b01.guard'), 'idle', 'worried', [1215, 620]]])}),
};

/* ================= 2 acl ================= */
const acl: SceneDef = {
  id: 'acl', tint: ['#E4F7EE', '#CDEFE0'],
  Stage: ({f}) => {
    const g = C('b02.guard'), a = C('b02.acl'), h = C('b02.hdr'), ace = C('b02.ace'), fl = C('b02.filt'), no = C('b02.none');
    const lift = prog(f, fl + 8, 16) * (1 - prog(f, no - 6, 12));
    const car1 = travel(f, [[330, 728], [530, 728, g + 20], [1620, 728, fl + 24]], 30);
    const rows: CRow[] = [
      {t: '10 permit 192.168.10.0', col: OKG, at: ace + 8, out: no, hl: fl + 6},
      {t: '20 deny host 192.168.10.66', col: COL.red, at: ace + 24, out: no},
      {t: '30 permit any', col: OKG, at: ace + 40, out: no},
    ];
    const gone = prog(f, no - 6, 12);
    const free = f >= no;
    const mag = 1 - prog(f, ace - 4, 8);
    return (
      <>
        <TermCard f={f} at={a} term="ACL — Access Control List" def="IOS commands that filter packets by the packet header" ru="список правил на роутере: фильтр пакетов по заголовку" small hl={[['filter packets', a + 14]]} />
        <Cam f={f} k={[[g - 12, {s: 1.08, x: -20}], [a, {s: 1, x: 0}]]} d={34}>
          <Road x1={380} x2={1580} y={765} f={f} />
          {/* guard side */}
          <Pic src={M('guard')} x={960 + gone * 400} y={752} h={290} bottom sc={pop(f, g, 170, 13)} />
          <Barrier x={780} y={700} h={190} open={lift} sc={pop(f, g, 160, 13) * (1 - gone)} wob={lift < 0.05 ? osc(f, 1.6, 1.0) : 0} />
          <Clip x={1320} y={520} w={480} h={420} f={f} rows={rows} rot={-4 + osc(f, 3, 1)} sc={f < h - 4 ? pop(f, g + 8, 160, 13) : f < ace ? 0 : pop(f, ace, 160, 13)} size={22} />
          {/* hdr: pass card + magnifier */}
          <Pass x={1330} y={440} w={400} size={26} rows={[['Source IP', '192.168.10.5'], ['Destination IP', '192.168.20.2'], ['Protocol', 'TCP'], ['Port', '80']]} sc={pop(f, h, 170, 13) * (1 - prog(f, ace - 6, 8))} />
          <Cap x={1330} y={668} en="Packet header" ru="заголовок пакета" sc={pop(f, h + 4, 170, 12) * (1 - prog(f, ace - 6, 8))} />
          <Pic src={L('magnifier')} x={1250 + 190 * Math.abs(Math.sin(((f - h) / 60) * Math.PI)) + 0} y={375 + 62 * Math.floor(((f - h) / 34) % 4) + 24} h={110} sc={pop(f, h, 170, 12) * mag} />
          {/* ACE bracket */}
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: fadeIn(f, ace + 50, 8) * (1 - prog(f, fl, 8))}} width={1} height={1}>
            <path d="M 1575 470 q 16 0 16 16 v 20 q 0 12 16 12 q -16 0 -16 12 v 20 q 0 16 -16 16" fill="none" stroke={NAVY} strokeWidth={6} strokeLinecap="round" transform="translate(-50,-18)" />
          </svg>
          <Chip x={1330} y={282} en="ACE — access control entry" ru="одно правило списка" sc={pop(f, ace + 50, 180, 12)} op={1 - prog(f, fl, 8)} />
          {/* filtering pointer */}
          {f >= fl && f < no && <Dot x={1100} y={440 + osc(f, 0.5, 3)} col={COL.red} r={13} op={fadeIn(f, fl, 4)} />}
          <Check f={f} at={fl + 14} x={1500} y={355} size={90} />
          <Cap x={1320} y={812} en="Packet filtering" ru="сверка пакета с правилами" sc={pop(f, fl, 170, 12)} op={1 - prog(f, no, 8)} />
          <Car f={f} x={car1[0]} y={car1[1]} h={140} flip pass={'To: .20.2\nTCP 80'} moving={f >= fl + 24 ? 1 : 0} sc={pop(f, g + 14, 170, 12)} op={1 - prog(f, no - 20, 10)} />
          {/* default: no ACL */}
          <Pic src={L('router')} x={860} y={600} h={210} sc={pop(f, no, 170, 12)} />
          <Cap x={860} y={812} en="Default: no ACL" ru="по умолчанию списков нет" sc={pop(f, no + 4, 170, 12)} />
          {[0, 1, 2].map((i) => {
            const t = (f - no - 6 - i * 26) / 60;
            return t < 0 || t > 1 ? null : <Car key={i} f={f} x={lerp(380, 1560, t)} y={728} h={125} flip tint={[0, 60, 250][i]} pass={['', '', ''][i]} moving={1} />;
          })}
          <Chip x={1320} y={380} en="Empty clipboard = everything passes" ru="пустой список — пускают всех" sc={pop(f, no + 20, 170, 12)} />
          <Cap x={760} y={825} en="Routing: destination IP vs table → best match" ru="маршрут: адрес получателя по таблице, лучшее совпадение" w={800} size={22} sc={pop(f, h + 20, 170, 12) * (1 - prog(f, no - 4, 6))} />
        </Cam>
        <Paged f={f} x={620} y={455} w={430} size={26} pages={[
          {at: h + 8, title: 'Why routers use ACLs', col: COL.blue, rows: [['Limit traffic (block video)', 'меньше нагрузки'], ['Traffic flow control', 'управление потоком'], ['Basic security (HR only)', 'базовая защита']]},
          {at: no + 14, title: 'More uses', col: COL.purple, rows: [['Filter by type: email yes, Telnet no', 'по типу трафика'], ['Screen hosts: FTP, HTTP', 'доступ к службам'], ['Priority with QoS: voice first', 'приоритет голосу']]},
        ]} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [960, 560]], [C('b02.hdr'), 'point', 'neutral', [1330, 420]], [C('b02.ace'), 'explain', 'neutral', [1320, 520]], [C('b02.filt'), 'point', 'happy', [1090, 500]], [C('b02.none'), 'explain', 'neutral', [860, 600]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [960, 560]], [C('b02.hdr'), 'think', 'think', [1330, 420]], [C('b02.filt'), 'idle', 'happy', [900, 700]], [C('b02.none'), 'think', 'surprised', [860, 600]]])),
};

/* ================= 3 order ================= */
const order: SceneDef = {
  id: 'order', tint: ['#FFEEDF', '#FBD9C2'],
  Stage: ({f}) => {
    const tp = C('b03.top'), mt = C('b03.match'), gs = C('s02.guess'), dn = C('b04.deny'), pm = C('b04.permit'), sp = C('b04.spec'), wy = C('b04.why');
    const sw1 = prog(f, wy, 18), sw2 = prog(f, wy + 84, 18);
    const swap = sw1 * (1 - sw2);
    const rh = 23 * 1.5;
    const cx0 = 800 - 70 * prog(f, sp - 6, 14);
    // clipboard rows
    const rows: CRow[] = [
      {t: '10 deny host 192.168.10.66', col: COL.red, at: tp + 4, hl: mt + 2},
      {t: '20 permit 192.168.10.0 0.0.0.255', col: OKG, at: tp + 14, hl: mt + 18, out: pm},
      {t: '30 permit 192.168.30.0 0.0.0.255', col: OKG, at: tp + 24, dim: f >= mt + 30 && f < gs ? 0.35 : 1, out: pm},
      {t: '40 deny any  (implicit)', col: GREY, at: dn + 26, ghost: true},
    ];
    // car 1: matches row 20 and drives through
    const open1 = prog(f, mt + 22, 14) * (1 - prog(f, mt + 90, 14));
    const car1 = travel(f, [[420, 756], [1000, 756, mt - 20], [1620, 756, mt + 40]], 34);
    // car 2: 172.16.5.5 is not on the list -> trash
    const c2 = travel(f, [[420, 756], [1000, 756, gs], [1260, 700, dn + 6], [1440, 800, dn + 30]], 26, 70);
    const c2sc = 1 - 0.5 * prog(f, dn + 34, 12);
    // lamp beam
    const beam = fadeIn(f, dn + 12, 8) * (1 - prog(f, pm - 10, 8));
    const yrow = (i: number) => 260 + 440 * [0.31, 0.43, 0.55, 0.67, 0.79][i];
    const fy = f < tp + 30 ? yrow(0) : f < mt + 16 ? yrow(0) : f < mt + 32 ? yrow(1) : f < dn + 8 ? yrow(1) : f < dn + 18 ? yrow(0) : f < dn + 24 ? yrow(1) : f < dn + 30 ? yrow(2) : yrow(3);
    const tsw = (i: number) => (i === 1 ? rh * swap : i === 2 ? -rh * swap : 0);
    return (
      <>
        <TermCard f={f} at={dn} out={pm + 6} term="Implicit deny" def="Hidden last ACE that blocks all other traffic" ru="скрытая последняя строка: запрет всем остальным" small hl={[['blocks all other traffic', dn + 14]]} />
        <Road x1={380} x2={1580} y={800} f={f} />
        <Pic src={P('l04_5')} x={1450} y={760} h={160} sc={pop(f, dn - 4, 170, 12)} rot={shake(f, dn + 36, 10, 5)} />
        <Clip x={cx0} y={480} w={640} h={440} f={f} rows={rows} rot={osc(f, 3, 0.8)} sc={pop(f, tp - 4, 150, 13)} size={21} />
        {/* the reading marker */}
        {f >= tp + 24 && <Dot x={cx0 - 326} y={fy} col={COL.red} r={13} op={fadeIn(f, tp + 24, 6)} />}
        <Txt x={1150} y={yrow(0)} t="✗" size={44} col={COL.red} op={fadeIn(f, mt + 6, 4) * (1 - prog(f, gs, 8))} />
        <Burst f={f} at={mt + 20} x={800} y={yrow(1)} r={80} color={COL.green} />
        <Chip x={1270} y={yrow(2) - 6} en="not checked" ru="дальше не читает" col="#fff" sc={pop(f, mt + 30, 170, 12)} op={1 - prog(f, gs, 8)} />
        <Barrier x={1280} y={726} h={190} open={open1} />
        <Car f={f} x={car1[0]} y={car1[1]} h={140} flip pass={'From\n192.168.10.5'} moving={f > mt + 36 ? 1 : 0} sc={pop(f, tp, 170, 12)} op={1 - prog(f, gs - 10, 8)} />
        <Car f={f} x={c2[0]} y={c2[1]} h={140} flip pass={'From\n172.16.5.5'} bad sc={pop(f, gs, 170, 12) * c2sc} op={1 - prog(f, dn + 44, 8)} moving={f > gs + 26 ? 1 : 0} />
        {/* three more cars fall into the trash when no permit */}
        {[0, 1, 2].map((i) => { const q = travel(f, [[420, 756], [1000, 756, pm + 6 + i * 40], [1250, 690, pm + 40 + i * 40], [1450, 800, pm + 62 + i * 40]], 20, 60); return f < pm + 6 + i * 40 ? null : <Car key={i} f={f} x={q[0]} y={q[1]} h={120} flip pass={['', '', ''][i]} tint={[70, 220, 300][i]} sc={1 - 0.5 * prog(f, pm + 68 + i * 40, 10)} op={1 - prog(f, pm + 80 + i * 40, 8)} moving={1} />; })}
        <Verdict f={f} at={pm + 150} x={1000} y={640} t="No permit = all denied" col={COL.red} out={pm + 330} size={40} />
        {/* UV lamp */}
        <Pic src={P('l04_3')} x={1010} y={400} h={96} flip rot={-34} sc={pop(f, dn, 170, 12) * (1 - prog(f, pm - 10, 8))} />
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: beam * 0.55}} width={1} height={1}>
          <polygon points="950,420 560,560 1050,640" fill="#A06BFF" />
        </svg>
        <Chip x={800} y={725} en="At least one permit!" ru="нужен хоть один permit" col={COL.yellow} sc={pop(f, pm + 4, 170, 12) * (1 - prog(f, sp - 6, 8))} />
        {/* spec: terminal */}
        <Term f={f} x={1310} y={290} w={480} size={22} title="R1(config)#" rows={[
          {t: 'ip access-list standard NO_ACCESS', at: sp},
          {t: ' deny host 192.168.11.10', at: sp + 18, dy: tsw(1), col: swap > 0.5 ? COL.coral : undefined},
          {t: ' permit any', at: sp + 36, dy: tsw(2)},
          {t: 'interface g0/0', at: sp + 54},
          {t: ' ip access-group NO_ACCESS out', at: sp + 72},
        ]} />
        <Chip x={1310} y={555} en="Most specific → most generic" ru="от частного к общему" sc={pop(f, sp + 40, 170, 12)} />
        <Verdict f={f} at={wy + 50} x={1300} y={650} t="wrong order" out={wy + 100} size={44} />
        <Check f={f} at={wy + 112} x={1310} y={650} size={90} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [780, 500]], [C('b03.match'), 'point', 'neutral', [780, 560]], [C('s02.guess'), 'idle', 'neutral', [1000, 756]], [C('b04.deny'), 'point', 'worried', [780, 640]], [C('b04.permit'), 'explain', 'neutral', [1000, 756]], [C('b04.spec'), 'point', 'neutral', [1300, 400]], [C('b04.why'), 'explain', 'worried', [1060, 700]], [C('b04.why', 110), 'cheer', 'happy', [1300, 600]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [780, 520]], [C('s02.guess'), 'hand', 'happy', [1000, 756]], [C('b04.deny'), 'panic', 'surprised', [1440, 770]], [C('b04.spec'), 'think', 'think', [1300, 400]], [C('b04.why', 60), 'think', 'worried', [1060, 700]], [C('b04.why', 112), 'thumb', 'happy', [1300, 600]]])),
};

/* ================= 4 stdext ================= */
const OsiCol: React.FC<{f: number; x: number; y: number; lit: number[]; at: number}> = ({f, x, y, lit, at: a}) => {
  if (f < a) return null;
  const nm = ['Physical', 'Data link', 'Network', 'Transport', 'Session', 'Presentation', 'Application'];
  return (
    <div style={{position: 'absolute', left: x - 82, top: y, width: 164, opacity: fadeIn(f, a, 8), fontFamily: FONT}}>
      {[7, 6, 5, 4, 3, 2, 1].map((n, i) => {
        const on = lit.includes(n);
        const p = on ? 1 + 0.06 * Math.sin(f * 0.3) : 1;
        return <div key={n} style={{height: 27, marginBottom: 4, background: on ? COL.yellow : '#C9D0DE', border: `3px solid ${NAVY}`, borderRadius: 8, transform: `scale(${p})`, ...tx(17, on ? 900 : 600, on ? NAVY : '#8892A8'), display: 'flex', alignItems: 'center', paddingLeft: 8, boxSizing: 'border-box'}}>{n} {nm[n - 1]}</div>;
      })}
    </div>
  );
};
const Tag: React.FC<{x: number; y: number; w: number; text: string; rot?: number; sc?: number; op?: number; col?: string; star?: number; dy?: number}> = ({x, y, w, text, rot = 0, sc = 1, op = 1, col = '#fff', star = 0, dy = 0}) =>
  sc <= 0.001 || op <= 0 ? null : (
    <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, opacity: op, transform: `translateY(${dy}px) rotate(${rot}deg) scale(${sc})`, transformOrigin: '0 0'}}>
      <div style={{position: 'absolute', left: -2, top: 0, width: 4, height: 80, background: NAVY}} />
      <div style={{position: 'absolute', left: -w / 2, top: 80, width: w, height: 110, background: col, border: `5px solid ${NAVY}`, borderRadius: 18, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, ...tx(44, 900), boxShadow: '0 8px 0 rgba(33,41,63,0.14)'}}>
        <div style={{position: 'absolute', top: -14, left: w / 2 - 12, width: 22, height: 22, borderRadius: 11, background: '#E3F0FD', border: `4px solid ${NAVY}`}} />
        {text}
        {star > 0 && <svg style={{position: 'absolute', right: -30, top: -34, overflow: 'visible', transform: `scale(${star}) rotate(${star * 12}deg)`}} width={70} height={70} viewBox="0 0 70 70"><polygon points="35,3 44,25 68,27 50,43 56,67 35,54 14,67 20,43 2,27 26,25" fill={COL.green} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" /></svg>}
      </div>
    </div>
  );
const stdext: SceneDef = {
  id: 'stdext', tint: ['#E3F0FD', '#CBE2F8'],
  Stage: ({f}) => {
    const s = C('b05.std'), e = C('b05.ext'), ak = C('s03.ask'), nm = C('b06.name'), bs = C('b06.best');
    const sp = 1 - prog(f, ak - 2, 10);
    const tp = [0, s + 50, s + 64, s + 78];
    const litL = [0, 1, 2, 3].filter((i) => i === 0 || f < tp[i]);
    const scan = f >= e + 40 ? Math.floor(((f - e - 40) / 22) % 4) : -1;
    const magY = 492 + (f - s > 20 ? osc(f, 1.1, 5) : 0);
    const fall = prog(f, nm, 22);
    return (
      <>
        <div style={{opacity: sp}}>
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}><line x1={960} y1={250} x2={960} y2={820} stroke={NAVY} strokeOpacity={0.3} strokeWidth={5} strokeDasharray="14 12" /></svg>
          {f >= s - 2 && <div style={{position: 'absolute', left: 660, top: 262, transform: `translate(-50%,0) scale(${pop(f, s - 2, 170, 12)})`, textAlign: 'center', fontFamily: FONT, whiteSpace: 'nowrap'}}><div style={{fontSize: 52, fontWeight: 900, color: COL.blue, WebkitTextStroke: `2px ${NAVY}`, paintOrder: 'stroke fill'}}>Standard ACL</div><div style={tx(26, 600, GREY)}>только адрес отправителя</div></div>}
          {f >= e && <div style={{position: 'absolute', left: 1260, top: 262, transform: `translate(-50%,0) scale(${pop(f, e, 170, 12)})`, textAlign: 'center', fontFamily: FONT, whiteSpace: 'nowrap'}}><div style={{fontSize: 52, fontWeight: 900, color: COL.purple, WebkitTextStroke: `2px ${NAVY}`, paintOrder: 'stroke fill'}}>Extended ACL</div><div style={tx(26, 600, GREY)}>отправитель, получатель, протокол, порт</div></div>}
          {/* left */}
          <Pic src={M('guard')} x={640} y={742} h={265} bottom sc={pop(f, s, 170, 13)} />
          <Pass x={835} y={545} w={240} size={24} rows={[['From', '192.168.10.5'], ['To', '192.168.20.2'], ['Proto', 'TCP'], ['Port', '80']]} lit={litL} hi={f > s + 24 && f < s + 50 ? 0 : -1} sc={pop(f, s + 6, 170, 13)} />
          <Pic src={L('magnifier')} x={722} y={magY + 100} h={100} sc={pop(f, s + 10, 170, 12)} rot={-12} />
          <OsiCol f={f} x={470} y={430} lit={f >= s + 90 ? [3] : []} at={s + 80} />
          <Chip x={470} y={690} en="Layer 3" ru="сетевой уровень" sc={pop(f, s + 96, 170, 12)} />
          <Chip x={700} y={790} en="1-99, 1300-1999" ru="номера standard" col="#fff" sc={pop(f, s + 120, 170, 12)} />
          <Check f={f} at={s + 62} x={722} y={432} size={56} />
          {/* right */}
          <Pic src={M('guard')} x={1290} y={742} h={265} bottom flip sc={pop(f, e + 4, 170, 13)} />
          <Pass x={1085} y={545} w={240} size={24} rows={[['From', '192.168.10.5'], ['To', '192.168.20.2'], ['Proto', 'TCP'], ['Port', '80']]} hi={scan} sc={pop(f, e + 10, 170, 13)} />
          <Pic src={L('magnifier')} x={1236} y={scan >= 0 ? 500 + scan * 34 : 540} h={95} flip sc={pop(f, e + 14, 170, 12)} rot={12} />
          <OsiCol f={f} x={1500} y={430} lit={f >= e + 100 ? (f >= e + 118 ? [3, 4] : [3]) : []} at={e + 90} />
          <Chip x={1500} y={690} en="Layer 3 + 4" ru="адреса и порты TCP / UDP" sc={pop(f, e + 120, 170, 12)} />
          <Chip x={1230} y={790} en="100-199, 2000-2699" ru="номера extended" col="#fff" sc={pop(f, e + 150, 170, 12)} />
        </div>
        {/* tags: number or name */}
        <Tag x={760} y={290} w={300} text="ACL 100" rot={osc(f, 1.7, 7)} sc={pop(f, ak, 170, 12)} dy={fall * 700} op={1 - prog(f, nm + 16, 8)} />
        <Tag x={f < nm ? 1160 : lerp(1160, 830, prog(f, nm + 8, 18))} y={290} w={420} text="FTP-FILTER" rot={osc(f, 1.9, f < nm ? 7 : 2, 1.5)} sc={pop(f, ak + 8, 170, 12) * (1 + 0.1 * prog(f, nm + 18, 10))} col={f >= nm + 20 ? '#E8F8E6' : '#fff'} star={pop(f, nm + 24, 200, 10)} dy={prog(f, nm + 8, 18) * -20} />
        <Term f={f} x={820} y={590} w={820} size={24} title="R1(config)#" rows={[
          {t: 'ip access-list extended FTP-FILTER', at: nm + 30},
          {t: ' permit tcp 192.168.10.0 0.0.0.255 any eq ftp', at: nm + 50},
          {t: ' permit tcp 192.168.10.0 0.0.0.255 any eq ftp-data', at: nm + 70},
        ]} />
        <Chip x={840} y={808} en="Named ACL — preferred" ru="имя — лучший способ" col={COL.yellow} sc={pop(f, bs, 170, 12)} />
        <List f={f} a={bs + 4} x={1410} y={470} w={360} size={25} title="Name rules" col={COL.teal} rows={[['Letters and digits', 'буквы и цифры'], ['No spaces or punctuation', 'без пробелов и знаков'], ['CAPITALS suggested', 'заглавными'], ['Entries can be added or deleted', 'строки можно менять']]} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [640, 600]], [C('b05.std'), 'point', 'neutral', [835, 545]], [C('b05.ext'), 'point', 'happy', [1085, 545]], [C('s03.ask'), 'idle', 'neutral', [960, 400]], [C('b06.name'), 'explain', 'happy', [830, 400]], [C('b06.best'), 'point', 'happy', [840, 800]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [835, 545]], [C('b05.ext'), 'think', 'think', [1085, 545]], [C('s03.ask'), 'shrug', 'surprised', [960, 400]], [C('b06.name'), 'idle', 'happy', [830, 400]], [C('b06.best'), 'thumb', 'happy', [840, 800]]])),
};

/* ================= 5 inout ================= */
const inout: SceneDef = {
  id: 'inout', tint: ['#DDF5F2', '#C2EAE5'],
  Stage: ({f}) => {
    const i0 = C('b07.in'), o0 = C('b07.out'), n0 = C('b07.one'), s0 = C('b07.self');
        const dX = (y: number) => 560;
    const DOORS: [number, string][] = [[470, 'G0/0'], [590, 'G0/1'], [710, 'S0/0/0']];
    // car 1 stopped at the inbound turnstile
    const c1 = travel(f, [[410, 705], [455, 705, i0 + 50], [450, 780, i0 + 78]], 22);
    const trash1 = prog(f, i0 + 76, 14);
    // three cars through the router to the exit turnstile
    const paths = DOORS.map(([y], i) => {
      const t0 = o0 + 40 + i * 44;
      return travel(f, [[410, y + 20], [880, y + 20, t0], [1080, 640, t0 + 30], [1500, 660, t0 + 62]], 28);
    });
    const ts2 = DOORS.reduce((a, _, i) => a + shake(f, o0 + 40 + i * 44 + 100, 12, 6), 0);
    // router's own car
    const own = travel(f, [[960, 640], [1500, 660, s0 + 14]], 40);
    const turn = prog(f, o0 + 30, 14) * (1 - prog(f, o0 + 220, 14));
    return (
      <>
        <Cam f={f} k={[[o0 - 4, {x: -40}], [n0 - 4, {x: 0}]]} d={34}>
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: soft(f, i0 - 6, 120)}} width={1} height={1}>
            <rect x={560} y={395} width={800} height={380} rx={34} fill="#FFFFFF" fillOpacity={0.55} stroke={NAVY} strokeWidth={6} />
            <rect x={560} y={745} width={800} height={30} rx={10} fill="#B5C2D3" stroke={NAVY} strokeWidth={4} />
            {DOORS.map(([y, n], i) => <g key={i}><rect x={548} y={y - 48} width={24} height={96} rx={8} fill="#7FB3E6" stroke={NAVY} strokeWidth={4} /></g>)}
            <rect x={1348} y={590} width={24} height={110} rx={8} fill="#7FB3E6" stroke={NAVY} strokeWidth={4} />
          </svg>
          {DOORS.map(([y, n], i) => <Cap key={i} x={470} y={y - 18} en={n} size={24} sc={pop(f, i0 + 4 + i * 4, 170, 12)} />)}
          <Cap x={1440} y={575} en="exit" ru="выход" size={24} sc={pop(f, o0, 170, 12)} />
          {/* signpost */}
          <Pic src={L('router')} x={960} y={600} h={190} sc={pop(f, i0 + 6, 160, 12)} />
          {[[-1, 0], [0, -1], [1, 0]].map(([dx, dy], i) => <svg key={i} style={{position: 'absolute', left: 960 + dx * 130, top: 470 + (dy === -1 ? -30 : 20), overflow: 'visible', transform: `rotate(${dx * 8 + (f > i0 + 90 && f < o0 ? 0 : osc(f, 2.4, 3, i))}deg)`}} width={1} height={1}><path d={dx === 0 ? 'M -26 12 L 26 12 L 26 -12 L 44 0 L 26 12' : dx < 0 ? 'M 60 -14 L -24 -14 L -24 -30 L -56 0 L -24 30 L -24 14 L 60 14 Z' : 'M -60 -14 L 24 -14 L 24 -30 L 56 0 L 24 30 L 24 14 L -60 14 Z'} fill={[COL.coral, COL.yellow, COL.teal][i]} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" transform={dx === 0 ? 'translate(0,-6) scale(1.2)' : ''} /></svg>)}
          {/* turnstiles */}
          <Pic src={M('turnstile')} x={640} y={700} h={190} sc={pop(f, i0 + 22, 170, 12)} rot={shake(f, i0 + 70, 12, 5)} />
          <Pic src={M('turnstile')} x={1290} y={680} h={190} sc={pop(f, o0 + 20, 170, 12)} rot={ts2} />
          <Pic src={P('l04_5')} x={470} y={818} h={110} sc={pop(f, i0 + 64, 170, 12)} />
          <Car f={f} x={c1[0]} y={c1[1]} h={110} flip pass={'From\n10.0.0.7'} sc={pop(f, i0 + 36, 170, 12) * (1 - 0.45 * trash1)} op={1 - prog(f, i0 + 92, 8)} moving={f < i0 + 76 ? 1 : 0} />
          <StampX f={f} at={i0 + 84} x={560} y={650} size={110} out={o0 - 20} />
          {DOORS.map(([y], i) => <Car key={i} f={f} x={paths[i][0]} y={paths[i][1]} h={96} flip tint={[0, 60, 250][i]} sc={pop(f, o0 + 40 + i * 44, 170, 12)} op={f >= o0 + 40 + i * 44 + 90 ? 1 - prog(f, o0 + 40 + i * 44 + 92, 8) : 1} moving={1} />)}
          <Car f={f} x={own[0]} y={own[1]} h={110} flip sc={pop(f, s0 + 4, 170, 12)} op={1 - prog(f, s0 + 62, 8)} moving={1} />
          {f >= s0 + 4 && <Pic src={L('router')} x={own[0] - 10} y={own[1] - 76} h={46} op={1 - prog(f, s0 + 62, 8)} />}
          {/* one ACL per interface: socket plate */}
          <Box x={960} y={470} w={440} h={86} sc={pop(f, n0, 170, 12)} r={16} bw={4}>
            <div style={{display: 'flex', gap: 60}}>
              {['IPv4 in', 'IPv4 out'].map((t, i) => <div key={i} style={{textAlign: 'center', ...tx(26)}}>{t}<div style={{margin: '2px auto 0', width: 36, height: 14, borderRadius: 7, background: '#10162A'}} /></div>)}
            </div>
          </Box>
          {[0, 1].map((i) => { const y = 395 - 60 * (1 - prog(f, n0 + 14 + i * 18, 12)); return f < n0 + 14 + i * 18 ? null : <Pic key={i} src={M('clipboard')} x={875 + i * 170} y={y - 4} h={78} />; })}
          {(() => { const t = f - (n0 + 70); if (t < 0) return null; const x = lerp(1060, 880, Math.min(1, t / 14)), y = 330 + Math.min(t, 14) * 3.4 - Math.max(0, t - 14) * 4; return <><Pic src={M('clipboard')} x={x} y={Math.max(290, y)} h={78} rot={-12} /><StampX f={f} at={n0 + 84} x={880} y={380} size={70} out={s0 - 6} /></>; })()}
          <Burst f={f} at={n0 + 84} x={880} y={420} r={50} color={COL.red} />
          {/* labels */}
          <Cap x={760} y={800} en="Inbound ACL — before routing" ru="на входе, до маршрутизации" sc={pop(f, i0 + 8, 170, 12)} op={1 - prog(f, o0 - 6, 8)} />
          <Chip x={960} y={352} en="no routing lookup wasted" ru="маршрут не ищут" sc={pop(f, i0 + 96, 170, 12)} op={1 - prog(f, o0 - 6, 8)} />
          <Cap x={1200} y={800} en="Outbound ACL — after routing" ru="на выходе, после маршрута: один фильтр для многих входов" w={720} sc={pop(f, o0 + 10, 170, 12)} op={1 - prog(f, n0 - 6, 8)} />
          <Cap x={960} y={800} en="One ACL per interface, per protocol, per direction" ru="один список на интерфейс, протокол, направление" w={900} sc={pop(f, n0 + 4, 170, 12)} op={1 - prog(f, s0 - 6, 8)} />
          <Cap x={960} y={800} en="Router's own packets are not filtered" ru="пакеты самого роутера не фильтруются" w={900} sc={pop(f, s0, 170, 12)} />
        </Cam>
        <Note x={1350} y={312} en="Best when one source network" ru="когда источник один" sc={pop(f, i0 + 110, 170, 12)} op={1 - prog(f, o0 - 6, 8)} />
        <Note x={1000} y={310} en="ACL works on packets entering, passing through, exiting" ru="вход, транзит, выход" sc={pop(f, s0 + 30, 170, 12)} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [640, 700]], [C('b07.in'), 'point', 'neutral', [640, 700]], [C('b07.out'), 'explain', 'neutral', [1290, 680]], [C('b07.one'), 'point', 'neutral', [960, 470]], [C('b07.self'), 'explain', 'happy', [1200, 680]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [640, 700]], [C('b07.in', 40), 'think', 'think', [450, 780]], [C('b07.out'), 'think', 'think', [1290, 680]], [C('b07.self'), 'idle', 'surprised', [1200, 680]]])),
};

/* ================= 6 wild ================= */
const BITS = ['11000000', '10101000', '00000001', '00000001'];
const wild: SceneDef = {
  id: 'wild', tint: ['#FFF6D6', '#FFE8A6'],
  Stage: ({f}) => {
    const m = C('b08.mask'), z = C('b08.zero'), o = C('b08.one'), gs = C('s04.guess'), fl = C('b09.flip'), h = C('b09.host'), n = C('b09.net');
    const CW = 30, GAP = 16, x0 = 960 - (32 * CW + 3 * GAP) / 2, Y = 410;
    const cx = (i: number) => x0 + i * CW + Math.floor(i / 8) * GAP + CW / 2;
    const state = (i: number) => {
      if (f >= h && f < n) return 'h';
      if (f >= n) return i >= 24 ? 's' : 'h';
      if (f >= o && i >= 24) return f >= o + (i - 24) * 2 ? 's' : 'n';
      if (f >= z && i < 24) return f >= z + Math.floor(i / 8) * 4 ? 'h' : 'n';
      return 'n';
    };
    const slide = prog(f, m + 4, 22);
    const flipT = prog(f, fl, 30);
    const subnet = (i: number) => (i < 24 ? 1 : 0);
    const rowOp = prog(f, gs, 10) * (1 - prog(f, h - 6, 8));
    return (
      <>
        <TermCard f={f} at={m} term="Wildcard mask" def="32 bits that choose which address bits to examine" ru="трафарет: какие биты адреса сверять" small hl={[['which address bits to examine', m + 24]]} />
        {/* octet labels */}
        {[0, 1, 2, 3].map((k) => <Txt key={k} x={x0 + k * (8 * CW + GAP) + 4 * CW} y={Y - 62} t={['192', '168', '1', '1'][k]} size={30} op={soft(f, m, 120)} />)}
        {/* address bits */}
        {Array.from({length: 32}).map((_, i) => <div key={i} style={{position: 'absolute', left: cx(i) - CW / 2 + 1, top: Y - 22, width: CW - 2, height: 44, background: '#fff', border: `2px solid ${NAVY}`, borderRadius: 6, fontFamily: MONO, ...tx(22, 800), display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: soft(f, m, 120)}}>{BITS[Math.floor(i / 8)][i % 8]}</div>)}
        {/* stencil plate slides down */}
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: slide, transform: `translateY(${-130 * (1 - slide)}px)`}} width={1} height={1}>
          <rect x={x0 - 34} y={Y - 44} width={32 * CW + 3 * GAP + 68} height={20} rx={10} fill="#AEB8CC" />
          <rect x={x0 - 34} y={Y + 24} width={32 * CW + 3 * GAP + 68} height={20} rx={10} fill="#AEB8CC" />
          <rect x={x0 - 34} y={Y - 44} width={34} height={88} rx={12} fill="#AEB8CC" />
          <rect x={x0 + 32 * CW + 3 * GAP} y={Y - 44} width={34} height={88} rx={12} fill="#AEB8CC" />
          {[1, 2, 3].map((k) => <rect key={k} x={x0 + k * 8 * CW + (k - 1) * GAP} y={Y - 44} width={GAP} height={88} fill="#AEB8CC" />)}
          <rect x={x0 - 34} y={Y - 44} width={32 * CW + 3 * GAP + 68} height={88} rx={14} fill="none" stroke={NAVY} strokeWidth={6} />
          {[[x0 - 18, Y - 30], [x0 - 18, Y + 30], [x0 + 32 * CW + 3 * GAP + 18, Y - 30], [x0 + 32 * CW + 3 * GAP + 18, Y + 30]].map(([bx, by], i) => <circle key={i} cx={bx} cy={by} r={6} fill="#E7ECF5" stroke={NAVY} strokeWidth={3} />)}
          {Array.from({length: 32}).map((_, i) => {
            const st = state(i);
            return (
              <g key={i}>
                {st === 'n' && <rect x={cx(i) - CW / 2 + 1} y={Y - 24} width={CW - 2} height={48} rx={6} fill="#8995AD" stroke={NAVY} strokeWidth={2} opacity={0.55} />}
                {st === 'h' && <rect x={cx(i) - CW / 2 - 1} y={Y - 26} width={CW + 2} height={52} rx={7} fill="none" stroke={COL.green} strokeWidth={5} />}
                {st === 's' && <rect x={cx(i) - CW / 2 + 1} y={Y - 24} width={CW - 2} height={48} rx={6} fill="#6B7790" stroke={NAVY} strokeWidth={3} />}
              </g>
            );
          })}
        </svg>
        {/* labels for 0 / 1 */}
        <Chip x={x0 + 12 * CW + GAP + 40} y={Y + 128} en="0 = match" ru="ноль — проверить" col={COL.green} tc="#fff" sc={pop(f, z, 180, 12)} op={1 - prog(f, h - 4, 8)} />
        <Chip x={x0 + 28 * CW + 3 * GAP} y={Y + 128} en="1 = ignore" ru="единица — игнорировать" col="#8995AD" tc="#fff" sc={pop(f, o, 180, 12)} op={1 - prog(f, h - 4, 8)} />
        {[0, 1, 2, 3].map((k) => <Txt key={k} x={x0 + k * (8 * CW + GAP) + 4 * CW} y={Y + 66} t={f >= h && f < n ? '0' : ['0', '0', '0', '255'][k]} size={32} col={COL.purple} op={fadeIn(f, z, 6)} />)}
        {/* subnet row flips */}
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: rowOp, pointerEvents: 'none'}}>
          <div style={{position: 'absolute', left: x0 - 34, top: 645, width: 32 * CW + 3 * GAP + 68, height: 100, transform: `perspective(900px) rotateX(${flipT * 180}deg)`, transformStyle: 'preserve-3d'}}>
            {Array.from({length: 32}).map((_, i) => {
              const v = flipT < 0.5 ? subnet(i) : 1 - subnet(i);
              const show = flipT < 0.5 ? subnet(i) : 1 - subnet(i);
              return <div key={i} style={{position: 'absolute', left: cx(i) - CW / 2 + 1 - (x0 - 34), top: 14, width: CW - 2, height: 44, background: flipT < 0.5 ? (v ? COL.blue : '#fff') : (v ? '#8995AD' : COL.green), border: `2px solid ${NAVY}`, borderRadius: 6, fontFamily: MONO, ...tx(22, 800, flipT < 0.5 ? (v ? '#fff' : NAVY) : '#fff'), display: 'flex', alignItems: 'center', justifyContent: 'center', transform: flipT >= 0.5 ? 'rotateX(180deg)' : 'none'}}>{show}</div>;
            })}
          </div>
        </div>
        {f >= gs && f < h - 6 && <Cap x={960} y={598} en={flipT < 0.5 ? 'Subnet mask 255.255.255.0' : 'Wildcard 0.0.0.255'} size={30} op={1} sc={pop(f, gs, 170, 12)} col={flipT < 0.5 ? COL.blue : COL.purple} />}
        <Chip x={960} y={795} en="Subnet mask: 1 = match · Wildcard: 0 = match" ru="наоборот" col={COL.yellow} sc={pop(f, fl + 24, 170, 12)} op={1 - prog(f, h - 6, 8)} />
        {/* host / net: gate with cars */}
        <Road x1={400} x2={1010} y={790} h={56} f={f} op={fadeIn(f, h - 4, 8)} />
        <Barrier x={880} y={738} h={150} open={f < n ? prog(f, h + 70, 10) * (1 - prog(f, h + 120, 10)) : 1} sc={f >= h - 4 ? 1 : 0} />
        {f >= h && f < n && [0, 1, 2].map((i) => {
          const ok = i === 1;
          const a0 = h + 6 + i * 34;
          const p = ok ? travel(f, [[420, 770], [700, 770, a0], [1000, 770, h + 76]], 34) : travel(f, [[420, 770], [700, 770, a0]], 34);
          return <Car key={i} f={f} x={p[0] - (ok ? 0 : (i === 0 ? 0 : 20))} y={770} h={90} flip pass={['.7', '.1', '.9'][i]} bad={!ok} moving={1} sc={pop(f, a0 - 6, 170, 12)} op={ok ? 1 : 1 - prog(f, h + 100 + i * 4, 10)} />;
        })}
        {f >= n && [0, 1, 2, 3, 4, 5].map((i) => { const t = (f - n - i * 11) / 52; return t < 0 || t > 1 ? null : <Car key={i} f={f} x={lerp(420, 1020, t)} y={770} h={78} flip pass={`.${i + 1}`} tint={[0, 40, 250, 120, 300, 20][i]} moving={1} />; })}
        <Burst f={f} at={h + 80} x={760} y={730} r={50} color={COL.red} />
        {f >= h && f < n && <Term f={f} x={720} y={555} w={600} size={22} rows={[{t: 'access-list 10 permit 192.168.1.1 0.0.0.0', at: h + 2}]} />}
        {f >= n && <Term f={f} x={720} y={555} w={600} size={22} rows={[{t: 'access-list 10 permit 192.168.1.0 0.0.0.255', at: n}]} />}
        <List f={f} a={n + 12} x={1330} y={680} w={470} size={22} title="Wildcard examples" col={COL.purple} rows={[['0.0.0.63 → ignore last 6 bits', ''], ['0.0.0.15 → ignore last 4 bits', ''], ['0.0.0.252 → match only last 2 bits', ''], ['0.0.15.255 → 192.168.16.0 – 31.0', ''], ['Also used by OSPF', 'как маска подсети, через AND']]} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [960, 410]], [C('b08.zero'), 'point', 'happy', [700, 410]], [C('b08.one'), 'point', 'neutral', [1300, 410]], [C('s04.guess'), 'idle', 'neutral', [960, 590]], [C('b09.flip'), 'explain', 'neutral', [960, 590]], [C('b09.host'), 'point', 'neutral', [880, 770]], [C('b09.net'), 'cheer', 'happy', [880, 770]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [960, 410]], [C('s04.guess'), 'think', 'think', [960, 590]], [C('b09.flip'), 'hand', 'surprised', [960, 590]], [C('b09.net'), 'thumb', 'happy', [880, 770]]])),
};

/* ================= 7 wcalc ================= */
const KeyCap: React.FC<{x: number; y: number; text: string; press: number; sc?: number}> = ({x, y, text, press, sc = 1}) =>
  sc <= 0.001 ? null : (
    <svg style={{position: 'absolute', left: x - 120, top: y - 100, overflow: 'visible', transform: `scale(${sc})`}} width={240} height={200}>
      <rect x={8} y={74} width={224} height={104} rx={24} fill="#6F7A93" stroke={NAVY} strokeWidth={5} />
      <g transform={`translate(0 ${press * 34})`}>
        <rect x={8} y={14} width={224} height={110} rx={24} fill="#fff" stroke={NAVY} strokeWidth={5} />
        <rect x={22} y={24} width={196} height={84} rx={16} fill="#F1F4FA" />
        <text x={120} y={86} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={58} fill={NAVY}>{text}</text>
      </g>
    </svg>
  );
const wcalc: SceneDef = {
  id: 'wcalc', tint: ['#FBF0DC', '#F3DDB2'],
  Stage: ({f}) => {
    const c = C('b10.calc'), h = C('b10.host'), a = C('b10.any');
    const ex = prog(f, h - 6, 16);
    const dig = Math.floor(9 * prog(f, c + 96, 26));
    const press1 = prog(f, h + 22, 8) * (1 - prog(f, h + 34, 10));
    const press2 = prog(f, a + 22, 8) * (1 - prog(f, a + 34, 10));
    const sq1 = prog(f, h + 28, 8), sq2 = prog(f, a + 28, 8);
    const cards = [['/28 · 255.255.255.240', '→ 0.0.0.15'], ['/23 · 255.255.254.0', '→ 0.0.1.255'], ['/20 · 255.255.240.0', '→ 0.0.15.255']];
    const tape = ['255.255.255.255', '− 255.255.255.0', '= 0.0.0.255'];
    const CW = 415, CH = 400, CX = 620 - ex * 420, CY = 590;
    return (
      <>
        <Cap x={900} y={262} en="Wildcard = 255.255.255.255 − subnet mask" ru="двести пятьдесят пять минус маска, в каждом октете" w={900} sc={pop(f, c, 170, 12) * (1 - ex)} />
        <div style={{opacity: 1 - ex}}>
          <Pic src={M('calculator')} x={CX} y={CY} h={CH} sc={pop(f, c, 160, 12)} rot={osc(f, 2.6, 1.2)} />
          <div style={{position: 'absolute', left: CX - CW / 2 + 0.13 * CW, top: CY - CH / 2 + 0.075 * CH, width: 0.74 * CW, height: 0.17 * CH, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 14, fontFamily: MONO, ...tx(34, 900), opacity: fadeIn(f, c + 90, 4)}}>{'0.0.0.255'.slice(0, dig)}</div>
          {/* paper tape */}
          <div style={{position: 'absolute', left: 880, top: 410, width: 280, height: 210, background: '#fff', border: `4px solid ${NAVY}`, borderRadius: '8px 8px 0 0', clipPath: 'polygon(0 0,100% 0,100% 94%,90% 100%,80% 94%,70% 100%,60% 94%,50% 100%,40% 94%,30% 100%,20% 94%,10% 100%,0 94%)', opacity: soft(f, c + 2, 120), transform: `translateY(${(1 - soft(f, c + 2, 120)) * -40}px)`, padding: '14px 16px', boxSizing: 'border-box', fontFamily: MONO}}>
            {tape.map((t, i) => <div key={i} style={{...tx(25, 900, i === 2 ? COL.red : NAVY), height: 52, borderTop: i === 2 ? `3px solid ${NAVY}` : 'none', paddingTop: i === 2 ? 6 : 0, opacity: fadeIn(f, c + 8 + i * 40, 6), whiteSpace: 'pre'}}>{t}</div>)}
          </div>
        </div>
        {cards.map(([a1, a2], i) => {
          const t = prog(f, c + 150 + i * 20, 12);
          return t <= 0 ? null : <Box key={i} x={1380} y={430 + i * 130} w={380} h={108} r={16} bw={4} op={(1 - ex) * clamp01(t * 2)} style={{transform: `perspective(600px) rotateX(${(1 - t) * 90}deg)`}}>
            <div style={tx(26)}>{a1}</div><div style={tx(32, 900, COL.purple)}>{a2}</div>
          </Box>;
        })}
        {/* host */}
        <KeyCap x={720} y={380 + press1 * 126} text="host" press={press1} sc={pop(f, h, 170, 12)} />
        <div style={{position: 'absolute', left: 720, top: 585, transform: `translate(-50%,-50%) scaleY(${1 - 0.55 * sq1 + 0.55 * prog(f, h + 44, 10)})`, ...tx(74, 900, COL.purple), fontFamily: FONT, opacity: fadeIn(f, h, 6) * (1 - 0.0)}}>0.0.0.0</div>
        <Cap x={720} y={640} en="host = 0.0.0.0 (one address)" ru="один адрес" sc={pop(f, h + 40, 170, 12)} />
        <Term f={f} x={715} y={735} w={580} size={22} rows={[{t: 'access-list 10 permit host 192.168.10.10', at: h + 56}, {t: '= 192.168.10.10 0.0.0.0', at: h + 76, col: '#9AA6C2'}]} />
        {/* any */}
        <KeyCap x={1270} y={380 + press2 * 126} text="any" press={press2} sc={pop(f, a, 170, 12)} />
        <div style={{position: 'absolute', left: 1270, top: 585, transform: `translate(-50%,-50%) scaleY(${1 - 0.55 * sq2 + 0.55 * prog(f, a + 44, 10)})`, ...tx(50, 900, COL.coral), fontFamily: FONT, opacity: fadeIn(f, a, 6)}}>255.255.255.255</div>
        <Cap x={1270} y={640} en="any = every address" ru="любой адрес" sc={pop(f, a + 40, 170, 12)} />
        <Term f={f} x={1290} y={735} w={500} size={22} rows={[{t: 'access-list 11 permit any', at: a + 56}, {t: '= 0.0.0.0 255.255.255.255', at: a + 76, col: '#9AA6C2'}]} />
        <Chip x={960} y={285} en="Keywords: fewer keystrokes, easier to read" ru="короче и понятнее" col={COL.yellow} sc={pop(f, a + 30, 170, 12)} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [620, 560]], [C('b10.host'), 'point', 'neutral', [720, 520]], [C('b10.any'), 'explain', 'happy', [1270, 520]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [620, 560]], [C('b10.host'), 'think', 'think', [720, 520]], [C('b10.any', 40), 'thumb', 'happy', [1270, 520]]])),
};

/* ================= 8 config ================= */
const config: SceneDef = {
  id: 'config', tint: ['#FFE6EC', '#F9CEDB'],
  Stage: ({f}) => {
    const pl = C('b11.plan'), pa = C('b11.paste'), te = C('b11.test'), ap = C('b11.apply'), lg = C('b11.log');
    const L1 = ['access-list 1 remark Block one PC', 'access-list 1 deny host 192.168.10.10', 'access-list 1 permit any'];
    const typed = (i: number, t: string) => t.slice(0, Math.floor(t.length * clamp01((f - pl - 12 - i * 36) / 30)));
    const out = prog(f, lg - 6, 10);
    const q = prog(f, pa, 26);
    const flyX = lerp(760, 1010, q), flyY = 500 - Math.sin(q * Math.PI) * 140;
    const lampG = f >= te + 20 && f < te + 60, lampR = f >= te + 62 && f < ap - 4;
    const c1 = travel(f, [[1130, 590], [1330, 590, te + 6]], 34);
    const c2 = travel(f, [[1130, 590], [1330, 590, te + 48]], 34);
    const pl2 = prog(f, ap + 6, 24);
    const hot = prog(f, lg + 4, 90);
    const stall = f >= lg + 20;
    return (
      <>
        <div style={{opacity: 1 - out}}>
          <Cap x={620} y={300} en="Plan in a text editor + remarks" ru="пиши в редакторе, с пометками" w={560} sc={pop(f, pl, 170, 12)} op={1 - prog(f, pa - 4, 8)} />
          <Win x={620} y={500} w={470} h={250} bar={COL.purple} sc={pop(f, pl, 170, 12)} op={1 - 0.0 * pa}>
            <div style={{padding: '12px 14px', fontFamily: MONO, ...tx(18, 800)}}>
              {L1.map((t, i) => <div key={i} style={{height: 40, color: i === 0 ? '#6B8F5E' : i === 1 ? COL.red : OKG, whiteSpace: 'pre'}}>{typed(i, t)}{f >= pl + 12 + i * 36 && f < pl + 12 + i * 36 + 30 ? '▌' : ''}</div>)}
            </div>
          </Win>
          <Cap x={620} y={640} en="remark ≤ 100 characters" size={24} col={GREY} sc={pop(f, pl + 60, 170, 12)} op={1 - prog(f, ap - 4, 8)} />
        </div>
        {/* router */}
        <Pic src={L('router')} x={1010} y={520} h={200} sc={pop(f, pa - 6, 170, 12)} rot={shake(f, pa + 24, 14, 4)} />
        {f >= pa && f < pa + 30 && <div style={{position: 'absolute', left: flyX - 110, top: flyY - 40, width: 220, height: 80, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 10, padding: '6px 10px', fontFamily: MONO, ...tx(15, 800), transform: `rotate(${(1 - q) * -10}deg) scale(${1 - 0.3 * q})`, opacity: 1 - prog(f, pa + 22, 8), whiteSpace: 'pre'}}>{'access-list 1\n remark…\n deny host…'}</div>}
        <Cap x={1010} y={300} en="Copy & paste" ru="вставить в роутер" sc={pop(f, pa, 170, 12)} op={(1 - out) * (1 - prog(f, te - 4, 8))} />
        {/* test lamp */}
        <svg style={{position: 'absolute', left: 1230, top: 400, overflow: 'visible', opacity: fadeIn(f, te, 6) * (1 - out)}} width={1} height={1}>
          <rect x={-34} y={-6} width={68} height={140} rx={20} fill="#2C3550" stroke={NAVY} strokeWidth={5} />
          <circle cx={0} cy={34} r={22} fill={lampR ? COL.red : '#5A3040'} stroke={NAVY} strokeWidth={4} />
          <circle cx={0} cy={94} r={22} fill={lampG ? COL.green : '#2F5A3A'} stroke={NAVY} strokeWidth={4} />
        </svg>
        <Cap x={1230} y={334} en="Always test" ru="обязательно проверь" sc={pop(f, te, 170, 12)} op={(1 - out) * (1 - prog(f, ap - 4, 8))} />
        <Car f={f} x={c1[0]} y={c1[1]} h={96} flip pass=".5" sc={pop(f, te + 4, 170, 12)} op={f > te + 6 ? 1 - prog(f, te + 56, 8) : 1} moving={f > te + 6 && f < te + 50 ? 1 : 0} />
        <Car f={f} x={c2[0]} y={c2[1]} h={96} flip bad pass=".10" sc={pop(f, te + 46, 170, 12)} op={1 - prog(f, te + 100, 8)} moving={f > te + 48 && f < te + 80 ? 1 : 0} rot={shake(f, te + 84, 12, 5)} />
        <Check f={f} at={te + 24} x={1320} y={470} size={60} />
        <StampX f={f} at={te + 66} x={1320} y={470} size={60} out={ap - 4} />
        {/* socket + apply */}
        <Box x={1440} y={520} w={170} h={160} sc={pop(f, ap, 170, 12)} r={18} bw={5} op={1}>
          <div style={tx(34, 900)}>G0/0</div>
          <div style={{display: 'flex', gap: 6, marginTop: 4}}>
            <div style={{...tx(22, 800), background: f > ap + 40 ? COL.yellow : '#E6ECF8', border: `3px solid ${NAVY}`, borderRadius: 10, padding: '0 10px'}}>in</div>
            <div style={{...tx(22, 800), background: f > ap + 40 ? '#E6ECF8' : COL.yellow, border: `3px solid ${NAVY}`, borderRadius: 10, padding: '0 10px'}}>out</div>
          </div>
        </Box>
        {f >= ap + 6 && <Pic src={M('clipboard')} x={lerp(1050, 1440, pl2)} y={520 - Math.sin(pl2 * Math.PI) * 130} h={96} rot={(1 - pl2) * -25} sc={f > ap + 36 ? 0.8 : 1} />}
        <Cap x={1280} y={330} en="Create globally → apply to interface" ru="создал — повесил на интерфейс" w={700} sc={pop(f, ap + 4, 170, 12)} op={1 - out} />
        <Term f={f} x={960} y={655} w={1080} size={22} op={1 - out} rows={[
          {t: 'access-list number {deny | permit | remark text} source [wildcard] [log]', at: ap + 10},
          {t: 'ip access-list standard NAME', at: ap + 34},
          {t: 'interface g0/0', at: ap + 52},
          {t: ' ip access-group {number | name} {in | out}', at: ap + 64},
          {t: 'line vty 0 4 → ip access-class VTY_ACCESS in', at: ap + 82},
        ]} />
        {/* log: hot CPU */}
        <Pic src={M('cpuhot')} x={1010} y={350} h={170} sc={pop(f, lg, 170, 12)} style={{filter: `hue-rotate(${-hot * 20}deg) saturate(${1 + hot * 0.8})`}} rot={osc(f, 0.15, hot * 4)} />
        <Bar x={1010} y={640} w={280} h={34} v={hot} col={COL.red} en="CPU" op={fadeIn(f, lg + 4, 8)} />
        {f >= lg + 6 && [0, 1, 2].map((i) => { const t = ((f - lg - i * 14) % 42) / 42; return <div key={i} style={{position: 'absolute', left: 1130 + i * 18, top: 560 + t * 110, width: 74, height: 20, background: '#fff', border: `2px solid ${NAVY}`, borderRadius: 3, opacity: 1 - t, transform: `rotate(${i * 8 - 8}deg)`}} />; })}
        {[0, 1].map((i) => { const x = stall ? 1190 + i * 90 + osc(f, 0.2, 2) : lerp(1060, 1190 + i * 90, prog(f, lg + 4 + i * 10, 18)); return <Car key={i} f={f} x={x} y={705} h={84} flip tint={i * 60} sc={pop(f, lg + 6, 170, 12)} moving={stall ? 0 : 1} />; })}
        <Cap x={1010} y={795} en="log — message on a match, CPU heavy" ru="log: сообщение о совпадении, грузит процессор" w={880} sc={pop(f, lg + 12, 170, 12)} />
        <Cap x={1010} y={870} en="only for troubleshooting or an attack" ru="только при поиске атаки" size={22} col={GREY} sc={pop(f, lg + 40, 170, 12)} />
        <List f={f} a={lg + 24} x={640} y={500} w={480} size={23} rows={[['Remove: no ip access-group, then no access-list', ''], ['Default source wildcard 0.0.0.0', ''], ['Names: case sensitive, unique', ''], ['ACLs also power NAT, zone-based firewalls, VPNs', 'ACL — часть NAT, ZPF, VPN']]} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [620, 500]], [C('b11.paste'), 'point', 'neutral', [1010, 520]], [C('b11.test'), 'explain', 'neutral', [1230, 440]], [C('b11.apply'), 'point', 'happy', [1440, 520]], [C('b11.log'), 'think', 'worried', [1010, 350]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [620, 500]], [C('b11.test'), 'think', 'think', [1230, 440]], [C('b11.apply'), 'idle', 'neutral', [1440, 520]], [C('b11.log'), 'panic', 'worried', [1010, 350]]])),
};

/* ================= 9 ports ================= */
const Wagon: React.FC<{x: number; y: number; w: number; t: string; col?: string; loco?: boolean; dashed?: boolean; sc?: number; op?: number; sq?: number; f: number}> = ({x, y, w, t, col = '#fff', loco, dashed, sc = 1, op = 1, sq = 1, f}) =>
  sc <= 0.001 || op <= 0 ? null : (
    <div style={{position: 'absolute', left: x, top: y - 54, width: w, height: 108, opacity: op, transform: `scale(${sc}, ${sc * sq})`, transformOrigin: '50% 100%'}}>
      {loco && <div style={{position: 'absolute', left: 26, top: -26, width: 40, height: 34, background: '#4B5675', border: `4px solid ${NAVY}`, borderRadius: '6px 6px 0 0'}} />}
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: 90, background: col, border: `5px ${dashed ? 'dashed' : 'solid'} ${NAVY}`, borderRadius: loco ? '16px 40px 16px 16px' : 14, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: FONT, ...tx(26, 800), whiteSpace: 'pre-line', boxShadow: '0 6px 0 rgba(33,41,63,0.14)'}}>{t}</div>
      {[0.22, 0.76].map((p, i) => <div key={i} style={{position: 'absolute', left: w * p - 17, top: 74, width: 34, height: 34, borderRadius: 17, background: '#3A4566', border: `4px solid ${NAVY}`, boxSizing: 'border-box'}}><div style={{position: 'absolute', left: 11, top: 3, width: 6, height: 18, background: '#C9D0DE', borderRadius: 3, transform: `rotate(${f * 6}deg)`, transformOrigin: '3px 11px'}} /></div>)}
    </div>
  );
const ports: SceneDef = {
  id: 'ports', tint: ['#ECEAF6', '#D9D5EE'],
  Stage: ({f}) => {
    const ln = C('b12.line'), pr = C('b12.proto'), sr = C('b12.src'), ds = C('b12.dst'), pt = C('b12.port'), eq = C('b12.eq'), nu = C('b12.num');
    const W = [[250, 'access-list 100\npermit'], [110, 'tcp'], [210, '192.168.10.0\n0.0.0.255'], [120, 'any'], [130, 'eq 80'], [200, 'established\nlog']] as [number, string][];
    const starts = [ln - 10, pr, sr, ds, pt, pt + 22];
    const cols = ['#FFE3A0', '#CFE3FF', '#D8F0D2', '#F9D4D0', '#E5DBFA', '#fff'];
    let xs: number[] = [];
    let cur = 400;
    W.forEach(([w]) => { xs.push(cur); cur += w + 24; });
    const flip = f >= eq + 6 ? Math.floor((f - eq - 6) / 46) % 2 : 0;
    const wsq = f >= eq + 6 ? 1 - 0.18 * Math.abs(Math.sin(((f - eq - 6) / 46) * Math.PI)) : 1;
    const label = (i: number, en: string, ru: string) => <Cap key={i} x={xs[i] + W[i][0] / 2} y={440} en={en} ru={ru} size={26} sc={pop(f, starts[i] + 14, 170, 12)} />;
    return (
      <>
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: soft(f, ln - 12, 120)}} width={1} height={1}>
          <line x1={380} y1={672} x2={1570} y2={672} stroke={NAVY} strokeWidth={7} strokeLinecap="round" />
          {Array.from({length: 30}).map((_, i) => <line key={i} x1={394 + i * 40} y1={662} x2={394 + i * 40} y2={690} stroke="#7B6A55" strokeWidth={8} strokeLinecap="round" />)}
          <line x1={380} y1={820} x2={1570} y2={820} stroke={NAVY} strokeWidth={7} strokeLinecap="round" opacity={fadeIn(f, nu, 8)} />
        </svg>
        {W.map(([w, t], i) => {
          const q = soft(f, starts[i], 100);
          if (f < starts[i]) return null;
          const tt = i === 4 ? (flip ? 'eq www' : 'eq 80') : t;
          return <Wagon key={i} f={f} x={xs[i] + (1 - q) * 900} y={640} w={w} t={tt} col={cols[i]} loco={i === 0} dashed={i === 5} op={i === 5 ? 0.9 : 1} sq={i === 4 ? wsq : 1} />;
        })}
        {[0, 1, 2, 3, 4].map((i) => { const a = starts[i] + 22; return f >= a ? <Burst key={i} f={f} at={a} x={xs[i]} y={650} r={40} color={COL.yellow} n={6} /> : null; })}
        {label(1, 'protocol', 'протокол')}{label(2, 'source', 'откуда')}{label(3, 'destination', 'куда')}{label(4, 'port', 'порт')}
        {f >= pt + 22 && <Cap x={xs[5] + 100} y={440} en="optional" ru="по желанию" size={26} col={GREY} sc={pop(f, pt + 30, 170, 12)} />}
        <Chip x={xs[1] + 60} y={760} en="ip · tcp · udp · icmp" ru="ip = все протоколы" col="#fff" sc={pop(f, pr + 14, 170, 12)} op={1 - prog(f, nu - 4, 8)} />
        <Chip x={xs[4] - 70} y={760} en="eq = equal · neq · lt · gt" ru="равно, не равно, меньше, больше" col={COL.yellow} sc={pop(f, eq + 4, 170, 12)} op={1 - prog(f, nu - 4, 8)} />
        <Chip x={xs[4] + 60} y={528} en="eq www = eq 80" ru="имя порта или номер" col="#fff" sc={pop(f, eq + 50, 170, 12)} op={(f < nu - 4 ? 1 : 0)} />
        {/* numbers only */}
        {[['SSH', 'eq 22', 760], ['HTTPS', 'eq 443', 1190]].map(([n, v, x], i) => {
          const sA = nu + 24 + i * 50;
          const xx = (x as number) + (1 - soft(f, nu + 4 + i * 20, 100)) * 700;
          return f < nu ? null : (
            <React.Fragment key={i}>
              <Wagon f={f} x={xx - 160} y={788} w={320} t="" col="#F4F1E6" />
              <div style={{position: 'absolute', left: xx, top: 770, transform: 'translate(-50%,-50%)', background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 8, padding: '0 16px', ...tx(28, 800), fontFamily: FONT, opacity: fadeIn(f, nu + 24, 4)}}>{n}</div>
              <div style={{position: 'absolute', left: xx, top: 810, transform: `translate(-50%,-50%) scale(${f >= sA ? 1.7 - 0.7 * pop(f, sA, 240, 12) : 0})`, ...tx(34, 900, COL.red), fontFamily: FONT, border: `4px solid ${COL.red}`, borderRadius: 10, padding: '0 12px', background: 'rgba(255,255,255,0.9)'}}>{v}</div>
            </React.Fragment>
          );
        })}
        <Cap x={960} y={885} en="no port name: use the number" ru="нет имени — пиши номер" size={26} sc={pop(f, nu + 10, 170, 12)} />
        <List f={f} a={ds + 4} x={1180} y={290} w={700} size={23} rows={[['Protocol numbers: ICMP 1 · TCP 6 · UDP 17', ''], ['Protocol sets port options (TCP / UDP ports, ICMP types)', ''], ['Extended: same steps — create, then apply', ''], ['Processed in the order entered', ''], ['Named: ip access-list extended NO-FTP-ACCESS', '']]} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [600, 640]], [C('b12.proto'), 'point', 'neutral', [500, 640]], [C('b12.src'), 'point', 'neutral', [700, 640]], [C('b12.dst'), 'point', 'neutral', [900, 640]], [C('b12.port'), 'point', 'happy', [1040, 640]], [C('b12.eq'), 'explain', 'neutral', [1040, 640]], [C('b12.num'), 'explain', 'neutral', [900, 800]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [600, 640]], [C('b12.eq'), 'think', 'think', [1040, 640]], [C('b12.num'), 'hand', 'happy', [900, 800]]])),
};

/* ================= 10 estab ================= */
const estab: SceneDef = {
  id: 'estab', tint: ['#DFF0FB', '#C6E3F6'],
  Stage: ({f}) => {
    const rq = C('b13.req'), bk = C('b13.back'), es = C('b13.est'), fg = C('b13.flag'), ak = C('s05.ask'), no = C('b14.no'), fw = C('b14.fw');
    const out = 1 - prog(f, fw - 2, 12);
    const get = travel(f, [[560, 782], [1340, 782, rq + 14]], 70);
    const rep = (a: number) => travel(f, [[1390, 690], [1260, 690, a], [640, 690, a + 52]], 40);
    const r1 = rep(bk + 6), r2 = rep(fg + 20), r3 = rep(fg + 110);
    const open = (a: number) => prog(f, a + 26, 14) * (1 - prog(f, a + 66, 12));
    const op1 = Math.max(open(bk + 6), open(fg + 20), open(fg + 110));
    const hk = travel(f, [[1600, 690], [1262, 690, ak + 20], [1390, 690, no + 10], [1520, 790, no + 36]], 30, 0);
    const trash = prog(f, no + 36, 12);
    const hOp = 1 - prog(f, no + 52, 10);
    return (
      <>
        <TermCard f={f} at={es} out={fw - 4} term="TCP established" def="Lets inside traffic out and its replies back in" ru="ответ на твой запрос — можно" small hl={[['replies back in', es + 20]]} />
        <div style={{opacity: out}}>
          <Cap x={520} y={330} en="Inside LAN" ru="192.168.10.0/24" sc={pop(f, rq, 170, 12)} />
          <Cap x={1430} y={330} en="Internet" ru="веб-сервер" sc={pop(f, rq, 170, 12)} />
          <Road x1={440} x2={1500} y={715} h={60} f={f} op={soft(f, rq, 120)} />
          <Road x1={440} x2={1500} y={805} h={60} f={f} op={soft(f, rq, 120)} />
          <Pic src={P('l02_7')} x={520} y={520} h={230} sc={pop(f, rq, 150, 13)} />
          <Ic n="cloud" x={1430} y={480} s={380} op={0.85 * soft(f, rq, 120)} />
          <Pic src={P('l14_1')} x={1430} y={520} h={220} sc={pop(f, rq, 150, 13)} />
          <Pic src={P('l14_3')} x={900} y={560} h={230} sc={pop(f, rq + 4, 150, 13)} />
          <Barrier x={1010} y={688} h={190} flip={false} open={op1} sc={pop(f, rq + 8, 150, 13)} wob={op1 < 0.05 ? osc(f, 1.6, 1) : 0} />
          <Cap x={620} y={850} en="out: allowed" ru="наружу — можно" size={24} col={OKG} sc={pop(f, rq + 10, 170, 12)} />
          <Car f={f} x={get[0]} y={get[1]} h={100} flip pass={'GET\npage'} sc={pop(f, rq + 4, 170, 12)} op={1 - prog(f, rq + 96, 10)} moving={f < rq + 84 ? 1 : 0} />
          {[[r1, bk + 6], [r2, fg + 20], [r3, fg + 110]].map(([p, a], i) => <Car key={i} f={f} x={(p as [number, number])[0]} y={(p as [number, number])[1]} h={100} pass="data" flag={i === 0 ? 'ACK' : i === 1 ? 'ACK' : 'RST'} sc={pop(f, a as number, 170, 12)} op={1 - prog(f, (a as number) + 94, 8)} moving={f > (a as number) + 4 ? 1 : 0} />)}
          <Chip x={1100} y={420} en="ACK or RST set = existing connection" ru="флаг уже открытого соединения" col="#fff" sc={pop(f, fg, 170, 12)} op={1 - prog(f, ak, 8)} />
          <Cap x={920} y={372} en="established — only replies to your own requests" ru="пускает только ответы" w={700} sc={pop(f, es + 30, 170, 12)} op={1 - prog(f, fg - 4, 8)} />
          {/* hacker */}
          <Car f={f} x={hk[0]} y={hk[1] - 6 * trash} h={100} pass="no flag" bad mask sc={pop(f, ak + 20, 170, 12) * (1 - 0.5 * trash)} op={hOp} moving={f < no + 6 ? 1 : 0} rot={shake(f, no + 4, 12, 7)} />
          <Pic src={L('hacker')} x={hk[0] + 4} y={hk[1] - 94} h={80} sc={pop(f, ak + 24, 170, 12) * (1 - 0.5 * trash)} op={hOp} />
          <Pic src={P('l04_5')} x={1520} y={800} h={120} sc={pop(f, no, 170, 12)} />
          <Verdict f={f} at={no + 6} x={1180} y={560} t="DENY" out={fw - 6} />
        </div>
        <Chip x={960} y={285} en="Basic stateful firewall — 1st generation, TCP only" ru="простейший stateful firewall" col={COL.yellow} sc={pop(f, fw + 4, 170, 12)} size={30} />
        <Term f={f} x={960} y={360} w={1160} size={24} title="R1(config)#" rows={[
          {t: 'ip access-list extended SURFING', at: fw + 14},
          {t: ' permit tcp 192.168.10.0 0.0.0.255 any eq www', at: fw + 30},
          {t: 'ip access-list extended BROWSING', at: fw + 46},
          {t: ' permit tcp any 192.168.10.0 0.0.0.255 established', at: fw + 62},
          {t: 'show access-lists  →  permit tcp any … established (369 matches)', at: fw + 80, col: '#9AE6B4'},
        ]} />
        <Cap x={960} y={640} en="SURFING in on the inside · BROWSING out on G0/0/0" ru="ACL 110 пускает свой трафик наружу, ACL 120 — только ответы внутрь" w={1100} size={26} sc={pop(f, fw + 50, 170, 12)} />
        <Cap x={960} y={760} en="Without established: everything allowed both ways" ru="без него пропустит всё" size={26} col={COL.red} sc={pop(f, fw + 96, 170, 12)} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [520, 520]], [C('b13.back'), 'point', 'neutral', [1260, 690]], [C('b13.est'), 'explain', 'neutral', [1010, 560]], [C('b13.flag'), 'point', 'happy', [1180, 440]], [C('s05.ask'), 'idle', 'neutral', [1262, 690]], [C('b14.no'), 'point', 'neutral', [1262, 690]], [C('b14.fw'), 'explain', 'happy', [960, 400]]])),
  stu: (f) => S(act(f, [[0, 'thumb', 'happy', [560, 782]], [C('b13.est'), 'idle', 'neutral', [1010, 560]], [C('s05.ask'), 'think', 'think', [1262, 690]], [C('b14.no'), 'shrug', 'surprised', [1262, 690]], [C('b14.no', 40), 'thumb', 'happy', [1520, 790]], [C('b14.fw'), 'idle', 'neutral', [960, 400]]])),
};

/* ================= 11 modify ================= */
const modify: SceneDef = {
  id: 'modify', tint: ['#FFF8E6', '#FBEBC4'],
  Stage: ({f}) => {
    const ty = C('s06.typo'), tx0 = C('b15.text'), tl2 = C('b15.tail'), sq = C('b15.seq'), no = C('b15.no');
    const cp = travel(f, [[900, 540], [1250, 540, tx0], [800, 540, sq]], 24);
    const flash = Math.floor(f / 8) % 2 === 0;
    const wrong = (
      <span>10 deny <span style={{color: COL.red, background: flash ? '#FFD3D0' : 'transparent', borderRadius: 4}}>19</span>.168.10.10</span>
    );
    const rowsA: CRow[] = [
      {t: '', node: wrong, at: ty + 6, out: tx0 + 100, slot: 0},
      {t: '20 permit 192.168.10.0 0.0.0.255', at: ty + 18, out: tx0 + 100, slot: 1},
    ] as CRow[];
    const rowsB: CRow[] = [
      {t: '10 deny 192.168.10.10', col: COL.red, at: tx0 + 150, slot: 0, out: tl2 - 4},
      {t: '20 permit 192.168.10.0 0.0.0.255', col: OKG, at: tx0 + 160, out: tl2 - 4, slot: 1},
    ];
    const rowsC: CRow[] = [
      {t: '', node: wrong, at: tl2 + 4, out: sq - 4, slot: 0},
      {t: '20 permit 192.168.10.0 0.0.0.255', at: tl2 + 12, out: sq - 4, slot: 1},
      {t: '10 deny 192.168.10.10', col: COL.red, at: tl2 + 28, slot: 2, out: sq - 4},
      {t: '20 permit 192.168.10.0 0.0.0.255', col: OKG, at: tl2 + 38, slot: 3, out: sq - 4},
    ];
    const rowsD: CRow[] = [
      {t: '', node: wrong, at: sq + 2, out: no + 36, slot: 0},
      {t: '20 permit 192.168.10.0 0.0.0.255', at: sq + 10, slot: 1},
    ];
    const rowsE: CRow[] = [{t: '10 deny host 192.168.10.10', col: COL.red, at: no + 50, slot: 0}];
    const eraser = prog(f, no + 6, 30);
    const copy = prog(f, tx0 + 12, 28), back = prog(f, tx0 + 120, 28);
    const fixed = f >= tx0 + 64;
    return (
      <>
        <Cam f={f} k={[[ty, {s: 1.08}], [sq - 4, {s: 1}]]} d={26}>
          <Clip x={cp[0]} y={cp[1]} w={640} h={470} f={f} rows={[...rowsA, ...rowsB, ...rowsC, ...rowsD, ...rowsE]} sc={pop(f, ty - 4, 150, 13)} rot={shake(f, ty + 10, 14, 2)} size={21} />
          {/* strike on old rows */}
          {f >= tx0 + 84 && f < tx0 + 104 && [0, 1].map((i) => <div key={i} style={{position: 'absolute', left: cp[0] - 235, top: cp[1] - 235 + 470 * [0.31, 0.43][i] - 3, width: 470 * prog(f, tx0 + 84 + i * 6, 8), height: 7, background: COL.red, borderRadius: 4}} />)}
          {/* text editor */}
          <Win x={600} y={540} w={470} h={290} bar={COL.purple} sc={pop(f, tx0, 170, 12)} op={1 - prog(f, tl2 - 6, 8)}>
            <div style={{padding: '14px 16px', fontFamily: MONO, ...tx(20, 800)}}>
              <div style={{height: 46, whiteSpace: 'pre'}}>{fixed ? <span>10 deny <span style={{background: '#CFF0C8'}}>192</span>.168.10.10</span> : wrong}</div>
              <div style={{height: 46, whiteSpace: 'pre'}}>20 permit 192.168.10.0 0.0.0.255</div>
            </div>
          </Win>
          {f >= tx0 + 12 && f < tx0 + 40 && <div style={{position: 'absolute', left: lerp(cp[0] - 120, 520, copy) , top: lerp(cp[1] - 60, 520, copy) - Math.sin(copy * Math.PI) * 120, width: 200, height: 70, background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 8, transform: `rotate(${(1 - copy) * 10}deg) scale(${1 - 0.25 * copy})`}} />}
          {f >= tx0 + 120 && f < tx0 + 150 && <div style={{position: 'absolute', left: lerp(520, cp[0] - 120, back), top: lerp(520, cp[1] - 60, back) - Math.sin(back * Math.PI) * 120, width: 200, height: 70, background: '#E8F8E6', border: `3px solid ${NAVY}`, borderRadius: 8, transform: `rotate(${back * 8}deg)`}} />}
          <Cap x={600} y={290} en="Text editor method" ru="скопируй, исправь, удали старое, вставь" w={640} sc={pop(f, tx0 + 2, 170, 12)} op={1 - prog(f, tl2 - 6, 8)} />
          {f >= tx0 + 84 && f < tl2 - 8 && <div style={{position: 'absolute', left: 1250, top: 800, transform: `translate(-50%,-50%) scale(${pop(f, tx0 + 84, 200, 12)})`, background: '#1B2236', border: `4px solid ${NAVY}`, borderRadius: 14, padding: '6px 18px', fontFamily: MONO, ...tx(24, 800, '#fff')}}><span style={{color: COL.yellow}}>no access-list</span> 1</div>}
          {/* tail replay */}
          <StampX f={f} at={tl2 + 50} x={cp[0] + 220} y={cp[1] + 70} size={110} out={sq - 4} />
          <Chip x={cp[0]} y={282} en="Paste only appends — new lines go to the bottom" ru="иначе добавится в конец" col="#FFE1DF" sc={pop(f, tl2 + 6, 170, 12)} op={(f >= sq - 4 ? 0 : 1)} />
          {/* sequence numbers */}
          {[0, 1].map((i) => <div key={i} style={{position: 'absolute', left: 800 - 350, top: 540 - 235 + 470 * [0.31, 0.43][i] - 24, width: 50, height: 48, borderRadius: 24, background: COL.yellow, border: `3px solid ${NAVY}`, ...tx(24, 900), display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, sq + 12 + i * 10, 200, 12)})`, opacity: f >= no + 8 && i === 0 ? 1 - prog(f, no + 8, 10) : 1}}>{[10, 20][i]}</div>)}
          <Cap x={800} y={250} en="Sequence numbers" ru="номера строк" sc={pop(f, sq + 4, 170, 12)} op={f >= no ? 0 : 1} />
          <Pic src={M('eraser')} x={lerp(520, 1080, eraser)} y={540 - 235 + 470 * 0.31 + 4} h={130} rot={-18 + Math.sin(eraser * 28) * 8} sc={f >= no + 4 && f < no + 44 ? 1 : 0} />
        </Cam>
        <Note x={900} y={812} en="shown by show access-lists, not by show running-config" ru="видны в show access-lists" sc={pop(f, sq + 26, 170, 12)} op={1 - prog(f, no, 8)} />
        <Term f={f} x={1330} y={300} w={460} size={22} rows={[{t: 'ip access-list standard 1', at: no + 30}, {t: ' no 10', at: no + 46}, {t: ' 10 deny host 192.168.10.10', at: no + 62}]} />
        <Cap x={1330} y={510} en="Can't overwrite a number — delete it first" ru="поверх нельзя: сначала удали" w={470} sc={pop(f, no + 70, 170, 12)} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'idle', 'worried', [900, 540]], [C('b15.text'), 'explain', 'neutral', [600, 540]], [C('b15.tail'), 'point', 'worried', [1250, 540]], [C('b15.seq'), 'explain', 'neutral', [800, 540]], [C('b15.no'), 'point', 'neutral', [800, 540]], [C('b15.no', 110), 'cheer', 'happy', [900, 540]]])),
  stu: (f) => S(act(f, [[0, 'panic', 'worried', [900, 540]], [C('b15.text'), 'idle', 'worried', [600, 540]], [C('b15.seq'), 'think', 'think', [800, 540]], [C('b15.no', 100), 'thumb', 'happy', [900, 540]]])),
};

/* ================= 12 place ================= */
const place: SceneDef = {
  id: 'place', tint: ['#E4F8E6', '#CDEFD2'],
  Stage: ({f}) => {
    const st = C('b16.std'), wy = C('b16.why'), ex = C('b16.ext'), sv = C('b16.save'), sm = C('s07.sum'), ct = C('b17.ctrl'), ea = C('b17.easy');
    const RY = 640;
    const Truck: React.FC<{x: number; y: number; flip?: boolean; tint?: number; op?: number; sc?: number; label?: string; rot?: number}> = ({x, y, tint, op = 1, sc = 1, label, rot = 0}) => (
      <div style={{position: 'absolute', left: x, top: y, opacity: op, transform: `rotate(${rot}deg) scale(${sc})`}}>
        <Pic src={L('truck')} x={0} y={0} h={100} flip style={tint !== undefined ? {filter: `hue-rotate(${tint}deg)`} : undefined} />
        {label && <div style={{position: 'absolute', left: 0, top: -72, transform: 'translate(-50%,0)', background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 8, padding: '0 8px', whiteSpace: 'nowrap', fontFamily: FONT, ...tx(20, 800)}}>{label}</div>}
      </div>
    );
    // truck 1 (to A)
    const t1 = f < wy ? travel(f, [[580, RY - 20], [1230, RY - 20, st + 10]], 60) : f < ex ? travel(f, [[580, RY - 20], [640, RY - 20, wy + 6]], 30) : travel(f, [[580, RY - 20], [640, RY - 20, ex + 10]], 30);
    // truck 2 (to B) and 3
    const t2 = f < wy ? [0, 0] : f < ex ? travel(f, [[470, RY - 20], [640, RY - 20, wy + 36]], 24) : travel(f, [[470, RY - 20], [1260, RY - 20, ex + 34], [1420, 740, ex + 76]], 60);
    const t3 = f < wy ? [0, 0] : f < ex ? travel(f, [[470, RY - 20], [640, RY - 20, wy + 66]], 24) : travel(f, [[470, RY - 20], [1500, RY - 20, ex + 54]], 90);
    const gauge = f >= sv ? 0.14 + osc(f, 2, 0.02) : 0.5;
    return (
      <>
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: soft(f, st - 8, 120)}} width={1} height={1}>
          <path d={`M 540 ${RY} L 1290 ${RY}`} stroke={NAVY} strokeWidth={66} strokeLinecap="round" />
          <path d={`M 1290 ${RY} Q 1400 ${RY} 1430 520 L 1440 500`} stroke={NAVY} strokeWidth={66} strokeLinecap="round" fill="none" />
          <path d={`M 1290 ${RY} Q 1400 ${RY} 1430 740 L 1440 760`} stroke={NAVY} strokeWidth={66} strokeLinecap="round" fill="none" />
          <path d={`M 540 ${RY} L 1290 ${RY}`} stroke="#8E98AE" strokeWidth={56} strokeLinecap="round" />
          <path d={`M 1290 ${RY} Q 1400 ${RY} 1430 520 L 1440 500`} stroke="#8E98AE" strokeWidth={56} strokeLinecap="round" fill="none" />
          <path d={`M 1290 ${RY} Q 1400 ${RY} 1430 740 L 1440 760`} stroke="#8E98AE" strokeWidth={56} strokeLinecap="round" fill="none" />
          <line x1={560} y1={RY} x2={1280} y2={RY} stroke="#fff" strokeWidth={4} strokeDasharray="26 22" strokeDashoffset={-f * 0.5} />
        </svg>
        <Pic src={P('l13_6')} x={450} y={540} h={210} sc={pop(f, st - 6, 150, 13)} />
        <Cap x={450} y={400} en="Source" ru="192.168.10.0/24" size={24} sc={pop(f, st, 170, 12)} />
        <Pic src={P('l02_2')} x={1500} y={440} h={170} sc={pop(f, st - 4, 150, 13)} />
        <Cap x={1500} y={338} en="A 192.168.30.0/24" size={24} sc={pop(f, st, 170, 12)} />
        <Pic src={P('l02_2')} x={1500} y={770} h={140} sc={pop(f, st - 2, 150, 13)} />
        <Cap x={1500} y={850} en="B 192.168.31.0/24" size={24} sc={pop(f, st, 170, 12)} />
        {[[700, 'R1'], [960, 'R2'], [1200, 'R3']].map(([x, n], i) => <React.Fragment key={i}><Barrier x={x as number} y={RY - 52} h={96} sc={pop(f, st + i * 4, 150, 13)} /><Chip x={x as number} y={RY - 128} en={n as string} col="#fff" size={24} sc={pop(f, st + 4 + i * 4, 170, 12)} /></React.Fragment>)}
        {/* guards */}
        <Pic src={M('guard')} x={f < wy ? 1330 : f < ex ? 790 : 790} y={RY - 40} h={160} bottom sc={pop(f, st + 20, 170, 13)} flip={f >= wy} rot={shake(f, wy + 4, 12, 4)} />
        <Chip x={1230} y={400} en="R3 G0/0/0 out" ru="standard — у получателя" col={COL.yellow} sc={pop(f, st + 30, 170, 12)} op={1 - prog(f, wy, 8)} />
        <Chip x={790} y={RY - 252} en="standard at R1" ru="так нельзя" col="#FFE1DF" sc={pop(f, wy + 14, 170, 12)} op={(1 - prog(f, ex - 4, 8))} />
        <Chip x={790} y={RY - 252} en="extended at R1 G0/0/1 in" ru="deny Telnet + FTP → 192.168.30.0" col={COL.yellow} sc={pop(f, ex + 8, 170, 12)} op={1 - prog(f, sm - 4, 8)} />
        <Pass x={790} y={RY - 330} w={330} size={22} rows={[['To', '192.168.30.0'], ['Port', 'Telnet / FTP']]} sc={pop(f, ex + 14, 170, 12)} op={1 - prog(f, sv, 8)} />
        {/* trucks */}
        <Truck x={t1[0]} y={t1[1]} label={f >= st ? 'A' : undefined} sc={pop(f, st - 4, 170, 12)} op={f >= ex + 50 ? 1 - prog(f, ex + 60, 8) : 1} />
        {f >= wy && <Truck x={t2[0]} y={t2[1]} tint={120} label="B" op={f < ex ? 1 : 1} />}
        {f >= wy && <Truck x={t3[0]} y={t3[1]} tint={250} label="?" />}
        <StampX f={f} at={st + 78} x={1290} y={RY - 90} size={90} out={wy - 2} />
        <StampX f={f} at={wy + 24} x={740} y={RY - 104} size={80} out={ex - 2} />
        <StampX f={f} at={wy + 52} x={740} y={RY - 40} size={80} out={ex - 2} />
        <StampX f={f} at={wy + 80} x={740} y={RY + 40} size={80} out={ex - 2} />
        <Cap x={960} y={800} en="Standard → near destination" ru="стандартный — у получателя" sc={pop(f, st + 40, 170, 12)} op={1 - prog(f, wy - 4, 8)} />
        <Cap x={900} y={800} en="Near the source it blocks the sender from every network" ru="у источника отрежет отправителя от всех; S0/1/1 in заблокировал бы и .31" w={1000} sc={pop(f, wy + 8, 170, 12)} op={1 - prog(f, ex - 4, 8)} />
        <Cap x={900} y={800} en="Extended → near source" ru="расширенный — у источника: в сети нет лишнего мусора" w={1000} sc={pop(f, ex + 4, 170, 12)} op={1 - prog(f, ct, 8)} />
        <Gauge f={f} x={1080} y={400} r={70} v={gauge} en="Bandwidth" ru="мусор не едет по сети" sc={pop(f, sv, 170, 12) * (1 - prog(f, sm, 8))} />
        {/* chips */}
        <Chip x={1100} y={300} en="Standard = destination" col={COL.blue} tc="#fff" sc={pop(f, sm + 12, 180, 12)} op={1 - prog(f, ct - 2, 8)} />
        <Chip x={1100} y={366} en="Extended = source" col={COL.purple} tc="#fff" sc={pop(f, sm + 26, 180, 12)} op={1 - prog(f, ct - 2, 8)} />
        <Chip x={640} y={290} en="Organizational control" ru="чей роутер" col="#fff" sc={pop(f, ct + 4, 180, 12)} />
        <Chip x={1010} y={290} en="Bandwidth" ru="канал" col="#fff" sc={pop(f, ct + 26, 180, 12)} />
        <Chip x={1330} y={290} en="Ease of configuration" ru="что проще настроить" col="#fff" sc={pop(f, ea, 180, 12)} />
        <Chip x={1200} y={RY + 96} en="Company B — not ours" col="#FFE1DF" sc={pop(f, ct + 12, 180, 12)} />
        <Note x={880} y={842} en="Destination: easier, but wastes bandwidth" ru="у каждого источника: экономит канал, но много списков" sc={pop(f, ea + 20, 170, 12)} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [1330, 600]], [C('b16.why'), 'point', 'worried', [790, 600]], [C('b16.ext'), 'point', 'happy', [790, 600]], [C('b16.save'), 'explain', 'neutral', [1000, 480]], [C('s07.sum'), 'idle', 'happy', [1100, 330]], [C('b17.ctrl'), 'point', 'neutral', [800, 290]], [C('b17.easy'), 'explain', 'neutral', [1330, 290]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [1330, 600]], [C('b16.why'), 'panic', 'surprised', [790, 600]], [C('b16.save'), 'idle', 'neutral', [1000, 480]], [C('s07.sum'), 'hand', 'proud', [1100, 330]], [C('b17.ctrl'), 'think', 'think', [800, 290]], [C('b17.easy'), 'thumb', 'happy', [1330, 290]]])),
};

/* ================= 13 spoof ================= */
const TrapDoor: React.FC<{x: number; y: number; open: number}> = ({x, y, open}) => (
  <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible'}} width={1} height={1}>
    <rect x={-84} y={-8} width={168} height={40} rx={8} fill="#2C3550" stroke={NAVY} strokeWidth={5} opacity={open > 0.05 ? 1 : 0} />
    <g transform={`rotate(${open * 78} -80 12)`}><rect x={-82} y={2} width={82} height={20} rx={5} fill="#B0B9CC" stroke={NAVY} strokeWidth={4} /></g>
    <g transform={`rotate(${-open * 78} 80 12)`}><rect x={0} y={2} width={82} height={20} rx={5} fill="#B0B9CC" stroke={NAVY} strokeWidth={4} /></g>
  </svg>
);
const spoof: SceneDef = {
  id: 'spoof', tint: ['#FFEFDD', '#FBD8BA'],
  Stage: ({f}) => {
    const sp = C('b18.spoof'), ed = C('b18.edge'), li = C('b18.list'), on = C('b18.only');
    const TX = 840, RY = 690;
    const open = prog(f, ed, 14) * (1 - prog(f, on - 6, 10));
    const c1 = travel(f, [[380, RY - 30], [TX, RY - 30, sp + 14], [TX, RY + 60, ed + 22]], 40);
    const fall = (a: number) => ({sc: 1 - 0.4 * prog(f, a + 14, 14), op: 1 - prog(f, a + 22, 8)});
    const PASS = ['0.0.0.0', '255.255\n.255.255', '127.0.\n0.1', '169.254\n.x.x', '10.x.x.x', '224.x.\nx.x'];
    const car = (i: number) => {
      const a = li + i * 15;
      const p = travel(f, [[380, RY - 30], [TX, RY - 30, a], [TX, RY + 70, a + 26]], 24);
      return {a, p};
    };
    const service = (a: number, y: number) => travel(f, [[400, RY - 30], [1000, RY - 30, a], [1500, RY - 30, a + 40]], 34);
    const sv1 = service(on + 14, 0), sv2 = service(on + 54, 0);
    return (
      <>
        <Road x1={380} x2={1580} y={RY} h={62} f={f} op={soft(f, sp - 6, 120)} />
        <Ic n="cloud" x={500} y={460} s={300} op={soft(f, sp - 6, 120)} />
        <Cap x={500} y={738} en="Internet" ru="интернет" size={26} sc={pop(f, sp, 170, 12)} />
        <Pic src={P('l14_3')} x={780} y={520} h={220} sc={pop(f, sp, 150, 13)} />
        <TrapDoor x={TX} y={RY - 14} open={open} />
        <Pic src={P('l04_5')} x={TX} y={820} h={110} sc={pop(f, ed - 4, 170, 12)} rot={shake(f, ed + 30, 10, 4)} />
        <Pic src={P('l02_2')} x={1500} y={560} h={170} sc={pop(f, sp, 150, 13)} />
        <Cap x={1500} y={725} en="LAN" ru="локальная сеть" size={24} sc={pop(f, sp + 4, 170, 12)} />
        <Car f={f} x={c1[0]} y={c1[1]} h={110} flip pass={'From\n10.0.0.7'} bad mask sc={pop(f, sp, 170, 12) * (f >= ed + 22 ? fall(ed + 22 - 14).sc : 1)} op={f >= ed + 22 ? 1 - prog(f, ed + 44, 8) : 1} moving={f < ed + 22 ? 1 : 0} />
        <Burst f={f} at={ed + 46} x={TX} y={RY + 60} r={50} color={COL.red} />
        {Array.from({length: 6}).map((_, i) => { const {a, p} = car(i); return f < a ? null : <Car key={i} f={f} x={p[0]} y={p[1]} h={96} flip pass={PASS[i]} bad mask sc={pop(f, a, 170, 12) * (1 - 0.4 * prog(f, a + 36, 14))} op={1 - prog(f, a + 46, 8)} moving={f < a + 26 ? 1 : 0} />; })}
        <Cap x={960} y={268} en="IP spoofing — fake source address" ru="подделка адреса отправителя" w={900} sc={pop(f, sp + 2, 170, 12)} op={1 - prog(f, ed - 4, 8)} />
        <Cap x={960} y={268} en="Inbound ACL on the internet interface (S0/0/0)" ru="вход из интернета" w={1000} sc={pop(f, ed + 4, 170, 12)} op={1 - prog(f, on - 4, 8)} />
        <Cap x={960} y={268} en="Permit only needed services — control & monitor them" ru="пускай только нужные службы" w={1100} sc={pop(f, on + 2, 170, 12)} />
        <Chip x={1200} y={360} en="Most DoS attacks use spoofing" ru="основа большинства DoS" col={COL.yellow} sc={pop(f, sp + 40, 170, 12)} op={1 - prog(f, li - 4, 8)} />
        <div style={{opacity: 1 - prog(f, on - 4, 8)}}><Paged f={f} x={1200} y={490} w={470} size={24} pages={[
          {at: li, title: 'Not allowed from outside', col: COL.red, rows: [['0.0.0.0', 'все нули'], ['255.255.255.255', 'broadcast'], ['127.0.0.0/8', 'local host (loopback)']]},
          {at: li + 56, title: 'Not allowed from outside', col: COL.red, rows: [['169.254.0.0/16', 'APIPA'], ['10 / 172.16 / 192.168', 'private (RFC 1918)'], ['224.0.0.0/4', 'multicast']]},
        ]} /></div>
        <div style={{opacity: 1 - prog(f, on - 4, 8)}}>
          <Term f={f} x={1230} y={745} w={540} size={22} title="ACL 150" rows={[{t: 'deny ip 127.0.0.0 0.255.255.255 any', at: li + 24}, {t: 'deny ip host 255.255.255.255 any', at: li + 44}]} />
        </div>
        {/* only: green door and tagged cars */}
        <Pic src={P('l15_2')} x={1010} y={585} h={170} sc={pop(f, on, 170, 12)} />
        <Chip x={1260} y={470} en="DNS · SMTP · FTP" ru="к серверу 192.168.20.2" col="#DDF3D6" sc={pop(f, on + 6, 170, 12)} />
        <Chip x={1260} y={555} en="SSH · syslog · SNMP" ru="только админу с 200.5.5.5" col="#DDF3D6" sc={pop(f, on + 30, 170, 12)} />
        <Note x={1190} y={392} en="LAN side G0/0: only 192.168.1.0/24 sources (ACL 105)" ru="внутри: только свои адреса" size={22} sc={pop(f, on + 60, 170, 12)} />
        {f >= on + 14 && <><Car f={f} x={sv1[0]} y={sv1[1]} h={96} flip pass="DNS" sc={1} op={1 - prog(f, on + 58, 8)} moving={1} /><Chip x={sv1[0]} y={sv1[1] - 78} en="DNS" col="#DDF3D6" size={22} op={1 - prog(f, on + 58, 8)} /></>}
        {f >= on + 54 && <><Car f={f} x={sv2[0]} y={sv2[1]} h={96} flip pass="SSH" tint={80} sc={1} op={1 - prog(f, on + 98, 8)} moving={1} /><Chip x={sv2[0]} y={sv2[1] - 78} en="SSH" col="#DDF3D6" size={22} op={1 - prog(f, on + 98, 8)} /></>}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [500, 560]], [C('b18.edge'), 'point', 'neutral', [840, 700]], [C('b18.list'), 'explain', 'neutral', [840, 700]], [C('b18.only'), 'point', 'happy', [1100, 560]], [C('b18.only', 60), 'explain', 'happy', [1230, 450]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [500, 560]], [C('b18.spoof'), 'panic', 'surprised', [500, 560]], [C('b18.list'), 'panic', 'surprised', [840, 700]], [C('b18.only'), 'thumb', 'happy', [1100, 560]]])),
};

/* ================= 14 icmp ================= */
const Env: React.FC<{x: number; y: number; t: string; col?: string; sc?: number; op?: number; rot?: number; grey?: boolean; flip?: boolean}> = ({x, y, t, col = '#fff', sc = 1, op = 1, rot = 0, grey, flip}) =>
  sc <= 0.001 || op <= 0 ? null : (
    <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, opacity: op, transform: `rotate(${rot}deg) scale(${sc})`}}>
      <Pic src={P('l12_8')} x={0} y={0} h={72} flip={flip} style={grey ? {filter: 'grayscale(1)'} : undefined} />
      <div style={{position: 'absolute', left: 0, top: -58, transform: 'translate(-50%,0)', background: col, border: `3px solid ${NAVY}`, borderRadius: 10, padding: '0 10px', whiteSpace: 'nowrap', fontFamily: FONT, ...tx(22, 800)}}>{t}</div>
    </div>
  );
const Remote: React.FC<{x: number; y: number; sc?: number; dark?: number; f: number}> = ({x, y, sc = 1, dark = 0, f}) =>
  sc <= 0.001 ? null : (
    <svg style={{position: 'absolute', left: x - 70, top: y - 160, overflow: 'visible', transform: `scale(${sc})`, filter: `brightness(${1 - 0.55 * dark})`}} width={140} height={320}>
      <line x1={70} y1={20} x2={70} y2={-60} stroke={NAVY} strokeWidth={9} strokeLinecap="round" /><circle cx={70} cy={-64} r={12} fill={COL.red} stroke={NAVY} strokeWidth={5} />
      <rect x={14} y={20} width={112} height={290} rx={30} fill="#2C3550" stroke={NAVY} strokeWidth={6} />
      <rect x={32} y={44} width={76} height={50} rx={10} fill="#9AE6B4" stroke={NAVY} strokeWidth={4} />
      {[0, 1, 2].map((r) => [0, 1].map((c) => <circle key={r * 2 + c} cx={48 + c * 44} cy={130 + r * 46} r={16} fill={[COL.red, COL.yellow, COL.green, COL.blue, COL.purple, COL.coral][r * 2 + c]} stroke={NAVY} strokeWidth={4} />))}
      <text x={70} y={84} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill={NAVY}>SNMP</text>
    </svg>
  );
const icmp: SceneDef = {
  id: 'icmp', tint: ['#E6EDF6', '#D1DCEC'],
  Stage: ({f}) => {
    const pg = C('b19.ping'), rd = C('b19.redir'), bl = C('b19.block'), nd = C('b19.need'), sn = C('s08.snmp'), ac = C('b20.acl'), of = C('b20.off');
    const IN = 420, OUT = 640, X0 = 650, X1 = 1150;
    const belts = 1 - prog(f, sn - 4, 10);
    const belt = (y: number, dir: number, label: string, col: string) => (
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: soft(f, pg - 10, 120) * belts}} width={1} height={1}>
        <rect x={X0} y={y - 28} width={X1 - X0} height={56} rx={28} fill="#59647E" stroke={NAVY} strokeWidth={6} />
        {Array.from({length: 12}).map((_, i) => { const px = X0 + 40 + ((i * 44 + dir * f * 1.6) % 480 + 480) % 480; return <path key={i} d={`M ${px} ${y - 12} l ${dir * 14} 12 l ${-dir * 14} 12`} stroke="#B9C3DA" strokeWidth={5} fill="none" strokeLinecap="round" />; })}
        <rect x={X1 + 10} y={y - 22} width={70} height={44} rx={12} fill={col} stroke={NAVY} strokeWidth={4} />
        <text x={X1 + 45} y={y + 9} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill="#fff">{label}</text>
      </svg>
    );
    const echo = travel(f, [[1130, IN - 18], [690, IN - 18, pg + 8]], 80);
    const flood = (i: number) => travel(f, [[1130, IN - 18], [700 + (i % 3) * 30, IN - 18 - Math.floor(i / 3) * 22, pg + 100 + i * 8]], 40);
    const redT = travel(f, [[1130, IN - 18], [700, IN - 18, rd + 4], [560, IN - 18, bl - 30]], 70);
    const arm = (a: number, dir: number) => Math.sin(prog(f, a, 16) * Math.PI) * 70 * dir;
    const armIn = f >= bl ? arm(bl + 10, 1) : 0;
    const swing = f >= bl ? Math.min(1, prog(f, bl + 8, 10)) * (1 - prog(f, bl + 26, 10)) : 0;
    const e1 = travel(f, [[900, IN - 18], [900, 540, bl + 16]], 18);
    const goIn = travel(f, [[1130, IN - 18], [640, IN - 18, nd]], 70);
    const goOut = travel(f, [[660, OUT - 18], [1130, OUT - 18, nd + 10]], 70);
    const grey = travel(f, [[660, OUT - 18], [900, OUT - 18, nd + 34], [900, 560, nd + 62]], 36);
    const radar = (f - pg - 70) / 40;
    return (
      <>
        {belt(IN, -1, 'IN', COL.blue)}{belt(OUT, 1, 'OUT', COL.teal)}
        <Zone f={f} at={pg - 8} x={510} y={540} w={250} h={430} en="LAN" ru="сеть" col={COL.green} op={belts} />
        {[[470, 480], [570, 480], [470, 580]].map(([x, y], i) => <Ic key={i} n="laptop" x={x} y={y} s={78} op={(f >= pg + 76 + i * 10 ? 1 : 0.2) * belts} sc={pop(f, pg, 170, 12)} />)}
        {radar > 0 && radar < 1 && [0, 1].map((i) => { const q = clamp01(radar - i * 0.2); return q <= 0 ? null : <svg key={i} style={{position: 'absolute', left: 600, top: IN, overflow: 'visible', opacity: 1 - q}} width={1} height={1}><circle r={30 + q * 190} fill="none" stroke={COL.green} strokeWidth={6} /></svg>; })}
        {/* signpost + hacker */}
        <svg style={{position: 'absolute', left: 560, top: 640, overflow: 'visible', opacity: soft(f, rd - 4, 120) * belts}} width={1} height={1}>
          <rect x={-6} y={-50} width={12} height={110} fill="#8B6B4A" stroke={NAVY} strokeWidth={4} />
          <g transform={`rotate(${prog(f, rd + 50, 20) * 120} 0 -40)`}><path d="M -50 -62 L 30 -62 L 30 -78 L 58 -50 L 30 -22 L 30 -38 L -50 -38 Z" fill={COL.yellow} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" /></g>
        </svg>
        <Pic src={L('hacker')} x={470} y={690} h={110} sc={pop(f, rd + 40, 170, 12) * belts} />
        {/* envelopes */}
        {f < bl - 2 && <Env x={echo[0]} y={echo[1]} t="Echo (ping)" sc={pop(f, pg, 170, 12)} op={f > pg + 70 ? 1 - prog(f, pg + 72, 8) : 1} />}
        {Array.from({length: 7}).map((_, i) => { const p = flood(i); return f < pg + 100 + i * 8 || f > bl + 6 ? null : <Env key={i} x={p[0]} y={p[1]} t={i === 6 ? 'flood!' : ''} col={i === 6 ? '#FFE1DF' : '#fff'} sc={0.78} />; })}
        {f >= rd && f < bl + 4 && <Env x={redT[0]} y={redT[1]} t="Redirect" col="#FFE1DF" sc={pop(f, rd, 170, 12)} />}
        {/* sorting arm IN */}
        <svg style={{position: 'absolute', left: 900, top: IN - 90, overflow: 'visible', opacity: soft(f, bl - 6, 120) * belts}} width={1} height={1}>
          <rect x={-18} y={-20} width={36} height={30} rx={8} fill="#4B5675" stroke={NAVY} strokeWidth={4} />
          <g transform={`rotate(${swing * -60 + 0} 0 0)`}><rect x={-8} y={0} width={16} height={104} rx={8} fill={COL.yellow} stroke={NAVY} strokeWidth={4} transform={`translate(0 0) rotate(${swing * 0})`} /></g>
        </svg>
        <Pic src={P('l04_5')} x={900} y={535} h={100} sc={pop(f, bl - 4, 170, 12) * belts} />
        {f >= bl + 14 && f < nd && <Env x={e1[0]} y={e1[1]} t="" sc={0.7} op={1 - prog(f, bl + 40, 8)} />}
        <Verdict f={f} at={bl} x={900} y={280} t="Block inbound" out={nd} size={44} />
        {/* need */}
        {f >= nd && <Env x={goIn[0]} y={goIn[1]} t="Echo reply" col="#DDF3D6" sc={pop(f, nd, 170, 12)} op={1 - prog(f, nd + 74, 8)} />}
        {f >= nd + 10 && <Env x={goOut[0]} y={goOut[1]} t="Echo" col="#DDF3D6" sc={pop(f, nd + 10, 170, 12)} op={1 - prog(f, nd + 84, 8)} />}
        {f >= nd + 34 && f < sn - 4 && <Env x={grey[0]} y={grey[1]} t="other ICMP" col="#E4E6EC" grey sc={1 - 0.3 * prog(f, nd + 70, 10)} op={1 - prog(f, nd + 80, 8)} />}
        <Cap x={900} y={760} en="Block all other ICMP outbound" ru="остальное наружу не пускать" w={760} sc={pop(f, nd + 60, 170, 12)} op={belts} />
        <Cap x={1000} y={290} en="ICMP echo: host discovery + DoS flood" ru="разведка и флуд" w={760} sc={pop(f, pg + 2, 170, 12)} op={belts * (1 - prog(f, rd - 4, 8))} />
        <Cap x={1000} y={290} en="ICMP redirect alters routing tables" ru="меняет маршруты" w={760} sc={pop(f, rd + 2, 170, 12)} op={belts * (1 - prog(f, bl - 4, 8))} />
        <div style={{opacity: belts}}>
          <List f={f} a={nd + 4} x={1400} y={380} w={340} size={23} title="IN — allow" col={COL.blue} rows={[['Echo reply', 'ответ на ping'], ['Source quench', 'замедли'], ['Unreachable', 'недоступно']]} />
          <List f={f} a={nd + 26} x={1400} y={680} w={340} size={23} title="OUT — allow" col={COL.teal} rows={[['Echo', ''], ['Parameter problem', ''], ['Packet too big (MTU)', ''], ['Source quench', '']]} />
          <Cap x={1400} y={845} en="ACL 112 (in) · ACL 114 (out)" size={22} col={GREY} sc={pop(f, nd + 50, 170, 12)} />
        </div>
        {/* SNMP */}
        <Pic src={L('router')} x={800} y={570} h={210} sc={pop(f, sn, 170, 12)} />
        <Remote f={f} x={1380} y={580} sc={pop(f, sn + 4, 170, 12)} dark={prog(f, of + 10, 10)} />
        <Cap x={1380} y={770} en="SNMP" ru="удалённое управление" size={28} sc={pop(f, sn + 10, 170, 12)} />
        {f >= sn + 12 && <Line f={f} x1={1300} y1={560} x2={ f >= ac ? 1160 : 900} y2={570} col={f >= ac ? COL.red : COL.coral} w={7} op={(f >= of + 6 ? 0 : 1)} />}
        {/* filter screen */}
        <svg style={{position: 'absolute', left: 1130, top: 420, overflow: 'visible', opacity: f >= ac ? 1 : 0, transform: `scaleY(${pop(f, ac, 170, 12)})`, transformOrigin: '50% 100%'}} width={1} height={1}>
          <rect x={-18} y={0} width={36} height={300} rx={10} fill="#C9D0DE" stroke={NAVY} strokeWidth={5} />
          {Array.from({length: 10}).map((_, i) => <line key={i} x1={-18} y1={20 + i * 28} x2={18} y2={20 + i * 28} stroke={NAVY} strokeWidth={3} />)}
        </svg>
        <Chip x={1250} y={400} en="from unknown address" col="#FFE1DF" size={22} sc={pop(f, ac + 8, 170, 12)} />
        <Cap x={960} y={290} en="Filter SNMP from non-authorized systems" ru="только от своих" w={900} sc={pop(f, ac + 2, 170, 12)} op={1 - prog(f, of, 8)} />
        <Cap x={960} y={290} en="no snmp-server — most effective" ru="не нужен — выключи" w={900} sc={pop(f, of + 2, 170, 12)} />
        <Cap x={960} y={840} en="a spoofed allowed address can still get through" ru="поддельный адрес может пройти" size={22} col={GREY} w={900} sc={pop(f, ac + 40, 170, 12)} />
        <Box x={800} y={470} w={130} h={70} sc={pop(f, of, 200, 12)} r={14} bw={4} bg={f >= of + 10 ? '#FFE1DF' : '#DDF3D6'}>
          <div style={{...tx(26, 900, f >= of + 10 ? COL.red : OKG)}}>{f >= of + 10 ? 'OFF' : 'ON'}</div>
        </Box>
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [700, 420]], [C('b19.redir'), 'point', 'worried', [560, 640]], [C('b19.block'), 'point', 'neutral', [900, 440]], [C('b19.need'), 'explain', 'happy', [900, 540]], [C('s08.snmp'), 'idle', 'neutral', [800, 570]], [C('b20.acl'), 'point', 'neutral', [1130, 560]], [C('b20.off'), 'cheer', 'happy', [800, 470]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [700, 420]], [C('b19.ping'), 'panic', 'worried', [700, 420]], [C('b19.need'), 'idle', 'neutral', [900, 540]], [C('s08.snmp'), 'think', 'think', [1380, 580]], [C('b20.off'), 'thumb', 'happy', [800, 470]]])),
};

/* ================= 15 ipv6 ================= */
const ipv6: SceneDef = {
  id: 'ipv6', tint: ['#F1E9FB', '#DFD1F4'],
  Stage: ({f}) => {
    const du = C('b21.dual'), tu = C('b21.tun'), pv = C('b21.pivot'), a6 = C('b21.acl6'), ak = C('s09.ask'), dn = C('b22.deny'), nd = C('b22.nd');
    const lanes = 1 - prog(f, tu - 2, 10);
    const tr1 = travel(f, [[360, 640], [800, 640, tu + 6], [1450, 640, tu + 66]], 50);
    const tr1op = 1 - prog(f, a6 - 4, 8);
    const carOut = travel(f, [[1440, 640], [1560, 690, pv + 10]], 30);
    const carRoam = travel(f, [[1560, 690], [1380, 760, pv + 36], [1560, 780, pv + 62]], 22);
    const tr2 = travel(f, [[420, 640], [720, 640, a6 + 4]], 40);
    const t6 = f >= ak;
    const beam = fadeIn(f, dn + 10, 8) * (1 - prog(f, nd - 4, 8));
    const ndRows: CRow[] = [
      {t: 'permit 2001:db8:1:1::/64 any', col: OKG, at: ak + 8},
      {t: 'permit icmp any any nd-na', ghost: true, at: dn + 24, slot: 2, out: nd + 110},
      {t: 'permit icmp any any nd-ns', ghost: true, at: dn + 44, slot: 3, out: nd + 110},
      {t: 'deny ipv6 any any', ghost: true, at: dn + 64, slot: 4, out: nd + 110},
      {t: 'deny ipv6 any any', col: COL.red, at: nd + 20, slot: 1, out: nd + 110},
      {t: 'permit icmp any any nd-na', col: OKG, at: nd + 116, slot: 1},
      {t: 'permit icmp any any nd-ns', col: OKG, at: nd + 126, slot: 2},
      {t: 'deny ipv6 any any', col: COL.red, at: nd + 136, slot: 3},
    ];
    const wall = f >= nd + 36 && f < nd + 116 ? 1 : 0;
    const bub = (i: number, kind: string, dirR: boolean) => {
      const t0 = (nd + 40 + i * 34);
      const open = f >= nd + 116;
      const t = ((f - (open ? nd + 120 + i * 20 : t0)) % 90) / 90;
      if (f < t0) return null;
      const xA = dirR ? 1220 : 1480, xB = dirR ? 1480 : 1220;
      const hit = !open ? Math.min(t * 2, 1) * 0.36 : t;
      const x = lerp(xA, xB, hit);
      const drop = !open && t > 0.3 ? (t - 0.3) * (t - 0.3) * 900 : 0;
      return <Chip key={i} x={x} y={560 + drop} en={kind} col={dirR ? COL.yellow : '#CFE3FF'} size={24} sc={!open && t > 0.8 ? 0 : 1} op={open ? 1 : 1 - clamp01((t - 0.3) * 2)} rot={drop / 6} />;
    };
    return (
      <>
        <div style={{opacity: 1 - prog(f, ak - 2, 8)}}>
        <Cam f={f} k={[[pv - 6, {x: -480}], [a6 - 4, {x: 0}]]} d={30}>
          {/* dual stack */}
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: soft(f, du - 4, 120) * lanes}} width={1} height={1}>
            <path d="M 400 470 L 900 560" stroke={NAVY} strokeWidth={50} strokeLinecap="round" /><path d="M 400 470 L 900 560" stroke="#7FA8E6" strokeWidth={42} strokeLinecap="round" />
            <path d="M 400 700 L 900 580" stroke={NAVY} strokeWidth={50} strokeLinecap="round" /><path d="M 400 700 L 900 580" stroke="#B49AE8" strokeWidth={42} strokeLinecap="round" />
          </svg>
          <Chip x={560} y={430} en="IPv4" col={COL.blue} tc="#fff" sc={pop(f, du + 4, 170, 12)} op={lanes} />
          <Chip x={560} y={745} en="IPv6" col={COL.purple} tc="#fff" sc={pop(f, du + 10, 170, 12)} op={lanes} />
          <Ic n="laptop" x={1010} y={570} s={230} sc={pop(f, du, 160, 12)} op={lanes} />
          <Go f={f} a={du + 20} n="doc" x1={420} y1={475} x2={880} y2={560} every={26} d={40} s={56} />
          <Go f={f} a={du + 30} n="doc" x1={420} y1={695} x2={880} y2={585} every={30} d={40} s={56} />
          {/* tunnel */}
          <Road x1={380} x2={1580} y={700} h={66} f={f} op={soft(f, tu - 4, 120) * (1 - prog(f, a6 - 4, 8) * 0)} />
          <Pic src={P('l14_3')} x={900} y={560} h={220} sc={pop(f, tu, 150, 13)} />
          <Pic src={M('guard')} x={1010} y={738} h={230} bottom sc={pop(f, tu + 6, 160, 13)} rot={f > tu + 40 && f < tu + 60 ? 6 : 0} />
          <div style={{opacity: tr1op}}>
            <Pic src={M('trailer')} x={tr1[0]} y={tr1[1] + 4} h={150} sc={pop(f, tu, 170, 12)} flip rot={shake(f, tu + 60, 10, 2)} />
            <Chip x={tr1[0] - 40} y={tr1[1] + 30} en="IPv4 UDP" col="#fff" size={24} sc={pop(f, tu + 4, 170, 12)} />
          </div>
          <Chip x={tr1[0] + 50} y={tr1[1] - 120} en="IPv6 inside" col={COL.purple} tc="#fff" size={24} sc={pop(f, tu + 30, 170, 12) * (f > pv + 4 ? 0 : 1)} op={tr1op} />
          {/* pivot in the LAN */}
          <div style={{opacity: 1 - prog(f, a6 - 6, 8)}}>
          <Zone f={f} at={pv - 20} x={1500} y={580} w={300} h={420} en="LAN" ru="сеть" col={COL.green} />
          {[[1450, 450], [1560, 520], [1450, 650]].map(([x, y], i) => <Ic key={i} n="laptop" x={x} y={y} s={80} sc={pop(f, pv - 18 + i * 3, 170, 12)} />)}
          </div>
          {f >= pv + 6 && <Car f={f} x={f < pv + 36 ? carOut[0] : carRoam[0]} y={f < pv + 36 ? carOut[1] : carRoam[1]} h={90} flip tint={60} sc={pop(f, pv + 6, 170, 12)} op={1 - prog(f, a6 - 4, 8)} moving={1} />}
          {f >= pv + 20 && [0, 1, 2].map((i) => <Dot key={i} x={1470 + i * 40} y={740 + (i % 2) * 20} col={COL.red} r={7} op={(1 - prog(f, a6 - 4, 8)) * fadeIn(f, pv + 20 + i * 10, 4)} />)}
          <Bubble f={f} at={pv + 22} out={a6 - 6} x={1500} y={420} text="I'm the router!" size={30} tail="down-left" />
          <Cap x={1450} y={820} en="Rogue RAs, pivoting — stealth attack" ru="тихо ходит по сети" w={800} sc={pop(f, pv + 4, 170, 12)} op={1 - prog(f, a6 - 4, 8)} />
          {/* IPv6 ACL guard at the edge */}
          {f >= a6 && <>
            <Pic src={M('trailer')} x={tr2[0]} y={tr2[1] + 4} h={150} flip sc={1} />
            <Chip x={tr2[0] - 20} y={tr2[1] - 118} en="IPv6 ACL" col={COL.purple} tc="#fff" size={26} sc={pop(f, a6 + 10, 170, 12)} />
            <StampX f={f} at={a6 + 40} x={860} y={640} size={90} />
          </>}
        </Cam>
        </div>
        <Cap x={900} y={268} en="Dual stack — two IP stacks on one device" ru="устройство в двух сетях сразу" w={900} sc={pop(f, du + 2, 170, 12)} op={1 - prog(f, tu - 4, 8)} />
        <Cap x={900} y={268} en="Teredo tunneling — IPv6 inside IPv4 UDP" ru="IPv6 внутри IPv4" w={900} sc={pop(f, tu + 4, 170, 12)} op={1 - prog(f, pv - 4, 8)} />
        <Cap x={960} y={268} en="IPv6 ACL — named only, no standard, like extended" ru="только с именем, как extended" w={1100} sc={pop(f, a6 + 2, 170, 12)} op={1 - prog(f, ak - 4, 8)} />
        <div style={{opacity: 1 - prog(f, tu - 2, 8)}}><List f={f} a={du + 14} x={1390} y={420} w={420} size={24} rows={[['IPv6: IPsec · Mobile IP · RSVP · address scalability', ''], ['IPv4 and IPv6 coexist → new holes', 'сосуществуют — новые дыры']]} /></div>
        <div style={{opacity: (f >= tu - 4 ? 1 - prog(f, tu - 2, 6) : 1)}} />
        <Term f={f} x={1330} y={330} w={560} size={22} op={1 - prog(f, ak - 4, 8)} rows={[{t: 'ipv6 access-list LAN_ONLY', at: a6 + 20}, {t: ' permit 2001:db8:1:1::/64 any', at: a6 + 40}, {t: 'interface g0/0', at: a6 + 60}, {t: ' ipv6 traffic-filter LAN_ONLY in', at: a6 + 78}]} />
        <Cap x={1330} y={565} en="options: any = ::/0, host, range, dscp 0-63, fragments, log-input, sequence, time-range" w={560} size={22} col={GREY} sc={pop(f, a6 + 100, 170, 12)} op={1 - prog(f, ak - 4, 8)} />
        {/* clipboard + ghost rows + neighbours */}
        {f >= ak - 2 && <>
          <Clip x={f < nd ? 1000 : 760} y={540} w={560} h={470} f={f} rows={ndRows} sc={pop(f, ak, 160, 13)} size={21} />
          <Pic src={P('l04_3')} x={1360} y={400} h={96} flip rot={-30} sc={pop(f, dn, 170, 12) * (1 - prog(f, nd - 4, 8))} />
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: beam * 0.5}} width={1} height={1}><polygon points="1310,420 800,640 1260,760" fill="#A06BFF" /></svg>
        </>}
        <Cap x={960} y={268} en="Implicit: deny ipv6 any any + permit neighbor discovery (NA, NS)" ru="скрытые строки" w={1300} sc={pop(f, dn + 4, 170, 12)} op={1 - prog(f, nd - 4, 8)} />
        {f >= nd && <>
          <Pic src={P('l02_2')} x={1220} y={690} h={150} sc={pop(f, nd + 30, 160, 13)} />
          <Pic src={P('l02_2')} x={1500} y={690} h={150} sc={pop(f, nd + 32, 160, 13)} />
          <svg style={{position: 'absolute', left: 1360, top: 520, overflow: 'visible', opacity: wall, transform: `scaleY(${pop(f, nd + 36, 170, 12)})`, transformOrigin: '50% 100%'}} width={1} height={1}>
            <rect x={-26} y={0} width={52} height={250} rx={6} fill="#D9895B" stroke={NAVY} strokeWidth={5} />
            {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={-26} y1={i * 50} x2={26} y2={i * 50} stroke={NAVY} strokeWidth={3} />)}
          </svg>
          {bub(0, 'NS hello?', true)}{bub(1, 'NA hi!', false)}
          <Cap x={1360} y={800} en="No NA / NS → NDP disabled" ru="соседи не найдутся" w={600} sc={pop(f, nd + 50, 170, 12)} op={1 - prog(f, nd + 108, 8)} />
          <Check f={f} at={nd + 150} x={1360} y={450} size={80} />
          <Note x={1330} y={830} en="Document implicit lines explicitly — good practice" ru="пиши скрытые строки явно" size={24} sc={pop(f, nd + 160, 170, 12)} />
        </>}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [1010, 570]], [C('b21.tun'), 'point', 'worried', [900, 640]], [C('b21.pivot'), 'point', 'worried', [1450, 650]], [C('b21.acl6'), 'explain', 'happy', [900, 640]], [C('s09.ask'), 'idle', 'neutral', [1000, 540]], [C('b22.deny'), 'point', 'neutral', [800, 640]], [C('b22.nd'), 'explain', 'neutral', [1360, 600]], [C('b22.nd', 120), 'cheer', 'happy', [1360, 450]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [1010, 570]], [C('b21.pivot'), 'panic', 'worried', [1450, 650]], [C('s09.ask'), 'hand', 'happy', [1000, 700]], [C('b22.deny'), 'think', 'surprised', [800, 640]], [C('b22.nd', 130), 'thumb', 'happy', [1360, 450]]])),
};

/* ================= 16 recap ================= */
const recap: SceneDef = {
  id: 'recap', tint: ['#FFF6D8', '#FDE7A5'],
  Stage: ({f}) => {
    const rc = C('b23.recap'), r = [C('b23.r1'), C('b23.r2'), C('b23.r3'), C('b23.r4')], gt = C('s10.got'), by = C('b24.bye');
    const out = 1 - prog(f, gt - 4, 12);
    const ROWS: [string, string, number][] = [
      ['Top-down, first match, implicit deny at the end', 'сверху вниз, в конце скрытый запрет', 0],
      ['Wildcard: 0 = match, 1 = ignore', 'ноль — проверить, единица — игнорировать', 1],
      ['Standard near destination, extended near source', 'standard у получателя, extended у источника', 2],
      ['established lets only replies in', 'только ответы', 3],
    ];
    const pics = (k: number, y: number, p: number) => {
      if (k === 0) return <><Pic src={M('clipboard')} x={520} y={y} h={88} sc={p} /><div style={{position: 'absolute', left: 548, top: y + 12, width: 42, height: 16, border: `2px dashed ${GREY}`, borderRadius: 4, background: '#F0F2F7', transform: `scale(${p})`}} /></>;
      if (k === 1) return <Pic src={M('stencil')} x={535} y={y} w={120} sc={p} />;
      if (k === 2) return <><Pic src={P('l13_6')} x={470} y={y} h={74} sc={p} /><Pic src={L('truck')} x={560} y={y + 6} h={60} flip sc={p} /></>;
      return <Car f={f} x={520} y={y + 6} h={76} flip flag="ACK" sc={p} />;
    };
    const home = soft(f, gt, 110);
    const car = travel(f, [[900, 730], [640, 730, gt + 24]], 40);
    return (
      <>
        <Pic src={P('l14_3')} x={450} y={300} h={150} sc={pop(f, rc, 160, 12) * out} />
        <BigText f={f} at={rc} x={960} y={250} text="Main points" size={92} out={gt - 4} />
        <Txt x={960} y={318} t="итак, главное" size={26} col={GREY} op={fadeIn(f, rc + 6, 8) * out} />
        {ROWS.map(([en, ru, k], i) => {
          const y = 395 + i * 112, p = pop(f, r[i], 170, 12);
          return (
            <div key={i} style={{opacity: out}}>
              <Box x={1000} y={y} w={1000} h={96} sc={p} r={20} bw={4} style={{alignItems: 'flex-start', paddingLeft: 210}}>
                <div style={tx(28)}>{en}</div><div style={tx(22, 500, GREY)}>{ru}</div>
              </Box>
              {pics(k, y, p)}
              <div style={{position: 'absolute', left: 508 - 70, top: y - 56, width: 38, height: 38, borderRadius: 19, background: COL.yellow, border: `3px solid ${NAVY}`, ...tx(22, 900), display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`}}>{i + 1}</div>
            </div>
          );
        })}
        {/* callback to the hook */}
        <div style={{opacity: home}}>
          <Road x1={450} x2={1330} y={765} f={f} />
          <Pic src={P('l02_2')} x={520} y={610} h={250} />
          <Cap x={520} y={385} en="Dorm LAN" ru="общага" />
          <Pic src={P('l14_1')} x={1470} y={640} h={220} />
          <Box x={1470} y={470} w={200} h={130} r={14} bw={4}><div style={tx(24, 700, GREY)}>Grades</div><div style={tx(64, 900, COL.red)}>D</div></Box>
          <Barrier x={1000} y={700} h={190} />
          <Car f={f} x={car[0]} y={car[1]} h={140} flip={f < gt + 18} pass={'To:\nGrades'} moving={f > gt + 20 && f < gt + 60 ? 1 : 0} />
          <Chip x={1470} y={300} en="→ A by studying" ru="исправлю учёбой" col="#DDF3D6" sc={pop(f, gt + 50, 170, 12)} />
        </div>
        <Pic src={P('l12_6')} x={1725} y={500} h={74} sc={pop(f, gt + 8, 200, 11)} rot={-6 + osc(f, 1.4, 2)} />
        {f >= by && Array.from({length: 50}).map((_, i) => {
          const t = f - by - (i % 12) * 2;
          if (t < 0) return null;
          const x = 400 + rnd(i + 1) * 1150 + Math.sin(t * 0.1 + i) * 20, y = -20 + t * (5 + rnd(i + 7) * 4);
          return y > 1000 ? null : <div key={i} style={{position: 'absolute', left: x, top: y, width: 14, height: 22, borderRadius: 3, background: [COL.blue, COL.coral, COL.teal, COL.yellow, COL.purple, COL.green][i % 6], transform: `rotate(${t * 9 + i * 40}deg)`}} />;
        })}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'happy', [830, 400]], [C('b23.r1'), 'point', 'neutral', [830, 395]], [C('b23.r2'), 'point', 'neutral', [830, 507]], [C('b23.r3'), 'point', 'neutral', [830, 619]], [C('b23.r4'), 'point', 'happy', [830, 731]], [C('s10.got'), 'think', 'happy', [1600, 520]], [C('b24.bye'), 'wave', 'happy', [960, 500]], [C('b24.bye', 24), 'cheer', 'happy', [960, 500]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [830, 400]], [C('b23.r2'), 'think', 'think', [830, 507]], [C('b23.r4'), 'idle', 'happy', [830, 731]], [C('s10.got'), 'thumb', 'proud', [1470, 470]], [C('b24.bye'), 'hand', 'happy', [960, 500]]])),
};

export const LEC: LectureDef = {
  id: 'lm14', num: 14, title: 'Access Control Lists', titleRu: 'Списки контроля доступа', tl, dir: 'lm14', man: {},
  scenes: [hook, acl, order, stdext, inout, wild, wcalc, config, ports, estab, modify, place, spoof, icmp, ipv6, recap],
};
