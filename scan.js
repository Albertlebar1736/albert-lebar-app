/* "Scan" button in Edit product > RFID (Albert, Dec 7).
   Scanning a code adds a new piece and raises Quantity by 1:
   - an RFID tag code (24 characters 0-9, A-F) is linked as the next piece's tag, as before;
   - any other barcode is kept in table item_codes as the next piece's code and listed under "Barcodes".
   Works with the phone/tablet camera and with a USB/Bluetooth scanner (which types the code + Enter). */
(() => {
const form = document.getElementById('dlgForm');
if (!form || !window.supabase) return;
const db = window.supabase.createClient('https://fwzholwhnxgzjnrtidhv.supabase.co', 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-');
const ZX = 'https://cdn.jsdelivr.net/npm/@zxing/browser@0.2.1/umd/zxing-browser.min.js';
const ZX_SRI = 'sha384-HRtzk9lZgkbSgvUyQrnfC/GxiXZgwaNyD7hC9wcXlsBpDhkS80ISl73juef2FRuf';
const ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 8v8M10 8v8M14 8v8M17 8v8"/></svg>';

document.head.insertAdjacentHTML('beforeend', `<style>
.rfid .btn[data-scan]{display:inline-flex;align-items:center;gap:6px}
#scanDlg{border:0;border-radius:14px;padding:0;width:min(440px,94vw);box-shadow:0 20px 60px rgba(0,0,0,.25)}
#scanDlg::backdrop{background:rgba(20,20,20,.55)}
#scanDlg .sd{padding:18px;display:grid;gap:12px}
#scanDlg h3{margin:0;font-size:18px;display:flex;justify-content:space-between;align-items:center}
#scanDlg .cam{position:relative;background:#111;border-radius:10px;overflow:hidden;aspect-ratio:4/3}
#scanDlg video{width:100%;height:100%;object-fit:cover;display:block}
#scanDlg .cam::after{content:'';position:absolute;left:12%;right:12%;top:40%;bottom:40%;border:2px solid #fff;border-radius:6px;box-shadow:0 0 0 999px rgba(0,0,0,.25)}
#scanDlg .cam[hidden]{display:none}
#scanDlg label{display:grid;gap:4px;font-size:13px;color:var(--mute)}
#scanDlg input{min-height:44px;font:15px ui-monospace,monospace;padding:0 12px}
#scanDlg .msg{font-size:13px;min-height:1em;margin:0}
#scanDlg .msg.bad{color:var(--red)}
.rfid .bcl{display:grid;gap:6px}
#dlgForm:has(#f_sku):has(.scanTop)>label:has(#f_name){grid-column:span 3}
#dlgForm:has(#f_sku)>.scanTop{grid-column:span 1!important;display:flex;align-items:flex-end}
#dlgForm .scanTop .btn{width:100%;min-height:44px;display:inline-flex;align-items:center;justify-content:center;gap:6px}
@media(max-width:600px){#dlgForm .scanTop .btn span{display:none}#dlgForm .scanTop .btn{padding:0}}
.rfid .bcl>b{font-size:12px;letter-spacing:.12em}
</style>`);

let dlg, stream, timer, zxCtl;
const stop = () => {
  clearTimeout(timer); timer = null;
  if (zxCtl) { try { zxCtl.stop(); } catch (e) {} zxCtl = null; }
  if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
};
const loadZx = () => window.ZXingBrowser ? Promise.resolve() : new Promise((ok, no) => {
  const s = document.createElement('script');
  s.src = ZX; s.integrity = ZX_SRI; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = no;
  document.head.appendChild(s);
});

function ensureDlg() {
  if (dlg) return dlg;
  dlg = document.createElement('dialog');
  dlg.id = 'scanDlg';
  dlg.innerHTML = `<div class="sd"><h3>Scan to add a piece <button type="button" class="btn sm" data-x aria-label="Close">✕</button></h3>
    <div class="cam" hidden><video playsinline muted></video></div>
    <label>Or use the handheld scanner now<input id="scanIn" autocomplete="off" spellcheck="false" placeholder="Waiting for the scanner…"></label>
    <p class="msg"></p></div>`;
  document.body.appendChild(dlg);
  dlg.querySelector('[data-x]').onclick = () => dlg.close();
  dlg.addEventListener('close', stop);
  return dlg;
}

async function startCamera(onCode, say) {
  const cam = dlg.querySelector('.cam'), video = dlg.querySelector('video');
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
  try {
    if ('BarcodeDetector' in window) {
      stream = await navigator.mediaDevices.getUserMedia({video: {facingMode: 'environment'}, audio: false});
      video.srcObject = stream; cam.hidden = false; await video.play();
      const det = new BarcodeDetector();
      const tick = async () => {
        if (!stream) return;
        try { const r = await det.detect(video); if (r.length) return onCode(r[0].rawValue); } catch (e) {}
        timer = setTimeout(tick, 200);
      };
      tick();
    } else {
      await loadZx();
      cam.hidden = false;
      const reader = new ZXingBrowser.BrowserMultiFormatReader();
      zxCtl = await reader.decodeFromConstraints({video: {facingMode: 'environment'}}, video, res => { if (res && zxCtl) onCode(res.getText()); });
    }
  } catch (e) {
    cam.hidden = true; stop();
    say('Camera not available here. Use the handheld scanner, or allow the camera and try again.', 1);
  }
}

function openScan(box) {
  const d = ensureDlg(), inp = d.querySelector('#scanIn'), msg = d.querySelector('.msg');
  const say = (m, bad) => { msg.textContent = m; msg.classList.toggle('bad', !!bad); };
  let busy = false;
  const onCode = async raw => {
    if (busy) return; busy = true; stop();
    const ok = await addPiece(box, raw, say);
    busy = false;
    if (ok) setTimeout(() => d.open && d.close(), 900);
    else { inp.value = ''; inp.focus(); startCamera(onCode, say); }
  };
  inp.value = ''; say('');
  inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); if (inp.value.trim()) onCode(inp.value); } };
  d.showModal(); inp.focus();
  startCamera(onCode, say);
}

const curItem = async () => {
  const sku = ((form.querySelector('#f_sku') || {}).value || '').trim();
  const {data, error} = await db.from('items').select('id,sku,qty').eq('sku', sku).is('deleted_at', null).maybeSingle();
  return error ? null : data;
};
const bumpQty = async it => {
  const q = (Number(it.qty) || 0) + 1;
  const {error} = await db.from('items').update({qty: q}).eq('id', it.id);
  if (error) return {error};
  const qf = form.querySelector('#f_qty'); if (qf) qf.value = q;
  return {q};
};
const day = d => d ? new Date(d).toLocaleDateString('en-GB', {day: '2-digit', month: 'short', year: 'numeric'}) : '';
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

/* "Barcodes" list inside the RFID box (codes that are not RFID tags). */
async function showCodes(box, note) {
  const it = await curItem(); if (!it || !box.isConnected) return;
  const {data: rows} = await db.from('item_codes').select('*').eq('item_id', it.id).eq('status', 'Active').order('added_at');
  box.querySelector('.bcl')?.remove();
  if (!rows || !rows.length) { if (note) box.querySelector('.msg').textContent = note; return; }
  const div = document.createElement('div'); div.className = 'bcl';
  div.innerHTML = `<b>BARCODES <span class="muted" style="letter-spacing:0;font-weight:400">${rows.length} ${rows.length > 1 ? 'pieces' : 'piece'}</span></b><div class="tl">${rows.map(r => `<div class="tr"><code>${esc(r.code)}</code><span class="muted">${r.piece_no ? 'Piece ' + r.piece_no + ' · ' : ''}${day(r.added_at)}</span>
    <button type="button" class="btn sm danger" data-bc="${r.id}">Remove</button></div>`).join('')}</div>`;
  const msg = box.querySelector('.msg'); msg.before(div);
  if (note) { msg.textContent = note; msg.classList.remove('bad'); }
  div.querySelectorAll('[data-bc]').forEach(b => b.onclick = async () => {
    if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Click again to remove'; return; }
    const {error} = await db.from('item_codes').update({status: 'Removed', removed_at: new Date().toISOString()}).eq('id', b.dataset.bc);
    showCodes(box, error ? error.message : 'Barcode removed from this piece. Quantity was not changed.');
  });
}

/* RFID tag code: link it the same way as "Link tag", then raise Quantity by 1. */
function addTag(box, code, say) {
  return new Promise(resolve => {
    const field = box.querySelector('#rfLink'), btn = box.querySelector('[data-rf="link"]');
    if (!field || !btn) { say('Please wait a moment and try again.', 1); return resolve(false); }
    const watch = new MutationObserver(async () => {
      const m = box.querySelector('.msg');
      if (!m || !m.textContent) return;
      watch.disconnect();
      if (m.textContent !== 'Tag linked.') { say(m.textContent, 1); return resolve(false); }
      const it = await curItem();
      const r = it ? await bumpQty(it) : {error: {message: 'product not found'}};
      if (r.error) { say('Tag linked, but Quantity could not be updated: ' + r.error.message, 1); return resolve(false); }
      m.textContent = 'New piece added. Quantity is now ' + r.q + '.';
      say('New piece added. Quantity is now ' + r.q + '.');
      resolve(true);
    });
    watch.observe(box, {childList: true, subtree: true, characterData: true});
    field.value = code; btn.click();
  });
}

/* Any other barcode: keep it in item_codes as the next piece, then raise Quantity by 1. */
async function addCode(box, code, say) {
  const it = await curItem();
  if (!it) { say('Could not find this product. Close the window and open it again.', 1); return false; }
  const {data: other} = await db.from('item_codes').select('item_id').eq('code', code).eq('status', 'Active').neq('item_id', it.id).limit(1);
  if (other && other.length) {
    const {data: o} = await db.from('items').select('sku').eq('id', other[0].item_id).maybeSingle();
    say('This barcode is already on another item' + (o ? ' (SKU ' + o.sku + ')' : '') + '. Nothing was added.', 1); return false;
  }
  const [{count: tags}, {count: codes}] = await Promise.all([
    db.from('rfid_tags').select('epc', {count: 'exact', head: true}).eq('item_id', it.id).eq('status', 'Active'),
    db.from('item_codes').select('id', {count: 'exact', head: true}).eq('item_id', it.id).eq('status', 'Active')]);
  const piece = (tags || 0) + (codes || 0) + 1;
  const {error} = await db.from('item_codes').insert({code, item_id: it.id, piece_no: piece});
  if (error) { say('Could not save the barcode: ' + error.message, 1); return false; }
  const r = await bumpQty(it);
  if (r.error) { say('Barcode saved, but Quantity could not be updated: ' + r.error.message, 1); showCodes(box); return false; }
  const note = 'New piece added (Piece ' + piece + '). Quantity is now ' + r.q + '.';
  say(note); showCodes(box, note);
  return true;
}

function addPiece(box, raw, say) {
  const text = String(raw || '').trim();
  if (!text) return Promise.resolve(false);
  const hex = text.replace(/[\s-]/g, '').toUpperCase();
  say('Adding…');
  if (/^[0-9A-F]{24}$/.test(hex)) return addTag(box, hex, say);
  return addCode(box, text.slice(0, 64), say);
}

/* Scan sits in the first row of Edit product, next to Name (Albert, Dec 7). Only for a saved product. */
const addButton = () => {
  const box = form.querySelector('.rfid');
  const ready = box && box.querySelector('[data-rf="link"]');
  const top = form.querySelector('.scanTop');
  if (!ready) { if (top && !box) top.remove(); return; }
  if (!top) {
    const nameLbl = form.querySelector('#f_name') && form.querySelector('#f_name').closest('label');
    if (!nameLbl) return;
    const wrap = document.createElement('div'); wrap.className = 'scanTop';
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn'; b.dataset.scan = '1'; b.title = 'Scan a barcode or RFID tag code to add a new piece';
    b.setAttribute('aria-label', 'Scan');
    b.innerHTML = ICON + '<span>Scan</span>';
    b.onclick = () => { const bx = form.querySelector('.rfid'); if (bx) openScan(bx); };
    wrap.appendChild(b); nameLbl.after(wrap);
  }
  const m = box.querySelector('.msg');
  if (m && m.dataset.codes !== '1') { m.dataset.codes = '1'; showCodes(box); }
};
new MutationObserver(addButton).observe(form, {childList: true, subtree: true});
})();
