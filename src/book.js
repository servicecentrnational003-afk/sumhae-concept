// Booking: hold the mark for as long as you hold your breath
export function book({ still, touch, y }) {
  const $ = s => document.querySelector(s), btn = $('#lung'), say = $('#time'), hint = $('#hint'), form = $('#hold form'), h = { fill: 0 }; let on = false, s = 0, shown = -1;
  const FULL = 90, names = ['First breath, 5 m', 'Open water, 10 m', 'Free fall, 15 m', 'Full tank, 20 m'], cost = [120000, 260000, 390000, 520000];
  const clock = v => `${v / 60 | 0}:${String(Math.floor(v % 60)).padStart(2, '0')}`;
  const down = e => { if (on) return; on = true; s = 0; btn.classList.add('on'); hint.textContent = 'Let go when you need air.'; touch() };
  const up = () => { if (!on) return; on = false; btn.classList.remove('on'); if (s < 3) { hint.textContent = 'Sit down, breathe in, then press the mark and keep holding.'; say.textContent = '0:00'; return }
    const n = s < 25 ? 0 : s < 60 ? 1 : 2; form.depth[n].checked = true; total(); hint.textContent = `${Math.floor(s)} seconds on dry land. We would start you on “${names[n].split(',')[0]}”; the instructor has the last word.` };
  btn.addEventListener('pointerdown', e => { if (e.button) return; try { btn.setPointerCapture(e.pointerId) } catch {} down() }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) btn.addEventListener(n, up);
  btn.addEventListener('keydown', e => { if (e.key == ' ' || e.key == 'Enter') { e.preventDefault(); if (!e.repeat) down() } }); btn.addEventListener('keyup', e => { if (e.key == ' ' || e.key == 'Enter') up() }); btn.addEventListener('contextmenu', e => e.preventDefault());
  h.tick = dt => { if (on) s += dt; const to = on || s >= 3 ? Math.min(1, s / FULL) : 0, w = h.fill; h.fill += (to - h.fill) * (still ? 1 : Math.min(1, dt * 5)); if (Math.abs(to - h.fill) < .0004) h.fill = to; const v = Math.floor(s); if (v != shown && (on || s >= 3)) { shown = v; say.textContent = clock(v) } return h.fill != w };
  // the next ten mornings
  const days = $('#days'), f = (d, o) => new Intl.DateTimeFormat('en-GB', o).format(d); for (let i = 1; i <= 10; i++) { const d = new Date(); d.setDate(d.getDate() + i); days.insertAdjacentHTML('beforeend', `<label><input type="radio" name="day" value="${f(d, { weekday: 'long', day: 'numeric', month: 'long' })}"${i == 1 ? ' checked' : ''}><span><b>${d.getDate()}</b>${f(d, { weekday: 'short' })}</span></label>`) }
  const total = () => { const i = [...form.depth].findIndex(e => e.checked); $('#cost').textContent = '₩' + cost[i].toLocaleString('en-US'); $('#sent').textContent = ''; return i }; form.addEventListener('change', total); total();
  form.addEventListener('submit', e => { e.preventDefault(); $('#sent').textContent = `${names[total()]}, ${form.day.value}. SUMHAE is a design concept, so nothing was booked or sent.` });
  document.querySelectorAll('[data-depth]').forEach(a => a.addEventListener('click', () => { form.depth[+a.dataset.depth].checked = true; total() }));
  return h }
