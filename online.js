/* Team online status (Albert, Dec 8).
   1. While someone uses the app, their last activity time is saved about once a minute (staff.last_seen_at, through staff_ping()).
   2. The Team page gets: an initials badge with an online dot before each name, a Status column (Online / Last seen ...),
      an "X online now" pill next to "+ Add person", an Edit button on every row, and a note under the table.
   app.js keeps its variables private, so this file adds to the Team table after the app draws it.
   Edit uses the app's own row click, which opens the "Edit team member" window. */
(() => {
const view = document.getElementById('view');
if (!view || !window.supabase) return;
const db = window.supabase.createClient('https://fwzholwhnxgzjnrtidhv.supabase.co', 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-');
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const COLORS = ['#2F5D3A', '#9a7b2f', '#1d4f91', '#8a3b6e', '#b5562c', '#2b7a78', '#5b4bb7', '#6b6b2a'];   // same order as the To Do List
const ONLINE_MS = 5 * 60 * 1000;
const PEN = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>';
const T = {staff: [], signIns: {}, at: 0};
const put = (el, html) => { if (el._onl !== html) { el.innerHTML = html; el._onl = html; } };   // only touch the page when something changed

document.head.insertAdjacentHTML('beforeend', `<style>
.onl-pill{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border-radius:99px;background:#e3f3e7;color:#1f6b35;border:1px solid #c5e5cd;font-weight:600;font-size:14px;white-space:nowrap}
.onl-pill i{width:9px;height:9px;border-radius:50%;background:#2e9d4f;box-shadow:0 0 0 3px rgba(46,157,79,.18)}
.onl-nm{display:flex;align-items:center;gap:12px}
.onl-av{position:relative;flex:none;width:36px;height:36px;border-radius:50%;color:#fff;display:inline-flex;align-items:center;justify-content:center;font:600 13px Inter,system-ui,sans-serif;letter-spacing:.02em}
.onl-av i{position:absolute;right:-1px;bottom:-1px;width:11px;height:11px;border-radius:50%;background:#b9bdb8;box-shadow:0 0 0 2px #fff}
.onl-av.on i{background:#2e9d4f}
.pill.onl-on{color:#1f6b35;background:#e3f3e7;border-color:#c5e5cd;font-weight:600}
.onl-off{color:var(--mute);font-size:13px;white-space:nowrap}
.onl-edit{background:#fff!important;border:1px solid var(--line)!important;color:var(--ink)!important;gap:6px;min-height:36px;padding:0 12px;font-size:14px}
.onl-edit:hover{border-color:#2F5D3A!important;color:#2F5D3A!important}
.onl-note{margin:12px 2px 0;font-size:12px;color:var(--mute)}
td.onl-ec{text-align:right;width:1%;white-space:nowrap}
#view table.onl-t td{vertical-align:middle}
@media(max-width:600px){
 #view table.onl-t tbody{display:grid;gap:12px}
 #view table.onl-t tr.row{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:6px 12px;padding:14px;border:1px solid var(--line);border-radius:12px;background:#fff}
 #view table.onl-t tr.row td{padding:0;border:0}
 #view table.onl-t tr.row td::before{display:none}
 #view table.onl-t td[data-l="Name"]{grid-column:1;grid-row:1}
 #view table.onl-t td.onl-ec{grid-column:2;grid-row:1 / span 2;align-self:center}
 #view table.onl-t tr.row td[data-l="Status"]{grid-column:1;grid-row:2;padding-left:48px}
 #view table.onl-t tr.row :is(td[data-l="Email"],td[data-l="Role"],td[data-l="Access"]){grid-column:1 / -1;padding-left:48px;font-size:13px;color:var(--mute)}
 #view table.onl-t td[data-l="Role"]:empty,#view table.onl-t td[data-l="Access"]:empty{display:none}
 .onl-edit{min-height:40px}
 .onl-pill{min-height:40px;padding:0 14px}
}
</style>`);

/* ---------- 1. save my activity ---------- */
let lastPing = 0, used = Date.now();
['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(ev => addEventListener(ev, () => { used = Date.now(); }, {passive: true, capture: true}));
async function ping(force) {
  if (document.hidden) return;
  try { if (sessionStorage.getItem('al_viewas')) return; } catch (e) {}   // an Admin's "View as" preview does not count as activity
  if (!force && Date.now() - used > 2 * 60 * 1000) return;   // nobody has touched the app for 2 minutes
  if (!force && Date.now() - lastPing < 55 * 1000) return;
  const {data: {session}} = await db.auth.getSession();
  if (!session) return;
  lastPing = Date.now();
  const {data} = await db.rpc('staff_ping');
  const me = T.staff.find(s => s.email === (session.user.email || '').toLowerCase());
  if (me && data) { me.last_seen_at = data; paint(); }
}
setInterval(() => ping(false), 15 * 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { used = Date.now(); ping(true); } });
setTimeout(() => ping(true), 1500);

/* ---------- 2. Team page ---------- */
const onTeam = () => location.hash.slice(1) === 'team';
const isOn = s => s.last_seen_at && Date.now() - new Date(s.last_seen_at) < ONLINE_MS;
const initials = n => String(n || '?').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
function ago(t) {
  if (!t) return 'Not signed in yet';
  const m = Math.max(1, Math.round((Date.now() - new Date(t)) / 60000));
  if (m < 60) return `Last seen ${m} min ago`;
  const hr = Math.round(m / 60); if (hr < 24) return `Last seen ${hr} h ago`;
  const d = Math.round(hr / 24); if (d < 30) return `Last seen ${d} ${d === 1 ? 'day' : 'days'} ago`;
  return 'Last seen ' + new Date(t).toLocaleDateString('en-GB', {day: 'numeric', month: 'short', year: 'numeric'});
}
async function load() {
  const [sr, si] = await Promise.all([
    db.from('staff').select('email,name,is_owner,active,last_seen_at').order('is_owner', {ascending: false}).order('name'),
    db.rpc('staff_sign_ins').then(r => r, () => ({data: []}))]);
  if (sr.error) return;
  const list = sr.data || [];
  /* colours follow the To Do List: active people and the owner first, then the others */
  const first = list.filter(s => s.active || s.is_owner), rest = list.filter(s => !(s.active || s.is_owner));
  T.staff = [...first, ...rest].map((s, i) => ({...s, email: String(s.email || '').toLowerCase(), color: COLORS[i % COLORS.length]}));
  T.signIns = {}; (si.data || []).forEach(x => { T.signIns[String(x.email || '').toLowerCase()] = x.last_sign_in_at; });
  T.at = Date.now();
  paint();
}
const lastSeen = s => [s.last_seen_at, T.signIns[s.email]].filter(Boolean).sort().pop();

function paint() {
  if (!onTeam()) return;
  const tb = view.querySelector('table.stack'); if (!tb || !tb.querySelector('tr.row[data-t="staff"]')) return;
  tb.classList.add('onl-t');
  /* header: Status after Name, empty cell for Edit */
  const hr = tb.querySelector('thead tr');
  if (hr && !hr.querySelector('.onl-h')) {
    const th = document.createElement('th'); th.className = 'onl-h'; th.textContent = 'Status';
    hr.children[0].after(th);
    const te = document.createElement('th'); te.className = 'onl-h'; te.innerHTML = '<span hidden>Edit</span>'; hr.appendChild(te);
  }
  tb.querySelectorAll('tr.row[data-t="staff"]').forEach(tr => {
    const s = T.staff.find(x => x.email === String(tr.dataset.id || '').toLowerCase()) || {email: tr.dataset.id, name: '', color: '#8a8f89'};
    const on = isOn(s);
    const nameTd = tr.children[0];
    let nm = nameTd.querySelector('.onl-nm');
    if (!nm) {
      nm = document.createElement('div'); nm.className = 'onl-nm';
      const av = document.createElement('span'); av.className = 'onl-av'; av.setAttribute('aria-hidden', 'true');
      const txt = document.createElement('span'); while (nameTd.firstChild) txt.appendChild(nameTd.firstChild);
      nm.append(av, txt); nameTd.appendChild(nm);
    }
    const av = nm.querySelector('.onl-av');
    av.style.background = s.color; av.classList.toggle('on', on);
    put(av, `${h(initials(s.name || nameTd.textContent))}<i></i>`);
    let st = tr.querySelector('td.onl-st');
    if (!st) { st = document.createElement('td'); st.className = 'onl-st'; st.dataset.l = 'Status'; nameTd.after(st); }
    put(st, on ? '<span class="pill onl-on">Online</span>' : `<span class="onl-off">${h(ago(lastSeen(s)))}</span>`);
    if (!tr.querySelector('td.onl-ec')) {
      const ec = document.createElement('td'); ec.className = 'onl-ec'; ec.dataset.l = '';
      ec.innerHTML = `<button type="button" class="btn onl-edit" aria-label="Edit ${h(s.name || s.email)}">${PEN}<span>Edit</span></button>`;
      tr.appendChild(ec);
    }
  });
  /* "X online now" pill next to "+ Add person" */
  const pacts = view.querySelector(':scope>.phead .pacts');
  if (pacts) {
    let pill = pacts.querySelector('.onl-pill');
    if (!pill) { pill = document.createElement('span'); pill.className = 'onl-pill'; pill.setAttribute('role', 'status'); pacts.prepend(pill); }
    const n = T.at ? T.staff.filter(isOn).length : null;
    put(pill, `<i></i>${n == null ? '…' : n} online now`);
  }
  /* note under the table */
  const box = tb.closest('.scroll') || tb;
  if (!box.parentNode.querySelector('.onl-note')) {
    const p = document.createElement('p'); p.className = 'onl-note'; p.textContent = 'Online = active in the app in the last 5 minutes.';
    box.after(p);
  }
}
let busy = false;
new MutationObserver(() => {
  if (!onTeam() || busy) return;
  busy = true; requestAnimationFrame(() => { busy = false; paint(); if (Date.now() - T.at > 20 * 1000) load(); });
}).observe(view, {childList: true, subtree: true});
window.addEventListener('hashchange', () => { if (onTeam()) load(); });
setInterval(() => { if (onTeam() && !document.hidden) load(); }, 30 * 1000);
if (onTeam()) load();
})();
