/* ---------- Brands (catalogues): every brand in the inventory appears in every list ---------- */
(() => {
if (!window.supabase) return;
const db = window.supabase.createClient('https://fwzholwhnxgzjnrtidhv.supabase.co', 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-');
const BASE = ['Lebar', 'Van Cleef'];
let BRANDS = BASE.slice(), at = 0, busy = null;
const load = () => {
  if (Date.now() - at < 60000) return Promise.resolve(BRANDS);
  if (busy) return busy;
  const page = async () => { const all = []; for (let i = 0; i < 20; i++) { const {data, error} = await db.from('items').select('catalogue').not('catalogue', 'is', null).range(i * 1000, i * 1000 + 999); if (error || !data) return all.length ? all : null; all.push(...data); if (data.length < 1000) break; } return all; };
  busy = page().then(data => {
    busy = null;
    if (!data) return BRANDS;
    at = Date.now();
    const s = new Set(data.map(r => r.catalogue).filter(Boolean));
    BRANDS = [...BASE, ...[...s].filter(b => !BASE.includes(b)).sort((a, b) => a.localeCompare(b))];
    return BRANDS;
  }, () => { busy = null; return BRANDS; });
  return busy;
};
const fill = sel => {
  if (!sel) return;
  const have = new Set([...sel.options].map(o => o.value || o.textContent));
  BRANDS.forEach(b => { if (!have.has(b)) { const o = document.createElement('option'); o.textContent = b; sel.appendChild(o); } });
};
const fillAll = () => { fill(document.getElementById('fk')); fill(document.getElementById('ctK')); };
const run = () => { fillAll(); load().then(fillAll); };
const view = document.getElementById('view');
if (view) new MutationObserver(run).observe(view, {childList: true});
const cd = document.getElementById('catDlg');
if (cd) new MutationObserver(run).observe(cd, {childList: true});
/* Product window: show the product's real brand, never replace it with the first one in the list */
const form = document.getElementById('dlgForm');
if (form) new MutationObserver(async () => {
  const sel = form.querySelector('#f_catalogue');
  if (!sel || sel.dataset.brands) return;
  sel.dataset.brands = '1';
  fill(sel);
  const sku = ((form.querySelector('#f_sku') || {}).value || '').trim();
  const isEdit = /^edit/i.test(((form.querySelector('h2') || {}).textContent || '').trim());
  const save = form.querySelector('button[value="save"]');
  if (isEdit && sku) {
    if (save) save.disabled = true;
    const before = sel.value;
    try {
      const {data} = await db.from('items').select('catalogue').eq('sku', sku).is('deleted_at', null).limit(1).maybeSingle();
      const b = data && data.catalogue;
      if (b) {
        if (![...sel.options].some(o => (o.value || o.textContent) === b)) { const o = document.createElement('option'); o.textContent = b; sel.appendChild(o); }
        if (sel.value === before) sel.value = b;
      }
    } catch (e) {}
    if (save) save.disabled = false;
  }
  load().then(() => fill(sel));
}).observe(form, {childList: true});
run();
})();
