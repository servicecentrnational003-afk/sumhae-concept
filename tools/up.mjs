// Doubles the supplied photographs with ESRGAN inside headless Chrome
import http from 'http'; import fs from 'fs'; import puppeteer from 'puppeteer-core';
const root = process.cwd(), names = process.argv.slice(2);
const s = http.createServer((q, r) => { const p = root + decodeURIComponent(q.url.split('?')[0]); if (q.url == '/') { r.setHeader('content-type', 'text/html'); return r.end('<body>') } fs.readFile(p, (e, d) => { r.statusCode = e ? 404 : 200; if (p.endsWith('.js')) r.setHeader('content-type', 'text/javascript'); r.end(d) }) }).listen(0);
const u = `http://localhost:${s.address().port}/`;
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }); const g = await b.newPage(); g.on('pageerror', e => console.log('ERR', e.message)); g.on('console', m => m.type() == 'error' && console.log(m.text()));
await g.goto(u);
for (const f of ['node_modules/@tensorflow/tfjs/dist/tf.min.js', 'node_modules/@upscalerjs/esrgan-medium/dist/umd/models/esrgan-medium/src/x2/index.min.js', 'node_modules/upscaler/dist/browser/umd/upscaler.min.js']) await g.addScriptTag({ url: u + f });
console.log(await g.evaluate(async () => { await tf.ready(); return [tf.getBackend(), typeof Upscaler, Object.keys(window).filter(k => /esrgan/i.test(k)), (() => { const c = document.createElement('canvas').getContext('webgl2'), e = c.getExtension('WEBGL_debug_renderer_info'); return c.getParameter(e.UNMASKED_RENDERER_WEBGL) })()].join(' ') }));
if (names[0] == 'time') { console.log(await g.evaluate(async u => { const M = window[Object.keys(window).find(k => /esrgan/i.test(k))], U = new Upscaler({ model: { ...(M.default || M), path: u + 'node_modules/@upscalerjs/esrgan-medium/models/x2/model.json' } }), t = tf.zeros([1, 128, 128, 3]); const o = []; for (let i = 0; i < 3; i++) { const a = performance.now(); await U.upscale(t, { output: 'base64' }); o.push(performance.now() - a | 0) } return o.join(' ') }, u)); names.length = 0 }
for (const n of names) { const t = Date.now();
  const d = await g.evaluate(async (n, u) => { const M = window[Object.keys(window).find(k => /esrgan/i.test(k))]; window.U ??= new Upscaler({ model: { ...(M.default || M), path: u + 'node_modules/@upscalerjs/esrgan-medium/models/x2/model.json' } }); return U.upscale(u + 'ref/' + n + '.png', { patchSize: 128, padding: 8, output: 'base64' }) }, n, u);
  fs.writeFileSync(`ref/up/${n}.png`, Buffer.from(d.split(',')[1], 'base64')); console.log(n, Date.now() - t, 'ms') }
await b.close(); s.close();
