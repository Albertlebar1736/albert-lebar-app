/* Dashboard "Progress" section (Albert, Dec 8): five boxes (App changes, New orders, New customers, Stock pieces added,
   Website visitors) with a total and a mini graph, and one big graph of the ticked boxes.
   Graph: Line / Bars / Area / Grid. Period: 7 days / 30 days / 3 months / 6 months / 12 months.
   Reads only (created_at dates); nothing is created, changed or deleted. The last choice is remembered in this browser.
   A box shows only for people allowed to see that data (same rules as the database). */
(() => {
const view = document.getElementById('view');
if (!view || !window.supabase) return;
const db = window.supabase.createClient('https://fwzholwhnxgzjnrtidhv.supabase.co', 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-');
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const SERIES = [
  {k: 'changes', l: 'App changes', c: '#8A7A3A', t: 'app_changes', area: 'admin'},
  {k: 'orders', l: 'New orders', c: '#2F5D3A', t: 'orders', area: 'Customers'},
  {k: 'customers', l: 'New customers', c: '#2E5A86', t: 'customers', area: 'Customers'},
  {k: 'pieces', l: 'Stock pieces added', c: '#C26A2E', t: 'item_pieces', area: 'Inventory'},
  {k: 'visitors', l: 'Website visitors', c: '#6B4FA0', t: null, area: null}];
const PERIODS = [['7d', '7 days'], ['30d', '30 days'], ['3m', '3 months'], ['6m', '6 months'], ['12m', '12 months']];
const TYPES = ['Line', 'Bars', 'Area', 'Grid'];
const KEY = 'al_progress';
let P = {ticks: ['orders', 'customers', 'pieces'], type: 'Line', period: '30d'};
try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && Array.isArray(s.ticks)) P = Object.assign(P, s); } catch (e) {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} };
const D = {rows: {}, can: null, at: 0, period: ''};

document.head.insertAdjacentHTML('beforeend', `<style>
.prg{margin-top:22px}
.prg .ph{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:0 0 14px}
.prg .ph h2{margin:0;font-size:16px}
.prg .ph .rng{color:var(--mute);font-size:14px}
.prg .ph .hint{color:var(--mute);font-size:13px;margin-left:auto}
.prg .bx{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin-bottom:16px}
.prg .b{position:relative;border:1px solid var(--line);border-radius:10px;background:#fff;padding:12px 14px 10px;cursor:pointer;text-align:left;font:inherit;color:inherit;display:grid;gap:2px;min-width:0}
.prg .b:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
.prg .b.on{border:2px solid var(--sc);padding:11px 13px 9px}
.prg .b small{font-size:13px;color:var(--mute);padding-right:30px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.prg .b b{font:600 30px/1.1 'Cormorant Garamond',Georgia,serif;font-variant-numeric:lining-nums tabular-nums;color:var(--ink)}
.prg .b svg.sp{display:block;width:100%;height:34px;margin-top:4px}
.prg .b .tk{position:absolute;top:10px;right:10px;width:22px;height:22px;border-radius:5px;border:2px solid var(--sc);background:#fff;display:flex;align-items:center;justify-content:center;color:transparent}
.prg .b.on .tk{background:var(--sc);color:#fff}
.prg .b.nd{border:1.5px dashed #c6cbc4;background:#fafbf9;cursor:default;color:var(--mute)}
.prg .b.nd b{font:500 15px Inter,system-ui,sans-serif;color:var(--mute);margin-top:8px}
.prg .b.nd .tk{border-color:#c6cbc4}
.prg .cv{position:relative;border:1px solid var(--line);border-radius:10px;background:#fff;padding:12px 12px 6px}
.prg .cv svg{display:block;width:100%}
.prg .cv .emp{padding:50px 10px;text-align:center;color:var(--mute)}
.prg .gg{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
.prg .gg .gc{border:1px solid var(--line);border-radius:8px;padding:8px 8px 2px}
.prg .gg .gc p{margin:0 4px 2px;font-size:13px;font-weight:600}
.prg .tip{position:absolute;pointer-events:none;background:#141414;color:#fff;border-radius:8px;padding:8px 10px;font-size:13px;line-height:1.5;white-space:nowrap;z-index:5;box-shadow:0 6px 18px rgba(0,0,0,.2)}
.prg .tip i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:6px}
.prg .tip b{font-weight:600;margin-left:8px;float:right}
.prg .ctl{display:flex;gap:18px;flex-wrap:wrap;align-items:center;margin-top:12px}
.prg .ctl span{font-size:13px;color:var(--mute);margin-right:6px}
.prg .seg{display:inline-flex;border:1px solid var(--line);border-radius:8px;overflow:hidden;background:#fff}
.prg .seg button{border:0;background:none;padding:0 12px;min-height:36px;font:500 13px Inter,system-ui,sans-serif;color:var(--ink);cursor:pointer}
.prg .seg button+button{border-left:1px solid var(--line)}
.prg .seg button.on{background:#2F5D3A;color:#fff}
.prg .note{margin:10px 2px 0;font-size:12px;color:var(--mute)}
@media(max-width:1000px){.prg .bx{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:600px){.prg .bx{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.prg .ph .hint{margin-left:0;width:100%}.prg .ctl{gap:10px}.prg .ctl>div{width:100%;display:grid;gap:6px}.prg .seg{display:flex;width:100%}.prg .seg button{flex:1 1 0;padding:0 2px;font-size:12.5px;white-space:nowrap}}
</style>`);

/* ---------- periods and buckets ---------- */
const day0 = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
function buckets(per) {
  const today = day0(new Date()), out = [];
  if (per === '7d' || per === '30d') {
    const n = per === '7d' ? 7 : 30;
    for (let i = n - 1; i >= 0; i--) { const s = new Date(today); s.setDate(s.getDate() - i); const e = new Date(s); e.setDate(e.getDate() + 1); out.push({s, e, l: s.toLocaleDateString('en-GB', {day: 'numeric', month: 'short'})}); }
  } else if (per === '3m') {
    const s0 = new Date(today); s0.setDate(s0.getDate() - s0.getDay() - 12 * 7);   // 13 weeks, Sunday to Saturday
    for (let i = 0; i < 13; i++) { const s = new Date(s0); s.setDate(s.getDate() + i * 7); const e = new Date(s); e.setDate(e.getDate() + 7); out.push({s, e, l: s.toLocaleDateString('en-GB', {day: 'numeric', month: 'short'}), week: 1}); }
  } else {
    const n = per === '6m' ? 6 : 12;
    for (let i = n - 1; i >= 0; i--) { const s = new Date(today.getFullYear(), today.getMonth() - i, 1); const e = new Date(s.getFullYear(), s.getMonth() + 1, 1); out.push({s, e, l: s.toLocaleDateString('en-GB', {month: 'short', year: n === 12 && (i === n - 1 || s.getMonth() === 0) ? '2-digit' : undefined})}); }
  }
  return out;
}
const fmtR = (a, b) => { const o = {day: 'numeric', month: 'short'}; return a.toLocaleDateString('en-GB', a.getFullYear() === b.getFullYear() ? o : {...o, year: 'numeric'}) + ' – ' + b.toLocaleDateString('en-GB', {...o, year: 'numeric'}); };

/* ---------- data (read only) ---------- */
async function rights() {
  if (D.can) return D.can;
  const ask = async a => { try { const {data, error} = await db.rpc('sees', {area: a}); return error ? null : !!data; } catch (e) { return null; } };
  const [adm, cus, inv] = await Promise.all([db.rpc('is_owner').then(r => !!r.data, () => false), ask('Customers'), ask('Inventory')]);
  /* before the server rules existed (no sees()), everyone signed in could read these tables */
  D.can = {admin: adm, Customers: cus === null ? true : cus, Inventory: inv === null ? true : inv};
  return D.can;
}
async function load() {
  const per = P.period, bk = buckets(per), from = bk[0].s.toISOString();
  if (D.period === per && Date.now() - D.at < 5 * 60 * 1000) return;
  const can = await rights();
  const q = async s => {
    if (!s.t || !(s.area === 'admin' ? can.admin : can[s.area])) return null;
    let r = db.from(s.t).select('created_at').gte('created_at', from);
    if (s.t === 'item_pieces') r = r.is('deleted_at', null);
    const {data, error} = await r.limit(20000);
    return error ? null : (data || []).map(x => new Date(x.created_at));
  };
  const res = await Promise.all(SERIES.map(q));
  SERIES.forEach((s, i) => { D.rows[s.k] = res[i]; });
  D.period = per; D.at = Date.now();
}
const counts = (k, bk) => { const r = D.rows[k]; if (!r) return null; return bk.map(b => r.filter(d => d >= b.s && d < b.e).length); };

/* ---------- drawing ---------- */
const TICK = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const spark = (vals, c) => {
  if (!vals || !vals.length) return '';
  const W = 160, H = 34, mx = Math.max(1, ...vals), st = vals.length > 1 ? W / (vals.length - 1) : W;
  const pts = vals.map((v, i) => `${(i * st).toFixed(1)},${(H - 3 - (v / mx) * (H - 8)).toFixed(1)}`).join(' ');
  return `<svg class="sp" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><polyline points="0,${H} ${pts} ${W},${H}" fill="${c}" fill-opacity=".12" stroke="none"/><polyline points="${pts}" fill="none" stroke="${c}" stroke-width="1.8" vector-effect="non-scaling-stroke"/></svg>`;
};
/* top of the axis: 4 equal whole-number steps */
const nice = m => { const raw = Math.max(1, m / 4), p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p, st = Math.max(1, (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p); return Math.ceil(st) * 4; };
function chart(series, bk, type, W, H, small) {
  const L = small ? 26 : 34, R = 8, T = 8, B = small ? 18 : 24, iw = W - L - R, ih = H - T - B;
  const n = bk.length, mx = nice(Math.max(1, ...series.flatMap(s => s.v)));
  const x = i => L + (n === 1 ? iw / 2 : (type === 'Bars' ? (i + .5) * iw / n : i * iw / (n - 1)));
  const y = v => T + ih - (v / mx) * ih;
  let g = '';
  for (let j = 0; j <= 4; j++) { const v = mx * j / 4, yy = y(v); g += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" stroke="#e6ece4"/><text x="${L - 6}" y="${yy + 4}" text-anchor="end" font-size="${small ? 10 : 11}" fill="#6b7569">${Math.round(v)}</text>`; }
  const every = Math.ceil(n / (small ? 4 : (W < 500 ? 5 : 9)));
  bk.forEach((b, i) => { if (i % every === 0 || i === n - 1) g += `<text x="${x(i)}" y="${H - 6}" text-anchor="${n > 1 && i === n - 1 && type !== 'Bars' ? 'end' : n > 1 && i === 0 && type !== 'Bars' ? 'start' : 'middle'}" font-size="${small ? 10 : 11}" fill="#6b7569">${h(b.l)}</text>`; });
  if (type === 'Bars') {
    const gw = iw / n * .74, bw = gw / Math.max(1, series.length);
    series.forEach((s, si) => s.v.forEach((v, i) => { const x0 = L + i * iw / n + (iw / n - gw) / 2 + si * bw; g += `<rect x="${x0.toFixed(1)}" y="${y(v).toFixed(1)}" width="${Math.max(1, bw - 1).toFixed(1)}" height="${(T + ih - y(v)).toFixed(1)}" rx="1.5" fill="${s.c}"/>`; }));
  } else {
    series.forEach(s => {
      const pts = s.v.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
      if (type === 'Area') g += `<polygon points="${x(0).toFixed(1)},${T + ih} ${pts} ${x(n - 1).toFixed(1)},${T + ih}" fill="${s.c}" fill-opacity=".16"/>`;
      g += `<polyline points="${pts}" fill="none" stroke="${s.c}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`;
      if (n <= 31) s.v.forEach((v, i) => { g += `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="${small ? 2 : 2.8}" fill="#fff" stroke="${s.c}" stroke-width="1.8"/>`; });
    });
  }
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${h(series.map(s => s.l).join(', '))} over time"><g>${g}</g><line class="gd" x1="0" x2="0" y1="${T}" y2="${T + ih}" stroke="#141414" stroke-opacity=".25" stroke-dasharray="3 3" visibility="hidden"/></svg>`;
}

function html() {
  const bk = buckets(P.period);
  const boxes = SERIES.map(s => {
    const v = counts(s.k, bk), on = P.ticks.includes(s.k);
    if (s.k === 'visitors' || (v && s.k === 'visitors' && !v.some(Boolean))) return `<div class="b nd" style="--sc:${s.c}" title="No visitor data yet"><span class="tk"></span><small>${s.l}</small><b>no data yet</b></div>`;
    if (!v) return '';   // this person may not see this data
    return `<button type="button" class="b${on ? ' on' : ''}" style="--sc:${s.c}" data-pk="${s.k}" aria-pressed="${on}"><span class="tk">${TICK}</span><small>${s.l}</small><b>${v.reduce((a, b) => a + b, 0).toLocaleString('en-US')}</b>${spark(v, s.c)}</button>`;
  }).join('');
  return `<div class="ph"><h2>Progress</h2><span class="rng">${fmtR(bk[0].s, new Date())}</span><span class="hint">Tick the boxes to show them on the graph</span></div>
  <div class="bx">${boxes}</div><div class="cv" id="prgCv"></div>
  <div class="ctl"><div><span>Graph</span><div class="seg" role="group" aria-label="Graph type">${TYPES.map(t => `<button type="button" data-pt="${t}" class="${P.type === t ? 'on' : ''}" aria-pressed="${P.type === t}">${t}</button>`).join('')}</div></div>
   <div><span>Period</span><div class="seg" role="group" aria-label="Period">${PERIODS.map(([k, l]) => `<button type="button" data-pp="${k}" class="${P.period === k ? 'on' : ''}" aria-pressed="${P.period === k}">${l}</button>`).join('')}</div></div></div>
  <p class="note">Website visitors: no data is collected yet. ${P.period === '3m' ? 'Each point is one week.' : P.period === '6m' || P.period === '12m' ? 'Each point is one month.' : 'Each point is one day.'}</p>`;
}
function drawChart() {
  const cv = document.getElementById('prgCv'); if (!cv) return;
  const bk = buckets(P.period);
  const ser = SERIES.filter(s => P.ticks.includes(s.k)).map(s => ({...s, v: counts(s.k, bk)})).filter(s => s.v);
  if (!ser.length) { cv.innerHTML = '<p class="emp">Tick one or more boxes above to show them here.</p>'; return; }
  const W = Math.max(280, cv.clientWidth - 24), small = W < 500;
  if (P.type === 'Grid') {
    cv.innerHTML = `<div class="gg">${ser.map(s => `<div class="gc" data-gi="${s.k}"><p style="color:${s.c}">${s.l}</p></div>`).join('')}</div>`;
    cv.querySelectorAll('.gc').forEach(el => { const s = ser.find(x => x.k === el.dataset.gi); el.insertAdjacentHTML('beforeend', chart([s], bk, 'Area', Math.max(240, el.clientWidth - 16), 150, true)); });
  } else cv.innerHTML = chart(ser, bk, P.type, W, small ? 220 : 280, small);
  /* tooltip: all values for the day (or week / month) under the pointer */
  const tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true; cv.appendChild(tip);
  cv.querySelectorAll('svg').forEach(svg => {
    const vb = svg.viewBox.baseVal, gd = svg.querySelector('.gd');
    const move = e => {
      const r = svg.getBoundingClientRect(), px = (e.clientX - r.left) * vb.width / r.width, L = small || svg.closest('.gc') ? 26 : 34, iw = vb.width - L - 8, n = bk.length;
      let i = P.type === 'Bars' && !svg.closest('.gc') ? Math.floor((px - L) / (iw / n)) : Math.round((px - L) / (iw / Math.max(1, n - 1)));
      i = Math.max(0, Math.min(n - 1, i));
      const gx = P.type === 'Bars' && !svg.closest('.gc') ? L + (i + .5) * iw / n : L + (n === 1 ? iw / 2 : i * iw / (n - 1));
      if (gd) { gd.setAttribute('x1', gx); gd.setAttribute('x2', gx); gd.setAttribute('visibility', 'visible'); }
      const b = bk[i], lab = b.week ? 'Week of ' + b.l : (P.period === '6m' || P.period === '12m') ? b.s.toLocaleDateString('en-GB', {month: 'long', year: 'numeric'}) : b.s.toLocaleDateString('en-GB', {weekday: 'short', day: 'numeric', month: 'short'});
      tip.innerHTML = `<div style="font-weight:600;margin-bottom:2px">${h(lab)}</div>` + ser.map(s => `<div><i style="background:${s.c}"></i>${s.l}<b>${s.v[i]}</b></div>`).join('');
      tip.hidden = false;
      const cr = cv.getBoundingClientRect(), tw = tip.offsetWidth;
      let left = e.clientX - cr.left + 14; if (left + tw > cr.width - 4) left = e.clientX - cr.left - tw - 14;
      tip.style.left = Math.max(4, left) + 'px'; tip.style.top = Math.max(4, e.clientY - cr.top - 20) + 'px';
    };
    svg.addEventListener('pointermove', move);
    svg.addEventListener('pointerdown', move);
    svg.addEventListener('pointerleave', () => { tip.hidden = true; if (gd) gd.setAttribute('visibility', 'hidden'); });
  });
}
async function render(sec) {
  sec.innerHTML = '<div class="ph"><h2>Progress</h2><span class="rng">Loading…</span></div>';
  await load();
  if (!sec.isConnected) return;
  sec.innerHTML = html(); drawChart();
}

/* ---------- place it on the Dashboard, under Open orders / Needs attention ---------- */
function apply() {
  if (!view.querySelector('.kick') || view.querySelector('#prg')) return;
  const after = [...view.children].filter(e => e.classList.contains('grid2')).pop();
  if (!after) return;
  const sec = document.createElement('section'); sec.className = 'card prg'; sec.id = 'prg'; sec.setAttribute('aria-label', 'Progress');
  after.after(sec);
  render(sec);
}
view.addEventListener('click', async e => {
  const sec = e.target.closest('#prg'); if (!sec) return;
  const b = e.target.closest('[data-pk]');
  if (b) { const k = b.dataset.pk; P.ticks = P.ticks.includes(k) ? P.ticks.filter(x => x !== k) : [...P.ticks, k]; keep(); const on = P.ticks.includes(k); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); return drawChart(); }
  const t = e.target.closest('[data-pt]');
  if (t) { P.type = t.dataset.pt; keep(); sec.querySelectorAll('[data-pt]').forEach(x => { x.classList.toggle('on', x === t); x.setAttribute('aria-pressed', x === t); }); return drawChart(); }
  const p = e.target.closest('[data-pp]');
  if (p && p.dataset.pp !== P.period) { P.period = p.dataset.pp; keep(); return render(sec); }
});
let rt = null;
window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(drawChart, 150); });
new MutationObserver(apply).observe(view, {childList: true});
apply();
})();
