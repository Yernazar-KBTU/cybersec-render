import React from 'react';
import {Composition} from 'remotion';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import '@fontsource/inter/900.css';
import {Lecture} from './Lecture';
import {LectureDef} from './scenes/common';

/** root with exactly one lecture composition (each lecture has its own entry file, so a broken lecture never breaks the others) */
export const makeRoot = (L: LectureDef) => {
  const Comp: React.FC = () => <Lecture L={L} />;
  const R: React.FC = () => (
    <Composition id={L.id} component={Comp} durationInFrames={(L.tl as {durationInFrames: number}).durationInFrames} fps={30} width={1920} height={1080} />
  );
  return R;
};
