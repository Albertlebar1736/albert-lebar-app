/* Dashboard buttons "Send iPhone App" / "Send Android App" (Albert, Dec 5) */
(() => {
const QR = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"198\" height=\"198\" class=\"segno\"><path transform=\"scale(6)\" class=\"qrline\" stroke=\"#000\" d=\"M2 2.5h7m1 0h3m1 0h1m1 0h4m4 0h7m-29 1h1m5 0h1m1 0h5m5 0h2m2 0h1m5 0h1m-29 1h1m1 0h3m1 0h1m1 0h1m1 0h1m1 0h1m2 0h2m1 0h2m2 0h1m1 0h3m1 0h1m-29 1h1m1 0h3m1 0h1m3 0h1m1 0h1m3 0h2m2 0h1m1 0h1m1 0h3m1 0h1m-29 1h1m1 0h3m1 0h1m1 0h3m1 0h1m1 0h2m1 0h1m1 0h1m2 0h1m1 0h3m1 0h1m-29 1h1m5 0h1m2 0h2m1 0h1m3 0h3m1 0h1m1 0h1m5 0h1m-29 1h7m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h7m-20 1h2m2 0h1m4 0h2m-20 1h1m2 0h7m1 0h3m1 0h1m1 0h2m2 0h1m2 0h1m1 0h3m-29 1h3m4 0h1m3 0h1m1 0h1m1 0h1m1 0h5m1 0h2m1 0h2m-28 1h1m2 0h6m1 0h4m1 0h1m4 0h2m2 0h1m1 0h1m-25 1h1m4 0h1m3 0h3m2 0h4m4 0h2m2 0h1m-29 1h1m1 0h1m1 0h3m1 0h1m3 0h2m1 0h1m3 0h1m2 0h2m4 0h1m-29 1h3m1 0h2m3 0h1m3 0h4m4 0h8m-29 1h1m1 0h1m3 0h2m1 0h2m2 0h1m1 0h1m1 0h1m1 0h2m1 0h1m3 0h1m1 0h1m-29 1h1m8 0h1m6 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m-27 1h3m1 0h2m1 0h3m2 0h2m4 0h2m1 0h1m1 0h1m-26 1h1m1 0h2m1 0h1m1 0h2m1 0h6m1 0h4m3 0h1m1 0h2m-28 1h3m1 0h3m1 0h1m1 0h1m4 0h3m1 0h2m2 0h3m2 0h1m-29 1h3m1 0h2m1 0h3m4 0h3m3 0h2m1 0h1m1 0h2m-27 1h3m1 0h3m1 0h2m3 0h2m1 0h2m1 0h9m-20 1h1m1 0h3m1 0h3m3 0h1m3 0h2m-26 1h7m1 0h3m3 0h2m2 0h3m1 0h1m1 0h2m-26 1h1m5 0h1m1 0h1m1 0h3m1 0h1m2 0h4m3 0h1m2 0h1m-28 1h1m1 0h3m1 0h1m1 0h1m3 0h3m1 0h1m2 0h7m1 0h2m-29 1h1m1 0h3m1 0h1m1 0h1m2 0h2m2 0h2m1 0h1m1 0h2m6 0h1m-29 1h1m1 0h3m1 0h1m5 0h2m1 0h1m1 0h2m2 0h1m1 0h2m1 0h3m-29 1h1m5 0h1m2 0h1m1 0h2m8 0h1m1 0h4m1 0h1m-29 1h7m1 0h2m1 0h1m1 0h1m1 0h1m3 0h3m1 0h2\"/></svg>";
let promptEv = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); promptEv = e; });
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const STEPS = {
 iphone: ['Open this page in <b>Safari</b> on the iPhone (scan the code with the camera).', 'Tap the <b>Share</b> button (square with an arrow).', 'Tap <b>Add to Home Screen</b>, then <b>Add</b>.', 'Open <b>AL Management</b> from the home screen and sign in.'],
 android: ['Open this page in <b>Chrome</b> on the Android phone (scan the code with the camera).', 'Tap the <b>⋮</b> menu at the top right.', 'Tap <b>Install app</b> (or <b>Add to Home screen</b>).', 'Open <b>AL Management</b> from the home screen and sign in.']
};
const WA_TEXT = {
 iphone: url => `Albert Lebar · Management app\n\nTo install it on your iPhone:\n1. Open this link in Safari: ${url}\n2. Tap Share (square with an arrow)\n3. Tap Add to Home Screen, then Add\n4. Open AL Management from the home screen and sign in`,
 android: url => `Albert Lebar · Management app\n\nTo install it on your Android phone:\n1. Open this link in Chrome: ${url}\n2. Tap the ⋮ menu at the top right\n3. Tap Install app (or Add to Home screen)\n4. Open AL Management from the home screen and sign in`
};
const WA_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" style="vertical-align:-3px;margin-right:6px"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3z"/></svg>';
const dlg = document.createElement('dialog');
dlg.id = 'instDlg';
document.body.appendChild(dlg);
function open(kind) {
  const isPhone = kind === 'iphone' ? /iPhone|iPad/.test(navigator.userAgent) : /Android/.test(navigator.userAgent);
  const waMsg = encodeURIComponent(WA_TEXT[kind](location.origin));
  dlg.innerHTML = `<div class="inst"><h2>${kind === 'iphone' ? 'Install on iPhone' : 'Install on Android'}</h2>
   ${isPhone ? '' : `<div class="qr">${QR}</div><p class="muted" style="text-align:center;margin:0">Scan with the phone camera to open the app</p>`}
   <ol>${STEPS[kind].map(s => `<li>${s}</li>`).join('')}</ol>
   ${kind === 'android' && promptEv ? '<button class="btn pri" id="instNow">Install now</button>' : ''}
   <div class="dact"><button type="button" class="btn" id="instWa" style="display:inline-flex;align-items:center;justify-content:center">${WA_ICON}Send via WhatsApp</button><button class="btn" id="instCopy">Copy link</button><button class="btn" id="instClose">Close</button></div>
   <div id="waBox" style="display:none;margin-top:14px">
    <label class="f" style="display:grid;gap:6px"><span>WhatsApp number</span>
     <div style="display:flex;gap:8px"><input id="waNum" type="tel" inputmode="tel" dir="ltr" placeholder="050-1234567" autocomplete="off" style="flex:1;min-width:0;min-height:44px;padding:0 12px;border:1px solid var(--line);border-radius:8px;font-size:16px"><button type="button" class="btn pri" id="waGo" style="width:auto">Send</button></div></label>
    <p class="muted" id="waNote" style="margin:6px 0 0;font-size:13px">Israeli or international number. Leave it empty to choose a contact in WhatsApp.</p>
   </div></div>`;
  dlg.showModal();
  dlg.querySelector('#instClose').onclick = () => dlg.close();
  const waBox = dlg.querySelector('#waBox'), waNum = dlg.querySelector('#waNum'), waNote = dlg.querySelector('#waNote');
  dlg.querySelector('#instWa').onclick = () => { waBox.style.display = 'block'; waNum.focus(); };
  const waGo = () => {
    const raw = waNum.value.trim();
    let d = raw.replace(/\D/g, '');
    if (d.startsWith('00')) d = d.slice(2);
    else if (d.startsWith('0')) d = '972' + d.slice(1);
    if (raw && (d.length < 9 || d.length > 15)) { waNote.style.color = 'var(--red)'; waNote.textContent = 'That number looks incomplete. Check it and try again.'; waNum.focus(); return; }
    waNote.style.color = ''; waNote.textContent = 'Israeli or international number. Leave it empty to choose a contact in WhatsApp.';
    window.open('https://wa.me/' + d + '?text=' + waMsg, '_blank', 'noopener');
  };
  dlg.querySelector('#waGo').onclick = waGo;
  waNum.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); waGo(); } });
  dlg.querySelector('#instCopy').onclick = async () => { try { await navigator.clipboard.writeText(location.origin); dlg.querySelector('#instCopy').textContent = 'Link copied'; } catch (e) {} };
  const now = dlg.querySelector('#instNow');
  if (now) now.onclick = async () => { promptEv.prompt(); await promptEv.userChoice; promptEv = null; dlg.close(); };
}
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
const view = document.getElementById('view');
if (!view) return;
const add = () => {
  if (!view.querySelector('.kick') || view.querySelector('.sendapps')) return;
  const ph = view.querySelector('.phead h1'); if (!ph) return;
  const w = document.createElement('div');
  w.className = 'sendapps';
  [['iphone', 'Send iPhone App'], ['android', 'Send Android App']].forEach(([k, l]) => {
    const b = document.createElement('button');
    b.className = 'btn'; b.type = 'button'; b.textContent = l;
    b.onclick = e => { e.stopPropagation(); open(k); };
    w.appendChild(b);
  });
  ph.after(w);
};
new MutationObserver(add).observe(view, {childList: true});
add();
})();

/* RFID section in "Edit product" (Albert, Dec 5). Uses tables rfid_tags + function rfid_issue_tag in Supabase. */
(() => {
const RF_URL = 'https://fwzholwhnxgzjnrtidhv.supabase.co';
const RF_KEY = 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-';
if (!window.supabase) return;
const db = window.supabase.createClient(RF_URL, RF_KEY);
const form = document.getElementById('dlgForm');
if (!form) return;
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const cleanEpc = v => String(v || '').replace(/[^0-9a-f]/gi, '').toUpperCase();
const fmtEpc = e => e.replace(/(.{4})/g, '$1 ').trim();
const day = s => s ? new Date(s).toLocaleDateString('en-GB', {day:'2-digit', month:'short', year:'numeric'}) : '';

document.head.insertAdjacentHTML('beforeend', `<style>
.rfid{direction:ltr;text-align:left;grid-column:1/-1;border:1px solid var(--line);border-radius:10px;padding:14px 16px;background:var(--panel);display:grid;gap:10px}
.rfid .rh{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.rfid .rh b{font:600 13px Inter,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase}
.rfid .rh .btn{width:auto;min-height:40px}
.rfid .rh input{direction:ltr;text-align:left;flex:1 1 180px;min-width:0;min-height:40px;border:1px solid var(--line);border-radius:8px;padding:6px 10px;font:14px ui-monospace,Menlo,Consolas,monospace;background:var(--card)}
.rfid .msg:empty{display:none}
.rfid .tl{display:grid;gap:6px}
.rfid .tr{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:var(--card);border:1px solid var(--line);border-radius:8px;padding:8px 10px}
.rfid code{direction:ltr;unicode-bidi:isolate}
.rfid .tr code{font:500 13px ui-monospace,Menlo,Consolas,monospace;letter-spacing:.02em}
.rfid .tr .muted{flex:1 1 140px;white-space:nowrap}
.rfid .tr .btn{width:auto;min-height:32px;padding:0 10px;font-size:13px}
.rfid .msg{font-size:13px;min-height:1em}
.rfid .msg.bad{color:var(--red)}
</style>`);

const zpl = (t, item) => {
  const txt = s => String(s || '').replace(/[\^~\\]/g, ' ').slice(0, 40);
  return `^XA\n^RS8\n^RFW,H^FD${t.epc}^FS\n^FO20,15^A0N,30,30^FD${txt(item.sku)}^FS\n^FO20,50^A0N,20,20^FD${txt(item.name)}^FS\n^FO20,78^A0N,16,16^FD${fmtEpc(t.epc)}^FS\n^XZ\n`;
};
const download = (name, text) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], {type: 'text/plain'}));
  a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
};

async function render(box, item, note, bad) {
  const {data: tags, error} = await db.from('rfid_tags').select('*').eq('item_id', item.id).order('encoded_at');
  if (error) { box.innerHTML = `<div class="rh"><b>RFID</b></div><p class="msg bad">Could not load the tags: ${h(error.message)}</p>`; return; }
  const act = tags.filter(t => t.status === 'Active'), old = tags.filter(t => t.status !== 'Active');
  box.innerHTML = `<div class="rh"><b>RFID</b><span class="muted">${act.length ? (act.length > 1 ? act.length + ' active tags' : '1 active tag') : 'No tag yet'}</span>
    <input id="rfLink" placeholder="Scan or type the code of a ready tag" autocomplete="off" spellcheck="false"><button type="button" class="btn sm" data-rf="link">Link tag</button><button type="button" class="btn sm" data-rf="new">+ New tag</button></div>
    ${act.length ? `<div class="tl">${act.map(t => `<div class="tr"><code>${fmtEpc(t.epc)}</code><span class="muted">${t.piece_no ? 'Piece ' + t.piece_no + ' · ' : ''}${day(t.encoded_at)}</span>
      <button type="button" class="btn sm" data-rf="copy" data-epc="${t.epc}">Copy</button>
      <button type="button" class="btn sm" data-rf="zpl" data-epc="${t.epc}" title="Label file for the RFID printer">Printer file</button>
      <button type="button" class="btn sm danger" data-rf="retire" data-epc="${t.epc}">Remove</button></div>`).join('')}</div>` : ''}
    ${old.length ? `<p class="muted" style="margin:0">Removed tags: ${old.map(t => `<code>${fmtEpc(t.epc)}</code> (${t.status === 'Lost' ? 'lost' : 'removed'})`).join(', ')}</p>` : ''}
    <p class="msg${bad ? ' bad' : ''}">${h(note || '')}</p>`;
  const say = (m, b) => { const p = box.querySelector('.msg'); p.textContent = m; p.classList.toggle('bad', !!b); };
  const link = async () => {
    const epc = cleanEpc(box.querySelector('#rfLink').value);
    if (epc.length !== 24) return say('A tag code has 24 characters (0-9, A-F). This one has ' + epc.length + '.', 1);
    const {data: ex} = await db.from('rfid_tags').select('item_id,status').eq('epc', epc).maybeSingle();
    if (ex) return say(ex.item_id === item.id ? 'This tag is already linked to this piece.' : 'This tag is already linked to another piece.', 1);
    const {error} = await db.from('rfid_tags').insert({epc, item_id: item.id, piece_no: act.length + 1, tag_type: 'Pre-encoded'});
    render(box, item, error ? error.message : 'Tag linked.', !!error);
  };
  box.querySelector('#rfLink').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); link(); } });
  box.querySelectorAll('[data-rf]').forEach(b => b.onclick = async () => {
    const k = b.dataset.rf, epc = b.dataset.epc;
    if (k === 'new') {
      b.disabled = true;
      const {data, error} = await db.rpc('rfid_issue_tag', {p_item_id: item.id, p_piece_no: act.length + 1, p_tag_type: 'UHF on-metal'});
      return render(box, item, error ? error.message : 'New tag created: ' + fmtEpc(data) + '. Send the "Printer file" to the RFID printer to write it onto a tag.', !!error);
    }
    if (k === 'link') return link();
    if (k === 'copy') { try { await navigator.clipboard.writeText(epc); say('Code copied.'); } catch (e) { say(epc); } return; }
    if (k === 'zpl') return download(`${String(item.sku).replace(/[^\w-]/g, '_')}_${epc.slice(-6)}.zpl`, zpl({epc}, item));
    if (k === 'retire') {
      if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Click again to remove'; return; }
      const {error} = await db.from('rfid_tags').update({status: 'Retired', retired_at: new Date().toISOString()}).eq('epc', epc);
      return render(box, item, error ? error.message : 'Tag removed from this piece.', !!error);
    }
  });
}

async function attach() {
  const title = form.querySelector('h2');
  if (!title || form.querySelector('.rfid')) return;
  const skuEl = form.querySelector('#f_sku'), err = form.querySelector('#fErr');
  if (!skuEl || !err) return;
  const box = document.createElement('div');
  box.className = 'rfid';
  const nameLbl = (form.querySelector('#f_name') || {}).closest ? form.querySelector('#f_name').closest('label') : null;
  if (nameLbl) nameLbl.after(box); else skuEl.closest('label').after(box);
  if (/^New /.test(title.textContent)) { box.innerHTML = '<div class="rh"><b>RFID</b></div><p class="muted" style="margin:0">Save the product first, then open it again to add an RFID tag.</p>'; return; }
  box.innerHTML = '<div class="rh"><b>RFID</b><span class="muted">Loading…</span></div>';
  const {data: item, error} = await db.from('items').select('id,sku,name').eq('sku', skuEl.value.trim()).is('deleted_at', null).maybeSingle();
  if (error || !item) { box.innerHTML = '<div class="rh"><b>RFID</b></div><p class="msg bad">Could not find this product.</p>'; return; }
  render(box, item);
}
new MutationObserver(() => { if (/product/i.test((form.querySelector('h2') || {}).textContent || '')) attach(); }).observe(form, {childList: true});
})();

/* "Create catalogue" in "Edit customer" (Albert, Dec 5). Uses table customer_catalogues + public page c.html. */
(() => {
const CU_URL = 'https://fwzholwhnxgzjnrtidhv.supabase.co';
const CU_KEY = 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-';
if (!window.supabase) return;
const db = window.supabase.createClient(CU_URL, CU_KEY);
const form = document.getElementById('dlgForm');
if (!form) return;
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const ONE = {Rings:'Ring',Necklaces:'Necklace',Earrings:'Earrings',Bracelets:'Bracelet',Bangles:'Bangle',Pendants:'Pendant',Chains:'Chain'};
const title = i => ONE[i.category] || i.category || 'Piece';
const metal = i => [i.karat, i.color ? i.color + ' gold' : ''].filter(Boolean).join(' ');
const waNumber = raw => { let d = String(raw || '').replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); else if (d.startsWith('0')) d = '972' + d.slice(1); return d; };
const THUMB = {};
let TOK = null;
const CAT_BASE = 'https://albert-lebar-app.vercel.app';
const ymdL = d => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
const dtL = d => { const x = new Date(d); return ymdL(x) + 'T' + String(x.getHours()).padStart(2, '0') + ':' + String(x.getMinutes()).padStart(2, '0'); };
const fmtDT = v => v ? v.slice(0, 10).split('-').reverse().join('/') + (v.length > 10 ? ' ' + v.slice(11, 16) : '') : '';
const nowL = () => dtL(Date.now());
const CAT_ICO = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 18c0-1.1.9-2 2-2h14v4.5H6A2 2 0 0 1 4 18.5z"/><path d="M6.5 16V3.5h9l3 3V16"/><path d="M15.5 3.5v3h3"/><path d="M9 8.5h6.5M9 11h6.5M9 13.5h4"/></svg>';

document.head.insertAdjacentHTML('beforeend', `<style>
#catDlg{width:min(1100px,96vw);max-height:92vh;padding:0;border:0;border-radius:14px}
#catDlg .cw{display:flex;flex-direction:column;max-height:92vh}
#catDlg .ch{position:relative;padding:20px 24px 12px;border-bottom:1px solid var(--line)}
#catDlg .cx{position:absolute;top:12px;right:14px;width:44px;height:44px;border:1px solid var(--line);border-radius:50%;background:var(--card);font-size:24px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;color:var(--ink)}
#catDlg .cx:hover{background:var(--panel)}
#catDlg .ch h2{margin:0 0 12px}
#catDlg .cf{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
#catDlg .cf input[type=search],#catDlg .cf select{flex:0 1 auto;min-height:40px;border:1px solid var(--line);border-radius:8px;padding:0 10px;font-size:14px;background:var(--card)}
#catDlg .cf input[type=search]{flex:1 1 220px}
#catDlg .ccount{font-size:13px;color:var(--mute);margin:0 0 10px}
#catDlg .cf .btn{width:auto;min-height:40px}
#catDlg .cb{overflow:auto;padding:16px 24px;flex:1}
#catDlg .cg{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
#catDlg .ci{position:relative;border:2px solid var(--line);border-radius:10px;overflow:hidden;background:#fff;cursor:pointer;text-align:left;padding:0;font:inherit;color:inherit}
#catDlg .ci.on{border-color:var(--gold);box-shadow:0 0 0 2px var(--goldbg)}
#catDlg .ci .ph{aspect-ratio:1/1;display:flex;align-items:center;justify-content:center;background:#fff}
#catDlg .ci .ph img{width:86%;height:86%;object-fit:contain}
#catDlg .ci .tk{position:absolute;top:8px;right:8px;width:24px;height:24px;border-radius:50%;border:1.5px solid var(--line);background:#fff;display:flex;align-items:center;justify-content:center;font-size:14px;color:#fff}
#catDlg .ci.on .tk{background:var(--gold);border-color:var(--gold)}
#catDlg .ci .lb{padding:8px 10px 10px;font-size:13px;line-height:1.3}
#catDlg .ci .lb b{display:block;font:600 14px Inter,system-ui,sans-serif}
#catDlg .cft{border-top:1px solid var(--line);padding:14px 24px 18px;display:grid;gap:10px}
#catDlg .row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
#catDlg .row .btn{width:auto}
#catDlg .row input[type=tel]{min-height:42px;border:1px solid var(--line);border-radius:8px;padding:0 10px;font-size:16px;flex:0 1 220px;min-width:0}
#catDlg textarea{width:100%;min-height:70px;border:1px solid var(--line);border-radius:8px;padding:8px 10px;font:14px Inter,system-ui,sans-serif;direction:rtl}
#catDlg .chk{display:flex;gap:8px;align-items:center;font-size:14px}
#catDlg .msg{font-size:13px;margin:0}
#catDlg .msg.bad{color:var(--red)}
#catDlg .done{display:none;background:var(--goldbg);border-radius:10px;padding:12px 14px}
#catDlg .done a.btn{text-decoration:none;display:inline-flex;align-items:center}
#pvDlg{width:min(1180px,96vw);height:92vh;max-height:92vh;padding:0;border:0;border-radius:14px;background:#fbfaf6;color:#141414;overflow:auto;font:400 17px/1.6 'Cormorant Garamond',Georgia,serif}
#pvDlg .pvx{position:sticky;top:12px;float:right;margin:12px 14px 0 0;width:44px;height:44px;border:1px solid #e7e2d6;border-radius:50%;background:#fff;font-size:24px;line-height:1;cursor:pointer;z-index:3}
#pvDlg .pvbar{background:#141414;color:#fff;text-align:center;font:500 13px Inter,system-ui,sans-serif;letter-spacing:.06em;padding:8px 60px}
#pvDlg header{text-align:center;padding:44px 20px 28px;border-bottom:1px solid #e7e2d6}
#pvDlg .pvlogo{font-weight:700;font-size:44px;letter-spacing:.14em;text-transform:uppercase;margin:0}
#pvDlg .pvtag{font-weight:300;letter-spacing:.3em;text-transform:uppercase;font-size:12px;color:#9a7b2f;margin:8px 0 0}
#pvDlg .pvfor{font-weight:500;font-size:22px;margin:22px 0 0}
#pvDlg main{padding:32px 24px 56px}
#pvDlg .pvgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:24px}
#pvDlg .pvcard{background:#fff;border:1px solid #e7e2d6;border-radius:4px;overflow:hidden}
#pvDlg .pvph{aspect-ratio:1/1;display:flex;align-items:center;justify-content:center;background:#fff}
#pvDlg .pvph img{width:86%;height:86%;object-fit:contain}
#pvDlg .pvno{font:500 12px Inter,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#6b6b6b}
#pvDlg .pvtx{padding:16px 20px 22px;border-top:1px solid #e7e2d6;text-align:center}
#pvDlg .pvtx h3{font-weight:600;font-size:24px;line-height:1.2;margin:0}
#pvDlg .pvcode{font:500 12px Inter,system-ui,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#6b6b6b;margin-top:4px}
#pvDlg .pvdet{font-size:17px;color:#3a3a3a;margin-top:8px}
#pvDlg .pvprice{font-weight:500;font-size:21px;margin-top:10px;color:#9a7b2f}
#pvDlg .pvask{font-style:italic;font-size:17px;margin-top:10px;color:#6b6b6b}
#pvDlg .pvmsg{text-align:center;color:#6b6b6b;font-size:20px;padding:60px 20px}
</style>`);

const cd = document.createElement('dialog');
cd.id = 'catDlg';
document.body.appendChild(cd);
const pv = document.createElement('dialog');
pv.id = 'pvDlg';
document.body.appendChild(pv);
pv.addEventListener('click', e => { if (e.target === pv) pv.close(); });
cd.addEventListener('click', e => { if (e.target === cd) cd.close(); });

async function openPicker(cust) {
  const sel = new Set();
  cd.innerHTML = `<div class="cw"><div class="ch"><button type="button" class="cx" id="ctClose" aria-label="Close" title="Close">&times;</button><h2>Catalogue for ${h(cust.name)}</h2>
    <div class="cf"><input type="search" id="ctQ" placeholder="Search by code or description" autocomplete="off">
    <select id="ctC" aria-label="Type"><option value="">All types</option>${['Rings','Necklaces','Earrings','Bracelets','Bangles','Pendants','Chains','Other'].map(c => `<option>${c}</option>`).join('')}</select>
    <select id="ctA" aria-label="Customer type"><option value="">All customer types</option>${['Wholesale','Retail','Both'].map(c => `<option>${c}</option>`).join('')}</select>
    <select id="ctK" aria-label="Catalogue"><option value="">All catalogues</option>${['Lebar','Van Cleef'].map(c => `<option>${c}</option>`).join('')}</select>
    <select id="ctZ" aria-label="Size"><option value="">All sizes</option></select>
    <button type="button" class="btn" id="ctAll">Select all shown</button><button type="button" class="btn" id="ctNone">Clear</button></div></div>
    <div class="cb"><p class="muted" id="ctLoad">Loading pieces…</p><p class="ccount" id="ctShown"></p><div class="cg" id="ctG"></div></div>
    <div class="cft">
     <div class="row"><b id="ctN">0 pieces selected</b><label class="chk"><input type="checkbox" id="ctP"> Show prices</label></div>
     <div class="row"><span>Expires</span><input type="datetime-local" id="ctExp" aria-label="Expiration date and time" style="min-height:42px;border:1px solid var(--line);border-radius:8px;padding:0 10px;font-size:15px"><button type="button" class="btn" id="ctExpX" title="No expiration">No expiry</button><span class="muted" id="ctExpN">Leave empty for no expiry</span></div>
     <div class="row"><span>WhatsApp number</span><input type="tel" id="ctTel" dir="ltr" inputmode="tel" value="${h(cust.phone || '')}" placeholder="050-1234567"></div>
     <textarea id="ctMsg">שלום ${h(cust.name)}, הכנו עבורך קטלוג תכשיטים מ-Albert Lebar:</textarea>
     <p class="msg" id="ctErr"></p>
     <div class="row"><button type="button" class="btn" id="ctX">Cancel</button><button type="button" class="btn" id="ctPv" style="display:inline-flex;align-items:center;gap:7px"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>Catalogue Preview</button><button type="button" class="btn pri" id="ctGo">Create catalogue</button></div>
     <div class="done" id="ctDone"><div class="row"><b></b><a class="btn pri" id="ctWa" target="_blank" rel="noopener">Send on WhatsApp</a><button type="button" class="btn" id="ctCopy">Copy link</button><a class="btn" id="ctOpen" target="_blank" rel="noopener">Open</a></div></div>
    </div></div>`;
  cd.showModal();
  const $c = s => cd.querySelector(s);
  $c('#ctX').onclick = () => cd.close();
  $c('#ctClose').onclick = () => cd.close();
  const {data: items, error} = await db.from('items').select('id,sku,name,category,karat,color,stones,size,price,photo_path,audience,catalogue').is('deleted_at', null).neq('audience', 'Hidden').order('sku');
  if (error) { $c('#ctLoad').textContent = 'Could not load pieces: ' + error.message; return; }
  const need = [...new Set(items.map(i => i.photo_path).filter(p => p && !THUMB[p]))];
  for (let k = 0; k < need.length; k += 200) {
    const {data} = await db.storage.from('item-photos').createSignedUrls(need.slice(k, k + 200), 60 * 60 * 6);
    (data || []).forEach(d => { if (d.signedUrl) THUMB[d.path] = d.signedUrl; });
  }
  $c('#ctLoad').remove();
  let {data: ex} = await db.from('customer_catalogues').select('id,token,pin,show_prices,items,expires_at').eq('customer_id', cust.id).maybeSingle();
  if (ex) { const skus = new Set((ex.items || []).map(x => x.sku)); items.forEach(i => { if (skus.has(i.sku)) sel.add(i.id); }); $c('#ctP').checked = !!ex.show_prices; $c('#ctGo').textContent = 'Save catalogue'; }
  const ymd = d => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  const dmy = fmtDT;
  const today = nowL(); $c('#ctExp').min = today;
  if (ex && ex.expires_at) $c('#ctExp').value = dtL(ex.expires_at);
  const expNote = () => { const v = $c('#ctExp').value; $c('#ctExpN').textContent = !v ? 'Leave empty for no expiry' : v < nowL() ? 'Expired on ' + dmy(v) + '. Pick a new date and save to reopen it.' : 'The link stops working on ' + dmy(v) + '.'; };
  $c('#ctExpX').onclick = () => { $c('#ctExp').value = ''; expNote(); };
  $c('#ctExp').onchange = expNote; expNote();
  let savedExp = ex && ex.expires_at ? dtL(ex.expires_at) : '';
  const showLink = (token, note, pin) => {
    const url = CAT_BASE + '/c.html?c=' + token;
    const upd = () => { $c('#ctWa').href = 'https://wa.me/' + waNumber($c('#ctTel').value) + '?text=' + encodeURIComponent($c('#ctMsg').value.trim() + '\n' + url + (pin ? '\nהקוד האישי שלך: ' + pin : '') + (savedExp ? '\nבתוקף עד: ' + dmy(savedExp) : '')); };
    upd(); $c('#ctTel').oninput = upd; $c('#ctMsg').oninput = upd;
    $c('#ctOpen').href = url;
    $c('#ctCopy').textContent = 'Copy link';
    $c('#ctCopy').onclick = async () => { try { await navigator.clipboard.writeText(url); $c('#ctCopy').textContent = 'Link copied'; } catch (e) { err(url); } };
    $c('#ctDone').style.display = 'block';
    $c('#ctDone b').textContent = note + (pin ? ' Customer code: ' + pin + '.' : '') + (savedExp ? (savedExp < nowL() ? ' Expired on ' : ' Valid until ') + dmy(savedExp) + '.' : '');
  };
  if (ex) showLink(ex.token, cust.name + ' already has a catalogue. Change the pieces and press Save, or send the existing link.', ex.pin);
  [...new Set(items.map(i => i.size).filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b), undefined, {numeric: true})).forEach(z => $c('#ctZ').insertAdjacentHTML('beforeend', `<option>${h(z)}</option>`));
  let shown = [];
  const count = () => { $c('#ctN').textContent = sel.size + (sel.size === 1 ? ' piece selected' : ' pieces selected'); };
  const draw = () => {
    const q = $c('#ctQ').value.toLowerCase(), c = $c('#ctC').value, a = $c('#ctA').value, k = $c('#ctK').value, z = $c('#ctZ').value;
    shown = items.filter(i => (!c || i.category === c) && (!a || (i.audience || 'Both') === a) && (!k || (i.catalogue || 'Lebar') === k) && (!z || i.size === z) && [i.sku, i.name, i.stones, i.category, title(i)].join(' ').toLowerCase().includes(q));
    $c('#ctShown').textContent = shown.length + ' of ' + items.length + ' pieces shown';
    $c('#ctG').innerHTML = shown.length ? shown.map(i => `<button type="button" class="ci${sel.has(i.id) ? ' on' : ''}" data-ci="${i.id}"><span class="tk">✓</span><div class="ph">${THUMB[i.photo_path] ? `<img src="${h(THUMB[i.photo_path])}" alt="" loading="lazy">` : '<span class="muted">No photo</span>'}</div><div class="lb"><b>${h(i.sku)}</b>${h(title(i))}</div></button>`).join('') : '<p class="muted">No pieces match.</p>';
  };
  $c('#ctQ').oninput = draw; ['#ctC','#ctA','#ctK','#ctZ'].forEach(id => $c(id).onchange = draw);
  $c('#ctG').onclick = e => { const b = e.target.closest('[data-ci]'); if (!b) return; const id = +b.dataset.ci; sel.has(id) ? sel.delete(id) : sel.add(id); b.classList.toggle('on', sel.has(id)); count(); };
  $c('#ctAll').onclick = () => { shown.forEach(i => sel.add(i.id)); draw(); count(); };
  $c('#ctNone').onclick = () => { sel.clear(); draw(); count(); };
  draw(); count();
  const err = (m, bad) => { $c('#ctErr').textContent = m; $c('#ctErr').classList.toggle('bad', !!bad); };
  $c('#ctPv').onclick = () => {
    const pick = items.filter(i => sel.has(i.id)), prices = $c('#ctP').checked;
    pv.innerHTML = `<button type="button" class="pvx" aria-label="Close preview" title="Close">&times;</button><div class="pvbar">Preview: this is how ${h(cust.name)} will see the catalogue</div><header><p class="pvlogo">Albert Lebar</p><p class="pvtag">Fine Jewellery · Diamond Exchange, Ramat Gan</p><p class="pvfor">Selected for ${h(cust.name)}</p></header><main>${pick.length ? `<div class="pvgrid">${pick.map(i => `<article class="pvcard"><div class="pvph">${THUMB[i.photo_path] ? `<img src="${h(THUMB[i.photo_path])}" alt="">` : '<span class="pvno">Photo on request</span>'}</div><div class="pvtx"><h3>${h(title(i))}</h3><div class="pvcode">${h(i.sku)}</div>${[metal(i), i.stones, i.size ? 'Size ' + i.size : ''].filter(Boolean).map(x => `<div class="pvdet">${h(x)}</div>`).join('')}${prices && Number(i.price) > 0 ? `<div class="pvprice">₪${Math.round(i.price).toLocaleString('en-US')}</div>` : '<div class="pvask">Price on request</div>'}</div></article>`).join('')}</div>` : '<p class="pvmsg">No pieces selected yet.</p>'}</main>`;
    pv.querySelector('.pvx').onclick = () => pv.close();
    pv.showModal(); pv.scrollTop = 0;
  };
  $c('#ctGo').onclick = async () => {
    const tel = $c('#ctTel').value.trim(), num = waNumber(tel);
    if (tel && (num.length < 9 || num.length > 15)) return err('The WhatsApp number looks incomplete. Fix it, or leave it empty to choose the contact in WhatsApp.', 1);
    const exv = $c('#ctExp').value;
    if (exv && exv < nowL()) return err('That time has already passed. Pick a later date and time, or press No expiry.', 1);
    const go = $c('#ctGo'); go.disabled = true; err('Creating the catalogue…');
    const pick = items.filter(i => sel.has(i.id)), prices = $c('#ctP').checked;
    const paths = pick.map(i => i.photo_path).filter(Boolean), long = {};
    for (let k = 0; k < paths.length; k += 200) {
      const {data} = await db.storage.from('item-photos').createSignedUrls(paths.slice(k, k + 200), 60 * 60 * 24 * 365);
      (data || []).forEach(d => { if (d.signedUrl) long[d.path] = d.signedUrl; });
    }
    const snap = pick.map(i => ({sku: i.sku, title: title(i), metal: metal(i), stones: i.stones || '', size: i.size || '', price: prices && Number(i.price) > 0 ? Number(i.price) : null, photo: long[i.photo_path] || null}));
    const rec = {customer_name: cust.name, show_prices: prices, items: snap, expires_at: exv ? new Date(exv).toISOString() : null, updated_at: new Date().toISOString()};
    const {data: row, error: e2} = ex
      ? await db.from('customer_catalogues').update(rec).eq('id', ex.id).select('token,pin').single()
      : await db.from('customer_catalogues').insert(Object.assign({customer_id: cust.id}, rec)).select('id,token,pin').single();
    go.disabled = false;
    if (!e2 && !ex) ex = row;
    if (e2) return err('Could not create the catalogue: ' + e2.message, 1);
    err(''); savedExp = exv;
    showLink(row.token, 'Catalogue saved. The link stays the same for ' + cust.name + '.', row.pin);
    TOK = null; tagRows();
    go.textContent = 'Save catalogue';
  };
}

function attach() {
  const t = form.querySelector('h2');
  if (!t || t.textContent.trim() !== 'Edit customer' || form.querySelector('#mkCat')) return;
  const act = form.querySelector('.dact'); if (!act) return;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'btn'; b.id = 'mkCat';
  b.innerHTML = CAT_ICO; b.title = 'Create catalogue'; b.setAttribute('aria-label', 'Create catalogue');
  b.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;padding:0 12px;color:var(--gold)';
  const cancel = act.querySelector('#fCancel'); act.insertBefore(b, cancel || null);
  const w = document.createElement('a');
  w.className = 'btn'; w.id = 'waCust'; w.target = '_blank'; w.rel = 'noopener';
  w.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;text-decoration:none;opacity:.35;pointer-events:none;color:#1fa855;padding:0 12px';
  w.setAttribute('aria-label', 'WhatsApp');
  w.innerHTML = WA_SVG.replace('width="15" height="15"', 'width="24" height="24"').replace('margin-right:5px', 'margin:0');
  act.insertBefore(w, b);
  const m = document.createElement('a');
  m.className = 'btn'; m.id = 'mailCust'; m.target = '_blank'; m.rel = 'noopener';
  m.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;text-decoration:none;color:#c5221f;padding:0 12px';
  m.setAttribute('aria-label', 'Email');
  m.innerHTML = MAIL_ICO;
  act.insertBefore(m, w);
  const phLbl = (form.querySelector('#f_phone') || {}).closest ? form.querySelector('#f_phone').closest('label') : null;
  let codeIn = null, expIn = null;
  if (phLbl && !form.querySelector('#f_code')) {
    const lb = document.createElement('label');
    lb.className = 'f'; lb.style.alignSelf = 'start';
    lb.innerHTML = '<span>Code (for the catalogue sign-in)</span><input id="f_code" type="text" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" title="4 digits" autocomplete="off" disabled placeholder="Loading…" style="letter-spacing:.2em;font-weight:600">';
    phLbl.after(lb);
    codeIn = lb.querySelector('input');
    const le = document.createElement('label');
    le.className = 'f'; le.style.alignSelf = 'start';
    le.innerHTML = '<span>Catalogue expiration (date and time)</span><input id="f_cexp" type="datetime-local" disabled title="Leave empty for no expiry"><small class="muted" id="f_cexpN" style="font-size:12px"></small>';
    lb.after(le);
    expIn = le.querySelector('input');
  }
  (async () => {
    const nm = ((form.querySelector('#f_name') || {}).value || '').trim();
    const {data} = await db.from('customers').select('id,name,phone,customer_type').eq('name', nm);
    const c = (data || [])[0];
    let tok = null, pin = null, exp = '';
    if (c) { const {data: cc} = await db.from('customer_catalogues').select('token,pin,expires_at').eq('customer_id', c.id).maybeSingle(); tok = cc && cc.token; pin = cc && cc.pin; exp = cc && cc.expires_at ? dtL(cc.expires_at) : ''; }
    b.title = tok ? 'Add to catalogue' : 'Create catalogue'; b.setAttribute('aria-label', b.title);
    if (c && !form.querySelector('#onl')) {
      const {data: sx} = await db.from('customer_catalogues').select('last_seen_at').eq('customer_id', c.id).maybeSingle();
      const ls = sx && sx.last_seen_at, h2 = form.querySelector('h2');
      SEEN[c.id] = ls;
      const ct = form.querySelector('#ctype'), ty = ct && ct.dataset.v !== undefined ? ct.dataset.v : normT(c.customer_type);
      if (h2) { h2.insertAdjacentHTML('afterend', `<p id="onl" data-cid="${c.id}" data-ty="${ty}"></p>`); drawOnl(); }
    }
    if (codeIn) {
      if (tok && c) { codeIn.value = pin || ''; codeIn.dataset.orig = pin || ''; codeIn.dataset.cid = c.id; codeIn.disabled = false; codeIn.required = true; codeIn.placeholder = ''; }
      else { codeIn.placeholder = 'Created with the catalogue'; }
      if (expIn) {
        const note = () => { const v = expIn.value, t0 = nowL(); expIn.nextElementSibling.textContent = !tok ? 'Set with the catalogue' : !v ? 'No expiry' : v < t0 ? 'Expired. Pick a new date and save to reopen it.' : 'Link works until ' + fmtDT(v); };
        if (tok && c) { expIn.value = exp; expIn.dataset.orig = exp; expIn.dataset.cid = c.id; expIn.disabled = false; }
        expIn.addEventListener('input', () => { exp = expIn.value; note(); upd(); }); note();
      }
      codeIn.addEventListener('input', () => { codeIn.value = codeIn.value.replace(/\D/g, '').slice(0, 4); pin = codeIn.value.length === 4 ? codeIn.value : pin; upd(); });
    }
    const upd = () => {
      const l = waLink({name: nm, phone: (form.querySelector('#f_phone') || {}).value}, tok, pin, exp);
      w.href = l || '#';
      w.style.opacity = l ? '' : '.35'; w.style.pointerEvents = l ? '' : 'none';
      w.title = l ? (tok ? 'Send the catalogue on WhatsApp' : 'Open a WhatsApp chat') : 'The phone number is missing or incomplete';
      const em = ((form.querySelector('#f_email') || {}).value || '').trim(), okm = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em);
      m.href = 'https://mail.google.com/mail/?view=cm&fs=1' + (okm ? '&to=' + encodeURIComponent(em) : '') + '&su=' + encodeURIComponent(tok ? 'הקטלוג שלך מ-Albert Lebar' : 'Albert Lebar') + '&body=' + encodeURIComponent(catMsg(nm, tok, pin, exp));
      m.title = (tok ? 'Send the catalogue in Gmail' : 'Write an email in Gmail') + (okm ? '' : ' (no email address saved: type it in Gmail)');
    };
    upd();
    const ph = form.querySelector('#f_phone'); if (ph) ph.addEventListener('input', upd);
    const emIn = form.querySelector('#f_email'); if (emIn) emIn.addEventListener('input', upd);
  })();
  b.onclick = async () => {
    const name = (form.querySelector('#f_name') || {}).value || '', phone = (form.querySelector('#f_phone') || {}).value || '';
    b.disabled = true;
    let q = db.from('customers').select('id,name,phone').eq('name', name.trim());
    const {data} = await q;
    b.disabled = false;
    const list = data || [];
    const cust = list.find(c => (c.phone || '') === phone.trim()) || list[0];
    if (!cust) { const e = form.querySelector('#fErr'); if (e) e.textContent = 'Save the customer first, then create the catalogue.'; return; }
    cust.phone = phone.trim() || cust.phone;
    const parent = form.closest('dialog'); if (parent) parent.close();
    openPicker(cust);
  };
}
new MutationObserver(attach).observe(form, {childList: true});
form.addEventListener('submit', () => {
  const ei = form.querySelector('#f_cexp');
  if (ei && ei.dataset.cid && !ei.disabled && ei.value !== ei.dataset.orig) db.from('customer_catalogues').update({expires_at: ei.value ? new Date(ei.value).toISOString() : null}).eq('customer_id', +ei.dataset.cid).then(() => { TOK = null; });
  const ci = form.querySelector('#f_code');
  if (!ci || !ci.dataset.cid || ci.disabled) return;
  const v = ci.value.trim();
  if (!/^\d{4}$/.test(v) || v === ci.dataset.orig) return;
  db.from('customer_catalogues').update({pin: v, failed_attempts: 0}).eq('customer_id', +ci.dataset.cid).then(() => { TOK = null; });
}, true);

/* X close button on every edit window */
document.head.insertAdjacentHTML('beforeend', '<style>#dlgForm{position:relative}#dlgForm .fx{position:absolute;top:14px;right:14px;width:40px;height:40px;border:1px solid var(--line);border-radius:50%;background:var(--card);font-size:22px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;color:var(--ink);z-index:2}#dlgForm .fx:hover{background:var(--panel)}#dlgForm h2{padding-right:52px}</style>');
const addX = () => {
  if (!form.querySelector('h2') || form.querySelector('.fx')) return;
  const x = document.createElement('button');
  x.type = 'button'; x.className = 'fx'; x.setAttribute('aria-label', 'Close'); x.title = 'Close'; x.innerHTML = '&times;';
  x.onclick = () => { const d = form.closest('dialog'); if (d) d.close(); };
  form.prepend(x);
};
new MutationObserver(addX).observe(form, {childList: true});

/* Phone is required for customers */
const reqPhone = () => {
  const t = (form.querySelector('h2') || {}).textContent || '';
  if (!/customer/i.test(t)) return;
  const ph = form.querySelector('#f_phone');
  if (!ph || ph.required) return;
  ph.required = true;
  ph.type = 'tel'; ph.setAttribute('inputmode', 'tel');
  ph.pattern = '[0-9+\\s\\-]{9,}';
  ph.title = 'Enter the full phone number';
  const sp = ph.closest('label') && ph.closest('label').querySelector('span');
  if (sp && !/\*/.test(sp.textContent)) sp.textContent += ' *';
};
new MutationObserver(reqPhone).observe(form, {childList: true});

/* "View" button on each row of the Customers table */
document.head.insertAdjacentHTML('beforeend', '<style>td.vc,th.vc{text-align:right;white-space:nowrap;width:1%}td.pc{font-variant-numeric:tabular-nums;letter-spacing:.08em;font-weight:600}td.pc,th.pc{white-space:nowrap}td.vc .btn{width:auto;min-height:38px;padding:0 14px;font-size:13px;display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;margin-left:6px;text-decoration:none;color:var(--ink)}td.vc .btn.wa{color:#1fa855;padding:0 10px}.ol{display:inline-flex;align-items:center;gap:5px;font:600 12px Inter,system-ui,sans-serif;color:#1e8e3e;vertical-align:middle;margin-right:4px}.ol i{width:9px;height:9px;border-radius:50%;background:#c9c4b8;display:inline-block}.ol.on i{background:#1fa855;box-shadow:0 0 0 3px rgba(31,168,85,.2)}.ol{margin:0 0 0 10px}.phrow{display:flex;gap:8px;align-items:stretch}.phrow input{flex:1;min-width:0}.phcc{position:relative;display:inline-flex;align-items:center;gap:6px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:var(--card);font:500 15px Inter,system-ui,sans-serif;color:var(--ink);white-space:nowrap;cursor:pointer;flex:none}.phcc:focus-within{outline:2px solid var(--gold);outline-offset:1px}.phcc .phccv{display:inline-flex;align-items:center;gap:7px}.phcc img.fl{margin:0}.phcc select{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:16px}.trio{grid-column:1/-1;display:grid;grid-template-columns:1fr auto 1fr;gap:inherit;column-gap:16px;align-items:start}.trio>label{min-width:0}@media(max-width:600px){.trio{grid-template-columns:minmax(0,1fr);row-gap:14px}}.ctyw{display:grid;gap:6px;align-self:start;align-content:start;justify-items:start}.ctseg{display:flex;width:auto;min-height:40px;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--card)}.ctseg button{flex:none;border:0;background:transparent;padding:0 14px;font:500 13px Inter,system-ui,sans-serif;color:var(--mute);cursor:pointer}.ctseg button+button{border-left:1px solid var(--line)}.ctseg button.on{background:var(--ink);color:#fff}.wtag{display:inline-block;margin-left:8px;padding:2px 8px;border-radius:999px;background:var(--goldbg,#f3ecd9);color:var(--gold,#9a7b2f);font:600 11px Inter,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;vertical-align:middle}.wtag.wpriv{background:#efede7;color:var(--mute,#6b6b6b)}.wtag.rb{width:26px;height:26px;padding:0;margin-left:9px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font:700 13px Inter,system-ui,sans-serif;letter-spacing:0;text-transform:none;cursor:pointer;border:2px solid #c9ccd1;box-shadow:0 0 0 1px #5f6368,inset 0 3px 4px rgba(255,255,255,.35),inset 0 -3px 5px rgba(0,0,0,.25);text-shadow:0 0 1px rgba(80,50,20,.8);vertical-align:middle;transition:transform .12s}.wtag.rb:hover{transform:scale(1.1)}.wtag.rb:disabled{opacity:.6}.wtag.rbp{background:radial-gradient(circle at 50% 30%,#8cc152,#4e7f22 75%);color:#f0c99a}.wtag.rbw{background:radial-gradient(circle at 50% 30%,#e9b45a,#9a6512 75%);color:#fff4e0}.ctbox{display:flex;align-items:center;gap:10px}.ctbig{flex:none;width:44px;height:44px;padding:10px;margin:-10px 0 -10px -10px;border:0;border-radius:50%;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}.ctbig img,.ctdot img,.sb img,img.stb{display:block;width:100%;height:100%;object-fit:contain}.ctbig:active{transform:scale(.95)}.ctinfo{display:grid;gap:0}.ctinfo b{font:600 17px Inter,system-ui,sans-serif;color:var(--ink)}.ctrow{display:flex;align-items:center;flex-wrap:nowrap;font:400 13px Inter,system-ui,sans-serif;color:var(--mute);white-space:nowrap}.ctinfo .ctrow span{margin-right:2px;font:400 13px Inter,system-ui,sans-serif;color:var(--mute);letter-spacing:0;text-transform:none}.ctdot{flex:none;width:44px;height:44px;margin:0 -9px 0 -6px;padding:10px;border:0;background:none;border-radius:50%;cursor:pointer;opacity:.85}.ctdot.on{opacity:1}.ctdot:focus-visible,.ctbig:focus-visible,.sb:focus-visible{outline:2px solid var(--gold);outline-offset:1px}.sb{flex:none;width:44px;height:44px;padding:0;border:0;background:none;border-radius:50%;cursor:pointer;vertical-align:middle}.sb:disabled{opacity:.6}.olb{display:inline-flex;vertical-align:middle;margin-right:8px}.olb .sb{width:22px;height:22px}#onl img.stb{flex:none;width:22px;height:22px}.phw{display:inline-flex;align-items:center;gap:9px;white-space:nowrap}.phw>*{display:inline!important;margin:0!important}img.fl{display:inline-block!important;width:22px;height:16px;object-fit:cover;border-radius:3px;box-shadow:0 0 0 1px rgba(0,0,0,.12);vertical-align:-2px;margin-right:9px}.phw>img.fl{display:block!important;flex:none}.ol:not(.on){color:var(--mute);font-weight:500}#onl{grid-column:1/-1;margin:-6px 0 4px;font:500 13px Inter,system-ui,sans-serif;color:var(--mute);display:flex;align-items:center;gap:7px}#onl.on{color:#1e8e3e}#onl i{width:10px;height:10px;border-radius:50%;background:#c9c4b8}#onl.on i{background:#1fa855;box-shadow:0 0 0 3px rgba(31,168,85,.2)}#olToast{position:fixed;right:20px;bottom:20px;z-index:9999;display:grid;gap:8px}#olToast div{background:#141414;color:#fff;border-radius:10px;padding:12px 16px;font:500 14px Inter,system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.25);display:flex;align-items:center;gap:9px}#olToast i{width:10px;height:10px;border-radius:50%;background:#1fa855}</style>');
let busy = false, CUS = {}, PIN = {}, EXP = {}, SEEN = {}, ONL = null;
const DIAL = {1:'US',7:'RU',20:'EG',27:'ZA',30:'GR',31:'NL',32:'BE',33:'FR',34:'ES',36:'HU',39:'IT',40:'RO',41:'CH',43:'AT',44:'GB',45:'DK',46:'SE',47:'NO',48:'PL',49:'DE',51:'PE',52:'MX',54:'AR',55:'BR',56:'CL',57:'CO',58:'VE',60:'MY',61:'AU',62:'ID',63:'PH',64:'NZ',65:'SG',66:'TH',81:'JP',82:'KR',84:'VN',86:'CN',90:'TR',91:'IN',92:'PK',98:'IR',212:'MA',213:'DZ',216:'TN',234:'NG',251:'ET',254:'KE',351:'PT',352:'LU',353:'IE',356:'MT',357:'CY',358:'FI',359:'BG',370:'LT',371:'LV',372:'EE',373:'MD',374:'AM',375:'BY',380:'UA',381:'RS',385:'HR',386:'SI',420:'CZ',421:'SK',852:'HK',886:'TW',961:'LB',962:'JO',965:'KW',966:'SA',971:'AE',972:'IL',973:'BH',974:'QA',994:'AZ',995:'GE',998:'UZ'};
const country = raw => { const t = String(raw || '').trim(); let d = t.replace(/\D/g, ''); if (!d) return ''; if (t.startsWith('+')) {} else if (d.startsWith('00')) d = d.slice(2); else if (d.startsWith('0')) return 'IL'; else if (!d.startsWith('972') && d.length <= 10) return 'IL'; for (const n of [3, 2, 1]) if (DIAL[d.slice(0, n)]) return DIAL[d.slice(0, n)]; return ''; };
let RN = null; try { RN = new Intl.DisplayNames(['en'], {type: 'region'}); } catch (e) {}
const flagHTML = raw => { const c = country(raw); return c ? `<img class="fl" src="https://flagcdn.com/w40/${c.toLowerCase()}.png" alt="${c}" title="${RN ? RN.of(c) : c}" width="22" height="16" loading="lazy">` : ''; };
const CLIST = Object.entries(DIAL).map(([k, c]) => ({k, c, n: RN ? RN.of(c) : c})).sort((a, b) => a.c === 'IL' ? -1 : b.c === 'IL' ? 1 : a.n.localeCompare(b.n));
const phoneCountry = () => {
  if (!/customer/i.test((form.querySelector('h2') || {}).textContent || '')) return;
  const ph = form.querySelector('#f_phone');
  if (!ph || form.querySelector('#phCc')) return;
  const row = document.createElement('div'); row.className = 'phrow';
  ph.before(row);
  const cc = document.createElement('span'); cc.className = 'phcc'; cc.id = 'phCc';
  cc.innerHTML = '<span class="phccv"></span><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg><select aria-label="Country">' + CLIST.map(o => `<option value="${o.k}">${h(o.n)} (+${o.k})</option>`).join('') + '</select>';
  row.appendChild(cc); row.appendChild(ph);
  const sel = cc.querySelector('select'), lab = cc.querySelector('.phccv');
  const show = () => { const c = country(ph.value) || 'IL', k = (CLIST.find(o => o.c === c) || {}).k || '972'; sel.value = k; lab.innerHTML = flagHTML('+' + k) + '+' + k; cc.title = (RN ? RN.of(c) : c) + ' (+' + k + ')'; };
  sel.onchange = () => {
    const k = sel.value, v = ph.value.trim(), cur = (CLIST.find(o => o.c === (country(v) || 'IL')) || {}).k || '972';
    let d = v.replace(/\D/g, '');
    if (v.startsWith('+')) d = d.slice(cur.length); else if (d.startsWith('00')) d = d.slice(2 + cur.length); else if (d.startsWith('0')) d = d.slice(1);
    ph.value = k === '972' ? (d ? '0' + d : '') : '+' + k + ' ' + d;
    ph.dispatchEvent(new Event('input', {bubbles: true}));
    show(); ph.focus();
  };
  ph.addEventListener('input', show); show();
};
new MutationObserver(phoneCountry).observe(form, {childList: true});
let CT = null;
const custType = async () => {
  const t = ((form.querySelector('h2') || {}).textContent || '').trim();
  if (!/customer/i.test(t) || form.querySelector('#ctype')) return;
  const nmIn = form.querySelector('#f_name'); if (!nmIn) return;
  const wrap = document.createElement('div'); wrap.className = 'f ctyw'; wrap.id = 'ctype';
  wrap.innerHTML = '<span>Customer type</span><div class="ctbox"><button type="button" class="ctbig" id="ctBtn"><img alt="" src="' + BADGE.e + '"></button><div class="ctinfo"><b id="ctName">Private</b><div class="ctrow"><span>Tap to change</span></div></div></div>';
  const code = form.querySelector('#f_code'), phn = form.querySelector('#f_phone'), cx = form.querySelector('#f_cexp');
  if (code && cx) {
    const row = document.createElement('div'); row.className = 'trio';
    code.closest('label').before(row);
    row.appendChild(code.closest('label')); row.appendChild(wrap); row.appendChild(cx.closest('label'));
  } else (phn ? phn.closest('label') : nmIn.closest('label')).after(wrap);
  const big = wrap.querySelector('#ctBtn');
  const set = v => {
    wrap.dataset.v = v;
    big.querySelector('img').src = BADGE[tKey(v)];
    big.title = tName(v) + ' (tap to change)'; big.setAttribute('aria-label', 'Customer type: ' + tName(v) + '. Tap to change.');
    wrap.querySelector('#ctName').textContent = tName(v);
    wrap.querySelectorAll('[data-ct]').forEach(b => b.classList.toggle('on', b.dataset.ct === v));
    const o = form.querySelector('#onl'); if (o) { o.dataset.ty = v; drawOnl(); }
  };
  big.onclick = () => set(TYPES[(TYPES.indexOf(wrap.dataset.v) + 1) % TYPES.length]);
  wrap.querySelectorAll('[data-ct]').forEach(b => b.onclick = () => set(b.dataset.ct));
  set('Private');
  if (/^edit/i.test(t)) {
    const {data} = await db.from('customers').select('id,customer_type').eq('name', nmIn.value.trim());
    const c = (data || [])[0];
    if (c) { wrap.dataset.cid = c.id; set(normT(c.customer_type)); wrap.dataset.orig = normT(c.customer_type); }
  }
};
new MutationObserver(custType).observe(form, {childList: true});
form.addEventListener('submit', () => {
  const w = form.querySelector('#ctype'); if (!w) return;
  const v = w.dataset.v, cid = w.dataset.cid;
  if (cid) { if (v !== w.dataset.orig) db.from('customers').update({customer_type: v || null}).eq('id', +cid).then(() => { TOK = null; }); return; }
  if (v === 'Private') return;
  const nm = ((form.querySelector('#f_name') || {}).value || '').trim(), ph = ((form.querySelector('#f_phone') || {}).value || '').trim();
  let n = 0;
  const tryIt = async () => {
    const {data} = await db.from('customers').select('id').eq('name', nm).eq('phone', ph).order('id', {ascending: false}).limit(1);
    if (data && data[0]) { await db.from('customers').update({customer_type: v || null}).eq('id', data[0].id); TOK = null; return; }
    if (++n < 10) setTimeout(tryIt, 600);
  };
  setTimeout(tryIt, 600);
}, true);
const isOn = t => !!t && Date.now() - new Date(t).getTime() < 120000;
const TYPES = ['Private', 'Wholesale', 'Both', ''];
const BADGE = {p: '/badges/p.webp', w: '/badges/w.webp', b: '/badges/b.webp', e: '/badges/e.webp', poff: '/badges/p-off.webp', woff: '/badges/w-off.webp'};
const normT = v => TYPES.includes(v) ? v : (v == null ? '' : 'Private');
const tKey = v => ({Private: 'p', Wholesale: 'w', Both: 'b'})[v] || 'e';
const tName = v => v || 'None';
const stSrc = (ty, on) => { const k = tKey(ty); return k === 'p' || k === 'w' ? BADGE[on ? k : k + 'off'] : BADGE[k]; };
const stTip = (ty, on, ls) => tName(ty) + ' · ' + (on ? 'online now' : (ls ? seenTxt(ls).toLowerCase() : 'not online'));
const drawOnl = () => { const o = document.getElementById('onl'); if (!o) return; const ls = SEEN[+o.dataset.cid], on = isOn(ls), ty = o.dataset.ty || ''; o.className = on ? 'on' : ''; o.innerHTML = `<img class="stb" alt="${h(stTip(ty, on, ls))}" title="${h(stTip(ty, on, ls))}" src="${stSrc(ty, on)}">` + (on ? 'Online now: viewing the catalogue' : seenTxt(ls)); };
const seenTxt = t => { if (!t) return 'Has not opened the catalogue yet'; const x = new Date(t), m = Math.round((Date.now() - x) / 60000); return 'Last seen ' + (m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : fmtDT(dtL(x))); };
const stHTML = id => { const on = isOn(SEEN[id]), ty = normT((CUS[id] || {}).customer_type), tip = stTip(ty, on, SEEN[id]); return `<span class="olb" data-ol="${id}"><button type="button" class="sb" data-ty="${id}" title="${h(tip)} (tap to change the type)" aria-label="${h(tip)}. Tap to change the customer type."><img alt="" src="${stSrc(ty, on)}"></button></span>`; };
const onHTML = id => `<span class="ol on" data-olt="${id}"${isOn(SEEN[id]) ? '' : ' hidden'}>Online</span>`;
const drawOnline = id => { const sp = document.querySelector(`[data-ol="${id}"]`); if (sp) { const tmp = document.createElement('span'); tmp.innerHTML = stHTML(id); sp.replaceWith(tmp.firstChild); } const ot = document.querySelector(`[data-olt="${id}"]`); if (ot) ot.hidden = !isOn(SEEN[id]); };
const WA_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true" style="margin-right:5px"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3z"/></svg>';
const WA_ICO = WA_SVG.replace('width="15" height="15"', 'width="20" height="20"').replace('margin-right:5px', 'margin:0');
const MAIL_ICO = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/></svg>';
const catMsg = (name, t, pin, exp) => t ? `שלום ${name}, הכנו עבורך קטלוג תכשיטים מ-Albert Lebar:\n${CAT_BASE}/c.html?c=${t}${pin ? '\nהקוד האישי שלך: ' + pin : ''}${exp ? '\nבתוקף עד: ' + fmtDT(String(exp)) : ''}` : `שלום ${name}, `;
const waLink = (c, t, pin, exp) => { const n = waNumber(c && c.phone); if (n.length < 9 || n.length > 15 || (n.startsWith('9725') && n.length !== 12)) return ''; const msg = t ? `שלום ${c.name}, הכנו עבורך קטלוג תכשיטים מ-Albert Lebar:\n${CAT_BASE}/c.html?c=${t}${pin ? '\nהקוד האישי שלך: ' + pin : ''}${exp ? '\nבתוקף עד: ' + fmtDT(String(exp)) : ''}` : `שלום ${c.name}, `; return 'https://wa.me/' + n + '?text=' + encodeURIComponent(msg); };
async function tagRows() {
  const tb = document.querySelector('#cus table');
  if (!tb || busy) return;
  const rows = [...tb.querySelectorAll('tr.row[data-t="customers"]')];
  if (!rows.length || rows.every(r => r.querySelector('td.vc'))) return;
  busy = true;
  if (!TOK) {
    const [{data}, {data: cs}] = await Promise.all([db.from('customer_catalogues').select('customer_id,token,pin,expires_at,last_seen_at'), db.from('customers').select('id,name,phone,customer_type')]);
    TOK = {}; CUS = {};
    (data || []).forEach(r => { TOK[r.customer_id] = r.token; PIN[r.customer_id] = r.pin; EXP[r.customer_id] = r.expires_at ? dtL(r.expires_at) : ''; SEEN[r.customer_id] = r.last_seen_at; });
    (cs || []).forEach(c => { CUS[c.id] = c; });
  }
  busy = false;
  const hr = tb.querySelector('thead tr');
  if (hr && !hr.querySelector('th.vc')) hr.insertAdjacentHTML('beforeend', '<th class="vc">Catalogue</th>');
  if (hr && !hr.querySelector('th.pc') && hr.children[1]) hr.children[1].insertAdjacentHTML('afterend', '<th class="pc">Code</th>');
  tb.querySelectorAll('tr.row[data-t="customers"]').forEach(r => {
    let td = r.querySelector('td.vc');
    if (!td) { td = document.createElement('td'); td.className = 'vc'; td.dataset.l = 'Catalogue'; r.appendChild(td); }
    const id = +r.dataset.id, t = TOK[id];
    const wl = waLink(CUS[id], t, PIN[id], EXP[id]);
    let pc = r.querySelector('td.pc');
    if (!pc && r.children[1]) { pc = document.createElement('td'); pc.className = 'pc'; pc.dataset.l = 'Code'; r.children[1].after(pc); }
    if (pc) pc.textContent = PIN[id] || '—';
    const phc = r.children[1];
    if (phc && !phc.classList.contains('pc') && CUS[id]) { let pw = phc.querySelector('.phw'); if (!pw) { pw = document.createElement('span'); pw.className = 'phw'; while (phc.firstChild) pw.appendChild(phc.firstChild); phc.appendChild(pw); } const of = pw.querySelector('.fl'); if (of) of.remove(); pw.insertAdjacentHTML('afterbegin', flagHTML(CUS[id].phone)); }
    const nc = r.children[0];
    if (nc) { nc.querySelectorAll('[data-ol],[data-olt],.wtag').forEach(x => x.remove()); if (CUS[id]) { nc.insertAdjacentHTML('afterbegin', stHTML(id)); nc.insertAdjacentHTML('beforeend', onHTML(id)); } }
    td.innerHTML = `<button type="button" class="btn sm" data-mk="${id}">${t ? 'Edit' : 'Create'}</button>` +
      (wl ? `<a class="btn sm wa" href="${h(wl)}" target="_blank" rel="noopener" data-vc="1" aria-label="WhatsApp" title="${t ? 'Send the catalogue on WhatsApp' : 'Open a WhatsApp chat'}">${WA_ICO}</a>` : `<button type="button" class="btn sm wa" disabled aria-label="WhatsApp" title="The phone number is missing or incomplete" style="opacity:.35">${WA_ICO}</button>`);
  });
}
document.addEventListener('click', async e => {
  const rb = e.target.closest('[data-ty]');
  if (rb) {
    e.stopPropagation(); e.preventDefault();
    const id = +rb.dataset.ty; if (!CUS[id] || rb.disabled) return;
    const old = normT(CUS[id].customer_type), nv = TYPES[(TYPES.indexOf(old) + 1) % TYPES.length];
    const paint = v => { CUS[id].customer_type = v || null; drawOnline(id); };
    rb.disabled = true; paint(nv);
    const {error} = await db.from('customers').update({customer_type: nv || null}).eq('id', id);
    if (error) { paint(old); alert('Could not save the customer type. Try again.'); }
    return;
  }
  if (e.target.closest('[data-vc]')) { e.stopPropagation(); return; }
  const mk = e.target.closest('[data-mk]');
  if (!mk) return;
  e.stopPropagation(); e.preventDefault();
  const {data: c} = await db.from('customers').select('id,name,phone').eq('id', +mk.dataset.mk).maybeSingle();
  if (c) openPicker(c);
}, true);
const view = document.getElementById('view');
if (view) new MutationObserver(() => { if (document.querySelector('#cus table')) tagRows(); }).observe(view, {childList: true, subtree: true});
const editDlg = form.closest('dialog'); if (editDlg) editDlg.addEventListener('close', () => { TOK = null; });
const toast = msg => { let box = document.getElementById('olToast'); if (!box) { box = document.createElement('div'); box.id = 'olToast'; document.body.appendChild(box); } const d = document.createElement('div'); d.innerHTML = '<i></i>' + h(msg); box.appendChild(d); setTimeout(() => d.remove(), 10000); };
const poll = async () => {
  const {data} = await db.from('customer_catalogues').select('customer_id,customer_name,last_seen_at');
  if (!data) return;
  const now = {};
  data.forEach(r => { SEEN[r.customer_id] = r.last_seen_at; now[r.customer_id] = isOn(r.last_seen_at); if (ONL && now[r.customer_id] && !ONL[r.customer_id]) toast(r.customer_name + ' is viewing the catalogue now'); });
  ONL = now;
  document.querySelectorAll('[data-ol]').forEach(sp => drawOnline(+sp.dataset.ol));
  const o = document.getElementById('onl');
  if (o) drawOnl();
};
poll(); setInterval(poll, 30000);
})();
