/* Orders board (Albert, Dec 15)
   One order = one customer. Each order has lines (one line = one piece), each line has its own status.
   From stock:    New request → Confirmed → Paid → Ready / Sent → Done
   Made to order: New request → Design approval → Deposit paid → Awaiting stones → In production → Quality check → Ready → Paid in full → Done
   Plus Cancelled at any time. The database does the hard rules (see order_lines triggers):
   - Confirmed takes the piece out of stock (hidden from catalogues at 0); Cancelled puts it back
   - a made-to-order line cannot reach "Deposit paid" or later without a deposit on the order
   - the order's total and status follow its lines
   Board on a computer (drag cards between columns), list on a phone. Filters: Status, Owner, Type, Overdue. */
(() => {
const A = () => window.ALX;
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const STOCK = ['New request','Confirmed','Paid','Ready','Sent','Done','Cancelled'];
const CUSTOM = ['New request','Design approval','Deposit paid','Awaiting stones','In production','Received','Quality check','Ready','Paid in full','Done','Cancelled'];
const COLS = [
  {k: 'new', l: 'New', s: ['New request']},
  {k: 'conf', l: 'Confirmed', s: ['Confirmed','Design approval','Paid','Deposit paid','Awaiting stones','In production','Quality check']},   /* Dec 19 (Albert): no Making column; those orders show under Confirmed */
  {k: 'recv', l: 'Received', s: ['Received']},   /* Dec 19 (Albert): pieces received from the supplier */
  {k: 'ready', l: 'Ready', s: ['Ready','Sent','Paid in full']},
  {k: 'done', l: 'Done', s: ['Done']},
  {k: 'off', l: 'Cancelled', s: ['Cancelled']}];
const ONO = o => (o && o.order_no) || (o && o.id);   /* Dec 20 (Albert): your own order number; the app's number stays for linking */
const colOf = s => (COLS.find(c => c.s.includes(s)) || COLS[0]).k;
const dropStatus = (col, kind) => ({new: 'New request', conf: kind === 'custom' ? 'Design approval' : 'Confirmed', recv: kind === 'custom' ? 'Received' : null, ready: 'Ready', done: 'Done', off: 'Cancelled'})[col];
const CUR = {ILS: '₪', USD: '$', GBP: '£'};
const money = (v, c) => (CUR[c] || '₪') + Math.round(+v || 0).toLocaleString('en-US');
const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const isClosed = s => s === 'Done' || s === 'Cancelled';
const overdue = l => l.due_on && !isClosed(l.status) && new Date(l.due_on + 'T23:59') < today();
const fmtD = d => d ? new Date(d + 'T12:00').toLocaleDateString('en-GB', {day: 'numeric', month: 'short'}) : '';
const ini = n => String(n || '').trim().split(/\s+/).map(w => w[0] || '').join('').slice(0, 2).toUpperCase();
const waNum = p => { let d = String(p || '').replace(/\D/g, ''); if (!d) return ''; if (d.startsWith('00')) d = d.slice(2); if (d.startsWith('0')) d = '972' + d.slice(1); else if (d.length === 9) d = '972' + d; return d; };
const heb = s => /[֐-׿]/.test(s || '');
const ERR = m => /OUT_OF_STOCK/.test(m) ? 'This piece is not in stock any more – it may already be confirmed for another customer.'
  : /DEPOSIT_REQUIRED/.test(m) ? 'Enter the deposit on the order first – made-to-order work does not start without a deposit.' : 'Could not save: ' + m;
const ICON = {
  wa: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3a.4.4 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.9-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>',
  gem: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#b9b6ab" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M12 21 8 9l4-6 4 6z"/></svg>'};

const O = {lines: [], orders: [], staff: [], f: {col: 'open', owner: '', kind: '', late: false}, busy: false, drag: null};
try { Object.assign(O.f, JSON.parse(localStorage.getItem('al_ob_f') || '{}')); } catch (e) {}
const keepF = () => { try { localStorage.setItem('al_ob_f', JSON.stringify(O.f)); } catch (e) {} };
const cust = id => (A().customers() || []).find(c => c.id === id) || null;
const item = id => (A().allItems() || []).find(i => i.id === id) || null;
const order = id => O.orders.find(o => o.id === id) || null;
const staffName = e => { const s = O.staff.find(x => (x.email || '').toLowerCase() === (e || '').toLowerCase()); return s ? s.name || s.email : e || ''; };
const ownerOf = l => l.owner || (order(l.order_id) || {}).owner || '';
const balance = o => (+o.total || 0) - (+o.paid || 0);

async function fetchAll() {
  const sb = A().sb;
  const [lr, orr, sd] = await Promise.all([sb.from('order_lines').select('*').order('id'), sb.from('orders').select('*').order('id'), O.staff.length ? {data: O.staff} : sb.rpc('staff_directory')]);
  if (lr.error) throw lr.error; if (orr.error) throw orr.error;
  O.lines = lr.data || []; O.orders = orr.data || [];
  if (Array.isArray(sd.data)) O.staff = sd.data.filter(s => s.active !== false || s.is_owner);
  const paths = O.lines.map(l => (item(l.item_id) || {}).photo_path).filter(Boolean);
  if (paths.length) await A().signPhotos(paths);
}

const shown = () => O.lines.filter(l => {
  const f = O.f;
  if (f.col === 'open' ? isClosed(l.status) : f.col === 'all' ? false : colOf(l.status) !== f.col) return false;
  if (f.owner === '-' ? ownerOf(l) : f.owner && ownerOf(l).toLowerCase() !== f.owner.toLowerCase()) return false;
  if (f.kind && l.kind !== f.kind) return false;
  if (f.late && !overdue(l)) return false;
  if (f.owed && !(balance(order(l.order_id) || {}) > 0)) return false;   // Dec 16 (Albert): Credit ✎ – only orders with money still owed
  return true;
});

const pill = s => `<span class="obst c-${colOf(s)}">${h(s)}</span>`;
const waText = (l, o, c) => {
  const nm = (c && c.name || '').split(/\s+/)[0], piece = (l.description || '').replace(/^[A-Z]{2,4}\d+\s*·\s*/, ''), H = heb(c && c.name);
  const t = {Confirmed: H ? `שלום ${nm}, ההזמנה שלך #${ONO(o)} (${piece}) אושרה. תודה! – אלברט לבר` : `Hi ${nm}, your order #${ONO(o)} (${piece}) is confirmed. Thank you! – Albert Lebar`,
    Ready: H ? `שלום ${nm}, ההזמנה שלך #${ONO(o)} (${piece}) מוכנה לאיסוף. – אלברט לבר` : `Hi ${nm}, your order #${ONO(o)} (${piece}) is ready for pickup. – Albert Lebar`,
    Sent: H ? `שלום ${nm}, ההזמנה שלך #${ONO(o)} (${piece}) נשלחה אליך. – אלברט לבר` : `Hi ${nm}, your order #${ONO(o)} (${piece}) has been sent. – Albert Lebar`};
  return t[l.status] || '';
};
const card = l => {
  const o = order(l.order_id) || {}, c = cust(o.customer_id), it = item(l.item_id), ph = it && it.photo_path && A().photo(it.photo_path);
  const own = ownerOf(l), late = overdue(l), bal = balance(o), msg = waText(l, o, c), wa = c && waNum(c.phone);
  return `<article class="obc${late ? ' late' : ''}" data-line="${l.id}" draggable="${A().ro() ? 'false' : 'true'}" tabindex="0" aria-label="Order ${o.id} – ${h(c ? c.name : 'No customer')} – ${h(l.status)}">
   <div class="obc-top"><b dir="auto">${h(c ? c.name : 'No customer')}</b><span class="obno">#${h(ONO(o))}</span></div>
   <div class="obc-mid"><span class="obph">${ph ? `<img src="${h(ph)}" alt="" loading="lazy">` : ICON.gem}</span><div><span class="obds" dir="auto">${h(l.description || (it ? it.name : 'Piece'))}${l.size ? ` · size ${h(l.size)}` : ''}${l.qty > 1 ? ` · ×${l.qty}` : ''}</span><span class="obk">${l.kind === 'custom' ? 'Made to order' : 'From stock'}</span>${(s => s ? `<span class="obk obsup">Supplier: ${h(s)}</span>` : '')(window.ALCART && ALCART.supplierOf ? ALCART.supplierOf(o.id) : '')}</div></div>
   <div class="obc-bot">${pill(l.status)}${l.due_on ? `<span class="obdue${late ? ' r' : ''}">${late ? 'Overdue · ' : ''}${fmtD(l.due_on)}</span>` : ''}
    ${o.status === 'Done' && bal > 0 ? `<span class="obbal">Balance due ${money(bal, o.currency)}</span>` : ''}
    <span class="obsp"></span>${own ? `<span class="obown" title="${h(staffName(own))}">${h(ini(staffName(own)))}</span>` : ''}
    ${msg && wa ? `<a class="obwa" href="https://wa.me/${wa}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener" title="Send “${h(l.status)}” on WhatsApp" aria-label="Send ${h(l.status)} message on WhatsApp" data-stop="1">${ICON.wa}</a>` : ''}</div></article>`;
};

function draw() {
  const root = document.getElementById('obd'); if (!root) return;
  const f = O.f, list = shown(), phone = matchMedia('(max-width:899px)').matches;
  const cnt = k => O.lines.filter(l => k === 'open' ? !isClosed(l.status) : k === 'all' ? true : colOf(l.status) === k).length;
  const lateN = O.lines.filter(overdue).length;
  const owners = O.staff.map(s => `<option value="${h(s.email)}"${f.owner === s.email ? ' selected' : ''}>${h(s.name || s.email)}</option>`).join('');
  root.innerHTML = `<div class="obf" role="group" aria-label="Filters">
     <div class="obtabs" role="tablist">${[['open', 'All open'], ...COLS.map(c => [c.k, c.l]), ['all', 'Everything']].map(([k, l]) => `<button type="button" role="tab" data-ocol="${k}" aria-selected="${f.col === k}" class="${f.col === k ? 'on' : ''}">${l} <span>${cnt(k)}</span></button>`).join('')}</div>
     <div class="obsel"><label><span>Owner:</span><select data-of="owner"><option value="">Everyone</option>${owners}<option value="-"${f.owner === '-' ? ' selected' : ''}>No owner</option></select></label>
     <label><span>Type:</span><select data-of="kind"><option value="">All</option><option value="stock"${f.kind === 'stock' ? ' selected' : ''}>From stock</option><option value="custom"${f.kind === 'custom' ? ' selected' : ''}>Made to order</option></select></label>
     <button type="button" class="oblate${f.late ? ' on' : ''}" data-olate aria-pressed="${f.late}">Overdue <span>${lateN}</span></button>
     <button type="button" class="oblate obowed${f.owed ? ' on' : ''}" data-oowed aria-pressed="${!!f.owed}">Balance due <span>${O.orders.filter(o => !isClosed(o.status) && balance(o) > 0).length}</span></button></div></div>` +
    (!O.lines.length ? `<div class="obempty">No orders yet. Requests from the customer catalogue appear here, or press “+ New order”.</div>`
    : phone || !['open', 'all'].includes(f.col) ? `<div class="oblist">${list.length ? list.sort((a, b) => COLS.findIndex(c => c.k === colOf(a.status)) - COLS.findIndex(c => c.k === colOf(b.status)) || String(a.due_on || '9').localeCompare(String(b.due_on || '9'))).map(card).join('') : '<div class="obempty">Nothing here.</div>'}</div>`
    : `<div class="obboard">${COLS.filter(c => c.k !== 'off' || f.col === 'all').map(c => { const ls = list.filter(l => colOf(l.status) === c.k).sort((a, b) => String(a.due_on || '9').localeCompare(String(b.due_on || '9')));
        return `<section class="obcol" data-drop="${c.k}" aria-label="${c.l}"><h3>${c.l} <span>${ls.length}</span></h3><div class="obcards">${ls.map(card).join('') || '<p class="obnone">—</p>'}</div></section>`; }).join('')}</div>`);
}

async function setStatus(lineId, status) {
  const l = O.lines.find(x => x.id === lineId); if (!l || !status || l.status === status) return;
  const {error} = await A().sb.from('order_lines').update({status}).eq('id', lineId);
  if (error) { A().toast(ERR(error.message)); return; }
  A().toast(`Order #${l.order_id}: ${status}`);
  await refresh();
}
async function refresh() { try { await fetchAll(); } catch (e) { A().toast('Could not load orders: ' + (e.message || e)); } draw(); A().load && A().load('orders'); A().load && A().load('items'); }

/* ---------- order window (new / open) ---------- */
let dlg;
const lineRow = (l, i) => {
  const opts = (l.kind === 'custom' ? CUSTOM : STOCK).map(s => `<option${s === l.status ? ' selected' : ''}>${s}</option>`).join('');
  const own = O.staff.map(s => `<option value="${h(s.email)}"${(l.owner || '') === s.email ? ' selected' : ''}>${h(s.name || s.email)}</option>`).join('');
  return `<div class="obline" data-i="${i}">
   <div class="obl1"><span class="obk2 ${l.kind}">${l.kind === 'custom' ? 'Made to order' : 'From stock'}</span><input class="obi" data-k="description" value="${h(l.description || '')}" placeholder="${l.kind === 'custom' ? 'What is being made' : 'Piece'}" aria-label="Piece" dir="auto"${l.kind === 'stock' && l.item_id ? ' readonly' : ''}>
    <input class="obi sm" data-k="size" value="${h(l.size || '')}" placeholder="Size" aria-label="Size"><input class="obi xs" data-k="qty" type="number" min="1" max="99" value="${l.qty || 1}" aria-label="Quantity"${l.reserved ? ' disabled title="Reserved – cancel the line to change the quantity"' : ''}>
    <input class="obi sm" data-k="price" type="number" min="0" step="1" value="${+l.price || 0}" aria-label="Price"></div>
   <div class="obl2"><label>Status <select data-k="status">${opts}</select></label><label>Due <input type="date" data-k="due_on" value="${h(l.due_on || '')}"></label>
    <label>Owner <select data-k="owner"><option value="">Order owner</option>${own}</select></label>${l.id ? '' : '<button type="button" class="oblx" data-lrm aria-label="Remove this line">×</button>'}</div></div>`;
};
function openOrder(oid) {
  const o = oid ? {...order(oid)} : {id: null, customer_id: null, owner: (A().me().email || ''), currency: 'ILS', deposit: 0, paid: 0, notes: '', total: 0};
  const ls = oid ? O.lines.filter(l => l.order_id === oid).map(l => ({...l})) : [];
  const custs = (A().customers() || []).slice().sort((a, b) => String(a.name).localeCompare(String(b.name)));
  const ro = A().ro();
  if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'obDlg'; document.body.appendChild(dlg); }
  const req = o.request && o.request.kind === 'cart' ? o.request : null;
  const render = () => {
    const tot = ls.filter(l => l.status !== 'Cancelled').reduce((a, l) => a + (+l.price || 0) * (+l.qty || 1), 0);
    dlg.innerHTML = `<form method="dialog" class="obform">
     <div class="obhd"><h2>${o.id ? 'Order #' + h(ONO(o)) : 'New order'}</h2><button type="button" class="obxx" data-close aria-label="Close">×</button></div>
     <div class="obgrid"><label class="w">Customer <select data-ok="customer_id" required><option value="">Choose a customer…</option>${custs.map(c => `<option value="${c.id}"${c.id === o.customer_id ? ' selected' : ''}>${h(c.name)}</option>`).join('')}</select></label>
      <label>Owner <select data-ok="owner"><option value="">No owner</option>${O.staff.map(s => `<option value="${h(s.email)}"${(o.owner || '') === s.email ? ' selected' : ''}>${h(s.name || s.email)}</option>`).join('')}</select></label>
      ${o.id ? `<label>Order No. <input data-ok="order_no" value="${h(o.order_no || '')}" placeholder="${o.id}" maxlength="30" dir="ltr"></label>` : ''}<label>Currency <select data-ok="currency">${['ILS', 'USD', 'GBP'].map(c => `<option${c === o.currency ? ' selected' : ''}>${c}</option>`).join('')}</select></label></div>
     ${req ? `<div class="obreq"><b>From the customer catalogue</b>${req.note ? `<p dir="auto">Note: ${h(req.note)}</p>` : ''}<p>${[req.name, req.phone, req.email].filter(Boolean).map(h).join(' · ')}</p></div>` : ''}
     <h3>Pieces</h3><div class="oblines">${ls.map(lineRow).join('') || '<p class="muted">No pieces yet – add one below.</p>'}</div>
     ${ro ? '' : `<div class="obadd"><input class="obi" id="obFind" list="obItems" placeholder="Add from stock – type a code or name" aria-label="Add a piece from stock"><datalist id="obItems">${(A().allItems() || []).filter(i => !i.deleted_at && (+i.qty || 0) > 0).slice(0, 800).map(i => `<option value="${h(i.sku)} · ${h(i.name || '')}">`).join('')}</datalist>
      <button type="button" class="btn sm" data-addstock>Add from stock</button><button type="button" class="btn sm" data-addcustom>+ Made to order</button></div>`}
     <div class="obmoney"><div><small>Total</small><b>${money(tot, o.currency)}</b></div>
      <label><small>Deposit</small><input type="number" min="0" step="1" data-ok="deposit" value="${+o.deposit || 0}"></label>
      <label><small>Paid so far</small><input type="number" min="0" step="1" data-ok="paid" value="${+o.paid || 0}"></label>
      <div><small>Balance</small><b class="${tot - (+o.paid || 0) > 0 ? 'r' : ''}">${money(tot - (+o.paid || 0), o.currency)}</b></div></div>
     <label class="obnotes">Notes <textarea data-ok="notes" rows="2" dir="auto">${h(o.notes || '')}</textarea></label>
     <p class="oberr" role="alert"></p>
     <div class="obbtns">${o.id && !ro ? '<button type="button" class="btn obdel" data-odel>Delete order</button>' : ''}<button type="button" class="btn" data-close>Cancel</button>${ro ? '' : '<button type="submit" class="btn pri" data-save>'+(o.id ? 'Save order' : 'Add to Cart')+'</button>'}</div></form>`;
  };
  const pull = () => {
    dlg.querySelectorAll('[data-ok]').forEach(e => { const k = e.dataset.ok; o[k] = e.type === 'number' ? +e.value || 0 : k === 'customer_id' ? (+e.value || null) : e.value; });
    dlg.querySelectorAll('.obline').forEach(r => { const l = ls[+r.dataset.i]; r.querySelectorAll('[data-k]').forEach(e => { const k = e.dataset.k; l[k] = k === 'qty' || k === 'price' ? +e.value || 0 : e.value || null; }); });
  };
  render(); dlg.showModal();
  dlg.onchange = e => { if (e.target.matches('[data-k="price"],[data-k="qty"],[data-ok="paid"],[data-k="status"],[data-ok="currency"]')) { pull(); const f = document.activeElement && document.activeElement.dataset; const k = f && (f.k || f.ok), i = document.activeElement.closest('.obline'); render(); const el = i ? dlg.querySelector(`.obline[data-i="${i.dataset.i}"] [data-k="${k}"]`) : dlg.querySelector(`[data-ok="${k}"]`); el && el.focus(); } };
  dlg.onclick = e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-close')) { e.preventDefault(); dlg.close(); return; }
    if (t.hasAttribute('data-odel')) { e.preventDefault(); delOrder(o, ls, t); return; }
    if (t.hasAttribute('data-addcustom')) { pull(); ls.push({kind: 'custom', status: 'New request', qty: 1, price: 0, description: ''}); render(); dlg.querySelector('.obline:last-child [data-k="description"]').focus(); }
    if (t.hasAttribute('data-addstock')) { pull(); const v = (dlg.querySelector('#obFind').value || '').split(' · ')[0].trim(); const it = (A().allItems() || []).find(i => i.sku === v && !i.deleted_at);
      if (!it) { dlg.querySelector('.oberr').textContent = 'Choose a piece from the list (type its code).'; return; }
      ls.push({kind: 'stock', item_id: it.id, status: 'New request', qty: 1, price: +it.price || 0, description: `${it.sku} · ${it.name || ''}`, size: it.size || ''}); render(); }
    if (t.hasAttribute('data-lrm')) { pull(); ls.splice(+t.closest('.obline').dataset.i, 1); render(); }
  };
  dlg.onsubmit = async e => {
    e.preventDefault(); pull();
    const er = dlg.querySelector('.oberr'), sv = dlg.querySelector('[data-save]'); er.textContent = '';
    if (!o.customer_id) { er.textContent = 'Choose a customer.'; return; }
    if (!ls.length) { er.textContent = 'Add at least one piece.'; return; }
    if (ls.some(l => !String(l.description || '').trim())) { er.textContent = 'Every piece needs a description.'; return; }
    sv.disabled = true; sv.textContent = 'Saving…';
    if (!o.id && window.ALCART && window.ALCART.add) {   /* Dec 19 (Albert): every new order goes to the shared Cart first */
      window.ALCART.add(ls.map(l => ({item: l.item_id ? (A().allItems() || []).find(i => i.id === l.item_id) : null, description: l.description, qty: l.qty, size: l.size, price: l.price})), o.customer_id, 'orders');
      dlg.close(); A().toast(`${ls.length} piece${ls.length === 1 ? '' : 's'} added to the Cart`); location.hash = '#cart'; return;
    }
    const sb = A().sb, rec = {customer_id: o.customer_id, owner: o.owner || null, currency: o.currency, deposit: o.deposit || 0, paid: o.paid || 0, notes: o.notes || null, ...(o.id ? {order_no: String(o.order_no || '').trim().replace(/^#/, '') || null} : {})};
    let id = o.id;
    if (!id) { const {data, error} = await sb.from('orders').insert({...rec, status: 'New request', description: ls.map(l => l.description).join('; ').slice(0, 300), source: 'app'}).select('id').single(); if (error) { sv.disabled = false; sv.textContent = 'Save order'; er.textContent = ERR(error.message); return; } id = data.id; }
    else { const {error} = await sb.from('orders').update(rec).eq('id', id); if (error) { sv.disabled = false; sv.textContent = 'Save order'; er.textContent = /order_no|duplicate/i.test(error.message) ? 'That order number is already used. Choose another.' : ERR(error.message); return; } }
    for (const l of ls) {
      const row = {kind: l.kind, item_id: l.item_id || null, description: l.description, size: l.size || null, qty: l.qty || 1, price: l.price || 0, status: l.status, due_on: l.due_on || null, owner: l.owner || null};
      const r = l.id ? await sb.from('order_lines').update(row).eq('id', l.id) : await sb.from('order_lines').insert({...row, order_id: id});
      if (r.error) { sv.disabled = false; sv.textContent = 'Save order'; er.textContent = `“${l.description}”: ` + ERR(r.error.message); o.id = id; await refresh(); return; }
    }
    dlg.close(); A().toast(`Order #${o.order_no || id} saved`); await refresh();
  };
}

/* Dec 16 (Albert): "Delete order" on every order — asks first; removes the order and its pieces; reserved stock goes back (database rule) */
async function delOrder(o, ls, btn) {
  const c = cust(o.customer_id), n = ls.length, res = ls.filter(l => l.reserved).length;
  if (!confirm(`Delete order #${o.id}${c ? ' – ' + c.name : ''}?\n\n${n === 1 ? '1 piece' : n + ' pieces'} will be removed.${res ? `\n${res === 1 ? '1 reserved piece goes' : res + ' reserved pieces go'} back to stock.` : ''}\nThis cannot be undone.`)) return;
  btn.disabled = true; btn.textContent = 'Deleting…';
  const {error} = await A().sb.from('orders').delete().eq('id', o.id);
  if (error) { btn.disabled = false; btn.textContent = 'Delete order'; dlg.querySelector('.oberr').textContent = 'Could not delete: ' + error.message; return; }
  dlg.close(); A().toast(`Order #${o.id} deleted`); await refresh();
}

/* ---------- page wiring ---------- */
async function mount() {
  const root = document.getElementById('obd'); if (!root || O.busy) return;
  O.busy = true; try { await fetchAll(); } catch (e) { root.innerHTML = `<p class="err">Could not load orders: ${h(e.message || e)}</p>`; O.busy = false; return; } O.busy = false;
  draw();
}
document.addEventListener('click', e => {
  if (!document.getElementById('obd')) return;
  const nb = e.target.closest('[data-onew]'); if (nb) { openOrder(null); return; }
  const t = e.target.closest('[data-ocol]'); if (t) { O.f.col = t.dataset.ocol; keepF(); draw(); return; }
  if (e.target.closest('[data-olate]')) { O.f.late = !O.f.late; keepF(); draw(); return; }
  if (e.target.closest('[data-oowed]')) { O.f.owed = !O.f.owed; keepF(); draw(); return; }
  if (e.target.closest('[data-stop]')) return;
  const c = e.target.closest('.obc'); if (c && c.closest('#obd')) { const l = O.lines.find(x => x.id === +c.dataset.line); if (!l) return; if (window.ALCART && ALCART.openOrder) { const od = order(l.order_id) || {}, ls = O.lines.filter(x => x.order_id === l.order_id && x.status !== 'Cancelled').map(x => Object.assign({}, x, {item: x.item_id ? (A().allItems() || []).find(i => i.id === x.item_id) || null : null})); if (ALCART.openOrder(l.order_id, {customer_id: od.customer_id, created_at: od.created_at, lines: ls})) return; } openOrder(l.order_id); }   /* Dec 24 (Albert): Cart orders open their Order details */
});
document.addEventListener('keydown', e => { const c = e.target.closest && e.target.closest('#obd .obc'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); c.click(); } });
document.addEventListener('change', e => { const s = e.target.closest('#obd [data-of]'); if (s) { O.f[s.dataset.of] = s.value; keepF(); draw(); } });
document.addEventListener('dragstart', e => { const c = e.target.closest && e.target.closest('#obd .obc'); if (!c) return; O.drag = +c.dataset.line; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', c.dataset.line); c.classList.add('dragging'); });
document.addEventListener('dragend', e => { document.querySelectorAll('#obd .dragging,#obd .over').forEach(x => x.classList.remove('dragging', 'over')); });
document.addEventListener('dragover', e => { const col = e.target.closest && e.target.closest('#obd [data-drop]'); if (col && O.drag) { e.preventDefault(); document.querySelectorAll('#obd .over').forEach(x => x !== col && x.classList.remove('over')); col.classList.add('over'); } });
document.addEventListener('drop', e => {
  const col = e.target.closest && e.target.closest('#obd [data-drop]'); if (!col || !O.drag) return; e.preventDefault();
  const l = O.lines.find(x => x.id === O.drag); O.drag = null; col.classList.remove('over'); if (!l) return;
  if (colOf(l.status) === col.dataset.drop) return;
  const s = dropStatus(col.dataset.drop, l.kind);
  if (!s) { A().toast('Pieces from stock are not made – move them to Confirmed or Ready.'); return; }
  setStatus(l.id, s);
});
addEventListener('resize', () => { if (document.getElementById('obd')) draw(); });

/* ---------- Dashboard: my orders today + overdue ---------- */
const OB_DASH_ON = false;   // Dec 16, 05:37 (Albert): "no need to see on dashboard"
async function dash() {
  /* Dec 16 (Albert): My orders today + Overdue boxes switched off for now ("maybe in future") – set OB_DASH_ON = true to bring them back */
  if (!OB_DASH_ON) return;
  const v = document.getElementById('view'); if (!v || document.getElementById('obDash') || !document.querySelector('#view .kick')) return;
  try { await fetchAll(); } catch (e) { return; }
  const me = (A().me().email || '').toLowerCase(), t = today();
  const mine = O.lines.filter(l => !isClosed(l.status) && ownerOf(l).toLowerCase() === me);
  const dueToday = mine.filter(l => l.due_on && new Date(l.due_on + 'T12:00') <= new Date(t.getTime() + 864e5 - 1));
  const late = O.lines.filter(overdue).length;
  const html = `<a href="#orders" data-mine="1" class="obk"><small>My orders today</small><b>${dueToday.length}</b></a>
   <a href="#orders" data-late="1" class="obk${late ? ' r' : ''}"><small>Overdue orders</small><b>${late}</b></a>`;
  const go = e => { const a = e.target.closest('a'); if (!a) return; if (a.dataset.mine) { O.f = {col: 'open', owner: me, kind: '', late: false}; } else { O.f = {col: 'open', owner: '', kind: '', late: true}; } keepF(); };
  /* Dec 16 (Albert): all boxes on one line – My orders today + Overdue go at the end of the boxes row */
  const kp = v.querySelector('.kpis'), ph = v.querySelector('.phead');
  if (kp) { kp.insertAdjacentHTML('beforeend', html); const mk = document.createElement('i'); mk.id = 'obDash'; mk.hidden = true; kp.appendChild(mk); kp.querySelectorAll('a.obk').forEach(a => a.onclick = go); return; }
  const box = document.createElement('div'); box.id = 'obDash'; box.className = 'obdash'; box.innerHTML = html;
  ph ? ph.after(box) : v.prepend(box);
  box.onclick = go;
}
new MutationObserver(() => { if ((location.hash || '#dashboard') === '#dashboard' && document.querySelector('#view .kick') && !document.getElementById('obDash')) dash(); }).observe(document.getElementById('view'), {childList: true});

window.OB = {mount, refresh, owed: () => { O.f = {col: 'open', owner: '', kind: '', late: false, owed: true}; keepF(); }};
})();
