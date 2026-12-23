import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, COL, FLOOR, LE, LS, NAVY, at, clamp01, countUp, lerp, osc, pop, prog, rnd, soft} from '../lib/anim';
import {Arrow, BigText, Bubble, Burst, Check, HL, Hearts, Label, Obj, StampX, TermCard, FONT} from '../lib/ui';
import {B, BOT_EYE, S, STU_EYE, SceneDef, during} from './common';

/* =================================================================== HOOK */
function NightBg({op}: {op: number}) {
  return (
    <AbsoluteFill style={{opacity: op}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 330, height: 1080, overflow: 'hidden'}}>
        <Img src={staticFile('l1/bg_night.png')} style={{position: 'absolute', left: 0, top: 0, width: 1620, height: 1080}} />
      </div>
      <Img src={staticFile('l1/bg_night.png')} style={{position: 'absolute', left: 300, top: 0, width: 1620, height: 1080}} />
    </AbsoluteFill>
  );
}
const HOOK_Y = 1005;
export const hook: SceneDef = {
  id: 'hook',
  tint: ['#F1F5FF', '#DCE6FA'],
  Stage: ({f}) => {
    const lights = C('b01.pop', -2);
    const night = 1 - prog(f, lights, 9);
    const stackAt = C('s01.stack');
    const grow = soft(f, stackAt, 70);
    const idea = C('b01.idea');
    const leave = prog(f, idea + 4, 22);
    const stackH = 260 + 320 * grow;
    const sx = 860 + leave * 1000;
    const sy = HOOK_Y - leave * 520;
    const n = countUp(f, stackAt, 26, 127);
    const timer = C('b01.timer');
    const tout = LE('b01') + 4;
    return (
      <>
        {night > 0 && <NightBg op={night} />}
        <Obj name="mug" x={1035} y={HOOK_Y} h={100} bottom op={1 - leave} />
        <Obj name="paper_stack" x={sx} y={sy} h={stackH} bottom rot={osc(f, 1.2, 1.8) * grow + leave * 60} op={1 - leave} sc={1 - leave * 0.4} />
        {f >= stackAt && f < idea + 10 && (
          <>
            <BigText f={f} at={stackAt} x={sx - 10} y={sy - stackH - 120} text={String(n)} size={140} out={idea} />
            <Label f={f} at={stackAt + 8} x={sx - 10} y={sy - stackH - 52} en="slides" ru="слайдов" size={30} out={idea} />
          </>
        )}
        {f >= timer && (
          <>
            <Obj name="stopwatch" x={720} y={470} h={230} sc={pop(f, timer)} rot={osc(f, 0.45, 5) * (f < tout ? 1 : 0)} op={1 - prog(f, tout, 8)} />
            <BigText f={f} at={timer + 5} x={720} y={650} text="3:00" size={80} out={tout} />
          </>
        )}
        <Burst f={f} at={C('b01.pop')} x={480} y={HOOK_Y - 230} r={170} color={COL.yellow} n={12} />
      </>
    );
  },
  bot: (f) => {
    const a = C('b01.pop', -2);
    if (f < a) return B({x: 480, y: HOOK_Y, opacity: 0});
    const land = pop(f, a, 150, 11);
    return B({
      x: 480,
      y: HOOK_Y,
      jump: -620 * (1 - land),
      pose: at(f, [[a, 'stop'], [C('b01.timer'), 'explain'], [C('b01.idea'), 'present']]),
      emo: f >= C('b01.idea') ? 'happy' : 'neutral',
      gaze: STU_EYE(1180),
    });
  },
  stu: (f) => {
    const a = C('b01.pop');
    return S({
      x: 1180,
      y: HOOK_Y,
      pose: at(f, [[0, 'panic'], [a + 2, 'surprised'], [C('b01.idea', 12), 'thumb']]),
      emo: at(f, [[0, 'worried'], [a + 2, 'surprised'], [C('b01.idea', 12), 'happy']]),
      gaze: f < a ? [860, 560] : BOT_EYE(480),
      jump: f >= a + 2 && f < a + 14 ? -40 * Math.sin(((f - a - 2) / 12) * Math.PI) : 0,
    });
  },
};

/* =================================================================== DEFINITION */
const roadY = (x: number) => 800 + 32 * Math.sin(((x - 330) / 1270) * Math.PI * 2);
const STOPS = [
  {x: 455, name: 'blueprint', en: 'specification', ru: 'спецификация', h: 150},
  {x: 775, name: 'laptop', en: 'code', ru: 'код', h: 140},
  {x: 1095, name: 'magnifier', en: 'testing', ru: 'тестирование', h: 165},
  {x: 1435, name: 'wrench', en: 'maintenance', ru: 'сопровождение', h: 160},
];
function Road({f, glowAt}: {f: number; glowAt: number}) {
  const pts: string[] = [];
  for (let x = 300; x <= 1600; x += 10) pts.push(`${x} ${roadY(x)}`);
  const d = 'M ' + pts.join(' L ');
  const g = prog(f, glowAt, 40);
  return (
    <svg style={{position: 'absolute', left: 0, top: 0}} width={1920} height={1080}>
      <path d={d} stroke={NAVY} strokeWidth={92} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#A9B4CA" strokeWidth={78} fill="none" strokeLinecap="round" />
      {g > 0 && <path d={d} stroke="#FFE27A" strokeWidth={78} fill="none" strokeLinecap="round" opacity={0.75} strokeDasharray={1400} strokeDashoffset={1400 * (1 - g)} pathLength={1400} />}
      <path d={d} stroke="#FFFFFF" strokeWidth={7} fill="none" strokeDasharray="28 24" strokeDashoffset={-f * 1.5} />
    </svg>
  );
}
export const def: SceneDef = {
  id: 'def',
  tint: ['#EFF4FF', '#DCE7FB'],
  Stage: ({f}) => {
    const zoomAt = C('b02.zoom');
    const z = prog(f, zoomAt, 32);
    const s = lerp(2.25, 1, z);
    const fx = lerp(775, 960, z);
    const fy = lerp(roadY(775) - 120, 540, z);
    const specAt = C('b02.spec');
    const maintAt = C('b02.maint');
    const carP = prog(f, specAt, Math.max(12, maintAt - specAt + 8));
    const carX = lerp(STOPS[0].x, STOPS[3].x, carP);
    const slope = Math.atan2(roadY(carX + 5) - roadY(carX - 5), 10) * (180 / Math.PI);
    const appear = [zoomAt + 8, 0, zoomAt + 14, zoomAt + 20];
    const labelAt = [specAt, LS('s02') + 10, zoomAt + 22, maintAt];
    const hl: HL[] = [
      ['all aspects of software production', C('b02.all', 8)],
      ['early system specification', specAt],
      ['maintaining the system after it has gone into use', maintAt],
    ];
    return (
      <>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${960 - fx * s}px, ${540 - fy * s}px) scale(${s})`}}>
          <Road f={f} glowAt={C('b02.all')} />
          {STOPS.map((st, i) => {
            const p = i === 1 ? 1 : pop(f, appear[i]);
            const bump = i === 0 ? pop(f, specAt) : i === 3 ? pop(f, maintAt) : 1;
            const jump = (i === 0 && f >= specAt && f < specAt + 12) || (i === 3 && f >= maintAt && f < maintAt + 12) ? -Math.sin(((f - (i === 0 ? specAt : maintAt)) / 12) * Math.PI) * 26 : 0;
            return (
              <React.Fragment key={i}>
                <div style={{position: 'absolute', left: st.x - 70, top: roadY(st.x) - 62, width: 140, height: 22, borderRadius: '50%', background: 'rgba(33,41,63,0.12)', opacity: p}} />
                <Obj name={st.name} x={st.x} y={roadY(st.x) - 58 + jump} h={st.h} bottom sc={p * (0.9 + 0.1 * bump)} rot={i === 1 ? osc(f, 2, 1.5) : 0} />
                <Label f={f} at={labelAt[i]} x={st.x} y={roadY(st.x) + 52} en={st.en} ru={st.ru} size={26} />
              </React.Fragment>
            );
          })}
          {/* code lines flying out of the laptop while the student talks about code */}
          {f < zoomAt + 10 &&
            [0, 1, 2, 3].map((k) => {
              const t = ((f + k * 11) % 44) / 44;
              const cols = [COL.yellow, COL.teal, COL.coral, COL.purple];
              return <div key={k} style={{position: 'absolute', left: 735 + k * 22 + osc(f, 1.3, 6, k), top: roadY(775) - 200 - t * 120, width: 34 + (k % 2) * 18, height: 9, borderRadius: 5, background: cols[k], border: `2px solid ${NAVY}`, opacity: (1 - t) * (1 - prog(f, zoomAt, 10))}} />;
            })}
          {f >= specAt && (
            <Obj name="car" x={carX} y={roadY(carX) + 8} h={78} bottom rot={slope} sc={pop(f, specAt)} style={{transform: `rotate(${slope}deg) translateY(${Math.abs(osc(f, 0.25, 3))}px)`}} />
          )}
          {f >= C('b02.use') && (
            <>
              <Obj name="phone_heart" x={1560} y={roadY(1560) - 40} h={150} bottom sc={pop(f, C('b02.use'))} rot={osc(f, 1.4, 4)} />
              <Hearts f={f} at={C('b02.use', 6)} x={1560} y={roadY(1560) - 200} />
            </>
          )}
          {/* misconception: "just code" */}
          {f >= C('s02.code') && f < zoomAt + 12 && (
            <>
              <Label f={f} at={C('s02.code')} x={775} y={roadY(775) - 290} en="just code?" size={30} out={zoomAt} />
              <StampX f={f} at={C('b02.no')} x={775} y={roadY(775) - 262} size={110} out={zoomAt} />
            </>
          )}
        </div>
        <TermCard f={f} at={C('b02.all')} term="Software engineering" def="is an engineering discipline concerned with all aspects of software production from early system specification through to maintaining the system after it has gone into use." ru="инженерная дисциплина обо всех аспектах производства ПО — от спецификации до сопровождения" hl={hl} />
        <Bubble f={f} at={C('s02.ask')} out={LE('s02') + 6} x={1660} y={390} text="?" size={64} tail="down-right" />
      </>
    );
  },
  bot: (f) =>
    B({
      x: 170,
      pose: at(f, [[0, 'idle'], [C('b02.no'), 'stop'], [C('b02.zoom', 14), 'explain'], [C('b02.all'), 'point'], [C('b02.use'), 'present']]),
      emo: at(f, [[0, 'neutral'], [C('b02.use'), 'happy']]),
      gaze: during(f, 's02') ? STU_EYE(1760) : [960, 640],
    }),
  stu: (f) =>
    S({
      x: 1760,
      pose: at(f, [[0, 'hand'], [C('b02.no', 6), 'think'], [C('b02.use', 8), 'thumb']]),
      emo: at(f, [[0, 'neutral'], [C('b02.no', 6), 'think'], [C('b02.all'), 'neutral'], [C('b02.use', 8), 'happy']]),
      gaze: during(f, 'b02') ? [960, 640] : BOT_EYE(170),
    }),
};

/* =================================================================== COSTS */
const PIV = {x: 960, y: 0};
function scaleGeom(theta: number) {
  // base: 292x438, pivot (147,45). shown 340 high, bottom at FLOOR
  const sb = 340 / 438;
  const baseLeft = 960 - 147 * sb;
  const baseTop = FLOOR - 340;
  const px = baseLeft + 147 * sb;
  const py = baseTop + 45 * sb;
  const sbeam = 640 / 538;
  const th = (theta * Math.PI) / 180;
  const hook = (sx: number) => {
    const vx = sx * 214 * sbeam;
    const vy = 80 * sbeam;
    return {x: px + vx * Math.cos(th) - vy * Math.sin(th), y: py + vx * Math.sin(th) + vy * Math.cos(th)};
  };
  return {sb, baseLeft, baseTop, px, py, sbeam, L: hook(-1), R: hook(1)};
}
export const cost: SceneDef = {
  id: 'cost',
  tint: ['#FFF8EA', '#F6E9CF'],
  Stage: ({f}) => {
    const appear = C('b03.scale');
    const pin = pop(f, appear, 150, 13);
    const maint = C('b03.maint');
    const times = C('b03.times');
    const land1 = maint + 9;
    const land2 = times + 9;
    const tilt = 13 * soft(f, land1, 140) + 9 * soft(f, land2, 140) + osc(f, 2.2, f < land1 ? 1.2 : 0.4);
    const g = scaleGeom(tilt);
    const sp = 260 / 407; // pan scale
    const pan = (h: {x: number; y: number}) => ({left: h.x - 160 * sp, top: h.y - 45 * sp});
    const bowl = (h: {x: number; y: number}) => h.y + (382 - 45) * sp; // bowl rim
    const drop = (a: number, land: number) => {
      if (f < a) return null;
      const t = clamp01((f - a) / (land - a));
      return t * t; // gravity
    };
    const d1 = drop(maint, land1);
    const d2 = drop(times, land2);
    const d3 = drop(times + 5, land2 + 5);
    return (
      <>
      <TermCard f={f} at={maint} term="Software costs" def="Software costs more to maintain than it does to develop. For systems with a long life, maintenance costs may be several times development costs." ru="сопровождать ПО дороже, чем разработать; для долгоживущих систем — в разы" hl={[['more to maintain than it does to develop', maint + 4], ['several times development costs', times, '#FFC1BD']]} />
      <div style={{position: 'absolute', inset: 0, transformOrigin: `960px ${FLOOR}px`, transform: `scale(${0.6 + 0.4 * pin})`, opacity: clamp01(pin * 3)}}>
        <Img src={staticFile('l1/scale_base.png')} style={{position: 'absolute', left: g.baseLeft, top: g.baseTop, width: 292 * g.sb, height: 438 * g.sb}} />
        <Img src={staticFile('l1/scale_beam.png')} style={{position: 'absolute', left: g.px - 269 * g.sbeam, top: g.py - 52 * g.sbeam, width: 538 * g.sbeam, height: 148 * g.sbeam, transformOrigin: `${269 * g.sbeam}px ${52 * g.sbeam}px`, transform: `rotate(${tilt}deg)`}} />
        {[g.L, g.R].map((h, i) => (
          <Img key={i} src={staticFile('l1/scale_pan.png')} style={{position: 'absolute', ...pan(h), width: 320 * sp, height: 407 * sp}} />
        ))}
        {/* development: coins on left pan */}
        <Obj name="coins" x={g.L.x} y={bowl(g.L) - 4} h={105} bottom sc={f >= C('b03.dev') && f < C('b03.dev', 12) ? 1 + 0.12 * Math.sin(((f - C('b03.dev')) / 12) * Math.PI) : 1} />
        {/* maintenance: money bags fall on right pan */}
        {d1 !== null && <Obj name="money_bag" x={g.R.x} y={lerp(-200, bowl(g.R) + 6, d1)} h={150} bottom />}
        {d2 !== null && <Obj name="money_bag" x={g.R.x - 46} y={lerp(-200, bowl(g.R) - 92, d2)} h={110} bottom rot={-12} />}
        {d3 !== null && <Obj name="money_bag" x={g.R.x + 50} y={lerp(-200, bowl(g.R) - 86, d3)} h={105} bottom rot={10} />}
        <Burst f={f} at={land1} x={g.R.x} y={bowl(g.R) - 60} r={120} color={COL.yellow} />
        <Label f={f} at={appear + 10} x={g.L.x} y={bowl(g.L) + 40} en="development" ru="разработка" size={28} />
        <Label f={f} at={maint} x={g.R.x} y={bowl(g.R) + 40} en="maintenance" ru="сопровождение" size={28} color={COL.coral} />
        {f >= times && <BigText f={f} at={land2} x={g.R.x + 190} y={bowl(g.R) - 210} text="× several" size={54} color={COL.coral} />}
      </div>
      </>
    );
  },
  bot: (f) =>
    B({
      x: 240,
      pose: at(f, [[0, 'explain'], [C('b03.maint'), 'point'], [C('b03.times', 6), 'present']]),
      emo: at(f, [[0, 'neutral'], [C('b03.times', 6), 'happy']]),
      gaze: during(f, 's03') ? STU_EYE(1700) : [1200, 600],
    }),
  stu: (f) =>
    S({
      x: 1700,
      pose: at(f, [[0, 'idle'], [LS('s03') - 4, 'surprised'], [LE('s03') + 20, 'idle']]),
      emo: at(f, [[0, 'neutral'], [C('b03.maint', 10), 'think'], [LS('s03') - 4, 'surprised'], [LE('s03') + 20, 'neutral']]),
      gaze: [1220, 640],
      jump: f >= LS('s03') - 4 && f < LS('s03') + 8 ? -30 * Math.sin(((f - LS('s03') + 4) / 12) * Math.PI) : 0,
    }),
};

/* =================================================================== FAILURES */
const BLOCKS = Array.from({length: 11}, (_, i) => ({
  w: 230 - (i % 3) * 22 - i * 4,
  h: 56,
  dx: (rnd(i + 3) - 0.5) * 50,
  col: [COL.blue, COL.yellow, COL.coral, COL.teal, COL.purple, COL.green][i % 6],
}));
export const fail: SceneDef = {
  id: 'fail',
  tint: ['#FFF1EF', '#F7DEDB'],
  Stage: ({f}) => {
    const a0 = C('b04.fail');
    const ac = C('b04.complex');
    const nm = C('b04.nomethod');
    const collapse = nm + 18;
    const shown = (i: number) => (i < 3 ? a0 + i * 3 : ac + (i - 3) * 3);
    const count = BLOCKS.filter((_, i) => f >= shown(i)).length;
    const wob = f < collapse ? osc(f, 0.9, Math.max(0, count - 4) * 0.55) : 0;
    let yAcc = FLOOR;
    return (
      <>
        <TermCard f={f} at={a0} term="Software project failures" def="increasing system complexity · failure to use software engineering methods" ru="растущая сложность систем · не используют методы SE" hl={[['increasing system complexity', ac], ['failure to use software engineering methods', nm, '#FFC1BD']]} />
        <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: `960px ${FLOOR}px`, transform: `rotate(${wob}deg)`}}>
          {BLOCKS.map((b, i) => {
            const y0 = yAcc - b.h;
            yAcc = y0;
            if (f < shown(i)) return null;
            const p = pop(f, shown(i), 220, 12);
            let x = 960 + b.dx - b.w / 2;
            let y = y0 - (1 - p) * 60;
            let r = 0;
            if (f >= collapse) {
              const t = (f - collapse) / 30;
              const vx = (rnd(i * 2.1) - 0.5) * 700 + b.dx * 4;
              const g = 2600;
              const yy = y0 + (-120 - rnd(i) * 200) * t + 0.5 * g * t * t;
              const yMax = FLOOR - b.h - (i % 3) * 8;
              const tLand = t;
              y = Math.min(yy, yMax);
              x = 960 + b.dx - b.w / 2 + vx * Math.min(tLand, 0.7);
              r = (rnd(i * 5.3) - 0.5) * 140 * Math.min(t, 0.6);
            }
            return <div key={i} style={{position: 'absolute', left: x, top: y, width: b.w, height: b.h, background: b.col, border: `5px solid ${NAVY}`, borderRadius: 12, boxSizing: 'border-box', transform: `rotate(${r}deg)`, opacity: clamp01(p * 2), boxShadow: 'inset 0 -10px 0 rgba(0,0,0,0.12)'}} />;
          })}
        </div>
        {f >= nm - 8 && (
          <>
            <Obj name="blueprint" x={lerp(560, 300, prog(f, nm + 16, 14))} y={lerp(560, 1300, prog(f, nm + 16, 16, (x) => x * x))} h={170} sc={pop(f, nm - 8)} rot={prog(f, nm + 16, 16) * -70} />
            <StampX f={f} at={nm + 4} x={560} y={560} size={150} out={nm + 16} />
            <Label f={f} at={nm - 4} x={560} y={660} en="SE methods" ru="методы SE" size={26} out={nm + 14} />
          </>
        )}
        <Burst f={f} at={collapse + 14} x={960} y={FLOOR - 40} r={200} color={COL.coral} n={10} />
      </>
    );
  },
  bot: (f) => {
    const collapse = C('b04.nomethod', 18);
    return B({x: 230, pose: at(f, [[0, 'explain'], [C('b04.complex'), 'point'], [collapse, 'shrug']]), emo: f >= collapse ? 'worried' : 'neutral', gaze: [960, 600]});
  },
  stu: (f) => {
    const collapse = C('b04.nomethod', 18);
    return S({x: 1710, pose: f >= collapse ? 'panic' : 'idle', emo: f >= collapse ? 'worried' : f >= C('b04.complex') ? 'think' : 'neutral', gaze: [960, 650]});
  },
};

/* =================================================================== PRODUCTS */
function GroupHead({f, at: a, x, term, en, ru, color}: {f: number; at: number; x: number; term: string; en: string; ru: string; color: string}) {
  if (f < a) return null;
  const p = pop(f, a, 170, 13);
  return (
    <div style={{position: 'absolute', left: x, top: 300, transform: `translate(-50%,0) scale(${p})`, transformOrigin: '50% 0', textAlign: 'center', fontFamily: FONT}}>
      <div style={{fontSize: 60, fontWeight: 900, color, WebkitTextStroke: `3px ${NAVY}`, paintOrder: 'stroke fill', letterSpacing: -1}}>{term}</div>
      <div style={{fontSize: 28, fontWeight: 700, color: NAVY, marginTop: 4}}>{en}</div>
      <div style={{fontSize: 23, fontWeight: 500, color: '#66728C', marginTop: 2}}>{ru}</div>
    </div>
  );
}
export const products: SceneDef = {
  id: 'products',
  tint: ['#F5F1FF', '#E4DCFA'],
  Stage: ({f}) => {
    const two = C('b05.two');
    const gen = C('b05.generic');
    const all = C('b05.all');
    const cus = C('b05.custom');
    const cli = C('b05.client');
    const lineP = prog(f, two, 18);
    return (
      <>
        <TermCard f={f} at={two} term="Two kinds of software products" ru="два вида программных продуктов" small />
        <svg style={{position: 'absolute', left: 0, top: 0}} width={1920} height={1080}>
          <line x1={955} y1={300} x2={955} y2={300 + 640 * lineP} stroke="#B7C2DA" strokeWidth={6} strokeDasharray="18 16" strokeLinecap="round" />
        </svg>
        <GroupHead f={f} at={gen} x={610} term="Generic" en="sold to any customer" ru="на рынок — для всех" color={COL.blue} />
        <GroupHead f={f} at={cus} x={1300} term="Customized" en="for a specific customer" ru="на заказ — для одного клиента" color={COL.purple} />
        {f >= gen && <Obj name="shelf" x={610} y={760} w={540} sc={pop(f, gen)} />}
        {[0, 1, 2, 3].map((i) => {
          const a = gen + 4 + i * 4;
          if (f < a) return null;
          const wave = f >= all && f < all + 24 ? -Math.max(0, Math.sin(((f - all - i * 3) / 14) * Math.PI)) * 34 : 0;
          return <Obj key={i} name="product_box" x={455 + i * 103} y={694 + wave} h={150} bottom sc={pop(f, a)} />;
        })}
        {[0, 1, 2, 3].map((i) => <Burst key={i} f={f} at={all + 4 + i * 3} x={455 + i * 103} y={590} r={60} color={COL.yellow} n={6} />)}
        {f >= cus && (
          <>
            <Obj name="mannequin" x={1300} y={940} h={440} bottom sc={pop(f, cus)} />
            <Obj name="scissors" x={1450} y={640} h={150} sc={pop(f, cus + 6)} rot={-20 + (f < cli + 20 ? osc(f, 0.35, 14) : 0)} />
          </>
        )}
        <Hearts f={f} at={cli + 6} x={1300} y={560} />
        <Check f={f} at={cli + 10} x={1160} y={580} size={90} />
      </>
    );
  },
  bot: (f) => B({x: 185, pose: at(f, [[0, 'present'], [C('b05.generic'), 'point'], [C('b05.custom'), 'explain']]), emo: 'neutral', gaze: f < C('b05.custom') ? [610, 650] : [1300, 650]}),
  stu: (f) =>
    S({
      x: 1745,
      pose: at(f, [[0, 'idle'], [C('b05.client'), 'point']]),
      flip: f >= C('b05.client'),
      emo: at(f, [[0, 'neutral'], [C('b05.client'), 'happy']]),
      gaze: f < C('b05.custom') ? [610, 650] : [1300, 650],
    }),
};
