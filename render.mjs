// render.mjs — Chrome-free piece renderer (replaces tools/still.mjs + the export.mjs frame loop).
//   node render.mjs <piece dir> --t 2.5[,9.75...] --out still.png [--format 9:16]
//   node render.mjs <piece dir> --frames --out frames/            (all frames, f0001.png...)
//   node render.mjs <piece dir> --board --out board.png           (storyboard sheet)
import { loadPiece, createCanvas } from './runtime.mjs';
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const flag = (k) => argv.includes(k);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const dir = argv[0];
if (!dir) { console.error('usage: node render.mjs <piece dir> [--t 2.5,9.75 --out x.png | --frames --out dir | --board --out board.png] [--format F]'); process.exit(2); }

const piece = await loadPiece(path.resolve(dir), {
  format: argv.includes('--format') ? argv[argv.indexOf('--format') + 1] : null,
  title: path.basename(path.resolve(dir)),
});
const T = piece.TIMELINE;
if (!T || typeof piece.renderFrame !== 'function') { console.error('piece did not expose TIMELINE/renderFrame'); process.exit(1); }
const W = T.width || 1080, H = T.height || 1080, FPS = T.fps || 24, N = T.frames;
piece.canvas.width = W; piece.canvas.height = H;
console.log(`piece: ${W}x${H} @ ${FPS}fps, ${N} frames (${(N / FPS).toFixed(2)}s), format ${T.aspect || '-'}`);

if (flag('--board')) {
  const bc = piece.renderBoard();
  const out = opt('--out', 'board.png');
  fs.writeFileSync(out, bc.toBuffer('image/png'));
  console.log('board ->', out, (fs.statSync(out).size / 1024).toFixed(0) + ' KB');
  process.exit(0);
}

if (flag('--frames')) {
  const FR = opt('--out', path.join(dir, 'frames'));
  fs.mkdirSync(FR, { recursive: true });
  const FROM = Math.max(0, Number(opt('--from', 0)));
  const TO = Math.min(N - 1, Number(opt('--to', N - 1)));
  if (FROM === 0) { // stale tail cleanup (a piece that got shorter) — only on a full render
    for (const n of fs.readdirSync(FR)) { const m = /^f(\d+)\.png$/.exec(n); if (m && Number(m[1]) >= N) fs.unlinkSync(path.join(FR, n)); }
  }
  const t0 = Date.now();
  for (let i = FROM; i <= TO; i++) {
    piece.renderFrame(Math.round(i / FPS * FPS) / FPS);
    fs.writeFileSync(path.join(FR, `f${String(i).padStart(4, '0')}.png`), piece.canvas.toBuffer('image/png'));
    const done = i - FROM + 1;
    if (done % 24 === 0) console.log(`  ${done}/${TO - FROM + 1}  ${((Date.now() - t0) / done).toFixed(0)}ms/frame`);
  }
  console.log(`frames ${FROM}..${TO} -> ${FR} in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
} else {
  const ts = (opt('--t', '2.5') || '').split(',').map(Number);
  for (let i = 0; i < ts.length; i++) {
    piece.renderFrame(ts[i]);
    const out = ts.length > 1 ? (opt('--out', 'still.png').replace(/\.png$/, `_${i + 1}.png`)) : opt('--out', 'still.png');
    fs.writeFileSync(out, piece.canvas.toBuffer('image/png'));
    console.log(`still t=${ts[i]}s -> ${out}`);
  }
}
