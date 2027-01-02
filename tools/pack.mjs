// Builds index.html, web images and the bundle
import fs from 'fs'; import sharp from 'sharp'; import { execSync } from 'child_process';
const s = JSON.parse(fs.readFileSync('img/sign.json')), r = d => d.replace(/\d+\.\d+/g, v => Math.round(v)), kit = JSON.parse(fs.readFileSync('ref/_kit.json'));
// where each item goes: x in vw, y in vh, turn in degrees, pace
const go = { fin1: '-20 38 -13 1.2', fin2: '-24 62 -20 1', suit: '-9 0 0 1', buoy: '14 -62 24 .9', belt: '-6 62 38 1.5', pack: '24 24 12 1.1', watch: '9 88 60 1.3', mask: '10 78 -30 1.1', snorkel: '24 58 40 1', band: '6 60 -50 1.4', clip: '16 50 70 1.2', strap: '14 34 16 1.5' };
const alt = { suit: 'Hooded wetsuit', fin1: 'Pair of carbon fins', buoy: 'Training buoy', belt: 'Weight belt', pack: 'Dry backpack', watch: 'Depth watch', mask: 'Low-volume mask', snorkel: 'Snorkel', clip: 'Nose clip' };
const im = Object.entries(kit).map(([k, b]) => `<img src="img/kit/${k}.webp" alt="${alt[k] || ''}" loading="lazy" style="left:${b[0]}%;top:${b[1]}%;width:${b[2]}%" data-go="${go[k]}">`).join('');
let h = fs.readFileSync('page.html', 'utf8').replace('%DARK%', r(s.dark)).replaceAll('%CYAN%', r(s.cyan)).replace('%WORD%', r(s.word)).replace('%KIT%', im);
h = h.replace(/(<span class="t" aria-hidden="true">|<span aria-hidden="true">)(Below |the |noise)<\/span>/g, (_, o, w) => o + [...w.trim()].map(c => `<i>${c}</i>`).join('') + (w.endsWith(' ') ? ' ' : '') + '</span>');
fs.writeFileSync('index.html', h);
fs.writeFileSync('img/icon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-160 -60 2000 2000"><rect x="-160" y="-60" width="2000" height="2000" rx="300" fill="#e8f5f5"/><path fill="#091b29" fill-rule="evenodd" d="${r(s.dark)}"/><path fill="#00c2cb" fill-rule="evenodd" d="${r(s.cyan)}"/></svg>`);
await Promise.all(['dive', 'tank', 'swim', 'building', 'fin'].map(n => { const f = n == 'swim' ? 'ref/swim-clean.png' : fs.existsSync(`ref/up/${n}.png`) ? `ref/up/${n}.png` : `ref/${n}.png`; return sharp(f).resize(2560, null, { kernel: 'lanczos3' }).webp({ quality: 82 }).toFile(`img/${n}.webp`) }));
execSync('npx esbuild src/main.js --bundle --minify --format=iife --target=es2020 --outfile=app.js', { stdio: 'inherit' }); console.log(fs.statSync('index.html').size);

// One self-contained file that opens with a double click
const mt = { webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2' }, b64 = f => `data:${mt[f.split('.').pop()]};base64,${fs.readFileSync(f).toString('base64')}`, pix = Object.fromEntries(['mark.png', 'dive.webp', 'tank.webp', 'swim.webp', 'building.webp', 'fin.webp'].map(f => ['img/' + f, b64('img/' + f)]));
let one = h.replace(/<link rel="preload"[^>]*>\n/, '').replace(/fonts\/[\w-]+\.woff2/g, b64).replace(/img\/(kit\/\w+\.webp|icon\.svg)/g, m => b64(m)); one = one.replace('<script src="app.js" defer></script>', () => `<script>window.PIX=${JSON.stringify(pix)}</script><script>${fs.readFileSync('app.js', 'utf8').replaceAll('</script', '<\\/script')}</script>`);
fs.writeFileSync('SUMHAE.html', one); console.log('single file', (fs.statSync('SUMHAE.html').size / 1e6).toFixed(1), 'MB');
