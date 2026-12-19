/* To Do List → "Checklist" sub-tab (Albert, Dec 10): daily and weekly checklists for the shop.
   Two sub-tabs under the page title: "Tasks" (the existing To Do List, untouched) and "✓ Checklist".
   Tables: checklists, checklist_tasks, checklist_checks (period = the day, or that week's Sunday for weekly lists).
   Every team member can tick and un-tick today's tasks; only users who can edit (not view-only, body.ro) see
   "⚙ Edit lists", "+ New checklist" and "+ Add task". Past days are read-only. */
(() => {
const view = document.getElementById('view');
if (!view || !window.supabase) return;
const db = window.supabase.createClient('https://fwzholwhnxgzjnrtidhv.supabase.co', 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-');
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const say = m => { const t = document.getElementById('toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(t._s); t._s = setTimeout(() => t.classList.remove('on'), 2600); };
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WDL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const iso = d => { const z = new Date(d); z.setMinutes(z.getMinutes() - z.getTimezoneOffset()); return z.toISOString().slice(0, 10); };
const today = () => iso(new Date());
const day = s => new Date(s + 'T00:00');
const addDays = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
const sunday = s => { const d = day(s); d.setDate(d.getDate() - d.getDay()); return iso(d); };
const localDay = ts => ts ? iso(new Date(ts)) : null;
const hm = ts => new Date(ts).toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit'});
const dmy = s => { const d = day(s); return `${WDL[d.getDay()]}, ${String(d.getDate()).padStart(2, '0')} ${d.toLocaleDateString('en-GB', {month: 'short'})} ${d.getFullYear()}`; };
const wdm = ts => { const d = new Date(ts); return `${WD[d.getDay()]} ${String(d.getDate()).padStart(2, '0')} ${d.toLocaleDateString('en-GB', {month: 'short'})}`; };
const tm = t => t ? String(t).slice(0, 5) : '';
const ro = () => document.body.classList.contains('ro');

const C = {tab: 'tasks', day: today(), lists: null, tasks: [], checks: [], staff: [], err: '', adding: null, busy: false};

document.head.insertAdjacentHTML('beforeend', `<style>
/* sub-tabs */
.cltabs{display:flex;gap:6px;border-bottom:1px solid #DDE8DA;margin:18px 0 0;overflow-x:auto;scrollbar-width:none}
.cltabs button{display:inline-flex;align-items:center;gap:8px;min-height:46px;padding:0 16px;border:0;border-bottom:3px solid transparent;margin-bottom:-1px;background:none;cursor:pointer;font:400 17px/1 Inter,system-ui,sans-serif;color:#4A4E4A;white-space:nowrap}
.cltabs button .bd{display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:22px;padding:0 8px;border-radius:11px;background:#EEF0EA;color:#77756E;font-size:13px;font-weight:500;font-variant-numeric:tabular-nums}
.cltabs button[aria-selected="true"]{font-weight:600;color:#1E2320;border-bottom-color:#2F5D3A}
.cltabs button[aria-selected="true"] .bd{background:#2F5D3A;color:#fff}
.cltabs button:focus-visible{outline:2px solid #2F5D3A;outline-offset:-2px;border-radius:6px 6px 0 0}
body.cl-on #view>.phead .pacts{display:none}
body.cl-on #view>.phead>div:first-child{flex:1;min-width:0}
body.cl-on #tdRoot{display:none}
body:not(.cl-on) #clRoot,body:not(.cl-on) .cltop{display:none}
/* top row */
.cltop{display:flex;align-items:center;flex-wrap:wrap;gap:10px 12px;margin-top:20px}
.cltop .nav{display:flex;align-items:center;gap:8px}
.cltop .sq{width:44px;height:44px;display:inline-flex;align-items:center;justify-content:center;border:1px solid #DDE3D6;border-radius:10px;background:#fff;color:#1E2320;cursor:pointer;font-size:20px;line-height:1}
.cltop .sq:disabled{opacity:.4;cursor:default}
.cltop .dt{position:relative;display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 16px;border:1px solid #DDE3D6;border-radius:10px;background:#fff;color:#1E2320;cursor:pointer;font:500 16px Inter,system-ui,sans-serif;white-space:nowrap}
.cltop .dt input{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;border:0;padding:0}
.cltop .cnt{color:#77756E;font-size:15px;font-variant-numeric:tabular-nums}
.cltop .act{display:flex;gap:10px;margin-left:auto}
.cltop .act button{height:44px;padding:0 18px;border-radius:10px;font:600 15px Inter,system-ui,sans-serif;cursor:pointer;white-space:nowrap}
.cltop .ed{background:#fff;border:1.5px solid #2F5D3A;color:#2F5D3A}.cltop .nw{background:#2F5D3A;border:1.5px solid #2F5D3A;color:#fff}
body.ro .cl-w{display:none!important}
/* lists */
#clRoot{margin-top:26px}
.clg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;align-items:start}
.clb{background:#fff;border:1px solid #E3E6DA;border-radius:16px;overflow:hidden}
.clb .hd{padding:20px 22px 0}
.clb .hd .t{display:flex;align-items:baseline;justify-content:space-between;gap:12px}
.clb h3{margin:0;font:600 28px/1.15 'Cormorant Garamond',Georgia,serif;color:#1E2320;overflow-wrap:anywhere}
.clb .hd small{font-size:13px;color:#77756E;white-space:nowrap;font-variant-numeric:tabular-nums}
.clb .bar{height:6px;border-radius:3px;background:#EEF0EA;margin:14px 0 16px;overflow:hidden}
.clb .bar i{display:block;height:100%;background:#2F5D3A;border-radius:3px}
.clb ul{list-style:none;margin:0;padding:0;border-top:1px solid #E3E6DA}
.clb li{display:flex;gap:14px;align-items:flex-start;padding:13px 22px;border-top:1px solid #EEF0EA}
.clb li:first-child{border-top:0}
.clb .ck{position:relative;flex:none;width:22px;height:22px;margin-top:1px}
.clb .ck input{position:absolute;inset:-8px;width:38px;height:38px;margin:0;opacity:0;cursor:pointer;z-index:1}
.clb .ck i{pointer-events:none}
.clb .ck input:disabled{cursor:default}
.clb .ck i{display:block;width:22px;height:22px;border:1.5px solid #C9CDC2;border-radius:6px;background:#fff}
.clb .ck input:checked+i{background:#2F5D3A;border-color:#2F5D3A}
.clb .ck input:checked+i::after{content:'';position:absolute;left:8px;top:4px;width:5px;height:10px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg)}
.clb .ck input:focus-visible+i{outline:2px solid #2F5D3A;outline-offset:2px}
.clb .ck input:disabled:not(:checked)+i{background:#F6F7F3}
.clb .tx{flex:1;min-width:0}
.clb .tx b{font-weight:400;font-size:16px;color:#1E2320;overflow-wrap:anywhere}
.clb li.on .tx b{color:#8A877E;text-decoration:line-through}
.clb .tx .nt{display:block;font-size:13px;color:#77756E;margin-top:2px}
.clb .tx .by{display:flex;align-items:center;gap:6px;font-size:13px;color:#77756E;margin-top:4px;text-decoration:none}
.clb .ini{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;background:#E6ECF1;color:#2E5A7C;font:600 10px Inter,system-ui,sans-serif;letter-spacing:.02em}
.clb .tx{line-height:1.45}
.clb .tag{display:inline-block;margin-left:8px;padding:0 9px;border-radius:10px;font-size:12px;line-height:20px;font-weight:500;vertical-align:1px;white-space:nowrap}
.clb .tag.rq{background:#F6E3E1;color:#A4302A}.clb .tag.du{background:#F6F1DF;color:#8A7A3A}
.clb .em{padding:16px 22px;color:#77756E;font-size:14px;border-top:0}
.clb .ft{border-top:1px solid #E3E6DA;padding:12px 22px}
.clb .ft button{background:none;border:0;padding:6px 0;color:#2F5D3A;font:500 16px Inter,system-ui,sans-serif;cursor:pointer}
.clb .ft input{width:100%;height:42px;border:1px solid #DDE3D6;border-radius:8px;padding:0 12px;font-size:15px}
.clb .ft .hn{display:block;font-size:12px;color:#77756E;margin-top:4px}
.clpast{margin:0 0 16px;padding:10px 14px;border-radius:10px;background:#F6F1DF;color:#6B5E2A;font-size:14px}
.clnone{padding:28px;text-align:center;color:#77756E;border:1px dashed #DDE3D6;border-radius:16px;background:#fff}
/* dialogs */
.cldlg{border:0;border-radius:16px;padding:0;width:min(880px,calc(100vw - 24px));max-height:calc(100dvh - 32px);box-shadow:0 24px 60px rgba(0,0,0,.25)}
.cldlg::backdrop{background:rgba(20,24,20,.45)}
.cldlg form{display:flex;flex-direction:column;max-height:calc(100dvh - 32px);padding:0;gap:0}
.cldlg header{border-top:0;display:flex;align-items:center;justify-content:space-between;padding:18px 22px;border-bottom:1px solid #E3E6DA}
.cldlg header h2{margin:0;font:600 28px 'Cormorant Garamond',Georgia,serif}
.cldlg .x{width:40px;height:40px;border:1px solid #DDE3D6;border-radius:50%;background:#fff;cursor:pointer;font-size:18px}
.cldlg .bd{padding:18px 22px;overflow:auto;display:grid;gap:18px}
.cldlg footer{display:flex;justify-content:flex-end;gap:10px;padding:14px 22px;border-top:1px solid #E3E6DA}
.cldlg footer button{height:44px;padding:0 20px;border-radius:10px;font:600 15px Inter,system-ui,sans-serif;cursor:pointer}
.cldlg .cn{background:#fff;border:1px solid #DDE3D6;color:#1E2320}.cldlg .ok{background:#2F5D3A;border:1px solid #2F5D3A;color:#fff}
.cldlg label{display:grid;gap:4px;font-size:12px;color:#77756E}
.cldlg input:not([type=checkbox]),.cldlg select{height:42px;border:1px solid #DDE3D6;border-radius:8px;padding:0 10px;font-size:15px;background:#fff;color:#1E2320;min-width:0}
.cle{border:1px solid #E3E6DA;border-radius:14px}
.cle .lh{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr) minmax(0,1fr) auto;gap:10px;align-items:end;padding:14px 16px;background:#F7FAF5;border-radius:14px 14px 0 0;border-bottom:1px solid #E3E6DA}
.cle .lh input.nm{font:600 20px 'Cormorant Garamond',Georgia,serif}
.cle ol{list-style:none;margin:0;padding:6px 0}
.cle li{display:grid;grid-template-columns:28px minmax(0,2fr) minmax(0,1.4fr) auto minmax(132px,.9fr) auto;gap:8px;align-items:center;padding:6px 16px}
.cle li.drag{opacity:.55;background:#F0F5EE}
.cle .hd{width:28px;height:40px;display:inline-flex;align-items:center;justify-content:center;color:#9A9A90;cursor:grab;touch-action:none;border:0;background:none;font-size:18px;letter-spacing:-2px}
.cle .rq{display:flex;align-items:center;gap:6px;font-size:13px;color:#1E2320;white-space:nowrap}
.cle .rq input{width:18px;height:18px;accent-color:#2F5D3A}
.cle .del{height:40px;min-width:40px;padding:0 10px;border:1px solid #DDE3D6;border-radius:8px;background:#fff;color:#77756E;cursor:pointer;white-space:nowrap;font-size:14px}
.cle .del.sure{color:#fff;background:#A4302A;border-color:#A4302A}
.cle .none{padding:10px 16px;color:#77756E;font-size:14px}
@media(max-width:1000px){.clg{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:760px){.clg{grid-template-columns:minmax(0,1fr);gap:16px}
 .cltabs{margin-top:10px}.cltabs button{min-height:42px;font-size:16px;padding:0 12px}
 .cltop{margin-top:12px;gap:8px}.cltop .nav{flex:1 1 100%}.cltop .dt{flex:1;justify-content:center;padding:0 10px;font-size:15px}
 .cltop .sq{width:42px;height:42px;flex:none}.cltop .dt{min-width:0;overflow:hidden;font-size:14px;gap:6px}.cltop .cnt{flex:1;font-size:14px}.cltop .act{margin-left:0}.cltop .act button{height:40px;padding:0 12px;font-size:14px}
 body.cl-on #view>.phead{position:static}
 .clb .hd{padding:16px 16px 0}.clb li{padding:12px 16px}.clb .ft{padding:10px 16px}.clb h3{font-size:26px}
 .cle .lh{grid-template-columns:1fr 1fr}.cle .lh .nmw{grid-column:1/-1}
 .cle li{grid-template-columns:28px minmax(0,1fr) auto;row-gap:6px}.cle li .nt,.cle li .rq,.cle li .dw{grid-column:2/-1}
 .cle li .rq{justify-self:start}
 .cle li>.hd{grid-row:1;grid-column:1}.cle li>[data-f=text]{grid-row:1;grid-column:2}.cle li>.del{grid-row:1;grid-column:3}}
</style>`);

/* ---------- data ---------- */
async function load() {
  if (C.busy) return; C.busy = true;
  try {
    const pers = [...new Set([C.day, sunday(C.day), today(), sunday(today())])];
    const [lr, tr, kr, sd] = await Promise.all([
      db.from('checklists').select('*').order('sort_order').order('id'),
      db.from('checklist_tasks').select('*').order('sort_order').order('id'),
      db.from('checklist_checks').select('*').in('period', pers),
      C.staff.length ? {data: C.staff} : db.rpc('staff_directory')]);
    const e = lr.error || tr.error || kr.error; if (e) throw e;
    C.lists = lr.data || []; C.tasks = tr.data || []; C.checks = kr.data || [];
    if (Array.isArray(sd.data)) C.staff = sd.data;
    C.err = '';
  } catch (e) { C.err = e.message || String(e); C.lists = C.lists || []; }
  C.busy = false; draw();
}
/* what existed on a given day: created on or before it, and not deleted by then */
const alive = (r, d) => localDay(r.created_at) <= d && (!r.deleted_at || localDay(r.deleted_at) > d);
const periodOf = (l, d) => l.frequency === 'weekly' ? sunday(d) : d;
const listsOn = d => (C.lists || []).filter(l => alive(l, d));
const tasksOf = (l, d) => C.tasks.filter(t => t.checklist_id === l.id && alive(t, d));
const checkOf = (t, p) => C.checks.find(k => k.task_id === t.id && k.period === p);
function totals(d) {
  let done = 0, all = 0;
  listsOn(d).forEach(l => { const p = periodOf(l, d); tasksOf(l, d).forEach(t => { all++; if (checkOf(t, p)) done++; }); });
  return {done, all};
}
const who = email => { const s = C.staff.find(x => (x.email || '').toLowerCase() === (email || '').toLowerCase()); const n = (s && s.name) || String(email || '?').split('@')[0]; return {first: n.trim().split(/\s+/)[0], ini: n.trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase()}; };

/* ---------- drawing ---------- */
function listHtml(l, d) {
  const p = periodOf(l, d), ts = tasksOf(l, d), past = d !== today();
  const done = ts.filter(t => checkOf(t, p));
  let meta = `${done.length} of ${ts.length}`;
  if (l.frequency === 'weekly') meta += ' · Sun–Thu';
  else if (ts.length && done.length === ts.length) meta += ' · done ' + hm(done.map(t => checkOf(t, p).done_at).sort().pop());
  else if (l.due_time) meta += ' · by ' + tm(l.due_time);
  const pct = ts.length ? Math.round(done.length / ts.length * 100) : 0;
  const rows = ts.map(t => {
    const k = checkOf(t, p), u = k && who(k.done_by);
    const tags = (t.required ? '<span class="tag rq">Required</span>' : '') + (t.due_weekday != null && l.frequency === 'weekly' ? `<span class="tag du">Due ${WD[t.due_weekday]}</span>` : '');
    return `<li class="${k ? 'on' : ''}"><span class="ck"><input type="checkbox" data-clk="${t.id}" data-clp="${p}"${k ? ' checked' : ''}${past ? ' disabled' : ''} aria-label="${k ? 'Done' : 'Not done'}: ${h(t.text)}"><i></i></span>
      <div class="tx"><b>${h(t.text)}</b>${k ? '' : tags}${k ? `<span class="by"><span class="ini">${h(u.ini)}</span>${h(u.first)} · ${l.frequency === 'weekly' ? wdm(k.done_at) : hm(k.done_at)}</span>` : (t.note ? `<span class="nt">${h(t.note)}</span>` : '')}</div></li>`;
  }).join('');
  const add = C.adding === l.id
    ? `<input id="clNew" data-cll="${l.id}" maxlength="200" placeholder="New task, then press Enter" aria-label="New task for ${h(l.name)}"><span class="hn">Enter to save · Esc to cancel</span>`
    : `<button type="button" data-cladd="${l.id}">+ Add task</button>`;
  return `<section class="clb" aria-label="${h(l.name)}"><div class="hd"><div class="t"><h3>${h(l.name)}</h3><small>${meta}</small></div>
    <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="${h(l.name)} progress"><i style="width:${pct}%"></i></div></div>
    ${ts.length ? `<ul>${rows}</ul>` : `<ul><li class="em">No tasks yet.<span class="cl-w">&nbsp;Add the first one below.</span></li></ul>`}
    <div class="ft cl-w">${add}</div></section>`;
}
function topHtml() {
  const d = C.day, t = totals(d), isT = d === today();
  return `<div class="nav"><button type="button" class="sq" data-clday="-1" aria-label="Previous day">‹</button>
    <label class="dt" title="Pick a date"><span aria-hidden="true">📅</span><span>${dmy(d)}</span><input type="date" id="clDate" value="${d}" max="${today()}" aria-label="Pick a date"></label>
    <button type="button" class="sq" data-clday="1" aria-label="Next day"${isT ? ' disabled' : ''}>›</button></div>
    <span class="cnt">${C.lists ? `${t.done} of ${t.all} done ${isT ? 'today' : 'that day'}` : 'Loading…'}</span>
    <div class="act cl-w"><button type="button" class="ed" data-cledit>⚙ Edit lists</button><button type="button" class="nw" data-clnew>+ New checklist</button></div>`;
}
function tabsHtml() {
  const open = (view.querySelector(':scope>.phead .tdc .c b') || {}).textContent || '';
  const t = totals(today());
  const b = (k, label, n) => `<button type="button" role="tab" id="cltab_${k}" aria-selected="${C.tab === k}" aria-controls="${k === 'tasks' ? 'tdRoot' : 'clRoot'}" data-cltab="${k}">${label}${n !== '' ? `<span class="bd">${n}</span>` : ''}</button>`;
  return b('tasks', 'Tasks', /^\d+$/.test(open.trim()) ? open.trim() : '') + b('checklist', '✓ Checklist', C.lists ? `${t.done} / ${t.all}` : '');
}
function draw() {
  decorate(true);
  const root = document.getElementById('clRoot'); if (!root || C.tab !== 'checklist') return;
  const focus = document.activeElement && document.activeElement.id;
  if (!C.lists) { root.innerHTML = '<p class="muted">Loading checklists…</p>'; return; }
  const ls = listsOn(C.day), isT = C.day === today();
  root.innerHTML = (C.err ? `<p class="err">Could not load the checklists: ${h(C.err)}</p>` : '') +
    (isT ? '' : `<p class="clpast">${dmy(C.day)}: what was ticked that day. Past days can't be changed.</p>`) +
    (ls.length ? `<div class="clg">${ls.map(l => listHtml(l, C.day)).join('')}</div>` : `<p class="clnone">No checklists yet.<span class="cl-w"> Press "+ New checklist" to make one.</span></p>`);
  if (focus === 'clNew') { const n = document.getElementById('clNew'); if (n) n.focus(); }
}

/* the sub-tabs and the top row live in the page's green header, which the To Do page redraws itself */
function decorate(force) {
  if (location.hash.slice(1) !== 'todo') { document.body.classList.remove('cl-on'); return; }
  const td = document.getElementById('tdRoot'), ph = view.querySelector(':scope>.phead');
  if (!td || !ph) return;
  document.body.classList.toggle('cl-on', C.tab === 'checklist');
  const box = ph.firstElementChild;
  let tabs = ph.querySelector('.cltabs'), top = ph.querySelector('.cltop');
  if (!tabs) { box.insertAdjacentHTML('beforeend', `<div class="cltabs" role="tablist" aria-label="To Do List">${tabsHtml()}</div><div class="cltop"></div>`); tabs = ph.querySelector('.cltabs'); top = ph.querySelector('.cltop'); force = true; }
  if (force) { tabs.innerHTML = tabsHtml(); top.innerHTML = topHtml(); }
  if (!document.getElementById('clRoot')) { const r = document.createElement('div'); r.id = 'clRoot'; r.setAttribute('role', 'tabpanel'); r.setAttribute('aria-labelledby', 'cltab_checklist'); td.after(r); if (C.tab === 'checklist') setTimeout(draw); }
  td.setAttribute('role', 'tabpanel'); td.setAttribute('aria-labelledby', 'cltab_tasks');
}
new MutationObserver(() => decorate()).observe(view, {childList: true});
window.addEventListener('hashchange', () => { if (location.hash.slice(1) === 'todo') { C.tab = 'tasks'; C.day = today(); } decorate(); });
/* the Tasks badge follows the To Do page's own "Open" counter */
new MutationObserver(() => { const t = view.querySelector(':scope>.phead .cltabs'); if (t && !t.contains(document.activeElement)) { const b = t.querySelector('#cltab_tasks .bd'), n = ((view.querySelector(':scope>.phead .tdc .c b') || {}).textContent || '').trim(); if (/^\d+$/.test(n) && (!b || b.textContent !== n)) t.innerHTML = tabsHtml(); } }).observe(view, {childList: true, subtree: true, characterData: true});

/* ---------- ticking ---------- */
async function tick(input) {
  const task = +input.dataset.clk, period = input.dataset.clp, on = input.checked;
  input.disabled = true;
  if (on) {
    const {data, error} = await db.from('checklist_checks').insert({task_id: task, period}).select().maybeSingle();
    if (error && !/duplicate|unique/i.test(error.message)) { input.checked = false; input.disabled = false; return say('Could not tick it: ' + error.message); }
    if (data) C.checks.push(data);
  } else {
    const {error} = await db.from('checklist_checks').delete().eq('task_id', task).eq('period', period);
    if (error) { input.checked = true; input.disabled = false; return say('Could not un-tick it: ' + error.message); }
    C.checks = C.checks.filter(k => !(k.task_id === task && k.period === period));
  }
  await load();
}

/* ---------- events ---------- */
view.addEventListener('click', async e => {
  if (location.hash.slice(1) !== 'todo') return;
  const tb = e.target.closest('[data-cltab]');
  if (tb) { C.tab = tb.dataset.cltab; decorate(true); if (C.tab === 'checklist') { draw(); load(); } const f = document.getElementById('cltab_' + C.tab); if (f) f.focus(); return; }
  const dd = e.target.closest('[data-clday]');
  if (dd) { const n = addDays(C.day, +dd.dataset.clday); if (n > today()) return; C.day = n; C.adding = null; draw(); return load(); }
  if (e.target.closest('.cltop .dt input')) { try { e.target.showPicker(); } catch (x) {} return; }
  if (e.target.closest('[data-cledit]')) return openEdit();
  if (e.target.closest('[data-clnew]')) return openNew();
  const ad = e.target.closest('[data-cladd]');
  if (ad) { C.adding = +ad.dataset.cladd; draw(); const n = document.getElementById('clNew'); if (n) n.focus(); }
});
view.addEventListener('keydown', async e => {
  const tb = e.target.closest('[data-cltab]');
  if (tb && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); const o = tb.dataset.cltab === 'tasks' ? 'checklist' : 'tasks'; const b = document.getElementById('cltab_' + o); if (b) { b.focus(); b.click(); } return; }
  if (e.target.id !== 'clNew') return;
  if (e.key === 'Escape') { C.adding = null; return draw(); }
  if (e.key !== 'Enter') return;
  e.preventDefault();
  const text = e.target.value.trim(), lid = +e.target.dataset.cll; if (!text) return;
  e.target.disabled = true;
  const so = Math.max(0, ...C.tasks.filter(t => t.checklist_id === lid).map(t => t.sort_order || 0)) + 1;
  const {error} = await db.from('checklist_tasks').insert({checklist_id: lid, text, sort_order: so});
  if (error) { e.target.disabled = false; return say('Could not add the task: ' + error.message); }
  say('Task added'); await load(); const n = document.getElementById('clNew'); if (n) { n.value = ''; n.focus(); }
});
view.addEventListener('change', e => {
  if (e.target.id === 'clDate') { const v = e.target.value; if (!v || v > today()) return; C.day = v; C.adding = null; draw(); return load(); }
  const c = e.target.closest('[data-clk]'); if (c) tick(c);
});

/* ---------- dialogs ---------- */
function dialog(id, html) {
  let d = document.getElementById(id);
  if (!d) { d = document.createElement('dialog'); d.id = id; d.className = 'cldlg'; document.body.appendChild(d); }
  d.innerHTML = html; if (!d.open) d.showModal(); return d;
}
const freqSel = (v, attrs) => `<select ${attrs}><option value="daily"${v === 'daily' ? ' selected' : ''}>Daily</option><option value="weekly"${v === 'weekly' ? ' selected' : ''}>Weekly</option></select>`;
function openNew() {
  if (ro()) return;
  const d = dialog('clNewDlg', `<form method="dialog" id="clNewF"><header><h2>New checklist</h2><button type="button" class="x" data-clx aria-label="Close">✕</button></header>
    <div class="bd"><label>Name<input id="clNName" required maxlength="60" placeholder="For example: Opening"></label>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><label>How often${freqSel('daily', 'id="clNFreq"')}</label><label>Due time (optional)<input type="time" id="clNDue"></label></div></div>
    <footer><button type="button" class="cn" data-clx>Cancel</button><button class="ok" value="ok">Create checklist</button></footer></form>`);
  const f = d.querySelector('form');
  d.querySelector('#clNName').focus();
  f.onsubmit = async ev => {
    ev.preventDefault();
    const name = d.querySelector('#clNName').value.trim(); if (!name) return d.querySelector('#clNName').focus();
    const so = Math.max(0, ...(C.lists || []).map(l => l.sort_order || 0)) + 1;
    const {error} = await db.from('checklists').insert({name, frequency: d.querySelector('#clNFreq').value, due_time: d.querySelector('#clNDue').value || null, sort_order: so});
    if (error) return say('Could not create it: ' + error.message);
    d.close(); say('Checklist created'); C.day = today(); await load();
  };
}
function editHtml() {
  const ls = (C.lists || []).filter(l => !l.deleted_at);
  if (!ls.length) return '<p class="muted">No checklists yet.</p>';
  return ls.map(l => {
    const ts = C.tasks.filter(t => t.checklist_id === l.id && !t.deleted_at);
    return `<section class="cle" data-el="${l.id}"><div class="lh">
      <label class="nmw">List name<input class="nm" data-f="name" value="${h(l.name)}" maxlength="60" required></label>
      <label>How often${freqSel(l.frequency, 'data-f="frequency"')}</label>
      <label>Due time<input type="time" data-f="due_time" value="${tm(l.due_time)}"></label>
      <button type="button" class="del" data-cldl="${l.id}">Delete list</button></div>
      <ol data-ol="${l.id}">${ts.length ? ts.map(t => `<li data-et="${t.id}">
        <button type="button" class="hd" aria-label="Drag to reorder" title="Drag to reorder">⋮⋮</button>
        <input data-f="text" value="${h(t.text)}" maxlength="200" aria-label="Task" required>
        <input class="nt" data-f="note" value="${h(t.note || '')}" maxlength="200" placeholder="Note (optional)" aria-label="Note">
        <label class="rq"><input type="checkbox" data-f="required"${t.required ? ' checked' : ''}>Required</label>
        <select class="dw" data-f="due_weekday" aria-label="Due"><option value="">No due day</option>${WD.map((w, i) => `<option value="${i}"${t.due_weekday === i ? ' selected' : ''}>Due ${w}</option>`).join('')}</select>
        <button type="button" class="del" data-cldt="${t.id}" aria-label="Delete task">✕</button></li>`).join('') : '<li class="none" style="display:block">No tasks yet. Use "+ Add task" on the list.</li>'}</ol></section>`;
  }).join('');
}
function openEdit() {
  if (ro()) return;
  const d = dialog('clEdDlg', `<form method="dialog" id="clEdF"><header><h2>Edit lists</h2><button type="button" class="x" data-clx aria-label="Close">✕</button></header>
    <div class="bd">${editHtml()}</div>
    <footer><button type="button" class="cn" data-clx>Cancel</button><button class="ok" value="ok">Save changes</button></footer></form>`);
  d.querySelector('form').onsubmit = async ev => { ev.preventDefault(); await saveEdit(d); };
}
async function saveEdit(d) {
  const ups = [];
  d.querySelectorAll('[data-el]').forEach(sec => {
    const l = C.lists.find(x => x.id === +sec.dataset.el); if (!l) return;
    const v = f => sec.querySelector(`.lh [data-f="${f}"]`).value;
    const name = v('name').trim(), row = {name: name || l.name, frequency: v('frequency'), due_time: v('due_time') || null};
    if (row.name !== l.name || row.frequency !== l.frequency || tm(row.due_time) !== tm(l.due_time)) ups.push(db.from('checklists').update(row).eq('id', l.id));
    sec.querySelectorAll('[data-et]').forEach((li, i) => {
      const t = C.tasks.find(x => x.id === +li.dataset.et); if (!t) return;
      const g = f => li.querySelector(`[data-f="${f}"]`);
      const text = g('text').value.trim();
      const r = {text: text || t.text, note: g('note').value.trim() || null, required: g('required').checked, due_weekday: g('due_weekday').value === '' ? null : +g('due_weekday').value, sort_order: i + 1};
      if (r.text !== t.text || (r.note || null) !== (t.note || null) || r.required !== !!t.required || r.due_weekday !== (t.due_weekday ?? null) || r.sort_order !== t.sort_order) ups.push(db.from('checklist_tasks').update(r).eq('id', t.id));
    });
  });
  const res = await Promise.all(ups), bad = res.find(r => r && r.error);
  if (bad) return say('Some changes were not saved: ' + bad.error.message);
  d.close(); say(ups.length ? 'Changes saved' : 'Nothing changed'); await load();
}
/* every delete asks "Are you sure?" first; deleted lists and tasks are hidden, past days still show them */
document.addEventListener('click', async e => {
  const dlg = e.target.closest('.cldlg'); if (!dlg) return;
  if (e.target.closest('[data-clx]')) return dlg.close();
  const b = e.target.closest('[data-cldl],[data-cldt]'); if (!b) return;
  if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.classList.add('sure'); b._t = b.textContent; b.textContent = 'Are you sure? Delete'; setTimeout(() => { if (b.isConnected && b.dataset.sure === '1') { b.dataset.sure = ''; b.classList.remove('sure'); b.textContent = b._t; } }, 5000); return; }
  const list = !!b.dataset.cldl, id = +(b.dataset.cldl || b.dataset.cldt);
  const {error} = await db.from(list ? 'checklists' : 'checklist_tasks').update({deleted_at: new Date().toISOString()}).eq('id', id);
  if (error) return say('Could not delete it: ' + error.message);
  say(list ? 'Checklist deleted' : 'Task deleted');
  (b.closest(list ? '[data-el]' : '[data-et]') || {remove() {}}).remove();
  await load();
});
/* drag to reorder (mouse and touch): hold the ⋮⋮ handle and move the row up or down */
document.addEventListener('pointerdown', e => {
  const hd = e.target.closest('.cle .hd'); if (!hd) return;
  e.preventDefault();
  const li = hd.closest('li'), ol = li.parentElement; li.classList.add('drag');
  const mv = ev => {
    const sib = [...ol.querySelectorAll(':scope>li[data-et]')].filter(x => x !== li);
    const after = sib.find(x => { const r = x.getBoundingClientRect(); return ev.clientY < r.top + r.height / 2; });
    if (after) ol.insertBefore(li, after); else ol.appendChild(li);
  };
  const up = () => { li.classList.remove('drag'); document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); };
  document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
});
/* keyboard users: arrow keys on the handle move the row */
document.addEventListener('keydown', e => {
  const hd = e.target.closest('.cle .hd'); if (!hd || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
  e.preventDefault(); const li = hd.closest('li');
  if (e.key === 'ArrowUp' && li.previousElementSibling) li.parentElement.insertBefore(li, li.previousElementSibling);
  if (e.key === 'ArrowDown' && li.nextElementSibling) li.parentElement.insertBefore(li.nextElementSibling, li);
  hd.focus();
});

/* load once for the Checklist badge; while the To Do page is open, refresh every minute (picks up ticks made on other devices) */
/* Dec 19 (Albert): only ask for the checklist once someone is signed in (before, it asked on the sign-in screen and the server logged "not signed in") */
decorate();
const loadIfIn = () => db.auth.getSession().then(({data}) => { if (data && data.session) load(); }).catch(() => {});
loadIfIn();
db.auth.onAuthStateChange((ev, session) => { if (session && (ev === 'SIGNED_IN' || ev === 'INITIAL_SESSION')) loadIfIn(); });
addEventListener('hashchange', () => { if (location.hash.slice(1) === 'todo') loadIfIn(); });
setInterval(() => { if (!document.hidden && location.hash.slice(1) === 'todo' && !document.querySelector('.cldlg[open]') && (document.activeElement || {}).id !== 'clNew') { if (C.day < today() && C.tab !== 'checklist') C.day = today(); load(); } }, 60000);
})();
