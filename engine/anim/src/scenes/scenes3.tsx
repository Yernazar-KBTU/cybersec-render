import React from 'react';
import {C, COL, FLOOR, LE, LS, NAVY, at, clamp01, lerp, osc, pop, prog, rnd, soft} from '../lib/anim';
import {Arrow, BigText, Bubble, Burst, Check, Hearts, Label, Obj, StampX, TermCard, FONT} from '../lib/ui';
import {B, BOT_EYE, S, STU_EYE, SceneDef, during} from './common';

/* =================================================================== WATERFALL */
const PH = [
  ['Requirements analysis', 'and definition'],
  ['System and', 'software design'],
  ['Implementation', 'and unit testing'],
  ['Integration and', 'system testing'],
  ['Operation and', 'maintenance'],
];
const LX = (i: number) => 575 + i * 212;
const LT = (i: number) => 340 + i * 118; // walkable top of ledge
const LW = 336;
const LH = (LW * 368) / 902;
function Stream({f, x, y1, y2}: {f: number; x: number; y1: number; y2: number}) {
  const h = y2 - y1;
  return (
    <svg style={{position: 'absolute', left: x - 26, top: y1, overflow: 'visible'}} width={52} height={h}>
      <rect x={4} y={0} width={44} height={h} rx={10} fill="#7CC8FF" stroke={NAVY} strokeWidth={4} />
      {[14, 26, 38].map((sx, k) => (
        <line key={k} x1={sx} y1={4} x2={sx} y2={h - 4} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeDasharray={`${16 + k * 4} ${20 + k * 3}`} strokeDashoffset={-(f * (9 + k)) % 200} opacity={0.9} />
      ))}
      {[0, 1, 2].map((k) => (
        <circle key={'c' + k} cx={10 + k * 16} cy={h - 2} r={9 + 3 * Math.sin(f / 3 + k * 2)} fill="#FFFFFF" stroke={NAVY} strokeWidth={3} />
      ))}
    </svg>
  );
}
export const waterfall: SceneDef = {
  id: 'waterfall',
  tint: ['#EAF6FF', '#D3E9FA'],
  Stage: ({f}) => {
    const models = C('b10.models');
    const wf = C('b10.wf');
    const pc = [C('b10.p1'), C('b10.p2'), C('b10.p3'), C('b10.p4'), C('b10.p5')];
    const down = C('b10.down');
    const up = C('b11.up');
    const prob = C('b11.prob');
    // boat position
    let bx = LX(0) - 40;
    let by = LT(0);
    let brot = 0;
    for (let k = 1; k < 5; k++) {
      const a = pc[k] - 4;
      if (f >= a) {
        const t = clamp01((f - a) / 14);
        const x0 = LX(k - 1) - 40;
        const x1 = LX(k) - 40;
        bx = lerp(x0, x1, t);
        by = lerp(LT(k - 1), LT(k), t * t) - Math.sin(t * Math.PI) * 30;
        brot = Math.sin(t * Math.PI) * 28;
      }
    }
    // tries to go back up, falls back
    if (f >= up && f < up + 26) {
      const t = (f - up) / 26;
      by -= Math.sin(t * Math.PI) * 110;
      bx -= Math.sin(t * Math.PI) * 50;
      brot = -Math.sin(t * Math.PI) * 25;
    }
    const boatShown = f >= pc[0];
    const pulse = (i: number) => (f >= down && f < down + 30 ? Math.max(0, Math.sin(((f - down - i * 4) / 12) * Math.PI)) * 0.1 : 0);
    return (
      <>
        <TermCard f={f} at={models} out={wf} term="Software process models" def="high-level, abstract descriptions of software processes" ru="модели процесса — упрощённые описания процесса" small />
        <TermCard f={f} at={wf} out={prob} term="1. Waterfall model" ru="модель «водопад»: этапы строго друг за другом" small />
        <TermCard f={f} at={prob} term="Problem: inflexible stages" def="hard to respond to changing requirements; errors found late" ru="жёсткие этапы: трудно менять требования, ошибки находят поздно" hl={[['hard to respond to changing requirements', C('b11.hard')], ['errors found late', C('b11.late'), '#FFC1BD']]} termColor={COL.red} small />
        {/* ledges */}
        {[0, 1, 2, 3, 4].map((i) => {
          const a = wf + i * 3;
          if (f < a) return null;
          const p = pop(f, a, 180, 13);
          const lit = f >= pc[i];
          return (
            <div key={'l' + i} style={{position: 'absolute', left: LX(i) - LW / 2, top: LT(i) - 16 + (1 - p) * 80, width: LW, height: LH, opacity: clamp01(p * 2), transform: `scale(${1 + pulse(i)})`}}>
              <Obj name="cliff" x={LW / 2} y={LH / 2} w={LW} />
              {lit && (
                <div style={{position: 'absolute', left: 0, top: 44, width: LW, textAlign: 'center', fontFamily: FONT, color: '#FFFFFF', fontWeight: 800, fontSize: 21, lineHeight: 1.15, textShadow: `0 2px 0 ${NAVY}, 0 -2px 0 ${NAVY}, 2px 0 0 ${NAVY}, -2px 0 0 ${NAVY}, 2px 2px 0 ${NAVY}, -2px -2px 0 ${NAVY}, 2px -2px 0 ${NAVY}, -2px 2px 0 ${NAVY}`, transform: `scale(${pop(f, pc[i])})`}}>
                  <span style={{display: 'inline-block', background: COL.yellow, color: NAVY, borderRadius: 14, width: 28, height: 28, lineHeight: '28px', fontSize: 20, textShadow: 'none', border: `3px solid ${NAVY}`, marginRight: 6, verticalAlign: 'middle'}}>{i + 1}</span>
                  {PH[i][0]}
                  <br />
                  {PH[i][1]}
                </div>
              )}
            </div>
          );
        })}
        {/* streams fall from the right edge of each ledge */}
        {[0, 1, 2, 3, 4].map((i) => {
          const a = wf + 8 + i * 4;
          if (f < a) return null;
          const y2 = i < 4 ? LT(i + 1) + 12 : FLOOR - 16;
          const p = prog(f, a, 10);
          return <Stream key={'s' + i} f={f} x={LX(i) + LW / 2 + 4} y1={LT(i) + 4} y2={lerp(LT(i) + 20, y2, p)} />;
        })}
        {f >= wf + 24 && <div style={{position: 'absolute', left: LX(4) + LW / 2 + 4 - 110, top: FLOOR - 42, width: 220, height: 50, borderRadius: '50%', background: '#7CC8FF', border: `4px solid ${NAVY}`, opacity: prog(f, wf + 24, 10)}} />}
        {boatShown && <Obj name="paper_boat" x={bx} y={by + 8} h={70} bottom rot={brot + osc(f, 1.1, 3)} sc={pop(f, pc[0])} />}
        {[1, 2, 3, 4].map((k) => <Burst key={k} f={f} at={pc[k] + 10} x={LX(k) - 40} y={LT(k) - 10} r={60} color="#FFFFFF" n={7} />)}
        {/* going back up is impossible */}
        {f >= up - 4 && (
          <>
            <Arrow f={f} at={up - 4} d={14} x1={LX(4) - 110} y1={LT(4) - 40} x2={LX(0) + 30} y2={LT(0) - 70} bend={0.18} color={COL.coral} width={10} head={24} />
            <StampX f={f} at={up + 12} x={LX(2) - 120} y={LT(2) - 140} size={140} />
          </>
        )}
        {f >= C('b11.late') && (
          <>
            <Obj name="bug" x={LX(4) + 70} y={LT(4) - 4} h={95} bottom sc={pop(f, C('b11.late'))} rot={osc(f, 0.4, 8)} />
            <BigText f={f} at={C('b11.late', 6)} x={LX(4) + 130} y={LT(4) - 110} text="!" size={80} color={COL.red} />
          </>
        )}
        <Bubble f={f} at={C('s05.ask')} out={LE('s05') + 10} x={1690} y={450} text="?!" size={56} />
      </>
    );
  },
  bot: (f) =>
    B({
      x: 175,
      pose: at(f, [[0, 'explain'], [C('b10.wf'), 'point'], [C('b10.down'), 'explain'], [C('b11.prob'), 'stop'], [C('b11.hard'), 'shrug']]),
      emo: at(f, [[0, 'neutral'], [C('b11.prob'), 'worried']]),
      gaze: during(f, 's05') ? STU_EYE(1765) : [800, 560],
    }),
  stu: (f) =>
    S({
      x: 1765,
      pose: at(f, [[0, 'think'], [C('b10.wf'), 'idle'], [C('s05.ask', -6), 'hand'], [C('b11.up'), 'shrug'], [C('b11.late', 6), 'think']]),
      emo: at(f, [[0, 'think'], [C('b10.wf'), 'neutral'], [C('s05.ask', -6), 'worried'], [C('b11.up'), 'worried'], [C('b11.late', 6), 'think']]),
      gaze: during(f, 'b10') ? [900, 560] : BOT_EYE(175),
    }),
};

/* =================================================================== INCREMENTAL */
const HOUSES = [
  {name: 'house_v1', x: 630, h: 190, v: 'v1'},
  {name: 'house_v2', x: 965, h: 285, v: 'v2'},
  {name: 'house_v3', x: 1330, h: 400, v: 'v3'},
];
function MiniCycle({f, a, x, y, r}: {f: number; a: number; x: number; y: number; r: number}) {
  const life = 44;
  if (f < a || f > a + life) return null;
  const t = (f - a) / life;
  const sc = Math.min(1, t * 6) * (t > 0.8 ? (1 - t) / 0.2 : 1);
  const icons = ['clipboard', 'laptop', 'magnifier'];
  return (
    <>
      <svg style={{position: 'absolute', left: x - r - 10, top: y - r - 10, overflow: 'visible', opacity: sc}} width={2 * r + 20} height={2 * r + 20}>
        <circle cx={r + 10} cy={r + 10} r={r} fill="none" stroke={COL.teal} strokeWidth={7} strokeDasharray="22 16" strokeDashoffset={-f * 4} />
      </svg>
      {icons.map((ic, k) => {
        const ang = (f - a) * 0.11 + (k * Math.PI * 2) / 3;
        return <Obj key={k} name={ic} x={x + Math.cos(ang) * r} y={y + Math.sin(ang) * r} h={62} sc={sc} />;
      })}
    </>
  );
}
export const incremental: SceneDef = {
  id: 'incremental',
  tint: ['#F0FAEC', '#DCF0D3'],
  Stage: ({f}) => {
    const inc = C('b12.inc');
    const times = [C('b12.v1'), C('b12.mix', 6), C('b12.v3')];
    return (
      <>
        <TermCard f={f} at={inc} term="Incremental development" def="specification, development and validation interleaved; system built as a series of versions" ru="действия чередуются, система делается версиями" hl={[['series of versions', times[0] + 6], ['interleaved', C('b12.mix')]]} />
        {HOUSES.map((hs, i) => {
          const a = times[i];
          return (
            <React.Fragment key={i}>
              <MiniCycle f={f} a={a - 8} x={hs.x} y={905 - hs.h / 2} r={hs.h * 0.5 + 70} />
              {f >= a + 8 && (
                <>
                  <Obj name={hs.name} x={hs.x} y={905} h={hs.h} bottom sc={pop(f, a + 8, 170, 11)} />
                  <BigText f={f} at={a + 14} x={hs.x} y={945} text={hs.v} size={50} color={COL.green} />
                </>
              )}
              {i > 0 && <Arrow f={f} at={a + 4} d={10} x1={HOUSES[i - 1].x + 70} y1={905 - HOUSES[i - 1].h - 40} x2={hs.x - 60} y2={905 - hs.h - 30} bend={-0.18} color={COL.green} width={8} head={18} />}
            </React.Fragment>
          );
        })}
      </>
    );
  },
  bot: (f) => B({x: 185, pose: at(f, [[0, 'explain'], [C('b12.v1'), 'point'], [C('b12.v3', 10), 'present']]), emo: at(f, [[0, 'neutral'], [C('b12.v3', 10), 'happy']]), gaze: [960, 640]}),
  stu: (f) => S({x: 1755, pose: at(f, [[0, 'idle'], [C('b12.mix'), 'think'], [C('b12.v3', 14), 'thumb']]), emo: at(f, [[0, 'neutral'], [C('b12.mix'), 'think'], [C('b12.v3', 14), 'happy']]), gaze: [1000, 640]}),
};

/* =================================================================== INTEGRATION & CONFIGURATION */
function piecePath(s: number, t: number, r: number, b: number, l: number) {
  // t,r,b,l: 1 knob out, -1 hole, 0 flat
  const k = s * 0.17;
  const edge = (x0: number, y0: number, dx: number, dy: number, d: number) => {
    const nx = dy;
    const ny = -dx; // outward normal for clockwise path
    const p = (a: number, o: number) => `${x0 + dx * s * a + nx * o * d} ${y0 + dy * s * a + ny * o * d}`;
    if (d === 0) return `L ${x0 + dx * s} ${y0 + dy * s}`;
    return `L ${p(0.36, 0)} C ${p(0.36, k * 0.9)} ${p(0.28, k * 1.6)} ${p(0.5, k * 1.6)} C ${p(0.72, k * 1.6)} ${p(0.64, k * 0.9)} ${p(0.64, 0)} L ${p(1, 0)}`;
  };
  return `M 0 0 ${edge(0, 0, 1, 0, t)} ${edge(s, 0, 0, 1, r)} ${edge(s, s, -1, 0, b)} ${edge(0, s, 0, -1, l)} Z`;
}
const PIECES = [
  {gx: 0, gy: 0, tabs: [0, 1, 1, 0], col: COL.blue, icon: 'database', from: [-500, -300]},
  {gx: 1, gy: 0, tabs: [0, 0, 1, -1], col: COL.yellow, icon: 'cloud', from: [600, -350]},
  {gx: 0, gy: 1, tabs: [-1, 1, 0, 0], col: COL.teal, icon: 'gear', from: [-600, 400]},
  {gx: 1, gy: 1, tabs: [-1, 0, 0, -1], col: COL.coral, icon: 'product_box', from: [550, 420]},
];
export const integration: SceneDef = {
  id: 'integration',
  tint: ['#FFF9E8', '#F7EBCB'],
  Stage: ({f}) => {
    const ic = C('b13.ic');
    const parts = C('b13.parts');
    const conf = C('b13.conf');
    const erp = C('b13.erp');
    const s = 170;
    const cx = 860;
    const cy = 640;
    const done = parts + 3 * 6 + 14;
    const glow = f >= conf ? 0.5 + 0.5 * Math.sin((f - conf) / 4) : 0;
    return (
      <>
        <TermCard f={f} at={ic} term="Integration and configuration" def="system assembled from reusable components (e.g. SAP, Oracle)" ru="систему собирают из готовых компонентов и настраивают" hl={[['reusable components', parts + 4], ['(e.g. SAP, Oracle)', erp]]} />
        {f >= conf && <div style={{position: 'absolute', left: cx - s - 30, top: cy - s - 30, width: 2 * s + 60, height: 2 * s + 60, borderRadius: 40, boxShadow: `0 0 ${30 + 30 * glow}px ${10 + 10 * glow}px rgba(255,201,64,0.55)`}} />}
        {PIECES.map((p, i) => {
          const a = parts + i * 6;
          if (f < a) return null;
          const t = soft(f, a, 120);
          const x = cx - s + p.gx * s + p.from[0] * (1 - t);
          const y = cy - s + p.gy * s + p.from[1] * (1 - t);
          const rot = (1 - t) * (i % 2 ? 40 : -40);
          return (
            <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, transform: `rotate(${rot}deg)`}}>
              <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={s} height={s}>
                <path d={piecePath(s, p.tabs[0], p.tabs[1], p.tabs[2], p.tabs[3])} fill={p.col} stroke={NAVY} strokeWidth={6} strokeLinejoin="round" />
              </svg>
              <Obj name={p.icon} x={s / 2} y={s / 2} h={78} />
            </div>
          );
        })}
        {[0, 1, 2, 3].map((i) => <Burst key={i} f={f} at={parts + i * 6 + 12} x={cx - s / 2 + (i % 2) * s} y={cy - s / 2 + Math.floor(i / 2) * s} r={70} color={COL.yellow} n={6} />)}
        {f >= conf && (
          <>
            <Obj name="control_panel" x={1330} y={650} h={230} sc={pop(f, conf)} />
            <Obj name="gear" x={1330} y={470} h={110} sc={pop(f, conf + 6)} rot={(f - conf) * 4} />
            <Arrow f={f} at={conf + 8} d={12} x1={1200} y1={650} x2={cx + s + 40} y2={cy} color={COL.yellow} width={9} head={20} />
          </>
        )}
        {f >= done && <Check f={f} at={done} x={cx + s + 10} y={cy - s - 10} size={70} />}
        <Label f={f} at={erp} x={cx - 90} y={cy + s + 50} en="SAP" size={34} color={COL.blue} />
        <Label f={f} at={erp + 8} x={cx + 90} y={cy + s + 50} en="Oracle" size={34} color={COL.coral} />
      </>
    );
  },
  bot: (f) => B({x: 185, pose: at(f, [[0, 'explain'], [C('b13.parts'), 'present'], [C('b13.conf'), 'point']]), emo: 'neutral', gaze: [900, 620]}),
  stu: (f) => S({x: 1755, pose: at(f, [[0, 'idle'], [C('b13.erp', 4), 'thumb']]), emo: at(f, [[0, 'neutral'], [C('b13.conf'), 'think'], [C('b13.erp', 4), 'happy']]), gaze: [900, 620]}),
};

/* =================================================================== COPING WITH CHANGE */
export const change: SceneDef = {
  id: 'change',
  tint: ['#FFF2EE', '#F8DFD7'],
  Stage: ({f}) => {
    const chg = C('b14.chg');
    const proto = C('b14.proto');
    const fb = C('b14.fb');
    const deliv = C('b14.deliv');
    const use = C('b14.use');
    const px = 640;
    const py = 640;
    const truckX = lerp(980, 1760, prog(f, deliv, 50, (x) => x));
    const boxes = [1090, 1240, 1390];
    return (
      <>
        <TermCard f={f} at={chg} term="Coping with change" def="prototyping · incremental delivery" ru="как справляться с изменениями: прототипы и поставка частями" hl={[['prototyping', proto], ['incremental delivery', deliv]]} />
        <svg style={{position: 'absolute', left: 0, top: 0}} width={1920} height={1080}>
          <line x1={950} y1={330} x2={950} y2={330 + 600 * prog(f, proto, 18)} stroke="#E3B9AE" strokeWidth={6} strokeDasharray="18 16" strokeLinecap="round" />
        </svg>
        {/* prototyping */}
        {f >= proto && (
          <>
            <Label f={f} at={proto} x={px} y={330} en="Prototyping" ru="прототип" size={34} color={COL.coral} />
            <Obj name="proto_phone" x={px} y={py + 30} h={260} sc={pop(f, proto + 4)} rot={f >= fb + 30 && f < fb + 50 ? osc(f, 0.25, 6) : 0} />
          </>
        )}
        {f >= fb && (
          <>
            <Arrow f={f} at={fb} d={10} x1={px + 120} y1={py - 120} x2={px + 140} y2={py + 150} bend={-0.35} color={COL.coral} width={8} head={18} />
            <Arrow f={f} at={fb + 8} d={10} x1={px + 90} y1={py + 200} x2={px - 120} y2={py + 150} bend={-0.35} color={COL.coral} width={8} head={18} />
            <Arrow f={f} at={fb + 16} d={10} x1={px - 150} y1={py + 110} x2={px - 110} y2={py - 130} bend={-0.35} color={COL.coral} width={8} head={18} />
            <Label f={f} at={fb + 2} x={px + 250} y={py - 30} en="feedback" ru="отзыв" size={23} />
            <Label f={f} at={fb + 10} x={px + 10} y={py + 205} en="refine" ru="доработка" size={23} />
            <Label f={f} at={fb + 18} x={px - 255} y={py - 40} en="test" ru="проба" size={23} />
            <Obj name="sticky_check" x={lerp(1650, px + 110, soft(f, fb + 4, 90))} y={lerp(560, py - 70, soft(f, fb + 4, 90))} h={80} rot={lerp(30, -8, soft(f, fb + 4, 90))} />
          </>
        )}
        {/* incremental delivery */}
        {f >= deliv && (
          <>
            <Label f={f} at={deliv} x={1240} y={330} en="Incremental delivery" ru="поставка частями" size={34} color={COL.blue} />
            {boxes.map((bxp, i) => {
              const dropAt = deliv + 10 + i * 12;
              if (f < dropAt) return null;
              const t = clamp01((f - dropAt) / 8);
              const open = i === 0 && f >= use;
              return (
                <React.Fragment key={i}>
                  <Obj name="delivery_box" x={bxp} y={lerp(800, 900, t * t)} h={118} bottom sc={open ? 1 + 0.08 * Math.sin(Math.min(1, (f - use) / 10) * Math.PI) : 1} />
                  <BigText f={f} at={dropAt + 4} x={bxp - 4} y={lerp(800, 900, t * t) - 46} text={String(i + 1)} size={52} color={COL.cream} />
                </React.Fragment>
              );
            })}
            {f < deliv + 52 && <Obj name="truck" x={truckX} y={905} h={150} bottom rot={osc(f, 0.2, 1)} />}
          </>
        )}
        {f >= use && (
          <>
            <Obj name="phone_heart" x={1090} y={lerp(780, 650, soft(f, use + 4, 110))} h={120} sc={pop(f, use + 4)} />
            <Hearts f={f} at={use + 12} x={1090} y={590} />
            <Label f={f} at={use + 10} x={1090} y={935} en="in use" ru="уже работает" size={22} color={COL.green} />
          </>
        )}
      </>
    );
  },
  bot: (f) => B({x: 185, pose: at(f, [[0, 'shrug'], [C('b14.proto'), 'point'], [C('b14.deliv'), 'explain'], [C('b14.use'), 'present']]), emo: at(f, [[0, 'neutral'], [C('b14.use'), 'happy']]), gaze: f < C('b14.deliv') ? [640, 620] : [1240, 700]}),
  stu: (f) =>
    S({
      x: 1760,
      pose: at(f, [[0, 'idle'], [C('b14.fb', -4), 'point'], [C('b14.deliv'), 'idle'], [C('b14.use', 6), 'thumb']]),
      flip: f >= C('b14.fb', -4) && f < C('b14.deliv'),
      emo: at(f, [[0, 'neutral'], [C('b14.fb', -4), 'happy'], [C('b14.deliv'), 'neutral'], [C('b14.use', 6), 'happy']]),
      gaze: f < C('b14.deliv') ? [640, 620] : [1240, 760],
    }),
};

/* =================================================================== PROCESS IMPROVEMENT */
function Meter({f, at: a, y, icon, en, ru, from, to, col, dir}: {f: number; at: number; y: number; icon: string; en: string; ru: string; from: number; to: number; col: string; dir: '↑' | '↓'}) {
  if (f < a - 30) return null;
  const p = soft(f, a, 90);
  const w = lerp(from, to, p);
  return (
    <>
      <Obj name={icon} x={1135} y={y} h={78} sc={pop(f, a - 30)} />
      <div style={{position: 'absolute', left: 1200, top: y - 22, width: 300, height: 44, borderRadius: 22, background: '#E8EDF6', border: `4px solid ${NAVY}`, boxSizing: 'border-box', overflow: 'hidden', opacity: clamp01((f - a + 30) / 6)}}>
        <div style={{width: w, height: '100%', background: col, borderRight: `4px solid ${NAVY}`}} />
      </div>
      <div style={{position: 'absolute', left: 1515, top: y - 30, fontFamily: FONT, fontWeight: 900, fontSize: 46, color: col, WebkitTextStroke: `3px ${NAVY}`, paintOrder: 'stroke fill', opacity: f >= a ? 1 : 0, transform: `scale(${pop(f, a)})`}}>{dir}</div>
      <div style={{position: 'absolute', left: 1200, top: y + 26, fontFamily: FONT, fontSize: 22, fontWeight: 700, color: NAVY, opacity: clamp01((f - a + 30) / 6)}}>
        {en} <span style={{fontWeight: 500, color: '#66728C'}}>· {ru}</span>
      </div>
    </>
  );
}
export const improve: SceneDef = {
  id: 'improve',
  tint: ['#EFFAF0', '#D7EFD9'],
  Stage: ({f}) => {
    const pi = C('b15.pi');
    const und = C('b15.und');
    const q = C('b15.q');
    const c = C('b15.c');
    const t = C('b15.t');
    const speed = f < und ? 1 : 1 + 2.5 * prog(f, und + 24, 20);
    const sweep = prog(f, und, 22);
    return (
      <>
        <TermCard f={f} at={pi} term="Process improvement" def="understanding existing processes and changing these processes to increase product quality and/or reduce costs and development time" ru="понять процесс и изменить его: выше качество, ниже стоимость и сроки" hl={[['understanding existing processes', und], ['changing these processes', und + 22], ['increase product quality', q], ['reduce costs', c], ['development time', t]]} small />
        {f >= pi && (
          <>
            <Obj name="machine" x={720} y={905} h={330} bottom sc={pop(f, pi + 4)} rot={osc(f, 0.3, 0.8 * speed)} />
            <Obj name="gear" x={870} y={530} h={100} sc={pop(f, pi + 10)} rot={(f * 3 * speed) % 360} />
            <Obj name="gear" x={950} y={600} h={70} sc={pop(f, pi + 14)} rot={(-f * 4.3 * speed) % 360} />
          </>
        )}
        {f >= und && f < und + 26 && <Obj name="magnifier" x={lerp(560, 880, sweep)} y={700 - Math.sin(sweep * Math.PI) * 60} h={170} sc={pop(f, und)} op={1 - prog(f, und + 18, 8)} />}
        {f >= und + 22 && f < und + 60 && <Obj name="wrench" x={880} y={760} h={150} rot={-30 + osc(f, 0.3, 25)} sc={pop(f, und + 22)} op={1 - prog(f, und + 52, 8)} />}
        <Meter f={f} at={q} y={480} icon="star" en="quality" ru="качество" from={90} to={280} col={COL.green} dir="↑" />
        <Meter f={f} at={c} y={620} icon="coins" en="costs" ru="стоимость" from={260} to={95} col={COL.coral} dir="↓" />
        <Meter f={f} at={t} y={760} icon="stopwatch" en="development time" ru="сроки" from={260} to={95} col={COL.blue} dir="↓" />
      </>
    );
  },
  bot: (f) => B({x: 185, pose: at(f, [[0, 'explain'], [C('b15.und'), 'point'], [C('b15.q'), 'present']]), emo: at(f, [[0, 'neutral'], [C('b15.q'), 'happy']]), gaze: [800, 640]}),
  stu: (f) => S({x: 1760, pose: at(f, [[0, 'idle'], [C('b15.c'), 'thumb']]), emo: at(f, [[0, 'think'], [C('b15.c'), 'happy']]), gaze: [1300, 620]}),
};

/* =================================================================== RECAP */
const CARDS = [
  {cue: 'b16.r1', en: 'Software engineering = all aspects:', en2: 'specification → maintenance', ru: 'всё: от спецификации до сопровождения', icons: [['car', 70]]},
  {cue: 'b16.r2', en: 'Maintenance costs more', en2: 'than development', ru: 'сопровождение дороже разработки', icons: [['money_bag', 100]]},
  {cue: 'b16.r3', en: 'Good software = MADE', en2: 'Maintainability · Acceptability · Dependability & security · Efficiency', ru: 'атрибуты хорошего ПО', icons: []},
  {cue: 'b16.r4', en: '4 activities:', en2: 'specification · development · validation · evolution', ru: 'четыре основных действия', icons: [['clipboard', 50], ['laptop', 42], ['magnifier', 52], ['sprout', 50]]},
  {cue: 'b16.r5', en: 'Waterfall:', en2: 'strict stages, no going back', ru: 'водопад: строго по шагам', icons: [['cliff', 50], ['paper_boat', 46]]},
];
const MADE_COLS = [COL.teal, COL.yellow, COL.blue, COL.green];
export const recap: SceneDef = {
  id: 'recap',
  tint: ['#EEF3FF', '#DCE6FA'],
  Stage: ({f}) => {
    const r = C('b16.recap');
    const endOut = LS('b17') + 2;
    return (
      <>
        <TermCard f={f} at={r} out={endOut} term="Remember" ru="запомни главное" small />
        {CARDS.map((c, i) => {
          const a = C(c.cue);
          if (f < a) return null;
          const x = 410 + i * 275;
          const p = pop(f, a, 170, 13);
          const out = 1 - prog(f, endOut, 10);
          return (
            <div key={i} style={{position: 'absolute', left: x - 128, top: 300, width: 256, height: 470, transform: `translateY(${(1 - p) * 90}px) scale(${0.85 + 0.15 * p})`, opacity: clamp01(p * 2) * out}}>
              <div style={{width: '100%', height: '100%', background: '#FFFFFF', border: `5px solid ${NAVY}`, borderRadius: 26, boxShadow: '0 10px 0 rgba(33,41,63,0.12)', boxSizing: 'border-box', position: 'relative', fontFamily: FONT, textAlign: 'center'}}>
                <div style={{position: 'absolute', left: -18, top: -18, width: 50, height: 50, borderRadius: 25, background: COL.yellow, border: `4px solid ${NAVY}`, fontWeight: 900, fontSize: 28, lineHeight: '43px', color: NAVY}}>{i + 1}</div>
                <div style={{position: 'absolute', left: 0, right: 0, top: 30, height: 120}}>
                  {i === 2 ? (
                    <div style={{fontWeight: 900, fontSize: 74, letterSpacing: 2, lineHeight: '120px'}}>
                      {'MADE'.split('').map((L, k) => (
                        <span key={k} style={{color: MADE_COLS[k], WebkitTextStroke: `4px ${NAVY}`, paintOrder: 'stroke fill'}}>{L}</span>
                      ))}
                    </div>
                  ) : (
                    c.icons.map(([nm, h], k) => <Obj key={k} name={nm as string} x={128 + (k - (c.icons.length - 1) / 2) * (c.icons.length > 2 ? 52 : 80)} y={60} h={(h as number) * (c.icons.length > 2 ? 1 : 1.2)} />)
                  )}
                </div>
                <div style={{position: 'absolute', left: 14, right: 14, top: 168}}>
                  <div style={{fontSize: 25, fontWeight: 800, color: NAVY, lineHeight: 1.18}}>{c.en}</div>
                  <div style={{fontSize: i === 2 || i === 3 ? 21 : 23, fontWeight: 600, color: NAVY, lineHeight: 1.25, marginTop: 6}}>{c.en2}</div>
                  <div style={{fontSize: 19, fontWeight: 500, color: '#66728C', lineHeight: 1.2, marginTop: 10}}>{c.ru}</div>
                </div>
              </div>
            </div>
          );
        })}
        {[0, 1, 2, 3, 4, 5].map((k) => <Burst key={k} f={f} at={C('s06.got', 4 + k * 3)} x={1500 + (rnd(k) - 0.5) * 500} y={300 + rnd(k + 9) * 300} r={70} color={[COL.yellow, COL.teal, COL.coral][k % 3]} n={8} />)}
      </>
    );
  },
  bot: (f) =>
    B({
      x: 150,
      pose: at(f, [[0, 'explain'], [C('b16.r1'), 'point'], [C('b16.r5', 30), 'present'], [C('b17.bye', -4), 'wave']]),
      emo: at(f, [[0, 'neutral'], [C('b16.r5', 30), 'happy']]),
      gaze: during(f, 's06') ? STU_EYE(1790) : [960, 560],
    }),
  stu: (f) =>
    S({
      x: 1790,
      pose: at(f, [[0, 'think'], [C('b16.r2'), 'idle'], [C('s06.got', -6), 'cheer'], [LE('s06') + 30, 'thumb']]),
      emo: at(f, [[0, 'think'], [C('b16.r2'), 'neutral'], [C('s06.got', -6), 'happy']]),
      gaze: during(f, 'b16') ? [960, 560] : BOT_EYE(150),
      jump: f >= C('s06.got', -6) && f < C('s06.got', 10) ? -60 * Math.sin(((f - C('s06.got', -6)) / 16) * Math.PI) : 0,
    }),
};
