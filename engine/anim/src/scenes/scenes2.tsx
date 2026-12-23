import React from 'react';
import {C, COL, FLOOR, LE, LS, NAVY, at, clamp01, lerp, osc, pop, prog} from '../lib/anim';
import {Arrow, BigText, Bubble, Burst, Check, Hearts, Label, NoSign, Obj, StampX, TermCard, FONT} from '../lib/ui';
import {B, BOT_EYE, S, STU_EYE, SceneDef, during} from './common';

/* =================================================================== MADE */
const MADE = [
  {L: 'M', col: COL.teal, icon: 'toolbox', en: 'Maintainability', ru: 'сопровождаемость', cue: 'b06.M'},
  {L: 'A', col: COL.yellow, icon: 'phone_heart', en: 'Acceptability', ru: 'приемлемость', cue: 'b06.A'},
  {L: 'D', col: COL.blue, icon: 'shield', en: 'Dependability & security', ru: 'надёжность и безопасность', cue: 'b06.D'},
  {L: 'E', col: COL.green, icon: 'battery', en: 'Efficiency', ru: 'эффективность', cue: 'b06.E'},
];
export const made: SceneDef = {
  id: 'made',
  tint: ['#ECFBF8', '#D5F0EA'],
  Stage: ({f}) => {
    const q = C('b06.q');
    const m = C('b06.made');
    return (
      <>
        <TermCard f={f} at={q} term="Essential attributes of good software" ru="главные атрибуты хорошего ПО" small />
        {MADE.map((it, i) => {
          const x = 600 + i * 245;
          const a = m + i * 3;
          if (f < a) return null;
          const c = C(it.cue);
          const lit = f >= c;
          const p = pop(f, a, 200, 12);
          const bump = lit ? 1 + 0.25 * Math.max(0, Math.sin(clamp01((f - c) / 12) * Math.PI)) : 1;
          return (
            <React.Fragment key={i}>
              <div
                style={{
                  position: 'absolute',
                  left: x,
                  top: 440,
                  transform: `translate(-50%,-50%) translateY(${(1 - p) * -120}px) scale(${bump})`,
                  fontFamily: FONT,
                  fontWeight: 900,
                  fontSize: 200,
                  lineHeight: 1,
                  color: lit ? it.col : '#E3E9F5',
                  WebkitTextStroke: `9px ${lit ? NAVY : '#B8C3D9'}`,
                  paintOrder: 'stroke fill',
                  opacity: clamp01(p * 2),
                }}
              >
                {it.L}
              </div>
              {lit && (
                <>
                  <Obj name={it.icon} x={x} y={650} h={i === 2 ? 150 : i === 3 ? 95 : 140} sc={pop(f, c + 2)} rot={i === 0 ? osc(f, 0.6, 6) * (f < c + 30 ? 1 : 0.2) : 0} />
                  <Label f={f} at={c + 4} x={x} y={740} en={it.en} ru={it.ru} size={25} maxW={240} />
                </>
              )}
            </React.Fragment>
          );
        })}
        {/* A: users love it */}
        <Hearts f={f} at={C('b06.A', 10)} x={845} y={560} />
        {/* D: attacks bounce off the shield */}
        {[0, 1, 2].map((k) => {
          const a = C('b06.D', 8 + k * 6);
          if (f < a || f > a + 26) return null;
          const t = (f - a) / 12;
          const hit = Math.min(t, 1);
          const back = Math.max(0, t - 1);
          const sx = 1090 + 260 - 200 * hit + 160 * back;
          const sy = 560 + (k - 1) * 70 - 20 * hit + (k - 1) * 90 * back;
          return (
            <svg key={k} style={{position: 'absolute', left: sx, top: sy, overflow: 'visible', opacity: 1 - clamp01(back * 1.2)}} width={1} height={1}>
              <g transform={`rotate(${back > 0 ? 160 + (k - 1) * 40 : 180})`}>
                <line x1={0} y1={0} x2={46} y2={0} stroke={NAVY} strokeWidth={7} strokeLinecap="round" />
                <path d="M 0 0 L 14 -10 M 0 0 L 14 10" stroke={NAVY} strokeWidth={7} strokeLinecap="round" />
              </g>
            </svg>
          );
        })}
        <Burst f={f} at={C('b06.E', 6)} x={1335} y={650} r={110} color={COL.green} />
      </>
    );
  },
  bot: (f) =>
    B({
      x: 190,
      pose: at(f, [[0, 'think'], [C('b06.made'), 'explain'], [C('b06.M'), 'point'], [C('b06.E', 8), 'present']]),
      emo: at(f, [[0, 'think'], [C('b06.made'), 'happy'], [C('b06.M'), 'neutral'], [C('b06.E', 8), 'happy']]),
      gaze: [960, 520],
    }),
  stu: (f) =>
    S({
      x: 1740,
      pose: at(f, [[0, 'think'], [C('b06.made'), 'idle'], [LE('b06') - 10, 'thumb']]),
      emo: at(f, [[0, 'think'], [C('b06.made'), 'neutral'], [LE('b06') - 10, 'happy']]),
      gaze: [1000, 520],
    }),
};

/* =================================================================== ETHICS */
const ETH = [
  {icon: 'folder_lock', en: 'Confidentiality', ru: 'конфиденциальность', cue: 'b07.conf', col: COL.yellow},
  {icon: 'kettlebell', en: 'Competence', ru: 'компетентность', cue: 'b07.comp', col: COL.blue},
  {icon: 'certificate', en: 'Intellectual property rights', ru: 'интеллектуальная собственность', cue: 'b07.ip', col: COL.purple},
  {icon: 'virus', en: 'Computer misuse', ru: 'злоупотребление компьютерами', cue: 'b07.mis', col: COL.coral},
];
export const ethics: SceneDef = {
  id: 'ethics',
  tint: ['#F4F0FF', '#E2DAF8'],
  Stage: ({f}) => {
    return (
      <>
        <TermCard f={f} at={C('b07.eth')} term="Software engineering ethics" ru="этика программного инженера" small />
        {ETH.map((e, i) => {
          const c = C(e.cue);
          if (f < c) return null;
          const x = 555 + i * 270;
          const p = pop(f, c, 160, 13);
          const flip = (1 - p) * 90;
          const kb = i === 1 && f < c + 40 ? -Math.abs(Math.sin(((f - c) / 13) * Math.PI)) * 22 * (1 - (f - c) / 40) : 0;
          return (
            <div key={i} style={{position: 'absolute', left: x - 122, top: 345, width: 244, height: 430, perspective: 900}}>
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  background: '#FFFFFF',
                  border: `5px solid ${NAVY}`,
                  borderRadius: 26,
                  boxShadow: '0 10px 0 rgba(33,41,63,0.12)',
                  transform: `rotateY(${flip}deg)`,
                  boxSizing: 'border-box',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <div style={{position: 'absolute', left: 0, top: 0, right: 0, height: 16, background: e.col}} />
                <Obj name={e.icon} x={117} y={140 + kb} h={i === 1 ? 165 : 150} />
                {i === 2 && f >= c + 8 && <div style={{position: 'absolute', left: 150, top: 52, transform: `scale(${pop(f, c + 8)})`, fontFamily: FONT, fontWeight: 900, fontSize: 58, color: COL.purple, WebkitTextStroke: `3px ${NAVY}`, paintOrder: 'stroke fill'}}>©</div>}
                <div style={{position: 'absolute', left: 10, right: 10, top: 248, textAlign: 'center', fontFamily: FONT}}>
                  <div style={{fontSize: 27, fontWeight: 800, color: NAVY, lineHeight: 1.12}}>{e.en}</div>
                  <div style={{fontSize: 20, fontWeight: 500, color: '#66728C', marginTop: 8, lineHeight: 1.2}}>{e.ru}</div>
                </div>
              </div>
            </div>
          );
        })}
        <NoSign f={f} at={C('b07.mis', 10)} x={1365} y={485} size={190} />
        <Burst f={f} at={C('b07.conf', 6)} x={555} y={485} r={100} color={COL.yellow} />
      </>
    );
  },
  bot: (f) =>
    B({
      x: 190,
      pose: at(f, [[0, 'explain'], [C('b07.conf'), 'point'], [C('b07.comp'), 'stop'], [C('b07.ip'), 'point'], [C('b07.mis'), 'stop'], [LE('b07') - 8, 'idle']]),
      emo: at(f, [[0, 'neutral'], [C('b07.comp'), 'neutral'], [LE('b07') - 8, 'happy']]),
      gaze: [900, 560],
    }),
  stu: (f) =>
    S({
      x: 1745,
      pose: at(f, [[0, 'idle'], [C('b07.comp'), 'shrug'], [C('b07.ip'), 'idle'], [LE('b07') - 6, 'thumb']]),
      emo: at(f, [[0, 'neutral'], [C('b07.comp'), 'worried'], [C('b07.ip'), 'neutral'], [LE('b07') - 6, 'happy']]),
      mouth: f >= C('b07.conf', 10) && f < C('b07.comp', -4) ? 'zip' : null,
      gaze: [1000, 560],
    }),
};

/* =================================================================== PROCESS + 4 ACTIVITIES */
const ACT = [
  {icon: 'clipboard', en: 'Specification', ru: 'спецификация', cue: 'b09.spec', col: COL.blue, def: 'The functionality of the software and constraints on its operation must be defined.', rud: 'определить, что делает система, и её ограничения'},
  {icon: 'laptop', en: 'Development', ru: 'разработка', cue: 'b09.dev', col: COL.yellow, def: 'The software to meet the specification must be produced.', rud: 'создать ПО по спецификации'},
  {icon: 'magnifier', en: 'Validation', ru: 'валидация', cue: 'b09.val', col: COL.teal, def: 'The software must be validated to ensure that it does what the customer wants.', rud: 'проверить: ПО делает то, что хочет заказчик'},
  {icon: 'sprout', en: 'Evolution', ru: 'эволюция', cue: 'b09.evo', col: COL.green, def: 'The software must evolve to meet changing customer needs.', rud: 'ПО меняется под новые нужды заказчика'},
];
const AX = (i: number) => 540 + i * 285;
const AY = 600;
export const process: SceneDef = {
  id: 'process',
  tint: ['#EEF4FF', '#D9E5FB'],
  Stage: ({f}) => {
    const proc = C('b08.proc');
    const four = C('b08.four');
    const no = C('b09.no');
    const grow = C('b09.grow');
    return (
      <>
        <TermCard f={f} at={proc} out={no} term="Software process" def="A software process is a set of related activities that leads to the production of a software system." ru="набор связанных действий, которые ведут к созданию системы" hl={[['set of related activities', C('b08.set')], ['production of a software system', C('b08.sys')]]} />
        {ACT.map((a, i) => {
          const c = C(a.cue);
          const next = i < 3 ? C(ACT[i + 1].cue) : LE('b09') + 30;
          return <TermCard key={i} f={f} at={c} out={next} term={a.en} def={a.def} ru={a.rud} termColor={a.col} hl={i === 0 ? [['functionality', c + 4], ['constraints', C('b09.constr')]] : i === 2 ? [['does what the customer wants', c + 12]] : i === 3 ? [['changing customer needs', C('b09.grow')]] : [['meet the specification', c + 8]]} />;
        })}
        {/* stations */}
        {ACT.map((a, i) => {
          const appear = four + i * 4;
          if (f < appear) return null;
          const p = pop(f, appear, 190, 12);
          const c = C(a.cue);
          const on = f >= c;
          const x = AX(i);
          return (
            <React.Fragment key={i}>
              <svg style={{position: 'absolute', left: x - 110, top: AY - 110, overflow: 'visible', transform: `scale(${p})`}} width={220} height={220}>
                <circle cx={110} cy={110} r={100} fill={on ? '#FFFFFF' : '#F1F4FA'} stroke={NAVY} strokeWidth={7} />
                <circle cx={110} cy={110} r={86} fill="none" stroke={on ? a.col : '#D5DCEA'} strokeWidth={10} />
              </svg>
              {!on && <div style={{position: 'absolute', left: x, top: AY, transform: `translate(-50%,-50%) scale(${p})`, fontFamily: FONT, fontWeight: 900, fontSize: 90, color: '#C3CCDD'}}>?</div>}
              {on && i !== 3 && <Obj name={a.icon} x={x} y={AY} h={i === 1 ? 105 : 125} sc={pop(f, c)} />}
              {on && i === 3 && (
                <>
                  <Obj name="sprout" x={x} y={AY + 50} h={110} bottom sc={pop(f, c) * (1 - prog(f, grow, 8))} />
                  {f >= grow && <Obj name="tree" x={x} y={AY + 62} h={150} bottom sc={pop(f, grow)} />}
                </>
              )}
              <Label f={f} at={c} x={x} y={AY + 118} en={a.en} ru={a.ru} size={27} color={NAVY} />
              {i < 3 && <Arrow f={f} at={C(ACT[i + 1].cue) - 6} d={10} x1={x + 110} y1={AY} x2={AX(i + 1) - 112} y2={AY} width={8} head={18} />}
            </React.Fragment>
          );
        })}
        {/* evolution loops back */}
        <Arrow f={f} at={C('b09.grow', 10)} d={22} x1={AX(3)} y1={AY + 215} x2={AX(0)} y2={AY + 215} bend={-0.16} color={COL.green} width={8} head={20} dash="2 16" />
        {/* code bars from the laptop */}
        {f >= C('b09.dev') && f < C('b09.val') &&
          [0, 1, 2].map((k) => {
            const t = ((f + k * 9) % 27) / 27;
            return <div key={k} style={{position: 'absolute', left: AX(1) - 30 + k * 20, top: AY - 70 - t * 90, width: 40, height: 9, borderRadius: 5, background: [COL.yellow, COL.teal, COL.coral][k], border: `2px solid ${NAVY}`, opacity: 1 - t}} />;
          })}
        <Check f={f} at={C('b09.val', 22)} x={AX(2) + 80} y={AY - 80} size={74} />
        <BigText f={f} at={four} x={960} y={430} text="4" size={150} color={COL.blue} out={four + 26} />
        {/* the "marketing?" trap */}
        {f >= C('s04.ask') && f < no + 30 && (
          <>
            <Obj name="megaphone" x={1440} y={lerp(470, 1200, prog(f, no + 12, 16, (x) => x * x))} h={140} sc={pop(f, C('s04.ask'))} rot={prog(f, no + 12, 16) * 80} />
            <Label f={f} at={C('s04.ask', 4)} x={1440} y={555} en="marketing" ru="маркетинг" size={26} out={no + 12} />
            <StampX f={f} at={no} x={1440} y={520} size={150} out={no + 14} />
          </>
        )}
      </>
    );
  },
  bot: (f) =>
    B({
      x: 185,
      pose: at(f, [[0, 'explain'], [C('b08.four'), 'present'], [C('b09.no'), 'stop'], [C('b09.spec'), 'point'], [C('b09.evo', 20), 'explain']]),
      emo: at(f, [[0, 'neutral'], [C('b09.no'), 'neutral']]),
      gaze: during(f, 's04') ? STU_EYE(1745) : [900, 600],
    }),
  stu: (f) =>
    S({
      x: 1745,
      pose: at(f, [[0, 'idle'], [C('s04.ask', -6), 'hand'], [C('b09.no', 4), 'surprised'], [C('b09.spec'), 'idle'], [C('b09.grow', 10), 'thumb']]),
      emo: at(f, [[0, 'neutral'], [C('s04.ask', -6), 'think'], [C('b09.no', 4), 'surprised'], [C('b09.spec'), 'neutral'], [C('b09.grow', 10), 'happy']]),
      gaze: during(f, 'b08') || during(f, 'b09') ? [900, 600] : BOT_EYE(185),
    }),
};
