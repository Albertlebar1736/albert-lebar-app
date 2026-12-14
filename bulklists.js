/* Contacts: tick several contacts and add them to a list (or take them off a list) at once.
   Albert, Dec 14: "לשייך אנשי קשר לקבוצות" → option 1, several contacts to a group at once.
   A tick box sits at the start of each contact's name; the header tick box ticks every contact shown.
   With one or more ticked, a bar above the table offers: list, "Add to list", "Remove from list", "Clear". */
(() => {
const st = document.createElement('style');
st.textContent = `
#cus .bsel{width:18px;height:18px;margin:0 10px 0 0;vertical-align:-3px;accent-color:var(--green);cursor:pointer;flex:none}
#cus th .bsel{margin-right:8px}
.bulkbar{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:14px 0 4px;padding:10px 14px;border:1px solid var(--line);border-radius:12px;background:var(--panel,#eef5ea)}
.bulkbar[hidden]{display:none}
.bulkbar.slim{padding:4px 2px;border:0;background:none;margin:10px 0 0}.bulkbar.slim .muted{font-size:13px}
.bulkbar b{font-weight:600;margin-right:4px}
.bulkbar select{min-height:38px;min-width:160px}
.bulkbar .btn{min-height:38px}
.bulkbar .lnk{border:0;background:none;color:var(--mute);text-decoration:underline;cursor:pointer;font:inherit;padding:4px}
@media(max-width:600px){.bulkbar{gap:8px}.bulkbar b{width:100%}.bulkbar select{flex:1 1 100%}}`;
document.head.appendChild(st);

const SEL = new Set();
const onPage = () => /^#customers\b/.test(location.hash);
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const A = () => window.ALX || {};
const ro = () => { try { return !!(A().me && A().me().ro); } catch (e) { return false; } };

const bar = () => {
  const cus = document.getElementById('cus'); if (!cus) return null;
  let b = document.getElementById('bulkbar');
  if (!b) { b = document.createElement('div'); b.id = 'bulkbar'; b.className = 'bulkbar'; b.hidden = true; cus.before(b); }
  return b;
};
const paintBar = () => {
  const b = bar(); if (!b) return;
  const th = document.querySelector('#cus thead .bsel'), noHead = !th || !th.offsetParent;   // phone: the table header is hidden, so offer "Select all" here
  if (!SEL.size) {
    if (!noHead || !shownIds().length) { if (!b.hidden) b.hidden = true; b.dataset.key = ''; return; }
    if (b.dataset.key === 'none' && !b.hidden) return;
    b.dataset.key = 'none'; b.classList.add('slim');
    b.innerHTML = '<button type="button" class="lnk" data-bulk="all">Select all</button><span class="muted">or tick contacts to add them to a category</span>';
    b.hidden = false; return;
  }
  b.classList.remove('slim');
  const L = (A().lists && A().lists()) || [];
  const keep = b.querySelector('select') ? b.querySelector('select').value : '';
  const key = SEL.size + '|' + noHead + '|' + L.map(l => l.name).join('\u0001');
  if (b.dataset.key === key && !b.hidden) return;   // nothing changed: do not touch the DOM (keeps the observer quiet)
  b.dataset.key = key;
  b.innerHTML = `<b>${SEL.size} selected</b>
    <select id="bulkL" aria-label="Category"><option value="">Choose a category</option>${L.map(l => `<option${l.name === keep ? ' selected' : ''}>${esc(l.name)}</option>`).join('')}</select>
    <button type="button" class="btn primary" data-bulk="add">Add to category</button>
    <button type="button" class="btn" data-bulk="del">Remove from category</button>
    ${noHead ? '<button type="button" class="lnk" data-bulk="all">Select all</button>' : ''}<button type="button" class="lnk" data-bulk="clr">Clear</button>`;
  b.hidden = false;
};
const shownIds = () => [...document.querySelectorAll('#cus tr.row[data-t="customers"]')].map(r => r.dataset.id);
const paintBoxes = () => {
  const tb = document.querySelector('#cus table'); if (!tb || ro()) return;
  tb.querySelectorAll('tr.row[data-t="customers"]').forEach(r => {
    const nc = r.children[0]; if (!nc) return;
    let cb = nc.querySelector('.bsel');
    if (!cb) { cb = document.createElement('input'); cb.type = 'checkbox'; cb.className = 'bsel'; cb.setAttribute('aria-label', 'Select contact'); nc.prepend(cb); }
    else if (nc.firstChild !== cb) nc.prepend(cb);
    cb.checked = SEL.has(r.dataset.id);
  });
  const th = tb.querySelector('thead tr th');
  if (th) {
    let all = th.querySelector('.bsel');
    if (!all) { all = document.createElement('input'); all.type = 'checkbox'; all.className = 'bsel'; all.dataset.all = '1'; all.setAttribute('aria-label', 'Select all contacts shown'); th.prepend(all); }
    const ids = shownIds();
    all.checked = ids.length > 0 && ids.every(id => SEL.has(id));
    all.indeterminate = !all.checked && ids.some(id => SEL.has(id));
  }
  paintBar();
};

/* clicks on the tick boxes must not open the contact window (row click handler in app.js) */
window.addEventListener('click', e => {
  const cb = e.target.closest && e.target.closest('#cus .bsel');
  if (!cb) return;
  e.stopPropagation();
  if (cb.dataset.all) { const ids = shownIds(); if (cb.checked) ids.forEach(id => SEL.add(id)); else ids.forEach(id => SEL.delete(id)); }
  else { const id = cb.closest('tr.row').dataset.id; if (cb.checked) SEL.add(id); else SEL.delete(id); }
  paintBoxes();
}, true);

document.addEventListener('click', async e => {
  const btn = e.target.closest && e.target.closest('[data-bulk]'); if (!btn) return;
  const act = btn.dataset.bulk;
  if (act === 'clr') { SEL.clear(); paintBoxes(); return; }
  if (act === 'all') { shownIds().forEach(id => SEL.add(id)); paintBoxes(); return; }
  const name = (document.getElementById('bulkL') || {}).value || '';
  if (!name) { A().toast('Choose a category first'); return; }
  const ids = [...SEL];
  btn.disabled = true;
  let bad = 0, changed = 0;
  for (const id of ids) {
    const c = (A().customers() || []).find(x => String(x.id) === id); if (!c) continue;
    const cur = Array.isArray(c.lists) ? c.lists : [];
    const next = act === 'add' ? (cur.includes(name) ? cur : [...cur, name]) : cur.filter(x => x !== name);
    if (next.length === cur.length && next.every((x, i) => x === cur[i])) continue;
    const {error} = await A().sb.from('customers').update({lists: next}).eq('id', c.id);
    if (error) bad++; else changed++;
  }
  await A().load('customers');
  SEL.clear();
  A().show();
  A().toast(bad ? `Could not update ${bad} contact${bad === 1 ? '' : 's'}` : `${changed} contact${changed === 1 ? '' : 's'} ${act === 'add' ? 'added to' : 'removed from'} ${name}`);
});

new MutationObserver(() => { if (onPage()) paintBoxes(); }).observe(document.documentElement, {childList: true, subtree: true});
window.addEventListener('hashchange', () => { if (!onPage()) SEL.clear(); });
})();
