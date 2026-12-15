/* Dec 15 (Albert): phone top bar — ☰ menu (Sign out lives here on phones) + current tab scrolled into view */
(() => {
  const mb = document.getElementById('menuBtn'), pm = document.getElementById('pmenu');
  const close = () => { if (pm.hidden) return; pm.hidden = true; mb.setAttribute('aria-expanded', 'false'); };
  mb.addEventListener('click', e => { e.stopPropagation(); const o = pm.hidden; pm.hidden = !o; mb.setAttribute('aria-expanded', String(o)); if (o) pm.querySelector('button').focus(); });
  document.getElementById('pmOut').addEventListener('click', () => { close(); document.getElementById('out').click(); });
  document.addEventListener('click', e => { if (!pm.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pm.hidden) { close(); mb.focus(); } });
  const showTab = () => setTimeout(() => { const t = document.querySelector('#tabs .tab.on'); if (t && matchMedia('(max-width:699px)').matches) { const n = t.parentElement; n.scrollLeft = t.offsetLeft - (n.clientWidth - t.offsetWidth) / 2; } }, 60);
  addEventListener('hashchange', showTab); addEventListener('load', showTab);
  const tabs = document.getElementById('tabs'); if (tabs) new MutationObserver(showTab).observe(tabs, {childList: true, subtree: true, attributes: true, attributeFilter: ['class']});
})();
