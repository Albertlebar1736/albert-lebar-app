/* "Add items" inside a design (Albert, Dec 7).
   Edit product of a saved design (e.g. 009) gets "Add items" in its first row (Scan button there removed, Dec 7).
   Add items opens a table: Date, Code, Qty, Gram, Metal, Size, Colour, Ct, Pcs., Status, Customer, Date, Note.
   "+" adds a row, Scan adds a row with the scanned Code, Save keeps the rows in table item_pieces
   and adds their Qty to the design's Quantity. The saved rows are listed under "Items" in Edit product.
   Each saved row with a Code has "Barcode": prints the Code as a Code 128 label; the sticker size is chosen in the print window. */
(() => {
const form = document.getElementById('dlgForm');
if (!form || !window.supabase) return;
const db = window.supabase.createClient('https://fwzholwhnxgzjnrtidhv.supabase.co', 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-');
const METALS = ['24k', '22k', '18k', '14k', '9k', 'Platinum', 'Silver'];
const COLOURS = ['Yellow', 'White', 'Rose', 'Two-tone'];
const STATUSES = ['Available', 'Reserved', 'On approval', 'Sold', 'In workshop'];  /* same names as the Stock page (Dec 7) */
const ST_OLD = {'In stock': 'Available', 'On memo': 'On approval'};
const PLUS = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const ROWS = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 5h18M3 12h18M3 19h12M19 16v6M16 19h6"/></svg>';
const BAR = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 5v14M7 5v14M10 5v14M14 5v14M17 5v14M20 5v14"/></svg>';
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const day = d => d ? new Date(d + (String(d).length === 10 ? 'T00:00' : '')).toLocaleDateString('en-GB', {day: '2-digit', month: '2-digit', year: 'numeric'}) : '';
const today = () => new Date().toISOString().slice(0, 10);
const kLbl = o => /^\d+k$/.test(o) ? o.toUpperCase() : o;   /* Dec 13 (Albert): show 18K in the lists; the saved value stays 18k */
const opts = (list, v) => '<option value="">Select</option>' + list.map(o => `<option value="${esc(o)}"${o === v ? ' selected' : ''}>${esc(kLbl(o))}</option>`).join('');
let customers = null;
const loadCustomers = async () => {
  if (customers) return customers;
  const {data} = await db.from('customers').select('id,name').order('name');
  return (customers = data || []);
};

document.head.insertAdjacentHTML('beforeend', `<style>
#dlgForm:has(#f_sku):has(.topAct)>label:has(#f_name){grid-column:span 3}
#dlgForm:has(#f_sku)>.topAct{grid-column:span 1!important;display:flex;align-items:flex-end}
#dlgForm .topAct .btn{flex:1 1 auto;min-height:44px;display:inline-flex;align-items:center;justify-content:center;padding:0 4px;font-size:13px;min-width:0;white-space:nowrap}
#dlgForm .topAct .btn svg{display:none}
@media(max-width:600px){#dlgForm:has(#f_sku)>label:has(#f_sku){grid-column:span 2}#dlgForm .topAct .btn span{display:none}#dlgForm .topAct .btn svg{display:block}#dlgForm .topAct .btn{padding:0}}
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
#addDlg .w-code{min-width:118px}#addDlg .w-qty{min-width:44px;width:44px}#addDlg .w-qty input{width:40px;padding:0 4px;text-align:center}#addDlg .w-num{min-width:66px}#addDlg .w-sel{min-width:100px}#addDlg .w-cus{min-width:124px}#addDlg .w-date{min-width:128px}#addDlg .w-note{min-width:110px}
#addDlg .rm{min-width:36px;min-height:36px;padding:0;color:var(--red)}
#addDlg .acts{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
#addDlg .acts .sv{margin-left:auto}
#addDlg .msg{font-size:13px;min-height:1em;margin:0}#addDlg .msg.bad{color:var(--red)}
/* Items edit buttons (Albert, Dec 9) */
#dlgForm .pcs .ph .padd{margin-left:auto;min-height:40px;padding:0 16px;border:0;border-radius:10px;background:#2F5D3A;color:#fff;font:600 14px Inter,system-ui,sans-serif;cursor:pointer;white-space:nowrap}
#dlgForm .pcs .ph .padd:hover{background:#264D30}#dlgForm .pcs .ph .padd:disabled{opacity:.45;cursor:not-allowed}
.pcsT{position:relative}
.pcsT th.n{text-align:right}
.pcsT .act{position:sticky;right:0;background:var(--card);box-shadow:-8px 0 10px -8px rgba(0,0,0,.18);text-align:right;padding-left:10px;z-index:1}
.pcsT th.act{z-index:2}
.pcsT td.act>div{display:flex;gap:6px;justify-content:flex-end;align-items:center}
.pcsT .pb{width:34px;height:34px;padding:0;border:1px solid #E3E6DA;border-radius:8px;background:#fff;color:#141414;display:grid;place-items:center;cursor:pointer;font-size:15px}
.pcsT .pb:hover{border-color:#141414}
.pcsT .pb.del{color:#A4302A}.pcsT .pb.del:hover{border-color:#A4302A;background:#fdf3f2}
.pcsT .psv{min-height:34px;padding:0 14px;border:0;border-radius:8px;background:#2F5D3A;color:#fff;font:600 13px Inter,system-ui,sans-serif;cursor:pointer}
.pcsT .psv:disabled{opacity:.5}
.pcsT tr.on td,.pcsT tr.on td.act{background:#F5FFF7}
.pcsT tr.on input,.pcsT tr.on select{min-height:36px;border:1px solid #E3E6DA;border-radius:8px;padding:0 8px;background:#fff;font-size:14px;width:84px}
.pcsT tr.on input.w1{width:58px}.pcsT tr.on input[data-k=qty]{width:40px;padding:0 4px;text-align:center}.pcsT tr.on .cdw{display:inline-flex;align-items:center;gap:2px;white-space:nowrap}.pcsT tr.on input.w-cd{width:56px;padding:0 6px;text-align:center;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:14px}.pcsT tr.on input.w2{width:72px}.pcsT tr.on select{width:auto;min-width:86px}
.pcsT tr.on input:focus,.pcsT tr.on select:focus,.pcsT .pb:focus-visible,.pcsT .psv:focus-visible,#dlgForm .padd:focus-visible{outline:2px solid #9C814D;outline-offset:1px}
.pcsT tr.on input[type=number]{-moz-appearance:textfield}.pcsT tr.on input::-webkit-inner-spin-button,.pcsT tr.on input::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
.pcsT .dsh{color:#ABA89F}.pcsT td.nt{max-width:180px;overflow:hidden;text-overflow:ellipsis}
.pst{display:inline-block;padding:2px 10px;border-radius:999px;font-size:12px;font-weight:600;background:#eef0e8;color:#4a4f47;white-space:nowrap}
.pst.ok{background:#e4f0e5;color:#2F5D3A}.pst.amber{background:#F6F1DF;color:#7a6320}.pst.blue{background:#e5eef7;color:#2c5582}.pst.grey{background:#ecebe8;color:#6b6b6b}.pst.none{background:none;color:#8A877E;font-weight:400}
#pcDel{border:0;border-radius:14px;padding:0;width:min(400px,92vw);box-shadow:0 20px 60px rgba(0,0,0,.25)}
#pcDel::backdrop{background:rgba(20,20,20,.45)}
#pcDel .pd{padding:22px;display:grid;gap:10px}#pcDel h3{margin:0;font-size:19px}#pcDel p{margin:0;color:var(--mute)}
#pcDel .acts{display:flex;justify-content:flex-end;gap:10px;margin-top:8px}
#pcDel .pdx{background:#A4302A;border-color:#A4302A;color:#fff}#pcDel .pdx:hover{background:#8d2823}
@media(max-width:600px){.pcsT tr.on input.w1{width:48px}.pcsT tr.on input.w2,.pcsT tr.on input{width:60px}.pcsT tr.on input[data-k=qty]{width:36px}.pcsT tr.on select{min-width:72px;padding:0 4px}.pcsT .act{padding-left:6px}.pcsT .pb{width:32px;height:32px}.pcsT td.act>div{gap:4px}.pcsT .psv{padding:0 10px}}
</style>`);

const curItem = async () => {
  const sku = ((form.querySelector('#f_sku') || {}).value || '').trim();
  const {data} = await db.from('items').select('id,sku,name,qty').eq('sku', sku).is('deleted_at', null).maybeSingle();
  return data;
};

/* ---------- "Items" list inside Edit product ----------
   Dec 9 (Albert, "Items edit buttons"): "+ Add item" in the header, and an Action column that always stays visible
   (Edit / Delete, plus Barcode). Edit opens the row in the table itself; only one row is open at a time.
   Only team members who may edit see these buttons; everyone else sees the table only. */
const PEN = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/></svg>';
const BIN = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3"/></svg>';
const ST_EDIT = ['Available', 'Reserved', 'On approval', 'Sold'];
const ST_CLS = {'Available': 'ok', 'Reserved': 'amber', 'On approval': 'blue', 'Sold': 'grey', 'In workshop': 'blue'};
const canEdit = () => !document.body.classList.contains('ro');
const L = {list: [], it: null, open: null, draft: null};
const nextCode = (sku, list) => { const used = new Set(list.map(r => String(r.code || '').toLowerCase())); let n = list.length + 1; while (used.has((sku + '-' + n).toLowerCase())) n++; return sku + '-' + n; };
const numOrNull = v => { v = String(v ?? '').trim(); return v === '' ? null : Number(v); };
const dash = v => v === null || v === undefined || v === '' ? '<span class="dsh">—</span>' : esc(v);
let delDlg;
function askDelete(code) {
  return new Promise(res => {
    if (!delDlg) { delDlg = document.createElement('dialog'); delDlg.id = 'pcDel'; document.body.appendChild(delDlg); }
    delDlg.innerHTML = `<div class="pd"><h3>Delete item <span dir="ltr">${esc(code)}</span>?</h3><p>This cannot be undone.</p>
      <div class="acts"><button type="button" class="btn" data-no>Cancel</button><button type="button" class="btn pdx" data-yes>Delete</button></div></div>`;
    const done = v => { delDlg.close(); res(v); };
    delDlg.querySelector('[data-no]').onclick = () => done(false);
    delDlg.querySelector('[data-yes]').onclick = () => done(true);
    delDlg.oncancel = () => res(false);
    delDlg.showModal(); delDlg.querySelector('[data-no]').focus();
  });
}
async function drawList(note, bad) {
  const sec = form.querySelector('.pcs'); if (!sec) return;
  const it = await curItem(); if (!it || !sec.isConnected) return;
  const [{data: rows}, cus] = await Promise.all([
    db.from('item_pieces').select('*').eq('item_id', it.id).is('deleted_at', null).order('created_at'),
    loadCustomers()]);
  L.list = rows || []; L.it = it; L.cn = id => (cus.find(c => c.id === id) || {}).name || '';
  if (L.open && L.open !== 'new' && !L.list.some(r => String(r.id) === String(L.open))) L.open = null;
  render(note, bad);
}
function render(note, bad) {
  const sec = form.querySelector('.pcs'); if (!sec) return;
  const list = L.list, it = L.it, ed = canEdit();
  const total = list.reduce((a, r) => a + (Number(r.qty) || 0), 0);
  const stOf = r => ST_OLD[r.status] || r.status || '';
  const view = r => `<tr data-pid="${r.id}"><td>${day(r.added_on)}</td><td><code>${esc(r.code)}</code></td><td class="n">${dash(r.qty)}</td><td class="n">${dash(r.gram)}</td><td>${dash(r.metal ? kLbl(r.metal) : r.metal)}</td><td>${dash(r.size)}</td><td>${dash(r.colour)}</td><td class="n">${dash(r.ct)}</td><td class="n">${dash(r.pcs)}</td>
    <td>${stOf(r) ? `<span class="pst ${ST_CLS[stOf(r)] || ''}">${esc(stOf(r))}</span>` : '<span class="pst none">No status</span>'}</td><td>${esc(L.cn(r.customer_id))}</td><td>${day(r.status_date)}</td><td class="nt">${esc(r.note)}</td>
    <td class="act"><div>${r.code ? `<button type="button" class="pb" data-bar="${r.id}" title="Print a barcode label for this code" aria-label="Barcode for ${esc(r.code)}">${BAR}</button>` : ''}${ed ? `<button type="button" class="pb" data-ed="${r.id}" title="Edit" aria-label="Edit ${esc(r.code || 'row')}">${PEN}</button><button type="button" class="pb del" data-del="${r.id}" title="Delete" aria-label="Delete ${esc(r.code || 'row')}">${BIN}</button>` : ''}</div></td></tr>`;
  const sel = (k, list2, v, label) => `<select data-k="${k}" aria-label="${label}">${list2.map(o => `<option value="${esc(o)}"${o === v ? ' selected' : ''}>${esc(kLbl(o))}</option>`).join('')}</select>`;
  const edit = (r, isNew) => {
    const st = stOf(r), stList = [...ST_EDIT, ...(st && !ST_EDIT.includes(st) ? [st] : []), 'No status'];
    const mList = [...(r.metal && !METALS.includes(r.metal) ? [r.metal] : []), ...METALS], cList = [...(r.colour && !COLOURS.includes(r.colour) ? [r.colour] : []), ...COLOURS];
    return `<tr class="on" data-pid="${isNew ? 'new' : r.id}"><td>${day(r.added_on)}</td><td>${isNew ? `<span class="cdw"><code>${esc(L.it.sku)}-</code><input data-k="code" type="text" value="${esc(String(r.code || '').slice(String(L.it.sku).length + 1))}" placeholder="00" aria-label="Item number" class="w-cd" autocomplete="off" spellcheck="false"></span>` : `<code>${esc(r.code)}</code>`}</td>
    <td><input data-k="qty" type="number" min="0" step="1" inputmode="numeric" value="${esc(r.qty ?? '')}" aria-label="Qty" class="w1"></td>
    <td><input data-k="gram" type="number" min="0" step="0.01" inputmode="decimal" value="${esc(r.gram ?? '')}" placeholder="—" aria-label="Gram" class="w2"></td>
    <td>${sel('metal', ['', ...mList], r.metal || '', 'Metal')}</td>
    <td><input data-k="size" inputmode="decimal" value="${esc(r.size ?? '')}" placeholder="—" aria-label="Size" class="w2"></td>
    <td>${sel('colour', ['', ...cList], r.colour || '', 'Colour')}</td>
    <td><input data-k="ct" type="number" min="0" step="0.01" inputmode="decimal" value="${esc(r.ct ?? '')}" placeholder="—" aria-label="Ct" class="w2"></td>
    <td><input data-k="pcs" type="number" min="0" step="1" inputmode="numeric" value="${esc(r.pcs ?? '')}" placeholder="—" aria-label="Pcs" class="w1"></td>
    <td>${sel('status', stList, st || (isNew ? 'Available' : 'No status'), 'Status')}</td><td>${esc(L.cn(r.customer_id))}</td><td>${day(r.status_date)}</td><td class="nt">${esc(r.note)}</td>
    <td class="act"><div><button type="button" class="pb" data-cn title="Cancel, no changes" aria-label="Cancel">✕</button><button type="button" class="psv" data-sv>Save</button></div></td></tr>`;
  };
  const rowsHtml = (L.open === 'new' ? edit(L.draft, true) : '') + list.slice().reverse().map(r => String(r.id) === String(L.open) ? edit(r) : view(r)).join('');
  sec.innerHTML = `<div class="ph"><b>ITEMS</b><span class="muted">${list.length ? list.length + (list.length > 1 ? ' rows' : ' row') + ' · ' + total + ' pcs' : 'No items yet.'}</span>${ed ? `<button type="button" class="padd" data-padd${L.open ? ' disabled' : ''}>+ Add item</button>` : ''}</div>
    ${list.length || L.open === 'new' ? `<div class="pcsT"><table><thead><tr><th>Date</th><th>Code</th><th class="n">Qty</th><th class="n">Gram</th><th>Metal</th><th>Size</th><th>Colour</th><th class="n">Ct</th><th class="n">Pcs.</th><th>Status</th><th>Customer</th><th>Date</th><th>Note</th><th class="act">Action</th></tr></thead><tbody>${rowsHtml}</tbody></table></div>` : ''}
    <p class="msg muted${bad ? ' bad' : ''}" role="status" style="margin:0">${esc(note || '')}</p>`;
  const say = (m, b) => { const el = sec.querySelector('.msg'); el.textContent = m || ''; el.classList.toggle('bad', !!b); };
  sec.querySelectorAll('[data-bar]').forEach(b => b.onclick = async () => { const err = await printLabel(list.find(x => String(x.id) === b.dataset.bar), it); say(err, !!err); });
  const add = sec.querySelector('[data-padd]');
  if (add) add.onclick = () => { if (L.open) return; L.draft = {added_on: today(), code: nextCode(it.sku, list), qty: 1}; L.open = 'new'; render(); focusRow(); };
  sec.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => { if (L.open) return say('Save or cancel the open row first.', 1); L.open = b.dataset.ed; render(); focusRow(); });
  sec.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
    if (L.open) return say('Save or cancel the open row first.', 1);
    const r = list.find(x => String(x.id) === b.dataset.del); if (!r) return;
    if (!await askDelete(r.code || 'without a code')) return;
    const {error} = await db.from('item_pieces').update({deleted_at: new Date().toISOString()}).eq('id', r.id);
    if (error) return drawList('Could not delete: ' + error.message, 1);
    const q = await setQty(-(Number(r.qty) || 0));
    drawList(q.error ? 'Item deleted, but Quantity could not be updated: ' + q.error.message : 'Item ' + (r.code || '') + ' deleted. Quantity is now ' + q.q + '.', !!q.error); syncForm();
  });
  const cn = sec.querySelector('[data-cn]'); if (cn) cn.onclick = () => { L.open = null; L.draft = null; render(); };
  const sv = sec.querySelector('[data-sv]'); if (sv) sv.onclick = () => saveRow(sec, say);
  const tr = sec.querySelector('tr.on');
  if (tr) tr.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); saveRow(sec, say); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); L.open = null; render(); } });
}
const focusRow = () => { const f = form.querySelector('.pcs tr.on [data-k="code"]') || form.querySelector('.pcs tr.on [data-k="qty"]'); if (f) { f.focus(); f.select && f.select(); } };
async function saveRow(sec, say) {
  const tr = sec.querySelector('tr.on'); if (!tr) return;
  const v = {}; tr.querySelectorAll('[data-k]').forEach(el => v[el.dataset.k] = el.value.trim());
  const qty = v.qty === '' ? 0 : Number(v.qty);
  if (!Number.isInteger(qty) || qty < 0) { say('Qty must be a whole number (0 or more).', 1); return tr.querySelector('[data-k="qty"]').focus(); }
  for (const k of ['gram', 'ct', 'pcs']) { const n = numOrNull(v[k]); if (n !== null && (!isFinite(n) || n < 0)) { say(k[0].toUpperCase() + k.slice(1) + ' must be a number (0 or more).', 1); return tr.querySelector(`[data-k="${k}"]`).focus(); } }
  if (v.pcs !== '' && !Number.isInteger(Number(v.pcs))) { say('Pcs must be a whole number.', 1); return tr.querySelector('[data-k="pcs"]').focus(); }
  const row = {qty, gram: numOrNull(v.gram), metal: v.metal || null, size: v.size || null, colour: v.colour || null, ct: numOrNull(v.ct), pcs: numOrNull(v.pcs), status: v.status === 'No status' ? null : v.status};
  const b = sec.querySelector('[data-sv]'); b.disabled = true; say('Saving…');
  let delta, error, label;
  if (L.open === 'new') {
    const num = (v.code || '').trim().replace(/^-+/, '');
    if (!num) { b.disabled = false; say('Type the item number.', 1); return tr.querySelector('[data-k="code"]').focus(); }
    const code = L.it.sku + '-' + num;
    if (L.list.some(r => String(r.code || '').toLowerCase() === code.toLowerCase())) { b.disabled = false; say('Code ' + code + ' is already used for this product. Type another code.', 1); return tr.querySelector('[data-k="code"]').focus(); }
    L.draft.code = code;
    label = L.draft.code;
    ({error} = await db.from('item_pieces').insert({...row, item_id: L.it.id, code: L.draft.code, added_on: L.draft.added_on}));
    delta = qty;
  } else {
    const old = L.list.find(r => String(r.id) === String(L.open)); label = old.code || 'row';
    const keepSt = ST_OLD[old.status] === row.status ? old.status : row.status;  /* an old name ("In stock") is kept when it was not changed */
    ({error} = await db.from('item_pieces').update({...row, status: keepSt}).eq('id', old.id));
    delta = qty - (Number(old.qty) || 0);
  }
  if (error) { b.disabled = false; return say('Could not save: ' + error.message, 1); }
  L.open = null; L.draft = null;
  let msg = 'Item ' + label + ' saved.';
  if (delta) { const q = await setQty(delta); msg = q.error ? 'Item saved, but Quantity could not be updated: ' + q.error.message : msg + ' Quantity is now ' + q.q + '.'; }
  drawList(msg); syncForm();
}
/* Dec 24 (Albert): after a piece is saved or deleted, the database fills the product's Weight, Metal and stones;
   copy those values into the open Edit product boxes so a later Save does not write the old empty values back */
async function syncForm() {
  const sku = ((form.querySelector('#f_sku') || {}).value || '').trim(); if (!sku) return;
  const {data: it} = await db.from('items').select('karat,weight_g,dia_ct,dia_pcs,dia_quality,qty,in_catalogue').eq('sku', sku).is('deleted_at', null).maybeSingle();
  if (!it) return;
  const set = (id, v) => { const e = form.querySelector('#f_' + id); if (!e || v == null || v === '') return;
    if (e.type === 'checkbox') { e.checked = !!v; return; }
    if (e.tagName === 'SELECT' && ![...e.options].some(o => o.value === String(v))) { const m = [...e.options].find(o => o.value.toLowerCase() === String(v).toLowerCase()); if (m) v = m.value; else e.add(new Option(String(v), String(v))); }
    if (String(e.value) !== String(v)) { e.value = v; e.dispatchEvent(new Event('input', {bubbles: true})); } };
  set('karat', it.karat); set('weight_g', it.weight_g != null ? Number(it.weight_g) : null); set('dia_ct', it.dia_ct != null ? Number(it.dia_ct) : null);
  set('dia_pcs', it.dia_pcs); set('dia_quality', it.dia_quality); set('qty', it.qty); set('in_catalogue', it.in_catalogue);
}
async function setQty(delta) {
  const it = await curItem(); if (!it) return {error: {message: 'product not found'}};
  const q = Math.max(0, (Number(it.qty) || 0) + delta);
  const {error} = await db.from('items').update({qty: q}).eq('id', it.id);
  if (error) return {error};
  const qf = form.querySelector('#f_qty'); if (qf) qf.value = q;
  return {q};
}

/* ---------- Barcode label (Code 128) ---------- */
const JB = 'https://cdn.jsdelivr.net/npm/jsbarcode@3.12.3/dist/barcodes/JsBarcode.code128.min.js';
const JB_SRI = 'sha384-o7RBfsldq10L9VzJFYcPjRFQNr2IZxeGO/g/Y/LHV8whCrJRRrCDloQ5A2pBTgEs';
const loadJB = () => window.JsBarcode ? Promise.resolve() : new Promise((ok, no) => {
  const s = document.createElement('script');
  s.src = JB; s.integrity = JB_SRI; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = no;
  document.head.appendChild(s);
});
/* Sticker sizes (mm). Albert, Dec 7: choose the size each time; the last choice is remembered on this computer. Albert's stickers: 44 x 11 (default). */
/* Dec 23 (Albert): the real ring tags on the ZD421 are 88 × 13 mm (ZebraDesigner and the printer driver use 88 × 13):
   the 44 × 11 tag (barcode | details) is printed on the left part, 3 mm in from the left and the top, like the ZebraDesigner labels. */
const BAR_LEFT = 0;   /* Dec 24 (Albert): barcode centred on side A (1.5 mm white on each side, needed for scanning); fold line at 22 mm (TAG.x 0) */
const BAR_DOWN = 2;   /* Dec 24 (Albert): barcode top 2 mm lower (bars 2 mm shorter, so the code text below stays on the tag) */
const TAG = {w: 88, h: 13, x: 0, y: 3, cw: 44, ch: 10};
const isTag = z => z && z.w === TAG.w && z.h === TAG.h;
const SIZES = [[88, 13], [44, 11], [50, 25], [40, 20], [38, 25], [57, 32], [60, 40], [30, 15], [25, 10]];
const getSize = () => { try { const v = JSON.parse(localStorage.getItem('al_label_size2')); if (v && v.w > 0 && v.h > 0) return v; } catch (e) {} return {w: TAG.w, h: TAG.h}; };
const keepSize = v => { try { localStorage.setItem('al_label_size2', JSON.stringify(v)); } catch (e) {} };
function labelParts(code, info, w, h) {
  const small = h < 18, pad = Math.min(2.5, w * 0.05);
  const codePt = Math.max(5, Math.min(10, h * 0.32)), infoPt = Math.max(5, Math.min(8, h * 0.28));
  const css = `.l{width:${w}mm;height:${h}mm;box-sizing:border-box;padding:${small ? 0.8 : 1.5}mm ${pad}mm;display:flex;flex-direction:column;justify-content:space-between;font-family:Arial,sans-serif;overflow:hidden;background:#fff;color:#000}
    .l .t{font-size:${infoPt}pt;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center;line-height:1.1}
    .l svg{width:100%;flex:1;min-height:0;display:block}
    .l .c{font-size:${codePt}pt;font-weight:bold;text-align:center;letter-spacing:.3px;white-space:nowrap;overflow:hidden;line-height:1.1}`;
  return {css, body: svg => `<div class="l">${small ? '' : `<div class="t">${esc(info)}</div>`}${svg}<div class="c">${esc(code)}</div></div>`};
}
/* Dec 11 (Albert): "Print tag" window. 44 × 11 mm stickers fold at 22 mm: side A = barcode, side B = details.
   The red dashed fold line is only in the on-screen preview, never printed. Choices and copies are kept in al_label_opts. */
const LOPT_DEF = {bar: true, code: true, metal: true, size: true, dia: false, nat: false, price: false, copies: 1};
const getOpts = () => { try { const v = JSON.parse(localStorage.getItem('al_label_opts')); if (v && typeof v === 'object') return Object.assign({}, LOPT_DEF, v); } catch (e) {} return Object.assign({}, LOPT_DEF); };
const keepOpts = v => { try { localStorage.setItem('al_label_opts', JSON.stringify(v)); } catch (e) {} };
const isFold = z => z && ((z.w === 44 && z.h === 11) || isTag(z));
const COL1 = {White: 'W', Yellow: 'Y', Rose: 'R'};
const numTxt = v => { const n = Number(v); return v == null || v === '' || !isFinite(n) ? '' : String(+n.toFixed(2)); };
/* side B lines, in order; empty values and unticked lines are left out */
function sideB(code, r, it, o) {
  const L = [];
  if (o.code) L.push({t: code, b: true});
  if (o.metal) { const m = [r.metal, r.colour ? (COL1[r.colour] || r.colour) : ''].filter(Boolean).join(' '), g = numTxt(r.gram); const t = [m, g ? g + ' g' : ''].filter(Boolean).join(' · '); if (t) L.push({t}); }
  if (o.size && r.size) L.push({t: /^size\b/i.test(String(r.size).trim()) ? String(r.size).trim() : 'Size ' + String(r.size).trim()});   // Dec 24 (Albert): "Size 16", not just "16"
  if (o.dia) { const ct = numTxt(r.ct), pc = numTxt(r.pcs); const t = [ct ? ct + ' ct' : '', pc ? pc + ' pcs' : ''].filter(Boolean).join(' · '); if (t) L.push({t}); }
  if (o.price && it && Number(it.price) > 0) L.push({t: '₪' + Math.round(Number(it.price)).toLocaleString('en-US')});
  return L;
}
/* font sizes: code 7pt, other lines 6pt; shrink a line to fit 20 mm (min 5pt), then all lines to fit 9.6 mm tall (min 5pt); longer text is cut with … */
function fitLines(L) {
  const PT = 0.3528, W = 20, H = 9.6, cw = t => (t.length || 1) * 0.5 * PT;   // Dec 24 (Albert): bigger, bold side B text for a clearer print
  L.forEach(l => { const base = l.b ? 8.5 : 8; l.s = Math.max(5, Math.min(base, W / cw(l.t))); });
  const sm = Math.min(...L.filter(l => !l.b).map(l => l.s), 99); L.forEach(l => { if (!l.b) l.s = sm; });   // same size for every detail line
  const tall = () => L.reduce((a, l) => a + l.s * PT * 1.12, 0);
  let k = 0; while (tall() > H && L.some(l => l.s > 5) && k++ < 40) L.forEach(l => { l.s = Math.max(5, l.s - 0.25); });
  return L;
}
function foldParts(code, r, it, o, z) {
  const L = fitLines(sideB(code, r, it, o)), tg = isTag(z), fh = tg ? TAG.ch : 11;
  const css = (tg ? `.tg{position:relative;width:${TAG.w}mm;height:${TAG.h}mm;background:#fff}.tg .f{position:absolute;left:${TAG.x}mm;top:${TAG.y}mm}` : '') + `.f{width:44mm;height:${fh}mm;display:flex;background:#fff;color:#000;font-family:Arial,Helvetica,sans-serif;overflow:hidden;position:relative}
    .f .a,.f .b{width:22mm;height:${fh}mm;box-sizing:border-box;overflow:hidden;flex:none}
    .f .a{padding:0.8mm 1mm;display:flex;flex-direction:column;align-items:center;justify-content:center}
    .f .a svg{width:19mm;height:${fh - 4}mm;display:block;shape-rendering:crispEdges;transform:translateX(-${BAR_LEFT}mm);height:${fh - 4 - BAR_DOWN}mm;margin-top:${BAR_DOWN}mm}
    .f .a .k{font-size:5pt;font-weight:bold;line-height:1.05;margin-top:0.35mm;white-space:nowrap;letter-spacing:.2px}
    .f .b{padding:0.6mm 1mm;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;text-align:left}
    .f .b div{max-width:20mm;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.12}`;
  const body0 = svg => `<div class="f"><div class="a">${o.bar ? svg : ''}${(o.bar || o.nat) ? `<div class="k">${[o.bar ? esc(code) : '', o.nat ? 'Natural' : ''].filter(Boolean).join(' · ')}</div>` : ''}</div><div class="b">${L.map(l => `<div style="font-size:${l.s.toFixed(2)}pt;font-weight:bold">${esc(l.t)}</div>`).join('')}</div></div>`;
  const body = svg => tg ? `<div class="tg">${body0(svg)}</div>` : body0(svg);
  return {css, body};
}
/* ---------- Dec 13 (Albert): print straight to the Zebra (ZD421) in ZPL, through Zebra Browser Print ----------
   Browser Print is Zebra's free helper app on the computer; it listens on 127.0.0.1 (https 9101 / http 9100).
   No print window, no margins or scaling: the label is drawn by the printer itself. */
const getDpi = () => { try { return localStorage.getItem('al_zebra_dpi') === '300' ? 300 : 203; } catch (e) { return 203; } };
const keepDpi = v => { try { localStorage.setItem('al_zebra_dpi', String(v)); } catch (e) {} };
const zTxt = t => String(t).replace(/₪/g, 'NIS ').replace(/[·•]/g, '-').replace(/[×]/g, 'x').replace(/[\^~\\]/g, '').replace(/[^\x20-\x7E]/g, '');
const c128Modules = code => 11 * (code.length + 3) + 2;   /* start + data + check + stop, code set B */
function zplLabel(z, code, r, it, o, info, dpi) {
  const d = dpi === 300 ? 12 : 8, tg = isTag(z), W = Math.round((tg ? TAG.cw : z.w) * d), H = Math.round((tg ? TAG.ch : z.h) * d);
  const out = [tg ? `^XA^CI28^MD10^PR2^PW${Math.round(TAG.w * d)}^LL${Math.round(TAG.h * d)}^LH${Math.round(TAG.x * d)},${Math.round(TAG.y * d)}^MMT` : `^XA^CI28^PW${W}^LL${H}^LH0,0^MMT`];
  const bar = (x0, w, y, h) => {   /* centred Code 128 inside [x0, x0+w] */
    const mods = c128Modules(code), m = Math.max(1, Math.min(4, Math.floor((w - 2 * d * 0.5) / mods))), bw = mods * m;
    out.push(`^FO${Math.max(0, Math.round(x0 + (w - bw) / 2 - (isFold(z) ? BAR_LEFT * d : 0)))},${y}^BY${m}^BCN,${h},N,N,N^FD${code}^FS`);
  };
  const text = (x0, w, y, hDots, t, bold, al) => { const h = Math.max(10, Math.round(hDots)); out.push(`^FO${x0},${y}^FB${w},1,0,${al || 'C'}^A0N,${h},${Math.round(h * (bold ? 0.95 : 0.85))}^FD${zTxt(t)}^FS`); };
  if (isFold(z)) {
    const half = Math.round(W / 2);
    { const bh = Math.round((6.6 - BAR_DOWN) * d), y0 = Math.round((0.9 + BAR_DOWN) * d), kt = [o.bar ? code : '', o.nat ? 'Natural' : ''].filter(Boolean).join(' · ');   // Dec 25 (Albert): Barcode and Natural each on their own checkbox
      if (o.bar) bar(0, half, y0, bh); if (kt) text(0, half, y0 + bh + Math.round(0.4 * d), 1.9 * d, kt, true); }
    const L = fitLines(sideB(code, r, it, o)), PT = 0.3528, hs = L.map(l => l.s * PT * d * 1.12), tot = hs.reduce((a, b) => a + b, 0);
    let y = Math.max(0, Math.round((H - tot) / 2));
    L.forEach((l, i) => { text(half + d, half - d, y, l.s * PT * d, l.t, true, 'L'); y += Math.round(hs[i]); });   // Dec 24 (Albert): side B left-aligned, 1 mm from the fold
  } else {
    const small = z.h < 15, pad = Math.round(1 * d), codeH = Math.round(Math.min(3.5, z.h * 0.3) * d * 0.85), infoH = small ? 0 : Math.round(Math.min(2.8, z.h * 0.25) * d * 0.85);
    let y = pad;
    if (!small) { text(0, W, y, infoH, info, false); y += infoH + Math.round(0.6 * d); }
    const bh = Math.max(Math.round(4 * d), H - y - codeH - pad - Math.round(0.6 * d));
    bar(0, W, y, bh); text(0, W, y + bh + Math.round(0.5 * d), codeH, code, true);
  }
  out.push(`^PQ${Math.max(1, Math.min(50, o.copies || 1))}^XZ`);
  return out.join('\n');
}
/* Dec 24 (Albert): "still can't print". The green button needed Browser Print, which is not on every computer.
   Now the green button is the way that works on this computer: the normal print window, until a direct print to the Zebra has worked here once. */
const zebraOk = () => { try { return localStorage.getItem('al_zebra_ok') === '1'; } catch (e) { return false; } };
const keepZebraOk = v => { try { v ? localStorage.setItem('al_zebra_ok', '1') : localStorage.removeItem('al_zebra_ok'); } catch (e) {} };
const ZBP = ['https://127.0.0.1:9101/', 'http://127.0.0.1:9100/'];
async function zebraSend(zpl) {
  let lastErr = '';
  for (const base of ZBP) {
    try {
      const res = await fetch(base + 'default?type=printer', {method: 'GET'});
      const txt = (await res.text()).trim();
      if (!txt) return {ok: false, msg: 'Zebra Browser Print is running but has no default printer. Open it on the computer and choose the ZD421 as Default Printer.'};
      const device = JSON.parse(txt);
      const w = await fetch(base + 'write', {method: 'POST', headers: {'Content-Type': 'text/plain;charset=UTF-8'}, body: JSON.stringify({device, data: zpl})});
      if (!w.ok) return {ok: false, msg: 'The Zebra did not accept the label (' + w.status + '). Check the printer is on and has labels.'};
      return {ok: true, name: device.name || 'Zebra'};
    } catch (e) { lastErr = String(e && e.message || e); }
  }
  return {ok: false, noApp: true, msg: 'Direct printing is not set up on this computer. Press the green Print button and choose ZDesigner ZD421. (Direct printing needs the free Zebra Browser Print app, from zebra.com, open on this computer.)', err: lastErr};
}
let lblDlg;
async function printLabel(r, it) {
  const code = String((r && r.code) || '').trim();
  if (!code) return 'This row has no Code.';
  if (!/^[\x20-\x7E]+$/.test(code)) return 'A barcode can only use English letters, numbers and simple symbols. Change the Code and try again.';
  try { await loadJB(); } catch (e) { return 'Could not load the barcode maker. Check the internet and try again.'; }
  const svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  try { JsBarcode(svgEl, code, {format: 'CODE128', displayValue: false, margin: 0, height: 60, width: 2}); }
  catch (e) { return 'This Code cannot be made into a barcode.'; }
  svgEl.setAttribute('preserveAspectRatio', 'none');
  const svg = svgEl.outerHTML;
  const info = [it.sku, r.metal, r.gram != null ? r.gram + 'g' : '', r.size ? 'Size ' + r.size : ''].filter(Boolean).join(' · ');
  if (!lblDlg) {
    lblDlg = document.createElement('dialog'); lblDlg.id = 'lblDlg';
    document.body.appendChild(lblDlg);
    document.head.insertAdjacentHTML('beforeend', `<style>
      #lblDlg{border:0;border-radius:22px;padding:0;width:min(1000px,calc(100vw - 24px));max-height:calc(100dvh - 24px);box-shadow:0 24px 70px rgba(0,0,0,.28);overflow:hidden}
      #lblDlg::backdrop{background:rgba(20,24,20,.45)}
      #lblDlg .lw{display:flex;flex-direction:column;max-height:calc(100dvh - 24px)}
      #lblDlg .lh{display:flex;align-items:center;gap:12px;padding:18px 22px;border-bottom:1px solid #E3E6DA}
      #lblDlg .lh h3{margin:0;font:700 24px/1.2 Inter,system-ui,sans-serif;color:#141414}
      #lblDlg .lh .cd{font:500 15px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#77756E;background:#EEF0EA;border-radius:8px;padding:4px 10px}
      #lblDlg .lh .x{margin-left:auto;width:44px;height:44px;border:1px solid #DDE3D6;border-radius:12px;background:#fff;cursor:pointer;font-size:18px}
      #lblDlg .lb{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);overflow:auto;min-height:0}
      #lblDlg .lp{background:#EEF4EA;padding:20px 22px;display:grid;gap:14px;align-content:start}
      #lblDlg .lp .cap{font-size:12px;letter-spacing:.14em;color:#77756E;text-transform:uppercase}
      #lblDlg .zoom{position:relative;justify-self:center;box-shadow:0 2px 10px rgba(0,0,0,.12);border-radius:6px;background:#fff;overflow:hidden}
      #lblDlg .zoom .fold,#lblDlg .real .fold{position:absolute;top:0;bottom:0;left:50%;border-left:2px dashed #B03A2E;pointer-events:none}
      #lblDlg .zoom .fl{position:absolute;top:-20px;left:50%;transform:translateX(-50%);font-size:12px;color:#B03A2E}
      #lblDlg .sides{display:grid;grid-template-columns:1fr 1fr;text-align:center;font-size:13px;color:#77756E;justify-self:center}
      #lblDlg .rp{display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;font-size:13px;color:#77756E}
      #lblDlg .real{position:relative;box-shadow:0 1px 4px rgba(0,0,0,.2);background:#fff;overflow:hidden}
      #lblDlg .real .fold{border-left-width:1px}
      #lblDlg .note{background:#fff;border:1px solid #E3E6DA;border-radius:12px;padding:12px 14px;font-size:13px;color:#4A4E4A;line-height:1.5;margin:0}
      #lblDlg .ls{padding:20px 22px;display:grid;gap:18px;align-content:start}
      #lblDlg .ls .lab{font-size:13px;color:#77756E;margin-bottom:6px;display:block}
      #lblDlg select,#lblDlg input[type=number]{min-height:46px;width:100%;border:1px solid #DDE3D6;border-radius:10px;padding:0 12px;background:#fff;font-size:16px;color:#141414}
      #lblDlg .cu{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px}
      #lblDlg .cu label{display:grid;gap:4px;font-size:12px;color:#77756E}
      #lblDlg .ck{display:flex;align-items:center;gap:12px;min-height:40px;font-size:16px;color:#141414;cursor:pointer}
      #lblDlg .ck input{width:22px;height:22px;accent-color:#2F5D3A;margin:0;flex:none}
      #lblDlg .ck small{color:#77756E;font-size:13px}
      #lblDlg .ck.off{opacity:.45}
      #lblDlg .onlyf{font-size:12px;color:#77756E;margin:4px 0 0}
      #lblDlg .cp{display:inline-flex;align-items:center;border:1px solid #DDE3D6;border-radius:12px;background:#fff;height:48px}
      #lblDlg .cp button{width:46px;height:46px;border:0;background:none;font-size:20px;cursor:pointer;color:#141414}
      #lblDlg .cp button:disabled{color:#C9CDC2;cursor:default}
      #lblDlg .cp output{min-width:46px;text-align:center;font:600 18px Inter,system-ui,sans-serif}
      #lblDlg .lf{display:flex;align-items:center;gap:12px;padding:14px 22px;background:#FAFBF8;border-top:1px solid #E3E6DA;flex-wrap:wrap}
      #lblDlg .lf .rem{color:#2F5D3A;font-size:14px;margin-right:auto;flex:1 1 280px;min-width:0}
      #lblDlg .lf button{height:48px;padding:0 18px;border-radius:12px;font:600 16px Inter,system-ui,sans-serif;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:8px}
      #lblDlg .lf .cn{background:#fff;border:1px solid #DDE3D6;color:#141414}
      #lblDlg .lf .go{background:#2F5D3A;border:1px solid #2F5D3A;color:#fff;display:inline-flex;align-items:center;gap:8px}
      #lblDlg .lf .go:disabled{opacity:.5;cursor:default}
      @media(max-width:700px){#lblDlg .lb{grid-template-columns:minmax(0,1fr)}#lblDlg .lp,#lblDlg .ls{padding:16px}#lblDlg .lh{padding:14px 16px}#lblDlg .lh h3{font-size:20px}
        #lblDlg .lf{flex-wrap:wrap;padding:12px 16px}#lblDlg .lf .rem{flex:1 1 100%;font-size:13px}#lblDlg .lf .cn,#lblDlg .lf .go{flex:1;justify-content:center;padding:0 12px}#lblDlg .lf .go{flex:1 1 100%;order:3}#lblDlg .lf .cn{order:2;flex:1 1 auto;padding:0 10px;font-size:15px}}
    </style>`);
  }
  const cur = getSize(), o = getOpts();
  const isPreset = SIZES.some(([w, h]) => w === cur.w && h === cur.h);
  const CK = [['bar', 'Barcode', '(side A)'], ['nat', 'Natural', '(side A)'], ['code', 'Code'], ['metal', 'Metal and gram'], ['size', 'Size'], ['dia', 'Diamonds (ct · pcs)'], ['price', 'Price']];   // Dec 25 (Albert): Natural right under Barcode, as both print on side A
  const PRN = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6z"/></svg>';
  lblDlg.innerHTML = `<div class="lw"><div class="lh"><h3>Print tag</h3><span class="cd">${esc(code)}</span><button type="button" class="x" data-x aria-label="Close">✕</button></div>
    <div class="lb"><div class="lp" aria-label="Preview"></div>
    <div class="ls"><div><span class="lab">Sticker size</span><select data-size aria-label="Sticker size">${SIZES.map(([w, h]) => `<option value="${w}x${h}"${w === cur.w && h === cur.h ? ' selected' : ''}>${w} × ${h} mm${w === TAG.w && h === TAG.h ? ' · ring tag (ZD421)' : ''}</option>`).join('')}<option value="custom"${isPreset ? '' : ' selected'}>Other size…</option></select>
      <div class="cu"${isPreset ? ' hidden' : ''}><label>Width (mm)<input data-w type="number" min="15" max="104" step="1" inputmode="numeric" value="${cur.w}"></label><label>Height (mm)<input data-h type="number" min="8" max="150" step="1" inputmode="numeric" value="${cur.h}"></label></div></div>
      <fieldset style="border:0;margin:0;padding:0"><legend class="lab" style="padding:0">Print on the tag</legend>${CK.map(([k, l, s]) => `<label class="ck"><input type="checkbox" data-o="${k}"${o[k] ? ' checked' : ''}>${l}${s ? ` <small>${s}</small>` : ''}</label>`).join('')}<p class="onlyf" hidden>These choices are for the 44 × 11 mm folded tag. Other sizes print the standard label.</p></fieldset>
      <div><span class="lab">Zebra printer resolution</span><select data-dpi aria-label="Zebra printer resolution"><option value="203"${getDpi() === 203 ? ' selected' : ''}>203 dpi (most ZD421)</option><option value="300"${getDpi() === 300 ? ' selected' : ''}>300 dpi</option></select></div>
      <div><span class="lab" id="lblCpL">Copies</span><div class="cp" role="group" aria-labelledby="lblCpL"><button type="button" data-cp="-1" aria-label="One copy less">−</button><output data-cpn aria-live="polite">${o.copies}</output><button type="button" data-cp="1" aria-label="One copy more">+</button></div></div>
    </div></div>
    <div class="lf"><span class="rem">✓ Settings are remembered for next time</span><button type="button" class="cn" data-x2>Cancel</button><button type="button" class="cn" data-print>${PRN}<span></span></button><button type="button" class="go" data-zebra>${PRN}<span></span></button></div></div>`;
  const sel = lblDlg.querySelector('[data-size]'), cu = lblDlg.querySelector('.cu'), wi = lblDlg.querySelector('[data-w]'), hi = lblDlg.querySelector('[data-h]');
  const size = () => {
    if (sel.value !== 'custom') { const [w, h] = sel.value.split('x').map(Number); return {w, h}; }
    const w = Math.round(Number(wi.value)), h = Math.round(Number(hi.value));
    return (w >= 15 && w <= 104 && h >= 8 && h <= 150) ? {w, h} : null;
  };
  const parts = z => isFold(z) ? foldParts(code, r, it, o, z) : labelParts(code, info, z.w, z.h);
  const draw = () => {
    cu.hidden = sel.value !== 'custom';
    const z = size(), pv = lblDlg.querySelector('.lp'), pb = lblDlg.querySelector('[data-print]'), fold = isFold(z);
    o.copies = Math.max(1, Math.min(50, Math.round(o.copies) || 1));
    lblDlg.querySelector('[data-cpn]').textContent = o.copies;
    lblDlg.querySelector('[data-cp="-1"]').disabled = o.copies <= 1; lblDlg.querySelector('[data-cp="1"]').disabled = o.copies >= 50;
    const zb = lblDlg.querySelector('[data-zebra]'), direct = zebraOk();
    pb.className = direct ? 'cn' : 'go'; zb.className = direct ? 'go' : 'cn';
    (direct ? zb : pb).parentNode.append(direct ? zb : pb);   /* the green button is always last */
    pb.querySelector('span').textContent = direct ? 'Print window' : `Print ${o.copies} tag${o.copies === 1 ? '' : 's'}`;
    zb.querySelector('span').textContent = direct ? `Print ${o.copies} to Zebra` : 'Direct to Zebra';
    lblDlg.querySelectorAll('.ck').forEach(c => c.classList.toggle('off', !fold)); lblDlg.querySelectorAll('[data-o]').forEach(c => c.disabled = !fold);
    lblDlg.querySelector('.onlyf').hidden = fold || !z;
    if (!z) { pv.innerHTML = '<p class="note">Width 15–104 mm, height 8–150 mm.</p>'; pb.disabled = true; lblDlg.querySelector('[data-zebra]').disabled = true; return; }
    pb.disabled = false; lblDlg.querySelector('[data-zebra]').disabled = false;
    const k = parts(z), px = 3.78;
    const sc = Math.min(fold ? 2.6 : 2.2, (Math.min(pv.clientWidth || 460, 520) - 44) / (z.w * px), 230 / (z.h * px));
    const W = z.w * px * sc, H = z.h * px * sc;
    const fx = isTag(z) ? ((TAG.x + 22) / TAG.w * 100).toFixed(2) + '%' : '50%';   // where the tag folds
    pv.innerHTML = `<style>${k.css}#lblDlg .lp .fold{left:${fx}}#lblDlg .lp .fl{left:${fx}}</style><span class="cap">Preview · zoomed</span>
      <div class="zoom" style="width:${W}px;height:${H}px;margin-top:${fold ? 14 : 0}px"><div style="transform:scale(${sc});transform-origin:0 0">${k.body(svg)}</div>${fold ? '<span class="fold" aria-hidden="true"></span><span class="fl" aria-hidden="true">fold</span>' : ''}</div>
      ${fold && !isTag(z) ? `<div class="sides" style="width:${W}px"><span>Side A · 22 mm · barcode</span><span>Side B · 22 mm · details</span></div>` : ''}${fold ? `
      <div class="rp"><span>Real proportions</span><span class="real" style="width:${z.w * px}px;height:${z.h * px}px"><span style="display:block">${k.body(svg)}</span><span class="fold" aria-hidden="true"></span></span><span>${isTag(z) ? '88 × 13 mm ring tag: barcode and details on the left part' : '44 × 11 mm, folds at 22 mm'}</span></div>` : ''}
      <p class="note">${direct ? '<b>Print to Zebra</b> sends the tag straight to the ZD421. <b>Print window</b> opens the normal print window instead.' : 'Press the green <b>Print</b> button. In the window that opens, choose <b>ZDesigner ZD421</b> as the printer, Margins: <b>None</b>, Scale: <b>100%</b>, and untick <b>Headers and footers</b>. Nothing to install apart from the printer itself.'}</p>`;
  };
  sel.onchange = draw; wi.oninput = draw; hi.oninput = draw;
  lblDlg.querySelectorAll('[data-o]').forEach(c => c.onchange = () => { o[c.dataset.o] = c.checked; keepOpts(o); draw(); });
  lblDlg.querySelectorAll('[data-cp]').forEach(b => b.onclick = () => { o.copies += Number(b.dataset.cp); draw(); keepOpts(o); });
  lblDlg.querySelectorAll('[data-x],[data-x2]').forEach(b => b.onclick = () => lblDlg.close());
  lblDlg.querySelector('[data-dpi]').onchange = e => keepDpi(e.target.value);
  lblDlg.querySelector('[data-zebra]').onclick = async () => {
    const z = size(); if (!z) return;
    keepSize(z); keepOpts(o);
    const zb = lblDlg.querySelector('[data-zebra]'), rem = lblDlg.querySelector('.rem');
    zb.disabled = true; rem.textContent = 'Sending to the Zebra…'; rem.style.color = '';
    const res = await zebraSend(zplLabel(z, code, r, it, o, info, getDpi()));
    zb.disabled = false;
    if (res.ok || res.noApp) { keepZebraOk(res.ok); draw(); }
    if (res.ok) { rem.textContent = `✓ Sent ${o.copies} tag${o.copies === 1 ? '' : 's'} to ${res.name}`; rem.style.color = '#2F5D3A'; }
    else { rem.textContent = res.msg; rem.style.color = '#B03A2E'; }
  };
  lblDlg.querySelector('[data-print]').onclick = () => {
    const z = size(); if (!z) return;
    keepSize(z); keepOpts(o);
    const k = parts(z), n = o.copies;
    const pages = Array.from({length: n}, (_, i) => `<div class="pg"${i < n - 1 ? ' style="break-after:page;page-break-after:always"' : ''}>${k.body(svg)}</div>`).join('');
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(code)}</title><style>@page{size:${z.w}mm ${z.h}mm;margin:0}html,body{margin:0;padding:0}.pg{width:${z.w}mm;height:${z.h}mm;overflow:hidden}${k.css}</style></head><body>${pages}</body></html>`;
    /* Dec 23 (Albert): "is not print it good" — printed from a hidden frame, Chrome ignored the 44 × 11 mm page size and
       printed its own date/title header on the stickers. The tag now opens in its own small window: Chrome takes the paper
       size from the tag itself (no Paper size to pick) and, with no margins, has no room for headers. The frame stays as a fallback. */
    const w = window.open('', 'al_tag', 'popup,width=520,height=360');
    if (w && w.document) {
      w.document.open(); w.document.write(html.replace(/<title>[^<]*<\/title>/, '<title> </title>')); w.document.close();
      const go = () => { try { w.focus(); w.print(); } catch (e) {} };
      w.onafterprint = () => setTimeout(() => { try { w.close(); } catch (e) {} }, 300);
      if (w.document.readyState === 'complete') setTimeout(go, 250); else w.onload = () => setTimeout(go, 250);
    } else {
      const f = document.createElement('iframe');
      f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
      document.body.appendChild(f);
      f.srcdoc = html;
      f.onload = () => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) {} setTimeout(() => f.remove(), 60000); };
    }
    lblDlg.close();
  };
  lblDlg.showModal();
  draw();
  return '';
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
    <div style="overflow-x:auto"><table><thead><tr><th>Date</th><th>Code</th><th>Qty</th><th>Gram</th><th>Metal</th><th>Size</th><th>Colour</th><th>Ct</th><th>Pcs.</th><th>Status</th><th>Customer</th><th>Date</th><th>Note</th><th></th></tr></thead><tbody></tbody></table></div>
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
    wrap.innerHTML = `<button type="button" class="btn" data-tadd aria-label="Add items" title="Add items to this design">${ROWS}<span>Add items</span></button>`;
    wrap.querySelector('[data-tadd]').onclick = () => openAdd();
    nameLbl.after(wrap);
  }
  if (!form.querySelector('.pcs')) {
    const sec = document.createElement('div'); sec.className = 'pcs';
    box.after(sec); L.open = null; L.draft = null; drawList();
  }
};
new MutationObserver(attach).observe(form, {childList: true, subtree: true});
})();
