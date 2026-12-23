// usage: node stills.mjs ENTRY OUT_DIR COMP_ID frame1 frame2 ...   (one bundle, one browser; half size jpg-like speed)
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const [, , entry, outDir, id, ...frames] = process.argv;
const t0 = Date.now(), s = () => ((Date.now() - t0) / 1000).toFixed(1) + 's';
const serveUrl = await bundle({entryPoint: path.resolve(entry)});
console.log('bundled', s());
const browser = await openBrowser('chrome');
const o = {serveUrl, puppeteerInstance: browser, timeoutInMilliseconds: 90000};
const comp = await selectComposition({...o, id});
const errs = new Set();
for (const fr of frames) {
  const n = Math.min(Number(fr), comp.durationInFrames - 1);
  try {
    await renderStill({...o, composition: comp, output: `${outDir}/f${String(fr).padStart(5, '0')}.png`, frame: n, scale: 0.5, onBrowserLog: (l) => l.type === 'error' && errs.add(l.text.slice(0, 200))});
  } catch (e) { console.log('FAIL', fr, String(e.message).slice(0, 300)); }
}
await browser.close({silent: true});
console.log(`rendered ${frames.length} stills`, s(), [...errs].join('\n'));
process.exit(0);
