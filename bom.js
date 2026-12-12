/* BOM tab (Albert, Dec 12): bill of materials for each design (Inventory item).
   Tables boms + bom_lines in Supabase (sql/2026-12-12-bom.sql). The BOM never writes to items: no cost, price or other product change.
   app.js keeps its variables private; it draws an empty #bomRoot on #bom and #bom/{id}, fires "al:bom", and this file draws the page.
   Read rules on the server: Can see "BOM" and "Inventory" (owner and Admins always). Writes also need Edit or Admin.
   Team > Can see > BOM parts that can be switched off: New BOM, Edit, Duplicate, Delete, Pricing & margin. */
(() => {
if (!window.supabase) return;
const db = window.supabase.createClient('https://fwzholwhnxgzjnrtidhv.supabase.co', 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-');
const X = () => window.ALX;
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const n = v => Number(v) || 0;
const ils = v => (n(v) < 0 ? '−₪' : '₪') + Math.round(Math.abs(n(v))).toLocaleString('en-US');
const q2 = v => n(v).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const qty = (v, u) => u === 'pc' ? (Number.isInteger(n(v)) ? String(n(v)) : q2(v)) : q2(v);
const pct = v => (Math.round(v * 10) / 10).toFixed(1) + '%';
const when = t => t ? new Date(t).toLocaleDateString('en-GB', {day: '2-digit', month: 'short', year: 'numeric'}) : '—';
const toast = m => { const t = document.getElementById('toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600); };

const SECTIONS = ['Body', 'Settings', 'Stones', 'Finishing & packaging', 'Other'];
const TYPES = ['Raw material', 'Purchased part', 'Stone', 'Labor', 'Service', 'Packaging'];
const UNITS = ['pc', 'g', 'ct'];
const KARATS = ['9K', '14K', '18K', '22K'];
const PURITY = {'9K': .375, '14K': .585, '18K': .75, '22K': .916};
const ST_CLS = {Draft: 'dr', Approved: 'ap', Archived: 'ar'};
const B = {rows: null, err: '', busy: false, f: {q: '', st: '', cat: 'Lebar', tpl: false}};

/* ---------- who may do what ---------- */
const me = () => (X() && X().me()) || {sees: [], ro: true};
const off = p => { const s = me().sees; return !!s && s.includes('-BOM/' + p); };
const canWrite = () => !me().ro && !(X() && X().preview());
const may = p => canWrite() && !off(p);
const showPrice = () => !off('Pricing & margin');

/* ---------- money ---------- */
const liveGram = k => { const r = X() ? X().rates() : {}; return r.gold && r.usd && PURITY[k] ? r.gold * r.usd * PURITY[k] : null; };
const unitCost = l => { if (l.use_live_gold && l.unit === 'g') { const v = liveGram(l.karat); if (v != null) return v; } return n(l.unit_cost); };
const lineCost = l => n(l.qty) * unitCost(l);
const total = lines => (lines || []).reduce((a, l) => a + lineCost(l), 0);
const pricing = (cost, price, vat) => {
  const p = n(price), v = p * n(vat) / 100, gp = p - cost;
  return {cost, price: p, vat: v, retail: p + v, gp, margin: p ? gp / p * 100 : null, markup: cost ? p / cost : null};
};

/* ---------- data ---------- */
const items = () => (X() ? X().items() : []) || [];
const itemOf = id => items().find(i => i.id === id) || null;
async function loadRows() {
  B.busy = true;
  const {data, error} = await db.from('boms').select('*, bom_lines(*)').is('deleted_at', null).order('updated_at', {ascending: false});
  B.busy = false;
  if (error) { B.err = error.message; B.rows = []; return; }
  B.err = ''; B.rows = (data || []).map(b => ({...b, bom_lines: (b.bom_lines || []).sort((a, c) => a.sort_order - c.sort_order || a.id - c.id)}));
}
const nextVersion = (itemId, from) => {
  const used = new Set((B.rows || []).filter(b => b.item_id === itemId).map(b => String(b.version)));
  let v = Math.round((parseFloat(from) || 1) * 10) / 10;
  if (from == null) v = 1.0; else v = Math.round((v + 0.1) * 10) / 10;
  while (used.has(v.toFixed(1))) v = Math.round((v + 0.1) * 10) / 10;
  return v.toFixed(1);
};

/* ---------- styles ---------- */
document.head.insertAdjacentHTML('beforeend', `<style>
#bomRoot .bom-bar{display:grid;grid-template-columns:minmax(0,2fr) repeat(2,minmax(0,1fr)) auto;gap:16px;align-items:end;margin:0 0 18px}
#bomRoot .bom-bar .fl{margin:0}
#bomRoot .bom-bar .fl input,#bomRoot .bom-bar .fl select{min-height:44px}
.bom-tg{display:inline-flex;align-items:center;gap:10px;min-height:44px;cursor:pointer;font-size:15px;white-space:nowrap}
.bom-tg input{position:absolute;opacity:0;width:1px;height:1px}
.bom-tg i{position:relative;flex:none;width:40px;height:22px;border-radius:11px;background:#d5d8cd;transition:background .15s}
.bom-tg i::after{content:'';position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.2);transition:transform .15s}
.bom-tg input:checked+i{background:#2F5D3A}.bom-tg input:checked+i::after{transform:translateX(18px)}
.bom-tg input:focus-visible+i{outline:2px solid var(--gold);outline-offset:2px}
@media(max-width:899px){#bomRoot .bom-bar{grid-template-columns:1fr 1fr;gap:12px}#bomRoot .bom-bar .sq{grid-column:1/-1}}
.bom-t{font:400 14px/1.4 Inter,system-ui,sans-serif}
.bom-t td{vertical-align:middle}
.bom-t td.n,.bom-t th.n{font-variant-numeric:tabular-nums}
.bom-ph{width:44px;height:44px;border:1px solid var(--line);border-radius:8px;background:#fff;display:grid;place-items:center;overflow:hidden}
.bom-ph img{max-width:100%;max-height:100%;object-fit:contain}
.bom-ph svg{width:22px;height:22px;color:var(--gold)}
.bom-st{display:inline-block;font-size:12px;font-weight:600;padding:2px 10px;border-radius:99px;white-space:nowrap;border:1px solid transparent}
.bom-st.dr{background:#eeefe9;color:#5d6b5a}.bom-st.ap{background:#e4f0e5;color:#2F5D3A;border-color:#b7d3bb}.bom-st.ar{background:#fff;color:#9a9a90;border-color:#e3e6da}
.bom-st.tp{background:var(--goldbg);color:var(--gold)}
.bom-d{display:block;unicode-bidi:isolate}
.bom-head{display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap}
.bom-head .bom-ph{width:96px;height:96px;border-radius:12px}
.bom-head dl{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px 22px;margin:0;flex:1 1 420px}
.bom-head dt{font-size:12px;color:var(--mute)}.bom-head dd{margin:0;font-weight:500}
.bom-acts{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0 0}
.bom-grid{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:22px;margin-top:22px;align-items:start}
@media(max-width:1000px){.bom-grid{grid-template-columns:minmax(0,1fr)}}
.bom-lines tr.sec td{background:var(--panel);font-weight:600;font-size:13px;letter-spacing:.02em}
.bom-lines tr.sub td{font-weight:600;color:var(--mute);font-size:13px}
.bom-lines tr.tot td{font-weight:700;font-size:16px;border-top:2px solid var(--ink);border-bottom:0}
.bom-lines .gl{display:block;font-size:11px;color:var(--gold);white-space:nowrap}
.bom-pr dl{display:grid;grid-template-columns:1fr auto;gap:8px 16px;margin:0}
.bom-pr dt{color:var(--mute)}.bom-pr dd{margin:0;text-align:right;font-variant-numeric:tabular-nums;font-weight:500}
.bom-pr dd.big{font:600 20px/1.2 Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums}
.bom-pr hr{grid-column:1/-1;border:0;border-top:1px solid var(--line);margin:4px 0}
.bom-pr .inp{display:flex;flex-direction:column;gap:6px;margin:0 0 14px;font-size:13px}
#bomRoot a.btn{color:var(--ink);text-decoration:none}
.bom-pr .inp input{width:100%;min-height:44px;border:1px solid var(--line);border-radius:8px;padding:0 12px;text-align:right;font-variant-numeric:tabular-nums}
@media(max-width:600px){
 .bom-lines.stack tr.sec,.bom-lines.stack tr.sub,.bom-lines.stack tr.tot{display:flex;justify-content:space-between;gap:10px}
 .bom-lines.stack tr.sec td,.bom-lines.stack tr.sub td,.bom-lines.stack tr.tot td{padding:6px 8px!important}
 .bom-lines.stack tr.sec td::before,.bom-lines.stack tr.sub td::before,.bom-lines.stack tr.tot td::before{display:none}
 .bom-lines.stack tr.sec{background:var(--panel)}
 .bom-head .bom-ph{width:72px;height:72px}
 #bomRoot .bom-t.stack tbody tr{padding-inline:14px}
}
/* edit window */
dialog.bomdlg{border:0;padding:0;border-radius:14px;background:#fff;width:min(1180px,96vw);max-height:92vh;box-shadow:0 24px 60px rgba(0,0,0,.3)}
dialog.bomdlg.sm{width:min(560px,94vw)}
dialog.bomdlg::backdrop{background:rgba(15,20,18,.45)}
.bomdlg form{display:flex;flex-direction:column;max-height:92vh}
.bomdlg .bd-h{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:18px 22px;border-bottom:1px solid var(--line)}
.bomdlg .bd-h h2{margin:0;font:600 26px/1.15 "Cormorant Garamond",Georgia,serif}
.bomdlg .bd-x{width:40px;height:40px;border:1px solid var(--line);border-radius:50%;background:#fff;font-size:20px;cursor:pointer}
.bomdlg .bd-b{padding:18px 22px;overflow:auto;display:grid;gap:16px}
.bomdlg .bd-f{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;padding:14px 22px;border-top:1px solid var(--line)}
.bomdlg .bd-f .lt{margin-right:auto;align-self:center;font-weight:600;font-variant-numeric:tabular-nums}
.bomdlg .hdr{display:grid;grid-template-columns:2fr 1fr 1fr 1fr 1fr;gap:12px}
.bomdlg .hdr .w{grid-column:1/-1}
@media(max-width:800px){.bomdlg .hdr{grid-template-columns:1fr 1fr}.bomdlg .hdr .f:first-child{grid-column:1/-1}}
.bomdlg .lns{display:grid;gap:10px}
.bomdlg .ln{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:8px 10px;align-items:end;border:1px solid var(--line);border-radius:10px;padding:10px 12px;background:#fbfdfa}
.bomdlg .ln .c2{grid-column:span 2}.bomdlg .ln .c1{grid-column:span 1}.bomdlg .ln .c3{grid-column:span 3}.bomdlg .ln .c5{grid-column:span 5}
@media(max-width:600px){.bomdlg .ln{grid-template-columns:1fr 1fr}.bomdlg .ln>*{grid-column:span 1!important}.bomdlg .ln .c5,.bomdlg .ln .gold,.bomdlg .ln .mv{grid-column:1/-1!important}.bomdlg .ln .gph{display:none}}
.bomdlg .ln .f span{font-size:11px}
.bomdlg .ln input,.bomdlg .ln select{min-height:40px;padding:4px 8px;font-size:14px}
.bomdlg .ln input[type=number]{text-align:right;font-variant-numeric:tabular-nums}
.bomdlg .ln .cost{font-weight:600;text-align:right;font-variant-numeric:tabular-nums;padding:0 4px 10px;white-space:nowrap}
.bomdlg .ln .gold{display:flex;flex-direction:column;gap:4px;font-size:12px}
.bomdlg .ln .gold label{display:flex;gap:6px;align-items:center}
.bomdlg .ln .gold input[type=checkbox]{width:18px;height:18px;min-height:0}
.bomdlg .ln .mv{display:flex;gap:4px;padding-bottom:3px;justify-content:flex-end}
.bomdlg .ln .mv button{width:34px;height:34px;border:1px solid var(--line);border-radius:8px;background:#fff;cursor:pointer}
.bomdlg .ln .mv button.rm{color:var(--red)}
@media(max-width:600px){.bomdlg .bd-h,.bomdlg .bd-b,.bomdlg .bd-f{padding-left:14px;padding-right:14px}}
.bomdlg .pick{border:1px solid var(--line);border-radius:8px;max-height:220px;overflow:auto}
.bomdlg .pick button{display:flex;gap:10px;align-items:center;width:100%;text-align:left;border:0;border-bottom:1px solid var(--line);background:#fff;padding:8px 10px;cursor:pointer}
.bomdlg .pick button:last-child{border-bottom:0}
.bomdlg .pick button.on{background:#e4f0e5}
.bomdlg .pick b{min-width:5ch}
.bomdlg .rad{display:flex;gap:8px;flex-wrap:wrap}
.bomdlg .rad label{display:flex;gap:8px;align-items:center;border:1px solid var(--line);border-radius:8px;padding:8px 12px;cursor:pointer}
.bomdlg .rad input{width:18px;height:18px}
.bomdlg .rad label:has(input:checked){border-color:#2F5D3A;background:#e4f0e5}
/* product window: one read-only BOM line */
.bom-pl{grid-column:1/-1;display:flex;gap:10px;align-items:center;flex-wrap:wrap;border:1px dashed var(--line);border-radius:8px;padding:10px 12px;font-size:14px;background:#fbfdfa}
.bom-pl b{font-weight:600}.bom-pl a{color:#2F5D3A;font-weight:600}
</style>`);

const RING = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><circle cx="12" cy="14" r="6.5"/><path d="M9.5 5.5 12 3l2.5 2.5L12 7.5z"/></svg>';
const photo = it => { const p = it && it.photo_path, u = p && X().photo(p); return `<span class="bom-ph">${u ? `<img src="${h(u)}" alt="" loading="lazy">` : RING}</span>`; };
const stPill = b => b.is_template ? '<span class="bom-st tp">Template</span>' : `<span class="bom-st ${ST_CLS[b.status] || 'dr'}">${h(b.status)}</span>`;
const designName = b => { const it = itemOf(b.item_id); return it ? (it.name || '').trim() || it.category || it.sku : b.name; };
const head = (title, sub, btn, crumbs) => X().head(title, sub, btn, crumbs);
const root = () => document.getElementById('bomRoot');
const route = () => { const m = location.hash.match(/^#bom(?:\/(\d+))?$/); return m ? {id: m[1] ? +m[1] : null} : null; };

/* ---------- list ---------- */
function drawList() {
  const el = root(); if (!el) return;
  const f = B.f, all = B.rows || [];
  const cats = [...new Set(items().map(i => i.catalogue || 'Lebar'))].sort();
  const btn = may('New BOM') ? '<button type="button" class="btn pri" data-bnew>+ New BOM</button>' : '';
  el.innerHTML = head('BOM', 'Bill of materials and production cost for each design.', btn) +
   `<div class="bom-bar" style="margin-top:22px"><label class="fl sq"><span>Search</span><input id="bq" type="search" autocomplete="off" value="${h(f.q)}" aria-label="Search by SKU, design name or part no."></label>
    <label class="fl"><span>Status</span><select id="bst"><option value="">All</option>${['Draft', 'Approved', 'Archived'].map(s => `<option${s === f.st ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
    <label class="fl"><span>Catalogue</span><select id="bcat"><option value="">All</option>${cats.map(c => `<option${c === f.cat ? ' selected' : ''}>${h(c)}</option>`).join('')}</select></label>
    <label class="bom-tg"><input type="checkbox" role="switch" id="btpl"${f.tpl ? ' checked' : ''}><i></i><span>Templates</span></label></div><div id="bomList"></div>`;
  const draw = () => {
   const q = f.q.toLowerCase();
   const r = all.filter(b => f.tpl ? b.is_template : !b.is_template).filter(b => {
    const it = itemOf(b.item_id);
    if (!f.tpl && f.st && b.status !== f.st) return false;
    if (!f.tpl && f.cat && (it ? it.catalogue || 'Lebar' : '') !== f.cat) return false;
    return !q || [it && it.sku, designName(b), b.name, ...(b.bom_lines || []).map(l => l.part_no)].join(' ').toLowerCase().includes(q);
   });
   const pr = showPrice();
   const out = document.getElementById('bomList'); if (!out) return;
   if (B.err) { out.innerHTML = `<div class="empty">Could not load BOMs: ${h(B.err)}</div>`; return; }
   if (!r.length) { out.innerHTML = `<div class="empty">${all.some(b => !b.is_template) || f.tpl ? 'No BOMs match.' : 'No BOMs yet. Start one from a design or a template.'}</div>`; return; }
   out.innerHTML = `<p class="cnt">${r.length} ${f.tpl ? 'template' : 'BOM'}${r.length === 1 ? '' : 's'}</p><div class="card" style="padding:0"><div class="scroll"><table class="stack bom-t"><thead><tr><th></th><th>SKU</th><th>Design name</th><th>Version</th><th>Status</th><th>Ring size</th><th class="n">Production cost</th>${pr ? '<th class="n">Sale price excl. VAT</th><th class="n">Margin</th>' : ''}<th>Updated</th></tr></thead><tbody>${r.map(b => {
     const it = itemOf(b.item_id), c = total(b.bom_lines), p = pricing(c, b.sale_price_ex_vat, b.vat_rate);
     return `<tr class="bom-row" tabindex="0" data-bid="${b.id}" style="cursor:pointer"><td data-l="">${photo(it)}</td><td data-l="SKU">${it ? h(it.sku) : '—'}</td><td data-l="Design name"><b class="bom-d" dir="auto">${h(designName(b))}</b>${it && b.name && b.name !== designName(b) ? `<span class="bom-d muted" dir="auto">${h(b.name)}</span>` : ''}</td><td data-l="Version">${h(b.version)}</td><td data-l="Status">${stPill(b)}</td><td data-l="Ring size">${h(b.ring_size || '—')}</td><td class="n" data-l="Production cost">${ils(c)}</td>${pr ? `<td class="n" data-l="Sale price excl. VAT">${b.sale_price_ex_vat == null ? '—' : ils(b.sale_price_ex_vat)}</td><td class="n" data-l="Margin">${p.margin == null ? '—' : pct(p.margin)}</td>` : ''}<td data-l="Updated">${when(b.updated_at)}</td></tr>`;
   }).join('')}</tbody></table></div></div>`;
  };
  document.getElementById('bq').oninput = e => { f.q = e.target.value; draw(); };
  document.getElementById('bst').onchange = e => { f.st = e.target.value; draw(); };
  document.getElementById('bcat').onchange = e => { f.cat = e.target.value; draw(); };
  document.getElementById('btpl').onchange = e => { f.tpl = e.target.checked; draw(); };
  draw();
  X().signPhotos(all.map(b => (itemOf(b.item_id) || {}).photo_path)).then(got => { if (got && route() && !route().id) draw(); });
}

/* ---------- one BOM ---------- */
function drawOne(id) {
  const el = root(); if (!el) return;
  const b = (B.rows || []).find(x => x.id === id);
  if (!b) { el.innerHTML = head('BOM', '', '<a class="btn" href="#bom">Back to BOM</a>', [['dashboard', 'Dashboard'], ['bom', 'BOM']]) + `<div class="empty" style="margin-top:22px">${B.err ? 'Could not load: ' + h(B.err) : 'This BOM was not found. It may have been deleted.'}</div>`; return; }
  const it = itemOf(b.item_id), lines = b.bom_lines || [], c = total(lines), p = pricing(c, b.sale_price_ex_vat, b.vat_rate);
  const anyLive = lines.some(l => l.use_live_gold), goldOk = liveGram('14K') != null;
  const acts = [
   may('Edit') && '<button type="button" class="btn" data-bedit>Edit</button>',
   b.is_template && may('New BOM') && '<button type="button" class="btn" data-buse>Start a BOM from this template</button>',
   !b.is_template && may('Duplicate') && '<button type="button" class="btn" data-bdupv>Duplicate as new version</button>',
   may('Duplicate') && '<button type="button" class="btn" data-bdupd>Duplicate for another design</button>',
   !b.is_template && b.status !== 'Approved' && may('Edit') && '<button type="button" class="btn" data-bappr>Approve</button>',
   may('Delete') && '<button type="button" class="btn danger" data-bdel>Delete</button>'].filter(Boolean).join('');
  const rows = SECTIONS.map(s => {
   const ls = lines.filter(l => l.section === s); if (!ls.length) return '';
   return `<tr class="sec"><td colspan="7" data-l="">${h(s)}</td></tr>` + ls.map(l => {
     const live = l.use_live_gold && l.unit === 'g', lv = live ? liveGram(l.karat) : null;
     return `<tr><td data-l="Part no.">${h(l.part_no || '—')}</td><td data-l="Description"><span class="bom-d" dir="auto">${h(l.description)}</span>${l.note ? `<span class="bom-d muted" dir="auto">${h(l.note)}</span>` : ''}</td><td data-l="Type">${h(l.type)}</td><td class="n" data-l="Qty">${qty(l.qty, l.unit)}</td><td data-l="Unit">${h(l.unit)}</td><td class="n" data-l="Unit cost">${ils(unitCost(l))}${live ? `<span class="gl">${lv != null ? `today's gold price · ${h(l.karat)}` : 'last saved price (live gold price missing)'}</span>` : ''}</td><td class="n" data-l="Cost">${ils(lineCost(l))}</td></tr>`;
   }).join('') + `<tr class="sub"><td colspan="6" data-l="">${h(s)} subtotal</td><td class="n" data-l="">${ils(total(ls))}</td></tr>`;
  }).join('');
  el.innerHTML = head(h(designName(b)), b.is_template ? 'Template' : 'Bill of materials', '<a class="btn" href="#bom">Back to BOM</a>', [['dashboard', 'Dashboard'], ['bom', 'BOM']]) +
   `<div class="card" style="margin-top:22px"><div class="bom-head">${photo(it)}<dl>
     <div><dt>Design</dt><dd dir="auto">${h(designName(b))}</dd></div>
     <div><dt>SKU</dt><dd>${it ? `<a href="#inventory" data-bitem="${it.id}" style="color:#2F5D3A;font-weight:600">${h(it.sku)}</a>` : '—'}</dd></div>
     <div><dt>Version</dt><dd>${h(b.version)}</dd></div><div><dt>Status</dt><dd>${stPill(b)}</dd></div>
     <div><dt>Ring size</dt><dd>${h(b.ring_size || '—')}</dd></div><div><dt>Prepared by</dt><dd>${h(b.prepared_by || '—')}</dd></div>
     <div><dt>Last updated</dt><dd>${when(b.updated_at)}</dd></div>${b.name && it ? `<div><dt>BOM name</dt><dd dir="auto">${h(b.name)}</dd></div>` : ''}</dl></div>
     ${b.notes ? `<p class="muted bom-d" dir="auto" style="margin:14px 0 0">${h(b.notes)}</p>` : ''}${acts ? `<div class="bom-acts">${acts}</div>` : ''}</div>
   <div class="bom-grid"><div class="card" style="padding:0"><div class="scroll">${lines.length ? `<table class="stack bom-t bom-lines"><thead><tr><th>Part no.</th><th>Description</th><th>Type</th><th class="n">Qty</th><th>Unit</th><th class="n">Unit cost</th><th class="n">Cost</th></tr></thead><tbody>${rows}<tr class="tot"><td colspan="6" data-l="">Total production cost</td><td class="n" data-l="">${ils(c)}</td></tr></tbody></table>` : '<div class="empty" style="border:0">No lines yet. Use Edit to add parts, stones and labour.</div>'}</div>${anyLive && !goldOk ? '<p class="muted" style="padding:0 18px 14px">The live gold price is not available right now, so gold lines use their last saved price.</p>' : ''}</div>
   ${showPrice() ? `<div class="card bom-pr"><h2>Pricing &amp; margin</h2>${may('Edit') ? `<label class="inp"><span class="muted">Sale price excl. VAT ₪</span><input id="bprice" type="number" min="0" step="1" inputmode="decimal" value="${b.sale_price_ex_vat ?? ''}" aria-label="Sale price excluding VAT"></label>` : ''}<dl id="bprc">${prcHtml(p, b.vat_rate)}</dl></div>` : ''}</div>`;
  const pi = document.getElementById('bprice');
  if (pi) {
   pi.oninput = () => { const v = pi.value === '' ? null : n(pi.value); document.getElementById('bprc').innerHTML = prcHtml(pricing(c, v, b.vat_rate), b.vat_rate); };
   pi.onchange = async () => { const v = pi.value === '' ? null : Math.max(0, n(pi.value)); const {error} = await db.from('boms').update({sale_price_ex_vat: v}).eq('id', b.id); if (error) return toast('Could not save: ' + error.message); b.sale_price_ex_vat = v; toast('Sale price saved'); };
  }
  if (it && it.photo_path && !X().photo(it.photo_path)) X().signPhotos([it.photo_path]).then(got => { if (got && route() && route().id === id) drawOne(id); });
}
const prcHtml = (p, vat) => `<dt>Production cost</dt><dd>${ils(p.cost)}</dd><dt>Sale price excl. VAT</dt><dd>${p.price ? ils(p.price) : '—'}</dd><dt>VAT rate</dt><dd>${pct(n(vat)).replace('.0%', '%')}</dd><dt>VAT</dt><dd>${p.price ? ils(p.vat) : '—'}</dd><dt>Retail price incl. VAT</dt><dd>${p.price ? ils(p.retail) : '—'}</dd><hr><dt>Gross profit</dt><dd class="big">${p.price ? ils(p.gp) : '—'}</dd><dt>Gross margin</dt><dd class="big">${p.margin == null ? '—' : pct(p.margin)}</dd><dt>Markup (price ÷ cost)</dt><dd>${p.markup == null || !p.price ? '—' : p.markup.toFixed(2) + '×'}</dd>`;

/* ---------- dialogs ---------- */
function dialog(cls, html) {
  const d = document.createElement('dialog'); d.className = 'bomdlg ' + cls; d.innerHTML = html;
  document.body.appendChild(d); d.addEventListener('close', () => d.remove());
  d.querySelectorAll('[data-x]').forEach(x => x.onclick = () => d.close());
  d.showModal(); return d;
}
const confirmBox = (title, text, yes, danger) => new Promise(res => {
  const d = dialog('sm', `<form method="dialog"><div class="bd-h"><h2>${h(title)}</h2></div><div class="bd-b"><p style="margin:0">${text}</p></div><div class="bd-f"><button type="button" class="btn" data-no>Cancel</button><button type="button" class="btn ${danger ? 'danger' : 'pri'}" data-yes>${h(yes)}</button></div></form>`);
  let v = false; d.querySelector('[data-no]').onclick = () => d.close(); d.querySelector('[data-yes]').onclick = () => { v = true; d.close(); };
  d.addEventListener('close', () => res(v));
});
const itemLabel = i => `${i.sku} · ${(i.name || '').trim() || i.category || ''}`;
const pickerHtml = (sel) => `<label class="f w"><span>Design (search Inventory by SKU or name) *</span><input id="bdq" type="search" autocomplete="off" placeholder="Type a SKU or a name"></label><div class="pick" id="bdp" role="listbox" aria-label="Designs"></div><input type="hidden" id="bdsel" value="${sel || ''}">`;
function wirePicker(d, onPick) {
  const q = d.querySelector('#bdq'), box = d.querySelector('#bdp'), sel = d.querySelector('#bdsel');
  const draw = () => {
   const s = q.value.trim().toLowerCase(), cur = +sel.value || null;
   const list = items().filter(i => !s || [i.sku, i.name, i.category].join(' ').toLowerCase().includes(s)).slice(0, 40);
   box.innerHTML = list.length ? list.map(i => { const nb = (B.rows || []).filter(b => b.item_id === i.id).length; return `<button type="button" role="option" data-pick="${i.id}" class="${i.id === cur ? 'on' : ''}" aria-selected="${i.id === cur}"><b>${h(i.sku)}</b><span class="bom-d" dir="auto">${h((i.name || '').trim() || i.category || '')}</span>${nb ? `<span class="muted" style="margin-left:auto">${nb} BOM${nb === 1 ? '' : 's'}</span>` : ''}</button>`; }).join('') : '<p class="muted" style="padding:10px;margin:0">No design matches.</p>';
  };
  q.oninput = draw;
  box.onclick = e => { const b = e.target.closest('[data-pick]'); if (!b) return; sel.value = b.dataset.pick; const it = itemOf(+b.dataset.pick); q.value = it ? itemLabel(it) : ''; draw(); onPick && onPick(it); };
  const it0 = itemOf(+sel.value); if (it0) q.value = itemLabel(it0);
  draw();
}

/* New BOM: design, start from Blank or a template, version, ring size */
function newBom(tplId) {
  const tpls = (B.rows || []).filter(b => b.is_template);
  const d = dialog('sm', `<form><div class="bd-h"><h2>New BOM</h2><button type="button" class="bd-x" data-x aria-label="Close">×</button></div><div class="bd-b">
   ${pickerHtml('')}
   <div class="f w"><span>Start from</span><div class="rad"><label><input type="radio" name="bfrom" value=""${tplId ? '' : ' checked'}> Blank</label>${tpls.map(t => `<label><input type="radio" name="bfrom" value="${t.id}"${t.id === tplId ? ' checked' : ''}> ${h(t.name.replace(/\s*\(illustrative\)$/i, ''))}</label>`).join('')}</div></div>
   <div class="hdr" style="grid-template-columns:1fr 1fr"><label class="f"><span>Version *</span><input id="bver" required value="1.0"></label><label class="f"><span>Ring size</span><input id="bring" placeholder="52 EU (US 6)"></label></div>
   <p class="err" id="berr" style="margin:0"></p></div>
   <div class="bd-f"><button type="button" class="btn" data-x>Cancel</button><button class="btn pri">Create BOM</button></div></form>`);
  wirePicker(d, it => { if (it) d.querySelector('#bver').value = nextVersion(it.id, null); });
  d.querySelector('#bdq').focus();
  d.querySelector('form').onsubmit = async e => {
   e.preventDefault(); const err = d.querySelector('#berr'); err.textContent = '';
   const it = itemOf(+d.querySelector('#bdsel').value); if (!it) { err.textContent = 'Choose the design first.'; return d.querySelector('#bdq').focus(); }
   const ver = d.querySelector('#bver').value.trim() || '1.0';
   if ((B.rows || []).some(b => b.item_id === it.id && String(b.version) === ver)) { err.textContent = `${it.sku} already has a version ${ver}.`; return; }
   const tpl = tpls.find(t => t.id === +(d.querySelector('[name=bfrom]:checked') || {}).value);
   const id = await createBom({item_id: it.id, name: ((it.name || '').trim() || it.category || it.sku), version: ver, ring_size: d.querySelector('#bring').value.trim() || (tpl && tpl.ring_size) || null, vat_rate: tpl ? tpl.vat_rate : 18}, tpl ? tpl.bom_lines : [], err);
   if (id) { d.close(); toast('BOM created'); location.hash = '#bom/' + id; }
  };
}
async function createBom(rec, lines, errEl) {
  const {data, error} = await db.from('boms').insert({...rec, status: 'Draft', is_template: !!rec.is_template}).select('id').single();
  if (error) { if (errEl) errEl.textContent = error.message; else toast(error.message); return null; }
  if (lines && lines.length) {
   const {error: e2} = await db.from('bom_lines').insert(lines.map((l, k) => ({bom_id: data.id, section: l.section, part_no: l.part_no, description: l.description, type: l.type, qty: l.qty, unit: l.unit, unit_cost: unitCost(l), use_live_gold: !!l.use_live_gold, karat: l.karat, material_id: l.material_id, supplier_id: l.supplier_id, sort_order: k + 1, note: l.note})));
   if (e2) { await db.from('boms').delete().eq('id', data.id); if (errEl) errEl.textContent = e2.message; else toast(e2.message); return null; }
  }
  await loadRows(); return data.id;
}

/* Edit: header fields and the lines; totals update while typing; Save writes boms and bom_lines only */
const lineRow = (l, k) => { const live = l.use_live_gold && l.unit === 'g' && liveGram(l.karat) != null; return `<div class="ln" data-k="${k}">
  <label class="f c2"><span>Section</span><select data-c="section">${SECTIONS.map(s => `<option${s === l.section ? ' selected' : ''}>${h(s)}</option>`).join('')}</select></label>
  <label class="f c2"><span>Part no.</span><input data-c="part_no" value="${h(l.part_no || '')}"></label>
  <label class="f c5 desc"><span>Description *</span><input data-c="description" dir="auto" required value="${h(l.description || '')}"></label>
  <label class="f c3"><span>Type</span><select data-c="type">${TYPES.map(s => `<option${s === l.type ? ' selected' : ''}>${h(s)}</option>`).join('')}</select></label>
  <label class="f c2"><span>Qty</span><input data-c="qty" type="number" min="0" step="any" inputmode="decimal" value="${l.qty ?? 1}"></label>
  <label class="f c1"><span>Unit</span><select data-c="unit">${UNITS.map(s => `<option${s === l.unit ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
  <label class="f c2"><span>Unit cost ₪</span><input data-c="unit_cost" type="number" min="0" step="any" inputmode="decimal" value="${live ? Math.round(unitCost(l) * 100) / 100 : (l.unit_cost ?? 0)}"${live ? ' disabled title="Today\'s gold price"' : ''}></label>
  ${l.unit === 'g' ? `<div class="gold c3"><label><input type="checkbox" data-c="use_live_gold"${l.use_live_gold ? ' checked' : ''}> Use today's gold price</label><select data-c="karat" aria-label="Karat">${KARATS.map(s => `<option${s === (l.karat || '14K') ? ' selected' : ''}>${s}</option>`).join('')}</select></div>` : '<span class="gph c3"></span>'}
  <div class="cost c2" data-cost>${ils(lineCost(l))}</div>
  <div class="mv c2"><button type="button" data-up aria-label="Move up">↑</button><button type="button" data-dn aria-label="Move down">↓</button><button type="button" class="rm" data-rm aria-label="Remove line">×</button></div></div>`; };
function editBom(b) {
  const L = (b.bom_lines || []).map(l => ({...l}));
  const d = dialog('', `<form novalidate><div class="bd-h"><h2>Edit BOM · ${h(designName(b))}</h2><button type="button" class="bd-x" data-x aria-label="Close">×</button></div><div class="bd-b">
   <div class="hdr"><label class="f"><span>BOM name *</span><input id="bn" dir="auto" required value="${h(b.name)}"></label><label class="f"><span>Version *</span><input id="bv" required value="${h(b.version)}"></label><label class="f"><span>Ring size</span><input id="br" value="${h(b.ring_size || '')}"></label>${showPrice() ? `<label class="f"><span>Sale price excl. VAT ₪</span><input id="bp" type="number" min="0" step="any" inputmode="decimal" value="${b.sale_price_ex_vat ?? ''}"></label><label class="f"><span>VAT rate %</span><input id="bvat" type="number" min="0" max="100" step="any" value="${b.vat_rate ?? 18}"></label>` : ''}<label class="f w"><span>Notes</span><textarea id="bnt" dir="auto">${h(b.notes || '')}</textarea></label></div>
   <div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h3 style="margin:0;font-size:16px">Lines</h3><button type="button" class="btn sm" data-add>+ Add line</button></div>
   <div class="lns" id="blns"></div><p class="err" id="berr" style="margin:0"></p></div>
   <div class="bd-f"><span class="lt" id="btot"></span><button type="button" class="btn" data-x>Cancel</button><button class="btn pri" id="bsave">Save</button></div></form>`);
  const box = d.querySelector('#blns');
  const draw = () => { box.innerHTML = L.length ? L.map(lineRow).join('') : '<p class="muted" style="margin:0">No lines yet. Click "+ Add line".</p>'; tot(); };
  const tot = () => { d.querySelector('#btot').textContent = 'Total production cost ' + ils(total(L)); box.querySelectorAll('.ln').forEach(r => { r.querySelector('[data-cost]').textContent = ils(lineCost(L[+r.dataset.k])); }); };
  box.oninput = box.onchange = e => {
   const r = e.target.closest('.ln'), c = e.target.dataset.c; if (!r || !c) return;
   const l = L[+r.dataset.k]; l[c] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
   if (c === 'unit' || c === 'use_live_gold' || c === 'karat') {
    if (l.unit !== 'g') l.use_live_gold = false;
    if (l.use_live_gold && !l.karat) l.karat = '14K';
    if (e.type === 'change') { const v = liveGram(l.karat); if (l.use_live_gold && v != null) l.unit_cost = Math.round(v * 100) / 100; draw(); return; }
   }
   tot();
  };
  box.onclick = e => {
   const r = e.target.closest('.ln'); if (!r) return; const k = +r.dataset.k;
   if (e.target.closest('[data-rm]')) { L.splice(k, 1); draw(); }
   else if (e.target.closest('[data-up]') && k > 0) { [L[k - 1], L[k]] = [L[k], L[k - 1]]; draw(); }
   else if (e.target.closest('[data-dn]') && k < L.length - 1) { [L[k + 1], L[k]] = [L[k], L[k + 1]]; draw(); }
  };
  d.querySelector('[data-add]').onclick = () => { L.push({section: (L[L.length - 1] || {}).section || 'Body', part_no: '', description: '', type: 'Raw material', qty: 1, unit: 'pc', unit_cost: 0, use_live_gold: false, karat: null}); draw(); const ins = box.querySelectorAll('[data-c="description"]'); ins[ins.length - 1].focus(); };
  draw();
  d.querySelector('form').onsubmit = async e => {
   e.preventDefault(); const err = d.querySelector('#berr'); err.textContent = '';
   const name = d.querySelector('#bn').value.trim(), ver = d.querySelector('#bv').value.trim();
   if (!name || !ver) { err.textContent = 'Name and version are needed.'; return; }
   if (L.some(l => !String(l.description || '').trim())) { err.textContent = 'Every line needs a description.'; return; }
   if (b.item_id && (B.rows || []).some(x => x.id !== b.id && x.item_id === b.item_id && String(x.version) === ver)) { err.textContent = `This design already has a version ${ver}.`; return; }
   const rec = {name, version: ver, ring_size: d.querySelector('#br').value.trim() || null, notes: d.querySelector('#bnt').value.trim() || null};
   if (d.querySelector('#bp')) { const p = d.querySelector('#bp').value; rec.sale_price_ex_vat = p === '' ? null : Math.max(0, n(p)); rec.vat_rate = Math.max(0, n(d.querySelector('#bvat').value)); }
   const sv = d.querySelector('#bsave'); sv.disabled = true;
   const {error} = await db.from('boms').update(rec).eq('id', b.id);
   if (error) { sv.disabled = false; err.textContent = error.message; return; }
   const keep = L.filter(l => l.id).map(l => l.id), gone = (b.bom_lines || []).map(l => l.id).filter(id => !keep.includes(id));
   const row = (l, k) => ({section: l.section, part_no: String(l.part_no || '').trim() || null, description: String(l.description).trim(), type: l.type, qty: Math.max(0, n(l.qty)), unit: l.unit, unit_cost: Math.max(0, Math.round(unitCost(l) * 100) / 100), use_live_gold: !!l.use_live_gold && l.unit === 'g', karat: l.unit === 'g' && l.use_live_gold ? (l.karat || '14K') : (l.karat || null), sort_order: k + 1, note: l.note || null});
   const errs = [];
   if (gone.length) { const {error: e1} = await db.from('bom_lines').delete().in('id', gone); if (e1) errs.push(e1.message); }
   for (const [k, l] of L.entries()) {
    const {error: e2} = l.id ? await db.from('bom_lines').update(row(l, k)).eq('id', l.id) : await db.from('bom_lines').insert({...row(l, k), bom_id: b.id});
    if (e2) errs.push(e2.message);
   }
   sv.disabled = false;
   if (errs.length) { err.textContent = 'Some lines were not saved: ' + errs[0]; await loadRows(); return; }
   d.close(); toast('Saved'); await loadRows(); render();
  };
}

/* Duplicate for another design: choose a design, copy the lines */
function dupForDesign(b) {
  const d = dialog('sm', `<form><div class="bd-h"><h2>Duplicate for another design</h2><button type="button" class="bd-x" data-x aria-label="Close">×</button></div><div class="bd-b">
   <p class="muted" style="margin:0">Copies the ${(b.bom_lines || []).length} lines of "${h(designName(b))}" to a new Draft BOM.</p>${pickerHtml('')}
   <label class="f"><span>Version *</span><input id="bver" required value="1.0"></label><p class="err" id="berr" style="margin:0"></p></div>
   <div class="bd-f"><button type="button" class="btn" data-x>Cancel</button><button class="btn pri">Duplicate</button></div></form>`);
  wirePicker(d, it => { if (it) d.querySelector('#bver').value = nextVersion(it.id, null); });
  d.querySelector('#bdq').focus();
  d.querySelector('form').onsubmit = async e => {
   e.preventDefault(); const err = d.querySelector('#berr');
   const it = itemOf(+d.querySelector('#bdsel').value); if (!it) { err.textContent = 'Choose the design first.'; return; }
   const ver = d.querySelector('#bver').value.trim() || '1.0';
   if ((B.rows || []).some(x => x.item_id === it.id && String(x.version) === ver)) { err.textContent = `${it.sku} already has a version ${ver}.`; return; }
   const id = await createBom({item_id: it.id, name: (it.name || '').trim() || it.category || it.sku, version: ver, ring_size: b.ring_size, sale_price_ex_vat: b.is_template ? null : b.sale_price_ex_vat, vat_rate: b.vat_rate, notes: null}, b.bom_lines, err);
   if (id) { d.close(); toast('BOM duplicated'); location.hash = '#bom/' + id; }
  };
}

/* ---------- clicks ---------- */
document.addEventListener('click', async e => {
  if (!route()) return;
  const t = e.target;
  const row = t.closest('.bom-row'); if (row) { location.hash = '#bom/' + row.dataset.bid; return; }
  if (t.closest('[data-bnew]')) return newBom(null);
  const r = route(), b = r && r.id ? (B.rows || []).find(x => x.id === r.id) : null;
  if (!b) return;
  const itl = t.closest('[data-bitem]');
  if (itl) { e.preventDefault(); location.hash = '#inventory'; setTimeout(() => { const fake = document.createElement('button'); fake.dataset.edit = itl.dataset.bitem; fake.hidden = true; document.getElementById('view').appendChild(fake); fake.click(); fake.remove(); }, 60); return; }
  if (t.closest('[data-bedit]')) return editBom(b);
  if (t.closest('[data-buse]')) return newBom(b.id);
  if (t.closest('[data-bdupd]')) return dupForDesign(b);
  if (t.closest('[data-bdupv]')) {
   const ver = nextVersion(b.item_id, b.version);
   const id = await createBom({item_id: b.item_id, name: b.name, version: ver, ring_size: b.ring_size, sale_price_ex_vat: b.sale_price_ex_vat, vat_rate: b.vat_rate, notes: b.notes}, b.bom_lines);
   if (id) { toast('Version ' + ver + ' created as Draft'); location.hash = '#bom/' + id; }
   return;
  }
  if (t.closest('[data-bappr]')) {
   const other = (B.rows || []).find(x => x.id !== b.id && x.item_id === b.item_id && x.status === 'Approved');
   if (!await confirmBox('Approve this BOM?', `Version ${h(b.version)} becomes the approved BOM for ${h(designName(b))}.${other ? ` Version ${h(other.version)}, approved now, moves to Archived.` : ''}`, 'Approve')) return;
   if (other) { const {error} = await db.from('boms').update({status: 'Archived'}).eq('id', other.id); if (error) return toast(error.message); }
   const {error} = await db.from('boms').update({status: 'Approved'}).eq('id', b.id);
   if (error) return toast(error.message);
   toast('Approved'); await loadRows(); return render();
  }
  if (t.closest('[data-bdel]')) {
   if (!await confirmBox('Delete this BOM?', `${h(designName(b))}, version ${h(b.version)}. It disappears from the BOM list. The design in Inventory does not change.`, 'Delete', true)) return;
   const {error} = await db.from('boms').update({deleted_at: new Date().toISOString(), status: b.status === 'Approved' ? 'Archived' : b.status}).eq('id', b.id);
   if (error) return toast(error.message);
   toast('BOM deleted'); await loadRows(); location.hash = '#bom';
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest && e.target.closest('.bom-row')) e.target.click(); });

/* ---------- draw ---------- */
function render() { const r = route(); if (!r || !root()) return; r.id ? drawOne(r.id) : drawList(); }
window.addEventListener('al:bom', async () => {
  if (B.rows === null && !B.busy) { await loadRows(); }
  render();
});
window.addEventListener('hashchange', () => { const r = route(); if (r && r.id && B.rows && !B.rows.some(b => b.id === r.id)) loadRows().then(render); });

/* ---------- Edit product: one read-only BOM line ---------- */
const form = document.getElementById('dlgForm');
const bomAllowed = () => { const s = me().sees; return !s || (s.includes('Inventory') && s.includes('BOM')); };
let plBusy = 0;
async function productLine() {
  if (!form || !bomAllowed()) return;
  const h2 = form.querySelector('h2'), sku = form.querySelector('#f_sku');
  if (!h2 || !/^Edit product/i.test(h2.textContent) || !sku || form.querySelector('.bom-pl')) return;
  const it = items().find(i => i.sku === sku.value); if (!it) return;
  const my = ++plBusy;
  const {data, error} = await db.from('boms').select('id,version,status,bom_lines(qty,unit,unit_cost,use_live_gold,karat)').eq('item_id', it.id).is('deleted_at', null).order('updated_at', {ascending: false});
  if (my !== plBusy || error || !form.isConnected || form.querySelector('.bom-pl') || !form.querySelector('#f_sku')) return;
  const ap = (data || []).find(b => b.status === 'Approved'), any = (data || [])[0], b = ap || any;
  const el = document.createElement('div'); el.className = 'bom-pl';
  el.innerHTML = b ? `<b>BOM:</b> <span>v${h(b.version)} ${h(b.status)} · cost ${ils(total(b.bom_lines))}</span> <a href="#bom/${b.id}" data-bompl>Open BOM</a>${!ap && data.length > 1 ? `<span class="muted">${data.length} versions, none approved</span>` : ''}`
   : `<b>BOM:</b> <span class="muted">No BOM yet</span>${may('New BOM') ? ' <a href="#bom" data-bompl data-bnewfor="' + it.id + '">Start one</a>' : ''}`;
  const before = form.querySelector('#fErr') || form.querySelector('.dact');
  before ? before.before(el) : form.appendChild(el);
}
if (form) {
  new MutationObserver(() => { if (document.getElementById('dlg').open) productLine(); }).observe(form, {childList: true});
  form.addEventListener('click', e => {
   const a = e.target.closest('[data-bompl]'); if (!a) return;
   e.preventDefault(); const nf = a.dataset.bnewfor; document.getElementById('dlg').close(); location.hash = a.getAttribute('href');
   if (nf) setTimeout(() => { newBom(null); const d = document.querySelector('dialog.bomdlg[open]'); if (d) { d.querySelector('#bdsel').value = nf; const it = itemOf(+nf); d.querySelector('#bdq').value = it ? itemLabel(it) : ''; d.querySelector('#bdq').dispatchEvent(new Event('input')); d.querySelector('#bver').value = nextVersion(+nf, null); } }, 300);
  });
}
})();
