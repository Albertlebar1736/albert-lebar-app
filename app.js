{
'use strict';
const SB_URL = 'https://fwzholwhnxgzjnrtidhv.supabase.co';
const SB_KEY = 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-';
let recovering = /type=recovery/.test(location.hash);
/* "View as" preview (Albert, Dec 8): an Admin sees the app as one team member. Nothing can be saved, changed or deleted:
   every write to the database or to photo storage is stopped here, before any Supabase client is made. */
const VA_KEY = 'al_viewas';
const viewAs = () => { try { return (sessionStorage.getItem(VA_KEY) || '').toLowerCase(); } catch (e) { return ''; } };
if (viewAs()) {
  const f0 = window.fetch.bind(window);
  const READ_RPC = /\/rest\/v1\/rpc\/(is_staff|is_owner|can_write|staff_sign_ins|staff_directory)(\?|$)/;
  window.fetch = (input, init) => {
    const url = String((input && input.url) || input), m = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
    const write = m !== 'GET' && m !== 'HEAD' && ((/\/rest\/v1\//.test(url) && !READ_RPC.test(url)) || (/\/storage\/v1\/object\//.test(url) && !/\/storage\/v1\/object\/sign\//.test(url)));
    if (!write) return f0(input, init);
    const t = document.getElementById('toast'); if (t) { t.textContent = 'Preview mode: nothing is saved.'; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600); }
    return Promise.resolve(new Response(JSON.stringify({message: 'Preview mode: nothing is saved.', code: 'preview'}), {status: 403, headers: {'content-type': 'application/json'}}));
  };
}
const sb = supabase.createClient(SB_URL, SB_KEY);

const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const num = v => Number(v) || 0;
const ils = n => '₪' + Math.round(num(n)).toLocaleString('en-US');
const pad = n => String(n).padStart(2, '0');
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; };
const pd = s => { const [y,m,d] = String(s).split('-').map(Number); return new Date(y, m-1, d); };
const fmtDay = s => s ? pd(s).toLocaleDateString('en-GB', {day:'2-digit', month:'short', year:'numeric'}) : '';
const fmtShort = s => s ? pd(s).toLocaleDateString('en-GB', {day:'2-digit', month:'short'}) : '—';
const daysTo = s => Math.round((pd(s) - pd(todayStr())) / 864e5);
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600); };

/* ---------- inventory model cards: styles ---------- */
document.head.insertAdjacentHTML('beforeend', `<style>
.phead .pacts:has(.invbar){flex:1;justify-content:flex-end;min-width:0;margin-left:32px}
/* Dec 11 (Albert): filter order Category, Description, Size, Customer type, Search */
@media(max-width:600px){#view .phead .pacts .invbar:not(.cpvbar) .sq{grid-column:2/-1}}
.phead .pacts .invbar{width:100%;max-width:1180px;grid-template-columns:repeat(5,minmax(96px,1fr)) minmax(170px,2fr) auto;gap:12px;margin:0;align-items:end}
.phead .pacts .invbar .fl{gap:4px;margin:0}
.phead .pacts .invbar .fl span{font-size:11px;color:var(--ink)}
.phead .pacts .invbar .fl input,.phead .pacts .invbar .fl select{min-height:36px;font-size:13px;padding:0 10px}
.phead .pacts .invbar .sq,.phead .pacts .invbar .ib{grid-column:auto}
.phead .pacts .invbar .ib{margin-left:0}  /* Dec 11 (Albert): cart button right next to Search */
.phead .pacts .invbar .ib .btn{min-height:48px;width:auto;padding:0 20px}
@media (max-width:900px){.phead .pacts .invbar{grid-template-columns:1fr 1fr}.phead .pacts .invbar .sq,.phead .pacts .invbar .ib{grid-column:1/-1}.phead .pacts .invbar .ib{margin-left:0}.phead .pacts .invbar .ib .btn{width:100%}}
.cnt{color:var(--mute);font-size:14px;margin:16px 0 8px}
.cards{display:grid;grid-template-columns:repeat(auto-fill,260px);gap:16px}
/* Product card (Albert, Dec 9, "Inventory product card" new design) */
.mc{width:260px;background:#fff;border:1px solid #E3E6DA;border-radius:18px;overflow:hidden;display:flex;flex-direction:column;transition:box-shadow .15s}
.mc:hover{box-shadow:0 6px 18px rgba(0,0,0,.08)}
.mc .im{position:relative;height:200px;background:#fff;display:flex;align-items:center;justify-content:center;touch-action:pan-y;user-select:none}
.mc .im img{max-width:86%;max-height:84%;object-fit:contain;-webkit-user-drag:none}
.mc .im .no{color:var(--mute);font-size:13px;letter-spacing:.06em;text-transform:uppercase}
.mc .im .ar{position:absolute;top:50%;transform:translateY(-50%);width:28px;height:28px;border-radius:50%;border:1px solid #E3E6DA;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.08);display:grid;place-items:center;font-size:18px;line-height:1;color:var(--ink);cursor:pointer;padding:0 0 2px}
.mc .im .ar.l{left:8px}.mc .im .ar.r{right:8px}
.mc .im .ar:hover{border-color:#141414}
.mc .im .dots{position:absolute;bottom:8px;left:0;right:0;display:flex;justify-content:center;gap:5px;pointer-events:none}
.mc .im .dots i{width:6px;height:6px;border-radius:50%;background:#d9dccf}
.mc .im .dots i.on{background:#2F5D3A}
.mc .im .v3i{position:absolute;top:10px;left:10px;z-index:3;display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 10px 0 8px;border:0;border-radius:13px;background:rgba(20,20,20,.75);color:#fff;font:600 11px/1 Inter,system-ui,sans-serif;letter-spacing:.06em;cursor:pointer}
.mc .im .v3i:hover{background:#141414}.mc .im .v3i:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
dialog.v3d{border:0;padding:0;border-radius:18px;background:#fff;width:min(560px,92vw);box-shadow:0 24px 60px rgba(0,0,0,.3)}dialog.v3d::backdrop{background:rgba(15,20,18,.6)}
dialog.v3d .vh{display:flex;align-items:center;justify-content:space-between;padding:12px 14px 0 18px;font:600 14px Inter,system-ui,sans-serif;color:#141414}
dialog.v3d .vh button{width:40px;height:40px;border:1px solid #E3E6DA;border-radius:50%;background:#fff;font-size:18px;cursor:pointer}
dialog.v3d video{display:block;width:100%;height:auto;aspect-ratio:1;object-fit:contain;background:#fff;border-radius:0 0 18px 18px}
.mc .tx{padding:12px 16px 4px}
.mc .ln{display:flex;justify-content:space-between;gap:10px;font:400 15px/1.3 Inter,system-ui,sans-serif;color:#ABA89F}
.mc .ln span:first-child{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mc .ln span:last-child{flex:none;font-variant-numeric:tabular-nums;cursor:default}
.mc h3{font:600 28px/1.15 'Cormorant Garamond',Georgia,serif;margin:4px 0 10px;color:var(--ink)}
.mc h3.tn{font:600 22px/1.15 'Cormorant Garamond',Georgia,serif;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;overflow:hidden;overflow-wrap:anywhere}
.mc h3.tn .tc{color:#141414;font-size:28px}.mc h3.tn .ts{color:#ABA89F}.mc h3.tn .tm{color:#6B6B60}
.mc .sw{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 16px;padding:10px 0;border-top:1px solid #E3E6DA;font-size:14px;color:var(--ink);cursor:pointer}
.mc .sw input{position:absolute;opacity:0;width:1px;height:1px}
.mc .sw i{position:relative;flex:none;width:40px;height:22px;border-radius:11px;background:#d5d8cd;transition:background .15s}
.mc .sw i::after{content:'';position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.2);transition:transform .15s}
.mc .sw input:checked+i{background:#2F5D3A}
.mc .sw input:checked+i::after{transform:translateX(18px)}
.mc .sw input:focus-visible+i{outline:2px solid var(--gold);outline-offset:2px}
.mc .sw input:disabled+i{opacity:.5}body.ro .mc .sw{cursor:default}
.mc .mact{display:flex;gap:8px;align-items:center;padding:6px 16px 16px;margin-top:auto}
.mc .mact .sp{flex:1}
.mc .ib2{width:40px;height:40px;flex:none;border:1px solid #E3E6DA;border-radius:10px;background:#fff;display:grid;place-items:center;cursor:pointer;color:var(--ink);padding:0}
.mc .ib2:hover{border-color:#141414}
.mc .ib2:focus-visible,.mc .im .ar:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
.mc .ib2.cart{color:#2F5D3A}
.mc .ib2.cart.on{background:#e4f0e5;border-color:#b7d3bb}
.mc .ib2.bin{color:var(--red)}
@media(max-width:600px){.cards{grid-template-columns:minmax(0,1fr)}.mc{width:100%}}
body.ro [data-add],body.ro [data-bin],body.ro [data-img],body.ro [data-adj],body.ro [data-restore],body.ro [data-purge],body.ro #tf,body.ro [data-tdel]{display:none!important}
body.ro #dlgForm button[value="save"],body.ro #dlgForm #fDel{display:none!important}
body.no-rfid .rfid{display:none!important}
body.ro #stkAdd,body.ro #td_add,body.ro [data-tx],body.ro [data-tadd],body.ro .tb.rm,body.ro #tmAct,body.ro #tmSave{display:none!important}
body.ro [data-tk]{pointer-events:none;opacity:.55}
body:not(.adm) .onl-edit{display:none!important}
#pvBar{display:flex;align-items:center;gap:14px;flex-wrap:wrap;justify-content:space-between;padding:10px max(3vw,16px);background:#f0a63a;color:#241400;font-size:14px;line-height:1.4}
#pvBar b{font-weight:700}
#pvBar button{flex:none;min-height:40px;padding:0 18px;border:0;border-radius:8px;background:#141414;color:#fff;font-weight:600;cursor:pointer}
#pvBar button:hover{background:#333}
@media(max-width:600px){#pvBar{font-size:13px;padding:8px 14px;gap:8px}#pvBar button{min-height:36px;width:100%}}
.tsubs{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 14px}
.tsub{min-height:38px;padding:0 16px;border:1px solid var(--line);border-radius:999px;background:var(--card);font:500 14px Inter,system-ui,sans-serif;color:var(--ink);cursor:pointer}
.tsub span{color:var(--mute);font-size:12px;margin-left:4px}
.tsub.on{background:var(--ink);color:#fff;border-color:var(--ink)}.tsub.on span{color:#ddd}
.tsp{font-style:normal;font-size:12px;font-weight:600;color:var(--gold);background:var(--goldbg);border-radius:6px;padding:2px 8px;margin-right:6px}
.f img.pv{max-width:140px;max-height:140px;object-fit:contain;display:block;margin:6px 0;border:1px solid var(--line);border-radius:8px;background:#fff}
</style>`);

/* ---------- entities ---------- */
const CATS = ['Rings','Necklaces','Earrings','Bracelets','Bangles','Pendants','Chains','Other'];
const KARATS = ['24k','22k','18k','14k','9k','Platinum','Silver'];
const PURITY = {'24k':1,'22k':.916,'18k':.75,'14k':.585,'9k':.375};
const STATUSES = ['New request','Design approval','Awaiting stones','In production','Received','Ready for pickup','Delivered','Cancelled'];
const AUDIENCES = ['Hidden','Wholesale','Retail','Both'];
const CATALOGUES = ['Lebar','Van Cleef'];
const E = {
 items: {name:'product', order:'sku', fields:[
  {k:'sku',l:'SKU',req:1},{k:'name',l:'Name'},
  {k:'catalogue',l:'Catalogue',t:'select',o:CATALOGUES,req:1},{k:'category',l:'Category',t:'select',o:CATS},{k:'karat',l:'Metal',t:'select',o:KARATS},
  {k:'color',l:'Colour',t:'select',o:['Yellow','White','Rose','Two-tone']},{k:'weight_g',l:'Weight (g)',t:'num'},{k:'size',l:'Size'},
  {k:'stones',l:'Stones',w:1},{k:'dia_ct',l:'Diamond carats (ct)',t:'num'},{k:'dia_pcs',l:'Number of stones (pcs)',t:'int'},{k:'dia_inl',l:'P.p.inlay ($)',t:'num'},{k:'dia_quality',l:'Diamond quality'},{k:'dia_ppct',l:'P.p.ct ($)',t:'num'},{k:'cost',l:'Diamond cost ($)',t:'num'},{k:'price',l:'Price ($)',t:'num'},
  {k:'qty',l:'Quantity',t:'int'},{k:'location',l:'Location'},
  {k:'audience',l:'Customer type',t:'select',o:AUDIENCES,req:1},
  {k:'in_catalogue',l:'Show in catalogue',t:'bool'},{k:'photo_path',l:'Photo',t:'photo',w:1},{k:'notes',l:'Notes',t:'area'}]},
 materials: {name:'material', order:'name', fields:[
  {k:'name',l:'Material',req:1},{k:'kind',l:'Form / type'},{k:'unit',l:'Unit',t:'select',o:['g','ct','pcs','m']},
  {k:'on_hand',l:'On hand',t:'num'},{k:'reorder_at',l:'Reorder at',t:'num'},{k:'notes',l:'Notes',t:'area'}]},
 stock_moves: {name:'movement', order:'moved_on', desc:1, fields:[
  {k:'moved_on',l:'Date',t:'date',def:todayStr},{k:'direction',l:'In / out',t:'select',o:['In','Out'],req:1},
  {k:'item',l:'Item or material',req:1},{k:'qty',l:'Quantity',req:1},{k:'reason',l:'Reason',w:1}]},
 customers: {name:'contact', order:'name', fields:[
  {k:'bizcard',l:'Business card',t:'bizcard',w:1},{k:'name',l:'First name',req:1},{k:'last_name',l:'Last name'},{k:'phone',l:'Phone'},{k:'email',l:'Email',t:'email'},{k:'phone2',l:'Mobile'},{k:'title',l:'Title'},{k:'website',l:'Website'},{k:'street',l:'Street'},{k:'city',l:'City'},{k:'province',l:'Province'},{k:'zip',l:'Zip code'},{k:'country',l:'Country'},
  {k:'notes',l:'Notes',t:'area'},{k:'lists',l:'Categories',t:'lists'}]},   /* Dec 23 (Albert): Notes takes the place of Sizes (sizes stay saved, just not shown) */   /* Dec 23 (Albert): business card front + back (bizcard.js) */   /* Dec 14: one box = Customer type + Categories */
 /* Dec 13 (Albert): "+ Add a list" on Contacts; a contact can be in several lists */
 contact_lists: {name:'category', order:'name', fields:[{k:'name',l:'Category name',req:1}]},
 suppliers: {name:'supplier', order:'name', fields:[
  {k:'name',l:'Supplier',req:1},{k:'supplies',l:'Supplies'},{k:'contact',l:'Contact person'},{k:'phone',l:'Phone'},
  {k:'terms',l:'Terms'},{k:'balance',l:'We owe (₪)',t:'num'},{k:'notes',l:'Notes',t:'area'}]},
 orders: {name:'order', order:'due_on', fields:[
  {k:'customer_id',l:'Customer',t:'customer'},{k:'status',l:'Status',t:'select',o:STATUSES,req:1},
  {k:'description',l:'What is being made',req:1,w:1},{k:'due_on',l:'Due date',t:'date'},
  {k:'currency',l:'Currency',t:'select',o:['ILS','USD','GBP']},{k:'total',l:'Total',t:'num'},{k:'paid',l:'Paid so far',t:'num'},
  {k:'notes',l:'Notes',t:'area'}]},
 staff: {name:'team member', order:'name', key:'email', fields:[
  {k:'email',l:'Email (used to sign in)',t:'email',req:1,lock:1},{k:'name',l:'Name',req:1},
  {k:'role',l:'Role'},{k:'access',l:'Notes on access'}]},
 todos: {name:'task', order:'created_at', desc:1, fields:[{k:'text',l:'Task',req:1,w:1}]}
};
const S = {}; Object.keys(E).forEach(k => S[k] = []);
let TSUB = '';
const TSUB_FIX = ['Improve web', 'Question'];
const TPAGES = ['Dashboard','Inventory','Stock','Catalogue','Orders','Customers','Team','Changes','To Do List','Customer catalogue'];
let ME = {email:'', owner:false, admin:false, ro:false, sees:null};
/* Permissions (Albert, Dec 6): Admin = everything incl. Team; Edit = change data; View only = look only.
   "Can see" decides which tabs a team member gets. The owner and Admins see everything. */
const SEE_OF = {dashboard:'Dashboard', inventory:'Inventory', stock:'Inventory', deleted:'Inventory', supplier:'Inventory', customers:'Customers', orders:'Customers', catalogue:'Catalogue', team:'Team'};
{ const st = document.createElement('style'); st.textContent = 'body.h-newp [data-add="items"]{display:none!important}body.h-cat .mc .sw{display:none!important}body.h-cart .mc .ib2.cart,body.h-cart .ib [data-bag],body.h-cart #hcart{display:none!important}body.h-edit .mc [data-edit]{display:none!important}body.h-cam .mc .ib2.cam{display:none!important}body.h-bin .mc .ib2.bin{display:none!important}body.h-ssum .stk-band{display:none!important}body.h-sraw #stkOld>.card:nth-child(1){display:none!important}body.h-smov #stkOld>.card:nth-child(2){display:none!important}body.h-sscan #stkScan{display:none!important}body.h-sadd #stkAdd{display:none!important}body.h-sfind #stkFind{display:none!important}body.h-cfil .cpvbar>:not(.cpvcur){display:none!important}body.h-ccur .cpvbar .cpvcur{display:none!important}body.h-cpr .cpv .pr,body.h-cpr .cpv .pz{display:none!important}body.h-ccart .cpv .abtn,body.h-ccart .cpv .cib.ad,body.h-ccart .cpv [data-bag]{display:none!important}body.h-oreq #rqRoot{display:none!important}body.h-onew [data-add="orders"]{display:none!important}body.h-cuadd [data-add="customers"]{display:none!important}body.h-cuedit #view table [data-edit]{display:none!important}body.h-suadd [data-add="suppliers"]{display:none!important}body.h-tcl #cltab_checklist{display:none!important}body.h-tppl #view h3:has(+[data-who]),body.h-tppl [data-who]{display:none!important}body.h-tedl [data-cledit]{display:none!important}body.h-tnew [data-clnew]{display:none!important}'; document.head.appendChild(st); }
/* pages switched off inside another page's box (Team > Can see): Stock/Supplier/Recently deleted need Inventory, Orders needs Customers */
const SUB_OFF = {stock: '-Inventory/Stock page', supplier: '-Inventory/Supplier page', deleted: '-Inventory/Recently deleted', orders: '-Customers/Orders page'};
/* BOM (Albert, Dec 12): needs both "Inventory" and "BOM" ticked in Can see; owner and Admins always */
const allowed = k => k === 'bom' ? !ME.sees || (ME.sees.includes('Inventory') && ME.sees.includes('BOM')) : k === 'changes' ? ME.admin || (!!ME.sees && ME.sees.includes('Changes')) : k === 'todo' ? !ME.sees || !ME.sees.includes('-To Do List') :
  (!ME.sees || ((!SEE_OF[k] || ME.sees.includes(SEE_OF[k])) && !(SUB_OFF[k] && ME.sees.includes(SUB_OFF[k]))));
let R = {usd:null, gbp:null, gold:null};

/* ---------- photos (private bucket, signed links) ---------- */
const BUCKET = 'item-photos';
const PHOTO = {};
async function signPhotos(paths) {
  const need = [...new Set(paths.filter(p => p && !PHOTO[p]))];
  if (!need.length) return false;
  const {data, error} = await sb.storage.from(BUCKET).createSignedUrls(need, 60 * 60 * 6);
  if (error || !data) return false;
  data.forEach(d => { if (d.signedUrl) PHOTO[d.path] = d.signedUrl; });
  return true;
}

/* "View as" preview: keep only the data that person can read on the server (same areas as the database rules) */
let PV = null;
const PV_AREAS = {items: ['Inventory', 'Catalogue'], materials: ['Inventory'], stock_moves: ['Inventory'], suppliers: ['Inventory'], customers: ['Customers'], orders: ['Customers']};
const pvSees = a => !PV || PV.is_owner || PV.permission === 'Admin' || (Array.isArray(PV.can_see) && PV.can_see.includes(a));
const pvKeep = (t, rows) => {
  if (!PV || !Array.isArray(rows)) return rows;
  if (t === 'staff') return pvSees('Team') ? rows : rows.filter(r => r.email === PV.email);
  const need = PV_AREAS[t]; return !need || need.some(pvSees) ? rows : [];
};
async function load(t) {
  const c = E[t];
  const {data, error} = await sb.from(t).select('*').order(c.order, {ascending: !c.desc, nullsFirst: false});
  if (error) { toast('Could not load ' + t + ': ' + error.message); return; }
  if (t === 'items') { S.deletedItems = pvKeep(t, data.filter(i => i.deleted_at)); S[t] = pvKeep(t, data.filter(i => !i.deleted_at)); }
  else S[t] = pvKeep(t, data);
}
const loadAll = () => Promise.all(Object.keys(E).map(load));

/* ---------- generic form ---------- */
/* Dec 15 (Albert): contact types P / W / C / S — a contact can have several (marketing only, prices unchanged).
   Saved in customers.customer_type as one text, e.g. "Private,Supplier". Old values Private / Wholesale / Both still read the same. */
const CTY = ['Private', 'Wholesale', 'Customer', 'Supplier', 'Family', 'IDB', 'LDB'], CTK = {Private: 'p', Wholesale: 'w', Customer: 'c', Supplier: 's', Family: 'f', IDB: 'i', LDB: 'l'};
const ctList = v => v === 'Both' ? ['Private', 'Wholesale'] : String(v || '').split(',').map(x => x.trim()).filter(x => CTY.includes(x));
const ctPW = v => { const l = ctList(v), p = l.includes('Private'), w = l.includes('Wholesale'); return p && w ? 'Both' : w ? 'Wholesale' : p ? 'Private' : ''; };
window.CTYPES = {CTY, CTK, list: ctList, pw: ctPW, join: l => { const j = CTY.filter(x => l.includes(x)).join(','); return j === 'Private,Wholesale' ? 'Both' : j; }};   // only P + W is saved as 'Both', as before
/* Dec 15: each category gets its own soft colour (same name = same colour everywhere) */
const CATPAL = [['#2F5D3A','#EAF3EC'],['#9A5B13','#FBF1E3'],['#2D5B8C','#E8F0F9'],['#8A3B5A','#F8E9EF'],['#5B4A9A','#EFECF8'],['#2E7A74','#E5F4F2'],['#8C6A12','#FAF4DF'],['#A0442F','#FBEBE6']];
const catCol = n => { let h = 0; for (const ch of String(n).toLowerCase()) h = (h * 31 + ch.codePointAt(0)) >>> 0; return CATPAL[h % CATPAL.length]; };
const catChip = (n, on) => { const [c, b] = catCol(n); return `<label class="lchk" dir="auto" style="--cc:${c};--cb:${b}"><input type="checkbox" value="${esc(n)}"${on ? ' checked' : ''}><span>${esc(n)}</span></label>`; };
const catCount = box => { const w = box && box.closest('.ctcat'); if (!w) return; const n = box.querySelectorAll('input:checked').length, e = w.querySelector('.ccn'); if (e) { e.textContent = n + ' selected'; e.hidden = !n; }
  const ed = box.querySelector('[data-catedit]'), any = !!box.querySelector('.lchk'); if (ed) { ed.hidden = !any; if (!any && w.classList.contains('catman')) catMode(box, false); } };
document.addEventListener('change', e => { if (e.target.closest('.ctcat .lsel')) catCount(e.target.closest('.lsel')); });
function fieldHtml(f, v, row, isNew) {
  const id = 'f_' + f.k, req = f.req ? ' required' : '', w = (f.w || f.t === 'area') ? ' w' : '';
  if (f.t === 'bool') return `<label class="f chk${w}"><input type="checkbox" id="${id}"${v ? ' checked' : ''}><span>${f.l}</span></label>`;
  if (f.t === 'lists') {   /* Dec 15 (Albert): compact Customer type + Categories box — one row each, coloured categories, "N selected" */
    const L = (S.contact_lists || []).slice().sort((a, b) => String(a.name).localeCompare(String(b.name))), have = Array.isArray(v) ? v : [];
    const ct0 = row ? (row.customer_type ?? '') : '', ct = isNew && !ct0 ? 'Private' : ct0, onL = ctList(ct);
    const seg = (val, k, lbl) => { const on = onL.includes(val); return `<button type="button" class="ctsb${on ? ' on' : ''}" data-ctv="${val}" data-k="${k}" aria-pressed="${on}" title="${lbl}" aria-label="${lbl}"><img src="/badges/t-${k}${on ? '' : '-off'}.webp" alt=""></button>`; };   // round badge only — green = on, red = off; tap each one on / off
    const n = have.filter(h => L.some(l => l.name === h)).length;
    return `<div class="f w ctcat cmp">
     <div class="ccr"><span class="ccl">Customer type <em class="cch2">tick one or more</em></span><div class="ctseg" id="f_ctype" data-v="${esc(ct)}" data-orig="${esc(ct0)}" role="group" aria-label="Customer type">${seg('Private', 'p', 'P · Private')}${seg('Wholesale', 'w', 'W · Wholesale')}${seg('Customer', 'c', 'C · Customer')}${seg('Supplier', 's', 'S · Supplier')}${seg('Family', 'f', 'F · Family')}${seg('IDB', 'i', 'I.D.B')}${seg('LDB', 'l', 'L.D.B')}</div></div>
     <div class="ccr"><span class="ccl">Categories <em class="ccn"${n ? '' : ' hidden'}>${n} selected</em></span><div class="lsel" id="${id}">${L.map(l => catChip(l.name, have.includes(l.name))).join('')}<span class="ccbrk" aria-hidden="true"></span><button type="button" class="ladd ccbtn" data-ladd><b aria-hidden="true">+</b>New<span class="ccw"> category</span></button><button type="button" class="ladd ccbtn cced" data-catedit aria-pressed="false"${L.length ? '' : ' hidden'}><b aria-hidden="true">✎</b>Edit<span class="ccw"> categories</span></button></div></div></div>`;
  }
  if (f.t === 'bizcard') return window.BIZ ? window.BIZ.html(row) : '';   /* Dec 23: business card box, files in storage only */
  if (f.t === 'photo') return `<label class="f${w}"><span>${f.l}</span>${v && PHOTO[v] ? `<img class="pv" src="${esc(PHOTO[v])}" alt="">` : ''}<input id="${id}" type="file" accept="image/*"><small class="muted">${v ? 'Choose a file to replace the current photo.' : 'JPG or PNG.'}</small></label>`;
  let input;
  if (f.t === 'select') input = `<select id="${id}"${req}>${f.req ? '' : '<option value=""></option>'}${f.o.map(o => `<option value="${esc(o)}"${o === v ? ' selected' : ''}>${esc(/^\d+k$/.test(o) ? o.toUpperCase() : o)}</option>`).join('')}</select>`;   // Dec 13: 18K in the lists, value stays 18k
  else if (f.t === 'customer') input = `<select id="${id}"><option value="">(none)</option>${S.customers.map(c => `<option value="${c.id}"${c.id === v ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select>`;
  else if (f.t === 'area') input = `<textarea id="${id}">${esc(v)}</textarea>`;
  else {
    const type = {num:'number', int:'number', date:'date', email:'email'}[f.t] || 'text';
    const step = f.t === 'num' ? ' step="any"' : f.t === 'int' ? ' step="1"' : '';
    input = `<input id="${id}" type="${type}"${step}${req} value="${esc(v)}"${f.lock && v ? ' readonly' : ''}>`;
  }
  return `<label class="f${w}"><span>${f.l}${f.req ? ' *' : ''}</span>${input}</label>`;
}
/* Dec 13 (Albert): Scrap log, add scrap in / out (date, In/Out, karat, grams, note); the Dashboard box shows the balance */
const scrapLog = async () => {
 let d = document.getElementById('scrapDlg');
 if (!d) { d = document.createElement('dialog'); d.id = 'scrapDlg'; document.body.appendChild(d); }
 const {data: rows, error} = await sb.from('scrap_moves').select('*').order('moved_on', {ascending: false}).order('id', {ascending: false}).limit(200);
 const L = rows || [], bal = k => L.filter(r => r.karat === k).reduce((a, r) => a + (r.direction === 'out' ? -1 : 1) * num(r.grams), 0);
 const g = v => v.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' gr';
 const today = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
 d.innerHTML = `<div class="scf"><div class="sch"><h2>Scrap log</h2><button type="button" class="dx" data-scx aria-label="Close">&times;</button></div>
  <div class="scb">${[['silver', 'Silver'], ['9k', '9K'], ['14k', '14K'], ['18k', '18K'], ['pure', 'Pure'], ['pt', 'PT']].map(([k, l]) => `<span>${l} <b>${g(bal(k))}</b></span>`).join('')}<span>Cost in <b>${ils(L.filter(r => r.direction !== 'out').reduce((a, r) => a + num(r.cost), 0))}</b></span><span>Cost out <b>${ils(L.filter(r => r.direction === 'out').reduce((a, r) => a + num(r.cost), 0))}</b></span></div>
  <form class="sca"><label><span>Date</span><input id="scD" type="date" value="${today}" required></label>
   <label><span>In / Out</span><select id="scDir"><option value="in">In</option><option value="out">Out</option></select></label>
   <label><span>Karat</span><select id="scK"><option value="silver">Silver</option><option value="9k">9K</option><option value="14k">14K</option><option value="18k" selected>18K</option><option value="pure">Pure</option><option value="pt">PT</option></select></label>
   <label><span>Grams</span><input id="scGr" type="number" step="0.01" min="0.01" inputmode="decimal" required placeholder="0.00"></label>
   <label><span>Cost (₪)</span><input id="scCost" type="number" step="0.01" min="0" inputmode="decimal" placeholder="0"></label>
   <label class="wide"><span>Note</span><input id="scNote" type="text" placeholder="e.g. from customer, to refinery"></label>
   <button type="submit" class="btn" style="background:var(--green);color:#fff;border-color:var(--green)">Add</button></form>
  <p class="err" id="scErr">${error ? 'Could not load: ' + esc(error.message) : ''}</p>
  <div class="scl">${L.length ? `<table><thead><tr><th>Date</th><th>In/Out</th><th>Karat</th><th class="n">Grams</th><th class="n">Cost</th><th>Note</th><th></th></tr></thead><tbody>${L.map(r => `<tr><td>${esc(fmtDay(r.moved_on))}</td><td><span class="pill ${r.direction === 'out' ? 'po' : 'pi'}">${r.direction === 'out' ? 'Out' : 'In'}</span></td><td>${esc(({pure: 'Pure', silver: 'Silver', pt: 'PT'})[r.karat] || String(r.karat).toUpperCase())}</td><td class="n">${g(num(r.grams))}</td><td class="n">${r.cost == null ? '—' : ils(num(r.cost))}</td><td>${esc(r.note || '')}</td><td><button type="button" class="ldel" data-scdel="${r.id}" aria-label="Delete" title="Delete">&times;</button></td></tr>`).join('')}</tbody></table>` : '<p class="muted">No scrap yet. Add the first one above.</p>'}</div></div>`;
 d.querySelector('[data-scx]').onclick = () => d.close();
 d.querySelector('.sca').onsubmit = async ev => {
  ev.preventDefault();
  const rec = {moved_on: d.querySelector('#scD').value, direction: d.querySelector('#scDir').value, karat: d.querySelector('#scK').value, grams: num(d.querySelector('#scGr').value), cost: d.querySelector('#scCost').value === '' ? null : num(d.querySelector('#scCost').value), note: d.querySelector('#scNote').value.trim() || null, created_by: ME.email || null};
  if (!(rec.grams > 0)) { d.querySelector('#scErr').textContent = 'Type the grams.'; return; }
  const {error: e2} = await sb.from('scrap_moves').insert(rec);
  if (e2) { d.querySelector('#scErr').textContent = 'Could not save: ' + e2.message; return; }
  await scrapLog(); after.dashboard && after.dashboard();
 };
 d.querySelectorAll('[data-scdel]').forEach(b => b.onclick = async () => {
  if (!confirm('Delete this scrap line?')) return;
  const {error: e3} = await sb.from('scrap_moves').delete().eq('id', b.dataset.scdel);
  if (e3) { d.querySelector('#scErr').textContent = 'Could not delete: ' + e3.message; return; }
  await scrapLog(); after.dashboard && after.dashboard();
 });
 if (!d.open) d.showModal();
 d.querySelector('#scGr').focus();
};
document.addEventListener('click', e => { if (e.target.closest('[data-scrap]')) scrapLog(); });
/* Dec 16 (Albert): ✎ on the Dashboard boxes opens their own page (18K / 14K / Silver → Stock filtered to that metal, Open orders → Orders) */
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-kgo]'); if (!b) return; e.preventDefault(); e.stopPropagation();
 if (b.dataset.kgold) { try { sessionStorage.setItem('al_stk_gold', b.dataset.kgold); } catch (x) {} }
 if (b.dataset.kowed && window.OB && window.OB.owed) window.OB.owed();   // Dec 16 (Albert): Credit ✎ opens Orders with only orders that still owe money
 location.hash = '#' + b.dataset.kgo; }, true);
/* Dec 14: Customer type segmented control in Edit contact (one only) */
document.addEventListener('click', e => { const b = e.target.closest('.ctseg [data-ctv]'); if (!b) return; const g = b.closest('.ctseg');
  const on = !b.classList.contains('on'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); const im = b.querySelector('img'); if (im && b.dataset.k) im.src = '/badges/t-' + b.dataset.k + (on ? '' : '-off') + '.webp';
  g.dataset.v = window.CTYPES.join([...g.querySelectorAll('.ctsb.on')].map(x => x.dataset.ctv)); });
/* Dec 15 (Albert): rename or delete a category (e.g. "Family") from the Edit contact box.
   Rename updates the shared list and every contact that has it; delete removes it from the list and from every contact. */
const catMode = (box, on) => {
  const w = box.closest('.ctcat'), b = w.querySelector('[data-catedit]');
  w.classList.toggle('catman', on); b.setAttribute('aria-pressed', on); b.innerHTML = on ? '<b aria-hidden="true">✓</b>Done<span class="ccw"> editing</span>' : '<b aria-hidden="true">✎</b>Edit<span class="ccw"> categories</span>';
  box.querySelectorAll('.lchk').forEach(ch => {
    ch.querySelectorAll('.cmb').forEach(x => x.remove());
    if (on) { const nm = ch.querySelector('input').value; ch.insertAdjacentHTML('beforeend', `<button type="button" class="cmb" data-catren="${esc(nm)}" title="Rename ${esc(nm)}" aria-label="Rename ${esc(nm)}">✎</button><button type="button" class="cmb del" data-catdel="${esc(nm)}" title="Delete ${esc(nm)}" aria-label="Delete ${esc(nm)}">×</button>`); }
  });
};
const fixContacts = async (fn) => {   // change the lists of every contact that has the category
  const hit = (S.customers || []).filter(c => Array.isArray(c.lists) && c.lists.some(fn.match));
  for (const c of hit) { const {error} = await sb.from('customers').update({lists: fn.map(c.lists)}).eq('id', c.id); if (error) return error; }
  return null;
};
document.addEventListener('click', e => { const b = e.target.closest('[data-catedit]'); if (!b) return; e.preventDefault(); const box = b.closest('.ctcat').querySelector('.lsel'); catMode(box, b.getAttribute('aria-pressed') !== 'true'); });
document.addEventListener('click', e => {   // in edit mode a tap on the chip itself does not tick it
  const ch = e.target.closest('.ctcat.catman .lchk'); if (ch && !e.target.closest('.cmb')) e.preventDefault();
}, true);
document.addEventListener('click', async e => {
  const rb = e.target.closest('[data-catren]'); if (!rb) return; e.preventDefault(); e.stopPropagation();
  const ch = rb.closest('.lchk'), old = rb.dataset.catren;
  if (ch.querySelector('.cren')) return;
  ch.insertAdjacentHTML('afterend', `<span class="lnew cren" data-old="${esc(old)}"><input type="text" value="${esc(old)}" aria-label="New name for ${esc(old)}" dir="auto"><button type="button" class="btn sm" data-rensave>Save</button><button type="button" class="btn sm" data-rencancel>Cancel</button></span>`);
  ch.hidden = true; const i = ch.nextElementSibling.querySelector('input'); i.focus(); i.select();
});
document.addEventListener('keydown', e => { const r = e.target.closest('.cren'); if (!r) return; if (e.key === 'Enter') { e.preventDefault(); r.querySelector('[data-rensave]').click(); } if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); r.querySelector('[data-rencancel]').click(); } });
document.addEventListener('click', async e => {
  const cx = e.target.closest('[data-rencancel]'), sv = e.target.closest('[data-rensave]'); if (!cx && !sv) return; e.preventDefault();
  const r = (cx || sv).closest('.cren'), ch = r.previousElementSibling, old = r.dataset.old, box = r.closest('.lsel');
  if (cx) { r.remove(); ch.hidden = false; return; }
  const nm = r.querySelector('input').value.trim();
  if (!nm || nm === old) { r.remove(); ch.hidden = false; return; }
  if ((S.contact_lists || []).some(l => l.name !== old && l.name.toLowerCase() === nm.toLowerCase())) { toast('There is already a category called “' + nm + '”'); r.querySelector('input').focus(); return; }
  sv.disabled = true;
  const row = (S.contact_lists || []).find(l => l.name === old);
  const {error} = await sb.from('contact_lists').update({name: nm}).eq('id', row.id);
  if (error) { sv.disabled = false; toast('Could not rename: ' + error.message); return; }
  const e2 = await fixContacts({match: x => x === old, map: l => l.map(x => x === old ? nm : x)});
  await Promise.all([load('contact_lists'), load('customers')]);
  const inp = ch.querySelector('input'), was = inp.checked;
  const tmp = document.createElement('div'); tmp.innerHTML = catChip(nm, was); ch.replaceWith(tmp.firstElementChild); r.remove();
  catMode(box, true); catCount(box);
  toast(e2 ? 'Renamed, but some contacts could not be updated: ' + e2.message : 'Renamed “' + old + '” to “' + nm + '”');
});
document.addEventListener('click', async e => {
  const db = e.target.closest('[data-catdel]'); if (!db) return; e.preventDefault(); e.stopPropagation();
  const nm = db.dataset.catdel, box = db.closest('.lsel'), n = (S.customers || []).filter(c => Array.isArray(c.lists) && c.lists.includes(nm)).length;
  if (!confirm(`Delete the category “${nm}”?\n\nIt will be taken off ${n === 1 ? '1 contact' : n + ' contacts'}. The contacts themselves are not deleted.\nThis cannot be undone.`)) return;
  const row = (S.contact_lists || []).find(l => l.name === nm);
  const e2 = await fixContacts({match: x => x === nm, map: l => l.filter(x => x !== nm)});
  if (e2) { toast('Could not take it off the contacts: ' + e2.message); return; }
  const {error} = await sb.from('contact_lists').delete().eq('id', row.id);
  if (error) { toast('Could not delete: ' + error.message); return; }
  await Promise.all([load('contact_lists'), load('customers')]);
  db.closest('.lchk').remove(); catCount(box);
  toast('Deleted the category “' + nm + '”');
});
/* Dec 13 (Albert): "+ Add a list" inside New / Edit contact: type a name, it is saved and ticked */
document.addEventListener('click', async e => {
 const b = e.target.closest('[data-ladd]'); if (!b) return;
 const box = b.closest('.lsel');
 if (!box.querySelector('.lnew')) { b.insertAdjacentHTML('beforebegin', '<span class="lnew"><input type="text" placeholder="Category name" aria-label="New category name" dir="auto"><button type="button" class="btn sm" data-lsave>Save</button></span>'); b.hidden = true; box.querySelector('.lnew input').focus(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest('.lnew')) { e.preventDefault(); e.target.closest('.lnew').querySelector('[data-lsave]').click(); } });
document.addEventListener('click', async e => {
 const sv = e.target.closest('[data-lsave]'); if (!sv) return;
 const nw = sv.closest('.lnew'), box = nw.closest('.lsel'), name = nw.querySelector('input').value.trim();
 if (!name) { nw.querySelector('input').focus(); return; }
 if (!(S.contact_lists || []).some(l => l.name.toLowerCase() === name.toLowerCase())) {
  sv.disabled = true;
  const {error} = await sb.from('contact_lists').insert({name});
  if (error) { sv.disabled = false; toast('Could not add the category: ' + error.message); return; }
  await load('contact_lists');
 }
 const nm = ((S.contact_lists || []).find(l => l.name.toLowerCase() === name.toLowerCase()) || {name}).name;
 let ex = [...box.querySelectorAll('input[type=checkbox]')].find(i => i.value === nm);
 if (!ex) { nw.insertAdjacentHTML('beforebegin', catChip(nm, true)); } else ex.checked = true;
 catCount(box);
 nw.remove(); box.querySelector('[data-ladd]').hidden = false;
});
function openForm(t, row, preset) {
  const c = E[t], key = c.key || 'id', isNew = !row;
  row = row || Object.assign({}, preset);
  if (t === 'items' && !String(row.dia_quality || '').trim()) row = Object.assign({}, row, {dia_quality: 'F-G VS/VVS'});   /* Dec 24 (Albert): default diamond quality */
  if (t === 'items') setTimeout(() => {   /* Dec 24 (Albert): Cost ($) = Diamond carats × P.p.ct + Number of stones × P.p.inlay, worked out while it was not typed by hand */
    const ct = $('#f_dia_ct'), pc = $('#f_dia_pcs'), il = $('#f_dia_inl'), pp = $('#f_dia_ppct'), co = $('#f_cost'); if (!ct || !pp || !co) return;
    { const ls = [ct, pc, il, $('#f_dia_quality')].map(e => e && e.closest('label')); if (ls.every(Boolean)) { const row = document.createElement('div'); row.className = 'f w diarow'; ls[0].before(row); ls.forEach(l => row.appendChild(l)); } }   /* one line: carats | stones | P.p.inlay | quality */
    const n = e => { const v = e ? parseFloat(String(e.value).replace(',', '.')) : NaN; return isFinite(v) ? v : 0; };
    const calc = () => { const v = n(ct) * n(pp) + n(pc) * n(il); return v > 0 ? Math.round(v * 100) / 100 : null; };
    let auto = !(parseFloat(co.value) > 0) || parseFloat(co.value) === calc();
    const upd = () => { if (!auto) return; const v = calc(); if (v !== null) co.value = v; };
    [ct, pc, il, pp].forEach(e => e && e.addEventListener('input', upd)); co.addEventListener('input', () => { auto = co.value === '' || parseFloat(co.value) === calc(); });
    co.title = 'Carats × P.p.ct + Stones × P.p.inlay (you can type over it)'; }, 0);
  if (t === 'customers') { const p = String(row.name || '').trim().split(/\s+/); row = Object.assign({}, row, {name: p.shift() || '', last_name: p.join(' ')}); }   /* Dec 23 (Albert): First name + Last name; saved together as the contact's name */
  const f = $('#dlgForm');
  f.innerHTML = `<h2>${isNew ? 'New ' + c.name : 'Edit ' + c.name}</h2>` +
    c.fields.map(x => fieldHtml(x, row[x.k] ?? (isNew && x.def ? x.def() : (x.t === 'select' && x.req ? x.o[0] : '')), row, isNew)).join('') +
    `<p class="err w" id="fErr" style="grid-column:1/-1;margin:0"></p><div class="dact">${isNew ? '' : '<button type="button" class="btn danger" id="fDel">Delete</button>'}<button type="button" class="btn" id="fCancel">Cancel</button><button class="btn pri" value="save">Save</button></div>`;
  if (t === 'customers') { const p2 = $('#f_phone2'), l2 = p2 && p2.closest('label'), ph = $('#f_phone'), pl = ph && ph.closest('label'); if (l2 && pl) {   /* Dec 23 (Albert): the second number sits right under Phone, with no title of its own */
    p2.type = 'tel'; p2.setAttribute('aria-label', 'Mobile'); p2.placeholder = 'Mobile'; pl.appendChild(p2); l2.remove();
    const sh = () => { pl.classList.remove('nph2'); const b = $('#fPh2'); if (b) b.remove(); };
    if (!p2.value) { pl.classList.add('nph2'); pl.insertAdjacentHTML('beforeend', '<button type="button" class="fph2b" id="fPh2">+ Add mobile</button>'); $('#fPh2').onclick = () => { sh(); p2.focus(); }; }
    p2.addEventListener('input', sh); } }
  if (t === 'customers') setTimeout(() => [['#f_phone', 'P', 'Phone'], ['#f_phone2', 'M', 'Mobile']].forEach(([q, l, n]) => { const e = $(q); if (!e || e.parentElement.querySelector('.phtag')) return;   /* Dec 23 (Albert): P = Phone, M = Mobile, next to each number; M opens WhatsApp */
    if (l === 'P') return e.insertAdjacentHTML('afterend', `<b class="phtag" title="${n}">P</b>`);
    e.insertAdjacentHTML('afterend', '<a class="phtag phwa" href="#" title="Open WhatsApp with this mobile" aria-label="WhatsApp">M</a>');
    e.parentElement.querySelector('.phwa').onclick = ev => { ev.preventDefault(); ev.stopPropagation(); let d = String(e.value || '').replace(/\D/g, ''); if (!d) { e.focus(); return; }
      if (d.startsWith('00')) d = d.slice(2); else if (d.startsWith('0')) d = '972' + d.slice(1);
      window.open('https://wa.me/' + d, '_blank', 'noopener'); }; }), 0);
  const dlg = $('#dlg'); dlg.showModal();
  $('#fCancel').onclick = () => dlg.close();
  if (!isNew) $('#fDel').onclick = async () => {
    if ($('#fDel').dataset.sure !== '1') { $('#fDel').dataset.sure = '1'; $('#fDel').textContent = 'Click again to delete'; return; }
    const {error} = t === 'items' ? await sb.from(t).update({deleted_at: new Date().toISOString()}).eq(key, row[key]) : await sb.from(t).delete().eq(key, row[key]);
    if (error) { $('#fErr').textContent = error.message; return; }
    if (t === 'customers' && window.BIZ) window.BIZ.purge(row[key]).catch(() => {});
    dlg.close(); toast(t === 'items' ? 'Moved to Recently Deleted' : 'Deleted'); await load(t); show();
  };
  f.onsubmit = async e => {
    e.preventDefault();
    const rec = {};
    for (const x of c.fields) {
      if (x.t === 'bizcard') continue;   // saved after the contact (bizcard.js)
      const el = $('#f_' + x.k);
      if (x.t === 'photo') {
        const file = el.files && el.files[0];
        if (!file) { rec[x.k] = 'keep' in el.dataset ? (el.dataset.keep || null) : (row[x.k] ?? null); continue; }   /* Dec 16 (Albert): main photo ✕ (photos.js) sets data-keep */
        const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
        const path = `${String(rec.sku || 'item').replace(/[^\w-]/g, '_')}/${Date.now()}.${ext}`;
        $('#fErr').textContent = 'Uploading photo…';
        const {error: upErr} = await sb.storage.from(BUCKET).upload(path, file, {contentType: file.type || undefined, upsert: false});
        if (upErr) { $('#fErr').textContent = 'Photo upload failed: ' + upErr.message; return; }
        $('#fErr').textContent = '';
        rec[x.k] = path;
        continue;
      }
      if (x.t === 'lists') {
        rec[x.k] = el ? [...el.querySelectorAll('input:checked')].map(i => i.value) : ((row && row[x.k]) || []);
        const cs = $('#f_ctype'); if (cs && t === 'customers' && cs.dataset.v !== cs.dataset.orig) rec.customer_type = cs.dataset.v || null;   // saved only when changed (empty / Both stay as they are)
        continue;
      }
      let v = x.t === 'bool' ? el.checked : el.value.trim();
      if (x.t !== 'bool' && v === '') v = null;
      if (v !== null && (x.t === 'num' || x.t === 'int' || x.t === 'customer')) v = Number(v);
      if (v !== null && x.t === 'email') v = v.toLowerCase();
      rec[x.k] = v;
    }
    if (t === 'customers' && 'last_name' in rec) { rec.name = [rec.name, rec.last_name].filter(Boolean).join(' '); delete rec.last_name; }
    ['qty','total','paid','balance','cost','price','weight_g','on_hand'].forEach(k => { if (k in rec && rec[k] === null) rec[k] = 0; });
    const biz = t === 'customers' && window.BIZ;
    const q = isNew ? (biz ? sb.from(t).insert(rec).select(key) : sb.from(t).insert(rec)) : sb.from(t).update(rec).eq(key, row[key]);
    const {data: got, error} = await q;
    if (error) { $('#fErr').textContent = error.message; return; }
    if (biz) { const cid = isNew ? (got && got[0] && got[0][key]) : row[key];
      if (cid) { $('#fErr').textContent = 'Saving business card…'; const be = await window.BIZ.save(cid); $('#fErr').textContent = ''; if (be) { $('#fErr').textContent = be; await load(t); return; } } }
    dlg.close(); toast('Saved'); await load(t); show();
  };
}

/* ---------- helpers ---------- */
const metalVal = i => num(i.weight_g) * (PURITY[i.karat] || 0) * (R.gold || 0) * (R.usd || 0);
const custName = id => (S.customers.find(c => c.id === id) || {}).name || '—';
const cur = (n, c) => c === 'USD' ? '$' + Math.round(num(n)).toLocaleString('en-US') : c === 'GBP' ? '£' + Math.round(num(n)).toLocaleString('en-US') : ils(n);
const toIls = (n, c) => c === 'USD' ? num(n) * (R.usd || 0) : c === 'GBP' ? num(n) * (R.gbp || 0) : num(n);
const stPill = s => { const c = s === 'New request' ? 'gold' : s === 'Delivered' ? 'green' : s === 'Ready for pickup' || s === 'Received' ? 'gold' : s === 'Awaiting stones' || s === 'Cancelled' ? 'red' : ''; return `<span class="pill ${c}">${esc(s)}</span>`; };
const isOpen = o => o.status !== 'Delivered' && o.status !== 'Done' && o.status !== 'Cancelled';
const SINGULAR = {Rings:'Ring',Necklaces:'Necklace',Earrings:'Earring',Bracelets:'Bracelet',Bangles:'Bangle',Pendants:'Pendant',Chains:'Chain'};
const describe = i => SINGULAR[i.category] || i.category || i.name || '';
const TRASH = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3"/></svg>';
const CAMERA = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/></svg>';
const qtyLine = i => { const q = num(i.qty); return `<div class="st">Quantity: ${q ? q : '<span class="red">0</span>'}</div>`; };
const PEN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>';
const BAGPLUS = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8z"/><path d="M9 10V7a3 3 0 0 1 6 0v3M12 12.5v5M9.5 15h5"/></svg>';
/* Dec 9: photo slider (main photo first, then More photos), code · brand and stock, Show in catalogue switch, 4 icon buttons */
const photosOf = i => [i.photo_path, ...(Array.isArray(i.photos) ? i.photos : [])].filter((p, k, a) => p && a.indexOf(p) === k);
const modelCard = i => { const ph = photosOf(i), many = ph.length > 1, sku = esc(i.sku); return `<div class="mc" title="${esc(i.name)}">
  <div class="im" data-ph="${esc(JSON.stringify(ph))}" data-n="0">${ph[0] && PHOTO[ph[0]] ? `<img src="${esc(PHOTO[ph[0]])}" alt="${esc(i.name)}" loading="lazy" draggable="false">` : '<span class="no">No photo</span>'}${many ? `<button type="button" class="ar l" data-sl="-1" aria-label="Previous photo">‹</button><button type="button" class="ar r" data-sl="1" aria-label="Next photo">›</button><div class="dots" aria-hidden="true">${ph.map((_, k) => `<i${k ? '' : ' class="on"'}></i>`).join('')}</div>` : ''}${i.video ? `<button type="button" class="v3i" data-v3i="${esc(i.video)}" data-v3n="${sku}" aria-label="Play the 360° video of ${sku}" title="360° video"><svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M7 5l12 7-12 7z" fill="currentColor"/></svg>360°</button>` : ''}</div>
  <div class="tx"><div class="ln"><span>${sku}${i.catalogue ? ' · ' + esc(i.catalogue) : ''}</span><span title="In stock">${num(i.qty)}</span></div>
  ${(i.name || '').trim() ? `<h3 class="tn" title="${esc(describe(i) + ' · ' + i.name.trim())}"><span class="tc">${esc(describe(i))}</span><span class="ts"> · </span><bdi class="tm">${esc(i.name.trim())}</bdi></h3>` : `<h3>${esc(describe(i))}</h3>`}</div>
  <label class="sw"><span>Show in catalogue</span><input type="checkbox" role="switch" data-cat="${i.id}"${i.in_catalogue ? ' checked' : ''}${ME.ro ? ' disabled' : ''} aria-label="Show ${sku} in catalogue"><i></i></label>
  <div class="mact"><button type="button" class="ib2 cart" data-ia="${sku}" data-iid="${i.id}" aria-label="Add ${sku} to cart" title="Add to cart">${BAGPLUS}</button><span class="sp"></span><button type="button" class="ib2" data-edit="${i.id}" aria-label="Edit ${sku}" title="Edit">${PEN}</button><button type="button" class="ib2 cam" data-img="${i.id}" aria-label="Photos for ${sku}" title="Photos">${CAMERA}</button><button type="button" class="ib2 bin" data-bin="${i.id}" aria-label="Delete ${sku}" title="Delete">${TRASH}</button></div>
  <input type="file" accept="image/*" hidden data-file="${i.id}"></div>`; };
/* move the photo slider of one card */
async function slide(im, d) {
  const ph = JSON.parse(im.dataset.ph || '[]'); if (ph.length < 2) return;
  const n = (+im.dataset.n + d + ph.length) % ph.length; im.dataset.n = n;
  if (!PHOTO[ph[n]]) await signPhotos([ph[n]]);
  if (+im.dataset.n !== n) return;
  let img = im.querySelector('img'), no = im.querySelector('.no');
  if (PHOTO[ph[n]]) { if (!img) { img = document.createElement('img'); img.draggable = false; img.alt = ''; im.prepend(img); } img.src = PHOTO[ph[n]]; if (no) no.remove(); }
  else { if (img) img.remove(); if (!no) im.insertAdjacentHTML('afterbegin', '<span class="no">No photo</span>'); }
  im.querySelectorAll('.dots i').forEach((x, k) => x.classList.toggle('on', k === n));
}
let swipe = null;
document.addEventListener('pointerdown', e => { const im = e.target.closest('.mc .im[data-ph]'); swipe = im && !e.target.closest('.ar') ? {im, x: e.clientX, y: e.clientY} : null; });
document.addEventListener('pointerup', e => { if (!swipe) return; const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y, im = swipe.im; swipe = null; if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) slide(im, dx < 0 ? 1 : -1); });
async function uploadPhoto(it, file) {
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const path = `${String(it.sku || 'item').replace(/[^\w-]/g, '_')}/${Date.now()}.${ext}`;
  toast('Uploading photo…');
  const {error: upErr} = await sb.storage.from(BUCKET).upload(path, file, {contentType: file.type || undefined, upsert: false});
  if (upErr) return toast('Photo upload failed: ' + upErr.message);
  const {error} = await sb.from('items').update({photo_path: path}).eq('id', it.id);
  if (error) return toast(error.message);
  await load('items'); toast('Photo saved'); show();
}
const table = (t, cols, rows, empty) => rows.length
  ? `<div class="scroll"><table class="stack"><thead><tr>${cols.map(c => `<th${c.n ? ' class="n"' : ''}>${c.l}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr class="row" data-t="${t}" data-id="${esc(r[E[t].key || 'id'])}">${cols.map(c => `<td${c.n ? ' class="n"' : ''} data-l="${c.l}">${c.f(r)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
  : `<div class="empty">${empty}</div>`;
const head = (t, s, btn, crumbs) => `${t === 'Dashboard' ? '<p class="kick">Albert Lebar Jewellery · Management</p>' : `<p class="crumb">${(crumbs || [['dashboard','Dashboard']]).map(([h, l]) => `<a href="#${h}">${l}</a><span>/</span>`).join('')}${t}</p>`}<div class="phead"><div><h1>${t}</h1>${s ? `<p class="sub">${s}</p>` : ''}</div><div class="pacts">${btn || ''}</div></div>`;
const addBtn = (t, label) => `<button class="btn pri" data-add="${t}">+ ${label}</button>`;
const alerts = () => {
  const a = [];
  S.orders.filter(o => o.status === 'New request').forEach(o => a.push(`New order request #${o.id}: ${esc(custName(o.customer_id))} · ${esc(o.description)}`));
  S.orders.filter(o => isOpen(o) && o.status !== 'New request' && o.due_on && daysTo(o.due_on) <= 7).forEach(o => a.push(`${daysTo(o.due_on) < 0 ? 'Overdue' : 'Due ' + fmtShort(o.due_on)}: #${o.id} ${esc(custName(o.customer_id))}`));
  if (ME.admin) (S.staff || []).filter(x => x.email !== ME.email && x.details_sent_at && (!x.details_seen_at || x.details_seen_at < x.details_sent_at)).forEach(x => a.push(`${esc(x.name || x.email)} sent their details (City, Address, Zip code, Emergency contact)`));
  S.materials.filter(m => m.reorder_at != null && num(m.on_hand) < num(m.reorder_at)).forEach(m => a.push(`Low: ${esc(m.name)} (${num(m.on_hand)} ${esc(m.unit)})`));
  return a;
};

/* ---------- views ---------- */
const V = {
 dashboard() {
  const ds = p => !ME.sees || !ME.sees.includes('-Dashboard/' + p);
  const stockVal = S.items.reduce((a, i) => a + num(i.price) * i.qty, 0), mVal = S.items.reduce((a, i) => a + metalVal(i) * i.qty, 0);
  const open = S.orders.filter(isOpen), soon = open.filter(o => o.due_on && daysTo(o.due_on) <= 7);
  const bal = open.reduce((a, o) => a + toIls(num(o.total) - num(o.paid), o.currency), 0);
  const al = alerts();
  return head('Dashboard') +
  (() => { const k = [ds('Stock weight') && `<div class="kpi kpeek"><small>18K<span class="stscr" id="stScr18k"></span></small><b id="stG">…</b><span id="stN">&nbsp;</span></div>`, ds('Stock weight') && `<div class="kpi kpeek"><small>14K<span class="stscr" id="stScr14k"></span></small><b id="st14G">…</b><span id="st14N">&nbsp;</span></div>`, ds('Stock weight') && `<div class="kpi kpeek"><small>Silver<span class="stscr" id="stScrsilver"></span></small><b id="stSG">…</b><span id="stSN">&nbsp;</span></div>`, ds('Stock weight') && `<div class="kpi kscrap kpeek"><small>Scrap <button type="button" class="kedit" data-scrap aria-label="Open scrap log" title="Scrap log">✎</button></small><div id="scG" class="sclines">…</div><span id="scN">&nbsp;</span></div>`,
  false && /* Dec 13 (Albert): "middle no need" — Gold content value card removed */ ds('Gold content value today') && `<div class="kpi"><small>Gold content value today</small><b>${R.gold ? ils(mVal) : '—'}</b><span>${R.gold ? `at $${R.gold.toFixed(2)}/g × ₪${R.usd.toFixed(3)}` : 'waiting for gold price'}</span></div>`,
  ds('Open orders') && `<div class="kpi kpeek"><small>Open orders</small><b>${open.length}</b><span>${soon.length} due within 7 days</span></div>`,
  ds('Balance to collect') && `<div class="kpi kpeek"><small>Credit<button type="button" class="kedit" data-kgo="orders" data-kowed="1" aria-label="Open orders with a balance due" title="Open orders with a balance due">✎</button></small><b>${ils(bal)}</b><span>on open orders</span></div>`].filter(Boolean);
  return k.length ? `<div class="kpis" style="margin-top:20px">${k.join('')}</div>` : ''; })() +
  `<div class="grid2"${ds('Open orders by due date') && ds('Needs attention') ? '' : ' style="grid-template-columns:minmax(0,1fr)"'}>${ds('Open orders by due date') ? `<div class="card"><h2>Open orders by due date</h2>${table('orders', [
    {l:'Order', f:o => '#' + o.id}, {l:'Customer', f:o => esc(custName(o.customer_id)) + `<div class="muted">${esc(o.description)}</div>`},
    {l:'Status', f:o => stPill(o.status)}, {l:'Due', n:1, f:o => fmtShort(o.due_on)}], open.slice().sort((a, b) => (a.due_on || '9') < (b.due_on || '9') ? -1 : 1), 'No open orders.')}</div>` : ''}
  <div class="card">${ds('Needs attention') ? `<h2>Needs attention</h2>${al.length ? `<ul class="todo-l">${al.map(x => `<li>${x}</li>`).join('')}</ul>` : '<p class="muted">All clear.</p>'}
  <h2 style="margin-top:18px">To do</h2>` : '<h2>To do</h2>'}<ul class="todo-l">${S.todos.filter(t => !t.done).slice(0, 5).map(t => `<li><span>${esc(t.text)}</span></li>`).join('') || '<li class="muted">Nothing open.</li>'}</ul></div></div>`;
 },
 inventory() {
  const sizes = [...new Set(S.items.map(i => i.size).filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b), undefined, {numeric: true}));
  return head('Inventory', 'All pieces, photos and stock.', `<div class="invbar"><label class="fl"><span>Catalogue</span><select id="fk"><option value="">Select</option>${CATALOGUES.map(c => `<option>${c}</option>`).join('')}</select></label>
  <label class="fl"><span>Description</span><select id="fc"><option value="">Select</option>${CATS.map(c => `<option>${c}</option>`).join('')}</select></label>
  <label class="fl"><span>Size</span><select id="fz"><option value="">Select</option>${sizes.map(z => `<option>${esc(z)}</option>`).join('')}</select></label>
  <label class="fl"><span>Customer type</span><select id="fa"><option value="">Select</option>${AUDIENCES.map(a => `<option>${a}</option>`).join('')}</select></label>
  <label class="fl"><span>Status</span><select id="fst"><option value="">Select</option>${PIECE_ST.map(x => `<option>${x}</option>`).join('')}</select></label>
  <label class="fl sq"><span>Search</span><input id="q" type="search" autocomplete="off" aria-label="Search by model, code or description"></label>
  <div class="ib">${addBtn('items', 'New Product')}</div></div>`) + `<div id="inv"></div>`;
 },
 deleted() {
  const d = S.deletedItems || [];
  return head('Recently Deleted', 'Products you deleted. Restore one to put it back in Inventory.', '<a class="btn" href="#inventory">Back to Inventory</a>', [['dashboard','Dashboard'],['inventory','Inventory']]) +
  (d.length ? `<div class="card"><div class="scroll"><table class="stack"><thead><tr><th>Code</th><th>Model</th><th>Deleted</th><th></th></tr></thead><tbody>${d.map(i => `<tr><td data-l="Code">${esc(i.sku)}</td><td data-l="Model"><b>${esc(i.name)}</b><div class="muted">${esc(i.category)}</div></td><td data-l="Deleted">${new Date(i.deleted_at).toLocaleString('en-GB', {day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit'})}</td><td class="a"><button class="btn sm" data-restore="${i.id}">Restore</button> <button class="btn sm danger" data-purge="${i.id}">Delete forever</button></td></tr>`).join('')}</tbody></table></div></div>` : '<div class="empty">Nothing here. Deleted products appear here and can be restored.</div>');
 },
 stock() {
  return head('Stock', 'Quantities, raw materials and movements. Use − and + to adjust a piece; the change is logged.') +
  `<div class="grid2" style="margin-top:18px"><div class="card"><h2>Finished pieces</h2>${S.items.length ? `<div class="scroll"><table class="stack"><thead><tr><th>SKU</th><th>Piece</th><th>Location</th><th class="n">Qty</th></tr></thead><tbody>${S.items.map(i => `<tr><td data-l="SKU">${esc(i.sku)}</td><td data-l="Piece">${esc(i.name)}</td><td data-l="Location">${esc(i.location || '—')}</td><td class="a" data-l="Qty"><button class="btn sm" data-adj="${i.id}" data-d="-1" aria-label="One less">−</button> <b style="display:inline-block;min-width:2ch;text-align:center">${i.qty}</b> <button class="btn sm" data-adj="${i.id}" data-d="1" aria-label="One more">+</button></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">No pieces yet. Add them in Inventory.</div>'}</div>
  <div class="card"><h2>Raw materials ${addBtn('materials', 'Add')}</h2>${table('materials', [
    {l:'Material', f:m => esc(m.name) + `<div class="muted">${esc(m.kind)}</div>`},
    {l:'On hand', n:1, f:m => `${num(m.on_hand)} ${esc(m.unit)}` + (m.reorder_at != null && num(m.on_hand) < num(m.reorder_at) ? ' <span class="pill red">Low</span>' : '')},
    {l:'Reorder at', n:1, f:m => m.reorder_at == null ? '—' : `${num(m.reorder_at)} ${esc(m.unit)}`}], S.materials, 'No materials yet.')}</div></div>
  <div class="card" style="margin-top:22px"><h2>Movements ${addBtn('stock_moves', 'Log movement')}</h2>${table('stock_moves', [
    {l:'Date', f:m => fmtShort(m.moved_on)}, {l:'In / out', f:m => `<span class="pill ${m.direction === 'In' ? 'green' : ''}">${esc(m.direction)}</span>`},
    {l:'Item', f:m => esc(m.item)}, {l:'Reason', f:m => esc(m.reason)}, {l:'Qty', n:1, f:m => esc(m.qty)}], S.stock_moves.slice(0, 50), 'No movements yet.')}</div>`;
 },
 catalogue() {
  return head('Catalogue', '') +
  `<div class="bar" style="margin-top:18px"><select id="cur" aria-label="Currency"><option value="ILS">Prices in ₪</option><option value="USD">Prices in $</option><option value="GBP">Prices in £</option></select></div><div id="catg"></div>`;
 },
 orders() {
  /* Dec 15 (Albert): Orders board — lines per piece, statuses, stock reservation, deposits (orderboard.js) */
  return head('Orders', '', ME.ro ? '' : '<button type="button" class="btn pri" data-onew>+ New order</button>') + '<div id="obd"><p class="muted">Loading orders…</p></div>';
 },
 customers() {
  /* Dec 14 (Albert): Contacts as cards — count boxes, tabs, filters, Cards | List switch (see contacts.css in theme.css) */
  const cities = [...new Set(S.customers.map(c => (c.city || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const cv = (() => { try { return localStorage.getItem('al_contacts_view') || 'cards'; } catch (e) { return 'cards'; } })();
  /* Dec 15 (Albert): header clean-up — no description, no "+ New category" (still inside Edit contact), no counter boxes */
  return `<div class="cpage">` + head('Contacts', '', `<div class="ib2s">${addBtn('customers', 'Add contact')}</div>`) +
  `<div class="ckpis" id="ckpis" hidden></div>` +
  `<div class="ctabs" id="ctabs" role="tablist"></div>` +
  `<div class="cfrow"><input id="cq" type="search" placeholder="Search name, phone or city" aria-label="Search customers">
   <label class="cdd"><span>Category:</span><select id="cl" aria-label="Category" data-empty="All"><option value="">All</option>${(S.contact_lists || []).map(l => `<option>${esc(l.name)}</option>`).join('')}</select></label>
   <label class="cdd"><span>City:</span><select id="ccity" aria-label="City"><option value="">All</option>${cities.map(c => `<option>${esc(c)}</option>`).join('')}</select></label>
   <label class="cdd"><span>Sort:</span><select id="csort" aria-label="Sort"><option value="name">Name A–Z</option><option value="new">Newest</option><option value="orders">Most orders</option></select></label>
   <div class="cvsw" role="group" aria-label="View"><button type="button" data-cv="cards" class="${cv === 'cards' ? 'on' : ''}" aria-pressed="${cv === 'cards'}">▦ Cards</button><button type="button" data-cv="list" class="${cv === 'list' ? 'on' : ''}" aria-pressed="${cv === 'list'}">☰ List</button></div></div><div id="cus"></div></div>`;
 },
 /* Dec 14 (Albert): "remove this page" — Supplier page removed; supplier data stays in the database */
 team() {
  return head('Team', ME.owner ? 'Add a person here, then they create a password on the sign-in page with the same email.' : 'People who can sign in. Only the owner or an Admin can change this list.', ME.owner ? addBtn('staff', 'Add person') : '') + '<div style="margin-top:18px">' + table('staff', [
   {l:'Name', f:s => `<b>${esc(s.name)}</b>` + (s.is_owner ? ' <span class="pill gold">Owner</span>' : '')}, {l:'Email', f:s => esc(s.email)},
   {l:'Role', f:s => esc(s.role)}, {l:'Access', f:s => esc(s.access)}], S.staff, 'No team members.') + '</div>';
 },
 /* BOM (Albert, Dec 12): bom.js draws this page */
 bom() { return '<div id="bomRoot"><p class="muted">Loading…</p></div>'; },
 cart() { return '<div id="cartRoot"><p class="muted" style="padding:40px 0">Loading the cart…</p></div>'; },   /* Dec 14 (Albert): full Cart page, drawn by catpv.js (same CART) */
 changes() {
  return head('Changes', 'Every change to this app: what changed, when it went live and who approved it.') + '<div id="chg" style="margin-top:18px"><p class="muted">Loading…</p></div>';
 },
 todo() {
  const subs = [...new Set(S.todos.map(t => t.subject).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  if (TSUB && !subs.includes(TSUB)) TSUB = '';
  const list = S.todos.filter(t => !TSUB || t.subject === TSUB);
  const opts = [...TSUB_FIX, ...subs.filter(x => !TSUB_FIX.includes(x))];
  return head('To Do List', 'Shared tasks for the shop and workshop.') +
  `<form class="bar" id="tf" style="margin-top:18px"><select id="ts" aria-label="Subject" style="flex:0 1 200px"><option value="">Select</option>${opts.map(x => `<option value="${esc(x)}"${x === TSUB ? ' selected' : ''}>${esc(x)}</option>`).join('')}<option value="__new">+ New Subject</option></select><input id="tsn" placeholder="Type the new subject" aria-label="New subject" autocomplete="off" hidden style="flex:0 1 200px"><select id="tp" aria-label="Page" hidden style="flex:0 1 200px"><option value="">Select page</option>${TPAGES.map(x => `<option>${x}</option>`).join('')}</select><input id="tn" placeholder="Add a task and press Enter" aria-label="New task" autocomplete="off"><button class="btn pri">Add</button></form>
  ${subs.length ? `<div class="tsubs" role="tablist" aria-label="Subject">${['', ...subs].map(x => `<button type="button" role="tab" class="tsub${x === TSUB ? ' on' : ''}" aria-selected="${x === TSUB}" data-tsub="${esc(x)}">${x ? esc(x) + ` <span>${S.todos.filter(t => t.subject === x && !t.done).length}</span>` : 'All'}</button>`).join('')}</div>` : ''}
  <ul class="todo-l">${list.length ? list.slice().sort((a, b) => a.done - b.done).map(t => `<li class="${t.done ? 'done' : ''}"><input type="checkbox" data-td="${t.id}"${t.done ? ' checked' : ''} aria-label="Done"><span>${t.subject && !TSUB ? `<em class="tsp">${esc(t.subject)}${t.page ? ' · ' + esc(t.page) : ''}</em> ` : (TSUB && t.page ? `<em class="tsp">${esc(t.page)}</em> ` : '')}${esc(t.text)}</span><button class="btn sm x" data-tdel="${t.id}" aria-label="Delete task">×</button></li>`).join('') : '<li class="muted">Nothing to do.</li>'}</ul>`;
 }
};

let AVAIL = null, PST = null;
const PIECE_ST = ['Available', 'Reserved', 'On approval', 'Sold', 'In workshop'];  /* same names as Stock (Dec 11: Inventory Status filter) */
/* Dec 13 (Albert): ring size chart for the Inventory Size filter, shown EU · UK · US (EU = inside circumference in mm) */
const RING_SIZES = [[39,'B',1],[40,'C',1.5],[41,'C½',1.75],[42,'D',2],[43,'E',2.5],[44,'F',3],[45,'G',3.5],[46,'G½',3.75],[47,'H',4],[48,'I',4.5],[49,'J½',5],[50,'K',5.25],[51,'K½',5.5],[52,'L½',6],[53,'M½',6.5],[54,'N½',7],[55,'O',7.25],[56,'O½',7.5],[57,'P½',8],[58,'Q½',8.5],[59,'R',8.75],[60,'R½',9],[61,'S½',9.5],[62,'T½',10],[63,'U½',10.5],[64,'V',10.75],[65,'V½',11],[66,'W½',11.5],[67,'Y',12],[68,'Z',12.5],[69,'Z½',12.75],[70,'Z+1',13],[71,'Z+1½',13.5],[72,'Z+2',14],[73,'Z+2½',14.25],[74,'Z+3',14.5],[75,'Z+3½',15],[76,'Z+4',15.5],[77,'Z+5',16]]
 .map(([eu, uk, us]) => ({eu, uk, us, label: `EU ${eu} · UK ${uk} · US ${String(us).replace('.25', '¼').replace('.75', '¾').replace('.5', '½')}`}));
/* a ring's saved size ("EU 54", "54", "US 7", "UK N½") → its row in the chart */
const ringRow = sz => {
 const t = String(sz || '').trim(); let m;
 if ((m = t.match(/^(?:EU\s*)?(\d{2}(?:\.\d+)?)\s*(?:mm)?$/i)) || (m = t.match(/EU\s*(\d{2}(?:\.\d+)?)/i))) { const v = Math.round(parseFloat(m[1])); return RING_SIZES.find(r => r.eu === v) || null; }
 if ((m = t.match(/US\s*(\d{1,2}(?:\.5)?)\s*(½)?/i))) { const v = parseFloat(m[1]) + (m[2] ? .5 : 0); return RING_SIZES.find(r => r.us === v) || null; }
 if ((m = t.match(/UK\s*([A-Z](?:\+\d)?)\s*(½|1\/2)?/i))) { const v = m[1].toUpperCase() + (m[2] ? '½' : ''); return RING_SIZES.find(r => r.uk === v) || null; }
 return null;
};
/* Dec 13 (Albert): bracelet length chart for the Size filter, shown cm - inch (14 to 22 cm, every 0.5 cm) */
const BRACELET_SIZES = Array.from({length: 17}, (_, n) => 14 + n / 2).map(cm => ({cm, inch: Math.round(cm / 2.54 * 10) / 10, label: `CM ${cm} · IN ${(Math.round(cm / 2.54 * 10) / 10).toFixed(1)}`}));
/* a bracelet's saved size ("17 cm", "170mm", "17", "6.7 in", 6.7") → its row (nearest half cm) */
const cmOf = sz => {
 const t = String(sz || '').trim().toLowerCase(); let m, cm = null;
 if ((m = t.match(/(\d+(?:\.\d+)?)\s*mm/))) cm = parseFloat(m[1]) / 10;
 else if ((m = t.match(/(\d+(?:\.\d+)?)\s*cm/))) cm = parseFloat(m[1]);
 else if ((m = t.match(/(\d+(?:\.\d+)?)\s*(?:in|inch|inches|"|″)/))) cm = parseFloat(m[1]) * 2.54;
 else if ((m = t.match(/^(\d+(?:\.\d+)?)$/))) { const v = parseFloat(m[1]); cm = v >= 100 ? v / 10 : v >= 12 ? v : v * 2.54; }
 return cm;
};
const braceletRow = sz => { const cm = cmOf(sz); if (cm == null) return null; const r = Math.round(cm * 2) / 2; return BRACELET_SIZES.find(b => b.cm === r) || null; };
/* Dec 13 (Albert): pendant chain length, cm - inch, 35 to 60 cm every 1 cm */
const PENDANT_SIZES = Array.from({length: 26}, (_, n) => 35 + n).map(cm => ({cm, inch: Math.round(cm / 2.54 * 10) / 10, label: `CM ${cm} · IN ${(Math.round(cm / 2.54 * 10) / 10).toFixed(1)}`}));
const pendantRow = sz => { const cm = cmOf(sz); if (cm == null) return null; const r = Math.round(cm); return PENDANT_SIZES.find(b => b.cm === r) || null; };
/* Dec 13 (Albert): the product window's Size field (sizefield.js) uses the same charts */
window.SIZE_CHARTS = Object.freeze({RING_SIZES, ringRow, BRACELET_SIZES, braceletRow, PENDANT_SIZES, pendantRow});
const after = {
 /* Dec 11 (Albert): the first card shows the stock in grams (all pieces in Stock that are not sold), not the retail price */
 async dashboard() {
  const {data, error} = await sb.from('item_pieces').select('gram,qty,status,metal').is('deleted_at', null);
  const g = $('#stG'), n = $('#stN'); if (!g || !n) return;
  if (error) { g.textContent = '—'; n.textContent = 'could not load'; return; }
  /* Dec 13 (Albert): "Stock weight 18K" counts the 18K pieces; other metals are named on the line below */
  const all = (data || []).filter(p => !/^sold$/i.test(p.status || '')), q = p => (p.qty == null ? 1 : num(p.qty));
  const isK = k => p => String(p.metal || '').trim().toLowerCase() === k;
  const live = all.filter(isK('18k')), k14 = all.filter(isK('14k')), sil = all.filter(isK('silver')), rest = all.filter(p => !live.includes(p) && !k14.includes(p) && !sil.includes(p));   /* Dec 13 (Albert): Silver card too */   /* Dec 13 (Albert): second card for 14K */
  const grams = live.reduce((a, p) => a + num(p.gram) * q(p), 0), pcs = live.reduce((a, p) => a + q(p), 0);
  const fmtG = v => v.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' gr';   // Dec 13 (Albert): gr
  g.textContent = fmtG(grams);
  const og = rest.reduce((a, p) => a + num(p.gram) * q(p), 0), op = rest.reduce((a, p) => a + q(p), 0);
  n.textContent = pcs + (pcs === 1 ? ' piece' : ' pieces');   /* Dec 13 (Albert): "only 32 pieces" — other metals line removed */
  const g14 = $('#st14G'), n14 = $('#st14N');
  /* Dec 13 (Albert): Scrap box = scrap log (in minus out), per karat (table scrap_moves) */
  const scG = $('#scG'), scN = $('#scN'), scrT = ['18k', '14k', 'silver'].map(k => [k, $('#stScr' + k)]).filter(([, e]) => e);
  if ((scG && scN) || scrT.length) {
   const {data: sc} = await sb.from('scrap_moves').select('direction,karat,grams,cost');
   const v = k => (sc || []).filter(r => r.karat === k).reduce((a, r) => a + (r.direction === 'out' ? -1 : 1) * num(r.grams), 0);
   const cost = (sc || []).reduce((a, r) => a + (r.direction === 'out' ? -1 : 1) * num(r.cost), 0);   /* Dec 13 (Albert): cost in minus cost out */
   /* Dec 13 (Albert): one line per karat, no total; lowest karat on top, highest at the bottom */
   const ks = [...new Set(['9k', '14k', '18k', ...(sc || []).map(r => String(r.karat || '').toLowerCase())])].filter(k => /^\d+k$/.test(k)).sort((a, b) => parseInt(a) - parseInt(b));
   const fine = k => ({9: .375, 14: .585, 18: .75, 22: .916})[parseInt(k)] ?? parseInt(k) / 24;
   /* Dec 16 (Albert): Silver / 14K / 18K scrap now shown as "+ Scrap" in their Stock weight boxes; the Scrap box shows only Pure and PT */
   scrT.forEach(([k, e]) => { e.innerHTML = `+ Scrap <b>${fmtG(v(k))}</b>`; });
   if (scG && scN) {
   /* Dec 16 (Albert): "pure should be 0" — Pure counts only scrap logged as Pure; 9K/14K/18K scrap is no longer converted into it */
   scG.innerHTML = `<b class="scpure">Pure ${fmtG(v('pure'))}</b><b class="scsil">PT ${fmtG(v('pt'))}</b>`;
   scN.textContent = '';   /* Dec 13 (Albert): no cost line in the box (cost stays in the scrap log) */
   }
  }
  const gS = $('#stSG'), nS = $('#stSN');
  if (gS && nS) { const gg = sil.reduce((a, p) => a + num(p.gram) * q(p), 0), pp = sil.reduce((a, p) => a + q(p), 0); gS.textContent = fmtG(gg); nS.textContent = pp + (pp === 1 ? ' piece' : ' pieces'); }
  if (g14 && n14) { const gg = k14.reduce((a, p) => a + num(p.gram) * q(p), 0), pp = k14.reduce((a, p) => a + q(p), 0); g14.textContent = fmtG(gg); n14.textContent = pp + (pp === 1 ? ' piece' : ' pieces'); }
 },
 inventory() {
  const draw = () => {
   /* Dec 13 (Albert): each filter can tick several values (msel.js keeps them in window.MSEL) */
   const mv = id => ((window.MSEL || {})[id] || []).slice(), q = $('#q').value.toLowerCase(), c = mv('fc'), a = mv('fa'), k = mv('fk'), st = mv('fst');
   /* Dec 13 (Albert): the Size list shows only the sizes of the ticked Description(s), e.g. Rings → finger sizes */
   /* Dec 13 (Albert): with Rings ticked, Size lists the ring size chart (EU · UK · US) */
   const rings = c.includes('Rings'), brace = c.includes('Bracelets'), pend = c.includes('Pendants'), chart = cat => (rings && cat === 'Rings') || (brace && cat === 'Bracelets') || (pend && cat === 'Pendants'), fz = $('#fz');
   if (fz) {
    const plain = [...new Set(S.items.filter(i => (!c.length || c.includes(i.category)) && !chart(i.category)).map(i => i.size).filter(Boolean))].sort((x, y) => String(x).localeCompare(String(y), undefined, {numeric: true}));
    const zs = [...(rings ? RING_SIZES.map(r => r.label) : []), ...(brace ? BRACELET_SIZES.map(b => b.label) : []), ...(pend ? PENDANT_SIZES.map(b => b.label) : []), ...plain];
    const have = [...fz.options].slice(1).map(o => o.value);
    if (have.join('\u0001') !== zs.join('\u0001')) { while (fz.options.length > 1) fz.remove(1); zs.forEach(v => fz.add(new Option(v, v))); }
    if (window.MSEL && window.MSEL.fz) window.MSEL.fz = window.MSEL.fz.filter(v => zs.includes(v));
   }
   const z = mv('fz');
   const zOk = i => { if (!z.length || z.includes(i.size)) return true; const rr = i.category === 'Rings' ? ringRow(i.size) : i.category === 'Bracelets' ? braceletRow(i.size) : i.category === 'Pendants' ? pendantRow(i.size) : null; return !!rr && z.includes(rr.label); };
   const r = S.items.filter(i => (!st.length || (PST && PST.get(i.id) && st.some(x => PST.get(i.id).has(x)))) && (!c.length || c.includes(i.category)) && (!a.length || a.includes(i.audience || 'Hidden')) && (!k.length || k.includes(i.catalogue || 'Lebar')) && zOk(i) && [i.sku, i.name, i.stones, i.category, describe(i), i.notes].join(' ').toLowerCase().includes(q));
   $('#inv').innerHTML = r.length
    ? `<p class="cnt">${r.length} Design${r.length === 1 ? '' : 's'}${AVAIL ? ` · ${r.filter(i => AVAIL.has(i.id)).length} available` : ''}</p><div class="cards">${r.map(modelCard).join('')}</div>`
    : `<div class="empty">${S.items.length ? 'No products match.' : 'No products yet. Click "New Product" to start.'}</div>`;
  };
  $('#q').oninput = draw; ['#fc','#fa','#fk','#fz','#fst'].forEach(s => $(s) && ($(s).onchange = draw)); draw();
  /* Dec 11 (Albert): "· N available" = designs with at least one piece in Stock with status Available */
  sb.from('item_pieces').select('item_id,status').is('deleted_at', null).then(({data, error}) => { if (error || !data) return; AVAIL = new Set(data.filter(p => !p.status || p.status === 'Available').map(p => p.item_id)); PST = new Map(); data.forEach(p => { const v = p.status || 'Available'; if (!PST.has(p.item_id)) PST.set(p.item_id, new Set()); PST.get(p.item_id).add(v); }); if ($('#inv')) draw(); });
  signPhotos(S.items.map(i => i.photo_path)).then(got => { if (got && $('#inv')) draw(); });
 },
 catalogue() {
  const draw = () => {
   const c = $('#cur').value, f = c === 'USD' ? ['$', 1 / (R.usd || 1)] : c === 'GBP' ? ['£', 1 / (R.gbp || 1)] : ['₪', 1];
   const r = S.items.filter(i => i.in_catalogue);
   $('#catg').innerHTML = r.length ? `<div class="cat">${r.map(i => `<div class="item"><div class="ph"><svg><use href="#ring"/></svg></div><div class="t"><b>${esc(i.name)}</b><span class="muted">${esc(i.karat)} ${esc((i.color || '').toLowerCase())} · ${num(i.weight_g).toFixed(1)} g</span><div style="margin-top:6px">${f[0]}${Math.round(num(i.price) * f[1]).toLocaleString('en-US')} ${i.qty ? '' : '<span class="pill">Made to order</span>'}</div></div></div>`).join('')}</div>` : '<div class="empty">No pieces are marked "Show in catalogue" yet.</div>';
  };
  $('#cur').onchange = draw; draw();
 },
 orders() { window.OB && window.OB.mount(); },
 customers() {
  const st = id => S.orders.filter(o => o.customer_id === id && o.status !== 'Cancelled');
  const nOrd = id => S.orders.filter(o => o.customer_id === id).length;
  const tys = c => { const l = ctList(c.customer_type); return l.length || c.customer_type == null || c.customer_type === '' ? l : ['Private']; };   // Dec 15: P / W / C / S, several allowed
  const ty = c => { const l = tys(c); return l.length === 1 ? l[0] : l.length ? 'Mixed' : ''; };
  const tyTxt = c => tys(c).map(x => x === 'IDB' ? 'I.D.B' : x === 'LDB' ? 'L.D.B' : x).join(' · ') || 'No type';
  const tyImg = c => tys(c).map(x => `<img class="ccb" src="/badges/t-${CTK[x]}.webp" alt="${x}" title="${x}">`).join('');
  const CAT_URL = 'https://albert-lebar-catalogue.vercel.app';
  let CAT = window.__alCat || null;   // customer_id -> {token, active}
  const loadCat = () => sb.from('customer_catalogues').select('customer_id,token,expires_at,pin,items,last_seen_at').then(({data}) => { const m = {}; (data || []).forEach(r => { m[r.customer_id] = {token: r.token, active: !!r.expires_at && new Date(r.expires_at) > new Date()   /* Dec 15 (Albert): no date = not active */, pin: r.pin, n: Array.isArray(r.items) ? r.items.length : 0, seen: r.last_seen_at, exp: r.expires_at}; }); CAT = window.__alCat = m; if ($('#cus')) draw(); });
  let TAB = 'all';
  const view = () => { try { return localStorage.getItem('al_contacts_view') || 'cards'; } catch (e) { return 'cards'; } };
  const waNum = p => { let d = String(p || '').replace(/\D/g, ''); if (!d) return ''; if (d.startsWith('00')) d = d.slice(2); if (d.startsWith('0')) d = '972' + d.slice(1); else if (d.length === 9) d = '972' + d; return d; };
  const ini = n => (String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('') || '?').toUpperCase();
  const BADGE = {Private: '/badges/p-off.webp', Wholesale: '/badges/w-off.webp', Both: '/badges/b.webp'};
  const WAI = '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>';
  const EYEI = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  /* Dec 14 (Albert): "add view on contact card" (eye on the right, next to the name) → read-only contact window */
  const openView = c => {
    let d = document.getElementById('cvDlg');
    if (!d) { d = document.createElement('dialog'); d.id = 'cvDlg'; document.body.appendChild(d); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-cvx]')) d.close(); }); }
    const t = ty(c), k = CAT && CAT[c.id], act = k && k.active, wa = waNum(c.phone), os = S.orders.filter(o => o.customer_id === c.id).sort((a, b) => String(b.due_on || '').localeCompare(String(a.due_on || '')));
    const row = (l, v) => `<dt>${l}</dt><dd>${v}</dd>`;
    const ago = x => { if (!x) return 'Not opened yet'; const m = Math.round((Date.now() - new Date(x)) / 60000); return m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : new Date(x).toLocaleDateString('en-GB', {day: '2-digit', month: 'short', year: 'numeric'}); };
    d.innerHTML = `<div class="cvh"><span class="cav ${tys(c).includes('Wholesale') ? 'w' : 'p'}">${esc(ini(c.name))}</span><div class="ccn"><h2>${esc(c.name)}</h2><small>${esc(tyTxt(c))} · ${esc(c.city || 'No city')}</small></div><span class="ccbs">${tyImg(c)}</span><button type="button" class="cvx" data-cvx="1" aria-label="Close">&times;</button></div>
     <div class="cvb"><section><h3>Details</h3><dl class="ccd">${row('Phone', `<span dir="ltr">${esc(c.phone || '—')}</span>`)}${row('Email', esc(c.email || '—'))}${row('City', esc(c.city || '—'))}${row('Sizes', esc(c.sizes || '—'))}</dl>
      ${c.notes ? `<h3>Notes</h3><p class="cvn">${esc(c.notes)}</p>` : ''}</section>
      <section><h3>Catalogue</h3><dl class="ccd">${row('Status', act ? '<span class="cpill on">● Active</span>' : k ? '<span class="cpill">Expired</span>' : '<span class="cpill">None</span>')}${k ? row('Pieces', k.n) + row('Code', `<b>${esc(k.pin || '—')}</b>`) + row('Last seen', ago(k.seen)) : ''}</dl>
      <h3>Orders (${os.length})</h3>${os.length ? `<ul class="cvo">${os.slice(0, 8).map(o => `<li><span>#${o.id} · ${esc(o.description || '')}</span><span>${stPill(o.status)} ${fmtShort(o.due_on)}</span></li>`).join('')}</ul>${os.length > 8 ? `<p class="muted">+${os.length - 8} more in Orders</p>` : ''}` : '<p class="muted">No orders yet.</p>'}</section></div>
     <div class="cvf">${wa ? `<a class="btn ccwa" href="https://wa.me/${wa}" target="_blank" rel="noopener">${WAI}WhatsApp</a>` : ''}${k && k.token ? `<a class="btn" href="${CAT_URL}/c.html?c=${esc(k.token)}" target="_blank" rel="noopener">See their catalogue</a>` : ''}${ME.ro ? '' : `<button type="button" class="btn" data-cvedit="${c.id}">✎ Edit contact</button>`}</div>`;
    const ed = d.querySelector('[data-cvedit]'); if (ed) ed.onclick = () => { d.close(); openForm('customers', c); };
    d.showModal();
  };
  /* Dec 15 (Albert): card option C — stainless frame. Row 1: initials · name · type badge(s); steel line; 5 steel-framed green buttons.
     Phone, city, orders, catalogue status and sizes stay in View and Edit. */
  const TYL = {Private: 'P', Wholesale: 'W', Customer: 'C', Supplier: 'S', Family: 'F', IDB: 'IDB', LDB: 'LDB'};
  const ICO = {
    call: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
    book: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/></svg>',
    pen: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/></svg>'
  };
  /* Dec 15 (Albert): "Expired" → Renew catalogue calendar. Only customer_catalogues.expires_at changes, and only on Renew. */
  const MON = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const dOnly = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const fmtD = d => d.toLocaleDateString('en-GB', {day: 'numeric', month: 'short', year: 'numeric'});
  const fmtDD = d => d.toLocaleDateString('en-GB', {weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'}).replace(',', ',');
  const plus = k => { const t = dOnly(new Date()); if (k === 'w') t.setDate(t.getDate() + 7); else if (k === 'm') t.setMonth(t.getMonth() + 1); else if (k === 'q') t.setMonth(t.getMonth() + 3); else t.setFullYear(t.getFullYear() + 1); return t; };
  let RN = null;
  const renewClose = () => { if (!RN) return; RN.pop.remove(); RN.bd && RN.bd.remove(); RN.btn.classList.remove('open'); RN.btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('keydown', RN.esc, true); window.removeEventListener('resize', RN.place); const b = RN.btn; RN = null; b.isConnected && b.focus(); };
  const renewDraw = () => {
    const {pop, sel, q, ym, exp} = RN, today = dOnly(new Date());
    const first = new Date(ym.getFullYear(), ym.getMonth(), 1), lead = (first.getDay() + 6) % 7, days = new Date(ym.getFullYear(), ym.getMonth() + 1, 0).getDate();
    const canPrev = new Date(ym.getFullYear(), ym.getMonth(), 0) >= today;
    let cells = ''; for (let i = 0; i < lead; i++) cells += '<span></span>';
    for (let d = 1; d <= days; d++) { const x = new Date(ym.getFullYear(), ym.getMonth(), d), past = x < today, on = sel && +x === +sel, tdy = +x === +today;
      cells += `<button type="button" class="rnd${on ? ' on' : ''}${tdy ? ' tdy' : ''}" data-rd="${+x}"${past ? ' disabled' : ''} aria-label="${fmtDD(x)}"${on ? ' aria-pressed="true"' : ''}>${d}</button>`; }
    pop.querySelector('.rnbody').innerHTML = `
      <div class="rnq" role="group" aria-label="Quick choice">${[['w', '+1 wk'], ['m', '+1 mo'], ['q', '+3 mo'], ['y', '+1 yr']].map(([k, l]) => `<button type="button" data-rq="${k}" class="${q === k ? 'on' : ''}" aria-pressed="${q === k}">${l}</button>`).join('')}</div>
      <div class="rnm"><button type="button" class="rnnav" data-rm="-1" aria-label="Previous month"${canPrev ? '' : ' disabled'}>‹</button><b>${MON[ym.getMonth()]} ${ym.getFullYear()}</b><button type="button" class="rnnav" data-rm="1" aria-label="Next month">›</button></div>
      <div class="rnw">${['Mo','Tu','We','Th','Fr','Sa','Su'].map(w => `<span>${w}</span>`).join('')}</div>
      <div class="rng">${cells}</div>
      <div class="rnnew">Until <b>${sel ? fmtDD(sel) : '—'}</b></div>`;
    pop.querySelector('[data-rok]').disabled = !sel;
  };
  const renewOpen = (btn, cid) => {
    if (RN && RN.btn === btn) return renewClose();
    renewClose();
    const k = CAT && CAT[cid]; if (!k || !k.token) return;
    const c = S.customers.find(x => x.id === cid), exp = k.exp ? new Date(k.exp) : null, sel = plus('m');
    const phone = false;   // Dec 15 (Albert): same small box on phones too (no bottom sheet)
    const bd = phone ? Object.assign(document.createElement('div'), {className: 'rnbd'}) : null;
    const pop = document.createElement('div'); pop.className = 'rnpop' + (phone ? ' sheet' : ''); pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Renew catalogue for ' + (c ? c.name : ''));
    pop.innerHTML = `<i class="rnarr" aria-hidden="true"></i><h3>${exp ? 'Renew catalogue' : 'Set expiry date'}</h3><p class="rnwas${exp && exp > new Date() ? ' ok' : ''}">${!exp ? 'No date – the customer cannot log in' : exp > new Date() ? 'Expires on ' + fmtD(exp) : 'Expired on ' + fmtD(exp)}</p><div class="rnbody"></div>
      <div class="rnbtns">${exp ? '<button type="button" class="rnclr" data-rclr title="Remove the date – the customer cannot log in">Clear</button>' : ''}<button type="button" class="rncx" data-rcx>Cancel</button><button type="button" class="rnok" data-rok>${exp ? 'Renew' : 'Set date'}</button></div>`;
    if (bd) { document.body.appendChild(bd); bd.onclick = renewClose; }
    document.body.appendChild(pop);
    RN = {btn, cid, pop, bd, exp, sel, q: 'm', ym: new Date(sel.getFullYear(), sel.getMonth(), 1)};
    RN.esc = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); renewClose(); } };
    RN.place = () => { if (phone || !RN) return; const r = btn.getBoundingClientRect(), w = pop.offsetWidth, x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w + 34));
      pop.style.left = (x + scrollX) + 'px'; pop.style.top = (r.bottom + scrollY + 12) + 'px'; pop.querySelector('.rnarr').style.left = Math.max(10, Math.min(w - 20, r.left + r.width / 2 - x - 5)) + 'px';
      const b = pop.getBoundingClientRect(); if (b.bottom > innerHeight - 8 && r.top - b.height - 12 > 8) { pop.style.top = (r.top + scrollY - b.height - 12) + 'px'; pop.classList.add('up'); } else pop.classList.remove('up'); };
    document.addEventListener('keydown', RN.esc, true); window.addEventListener('resize', RN.place);
    btn.classList.add('open'); btn.setAttribute('aria-expanded', 'true');
    renewDraw(); RN.place();
    if (!phone) setTimeout(() => { const b = pop.getBoundingClientRect(); if (b.bottom > innerHeight - 8) scrollBy({top: b.bottom - innerHeight + 16, behavior: 'smooth'}); }, 0);   // the whole calendar, Renew included, is on screen
    pop.onclick = async e => {
      const t = e.target.closest('button'); if (!t || t.disabled) return;
      if (t.dataset.rq) { RN.q = t.dataset.rq; RN.sel = plus(RN.q); RN.ym = new Date(RN.sel.getFullYear(), RN.sel.getMonth(), 1); return renewDraw(); }
      if (t.dataset.rm) { RN.ym = new Date(RN.ym.getFullYear(), RN.ym.getMonth() + +t.dataset.rm, 1); return renewDraw(); }
      if (t.dataset.rd) { RN.sel = new Date(+t.dataset.rd); RN.q = null; return renewDraw(); }
      if (t.hasAttribute('data-rcx')) return renewClose();
      if (t.hasAttribute('data-rclr')) {   // Dec 15 (Albert): Clear = remove the expiry date (asks once: "Sure?")
        if (!t.classList.contains('sure')) { t.classList.add('sure'); t.textContent = 'Sure?'; return; }
        t.disabled = true; t.textContent = '…';
        const {error} = await sb.from('customer_catalogues').update({expires_at: null}).eq('customer_id', RN.cid);
        if (error) { t.disabled = false; t.classList.remove('sure'); t.textContent = 'Clear'; return toast('Could not clear: ' + error.message); }
        const nm = c ? c.name : 'The'; renewClose(); toast(`${nm}'s catalogue date cleared – they cannot log in until you set a new date`); loadCat(); return;
      }
      if (t.hasAttribute('data-rok')) {
        const d = RN.sel; if (!d) return;
        const until = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59);   // the link works to the end of the chosen day
        t.disabled = true; t.textContent = 'Saving…';
        const {error} = await sb.from('customer_catalogues').update({expires_at: until.toISOString()}).eq('customer_id', RN.cid);
        if (error) { t.disabled = false; t.textContent = exp ? 'Renew' : 'Set date'; return toast('Could not renew: ' + error.message); }
        const nm = c ? c.name : 'The'; renewClose(); toast(`${nm}'s catalogue now works until ${fmtD(until)}`); loadCat();
      }
    };
    setTimeout(() => { const f = pop.querySelector('.rnq .on'); f && f.focus(); }, 0);
  };
  window.__rnOut = e => { if (RN && e.target.isConnected && !RN.pop.contains(e.target) && !RN.btn.contains(e.target)) renewClose(); };
  if (!window.__rnDoc) { window.__rnDoc = 1; document.addEventListener('click', e => window.__rnOut && window.__rnOut(e)); window.addEventListener('hashchange', () => document.querySelectorAll('.rnpop,.rnbd').forEach(x => x.remove())); }
  const card = c => {
    const k = CAT && CAT[c.id], wa = waNum(c.phone), tel = String(c.phone || '').replace(/[^\d+]/g, ''), nm = esc(c.name);
    const expd = !!(k && k.exp && new Date(k.exp) <= new Date());   // Dec 15 (Albert): catalogue past its expiry date
    const nod = !!(k && k.token && !k.exp);   // Dec 15 (Albert): catalogue without a date — the customer cannot log in
    const left = k && k.exp && !expd ? Math.max(1, Math.round((dOnly(new Date(k.exp)) - dOnly(new Date())) / 864e5)) : null;   // calendar days   // Dec 15 (Albert): days left before it expires
    const bd = tys(c).map(x => `<span class="csb${TYL[x].length > 1 ? ' l3' : ''}" title="${esc(x === 'IDB' ? 'I.D.B' : x === 'LDB' ? 'L.D.B' : x)}">${TYL[x]}</span>`).join('');
    const sb = (cls, ico, lbl, attrs) => `<${attrs.href ? 'a' : 'button type="button"'} class="csbtn ${cls}" title="${lbl}" aria-label="${lbl} – ${nm}" ${Object.entries(attrs).map(([a, v]) => v === true ? a : `${a}="${v}"`).join(' ')}>${ico}</${attrs.href ? 'a' : 'button'}>`;
    const off = lbl => `<button type="button" class="csbtn off" title="${lbl} – no phone number" aria-label="${lbl} – no phone number" aria-disabled="true" data-cc="1">`;
    return `<article class="ccard cs${expd || nod ? ' cs-expired' : ''}" data-cid="${c.id}" tabindex="0" aria-label="Edit ${nm}">
     <div class="csr"><span class="csi">${esc(ini(c.name))}</span><b class="csn" dir="auto" title="${nm}">${nm}</b><button type="button" class="csol" data-olc="${c.id}" data-cc="1" title="Online now" aria-label="Online now" hidden>Online</button><span class="csbs">${bd}</span></div>
     <div class="csl" aria-hidden="true"></div>
     <div class="csb5">${wa ? sb('wa', WAI, 'WhatsApp', {href: `https://wa.me/${wa}`, target: '_blank', rel: 'noopener', 'data-cc': '1'}) : off('WhatsApp') + WAI + '</button>'}${(w2 => w2 && w2 !== wa ? sb('wa wa2', WAI + '<i class="csm">M</i>', 'WhatsApp mobile', {href: `https://wa.me/${w2}`, target: '_blank', rel: 'noopener', 'data-cc': '1'}) : '')(waNum(c.phone2))}${tel ? sb('call', ICO.call, 'Call', {href: `tel:${esc(tel)}`, 'data-cc': '1'}) : off('Call') + ICO.call + '</button>'}${k && k.token ? sb('cat', ICO.book, 'Catalogue', {href: `${CAT_URL}/c.html?c=${esc(k.token)}`, target: '_blank', rel: 'noopener', 'data-cc': '1'}) : sb('cat', ICO.book, 'Create catalogue', {'data-mk': c.id})}${sb('view', EYEI, 'View', {'data-cview': c.id})}${sb('edit', ICO.pen, 'Edit', {'data-cedit': c.id})}${nod ? `<button type="button" class="csexp" data-renew="${c.id}" data-cc="1" title="No expiry date – the customer cannot log in. Tap to set a date" aria-label="No expiry date – set a date for ${nm}" aria-haspopup="dialog">No date</button>` : ''}${left != null ? `<button type="button" class="csexp csleft${left <= 7 ? ' soon' : ''}" data-renew="${c.id}" data-cc="1" title="Catalogue expires in ${left === 1 ? '1 day' : left + ' days'} – tap to extend" aria-label="Catalogue expires in ${left === 1 ? '1 day' : left + ' days'} – extend for ${nm}" aria-haspopup="dialog">${left === 1 ? '1 day' : left + ' days'}</button>` : ''}${expd ? `<button type="button" class="csexp" data-renew="${c.id}" data-cc="1" title="Catalogue expired – tap to renew" aria-label="Catalogue expired – renew for ${nm}" aria-haspopup="dialog">Expired</button>` : ''}</div></article>`;
  };
  const kpis = () => {
    const all = S.customers, wp = all.filter(c => c.phone).length, pr = all.filter(c => tys(c).includes('Private')).length, wh = all.filter(c => tys(c).includes('Wholesale')).length;
    const links = CAT ? Object.values(CAT).filter(x => x.active).length : null, L = (S.contact_lists || []).length;
    $('#ckpis').innerHTML = `<div class="ck"><small>All contacts</small><b>${all.length}</b><span>${wp} with a phone</span></div>
     <div class="ck"><small>Private</small><b class="g">${pr}</b><span>P</span></div><div class="ck"><small>Wholesale</small><b class="bl">${wh}</b><span>W</span></div>
     <div class="ck"><small>Active catalogue links</small><b>${links == null ? '…' : links}</b><span>${links == null ? '' : '1 per contact'}</span></div>
     <div class="ck"><small>Categories</small><b>${L}</b><span>${L ? (L === 1 ? '1 category' : L + ' categories') : 'Create one with “+ New category”'}</span></div>`;
  };
  const tabs = base => {
    const n = {all: base.length, Private: base.filter(c => tys(c).includes('Private')).length, Wholesale: base.filter(c => tys(c).includes('Wholesale')).length, Customer: base.filter(c => tys(c).includes('Customer')).length, Supplier: base.filter(c => tys(c).includes('Supplier')).length, Family: base.filter(c => tys(c).includes('Family')).length, IDB: base.filter(c => tys(c).includes('IDB')).length, LDB: base.filter(c => tys(c).includes('LDB')).length, orders: base.filter(c => nOrd(c.id) > 0).length, nocat: base.filter(c => !(CAT && CAT[c.id] && CAT[c.id].active)).length};
    $('#ctabs').innerHTML = [['all', 'All'], ['Private', 'Private'], ['Wholesale', 'Wholesale'], ['Customer', 'Customer'], ['Supplier', 'Supplier'], ['Family', 'Family'], ['IDB', 'I.D.B'], ['LDB', 'L.D.B'], ['orders', 'With orders'], ['nocat', 'No catalogue']].map(([k, l]) => `<button type="button" role="tab" data-ctab="${k}" class="${TAB === k ? 'on' : ''}" aria-selected="${TAB === k}">${l}<span>${n[k]}</span></button>`).join('');
  };
  const draw = () => {
   const q = $('#cq').value.toLowerCase(), city = $('#ccity').value, srt = $('#csort').value;
   const L = ((window.MSEL || {}).cl || []);   // Dec 13 (Albert): List filter, tick one or more
   const base = S.customers.filter(c => (!L.length || (c.lists || []).some(x => L.includes(x))) && (!city || (c.city || '').trim() === city) && [c.name, c.phone, c.city, c.email].join(' ').toLowerCase().includes(q));
   kpis(); tabs(base);
   let r = base.filter(c => TAB === 'all' || (TAB === 'orders' ? nOrd(c.id) > 0 : TAB === 'nocat' ? !(CAT && CAT[c.id] && CAT[c.id].active) : tys(c).includes(TAB)));
   r = r.slice().sort(srt === 'new' ? (a, b) => String(b.created_at || b.id).localeCompare(String(a.created_at || a.id), undefined, {numeric: true}) : srt === 'orders' ? (a, b) => nOrd(b.id) - nOrd(a.id) || String(a.name).localeCompare(String(b.name)) : (a, b) => String(a.name || '').localeCompare(String(b.name || '')));
   if (view() === 'cards') { $('#cus').innerHTML = `<div class="ccards">${r.map(card).join('')}${ME.ro ? '' : '<button type="button" class="ccard ccadd" data-add="customers">+ Add contact</button>'}</div>${r.length ? '' : `<p class="muted" style="margin-top:12px">${S.customers.length ? 'No contacts match.' : 'No contacts yet.'}</p>`}`; return; }
   $('#cus').innerHTML = table('customers', [
    {l:'Name', f:c => `<b>${esc(c.name)}</b>`}, {l:'Phone', f:c => esc(c.phone)}, {l:'City', f:c => esc(c.city)}, {l:'Sizes', f:c => esc(c.sizes)}, {l:'Categories', f:c => (c.lists || []).map(x => `<span class="pill">${esc(x)}</span>`).join(' ')},
    {l:'Orders', n:1, f:c => st(c.id).length}, {l:'Lifetime spend', n:1, f:c => ils(st(c.id).reduce((a, o) => a + toIls(o.total, o.currency), 0))},
    {l:'Notes', f:c => esc(c.notes)}], r, S.customers.length ? 'No customers match.' : 'No customers yet.');
  };
  $('#cq').oninput = draw; ['#cl', '#ccity', '#csort'].forEach(s => $(s) && ($(s).onchange = draw));
  $('#ctabs').onclick = e => { const b = e.target.closest('[data-ctab]'); if (b) { TAB = b.dataset.ctab; draw(); } };
  document.querySelectorAll('[data-cv]').forEach(b => b.onclick = () => { try { localStorage.setItem('al_contacts_view', b.dataset.cv); } catch (e) {} document.querySelectorAll('[data-cv]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); draw(); });
  $('#cus').onclick = e => {
   const rn = e.target.closest('[data-renew]'); if (rn) { renewOpen(rn, +rn.dataset.renew); return; }
   const vb = e.target.closest('[data-cview]'); if (vb) { const c = S.customers.find(x => String(x.id) === vb.dataset.cview); if (c) openView(c); return; }
   if (e.target.closest('[data-cc],[data-mk],[data-add],a,button:not([data-cedit])')) return;
   const cdv = e.target.closest('[data-cedit]') || e.target.closest('.ccard[data-cid]'); if (!cdv) return;
   const c = S.customers.find(x => String(x.id) === (cdv.dataset.cedit || cdv.dataset.cid)); if (c) openForm('customers', c);
  };
  draw(); loadCat();
 },
 bom() { window.dispatchEvent(new CustomEvent('al:bom')); },
 cart() { window.dispatchEvent(new CustomEvent('al:cart')); },
 async changes() {
  const {data, error} = await sb.from('app_changes').select('*').order('created_at', {ascending: false});
  const el = $('#chg'); if (!el) return;
  if (error) { el.innerHTML = `<div class="empty">${esc(error.message)}</div>`; return; }
  const when = t => new Date(t).toLocaleString('en-GB', {day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit'});
  el.innerHTML = data.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Live since</th><th>Change</th><th>Approved by</th><th>Version</th></tr></thead><tbody>${data.map(c => `<tr><td data-l="Live since">${when(c.created_at)}</td><td data-l="Change"><b>${esc(c.title)}</b>${c.details ? `<div class="muted">${esc(c.details)}</div>` : ''}</td><td data-l="Approved by">${esc(c.approved_by || '—')}</td><td data-l="Version" class="muted">${esc(c.version || '')}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">No changes recorded yet.</div>';
 },
 todo() {
  const ts = $('#ts'), tsn = $('#tsn'), tp = $('#tp');
  const tog = () => { const nw = ts.value === '__new'; tsn.hidden = !nw; ts.hidden = nw; tp.hidden = ts.value !== 'Improve web'; };
  ts.onchange = () => { tog(); if (!tsn.hidden) tsn.focus(); }; tog();
  tsn.onblur = () => { if (!tsn.value.trim()) { ts.value = ''; tog(); } };
  tsn.onkeydown = e => { if (e.key === 'Escape') { tsn.value = ''; ts.value = ''; tog(); ts.focus(); } };
  $('#tf').onsubmit = async e => { e.preventDefault(); const v = $('#tn').value.trim(); if (!v) return;
   const sj = ts.value === '__new' ? tsn.value.trim() : ts.value;
   if (ts.value === '__new' && !sj) { toast('Type the new subject first'); return tsn.focus(); }
   const pg = sj === 'Improve web' ? tp.value : '';
   if (sj === 'Improve web' && !pg) { toast('Choose the page first'); return tp.focus(); }
   const {error} = await sb.from('todos').insert({text: v, subject: sj || null, page: pg || null}); if (error) return toast(error.message); await load('todos'); show(); $('#tn').value = ''; $('#ts').value = sj || ''; $('#tsn').value = ''; $('#tsn').hidden = true; $('#ts').hidden = false; $('#tp').value = ''; $('#tp').hidden = sj !== 'Improve web'; $('#tn').focus(); };
 }
};

/* ---------- shell ---------- */
const ic = {
 dashboard:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
 inventory:'<path d="M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8"/>',
 stock:'<circle cx="12" cy="7" r="4"/><circle cx="7" cy="16" r="4"/><circle cx="17" cy="16" r="4"/>',
 catalogue:'<path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>',
 orders:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3h6v3H9zM9 11h6M9 15h6"/>',
 customers:'<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6.3"/>',
 supplier:'<path d="M1 6h13v10H1zM14 10h5l3 3v3h-8M5 19a2 2 0 1 0 0-.1M18 19a2 2 0 1 0 0-.1"/>',
 team:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 todo:'<path d="M10 6h11M10 12h11M10 18h11M3 6l1.5 1.5L7 5M3 12h4M3 18h4"/>',
 changes:'<path d="M12 8v5l3 2M3 12a9 9 0 1 0 3-6.7M3 4v4h4"/>',
 bom:'<path d="M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM9 8h7M9 12h7M9 16h4M7.5 8h.01M7.5 12h.01M7.5 16h.01"/>'};
/* Dec 14 (Albert): "take off supplier tab" — the Supplier page and its data stay (#supplier), only the tab is gone */
const TABS = [['dashboard','Dashboard'],['inventory','Inventory'],['stock','Stock'],['catalogue','Catalogue'],['orders','Orders'],['customers','Contacts'],['team','Team'],['bom','BOM'],['changes','Changes'],['todo','To Do List']];
const drawTabs = () => $('#tabs').innerHTML = TABS.filter(([k]) => allowed(k)).map(([k, l]) => `<a class="tab${k === 'todo' ? ' todo' : ''}" href="#${k}" data-k="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${ic[k]}</svg>${l}</a>`).join('');
drawTabs();

function show() {
  /* a page the person may not see opens their first allowed page instead (Dec 8: Dashboard is a Can see box too) */
  const k = location.hash.slice(1).split('/')[0], key = V[k] && allowed(k) ? k : (TABS.find(([t]) => allowed(t)) || ['todo'])[0];
  document.querySelectorAll('.tab').forEach(t => { const on = t.dataset.k === (key === 'deleted' ? 'inventory' : key); t.classList.toggle('on', on); on ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current'); });
  const keep = document.activeElement && document.activeElement.id;
  const vals = {}; ['q','fc','fa','fk','fz','cur','fs','cq','ts','tsn','tp'].forEach(id => { const el = $('#' + id); if (el) vals[id] = el.value; });
  $('#view').innerHTML = V[key]();
  Object.entries(vals).forEach(([id, v]) => { const el = $('#' + id); if (el) el.value = v; });
  after[key] && after[key]();
  if (keep && $('#' + keep) && keep !== 'tn') $('#' + keep).focus();
  const a = alerts(); $('#badge').hidden = !a.length; $('#badge').textContent = a.length;
}
window.addEventListener('hashchange', show);
/* BOM (Dec 12): read-only view of what bom.js needs. Nothing here can change the app's data. */
window.ALX = Object.freeze({me: () => ({email: ME.email, admin: ME.admin, ro: ME.ro, sees: ME.sees ? ME.sees.slice() : null}), rates: () => ({gold: R.gold, usd: R.usd}),
  items: () => S.items, photo: p => PHOTO[p], signPhotos, head, show, preview: () => !!PV,
  customers: () => S.customers, lists: () => S.contact_lists, load, sb, toast,
  orders: () => S.orders, openForm, allItems: () => S.items, ro: () => ME.ro});   /* Dec 14: cart page */   /* Dec 14: used by bulklists.js */
/* every minute: quietly check for team details sent back, so the bell updates without a refresh */
setInterval(async () => {
  if (!ME.admin || $('#appScreen').hidden) return;
  try {
    const {data, error} = await sb.from('staff').select('email,details_sent_at,details_seen_at');
    if (error || !data) return;
    data.forEach(d => { const z = S.staff.find(x => x.email === d.email); if (z) { z.details_sent_at = d.details_sent_at; z.details_seen_at = d.details_seen_at; } });
    const a = alerts(); $('#badge').hidden = !a.length; $('#badge').textContent = a.length;
  } catch (e) {}
}, 60 * 1000);
/* hide table columns a team member is not allowed to see, e.g. "-Team/Email" in their Can see list */
const hideCols = () => {
  if (!ME.sees) return;
  const k = (location.hash || '#dashboard').slice(1).split(/[/?]/)[0], pg = {team: 'Team', customers: 'Customers', orders: 'Orders', supplier: 'Supplier'}[k] || null;
  if (!pg) return;
  const off = ME.sees.filter(x => x.startsWith('-' + pg + '/')).map(x => x.slice(pg.length + 2).toLowerCase());
  if (!off.length) return;
  document.querySelectorAll('#view table').forEach(t => { const hs = [...t.querySelectorAll('thead th, tr:first-child th')];
    hs.forEach((th, i) => { if (off.includes(th.textContent.trim().toLowerCase())) t.querySelectorAll('tr').forEach(tr => { const c = tr.children[i]; if (c) c.style.display = 'none'; }); }); });
  if (pg === 'Supplier' && off.includes('we owe')) document.querySelectorAll('#view p.muted').forEach(p => { if (/Total owed/.test(p.textContent)) p.style.display = 'none'; });
};
new MutationObserver(() => hideCols()).observe(document.getElementById('view') || document.body, {childList: true, subtree: true});
window.addEventListener('al:detailsSeen', e => { const z = S.staff.find(x => x.email === e.detail); if (z) z.details_seen_at = new Date().toISOString(); const a = alerts(); $('#badge').hidden = !a.length; $('#badge').textContent = a.length; });

$('#view').addEventListener('change', e => {
  const cat = e.target.closest('[data-cat]');
  if (cat) {
    const it = S.items.find(i => i.id === +cat.dataset.cat), on = cat.checked; if (!it) return;
    cat.disabled = true;
    sb.from('items').update({in_catalogue: on}).eq('id', it.id).then(({error}) => {
      cat.disabled = false;
      if (error) { cat.checked = !on; return toast('Could not save: ' + error.message); }
      it.in_catalogue = on; toast(on ? 'Shown in catalogue' : 'Hidden from catalogue');
    });
    return;
  }
  const fi = e.target.closest('[data-file]'); if (!fi || !fi.files[0]) return;
  const it = S.items.find(i => i.id === +fi.dataset.file); if (it) uploadPhoto(it, fi.files[0]);
});
$('#view').addEventListener('click', async e => {
  const add = e.target.closest('[data-add]'); if (add) return openForm(add.dataset.add);
  const ed = e.target.closest('[data-edit]');
  if (ed) { const it = S.items.find(i => i.id === +ed.dataset.edit); if (it) openForm('items', it); return; }
  const sl = e.target.closest('[data-sl]'); if (sl) return slide(sl.closest('.im'), +sl.dataset.sl);
  const im = e.target.closest('[data-img]');
  if (im) { const fi = $(`[data-file="${im.dataset.img}"]`); if (fi) fi.click(); return; }
  const bin = e.target.closest('[data-bin]');
  if (bin) {
    if (bin.classList.contains('ib2')) { if (!confirm('Are you sure? This moves the product to Recently Deleted.')) return; }
    else if (bin.dataset.sure !== '1') { bin.dataset.sure = '1'; bin.classList.add('sure'); bin.title = 'Click again to delete'; toast('Click the bin again to delete'); return; }
    const {error} = await sb.from('items').update({deleted_at: new Date().toISOString()}).eq('id', +bin.dataset.bin);
    if (error) return toast(error.message);
    await load('items'); toast('Moved to Recently Deleted'); return show();
  }
  const adj = e.target.closest('[data-adj]');
  if (adj) {
    const it = S.items.find(i => i.id === +adj.dataset.adj), d = +adj.dataset.d, nq = Math.max(0, it.qty + d);
    if (nq === it.qty) return;
    const {error} = await sb.from('items').update({qty: nq}).eq('id', it.id);
    if (error) return toast(error.message);
    await sb.from('stock_moves').insert({direction: d > 0 ? 'In' : 'Out', item: it.sku, qty: '1', reason: 'Manual adjustment'});
    await Promise.all([load('items'), load('stock_moves')]); return show();
  }
  const rs = e.target.closest('[data-restore]');
  if (rs) { const {error} = await sb.from('items').update({deleted_at: null}).eq('id', +rs.dataset.restore); if (error) return toast(error.message); await load('items'); toast('Restored'); return show(); }
  const pg = e.target.closest('[data-purge]');
  if (pg) { if (pg.dataset.sure !== '1') { pg.dataset.sure = '1'; pg.textContent = 'Click again to confirm'; return; }
    const {error} = await sb.from('items').delete().eq('id', +pg.dataset.purge); if (error) return toast(error.message); await load('items'); toast('Deleted forever'); return show(); }
  const td = e.target.closest('[data-td]');
  if (td) { await sb.from('todos').update({done: td.checked}).eq('id', +td.dataset.td); await load('todos'); return show(); }
  const tsb = e.target.closest('[data-tsub]');
  if (tsb) { TSUB = tsb.dataset.tsub; show(); const ts = $('#ts'); if (ts) { ts.value = TSUB; ts.hidden = false; $('#tsn').hidden = true; $('#tp').hidden = TSUB !== 'Improve web'; } return; }
  const tdel = e.target.closest('[data-tdel]');
  if (tdel) { await sb.from('todos').delete().eq('id', +tdel.dataset.tdel); await load('todos'); return show(); }
  const row = e.target.closest('tr.row');
  if (row) {
    const t = row.dataset.t, k = E[t].key || 'id';
    if (t === 'staff' && !ME.owner) return toast('Only the owner or an Admin can edit the team');
    const r = S[t].find(x => String(x[k]) === row.dataset.id);
    if (r) openForm(t, r);
  }
});

/* ---------- rates ---------- */
async function loadRates(fresh) {
  const b = $('#refresh'); b.classList.add('spin');
  try {
    const r = await fetch('/api/rates' + (fresh ? '?t=' + Math.floor(Date.now() / 60000) : ''));
    const d = await r.json();
    if (d.fx) { R.usd = d.fx.usd_ils; R.gbp = d.fx.gbp_ils;
      $('#rUsd').textContent = '₪' + R.usd.toFixed(3); $('#rGbp').textContent = R.gbp ? '₪' + R.gbp.toFixed(4) : '—';
      $('#dUsd').textContent = $('#dGbp').textContent = fmtDay(d.fx.date); }
    /* Gold (Albert, Dec 10): keep the last good price on this device; if no source answers, show it with its date instead of an empty box */
    let g = d.gold, last = false;
    if (g) { try { localStorage.setItem('al_gold_last', JSON.stringify(g)); } catch (e) {} }
    else { try { g = JSON.parse(localStorage.getItem('al_gold_last') || 'null'); last = !!g; } catch (e) { g = null; } }
    if (g && g.usd_per_g > 0) { R.gold = g.usd_per_g; $('#rGold').textContent = '$' + R.gold.toFixed(2) + ' / g';
      const t = new Date(g.at); $('#dGold').textContent = (last ? 'Last price · ' : '') + t.toLocaleDateString('en-GB', {day:'2-digit', month:'short', year:'numeric'}) + ', ' + t.toLocaleTimeString('en-GB', {hour:'2-digit', minute:'2-digit'}); }
    const errs = (d.errors || []).filter(x => !(x === 'gold' && last));
    if (last) toast('Live gold price unavailable, showing the last price');
    if (errs.length) toast('Some rates could not be loaded: ' + errs.join(', '));
  } catch (e) { toast('Rates unavailable right now'); }
  b.classList.remove('spin');
}
$('#refresh').onclick = async () => { await Promise.all([loadRates(true), loadAll()]); show(); toast('Updated'); };
$('#bell').onclick = e => {
  e.stopPropagation(); const p = $('#pop'), open = p.hidden;
  const a = alerts(); p.innerHTML = a.length ? `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>` : '<p class="muted">No notifications.</p>';
  p.hidden = !open; $('#bell').setAttribute('aria-expanded', open);
};
/* Inventory card: ▶ 360° opens the piece's video (Albert, Dec 12) */
document.addEventListener('click', async e => {
  const b = e.target.closest('.mc .v3i'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const v = b.dataset.v3i; let url = /^(\/|https?:)/.test(v) ? v : '';
  if (!url) { try { const {data} = await sb.storage.from(BUCKET).createSignedUrl(v, 60 * 60); url = data && data.signedUrl; } catch (x) {} }
  if (!url) { toast('Video not available'); return; }
  const d = document.createElement('dialog'); d.className = 'v3d';
  d.innerHTML = `<div class="vh"><span>${esc(b.dataset.v3n)} · 360°</span><button type="button" aria-label="Close">×</button></div><video src="${esc(url)}" autoplay loop muted playsinline controls></video>`;
  document.body.appendChild(d); const close = () => { d.close(); d.remove(); };
  d.querySelector('button').onclick = close; d.addEventListener('click', ev => { if (ev.target === d) close(); }); d.addEventListener('close', () => d.remove());
  d.showModal();
}, true);
document.addEventListener('click', e => { if (!e.target.closest('#pop')) { $('#pop').hidden = true; $('#bell').setAttribute('aria-expanded', 'false'); } });

/* ---------- auth ---------- */
const screens = id => ['loginScreen','noAccess','appScreen','resetScreen'].forEach(s => $('#' + s).hidden = s !== id);
let signup = false;
$('#lMode').onclick = () => { signup = !signup; $('#lBtn').textContent = signup ? 'Create password' : 'Sign in';
  $('#lMode').textContent = signup ? 'Already have a password? Sign in' : 'First time here? Create your password';
  $('#loginTitle').textContent = signup ? 'Management · create your password' : 'Management · sign in';
  $('#lPass').autocomplete = signup ? 'new-password' : 'current-password'; $('#lErr').textContent = ''; };
$('#loginForm').onsubmit = async e => {
  e.preventDefault(); $('#lErr').textContent = ''; $('#lBtn').disabled = true;
  const email = $('#lEmail').value.trim().toLowerCase(), password = $('#lPass').value;
  try {
    if (signup) {
      const {data, error} = await sb.auth.signUp({email, password, options: {emailRedirectTo: location.origin}});
      if (error) throw error;
      if (!data.session) { $('#lErr').style.color = 'var(--green)'; $('#lErr').textContent = 'Check your inbox and click the confirmation link, then come back here and sign in.'; $('#lMode').click(); $('#lErr').style.color = ''; }
    } else {
      const {error} = await sb.auth.signInWithPassword({email, password});
      if (error) throw error;
    }
  } catch (err) { $('#lErr').textContent = err.message; }
  $('#lBtn').disabled = false;
};
$('#lForgot').onclick = async () => {
  const email = $('#lEmail').value.trim().toLowerCase();
  if (!email) { $('#lErr').textContent = 'Type your email above first, then click "Forgot password?" again.'; $('#lEmail').focus(); return; }
  const {error} = await sb.auth.resetPasswordForEmail(email, {redirectTo: location.origin});
  $('#lErr').style.color = error ? '' : 'var(--green)';
  $('#lErr').textContent = error ? error.message : 'We sent a reset link to ' + email + '. Open it on this device to choose a new password.';
};
$('#resetForm').onsubmit = async e => {
  e.preventDefault(); $('#rErr').textContent = ''; $('#rBtn').disabled = true;
  const {data, error} = await sb.auth.updateUser({password: $('#rPass').value});
  $('#rBtn').disabled = false;
  if (error) { $('#rErr').textContent = error.message; return; }
  recovering = false; history.replaceState(null, '', location.pathname); toast('Password saved'); boot(data.user ? (await sb.auth.getSession()).data.session : null);
};
const signOut = async () => { await sb.auth.signOut(); };
$('#out').onclick = signOut; $('#naOut').onclick = signOut;

function previewBar(p) {
  const perm = p.is_owner || p.permission === 'Admin' ? 'Admin' : (p.permission || (p.view_only ? 'View only' : 'Edit'));
  const sees = p.is_owner || perm === 'Admin' ? 'everything' : (Array.isArray(p.can_see) && p.can_see.length ? p.can_see.join(', ') : 'nothing ticked (To Do List only)');
  const bar = document.createElement('div'); bar.id = 'pvBar'; bar.setAttribute('role', 'status');
  bar.innerHTML = `<span>You are viewing the app as <b>${esc(p.name || p.email)}</b> · ${esc(perm)} · Can see: ${esc(sees)}. Nothing can be changed in this mode.</span><button type="button" id="pvExit">Exit preview</button>`;
  document.querySelector('#appScreen > header').prepend(bar);
  document.body.classList.add('pv');
  $('#pvExit').onclick = () => { try { sessionStorage.removeItem(VA_KEY); } catch (e) {} location.hash = '#team'; location.reload(); };
}
let booted = false;
async function boot(session) {
  if (!session) { booted = false; return screens('loginScreen'); }
  if (recovering) return screens('resetScreen');
  if (booted) return; booted = true;
  ME.email = (session.user.email || '').toLowerCase();
  const {data: ok} = await sb.rpc('is_staff');
  if (!ok) { $('#naEmail').textContent = ME.email; booted = false; return screens('noAccess'); }
  screens('appScreen');
  await Promise.all([loadAll(), loadRates(false)]);
  const me = S.staff.find(s => s.email === ME.email) || {};
  ME.admin = ME.owner = !!(me.is_owner || me.permission === 'Admin');
  /* "View as": only an Admin can use it; the app then follows that person's settings */
  const va = viewAs(), who = ME.admin && va ? S.staff.find(s => s.email === va) : null;
  if (va && !who) { try { sessionStorage.removeItem(VA_KEY); } catch (e) {} if (ME.admin || va) { location.reload(); return; } }
  const u = who || me;
  if (who) ME.admin = ME.owner = !!(who.is_owner || who.permission === 'Admin');
  ME.ro = !ME.admin && !!u.view_only;
  /* Dec 8: nothing ticked under "Can see" = To Do List only; the Dashboard has its own box */
  ME.sees = ME.admin ? null : (Array.isArray(u.can_see) ? u.can_see : []);
  if (who) { PV = who; Object.keys(E).forEach(t => { S[t] = pvKeep(t, S[t]); }); S.deletedItems = pvKeep('items', S.deletedItems || []); previewBar(who); }
  document.body.classList.toggle('adm', ME.admin);
  document.body.classList.toggle('ro', ME.ro);
  document.body.classList.toggle('no-rfid', !!ME.sees && !ME.sees.includes('RFID scan'));
  /* Inventory parts switched off for this person in Team > Can see > Inventory */
  [['Catalogue', {'Filters': 'h-cfil', 'Prices selector': 'h-ccur', 'Prices': 'h-cpr', 'Add to cart': 'h-ccart'}], ['Orders', {'Order requests': 'h-oreq', 'New order': 'h-onew'}],
   ['Customers', {'Add customer': 'h-cuadd', 'Edit': 'h-cuedit'}], ['Supplier', {'Add supplier': 'h-suadd'}], ['To Do List', {'Checklist tab': 'h-tcl', 'People': 'h-tppl', 'Edit lists': 'h-tedl', 'New checklist': 'h-tnew'}]]
    .forEach(([pg, m]) => Object.entries(m).forEach(([p, c]) => document.body.classList.toggle(c, !!ME.sees && ME.sees.includes('-' + pg + '/' + p))));
  Object.entries({'Summary cards': 'h-ssum', 'Raw materials': 'h-sraw', 'Movements': 'h-smov', 'Scan RFID': 'h-sscan', 'Add Item': 'h-sadd', 'Scan to find': 'h-sfind'}).forEach(([p, c]) => document.body.classList.toggle(c, !!ME.sees && ME.sees.includes('-Stock/' + p)));
  Object.entries({'New Product': 'h-newp', 'Show in catalogue': 'h-cat', 'Add to cart': 'h-cart', 'Edit': 'h-edit', 'Photos': 'h-cam', 'Delete': 'h-bin'}).forEach(([p, c]) => document.body.classList.toggle(c, !!ME.sees && ME.sees.includes('-Inventory/' + p)));
  drawTabs();
  show();
}
sb.auth.onAuthStateChange((ev, session) => { if (ev === 'PASSWORD_RECOVERY') recovering = true; setTimeout(() => boot(session), 0); });
setInterval(() => { if (!$('#appScreen').hidden) loadRates(false).then(() => { if (location.hash.slice(1) === 'dashboard' || !location.hash) show(); }); }, 10 * 60 * 1000);
}
