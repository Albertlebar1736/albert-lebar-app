/* ---------- Big photo view (Albert, Dec 17) ----------
   Click a photo on an Inventory card, or the main / a "More photo" in Edit product → the photo opens big over the page.
   ‹ › and thumbnails go through all the piece's photos; a 360° video (cards) is one more slide. ✕, a click outside or Esc closes; swipe on phones. */
(() => {
document.head.insertAdjacentHTML('beforeend', `<style>
.lbx{position:fixed;inset:0;z-index:9999;background:rgba(15,18,16,.86);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:64px 16px 20px;touch-action:pan-y}
.lbx .lbm{position:relative;display:flex;align-items:center;justify-content:center;width:min(86vw,760px);height:min(68vh,760px)}
.lbx .lbm img,.lbx .lbm video{max-width:100%;max-height:100%;border-radius:14px;background:#fff;box-shadow:0 20px 60px rgba(0,0,0,.5);object-fit:contain;-webkit-user-drag:none;user-select:none}
.lbx .lbx-x{position:absolute;top:16px;right:18px;width:44px;height:44px;border-radius:50%;border:0;background:#fff;color:#1E2320;font-size:20px;line-height:1;cursor:pointer}
.lbx .lbx-a{position:absolute;top:50%;width:48px;height:48px;margin-top:-24px;border-radius:50%;border:0;background:rgba(255,255,255,.92);color:#1E2320;font-size:28px;line-height:1;cursor:pointer}
.lbx .lbx-a.l{left:max(12px,calc(50% - min(43vw,380px) - 64px))}.lbx .lbx-a.r{right:max(12px,calc(50% - min(43vw,380px) - 64px))}
.lbx .lbt{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;max-width:90vw}
.lbx .lbt button{width:54px;height:54px;padding:0;border-radius:8px;border:2px solid transparent;background:#fff;overflow:hidden;opacity:.6;cursor:pointer;position:relative}
.lbx .lbt button.on{opacity:1;border-color:#fff}.lbx .lbt img{width:100%;height:100%;object-fit:cover}
.lbx .lbt .v{display:flex;align-items:center;justify-content:center;font:600 11px Inter,system-ui,sans-serif;color:#1E2320}
.lbx .lbm{flex-direction:column;gap:10px}.lbx .lbm img,.lbx .lbm video{max-height:calc(100% - 42px)!important}.lbx .lbcode{flex:none;color:#fff;font:700 20px Inter,system-ui,sans-serif;letter-spacing:.06em;background:rgba(15,18,16,.75);border:1px solid rgba(255,255,255,.25);border-radius:10px;padding:4px 14px}
.lbx .lbc{color:#fff;font:600 13px Inter,system-ui,sans-serif;background:rgba(255,255,255,.15);border-radius:12px;padding:4px 12px}
.mc .im[data-ph],.mc .im img,#dlgForm img.pv,#dlgForm .xph .xt img{cursor:zoom-in}
@media(max-width:640px){.lbx .lbx-a{display:none}.lbx .lbm{width:94vw;height:62vh}}
</style>`);

let lb = null;
function open(slides, start, code) {
  if (!slides.length) return;
  close();
  let n = Math.max(0, Math.min(start || 0, slides.length - 1));
  lb = document.createElement('div'); lb.className = 'lbx'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-label', 'Photo');
  const many = slides.length > 1;
  const cdx = code ? `<div class="lbcode">${String(code).replace(/[<>&"]/g, '')}</div>` : '';
  lb.innerHTML = `<button type="button" class="lbx-x" aria-label="Close">✕</button><div class="lbm"></div>${many ? '<button type="button" class="lbx-a l" aria-label="Previous photo">‹</button><button type="button" class="lbx-a r" aria-label="Next photo">›</button>' : ''}${many ? '<div class="lbt"></div>' : ''}<div class="lbc"></div>`;
  const m = lb.querySelector('.lbm'), t = lb.querySelector('.lbt'), c = lb.querySelector('.lbc');
  if (t) t.innerHTML = slides.map((s, k) => `<button type="button" data-lbn="${k}" aria-label="${s.v ? '360° video' : 'Photo ' + (k + 1)}">${s.v ? '<span class="v">360°</span>' : `<img src="${s.src.replace(/"/g, '&quot;')}" alt="">`}</button>`).join('');
  const show = () => {
    const s = slides[n];
    m.innerHTML = cdx + (s.v ? `<video src="${s.src.replace(/"/g, '&quot;')}" autoplay loop muted playsinline controls></video>` : `<img src="${s.src.replace(/"/g, '&quot;')}" alt="" draggable="false">`);
    if (t) t.querySelectorAll('button').forEach((b, k) => b.classList.toggle('on', k === n));
    c.textContent = (many ? (n + 1) + ' / ' + slides.length : '') + (s.label ? (many ? ' · ' : '') + s.label : '');
    c.hidden = !c.textContent;
  };
  const go = d => { n = (n + d + slides.length) % slides.length; show(); };
  lb.addEventListener('click', e => {
    if (e.target === lb || e.target.closest('.lbx-x')) return close();
    const a = e.target.closest('.lbx-a'); if (a) return go(a.classList.contains('l') ? -1 : 1);
    const b = e.target.closest('[data-lbn]'); if (b) { n = +b.dataset.lbn; show(); }
  });
  let sx = null;
  lb.addEventListener('pointerdown', e => { sx = {x: e.clientX, y: e.clientY}; });
  lb.addEventListener('pointerup', e => { if (!sx || !many) return; const dx = e.clientX - sx.x, dy = e.clientY - sx.y; sx = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1); });
  document.body.appendChild(lb); show();
  lb.querySelector('.lbx-x').focus();
}
function close() { if (lb) { lb.remove(); lb = null; } }
document.addEventListener('keydown', e => {
  if (!lb) return;
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { const a = lb.querySelector('.lbx-a.' + (e.key === 'ArrowLeft' ? 'l' : 'r')); if (a) a.click(); }
}, true);

/* a click right after a swipe on the card must not open the big view */
let down = null;
document.addEventListener('pointerdown', e => { down = {x: e.clientX, y: e.clientY}; }, true);
const moved = e => down && (Math.abs(e.clientX - down.x) > 10 || Math.abs(e.clientY - down.y) > 10);

/* app.js keeps its photo cache and client inside a block, so this file has its own client (same as the other scripts) */
const LBDB = window.supabase && window.supabase.createClient('https://fwzholwhnxgzjnrtidhv.supabase.co', 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-');
const LBC = {};
async function signed(paths) {
  const out = {}, need = [];
  paths.forEach(p => { if (/^(\/|https?:|blob:|data:)/.test(p)) out[p] = p; else if (LBC[p]) out[p] = LBC[p]; else need.push(p); });
  if (need.length && LBDB) {
    try { const {data} = await LBDB.storage.from('item-photos').createSignedUrls(need, 60 * 60 * 6); (data || []).forEach(d => { if (d.signedUrl) out[d.path] = LBC[d.path] = d.signedUrl; }); } catch (x) {}
  }
  return out;
}

document.addEventListener('click', async e => {
  if (lb || moved(e)) return;
  /* Inventory card photo */
  /* the whole photo area of the card opens it (not only the picture itself) */
  const imA = !e.target.closest('.ar,.v3i,button,input,label,a') && e.target.closest('.mc .im[data-ph]'), ci = imA && imA.querySelector('img');
  if (ci) {
    e.preventDefault(); e.stopPropagation();
    const im = imA; let ph = [];
    try { ph = JSON.parse(im.dataset.ph || '[]'); } catch (x) {}
    const n0 = +(im.dataset.n || 0), urls = await signed(ph.filter((p, k) => k !== n0));
    if (ph[n0]) urls[ph[n0]] = ci.currentSrc || ci.src;
    const slides = ph.filter(p => urls[p]).map((p, k) => ({src: urls[p], label: k === 0 ? 'Main photo' : ''}));
    const v = im.querySelector('.v3i');
    if (v && v.dataset.v3i) {
      let vu = /^(\/|https?:)/.test(v.dataset.v3i) ? v.dataset.v3i : '';
      if (!vu) { const u = await signed([v.dataset.v3i]); vu = u[v.dataset.v3i] || ''; }
      if (vu) slides.push({src: vu, v: true, label: '360°'});
    }
    const cur = slides.findIndex(s => s.src === ci.currentSrc || s.src === ci.src);
    const cd = (im.closest('.mc') && im.closest('.mc').querySelector('[data-ia]')) ? im.closest('.mc').querySelector('[data-ia]').dataset.ia : '';
    return open(slides, cur < 0 ? +(im.dataset.n || 0) : cur, cd);
  }
  /* Edit product: main photo or a More photo */
  const fi = e.target.closest('#dlgForm img.pv, #dlgForm .xph .xt img');
  if (fi && !e.target.closest('button')) {
    const form = fi.closest('#dlgForm');
    const imgs = [...form.querySelectorAll('img.pv, .xph .xt img')].filter(x => x.src);
    const slides = imgs.map(x => ({src: x.currentSrc || x.src, label: x.classList.contains('pv') ? 'Main photo' : ''}));
    e.preventDefault();
    const sk = form.querySelector('[name="sku"]'); return open(slides, Math.max(0, imgs.indexOf(fi)), sk ? sk.value : '');
  }
});
})();
