/* Dashboard boxes: hide / show each box (Albert, Dec 13 2026).
   Each .kpi box gets an eye button next to its title. Hidden boxes are remembered on this device
   (localStorage al_kpi_hidden) and come back with the "Show hidden boxes (n)" link under the boxes. */
(() => {
  const KEY = 'al_kpi_hidden';
  const load = () => { try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { return new Set(); } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify([...s])); } catch (e) {} };
  const name = box => { const sm = box.querySelector('small'); return sm ? [...sm.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim() : ''; };
  const EYE = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';

  function apply(wrap) {
    const hid = load();
    wrap.querySelectorAll(':scope > .kpi').forEach(box => {
      const n = name(box); if (!n) return;
      box.dataset.kname = n;
      const sm = box.querySelector('small');
      if (sm && !sm.querySelector('.khide')) { const pk = box.classList.contains('kpeek'), t = pk ? 'Show the numbers' : 'Hide this box'; sm.insertAdjacentHTML('beforeend', `<button type="button" class="khide" aria-label="${t}" title="${t}">${EYE}</button>`); }
      box.hidden = hid.has(n);
    });
    const shown = [...wrap.querySelectorAll(':scope > .kpi')].filter(b => b.hidden).length;
    let link = wrap.nextElementSibling && wrap.nextElementSibling.classList.contains('kshow') ? wrap.nextElementSibling : null;
    if (!link) { link = document.createElement('div'); link.className = 'kshow'; wrap.after(link); }
    link.innerHTML = shown ? `<button type="button" class="kshowb">Show hidden boxes (${shown})</button>` : '';
    wrap.style.display = shown && shown === wrap.querySelectorAll(':scope > .kpi').length ? 'none' : '';
  }

  document.addEventListener('click', e => {
    const h = e.target.closest('.kpi .khide');
    /* Dec 16 (Albert): 18K / 14K / Silver boxes – the eye shows / hides the numbers (closed every time the page opens) */
    if (h && h.closest('.kpi.kpeek')) { e.preventDefault(); e.stopPropagation(); const box = h.closest('.kpi'), o = box.classList.toggle('open'); h.setAttribute('aria-label', o ? 'Hide the numbers' : 'Show the numbers'); h.title = h.getAttribute('aria-label'); return; }
    if (h) { e.preventDefault(); e.stopPropagation(); const box = h.closest('.kpi'), s = load(); s.add(box.dataset.kname); save(s); apply(box.parentElement); return; }
    const sh = e.target.closest('.kshow .kshowb');
    if (sh) { e.preventDefault(); const wrap = sh.closest('.kshow').previousElementSibling; save(new Set()); if (wrap) apply(wrap); }
  }, true);

  const scan = () => document.querySelectorAll('.kpis').forEach(w => { if (!w.dataset.khide) { w.dataset.khide = '1'; apply(w); } });
  new MutationObserver(scan).observe(document.documentElement, {childList: true, subtree: true});
  document.addEventListener('DOMContentLoaded', scan);
})();
