import React, {useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {Character, CharState} from './lib/Char';
import {COL, FLOOR, NAVY, TL, clamp01, getTL, lerp, osc, pop, prog, setLecture} from './lib/anim';
import {FONT} from './lib/ui';
import {LectureDef, SceneDef} from './scenes/common';

// current lecture (set at the top of <Lecture> on every render)
let ALL: SceneDef[] = [];
let SC: TL['scenes'] = [];
let NF = 1;
let META = {num: 1, title: '', titleRu: ''};
const T = 16;

const hexMix = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
};
const sceneIndexAt = (f: number) => {
  let k = 0;
  for (let i = 0; i < SC.length; i++) if (f >= SC[i].startF) k = i;
  return k;
};

function charAt(who: 'bot' | 'stu', f: number): CharState {
  const k = sceneIndexAt(f);
  const cur = ALL[k][who](f);
  if (k > 0) {
    const b = SC[k].startF;
    if (f < b + T) {
      const prev = ALL[k - 1][who](b - 1);
      const t = prog(f, b - 2, T);
      const moved = Math.abs(prev.x - cur.x) > 20 || Math.abs(prev.y - cur.y) > 10;
      const hop = moved ? Math.sin(t * Math.PI) * 38 : 0;
      return {...cur, x: lerp(prev.x, cur.x, t), y: lerp(prev.y, cur.y, t), jump: (cur.jump ?? 0) - hop};
    }
  }
  return cur;
}

function CharLayer({who, f}: {who: 'bot' | 'stu'; f: number}) {
  const st = charAt(who, f);
  let prevPose = st.pose;
  let poseT = 1;
  for (let k = 1; k <= 6; k++) {
    const p = charAt(who, f - k);
    if (p.pose !== st.pose) {
      prevPose = p.pose;
      poseT = k / 6;
      break;
    }
  }
  return <Character who={who} st={st} prevPose={prevPose} poseT={poseT} f={f} swayPhase={who === 'bot' ? 0 : 1.7} />;
}

function Background({f}: {f: number}) {
  const k = sceneIndexAt(f);
  let t = 1;
  if (k > 0 && f < SC[k].startF + T) t = prog(f, SC[k].startF - 2, T);
  const pk = Math.max(0, k - 1);
  const top = hexMix(ALL[pk].tint[0], ALL[k].tint[0], k === 0 ? 1 : t);
  const bot = hexMix(ALL[pk].tint[1], ALL[k].tint[1], k === 0 ? 1 : t);
  const blobs = [
    {x: 260, y: 230, r: 230, s: 0},
    {x: 1640, y: 200, r: 280, s: 1.3},
    {x: 980, y: 140, r: 160, s: 2.1},
    {x: 1500, y: 640, r: 210, s: 3.4},
    {x: 420, y: 700, r: 180, s: 4.2},
  ];
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${top} 0%, ${bot} 100%)`}}>
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        {blobs.map((b, i) => (
          <circle key={i} cx={b.x + osc(f, 9 + i * 2, 26, b.s)} cy={b.y + osc(f, 11 + i, 18, b.s + 1)} r={b.r} fill="#FFFFFF" opacity={0.32} />
        ))}
        <path d={`M 0 ${FLOOR - 26} Q 960 ${FLOOR - 52} 1920 ${FLOOR - 26} L 1920 1080 L 0 1080 Z`} fill="#FFFFFF" opacity={0.42} />
        <path d={`M 0 ${FLOOR - 26} Q 960 ${FLOOR - 52} 1920 ${FLOOR - 26}`} stroke="rgba(33,41,63,0.10)" strokeWidth={5} fill="none" />
      </svg>
    </AbsoluteFill>
  );
}

function TitleCard({f}: {f: number}) {
  const tl = getTL();
  const hookLines = tl.lines.filter((l) => l.scene === SC[0].id);
  const a = Math.round(hookLines[hookLines.length - 1].end * 30) - 6;
  const b = SC[1].startF + 52;
  if (f < a || f > b + 12) return null;
  const p = pop(f, a, 150, 14);
  const out = 1 - prog(f, b, 12);
  return (
    <div style={{position: 'absolute', left: 960, top: 70, transform: `translate(-50%, ${(1 - p) * -60}px)`, opacity: clamp01(p * 2) * out, textAlign: 'center', fontFamily: FONT, whiteSpace: 'nowrap'}}>
      <div style={{display: 'inline-block', background: NAVY, color: '#fff', borderRadius: 18, padding: '8px 22px', fontWeight: 800, fontSize: 30, letterSpacing: 1}}>PART {META.num} OF 14</div>
      <div style={{fontSize: 64, fontWeight: 900, color: NAVY, marginTop: 14, letterSpacing: -1}}>{META.title}</div>
      <div style={{fontSize: 30, fontWeight: 500, color: '#66728C', marginTop: 6}}>{META.titleRu}</div>
    </div>
  );
}

function EndCard({f}: {f: number}) {
  const tl = getTL();
  const a = Math.round(tl.lines[tl.lines.length - 1].start * 30) + 12;
  if (f < a || META.num !== 14) return null; // only the last part of the main video says goodbye
  const p = pop(f, a, 140, 14);
  return (
    <div style={{position: 'absolute', left: 960, top: 400, transform: `translate(-50%, -50%) scale(${0.8 + 0.2 * p})`, opacity: clamp01(p * 2), textAlign: 'center', fontFamily: FONT, whiteSpace: 'nowrap'}}>
      <div style={{fontSize: 92, fontWeight: 900, color: COL.yellow, WebkitTextStroke: `6px ${NAVY}`, paintOrder: 'stroke fill', letterSpacing: -1}}>Good luck on the exam!</div>
      <div style={{fontSize: 40, fontWeight: 600, color: NAVY, marginTop: 10}}>Удачи на экзамене!</div>
      <div style={{fontSize: 28, fontWeight: 700, color: '#66728C', marginTop: 26}}>Cybersecurity Essentials · The main things</div>
    </div>
  );
}

function Progress({f}: {f: number}) {
  return (
    <div style={{position: 'absolute', left: 0, bottom: 0, width: 1920, height: 10, background: 'rgba(33,41,63,0.08)'}}>
      <div style={{width: (1920 * f) / NF, height: 10, background: COL.blue}} />
      {SC.slice(1).map((s) => (
        <div key={s.id} style={{position: 'absolute', left: (s.startF / NF) * 1920 - 2, top: 0, width: 4, height: 10, background: 'rgba(255,255,255,0.9)'}} />
      ))}
    </div>
  );
}

export const Lecture: React.FC<{L: LectureDef}> = ({L}) => {
  setLecture(L.tl, L.dir, L.man);
  ALL = L.scenes;
  SC = getTL().scenes;
  NF = getTL().durationInFrames;
  META = {num: L.num, title: L.title, titleRu: L.titleRu};
  if (ALL.length !== SC.length || ALL.some((s, i) => s.id !== SC[i].id))
    throw new Error('scene list mismatch: code [' + ALL.map((s) => s.id).join(',') + '] vs timeline [' + SC.map((s) => s.id).join(',') + ']');
  const f = useCurrentFrame();
  const [handle] = useState(() => delayRender('fonts'));
  React.useEffect(() => {
    const ws = ['400', '500', '600', '700', '800', '900'];
    Promise.all(ws.flatMap((w) => [document.fonts.load(`${w} 40px Inter`, 'Aa'), document.fonts.load(`${w} 40px Inter`, 'Жж')]))
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill style={{fontFamily: FONT, overflow: 'hidden'}}>
      <Background f={f} />
      {SC.map((s, i) => {
        if (f < s.startF - T || f >= s.endF + T) return null;
        const enter = i === 0 ? 1 : prog(f, s.startF - T / 2, T);
        const exit = i === SC.length - 1 ? 0 : prog(f, s.endF - T / 2, T);
        if (enter <= 0 || exit >= 1) return null;
        const Stage = ALL[i].Stage;
        return (
          <AbsoluteFill key={s.id} style={{transform: `translateX(${(1 - enter) * 180 - exit * 180}px)`, opacity: Math.min(enter, 1 - exit)}}>
            <Stage f={f} />
          </AbsoluteFill>
        );
      })}
      <CharLayer who="bot" f={f} />
      <CharLayer who="stu" f={f} />
      <TitleCard f={f} />
      <EndCard f={f} />
      <Progress f={f} />
    </AbsoluteFill>
  );
};
