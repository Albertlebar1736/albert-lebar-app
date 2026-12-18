/* Order requests (Albert, Dec 9): on the Orders page, the requests customers send from their catalogue (Cart page)
   are shown in the same design as the Cart page: pieces with photos, sizes, quantities, note, name, phone and email.
   The team can change the status here or open the full order. app.js keeps its variables private, so this file waits
   for the app to draw the Orders page and adds its own section above the orders table. */
(() => {
const view = document.getElementById('view');
if (!view || !window.supabase) return;
const db = window.supabase.createClient('https://fwzholwhnxgzjnrtidhv.supabase.co', 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-');
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const STATUSES = ['New request','Design approval','Awaiting stones','In production','Received','Ready for pickup','Delivered','Cancelled'];
const R = {rows: null, items: {}, cust: {}, urls: {}, busy: false, err: '', all: false, open: {}};
try { R.all = localStorage.getItem('al_rq_all') === '1'; } catch (e) {}
const GEM = '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#c9c6bc" stroke-width="1.3" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M12 21 8 9l4-6 4 6z"/></svg>';
const PHONE = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>';
const MAIL = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
const CHAT = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.5 7.4L3 21l2-5.3A8.4 8.4 0 1 1 21 11.5z"/></svg>';
const BAG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/></svg>';

document.head.insertAdjacentHTML('beforeend', `<style>
#rqRoot{margin-top:22px;font-family:Inter,system-ui,sans-serif;color:#141414}
.rq-hd{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px 16px;margin-bottom:14px}
.rq-hd h2{margin:0;display:flex;align-items:center;gap:10px;font:500 30px/1.1 'Cormorant Garamond',Georgia,serif}
.rq-hd h2 svg{color:#2F5D3A}
.rq-n{min-width:24px;height:24px;padding:0 7px;border-radius:12px;background:#2F5D3A;color:#fff;font:600 12px/24px Inter,system-ui,sans-serif;text-align:center}
.rq-n.z{background:#e3e6da;color:#6b6b6b}
.rq-ch{display:inline-flex;border:1px solid #E3E6DA;border-radius:999px;padding:3px;background:#fff}
.rq-ch button{min-height:36px;padding:0 16px;border:0;border-radius:999px;background:none;font:500 14px Inter,system-ui,sans-serif;color:#141414;cursor:pointer}
.rq-ch button.on{background:#141414;color:#fff}
.rq-empty{border:1px dashed #E3E6DA;border-radius:16px;padding:26px;text-align:center;color:#6b6b6b;font-size:15px}
.rq-list{display:grid;gap:18px}
.rq{border:1px solid #E3E6DA;border-radius:16px;background:#fff;overflow:hidden}
.rq-top{display:flex;align-items:center;flex-wrap:wrap;gap:8px 14px;padding:14px 20px;background:#F5FFF7;border-bottom:1px solid #E3E6DA}
.rq-top b{font:600 22px/1.1 'Cormorant Garamond',Georgia,serif}
.rq-top .rq-no{font-size:14px;color:#6b6b6b}
.rq-top .rq-when{margin-left:auto;font-size:13px;color:#6b6b6b}
.rq-st{display:inline-block;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:600;background:#eef0e8;color:#4a4f47}
.rq-st.new{background:#F6F1DF;color:#7a6320}.rq-st.done{background:#e4f0e5;color:#2F5D3A}.rq-st.off{background:#f6e3e1;color:#b3261e}
.rq-body{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:24px;padding:6px 20px 20px}
.rq-rows{list-style:none;margin:0;padding:0}
.rq-rows li{display:grid;grid-template-columns:84px minmax(0,1fr) auto;gap:16px;align-items:center;padding:14px 0;border-bottom:1px solid #E3E6DA}
.rq-ph{width:84px;height:84px;border:1px solid #E3E6DA;border-radius:12px;background:#fff;display:grid;place-items:center;overflow:hidden}
.rq-ph img{max-width:88%;max-height:88%;object-fit:contain}
.rq-no-ph{display:grid;justify-items:center;gap:2px;font-size:11px;color:#a8a69d}
.rq-t{display:flex;align-items:baseline;flex-wrap:wrap;gap:6px}
.rq-t .c{font-size:14px;color:#ABA89F}
.rq-t b{font:600 24px/1.1 'Cormorant Garamond',Georgia,serif}
.rq-d{margin-top:3px;font-size:13.5px;color:#6b6b6b}
.rq-sz{margin-top:8px;display:flex;flex-wrap:wrap;gap:8px}
.rq-tag{display:inline-block;border:1px solid #E3E6DA;border-radius:8px;padding:5px 10px;font-size:14px;background:#fff}
.rq-tag.miss{border-color:#e9c9c5;color:#b3261e;background:#fdf3f2}
.rq-q{font:500 15px Inter,system-ui,sans-serif;white-space:nowrap;color:#141414}
.rq-note{margin:14px 0 0;padding:12px 14px;border-radius:10px;background:#F6F1DF;color:#5c4d1f;font-size:14px;line-height:1.5}
.rq-note b{display:block;font-size:12px;letter-spacing:.08em;text-transform:uppercase;margin-bottom:2px;color:#7a6320}
.rq-side{margin-top:14px;border:1px solid #E3E6DA;border-radius:14px;overflow:hidden;align-self:start}
.rq-side h3{margin:0;padding:14px 18px;background:#F5FFF7;border-bottom:1px solid #E3E6DA;font:500 22px/1.1 'Cormorant Garamond',Georgia,serif}
.rq-sb{padding:12px 18px 16px;display:grid;gap:10px}
.rq-sum{display:flex;justify-content:space-between;font-size:14px;color:#4a4f47;padding-bottom:10px;border-bottom:1px solid #E3E6DA}
.rq-sum b{color:#141414}
.rq-who{font-size:15px;font-weight:600}
.rq-lk{display:flex;align-items:center;gap:8px;font-size:14px;color:#141414;text-decoration:none;min-height:30px}
.rq-lk:hover{text-decoration:underline}.rq-lk svg{color:#2F5D3A;flex:none}
.rq-sb label{display:grid;gap:5px;font-size:13px;color:#6b6b6b;margin-top:4px}
.rq-sb select{min-height:42px;border:1px solid #E3E6DA;border-radius:8px;padding:0 10px;font:400 15px Inter,system-ui,sans-serif;background:#fff;color:#141414}
.rq-open{min-height:44px;border:1px solid #2F5D3A;border-radius:10px;background:#2F5D3A;color:#fff;font:600 15px Inter,system-ui,sans-serif;cursor:pointer}
.rq-open:hover{background:#264D30}
.rq-more{border:0;background:none;padding:10px 0 0;font:500 14px Inter,system-ui,sans-serif;color:#141414;text-decoration:underline;cursor:pointer}
.rq-err{color:#b3261e;font-size:14px;margin:0 0 10px}
.rq-sep{margin:34px 0 0;font:500 26px/1.1 'Cormorant Garamond',Georgia,serif}
.rq-open:focus-visible,.rq-ch button:focus-visible,.rq-lk:focus-visible,.rq-more:focus-visible,.rq-sb select:focus-visible{outline:2px solid #9C814D;outline-offset:2px}
@media(max-width:900px){.rq-body{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){.rq-top{padding:12px 14px}.rq-top .rq-when{margin-left:0;width:100%}.rq-body{padding:4px 14px 16px}
 .rq-rows li{grid-template-columns:64px minmax(0,1fr);gap:12px;align-items:start}.rq-ph{width:64px;height:64px}.rq-t b{font-size:21px}
 .rq-q{grid-column:2}.rq-hd h2{font-size:26px}}
</style>`);

const onOrders = () => location.hash.slice(1) === 'orders';
const when = t => { const d = new Date(t); return d.toLocaleDateString('en-GB', {day: 'numeric', month: 'short'}) + ' · ' + d.toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit'}); };
const num = (v, u) => { const n = Number(v); return v == null || v === '' || !isFinite(n) || n <= 0 ? '' : n.toFixed(2) + u; };
const stClass = s => s === 'New request' ? 'new' : s === 'Delivered' ? 'done' : s === 'Cancelled' ? 'off' : '';
const linesOf = o => { const q = o.request || {}; return Array.isArray(q.items) ? q.items : q.sku ? [{sku: q.sku, title: q.title, size: q.size, qty: q.qty || 1, colour: q.colour}] : []; };
const needsSize = t => /^(ring|bracelet|bangle)/i.test(String(t || ''));
const waNum = p => { let d = String(p || '').replace(/\D/g, ''); if (d.startsWith('0')) d = '972' + d.slice(1); return d.length >= 11 ? d : ''; };

async function loadReq() {
  if (R.busy) return; R.busy = true;
  try {
    const {data, error} = await db.from('orders').select('id,customer_id,status,description,notes,created_at,source,request').eq('source', 'catalogue').order('created_at', {ascending: false}).limit(200);
    if (error) throw error;
    R.rows = data || [];
    const skus = [...new Set([].concat(...R.rows.map(o => linesOf(o).map(l => l.sku))).filter(Boolean))];
    const cids = [...new Set(R.rows.map(o => o.customer_id).filter(Boolean))];
    const [it, cu] = await Promise.all([
      skus.length ? db.from('items').select('id,sku,name,karat,color,weight_g,photo_path,deleted_at').in('sku', skus) : {data: []},
      cids.length ? db.from('customers').select('id,name,phone,email').in('id', cids) : {data: []}]);
    (it.data || []).forEach(i => { if (!R.items[i.sku] || !i.deleted_at) R.items[i.sku] = i; });
    (cu.data || []).forEach(c => { R.cust[c.id] = c; });
    const need = [...new Set(Object.values(R.items).map(i => i.photo_path).filter(p => p && !R.urls[p]))];
    if (need.length) { const {data: s} = await db.storage.from('item-photos').createSignedUrls(need, 60 * 60 * 6); (s || []).forEach(d => { if (d.signedUrl) R.urls[d.path] = d.signedUrl; }); }
    R.err = '';
  } catch (e) { R.err = 'Could not load the requests: ' + (e.message || e); R.rows = R.rows || []; }
  R.busy = false; draw();
}

const card = o => {
  const q = o.request || {}, ls = linesOf(o), c = R.cust[o.customer_id] || {};
  const name = c.name || q.name || 'Customer', phone = q.phone || c.phone || '', email = q.email || c.email || '';
  const pieces = ls.reduce((a, l) => a + (Number(l.qty) || 1), 0), wa = waNum(phone);
  const MAXN = 4, show = R.open[o.id] ? ls : ls.slice(0, MAXN);
  const rows = show.map(l => {
    const i = R.items[l.sku] || {}, u = R.urls[i.photo_path], nm = l.title || i.name || 'Piece';
    const det = [i.karat, i.color, num(i.weight_g, 'gr')].filter(Boolean).join(', ') || l.metal || '';
    const sz = l.size ? `<span class="rq-tag">Size: ${h(String(l.size).replace(/^EU /, ''))}</span>` : needsSize(nm) ? '<span class="rq-tag miss">No size</span>' : '';
    return `<li><div class="rq-ph">${u ? `<img src="${h(u)}" alt="${h(nm)} ${h(l.sku)}" loading="lazy">` : `<span class="rq-no-ph">${GEM}<span>Photo</span></span>`}</div>
      <div><div class="rq-t"><span class="c">${h(l.sku)} ·</span><b>${h(nm)}</b></div>${det ? `<div class="rq-d" dir="auto">${h(det)}${l.colour ? ' · ' + h(l.colour) + ' gold' : ''}</div>` : ''}${sz ? `<div class="rq-sz">${sz}</div>` : ''}</div>
      <div class="rq-q">× ${Number(l.qty) || 1}</div></li>`;
  }).join('');
  return `<article class="rq" data-rq="${o.id}"><div class="rq-top"><b>${h(name)}</b><span class="rq-no">Request no. ${o.id}</span><span class="rq-st ${stClass(o.status)}">${h(o.status || '')}</span><span class="rq-when">${when(o.created_at)}</span></div>
   <div class="rq-body"><div><ul class="rq-rows">${rows || `<li><div></div><div class="rq-d">${h(o.description || '')}</div><div></div></li>`}</ul>
    ${ls.length > MAXN ? `<button type="button" class="rq-more" data-rqm="${o.id}">${R.open[o.id] ? 'Show less' : `Show all ${ls.length} designs`}</button>` : ''}
    ${q.note ? `<p class="rq-note"><b>Note from the customer</b><span dir="auto">${h(q.note)}</span></p>` : ''}</div>
   <aside class="rq-side"><h3>Customer</h3><div class="rq-sb">
    <div class="rq-sum"><span>Designs <b>${ls.length}</b></span><span>Pieces <b>${pieces}</b></span></div>
    <div class="rq-who" dir="auto">${h(q.name || name)}</div>
    ${phone ? `<a class="rq-lk" href="tel:${h(phone.replace(/[^\d+]/g, ''))}">${PHONE}<span dir="ltr">${h(phone)}</span></a>` : ''}
    ${wa ? `<a class="rq-lk" href="https://wa.me/${wa}" target="_blank" rel="noopener">${CHAT}<span>WhatsApp</span></a>` : ''}
    ${email ? `<a class="rq-lk" href="mailto:${h(email)}">${MAIL}<span dir="ltr">${h(email)}</span></a>` : ''}
    <label>Status<select data-rqs="${o.id}">${STATUSES.map(s => `<option${s === o.status ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
    <button type="button" class="rq-open" data-rqo="${o.id}">Open order</button></div></aside></div></article>`;
};

function draw() {
  const root = document.getElementById('rqRoot'); if (!root) return;
  const all = R.rows || [], list = R.all ? all : all.filter(o => o.status === 'New request');
  const nNew = all.filter(o => o.status === 'New request').length;
  root.innerHTML = `<div class="rq-hd"><h2>${BAG}Order requests from customers <span class="rq-n${nNew ? '' : ' z'}" title="New requests">${nNew}</span></h2>
    <div class="rq-ch" role="group" aria-label="Show"><button type="button" data-rqa="0" class="${R.all ? '' : 'on'}">New</button><button type="button" data-rqa="1" class="${R.all ? 'on' : ''}">All requests</button></div></div>
    ${R.err ? `<p class="rq-err" role="alert">${h(R.err)}</p>` : ''}
    ${!R.rows ? '<div class="rq-empty">Loading requests…</div>' : list.length ? `<div class="rq-list">${list.map(card).join('')}</div>`
      : `<div class="rq-empty">${R.all ? 'No requests from customers yet. When a customer sends their cart from the catalogue, it shows here.' : 'No new requests. Press “All requests” to see earlier ones.'}</div>`}
    <h2 class="rq-sep">All orders</h2>`;
}

function apply() {
  if (!onOrders()) return;
  const ord = document.getElementById('ord'); if (!ord) return;
  let root = document.getElementById('rqRoot');
  if (!root) { root = document.createElement('section'); root.id = 'rqRoot'; root.setAttribute('aria-label', 'Order requests from customers'); const bar = ord.previousElementSibling && ord.previousElementSibling.classList.contains('bar') ? ord.previousElementSibling : ord; bar.parentNode.insertBefore(root, bar); }
  draw();
  if (!R.rows) loadReq();
}

view.addEventListener('click', e => {
  const a = e.target.closest('[data-rqa]'); if (a) { R.all = a.dataset.rqa === '1'; try { localStorage.setItem('al_rq_all', R.all ? '1' : '0'); } catch (x) {} return draw(); }
  const m = e.target.closest('[data-rqm]'); if (m) { R.open[m.dataset.rqm] = !R.open[m.dataset.rqm]; return draw(); }
  const op = e.target.closest('[data-rqo]');
  if (op) {
    const id = op.dataset.rqo, fs = document.getElementById('fs');
    let row = document.querySelector(`#ord tr.row[data-id="${CSS.escape(id)}"]`);
    if (!row && fs) { fs.value = ''; fs.dispatchEvent(new Event('change')); row = document.querySelector(`#ord tr.row[data-id="${CSS.escape(id)}"]`); }
    if (row) row.click(); else document.getElementById('refresh') && document.getElementById('refresh').click();
  }
});
view.addEventListener('change', async e => {
  const s = e.target.closest('[data-rqs]'); if (!s) return;
  const id = +s.dataset.rqs, o = (R.rows || []).find(x => x.id === id); if (!o) return;
  const before = o.status; s.disabled = true;
  const {error} = await db.from('orders').update({status: s.value}).eq('id', id);
  if (error) { s.value = before; s.disabled = false; R.err = 'Could not change the status: ' + error.message; return draw(); }
  o.status = s.value; R.err = '';
  /* refresh the app's own lists so the orders table and the Dashboard show the new status too */
  const rf = document.getElementById('refresh'); if (rf) rf.click(); else draw();
});
new MutationObserver(() => { if (onOrders() && document.getElementById('ord') && !document.getElementById('rqRoot')) apply(); }).observe(view, {childList: true});
window.addEventListener('hashchange', () => { if (onOrders()) { R.rows = null; apply(); } });
document.getElementById('dlg') && document.getElementById('dlg').addEventListener('close', () => { if (onOrders()) loadReq(); });
apply();
})();
