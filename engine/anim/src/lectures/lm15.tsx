import React from 'react';
import tl from '../data/lm15_timeline.json';
import {LectureDef, SceneDef, B, S} from '../scenes/common';
import {Arrow, BigText, Bubble, Burst, Check, FONT, Label, NoSign, StampX, TermCard} from '../lib/ui';
import {C, COL, LE, NAVY, clamp01, fadeIn, lerp, osc, pop, prog, rnd, scene, soft} from '../lib/anim';
import {Box, Cam, Cap, Gauge, Ic, Line, List, Note, Paged, Pic, Zone, shake, travel} from '../lib/kit';
import {Emo} from '../lib/Char';
import {Img, staticFile} from 'remotion';
import {ICONS} from '../lib/icons';

/* Module 15. Firewall Technologies. Plan: work/lecturem15/script.md */
const M = (n: string) => `lm15/${n}`;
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
const DUST = '#CFC7B8';
const tx = (size: number, weight = 800, color: string = NAVY): React.CSSProperties => ({fontSize: size, fontWeight: weight, color, lineHeight: 1.15});
const SVG: React.FC<{children: React.ReactNode; op?: number; style?: React.CSSProperties}> = ({children, op = 1, style}) =>
  op <= 0 ? null : <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: op, ...style}} width={1} height={1}>{children}</svg>;
const Parcel: React.FC<{x: number; y: number; h?: number; rot?: number; sc?: number; op?: number; dis?: boolean}> = ({x, y, h = 80, rot = 0, sc = 1, op = 1, dis}) => <Pic src={M(dis ? 'disguise' : 'parcel')} x={x} y={y} h={h} rot={rot} sc={sc} op={op} />;
/** brick wall between x0 and x1, top y0, bottom y1 */
const Wall: React.FC<{x0: number; x1: number; y0: number; y1: number; op?: number}> = ({x0, x1, y0, y1, op = 1}) => {
  const rows = Math.round((y1 - y0) / 28);
  return (
    <SVG op={op}>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="#E9A57C" stroke={NAVY} strokeWidth={6} rx={8} />
      {Array.from({length: rows}).map((_, r) => (
        <React.Fragment key={r}>
          <line x1={x0} y1={y0 + (r + 1) * 28} x2={x1} y2={y0 + (r + 1) * 28} stroke="#B9744F" strokeWidth={3} />
          {Array.from({length: Math.floor((x1 - x0) / 70)}).map((__, c) => <line key={c} x1={x0 + c * 70 + (r % 2) * 35} y1={y0 + r * 28} x2={x0 + c * 70 + (r % 2) * 35} y2={y0 + (r + 1) * 28} stroke="#B9744F" strokeWidth={3} />)}
        </React.Fragment>
      ))}
    </SVG>
  );
};
/** lawn strip */
const Lawn: React.FC<{x0: number; x1: number; y: number; h?: number; k?: number; col?: string; edge?: string}> = ({x0, x1, y, h = 60, k = 1, col = '#A9DB8C', edge = NAVY}) => (
  <SVG op={clamp01(k * 2)}><rect x={x0} y={y} width={(x1 - x0) * k} height={h} rx={26} fill={col} stroke={edge} strokeWidth={5} />
    {Array.from({length: 9}).map((_, i) => <path key={i} d={`M ${x0 + 30 + i * ((x1 - x0 - 60) / 8)} ${y + h * 0.6} l 5 -14 l 5 14`} stroke="#6FB255" strokeWidth={3} fill="none" opacity={(x0 + 30 + i * ((x1 - x0 - 60) / 8) - x0) < (x1 - x0) * k ? 1 : 0} />)}
  </SVG>
);
/** picket fence, drawn left to right by k */
const Fence: React.FC<{x0: number; x1: number; y: number; h?: number; k?: number; col?: string}> = ({x0, x1, y, h = 90, k = 1, col = '#fff'}) => {
  const n = Math.floor((x1 - x0) / 36);
  return (
    <SVG>
      {k > 0 && <><line x1={x0} y1={y - h * 0.3} x2={x0 + (x1 - x0) * k} y2={y - h * 0.3} stroke={NAVY} strokeWidth={5} /><line x1={x0} y1={y - h * 0.7} x2={x0 + (x1 - x0) * k} y2={y - h * 0.7} stroke={NAVY} strokeWidth={5} /></>}
      {Array.from({length: n + 1}).map((_, i) => i / n <= k && <path key={i} d={`M ${x0 + i * 36 - 11} ${y} V ${y - h + 12} L ${x0 + i * 36} ${y - h} L ${x0 + i * 36 + 11} ${y - h + 12} V ${y} Z`} fill={col} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />)}
    </SVG>
  );
};
const Puff: React.FC<{f: number; a: number; x: number; y: number; col?: string; n?: number; b?: number}> = ({f, a, x, y, col = '#8791A6', n = 3, b}) =>
  f < a || (b !== undefined && f > b) ? null : <>{Array.from({length: n}).map((_, i) => { const q = ((f - a + i * 12) % 38) / 38; return <div key={i} style={{position: 'absolute', left: x + (i - 1) * 24 + Math.sin(f * 0.2 + i) * 6 - 20, top: y - q * 110, width: 40 + q * 36, height: 40 + q * 36, borderRadius: '50%', background: col, opacity: 0.65 * (1 - q)}} />; })}</>;
const Grn: React.FC<{x: number; y: number; w?: number; f: number; a: number; col?: string}> = ({x, y, w = 150, f, a, col = COL.green}) => <Arrow f={f} at={a} x1={x - w / 2} y1={y} x2={x + w / 2} y2={y} color={col} width={8} head={20} />;

/* ================= 1 hook ================= */
const hook: SceneDef = {
  id: 'hook', tint: ['#EEE8FD', '#F8DEEC'],
  Stage: ({f}) => {
    const s = C('s01.site'), cr = C('s01.crowd'), wy = C('b01.why'), yd = C('b01.yard');
    const mv = prog(f, yd, 24);
    const hx = lerp(820, 560, mv), hh = lerp(440, 340, mv), k = hh / 440;
    const sx = hx + 0.16 * hh, sy = 780 - hh * 0.57;
    const [cx] = travel(f, [[1600, 0], [1180, 0, cr], [1230, 0, yd + 10]], 46);
    const drop = prog(f, yd + 8, 12, (x) => x * x);
    const lit = soft(f, s, 120);
    return (
      <Cam f={f} k={[[-30, {s: 1.08}], [yd - 8, {s: 1}]]} d={30} oy={650}>
        <Pic src={M('house')} x={hx} y={780} h={hh} bottom />
        <Pic src={P('l14_1')} x={sx} y={sy} h={118 * k} sc={pop(f, 4, 170, 12)} style={{filter: `drop-shadow(0 0 ${14 * lit}px ${COL.yellow})`}} />
        <Cap x={sx} y={sy - 118 * k - 108} en="WWW" size={34} col={COL.blue} sc={pop(f, s, 190, 12)} />
        <Cap x={sx} y={sy - 118 * k - 190} en="My website" ru="мой сайт" sc={pop(f, s + 4, 180, 12)} op={1 - prog(f, wy + 20, 8)} />
        {f >= s && f < s + 26 && [0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{position: 'absolute', left: sx, top: sy - 60 * k, width: 8, height: 40, background: COL.yellow, borderRadius: 4, transformOrigin: '50% 0', transform: `rotate(${i * 60}deg) translateY(${40 + (f - s) * 2.5}px)`, opacity: 1 - (f - s) / 26}} />)}
        <Lawn x0={650} x1={1090} y={770} h={64} k={soft(f, yd + 2, 90)} />
        <Fence x0={700} x1={1060} y={790} h={110} k={prog(f, yd + 4, 22)} />
        <Pic src={M('gate')} x={880} y={795 - (1 - drop) * 420} h={150} bottom sc={f >= yd + 8 ? 1 : 0.001} />
        <Burst f={f} at={yd + 20} x={880} y={790} r={110} color={DUST} n={10} />
        {f >= cr && <Pic src={P('l02_4')} x={cx} y={730} h={210} flip={false} />}
        <Bubble f={f} at={cr + 10} out={yd + 6} x={cx - 40} y={600} text="Hello!" size={42} tail="down-left" />
        <SVG op={fadeIn(f, wy, 8) * (1 - prog(f, yd, 10))}><ellipse cx={sx} cy={sy} rx={70 * k + 30} ry={80 * k + 20} fill="none" stroke={COL.red} strokeWidth={7} strokeDasharray="16 12" strokeDashoffset={-f * 2} /></SVG>
        <Cap x={hx - 60} y={820} en="Server inside = guests inside" ru="сервер внутри — гости внутри" sc={pop(f, wy + 6, 180, 12)} op={1 - prog(f, yd, 10)} size={28} />
      </Cam>
    );
  },
  bot: (f) => B(act(f, [[0, 'idle', 'neutral', [820, 520]], [C('b01.why'), 'point', 'think', [840, 450]], [C('b01.yard'), 'wave', 'happy', [880, 700]]])),
  stu: (f) => S({jump: hopY(f, C('s01.crowd'), 30), ...act(f, [[0, 'hand', 'happy', [820, 500]], [C('s01.site'), 'thumb', 'happy'], [C('s01.crowd'), 'panic', 'surprised', [1200, 700]], [C('b01.yard'), 'think', 'neutral', [880, 700]]])}),
};

/* ================= 2 fw: one gate ================= */
const fw: SceneDef = {
  id: 'fw', tint: ['#FFF4DC', '#F8E2B8'],
  Stage: ({f}) => {
    const t0 = scene('fw').startF;
    const fwc = C('b02.fw'), gt = C('b02.gate'), pl = C('b02.plus'), mi = C('b02.minus'), sp = C('b02.spof'), ld = C('s02.ladder'), ye = C('b03.yes'), mo = C('b03.mole');
    const H = LE('b03') + 6;
    const up = soft(f, fwc, 100);
    const GY = 830;
    const jam = f >= mi + 10 && f < ld - 4;
    const stop = prog(f, sp, 10) * (1 - prog(f, ld - 4, 10));
    const hold = prog(f, H, 26);
    const [lx, ly] = travel(f, [[1330, 800], [1310, 700, ld + 24], [1220, 640, ld + 38], [1190, 800, ld + 52]], 14, 0);
    return (
      <>
        <TermCard f={f} at={fwc - 20} term="Firewall" def="A system or group of systems that enforces an access control policy between networks" ru="firewall держит правила доступа между сетями" small hl={[['enforces an access control policy', gt]]} />
        <Cam f={f} k={[[H, {x: -150, s: 0.85}]]} d={30}>
          <Wall x0={420} x1={1500} y0={700} y1={GY} />
          <Cap x={560} y={844} en="Internal network" ru="внутренняя сеть" size={26} />
          <Cap x={1380} y={844} en="External network" ru="внешняя сеть" size={26} />
          {/* parcels pass through the gate */}
          {[0, 1, 2, 3, 4].map((i) => {
            const a = gt + 6 + i * 16;
            const x = lerp(1520, 420, prog(f, a, 70, (v) => v));
            const near = Math.abs(x - 960) < 130;
            return f >= a && f < gt + 190 ? <Parcel key={i} x={x} y={778} h={74} op={near ? 0.25 : 1} /> : null;
          })}
          {[0, 1].map((i) => f >= gt + 20 && f < gt + 100 && <Grn key={i} f={f} a={gt + 20 + i * 24} x={1230 - i * 640} y={700} w={130} />)}
          <Pic src={M('gate')} x={960 + shake(f, mi, 40, 7) + (f > mi + 40 && f < sp ? osc(f, 0.15, 3) : 0)} y={GY} h={300} bottom sc={f >= fwc ? up : 0.001} style={{filter: f >= sp && f < ld ? 'saturate(0.5)' : undefined}} />
          <Burst f={f} at={fwc + 14} x={960} y={GY - 8} r={130} color={DUST} n={10} />
          {/* three tags */}
          {[['Resistant to attacks', 'устойчив к атакам'], ['Only transit point', 'единственный проход'], ['Enforces access policy', 'следит за правилами']].map(([en, ru], i) => (
            <Note key={i} x={960} y={300 + i * 70} en={en} ru={ru} sc={pop(f, fwc + 14 + i * 12, 190, 12) * (1 - prog(f, pl - 4, 6))} />
          ))}
          {/* control panel */}
          <SVG op={fadeIn(f, pl, 6)}>
            <g transform={`translate(960 ${490 - 24 * (1 - pop(f, pl, 190, 12))})`}>
              <rect x={-58} y={-46} width={116} height={64} rx={12} fill="#DDE6F5" stroke={NAVY} strokeWidth={5} />
              <circle cx={0} cy={-14} r={22} fill={COL.green} stroke={NAVY} strokeWidth={5} style={{filter: `drop-shadow(0 0 ${8 + 6 * Math.sin(f * 0.3)}px ${COL.green})`}} />
              <line x1={0} y1={-14} x2={10} y2={-26} stroke={NAVY} strokeWidth={5} strokeLinecap="round" />
            </g>
          </SVG>
          <Note x={960} y={400} en="One place to manage" ru="всё в одном месте" bg="#DDF3D6" sc={pop(f, pl + 8, 190, 12)} op={1 - prog(f, mi, 6)} />
          {/* jam */}
          <Puff f={f} a={mi} x={960} y={520} b={ld} col="#C95757" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => jam && <Parcel key={i} x={1200 + (i % 4) * 78} y={778 - Math.floor(i / 4) * 74} h={74} sc={pop(f, mi + 12 + i * 5, 190, 12)} op={1 - prog(f, ld - 4, 10)} />)}
          <Gauge f={f} x={1380} y={500} r={70} v={f >= mi ? 0.25 + 0.7 * prog(f, mi + 4, 40) : 0.2} en="Network slows down" ru="сеть тормозит" sc={pop(f, mi + 2, 180, 12) * (1 - hold) * (1 - prog(f, ld - 6, 6))} />
          {stop > 0 && <SVG><rect x={420} y={690} width={1080} height={140} fill="#6B7590" opacity={0.35 * stop} /></SVG>}
          <Box x={1010} y={420} w={560} h={104} bg={COL.red} op={fadeIn(f, sp + 4, 6) * (1 - prog(f, ld - 6, 8))} sc={pop(f, sp + 4, 190, 12)}>
            <div style={tx(40, 900, '#fff')}>Single point of failure</div><div style={tx(23, 600, '#fff')}>одна точка отказа: сломалось — встало всё</div>
          </Box>
          {/* ladder and mole */}
          <Pic src={M('ladder')} x={1330} y={GY} h={190} bottom rot={-8 + 8 * (1 - soft(f, ld, 100))} sc={f >= ld ? 1 : 0.001} style={{transformOrigin: '50% 100%', filter: f >= ye ? `drop-shadow(0 0 7px ${COL.red}) drop-shadow(0 0 3px ${COL.red})` : undefined}} />
          {f >= ld + 24 && f < ld + 70 && <Parcel x={lx} y={ly} h={66} rot={Math.sin(f * 0.5) * 8} />}
          <Cap x={1400} y={600} en="Users search for ways around" ru="пользователи ищут обход" size={26} sc={pop(f, ld + 6, 180, 12)} op={1 - hold} />
          <SVG op={fadeIn(f, mo - 6, 6)}><ellipse cx={560} cy={GY - 4} rx={80} ry={18} fill="#7A5236" stroke={NAVY} strokeWidth={5} /></SVG>
          <Pic src={M('mole')} x={560} y={GY - 8 + (1 - soft(f, mo, 110)) * 120} h={190} bottom sc={f >= mo ? 1 : 0.001} />
          <Note x={560} y={640} en="Traffic tunneled or hidden as legitimate" ru="трафик в туннеле под видом обычного" sc={pop(f, mo + 14, 180, 12)} op={1 - hold} size={26} />
        </Cam>
        <List f={f} a={pl + 10} rows={[['Hides sensitive hosts from untrusted users', 'прячет важные узлы'], ['Sanitizes protocol flow', 'чистит поток протоколов'], ['Blocks malicious data', 'блокирует вредные данные'], ['Less management complexity', 'проще управлять']]} x={550} w={340} y={430} col={COL.green} title="Benefits" />
        <div style={{opacity: hold > 0 ? 1 : 0}}>
          <List f={f} a={H} rows={[['Misconfigured = single point of failure', 'ошибка настройки → одна точка отказа'], ['Many apps cannot pass securely', 'не все приложения проходят'], ['Users go around it', 'ищут обход'], ['Performance slows', 'сеть медленнее'], ['Tunneled / hidden traffic', 'трафик под видом обычного']]} x={1290} w={540} y={448} col={COL.red} title="Limitations" />
        </div>
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [960, 560]], [C('b02.gate'), 'point', 'neutral', [960, 700]], [C('b02.plus'), 'explain', 'happy', [960, 480]], [C('b02.minus'), 'think', 'worried', [960, 700]], [C('b02.spof'), 'think', 'worried', [960, 420]], [C('s02.ladder'), 'idle', 'neutral', [1330, 700]], [C('b03.yes'), 'point', 'worried', [1330, 720]], [C('b03.mole'), 'explain', 'worried', [560, 760]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [960, 560]], [C('b02.plus'), 'thumb', 'happy', [960, 480]], [C('b02.minus'), 'idle', 'surprised', [1200, 700]], [C('b02.spof'), 'panic', 'surprised', [960, 420]], [C('s02.ladder'), 'hand', 'happy', [1330, 700]], [C('b03.yes'), 'idle', 'neutral', [1330, 720]], [C('b03.mole'), 'shrug', 'neutral', [560, 760]]])),
};
/** rows that appear one by one, each at its own frame; top-anchored */
const DOT5 = [COL.blue, COL.coral, COL.teal, COL.yellow, COL.purple];
const RowsAt: React.FC<{f: number; x: number; w: number; top: number; rows: [number, string, string, string?][]; title?: string; col?: string; size?: number}> = ({f, x, w, top, rows, title, col = NAVY, size = 26}) => {
  const first = Math.min(...rows.map((r) => r[0]));
  if (f < first - 8) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top, width: w, fontFamily: FONT}}>
      {title && <div style={{display: 'inline-block', background: col, color: '#fff', borderRadius: 12, padding: '4px 14px 5px', fontWeight: 800, fontSize: size - 1, marginBottom: 9, opacity: fadeIn(f, first - 8, 6)}}>{title}</div>}
      {rows.map(([a, en, ru, c], i) => {
        if (f < a) return null;
        const p = soft(f, a, 130);
        return (
          <div key={i} style={{display: 'flex', gap: 12, alignItems: 'center', background: 'rgba(255,255,255,0.95)', border: `3px solid ${NAVY}`, borderRadius: 14, padding: '5px 14px 6px', marginBottom: 8, opacity: clamp01(p * 1.5), transform: `translateX(${(1 - p) * 70}px)`}}>
            <div style={{width: 14, height: 14, borderRadius: 7, background: c ?? DOT5[i % 5], border: `2.5px solid ${NAVY}`, flex: 'none'}} />
            <div><div style={{fontSize: size, fontWeight: 800, color: NAVY, lineHeight: 1.12}}>{en}</div><div style={{fontSize: 20, fontWeight: 500, color: GREY, lineHeight: 1.15}}>{ru}</div></div>
          </div>
        );
      })}
    </div>
  );
};

/* ================= 3 types: which floors each firewall inspects ================= */
const FLOORS = ['L1 Physical', 'L2 Data Link', 'L3 Network', 'L4 Transport', 'L5 Session', 'L6 Presentation', 'L7 Application'];
const fy = (k: number) => 840 - 80 * k; // top of floor k (1..7)
const types: SceneDef = {
  id: 'types', tint: ['#E3F1FF', '#C9E3FB'],
  Stage: ({f}) => {
    const sl = C('b04.sl'), sf = C('b04.sf'), px = C('b04.px'), ng = C('b04.ng');
    const H = LE('b04') + 6;
    const cues = [sl, sf, px, ng];
    const cols = ['#FF9F43', COL.blue, COL.purple, COL.yellow];
    const lit = [[3, 4], [3, 4, 5], [3, 4, 5, 7], [3, 4, 5, 6, 7]];
    let cur = -1;
    cues.forEach((c, i) => { if (f >= c) cur = i; });
    const BX = 760, BY = [340, 470, 600, 730];
    const badges: [string, string][] = [['Packet filtering (stateless)', 'без памяти'], ['Stateful', 'помнит соединения'], ['Application gateway (proxy)', 'proxy'], ['NGFW (next-generation)', 'следующее поколение']];
    const beam = (i: number, ks: number[]) => {
      const a = cues[i];
      const k0 = Math.min(...ks), k1 = Math.max(...ks);
      const op = f < a ? 0 : (i === cur ? 0.55 : 0.12) * fadeIn(f, a, 8);
      const segs: number[][] = [];
      ks.forEach((k) => { const l = segs[segs.length - 1]; if (l && l[l.length - 1] === k - 1) l.push(k); else segs.push([k]); });
      void k0; void k1;
      return segs.map((sg, j) => <polygon key={`${i}${j}`} points={`1000,${BY[i]} 912,${fy(Math.max(...sg)) } 912,${fy(Math.min(...sg)) + 80}`} fill={cols[i]} opacity={op} />);
    };
    const hold = prog(f, H, 26);
    const par = (i: number) => {
      const q = (f - sl - 10 - i * 34) / 40;
      return q;
    };
    return (
      <>
        <TermCard f={f} at={sl - 24} term="Types of firewalls (reminder)" ru="типы firewall: напоминание из модуля 6" small />
        <Cam f={f} k={[[H, {s: 0.7}]]} d={30} oy={250}>
          <SVG>
            <path d={`M ${BX - 160} 840 V ${fy(7)} L ${BX} ${fy(7) - 36} L ${BX + 160} ${fy(7)} V 840 Z`} fill="#fff" stroke={NAVY} strokeWidth={6} strokeLinejoin="round" />
            {FLOORS.map((n, i) => {
              const k = i + 1;
              const isLit = cur >= 0 && lit[cur].includes(k);
              const dark = cur >= 0 && !isLit;
              return (
                <g key={n}>
                  <rect x={BX - 150} y={fy(k) + 4} width={300} height={72} rx={8} fill={isLit ? cols[cur] : dark ? '#C3CAD9' : '#EAF0FA'} fillOpacity={isLit ? 0.7 : 1} stroke={NAVY} strokeWidth={4} />
                  <text x={BX} y={fy(k) + 52} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={27} fill={dark ? '#7C879F' : NAVY}>{n}</text>
                </g>
              );
            })}
          </SVG>
          {cols.map((_, i) => <SVG key={i}>{beam(i, lit[i])}</SVG>)}
          {/* parcels at the door, checked one by one */}
          {[0, 1].map((i) => { const q = par(i); return q > 0 && q < 1.2 ? <Parcel key={i} x={lerp(440, 640, Math.min(1, q))} y={805} h={64} op={1 - prog(f, sf - 6, 6)} /> : null; })}
          {f >= sl + 8 && f < sf && <Pic src={L1('magnifier')} x={lerp(520, 580, ((f - sl) % 34) / 34)} y={720} h={90} />}
          {f >= sl + 8 && f < sf && <Cap x={470} y={540} en="Each packet alone" ru="каждый пакет отдельно" size={26} />}
          {badges.map(([en, ru], i) => (
            <Box key={i} x={1200} y={BY[i]} w={400} h={92} bg={['#FFE8CF', '#DCEBFF', '#EADFFF', '#FFF2C4'][i]} bw={4} sc={pop(f, cues[i], 190, 12)} style={{boxShadow: i === cur ? `0 0 0 6px ${cols[i]}55, 0 6px 0 rgba(33,41,63,0.1)` : undefined}}>
              <div style={tx(27)}>{en}</div><div style={tx(21, 500, GREY)}>{ru}</div>
            </Box>
          ))}
          {/* stateful: logbook, most common */}
          <Pic src={M('logbook')} x={1470} y={425} h={80} sc={pop(f, sf + 6, 190, 12)} rot={-4} />
          <Note x={1470} y={500} en="most common" ru="самый частый" bg="#DCEBFF" sc={pop(f, sf + 14, 190, 12)} />
          {/* proxy: PC -> proxy -> server */}
          <SVG op={fadeIn(f, px + 6, 8)}>
            <line x1={1420} y1={648} x2={1550} y2={648} stroke={NAVY} strokeWidth={4} strokeDasharray="8 8" />
          </SVG>
          <Ic n="user" x={1420} y={648} s={58} sc={pop(f, px + 6, 190, 12)} />
          <Pic src={L1('router')} x={1485} y={648} h={54} sc={pop(f, px + 10, 190, 12)} />
          <Ic n="server" x={1550} y={648} s={58} sc={pop(f, px + 14, 190, 12)} />
          <Bubble f={f} at={px + 26} x={1550} y={612} text="proxy" size={26} tail="down-left" />
          {/* NGFW: IPS + app control */}
          <Pic src={L1('shield')} x={1460} y={800} h={80} sc={pop(f, ng + 6, 190, 12)} />
          <Cap x={1460} y={846} en="IPS" size={26} sc={pop(f, ng + 8, 190, 12)} />
          {['mail', 'cloud', 'phone'].map((n, i) => <React.Fragment key={n}><Ic n={n} x={1340 + i * 56 - 10} y={800} s={52} sc={pop(f, ng + 10 + i * 4, 190, 12)} />{i === 2 && <StampX f={f} at={ng + 30} x={1340 + i * 56 - 10} y={800} size={50} />}</React.Fragment>)}
          <Note x={1200} y={792} en="+ intrusion prevention, app control" ru="+ защита от вторжений, контроль приложений" sc={pop(f, ng + 14, 190, 12) * (1 - hold)} size={26} />
          <Cap x={1200} y={836} en="+ future info feeds, evolving threats" ru="новые источники данных об угрозах" size={26} col={GREY} sc={pop(f, H + 10, 190, 12)} />
        </Cam>
        {[['Host-based', 'firewall software on a PC or server', 'программа на ПК или сервере'], ['Transparent', 'between two bridged interfaces', 'между двумя мостовыми интерфейсами'], ['Hybrid', 'a mix, e.g. stateful + application gateway', 'смесь типов']].map(([a, b, ru], i) => (
          <Box key={a} x={570 + i * 390} y={802} w={380} h={130} bg="#fff" bw={4} sc={pop(f, H + 12 + i * 12, 190, 12)}>
            <div style={tx(27, 800, COL.blue)}>{a}</div><div style={tx(21, 600, NAVY)}>{b}</div><div style={tx(20, 500, GREY)}>{ru}</div>
          </Box>
        ))}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [760, 560]], [C('b04.sf'), 'point', 'neutral', [1200, 470]], [C('b04.px'), 'explain', 'neutral', [1200, 600]], [C('b04.ng'), 'point', 'happy', [1200, 730]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [760, 560]], [C('b04.px'), 'think', 'think', [1200, 600]], [C('b04.ng'), 'thumb', 'happy', [1200, 730]]])),
};

/* ================= 4 pf: packet filter ================= */
const pf: SceneDef = {
  id: 'pf', tint: ['#FFE9DA', '#FAD3BC'],
  Stage: ({f}) => {
    const p0 = C('b05.pf'), fa = C('b05.fast'), sp = C('b05.spoof'), fr = C('b05.frag'), hd = C('b05.head'), ps = C('b05.pass'), jk = C('s03.joke');
    const H = LE('s03') + 6;
    const BXX = 640, RY = 765;
    const pulse = (a: number, b: number) => prog(f, a, 12) * (1 - prog(f, b, 12));
    const arm = Math.max(pulse(p0 + 58, p0 + 112), pulse(sp + 58, sp + 108), pulse(ps + 20, ps + 150));
    const camX = -300 * prog(f, fr - 6, 28) * (1 - prog(f, ps - 6, 28));
    // plain parcel
    const px1 = lerp(1560, 790, prog(f, p0 - 14, 44, (v) => v)) - 380 * prog(f, p0 + 62, 44, (v) => v);
    // disguise
    const dx = lerp(1560, 800, prog(f, sp - 10, 50, (v) => v)) - 380 * prog(f, sp + 62, 40);
    const moustache = prog(f, sp + 78, 16);
    // big parcel + train
    const bigx = lerp(1700, 1300, prog(f, fr, 24));
    const cut = prog(f, fr + 24, 12);
    const trainX = f < ps ? 1330 : lerp(1330, 740, prog(f, ps - 6, 90));
    const frag = f >= fr + 40;
    const wag = [-10, 100, 215];
    return (
      <>
        <TermCard f={f} at={p0 - 24} term="Packet filtering firewall" def="Stateless: permits or denies by Layer 3 and Layer 4 information" ru="без памяти: решает по адресу и порту" small hl={[['Layer 3 and Layer 4', p0 + 8]]} />
        <Cam f={f} k={[[fr - 6, {x: -300}], [ps - 6, {x: 0}]]} d={28}>
          <SVG><rect x={380} y={RY + 6} width={1900} height={60} fill="#C9CFDC" stroke={NAVY} strokeWidth={5} /><line x1={380} y1={RY + 36} x2={2200} y2={RY + 36} stroke="#fff" strokeWidth={5} strokeDasharray="30 24" /></SVG>
          {/* rule sheet */}
          <Box x={820} y={300} w={230} h={96} bg="#FFFDF0" bw={4} sc={pop(f, p0 - 20, 180, 12)}><div style={{...tx(24, 700, COL.green), fontFamily: 'Menlo, monospace'}}>permit …</div><div style={{...tx(24, 700, COL.red), fontFamily: 'Menlo, monospace'}}>deny …</div></Box>
          <Pic src={P('l07_9')} x={BXX} y={RY + 10} h={250} bottom rot={-62 * arm} style={{transformOrigin: '12% 38%'}} sc={pop(f, 2, 160, 14)} />
          {/* plain parcel at the barrier */}
          {f >= p0 - 14 && f < p0 + 110 && <Parcel x={px1} y={RY - 22} h={78} />}
          <Check f={f} at={p0 + 52} x={BXX + 60} y={RY - 120} size={96} />
          {/* label fields zoom */}
          <Box x={1210} y={470} w={330} h={290} bg="#fff" bw={4} sc={pop(f, p0 + 12, 180, 12) * (1 - prog(f, fa - 4, 6))}>
            {['Source IP', 'Destination IP', 'Protocol', 'Source port', 'Destination port', 'SYN'].map((s, i) => <div key={s} style={{...tx(26, 700), opacity: fadeIn(f, p0 + 20 + i * 5, 5)}}>{s}</div>)}
          </Box>
          {/* speed badges */}
          {[['clock', 'Low performance impact', 'почти не тормозит'], ['router', 'Supported by most routers', 'есть почти в любом роутере'], ['$', 'Low cost', 'дёшево']].map(([ic, en, ru], i) => (
            <Box key={en} x={1010 + i * 250} y={430} w={236} h={230} bg="#fff" bw={4} sc={pop(f, fa + i * 12, 190, 12) * (1 - prog(f, sp - 12, 6))}>
              {ic === 'router' ? <Img src={staticFile('lm01/router.png')} style={{height: 70}} /> : ic === '$' ? <div style={{...tx(60, 900, COL.green), height: 70}}>$</div> : <svg viewBox="0 0 100 100" width={70} height={70}>{ICONS.clock}</svg>}
              <div style={tx(26)}>{en}</div><div style={tx(20, 500, GREY)}>{ru}</div>
            </Box>
          ))}
          <Cap x={1240} y={590} en="Initial security at the network layer" ru="базовая защита на сетевом уровне" size={26} sc={pop(f, fa + 40, 180, 12)} op={1 - prog(f, sp - 12, 6)} />
          {/* spoofing */}
          {f >= sp - 10 && f < sp + 110 && <Parcel dis x={dx} y={RY - 30} h={96} op={1 - prog(f, sp + 80, 10)} />}
          <Note x={1130} y={600} en="From: 10.1.1.5 (inside)" ru="адрес «свой»" bg="#FFF2C4" sc={pop(f, sp + 8, 180, 12)} op={1 - prog(f, sp + 66, 8)} />
          <Check f={f} at={sp + 44} x={BXX + 60} y={RY - 120} size={96} />
          {f >= sp + 74 && f < sp + 110 && <svg style={{position: 'absolute', left: dx - 30, top: RY - 20 + moustache * 70, overflow: 'visible', opacity: 1 - moustache * 0.6, transform: `rotate(${moustache * 60}deg)`}} width={60} height={20}><path d="M0 10 Q15 -6 30 8 Q45 -6 60 10 Q45 18 30 12 Q15 18 0 10Z" fill="#2A2F45" /></svg>}
          {f >= sp + 80 && f < sp + 160 && <Pic src={L1('hacker')} x={dx} y={RY - 50} h={140} sc={pop(f, sp + 80, 190, 12)} />}
          <Cap x={1260} y={330} en="IP spoofing: a fake source address meets the ACL" ru="поддельный адрес проходит правила ACL" size={26} col={COL.red} sc={pop(f, sp + 100, 180, 12)} op={1 - prog(f, fr - 4, 6)} w={560} />
          {/* fragments and train */}
          <Parcel x={bigx} y={RY - 70} h={190} op={f < fr + 24 ? 1 : 0} sc={f >= fr ? 1 : 0.001} />
          {f >= fr + 18 && f < fr + 46 && <svg style={{position: 'absolute', left: bigx - 50, top: RY - 170 + 80 * cut, overflow: 'visible'}} width={100} height={60}><g transform={`rotate(${Math.sin(f * 0.7) * 10})`}><circle cx={20} cy={46} r={12} fill="none" stroke={NAVY} strokeWidth={6} /><circle cx={60} cy={46} r={12} fill="none" stroke={NAVY} strokeWidth={6} /><line x1={26} y1={36} x2={80} y2={0} stroke={NAVY} strokeWidth={6} /><line x1={54} y1={36} x2={0} y2={0} stroke={NAVY} strokeWidth={6} /></g></svg>}
          {f >= fr + 24 && !frag && [0, 1, 2, 3].map((i) => <Parcel key={i} x={bigx + (i - 1.5) * 90 * (1 + cut)} y={RY - 40 - 20 * Math.sin(cut * 3)} h={80} rot={(i - 1.5) * 8 * cut} />)}
          <Pic src={M('train')} x={trainX} y={RY + 12} h={200} bottom sc={frag ? pop(f, fr + 40, 170, 13) : 0.001} />
          <Cap x={trainX + 120} y={RY - 250} en="Fragments" ru="куски одного пакета" size={28} sc={pop(f, fr + 44, 180, 12)} op={1 - prog(f, ps + 10, 8)} />
          {/* TCP header tag on the locomotive */}
          <Note x={trainX - 200} y={RY - 235} en="TCP header" ru="заголовок с портами" bg="#DCEBFF" sc={pop(f, hd, 190, 12)} />
          {f >= ps + 8 && f < H && <Pic src={L1('magnifier')} x={BXX + 90} y={RY - 160} h={110} rot={-18} op={prog(f, ps + 8, 6) * (1 - prog(f, ps + 56, 8))} />}
          <Check f={f} at={ps + 30} x={BXX + 60} y={RY - 120} size={96} />
          {[0, 1, 2].map((i) => <Note key={i} x={trainX + wag[i]} y={RY - 235 - (i % 2) * 62} en="unchecked" ru={i === 1 ? 'без проверки' : undefined} bg="#E4E8F0" sc={pop(f, ps + 56 + i * 8, 190, 12)} size={26} />)}
          {f >= ps + 86 && <Pic src={L1('virus')} x={trainX + 236} y={RY - 110 + 8 * Math.sin(f * 0.3)} h={70} sc={pop(f, ps + 86, 190, 12)} />}
          <Box x={trainX + 290} y={RY - 330} w={190} h={54} bg="#FFF2C4" bw={3} rot={10} sc={pop(f, jk + 6, 190, 12)} op={1 - prog(f, H, 10)}><div style={tx(27, 800)}>Free ride!</div></Box>
        </Cam>
        <List f={f} a={H} rows={[['Complex ACLs, hard to maintain', 'сложные ACL'], ['Dynamic ports: a whole range must be open', 'динамические порты: открывать диапазон'], ['Stateless: no connection context', 'без контекста соединения'], ['Not a complete solution, but an important element', 'не полное решение, но важная часть'], ['Example: block port 25 (SMTP) from one PC to stop an email virus', 'закрыть порт 25 для одного ПК']]} x={1300} w={500} y={470} title="Limitations" col={COL.red} size={26} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [640, 700]], [C('b05.fast'), 'point', 'happy', [1200, 450]], [C('b05.spoof'), 'point', 'worried', [900, 700]], [C('b05.frag'), 'explain', 'neutral', [1300, 700]], [C('b05.head'), 'point', 'neutral', [1130, 600]], [C('b05.pass'), 'point', 'worried', [800, 700]], [C('s03.joke'), 'explain', 'happy', [1000, 600]]])),
  stu: (f) => S({jump: hopY(f, C('s03.joke'), 24), ...act(f, [[0, 'idle', 'neutral', [640, 700]], [C('b05.fast'), 'thumb', 'happy', [1200, 450]], [C('b05.spoof'), 'panic', 'surprised', [900, 700]], [C('b05.frag'), 'think', 'think', [1300, 700]], [C('s03.joke'), 'hand', 'happy', [1000, 600]]])}),
};

/* ================= 5 sf: stateful, the logbook ================= */
const sf: SceneDef = {
  id: 'sf', tint: ['#DFF7EA', '#C4EBD5'],
  Stage: ({f}) => {
    const s0 = C('b06.sf'), ck = C('b06.chk'), sp = C('b06.spoof'), gu = C('s04.guess'), no = C('b07.no'), bx = C('b07.box'), ud = C('b07.udp'), au = C('b07.auth');
    const H = LE('b07') + 6;
    const BY = 840, PY = 800;
    const out = prog(f, s0 - 2, 56, (v) => v);
    const rep = prog(f, ck, 56, (v) => v);
    const row = (a: number, txt: string, y: number, col = '#FFFDF0', op = 1) => f >= a && (
      <div style={{position: 'absolute', left: 960 - 170, top: y - 20, width: 340 * prog(f, a, 16, (v) => v), height: 40, overflow: 'hidden', borderRadius: 8, background: col, border: `3px solid ${NAVY}`, opacity: op}}>
        <div style={{width: 340, textAlign: 'center', fontFamily: 'Menlo, monospace', fontWeight: 700, fontSize: 24, lineHeight: '34px', color: NAVY, whiteSpace: 'nowrap'}}>{txt}</div>
      </div>
    );
    const flash = f >= ck + 54 && f < ck + 80;
    const dSp = prog(f, sp, 40, (v) => v);
    const bounce = prog(f, sp + 52, 30);
    const swarm = f >= sp + 70 && f < sp + 130;
    const bx0 = bx;
    const rx = lerp(1190, 700, prog(f, bx0, 70, (v) => v));
    const x1 = prog(f, ud, 50, (v) => v);
    return (
      <>
        <TermCard f={f} at={s0 - 24} term="Stateful firewall" def="Allows or blocks by state, port and protocol, using a state table" ru="следит за состоянием соединений" small hl={[['state table', s0 + 8]]} />
        {/* logbook on a stand above the booth */}
        <SVG><path d="M 900 560 L 1020 560 L 1000 600 L 920 600 Z" fill="#B98A5A" stroke={NAVY} strokeWidth={5} strokeLinejoin="round" /></SVG>
        <Pic src={M('logbook')} x={960} y={430} h={235} sc={pop(f, 2, 160, 13)} />
        <Cap x={960} y={262} en="State table" ru="таблица соединений" size={28} sc={pop(f, s0 + 20, 180, 12)} />
        {row(s0 + 34, 'PC-1 → web :443 open', 400, flash ? '#CBF0C4' : '#FFFDF0')}
        {row(s0 + 70, 'PC-2 → mail :25 open', 452)}
        {f >= ud + 40 && row(ud + 40, '? ? ?', 504, '#FFE1DF')}
        <Pic src={P('l14_3')} x={960} y={BY} h={250} bottom sc={pop(f, 2, 160, 13)} />
        {/* outbound parcel and the reply */}
        {f >= s0 - 2 && f < s0 + 60 && <Parcel x={lerp(760, 1190, out)} y={PY} h={70} op={1 - prog(f, s0 + 50, 8)} />}
        {f >= ck && f < ck + 60 && <Parcel x={lerp(1190, 760, rep)} y={PY} h={70} op={1 - prog(f, ck + 52, 8)} />}
        <Check f={f} at={ck + 34} x={960} y={700} size={80} />
        {/* spoof */}
        {f >= sp && f < sp + 100 && <Parcel dis x={lerp(1250, 1040, dSp) + 260 * bounce} y={PY - 10 - 80 * Math.sin(bounce * Math.PI)} h={86} rot={bounce * 340} op={1 - prog(f, sp + 86, 12)} />}
        {f >= sp + 26 && f < sp + 62 && <Pic src={L1('magnifier')} x={lerp(900, 1020, ((f - sp) % 18) / 18)} y={lerp(410, 500, ((f - sp) % 36) / 36)} h={80} rot={-20} />}
        <StampX f={f} at={sp + 48} out={sp + 98} x={960} y={455} size={130} />
        {swarm && [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const q = prog(f, sp + 70 + i * 3, 40, (v) => v);
          return <Parcel key={i} x={lerp(1260, 1060, Math.min(q * 2, 1)) + Math.max(0, q - 0.5) * 2 * 160} y={PY - Math.sin(q * Math.PI) * (40 + i * 14)} h={44} rot={q * 200} op={1 - Math.max(0, q - 0.8) * 5} />;
        })}
        <Note x={1290} y={330} en="Spoofing" ru="подделка адреса" bg="#FFE1DF" sc={pop(f, sp + 20, 190, 12)} op={1 - prog(f, gu - 4, 6)} />
        <Note x={1290} y={410} en="DoS" ru="шквал пакетов" bg="#FFE1DF" sc={pop(f, sp + 74, 190, 12)} op={1 - prog(f, gu - 4, 6)} />
        <StampX f={f} at={sp + 28} out={gu - 4} x={1170} y={330} size={60} />
        <StampX f={f} at={sp + 80} out={gu - 4} x={1170} y={410} size={60} />
        {/* the guess */}
        <Pic src={L1('shield')} x={1340} y={452} h={70} sc={pop(f, gu + 6, 180, 12)} op={1 - prog(f, no, 4)} />
        <Bubble f={f} at={gu + 4} out={no + 2} x={1430} y={520} text={'   100%'} size={46} />
        <Burst f={f} at={no + 2} x={1430} y={440} r={110} color={COL.yellow} n={10} />
        {/* an attack inside HTTP */}
        {f >= bx && f < bx + 90 && <Parcel x={rx} y={PY} h={70} />}
        {f >= bx + 10 && f < bx + 80 && <Box x={rx} y={690} w={120} h={96} bg="#EAF4FF" bw={3} r={14} op={0.95}><Img src={staticFile('lm01/bomb.png')} style={{height: 70}} /></Box>}
        {f >= bx + 10 && f < bx + 80 && <Note x={rx + 20} y={625} en="HTTP attack" bg="#FFE1DF" size={26} />}
        <Burst f={f} at={bx + 60} x={800} y={760} r={150} color={COL.red} n={14} />
        {/* UDP / ICMP */}
        {f >= ud && f < ud + 70 && [['UDP', 0], ['ICMP', 60]].map(([n, d]) => <React.Fragment key={n as string}><Parcel x={lerp(1250, 1000, x1) + (d as number) * x1} y={PY} h={64} op={1 - prog(f, ud + 56, 12)} /><Cap x={lerp(1250, 1000, x1) + (d as number) * x1} y={PY - 100} en={n as string} size={26} op={1 - prog(f, ud + 56, 12)} /></React.Fragment>)}
        {/* no user authentication */}
        {f >= au && f < au + 100 && <svg style={{position: 'absolute', left: 740 + 40 * prog(f, au, 20) - 50, top: 700 - 30, overflow: 'visible', transform: `rotate(${osc(f, 0.8, 4)}deg)`, opacity: 1 - prog(f, au + 90, 10)}} width={110} height={76}><rect x={2} y={2} width={106} height={72} rx={10} fill="#fff" stroke={NAVY} strokeWidth={4} /><circle cx={30} cy={30} r={13} fill={COL.coral} stroke={NAVY} strokeWidth={3} /><rect x={14} y={48} width={32} height={14} rx={6} fill={COL.blue} stroke={NAVY} strokeWidth={3} /><line x1={58} y1={26} x2={98} y2={26} stroke={NAVY} strokeWidth={4} /><line x1={58} y1={44} x2={90} y2={44} stroke={NAVY} strokeWidth={4} /></svg>}
        <Cap x={960} y={740} en="—" size={70} col={GREY} sc={pop(f, au + 26, 190, 12)} op={1 - prog(f, au + 96, 10)} />
        <RowsAt f={f} x={550} w={340} top={262} col={COL.green} title="Benefits" rows={[[ck + 6, 'Primary means of defense', 'основная защита'], [ck + 16, 'Stronger than packet filtering', 'строже фильтра'], [ck + 26, 'Faster than packet filters or proxies', 'быстрее фильтра и прокси'], [sp + 60, 'Defends against spoofing and DoS', 'защита от подделок и DoS'], [sp + 72, 'Richer logs', 'подробные логи']]} />
        <RowsAt f={f} x={1395} w={330} top={262} col={COL.red} title="Limitations" rows={[[bx + 24, 'No Application Layer inspection', 'не смотрит в содержимое HTTP'], [ud + 10, 'Limited tracking of UDP, ICMP', 'у UDP и ICMP нет соединений'], [au + 10, 'No user authentication', 'не проверяет пользователей'], [H, 'Hard: dynamic port negotiation', 'сложно с динамическими портами']]} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [960, 430]], [C('b06.chk'), 'point', 'neutral', [960, 430]], [C('b06.spoof'), 'explain', 'happy', [1040, 780]], [C('b07.no'), 'think', 'neutral', [1540, 460]], [C('b07.box'), 'explain', 'worried', [900, 700]], [C('b07.udp'), 'point', 'neutral', [1000, 780]], [C('b07.auth'), 'explain', 'neutral', [800, 720]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [960, 430]], [C('b06.spoof'), 'thumb', 'happy', [1100, 780]], [C('s04.guess'), 'think', 'think'], [C('s04.guess', 24), 'hand', 'happy'], [C('b07.box'), 'panic', 'surprised', [900, 700]], [C('b07.auth'), 'shrug', 'neutral', [800, 720]]])),
};

/* ================= 6 inout: two interfaces ================= */
const PAGE1: [string, string][] = [['deny source = internal-registered IPs', 'свои адреса снаружи'], ['deny external → server', 'снаружи → сервер'], ['deny ICMP echo request', 'ping снаружи'], ['deny MS Active Directory queries', 'запросы к AD'], ['deny MS SQL server queries', 'запросы к SQL']];
const PAGE2: [string, string, boolean][] = [['deny MS Domain Local Broadcasts', 'локальные широковещательные', false], ['allow any → web server', 'любой → веб', true], ['allow → FTP server', 'на FTP-сервер', true], ['allow → SMTP server', 'на почтовый сервер', true], ['allow → internal IMAP server', 'на внутренний IMAP', true]];
const inout: SceneDef = {
  id: 'inout', tint: ['#E6F6E0', '#CFEBC4'],
  Stage: ({f}) => {
    const t2 = C('b08.two'), ci = C('b08.in'), co = C('b08.out'), go = C('b08.go'), bl = C('b08.block');
    const H = LE('b08') + 6;
    const hold = prog(f, H, 28);
    const pgFlip = prog(f, H + 110, 10);
    const GY = 770;
    const [px] = travel(f, [[660, 0], [1000, 0, go], [1280, 0, go + 34]], 32);
    const [rx] = travel(f, [[1280, 0], [1000, 0, go + 64], [680, 0, go + 94]], 32);
    const [ex] = travel(f, [[1300, 0], [1060, 0, bl], [1180, 0, bl + 30]], 20);
    const rain = f >= co + 6;
    return (
      <>
        <TermCard f={f} at={t2 - 30} term="Private and public design" def="A firewall with two interfaces: inside network and outside network" ru="два интерфейса: внутри и снаружи" small hl={[['inside network', ci], ['outside network', co]]} />
        <div style={{opacity: 1 - hold}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}} />
        </div>
        <Cam f={f} k={[[H, {s: 0.44}]]} ox={960} oy={850} d={28}>
          <SVG><rect x={380} y={GY} width={1180} height={44} rx={16} fill="#B9E29E" stroke={NAVY} strokeWidth={5} /></SVG>
          <Pic src={M('house')} x={560} y={GY} h={330} bottom style={{filter: f >= ci ? `drop-shadow(0 0 ${12 + 4 * Math.sin(f * 0.2)}px ${COL.green})` : undefined}} />
          <Fence x0={780} x1={1140} y={GY} h={110} />
          <Pic src={M('gate')} x={960} y={GY} h={230} bottom />
          {/* plugs */}
          {[[820, 'G0/0', COL.green, t2], [1100, 'S0/0/0', '#FF9F43', t2 + 24]].map(([x, nm, c, a]) => (
            <React.Fragment key={nm as string}>
              <SVG op={f >= (a as number) ? 1 : 0}>
                <g transform={`translate(${x} ${GY - 255}) scale(${pop(f, a as number, 230, 11)})`}>
                  <rect x={-26} y={-26} width={52} height={52} rx={12} fill={c as string} stroke={NAVY} strokeWidth={5} />
                  <rect x={-12} y={-44} width={8} height={22} fill={NAVY} /><rect x={4} y={-44} width={8} height={22} fill={NAVY} />
                  {f >= (a as number) && f < (a as number) + 12 && <circle r={40 + (f - (a as number)) * 3} fill="none" stroke={c as string} strokeWidth={5} opacity={1 - (f - (a as number)) / 12} />}
                </g>
              </SVG>
              <Cap x={x as number} y={GY - 205} en={nm as string} size={26} col={GREY} sc={pop(f, (a as number) + 6, 190, 12)} />
            </React.Fragment>
          ))}
          <Ic n="cloud" x={1360} y={GY - 160} s={f >= co ? 230 : 230} sc={1} />
          {f >= co && <SVG><ellipse cx={1360} cy={GY - 170} rx={110} ry={62} fill="#4A5675" opacity={0.5 * prog(f, co, 16)} /></SVG>}
          {rain && [0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{position: 'absolute', left: 1290 + i * 28, top: GY - 110 + ((f * 7 + i * 31) % 120), width: 5, height: 22, borderRadius: 3, background: COL.blue, opacity: 0.8}} />)}
          {/* traffic */}
          {f >= go && f < go + 130 && <Parcel x={f < go + 64 ? px : rx} y={GY - 40} h={64} />}
          <Note x={960} y={GY - 120} en="inspected" bg="#CFE3FF" sc={pop(f, go + 14, 200, 12)} op={1 - prog(f, go + 48, 8)} size={26} />
          <Check f={f} at={go + 90} x={rx} y={GY - 110} size={70} />
          {f >= bl && f < bl + 60 && <Parcel dis x={ex} y={GY - 40} h={70} rot={f > bl + 20 ? (f - bl - 20) * 14 : 0} />}
          <StampX f={f} at={bl + 16} out={bl + 80} x={1010} y={GY - 110} size={110} />
          {/* captions */}
          <Cap x={560} y={320} en="Private (inside) — trusted" ru="своя сеть, доверенная" w={420} size={28} sc={pop(f, ci + 4, 180, 12)} op={1 - hold} />
          <Cap x={1370} y={300} en="Public (outside) — untrusted" ru="интернет, недоверенный" w={420} size={28} sc={pop(f, co + 4, 180, 12)} op={1 - hold} />
          <Cap x={960} y={GY + 46} en="Inspected return traffic is permitted" ru="ответ пропускают" size={26} sc={pop(f, go + 80, 180, 12)} op={(1 - prog(f, bl - 4, 6)) * (1 - hold)} />
          <Cap x={960} y={GY + 46} en="Generally blocked" ru="снаружи внутрь — закрыто" size={26} col={COL.red} sc={pop(f, bl + 20, 180, 12)} op={1 - hold} />
        </Cam>
        {/* rule board */}
        {hold > 0 && (
          <Box x={960} y={450} w={900} h={410} bg="#FFFDF0" bw={5} r={22} sc={pop(f, H + 4, 180, 13)} style={{justifyContent: 'flex-start', padding: '12px 24px 0', alignItems: 'stretch'}}>
            <div style={{textAlign: 'center', ...tx(30, 800)}}>Example inbound rules <span style={{...tx(22, 500, GREY)}}> пример правил на входе</span></div>
            <div style={{position: 'relative', flex: 1}}>
              {PAGE1.map(([en, ru], i) => <div key={en} style={{display: 'flex', alignItems: 'center', gap: 12, height: 52, position: 'absolute', left: 0, right: 0, top: 10 + i * 56, opacity: (1 - pgFlip) * fadeIn(f, H + 12 + i * 6, 6), transform: `translateX(${pgFlip * -60}px)`}}><div style={{...tx(22, 900, '#fff'), background: COL.red, borderRadius: 8, padding: '2px 12px'}}>DENY</div><div style={tx(26)}>{en.replace('deny ', '')}</div><div style={{...tx(20, 500, GREY), marginLeft: 'auto'}}>{ru}</div></div>)}
              {PAGE2.map(([en, ru, ok], i) => <div key={en} style={{display: 'flex', alignItems: 'center', gap: 12, height: 52, position: 'absolute', left: 0, right: 0, top: 10 + i * 56, opacity: pgFlip, transform: `translateX(${(1 - pgFlip) * 60}px)`}}><div style={{...tx(22, 900, '#fff'), background: ok ? COL.green : COL.red, borderRadius: 8, padding: '2px 12px'}}>{ok ? 'ALLOW' : 'DENY'}</div><div style={tx(26)}>{en.replace('deny ', '').replace('allow ', '')}</div><div style={{...tx(20, 500, GREY), marginLeft: 'auto'}}>{ru}</div></div>)}
            </div>
            <div style={{textAlign: 'center', paddingBottom: 8, borderTop: `3px dashed ${GREY}`, paddingTop: 6}}><div style={tx(26, 800, COL.blue)}>Interfaces permit / deny by source, destination, type</div><div style={tx(20, 500, GREY)}>решают интерфейсы: откуда, куда, какой трафик</div></div>
          </Box>
        )}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [960, 560]], [C('b08.in'), 'point', 'happy', [560, 560]], [C('b08.out'), 'point', 'neutral', [1360, 560]], [C('b08.go'), 'explain', 'neutral', [960, 700]], [C('b08.block'), 'point', 'worried', [1000, 700]], [LE('b08') + 6, 'explain', 'neutral', [960, 450]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [960, 560]], [C('b08.out'), 'think', 'think', [1360, 560]], [C('b08.go'), 'idle', 'neutral', [960, 700]], [C('b08.block'), 'thumb', 'happy', [1000, 700]], [LE('b08') + 6, 'idle', 'neutral', [960, 450]]])),
};

/* ================= 7 dmz: the front yard ================= */
const SRV: [number, string, string, string?][] = [[1000, 'Web', '(HTTP / HTTPS)', 'cloud'], [880, 'Email', '', 'mail'], [760, 'DNS', '', 'book']];
const dmz: SceneDef = {
  id: 'dmz', tint: ['#FFF8D2', '#FCEBA0'],
  Stage: ({f}) => {
    const d0 = C('b09.dmz'), pb = C('b09.pub'), np = C('b09.nope'), sm = C('s05.sum');
    const H = LE('s05') + 6;
    const GY = 800;
    const lawn = soft(f, d0 + 2, 90);
    const hold = prog(f, H, 28);
    const wall = prog(f, np + 22, 8, (v) => v * v);
    const [hx, hy] = travel(f, [[1300, 600], [1120, 560, sm - 8], [1000, 720, sm + 8], [700, 760, sm + 52]], 18, 40);
    const fall = prog(f, sm + 70, 14);
    const [wx] = travel(f, [[1000, 0], [668, 0, np + 8]], 26);
    const kinds = [['cloud', 1000, false], ['mail', 880, false], ['book', 760, false], ['skull', 700, true]] as const;
    return (
      <>
        <TermCard f={f} at={d0 - 30} term="DMZ (demilitarized zone)" def="One inside, one outside and one DMZ interface for public servers" ru="третий интерфейс для публичных серверов" small hl={[['DMZ interface', d0 + 8]]} />
        <Cam f={f} k={[[-30, {x: 330}], [d0 - 8, {x: 0}], [H, {x: 0, s: 0.78}]]} d={36} ox={380} oy={250}>
          <SVG><rect x={380} y={GY} width={1180} height={44} rx={16} fill="#C8E6A6" stroke={NAVY} strokeWidth={5} /></SVG>
          <Pic src={M('house')} x={500} y={GY} h={290} bottom />
          <Fence x0={640} x1={640} y={GY} h={100} />
          <SVG>
            <rect x={680} y={GY - 8} width={500} height={52} rx={20} fill="#F6E58B" stroke={NAVY} strokeWidth={5} opacity={lawn} />
            <rect x={684} y={GY - 130} width={492 * lawn} height={126} rx={26} fill="#FFF3B0" fillOpacity={0.55} stroke="#E0B72A" strokeWidth={5} strokeDasharray="16 10" />
          </SVG>
          <Cap x={900} y={GY - 190} en="DMZ = front yard" ru="палисадник" size={28} sc={pop(f, d0 + 30, 180, 12)} />
          {SRV.map(([x, n, sub], i) => (
            <React.Fragment key={n}>
              <Pic src={P('l14_1')} x={x} y={GY - 4} h={118} bottom sc={pop(f, d0 + 12 + i * 8, 180, 12)} style={f >= sm + 14 && i === 0 && f < sm + 90 ? {filter: 'hue-rotate(120deg) saturate(2)'} : undefined} />
              <Cap x={x} y={GY + 44} en={n} size={26} sc={pop(f, d0 + 22 + i * 8, 180, 12)} />
            </React.Fragment>
          ))}
          <Cap x={1000} y={GY + 76} en="(HTTP / HTTPS)" size={26} col={GREY} sc={pop(f, d0 + 28, 180, 12)} />
          {/* red inner wall */}
          <SVG><rect x={656} y={GY - 240 - (1 - wall) * 260} width={26} height={240} fill={COL.red} stroke={NAVY} strokeWidth={5} opacity={f >= np + 12 ? 1 : 0} transform={`translate(${shake(f, np + 28, 14, 6)} 0)`} /></SVG>
          {/* outer gate with three plugs */}
          <Pic src={M('gate')} x={1230} y={GY} h={170} bottom />
          {[[1160, COL.green, 'inside'], [1230, COL.yellow, 'DMZ'], [1300, '#FF9F43', 'outside']].map(([x, c, n], i) => (
            <SVG key={n as string} op={i === 1 ? (f >= d0 + 6 ? 1 : 0) : 1}>
              <g transform={`translate(${x} ${GY - 188}) scale(${i === 1 ? pop(f, d0 + 6, 230, 11) : 1})`}><rect x={-20} y={-20} width={40} height={40} rx={10} fill={c as string} stroke={NAVY} strokeWidth={4} /><rect x={-9} y={-34} width={6} height={16} fill={NAVY} /><rect x={3} y={-34} width={6} height={16} fill={NAVY} /></g>
            </SVG>
          ))}
          <Cap x={1230} y={GY - 262} en="DMZ" size={26} col="#B8860B" sc={pop(f, d0 + 10, 190, 12)} />
          <Ic n="cloud" x={1450} y={GY - 300} s={180} op={1 - prog(f, H - 4, 10)} />
          {/* parcels from the internet */}
          {kinds.map(([ic, tx2, bad], i) => {
            const a = pb + i * 22;
            const stopX = bad ? 1150 : tx2;
            const [x] = travel(f, [[1450, 0], [1230, 0, a + 4], [stopX, 0, a + 30]], 24);
            const y = GY - 50;
            const dead = bad && f >= a + 28;
            return f >= a && f < a + 110 ? <React.Fragment key={i}><Parcel x={x} y={y - (bad ? 0 : 0)} h={64} rot={dead ? (f - a - 28) * 10 : 0} op={dead ? 1 - prog(f, a + 40, 14) : 1} /><Ic n={ic} x={x} y={y - 4} s={34} op={dead ? 1 - prog(f, a + 40, 14) : 1} /></React.Fragment> : null;
          })}
          <Note x={1180} y={320} en="selectively permitted & inspected" bg="#FFF2C4" sc={pop(f, pb + 10, 190, 12)} size={26} op={1 - prog(f, np - 6, 6)} />
          <StampX f={f} at={pb + 74} out={np} x={1150} y={GY - 50} size={84} />
          <Line f={f} x1={1060} y1={GY - 130} x2={1400} y2={GY - 290} col={COL.green} w={5} op={fadeIn(f, pb + 80, 8) * (1 - prog(f, np - 6, 6))} />
          <Cap x={1200} y={400} en="return traffic dynamically permitted" ru="ответы пропускают" w={300} size={26} sc={pop(f, pb + 84, 180, 12)} op={1 - prog(f, np - 6, 6)} />
          {/* nope */}
          {f >= np && f < np + 50 && <Parcel x={wx} y={GY - 50} h={60} op={1 - prog(f, np + 38, 10)} />}
          <StampX f={f} at={np + 24} out={sm - 6} x={669} y={GY - 120} size={100} />
          <Note x={780} y={420} en="DMZ → private: blocked" ru="из DMZ в дом — нельзя" bg="#FFE1DF" sc={pop(f, np + 22, 190, 12)} op={1 - prog(f, sm - 6, 6)} />
          {/* the hacker */}
          {f >= sm - 8 && <Pic src={L1('hacker')} x={hx} y={hy} h={150} rot={fall * -88} style={{transformOrigin: '50% 100%'}} />}
          <Burst f={f} at={sm + 14} x={1000} y={GY - 100} r={110} color={COL.yellow} n={10} />
          <Burst f={f} at={sm + 52} x={690} y={GY - 100} r={90} color={COL.red} n={8} />
        </Cam>
        <RowsAt f={f} x={1355} w={410} top={262} col={COL.blue} title="Traffic between zones" rows={[[H + 4, 'Private → DMZ / public: inspected, little restriction', 'почти свободно', COL.green], [H + 14, 'Public → DMZ: selectively (email, DNS, HTTP, HTTPS)', 'выборочно', COL.yellow], [H + 24, 'DMZ → public: selectively, by service needs', 'выборочно', COL.yellow], [H + 34, 'DMZ → private: usually blocked', 'обычно закрыто', COL.red], [H + 44, 'Public → private: blocked', 'закрыто', COL.red]]} />
        <div style={{display: 'none'}}>{hold}</div>
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [800, 600]], [C('b09.dmz'), 'point', 'happy', [860, 700]], [C('b09.pub'), 'explain', 'neutral', [1200, 700]], [C('b09.nope'), 'point', 'neutral', [700, 700]], [C('s05.sum'), 'cheer', 'happy', [860, 700]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [800, 600]], [C('b09.dmz'), 'think', 'think', [860, 700]], [C('b09.nope'), 'idle', 'neutral', [700, 700]], [C('s05.sum'), 'hand', 'happy', [1000, 700]], [C('s05.sum', 70), 'thumb', 'happy', [700, 700]]])),
};

/* ================= 8 zpf: rooms painted by zone ================= */
const RM = {lan1: [470, 290, 860, 520], dmz: [890, 290, 1150, 520], net: [1180, 290, 1500, 765], lan2: [470, 600, 860, 765]} as const;
const zpf: SceneDef = {
  id: 'zpf', tint: ['#EFE6FB', '#DCCDF4'],
  Stage: ({f}) => {
    const z0 = C('b10.zpf'), fr = C('b10.free'), lk = C('b10.lock'), sf = C('b10.self');
    const H = LE('b10') + 6;
    const tilt = 64 * (1 - soft(f, z0, 70));
    const draw = (a: number) => 1 - prog(f, a, 36, (v) => v);
    const paint = (a: number) => prog(f, a, 18);
    const rect = (k: keyof typeof RM, fill: string, a: number, p: number, name: string, sub: string, col: string) => {
      const [x0, y0, x1, y1] = RM[k];
      return (
        <g key={k}>
          <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={18} fill={fill} fillOpacity={p * 0.85} stroke={NAVY} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={draw(z0 + a)} />
          <text x={x0 + 14} y={y0 + 34} fontFamily={FONT} fontWeight={800} fontSize={27} fill={col}>{name}</text>
          <text x={x0 + 14} y={y0 + 58} fontFamily={FONT} fontWeight={500} fontSize={20} fill={GREY}>{sub}</text>
        </g>
      );
    };
    const [fx, fy2] = travel(f, [[640, 440], [790, 500, fr + 2], [790, 620, fr + 14], [640, 690, fr + 30]], 14);
    const [lx, ly] = travel(f, [[720, 440], [846, 420, lk + 2], [780, 440, lk + 18], [846, 420, lk + 70], [1020, 420, lk + 84]], 14);
    const open = f >= lk + 64;
    const gold = soft(f, sf, 100);
    const call = (a: number, b: number, en: string, ru: string, h = 100) => <Box x={960} y={830} w={1000} h={h} bg="#fff" bw={4} sc={pop(f, a, 190, 12)} op={1 - prog(f, b, 6)}><div style={tx(27)}>{en}</div><div style={tx(20, 500, GREY)}>{ru}</div></Box>;
    return (
      <>
        <TermCard f={f} at={z0 - 22} term="ZPF (zone-based policy firewall)" def="A zone is a group of interfaces with similar functions, features and security requirements" ru="зона — группа похожих интерфейсов" small hl={[['group of interfaces', z0 + 20]]} />
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `perspective(1500px) rotateX(${tilt}deg)`, transformOrigin: '50% 90%'}}>
          <SVG>
            {rect('lan1', '#9CC4FF', 30, paint(z0 + 40), 'Private LAN 1', 'своя сеть 1', '#1F57C8')}
            {rect('lan2', '#9CC4FF', 40, paint(z0 + 44), 'Private LAN 2', 'своя сеть 2', '#1F57C8')}
            {rect('dmz', '#FFD95A', 50, paint(z0 + 60), 'DMZ', 'публичные серверы', '#9A6F00')}
            {rect('net', '#FF8E8A', 60, paint(z0 + 72), 'Internet / Public', 'интернет', '#B02A30')}
            <path d="M 458 290 Q 440 290 440 310 V 745 Q 440 765 458 765" fill="none" stroke="#FF9F43" strokeWidth={8} opacity={fadeIn(f, z0 + 52, 8)} />
            <rect x={890} y={600} width={260} height={165} rx={18} fill="#E9EDF5" stroke={NAVY} strokeWidth={5} strokeDasharray="14 10" opacity={fadeIn(f, z0 + 20, 12)} />
            <g opacity={fadeIn(f, z0 + 24, 10)} stroke={NAVY} strokeWidth={7} strokeLinecap="round"><line x1={860} y1={682} x2={960} y2={682} /><line x1={1020} y1={520} x2={1020} y2={620} /><line x1={1080} y1={682} x2={1180} y2={682} /><line x1={860} y1={430} x2={890} y2={430} /></g>
            <rect x={764} y={512} width={52} height={96} rx={6} fill="#EEF4FF" stroke="none" opacity={fadeIn(f, z0 + 40, 10)} />
            <path d="M 766 520 V 560 M 814 520 V 560 M 766 560 V 600 M 814 560 V 600" fill="none" stroke={NAVY} strokeWidth={5} />
            <circle cx={1020} cy={682} r={92 * gold} fill="#FFE27A" fillOpacity={0.5} stroke={COL.yellow} strokeWidth={6} />
            {!open && f >= lk && <g transform="translate(875 428)"><rect x={-17} y={-4} width={34} height={28} rx={6} fill={COL.yellow} stroke={NAVY} strokeWidth={4} /><path d="M -10 -4 V -14 a 10 10 0 0 1 20 0 V -4" fill="none" stroke={NAVY} strokeWidth={5} /></g>}
            <rect x={863} y={392} width={24} height={64} fill="none" stroke={NAVY} strokeWidth={4} opacity={f >= lk ? 0.9 : 0} />
          </SVG>
          <Pic src={M('house')} x={570} y={512} h={150} bottom sc={pop(f, z0 + 44, 170, 12)} />
          <Pic src={P('l02_7')} x={745} y={512} h={104} bottom sc={pop(f, z0 + 48, 170, 12)} />
          <Pic src={P('l02_7')} x={580} y={758} h={110} bottom sc={pop(f, z0 + 50, 170, 12)} />
          <Pic src={P('l02_4')} x={740} y={758} h={92} bottom sc={pop(f, z0 + 52, 170, 12)} />
          <Pic src={P('l14_1')} x={955} y={512} h={130} bottom sc={pop(f, z0 + 64, 170, 12)} />
          <Pic src={P('l14_1')} x={1070} y={512} h={130} bottom sc={pop(f, z0 + 68, 170, 12)} />
          <Ic n="cloud" x={1340} y={470} s={230} sc={pop(f, z0 + 76, 170, 12)} />
          <Pic src={L1('hacker')} x={1340} y={690} h={130} sc={pop(f, z0 + 80, 170, 12)} />
          <Note x={590} y={560} en="Members of the same zone" ru="одна зона" bg="#FFE3C4" sc={pop(f, z0 + 52, 190, 12)} />
          <Pic src={L1('router')} x={1020} y={682} h={100} sc={pop(f, z0 + 20, 170, 12)} />
          {/* free parcel */}
          {f >= fr && f < fr + 60 && <Parcel x={fx} y={fy2} h={58} />}
          {f >= fr && f < fr + 70 && <Line f={f} x1={690} y1={500} x2={780} y2={600} col={COL.green} w={6} op={1 - prog(f, fr + 56, 10)} />}
          {f >= fr + 14 && f < fr + 70 && <Line f={f} x1={780} y1={600} x2={780} y2={700} col={COL.green} w={6} op={1 - prog(f, fr + 56, 10)} />}
          {/* locked door */}
          {f >= lk && f < lk + 110 && <Parcel x={lx} y={ly} h={58} />}
          {f >= lk + 30 && f < lk + 76 && <div style={{position: 'absolute', left: lerp(1020, 875, prog(f, lk + 30, 16)) - 56, top: lerp(330, 380, prog(f, lk + 30, 16)) - 26, width: 112, height: 52, background: '#FFF6D8', border: `4px solid ${NAVY}`, borderRadius: 8, fontFamily: FONT, fontWeight: 800, fontSize: 24, color: NAVY, textAlign: 'center', lineHeight: '44px', transform: `rotate(${(1 - prog(f, lk + 30, 16)) * 14}deg)`}}>inspect</div>}
          {open && f < lk + 110 && <Pic src={P('l10_8')} x={875} y={428} h={64} op={1 - prog(f, lk + 80, 14)} sc={pop(f, lk + 64, 220, 11)} />}
          <Burst f={f} at={lk + 64} x={875} y={428} r={60} color={COL.yellow} n={8} />
          {/* self zone */}
          {f >= sf && ['SSH', 'SNMP', 'routing protocols'].map((n, i) => { const a = f * 0.04 + (i * Math.PI * 2) / 3; return <Note key={n} x={1020 + Math.cos(a) * 60} y={682 + Math.sin(a) * 50 - 6} en={n} size={26} bg="#FFF2C4" sc={pop(f, sf + 6 + i * 6, 190, 12)} />; })}
        </div>
        {call(fr + 4, lk - 4, 'Same zone: passes freely', 'внутри зоны — свободно')}
        {call(lk + 4, sf - 4, 'Zone to zone: blocked until a policy allows or inspects', 'между зонами — только по политике', 100)}
        <Box x={960} y={830} w={1100} h={130} bg="#FFF6D8" bw={4} sc={pop(f, sf + 4, 190, 12)} op={1 - prog(f, H - 4, 6)}><div style={tx(27)}>Self zone = the router itself, all its interface IPs</div><div style={tx(20, 500, GREY)}>сам роутер</div><div style={{...tx(26, 800, COL.red), marginTop: 4}}>No policy by default <span style={tx(20, 500, GREY)}> по умолчанию правил нет</span></div></Box>
        <Box x={960} y={820} w={1140} h={72} bg="#fff" bw={4} sc={pop(f, H, 190, 12)}><div style={tx(26)}>Zones say where a Cisco IOS firewall policy applies · full setup in module 16</div><div style={tx(20, 500, GREY)}>зоны показывают, где действует правило; подробно — в модуле 16</div></Box>
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [960, 540]], [C('b10.free'), 'point', 'happy', [740, 600]], [C('b10.lock'), 'point', 'neutral', [875, 430]], [C('b10.self'), 'point', 'neutral', [1020, 682]], [LE('b10') + 6, 'explain', 'happy', [960, 800]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [960, 540]], [C('b10.free'), 'thumb', 'happy', [740, 600]], [C('b10.lock'), 'think', 'think', [875, 430]], [C('b10.self'), 'shrug', 'neutral', [1020, 682]]])),
};

/* ================= 9 layers: three checkpoints ================= */
const RINGS: [string, string][] = [['Network core security: malware, traffic anomalies, survivability', 'ядро сети'], ['Perimeter security: boundaries between zones', 'границы зон'], ['Communications security: information assurance', 'защита связи'], ['Endpoint security: identity and device policy', 'устройства и личность']];
const layers: SceneDef = {
  id: 'layers', tint: ['#FFE6EC', '#F8CCD8'],
  Stage: ({f}) => {
    const ly = C('b11.lay'), ed = C('b11.edge'), bs = C('b11.bast'), inn = C('b11.inner'), nm = C('b11.name');
    const H = LE('b11') + 6;
    const hold = prog(f, H, 28);
    const GY = 800, PY = 765;
    const [bx, by] = travel(f, [[1460, PY], [1310, PY, ed + 6], [1330, PY - 30, ed + 26], [1530, 800, ed + 40]], 22, 0);
    const bad = f >= ed + 2 && f < ed + 80;
    const [gx] = travel(f, [[1440, 0], [1250, 0, ed + 34], [980, 0, ed + 78], [700, 0, inn - 4], [470, 0, inn + 40]], 30);
    const goodShow = f >= ed + 30;
    const [sx, sy] = travel(f, [[1420, PY], [1010, PY, bs + 2], [1060, 560, bs + 34], [1240, 880, bs + 50]], 26);
    const sus = f >= bs - 6 && f < bs + 78;
    const arm = Math.max(prog(f, ed + 60, 12), 0);
    const door = prog(f, inn, 16);
    const beamA = Math.sin((f - bs) * 0.16) * 0.5;
    const nm1 = (a: number) => 1 + 0.25 * Math.max(0, Math.sin(Math.min(1, (f - a) / 24) * Math.PI)) * (f >= a && f < a + 24 ? 1 : 0);
    const notes = 1 - prog(f, nm - 4, 6);
    return (
      <>
        <TermCard f={f} at={ly - 20} term="Layered defense" def="Different types of firewalls combined in layers" ru="firewall разных типов слоями" small hl={[['combined in layers', ly + 20]]} />
        <Cam f={f} k={[[ed - 8, {x: -319, s: 1.1}], [bs - 8, {x: 33, s: 1.1}], [inn - 8, {x: 352, s: 1.1}], [nm - 6, {x: 0, s: 1}], [H, {x: 0, y: 95, s: 0.42}]]} d={28} oy={830}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'translateY(30px)'}}>
          <SVG><rect x={380} y={GY} width={1180} height={44} rx={16} fill="#E6D4B8" stroke={NAVY} strokeWidth={5} /></SVG>
          <Ic n="cloud" x={1480} y={560} s={170} />
          <Pic src={P('l04_5')} x={1520} y={846} h={90} bottom op={f >= ed ? 1 : 0} />
          <Pic src={P('l07_9')} x={1250} y={GY} h={200} bottom rot={-60 * arm} style={{transformOrigin: '12% 38%'}} />
          {f >= bs && f < inn && <SVG op={0.4}><polygon points={`930,560 ${930 + 330 * Math.cos(1.15 + beamA - 0.13)},${560 + 330 * Math.sin(1.15 + beamA - 0.13)} ${930 + 330 * Math.cos(1.15 + beamA + 0.13)},${560 + 330 * Math.sin(1.15 + beamA + 0.13)}`} fill={COL.yellow} /></SVG>}
          <Pic src={M('tower')} x={930} y={GY} h={340} bottom />
          <Pic src={P('l15_2')} x={640} y={GY} h={220} bottom />
          <SVG op={door}><rect x={604} y={GY - 218} width={72} height={214} fill="#1E2540" opacity={door} /></SVG>
          <Pic src={P('l15_2')} x={640 - 74 * door} y={GY} h={220} bottom style={{transformOrigin: '0% 50%', transform: `scaleX(${1 - 0.7 * door})`, display: door > 0 ? 'block' : 'none'}} />
          <Pic src={L1('router')} x={640} y={GY - 250} h={56} />
          <Pic src={P('l02_7')} x={512} y={GY} h={118} bottom />
          {[[1250, 1, ed + 0], [930, 2, bs + 0], [640, 3, inn + 0]].map(([x, n, a]) => (
            <div key={n} style={{position: 'absolute', left: x - 28, top: 400, width: 56, height: 56, borderRadius: 28, background: f >= (a as number) - 30 ? COL.yellow : '#fff', border: `5px solid ${NAVY}`, fontFamily: FONT, fontWeight: 900, fontSize: 32, textAlign: 'center', lineHeight: '46px', color: NAVY, transform: `scale(${nm1(a as number) * pop(f, ly + 4 + (n as number) * 10, 190, 12)})`}}>{n}</div>
          ))}
          {/* parcels */}
          {bad && <Parcel dis x={bx} y={by} h={70} rot={f > ed + 26 ? (f - ed - 26) * 14 : 0} />}
          {goodShow && f < inn + 60 && <Parcel x={gx} y={PY} h={66} />}
          {sus && <Parcel dis x={sx} y={sy} h={66} rot={f > bs + 30 ? (f - bs - 30) * 16 : 0} />}
          {f >= ed + 38 && f < ed + 70 && <Pic src={L1('magnifier')} x={1250} y={640} h={90} rot={-16} />}
          <Check f={f} at={ed + 62} x={1320} y={430} size={56} />
          <Check f={f} at={bs + 70} x={1000} y={430} size={56} />
          <Check f={f} at={inn + 28} x={710} y={430} size={56} />
          <StampX f={f} at={ed + 28} out={ed + 70} x={1320} y={700} size={70} />
          <StampX f={f} at={bs + 36} out={bs + 76} x={1090} y={620} size={70} />
          {/* labels */}
          <Box x={1250} y={320} w={330} h={120} bg="#fff" bw={3} r={14} sc={pop(f, ed + 6, 190, 12)} op={Math.min(notes, 1 - prog(f, bs - 8, 6))}><div style={tx(26)}>Edge router: packet filter</div><div style={tx(20, 500, GREY)}>пограничный роутер: пакетный фильтр</div></Box>
          <Box x={930} y={320} w={400} h={130} bg="#fff" bw={3} r={14} sc={pop(f, bs + 6, 190, 12)} op={Math.min(notes, 1 - prog(f, inn - 8, 6))}><div style={tx(26)}>Bastion host — hardened computer in the DMZ</div><div style={tx(20, 500, GREY)}>укреплённый компьютер в DMZ</div></Box>
          <Box x={640} y={320} w={330} h={110} bg="#fff" bw={3} r={14} sc={pop(f, inn + 6, 190, 12)} op={notes}><div style={tx(26)}>Interior screening router</div><div style={tx(20, 500, GREY)}>внутренний роутер-фильтр</div></Box>
          <Note x={512} y={660} en="Internal host" ru="цель" sc={pop(f, inn + 34, 190, 12)} op={notes} />
          <SVG op={fadeIn(f, nm, 10)}><path d="M 1250 440 V 420 H 640 V 440" fill="none" stroke={COL.purple} strokeWidth={8} strokeLinejoin="round" /></SVG>
          <Cap x={945} y={290} en="Screened subnet" ru="такой DMZ — screened subnet" size={30} col={COL.purple} sc={pop(f, nm + 6, 180, 12)} />
          </div>
        </Cam>
        {hold > 0 && (
          <>
            <SVG op={hold}>
              {[185, 140, 95, 50].map((r, i) => <circle key={r} cx={700} cy={455} r={r} fill={['#F0E4F7', '#D8C3EE', '#BC9BE0', '#8F6BC9'][i]} stroke={NAVY} strokeWidth={5} />)}
              <text x={700} y={476} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={18} fill="#fff">Network Core</text>
              {[['4', 185], ['3', 140], ['2', 95]].map(([n, r]) => <text key={n as string} x={700} y={455 - (r as number) + 30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} fill={NAVY}>{n}</text>)}
              <text x={700} y={440} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} fill="#fff">1</text>
            </SVG>
            <Box x={1045} y={455} w={270} h={190} bg="#fff" bw={4} sc={pop(f, H + 40, 190, 12)}><div style={tx(26)}>Policy enforcement points: forward or discard</div><div style={tx(20, 500, GREY)}>точки проверки: пропустить или выбросить</div></Box>
            <RowsAt f={f} x={1380} w={360} top={262} title="4 rings" col={COL.purple} size={26} rows={RINGS.map(([en, ru], i) => [H + 8 + i * 10, `${i + 1} ${en}`, ru, ['#8F6BC9', '#BC9BE0', '#D8C3EE', '#F0E4F7'][i]] as [number, string, string, string])} />
          </>
        )}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'neutral', [1250, 600]], [C('b11.edge'), 'point', 'neutral', [1250, 600]], [C('b11.bast'), 'explain', 'neutral', [930, 520]], [C('b11.inner'), 'point', 'happy', [640, 600]], [C('b11.name'), 'point', 'happy', [945, 380]], [LE('b11') + 6, 'explain', 'happy', [700, 455]]])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [1250, 600]], [C('b11.bast'), 'think', 'think', [930, 520]], [C('b11.name'), 'thumb', 'happy', [945, 380]], [LE('b11') + 6, 'idle', 'neutral', [700, 455]]])),
};

/* ================= 10 limits: what the gate cannot do ================= */
const limits: SceneDef = {
  id: 'limits', tint: ['#E4ECF6', '#CBD9EA'],
  Stage: ({f}) => {
    const ak = C('s06.ask'), no = C('b12.no'), ap = C('b12.ap'), bk = C('b12.bak'), pp = C('b12.ppl'), ru = C('b12.rule'), nd = C('b12.need');
    const H = LE('b12') + 6;
    const GY = 800;
    const wave = Math.sin(f * 0.4) * 10;
    const eyeX = f >= no ? 10 : 0;
    const slam = prog(f, ru, 8, (v) => v * v);
    const cap = (a: number, b: number, en: string, ru2: string) => <Cap x={820} y={290} en={en} ru={ru2} w={560} size={28} col={COL.red} sc={pop(f, a, 190, 12)} op={1 - prog(f, b, 6)} />;
    const door = prog(f, nd + 6, 14);
    const [px] = travel(f, [[1420, 0], [1300, 0, nd + 18], [1150, 0, nd + 50]], 24);
    return (
      <>
        <TermCard f={f} at={ak - 22} term="Firewalls are not enough" ru="firewall — не всё" small />
        <Cam f={f} k={[[H, {x: 0, s: 0.7}]]} ox={1560} oy={560} d={28}>
          <SVG><rect x={380} y={GY} width={1180} height={44} rx={16} fill="#C8D6E6" stroke={NAVY} strokeWidth={5} /></SVG>
          <Pic src={M('house')} x={820} y={GY} h={400} bottom op={0.55} />
          <SVG><rect x={690} y={480} width={260} height={300} rx={14} fill="#FFFDF0" opacity={0.85} stroke={NAVY} strokeWidth={4} strokeDasharray="14 8" /></SVG>
          {/* interior items, one per cue */}
          {f >= no && f < ap && <Pic src={L1('hacker')} x={820} y={690} h={150} rot={wave} sc={pop(f, no, 180, 12)} />}
          {f >= ap && f < bk && <><Pic src={L1('routerEvil')} x={820} y={680} h={130} sc={pop(f, ap, 180, 12)} />{[0, 1, 2].map((i) => <SVG key={i} op={1 - ((f * 0.05 + i * 0.33) % 1)}><path d={`M ${900 + i * 40} ${650 - i * 26} q 30 -26 0 -52`} fill="none" stroke={COL.blue} strokeWidth={6} strokeLinecap="round" /></SVG>)}</>}
          {f >= bk && f < pp && <><Pic src={P('l14_1')} x={770} y={700} h={160} sc={pop(f, bk, 180, 12)} /><Pic src={P('l10_2')} x={770} y={640} h={110} sc={pop(f, bk + 6, 180, 12)} /><Ic n="hdd" x={900} y={720} s={100} sc={pop(f, bk + 16, 180, 12)} /></>}
          {f >= pp && f < ru && <><Pic src={P('l02_7')} x={800} y={720} h={170} sc={pop(f, pp, 180, 12)} /><Pic src={P('l15_10')} x={830} y={580} h={90} sc={pop(f, pp + 8, 180, 12)} /></>}
          {/* the gate */}
          <Pic src={M('gate')} x={1300} y={GY} h={260} bottom sc={1 + 0.06 * (1 - slam) * (f >= ru ? 1 : 0)} style={{transformOrigin: '50% 100%', filter: f >= ak && f < ak + 30 ? `drop-shadow(0 0 ${14}px ${COL.yellow})` : undefined}} />
          <Burst f={f} at={ak + 4} x={1300} y={600} r={90} color={COL.yellow} n={8} />
          <Burst f={f} at={ru + 6} x={1300} y={GY - 20} r={140} color={DUST} n={12} />
          <SVG>{[1255, 1345].map((x) => <g key={x}><ellipse cx={x} cy={590} rx={16} ry={20} fill="#fff" stroke={NAVY} strokeWidth={3} /><circle cx={x + eyeX} cy={592} r={7} fill={NAVY} /></g>)}</SVG>
          <Box x={1300} y={360} w={470} h={100} bg={COL.red} sc={pop(f, ru + 4, 190, 12)} op={1 - prog(f, nd, 6)}><div style={tx(30, 900, '#fff')}>Deny all traffic by default</div><div style={tx(20, 600, '#fff')}>всё запрещено по умолчанию</div></Box>
          <SVG op={door}><rect x={1270} y={GY - 100} width={60} height={96} rx={8} fill="#1E2540" /></SVG>
          <Pic src={M('parcel')} x={px} y={GY - 40} h={66} op={f >= nd + 14 && f < nd + 70 ? 1 : 0} />
          <Note x={1300} y={360} en="Permit only needed services" ru="разрешай только нужное" bg="#DDF3D6" sc={pop(f, nd + 4, 190, 12)} op={1 - prog(f, H, 10)} />
          {/* captions */}
          {cap(no + 4, ap - 4, 'Intrusions from inside the network', 'атака изнутри')}
          {cap(ap + 4, bk - 4, 'Rogue access point', 'чужой вайфай внутри')}
          {cap(bk + 4, pp - 4, 'Not a backup / disaster recovery', 'не заменяет backup')}
          {cap(pp + 4, ru - 4, 'Not a substitute for informed admins and users', 'не заменяет знающих людей')}
        </Cam>
        <RowsAt f={f} x={650} w={520} top={262} col={COL.blue} title="Checklist" rows={[[H + 4, 'Firewalls at security boundaries, never the only defense', 'на границах, но не единственная защита'], [H + 14, 'Control physical access to the firewall', 'доступ к нему под замком'], [H + 24, 'Monitor firewall logs regularly', 'регулярно смотри логи'], [H + 34, 'Change management for config changes', 'изменения — по процедуре'], [H + 44, 'Mainly against technical attacks from outside', 'в основном от атак снаружи']]} />
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'idle', 'neutral', [1300, 600]], [C('b12.no'), 'think', 'worried', [820, 690]], [C('b12.ap'), 'explain', 'worried', [820, 680]], [C('b12.bak'), 'explain', 'worried', [800, 700]], [C('b12.ppl'), 'explain', 'neutral', [800, 720]], [C('b12.rule'), 'point', 'neutral', [1300, 400]], [C('b12.need'), 'point', 'happy', [1300, 700]]])),
  stu: (f) => S(act(f, [[0, 'hand', 'proud', [1300, 600]], [C('b12.no'), 'idle', 'surprised', [820, 690]], [C('b12.ap'), 'panic', 'worried', [820, 680]], [C('b12.rule'), 'idle', 'neutral', [1300, 400]], [C('b12.need'), 'thumb', 'happy', [1300, 700]]])),
};

/* ================= 11 recap ================= */
const RECAP: [string, string[], string, string][] = [
  ['b13.r1', [M('disguise'), P('l07_9')], 'Packet filter: cheap, fooled by spoofing', 'дёшево, но верит поддельным адресам'],
  ['b13.r2', [M('logbook'), L1('bomb')], "Stateful: remembers, can't see inside", 'помнит соединения, содержимое не видит'],
  ['b13.r3', [M('house'), M('gate')], 'DMZ: public in the yard, house locked', 'сайт в палисаднике, дом закрыт'],
  ['b13.r4', [P('l10_8'), L1('router')], 'ZPF: free in a zone, locked between zones', 'внутри зоны свободно, между зонами закрыто'],
  ['b13.r5', [P('l07_9'), M('tower'), P('l15_2')], 'Defense in layers', 'firewall разных типов — слоями'],
];
const recap: SceneDef = {
  id: 'recap', tint: ['#FFF3D1', '#FDE39C'],
  Stage: ({f}) => {
    const rc = C('b13.recap'), gt = C('s07.got'), by = C('b14.bye');
    const out = 1 - prog(f, by - 2, 10);
    const mvS = prog(f, gt + 6, 40);
    const hr = (n: number) => rnd(n);
    return (
      <>
        <TermCard f={f} at={rc} term="Main points" ru="итак, главное" />
        {RECAP.map(([c, pics, en, ru], i) => {
          const a = C(c);
          if (f < a) return null;
          const p = pop(f, a, 180, 13);
          return (
            <div key={c} style={{position: 'absolute', left: 400, top: 292 + i * 108, width: 870, height: 96, opacity: clamp01(p * 1.4) * out, transform: `translateX(${(1 - p) * -60}px)`, background: 'rgba(255,255,255,0.95)', border: `4px solid ${NAVY}`, borderRadius: 18, boxShadow: '0 6px 0 rgba(33,41,63,0.10)', display: 'flex', alignItems: 'center', gap: 14, padding: '0 16px', fontFamily: FONT}}>
              <div style={{position: 'relative', width: 170, height: 84, flex: 'none'}}>
                {pics.map((s, j) => <Pic key={s} src={s} x={pics.length === 1 ? 85 : pics.length === 2 ? 45 + j * 80 : 32 + j * 58} y={42} h={pics.length === 3 ? 62 : 70} />)}
              </div>
              <div style={{whiteSpace: 'nowrap'}}><div style={tx(27)}>{en}</div><div style={tx(21, 500, GREY)}>{ru}</div></div>
            </div>
          );
        })}
        {/* the hook's house again */}
        <div style={{opacity: out}}>
          <Pic src={M('house')} x={1425} y={520} h={200} bottom sc={pop(f, gt - 4, 170, 12)} />
          <Pic src={P('l14_1')} x={lerp(1425 + 32, 1330, mvS)} y={lerp(520 - 112, 505, mvS) - Math.sin(mvS * Math.PI) * 40} h={lerp(66, 56, mvS)} sc={pop(f, gt - 4, 170, 12)} />
          <SVG op={fadeIn(f, gt + 4, 8)}><path d="M 1300 524 q 125 24 250 0 v 8 h -250 z" fill="#A9DB8C" stroke={NAVY} strokeWidth={4} /></SVG>
          <Pic src={P('l10_8')} x={1425 + 32} y={520 - 112} h={40} sc={pop(f, gt + 40, 200, 12)} />
          <Box x={1420} y={690} w={280} h={196} bg="#fff" bw={4} sc={pop(f, gt + 30, 180, 12)}>
            <div style={tx(26, 800, COL.green)}>Trusted: inside</div><div style={tx(20, 500, GREY)}>доверенная — своя сеть</div>
            <div style={{...tx(26, 800, COL.red), marginTop: 6}}>Untrusted: internet</div><div style={tx(20, 500, GREY)}>недоверенная — интернет</div>
            <div style={{...tx(26, 800, '#B8860B'), marginTop: 6}}>DMZ: in between</div><div style={tx(20, 500, GREY)}>посередине</div>
          </Box>
        </div>
        {f >= by && Array.from({length: 46}).map((_, i) => {
          const t = f - by - (i % 12) * 2;
          if (t < 0) return null;
          const x = 400 + hr(i + 1) * 1150 + Math.sin(t * 0.1 + i) * 20, y = -20 + t * (5 + hr(i + 7) * 4);
          return y > 1000 ? null : <div key={i} style={{position: 'absolute', left: x, top: y, width: 14, height: 22, borderRadius: 3, background: [COL.blue, COL.coral, COL.teal, COL.yellow, COL.purple, COL.green][i % 6], transform: `rotate(${t * 9 + i * 40}deg)`}} />;
        })}
      </>
    );
  },
  bot: (f) => B(act(f, [[0, 'explain', 'happy', [830, 500]], [C('b13.r1'), 'point', 'neutral', [830, 346]], [C('b13.r3'), 'explain', 'neutral', [830, 558]], [C('b13.r5'), 'point', 'happy', [830, 770]], [C('s07.got'), 'think', 'happy', [1420, 560]], [C('b14.bye'), 'wave', 'happy', [960, 500]], [C('b14.bye', 40), 'cheer', 'happy']])),
  stu: (f) => S(act(f, [[0, 'idle', 'neutral', [830, 500]], [C('b13.r2'), 'think', 'think', [830, 452]], [C('b13.r4'), 'idle', 'happy', [830, 664]], [C('s07.got'), 'thumb', 'proud', [1420, 560]], [C('b14.bye'), 'hand', 'happy', [960, 500]]])),
};

export const LEC: LectureDef = {
  id: 'lm15', num: 15, title: 'Firewall Technologies', titleRu: 'Технологии firewall', tl, dir: 'lm15', man: {},
  scenes: [hook, fw, types, pf, sf, inout, dmz, zpf, layers, limits, recap],
};
