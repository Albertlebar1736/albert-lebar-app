/* Frozen top band (Albert, Dec 5). Measures the header and stacks the breadcrumb and page title right under it.
   Styles are in theme.css. Dec 7: phones keep the whole band on screen too, same as desktop. */
(() => {
  const header = document.querySelector('#appScreen > header');
  const view = document.getElementById('view');
  if (!header || !view) return;
  const top = header.querySelector('.top');
  const phone = matchMedia('(max-width: 600px)');
  const root = document.documentElement.style;
  const parts = () => [...view.children].filter(el => el.matches('.kick, .crumb, .phead'));

  const place = () => {
    root.setProperty('--al-top-h', (top ? top.offsetHeight : 0) + 'px');
    let y = header.offsetHeight;
    parts().forEach(el => {
      el.style.top = y + 'px';
      y += el.offsetHeight;
    });
  };

  const sizes = new ResizeObserver(place);
  sizes.observe(header);
  const watch = () => { parts().forEach(el => sizes.observe(el)); place(); };
  new MutationObserver(watch).observe(view, {childList: true});
  phone.addEventListener('change', place);
  window.addEventListener('resize', place);
  watch();
})();

/* ---------- Changes page (Albert, Dec 9, "Changes page" design): counts for today, search, section chips, approval filter,
   a timeline grouped by day. Days and cards start closed. Reads the existing change log; nothing in it is changed. ---------- */
(() => {
if (!window.supabase) return;
const view = document.getElementById('view');
if (!view) return;
const db = window.supabase.createClient('https://fwzholwhnxgzjnrtidhv.supabase.co', 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-');
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
document.head.insertAdjacentHTML('beforeend', `<style>
.chn-cnt{display:flex;gap:16px;flex-wrap:wrap;justify-content:flex-end}
.chn-cnt div{min-width:150px;background:#fff;border:1px solid #E3E6DA;border-radius:14px;padding:12px 18px}
.chn-cnt b{display:block;font:500 34px/1.1 'Cormorant Garamond',Georgia,serif;color:#141414}
.chn-cnt b.ok{color:#2F5D3A}.chn-cnt b.go{color:#8A7A3A}
.chn-cnt span{font:400 13px Inter,system-ui,sans-serif;color:#5d6b5a}
.chn{font-family:Inter,system-ui,sans-serif;color:#141414;margin-top:26px}
.chn .fr{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 26px}
.chn .q{position:relative;flex:0 1 260px;min-width:180px}
.chn .q svg{position:absolute;left:14px;top:50%;transform:translateY(-50%);color:#8A877E}
.chn .q input{width:100%;min-height:42px;border:1px solid #E3E6DA;border-radius:10px;padding:0 14px 0 40px;font:400 15px Inter,system-ui,sans-serif;color:#141414;background:#fff;box-sizing:border-box}
.chn .chip{min-height:38px;padding:0 14px;border:1px solid #E3E6DA;border-radius:999px;background:#fff;font:500 14px Inter,system-ui,sans-serif;color:#141414;cursor:pointer;display:inline-flex;align-items:center;gap:8px}
.chn .chip i{width:8px;height:8px;border-radius:50%}
.chn .chip.on{background:#2F5D3A;border-color:#2F5D3A;color:#fff}.chn .chip.on i{box-shadow:0 0 0 2px #fff}
.chn .ap{margin-left:auto;min-height:38px;padding:0 34px 0 16px;border:1px solid #E3E6DA;border-radius:999px;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0h10L5 6z' fill='%23141414'/%3E%3C/svg%3E") no-repeat right 14px center;-webkit-appearance:none;appearance:none;font:500 14px Inter,system-ui,sans-serif;color:#141414;cursor:pointer}
.chn .day{margin:0 0 18px}
.chn .dh{display:flex;align-items:center;gap:14px;margin:0 0 12px}
.chn .dh h2{font:500 26px/1.2 'Cormorant Garamond',Georgia,serif;margin:0;color:#141414}
.chn .dh small{color:#8A877E;font-size:13px}
.chn .ab{flex:none;width:36px;height:36px;border-radius:50%;border:1px solid #E3E6DA;background:#fff;color:#141414;display:grid;place-items:center;cursor:pointer;padding:0}
.chn .ab:hover{border-color:#141414}
.chn .ab.on{background:#2F5D3A;border-color:#2F5D3A;color:#fff}
.chn .ab:focus-visible,.chn .chip:focus-visible,.chn .ap:focus-visible,.chn .q input:focus-visible{outline:2px solid #9C814D;outline-offset:2px}
.chn .tl{position:relative;padding-left:110px;margin:0 0 8px}
.chn .tl::before{content:'';position:absolute;left:84px;top:6px;bottom:6px;width:2px;background:#E3E6DA}
.chn .it{position:relative;margin:0 0 14px}
.chn .tm{position:absolute;left:-110px;top:20px;width:64px;text-align:right;font:500 16px Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums}
.chn .dot{position:absolute;left:-33px;top:22px;width:14px;height:14px;border-radius:50%;background:#fff;border:2px solid currentColor;box-sizing:border-box}
.chn .dot::after{content:'';position:absolute;inset:2px;border-radius:50%;background:currentColor}
.chn .cd{display:flex;gap:18px;align-items:flex-start;background:#fff;border:1px solid #E3E6DA;border-radius:16px;padding:18px 20px}
.chn .cd.open{box-shadow:0 6px 18px rgba(0,0,0,.06)}
.chn .tx{flex:1;min-width:0}
.chn .tag{display:inline-block;font:600 11px/1 Inter,system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;padding:6px 10px;border-radius:999px}
.chn .tt{font:600 16px/1.35 Inter,system-ui,sans-serif;margin:10px 0 4px;color:#141414}
.chn .sm{font-size:14px;line-height:1.5;color:#6b6b6b;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.chn .pts{list-style:none;margin:12px 0 0;padding:0;columns:2;column-gap:32px;font-size:14px;line-height:1.5;color:#2f2f2f}
.chn .pts li{position:relative;padding-left:16px;margin:0 0 6px;break-inside:avoid}
.chn .pts li::before{content:'';position:absolute;left:2px;top:.62em;width:5px;height:5px;border-radius:50%;background:#b9b6ab}
.chn .side{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:8px;text-align:right}
.chn .pill{display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:999px;font:500 13px/1.2 Inter,system-ui,sans-serif;white-space:nowrap}
.chn .pill.ok{background:#e4f0e5;color:#2F5D3A}.chn .pill.go{background:#f6efd9;color:#7a6a28}.chn .pill.pl{background:#f1f2ee;color:#5d6b5a}
.chn .who{font-size:13px;color:#5d6b5a}
.chn .ver{font:400 12px ui-monospace,SFMono-Regular,Menlo,monospace;color:#8A877E;border:1px solid #E3E6DA;border-radius:6px;padding:2px 8px;white-space:nowrap}
.chn .cd>.ab{align-self:center}
.chn .none{color:#6b6b6b;font-size:15px;padding:30px 0}
@media(max-width:700px){
 #view>.phead:has(.chn-cnt){flex-direction:column;align-items:stretch}
 .phead .pacts:has(.chn-cnt){width:100%}
 .chn-cnt{justify-content:flex-start;gap:6px;flex-wrap:nowrap}.chn-cnt div{min-width:0;flex:1;padding:6px 8px;border-radius:10px;display:flex;align-items:baseline;gap:6px}.chn-cnt b{display:inline;font-size:20px}.chn-cnt span{font-size:11px;line-height:1.2}
 .chn .q{flex:1 1 100%}.chn .ap{margin-left:0}
 .chn .tl{padding-left:22px}.chn .tl::before{left:6px}
 .chn .tm{position:static;display:block;text-align:left;width:auto;margin:0 0 6px;font-size:14px}
 .chn .dot{left:-22px;top:3px;width:12px;height:12px}
 .chn .cd{flex-wrap:wrap;padding:14px;gap:10px}
 .chn .tx{flex:1 1 calc(100% - 50px)}
 .chn .side{order:3;flex:1 1 100%;flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:flex-start;text-align:left}
 .chn .cd>.ab{order:2;align-self:flex-start}
 .chn .pts{columns:1}
 .chn .dh h2{font-size:22px}
}
</style>`);
/* sections: worked out from the start of the title (before ":"); titles without ":" are matched by their words */
const SECT = [['Customer catalogue', '#8A7A3A', /customer catalogue|catalogue for customer|customer preview|order requests/i],
  ['Catalogue', '#2F5D3A', /catalogue/i], ['Inventory', '#3F6E8C', /inventory|product|scan|barcode|add items|brands|rfid|photos/i],
  ['Stock', '#7A4A6B', /stock/i], ['Customers', '#A4302A', /customer/i], ['Orders', '#B06A2B', /order/i],
  ['Team', '#4F5B93', /team|view as|invite/i], ['To Do List', '#2F7F7A', /to do/i], ['Dashboard', '#6E7F2F', /dashboard/i]];
const OTHER = ['App', '#7d8679'];
const sectOf = t => { const head = String(t || '').split(':')[0]; const s = SECT.find(x => x[2].test(head)); return s ? [s[0], s[1]] : OTHER; };
const apOf = a => /just do it|do it/i.test(a || '') ? 'go' : /מאשר|done|yes/i.test(a || '') ? 'ok' : 'pl';
const whoOf = a => String(a || '').replace(/\s*\(.*\)\s*$/, '').trim() || '—';
const sentences = t => String(t || '').split(/;\s+|(?<=[.!?])\s+(?=["“(\[0-9A-Z])/).map(s => s.trim()).filter(Boolean);
/* short points for an open card: sentences and ";" parts; a long "Heading: a, b, c" sentence becomes the heading and one point per item (commas inside brackets are kept) */
const commas = t => { const out = []; let d = 0, cur = ''; for (const ch of t) { if ('([{'.includes(ch)) d++; if (')]}'.includes(ch)) d--; if (ch === ',' && d === 0) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out.map(x => x.trim()).filter(Boolean); };
const points = t => [].concat(...sentences(t).map(x => { const i = x.indexOf(': '); if (x.length < 90 || i < 0 || i > 100) return [x]; const rest = commas(x.slice(i + 2)); return rest.length > 1 ? [x.slice(0, i), ...rest] : [x]; }));
const dayKey = d => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const dayName = d => d.toLocaleDateString('en-GB', {weekday: 'long'}) + ', ' + d.toLocaleDateString('en-GB', {day: 'numeric', month: 'short', year: 'numeric'});
const hhmm = d => d.toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit', hour12: false});
const tint = c => c + '1f';
const DOWN = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const UP = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
const SRCH = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
let ROWS = [], F = {q: '', s: '', a: ''}, OPEN_D = new Set(), OPEN_C = new Set(), box = null;
const pill = a => { const k = apOf(a); return k === 'ok' ? '<span class="pill ok">✓ <bdi dir="rtl">מאשר</bdi></span>' : k === 'go' ? '<span class="pill go">⚡ do it</span>' : '<span class="pill pl">✓ Approved</span>'; };
const match = r => (!F.s || r.sec[0] === F.s) && (!F.a || apOf(r.approved_by) === F.a) && (!F.q || (r.title + ' ' + (r.details || '')).toLowerCase().includes(F.q));
const draw = () => {
  if (!box || !box.isConnected) return;
  const list = ROWS.filter(match), days = [];
  list.forEach(r => { const k = dayKey(r.d); let g = days.find(x => x.k === k); if (!g) days.push(g = {k, d: r.d, rows: []}); g.rows.push(r); });
  const res = box.querySelector('.res');
  res.innerHTML = days.length ? days.map(g => { const on = OPEN_D.has(g.k); return `<section class="day"><div class="dh"><h2>${h(dayName(g.d))}</h2><button type="button" class="ab${on ? ' on' : ''}" data-day="${g.k}" aria-expanded="${on}" aria-label="${on ? 'Close' : 'Open'} the changes of ${h(dayName(g.d))}">${on ? UP : DOWN}</button><small>${g.rows.length} change${g.rows.length === 1 ? '' : 's'}</small></div>
    ${on ? `<div class="tl">${g.rows.map(r => { const o = OPEN_C.has(r.id), [sn, sc] = r.sec, pts = sentences(r.details), pp = o ? points(r.details) : []; return `<div class="it"><span class="tm" style="color:${sc}">${hhmm(r.d)}</span><span class="dot" style="color:${sc}" aria-hidden="true"></span>
      <article class="cd${o ? ' open' : ''}"><div class="tx"><span class="tag" style="color:${sc};background:${tint(sc)}">${h(sn)}</span><div class="tt" dir="auto">${h(r.title)}</div><p class="sm" dir="auto">${h(pts[0] || '')}</p>
      ${o && pp.length ? `<ul class="pts">${pp.map(p => `<li dir="auto">${h(p)}</li>`).join('')}</ul>` : ''}</div>
      <div class="side">${pill(r.approved_by)}<span class="who">${h(whoOf(r.approved_by))}</span>${r.version ? `<span class="ver">${h(r.version)}</span>` : ''}</div>
      <button type="button" class="ab${o ? ' on' : ''}" data-card="${r.id}" aria-expanded="${o}" aria-label="${o ? 'Close' : 'Open'} ${h(r.title)}">${o ? UP : DOWN}</button></article></div>`; }).join('')}</div>` : ''}</section>`; }).join('')
    : '<p class="none">No changes match.</p>';
};
const filtered = () => !!(F.q || F.s || F.a);
const refilter = () => { OPEN_D = filtered() ? new Set(ROWS.filter(match).map(r => dayKey(r.d))) : new Set(); draw(); };
const build = async (old) => {
  old.id = 'chgOld'; old.hidden = true;   /* the old table is not drawn any more */
  box = document.createElement('div'); box.className = 'chn'; box.id = 'chn';
  box.innerHTML = '<p class="none">Loading…</p>';
  old.after(box);
  const {data, error} = await db.from('app_changes').select('*').order('created_at', {ascending: false});
  if (!box.isConnected) return;
  if (error) { box.innerHTML = `<p class="none">${h(error.message)}</p>`; return; }
  ROWS = (data || []).map(r => ({...r, d: new Date(r.created_at), sec: sectOf(r.title)}));
  const today = dayKey(new Date()), tr = ROWS.filter(r => dayKey(r.d) === today);
  const acts = document.querySelector('#view>.phead .pacts');
  if (acts && !acts.querySelector('.chn-cnt')) acts.insertAdjacentHTML('beforeend', `<div class="chn-cnt"><div><b>${tr.length}</b><span>Today</span></div><div><b class="ok">${tr.filter(r => apOf(r.approved_by) === 'ok').length}</b><span>Today with <bdi dir="rtl">מאשר</bdi></span></div><div><b class="go">${tr.filter(r => apOf(r.approved_by) === 'go').length}</b><span>Today with "do it"</span></div></div>`);
  const used = [...new Set(ROWS.map(r => r.sec[0]))];
  const ORDER = ['Catalogue', 'Customer catalogue', 'Inventory', 'Stock', 'Customers', 'Orders', 'Team', 'Dashboard', 'To Do List'];
  const chips = [...ORDER.map(n => SECT.find(s => s[0] === n)).map(s => [s[0], s[1]]), OTHER].filter(s => used.includes(s[0]));
  box.innerHTML = `<div class="fr"><label class="q">${SRCH}<input type="search" placeholder="Search changes…" aria-label="Search changes" autocomplete="off" value="${h(F.q)}"></label>
    <button type="button" class="chip${F.s ? '' : ' on'}" data-s="">All</button>${chips.map(([n, c]) => `<button type="button" class="chip${F.s === n ? ' on' : ''}" data-s="${h(n)}"><i style="background:${c}"></i>${h(n)}</button>`).join('')}
    <select class="ap" aria-label="Approved"><option value="">Approved: All</option><option value="ok">Approved: מאשר</option><option value="go">Approved: do it</option></select></div><div class="res"></div>`;
  box.querySelector('.ap').value = F.a;
  box.querySelector('.q input').addEventListener('input', e => { F.q = e.target.value.trim().toLowerCase(); refilter(); });
  box.querySelector('.ap').addEventListener('change', e => { F.a = e.target.value; refilter(); });
  box.addEventListener('click', e => {
    const c = e.target.closest('[data-s]'); if (c) { F.s = c.dataset.s; box.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === c)); return refilter(); }
    const d = e.target.closest('[data-day]'); if (d) { const k = d.dataset.day; OPEN_D.has(k) ? OPEN_D.delete(k) : OPEN_D.add(k); draw(); const nb = box.querySelector(`[data-day="${k}"]`); if (nb) nb.focus(); return; }
    const k = e.target.closest('[data-card]'); if (k) { const id = isNaN(+k.dataset.card) ? k.dataset.card : +k.dataset.card; OPEN_C.has(id) ? OPEN_C.delete(id) : OPEN_C.add(id); draw(); const nb = box.querySelector(`[data-card="${k.dataset.card}"]`); if (nb) nb.focus(); }
  });
  draw();
};
const hook = () => { const old = document.getElementById('chg'); if (old && location.hash.slice(1) === 'changes') { OPEN_D = new Set(); OPEN_C = new Set(); F = {q: '', s: '', a: ''}; build(old); } };
new MutationObserver(hook).observe(view, {childList: true});
hook();
})();
