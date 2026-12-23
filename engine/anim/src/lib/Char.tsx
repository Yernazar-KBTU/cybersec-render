import React from 'react';
import {Img, staticFile} from 'remotion';
import charsJson from '../data/chars.json';
import {FPS, NAVY, osc, rnd, clamp01, getTL} from './anim';

export type Who = 'bot' | 'stu';
export type Emo = 'neutral' | 'happy' | 'worried' | 'surprised' | 'think' | 'proud';
export type CharState = {
  x: number;
  y: number;
  size: number; // bot: face-screen width px, stu: face width px
  pose: string;
  flip?: boolean;
  emo?: Emo;
  gaze?: [number, number] | null;
  mouth?: 'zip' | null;
  scale?: number; // pop-in scale around the feet
  jump?: number; // vertical offset (px, negative = up)
  opacity?: number;
  tilt?: number; // extra rotation (deg)
};

type Info = {w: number; h: number; face: number[]; anchor: number[]};
const CH = charsJson as unknown as Record<string, Info>;
const NF = 30000;

// deterministic blink schedule
const blinkTable: Record<Who, Float32Array> = {bot: new Float32Array(NF + 10).fill(1), stu: new Float32Array(NF + 10).fill(1)};
const PATTERN = [0.55, 0.12, 0.02, 0.12, 0.55];
(['bot', 'stu'] as Who[]).forEach((w, wi) => {
  let t = 1.1 + wi * 0.9;
  let k = 0;
  while (t * FPS < NF) {
    const f0 = Math.round(t * FPS);
    PATTERN.forEach((v, i) => {
      if (f0 + i < blinkTable[w].length) blinkTable[w][f0 + i] = v;
    });
    k++;
    t += 2.3 + rnd(k * 7.31 + wi * 3.3) * 2.6;
    if (rnd(k * 1.7 + wi) > 0.86) t -= 1.9; // occasional double blink
  }
});

export const talkingAt = (who: Who, f: number) => {
  const m = getTL().mouth[who];
  if (!m || f < 0 || f >= m.open.length) return {shape: '.', open: 0};
  return {shape: m.shape[f], open: m.open[f] / 100};
};

const poseInfo = (who: Who, pose: string): Info => {
  const i = CH[`${who}_${pose}`];
  if (!i) throw new Error(`no pose ${who}_${pose}`);
  return i;
};

/* ---------------- faces ---------------- */

const TEAL = '#43E6D2';

function BotFace({W, H, f, emo, gx, gy, speaking, blink}: {W: number; H: number; f: number; emo: Emo; gx: number; gy: number; speaking: {shape: string; open: number}; blink: number}) {
  const cx = W / 2;
  const cy = H * 0.43;
  const ex = W * 0.215;
  let rx = W * 0.095;
  let ry = H * 0.15;
  if (emo === 'surprised') {
    rx *= 1.18;
    ry *= 1.2;
  }
  const ox = gx * W * 0.05;
  const oy = gy * H * 0.05;
  const eyes = [-1, 1].map((s) => {
    const x = cx + s * ex + ox;
    const y = cy + oy;
    if (emo === 'happy' || emo === 'proud') {
      const r = rx * 1.05;
      return (
        <path key={s} d={`M ${x - r} ${y + r * 0.35} Q ${x} ${y - r * 1.25} ${x + r} ${y + r * 0.35}`} stroke={TEAL} strokeWidth={W * 0.05} strokeLinecap="round" fill="none" />
      );
    }
    const ryb = ry * Math.max(0.08, blink) * (emo === 'think' && s > 0 ? 0.75 : 1);
    return (
      <g key={s}>
        <ellipse cx={x} cy={y} rx={rx} ry={ryb} fill={TEAL} />
        {blink > 0.5 && <ellipse cx={x + rx * 0.35} cy={y - ryb * 0.4} rx={rx * 0.28} ry={ryb * 0.22} fill="#E9FFFC" />}
        {emo === 'worried' && (
          <path d={s < 0 ? `M ${x - rx * 1.3} ${y - ryb * 1.1} L ${x + rx * 1.3} ${y - ryb * 1.6} L ${x + rx * 1.3} ${y - ryb * 0.3} Z` : `M ${x + rx * 1.3} ${y - ryb * 1.1} L ${x - rx * 1.3} ${y - ryb * 1.6} L ${x - rx * 1.3} ${y - ryb * 0.3} Z`} fill="#1B2236" />
        )}
      </g>
    );
  });
  // mouth
  const my = H * 0.76;
  let mouth: React.ReactNode;
  const o = speaking.open;
  if (o > 0.06) {
    const sh = speaking.shape;
    let mw = W * 0.2;
    let mh = H * 0.2 * o;
    if (sh === 'O') {
      mw = W * 0.12;
      mh = H * 0.2 * o;
    } else if (sh === 'E') {
      mw = W * 0.25;
      mh = H * 0.12 * o;
    } else if (sh === 'C' || sh === '.') {
      mw = W * 0.18;
      mh = H * 0.11 * o;
    } else if (sh === 'F') {
      mw = W * 0.19;
      mh = H * 0.07;
    }
    mh = Math.max(mh, H * 0.035);
    mouth = <rect x={cx - mw / 2} y={my - mh / 2} width={mw} height={mh} rx={Math.min(mw, mh) / 2} fill={TEAL} />;
  } else if (emo === 'surprised') {
    mouth = <ellipse cx={cx} cy={my} rx={W * 0.045} ry={H * 0.06} fill={TEAL} />;
  } else if (emo === 'worried') {
    mouth = <path d={`M ${cx - W * 0.1} ${my + H * 0.03} Q ${cx} ${my - H * 0.05} ${cx + W * 0.1} ${my + H * 0.03}`} stroke={TEAL} strokeWidth={W * 0.035} fill="none" strokeLinecap="round" />;
  } else if (emo === 'happy' || emo === 'proud') {
    mouth = <path d={`M ${cx - W * 0.13} ${my - H * 0.04} Q ${cx} ${my + H * 0.2} ${cx + W * 0.13} ${my - H * 0.04} Z`} fill={TEAL} />;
  } else {
    mouth = <path d={`M ${cx - W * 0.1} ${my - H * 0.02} Q ${cx} ${my + H * 0.08} ${cx + W * 0.1} ${my - H * 0.02}`} stroke={TEAL} strokeWidth={W * 0.035} fill="none" strokeLinecap="round" />;
  }
  return (
    <g style={{filter: `drop-shadow(0 0 ${W * 0.03}px rgba(67,230,210,0.85))`}}>
      {eyes}
      {mouth}
    </g>
  );
}

function StuFace({W, H, f, emo, gx, gy, speaking, blink, zip}: {W: number; H: number; f: number; emo: Emo; gx: number; gy: number; speaking: {shape: string; open: number}; blink: number; zip: boolean}) {
  const cx = W / 2;
  const ey = H * 0.5;
  const ex = W * 0.2;
  const sw = W * 0.034;
  const ox = gx * W * 0.035;
  const oy = gy * W * 0.025;
  let rx = W * 0.05;
  let ry = W * 0.068;
  if (emo === 'surprised') {
    rx *= 1.15;
    ry *= 1.25;
  }
  const talking = speaking.open > 0.06;
  const eyes = [-1, 1].map((s) => {
    const x = cx + s * ex + ox;
    const y = ey + oy;
    if ((emo === 'happy' || emo === 'proud') && !talking) {
      return <path key={s} d={`M ${x - rx * 1.25} ${y + rx * 0.3} Q ${x} ${y - rx * 1.5} ${x + rx * 1.25} ${y + rx * 0.3}`} stroke={NAVY} strokeWidth={sw} fill="none" strokeLinecap="round" />;
    }
    if (blink < 0.35) {
      return <path key={s} d={`M ${x - rx * 1.2} ${y} Q ${x} ${y + rx * 0.7} ${x + rx * 1.2} ${y}`} stroke={NAVY} strokeWidth={sw} fill="none" strokeLinecap="round" />;
    }
    const ryb = ry * (blink < 1 ? Math.max(0.3, blink) : 1);
    return (
      <g key={s}>
        <ellipse cx={x} cy={y} rx={rx} ry={ryb} fill={NAVY} />
        <circle cx={x + rx * 0.35} cy={y - ryb * 0.4} r={rx * 0.36} fill="#FFFFFF" />
      </g>
    );
  });
  // brows
  const by = H * 0.32 + (emo === 'surprised' ? -H * 0.07 : 0);
  const bl = W * 0.075;
  const brow = (s: number) => {
    const x = cx + s * ex;
    let inner = 0;
    let outer = 0;
    if (emo === 'worried') {
      inner = -H * 0.06;
      outer = H * 0.01;
    } else if (emo === 'think') {
      inner = s > 0 ? -H * 0.05 : 0;
      outer = s > 0 ? -H * 0.05 : 0;
    } else if (emo === 'happy' || emo === 'proud') {
      inner = -H * 0.02;
      outer = -H * 0.02;
    }
    const xi = x - s * bl;
    const xo = x + s * bl;
    return <path key={'b' + s} d={`M ${xi} ${by + inner} Q ${x} ${by - H * 0.035 + (inner + outer) / 2} ${xo} ${by + outer}`} stroke={NAVY} strokeWidth={sw * 0.9} fill="none" strokeLinecap="round" />;
  };
  // cheeks
  const cheeks = [-1, 1].map((s) => <ellipse key={'c' + s} cx={cx + s * W * 0.31} cy={H * 0.67} rx={W * 0.07} ry={W * 0.04} fill="#FF8C8C" opacity={0.45} />);
  // mouth
  const my = H * 0.79;
  let mouth: React.ReactNode;
  const o = speaking.open;
  if (zip) {
    const mw = W * 0.26;
    mouth = (
      <g>
        <line x1={cx - mw / 2} y1={my} x2={cx + mw / 2} y2={my} stroke={NAVY} strokeWidth={sw} strokeLinecap="round" />
        {[-2, -1, 0, 1, 2].map((k) => (
          <line key={k} x1={cx + k * mw * 0.18} y1={my - W * 0.025} x2={cx + k * mw * 0.18} y2={my + W * 0.025} stroke={NAVY} strokeWidth={sw * 0.6} />
        ))}
        <rect x={cx + mw / 2 - W * 0.02} y={my - W * 0.015} width={W * 0.05} height={W * 0.07} rx={W * 0.012} fill="#FFC940" stroke={NAVY} strokeWidth={sw * 0.5} />
      </g>
    );
  } else if (o > 0.06) {
    const sh = speaking.shape;
    let mw = W * 0.24;
    let mh = W * 0.2 * o;
    if (sh === 'O') {
      mw = W * 0.14;
      mh = W * 0.19 * o;
    } else if (sh === 'E') {
      mw = W * 0.28;
      mh = W * 0.11 * o;
    } else if (sh === 'C' || sh === '.') {
      mw = W * 0.2;
      mh = W * 0.1 * o;
    } else if (sh === 'F') {
      mw = W * 0.2;
      mh = W * 0.06;
    }
    mh = Math.max(mh, W * 0.045);
    const top = my - mh * 0.35;
    const d = `M ${cx - mw / 2} ${top} Q ${cx} ${top - mh * 0.12} ${cx + mw / 2} ${top} Q ${cx + mw / 2} ${top + mh} ${cx} ${top + mh} Q ${cx - mw / 2} ${top + mh} ${cx - mw / 2} ${top} Z`;
    mouth = (
      <g>
        <path d={d} fill="#7A2E3A" stroke={NAVY} strokeWidth={sw * 0.8} strokeLinejoin="round" />
        {mh > W * 0.08 && <ellipse cx={cx} cy={top + mh * 0.78} rx={mw * 0.28} ry={mh * 0.18} fill="#FF8F8F" />}
        {(sh === 'E' || sh === 'C' || sh === 'F') && <rect x={cx - mw * 0.32} y={top} width={mw * 0.64} height={mh * 0.28} rx={mh * 0.08} fill="#FFFFFF" />}
      </g>
    );
  } else if (emo === 'surprised') {
    mouth = <ellipse cx={cx} cy={my} rx={W * 0.055} ry={W * 0.07} fill="#7A2E3A" stroke={NAVY} strokeWidth={sw * 0.8} />;
  } else if (emo === 'worried') {
    mouth = <path d={`M ${cx - W * 0.1} ${my + H * 0.025} Q ${cx} ${my - H * 0.04} ${cx + W * 0.1} ${my + H * 0.025}`} stroke={NAVY} strokeWidth={sw} fill="none" strokeLinecap="round" />;
  } else if (emo === 'happy' || emo === 'proud') {
    mouth = (
      <g>
        <path d={`M ${cx - W * 0.15} ${my - H * 0.035} Q ${cx} ${my + H * 0.2} ${cx + W * 0.15} ${my - H * 0.035} Z`} fill="#7A2E3A" stroke={NAVY} strokeWidth={sw * 0.8} strokeLinejoin="round" />
        <path d={`M ${cx - W * 0.12} ${my - H * 0.025} L ${cx + W * 0.12} ${my - H * 0.025} L ${cx + W * 0.1} ${my + H * 0.02} L ${cx - W * 0.1} ${my + H * 0.02} Z`} fill="#FFFFFF" />
      </g>
    );
  } else if (emo === 'think') {
    mouth = <path d={`M ${cx - W * 0.07} ${my + H * 0.01} L ${cx + W * 0.08} ${my - H * 0.01}`} stroke={NAVY} strokeWidth={sw} fill="none" strokeLinecap="round" />;
  } else {
    mouth = <path d={`M ${cx - W * 0.11} ${my - H * 0.01} Q ${cx} ${my + H * 0.07} ${cx + W * 0.11} ${my - H * 0.01}`} stroke={NAVY} strokeWidth={sw} fill="none" strokeLinecap="round" />;
  }
  return (
    <g>
      {cheeks}
      {[brow(-1), brow(1)]}
      {eyes}
      {mouth}
    </g>
  );
}

/* ---------------- character ---------------- */

export function Character({who, st, prevPose, poseT, f, swayPhase = 0}: {who: Who; st: CharState; prevPose: string; poseT: number; f: number; swayPhase?: number}) {
  if (st.opacity === 0) return null;
  const speaking = talkingAt(who, f);
  const blink = blinkTable[who][Math.max(0, Math.min(f, NF))] ?? 1;
  const emo: Emo = st.emo ?? 'neutral';
  const sc = st.scale ?? 1;
  const breathe = 1 + osc(f, who === 'bot' ? 2.6 : 3.1, 0.011, swayPhase);
  const sway = osc(f, who === 'bot' ? 4.2 : 5.0, who === 'bot' ? 0.9 : 0.7, swayPhase) + (st.tilt ?? 0);
  const talkBob = -speaking.open * (who === 'bot' ? 3 : 2.5);
  // squash on pose change
  const sq = poseT < 1 ? Math.sin(Math.PI * poseT) : 0;
  const sy = breathe * (1 - 0.045 * sq);
  const sx = 1 + 0.03 * sq;

  const layers = (pose: string, op: number) => {
    if (op <= 0.001) return null;
    const info = poseInfo(who, pose);
    const fw = info.face[2] - info.face[0];
    const s = st.size / fw;
    const left = -info.anchor[0] * s;
    const top = -info.anchor[1] * s;
    const FW = fw * s;
    const FH = (info.face[3] - info.face[1]) * s;
    const fx = (info.face[0] - info.anchor[0]) * s;
    const fy = (info.face[1] - info.anchor[1]) * s;
    // gaze in local units
    let gx = 0;
    let gy = 0;
    if (st.gaze) {
      const facex = st.x + (fx + FW / 2) * (st.flip ? -1 : 1);
      const facey = st.y + fy + FH / 2;
      const dx = st.gaze[0] - facex;
      const dy = st.gaze[1] - facey;
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 260);
      gx = (dx / d) * k * (st.flip ? -1 : 1);
      gy = (dy / d) * k;
    }
    if (emo === 'think') {
      gx = 0.6 * (st.flip ? -1 : 1);
      gy = -0.8;
    }
    return (
      <div key={pose} style={{position: 'absolute', left: 0, top: 0, opacity: op}}>
        <Img src={staticFile(`l1/${who}_${pose}.png`)} style={{position: 'absolute', left, top, width: info.w * s, height: info.h * s}} />
        <svg style={{position: 'absolute', left: fx, top: fy, overflow: 'visible'}} width={FW} height={FH}>
          {who === 'bot' ? (
            <BotFace W={FW} H={FH} f={f} emo={emo} gx={gx} gy={gy} speaking={speaking} blink={blink} />
          ) : (
            <StuFace W={FW} H={FH} f={f} emo={emo} gx={gx} gy={gy} speaking={speaking} blink={blink} zip={st.mouth === 'zip'} />
          )}
        </svg>
      </div>
    );
  };
  const shadowW = who === 'bot' ? st.size * 1.35 : st.size * 2.3;
  const op = st.opacity ?? 1;
  return (
    <div style={{position: 'absolute', left: st.x, top: st.y, opacity: op}}>
      <div style={{position: 'absolute', left: -shadowW / 2, top: -14, width: shadowW, height: 28, borderRadius: '50%', background: 'rgba(33,41,63,0.13)', transform: `scale(${sc * (1 + Math.min(0, st.jump ?? 0) / 600)})`}} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          transformOrigin: '0px 0px',
          transform: `translateY(${(st.jump ?? 0) + talkBob}px) rotate(${sway}deg) scale(${sx * sc * (st.flip ? -1 : 1)}, ${sy * sc})`,
        }}
      >
        {poseT < 1 && layers(prevPose, 1 - clamp01(poseT * 1.6))}
        {layers(st.pose, poseT < 1 ? clamp01(poseT * 1.6) : 1)}
      </div>
    </div>
  );
}
