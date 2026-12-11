/* ---------- Brands (catalogues): every brand in the inventory appears in every list ----------
   Dec 7 (Albert): team screens call this field "Internal reference"; customers never see it. */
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
const LBL = 'Internal reference';
const INV_LBL = 'Category';   // Dec 11 (Albert): the Inventory filter's label only; it still filters by brand (Lebar, Van Cleef)
/* (Dec 11) the phone line-wrap rule for the long "Internal reference" label is no longer needed: the Inventory label is now "Category" */
const relabel = () => {
  const fk = document.getElementById('fk');                       // Inventory filter
  const s1 = fk && fk.closest('label') && fk.closest('label').querySelector('span');
  if (s1 && s1.textContent !== INV_LBL) s1.textContent = INV_LBL;
  const ck = document.getElementById('ctK');                      // customer catalogue picker
  if (ck && ck.getAttribute('aria-label') !== LBL) { ck.setAttribute('aria-label', LBL); if (ck.options[0]) ck.options[0].textContent = LBL + ': all'; }
  const fc = document.getElementById('f_catalogue');              // Edit / New product field
  const s2 = fc && fc.closest('label') && fc.closest('label').querySelector('span');
  if (s2 && s2.textContent.replace(/\s*\*$/, '') !== LBL) s2.textContent = s2.textContent.replace(/^Catalogue/, LBL);
};
const fillAll = () => { fill(document.getElementById('fk')); fill(document.getElementById('ctK')); relabel(); };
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
  fill(sel); relabel();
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
