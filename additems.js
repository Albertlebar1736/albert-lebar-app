/* "Add items" inside a design (Albert, Dec 7).
   Edit product of a saved design (e.g. 009) gets, in its first row, "Scan" and "Add items".
   Add items opens a table: Date, Code, Qty, Gram, Metal Type, Size, Colour, Ct, Pcs., Status, Customer, Date, Note.
   "+" adds a row, Scan adds a row with the scanned Code, Save keeps the rows in table item_pieces
   and adds their Qty to the design's Quantity. The saved rows are listed under "Items" in Edit product. */
(() => {
const form = document.getElementById('dlgForm');
if (!form || !window.supabase) return;
const db = window.supabase.createClient('https://fwzholwhnxgzjnrtidhv.supabase.co', 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-');
const METALS = ['24k', '22k', '18k', '14k', '9k', 'Platinum', 'Silver'];
const COLOURS = ['Yellow', 'White', 'Rose', 'Two-tone'];
const STATUSES = ['In stock', 'Reserved', 'Sold', 'On memo', 'In workshop'];
const PLUS = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const ROWS = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 5h18M3 12h18M3 19h12M19 16v6M16 19h6"/></svg>';
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const day = d => d ? new Date(d + (String(d).length === 10 ? 'T00:00' : '')).toLocaleDateString('en-GB', {day: '2-digit', month: '2-digit', year: 'numeric'}) : '';
const today = () => new Date().toISOString().slice(0, 10);
const opts = (list, v) => '<option value="">Select</option>' + list.map(o => `<option${o === v ? ' selected' : ''}>${esc(o)}</option>`).join('');
let customers = null;
const loadCustomers = async () => {
  if (customers) return customers;
  const {data} = await db.from('customers').select('id,name').order('name');
  return (customers = data || []);
};

document.head.insertAdjacentHTML('beforeend', `<style>
#dlgForm:has(#f_sku):has(.topAct)>label:has(#f_name){grid-column:span 2}
#dlgForm:has(#f_sku)>.topAct{grid-column:span 2!important;display:flex;align-items:flex-end;gap:8px}
#dlgForm .topAct .btn{flex:1 1 auto;min-height:44px;display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:0 8px;font-size:13px;min-width:0}
@media(max-width:600px){#dlgForm:has(#f_sku)>label:has(#f_sku){grid-column:span 2}#dlgForm:has(#f_sku):has(.topAct)>label:has(#f_name){grid-column:span 2}#dlgForm:has(#f_sku)>.topAct{grid-column:span 2!important}#dlgForm .topAct .btn span{display:none}#dlgForm .topAct .btn{padding:0}}
#dlgForm:has(#f_sku)>.pcs{grid-column:1/-1!important}
#dlgForm .pcs{border:1px solid var(--line);border-radius:10px;padding:12px 14px;display:grid;gap:8px}
#dlgForm .pcs .ph{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
#dlgForm .pcs .ph b{font-size:13px;letter-spacing:.14em}
.pcsT{overflow-x:auto}
.pcsT table{border-collapse:collapse;width:100%;font-size:13px}
.pcsT th{font-size:12px;font-weight:600;color:var(--ink);text-align:left;padding:6px 8px;white-space:nowrap;border-bottom:1px solid var(--line)}
.pcsT td{padding:6px 8px;border-bottom:1px solid var(--line);white-space:nowrap;vertical-align:middle}
.pcsT td.n{text-align:right;font-variant-numeric:tabular-nums}
#addDlg{border:0;border-radius:14px;padding:0;width:min(1500px,97vw);max-height:92vh;box-shadow:0 20px 60px rgba(0,0,0,.25)}
#addDlg::backdrop{background:rgba(20,20,20,.45)}
#addDlg .ad{padding:20px;display:grid;gap:14px}
#addDlg h3{margin:0;font-size:20px;display:flex;align-items:center;gap:12px}
#addDlg h3 small{font-weight:400;color:var(--mute);font-size:14px}
#addDlg h3 .x{margin-left:auto}
#addDlg table{border-collapse:separate;border-spacing:6px 6px;width:100%}
#addDlg th{font-size:14px;font-weight:600;text-align:center;white-space:nowrap;padding:4px}
#addDlg td{padding:0;vertical-align:middle}
#addDlg td.dt{font-size:13px;color:var(--mute);white-space:nowrap;text-align:center;min-width:76px}
#addDlg input,#addDlg select{width:100%;min-height:44px;border:1px solid var(--line);border-radius:8px;padding:0 8px;background:var(--card);font-size:14px}
#addDlg .w-code{min-width:118px}#addDlg .w-qty{min-width:56px}#addDlg .w-num{min-width:66px}#addDlg .w-sel{min-width:100px}#addDlg .w-cus{min-width:124px}#addDlg .w-date{min-width:128px}#addDlg .w-note{min-width:110px}
#addDlg .rm{min-width:36px;min-height:36px;padding:0;color:var(--red)}
#addDlg .acts{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
#addDlg .acts .sv{margin-left:auto}
#addDlg .msg{font-size:13px;min-height:1em;margin:0}#addDlg .msg.bad{color:var(--red)}
</style>`);

const curItem = async () => {
  const sku = ((form.querySelector('#f_sku') || {}).value || '').trim();
  const {data} = await db.from('items').select('id,sku,name,qty').eq('sku', sku).is('deleted_at', null).maybeSingle();
  return data;
};

/* ---------- "Items" list inside Edit product ---------- */
async function drawList(note, bad) {
  const sec = form.querySelector('.pcs'); if (!sec) return;
  const it = await curItem(); if (!it || !sec.isConnected) return;
  const [{data: rows}, cus] = await Promise.all([
    db.from('item_pieces').select('*').eq('item_id', it.id).is('deleted_at', null).order('created_at'),
    loadCustomers()]);
  const cn = id => (cus.find(c => c.id === id) || {}).name || '';
  const list = rows || [];
  const total = list.reduce((a, r) => a + (Number(r.qty) || 0), 0);
  sec.innerHTML = `<div class="ph"><b>ITEMS</b><span class="muted">${list.length ? list.length + (list.length > 1 ? ' rows' : ' row') + ' · ' + total + ' pcs' : 'No items added yet. Use "Add items" or "Scan" at the top.'}</span></div>
    ${list.length ? `<div class="pcsT"><table><thead><tr><th>Date</th><th>Code</th><th>Qty</th><th>Gram</th><th>Metal Type</th><th>Size</th><th>Colour</th><th>Ct</th><th>Pcs.</th><th>Status</th><th>Customer</th><th>Date</th><th>Note</th><th></th></tr></thead><tbody>
    ${list.map(r => `<tr><td>${day(r.added_on)}</td><td><code>${esc(r.code)}</code></td><td class="n">${esc(r.qty)}</td><td class="n">${esc(r.gram)}</td><td>${esc(r.metal)}</td><td>${esc(r.size)}</td><td>${esc(r.colour)}</td><td class="n">${esc(r.ct)}</td><td class="n">${esc(r.pcs)}</td><td>${esc(r.status)}</td><td>${esc(cn(r.customer_id))}</td><td>${day(r.status_date)}</td><td>${esc(r.note)}</td>
      <td><button type="button" class="btn sm danger" data-del="${r.id}" data-q="${Number(r.qty) || 0}">Remove</button></td></tr>`).join('')}</tbody></table></div>` : ''}
    <p class="msg muted${bad ? ' bad' : ''}" style="margin:0">${esc(note || '')}</p>`;
  sec.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
    if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Click again to remove'; return; }
    const {error} = await db.from('item_pieces').update({deleted_at: new Date().toISOString()}).eq('id', b.dataset.del);
    if (error) return drawList(error.message, 1);
    const q = await setQty(-Number(b.dataset.q));
    drawList(q.error ? 'Row removed, but Quantity could not be updated: ' + q.error.message : 'Row removed. Quantity is now ' + q.q + '.', !!q.error);
  });
}
async function setQty(delta) {
  const it = await curItem(); if (!it) return {error: {message: 'product not found'}};
  const q = Math.max(0, (Number(it.qty) || 0) + delta);
  const {error} = await db.from('items').update({qty: q}).eq('id', it.id);
  if (error) return {error};
  const qf = form.querySelector('#f_qty'); if (qf) qf.value = q;
  return {q};
}

/* ---------- "Add items" window ---------- */
let addDlg;
function rowHtml(code) {
  return `<tr>
    <td class="dt">${day(today())}</td>
    <td class="w-code"><input data-k="code" placeholder="Code" value="${esc(code || '')}" autocomplete="off"></td>
    <td class="w-qty"><input data-k="qty" type="number" min="0" step="1" inputmode="numeric" value="1"></td>
    <td class="w-num"><input data-k="gram" type="number" min="0" step="0.01" inputmode="decimal" placeholder="Gram"></td>
    <td class="w-sel"><select data-k="metal">${opts(METALS)}</select></td>
    <td class="w-num"><input data-k="size" placeholder="Size"></td>
    <td class="w-sel"><select data-k="colour">${opts(COLOURS)}</select></td>
    <td class="w-num"><input data-k="ct" type="number" min="0" step="0.01" inputmode="decimal" placeholder="Ct"></td>
    <td class="w-num"><input data-k="pcs" type="number" min="0" step="1" inputmode="numeric" placeholder="Pcs"></td>
    <td class="w-sel"><select data-k="status">${opts(STATUSES)}</select></td>
    <td class="w-cus"><select data-k="customer_id"><option value="">Select</option>${(customers || []).map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></td>
    <td class="w-date"><input data-k="status_date" type="date"></td>
    <td class="w-note"><input data-k="note" placeholder="Note"></td>
    <td><button type="button" class="btn rm" data-rm aria-label="Remove row" title="Remove row">✕</button></td></tr>`;
}
function addRow(code) {
  const tb = addDlg.querySelector('tbody');
  const last = tb.lastElementChild;
  if (code && last && !last.querySelector('[data-k="code"]').value) { last.querySelector('[data-k="code"]').value = code; return last; }
  tb.insertAdjacentHTML('beforeend', rowHtml(code));
  const tr = tb.lastElementChild;
  tr.querySelector('[data-rm]').onclick = () => { tr.remove(); if (!tb.children.length) addRow(); };
  return tr;
}
async function openAdd(code) {
  const it = await curItem(); if (!it) return;
  await loadCustomers();
  if (!addDlg) {
    addDlg = document.createElement('dialog'); addDlg.id = 'addDlg';
    document.body.appendChild(addDlg);
  }
  addDlg.innerHTML = `<div class="ad"><h3>Add items <small>${esc(it.sku)} · ${esc(it.name || '')}</small><button type="button" class="btn sm x" data-x aria-label="Close">✕</button></h3>
    <div style="overflow-x:auto"><table><thead><tr><th>Date</th><th>Code</th><th>Qty</th><th>Gram</th><th>Metal Type</th><th>Size</th><th>Colour</th><th>Ct</th><th>Pcs.</th><th>Status</th><th>Customer</th><th>Date</th><th>Note</th><th></th></tr></thead><tbody></tbody></table></div>
    <div class="acts"><button type="button" class="btn" data-plus aria-label="Add row" title="Add row">${PLUS}</button>
      <button type="button" class="btn" data-scan>${window.alScanIcon || ''}<span>Scan</span></button>
      <p class="msg"></p>
      <button type="button" class="btn pri sv" data-save>Save</button></div></div>`;
  const msg = addDlg.querySelector('.msg');
  const say = (m, bad) => { msg.textContent = m; msg.classList.toggle('bad', !!bad); };
  addDlg.querySelector('[data-x]').onclick = () => addDlg.close();
  addDlg.querySelector('[data-plus]').onclick = () => addRow().querySelector('input').focus();
  addDlg.querySelector('[data-scan]').onclick = () => window.alScan && window.alScan(c => { const tr = addRow(c); tr.querySelector('[data-k="qty"]').focus(); }, 'Scan the code for a new row');
  addDlg.querySelector('[data-save]').onclick = () => save(it, say);
  addRow(code);
  addDlg.showModal();
  const first = addDlg.querySelector(code ? '[data-k="qty"]' : '[data-k="code"]'); if (first) first.focus();
}
async function save(it, say) {
  const btn = addDlg.querySelector('[data-save]');
  const rows = [];
  for (const tr of addDlg.querySelectorAll('tbody tr')) {
    const v = {}; tr.querySelectorAll('[data-k]').forEach(el => v[el.dataset.k] = el.value.trim());
    const filled = ['code', 'gram', 'metal', 'size', 'colour', 'ct', 'pcs', 'status', 'customer_id', 'status_date', 'note'].some(k => v[k]);
    if (!filled) continue;
    const qty = v.qty === '' ? 1 : Number(v.qty);
    if (!Number.isInteger(qty) || qty < 0) { say('Qty must be a whole number (0 or more).', 1); tr.querySelector('[data-k="qty"]').focus(); return; }
    rows.push({item_id: it.id, code: v.code || null, qty, gram: v.gram === '' ? null : Number(v.gram), metal: v.metal || null, size: v.size || null,
      colour: v.colour || null, ct: v.ct === '' ? null : Number(v.ct), pcs: v.pcs === '' ? null : Number(v.pcs), status: v.status || null,
      customer_id: v.customer_id ? Number(v.customer_id) : null, status_date: v.status_date || null, note: v.note || null});
  }
  if (!rows.length) { say('Fill in at least one row.', 1); return; }
  btn.disabled = true; say('Saving…');
  const {error} = await db.from('item_pieces').insert(rows);
  if (error) { btn.disabled = false; say('Could not save: ' + error.message, 1); return; }
  const added = rows.reduce((a, r) => a + r.qty, 0);
  const q = await setQty(added);
  addDlg.close();
  drawList(q.error ? 'Rows saved, but Quantity could not be updated: ' + q.error.message
    : rows.length + (rows.length > 1 ? ' rows' : ' row') + ' added. Quantity is now ' + q.q + '.', !!q.error);
}

/* ---------- buttons in the first row + Items section ---------- */
const attach = () => {
  const box = form.querySelector('.rfid');
  const ready = box && box.querySelector('[data-rf="link"]');  // set by install.js only for a saved product
  if (!ready) return;
  if (!form.querySelector('.topAct')) {
    const nameLbl = form.querySelector('#f_name') && form.querySelector('#f_name').closest('label');
    if (!nameLbl) return;
    const wrap = document.createElement('div'); wrap.className = 'topAct';
    wrap.innerHTML = `<button type="button" class="btn" data-tscan aria-label="Scan" title="Scan a code into a new Add items row">${window.alScanIcon || ''}<span>Scan</span></button>
      <button type="button" class="btn" data-tadd aria-label="Add items" title="Add items to this design">${ROWS}<span>Add items</span></button>`;
    wrap.querySelector('[data-tscan]').onclick = () => window.alScan && window.alScan(c => openAdd(c), 'Scan the code for a new row');
    wrap.querySelector('[data-tadd]').onclick = () => openAdd();
    nameLbl.after(wrap);
  }
  if (!form.querySelector('.pcs')) {
    const sec = document.createElement('div'); sec.className = 'pcs';
    box.after(sec); drawList();
  }
};
new MutationObserver(attach).observe(form, {childList: true, subtree: true});
})();
