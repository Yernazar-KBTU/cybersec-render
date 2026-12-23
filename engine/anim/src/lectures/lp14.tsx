import React from 'react';
import tl from '../data/lp14_timeline.json';
import {LectureDef, SceneDef, B, S} from '../scenes/common';
import {Arrow, BigText, Burst, Check, FONT, Hearts, NoSign, StampX, TermCard} from '../lib/ui';
import {C, COL, NAVY, LE, scene, clamp01, fadeIn, lerp, osc, pop, prog, rnd, soft} from '../lib/anim';
import {Bar, Box, Cam, Cap, Gauge, Ic, Line, List, Note, Paged, Pic, Split, Stream, Packet, Zone, shake, travel, Paper} from '../lib/kit';
import {Emo} from '../lib/Char';

/* Module 2. Securing Networks. Plan: work/lecturem02/script.md */
const M = (n: string) => `lm01/${n}`;
const N = (n: string) => `lm02/${n}`;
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
const tx = (size: number, weight = 800, color: string = NAVY): React.CSSProperties => ({fontSize: size, fontWeight: weight, color, lineHeight: 1.15});
const RED = COL.red;

/* ---------- local drawn parts ---------- */
/** laptop: x,y = centre; children are drawn in screen coordinates (w-28 x sh) */
const Lap: React.FC<{x: number; y: number; w?: number; sc?: number; rot?: number; op?: number; screen?: string; children?: React.ReactNode}> = ({x, y, w = 620, sc = 1, rot = 0, op = 1, screen = '#fff', children}) => {
  if (sc <= 0.001 || op <= 0) return null;
  const sh = Math.round(w * 0.58);
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - (sh + 40) / 2, width: w, height: sh + 40, opacity: op, transform: `rotate(${rot}deg) scale(${sc})`, fontFamily: FONT, color: NAVY}}>
      <div style={{position: 'absolute', left: 8, top: 0, right: 8, height: sh + 14, background: '#2C3550', border: `6px solid ${NAVY}`, borderRadius: 22, boxSizing: 'border-box', boxShadow: '0 10px 0 rgba(33,41,63,0.12)'}}>
        <div style={{position: 'absolute', left: 10, top: 10, right: 10, bottom: 10, background: screen, borderRadius: 10, overflow: 'hidden'}}>{children}</div>
      </div>
      <div style={{position: 'absolute', left: 0, top: sh + 10, right: 0, height: 30, background: '#C9D1E3', border: `6px solid ${NAVY}`, borderRadius: '6px 6px 26px 26px', boxSizing: 'border-box'}} />
    </div>
  );
};
const Hoodie: React.FC<{x: number; y: number; s?: number; col?: string; sc?: number; rot?: number}> = ({x, y, s = 100, col = COL.red, sc = 1, rot = 0}) =>
  sc <= 0.001 ? null : (
    <svg viewBox="0 0 100 100" width={s} height={s} style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', transform: `rotate(${rot}deg) scale(${sc})`}}>
      <path d="M30 28 L10 44 L18 70 L28 64 L28 92 L72 92 L72 64 L82 70 L90 44 L70 28 Q50 44 30 28 Z" fill={col} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
      <path d="M30 28 Q50 4 70 28 Q50 44 30 28 Z" fill={col} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
      <path d="M38 66 H62 L58 82 H42 Z" fill="rgba(255,255,255,0.35)" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
      <path d="M45 40 V54 M55 40 V54" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
    </svg>
  );
const Cloud: React.FC<{x: number; y: number; w?: number; col?: string; sc?: number; op?: number; children?: React.ReactNode}> = ({x, y, w = 230, col = '#fff', sc = 1, op = 1, children}) =>
  sc <= 0.001 || op <= 0 ? null : (
    <div style={{position: 'absolute', left: x - w / 2, top: y - w * 0.3, width: w, height: w * 0.6, opacity: op, transform: `scale(${sc})`, fontFamily: FONT}}>
      <svg width={w} height={w * 0.6} viewBox="0 0 230 138" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d="M54 124 Q10 124 12 88 Q14 58 50 58 Q56 20 100 20 Q132 20 144 46 Q196 36 206 80 Q220 124 176 124 Z" fill={col} stroke={NAVY} strokeWidth={6} strokeLinejoin="round" />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: w * 0.18, textAlign: 'center'}}>{children}</div>
    </div>
  );
const Bolt: React.FC<{x1: number; y1: number; x2: number; y2: number; op?: number; w?: number}> = ({x1, y1, x2, y2, op = 1, w = 14}) => {
  if (op <= 0) return null;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
  const pts = [[x1, y1], [lerp(x1, x2, 0.3) + nx * 26, lerp(y1, y2, 0.3) + ny * 26], [mx - nx * 22, my - ny * 22], [lerp(x1, x2, 0.7) + nx * 24, lerp(y1, y2, 0.7) + ny * 24], [x2, y2]];
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: op}} width={1} height={1}><polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={NAVY} strokeWidth={w + 8} strokeLinejoin="round" strokeLinecap="round" /><polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={COL.yellow} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" /></svg>;
};
/** growing dashed path between points */
const Path: React.FC<{pts: [number, number][]; p: number; col?: string; w?: number; f: number}> = ({pts, p, col = NAVY, w = 9, f}) => {
  if (p <= 0) return null;
  const segs = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  const tot = segs.reduce((a, b) => a + b, 0);
  let rem = tot * p;
  const out: [number, number][] = [pts[0]];
  for (let i = 0; i < segs.length && rem > 0; i++) {
    const t = Math.min(1, rem / segs[i]);
    out.push([lerp(pts[i][0], pts[i + 1][0], t), lerp(pts[i][1], pts[i + 1][1], t)]);
    rem -= segs[i];
  }
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}><polyline points={out.map((q) => q.join(',')).join(' ')} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="22 16" strokeDashoffset={-f * 1.5} /></svg>;
};

/* ================= 1 hook ================= */
const hook: SceneDef = {
  id: 'hook', tint: ['#EEE8FD', '#F8DEEC'],
  Stage: ({f}) => {
    const sl = C('s01.sale'), dn = C('s01.down'), at = C('b01.atk'), go = C('b01.go');
    const sh = Math.round(620 * 0.58) - 26;
    const orders = Math.min(3, Math.floor(prog(f, 8, dn - 14, (x) => x) * 4));
    const shrink = prog(f, go + 4, 20);
    const lx = lerp(900, 560, shrink), ly = lerp(560, 760, shrink), ls = lerp(1, 0.4, shrink);
    const page = (
      <div style={{position: 'absolute', left: 0, top: 0, width: 592, height: sh, background: '#fff', fontFamily: FONT, color: NAVY}}>
        <div style={{height: 56, background: '#E6ECF8', borderBottom: `3px solid ${NAVY}`, display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px'}}>
          <div style={{width: 34, height: 34, position: 'relative'}}><Hoodie x={17} y={17} s={38} /></div><div style={tx(30, 900)}>HOODIE SHOP</div>
          <div style={{marginLeft: 'auto', background: '#fff', border: `3px solid ${NAVY}`, borderRadius: 10, padding: '1px 10px', ...tx(22)}}>Orders: {orders}</div>
        </div>
        <div style={{margin: '10px 16px 0', background: COL.yellow, border: `3px solid ${NAVY}`, borderRadius: 12, textAlign: 'center', ...tx(34, 900)}}>SALE -50%</div>
        <div style={{position: 'relative', height: 150}}>
          {[COL.red, COL.blue, COL.teal].map((c, i) => <div key={i} style={{position: 'absolute', left: 16 + i * 190, top: 10, width: 176, height: 130, background: '#F4F7FD', border: `3px solid ${NAVY}`, borderRadius: 12}}><Hoodie x={88} y={50} s={84} col={c} /><div style={{position: 'absolute', left: 0, right: 0, top: 96, textAlign: 'center', ...tx(22, 800)}}>Buy</div></div>)}
        </div>
      </div>
    );
    return (
      <>
        <Lap x={lx} y={ly + osc(f, 2.6, 4)} sc={soft(f, 0, 120) * ls * 1.22} rot={shake(f, at + 2, 20, 3)}>
          {f < dn ? page : (
            <>
              <div style={{position: 'absolute', inset: 0, background: '#9AA3B5', textAlign: 'center', fontFamily: FONT, paddingTop: 60}}>
                <div style={tx(84, 900, '#fff')}>503</div><div style={tx(30, 700, '#fff')}>Service Unavailable</div>
                <svg width={60} height={60} style={{marginTop: 14}}><circle cx={30} cy={30} r={22} fill="none" stroke="#fff" strokeWidth={7} strokeDasharray="34 100" transform={`rotate(${f * 12} 30 30)`} strokeLinecap="round" /></svg>
              </div>
              <Split f={f} a={dn} x={296} y={sh / 2} w={592} h={sh}>{page}</Split>
            </>
          )}
        </Lap>
        {f >= sl && f < sl + 50 && Array.from({length: 26}).map((_, i) => {
          const t = f - sl - (i % 8);
          if (t < 0) return null;
          return <div key={i} style={{position: 'absolute', left: 760 + rnd(i + 3) * 300 + Math.sin(t * 0.2 + i) * 18, top: 360 + t * (5 + rnd(i + 9) * 5) - 70, width: 14, height: 22, borderRadius: 3, background: [COL.blue, COL.coral, COL.teal, COL.yellow, COL.purple][i % 5], transform: `rotate(${t * 11 + i * 30}deg)`}} />;
        })}
        <Pic src={M('hacker')} x={1380} y={380} h={190} sc={pop(f, at - 4, 160, 12)} op={1 - prog(f, go, 8)} />
        <Stream f={f} a={at + 4} b={go - 8} x0={1330} y0={400} x1={1060} y1={520} every={4} d={24} bad={() => true} />
        <Cap x={960} y={868} en="Networks are routinely under attack" ru="сети атакуют каждый день" sc={pop(f, at + 12, 170, 13)} op={1 - prog(f, go + 14, 10)} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'idle', 'neutral', [900, 540]], [C('s01.down'), 'think', 'worried'], [C('b01.atk'), 'point', 'neutral', [1380, 400]], [C('b01.go'), 'wave', 'happy', [960, 500]]])),
  stu: (f) => S({x: 1725, jump: hopY(f, C('s01.sale'), 44), ...act(f, [[0, 'hand', 'happy', [900, 540]], [C('s01.sale'), 'thumb', 'happy'], [C('s01.down'), 'panic', 'worried', [900, 540]], [C('b01.atk'), 'think', 'surprised', [1380, 400]], [C('b01.go'), 'idle', 'neutral', [960, 500]]])}),
};

/* ================= 2 why: business continuity ================= */
const why: SceneDef = {
  id: 'why', tint: ['#E4F6EF', '#CDEEE2'],
  Stage: ({f}) => {
    const bc = C('b02.bc'), cut = C('b02.cut'), stop = C('b02.stop'), lk = C('b02.leak'), e = LE('b02');
    const run = f < stop ? f : stop + 6;
    const jam = prog(f, stop, 30);
    const BX = 640, BY = 705;
    return (
      <>
        <Cam f={f} ox={760} oy={620} k={[[bc - 10, {s: 1.0}], [bc + 30, {s: 1.16}]]} d={150}>
          {/* belt */}
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: soft(f, bc, 110)}} width={1} height={1}>
            <rect x={440} y={BY - 22} width={520} height={44} rx={22} fill="#7B8499" stroke={NAVY} strokeWidth={6} />
            {Array.from({length: 11}).map((_, i) => <circle key={i} cx={466 + i * 47} cy={BY} r={14} fill="#C9D1E3" stroke={NAVY} strokeWidth={4} />)}
            {Array.from({length: 11}).map((_, i) => <line key={'s' + i} x1={466 + i * 47} y1={BY} x2={466 + i * 47 + Math.cos(run * 0.3 + i) * 12} y2={BY + Math.sin(run * 0.3 + i) * 12} stroke={NAVY} strokeWidth={4} />)}
            <rect x={470} y={BY + 22} width={20} height={50} fill="#7B8499" stroke={NAVY} strokeWidth={5} /><rect x={910} y={BY + 22} width={20} height={50} fill="#7B8499" stroke={NAVY} strokeWidth={5} />
          </svg>
          <Lap x={500} y={560} w={200} sc={pop(f, bc, 160, 12)}><div style={{position: 'absolute', inset: 0, background: '#E6ECF8', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Hoodie x={0} y={0} s={0} /><span style={tx(26, 900)}>SHOP</span></div></Lap>
          <Pic src={P('l02_2')} x={1030} y={575} h={190} sc={pop(f, bc + 6, 160, 12)} />
          {/* parcels */}
          {[0, 1, 2, 3].map((i) => {
            const x0 = 470 + ((run * 2.6 + i * 130) % 520);
            const jamX = 760 + i * 46, jamY = BY - 46 - (i % 2) * 46 - Math.floor(i / 2) * 6;
            const x = f < stop ? x0 : lerp(x0, jamX, jam), y = f < stop ? BY - 44 : lerp(BY - 44, jamY, jam);
            const rot = f < stop ? 0 : (i % 2 ? 1 : -1) * 24 * jam;
            if (f < bc + 6) return null;
            return <div key={i} style={{position: 'absolute', left: x - 34, top: y - 34, width: 68, height: 62, background: '#D9A760', border: `4px solid ${NAVY}`, borderRadius: 6, transform: `rotate(${rot}deg)`, opacity: x > 940 && f < stop ? 0 : 1}}><div style={{height: 10, marginTop: 20, background: '#fff', opacity: 0.6}} /></div>;
          })}
          {/* hack */}
          <Pic src={M('hacker')} x={760} y={350} h={170} sc={pop(f, cut - 4, 170, 12)} op={1 - prog(f, lk + 40, 14)} />
          <Bolt x1={770} y1={420} x2={760} y2={BY - 10} op={f >= cut && f < cut + 22 ? 1 : 0} />
          <Burst f={f} at={cut + 4} x={760} y={BY - 10} r={130} color={RED} n={12} />
          <Cap x={950} y={330} en="BREACH" ru="взлом" col={RED} size={34} sc={pop(f, cut + 4, 180, 12)} op={1 - prog(f, stop + 30, 10)} />
          {/* register */}
          <div style={{position: 'absolute', left: 810, top: 445, width: 150, height: 110, opacity: soft(f, stop, 120), transform: `scale(${soft(f, stop, 130) * 0.85})`, fontFamily: FONT}}>
            <div style={{position: 'absolute', left: 0, top: 40, width: 150, height: 70, background: '#B8C2D8', border: `5px solid ${NAVY}`, borderRadius: 12}} />
            <div style={{position: 'absolute', left: 14, top: 0, width: 122, height: 52, background: '#1D2A3F', border: `5px solid ${NAVY}`, borderRadius: 10, textAlign: 'center', ...tx(40, 900, '#6CFF9A')}}>$0</div>
          </div>
          <Cap x={640} y={780} en="E-commerce disrupted" ru="продажи встали" col={RED} sc={pop(f, stop + 10, 170, 12)} op={1 - prog(f, lk + 40, 10)} />
          {/* data leaks */}
          {[0, 1, 2].map((i) => { const t = f - lk - i * 8; if (t < 0) return null; return <Pic key={i} src={P('l15_10')} x={800 + t * 5 + i * 20} y={600 - t * (4 + i) - Math.sin(t * 0.2) * 20} h={78} rot={t * 5 + i * 30} op={fadeIn(f, lk + i * 8, 4) * (1 - prog(f, lk + 40 + i * 6, 14))} />; })}
          <Cap x={640} y={360} en="Business data lost" ru="данные утекли" col={RED} sc={pop(f, lk + 6, 170, 12)} />
        </Cam>
        <TermCard f={f} at={bc} term="Business continuity" ru="бизнес работает без остановок" />
        <Paged f={f} x={1385} y={545} w={430} size={25} pages={[
          {at: stop + 6, title: 'Breaches cause', col: RED, rows: [['Lost revenue', 'потеря дохода'], ['Theft of intellectual property', 'кража идей'], ['Lawsuits', 'судебные иски'], ['Privacy threatened', 'угроза приватности'], ['Even public safety', 'даже безопасность людей']]},
          {at: e + 4, title: 'Help for admins', col: COL.blue, rows: [['Cisco Talos Intelligence Group', 'разведка угроз'], ['Cisco PSIRT', 'чинит дыры в продуктах Cisco'], ['Kaspersky Real-Time Map', 'атаки онлайн']]},
        ]} />
        <Cap x={760} y={852} en="A secure network keeps users safe and protects business" ru="защищённая сеть — безопасность людей и бизнеса" size={26} sc={pop(f, lk + 30, 170, 12)} op={1 - prog(f, e, 8)} w={760} />
        <Pic src={P('l02_3')} x={1500} y={300} h={80} sc={pop(f, stop + 28, 170, 12)} op={1 - prog(f, e, 8)} />
        <div style={{position: 'absolute', left: 1240, top: 740, width: 300, height: 110, opacity: fadeIn(f, e + 14, 8), background: '#CFE4F7', border: `4px solid ${NAVY}`, borderRadius: 16, overflow: 'hidden'}}>
          <svg width={300} height={120}><path d="M20 40 Q50 20 90 34 Q110 20 140 40 L130 70 Q110 60 90 80 L70 74 Q40 70 20 40 Z" fill="#9FD4A4" stroke={NAVY} strokeWidth={3} /><path d="M160 30 Q220 16 280 40 L270 90 Q220 100 200 80 Q170 70 160 30 Z" fill="#9FD4A4" stroke={NAVY} strokeWidth={3} />
            {[[60, 50], [120, 44], [200, 50], [240, 70], [90, 66], [180, 38]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5 + 3 * Math.abs(osc(f, 0.9, 1, i))} fill={RED} opacity={0.5 + 0.5 * Math.abs(osc(f, 0.7, 1, i * 2))} />)}</svg>
        </div>
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [700, 600]], [C('b02.cut'), 'point', 'worried', [760, 600]], [C('b02.stop'), 'explain', 'worried', [840, 500]], [C('b02.leak'), 'think', 'worried', [900, 560]], [LE('b02'), 'point', 'neutral', [1335, 545]], [LE('b02') + 40, 'explain', 'happy', [1335, 545]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [700, 600]], [C('b02.cut'), 'hand', 'surprised', [760, 600]], [C('b02.stop'), 'panic', 'worried', [840, 500]], [C('b02.leak'), 'think', 'worried', [900, 560]], [LE('b02'), 'idle', 'neutral', [1335, 545]]])),
};

/* ================= 3 vector ================= */
const vector: SceneDef = {
  id: 'vector', tint: ['#E3F1FB', '#CBE4F6'],
  Stage: ({f}) => {
    const vc = C('b03.vec'), ou = C('b03.out'), ins = C('b03.in'), wh = C('s02.who'), mo = C('b04.more'), e = LE('b04');
    const FX = 830, FY = 575;
    const xr = prog(f, ins - 6, 22);
    const path: [number, number][] = [[1230, 330], [1000, 420], [900, 600]];
    const [hx, hy] = travel(f, [[1230, 330], [1000, 420, vc + 20], [900, 610, vc + 44]], 26, 10);
    return (
      <>
        <TermCard f={f} at={vc} term="Attack vector" def="A path for an attacker to a server, host or network" ru="путь хакера в сеть" small />
        <Cam f={f} k={[[ins - 4, {s: 1.22, x: 0, y: -30}], [e, {s: 1}]]} d={26}>
          <Pic src={N('fortress')} x={FX} y={FY} h={430} sc={pop(f, vc - 6, 150, 13)} op={1 - 0.65 * xr} />
          <Path pts={path} p={prog(f, vc + 4, 30)} col={f >= ou ? RED : NAVY} f={f} />
          <Pic src={M('hacker')} x={hx} y={hy} h={150} op={fadeIn(f, vc, 6) * (1 - xr * 0.6)} />
          <Cloud x={1240} y={300} w={210} sc={pop(f, ou, 160, 12)} op={1 - xr}><div style={tx(28, 800)}>Internet</div></Cloud>
          {f >= ou + 10 && f < ins + 30 && Array.from({length: 7}).map((_, i) => <Packet key={i} x={930 + (i % 3) * 22 + (i > 3 ? 8 : 0)} y={640 - Math.floor(i / 3) * 18} bad s={0.8} op={pop(f, ou + 10 + i * 3, 200, 12) * (1 - xr)} />)}
          <Stream f={f} a={ou + 6} b={ins - 8} x0={1200} y0={320} x1={930} y1={620} every={5} d={22} bad={() => true} />
          <Note x={1180} y={470} en="External: e.g. DoS from the Internet" ru="снаружи: DoS — устройство не обслуживает людей" sc={pop(f, ou + 14, 170, 12) * (1 - prog(f, ins - 4, 8))} />
          {/* inside */}
          <Zone f={f} at={ins} x={FX} y={620} w={470} h={250} en="Inside the network" ru="внутри" col={COL.green} op={1} />
          <Pic src={P('l02_4')} x={FX - 130} y={650} h={120} sc={pop(f, ins + 4, 160, 12)} />
          <Pic src={P('l14_1')} x={FX + 140} y={625} h={170} sc={pop(f, ins + 4, 160, 12)} rot={shake(f, ins + 40, 16, 3)} />
          {f >= ins + 14 && f < ins + 50 && <Pic src={P('l07_10')} x={lerp(FX - 80, FX + 98, prog(f, ins + 14, 26))} y={lerp(640, 620, prog(f, ins + 14, 26))} h={50} rot={-90} />}
          {f >= ins + 40 && <Pic src={P('l07_10')} x={FX + 82} y={620} h={46} rot={-90} />}
          <Path pts={[[FX + 140, 540], [FX + 40, 500], [FX - 90, 520]]} p={prog(f, ins + 34, 24)} col={RED} f={f} />
          <Cap x={FX} y={760} en="Internal" ru="изнутри" col={RED} sc={pop(f, ins + 10, 170, 12)} />
          <Pic src={P('l12_3')} x={FX - 200} y={570} h={58} sc={pop(f, mo + 6, 180, 12)} rot={-20} />
          <Pic src={P('l07_3')} x={FX - 60} y={565} h={62} sc={pop(f, mo + 12, 180, 12)} />
        </Cam>
        <Gauge f={f} x={520} y={330} r={75} v={f < mo ? 0.25 : lerp(0.25, 0.95, prog(f, mo, 30))} en="Damage" ru="ущерб" sc={pop(f, ins + 12, 160, 12)} />
        <Cap x={1200} y={780} en="Greater damage" ru="больше ущерба" col={RED} sc={pop(f, mo + 18, 170, 12)} op={1 - prog(f, e, 8)} />
        <List f={f} a={e + 4} x={1360} y={590} w={400} size={26} title="Insider can, by accident or on purpose" col={RED} rows={[['Copy data to USB, email', 'копировать данные'], ['Compromise internal servers', 'взломать серверы'], ['Disconnect a critical link', 'отключить канал → сбой'], ['Plug in an infected USB', 'вставить заражённую флешку']]} />
        <Cap x={1360} y={875} en="Mitigate both external and internal threats" ru="защищайся от обоих" size={26} sc={pop(f, e + 40, 170, 12)} w={520} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'idle', 'neutral', [830, 570]], [C('b03.vec'), 'explain', 'neutral', [900, 500]], [C('b03.out'), 'point', 'worried', [1200, 320]], [C('b03.in'), 'point', 'neutral', [830, 620]], [C('b04.more'), 'point', 'worried', [520, 330]], [LE('b04'), 'explain', 'neutral', [1360, 590]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [830, 570]], [C('b03.out'), 'think', 'think', [1200, 320]], [C('s02.who'), 'shrug', 'surprised', [830, 620]], [C('b04.more'), 'think', 'think', [520, 330]], [LE('b04'), 'thumb', 'neutral', [1360, 590]]])),
};

/* ================= 4 data ================= */
const LABS = ['R&D', 'Sales', 'Financial', 'HR & legal', 'Employees', 'Contractors', 'Customers'];
const data: SceneDef = {
  id: 'data', tint: ['#FFEFE0', '#FADCC0'],
  Stage: ({f}) => {
    const da = C('b05.data'), lo = C('b05.loss'), ac = C('b05.acc'), sh = C('s03.shrug'), co = C('b06.cost'), fi = C('b06.fine'), e = LE('b06');
    const tip = prog(f, lo, 26) * (1 - prog(f, co - 4, 20));
    const move = prog(f, co - 4, 24);
    const bx = lerp(840, 520, move), by = lerp(580, 650, move), bh = lerp(430, 300, move);
    const water = lerp(1, 0.15, prog(f, lo + 8, 50));
    return (
      <>
        <TermCard f={f} at={da} out={lo - 4} term="Data" def="The most valuable asset of a company" ru="данные — самое ценное" small />
        <TermCard f={f} at={lo} term="Data loss / data exfiltration" def="Data is lost, stolen or leaked outside" ru="утечка данных" small hl={[['lost', lo + 14], ['stolen', lo + 26], ['leaked', lo + 38]]} />
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translateY(${(1 - soft(f, da, 90)) * 500}px)`}}>
          <BucketClean x={bx} y={by + osc(f, 2.5, 4) * (1 - tip)} h={bh} rot={tip * 38} origin="70% 90%" />
        </div>
        {LABS.map((l, i) => {
          const x = 600 + (i % 4) * 190 + (i > 3 ? 95 : 0), y = 345 + Math.floor(i / 4) * 56 + osc(f, 1.8, 6, i);
          return <Note key={l} x={lerp(x, 600 + (i % 3) * 120, move)} y={lerp(y, 345 + Math.floor(i / 3) * 56 - 6, move)} en={l} sc={pop(f, da + 14 + i * 9, 190, 12) * (1 - prog(f, lo + 8 + i * 3, 12) * (move > 0 ? 1 : 0.0))} op={1 - prog(f, lo + 14 + i * 2, 16)} />;
        })}
        {/* stream into drain */}
        {f >= lo + 8 && f < co + 6 && (
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: 1 - prog(f, co - 6, 10)}} width={1} height={1}>
            <path d="M 1030 540 Q 1150 560 1180 700 L 1300 800" fill="none" stroke="#6EB5FF" strokeWidth={26} strokeLinecap="round" strokeDasharray="26 16" strokeDashoffset={-f * 3} />
            <ellipse cx={1330} cy={815} rx={90} ry={26} fill="#10162A" stroke={NAVY} strokeWidth={5} />
          </svg>
        )}
        {[['q', 0], ['hand', 1], ['door', 2]].map(([k, i]) => {
          const s = lo + 24 + (i as number) * 18;
          const [x, y] = travel(f, [[1040, 540], [1180, 700, s], [1310, 810, s + 20]], 20, 0);
          if (f < s || f > s + 40) return null;
          return k === 'q' ? <Txt2 key={k} x={x} y={y} t="?" /> : k === 'hand' ? <Pic key={k} src={P('l10_1')} x={x} y={y} h={80} rot={-30} /> : <Ic key={k} n="door" x={x} y={y} s={80} />;
        })}
        <Cap x={1280} y={470} en="unintentionally" ru="нечаянно" sc={pop(f, ac, 170, 12)} op={1 - prog(f, co - 6, 8)} />
        <Cap x={1500} y={600} en="intentionally" ru="нарочно" col={RED} sc={pop(f, ac + 24, 170, 12)} op={1 - prog(f, co - 6, 8)} />
        {/* cost */}
        {f >= co && (
          <>
            <Pic src={P('l02_2')} x={940} y={610} h={230} sc={pop(f, co, 160, 12)} />
            {[0, 1, 2].map((i) => { const t = prog(f, co + 8 + i * 8, 50); return <Ic key={i} n="user" x={930 + (i - 1) * 40 - t * (200 + i * 50)} y={780 + Math.abs(Math.sin(t * 12)) * -8} s={90} op={fadeIn(f, co + 8 + i * 8, 4) * (1 - t * 0.4)} flip />; })}
            {[0, 1, 2, 3].map((i) => { const t = f - co - 14 - i * 8; if (t < 0) return null; return <div key={i} style={{position: 'absolute', left: 1090 + i * 14, top: 420 + t * 8, width: 28, height: 28, borderRadius: 14, background: COL.yellow, border: `3px solid ${NAVY}`, opacity: t < 50 ? 1 : 0}} />; })}
            <Ic n="card" x={1100} y={390} s={90} sc={pop(f, co + 8, 160, 12)} />
          </>
        )}
        <Pic src={P('l02_3')} x={800} y={440} h={150} rot={-18 + prog(f, fi, 8) * 18} sc={pop(f, fi - 6, 190, 14)} />
        <Burst f={f} at={fi + 4} x={800} y={500} r={140} color={RED} n={12} />
        <BigText f={f} at={fi + 6} x={780} y={320} text="FINE" size={90} color={RED} rot={-6} />
        <Cap x={780} y={372} en="штраф" size={26} sc={pop(f, fi + 8, 170, 12)} col={GREY} />
        <Paged f={f} x={1385} y={565} w={440} size={25} pages={[
          {at: co + 4, title: 'Data loss results', col: RED, rows: [['Brand damage, lost reputation', 'репутация'], ['Lost competitive advantage', 'потерян рынок'], ['Lost customers', 'ушли клиенты']]},
          {at: e + 6, title: 'Data loss results', col: RED, rows: [['Lost revenue', 'потерян доход'], ['Fines, civil penalties', 'штрафы'], ['Cost to notify & recover', 'уведомить и восстановить']]},
        ]} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [840, 560]], [C('b05.loss'), 'point', 'worried', [1100, 600]], [C('b05.acc'), 'explain', 'neutral', [1300, 470]], [C('b06.cost'), 'point', 'worried', [900, 600]], [C('b06.fine'), 'explain', 'neutral', [800, 500]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [840, 560]], [C('b05.loss'), 'think', 'surprised', [1100, 600]], [C('s03.shrug'), 'shrug', 'neutral', [840, 560]], [C('b06.cost'), 'think', 'worried', [900, 600]], [C('b06.fine'), 'panic', 'surprised', [800, 500]]])),
};
const Txt2: React.FC<{x: number; y: number; t: string}> = ({x, y, t}) => <div style={{position: 'absolute', left: x - 36, top: y - 36, width: 72, height: 72, borderRadius: 36, background: '#fff', border: `4px solid ${NAVY}`, textAlign: 'center', lineHeight: '64px', fontFamily: FONT, ...tx(46, 900)}}>{t}</div>;

/* ---------- more drawn parts ---------- */
/** bucket without the baked-in jets (clipped) */
const BucketClean: React.FC<{x: number; y: number; h: number; rot?: number; op?: number; sc?: number; origin?: string}> = ({x, y, h, rot = 0, op = 1, sc = 1, origin = '50% 50%'}) => (
  <Pic src={N('bucket')} x={x} y={y} h={h} rot={rot} op={op} sc={sc} style={{clipPath: 'polygon(0 0, 100% 0, 100% 40%, 86% 40%, 78% 100%, 22% 100%, 14% 40%, 0 40%)', transformOrigin: origin}} />
);
const Die: React.FC<{x: number; y: number; n: number; s?: number; rot?: number; col?: string; sc?: number}> = ({x, y, n, s = 130, rot = 0, col = '#fff', sc = 1}) => {
  const pips: Record<number, [number, number][]> = {1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]]};
  return sc <= 0.001 ? null : (
    <svg viewBox="0 0 100 100" width={s} height={s} style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', transform: `rotate(${rot}deg) scale(${sc})`}}>
      <rect x={4} y={4} width={92} height={92} rx={18} fill={col} stroke={NAVY} strokeWidth={5} />
      {pips[n].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={8} fill={col === '#fff' ? NAVY : '#fff'} />)}
    </svg>
  );
};
const Helmet: React.FC<{x: number; y: number; s?: number; sc?: number; rot?: number; col?: string}> = ({x, y, s = 110, sc = 1, rot = 0, col = COL.yellow}) =>
  sc <= 0.001 ? null : (
    <svg viewBox="0 0 100 80" width={s} height={s * 0.8} style={{position: 'absolute', left: x - s / 2, top: y - s * 0.4, overflow: 'visible', transform: `rotate(${rot}deg) scale(${sc})`}}>
      <path d="M8 62 Q8 14 50 12 Q92 14 92 62 Z" fill={col} stroke={NAVY} strokeWidth={5} strokeLinejoin="round" />
      <path d="M2 62 H98 V70 H2 Z" fill={col} stroke={NAVY} strokeWidth={5} strokeLinejoin="round" />
      <path d="M30 18 Q34 44 30 62 M50 12 V62 M70 18 Q66 44 70 62" stroke={NAVY} strokeWidth={3} fill="none" />
    </svg>
  );
const Cork: React.FC<{x: number; y: number; col?: string; s?: number; sc?: number}> = ({x, y, col = '#D9A760', s = 46, sc = 1}) =>
  sc <= 0.001 ? null : <svg width={s} height={s} viewBox="0 0 50 50" style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', transform: `scale(${sc})`}}><path d="M6 12 H44 L38 42 H12 Z" fill={col} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" /><ellipse cx={25} cy={12} rx={19} ry={6} fill="rgba(255,255,255,0.4)" stroke={NAVY} strokeWidth={3} /></svg>;
const IdCard: React.FC<{x: number; y: number; en: string; w?: number; sc?: number; glow?: boolean; rot?: number}> = ({x, y, en, w = 230, sc = 1, glow, rot = 0}) =>
  sc <= 0.001 ? null : (
    <div style={{position: 'absolute', left: x - w / 2, top: y - 70, width: w, height: 140, transform: `rotate(${rot}deg) scale(${sc})`, background: '#fff', border: `5px solid ${NAVY}`, borderRadius: 14, boxSizing: 'border-box', fontFamily: FONT, boxShadow: glow ? `0 0 34px 8px ${COL.yellow}` : '0 6px 0 rgba(33,41,63,0.12)'}}>
      <div style={{position: 'absolute', left: 14, top: 18, width: 62, height: 62, borderRadius: 31, background: '#C9D1E3', border: `4px solid ${NAVY}`}} />
      <div style={{position: 'absolute', left: 92, top: 22, ...tx(30)}}>{en}</div>
      <div style={{position: 'absolute', left: 92, top: 70, width: w - 120, height: 8, borderRadius: 4, background: '#D5DCE8'}} /><div style={{position: 'absolute', left: 14, top: 104, width: w - 40, height: 8, borderRadius: 4, background: '#D5DCE8'}} />
    </div>
  );

/* ================= 5 leaks ================= */
const HOLES: [number, number][] = [[896, 623], [896, 677], [896, 735], [1023, 623], [1023, 677], [1023, 735]];
const VEC: {en: string; ru: string; sub: string; ic: string; x: number; y: number; w: number}[] = [
  {en: 'Email / social networking', ru: 'почта и соцсети', sub: 'intercepted email or IM', ic: 'mail', x: 600, y: 600, w: 390},
  {en: 'Unencrypted devices', ru: 'устройства без шифрования', sub: 'stolen laptop', ic: 'hdd', x: 600, y: 695, w: 390},
  {en: 'Cloud storage devices', ru: 'облако', sub: 'weak security settings', ic: 'cloud', x: 600, y: 790, w: 390},
  {en: 'Removable media', ru: 'съёмные носители', sub: 'copied or lost USB', ic: 'usb', x: 1320, y: 600, w: 390},
  {en: 'Hard copy', ru: 'бумага', sub: 'not shredded', ic: 'doc', x: 1320, y: 695, w: 390},
  {en: 'Improper access control', ru: 'слабый контроль доступа', sub: 'stolen or weak password', ic: 'lock', x: 1320, y: 790, w: 390},
];
const leaks: SceneDef = {
  id: 'leaks', tint: ['#DDF4F2', '#BFE8E4'],
  Stage: ({f}) => {
    const ho = C('b07.holes'), hs = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].map((k) => C('b07.' + k)), dl = C('b08.dlp'), lv = C('b08.lvl'), e = LE('b08');
    const corks = hs.map((_, i) => dl + 6 + i * 8);
    const level = f < dl ? lerp(1, 0.25, prog(f, ho, hs[5] - ho + 40)) : lerp(0.25, 0.95, prog(f, dl + 30, 60));
    const colz = ['#D9A760', '#D9A760', COL.yellow, COL.blue, COL.blue, COL.green];
    return (
      <>
        <TermCard f={f} at={ho} out={dl - 4} term="Data loss vectors" ru="пути утечки данных" />
        <TermCard f={f} at={dl} term="DLP — Data Loss Prevention" ru="защита от утечки" />
        <Pic src={N('bucket')} x={960} y={585 + osc(f, 2.6, 4)} h={420} sc={pop(f, ho - 8, 150, 12)} style={{clipPath: 'polygon(0 0, 100% 0, 100% 40%, 86% 40%, 78% 100%, 22% 100%, 14% 40%, 0 40%)'}} />
        {/* jets */}
        {HOLES.map(([hx, hy], i) => {
          const v = VEC[i], left = i < 3, ex = left ? v.x + v.w / 2 : v.x - v.w / 2;
          const on = f >= hs[i] - 4 && f < corks[i];
          const th = i === 0 ? 30 : 15;
          const grow = prog(f, hs[i] - 4, 14);
          const op = f >= corks[i] ? 1 - prog(f, corks[i], 10) : 1;
          if (!on && op <= 0) return null;
          return (
            <svg key={i} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: op}} width={1} height={1}>
              <circle cx={hx} cy={hy} r={13 * soft(f, ho + i * 5, 140)} fill={RED} stroke={NAVY} strokeWidth={4} opacity={f >= hs[i] - 40 ? 1 : 0} />
              <path d={`M ${hx} ${hy} Q ${(hx + ex) / 2} ${hy - 40} ${ex} ${v.y + 2}`} fill="none" stroke="#6EB5FF" strokeWidth={th * grow} strokeLinecap="round" strokeDasharray="22 14" strokeDashoffset={-f * 3} />
            </svg>
          );
        })}
        {/* chips */}
        {VEC.map((v, i) => {
          const p = pop(f, hs[i], 170, 12);
          return (
            <Box key={i} x={v.x} y={v.y} w={v.w} h={86} sc={p} bg="#fff" r={16} bw={4} style={{flexDirection: 'row', justifyContent: 'flex-start', gap: 10, padding: '0 10px', textAlign: 'left', boxShadow: f >= corks[i] + 8 ? `0 0 0 5px ${COL.green}` : undefined}}>
              <div style={{position: 'relative', width: 48, height: 48, flex: 'none'}}><Ic n={v.ic} x={24} y={24} s={52} /></div>
              <div style={{whiteSpace: 'nowrap'}}><div style={tx(24)}>{v.en}</div><div style={tx(20, 500, GREY)}>{v.ru}</div><div style={tx(20, 700, RED)}>{v.sub}</div></div>
            </Box>
          );
        })}
        {f >= hs[0] && <Cap x={600} y={505} en="most common · самая частая" col={RED} size={26} sc={pop(f, hs[0] + 6, 170, 12)} />}
        <Pic src={M('shredder')} x={1560} y={720} h={90} sc={pop(f, hs[4], 160, 12)} op={0.55} />
        {/* corks */}
        {HOLES.map(([hx, hy], i) => {
          const q = prog(f, corks[i], 14);
          if (f < corks[i]) return null;
          const fx = HOLES[i][0] + (i < 3 ? -260 : 260), fy = hy - 130;
          return <Cork key={i} x={lerp(fx, hx + (i < 3 ? -4 : 4), q)} y={lerp(fy, hy, q)} col={colz[i]} sc={1} s={40} />;
        })}
        {corks.map((c, i) => <Burst key={i} f={f} at={c + 14} x={HOLES[i][0]} y={HOLES[i][1]} r={50} color={COL.green} n={6} />)}
        <Bar x={960} y={298} w={360} h={30} v={level} col={level > 0.5 ? COL.blue : RED} en="Data level" op={fadeIn(f, ho + 10, 8)} />
        {[['Strategic', 'стратегические', '#D9A760'], ['Operational', 'операционные', COL.blue], ['Tactical', 'тактические', COL.green]].map(([en, ru, c], i) => {
          const p = pop(f, lv + i * 12, 170, 12);
          return <Box key={en} x={720 + i * 240} y={835} w={220} h={62} sc={p} bg={c} r={14} bw={4} style={{flexDirection: 'row', gap: 6}}><div style={{textAlign: 'center'}}><div style={tx(26, 900, c === '#D9A760' ? NAVY : '#fff')}>{en}</div></div></Box>;
        })}
        <Cap x={960} y={880} en="measures of three levels" ru="меры трёх уровней" size={26} sc={pop(f, lv + 30, 170, 12)} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [960, 560]], [C('b07.h1'), 'point', 'worried', [610, 600]], [C('b07.h4'), 'point', 'worried', [1310, 600]], [C('b08.dlp'), 'cheer', 'happy', [960, 600]], [C('b08.lvl'), 'explain', 'happy', [960, 835]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [960, 560]], [C('b07.h2'), 'panic', 'worried', [610, 695]], [C('b07.h5'), 'think', 'surprised', [1310, 695]], [C('b08.dlp'), 'hand', 'happy', [960, 600]], [C('b08.lvl'), 'thumb', 'happy']])),
};

/* ================= 6 surface ================= */
const OPEN: [number, number, string][] = [[0.5, 0.73, 'gate'], [0.24, 0.44, ''], [0.5, 0.44, ''], [0.75, 0.44, ''], [0.5, 0.93, ''], [0.82, 0.33, ''], [0.5, 0.1, '']];
const surface: SceneDef = {
  id: 'surface', tint: ['#FBF0D5', '#F3E0AE'],
  Stage: ({f}) => {
    const as = C('b09.asset'), su = C('b09.surf'), ga = C('b09.gaps'), e = LE('b09');
    const FX = 900, FY = 570, FH = 430, FW = FH * 413 / 345;
    const op = (i: number): [number, number] => [FX - FW / 2 + OPEN[i][0] * FW, FY - FH / 2 + OPEN[i][1] * FH];
    return (
      <>
        <Cam f={f} ox={900} oy={640} k={[[0, {s: 1.9}], [su - 6, {s: 1}]]} d={40}>
          <Pic src={N('fortress')} x={FX} y={FY} h={FH} />
          {/* treasure pile in the courtyard */}
          <div style={{opacity: 1 - prog(f, su + 10, 14)}}>
            <Pic src={M('chest')} x={FX} y={FY + 100} h={110} sc={pop(f, as, 150, 12)} />
            <Pic src={P('l14_1')} x={FX - 110} y={FY + 95} h={104} sc={pop(f, as + 10, 150, 12)} />
            <Ic n="phone" x={FX + 110} y={FY + 100} s={80} sc={pop(f, as + 18, 150, 12)} />
            <Pic src={N('bucket')} x={FX + 190} y={FY + 105} h={80} sc={pop(f, as + 26, 150, 12)} style={{clipPath: 'polygon(0 0, 100% 0, 100% 40%, 86% 40%, 78% 100%, 22% 100%, 14% 40%, 0 40%)'}} />
            {[0, 1, 2, 3, 4].map((i) => <Burst key={i} f={f} at={as + 6 + i * 14} x={FX - 70 + i * 40} y={FY + 60 + (i % 2) * 20} r={28} color={COL.yellow} n={6} />)}
          </div>
          {/* openings flash */}
          {OPEN.map((_, i) => {
            const a = su + 8 + i * 8, [x, y] = op(i);
            if (f < a) return null;
            const p = pop(f, a, 200, 11);
            return <div key={i} style={{position: 'absolute', left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: 30, border: `6px solid ${RED}`, background: 'rgba(242,84,91,0.35)', transform: `scale(${p * (1 + 0.1 * osc(f, 0.7, 1, i))})`}} />;
          })}
          {f >= su + 8 + 7 * 8 && <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: soft(f, su + 64, 110)}} width={1} height={1}><rect x={FX - FW / 2 - 14} y={FY - FH / 2 - 14} width={FW + 28} height={FH + 28} rx={30} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="22 14" strokeDashoffset={-f * 1.4} /></svg>}
          {/* in / out */}
          <Stream f={f} a={ga} b={e + 30} x0={500} y0={430} x1={op(1)[0]} y1={op(1)[1]} every={14} d={30} bad={() => true} />
          <Stream f={f} a={ga + 6} b={e + 30} x0={500} y0={640} x1={op(0)[0] - 20} y1={op(0)[1]} every={16} d={30} bad={() => true} />
          <Stream f={f} a={ga + 10} b={e + 30} x0={op(0)[0] + 20} y0={op(0)[1] + 10} x1={1420} y1={720} every={14} d={30} />
        </Cam>
        <TermCard f={f} at={as} out={su - 4} term="Asset" def="Anything of value to the company" ru="всё ценное: данные, серверы, телефоны" small />
        <TermCard f={f} at={su} term="Attack surface" def="The total sum of vulnerabilities in a system that are accessible to an attacker" ru="сумма всех доступных уязвимостей" small hl={[['total sum', su + 16]]} />
        <Box x={600} y={300} w={500} h={66} sc={pop(f, as + 4, 170, 12) * (1 - prog(f, su - 6, 8))} r={14} bw={3}><div style={tx(23)}>Threat — potential danger to an asset</div><div style={tx(20, 500, GREY)}>угроза</div></Box>
        <Box x={600} y={376} w={500} h={66} sc={pop(f, as + 16, 170, 12) * (1 - prog(f, su - 6, 8))} r={14} bw={3}><div style={tx(23)}>Vulnerability — weakness in a system</div><div style={tx(20, 500, GREY)}>уязвимость</div></Box>
        <Cap x={520} y={640} en="get in" ru="войти" col={RED} sc={pop(f, ga, 170, 12)} />
        <Cap x={1400} y={650} en="get data out" ru="вынести данные" col={COL.blue} sc={pop(f, ga + 10, 170, 12)} />
        <Note x={960} y={862} en="Example: OS + web browser both need patches → one attack surface" ru="ОС и браузер без патчей — вместе одна поверхность атаки" sc={pop(f, ga + 40, 170, 12)} size={26} />
        <Cap x={960} y={858} en="data · IP · servers · computers · smartphones · tablets" size={26} sc={pop(f, as + 30, 170, 12) * (1 - prog(f, su - 6, 8))} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [900, 650]], [C('b09.surf'), 'point', 'neutral', [900, 570]], [C('b09.gaps'), 'explain', 'worried', [700, 560]], [LE('b09'), 'point', 'neutral', [960, 862]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [900, 650]], [C('b09.surf'), 'think', 'surprised', [900, 570]], [C('b09.gaps'), 'think', 'think', [1100, 640]], [LE('b09'), 'thumb', 'neutral']])),
};

/* ================= 7 exploit ================= */
const Brick: React.FC<{x: number; y: number; w: number; h: number; dx?: number; dy?: number; rot?: number; c?: string}> = ({x, y, w, h, dx = 0, dy = 0, rot = 0, c = '#B9A99A'}) => <div style={{position: 'absolute', left: x + dx, top: y + dy, width: w - 4, height: h - 4, background: c, border: `4px solid ${NAVY}`, borderRadius: 6, boxSizing: 'border-box', transform: `rotate(${rot}deg)`}} />;
const exploit: SceneDef = {
  id: 'exploit', tint: ['#E8E4F4', '#D2CBEA'],
  Stage: ({f}) => {
    const ex = C('b10.exp'), re = C('b10.rem'), lo = C('b10.loc'), gu = C('s04.guess'), no = C('b11.no');
    const fl = prog(f, ex + 16, 18), lever = prog(f, ex + 34, 22);
    const crack = {x: 960, y: 560};
    const artOp = 1 - prog(f, re - 6, 10);
    const dim = f >= gu && f < no + 20 ? 0.2 : 1;
    const bub = pop(f, gu + 4, 160, 12) * (1 - prog(f, no + 28, 8));
    return (
      <>
        <TermCard f={f} at={ex} term="Exploit" def="A mechanism that leverages a vulnerability to compromise an asset" ru="механизм, использующий уязвимость" small hl={[['leverages a vulnerability', ex + 18]]} />
        <div style={{opacity: artOp}}>
          {Array.from({length: 6}).map((_, r) => Array.from({length: 9}).map((__, c) => {
            const x = 470 + c * 110 + (r % 2 ? -55 : 0), y = 310 + r * 70;
            if (x < 400 || x > 1480) return null;
            const near = Math.abs(y - (crack.y - 35)) < 40;
            const dx = near ? (x < crack.x ? -1 : 1) * 40 * lever : 0;
            const dy = (!near && Math.abs(x - crack.x) < 130 && Math.abs(y - crack.y) < 110) ? (y < crack.y ? -1 : 1) * 8 * lever : 0;
            return <Brick key={r + '_' + c} x={x} y={y} w={110} h={70} dx={dx} dy={dy} c={(r + c) % 3 === 0 ? '#C4B4A5' : '#B9A99A'} />;
          }))}
          <div style={{position: 'absolute', left: crack.x - 6 - 20 * lever, top: crack.y - 42, width: 12 + 40 * lever, height: 70, background: `rgba(255,224,102,${0.4 + 0.6 * lever})`, boxShadow: lever > 0 ? `0 0 ${50 * lever}px ${20 * lever}px rgba(255,224,102,0.8)` : undefined}} />
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: 1 - lever}} width={1} height={1}><path d="M 960 520 L 950 545 L 968 555 L 956 590" stroke={NAVY} strokeWidth={5} fill="none" strokeLinecap="round" /></svg>
          <Pic src={N('crowbar')} x={lerp(520, crack.x - 125, fl) + 6 * lever} y={lerp(900, crack.y + 150, fl) - 40 * lever} h={270} rot={-14 * lever} sc={1} op={fadeIn(f, ex + 4, 4)} style={{transformOrigin: '92% 6%'}} />
          <Burst f={f} at={ex + 34} x={crack.x} y={crack.y} r={110} color={COL.yellow} n={10} />
        </div>
        {/* remote vs local */}
        {f >= re - 6 && (
          <>
            <div style={{position: 'absolute', left: 960, top: 300, width: 4, height: 470, borderLeft: `4px dashed rgba(33,41,63,0.35)`, opacity: fadeIn(f, re, 10)}} />
            <Cap x={660} y={300} en="Remote exploit" ru="по сети" col={COL.blue} size={42} sc={pop(f, re, 170, 12)} />
            <Cap x={1260} y={300} en="Local exploit" ru="с доступом к системе" col={COL.purple} size={42} sc={pop(f, lo, 170, 12)} />
            {/* left */}
            <div style={{opacity: dim === 1 ? 1 : 1}}>
              <Pic src={M('hacker')} x={520} y={600} h={210} sc={pop(f, re + 6, 160, 12)} />
              <Line x1={600} y1={600} x2={lerp(600, 840, prog(f, re + 14, 24))} y2={600} f={f} col={RED} w={8} op={fadeIn(f, re + 12, 4)} />
              {[0, 1, 2].map((r) => <Brick key={r} x={850} y={520 + r * 70} w={110} h={70} />)}
              <div style={{position: 'absolute', left: 892, top: 560, width: 12, height: 100, background: COL.yellow, opacity: fadeIn(f, re + 38, 6)}} />
              <IdCard x={680} y={750} en="ID" w={190} sc={pop(f, re + 26, 170, 12) * 0.8} />
              <StampX f={f} at={re + 34} x={680} y={750} size={130} />
              <Cap x={660} y={810} en="no account needed" ru="без аккаунта" size={26} sc={pop(f, re + 34, 170, 12)} />
            </div>
            {/* right */}
            <div style={{opacity: dim}}>
              <div style={{position: 'absolute', left: 1080, top: 520, width: 220, height: 160, background: '#10162A', border: `5px solid ${NAVY}`, borderRadius: 12, opacity: soft(f, lo + 4, 120), fontFamily: 'Menlo, monospace', ...tx(24, 700, '#6CFF9A'), padding: 12}}>{'> login: admin'}<br />{'> access ✓'}</div>
              <Ic n="user" x={1400} y={600} s={190} sc={pop(f, lo + 6, 160, 12)} />
              <IdCard x={1300} y={760} en="user / admin" w={260} sc={pop(f, lo + 14, 170, 12)} glow={f >= no} />
              <Cap x={1260} y={820} en="needs an account" ru="нужен аккаунт" size={26} sc={pop(f, lo + 24, 170, 12)} />
            </div>
          </>
        )}
        {/* student's guess */}
        {bub > 0.01 && (
          <Box x={1240} y={560} w={480} h={290} r={150} sc={bub} bg="#fff" style={{borderStyle: 'dashed'}}>
            <svg width={300} height={200} style={{overflow: 'visible'}}>
              <rect x={150} y={20} width={110} height={80} rx={8} fill="#2C3550" stroke={NAVY} strokeWidth={5} /><rect x={156} y={26} width={98} height={66} fill="#CFE4F7" /><rect x={190} y={100} width={30} height={20} fill="#7B8499" stroke={NAVY} strokeWidth={4} />
              <path d="M40 140 H110 M50 140 V190 M100 140 V190 M42 90 V140 M42 90 H80 V140" stroke={NAVY} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div style={{position: 'absolute', left: 150, top: 120, width: 100, height: 100}}><Ic n="hacker" x={50} y={50} s={110} /></div>
          </Box>
        )}
        <StampX f={f} at={no} out={no + 26} x={1160} y={560} size={230} />
        <Cap x={960} y={868} en="Local ≠ physical access" ru="локальный — не значит рядом" col={RED} sc={pop(f, no + 14, 170, 12)} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [960, 560]], [C('b10.exp'), 'point', 'neutral', [960, 560]], [C('b10.rem'), 'explain', 'neutral', [660, 600]], [C('b10.loc'), 'point', 'neutral', [1300, 650]], [C('s04.guess'), 'think', 'think', [1240, 560]], [C('b11.no'), 'point', 'happy', [1300, 760]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [960, 560]], [C('b10.exp'), 'think', 'surprised', [960, 560]], [C('b10.loc'), 'idle', 'neutral', [1300, 650]], [C('s04.guess'), 'hand', 'happy', [1240, 560]], [C('b11.no'), 'shrug', 'neutral', [1300, 760]], [C('b11.no', 40), 'thumb', 'happy']])),
};

/* ================= 8 risk ================= */
const COLS: {en: string; ru: string; kind: string}[] = [
  {en: 'Attack surface', ru: 'все щели', kind: 'fort'}, {en: 'Attack vector', ru: 'путь', kind: 'path'}, {en: 'Exploit', ru: 'лом', kind: 'bar'}, {en: 'Risk', ru: 'шанс', kind: 'dice'},
];
const risk: SceneDef = {
  id: 'risk', tint: ['#FBE3EA', '#F5C9D6'],
  Stage: ({f}) => {
    const ri = C('b12.risk'), ba = C('b12.bad'), im = C('b12.imp'), cm = C('b12.cm'), su = C('s05.sum'), ye = C('b13.yes');
    const roll = prog(f, ri + 4, 40, (x) => x);
    const board = pop(f, su - 18, 150, 14);
    const old = 1 - prog(f, su - 22, 14);
    const wd = prog(f, ba + 6, 12), crash = f >= ba + 18;
    const hit = prog(f, ba + 6, 14);
    const ix = (i: number) => 530 + i * 280;
    return (
      <>
        <TermCard f={f} at={ri} out={im - 4} term="Risk" def="Likelihood that a threat exploits a vulnerability → undesirable result" ru="вероятность беды" small hl={[['Likelihood', ri + 14]]} />
        <TermCard f={f} at={im} out={cm - 4} term="Impact" def="The potential damage" ru="ущерб" small />
        <TermCard f={f} at={cm} out={su - 22} term="Countermeasure" def="Actions that mitigate a threat or reduce risk" ru="меры защиты" small />
        <div style={{opacity: old}}>
          <Die x={lerp(430, 700, roll)} y={730 - Math.abs(Math.sin(roll * 9)) * 120 * (1 - roll)} n={f < ba ? ([1, 3, 2, 5, 4, 6][Math.floor(f / 5) % 6]) : 6} rot={roll * 540} col={f >= ba ? '#FFB4B8' : '#fff'} sc={pop(f, ri, 170, 12)} s={180} />
          <Die x={lerp(380, 860, roll)} y={740 - Math.abs(Math.sin(roll * 7)) * 100 * (1 - roll)} n={f < ba ? ([4, 2, 6, 1, 3, 5][Math.floor(f / 6) % 6]) : 5} rot={-roll * 420} col={f >= ba ? '#FFB4B8' : '#fff'} sc={pop(f, ri + 4, 170, 12)} s={160} />
          {/* weight + shop */}
          <Pic src={P('l02_2')} x={1230} y={crash ? 700 : 650} h={crash ? 180 : 220} sc={pop(f, ri + 8, 150, 12)} />
          <svg style={{position: 'absolute', left: 1230 - 70, top: lerp(220, 560, hit * hit) - 20 + (crash ? 70 : 0), overflow: 'visible', opacity: f >= ba + 4 ? 1 : 0}} width={140} height={110} viewBox="0 0 140 110"><path d="M30 20 H110 L132 100 H8 Z" fill="#4D5772" stroke={NAVY} strokeWidth={6} strokeLinejoin="round" /><path d="M55 20 V8 Q70 -4 85 8 V20" fill="none" stroke={NAVY} strokeWidth={6} /><text x={70} y={80} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#fff">1 t</text></svg>
          {crash && [0, 1, 2, 3, 4].map((i) => { const t = (f - ba - 18 + i * 3); const q = prog(f, ba + 18, 30); return <div key={i} style={{position: 'absolute', left: 1230 + (i - 2) * 60 * (0.4 + q), top: 740 - q * 60 - (i % 2) * 20, width: 50 + q * 40, height: 50 + q * 40, borderRadius: '50%', background: '#B9B2A8', opacity: 0.7 * (1 - q), transform: 'translate(-50%,-50%)'}} />; })}
          <Burst f={f} at={ba + 18} x={1230} y={700} r={150} color={RED} n={12} />
          <Bar x={1230} y={300} w={300} h={34} v={f < im ? 0 : prog(f, im + 4, 40)} col={RED} en="Impact" op={fadeIn(f, im, 6)} />
          <Pic src={M('shield')} x={lerp(520, 1010, prog(f, cm + 2, 26))} y={640} h={300} sc={pop(f, cm - 4, 150, 12)} />
          {f >= cm + 28 && <Burst f={f} at={cm + 28} x={1020} y={640} r={120} color={COL.blue} n={10} />}
        </div>
        {/* board */}
        {f >= su - 18 && COLS.map((c, i) => {
          const a = su + i * 11;
          const p = pop(f, a, 170, 12);
          return (
            <Box key={i} x={ix(i)} y={560} w={256} h={430} sc={p * board} bg="#fff" r={20} style={{justifyContent: 'flex-start', paddingTop: 16, boxShadow: f >= ye + 6 ? `0 0 0 6px ${COL.yellow}` : undefined}}>
              <div style={tx(30)}>{c.en}</div><div style={tx(22, 500, GREY)}>{c.ru}</div>
              <div style={{position: 'relative', width: 200, height: 250, marginTop: 8}}>
                {c.kind === 'fort' && <><Pic src={N('fortress')} x={100} y={120} h={190} />{[[100, 150], [60, 100], [100, 100], [140, 100]].map(([x, y], k) => <div key={k} style={{position: 'absolute', left: x - 12, top: y - 12, width: 24, height: 24, borderRadius: 12, border: `4px solid ${RED}`, background: 'rgba(242,84,91,0.35)'}} />)}</>}
                {c.kind === 'path' && <svg width={200} height={250}><polyline points="20,40 90,110 60,170 160,220" fill="none" stroke={NAVY} strokeWidth={9} strokeDasharray="18 14" strokeLinecap="round" /><circle cx={160} cy={220} r={14} fill={RED} stroke={NAVY} strokeWidth={4} /></svg>}
                {c.kind === 'bar' && <Pic src={N('crowbar')} x={100} y={125} h={170} />}
                {c.kind === 'dice' && <><Die x={65} y={110} n={3} s={90} rot={-12} /><Die x={140} y={150} n={5} s={90} rot={14} /></>}
              </div>
            </Box>
          );
        })}
        <Cap x={960} y={845} en="Exam!" col={RED} size={48} sc={pop(f, ye + 8, 170, 12) * board} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [800, 650]], [C('b12.bad'), 'point', 'worried', [1230, 650]], [C('b12.imp'), 'explain', 'worried', [1230, 400]], [C('b12.cm'), 'point', 'happy', [1000, 640]], [C('s05.sum'), 'think', 'neutral', [960, 560]], [C('b13.yes'), 'cheer', 'happy']])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [800, 650]], [C('b12.risk'), 'think', 'think'], [C('b12.bad'), 'panic', 'worried', [1230, 650]], [C('b12.cm'), 'idle', 'surprised', [1000, 640]], [C('s05.sum'), 'thumb', 'proud', [960, 560]], [C('b13.yes'), 'thumb', 'proud']])),
};

/* ================= 9 manage ================= */
const manage: SceneDef = {
  id: 'manage', tint: ['#FFF6CC', '#FBE69A'],
  Stage: ({f}) => {
    const rm = C('b14.rm'), bk = C('b14.bike'), ac = C('b14.acc'), av = C('b14.avo'), rd = C('b14.red'), tr = C('b14.tra'), e = LE('b14');
    const PX = [1500, 1900, 2300, 2700];
    const camX = f < bk ? 0 : f < av ? 960 - PX[0] : f < rd ? 960 - PX[1] : f < tr ? 960 - PX[2] : 960 - PX[3];
    const stage = f < bk ? 0 : f < ac ? 0 : f < av ? 0 : f < rd ? 1 : f < tr ? 2 : 3;
    const tgt = [[rm, 0], [bk, -540], [av, -940], [rd, -1340], [tr, -1740]] as [number, number][];
    let cx = 0;
    tgt.forEach(([a, x], i) => { if (f >= a) cx = lerp(i === 0 ? 0 : tgt[i - 1][1], x, prog(f, a, 34)); });
    cx = f < bk ? 0 : cx;
    const beam = f < rm + 24 ? lerp(-18, 18, prog(f, rm + 4, 20)) : lerp(18, 0, prog(f, rm + 30, 30)) + (f < rm + 70 ? osc(f, 0.5, 4) : 0);
    const bikeX = f < bk ? 300 : f < av ? lerp(1200, 1500, prog(f, bk, 40)) : f < rd ? 1900 : f < tr ? 2300 : 2700;
    const bikeEnter = f >= bk ? prog(f, bk, 40) : 0;
    const bx = f < av ? lerp(1100, 1500, bikeEnter) : (f < rd ? lerp(1500, 1900, prog(f, av, 34)) : f < tr ? lerp(1900, 2300, prog(f, rd, 34)) : lerp(2300, 2700, prog(f, tr, 34)));
    void bikeX; void stage;
    const rideBounce = Math.abs(osc(f, 0.5, 3));
    const panel = (i: number, a: number, en: string, ru: string) => (
      <>
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}><rect x={PX[i] - 8} y={400} width={16} height={330} fill="#B58B5A" stroke={NAVY} strokeWidth={5} opacity={fadeIn(f, a - 8, 8)} /></svg>
        <Box x={PX[i]} y={330} w={340} h={88} sc={pop(f, a - 8, 170, 12)} bg={COL.yellow} r={14}><div style={tx(32, 900)}>{en}</div><div style={tx(22, 600)}>{ru}</div></Box>
      </>
    );
    return (
      <>
        <TermCard f={f} at={rm} out={bk - 4} term="Risk management" def="Balance the cost of protection against the value it gives" ru="баланс цены и пользы защиты" small />
        <Cam f={f} k={[]}><div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translateX(${cx}px)`}}>
<div style={{opacity: 1 - prog(f, bk - 4, 16)}}>
          {/* scale */}
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: soft(f, rm, 110)}} width={1} height={1}>
            <path d="M 700 760 L 640 800 H 760 Z" fill="#B58B5A" stroke={NAVY} strokeWidth={5} /><rect x={692} y={450} width={16} height={320} fill="#B58B5A" stroke={NAVY} strokeWidth={5} />
            <g transform={`rotate(${beam} 700 450)`}><rect x={440} y={440} width={520} height={22} rx={11} fill="#D9A760" stroke={NAVY} strokeWidth={5} />
              <g transform={`rotate(${-beam} 460 451)`}><line x1={460} y1={451} x2={400} y2={560} stroke={NAVY} strokeWidth={4} /><line x1={460} y1={451} x2={520} y2={560} stroke={NAVY} strokeWidth={4} /><path d="M 390 560 H 530 Q 520 610 460 612 Q 400 610 390 560 Z" fill="#C9D1E3" stroke={NAVY} strokeWidth={5} /></g>
              <g transform={`rotate(${-beam} 940 451)`}><line x1={940} y1={451} x2={880} y2={560} stroke={NAVY} strokeWidth={4} /><line x1={940} y1={451} x2={1000} y2={560} stroke={NAVY} strokeWidth={4} /><path d="M 870 560 H 1010 Q 1000 610 940 612 Q 880 610 870 560 Z" fill="#C9D1E3" stroke={NAVY} strokeWidth={5} /></g>
            </g>
          </svg>
          <div style={{position: 'absolute', left: 0, top: 0, opacity: soft(f, rm + 6, 110)}}>
            <div style={{position: 'absolute', left: 460 - 75, top: 440 + beam * (-5.4) * 0 + 480 * Math.sin(0) , width: 0, height: 0}} />
          </div>
          <Cap x={460} y={650 + beam * 4} en="cost of protection" ru="цена защиты" sc={pop(f, rm + 8, 170, 12)} size={26} />
          <Cap x={940} y={650 - beam * 4} en="value protected" ru="что защищаем" sc={pop(f, rm + 8, 170, 12)} size={26} />
          {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 430 + i * 26 - 13 + (i === 1 ? 6 : 0), top: 528 + beam * 4.6 - i * 12, width: 28, height: 28, borderRadius: 14, background: COL.yellow, border: `3px solid ${NAVY}`, opacity: pop(f, rm + 10 + i * 5, 190, 12)}} />)}
          <BucketClean x={940} y={500 + beam * -4.6 + 10} h={110} sc={pop(f, rm + 14, 170, 12)} />
</div>
          {/* road */}
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}><rect x={1050} y={760} width={1900} height={90} fill="#8A93A8" stroke={NAVY} strokeWidth={6} opacity={fadeIn(f, bk, 10)} /><line x1={1050} y1={805} x2={2950} y2={805} stroke="#fff" strokeWidth={6} strokeDasharray="40 30" opacity={fadeIn(f, bk, 10)} /></svg>
          {f >= bk && <Pic src={N('bicycle')} x={bx} y={690 - rideBounce * (f >= av && f < rd ? 0 : 1)} h={190} sc={pop(f, bk, 150, 14)} />}
<div style={{opacity: 1 - prog(f, av - 6, 16)}}>
          {panel(0, ac, 'Risk acceptance', 'принять')}
          {/* 1 accept */}
          <Helmet x={PX[0] - 90} y={520} s={90} sc={pop(f, ac + 8, 170, 12)} />
          <Box x={PX[0] - 90} y={606} w={100} h={46} sc={pop(f, ac + 14, 170, 12)} bg={COL.red} r={10} bw={3}><div style={tx(30, 900, '#fff')}>$500</div></Box>
          <Txt3 x={PX[0] + 10} y={540} t=">" sc={pop(f, ac + 22, 170, 12)} />
          <Ic n="bug" x={PX[0] + 100} y={525} s={60} sc={pop(f, ac + 24, 170, 12)} /><Box x={PX[0] + 100} y={606} w={80} h={46} sc={pop(f, ac + 28, 170, 12)} bg={COL.green} r={10} bw={3}><div style={tx(30, 900, '#fff')}>$5</div></Box>
          <Cap x={PX[0]} y={870} en="protection costs more than the risk" ru="защита дороже риска" size={26} sc={pop(f, ac + 32, 170, 12)} />
</div>
<div style={{opacity: 1 - prog(f, rd - 6, 16)}}>
          {panel(1, av, 'Risk avoidance', 'избежать')}
          {/* 2 avoid */}
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: fadeIn(f, av + 4, 8)}} width={1} height={1}><path d={`M ${PX[1] - 130} 560 L ${PX[1]} 460 L ${PX[1] + 130} 560 V 740 H ${PX[1] - 130} Z`} fill="#D9A760" stroke={NAVY} strokeWidth={6} strokeLinejoin="round" opacity={0.55} /></svg>
          <Ic n="lock" x={PX[1]} y={640} s={90} sc={pop(f, av + 16, 170, 12)} />
          <Box x={PX[1] + 190} y={540} w={150} h={64} rot={-8} sc={pop(f, av + 10, 170, 12) * (1 - prog(f, av + 40, 24))} bg={COL.coral} r={8} bw={3}><div style={tx(24, 800, '#fff')}>FUN PARK</div></Box>
          <Cap x={PX[1]} y={870} en="no risk, no benefit" ru="нет риска — нет пользы" size={26} sc={pop(f, av + 32, 170, 12)} />
</div>
<div style={{opacity: 1 - prog(f, tr - 6, 16)}}>
          {panel(2, rd, 'Risk reduction', 'снизить')}
          {/* 3 reduce */}
          <Helmet x={PX[2] - 14} y={lerp(380, 590, prog(f, rd + 10, 14) * prog(f, rd + 10, 14))} s={110} sc={pop(f, rd + 4, 150, 14)} />
          <Burst f={f} at={rd + 24} x={PX[2]} y={600} r={90} color={COL.yellow} n={8} />
          <Box x={PX[2] + 130} y={470} w={210} h={70} rot={8} sc={pop(f, rd + 24, 170, 12)} bg={COL.green} r={14}><div style={tx(26, 900, '#fff')}>most common</div><div style={tx(20, 600, '#fff')}>самый частый</div></Box>
          <Cap x={PX[2]} y={870} en="weigh cost of loss, mitigation, benefits" ru="взвесь цену потери, защиты и пользы" size={26} sc={pop(f, rd + 32, 170, 12)} w={460} />
</div>
          {panel(3, tr, 'Risk transfer', 'передать')}
          {/* 4 transfer */}
          <Pic src={P('l02_2')} x={PX[3] + 260} y={560} h={200} sc={pop(f, tr + 6, 160, 12)} />
          <Cap x={PX[3] + 260} y={665} en="Insurance company" ru="третья сторона" size={26} sc={pop(f, tr + 10, 170, 12)} />
          <Paper x={lerp(PX[3] - 150, PX[3] + 200, prog(f, tr + 10, 26))} y={lerp(560, 520, prog(f, tr + 10, 26)) - Math.sin(prog(f, tr + 10, 26) * Math.PI) * 70} en="Insurance" rot={-8} sc={pop(f, tr + 6, 170, 12)} op={1 - prog(f, tr + 38, 8)} />
          <div style={{position: 'absolute', left: lerp(PX[3] - 70, PX[3] + 240, prog(f, tr + 30, 30)) - 22, top: lerp(660, 440, prog(f, tr + 30, 30)) - Math.sin(prog(f, tr + 30, 30) * Math.PI) * 80 - 22, width: 44, height: 44, borderRadius: 22, background: RED, border: `4px solid ${NAVY}`, opacity: f >= tr + 30 ? 1 - prog(f, tr + 58, 8) : 0}} />
        </div></Cam>
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [700, 540]], [C('b14.bike'), 'point', 'happy', [960, 690]], [C('b14.acc'), 'explain', 'neutral', [960, 560]], [C('b14.avo'), 'point', 'neutral', [960, 600]], [C('b14.red'), 'point', 'happy', [960, 560]], [C('b14.tra'), 'explain', 'neutral', [960, 560]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [700, 540]], [C('b14.bike'), 'idle', 'happy', [960, 690]], [C('b14.acc'), 'think', 'think', [960, 560]], [C('b14.avo'), 'shrug', 'neutral', [960, 600]], [C('b14.red'), 'thumb', 'happy', [960, 560]], [C('b14.tra'), 'hand', 'surprised', [960, 560]]])),
};
const Txt3: React.FC<{x: number; y: number; t: string; sc?: number}> = ({x, y, t, sc = 1}) => <div style={{position: 'absolute', left: x - 30, top: y - 40, width: 60, textAlign: 'center', transform: `scale(${sc})`, fontFamily: FONT, ...tx(74, 900, RED)}}>{t}</div>;

/* ================= 10 hats ================= */
/** one hat cut out of the hat stand picture, centred at x,y */
const HATS: Record<string, [number, number, string]> = {w: [0.22, 0.26, 'inset(5% 50% 55% 0%)'], g: [0.75, 0.3, 'inset(9% 0% 52% 50%)'], b: [0.4, 0.6, 'inset(44% 28% 20% 8%)']};
const Hat: React.FC<{x: number; y: number; k: 'w' | 'g' | 'b'; h?: number; rot?: number; sc?: number; op?: number}> = ({x, y, k, h = 300, rot = 0, sc = 1, op = 1}) => {
  const [cx, cy, clip] = HATS[k], w = (h * 313) / 335;
  if (sc <= 0.001 || op <= 0) return null;
  return <div style={{position: 'absolute', left: 0, top: 0, width: 0, height: 0, opacity: op, transform: `rotate(${rot}deg) scale(${sc})`, transformOrigin: `${x}px ${y}px`}}><Pic src={N('hatstand')} x={x + (0.5 - cx) * w} y={y + (0.5 - cy) * h} h={h} style={{clipPath: clip}} /></div>;
};
const Moneybag: React.FC<{x: number; y: number; s?: number; sc?: number}> = ({x, y, s = 90, sc = 1}) => sc <= 0.001 ? null : (
  <svg viewBox="0 0 100 100" width={s} height={s} style={{position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', transform: `scale(${sc})`}}><path d="M36 18 L30 6 Q50 0 70 6 L64 18 Q96 44 90 76 Q84 96 50 96 Q16 96 10 76 Q4 44 36 18 Z" fill="#C9A24A" stroke={NAVY} strokeWidth={5} strokeLinejoin="round" /><text x={50} y={74} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#fff" stroke={NAVY} strokeWidth={2}>$</text></svg>
);
const HK = [['Clever programmer', 'умный программист'], ['Network pro who protects', 'защитник сети'], ['Unauthorized access', 'взломщик'], ['Blocks access, wipes data', 'ломает и стирает']];
const hats: SceneDef = {
  id: 'hats', tint: ['#DCEEFA', '#BFE0F5'],
  Stage: ({f}) => {
    const hk = C('b16.hk'), wh = C('b16.wh'), bl = C('b16.bl'), gu = C('s07.guess'), no = C('b17.no'), pu = C('b17.pub'), ta = C('b17.ta');
    const W = (a: number, b: number) => Math.min(fadeIn(f, a, 8), 1 - prog(f, b - 6, 8));
    const SX = 900, SY = 600, SH = 400, SW = SH * 313 / 335;
    const lift = (a: number, k: 'w' | 'g' | 'b', tx2: number, ty: number, b: number) => {
      const q = prog(f, a, 24), [cx, cy] = HATS[k];
      const hx = SX - SW / 2 + cx * SW, hy = SY - SH / 2 + cy * SH;
      return <Hat k={k} x={lerp(hx, tx2, q)} y={lerp(hy, ty, q) - Math.sin(q * Math.PI) * 60} h={lerp(SH, 250, q)} rot={q * 8} op={1 - prog(f, b, 8)} />;
    };
    const gcx = SX - SW / 2 + 0.75 * SW, gcy = SY - SH / 2 + 0.3 * SH;
    return (
      <>
        <TermCard f={f} at={hk} out={wh - 4} term="Hacker" ru="у слова много значений" />
        <TermCard f={f} at={wh} out={bl - 4} term="White hat" def="Ethical and legal: runs penetration tests, reports holes" ru="этичный хакер, действует по закону" small />
        <TermCard f={f} at={bl} out={gu - 4} term="Black hat" def="A criminal: attacks for personal gain or out of malice" ru="преступник" small />
        <TermCard f={f} at={gu} out={ta - 4} term="Grey hat" def="Breaks in without permission, but not for gain; then discloses the hole" ru="серый: без разрешения, но не ради выгоды" small hl={[['not for gain', no + 20]]} />
        <TermCard f={f} at={ta} term="Threat actors" def="Grey hats and black hats" ru="серые и чёрные шляпы" small />
        {/* hacker cards */}
        {HK.map(([en, ru], i) => <Box key={i} x={580} y={350 + i * 112} w={330} h={92} sc={pop(f, hk + 6 + i * 12, 170, 12) * (1 - prog(f, wh - 8, 8))} r={16}><div style={tx(27)}>{en}</div><div style={tx(21, 500, GREY)}>{ru}</div></Box>)}
        {/* stand */}
        <Pic src={N('hatstand')} x={lerp(1000, SX, prog(f, wh - 10, 20))} y={SY + osc(f, 3, 3)} h={SH} sc={pop(f, hk - 6, 150, 13)} />
        {/* the lifted hats */}
        <div style={{transform: `translateX(${lerp(1000 - SX, 0, prog(f, wh - 10, 20))}px)`}}>
          {f >= wh && lift(wh, 'w', 1290, 410, bl - 6)}
          {f >= bl && lift(bl, 'b', 1290, 410, gu - 4)}
        </div>
        {/* white hat figure */}
        <div style={{opacity: W(wh + 10, bl)}}>
          <Ic n="user" x={1290} y={600} s={170} />
          <Pic src={M('magnifier')} x={1190} y={640} h={110} rot={-14} />
          <Ic n="bug" x={1130} y={600} s={50} sc={pop(f, wh + 30, 180, 12)} />
          <Lap x={1450} y={720} w={190} sc={pop(f, wh + 36, 160, 12)}><div style={{position: 'absolute', inset: 0, background: '#E6ECF8', ...tx(22, 800), textAlign: 'center', paddingTop: 20}}>bug<br />report</div></Lap>
          <Arrow f={f} at={wh + 30} x1={1340} y1={640} x2={1390} y2={700} width={7} head={18} />
          <Cap x={1290} y={790} en="sometimes bounties / prizes" ru="иногда награды" size={26} sc={pop(f, wh + 40, 170, 12)} />
        </div>
        {/* black hat figure */}
        <div style={{opacity: W(bl + 10, gu)}}>
          <Pic src={M('hacker')} x={1290} y={610} h={220} />
          <Moneybag x={1440} y={700} sc={pop(f, bl + 24, 170, 12)} />
        </div>
        {/* grey hat: glow, halo, crack */}
        {f >= gu && f < ta + 30 && <div style={{position: 'absolute', left: gcx - 90, top: gcy - 70, width: 180, height: 120, borderRadius: 60, boxShadow: `0 0 ${30 + 14 * osc(f, 0.9, 1)}px 12px rgba(255,201,64,0.7)`, opacity: W(gu, no + 30) * 0.9}} />}
        {f >= gu + 6 && f < no && <svg style={{position: 'absolute', left: gcx - 70, top: gcy - 112, overflow: 'visible'}} width={140} height={50}><ellipse cx={70} cy={25} rx={62} ry={16} fill="none" stroke={COL.yellow} strokeWidth={9} /></svg>}
        {f >= no && f < no + 40 && <Split f={f} a={no} x={gcx} y={gcy - 86} w={140} h={50}><svg width={140} height={50}><ellipse cx={70} cy={25} rx={62} ry={16} fill="none" stroke={COL.yellow} strokeWidth={9} /></svg></Split>}
        <div style={{opacity: W(no + 4, pu)}}>
          <Ic n="door" x={1290} y={590} s={230} />
          <Box x={1290} y={470} w={300} h={80} rot={-6} bg={RED} r={10} bw={4} sc={pop(f, no + 8, 170, 12)}><div style={{...tx(28, 900, '#fff')}}>NO PERMISSION</div><div style={tx(20, 600, '#fff')}>без разрешения</div></Box>
          <svg style={{position: 'absolute', left: 1230, top: 520, overflow: 'visible', opacity: fadeIn(f, no + 14, 6)}} width={120} height={150}><path d="M60 0 L48 50 L72 80 L52 150" stroke={NAVY} strokeWidth={6} fill="none" /></svg>
        </div>
        <div style={{opacity: W(pu, ta)}}>
          <Ic n="user" x={1330} y={610} s={190} />
          <Hat k="g" x={1330} y={500} h={190} />
          <Ic n="megaphone" x={1210} y={600} s={120} rot={-12} />
          {[0, 1, 2].map((i) => <svg key={i} style={{position: 'absolute', left: 1150 - i * 36, top: 600, overflow: 'visible', opacity: 0.8 - ((f / 8 + i) % 3) * 0.25}} width={1} height={1}><path d="M 0 -26 Q -16 0 0 26" fill="none" stroke={COL.coral} strokeWidth={6} strokeLinecap="round" /></svg>)}
          <Box x={1330} y={780} w={380} h={74} bg="#fff" r={14} sc={pop(f, pu + 12, 170, 12)}><div style={tx(24)}>not for gain, no damage</div><div style={tx(20, 500, GREY)}>не ради выгоды, без ущерба</div></Box>
          <Cap x={1330} y={706} en="discloses the hole" ru="раскрывает дыру" size={26} sc={pop(f, pu + 4, 170, 12)} />
        </div>
        {f >= ta && <div style={{opacity: fadeIn(f, ta, 8)}}>
          <Hat k="g" x={1180} y={470} h={230} sc={pop(f, ta, 170, 12)} /><Hat k="b" x={1400} y={470} h={230} sc={pop(f, ta + 8, 170, 12)} />
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}><path d="M 1090 560 Q 1090 610 1140 610 H 1180 Q 1290 610 1290 650 Q 1290 610 1400 610 H 1440 Q 1490 610 1490 560" fill="none" stroke={NAVY} strokeWidth={7} strokeLinecap="round" strokeDasharray="500" strokeDashoffset={500 * (1 - prog(f, ta + 10, 24))} /></svg>
          <Box x={1290} y={730} w={560} h={110} bg={COL.yellow} r={16} sc={pop(f, ta + 24, 170, 12)}><div style={tx(28, 900)}>Threat actors = grey + black</div><div style={tx(22, 600)}>в курсе: серые и чёрные</div></Box>
        </div>}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [600, 450]], [C('b16.wh'), 'point', 'happy', [1290, 520]], [C('b16.bl'), 'point', 'worried', [1290, 560]], [C('s07.guess'), 'think', 'think', [1000, 500]], [C('b17.no'), 'point', 'worried', [1290, 560]], [C('b17.pub'), 'explain', 'neutral', [1300, 600]], [C('b17.ta'), 'point', 'neutral', [1290, 600]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [600, 450]], [C('b16.bl'), 'think', 'think'], [C('s07.guess'), 'hand', 'happy', [1000, 500]], [C('b17.no'), 'panic', 'surprised', [1290, 560]], [C('b17.pub'), 'think', 'think', [1300, 600]], [C('b17.ta'), 'thumb', 'neutral']])),
};

/* ================= 11 history ================= */
const Switchboard: React.FC<{x: number; y: number; f: number; green: number; sc?: number}> = ({x, y, f, green, sc = 1}) => (
  <div style={{position: 'absolute', left: x - 260, top: y - 170, width: 520, height: 340, transform: `scale(${sc})`, background: '#9A6B3E', border: `7px solid ${NAVY}`, borderRadius: 22, boxSizing: 'border-box', boxShadow: '0 12px 0 rgba(33,41,63,0.15)'}}>
    <svg width={506} height={326}>
      {[0, 1, 2, 3, 4, 5].map((i) => <g key={i}><circle cx={60 + i * 80} cy={52} r={17} fill={green > i / 6 + 0.05 ? '#6CFF9A' : '#7B3F2C'} stroke={NAVY} strokeWidth={4} style={{filter: green > i / 6 + 0.05 ? 'drop-shadow(0 0 10px #6CFF9A)' : undefined}} /></g>)}
      {[0, 1, 2].map((r) => [0, 1, 2, 3, 4, 5].map((i) => <circle key={r + '_' + i} cx={60 + i * 80} cy={130 + r * 64} r={13} fill="#2B1A12" stroke={NAVY} strokeWidth={4} />))}
      {[0, 1, 2].map((i) => <path key={i} d={`M ${100 + i * 160} 130 Q ${120 + i * 160} 300 ${180 + i * 160} 280`} fill="none" stroke={[COL.coral, COL.yellow, COL.teal][i]} strokeWidth={8} strokeLinecap="round" />)}
    </svg>
  </div>
);
const Calendar: React.FC<{x: number; y: number; top: string; big: string; sc?: number; flip?: number; col?: string}> = ({x, y, top, big, sc = 1, flip = 0, col = RED}) => sc <= 0.001 ? null : (
  <div style={{position: 'absolute', left: x - 120, top: y - 110, width: 240, height: 220, transform: `scale(${sc})`, background: '#fff', border: `6px solid ${NAVY}`, borderRadius: 18, overflow: 'hidden', fontFamily: FONT, boxShadow: '0 8px 0 rgba(33,41,63,0.12)', textAlign: 'center'}}>
    <div style={{height: 56, background: col, borderBottom: `5px solid ${NAVY}`, ...tx(34, 900, '#fff'), lineHeight: '56px'}}>{top}</div>
    <div style={{transform: `scaleY(${Math.cos(flip * Math.PI)})`, transformOrigin: '50% 0%', ...tx(64, 900), marginTop: 30}}>{big}</div>
  </div>
);
const history: SceneDef = {
  id: 'history', tint: ['#F6ECD6', '#E8D4A8'],
  Stage: ({f}) => {
    const ph = C('b18.phr'), wh = C('b18.whis'), wa = C('b18.war'), e = LE('b18');
    const toL = prog(f, wa - 6, 24);
    const tone = prog(f, wh + 8, 26, (x) => x);
    const green = prog(f, wh + 30, 30);
    const flip = prog(f, wa, 20);
    const nums = ['555-0147', '555-0148', '555-0149', '555-0150', '555-0151', '555-0152'];
    const ni = Math.floor(clamp01((f - wa - 16) / 70) * 12);
    return (
      <>
        <TermCard f={f} at={ph} out={wa - 4} term="Phreaking" def="phone freaking: tricking the telephone network" ru="обман телефонной сети тоном" small />
        <TermCard f={f} at={wa} term="War dialing" def="Dialing every number to find computers, bulletin boards and fax machines" ru="обзвон всех номеров, потом подбор паролей" small />
        <Switchboard x={lerp(880, 560, toL)} y={lerp(570, 600, toL)} f={f} green={green} sc={pop(f, ph - 8, 150, 13) * lerp(1, 0.62, toL)} />
        <Calendar x={lerp(1260, 1440, toL)} y={lerp(430, 360, toL)} top={flip < 0.5 ? 'YEAR' : 'YEAR'} big={flip < 0.5 ? '1960s' : 'mid-1980s'} flip={flip < 0.5 ? flip : 1 - flip} sc={pop(f, ph + 6, 170, 12) * lerp(1, 0.85, toL)} />
        {/* whistle + tone */}
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: fadeIn(f, wh, 6) * (1 - toL)}} width={1} height={1}>
          <rect x={360} y={470} width={90} height={34} rx={14} fill={COL.yellow} stroke={NAVY} strokeWidth={5} transform={`rotate(${osc(f, 0.2, 5)} 400 487)`} /><circle cx={448} cy={487} r={22} fill={COL.yellow} stroke={NAVY} strokeWidth={5} />
          <path d={Array.from({length: 40}).map((_, i) => `${i ? 'L' : 'M'} ${480 + i * 6} ${487 + Math.sin(i * 0.9 - f * 0.6) * 20 * (i / 40)}`).join(' ')} fill="none" stroke={COL.coral} strokeWidth={6} strokeLinecap="round" strokeDasharray="300" strokeDashoffset={300 * (1 - tone) * 0 + 0} opacity={tone > 0 ? Math.min(1, tone * 3) * (1 - prog(f, wh + 46, 10)) : 0} />
        </svg>
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: fadeIn(f, wh + 34, 8) * (1 - toL)}} width={1} height={1}>
          <path d="M 1140 680 Q 1280 800 1400 700" fill="none" stroke={NAVY} strokeWidth={8} strokeDasharray="20 14" strokeDashoffset={-f * 2} />
          <circle cx={1440} cy={680} r={44} fill="#8EC5F0" stroke={NAVY} strokeWidth={6} /><path d="M 1396 680 H 1484 M 1440 636 V 724 M 1415 650 Q 1440 680 1415 710 M 1465 650 Q 1440 680 1465 710" stroke={NAVY} strokeWidth={4} fill="none" />
        </svg>
        <Cap x={1440} y={745} en="$0" ru="звонок бесплатно" col={COL.green} size={34} sc={pop(f, wh + 40, 170, 12) * (1 - toL)} />
        {/* war dialing */}
        {f >= wa - 4 && <>
          <Pic src={P('l04_6')} x={980} y={560} h={250} sc={pop(f, wa + 2, 150, 12)} />
          <Box x={1260} y={560} w={300} h={330} sc={pop(f, wa + 6, 160, 12)} bg="#1D2A3F" style={{justifyContent: 'flex-start', paddingTop: 12, alignItems: 'stretch', padding: '12px 14px', fontFamily: 'Menlo, monospace'}}>
            {Array.from({length: 6}).map((_, r) => { const idx = ni - 5 + r, found = ni >= 11, row = Math.max(0, idx); const isF = found && r === 5; return <div key={r} style={{...tx(25, 700, isF ? '#6CFF9A' : '#98A3BC'), marginBottom: 8, opacity: idx < 0 ? 0 : 1}}>{`555-${String(147 + row).padStart(4, '0')}  ${isF ? 'computer found!' : 'no answer'}`}</div>; })}
          </Box>
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: fadeIn(f, wa + 90, 8)}} width={1} height={1}>
            {null}
          </svg>
          <Pic src={P('l10_8')} x={1480} y={580} h={110} sc={pop(f, wa + 84, 170, 12)} rot={osc(f, 0.5, 6)} />
          <Cap x={1480} y={660} en="password-cracking" ru="подбор паролей" size={26} sc={pop(f, wa + 90, 170, 12)} />
          <Cap x={980} y={720} en="finds computers, bulletin boards, fax" size={26} sc={pop(f, wa + 20, 170, 12)} w={420} />
        </>}
        <Note x={960} y={862} en="Since then, threat actor profiles and motives changed a lot" ru="с тех пор мотивы сильно изменились" sc={pop(f, e + 6, 170, 12)} size={26} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [880, 570]], [C('b18.whis'), 'point', 'happy', [480, 487]], [C('b18.war'), 'explain', 'neutral', [980, 560]], [LE('b18'), 'point', 'neutral', [960, 862]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [880, 570]], [C('b18.whis'), 'thumb', 'happy', [1440, 680]], [C('b18.war'), 'think', 'surprised', [1260, 560]], [LE('b18'), 'idle', 'neutral']])),
};

/* ================= 12 actors ================= */
const ACT: {c: string; en: string; ru: string; term: string; def: string; tru: string; src: () => React.ReactNode; h: number}[] = [
  {c: 'b19.sk', en: 'Script kiddies', ru: 'новички', term: 'Script kiddies', def: '1990s: inexperienced, use ready scripts and tools; to cause harm, not for profit', tru: 'новички с чужими скриптами', src: () => N('kid') as unknown as React.ReactNode, h: 330},
  {c: 'b19.vb', en: 'Vulnerability brokers', ru: 'брокеры', term: 'Vulnerability brokers', def: 'Grey hats: find exploits and report them to vendors, for prizes or rewards', tru: 'ищут эксплойты, сообщают производителям', src: () => N('broker') as unknown as React.ReactNode, h: 340},
  {c: 'b19.ha', en: 'Hacktivists', ru: 'протест', term: 'Hacktivists', def: 'Grey hats: political and social protest: leaks, videos, articles, DDoS', tru: 'протест', src: () => N('activist') as unknown as React.ReactNode, h: 330},
  {c: 'b19.cc', en: 'Cybercriminals', ru: 'ради денег', term: 'Cybercriminals', def: 'Black hats: attack for money, alone or for big crime organizations', tru: 'ради денег', src: () => M('hacker') as unknown as React.ReactNode, h: 330},
  {c: 'b19.ss', en: 'State-sponsored', ru: 'для государства', term: 'State-sponsored', def: 'Spying and sabotage for a government: foreign governments, terrorist groups, corporations', tru: 'на государство', src: () => N('agent') as unknown as React.ReactNode, h: 350},
];
const actors: SceneDef = {
  id: 'actors', tint: ['#E2E8F2', '#C9D3E6'],
  Stage: ({f}) => {
    const st = ACT.map((a) => C(a.c)), as = C('s08.ask'), dp = C('b20.dep'), e = LE('b20');
    const cur = st.reduce((k, a, i) => (f >= a ? i : k), -1);
    const slotX = (i: number) => 505 + i * 230;
    const cam = prog(f, st[0] - 20, 30);
    const split = prog(f, dp, 24);
    const flick = f >= as && f < dp + 80 ? (Math.floor((f - as) / 9) % 2 === 0 ? 'w' : 'b') : null;
    return (
      <>
        <TermCard f={f} at={scene('actors').startF} out={st[0] - 6} term="Threat actors" ru="кто атакует" />
        {ACT.map((a, i) => <TermCard key={i} f={f} at={st[i]} out={i < 4 ? st[i + 1] - 4 : as - 4} term={a.term} def={a.def} ru={a.tru} small />)}
        {/* wall */}
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
          <rect x={395} y={300} width={1130} height={480} rx={10} fill="#D4DBEA" stroke={NAVY} strokeWidth={6} opacity={soft(f, 0, 100)} />
          {[0, 1, 2, 3, 4, 5].map((i) => <g key={i}><line x1={395} y1={360 + i * 72} x2={1525} y2={360 + i * 72} stroke="#8B97B3" strokeWidth={3} /><text x={410} y={354 + i * 72} fontFamily={FONT} fontWeight={800} fontSize={20} fill="#66728C">{190 - i * 10}</text></g>)}
          {[0, 1, 2, 3, 4].map((i) => <g key={i}><rect x={slotX(i) - 100} y={290} width={200} height={20} fill={cur === i ? COL.yellow : '#B8C2D8'} stroke={NAVY} strokeWidth={3} /><text x={slotX(i)} y={282} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={NAVY}>{i + 1}</text>{cur === i && <polygon points={`${slotX(i) - 100},310 ${slotX(i) + 100},310 ${slotX(i) + 150},780 ${slotX(i) - 150},780`} fill="rgba(255,235,150,0.4)" />}</g>)}
        </svg>
        {ACT.map((a, i) => {
          const p = pop(f, st[i], 160, 13), on = cur === i;
          const x0 = slotX(i), toSplit = i === 4 ? split : 0;
          const x = lerp(x0, 960, toSplit);
          const y = 760 + (on ? 22 : 0) - 0;
          const src = a.src() as unknown as string;
          return (
            <React.Fragment key={i}>
              <Pic src={src} x={x} y={y - 8 + (f >= st[i] ? 0 : 60)} h={a.h * (on ? 1.06 : 0.9)} bottom op={(f >= st[i] ? 1 : 0.0) * (i < 4 ? 1 - split : 1)} sc={1} style={{filter: on || cur >= 4 ? undefined : 'brightness(0.92)'}} />
              {i === 3 && f >= st[3] && split < 0.5 && <Moneybag x={slotX(3) + 70} y={700} s={70} sc={pop(f, st[3] + 10, 170, 12)} />}
              <Box x={x0} y={824} w={222} h={80} sc={p * (i < 4 ? 1 - split : 1)} bg={on ? COL.yellow : '#fff'} r={12} bw={4} style={{transform: `translateY(${(1 - p) * -60}px) scale(${p})`, display: i === 4 && split > 0.5 ? 'none' : 'flex'}}><div style={tx(23, 900)}>{a.en}</div><div style={tx(20, 600, GREY)}>{a.ru}</div></Box>
            </React.Fragment>
          );
        })}
        {/* flickering hat over the agent */}
        {flick && <Hat k={flick} x={lerp(slotX(4), 960, split)} y={415} h={200} sc={pop(f, as, 170, 12)} />}
        {f >= as && f < dp && <Cap x={slotX(4) + 130} y={380} en="white or black?" ru="белый или чёрный?" size={26} sc={pop(f, as + 4, 170, 12)} />}
        {/* split with flags */}
        {split > 0 && <div style={{opacity: split}}>
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
            <line x1={960} y1={300} x2={960} y2={780} stroke={NAVY} strokeWidth={5} strokeDasharray="14 12" />
            {[[560, '#4A7BE0', 'w'], [1360, RED, 'b']].map(([x, c], i) => <g key={i}><rect x={(x as number) - 4} y={380} width={8} height={300} fill="#B58B5A" stroke={NAVY} strokeWidth={4} /><path d={`M ${(x as number) + 4} 386 Q ${(x as number) + 60} ${366 + osc(f, 1.2, 10, i)} ${(x as number) + 120} 386 L ${(x as number) + 120} 456 Q ${(x as number) + 60} ${436 - osc(f, 1.2, 10, i)} ${(x as number) + 4} 456 Z`} fill={c as string} stroke={NAVY} strokeWidth={5} /></g>)}
          </svg>
          <Hat k="w" x={740} y={560} h={220} sc={split} /><Hat k="b" x={1180} y={560} h={220} sc={split} />
          <Cap x={740} y={690} en="friend: white hat" ru="для своей страны" size={26} sc={split} />
          <Cap x={1180} y={690} en="foe: black hat" ru="для чужой" size={26} sc={split} />
        </div>}
        <Note x={960} y={862} en="Most countries do it to some degree" ru="так делают почти все страны" sc={pop(f, dp + 24, 170, 12)} size={26} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [700, 560]], [C('b19.sk'), 'point', 'neutral', [505, 600]], [C('b19.vb'), 'point', 'neutral', [735, 600]], [C('b19.ha'), 'point', 'neutral', [965, 600]], [C('b19.cc'), 'point', 'worried', [1195, 600]], [C('b19.ss'), 'point', 'worried', [1425, 600]], [C('b20.dep'), 'explain', 'neutral', [960, 560]], [LE('b20'), 'point', 'happy', [960, 560]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [700, 560]], [C('b19.cc'), 'think', 'think'], [C('s08.ask'), 'think', 'think', [1425, 500]], [C('b20.dep'), 'shrug', 'surprised', [960, 560]], [LE('b20'), 'thumb', 'neutral']])),
};

/* ================= 13 crime ================= */
const House: React.FC<{x: number; y: number; w?: number; col?: string; sc?: number}> = ({x, y, w = 150, col = '#F2C98B', sc = 1}) => sc <= 0.001 ? null : (
  <svg viewBox="0 0 150 130" width={w} height={w * 130 / 150} style={{position: 'absolute', left: x - w / 2, top: y - w * 130 / 150 / 2, overflow: 'visible', transform: `scale(${sc})`}}><path d="M 14 56 L 75 8 L 136 56 V 122 H 14 Z" fill={col} stroke={NAVY} strokeWidth={6} strokeLinejoin="round" /><rect x={58} y={74} width={34} height={48} fill="#8A5A3A" stroke={NAVY} strokeWidth={5} /><rect x={24} y={66} width={26} height={26} fill="#CFE4F7" stroke={NAVY} strokeWidth={4} /><rect x={100} y={66} width={26} height={26} fill="#CFE4F7" stroke={NAVY} strokeWidth={4} /></svg>
);
const ShopB: React.FC<{x: number; y: number; w?: number; sc?: number}> = ({x, y, w = 160, sc = 1}) => sc <= 0.001 ? null : (
  <svg viewBox="0 0 160 140" width={w} height={w * 140 / 160} style={{position: 'absolute', left: x - w / 2, top: y - w * 140 / 160 / 2, overflow: 'visible', transform: `scale(${sc})`}}><rect x={14} y={44} width={132} height={88} fill="#FDE9C9" stroke={NAVY} strokeWidth={6} /><path d="M 8 44 L 20 10 H 140 L 152 44 Z" fill={COL.red} stroke={NAVY} strokeWidth={6} strokeLinejoin="round" /><rect x={62} y={76} width={36} height={56} fill="#8A5A3A" stroke={NAVY} strokeWidth={5} /><rect x={24} y={62} width={30} height={30} fill="#CFE4F7" stroke={NAVY} strokeWidth={4} /><rect x={106} y={62} width={30} height={30} fill="#CFE4F7" stroke={NAVY} strokeWidth={4} /></svg>
);
const Crosshair: React.FC<{x: number; y: number; sc: number}> = ({x, y, sc}) => sc <= 0.001 ? null : (
  <svg width={150} height={150} viewBox="0 0 150 150" style={{position: 'absolute', left: x - 75, top: y - 75, overflow: 'visible', transform: `scale(${sc}) rotate(${(1 - sc) * 90}deg)`}}><circle cx={75} cy={75} r={54} fill="none" stroke={RED} strokeWidth={8} /><circle cx={75} cy={75} r={30} fill="none" stroke={RED} strokeWidth={5} /><path d="M75 6 V44 M75 106 V144 M6 75 H44 M106 75 H144" stroke={RED} strokeWidth={8} strokeLinecap="round" /></svg>
);
const BX = [470, 650, 830, 1010];
const crime: SceneDef = {
  id: 'crime', tint: ['#E4DAF2', '#C5B6E4'],
  Stage: ({f}) => {
    const me = C('s09.me'), al = C('b21.all'), mk2 = C('b21.mkt'), sh = C('b21.share'), e = LE('b21');
    const down = prog(f, mk2 - 4, 30) * (1 - prog(f, sh - 4, 30));
    const ty = -down * 640;
    const ground = 800;
    return (
      <>
        <div style={{transform: `translateY(${-ty * 0 + ty}px)`}}>
          {/* city */}
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}><rect x={380} y={ground} width={1200} height={44 + 480 * clamp01(down * 1.6)} fill="#8A6A52" stroke={NAVY} strokeWidth={5} /><rect x={380} y={ground} width={1200} height={22} fill="#7DC87A" stroke={NAVY} strokeWidth={5} /></svg>
          <House x={BX[0]} y={ground - 66} sc={pop(f, me + 6, 150, 13)} />
          <Pic src={P('l02_2')} x={BX[2]} y={ground - 100} h={190} sc={pop(f, me + 10, 150, 13)} />
          <ShopB x={BX[1]} y={ground - 70} sc={pop(f, me + 8, 150, 13)} />
          <Hoodie x={BX[1]} y={ground - 62} s={46} sc={pop(f, me + 14, 170, 12)} />
          <Pic src={P('l13_6')} x={BX[3]} y={ground - 100} h={190} sc={pop(f, me + 12, 150, 13)} />
          {BX.map((x, i) => <Crosshair key={i} x={x} y={ground - 100} sc={pop(f, al + i * 14, 190, 11)} />)}
          {BX.map((x, i) => f >= al + i * 14 && f < al + i * 14 + 26 ? <svg key={i} style={{position: 'absolute', left: x, top: ground - 100, overflow: 'visible', opacity: 1 - prog(f, al + i * 14, 26)}} width={1} height={1}><circle r={60 + prog(f, al + i * 14, 26) * 160} fill="none" stroke={RED} strokeWidth={6} /></svg> : null)}
          <Cap x={770} y={ground - 280} en="They target everyone" ru="бьют всех" col={RED} sc={pop(f, al, 170, 12)} op={1 - prog(f, mk2, 10)} size={32} />
          {/* underground stall */}
          <div style={{position: 'absolute', left: 0, top: 0, opacity: down > 0.02 ? 1 : 0}}>
            <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
              <rect x={470} y={940} width={920} height={16} fill="#3A2A22" /><rect x={500} y={1070} width={860} height={130} rx={10} fill="#7A5236" stroke={NAVY} strokeWidth={6} />
              <path d="M 1090 950 V 975" stroke={NAVY} strokeWidth={5} /><path d="M 1050 1010 L 1090 975 L 1130 1010 Z" fill={COL.yellow} stroke={NAVY} strokeWidth={5} />
            </svg>
            <div style={{position: 'absolute', left: 1090 - 90, top: 990, width: 180, height: 90, background: 'radial-gradient(circle, rgba(255,224,102,0.55), rgba(255,224,102,0))'}} />
            <Pic src={N('crowbar')} x={580} y={1020} h={80} sc={pop(f, mk2 + 6, 170, 12)} />
            <Pic src={P('l12_1')} x={740} y={1025} h={80} sc={pop(f, mk2 + 12, 170, 12)} />
            <IdCard x={910} y={1025} en="data" w={130} sc={pop(f, mk2 + 18, 170, 12) * 0.6} />
            <Pic src={P('l15_10')} x={1230} y={1020} h={80} sc={pop(f, mk2 + 24, 170, 12)} />
            <Cap x={640} y={1095} en="exploits · tools" ru="эксплойты, инструменты" size={26} sc={pop(f, mk2 + 10, 170, 12)} />
            <Cap x={1070} y={1095} en="stolen data · IP" ru="краденые данные" size={26} sc={pop(f, mk2 + 22, 170, 12)} />
            {[0, 1, 2].map((i) => { const q = ((f - mk2 - 20 + i * 18) % 54) / 54; return f > mk2 + 20 ? <div key={i} style={{position: 'absolute', left: lerp(1390, 1300, q), top: 1000 - Math.sin(q * Math.PI) * 60, width: 26, height: 26, borderRadius: 13, background: COL.yellow, border: `3px solid ${NAVY}`}} /> : null; })}
            <Cap x={960} y={880} en="Underground economy" ru="подпольный рынок" col={COL.yellow} size={34} sc={pop(f, mk2 + 4, 170, 12)} />
            <Note x={960} y={1245} en="billions stolen every year" ru="миллиарды в год" sc={pop(f, mk2 + 34, 170, 12)} size={26} />
          </div>
        </div>
        {/* student sign */}
        <Box x={1470} y={660} w={230} h={120} sc={pop(f, me, 170, 12) * (1 - prog(f, mk2 - 10, 10))} r={14} bg="#fff"><div style={{display: 'flex', alignItems: 'center', gap: 6}}><div style={{position: 'relative', width: 50, height: 50}}><Hoodie x={25} y={25} s={52} /></div><div style={tx(26)}>My shop</div></div><div style={tx(20, 500, GREY)}>мой магазинчик</div></Box>
        {/* handshakes */}
        {[0, 1, 2].map((i) => <Pic key={i} src={P('l02_5')} x={(BX[i] + BX[i + 1]) / 2} y={ground - 120 + (i === 1 ? 0 : 0)} h={64} sc={pop(f, sh + 6 + i * 8, 170, 12)} />)}
        <Cap x={770} y={ground - 280} en="Cybersecurity is a shared responsibility" ru="защита — общее дело" col={COL.green} size={28} sc={pop(f, sh + 8, 170, 12)} w={520} />
        <Paged f={f} x={1335} y={500} w={420} size={25} pages={[
          {at: sh + 4, title: 'Cybersecurity checklist', col: COL.green, rows: [['Trustworthy IT vendor', 'надёжный поставщик'], ['Security software up-to-date', 'защита обновлена'], ['Regular penetration tests', 'регулярные пентесты'], ['Backup to cloud and hard disk', 'резервные копии']]},
          {at: sh + 84, title: 'Cybersecurity checklist', col: COL.green, rows: [['Change Wi-Fi password periodically', 'меняй пароль Wi-Fi'], ['Security policy up-to-date', 'политика безопасности'], ['Strong passwords', 'сильные пароли'], ['Two factor authentication', 'двухфакторная защита']]},
        ]} />
        <Cap x={1335} y={820} en="Users: report cybercrime, watch email & web, guard information" size={20} sc={pop(f, sh + 90, 170, 12)} w={460} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'idle', 'neutral', [1475, 640]], [C('b21.all'), 'point', 'worried', [770, 670]], [C('b21.mkt'), 'explain', 'worried', [960, 600]], [C('b21.share'), 'cheer', 'happy', [770, 670]], [LE('b21') + 20, 'explain', 'neutral', [1335, 500]]])),
  stu: (f) => S(act(f, [[0, 'shrug', 'neutral', [1475, 640]], [C('b21.all'), 'panic', 'surprised', [770, 670]], [C('b21.mkt'), 'think', 'worried', [960, 600]], [C('b21.share'), 'thumb', 'happy', [770, 670]]])),
};

/* ================= 14 ioc ================= */
const Footprints: React.FC<{x: number; y: number; n: number; f: number; a: number}> = ({x, y, n, f, a}) => (
  <>
    {Array.from({length: n}).map((_, i) => {
      const p = pop(f, a + i * 5, 200, 14);
      return <svg key={i} style={{position: 'absolute', left: x + i * 62, top: y + (i % 2 ? 26 : -10) - i * 6, overflow: 'visible', transform: `scale(${p}) rotate(${-8 + (i % 2) * 6}deg)`}} width={50} height={78} viewBox="0 0 50 78"><path d="M10 6 Q25 -2 40 8 Q46 26 38 46 Q30 54 18 46 Q6 28 10 6 Z" fill="#6B5D50" stroke={NAVY} strokeWidth={4} /><path d="M14 56 H38 Q40 74 26 76 Q12 74 14 56 Z" fill="#6B5D50" stroke={NAVY} strokeWidth={4} /></svg>;
    })}
  </>
);
const Shop3: React.FC<{x: number; y: number; closed: number; sc?: number}> = ({x, y, closed, sc = 1}) => sc <= 0.001 ? null : (
  <div style={{position: 'absolute', left: x - 75, top: y - 70, width: 150, height: 140, transform: `scale(${sc})`}}>
    <ShopB x={75} y={70} w={150} />
    <div style={{position: 'absolute', left: 62 * 150 / 160 + 0, top: 64, width: 34, height: 52 * closed, background: '#C9D1E3', border: `4px solid ${NAVY}`, display: closed > 0.01 ? 'block' : 'none'}} />
    <svg style={{position: 'absolute', left: 38, top: 20, overflow: 'visible', opacity: closed > 0.9 ? 1 : 0}} width={80} height={80}><circle cx={40} cy={40} r={28} fill="#6CFF9A" stroke={NAVY} strokeWidth={5} /><path d="M 26 40 L 36 52 L 56 28" stroke={NAVY} strokeWidth={7} fill="none" strokeLinecap="round" /></svg>
  </div>
);
const ioc: SceneDef = {
  id: 'ioc', tint: ['#E0F3DC', '#C4E7BC'],
  Stage: ({f}) => {
    const ic = C('b22.ioc'), sh = C('b22.share'), ia = C('b22.ioa'), fu = C('b22.fut'), su = C('s10.sum'), ye = C('b23.yes'), e = LE('b23');
    const left = 1 - prog(f, ia - 8, 12);
    const cards: [string, string][] = [['hash', '6a6c28f5…'], ['IP', '198.51.100.248'], ['domain', 'log.studiox.link']];
    const sumOn = f >= su - 12 && f < e + 4;
    const lst = f >= e + 6;
    return (
      <>
        <TermCard f={f} at={ic} out={ia - 4} term="IOC — indicator of compromise" def="Evidence that an attack has already happened" ru="улики атаки" small />
        <TermCard f={f} at={ia} out={su - 14} term="IOA — indicator of attack" def="The strategy of the attacker, studied to stop future attacks" ru="стратегия хакера" small />
        <div style={{opacity: left * (1 - prog(f, su - 14, 10))}}>
          <Footprints x={430} y={640} n={7} f={f} a={ic} />
          <Pic src={M('magnifier')} x={lerp(380, 640, prog(f, ic + 4, 30))} y={lerp(720, 660, prog(f, ic + 4, 30)) + osc(f, 1.2, 6)} h={190} rot={-10} sc={soft(f, ic - 6, 120)} />
          {cards.map(([k, v], i) => {
            const p = pop(f, ic + 28 + i * 14, 180, 12);
            const fly = prog(f, sh + 8 + i * 10, 40);
            return (
              <React.Fragment key={k}>
                <Box x={lerp(700 + i * 40, 700 + i * 40, 0)} y={380 + i * 96} w={330} h={80} sc={p} bg="#fff" r={14} bw={4} style={{flexDirection: 'row', gap: 10}}><div style={tx(26, 900, COL.blue)}>{k}:</div><div style={tx(26, 700)}>{v}</div></Box>
                {f >= sh + 8 + i * 10 && <div style={{position: 'absolute', left: 0, top: 0, opacity: 1 - prog(f, sh + 8 + i * 10 + 36, 6)}}><Pic src={P('l12_8')} x={lerp(870 + i * 40, 1340, fly)} y={lerp(380 + i * 96, 360 + i * 150, fly) - Math.sin(fly * Math.PI) * 50} h={70} /></div>}
              </React.Fragment>
            );
          })}
          {[0, 1, 2].map((i) => <Shop3 key={i} x={1400} y={370 + i * 150} closed={prog(f, sh + 8 + i * 10 + 40, 8)} sc={pop(f, sh, 160, 12) * 0.85} />)}
          <Cap x={1400} y={810} en="shared → others block it" ru="поделился — другие защитились" size={26} sc={pop(f, sh + 50, 170, 12)} />
        </div>
        {/* IOA */}
        {f >= ia - 4 && (
          <div style={{opacity: 1 - prog(f, su - 14, 10)}}>
            <Box x={1130} y={580} w={500} h={340} sc={pop(f, ia, 150, 13)} bg="#FFF8E1" r={24} style={{justifyContent: 'flex-start'}}>
              <div style={{...tx(26, 800), marginTop: 14}}>Hacker's habits</div><div style={tx(20, 500, GREY)}>блокнот хакера</div>
              <svg width={420} height={190} style={{marginTop: 6}}><rect x={30} y={30} width={110} height={130} rx={8} fill="#CFE4F7" stroke={NAVY} strokeWidth={5} /><path d="M85 30 V160 M30 95 H140" stroke={NAVY} strokeWidth={4} /><path d="M 230 40 A 50 50 0 1 0 270 130 A 40 40 0 1 1 230 40 Z" fill={COL.yellow} stroke={NAVY} strokeWidth={5} transform="translate(30 -4)" /><text x={360} y={110} textAnchor="middle" fontSize={30} fontFamily={FONT} fontWeight={800} fill={NAVY}>→ ✗</text></svg>
              <div style={tx(24)}>always via the window, at night</div>
            </Box>
            <Pic src={P('l02_8')} x={1420} y={780} h={130} rot={20} sc={pop(f, ia + 8, 150, 12)} />
            <Pic src={N('fortress')} x={640} y={600} h={300} sc={pop(f, fu - 8, 150, 12)} />
            {[0.24, 0.5, 0.75].map((px, i) => { const wx = 640 - 180 + px * 360, wy = 600 - 150 + 0.44 * 300; const q = prog(f, fu + 6 + i * 8, 10, (x) => x * x); return <svg key={i} style={{position: 'absolute', left: wx - 22, top: wy - 30 - (1 - q) * 120, overflow: 'visible', opacity: q > 0 ? 1 : 0}} width={44} height={60}><path d="M8 4 V56 M22 4 V56 M36 4 V56" stroke={NAVY} strokeWidth={7} strokeLinecap="round" /><rect x={2} y={2} width={40} height={6} fill="#7B8499" stroke={NAVY} strokeWidth={3} /></svg>; })}
            <Cap x={640} y={800} en="proactive: blocks future attacks with the same strategy" ru="спасает от будущих атак" size={26} sc={pop(f, fu + 36, 170, 12)} w={420} />
          </div>
        )}
        {/* summary table */}
        {sumOn && (
          <div style={{opacity: fadeIn(f, su - 12, 8) * (1 - prog(f, e - 4, 8))}}>
            <Box x={700} y={560} w={420} h={420} sc={pop(f, su - 10, 150, 13)} bg="#fff" r={22}><div style={tx(44, 900, COL.blue)}>IOC</div><div style={tx(24, 600, GREY)}>what happened</div><div style={tx(22, 500, GREY)}>что было</div><div style={{position: 'relative', width: 300, height: 150}}><Footprints x={30} y={50} n={4} f={f} a={su} /></div></Box>
            <Box x={1220} y={560} w={420} h={420} sc={pop(f, su - 2, 150, 13)} bg="#fff" r={22}><div style={tx(44, 900, COL.coral)}>IOA</div><div style={tx(24, 600, GREY)}>what he plans</div><div style={tx(22, 500, GREY)}>что задумал</div><div style={{position: 'relative', width: 300, height: 150}}><Ic n="book" x={150} y={75} s={150} /></div></Box>
          </div>
        )}
        <Check f={f} at={ye} x={960} y={300} size={100} />
        <Cap x={960} y={850} en="IOCs help identify what happened and build defenses" ru="улики помогают понять, что было, и построить защиту" size={26} sc={pop(f, su + 20, 170, 12)} op={1 - prog(f, e - 4, 8)} w={800} />
        {lst && (
          <>
            <List f={f} a={e + 6} x={760} y={560} w={500} size={25} title="Prize email IOC" col={COL.blue} rows={[['you never entered', 'ты не участвовал'], ['sender IP address', 'IP отправителя'], ['subject line', 'тема письма'], ['URL in the email', 'ссылка'], ['attachment', 'вложение']]} />
            <List f={f} a={e + 24} x={1290} y={560} w={500} size={25} title="Malware IOC" col={COL.coral} rows={[['file name', 'имя файла'], ['sha256 / sha1 / md5', 'хэши файла'], ['DNS requests', 'DNS-запросы'], ['network connections', 'соединения']]} />
          </>
        )}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [640, 660]], [C('b22.share'), 'point', 'happy', [1400, 500]], [C('b22.ioa'), 'explain', 'neutral', [1130, 580]], [C('b22.fut'), 'point', 'happy', [640, 600]], [C('s10.sum'), 'idle', 'neutral', [960, 560]], [C('b23.yes'), 'cheer', 'happy']])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [640, 660]], [C('b22.ioc', 40), 'think', 'think'], [C('b22.ioa'), 'hand', 'neutral', [1130, 580]], [C('s10.sum'), 'thumb', 'proud', [960, 560]], [C('b23.yes'), 'thumb', 'proud']])),
};

/* ================= 15 gov ================= */
const GovB: React.FC<{x: number; y: number; w?: number; col?: string; sc?: number; glow?: number; label?: string}> = ({x, y, w = 260, col = '#E9EEF7', sc = 1, glow = 0, label}) => sc <= 0.001 ? null : (
  <svg viewBox="0 0 260 220" width={w} height={w * 220 / 260} style={{position: 'absolute', left: x - w / 2, top: y - w * 220 / 520, overflow: 'visible', transform: `scale(${sc})`, filter: glow ? `drop-shadow(0 0 ${20 * glow}px ${COL.yellow})` : undefined}}>
    <path d="M 10 70 L 130 8 L 250 70 Z" fill={col} stroke={NAVY} strokeWidth={6} strokeLinejoin="round" />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={28 + i * 44} y={78} width={26} height={96} fill={col} stroke={NAVY} strokeWidth={5} />)}
    <rect x={10} y={174} width={240} height={32} fill={col} stroke={NAVY} strokeWidth={6} />
    {label && <text x={130} y={56} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill={NAVY}>{label}</text>}
  </svg>
);
const gov: SceneDef = {
  id: 'gov', tint: ['#E2F0F8', '#F3E6B8'],
  Stage: ({f}) => {
    const ci = C('b24.cisa'), nc = C('b24.ncsa'), en = C('b24.enisa'), e = LE('b24');
    const gone = prog(f, nc - 6, 10);
    const lend = prog(f, en - 6, 10);
    const flip = prog(f, nc + 4, 24);
    return (
      <>
        <TermCard f={f} at={ci} out={nc - 4} term="CISA — Cybersecurity and Infrastructure Security Agency" def="US agency: limits the US attack surface; shares indicators for free, as soon as verified (AIS)" ru="бесплатно, сразу после проверки" small w={1400} />
        <TermCard f={f} at={nc} out={en - 4} term="CISA + NCSA" def="NCSA, National Cyber Security Alliance: National Cybersecurity Awareness Month every October" ru="каждый октябрь — месяц кибербезопасности" small w={1400} />
        <TermCard f={f} at={en} term="ENISA" def="EU Agency for Cybersecurity: like CISA, for the European Union" ru="то же в Европе" small />
        <div style={{opacity: 1 - gone}}>
          <GovB x={560} y={600} sc={pop(f, ci - 4, 150, 13)} label="CISA" />
          <Cap x={560} y={730} en="CISA (USA)" ru="США" size={28} sc={pop(f, ci + 6, 170, 12)} />
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: soft(f, ci + 8, 120)}} width={1} height={1}><rect x={710} y={582} width={480} height={36} rx={18} fill="#C9D1E3" stroke={NAVY} strokeWidth={5} /><path d="M 1190 600 H 1240 L 1290 460 M 1240 600 L 1290 600 M 1240 600 L 1290 740" fill="none" stroke={NAVY} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" /><path d="M 1190 600 H 1240 L 1290 460 M 1240 600 L 1290 600 M 1240 600 L 1290 740" fill="none" stroke="#C9D1E3" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></svg>
          <Cap x={940} y={540} en="AIS" ru="автоматический обмен" col={COL.blue} size={30} sc={pop(f, ci + 14, 170, 12)} />
          <Stream f={f} a={ci + 16} b={nc - 12} x0={720} y0={600} x1={1240} y1={600} every={14} d={30} />
          {[460, 600, 740].map((y, i) => <Pic key={i} src={P('l02_2')} x={1380} y={y} h={110} sc={pop(f, ci + 24 + i * 8, 160, 12)} />)}
          <Cap x={1380} y={830} en="free, as soon as verified" ru="бесплатно, сразу после проверки" size={26} sc={pop(f, ci + 40, 170, 12)} w={360} />
        </div>
        {f >= nc - 4 && (
          <div style={{opacity: (1 - lend) * fadeIn(f, nc, 6)}}>
            <Calendar x={660} y={470} top="OCTOBER" big={flip < 0.5 ? '1' : '31'} flip={flip < 0.5 ? flip : 1 - flip} sc={pop(f, nc, 160, 12) * 1.3} col={COL.coral} />
            <Ic n="megaphone" x={960} y={450} s={190} rot={-12} sc={pop(f, nc + 10, 170, 12)} />
            {[0, 1, 2].map((i) => <svg key={i} style={{position: 'absolute', left: 1060 + i * 30, top: 410, overflow: 'visible', opacity: Math.max(0, 0.9 - ((f / 8 + i) % 3) * 0.32)}} width={1} height={1}><path d="M 0 -30 Q 22 0 0 30" fill="none" stroke={COL.coral} strokeWidth={7} strokeLinecap="round" /></svg>)}
            <div style={{position: 'absolute', left: 470, top: 700, width: 660 * prog(f, nc + 30, 24), height: 80, overflow: 'hidden'}}><div style={{width: 660, height: 80, background: COL.yellow, border: `5px solid ${NAVY}`, borderRadius: 12, textAlign: 'center', ...tx(30, 900), lineHeight: '70px'}}>2019: Own IT. Secure IT. Protect IT.</div></div>
          </div>
        )}
        {f >= nc && <div style={{opacity: 1 - lend}}><Paged f={f} x={1345} y={560} w={430} size={25} pages={[
          {at: nc + 12, title: 'Awareness Month topics', col: COL.coral, rows: [['Social media safety', 'безопасность в соцсетях'], ['Privacy settings', 'настройки приватности'], ['Device app security', 'безопасность приложений'], ['Keeping software up-to-date', 'обновления']]},
          {at: nc + 100, title: 'Awareness Month topics', col: COL.coral, rows: [['Safe online shopping', 'безопасные покупки'], ['Wi-Fi safety', 'безопасность Wi-Fi'], ['Protecting customer data', 'данные клиентов']]},
        ]} /></div>}
        {f >= en - 4 && (
          <>
            <GovB x={960} y={580} w={330} col="#6FA0E8" sc={pop(f, en, 150, 12)} glow={0.5 + 0.5 * osc(f, 1, 1)} />
            {Array.from({length: 10}).map((_, i) => { const a = (i / 10) * Math.PI * 2; return <svg key={i} style={{position: 'absolute', left: 960 + Math.cos(a) * 50, top: 548 + Math.sin(a) * 50, overflow: 'visible', opacity: fadeIn(f, en + 10, 6)}} width={1} height={1}><polygon points="0,-9 3,-3 9,-3 4,1 6,8 0,4 -6,8 -4,1 -9,-3 -3,-3" fill={COL.yellow} /></svg>; })}
            <Cap x={960} y={770} en="ENISA" ru="Евросоюз" size={34} sc={pop(f, en + 6, 170, 12)} />
          </>
        )}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [560, 600]], [C('b24.ncsa'), 'point', 'happy', [660, 470]], [C('b24.enisa'), 'point', 'neutral', [960, 580]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [560, 600]], [C('b24.ncsa'), 'think', 'neutral', [960, 450]], [C('b24.enisa'), 'think', 'think', [960, 580]], [C('b24.enisa', 50), 'thumb', 'happy']])),
};

/* ================= 16 recap ================= */
const RROWS: [string, string, string, string][] = [
  ['b25.r1', 'fort', 'Surface = all openings · vector = path · exploit = tool · risk = chance', 'щели, путь, лом, шанс'],
  ['b25.r2', 'bike', 'Risk: accept · avoid · reduce · transfer', 'принять, избежать, снизить, передать'],
  ['b25.r3', 'hat', 'Grey hat: breaks the law, not for gain', 'серый: нарушает закон, но не ради выгоды'],
  ['b25.r4', 'bucket', 'Protect data: plug the leak holes', 'береги данные от утечки'],
];
const recap: SceneDef = {
  id: 'recap', tint: ['#FFF3D1', '#FDE39C'],
  Stage: ({f}) => {
    const rc = C('b25.recap'), gt = C('s11.got'), by = C('b26.bye');
    const pic = (k: string) => k === 'fort' ? <><Pic src={N('fortress')} x={34} y={44} h={66} /><Pic src={N('crowbar')} x={92} y={44} h={66} /><Die x={128} y={44} n={5} s={40} /></> : k === 'bike' ? <><Pic src={N('bicycle')} x={50} y={46} h={60} /><Helmet x={116} y={44} s={50} /></> : k === 'hat' ? <Hat k="g" x={75} y={44} h={150} /> : <BucketClean x={75} y={44} h={74} />;
    return (
      <>
        <TermCard f={f} at={rc} out={by - 4} term="Main points" ru="итак, главное" />
        {RROWS.map(([c, k, en, ru], i) => {
          const a = i === 0 ? rc + 6 : C(c);
          if (f < a) return null;
          const p = pop(f, a, 180, 13);
          return (
            <div key={c} style={{position: 'absolute', left: 400, top: 292 + i * 120, width: 900, height: 106, opacity: clamp01(p * 1.4) * (1 - prog(f, by - 2, 10)), transform: `translateX(${(1 - p) * -60}px)`, background: 'rgba(255,255,255,0.95)', border: `4px solid ${NAVY}`, borderRadius: 18, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 14, padding: '0 16px', fontFamily: FONT, boxShadow: '0 6px 0 rgba(33,41,63,0.10)'}}>
              <div style={{position: 'relative', width: 150, height: 88, flex: 'none'}}>{pic(k)}</div>
              <div><div style={tx(25)}>{en}</div><div style={tx(21, 500, GREY)}>{ru}</div></div>
            </div>
          );
        })}
        <Lap x={1440} y={560} w={340} sc={pop(f, gt - 8, 170, 12) * (1 - prog(f, by - 2, 10))} rot={0}>
          <div style={{position: 'absolute', inset: 0, background: '#fff', fontFamily: FONT}}>
            <div style={{height: 40, background: '#E6ECF8', borderBottom: `3px solid ${NAVY}`, ...tx(22, 900), lineHeight: '40px', paddingLeft: 10}}>HOODIE SHOP</div>
            <div style={{margin: '8px 12px', background: COL.yellow, border: `3px solid ${NAVY}`, borderRadius: 10, textAlign: 'center', ...tx(26, 900)}}>SALE -50% ✓</div>
            <div style={{textAlign: 'center', ...tx(20, 700, COL.green)}}>online</div>
          </div>
        </Lap>
        <Helmet x={1440} y={lerp(300, 395, prog(f, gt + 8, 12) * prog(f, gt + 8, 12))} s={150} sc={pop(f, gt + 4, 160, 14) * (1 - prog(f, by - 2, 10))} />
        <Paper x={1520} y={700} en="Insurance" rot={-6} sc={pop(f, gt + 22, 170, 12)} op={1 - prog(f, by - 2, 10)} />
        <Burst f={f} at={gt + 18} x={1440} y={420} r={100} color={COL.yellow} n={10} />
        {f >= by && Array.from({length: 46}).map((_, i) => {
          const t = f - by - (i % 12) * 2;
          if (t < 0) return null;
          const x = 400 + rnd(i + 1) * 1150 + Math.sin(t * 0.1 + i) * 20, y = -20 + t * (5 + rnd(i + 7) * 4);
          return y > 1000 ? null : <div key={i} style={{position: 'absolute', left: x, top: y, width: 14, height: 22, borderRadius: 3, background: [COL.blue, COL.coral, COL.teal, COL.yellow, COL.purple, COL.green][i % 6], transform: `rotate(${t * 9 + i * 40}deg)`}} />;
        })}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'happy', [830, 500]], [C('b25.r1'), 'point', 'neutral', [830, 345]], [C('b25.r2'), 'explain', 'neutral', [830, 465]], [C('b25.r3'), 'point', 'neutral', [830, 585]], [C('b25.r4'), 'explain', 'happy', [830, 705]], [C('s11.got'), 'think', 'happy', [1440, 560]], [C('b26.bye'), 'wave', 'happy', [960, 500]], [C('b26.bye', 40), 'cheer', 'happy']])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [830, 500]], [C('b25.r2'), 'think', 'think', [830, 465]], [C('b25.r4'), 'idle', 'happy', [830, 705]], [C('s11.got'), 'thumb', 'proud', [1440, 560]], [C('b26.bye'), 'hand', 'happy', [960, 500]]])),
};

export const LEC: LectureDef = {
  id: 'lp14', num: 14, title: 'Securing Networks', titleRu: 'Защита сетей', tl, dir: 'lm02', man: {},
  scenes: [hook, why, vector, data, leaks, surface, exploit, risk, manage, hats, history, actors, crime, ioc, gov, recap],
};
