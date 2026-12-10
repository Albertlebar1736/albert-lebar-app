/* ---------- Catalogue preview header: same as the customer catalogue (c.html) ---------- */
(() => {
const pv = document.getElementById('pvDlg');
if (!pv) return;
document.head.insertAdjacentHTML('beforeend', `<style>
#pvDlg header{background:transparent!important;padding:28px 20px 24px!important}
#pvDlg .pvlogo{font-weight:700;font-size:clamp(31px,5.4vw,40px)!important;line-height:1.1;color:#000;font-family:'Cormorant Garamond',Georgia,serif}
#pvDlg .pvtag{font-weight:500!important;letter-spacing:2px!important;color:#9C814D!important;margin:16px 0 0!important;line-height:1.4;font-size:12px}
#pvDlg .pvtag span{display:block;font-size:12px}#pvDlg .pvtag span+span{font-size:10px;margin-top:4px}
#pvDlg .pvrule{width:40px;height:1px;background:#9C814D;border:0;margin:18px auto}
#pvDlg .pvfor{font-weight:500;font-style:italic;font-size:clamp(22px,2.4vw,26px)!important;line-height:1.3;margin:0!important;color:#000}
#pvDlg main{padding-top:24px!important}
#pvDlg .fb{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:10px;margin:0 0 24px}
#pvDlg .fb button{min-height:44px;padding:0 22px;border:1px solid #e7e2d6;border-radius:999px;background:#fff;font:500 14px Inter,system-ui,sans-serif;letter-spacing:.04em;color:#141414;cursor:pointer}
#pvDlg .fb button.on{background:#141414;color:#fff;border-color:#141414}
#pvDlg .fb select{min-height:44px;min-width:160px;padding:0 36px 0 16px;border:1px solid #e7e2d6;border-radius:999px;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%23141414' stroke-width='1.6'%3E%3Cpath d='M1 1.5l5 5 5-5'/%3E%3C/svg%3E") no-repeat right 14px center;-webkit-appearance:none;appearance:none;font:500 14px Inter,system-ui,sans-serif;letter-spacing:.04em;color:#141414;cursor:pointer}
#pvDlg .fb select.set{border-color:#141414}
#pvDlg .fe{text-align:center;color:#6b6b6b;font-size:19px;padding:40px 20px;grid-column:1/-1}
#pvDlg .pvcard[hidden]{display:none}
/* Dec 9: the preview is the real customer page (c.html) in a frame, so it always looks exactly like what the customer sees */
#pvDlg.pvf{display:flex;flex-direction:column;overflow:hidden}
#pvDlg.pvf:not([open]){display:none}
#pvDlg.pvf .pvx{position:absolute;top:2px;right:10px;float:none;margin:0;width:32px;height:32px;font-size:20px}
#pvDlg.pvf .pvbar{flex:none;padding-right:56px}
#pvDlg.pvf iframe{flex:1;width:100%;border:0;background:#fbfaf6;display:block}
</style>`);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const plural = t => /s$/i.test(t) ? t : t + 's';
let db = null;
const catOf = async skus => {
  try {
    if (!db && window.supabase) db = window.supabase.createClient('https://fwzholwhnxgzjnrtidhv.supabase.co', 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-');
    const m = {};
    for (let k = 0; k < skus.length; k += 200) {
      const {data} = await db.from('items').select('sku,catalogue').in('sku', skus.slice(k, k + 200)).is('deleted_at', null);
      (data || []).forEach(r => { m[r.sku] = r.catalogue || 'Lebar'; });
    }
    return m;
  } catch (e) { return {}; }
};
async function buildFilter(grid) {
  const cards = [...grid.querySelectorAll('.pvcard')];
  if (!cards.length) return;
  const bar = document.createElement('div');
  bar.className = 'fb'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Filter');
  grid.before(bar);
  cards.forEach(c => {
    c.dataset.tt = (c.querySelector('h3') || {}).textContent || '';
    c.dataset.sku = (c.querySelector('.pvcode') || {}).textContent || '';
    const sz = [...c.querySelectorAll('.pvdet')].map(x => x.textContent).find(x => /^Size /.test(x));
    c.dataset.sz = sz ? sz.slice(5) : '';
  });
  const cat = await catOf(cards.map(c => c.dataset.sku));
  cards.forEach(c => { c.dataset.cat = cat[c.dataset.sku] || ''; });
  const uniq = k => [...new Set(cards.map(c => c.dataset[k]).filter(Boolean))];
  const opt = (k, label, vals, show) => `<select data-k="${k}" aria-label="${label}"><option value="">${label}</option>${vals.map(v => `<option value="${esc(v)}">${esc(show ? show(v) : v)}</option>`).join('')}</select>`;
  bar.innerHTML = `<button type="button" class="on" data-all>All</button>${opt('cat', 'Internal reference', uniq('cat'))}${opt('tt', 'Description', uniq('tt'), plural)}${opt('sz', 'Size', uniq('sz').sort((a, b) => a.localeCompare(b, undefined, {numeric: true})))}`;
  const fe = document.createElement('p'); fe.className = 'fe'; fe.hidden = true; fe.textContent = 'No pieces match. Press All to see everything.'; grid.appendChild(fe);
  const sels = [...bar.querySelectorAll('select')];
  const run = () => {
    let n = 0;
    cards.forEach(c => { c.hidden = sels.some(s => s.value && c.dataset[s.dataset.k] !== s.value); if (!c.hidden) n++; });
    sels.forEach(s => s.classList.toggle('set', !!s.value));
    bar.querySelector('[data-all]').classList.toggle('on', sels.every(s => !s.value));
    fe.hidden = n > 0;
  };
  bar.onchange = run;
  bar.querySelector('[data-all]').onclick = () => { sels.forEach(s => s.value = ''); run(); };
}
const fix = () => {
  const tag = pv.querySelector('header .pvtag');
  if (tag && !tag.querySelector('span')) {
    tag.innerHTML = '<span>Fine Jewellery</span><span>Diamond Exchange · Ramat Gan</span>';
    tag.insertAdjacentHTML('afterend', '<hr class="pvrule">');
  }
  const f = pv.querySelector('header .pvfor');
  if (f && /^Selected for /.test(f.textContent)) f.textContent = 'Exclusively ' + f.textContent;
  /* Dec 9: show the real customer page with the picked pieces */
  if (!pv.querySelector('iframe[data-pvf]') && pv.querySelector('header')) frame();
};
const frame = async () => {
  const cards = [...pv.querySelectorAll('.pvcard')];
  const f = pv.querySelector('header .pvfor'), name = f ? f.textContent.replace(/^(Exclusively )?Selected for /, '') : '';
  const prices = !!(document.getElementById('ctP') || {}).checked;
  const base = cards.map(c => ({sku: ((c.querySelector('.pvcode') || {}).textContent || '').trim(), title: (c.querySelector('h3') || {}).textContent || '', photo: (c.querySelector('.pvph img') || {}).src || null, metal: (c.querySelector('.pvdet') || {}).textContent || ''})).filter(b => b.sku);
  const m = {};
  try {
    if (!db && window.supabase) db = window.supabase.createClient('https://fwzholwhnxgzjnrtidhv.supabase.co', 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-');
    const skus = base.map(b => b.sku);
    for (let k = 0; k < skus.length; k += 200) {
      const {data} = await db.from('items').select('sku,category,karat,color,weight_g,stones,dia_ct,dia_pcs,dia_quality,size,price,photos,video,catalogue').in('sku', skus.slice(k, k + 200)).is('deleted_at', null);
      (data || []).forEach(r => { m[r.sku] = r; });
    }
  } catch (e) {}
  const items = base.map(b => { const r = m[b.sku] || {}; return {sku: b.sku, title: b.title, photo: b.photo, metal: b.metal, stones: r.stones || '', size: r.size || '', price: r.price || null, photos: r.photos || [], video: r.video || null, brand: r.catalogue || null, category: r.category || null, karat: r.karat || null, color: r.color || null, weight_g: r.weight_g, dia_ct: r.dia_ct, dia_pcs: r.dia_pcs, dia_quality: r.dia_quality}; });
  const cat = {ok: true, customer_name: name, show_prices: prices, items};
  [...pv.children].forEach(el => { if (!el.matches('.pvx,.pvbar')) el.remove(); });
  pv.classList.add('pvf');
  const fr = document.createElement('iframe'); fr.dataset.pvf = '1'; fr.title = 'Customer catalogue preview'; fr.src = '/c.html?preview=1';
  const on = e => { if (e.origin === location.origin && e.source === fr.contentWindow && e.data && e.data.type === 'al-preview-ready') { fr.contentWindow.postMessage({type: 'al-preview', cat}, location.origin); window.removeEventListener('message', on); } };
  window.addEventListener('message', on);
  pv.appendChild(fr);
};
new MutationObserver(fix).observe(pv, {childList: true});
})();

/* ---------- "Create catalogue" button in Edit customer: open-book icon (Albert, Dec 6) ---------- */
(() => {
const form = document.getElementById('dlgForm');
if (!form) return;
const BOOK = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg>';
const swap = () => { const b = form.querySelector('#mkCat'); if (b && !b.dataset.book) { b.dataset.book = '1'; b.innerHTML = BOOK; } };
new MutationObserver(swap).observe(form, {childList: true, subtree: true});
})();

/* ---------- Edit product: SKU is locked (Albert, Dec 7). New product: SKU is typed once. ---------- */
(() => {
const form = document.getElementById('dlgForm');
if (!form) return;
const lock = () => { const h = form.querySelector('h2'), s = form.querySelector('#f_sku'); if (h && s && /^Edit /.test(h.textContent) && !s.readOnly) { s.readOnly = true; s.title = 'The SKU cannot be changed'; } };
new MutationObserver(lock).observe(form, {childList: true});
})();

/* ---------- More photos per piece in the in-app previews (Catalogue tab + customer preview), same as c.html (Albert, Dec 7) ---------- */
(() => {
if (!window.supabase) return;
const db = window.supabase.createClient('https://fwzholwhnxgzjnrtidhv.supabase.co', 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-');
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
document.head.insertAdjacentHTML('beforeend', `<style>
.thm{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;padding:10px 12px 0;background:#fff}
.thm button{width:46px;height:46px;padding:2px;border:1px solid #e7e2d6;border-radius:4px;background:#fff;cursor:pointer}
.thm button.on{border-color:#141414}
.thm img{width:100%;height:100%;object-fit:contain;display:block}
</style>`);
const SETS = [['#pvDlg .pvcard', '.pvph', '.pvcode'], ['.cpv .cd', '.ph', '.cdz']];
let busy = false;
const run = async () => {
  if (busy) { later(); return; } busy = true;
  try {
    const cards = [];
    SETS.forEach(([c, ph, code]) => document.querySelectorAll(c).forEach(el => { if (!el.dataset.thm) { const p = el.querySelector(ph), k = el.querySelector(code); if (p && k) { el.dataset.thm = '1'; cards.push({el, p, sku: k.textContent.trim()}); } } }));
    if (!cards.length) return;
    const skus = [...new Set(cards.map(c => c.sku))], photos = {};
    for (let k = 0; k < skus.length; k += 200) {
      const {data} = await db.from('items').select('sku,photos').in('sku', skus.slice(k, k + 200)).is('deleted_at', null);
      (data || []).forEach(r => { if (r.photos && r.photos.length) photos[r.sku] = r.photos; });
    }
    const paths = [...new Set([].concat(...Object.values(photos)))], url = {};
    if (!paths.length) return;
    const {data} = await db.storage.from('item-photos').createSignedUrls(paths, 60 * 60 * 6);
    (data || []).forEach(d => { if (d.signedUrl) url[d.path] = d.signedUrl; });
    cards.forEach(({el, p, sku}) => {
      if (!photos[sku]) return;
      const img = p.querySelector('img'), list = [img ? img.src : null, ...photos[sku].map(x => url[x])].filter(Boolean);
      if (!img && list[0]) p.innerHTML = `<img src="${h(list[0])}" alt="">`;
      if (list.length < 2) return;
      const box = document.createElement('div'); box.className = 'thm';
      box.innerHTML = list.map((u, n) => `<button type="button" data-tu="${h(u)}"${n ? '' : ' class="on"'} aria-label="Photo ${n + 1}"><img src="${h(u)}" alt="" loading="lazy"></button>`).join('');
      box.onclick = e => { const b = e.target.closest('[data-tu]'); if (!b) return; box.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); p.innerHTML = `<img src="${h(b.dataset.tu)}" alt="">`; };
      p.after(box);
    });
  } finally { busy = false; }
};
let t = null;
const later = () => { clearTimeout(t); t = setTimeout(run, 300); };
const obs = new MutationObserver(later);
['pvDlg', 'view'].forEach(id => { const el = document.getElementById(id); if (el) obs.observe(el, {childList: true, subtree: true}); });
})();
