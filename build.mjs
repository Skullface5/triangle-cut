// build.mjs — assemble <piece>/index.html from parts + kit + style kit (Chrome-free port of tools/build.mjs).
// Same default order and injection contract as the original; assets (base64), beats.json, voice.json supported.
//   usage: node build.mjs <piece dir> [--src /path/to/animate-src]
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
if (!argv[0]) { console.error('usage: node build.mjs <piece dir> [--src <animate-src dir>]'); process.exit(2); }
const SRC = argv.includes('--src') ? argv[argv.indexOf('--src') + 1] : '/home/Alucard/clip-lab/animate-src';
const ROOT = path.resolve(argv[0]);
const meta = fs.existsSync(path.join(ROOT, 'piece.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'piece.json'), 'utf8')) : {};
const styleName = meta.style || 'cut-paper';

const DEFAULT = ['src/head.html', 'kit/core.js', 'style', 'src/scenes.js', 'src/bridges.js', 'kit/morph.js', 'kit/board.js', 'kit/score-head.js', 'src/score.js', 'kit/score-tail.js'];
function resolvePart(p) {
  if (p === 'style') return path.join(SRC, `styles__${styleName}__kit.js`);
  if (p.startsWith('kit/')) return path.join(SRC, 'kit__' + p.slice(4));
  return path.join(ROOT, p);
}
let out = '';
for (const p of DEFAULT) {
  const file = resolvePart(p);
  if (!fs.existsSync(file)) { console.error('missing part:', p, '->', file); process.exit(1); }
  out += fs.readFileSync(file, 'utf8').replace(/\s*$/, '\n') + '\n';
}
const sm = out.match(/<script>([\s\S]*)<\/script>/);
if (!sm) { console.error('no <script> block after concatenation'); process.exit(1); }
let code = sm[1];
if (!/\bconst STYLE\s*=/.test(code)) { console.error('style kit missing STYLE hooks'); process.exit(1); }
const bad = code.split('\n').map((l, i) => [i + 1, l]).filter(([, l]) => /data:[a-z]+\/|https?:\/\//i.test(l));
if (bad.length) { console.error('forbidden (data:/http):', bad.slice(0, 5).map(([n, l]) => `${n}: ${l.trim().slice(0, 80)}`).join(' | ')); process.exit(1); }

// ---- injections (same contract as upstream build.mjs) ----
const inject = [];
const beatsFile = path.join(ROOT, 'beats.json');
if (fs.existsSync(beatsFile)) inject.push(`// beats.json\nconst BEATS = ${JSON.stringify(JSON.parse(fs.readFileSync(beatsFile, 'utf8')))};`);
const voiceFile = path.join(ROOT, 'voice.json');
if (fs.existsSync(voiceFile)) inject.push(`// voice.json\nconst VOICE = ${JSON.stringify(JSON.parse(fs.readFileSync(voiceFile, 'utf8')))};`);
const ASSET_DIR = path.join(ROOT, 'assets');
const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml' };
const assetFiles = fs.existsSync(ASSET_DIR) ? fs.readdirSync(ASSET_DIR).filter((n) => MIME[n.split('.').pop().toLowerCase()]) : [];
let assetBytes = 0;
if (assetFiles.length) {
  const src = {};
  for (const n of assetFiles) { const b = fs.readFileSync(path.join(ASSET_DIR, n)); assetBytes += b.length; src[n] = `data:${MIME[n.split('.').pop().toLowerCase()]};base64,` + b.toString('base64'); }
  inject.push(`const ASSETS = {};\nwindow.ASSETS_READY = Promise.all(Object.entries(${JSON.stringify(src)}).map(([k, u]) => { const i = new Image(); i.src = u; ASSETS[k] = i; return i.decode(); }));`);
}
if (inject.length) {
  const idx = code.indexOf('"use strict";');
  const atAbs = idx >= 0 ? idx + '"use strict";'.length : 0;
  code = code.slice(0, atAbs) + '\n' + inject.join('\n') + code.slice(atAbs);
}
// upstream build.mjs ends with a vm syntax check — do the same
try { new (await import('node:vm')).Script(code, { filename: 'index.html' }); } catch (e) { console.error('syntax error:', e.message); process.exit(1); }
const html = `<!doctype html><html><head><meta charset="utf-8"><title>${(meta.title || 'piece').replace(/</g, '')}</title></head><body><canvas id="c" width="1080" height="1920"></canvas><script>${code}</script></body></html>`;
fs.writeFileSync(path.join(ROOT, 'index.html'), html);
const extras = [
  fs.existsSync(beatsFile) ? 'beats.json' : null,
  fs.existsSync(voiceFile) ? 'voice.json' : null,
  assetFiles.length ? `${assetFiles.length} asset(s), ${(assetBytes / 1e6).toFixed(1)} MB` : null,
].filter(Boolean);
console.log(`built ${path.join(ROOT, 'index.html')}: ${code.split('\n').length} lines from ${DEFAULT.length} parts (style: ${styleName})${extras.length ? ' + ' + extras.join(' + ') : ''}; syntax ok; no external assets`);
