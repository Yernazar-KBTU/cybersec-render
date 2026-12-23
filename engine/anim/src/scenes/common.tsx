import React from 'react';
import {CharState} from '../lib/Char';
import {FLOOR, LS, LE} from '../lib/anim';

export type SceneDef = {
  id: string;
  tint: [string, string];
  Stage: React.FC<{f: number}>;
  bot: (f: number) => CharState;
  stu: (f: number) => CharState;
};

export const BOT_X = 200;
export const STU_X = 1725;
export const B = (o: Partial<CharState> = {}): CharState => ({x: BOT_X, y: FLOOR, size: 150, pose: 'idle', emo: 'neutral', ...o});
export const S = (o: Partial<CharState> = {}): CharState => ({x: STU_X, y: FLOOR, size: 80, pose: 'idle', emo: 'neutral', ...o});

export const BOT_EYE = (x = BOT_X): [number, number] => [x, FLOOR - 330];
export const STU_EYE = (x = STU_X): [number, number] => [x, FLOOR - 410];

/** true while line id is being spoken (with small margins) */
export const during = (f: number, id: string, pre = 2, post = 4) => f >= LS(id) - pre && f <= LE(id) + post;

/** one lecture = timeline + its own asset folder + scene list (order must match the @scene order in lines.tsv) */
export type LectureDef = {
  id: string; // composition id, e.g. 'l02'
  num: number;
  title: string; // English title for the title card
  titleRu: string;
  tl: unknown; // import of src/data/lNN_timeline.json
  dir: string; // public/<dir>/ holds this lecture's own objects ('l1' = shared pool)
  man: Record<string, [number, number]>; // import of src/data/lNN_manifest.json
  scenes: SceneDef[];
};
