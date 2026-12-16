/* ---------- Inventory filters: pick several with tick boxes ----------
   Dec 13 (Albert): "add tick box with selected, so I pick few not only one".
   The filter keeps its normal look. Tapping it opens a list with a tick box per option.
   The ticked values live in window.MSEL[<select id>]; app.js filters with them. */
(() => {
const IDS = ['fk', 'fc', 'fz', 'fa', 'fst', 'cl', 'pk', 'pc', 'pz', 'pa', 'pst', 'pco', 'xk', 'xc', 'xz', 'dk', 'dc', 'dz', 'da', 'dst'];   // d*: Create catalogue window (Dec 14)   // x*: customer catalogue (c.html), Dec 14   // cl: Contacts List filter (Dec 13); p*: Catalogue page filters, same as Inventory (Dec 14)
window.MSEL = window.MSEL || {};
const st = document.createElement('style');
st.textContent = `.msp{position:fixed;z-index:1000;min-width:180px;max-width:min(320px,92vw);max-height:min(360px,60vh);overflow:hidden;display:flex;flex-direction:column;background:#fff;border:1px solid var(--line);border-radius:10px;box-shadow:0 12px 32px rgba(20,20,20,.18);padding:6px 0;font-size:15px}
.msp .mst{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:4px 14px 8px;border-bottom:1px solid var(--line);margin-bottom:4px;color:var(--mute);font-size:13px}
.msp .mst button{border:0;background:none;color:var(--green);font:inherit;font-weight:600;cursor:pointer;padding:4px 0}
.msp label{display:flex;align-items:center;gap:10px;padding:9px 14px;cursor:pointer;white-space:nowrap}
.msp label:hover{background:var(--bg)}
.msp input{width:18px;height:18px;margin:0;accent-color:var(--green);flex:none}
.msp label.on{font-weight:600}
.msp .msh,.msp label.rg{display:grid;grid-template-columns:18px 30px 10px 44px 10px 40px;gap:8px;align-items:center}
.msp .msh span,.msp label.rg span{text-align:center}.msp label.rg i{font-style:normal;color:var(--mute);text-align:center}
.msp .msh{padding:2px 14px 8px;color:var(--mute);font-size:13px;font-weight:600;border-bottom:1px solid var(--line);margin-bottom:4px}
.msp .msh i{font-style:normal;text-align:center}
.msp .msh.bg,.msp label.bg{display:grid;grid-template-columns:18px 36px 10px 40px;gap:8px;align-items:center}.msp label.bg span,.msp .msh.bg span{text-align:center}.msp label.bg i{font-style:normal;color:var(--mute);text-align:center}.msp .msh.mid{border-top:1px solid var(--line);margin-top:4px;padding-top:8px}.msp .msh.grp{border-bottom:0;margin-bottom:0;padding-top:8px}.msp .mst.wh{border-bottom:0;margin-bottom:0}
.msp .msl{overflow:auto;flex:1 1 auto;min-height:0;overscroll-behavior:contain}.msp .mst,.msp .msh{flex:none}`;
document.head.appendChild(st);

let panel = null, cur = null;
const vals = id => window.MSEL[id] || (window.MSEL[id] = []);
const opts = sel => [...sel.options].slice(1).map(o => o.value || o.textContent).filter(Boolean);
const label = sel => {
  const v = vals(sel.id), o0 = sel.options[0];
  if (!o0) return;
  const t = !v.length ? (sel.dataset.empty || 'Select') : v.length === 1 ? (/^CM (\S+) · IN/.test(v[0]) ? v[0].replace(/^CM (\S+) · IN.*$/, '$1 cm') : v[0].split(' · ')[0]) : v.length + (innerWidth < 700 ? ' ✓' : ' selected');   // phone: "2 ✓" fits the narrow box
  if (o0.textContent !== t) o0.textContent = t;
  if (sel.selectedIndex !== 0) sel.selectedIndex = 0;
  sel.title = v.join(', ');
};
const close = () => { if (panel) { panel.remove(); panel = null; } if (cur) { cur.setAttribute('aria-expanded', 'false'); cur = null; } };
const changed = sel => { label(sel); sel.dispatchEvent(new Event('change', {bubbles: true})); };
const esc = t => String(t).replace(/[&<>"]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[ch]));
const RING = /^EU (\S+) · UK (\S+) · US (\S+)$/;   // Dec 13 (Albert): ring chart lines show as columns EU | UK | US
const BRACE = /^CM (\S+) · IN (\S+)$/;              // Dec 13 (Albert): bracelet chart lines show as cm - inch
const paint = sel => {
  const v = vals(sel.id), list = opts(sel);
  let head = '', bdone = false;
  const rows = list.map(o => {
    const on = v.includes(o), m = o.match(RING), b = o.match(BRACE), box = `<input type="checkbox" value="${esc(o)}"${on ? ' checked' : ''}>`;
    if (b) {
      let pre = '';
      if (!bdone) { bdone = true; const h = '<div class="msh bg"><span></span><span>cm</span><i>-</i><span>inch</span></div>'; if (!head) head = h; else pre = h.replace('msh bg', 'msh bg mid'); }
      return pre + `<label class="bg${on ? ' on' : ''}">${box}<span>${esc(b[1])}</span><i>-</i><span>${esc(b[2])}&quot;</span></label>`;   // "16 - 6.3\"" (Dec 13: with the inch sign)
    }
    if (!m) return `<label class="${on ? 'on' : ''}">${box}<span>${esc(o)}</span></label>`;
    head = head || '<div class="msh"><span></span><span>EU</span><i>-</i><span>UK</span><i>-</i><span>US</span></div>';
    return `<label class="rg${on ? ' on' : ''}">${box}<span>${esc(m[1])}</span><i>-</i><span>${esc(m[2])}</span><i>-</i><span>${esc(m[3])}</span></label>`;   // "39 - B - 1"
  }).join('');
  /* rings and bracelets ticked together: each heading sits above its own group and scrolls with it */
  let body = rows;
  if (head && /msh bg mid/.test(rows)) { body = head.replace('class="msh"', 'class="msh grp"') + rows; head = ''; }
  /* Dec 13 (Albert): Select all / Clear all and the EU - UK - US heading stay put; only the sizes scroll */
  panel.innerHTML = `<div class="mst${head ? ' wh' : ''}"><button type="button" data-all>Select all</button><button type="button" data-clr>Clear all</button></div>${head}<div class="msl">${body}</div>`;
};
const open = sel => {
  if (cur === sel) { close(); return; }
  close();
  cur = sel; sel.setAttribute('aria-expanded', 'true');
  panel = document.createElement('div');
  panel.className = 'msp'; panel.setAttribute('role', 'listbox'); panel.setAttribute('aria-multiselectable', 'true');
  paint(sel);
  (sel.closest('dialog') || document.body).appendChild(panel);   // inside a window (dialog) the list must sit in the same layer
  const r = sel.getBoundingClientRect();
  panel.style.minWidth = Math.max(180, r.width) + 'px';
  const w = panel.offsetWidth, h = panel.offsetHeight;
  panel.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
  panel.style.top = (r.bottom + 4 + h > innerHeight && r.top - 4 - h > 0 ? r.top - 4 - h : r.bottom + 4) + 'px';
  panel.addEventListener('change', e => {
    const v = vals(sel.id), x = e.target.value;
    if (e.target.checked) { if (!v.includes(x)) v.push(x); } else v.splice(v.indexOf(x), 1);
    e.target.closest('label').classList.toggle('on', e.target.checked);
    changed(sel);
  });
  panel.addEventListener('click', e => {
    if (e.target.closest('[data-clr]')) { window.MSEL[sel.id] = []; paint(sel); changed(sel); }
    else if (e.target.closest('[data-all]')) { window.MSEL[sel.id] = opts(sel); paint(sel); changed(sel); }   // Dec 13 (Albert): "Select all" ticks every option
  });
};
const isF = el => el && el.tagName === 'SELECT' && IDS.includes(el.id) && el.closest('#view, .fb, #catDlg');
document.addEventListener('mousedown', e => { if (isF(e.target)) { e.preventDefault(); e.target.focus(); open(e.target); } else if (panel && !panel.contains(e.target)) close(); }, true);
document.addEventListener('touchstart', e => { if (panel && !panel.contains(e.target) && !isF(e.target)) close(); }, {capture: true, passive: true});
document.addEventListener('touchend', e => { if (isF(e.target)) { e.preventDefault(); open(e.target); } }, {capture: true, passive: false});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && panel) { e.preventDefault(); e.stopPropagation(); const s = cur; close(); s && s.focus(); return; }   // Dec 14: Esc closes only the list, not the window behind it
  if (isF(e.target) && [' ', 'Enter', 'ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); open(e.target); const f = panel && panel.querySelector('input'); f && f.focus(); }
}, true);
window.addEventListener('resize', () => { close(); relabel(); });
window.addEventListener('scroll', e => { if (panel && !panel.contains(e.target)) close(); }, true);
/* a new page clears the ticks; Inventory redraws keep them */
window.addEventListener('hashchange', () => { const h = location.hash; IDS.forEach(id => { if (id[0] === 'x' || id[0] === 'd') return; if (id === 'cl' ? !/^#customers\b/.test(h) : id[0] === 'p' ? !/^#catalogue\b/.test(h) : !/^#inventory\b/.test(h)) window.MSEL[id] = []; }); close(); });
const relabel = () => IDS.forEach(id => { const s = document.getElementById(id); if (s && s.closest('#view, .fb, #catDlg')) { label(s); s.setAttribute('aria-haspopup', 'listbox'); } });
const view = document.getElementById('view') || document.getElementById('main');   // main: customer catalogue (Dec 14)
if (view) new MutationObserver(relabel).observe(view, {childList: true, subtree: true});
window.MSEL_RELABEL = relabel;   // Dec 14: the Create catalogue window calls this after it draws its filters
relabel();
})();
