// Splits the supplied mark into S body, cyan strokes and diver
import sharp from 'sharp'; import fs from 'fs';
const S = 4, { data, info } = await sharp('ref/logo.png').removeAlpha().extract({ left: 100, top: 150, width: 420, height: 470 }).resize(420 * S, 470 * S, { kernel: 'lanczos3' }).raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, N = W * H, ink = new Uint8Array(N), cy = new Uint8Array(N);
for (let i = 0; i < N; i++) { const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2]; if (r < 120) { ink[i] = 1; if (g > 122) cy[i] = 1 } }
const lab = new Int32Array(N), st = []; let n = 0; const info2 = [];
for (let i = 0; i < N; i++) if (ink[i] && !lab[i]) { n++; let c = 0, x0 = W, x1 = 0, y0 = H, y1 = 0; st.push(i); lab[i] = n; while (st.length) { const j = st.pop(), x = j % W, y = j / W | 0; c++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); for (const k of [j - 1, j + 1, j - W, j + W]) if (ink[k] && !lab[k]) { lab[k] = n; st.push(k) } } info2.push([n, c, x0, y0, x1, y1]) }
console.log(W, H, info2.filter(a => a[1] > 60).map(a => a.join(' ')).join('\n'));
fs.writeFileSync('ref/_lab.json', JSON.stringify({ W, H })); 
const pal = [[0,0,0],[255,0,0],[0,160,0],[0,0,255],[255,160,0],[200,0,200],[0,180,180],[120,120,0],[90,90,90]];
const o = Buffer.alloc(N * 3, 255); for (let i = 0; i < N; i++) if (lab[i]) { const p = pal[lab[i] % 9]; const m = cy[i] ? .5 : 1; for (let c = 0; c < 3; c++) o[i * 3 + c] = 255 - (255 - p[c]) * m }
await sharp(o, { raw: { width: W, height: H, channels: 3 } }).resize(800).png().toFile('ref/_lab.png');
// Distance fields (R: waves, G: cyan strokes, B: diver) stay sharp at any zoom
const DV = info2.sort((a, b) => a[2] - b[2])[0][0];
const waves = new Uint8Array(N), diver = new Uint8Array(N); for (let i = 0; i < N; i++) if (lab[i]) (lab[i] == DV ? diver : waves)[i] = 1;
function edt(m) { const I = 1e12, f = new Float64Array(N); for (let i = 0; i < N; i++) f[i] = m[i] ? 0 : I;
  const L = Math.max(W, H), v = new Int32Array(L), z = new Float64Array(L + 1), t = new Float64Array(L);
  const run = (o, s, n) => { let k = 0; for (let q = 0; q < n; q++) t[q] = f[o + q * s]; v[0] = 0; z[0] = -I; z[1] = I; for (let q = 1; q < n; q++) { let p; do { p = v[k]; var x = ((t[q] + q * q) - (t[p] + p * p)) / (2 * q - 2 * p) } while (x <= z[k] && --k >= 0); k++; v[k] = q; z[k] = x; z[k + 1] = I } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; f[o + q * s] = (q - v[k]) ** 2 + t[v[k]] } };
  for (let x = 0; x < W; x++) run(x, W, H); for (let y = 0; y < H; y++) run(y * W, 1, W); return f }
const spread = 26, out = Buffer.alloc(N * 3); let deep = [0];
for (const [c, m0] of [waves, cy, diver].entries()) { const sm = await sharp(Buffer.from(m0.map(v => v * 255)), { raw: { width: W, height: H, channels: 1 } }).blur(5).extractChannel(0).raw().toBuffer(), m = Uint8Array.from(sm, v => v > 127 ? 1 : 0); const a = edt(m), b = edt(m.map(v => 1 - v)); for (let i = 0; i < N; i++) { const d = Math.sqrt(b[i]) - Math.sqrt(a[i]); if (!c && d > deep[0]) deep = [d, (i % W) / W, (i / W | 0) / H]; out[i * 3 + c] = Math.max(0, Math.min(255, 127.5 + d / spread * 127.5)) } }
console.log('deepest', deep); await sharp(out, { raw: { width: W, height: H, channels: 3 } }).blur(2.2).resize(W / 2, H / 2).png().toFile('img/mark.png');
// Vector version for the header, footer and favicon
import potrace from 'potrace'; const tr = async (m, w, h, turd = 40) => { const b = await sharp(Buffer.from(m.map(v => v ? 0 : 255)), { raw: { width: w, height: h, channels: 1 } }).png().toBuffer(); return new Promise((ok, no) => potrace.trace(b, { turdSize: turd, optTolerance: .6 }, (e, s) => e ? no(e) : ok(s.match(/ d="([^"]+)"/)[1].replace(/(\d+\.\d)\d+/g, '$1')))) };
const dark = ink.map((v, i) => v && !cy[i] ? 1 : 0);
const w = await sharp('ref/logo.png').removeAlpha().extract({ left: 530, top: 320, width: 730, height: 130 }).resize(2920, 520, { kernel: 'lanczos3' }).greyscale().raw().toBuffer(); const word = await tr(Uint8Array.from(w, v => v < 130 ? 1 : 0), 2920, 520);
fs.writeFileSync('img/sign.json', JSON.stringify({ W, H, dark: await tr(dark, W, H), cyan: await tr(cy, W, H), diver: await tr(diver, W, H), word })); console.log(fs.statSync('img/sign.json').size);
