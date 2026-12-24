/* ---------- Product window: Size as a chart list for Rings and Bracelets ----------
   Dec 13 (Albert): "add size" / "size drop down". Size sits next to Weight. With Category = Rings
   it is a list EU - UK - US (saved as "EU 54"); with Bracelets a list cm - inch (saved as "17 cm").
   The same list replaces the Size box in the Items rows. Other categories keep a free text box.
   The saved value stays in the original box (#f_size or the row's data-k="size"), so saving is unchanged. */
(() => {
const form = document.getElementById('dlgForm');
if (!form) return;
const st = document.createElement('style');
st.textContent = 'select.szp{min-width:150px}';
document.head.appendChild(st);
const esc = t => String(t).replace(/[&<>"]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[ch]));
const catOf = () => { const c = form.querySelector('#f_category'); return c ? c.value : ''; };
const chart = (c, v) => {
  const C = window.SIZE_CHARTS;
  if (!C) return null;
  if (c === 'Rings') { const r = C.ringRow(v); return {cur: r ? `EU ${r.eu}` : '', rows: C.RING_SIZES.map(x => [`EU ${x.eu}`, `EU ${x.eu} - UK ${x.uk} - US ${String(x.us).replace('.25', '¼').replace('.75', '¾').replace('.5', '½')}`])}; }
  if (c === 'Pendants') { const b = C.pendantRow(v); return {cur: b ? `${b.cm} cm` : '', rows: C.PENDANT_SIZES.map(x => [`${x.cm} cm`, `${x.cm} cm - ${x.inch.toFixed(1)}"`])}; }   // Dec 13 (Albert): chain length
  if (c === 'Bracelets') { const b = C.braceletRow(v); return {cur: b ? `${b.cm} cm` : '', rows: C.BRACELET_SIZES.map(x => [`${x.cm} cm`, `${x.cm} cm - ${x.inch.toFixed(1)}"`])}; }
  return null;
};
/* one Size box (product field or Items row) → a list when the category has a chart */
const sync = (inp, changed) => {
  const sel = inp._szp; if (!sel) return;
  let v = inp.value.trim();
  const ch = chart(catOf(), v);
  if (!ch) { sel.hidden = true; inp.hidden = false; return; }
  if (changed && v && !ch.cur) { inp.value = ''; v = ''; }   // a size from the other chart does not carry over when Category changes
  const keep = v && !ch.cur ? `<option value="${esc(v)}" selected>${esc(v)} (as saved)</option>` : '';
  sel.innerHTML = `<option value="">${inp.id ? 'Select' : '—'}</option>${keep}` + ch.rows.map(([val, txt]) => `<option value="${esc(val)}"${val === ch.cur ? ' selected' : ''}>${esc(txt)}</option>`).join('');
  sel.hidden = false; inp.hidden = true;
};
const attach = inp => {
  if (inp._szp) return;
  const sel = document.createElement('select');
  sel.className = 'szp'; sel.setAttribute('aria-label', 'Size'); sel.hidden = true;   // no data-k: the row still reads the original box
  if (inp.id === 'f_size') sel.id = 'f_size_pick';
  inp.after(sel); inp._szp = sel;
  sel.addEventListener('change', () => { inp.value = sel.value; inp.dispatchEvent(new Event('input', {bubbles: true})); });
  sync(inp);
};
const boxes = () => [...document.querySelectorAll('#dlgForm #f_size, dialog[open] input[data-k="size"]')];
const fix = () => {
  boxes().forEach(attach);
  const cat = form.querySelector('#f_category');
  if (cat && !cat._szp) { cat._szp = 1; cat.addEventListener('change', () => boxes().forEach(i => sync(i, true))); }
};
new MutationObserver(fix).observe(document.body, {childList: true, subtree: true});
fix();
})();
