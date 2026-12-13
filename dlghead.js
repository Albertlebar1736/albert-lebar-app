/* ---------- Window title stays at the top while the window scrolls ----------
   Dec 13 (Albert): "title need to be no scroll". The title and the × move into a header above
   the form (outside its grid), which sticks to the top of the window. The form's own title and ×
   stay in place but hidden, so code that reads them keeps working. */
(() => {
const dlg = document.getElementById('dlg'), form = document.getElementById('dlgForm');
if (!dlg || !form) return;
const st = document.createElement('style');
st.textContent = `#dlg .dhead{position:sticky;top:0;z-index:5;background:var(--card);display:flex;align-items:center;gap:12px;padding:18px 22px 14px;border-bottom:1px solid var(--line)}
#dlg .dhead h2{margin:0;flex:1;min-width:0}
#dlg .dhead .dx{flex:none;width:40px;height:40px;border:1px solid var(--line);border-radius:50%;background:var(--card);font-size:22px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;color:var(--ink)}
#dlg .dhead .dx:hover{background:var(--panel)}
#dlg.hd #dlgForm>h2,#dlg.hd #dlgForm>.fx{display:none!important}
#dlg.hd #dlgForm{padding-top:16px}`;
document.head.appendChild(st);
let head = null;
const sync = () => {
  const h = form.querySelector(':scope>h2');
  if (!h) { if (head) { head.remove(); head = null; } dlg.classList.remove('hd'); return; }
  if (!head) {
    head = document.createElement('div'); head.className = 'dhead';
    head.innerHTML = '<h2></h2><button type="button" class="dx" aria-label="Close" title="Close">&times;</button>';
    head.querySelector('.dx').onclick = () => dlg.close();
    dlg.insertBefore(head, form);
  }
  const t = head.querySelector('h2');
  if (t.textContent !== h.textContent) t.textContent = h.textContent;
  dlg.classList.add('hd');
};
new MutationObserver(sync).observe(form, {childList: true, subtree: true, characterData: true});
sync();
})();
