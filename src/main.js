import { sea } from './sea.js'; import { book } from './book.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, seg = (p, a, b) => cl((p - a) / (b - a)), ss = (p, a, b) => { p = seg(p, a, b); return p * p * (3 - 2 * p) };
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, canvas = $('#sea');
let gl; try { gl = sea(canvas) } catch (e) { console.error(e) } if (!gl) root.classList.add('flat');
let W, H, tall, headTop = .56, box = {}, dirty = 1; const ids = ['open', 'press', 'tank', 'up', 'kit', 'fin', 'hold'];

// "Breath" shrinks the way air does: its width is 1 / (1 + depth / 10) of the width at the surface
const word = $('#word'), wide = { at: [] };
function measure() { word.style.transform = ''; word.style.fontSize = '100px'; wide.at = []; for (let w = 50; w <= 150; w += 5) { word.style.fontVariationSettings = `"wdth" ${w}`; wide.at.push(word.offsetWidth) }
  const room = W - 2 * parseFloat(getComputedStyle($('#press .in')).paddingLeft), fs = room / wide.at.at(-1) * 100; wide.fs = fs; wide.room = room; word.style.fontSize = fs + 'px' }
function squeeze(f) { const need = f * wide.at.at(-1); let i = wide.at.findIndex(v => v >= need); let w, s = 1; if (i <= 0) { w = 50; s = Math.min(1, need / wide.at[0]) } else w = 45 + 5 * (i + (need - wide.at[i - 1]) / (wide.at[i] - wide.at[i - 1])); word.style.fontVariationSettings = `"wdth" ${w.toFixed(1)}`; word.style.transform = s < 1 ? `scaleX(${s.toFixed(3)})` : '' }

function size() { W = innerWidth; H = innerHeight; tall = W / H < .9; const d = Math.min(devicePixelRatio || 1, 1.5); gl && gl.size(Math.round(W * d), Math.round($('#view').offsetHeight * d)); for (const id of ids) { const e = $('#' + id), r = e.getBoundingClientRect(); box[id] = [r.top + scrollY, e.offsetHeight] } measure(); headTop = $('#open h1').offsetTop / H; dirty = 1 }

const AR = 1680 / 1880, DEEP = [.3274, .7606], letters = $$('#open h1 i');
const mark = (x, y, h) => [x - h * AR / 2, y - h / 2, h * AR, h];
let y = scrollY, vel = 0, hold = { fill: 0 }, last = performance.now(), depthWas, act = -1;
function scene(t) {
  const at = id => (y - box[id][0]) / (box[id][1] - H), a = W / H; let id = 'open'; for (const k of ids) if (y >= box[k][0] - (k == 'fin' || k == 'hold' ? H : 0)) id = k; const p = at(id);
  if (id == 'open') { // the diver leaves the mark, then the camera goes through the wave
    const z = ss(p, .13, 1), h0 = tall ? Math.min(.6, a * .98, headTop - .1) : Math.min(.86, a * .5), h = h0 * Math.pow(34, z * z * (3 - 2 * z) * .55 + z * .45), m0 = tall ? mark(a / 2, .09 + (headTop - .1) / 2, h0) : mark(a * .725, .52, h0);
    const f = [m0[0] + DEEP[0] * m0[2], m0[1] + DEEP[1] * m0[3]], k = ss(z, 0, .62), X = mix(f[0], a / 2, k), Y = mix(f[1], .5, k);
    const q = seg(p, .02, .5); return { kind: 0, a: 'dive', ca: [mix(.5, tall ? .6 : .5, z), mix(.45, .5, z), mix(1.5, 1, z)], mk: [X - DEEP[0] * h * AR, Y - DEEP[1] * h, h * AR, h], open: z, dive: q * q * 2.1, kick: mix(.011, .034, seg(p, 0, .12)), ink: 1 - z, wet: 1 } }
  if (id == 'press') { const d = ss(p, .04, .8), e = seg(p, .86, 1); const s = { a: 'dive', ca: [mix(tall ? .6 : .5, .47, d), mix(.5, .66, d), mix(1, 1.42, d)], deep: d * .62, open: 1 + d * 3 }; return e > 0 ? { ...s, kind: 1, b: 'tank', cb: tank(0), lvl: e } : { ...s, kind: 3 } }
  if (id == 'tank') { const e = ss(p, .9, 1); return { kind: 3, a: 'tank', ca: tank(p), shade: tall ? 0 : .72 * ss(p, 0, .06) * (1 - e), flash: e, open: 5 + p * 4 } }
  if (id == 'up') { const l = ss(p, .38, .82), s = { a: 'swim', ca: [tall ? .665 : .5, mix(.62, .3, seg(p, 0, .8)), 1.22], flash: 1 - ss(p, 0, .12), open: 9 - p * 4 }; return l > 0 ? { ...s, kind: 2, b: 'building', cb: [tall ? mix(.2, .6, ss(p, .52, .8)) : .5, .5, mix(1.16, 1, seg(p, .4, 1))], lvl: mix(-.08, 1.1, l) } : { ...s, kind: 3 } }
  if (id == 'fin') return { kind: 4, a: 'fin', ca: [tall ? .66 : .5, .5, 1.12], wet: 0, bend: cl(vel * .0011, -.045, .045) + (still ? 0 : .006) };
  if (id == 'hold') { const e = ss((y - box.hold[0] + H) / H, .25, 1), h = tall ? Math.min(.5, a * .84) : Math.min(.84, a * .47); return { kind: 5, a: 'swim', ca: [.45, .3, 1.5], mk: mark(tall ? a / 2 : a * .27, (tall ? .33 : .52) + Math.min(0, (box.hold[0] - y) / H), h), dive: (e - 1) * 1.7, kick: .034 - .024 * e, fill: hold.fill, deep: .1 } }
  return null }
const wideStops = [.36, .5, .62, .72], tallStops = [.42, .56, .74, .95];
function tank(p) { const stops = tall ? tallStops : wideStops, z = tall ? 1.55 : 1.7, q = cl((p - .06) / .8) * 3, i = Math.min(2, q | 0), f = ss(q - i, .28, .72), e = ss(p, .88, 1); return [tall ? .512 : .42, mix(mix(stops[i], stops[i + 1], f), .1, e), mix(z, 2.3, e), tall ? .3 : 0] }

const arts = $$('#tank article'), marksY = [.378, .513, .69, .927], items = $$('#kit img').map(e => [e, ...e.dataset.go.split(' ').map(Number)]);
function dom(t) {
  const at = id => (y - box[id][0]) / (box[id][1] - H);
  let p = at('open'); if (p < 1.2) { letters.forEach((e, i) => { const k = ss(p, .02 + (letters.length - i) * .011, .3 + (letters.length - i) * .011); e.style.fontVariationSettings = `"wght" ${mix(860, 100, k).toFixed(0)},"wdth" ${mix(112, 52, k).toFixed(0)}`; e.style.opacity = 1 - ss(k, .72, 1) }); $('#open .sub').style.opacity = 1 - seg(p, .04, .14); $('#open .in').inert = p > .3 }
  root.classList.toggle('dark', p > .58 && !(at('up') > .46 && y < box.fin[0] - 60) );
  p = at('press'); if (p > -.4 && p < 1.4) { const d = ss(p, .04, .8) * 20; squeeze(1 / (1 + d / 10)); const m = Math.round(d); if (m !== depthWas) { depthWas = m; $('#deep b').textContent = m; $('#deep > span:last-child').textContent = m < 1 ? 'A full breath' : Math.round(100 / (1 + m / 10)) + '% as wide' } $('#press .in').style.opacity = ss(p, -.12, .02) * (1 - ss(p, .84, .9)); $$('#press p').forEach((e, i) => e.classList.toggle('on', i == (d < 4 ? 0 : d < 15 ? 1 : 2))) }
  p = at('tank'); if (p > -.3 && p < 1.3) { const c = tank(p), z = gl ? gl.cam('tank', c) : [.42, .5, .3, .3], i = p > .9 ? -1 : cl(Math.round(cl((p - .06) / .8) * 3), 0, 3); if (!tall) arts.forEach((e, k) => { const v = (marksY[k] - z[1]) / (2 * z[3]) + .5; e.style.transform = `translateY(${v * H}px)`; e.style.opacity = ss(v, .13, .2) }); else arts.forEach(e => (e.style.transform = '', e.style.opacity = '')); if (i != act) { act = i; arts.forEach((e, k) => { e.classList.toggle('on', k == i); e.querySelector('a').tabIndex = k == i ? 0 : -1 }) } $('#tank .in').style.opacity = ss(p, 0, .05) * (1 - ss(p, .88, .93)) }
  p = at('up'); if (p > -.2 && p < 1.4) { $('#breathe').style.opacity = ss(p, .08, .16) * (1 - ss(p, .4, .52)); $('#shore').style.opacity = ss(p, .72, .84); $('#shore').style.visibility = p > .6 ? 'visible' : 'hidden' }
  p = at('kit'); if (p > -.6 && p < 1.3) { const k = still ? ss(p, .2, .21) : ss(p, .1, .84); for (let [e, x, yy, r, s] of items) { if (tall && e.alt == 'Hooded wetsuit') x = 58, yy = H < 800 ? 45 : 38; const q = Math.pow(k, s || 1), b = still || e.alt == 'Hooded wetsuit' ? 0 : Math.sin(t * .8 + x) * .35 * q; e.style.transform = `translate3d(${x * q}vw,${yy * q + b}vh,0) rotate(${r * q}deg)` } root.style.setProperty('--say', ss(p, .5, .72)) }
}
function frame(now) { requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; const to = scrollY, was = y; y = still || Math.abs(to - y) > 2.5 * H ? to : y + (to - y) * (1 - Math.exp(-dt * 9)); if (Math.abs(to - y) < .3) y = to; vel = mix(vel, (y - was) / Math.max(dt, .004) / 60, .12); const f = hold.tick && hold.tick(dt);
  const t = still ? 2 : now / 1000, moved = y != was || dirty || f; if (moved || (y > box.kit[0] - H && y < box.fin[0])) dom(t); const s = scene(t); canvas.style.visibility = s ? 'visible' : 'hidden'; if (s && gl && (moved || !still) && gl.tex.mark && gl.tex[s.a] && !document.hidden) gl.draw(s, t % 600); dirty = 0 }
async function start() { await document.fonts.load('italic 800 100px Anybody'); size(); hold = book({ still, touch: () => dirty = 1, y: () => y - box.hold[0] });
  if (gl) { await Promise.all([gl.load('mark', 'img/mark.png'), gl.load('dive', 'img/dive.webp')]); root.classList.add('ready') } requestAnimationFrame(frame); if (gl) for (const n of ['tank', 'swim', 'building', 'fin']) gl.load(n, `img/${n}.webp`).then(() => dirty = 1).catch(() => {}) }
addEventListener('resize', size); addEventListener('load', size); new ResizeObserver(() => box.open && size()).observe($('main'));
start();
