/* ---------- Photos: sign links in batches (the server refuses more than ~1000 photos in one request) ---------- */
(() => {
if (!window.supabase) return;
try {
  const proto = Object.getPrototypeOf(window.supabase.createClient('https://fwzholwhnxgzjnrtidhv.supabase.co', 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-', {auth: {persistSession: false, autoRefreshToken: false}}).storage.from('item-photos'));
  const orig = proto.createSignedUrls;
  if (!orig || orig._batched) return;
  const SIZE = 300;
  const batched = async function (paths, expiresIn, options) {
    if (!Array.isArray(paths) || paths.length <= SIZE) return orig.call(this, paths, expiresIn, options);
    const parts = [];
    for (let i = 0; i < paths.length; i += SIZE) parts.push(paths.slice(i, i + SIZE));
    const res = await Promise.all(parts.map(p => orig.call(this, p, expiresIn, options)));
    const data = [].concat(...res.map(r => r.data || []));
    const err = res.find(r => r.error);
    return {data: data.length ? data : null, error: data.length ? null : (err ? err.error : null)};
  };
  batched._batched = true;
  proto.createSignedUrls = batched;
} catch (e) {}
})();

/* ---------- More photos in Edit product (Albert, Dec 7): extra photos besides the main Photo, no limit ---------- */
(() => {
if (!window.supabase) return;
const form = document.getElementById('dlgForm');
if (!form) return;
const db = window.supabase.createClient('https://fwzholwhnxgzjnrtidhv.supabase.co', 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-');
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
document.head.insertAdjacentHTML('beforeend', `<style>
#dlgForm .xph{grid-column:1/-1!important}.xph{display:grid;gap:8px}
.xph>span{font-size:13px;color:var(--mute)}
.xph .xg{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.xph .xt{position:relative;width:96px;height:96px;border:1px solid var(--line);border-radius:8px;background:#fff;overflow:hidden}
.xph .xt img{width:100%;height:100%;object-fit:contain}
.xph .xt button{position:absolute;top:4px;right:4px;width:26px;height:26px;border-radius:50%;border:1px solid var(--line);background:#fff;color:var(--red);font-size:16px;line-height:1;cursor:pointer;padding:0}
.xph .xt button.sure{background:var(--red);color:#fff;border-color:var(--red)}
.xph .xadd{width:96px;height:96px;border:1px dashed var(--line);border-radius:8px;background:var(--card);color:var(--ink);font-size:13px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}
.xph .xadd b{font-size:22px;font-weight:400;line-height:1}
.xph .xmsg{font-size:13px;color:var(--mute);min-height:1em;margin:0}
body.ro .xph .xadd,body.ro .xph .xt button{display:none}
</style>`);
async function draw(box, item, msg) {
  const list = Array.isArray(item.photos) ? item.photos : [];
  const urls = {};
  if (list.length) { const {data} = await db.storage.from('item-photos').createSignedUrls(list, 60 * 60 * 6); (data || []).forEach(d => { if (d.signedUrl) urls[d.path] = d.signedUrl; }); }
  box.innerHTML = `<span>More photos${list.length ? ' (' + list.length + ')' : ''}</span><div class="xg">${list.map(p => `<div class="xt">${urls[p] ? `<img src="${h(urls[p])}" alt="">` : ''}<button type="button" data-xdel="${h(p)}" aria-label="Remove photo" title="Remove photo">&times;</button></div>`).join('')}<button type="button" class="xadd" data-xadd><b>+</b>Add photos</button></div><input type="file" accept="image/*" multiple hidden data-xfile><p class="xmsg">${h(msg || '')}</p>`;
  const file = box.querySelector('[data-xfile]');
  box.querySelector('[data-xadd]').onclick = () => file.click();
  file.onchange = async () => {
    const files = [...file.files]; if (!files.length) return;
    box.querySelector('.xmsg').textContent = 'Uploading ' + files.length + (files.length === 1 ? ' photo…' : ' photos…');
    const added = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i], ext = (f.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
      const path = `${String(item.sku || 'item').replace(/[^\w-]/g, '_')}/${Date.now()}-${i}.${ext}`;
      const {error} = await db.storage.from('item-photos').upload(path, f, {contentType: f.type || undefined, upsert: false});
      if (!error) added.push(path);
    }
    const next = [...list, ...added];
    const {error} = await db.from('items').update({photos: next}).eq('id', item.id);
    if (error) return draw(box, item, 'Could not save: ' + error.message);
    item.photos = next;
    draw(box, item, added.length === files.length ? (added.length === 1 ? 'Photo added.' : added.length + ' photos added.') : 'Some photos could not be uploaded.');
  };
  box.querySelectorAll('[data-xdel]').forEach(b => b.onclick = async () => {
    if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.classList.add('sure'); b.title = 'Click again to remove'; return; }
    const next = list.filter(p => p !== b.dataset.xdel);
    const {error} = await db.from('items').update({photos: next}).eq('id', item.id);
    if (error) return draw(box, item, 'Could not remove: ' + error.message);
    item.photos = next; draw(box, item, 'Photo removed.');
  });
}
async function attach() {
  const t = form.querySelector('h2'), ph = form.querySelector('#f_photo_path'), sku = form.querySelector('#f_sku');
  if (!t || !ph || !sku || form.querySelector('.xph')) return;
  const box = document.createElement('div'); box.className = 'xph';
  ph.closest('label').after(box);
  if (!/^Edit /.test(t.textContent)) { box.innerHTML = '<span>More photos</span><p class="xmsg">Save the product first, then open it again to add more photos.</p>'; return; }
  box.innerHTML = '<span>More photos</span><p class="xmsg">Loading…</p>';
  const {data: item} = await db.from('items').select('id,sku,photos').eq('sku', sku.value.trim()).is('deleted_at', null).maybeSingle();
  if (!item) { box.innerHTML = '<span>More photos</span><p class="xmsg">Could not find this product.</p>'; return; }
  draw(box, item);
}
new MutationObserver(() => { if (/product/i.test((form.querySelector('h2') || {}).textContent || '')) attach(); }).observe(form, {childList: true});
})();
