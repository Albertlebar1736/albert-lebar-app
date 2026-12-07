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
  bar.innerHTML = `<button type="button" class="on" data-all>All</button>${opt('cat', 'Catalogue', uniq('cat'))}${opt('tt', 'Description', uniq('tt'), plural)}${opt('sz', 'Size', uniq('sz').sort((a, b) => a.localeCompare(b, undefined, {numeric: true})))}`;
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
  /* Filter: All, Catalogue, Description, Size, same as the customer catalogue (c.html) */
  const grid = pv.querySelector('.pvgrid');
  if (grid && !pv.querySelector('.fb')) buildFilter(grid);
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
