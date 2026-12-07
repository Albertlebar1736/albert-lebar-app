/* ---------- Catalogue Preview tab: real photos, same design as the customer catalogue (c.html) ---------- */
(() => {
if (!window.supabase) return;
const db = window.supabase.createClient('https://fwzholwhnxgzjnrtidhv.supabase.co', 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-');
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const ONE = {Rings:'Ring',Necklaces:'Necklace',Earrings:'Earrings',Bracelets:'Bracelet',Bangles:'Bangle',Pendants:'Pendant',Chains:'Chain'};
const title = i => ONE[i.category] || i.category || 'Piece';
const metal = i => [i.karat, i.color ? i.color + ' gold' : ''].filter(Boolean).join(' ');
document.head.insertAdjacentHTML('beforeend', `<style>
.cpv{background:#fbfaf6;border:1px solid #e7e2d6;border-radius:6px;color:#141414;font:400 17px/1.6 'Cormorant Garamond',Georgia,serif;margin-top:4px}
.cpv header{text-align:center;padding:28px 20px 24px;border:0;border-bottom:1px solid #e7e2d6;background:transparent}
.cpv .lg{font-weight:700;font-size:clamp(31px,5.4vw,40px);line-height:1.1;letter-spacing:.14em;text-transform:uppercase;margin:0;color:#000}
.cpv .tg{font-weight:500;letter-spacing:2px;text-transform:uppercase;color:#9C814D;margin:16px 0 0;line-height:1.4}
.cpv .tg span{display:block;font-size:12px}.cpv .tg span+span{font-size:10px;margin-top:4px}
.cpv .rl{width:40px;height:1px;background:#9C814D;border:0;margin:18px auto}
.cpv .fr{font-weight:500;font-style:italic;font-size:clamp(22px,2.4vw,26px);line-height:1.3;margin:0;color:#000}
.cpv .bd{padding:24px 20px 48px}
.cpv .ct{font:400 14px Inter,system-ui,sans-serif;color:#6b6b6b;margin:0 0 16px}
.cpv .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:28px}
.cpv .cd{background:#fff;border:1px solid #e7e2d6;border-radius:4px;overflow:hidden;display:flex;flex-direction:column}
.cpv .ph{aspect-ratio:1/1;background:#fff;display:flex;align-items:center;justify-content:center}
.cpv .ph img{width:86%;height:86%;object-fit:contain}
.cpv .no{font:500 12px Inter,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#6b6b6b}
.cpv .tx{padding:18px 22px 24px;border-top:1px solid #e7e2d6;text-align:center}
.cpv .tx h3{font-weight:600;font-size:26px;line-height:1.2;margin:0}
.cpv .cdz{font:500 12px Inter,system-ui,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#6b6b6b;margin-top:4px}
.cpv .dt{font-size:17px;color:#3a3a3a;margin-top:10px}
.cpv .pr{font-weight:500;font-size:21px;margin-top:12px;color:#9a7b2f}
.cpv .ask{font-style:italic;font-size:17px;margin-top:12px;color:#6b6b6b}
.cpv .fb{display:grid;grid-template-columns:minmax(180px,2fr) repeat(4,minmax(120px,1fr));gap:12px;margin:0 0 18px;align-items:end;font-family:Inter,system-ui,sans-serif}
.cpv .fb label{display:grid;gap:4px;font-size:12px;color:#6b6b6b}
.cpv .fb input,.cpv .fb select{min-height:42px;border:1px solid #e7e2d6;border-radius:8px;background:#fff;padding:0 10px;font:400 15px Inter,system-ui,sans-serif;color:#141414}
@media(max-width:800px){.cpv .fb{grid-template-columns:1fr 1fr}.cpv .fb .q{grid-column:1/-1}}
.cpv .ms{text-align:center;color:#6b6b6b;font-size:20px;padding:60px 20px}
</style>`);
let ITEMS = null, at = 0, URLS = {};
const loadItems = async () => {
  if (ITEMS && Date.now() - at < 60000) return ITEMS;
  const all = [];
  for (let i = 0; i < 20; i++) {
    const {data, error} = await db.from('items').select('id,sku,category,karat,color,stones,size,price,photo_path,catalogue,audience').eq('in_catalogue', true).is('deleted_at', null).order('sku').range(i * 1000, i * 1000 + 999);
    if (error || !data) break;
    all.push(...data);
    if (data.length < 1000) break;
  }
  ITEMS = all; at = Date.now();
  return all;
};
const sign = async paths => {
  const need = [...new Set(paths.filter(p => p && !URLS[p]))];
  for (let k = 0; k < need.length; k += 300) {
    const {data} = await db.storage.from('item-photos').createSignedUrls(need.slice(k, k + 300), 60 * 60 * 6);
    (data || []).forEach(d => { if (d.signedUrl) URLS[d.path] = d.signedUrl; });
  }
};
/* currency rates: read them from the header the app already fills */
const rate = id => { const t = (document.getElementById(id) || {}).textContent || ''; const n = parseFloat(t.replace(/[^\d.]/g, '')); return n > 0 ? n : null; };
const money = (p, cur) => {
  const R = {usd: rate('rUsd'), gbp: rate('rGbp')};
  if (cur === 'USD' && R.usd) return '$' + Math.round(p / R.usd).toLocaleString('en-US');
  if (cur === 'GBP' && R.gbp) return '£' + Math.round(p / R.gbp).toLocaleString('en-US');
  return '₪' + Math.round(p).toLocaleString('en-US');
};
const card = (i, cur) => `<article class="cd"><div class="ph">${URLS[i.photo_path] ? `<img src="${h(URLS[i.photo_path])}" alt="${h(title(i))}" loading="lazy">` : '<span class="no">Photo on request</span>'}</div>
<div class="tx"><h3>${h(title(i))}</h3><div class="cdz">${h(i.sku)}</div>${[metal(i), i.stones, i.size ? 'Size ' + i.size : ''].filter(Boolean).map(x => `<div class="dt">${h(x)}</div>`).join('')}${Number(i.price) > 0 ? `<div class="pr">${money(Number(i.price), cur)}</div>` : '<div class="ask">Price on request</div>'}</div></article>`;
let token = 0;
const F = {q: '', k: '', c: '', a: '', z: ''};
const opts = (vals, all) => `<option value="">${all}</option>` + vals.map(v => `<option${v ? '' : ' value=""'}>${h(v)}</option>`).join('');
const uniq = (arr, num) => [...new Set(arr.filter(Boolean))].sort((x, y) => num ? String(x).localeCompare(String(y), undefined, {numeric: true}) : String(x).localeCompare(String(y)));
const match = i => (!F.k || (i.catalogue || 'Lebar') === F.k) && (!F.c || i.category === F.c) && (!F.a || (i.audience || 'Hidden') === F.a) && (!F.z || String(i.size) === F.z)
  && (!F.q || [i.sku, title(i), i.stones, i.karat, i.color].join(' ').toLowerCase().includes(F.q));
const drawGrid = (g, items, cur) => {
  const r = items.filter(match), box = g.querySelector('.res'); if (!box) return;
  box.innerHTML = `<p class="ct">${r.length === items.length ? `${items.length} pieces are marked “Show in catalogue”. This is how they look to a customer.` : `Showing ${r.length} of ${items.length} pieces.`}</p>${r.length ? `<div class="gr">${r.map(i => card(i, cur)).join('')}</div>` : '<p class="ms">No pieces match.</p>'}`;
};
const render = async g => {
  const my = ++token;
  const cur = (document.getElementById('cur') || {}).value || 'ILS';
  const shell = body => `<div class="cpv" data-cpv="1"><header><p class="lg">Albert Lebar</p><p class="tg"><span>Fine Jewellery</span><span>Diamond Exchange · Ramat Gan</span></p><hr class="rl"><p class="fr">Exclusively Selected for You</p></header><div class="bd">${body}</div></div>`;
  if (!g.querySelector('[data-cpv]')) g.innerHTML = shell('<p class="ms">Loading the catalogue…</p>');
  const items = await loadItems();
  if (my !== token || !g.isConnected) return;
  await sign(items.map(i => i.photo_path));
  if (my !== token || !g.isConnected) return;
  if (!items.length) { g.innerHTML = shell('<p class="ms">No pieces are marked “Show in catalogue” yet.</p>'); return; }
  g.innerHTML = shell(`<div class="fb"><label class="q">Search by code or description<input type="search" data-f="q" autocomplete="off" value="${h(F.q)}"></label>
   <label>Internal reference<select data-f="k">${opts(uniq(items.map(i => i.catalogue || 'Lebar')), 'All')}</select></label>
   <label>Type<select data-f="c">${opts(uniq(items.map(i => i.category)), 'All types')}</select></label>
   <label>Customer type<select data-f="a">${opts(uniq(items.map(i => i.audience || 'Hidden')), 'All customer types')}</select></label>
   <label>Size<select data-f="z">${opts(uniq(items.map(i => i.size && String(i.size)), true), 'All sizes')}</select></label></div><div class="res"></div>`);
  g.querySelectorAll('[data-f]').forEach(el => { if (el.tagName === 'SELECT') el.value = F[el.dataset.f]; el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => { F[el.dataset.f] = el.dataset.f === 'q' ? el.value.trim().toLowerCase() : el.value; drawGrid(g, items, cur); }); });
  drawGrid(g, items, cur);
};
const watch = new MutationObserver(() => { const g = document.getElementById('catg'); if (g && !g.querySelector('[data-cpv]')) render(g); });
const hook = () => {
  const g = document.getElementById('catg');
  if (!g || g.dataset.cpvHook) return;
  g.dataset.cpvHook = '1';
  watch.observe(g, {childList: true});
  render(g);
};
const view = document.getElementById('view');
if (view) new MutationObserver(hook).observe(view, {childList: true});
hook();
})();
