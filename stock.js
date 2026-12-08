/* Stock page (Albert, Dec 7): the physical pieces in the store, tracked by RFID. Inventory stays the list of designs.
   Pieces come from table item_pieces (added with "Add items" inside a design).
   app.js keeps its own variables private, so this file waits for the app to draw the Stock page and then replaces
   the top part (title, summary, filters, pieces table). The app's Raw materials and Movements cards are moved below it.
   Clicking a piece uses the app's own [data-edit] handler to open its design. */
(() => {
const view = document.getElementById('view');
if (!view || !window.supabase) return;
const db = window.supabase.createClient('https://fwzholwhnxgzjnrtidhv.supabase.co', 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-');
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const STATUS_NAME = {'In stock': 'Available', 'On memo': 'On approval'};
const ST_CLASS = {'Available': 'ok', 'Reserved': 'amber', 'On approval': 'blue', 'Sold': 'grey'};
const RF_CLASS = {'Tagged': 'ok', 'Missing': 'red', 'Removed': 'grey'};
const RING = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><circle cx="12" cy="14" r="6.5"/><path d="M9.5 5.5 12 3l2.5 2.5L12 7.5z"/></svg>';
const SCAN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10"/></svg>';
const P = {rows: null, busy: false, err: '', f: {q: '', st: '', loc: '', size: '', rf: ''}};

document.head.insertAdjacentHTML('beforeend', `<style>
.stk-btn2{background:#fff!important;border:1px solid #2F5D3A!important;color:#2F5D3A!important;font:600 15px/1.2 Inter,system-ui,sans-serif;min-height:48px;padding:0 20px;border-radius:8px}
.stk-btn2:hover{background:#eef5ef!important}
 /* Dec 8: fixed layout. Title row (title left, buttons right), subtitle on its own line, summary boxes on their own row in the mint band */
#view>.phead.stk-ph{display:block!important}
#view>.phead.stk-ph .stk-tr{display:flex;align-items:center;justify-content:space-between;gap:12px 16px;flex-wrap:wrap}
#view>.phead.stk-ph .stk-tr h1{margin:0}
#view>.phead.stk-ph .stk-tr .pacts{margin-left:auto;flex-wrap:nowrap}
#view>.phead.stk-ph .sub{display:block;margin:8px 0 0;white-space:normal}
#view>.phead.stk-ph+#stkRoot{margin-top:0!important}
#view #stkRoot>.stk-band{background:var(--band,#f5fff7);box-shadow:0 0 0 100vmax var(--band,#f5fff7);clip-path:inset(0 -100vmax);padding:16px 0 28px;margin:0 0 28px}
#view .stk-sum{display:grid!important;grid-template-columns:repeat(6,minmax(160px,1fr));gap:14px;margin:0;width:100%}
#view .stk-sum .kpi{min-width:0;padding:14px 16px;background:#fff}
#view .stk-sum .kpi small{display:block;font-size:13px;line-height:1.3;color:var(--mute);white-space:normal}
#view .stk-sum .kpi b{display:block;font:600 38px/1.1 "Cormorant Garamond",Georgia,serif;font-variant-numeric:lining-nums tabular-nums;margin-top:4px;white-space:nowrap}
#view .stk-sum .kpi b.red{color:var(--red)}
#view .stk-sum .kpi b.sm{font-size:26px;line-height:1.15;white-space:normal}
@media(max-width:1199px){#view .stk-sum{grid-template-columns:repeat(3,minmax(160px,1fr))}}
@media(max-width:600px){#view .stk-sum{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}#view .stk-sum .kpi{padding:12px 14px}
 #view>.phead.stk-ph .stk-tr{flex-wrap:nowrap}#view>.phead.stk-ph .stk-tr .pacts{gap:8px}
 #view>.phead.stk-ph .stk-tr .pacts .btn{min-height:40px;padding:0 12px;font-size:14px}#view>.phead.stk-ph .stk-tr .pacts .btn svg{width:16px;height:16px}}
@media(max-width:360px){#view>.phead.stk-ph .stk-tr .pacts .stk-btn2 svg{display:none}}
#view .stk-t td.none{text-align:left;color:var(--mute);padding:28px 12px;cursor:default;white-space:normal}
#view .stk-t td.none span{position:sticky;left:12px;display:inline-block;max-width:calc(100vw - 90px)}
.stk-bar{display:grid;grid-template-columns:minmax(0,2fr) repeat(4,minmax(0,1fr));gap:16px;align-items:end;margin-bottom:16px}
.stk-bar .fl{margin:0}
@media(max-width:899px){.stk-bar{grid-template-columns:1fr 1fr;gap:12px}.stk-bar .sq{grid-column:1/-1}}
.stk-t{min-width:1120px}
.stk-t th{color:var(--ink)}
.stk-t td{vertical-align:middle;white-space:nowrap}
.stk-t tr.row:focus-visible{outline:2px solid var(--gold);outline-offset:-2px}
.stk-pc{display:flex;align-items:center;gap:12px;min-width:220px}
.stk-pc .im{width:44px;height:44px;border-radius:8px;background:var(--panel);flex:none;display:grid;place-items:center;overflow:hidden;color:var(--gold)}
.stk-pc .im img{width:100%;height:100%;object-fit:cover}
.stk-pc b{display:block;font-weight:500}
.stk-code{font:600 18px/1 "Cormorant Garamond",Georgia,serif;font-variant-numeric:lining-nums;letter-spacing:.02em;white-space:nowrap}
.pill.ok{color:#1f6b35;background:#e3f3e7;border-color:#c5e5cd}
.pill.amber{color:#8a5a00;background:#fff3d6;border-color:#f3dc9f}
.pill.blue{color:#1d4f91;background:#e4eefb;border-color:#c4d8f3}
.pill.grey{color:#5f6368;background:#efefef;border-color:#dcdcdc}
.pill.red{color:#b3261e;background:#fdeaea;border-color:#f3c7c4}
.stk-foot{margin:12px 2px 0;font-size:13px;color:var(--mute)}
#stkDlg{border:0;border-radius:14px;padding:0;width:min(460px,94vw);box-shadow:0 20px 60px rgba(0,0,0,.25)}
#stkDlg::backdrop{background:rgba(20,20,20,.45)}
#stkDlg .sd{padding:20px;display:grid;gap:12px}
#stkDlg h3{margin:0;font-size:18px;display:flex;align-items:center}#stkDlg h3 .x{margin-left:auto}
#stkDlg label{display:grid;gap:4px;font-size:13px;color:var(--mute)}
#stkDlg input{min-height:44px;border:1px solid var(--line);border-radius:8px;padding:0 10px;font-size:15px}
#stkDlg .acts{display:flex;justify-content:flex-end;gap:10px}
#stkDlg .err{margin:0;font-size:13px}
tr.stk-hit td{background:var(--goldbg)!important}
</style>`);

const PH = {};
const say = m => { const t = document.getElementById('toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(t._s); t._s = setTimeout(() => t.classList.remove('on'), 2600); };
async function signPaths(paths) {
  const need = [...new Set(paths.filter(p => p && !PH[p]))];
  if (!need.length) return;
  const {data} = await db.storage.from('item-photos').createSignedUrls(need, 60 * 60 * 6);
  (data || []).forEach(d => { if (d.signedUrl) PH[d.path] = d.signedUrl; });
}
async function loadPieces() {
  if (P.busy) return; P.busy = true;
  try { await loadPieces2(); } catch (e) { P.err = e.message || String(e); P.rows = P.rows || []; }
  P.busy = false; draw();
}
async function loadPieces2() {
  const {data, error} = await db.from('item_pieces').select('*').is('deleted_at', null).order('created_at');
  if (error) { P.err = error.message; P.rows = []; return; }
  const epcs = [...new Set(data.map(r => r.rfid_epc).filter(Boolean))];
  const ids = [...new Set(data.map(r => r.item_id))];
  const [tagRes, desRes] = await Promise.all([
    epcs.length ? db.from('rfid_tags').select('epc,status').in('epc', epcs) : {data: []},
    ids.length ? db.from('items').select('id,sku,name,karat,color,photo_path').in('id', ids) : {data: []}]);
  const tags = tagRes.data || [], des = desRes.data || [];
  const n = {};
  P.rows = data.map(r => {
    const it = des.find(i => i.id === r.item_id) || {};
    n[r.item_id] = (n[r.item_id] || 0) + 1;
    const tag = tags.find(t => t.epc === r.rfid_epc);
    const rf = !r.rfid_epc ? 'Missing' : (tag && tag.status === 'Active' ? 'Tagged' : 'Removed');
    return {...r, it, shown: r.code || `${it.sku || '?'}-${n[r.item_id]}`, st: STATUS_NAME[r.status] || r.status || 'Available', rf,
      gold: [r.colour || it.color, r.metal || it.karat].filter(Boolean).join(' ')};
  });
  P.err = '';
  await signPaths(P.rows.map(r => r.it.photo_path)).catch(() => {});
}
const onStock = () => location.hash.slice(1) === 'stock';

const when = t => t ? new Date(t).toLocaleString('en-GB', {day: '2-digit', month: 'short'}) + ' · ' + new Date(t).toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit'}) : '—';
const n2 = v => Math.round(v * 100) / 100;
const fmtNum = v => (v == null || v === '') ? '—' : h(v);
const opts = (label, list, v) => `<option value="">${label}</option>` + list.map(o => `<option${o === v ? ' selected' : ''}>${h(o)}</option>`).join('');

function filtered() {
  const f = P.f, q = f.q.trim().toLowerCase();
  return (P.rows || []).filter(r =>
    (!q || [r.shown, r.code, r.it.sku, r.it.name, r.rfid_epc].some(x => String(x || '').toLowerCase().includes(q))) &&
    (!f.st || r.st === f.st) && (!f.loc || r.location === f.loc) && (!f.size || r.size === f.size) && (!f.rf || r.rf === f.rf));
}
function rowsHtml() {
  const list = filtered(), all = P.rows || [];
  const body = list.map(r => `<tr class="row" tabindex="0" data-pid="${r.id}" data-edit="${r.item_id}">
    <td><div class="stk-pc"><span class="im">${r.it.photo_path && PH[r.it.photo_path] ? `<img src="${h(PH[r.it.photo_path])}" alt="" loading="lazy">` : RING}</span><span><b>${h(r.it.name || 'Unknown design')}</b><span class="muted">${h(r.it.sku || '')}${r.qty > 1 ? ' · ' + r.qty + ' pcs' : ''}</span></span></div></td>
    <td><span class="stk-code">${h(r.shown)}</span></td>
    <td>${fmtNum(r.size)}</td>
    <td>${h(r.gold) || '—'}</td>
    <td class="n">${fmtNum(r.gram)}</td>
    <td class="n">${fmtNum(r.ct)}</td>
    <td>${fmtNum(r.location)}</td>
    <td><span class="pill ${ST_CLASS[r.st] || ''}">${h(r.st)}</span></td>
    <td><span class="pill ${RF_CLASS[r.rf]}">${r.rf}</span></td>
    <td style="white-space:nowrap">${when(r.last_scan_at)}</td></tr>`).join('');
  const none = `<tr><td class="none" colspan="10"><span>${all.length ? 'No pieces match the search or filters.' : 'No pieces yet. Use "+ Add Item", or "Add items" inside a design.'}</span></td></tr>`;
  return `<div class="scroll"><table class="stk-t"><thead><tr><th>Piece</th><th>Code</th><th>Size</th><th>Gold</th><th class="n">Weight (g)</th><th class="n">Diamonds (ct)</th><th>Location</th><th>Status</th><th>RFID</th><th>Last scan</th></tr></thead><tbody>${list.length ? body : none}</tbody></table></div>`
    + `<p class="stk-foot">Showing ${list.length} of ${all.length} ${all.length === 1 ? 'piece' : 'pieces'}</p>`;
}

function pageHtml() {
  const all = P.rows || [], inStock = all.filter(r => r.st !== 'Sold'), q = r => Number(r.qty) || 0;
  const sum = (list, fn) => list.reduce((a, r) => a + fn(r), 0);
  const last = all.map(r => r.last_scan_at).filter(Boolean).sort().pop();
  const ready = !!P.rows;
  const k = (label, val, cls) => `<div class="kpi"><small>${label}</small><b class="${cls || ''}">${ready ? val : '…'}</b></div>`;
  const uniq = fn => [...new Set(all.map(fn).filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b), 'en', {numeric: true}));
  const f = P.f;
  return `<p class="crumb"><a href="#dashboard">Dashboard</a><span>/</span>Stock</p>
  <div class="phead stk-ph"><div class="stk-tr"><h1>Stock</h1>
    <div class="pacts"><button type="button" class="btn stk-btn2" id="stkScan">${SCAN}<span>Scan RFID</span></button><button type="button" class="btn pri" id="stkAdd">+ Add Item</button></div></div>
    <p class="sub">Physical pieces in the store, tagged and tracked by RFID.</p></div>
  <div class="stk-band"><div class="stk-sum">
    ${k('Pieces in stock', sum(inStock, q))}
    ${k('Available', sum(inStock.filter(r => r.st === 'Available'), q))}
    ${k('Reserved / with customer', sum(inStock.filter(r => r.st === 'Reserved' || r.st === 'On approval'), q))}
    ${k('Missing RFID tag', inStock.filter(r => r.rf === 'Missing').length, 'red')}
    ${k('Total gold weight (g)', n2(sum(inStock, r => (Number(r.gram) || 0) * q(r))).toLocaleString('en-US'))}
    ${k('Last full scan', when(last), 'sm')}
  </div></div>
  <div class="stk-bar">
    <label class="fl sq"><span>Search by code, design or RFID tag</span><input id="stkQ" type="search" autocomplete="off" value="${h(f.q)}"></label>
    <label class="fl"><span>Status</span><select id="stkSt">${opts('All', ['Available', 'Reserved', 'On approval', 'Sold', ...uniq(r => r.st).filter(s => !['Available', 'Reserved', 'On approval', 'Sold'].includes(s))], f.st)}</select></label>
    <label class="fl"><span>Location</span><select id="stkLoc">${opts('All', uniq(r => r.location), f.loc)}</select></label>
    <label class="fl"><span>Size</span><select id="stkSize">${opts('All', uniq(r => r.size), f.size)}</select></label>
    <label class="fl"><span>RFID</span><select id="stkRf">${opts('All', ['Tagged', 'Missing', 'Removed'], f.rf)}</select></label>
  </div>
  ${P.err ? `<p class="err">Could not load pieces: ${h(P.err)}</p>` : ''}
  <div class="card" id="stkList">${ready ? rowsHtml() : '<p class="muted">Loading pieces…</p>'}</div>`;
}

/* Opens the design of a piece in Edit product and marks the piece's row under ITEMS */
function markPiece(r) {
  let tries = 0;
  const t = setInterval(() => {
    const tr = document.querySelector(`#dlgForm .pcs tr[data-pid="${r.id}"]`);
    if (tr) { clearInterval(t); tr.classList.add('stk-hit'); tr.scrollIntoView({block: 'center'}); }
    else if (++tries > 40) clearInterval(t);
  }, 150);
}
/* Opens a design in the app's Edit product window, using the app's own [data-edit] click handler */
function openDesign(id) {
  const b = document.createElement('button'); b.type = 'button'; b.hidden = true; b.dataset.edit = id;
  view.appendChild(b); b.click(); b.remove();
}
function openPiece(r) { openDesign(r.item_id); markPiece(r); }

function addPiece() {
  let d = document.getElementById('stkDlg');
  if (!d) { d = document.createElement('dialog'); d.id = 'stkDlg'; document.body.appendChild(d); }
  d.innerHTML = `<div class="sd"><h3>Add Item<button type="button" class="btn sm x" data-x aria-label="Close">✕</button></h3>
    <label>Design (SKU or name)<input id="stkDes" list="stkDesL" autocomplete="off" placeholder="e.g. 009"><datalist id="stkDesL"></datalist></label>
    <p class="err" hidden></p>
    <div class="acts"><button type="button" class="btn" data-x2>Cancel</button><button type="button" class="btn pri" data-go>Continue</button></div></div>`;
  const inp = d.querySelector('#stkDes'), er = d.querySelector('.err');
  let list = [];
  db.from('items').select('id,sku,name').is('deleted_at', null).order('sku').then(({data}) => {
    list = data || [];
    d.querySelector('#stkDesL').innerHTML = list.map(i => `<option value="${h(i.sku)}">${h(i.name)}</option>`).join('');
  });
  d.querySelectorAll('[data-x],[data-x2]').forEach(b => b.onclick = () => d.close());
  const go = () => {
    const v = inp.value.trim().toLowerCase();
    const it = list.find(i => String(i.sku).toLowerCase() === v) || list.find(i => String(i.name || '').toLowerCase() === v);
    if (!it) { er.hidden = false; er.textContent = 'Choose a design from the list.'; return; }
    d.close(); openDesign(it.id);
    let tries = 0;
    const t = setInterval(() => { const b = document.querySelector('#dlgForm [data-tadd]'); if (b) { clearInterval(t); b.click(); } else if (++tries > 40) clearInterval(t); }, 150);
  };
  d.querySelector('[data-go]').onclick = go;
  inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
  d.showModal(); inp.focus();
}

function scanRfid() {
  if (!window.alScan) return say('Scanner not ready, try again.');
  window.alScan(async raw => {
    const code = String(raw).trim(), hex = code.replace(/[\s-]/g, '').toUpperCase();
    const r = (P.rows || []).find(x => (x.code && x.code.toLowerCase() === code.toLowerCase()) || x.shown.toLowerCase() === code.toLowerCase() || (x.rfid_epc && x.rfid_epc === hex));
    if (!r) return say('No piece found for ' + code);
    const now = new Date().toISOString();
    const {error} = await db.from('item_pieces').update({last_scan_at: now}).eq('id', r.id);
    if (error) say('Found ' + r.shown + ', but the scan time could not be saved.'); else { r.last_scan_at = now; say('Found ' + r.shown + ' · ' + (r.it.name || '')); }
    draw(); openPiece(r);
  }, 'Scan an RFID tag or barcode');
}

function wire() {
  const list = document.getElementById('stkList');
  const redraw = () => { if (P.rows) list.innerHTML = rowsHtml(); };
  [['stkQ', 'q', 'input'], ['stkSt', 'st', 'change'], ['stkLoc', 'loc', 'change'], ['stkSize', 'size', 'change'], ['stkRf', 'rf', 'change']].forEach(([id, key, ev]) => {
    const el = document.getElementById(id); if (el) el.addEventListener(ev, () => { P.f[key] = el.value; redraw(); });
  });
  list.addEventListener('click', e => { const tr = e.target.closest('tr[data-pid]'); if (tr) { const r = P.rows.find(x => String(x.id) === tr.dataset.pid); if (r) markPiece(r); } });
  list.addEventListener('keydown', e => { if (e.key === 'Enter') { const tr = e.target.closest('tr[data-pid]'); if (tr) tr.click(); } });
  document.getElementById('stkScan').onclick = scanRfid;
  document.getElementById('stkAdd').onclick = addPiece;
}
/* Replace the app's Stock page with this one; keep the app's Raw materials and Movements cards below. */
function apply() {
  if (!onStock()) return;
  let root = document.getElementById('stkRoot');
  if (!root) {
    const cards = [...view.querySelectorAll('.card')].filter(c => /^(Raw materials|Movements)/.test((c.querySelector('h2') || {}).textContent || ''));
    if (!cards.length) return;             // the app has not drawn its Stock page yet
    root = document.createElement('div'); root.id = 'stkRoot';
    const old = document.createElement('div'); old.className = 'grid2'; old.id = 'stkOld'; old.style.marginTop = '30px';
    cards.forEach(c => { c.style.marginTop = '0'; old.appendChild(c); });
    view.textContent = '';
    view.appendChild(root); view.appendChild(old);
    if (!P.rows) loadPieces();
  }
  draw();
}
function draw() {
  const root = document.getElementById('stkRoot'); if (!root) return;
  if (root.parentNode !== view) { root.remove(); return apply(); }
  const keep = document.activeElement && document.activeElement.id, pos = keep === 'stkQ' ? document.activeElement.selectionStart : null;
  /* The page title parts must be direct children of #view so the frozen top band (freeze.js) keeps working */
  [...view.children].filter(e => e.matches('.crumb,.phead,.kick,.stk-top')).forEach(e => e.remove());
  const tmp = document.createElement('div'); tmp.innerHTML = pageHtml();
  const crumb = tmp.querySelector('.crumb'), phead = tmp.querySelector('.phead');
  view.insertBefore(crumb, root); view.insertBefore(phead, root);
  root.innerHTML = ''; [...tmp.children].forEach(c => root.appendChild(c));
  wire();
  if (keep && document.getElementById(keep)) { const el = document.getElementById(keep); el.focus(); if (pos != null) try { el.setSelectionRange(pos, pos); } catch (e) {} }
}
new MutationObserver(() => { if (onStock() && !document.getElementById('stkRoot')) apply(); }).observe(view, {childList: true});
apply();
/* Fresh numbers each time the Stock tab is opened, and after pieces are saved in a design */
window.addEventListener('hashchange', () => { if (onStock()) { P.rows = null; apply(); } });
document.getElementById('dlg') && document.getElementById('dlg').addEventListener('close', () => { if (onStock()) loadPieces(); });
})();
