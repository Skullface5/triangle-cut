// runtime.mjs — Chrome-free piece runtime (port of cth9191/animate's Playwright layer to @napi-rs/canvas)
// Shims the only browser surface the kit uses (document.createElement/getElementById, location.search,
// DOMPoint), evals the piece's bundled index.html <script> (built by build.mjs) in a vm, and
// returns { TIMELINE, renderFrame, renderBoard, renderAudioWav, canvas }.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createCanvas, Canvas, GlobalFonts } from '@napi-rs/canvas';
import { execFileSync } from 'node:child_process';

// ---- fonts -------------------------------------------------------------
// Piece/style stacks expect Windows families (HAND: Ink Free / Segoe Print / Comic Sans MS,
// MONO: Cascadia Mono / Consolas, SANS: Segoe UI / Arial). This box has none, so we register
// stand-ins under those exact names. Drop real .ttf files in <engine>/fonts/ named
// hand.ttf / mono.ttf / sans.ttf and they win automatically.
function ensureFonts() {
  if (ensureFonts.done) return; ensureFonts.done = true;
  const HERE = path.dirname(new URL(import.meta.url).pathname);
  const F = (n) => path.join(HERE, 'fonts', n);
  const exists = (p) => { try { return fs.statSync(p).size > 10000; } catch { return false; } };
  let hand = exists(F('hand.ttf')) ? F('hand.ttf') : null;
  const mono = exists(F('mono.ttf')) ? F('mono.ttf') : '/usr/share/fonts/TTF/DejaVuSansMono.ttf';
  const sans = exists(F('sans.ttf')) ? F('sans.ttf') : '/usr/share/fonts/TTF/DejaVuSans.ttf';
  if (!hand) { // last shot: a real handwriting font anywhere on the system
    try {
      const out = execFileSync('fc-list', ['--format', '%{file}|%{family}\n']).toString();
      for (const line of out.split('\n')) {
        const [file, fam] = line.split('|');
        if (file && fam && /comic|hand|script|caveat|patrick|indie/i.test(fam)) { hand = file; break; }
      }
    } catch {}
  }
  if (!hand) hand = sans; // readable print instead of tofu
  const reg = (p, ...fams) => { for (const f of fams) { try { GlobalFonts.registerFromPath(p, f); } catch {} } };
  reg(hand, 'Ink Free', 'Segoe Print', 'Comic Sans MS');
  reg(mono, 'Consolas', 'Cascadia Mono', 'DejaVu Sans Mono');
  reg(sans, 'Segoe UI', 'Arial', 'DejaVu Sans');
  // serif for the math style's Cambria/Times/Georgia stack
  reg('/usr/share/fonts/TTF/DejaVuSerif.ttf', 'Cambria', 'Cambria Math', 'Latin Modern Roman', 'CMU Serif', 'STIX Two Text', 'Times New Roman', 'Georgia');
}

// ---- piece sandbox -----------------------------------------------------
export function loadPiece(pieceDir, opts = {}) {
  ensureFonts();
  const FORMAT = opts.format || null;
  const main = createCanvas(1080, 1080);
  main.addEventListener = () => {};                       // score-head binds click; ignore
  const document = {
    title: opts.title || 'piece',
    createElement(tag) {
      if (String(tag).toLowerCase() !== 'canvas') throw new Error(`runtime: createElement('${tag}') unsupported`);
      const cv = createCanvas(300, 150);
      cv.addEventListener = () => {};
      return cv;
    },
    getElementById: (id) => (id === 'c' ? main : null),
    fonts: { ready: Promise.resolve() },
  };
  const location = { search: FORMAT ? `?format=${encodeURIComponent(FORMAT)}` : '' };
  if (typeof globalThis.DOMPoint !== 'function') {
    globalThis.DOMPoint = class DOMPoint { constructor(x = 0, y = 0) { this.x = x; this.y = y; } };
  }
  const sandbox = {
    console, Math, JSON, Date, URLSearchParams, ArrayBuffer, DataView, Buffer,
    Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array, Uint32Array, Int32Array, Float32Array, Float64Array,
    Promise, Set, Map, Symbol, Reflect, Proxy, Error, TypeError, RangeError,
    document, location, performance: { now: () => Number(process.hrtime.bigint()) / 1e6 },
    requestAnimationFrame: () => 0,
    setTimeout: () => 0, clearTimeout: () => {},
    createCanvas,
    DOMPoint: globalThis.DOMPoint,
  };
  const window = globalThis;               // window.renderFrame = ... lands on host global, readable below
  sandbox.window = window;
  sandbox.globalThis = globalThis;
  const html = fs.readFileSync(path.join(pieceDir, 'index.html'), 'utf8');
  const m = html.match(/<script>([\s\S]*)<\/script>/);
  if (!m) throw new Error('no <script> block in ' + pieceDir + '/index.html');
  const ctx = vm.createContext(sandbox);
  vm.runInContext(m[1], ctx, { filename: path.join(pieceDir, 'piece.js') });
  const pick = (name) => globalThis[name] ?? sandbox[name] ?? null;
  return {
    TIMELINE: pick('TIMELINE'),
    renderFrame: pick('renderFrame'),
    renderBoard: pick('renderBoard'),
    renderAudioWav: pick('renderAudioWav'),
    canvas: main,
  };
}
export { createCanvas, GlobalFonts, Canvas };
