/* ---------- Product window: Size as a chart list for Rings and Bracelets ----------
   Dec 13 (Albert): "add size". Size sits next to Weight. With Category = Rings it is a list
   EU - UK - US (saved as "EU 54"); with Bracelets a list cm - inch (saved as "17 cm").
   Other categories keep a free text box. The saved value stays in #f_size, as before. */
(() => {
const form = document.getElementById('dlgForm');
if (!form) return;
const esc = t => String(t).replace(/[&<>"]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[ch]));
const fix = () => {
  const inp = form.querySelector('#f_size'), cat = form.querySelector('#f_category'), C = window.SIZE_CHARTS;
  if (!inp || !cat || !C || inp.dataset.chart) return;
  inp.dataset.chart = '1';
  const sel = document.createElement('select');
  sel.id = 'f_size_pick'; sel.setAttribute('aria-label', 'Size'); sel.hidden = true;
  inp.after(sel);
  const sync = changed => {
    const c = cat.value; let v = inp.value.trim();
    let rows = null, cur = '';
    if (c === 'Rings') { rows = C.RING_SIZES.map(r => [`EU ${r.eu}`, `EU ${r.eu} - UK ${r.uk} - US ${String(r.us).replace('.5', '½')}`]); const r = C.ringRow(v); cur = r ? `EU ${r.eu}` : ''; }
    else if (c === 'Bracelets') { rows = C.BRACELET_SIZES.map(b => [`${b.cm} cm`, `${b.cm} cm - ${b.inch.toFixed(1)}"`]); const b = C.braceletRow(v); cur = b ? `${b.cm} cm` : ''; }
    if (!rows) { sel.hidden = true; inp.hidden = false; return; }
    if (changed && v && !cur) { inp.value = ''; v = ''; }   // a size from the other chart does not carry over when Category changes
    const keep = v && !cur ? `<option value="${esc(v)}" selected>${esc(v)} (as saved)</option>` : '';
    sel.innerHTML = `<option value="">Select</option>${keep}` + rows.map(([val, txt]) => `<option value="${esc(val)}"${val === cur ? ' selected' : ''}>${esc(txt)}</option>`).join('');
    sel.hidden = false; inp.hidden = true;
  };
  sel.addEventListener('change', () => { inp.value = sel.value; });
  cat.addEventListener('change', () => sync(true));
  sync();
};
new MutationObserver(fix).observe(form, {childList: true, subtree: true});
fix();
})();
