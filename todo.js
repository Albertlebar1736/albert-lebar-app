/* To Do List page (Albert, Dec 7): shared tasks for the shop and workshop.
   Counters, left menu (views + people), add box (assignee, due date, priority, link), tasks grouped by
   Overdue / Today / Upcoming / No due date, and a collapsed Done list.
   app.js keeps its variables private, so this file replaces the app's To Do page once the app has drawn it.
   Links open through the app's own handlers: a piece opens its design ([data-edit]), an order or a customer
   opens its window (tr.row[data-t][data-id]). */
(() => {
const view = document.getElementById('view');
if (!view || !window.supabase) return;
const db = window.supabase.createClient('https://fwzholwhnxgzjnrtidhv.supabase.co', 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-');
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const COLORS = ['#2F5D3A', '#9a7b2f', '#1d4f91', '#8a3b6e', '#b5562c', '#2b7a78', '#5b4bb7', '#6b6b2a'];
const PRI = ['High', 'Normal', 'Low'];
const T = {rows: null, staff: [], me: '', links: {}, busy: false, err: '', v: 'all', who: '', showDone: false, pick: null};
const say = m => { const t = document.getElementById('toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(t._s); t._s = setTimeout(() => t.classList.remove('on'), 2600); };
const iso = d => { const z = new Date(d); z.setMinutes(z.getMinutes() - z.getTimezoneOffset()); return z.toISOString().slice(0, 10); };
const today = () => iso(new Date());
const weekStart = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - d.getDay()); return d; };   // week starts Sunday
const fmtDue = d => { if (!d) return ''; const t = today(); if (d === t) return 'Today'; const tm = new Date(); tm.setDate(tm.getDate() + 1); if (d === iso(tm)) return 'Tomorrow'; return new Date(d + 'T00:00').toLocaleDateString('en-GB', {day: 'numeric', month: 'short'}); };
const initials = n => String(n || '?').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
const person = email => T.staff.find(s => s.email === email);
const badge = (email, big) => { const p = person(email); if (!p) return `<span class="tdb${big ? ' bg' : ''} none" title="Not assigned">–</span>`; return `<span class="tdb${big ? ' bg' : ''}" style="background:${p.color}" title="${h(p.name)}">${h(initials(p.name))}</span>`; };

document.head.insertAdjacentHTML('beforeend', `<style>
#view>.phead.tdh{align-items:flex-end}
.tdc{display:flex;gap:12px;flex-wrap:wrap}
.tdc .c{border:1px solid var(--line);border-radius:10px;background:#fff;padding:10px 16px;min-width:104px}
.tdc .c small{display:block;font-size:12px;color:var(--mute);white-space:nowrap}.tdc .c b{font-size:24px;font-weight:600;font-variant-numeric:tabular-nums}
.tdc .c.red b{color:var(--red)}.tdc .c.green b{color:#2F5D3A}
.tdw{display:grid;grid-template-columns:240px minmax(0,1fr);gap:24px;align-items:start}
.tdm{display:grid;gap:4px;position:sticky;top:calc(var(--al-band-h, 0px) + 12px)}
.tdm button{display:flex;align-items:center;gap:10px;width:100%;min-height:42px;padding:0 12px;border:0;border-radius:8px;background:none;text-align:left;cursor:pointer;font-size:15px;color:var(--ink)}
.tdm button:hover{background:var(--panel)}.tdm button.on{background:#e3efe6;font-weight:600}
.tdm button .n{margin-left:auto;font-size:13px;color:var(--mute);font-variant-numeric:tabular-nums}
.tdm h3{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--mute);margin:18px 12px 6px;font-weight:600}
.tdb{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:50%;color:#fff;font:600 11px Inter,system-ui,sans-serif;flex:none;letter-spacing:.02em}
.tdb.bg{width:30px;height:30px;font-size:12px}.tdb.none{background:#d8d8d8;color:#666}
.tda{border:1px solid var(--line);border-radius:12px;background:#fff;padding:14px;display:grid;gap:10px;margin-bottom:22px}
.tda .t{width:100%;min-height:48px;border:1px solid var(--line);border-radius:8px;padding:0 14px;font-size:16px}
.tda .r{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(130px,.85fr) minmax(0,.9fr) minmax(0,1.4fr) auto;gap:10px;align-items:end}
.tda label{display:grid;gap:4px;font-size:12px;color:var(--mute)}
.tda select,.tda input:not(.t){min-height:44px;border:1px solid var(--line);border-radius:8px;padding:0 10px;font-size:15px;background:#fff;color:var(--ink)}
.tda .lk{position:relative}
.tda .lr{position:absolute;left:0;right:0;top:100%;margin-top:4px;background:#fff;border:1px solid var(--line);border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.12);z-index:30;max-height:260px;overflow:auto}
.tda .lr button{display:flex;gap:8px;width:100%;padding:9px 12px;border:0;background:none;text-align:left;cursor:pointer;font-size:14px}
.tda .lr button:hover,.tda .lr button:focus{background:var(--panel)}.tda .lr small{color:var(--mute)}
.tda .lsel{display:flex;align-items:center;gap:6px;min-height:44px}
.tda .add{min-height:44px;padding:0 22px}
.tdg{margin:0 0 18px}
.tdg h4{display:flex;align-items:center;gap:8px;font-size:13px;letter-spacing:.12em;text-transform:uppercase;margin:0 0 8px;color:var(--mute);font-weight:600}
.tdg h4 .n{font-weight:400;letter-spacing:0}
.tdg.over h4{color:var(--red)}
.tdl{list-style:none;margin:0;padding:0;border:1px solid var(--line);border-radius:12px;background:#fff;overflow:hidden}
.tdl li{display:flex;align-items:center;gap:12px;padding:12px 14px;border-top:1px solid var(--line)}
.tdl li:first-child{border-top:0}
.tdl input[type=checkbox]{width:22px;height:22px;accent-color:#2F5D3A;flex:none;cursor:pointer}
.tdl .tx{flex:1;min-width:0}.tdl .tx b{display:block;font-weight:500;overflow-wrap:anywhere}.tdl .tx span{display:block;font-size:13px;color:var(--mute)}
.tdl .ch{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;align-items:center}
.tdl li.dn .tx b{text-decoration:line-through;color:var(--mute)}
.chip{display:inline-flex;align-items:center;gap:4px;font-size:12px;padding:3px 10px;border-radius:99px;border:1px solid var(--line);background:var(--panel);white-space:nowrap;color:var(--ink)}
.chip.hi{color:#b3261e;background:#fdeaea;border-color:#f3c7c4}.chip.lo{color:#5f6368;background:#f1f1f1;border-color:#dcdcdc}
.chip.due.over{color:#b3261e;background:#fdeaea;border-color:#f3c7c4}.chip.due.tod{color:#8a5a00;background:#fff3d6;border-color:#f3dc9f}
button.chip.lnk{cursor:pointer;font:600 13px/1.2 "Cormorant Garamond",Georgia,serif;font-variant-numeric:lining-nums;letter-spacing:.02em;background:#fff}
button.chip.lnk:hover{border-color:#2F5D3A}
.chip.sub{background:#fff;color:var(--mute)}
.tdl .x{min-width:34px;min-height:34px;padding:0;color:var(--mute)}.tdl .x.sure{color:var(--red);border-color:var(--red);width:auto;padding:0 8px}
.tdd{display:flex;align-items:center;gap:10px;margin:24px 0 8px}
.tdd button{background:none;border:0;color:#2F5D3A;text-decoration:underline;cursor:pointer;font-size:14px;padding:6px}
.tde{padding:22px;text-align:center;color:var(--mute);border:1px dashed var(--line);border-radius:12px;background:#fff}
@media(max-width:900px){.tdw{grid-template-columns:minmax(0,1fr)}
 .tdm{position:static;display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding-bottom:4px}
 .tdm button{width:auto;flex:none;min-height:38px;border:1px solid var(--line);border-radius:99px;background:#fff;padding:0 14px;font-size:14px}
 .tdm button.on{background:#2F5D3A;color:#fff;border-color:#2F5D3A}.tdm button.on .n{color:#e3efe6}
 .tdm h3{display:none}.tdm .tdb{width:22px;height:22px;font-size:10px}
 .tda .r{grid-template-columns:1fr 1fr}.tda .lk{grid-column:1/-1}.tda .add{grid-column:1/-1}}
@media(max-width:600px){.tdc{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));width:100%;gap:8px}.tdc .c{min-width:0;padding:8px 12px}.tdc .c b{font-size:20px}
 .tdl li{flex-wrap:wrap;gap:8px 12px}.tdl .tx{flex:1 1 calc(100% - 80px)}.tdl .ch{flex:1 1 100%;justify-content:flex-start;padding-left:34px}}
</style>`);

/* ---------- data ---------- */
async function load() {
  if (T.busy) return; T.busy = true;
  try {
    const [{data: u}, tr, sd] = await Promise.all([db.auth.getUser(), db.from('todos').select('*').order('created_at', {ascending: false}),
      db.rpc('staff_directory')]);
    if (tr.error) throw tr.error;
    /* names of the whole team come from staff_directory(); older setups fall back to the staff table */
    const sr = sd.error ? await db.from('staff').select('name,email,active,is_owner').order('is_owner', {ascending: false}).order('name') : sd;
    let va = ''; try { va = (sessionStorage.getItem('al_viewas') || '').toLowerCase(); } catch (e) {}   // "View as" preview: "My tasks" are that person's
    T.me = va || ((u && u.user && u.user.email) || '').toLowerCase();
    T.staff = (sr.data || []).filter(s => s.active || s.is_owner).map((s, i) => ({...s, color: COLORS[i % COLORS.length]}));
    T.rows = tr.data || [];
    await loadLinks(T.rows);
    T.err = '';
  } catch (e) { T.err = e.message || String(e); T.rows = T.rows || []; }
  T.busy = false; draw();
}
async function loadLinks(rows) {
  const ids = t => [...new Set(rows.filter(r => r.link_type === t && r.link_id).map(r => r.link_id))];
  const P = ids('piece'), O = ids('order'), C = ids('customer');
  const [pr, or, cr] = await Promise.all([
    P.length ? db.from('item_pieces').select('id,code,item_id').in('id', P) : {data: []},
    O.length ? db.from('orders').select('id,description').in('id', O) : {data: []},
    C.length ? db.from('customers').select('id,name').in('id', C) : {data: []}]);
  const its = [...new Set((pr.data || []).map(p => p.item_id))];
  const ir = its.length ? await db.from('items').select('id,sku').in('id', its) : {data: []};
  (pr.data || []).forEach(p => { const it = (ir.data || []).find(i => i.id === p.item_id) || {}; T.links['piece:' + p.id] = {label: p.code || it.sku || 'Piece', item: p.item_id, pid: p.id}; });
  (or.data || []).forEach(o => { T.links['order:' + o.id] = {label: 'Order #' + o.id, title: o.description}; });
  (cr.data || []).forEach(c => { T.links['customer:' + c.id] = {label: c.name}; });
}

/* ---------- counts and filters ---------- */
const open = () => (T.rows || []).filter(r => !r.done);
const isOver = r => r.due_date && r.due_date < today();
const isToday = r => r.due_date === today();
function counts() {
  const o = open(), ws = weekStart();
  return {open: o.length, today: o.filter(isToday).length, over: o.filter(isOver).length,
    doneWeek: (T.rows || []).filter(r => r.done && r.done_at && new Date(r.done_at) >= ws).length,
    mine: o.filter(r => r.assignee === T.me).length, done: (T.rows || []).filter(r => r.done).length};
}
const pass = r => (!T.who || r.assignee === T.who) && (T.v !== 'mine' || r.assignee === T.me) && (T.v !== 'today' || isToday(r));
const pRank = r => ({High: 0, Normal: 1, Low: 2})[r.priority] ?? 1;
const byDue = (a, b) => String(a.due_date || '9999').localeCompare(String(b.due_date || '9999')) || String(a.due_time || '99').localeCompare(String(b.due_time || '99')) || pRank(a) - pRank(b) || String(b.created_at).localeCompare(String(a.created_at));

/* ---------- drawing ---------- */
function rowHtml(r) {
  const L = r.link_type && T.links[r.link_type + ':' + r.link_id];
  const tm = r.due_time ? String(r.due_time).slice(0, 5) : '';
  const due = r.due_date || tm ? `<span class="chip due${!r.done && isOver(r) ? ' over' : !r.done && isToday(r) ? ' tod' : ''}">${h([r.due_date ? fmtDue(r.due_date) : '', tm].filter(Boolean).join(' · '))}</span>` : '';
  const pri = `<span class="chip ${r.priority === 'High' ? 'hi' : r.priority === 'Low' ? 'lo' : ''}">${h(r.priority || 'Normal')}</span>`;
  const sub = r.subject ? `<span class="chip sub">${h(r.subject)}${r.page ? ' · ' + h(r.page) : ''}</span>` : '';
  const lnk = L ? `<button type="button" class="chip lnk" data-lk="${h(r.link_type)}:${r.link_id}" title="${h(L.title || 'Open')}">${h(L.label)}</button>` : '';
  return `<li class="${r.done ? 'dn' : ''}" data-id="${r.id}"><input type="checkbox" data-tk="${r.id}"${r.done ? ' checked' : ''} aria-label="Done: ${h(r.text)}">
    <div class="tx"><b>${h(r.text)}</b>${r.note ? `<span>${h(r.note)}</span>` : ''}</div>
    <div class="ch">${pri}${sub}${lnk}${due}${badge(r.assignee)}<button type="button" class="btn sm x" data-tx="${r.id}" aria-label="Delete task" title="Delete">×</button></div></li>`;
}
function listHtml() {
  if (!T.rows) return '<p class="muted">Loading tasks…</p>';
  const all = (T.rows || []).filter(pass);
  const done = all.filter(r => r.done).sort((a, b) => String(b.done_at || '').localeCompare(String(a.done_at || '')));
  if (T.v === 'done') return done.length ? `<ul class="tdl">${done.map(rowHtml).join('')}</ul>` : '<p class="tde">No finished tasks yet.</p>';
  const o = all.filter(r => !r.done).sort(byDue), t = today();
  const groups = [['over', 'Overdue', o.filter(r => r.due_date && r.due_date < t)], ['tod', 'Today', o.filter(r => r.due_date === t)],
    ['up', 'Upcoming', o.filter(r => r.due_date && r.due_date > t)], ['none', 'No due date', o.filter(r => !r.due_date)]].filter(g => g[2].length);
  const body = groups.length ? groups.map(([k, l, list]) => `<section class="tdg ${k}"><h4>${l} <span class="n">${list.length}</span></h4><ul class="tdl">${list.map(rowHtml).join('')}</ul></section>`).join('')
    : `<p class="tde">${T.v === 'today' ? 'Nothing due today.' : 'No open tasks. Add one above.'}</p>`;
  const dn = T.v === 'all' || T.v === 'mine' ? done : [];
  return body + (dn.length ? `<div class="tdd"><h4 style="margin:0;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:var(--mute)">Done <span style="font-weight:400;letter-spacing:0">${dn.length}</span></h4><button type="button" data-showdone>${T.showDone ? 'hide' : 'show'}</button></div>${T.showDone ? `<ul class="tdl">${dn.map(rowHtml).join('')}</ul>` : ''}` : '');
}
function menuHtml(c) {
  const b = (v, label, n) => `<button type="button" data-v="${v}" class="${T.v === v && !T.who ? 'on' : ''}">${label}<span class="n">${n}</span></button>`;
  return b('all', 'All tasks', c.open) + b('mine', 'My tasks', c.mine) + b('today', 'Due today', c.today) + b('done', 'Done', c.done) +
    `<h3>People</h3>` + T.staff.map(p => `<button type="button" data-who="${h(p.email)}" class="${T.who === p.email ? 'on' : ''}">${badge(p.email, 1)}<span>${h(p.name)}</span><span class="n">${open().filter(r => r.assignee === p.email).length}</span></button>`).join('');
}
function addHtml() {
  const me = T.staff.some(s => s.email === T.me) ? T.me : '';
  return `<form class="tda" id="td_add" autocomplete="off">
    <input class="t" id="td_text" placeholder="+ Add a task and press Enter" aria-label="New task" maxlength="300">
    <div class="r">
      <label>Assignee<select id="td_who"${T.staff.length ? ' data-ready="1"' : ''}><option value="">Nobody</option>${T.staff.map(p => `<option value="${h(p.email)}"${p.email === me ? ' selected' : ''}>${h(p.name)}${p.email === T.me ? ' (me)' : ''}</option>`).join('')}</select></label>
      <label>Due date<input type="date" id="td_due"></label>
      <label>Time<input type="time" id="td_time" step="900"></label>
      <label>Priority<select id="td_pri">${PRI.map(p => `<option${p === 'Normal' ? ' selected' : ''}>${p}</option>`).join('')}</select></label>
      <label class="lk">Link to piece / order / customer<input id="td_link" type="search" placeholder="Search by code or name"><div class="lr" id="td_lr" hidden></div></label>
      <button class="btn pri add" id="td_go">Add</button>
    </div>
    <input id="td_note" placeholder="Note (optional)" aria-label="Note" style="min-height:40px;border:1px solid var(--line);border-radius:8px;padding:0 12px;font-size:14px">
  </form>`;
}
function draw() {
  const root = document.getElementById('tdRoot'); if (!root) return;
  const c = counts();
  view.querySelectorAll(':scope>.crumb,:scope>.phead').forEach(e => e.remove());
  const tmp = document.createElement('div');
  tmp.innerHTML = `<p class="crumb"><a href="#dashboard">Dashboard</a><span>/</span>To Do List</p>
  <div class="phead tdh"><div><h1>To Do List</h1><p class="sub">Shared tasks for the shop and workshop.</p></div>
  <div class="pacts"><div class="tdc"><div class="c"><small>Open</small><b>${T.rows ? c.open : '…'}</b></div><div class="c"><small>Due today</small><b>${T.rows ? c.today : '…'}</b></div><div class="c red"><small>Overdue</small><b>${T.rows ? c.over : '…'}</b></div><div class="c green"><small>Done this week</small><b>${T.rows ? c.doneWeek : '…'}</b></div></div></div></div>`;
  view.insertBefore(tmp.children[0], root); view.insertBefore(tmp.children[0], root);
  const keep = {};
  ['td_text', 'td_who', 'td_due', 'td_time', 'td_pri', 'td_link', 'td_note'].forEach(id => { const el = document.getElementById(id); if (el && (id !== 'td_who' || el.dataset.ready)) keep[id] = el.value; });
  const focus = document.activeElement && document.activeElement.id;
  root.innerHTML = `${T.err ? `<p class="err">Could not load tasks: ${h(T.err)}</p>` : ''}<div class="tdw"><nav class="tdm" aria-label="Task views">${menuHtml(c)}</nav>
    <div>${addHtml()}<div id="td_list">${listHtml()}</div></div></div>`;
  Object.entries(keep).forEach(([id, v]) => { const el = document.getElementById(id); if (el) el.value = v; });
  if (focus && document.getElementById(focus)) document.getElementById(focus).focus();
  wire();
}
const redrawList = () => { const l = document.getElementById('td_list'); if (l) l.innerHTML = listHtml(); };

/* ---------- actions ---------- */
let lt = null;
function wire() {
  const f = document.getElementById('td_add');
  f.onsubmit = async e => {
    e.preventDefault();
    const text = document.getElementById('td_text').value.trim();
    if (!text) { document.getElementById('td_text').focus(); return; }
    const btn = document.getElementById('td_go'); btn.disabled = true;
    const row = {text, done: false, assignee: document.getElementById('td_who').value || null, due_date: document.getElementById('td_due').value || null, due_time: document.getElementById('td_time').value || null,
      priority: document.getElementById('td_pri').value || 'Normal', note: document.getElementById('td_note').value.trim() || null,
      link_type: T.pick ? T.pick.type : null, link_id: T.pick ? T.pick.id : null};
    const {error} = await db.from('todos').insert(row);
    btn.disabled = false;
    if (error) return say('Could not add the task: ' + error.message);
    ['td_text', 'td_note', 'td_link', 'td_due', 'td_time'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    T.pick = null; say('Task added');
    await load(); const t = document.getElementById('td_text'); if (t) t.focus();
  };
  document.getElementById('td_text').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); f.requestSubmit(); } };
  const li = document.getElementById('td_link'), lr = document.getElementById('td_lr');
  if (T.pick && !li.value) li.value = T.pick.label;
  li.oninput = () => { T.pick = null; clearTimeout(lt); lt = setTimeout(() => search(li.value.trim(), lr), 250); };
  li.onkeydown = e => { if (e.key === 'Escape') lr.hidden = true; if (e.key === 'ArrowDown') { const b = lr.querySelector('button'); if (b) { e.preventDefault(); b.focus(); } } if (e.key === 'Enter') e.preventDefault(); };
  lr.onclick = e => { const b = e.target.closest('[data-pk]'); if (!b) return; const [type, id] = b.dataset.pk.split(':'); T.pick = {type, id: +id, label: b.dataset.label}; li.value = b.dataset.label; lr.hidden = true; };
}
async function search(q, box) {
  if (q.length < 2) { box.hidden = true; return; }
  const like = '%' + q.replace(/[%_,()]/g, ' ') + '%';
  const num = /^\d+$/.test(q) ? +q : null;
  const [pr, ir, or, cr] = await Promise.all([
    db.from('item_pieces').select('id,code,item_id').ilike('code', like).is('deleted_at', null).limit(6),
    db.from('items').select('id,sku,name').or(`sku.ilike.${like},name.ilike.${like}`).is('deleted_at', null).limit(6),
    num ? db.from('orders').select('id,description').eq('id', num).limit(3) : db.from('orders').select('id,description').ilike('description', like).limit(4),
    db.from('customers').select('id,name').ilike('name', like).limit(5)]);
  /* a design matched by SKU or name: offer its pieces */
  const designIds = (ir.data || []).map(i => i.id);
  const dp = designIds.length ? await db.from('item_pieces').select('id,code,item_id').in('item_id', designIds).is('deleted_at', null).limit(8) : {data: []};
  const pieces = [...(pr.data || []), ...(dp.data || [])].filter((p, i, a) => a.findIndex(x => x.id === p.id) === i).slice(0, 8);
  const pItems = [...new Set(pieces.map(p => p.item_id))];
  const sk = pItems.length ? ((await db.from('items').select('id,sku,name').in('id', pItems)).data || []) : [];
  const res = [
    ...pieces.map(p => { const it = sk.find(i => i.id === p.item_id) || {}; const label = p.code || it.sku || 'Piece'; return {k: 'piece:' + p.id, label, sub: 'Piece · ' + (it.name || '')}; }),
    ...(or.data || []).map(o => ({k: 'order:' + o.id, label: 'Order #' + o.id, sub: o.description || 'Order'})),
    ...(cr.data || []).map(c => ({k: 'customer:' + c.id, label: c.name, sub: 'Customer'}))];
  box.innerHTML = res.length ? res.map(r => `<button type="button" data-pk="${r.k}" data-label="${h(r.label)}"><b>${h(r.label)}</b><small>${h(r.sub)}</small></button>`).join('') : '<p class="muted" style="margin:0;padding:10px 12px">Nothing found</p>';
  box.hidden = false;
}
function openLink(type, id) {
  const L = T.links[type + ':' + id];
  if (type === 'piece') {
    if (!L) return;
    const b = document.createElement('button'); b.type = 'button'; b.hidden = true; b.dataset.edit = L.item; view.appendChild(b); b.click(); b.remove();
    let n = 0; const t = setInterval(() => { const tr = document.querySelector(`#dlgForm .pcs tr[data-pid="${id}"]`); if (tr) { clearInterval(t); tr.classList.add('stk-hit'); tr.style.background = 'var(--goldbg)'; tr.scrollIntoView({block: 'center'}); } else if (++n > 40) clearInterval(t); }, 150);
    return;
  }
  const t = type === 'order' ? 'orders' : 'customers';
  const tb = document.createElement('table'); tb.hidden = true;
  tb.innerHTML = `<tbody><tr class="row" data-t="${t}" data-id="${id}"><td>.</td></tr></tbody>`;
  view.appendChild(tb); tb.querySelector('td').click(); tb.remove();
}
view.addEventListener('click', async e => {
  if (!document.getElementById('tdRoot')) return;
  const v = e.target.closest('[data-v]'); if (v && v.closest('.tdm')) { T.v = v.dataset.v; T.who = ''; return draw(); }
  const w = e.target.closest('[data-who]'); if (w) { T.who = T.who === w.dataset.who ? '' : w.dataset.who; if (T.v === 'done') T.v = 'all'; return draw(); }
  if (e.target.closest('[data-showdone]')) { T.showDone = !T.showDone; return redrawList(); }
  const lk = e.target.closest('[data-lk]'); if (lk) { const [type, id] = lk.dataset.lk.split(':'); return openLink(type, +id); }
  const x = e.target.closest('[data-tx]');
  if (x) {
    if (x.dataset.sure !== '1') { x.dataset.sure = '1'; x.classList.add('sure'); x.textContent = 'Delete?'; setTimeout(() => { if (x.isConnected) { x.dataset.sure = ''; x.classList.remove('sure'); x.textContent = '×'; } }, 4000); return; }
    const {error} = await db.from('todos').delete().eq('id', +x.dataset.tx);
    if (error) return say(error.message);
    T.rows = T.rows.filter(r => r.id !== +x.dataset.tx); say('Task deleted'); return draw();
  }
  if (!e.target.closest('.tda .lk')) { const lr = document.getElementById('td_lr'); if (lr) lr.hidden = true; }
});
view.addEventListener('change', async e => {
  const c = e.target.closest('[data-tk]'); if (!c || !document.getElementById('tdRoot')) return;
  const id = +c.dataset.tk, done = c.checked;
  const {data, error} = await db.from('todos').update({done}).eq('id', id).select().maybeSingle();
  if (error) { c.checked = !done; return say(error.message); }
  const r = T.rows.find(x => x.id === id); if (r) Object.assign(r, data || {done, done_at: done ? new Date().toISOString() : null});
  say(done ? 'Moved to Done' : 'Task reopened'); draw();
});

/* ---------- replace the app's To Do page ---------- */
const onTodo = () => location.hash.slice(1) === 'todo';
function apply() {
  if (!onTodo() || document.getElementById('tdRoot')) return;
  if (!document.getElementById('tf')) return;           // the app has not drawn its To Do page yet
  view.textContent = '';
  const root = document.createElement('div'); root.id = 'tdRoot'; view.appendChild(root);
  draw(); load();
}
new MutationObserver(apply).observe(view, {childList: true});
window.addEventListener('hashchange', () => { if (onTodo()) apply(); });
apply();
})();
