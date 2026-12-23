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
  if (/^New /.test(title.textContent)) { box.innerHTML = '<div class="rh"><b>RFID</b><span class="muted" style="flex:1 1 0;min-width:0">Save the product first, then open it again to add an RFID tag.</span></div>'; return; }   // Dec 13 (Albert): on one line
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
const CAT_BASE = 'https://albert-lebar-catalogue.vercel.app';   /* Dec 14 (Albert): customer catalogue has its own address, so it is a separate app on the phone */
const ymdL = d => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
const dtL = d => { const x = new Date(d); return ymdL(x) + 'T' + String(x.getHours()).padStart(2, '0') + ':' + String(x.getMinutes()).padStart(2, '0'); };
const fmtDT = v => v ? v.slice(0, 10).split('-').reverse().join('/') + (v.length > 10 ? ' ' + v.slice(11, 16) : '') : '';
const nowL = () => dtL(Date.now());
const CAT_ICO = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 18c0-1.1.9-2 2-2h14v4.5H6A2 2 0 0 1 4 18.5z"/><path d="M6.5 16V3.5h9l3 3V16"/><path d="M15.5 3.5v3h3"/><path d="M9 8.5h6.5M9 11h6.5M9 13.5h4"/></svg>';

document.head.insertAdjacentHTML('beforeend', `<style>
#catDlg{width:min(1440px,97vw);height:92vh;max-height:92vh;padding:0;border:0;border-radius:14px;background:#fff;overflow:hidden}
/* Dec 8 (Albert): two sides. Left: choose pieces. Right: send (stays in view while the pieces scroll). */
#catDlg .cw{display:grid;grid-template-rows:auto minmax(0,1fr);height:100%}
#catDlg .ch{display:flex;align-items:center;gap:14px;padding:14px 18px 14px 24px;border-bottom:1px solid var(--line);background:#fff}
#catDlg .ch h2{margin:0;font:500 30px/1.15 'Cormorant Garamond',Georgia,serif;min-width:0}
#catDlg .ctag{display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:99px;background:var(--goldbg);color:var(--gold);font:500 13px Inter,system-ui,sans-serif;white-space:nowrap}
#catDlg .ctag b{font-weight:700;letter-spacing:.14em}
#catDlg .cx{margin-left:auto;flex:none;width:44px;height:44px;border:1px solid var(--line);border-radius:50%;background:var(--card);font-size:24px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;color:var(--ink)}
#catDlg .cx:hover{background:var(--panel)}
#catDlg .cmain{display:grid;grid-template-columns:minmax(0,1fr) 380px;min-height:0}
#catDlg .cl{display:flex;flex-direction:column;min-height:0;min-width:0}
#catDlg .cf{display:grid;grid-template-columns:repeat(5,minmax(96px,1fr)) minmax(170px,1.8fr);gap:10px;padding:14px 24px 10px;align-items:end}
#catDlg .cf .cfl{display:flex;flex-direction:column;gap:5px;font-size:13px;color:var(--mute);min-width:0}
#catDlg .cf input,#catDlg .cf select{width:100%;min-width:0;min-height:42px;border:1px solid var(--line);border-radius:8px;padding:0 10px;font-size:14px;background:#fff;color:var(--ink)}
#catDlg .cbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:0 24px 12px}
#catDlg .ccount{margin:0 auto 0 0;font-size:14px;color:var(--mute)}
#catDlg .cchip{min-height:36px;padding:0 14px;border:1px solid var(--line);border-radius:99px;background:#fff;font:500 13px Inter,system-ui,sans-serif;color:var(--ink);cursor:pointer;white-space:nowrap}
#catDlg .cchip:hover{border-color:#2F5D3A}
#catDlg .cchip.on{background:#2F5D3A;border-color:#2F5D3A;color:#fff}
.cexq{display:flex;gap:6px;flex-wrap:wrap;margin-top:4px}.cexq .cchip{min-height:36px;padding:0 13px;border:1px solid var(--line);border-radius:99px;background:#fff;font:500 13px Inter,system-ui,sans-serif;color:var(--ink);cursor:pointer;white-space:nowrap}.cexq .cchip:hover{border-color:#2F5D3A}.cexq .cchip.on{background:#2F5D3A;border-color:#2F5D3A;color:#fff}.cexq .cchip[disabled]{opacity:.45;cursor:default}
#catDlg .cb{flex:1;min-height:0;overflow:auto;padding:4px 24px 24px}
#catDlg .cg{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:16px}
#catDlg .ci{position:relative;display:block;width:100%;border:2px solid var(--line);border-radius:12px;overflow:hidden;background:#fff;cursor:pointer;text-align:left;padding:0;font:inherit;color:inherit;transition:border-color .12s,box-shadow .12s}
#catDlg .ci:hover{border-color:#9fb8a5}
#catDlg .ci:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
#catDlg .ci.on{border-color:#2F5D3A;box-shadow:0 0 0 1px #2F5D3A}
#catDlg .ci .ph{aspect-ratio:1/1;display:flex;align-items:center;justify-content:center;background:#fff}
#catDlg .ci .ph img{width:88%;height:88%;object-fit:contain}
#catDlg .ci .tk{position:absolute;top:10px;right:10px;width:26px;height:26px;border-radius:6px;border:2px solid #b9c7bb;background:#fff;display:flex;align-items:center;justify-content:center;color:transparent}
#catDlg .ci.on .tk{background:#2F5D3A;border-color:#2F5D3A;color:#fff}
#catDlg .ci .lb{padding:10px 12px 12px;border-top:1px solid var(--line)}
#catDlg .ci .lb b{display:block;font:600 15px Inter,system-ui,sans-serif}
#catDlg .ci .lb span{display:block;font-size:13px;color:var(--mute);margin-top:2px}
#catDlg .cr{border-left:1px solid var(--line);background:#f7faf6;overflow:auto;padding:20px 22px;display:flex;flex-direction:column;gap:20px;min-height:0}
#catDlg .cex{background:#f8f1df;border:1px solid #ecdcb4;border-radius:12px;padding:14px 16px;font-size:14px;line-height:1.45}
#catDlg .cex .row{display:flex;gap:8px;margin-top:10px}
#catDlg .cex .btn{min-height:38px;font-size:14px;text-decoration:none}
#catDlg .cs h3{margin:0 0 8px;font:600 12px Inter,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--mute)}
#catDlg .cnum{font:600 50px/1 'Cormorant Garamond',Georgia,serif;font-variant-numeric:lining-nums;color:var(--ink)}
#catDlg .cnum small{font:500 14px Inter,system-ui,sans-serif;color:var(--mute);margin-left:6px}
#catDlg .cth{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}
#catDlg .cth span,#catDlg .cth .cthb{padding:0;cursor:default;width:46px;height:46px;border-radius:8px;border:1px solid var(--line);background:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden;font-size:11px;color:var(--mute)}
#catDlg .cth img{width:90%;height:90%;object-fit:contain}
#catDlg .cth .cthb{cursor:pointer;font:inherit;font-size:11px;transition:border-color .15s,box-shadow .15s}#catDlg .cth .cthb:hover,#catDlg .cth .cthb:focus-visible{border-color:#2F5D3A;box-shadow:0 0 0 2px rgba(47,93,58,.18);outline:none}
#catDlg .csw{display:flex;align-items:center;justify-content:space-between;gap:12px;font-weight:500;cursor:pointer}
#catDlg .sw{position:relative;width:48px;height:28px;flex:none}
#catDlg .sw input{position:absolute;inset:0;width:100%;height:100%;opacity:0;margin:0;cursor:pointer;z-index:1}
#catDlg .sw i{position:absolute;inset:0;border-radius:99px;background:#cfd8d0;transition:background .15s}
#catDlg .sw i::after{content:'';position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .15s}
#catDlg .sw input:checked+i{background:#2F5D3A}
#catDlg .sw input:checked+i::after{transform:translateX(20px)}
#catDlg .sw input:focus-visible+i{outline:2px solid var(--gold);outline-offset:2px}
#catDlg .cexp{display:flex;gap:6px;flex-wrap:wrap}
#catDlg #ctExp{margin-top:10px;width:100%;min-height:42px;border:1px solid var(--line);border-radius:8px;padding:0 10px;font-size:15px;background:#fff}
#catDlg .cexpn{font-size:12px;color:var(--mute);margin:8px 0 0}
#catDlg .cwa{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px}
#catDlg .cwa select,#catDlg .cwa input{min-width:0;min-height:44px;border:1px solid var(--line);border-radius:8px;padding:0 10px;font-size:16px;background:#fff;color:var(--ink)}
#catDlg .cwa select{max-width:150px}
#catDlg textarea{width:100%;min-height:96px;margin-top:8px;border:1px solid var(--line);border-radius:8px;padding:10px 12px;font:15px/1.5 Inter,system-ui,sans-serif;direction:rtl;text-align:right;resize:vertical;background:#fff}
#catDlg .cact{display:grid;gap:10px;margin-top:auto;position:sticky;bottom:-20px;background:#f7faf6;padding:12px 0 20px;margin-bottom:-20px;box-shadow:0 -10px 12px -10px rgba(0,0,0,.12)}
#catDlg .cexp{display:grid;grid-template-columns:repeat(4,auto);justify-content:start}
#catDlg .cexp .cchip{padding:0 11px}
#catDlg .cex a.btn{color:var(--ink)}
#catDlg .cmainbtn{width:100%;min-height:52px;border:0;border-radius:10px;background:#2F5D3A;color:#fff;font:600 16px Inter,system-ui,sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}
#catDlg .cmainbtn:hover{background:#264d30}
#catDlg .cexp~.fp-alt,#catDlg #ctExp~.fp-alt{display:block;width:100%;min-height:44px;margin-top:8px;border:1px solid var(--line);border-radius:8px;padding:0 12px;background:#fff;font:400 15px Inter,system-ui,sans-serif}
#catDlg .cmainbtn:disabled,#catDlg .c2 .btn:disabled{opacity:.6;cursor:default}
#catDlg .c2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#catDlg .c2 .btn{width:100%;min-height:46px}
#catDlg .clink{justify-self:center;background:none;border:0;color:var(--mute);text-decoration:underline;cursor:pointer;font-size:14px;padding:8px}
#catDlg .msg{font-size:13px;margin:0}
#catDlg .msg:empty{display:none}
#catDlg .msg.bad{color:var(--red)}
@media(max-width:1250px){#catDlg .cg{grid-template-columns:repeat(4,minmax(0,1fr))}#catDlg .cmain{grid-template-columns:minmax(0,1fr) 340px}}
@media(max-width:1000px){#catDlg .cg{grid-template-columns:repeat(3,minmax(0,1fr))}#catDlg .cf{grid-template-columns:1fr 1fr 1fr}#catDlg .cf .cfq{grid-column:1/-1}}
/* Phone: the send side moves under the pieces; the main button stays at the bottom of the screen */
@media(max-width:760px){
 #catDlg{width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;border-radius:0;margin:0}
 #catDlg .cw{display:block;height:100%;overflow:auto;padding-bottom:150px}   /* room for the fixed button bar */
 #catDlg .ch{position:sticky;top:0;z-index:5;flex-wrap:wrap;gap:8px 10px;padding:12px 14px}
 #catDlg .ch h2{font-size:24px;flex:1 1 calc(100% - 64px)}
 #catDlg .ctag{order:3}
 #catDlg .cmain{display:block}
 #catDlg .cf,#catDlg .cbar{padding-left:14px;padding-right:14px}
 #catDlg .cb{overflow:visible;padding:4px 14px 18px}
 #catDlg .cg{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
 #catDlg .cr{border-left:0;border-top:1px solid var(--line);overflow:visible;padding:18px 14px}
 #catDlg .cact{position:fixed;left:0;right:0;bottom:0;z-index:20;margin:0;display:grid;grid-template-columns:1fr 1fr auto;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:#f7faf6;box-shadow:0 -6px 16px rgba(0,0,0,.12)}
 #catDlg .cact .cmainbtn{grid-column:1/-1;position:static;width:100%;min-height:50px;box-shadow:none}
 #catDlg .cact .c2{display:contents}
 #catDlg .cact .c2 .btn{min-height:42px;width:100%}
 #catDlg .cact .clink{min-height:42px;padding:0 12px;align-self:center}
}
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

const CCS = [['972', 'Israel'], ['1', 'USA / Canada'], ['44', 'UK'], ['33', 'France'], ['32', 'Belgium'], ['41', 'Switzerland'], ['49', 'Germany'], ['39', 'Italy'], ['7', 'Russia'], ['380', 'Ukraine'], ['971', 'UAE'], ['852', 'Hong Kong'], ['91', 'India'], ['86', 'China']];
/* the customer's saved phone, split into country code and number (+972 when there is no code) */
const splitPhone = raw => {
  const s = String(raw || '').trim(); let d = s.replace(/\D/g, '');
  if (!d) return ['972', ''];
  if (s.startsWith('+') || d.startsWith('00')) {
    if (d.startsWith('00')) d = d.slice(2);
    const m = CCS.map(c => c[0]).sort((a, b) => b.length - a.length).find(c => d.startsWith(c));
    if (m) { const rest = d.slice(m.length); return [m, m === '972' ? '0' + rest : rest]; }
    return ['972', s];
  }
  if (d.startsWith('972') && d.length >= 11) return ['972', '0' + d.slice(3)];
  return ['972', s];
};
const waFull = (cc, num) => { const t = String(num || '').trim(); const d = t.replace(/\D/g, ''); if (!d) return ''; if (d.startsWith('00')) return d.slice(2); if (t.startsWith('+')) return d; return cc + d.replace(/^0+/, ''); };
const TICK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

/* "Catalogue for [customer]" (Dec 8 redesign): left = choose pieces, right = send */
async function openPicker(cust) {
  const sel = new Set();
  const nm1 = String(cust.name || '').trim();
  const [cc0, num0] = splitPhone(cust.phone);
  const ccs = CCS.some(c => c[0] === cc0) ? CCS : [[cc0, '+' + cc0], ...CCS];
  cd.innerHTML = `<div class="cw">
   <div class="ch"><h2>Catalogue for ${h(nm1)}</h2><span class="ctag" id="ctTag" hidden>Customer code <b id="ctCode"></b></span><button type="button" class="cx" id="ctClose" aria-label="Close" title="Close">&times;</button></div>
   <div class="cmain">
    <section class="cl" aria-label="Choose pieces">
     <div class="cf"><label class="cfl"><span>Catalogue</span><select id="dk"><option value="">Select</option></select></label>
      <label class="cfl"><span>Description</span><select id="dc"><option value="">Select</option></select></label>
      <label class="cfl"><span>Size</span><select id="dz"><option value="">Select</option></select></label>
      <label class="cfl"><span>Customer type</span><select id="da"><option value="">Select</option></select></label>
      <label class="cfl"><span>Status</span><select id="dst"><option value="">Select</option>${['Available', 'Reserved', 'On approval', 'Sold', 'In workshop'].map(x => `<option>${x}</option>`).join('')}</select></label>
      <label class="cfl cfq"><span>Search</span><input class="cq" type="search" id="ctQ" aria-label="Search by code or description" autocomplete="off"></label></div>
     <div class="cbar"><p class="ccount" id="ctShown">Loading pieces…</p><button type="button" class="cchip" id="ctOnly" aria-pressed="false">Selected only (<span id="ctOnlyN">0</span>)</button><button type="button" class="cchip" id="ctAll">Select all shown</button><button type="button" class="cchip" id="ctNone">Clear selection</button></div>
     <div class="cb"><div class="cg" id="ctG"></div></div>
    </section>
    <aside class="cr" aria-label="Send the catalogue">
     <div class="cex" id="ctDone" hidden><p id="ctDoneT" style="margin:0"></p><div class="row"><button type="button" class="btn" id="ctCopy">Copy link</button><a class="btn" id="ctOpen" target="_blank" rel="noopener">Open</a></div></div>
     <div class="cs"><h3>Selected</h3><div class="cnum"><span id="ctN">0</span><small id="ctNl">pieces</small></div><div class="cth" id="ctTh"></div></div>
     <label class="csw"><span>Show prices</span><span class="sw"><input type="checkbox" id="ctP" role="switch"><i></i></span></label>
     <label class="csw" title="On: on a phone the customer must add the app before seeing the catalogue. Off: they can also view it in the browser."><span>Require the app</span><span class="sw"><input type="checkbox" id="ctReq" role="switch"><i></i></span></label>
     <div class="cs"><h3>Link expires</h3><div class="cexp" role="radiogroup" aria-label="Link expires">${[['7', '7 days'], ['30', '30 days'], ['pick', 'Pick date…']].map(([k, l]) => `<button type="button" class="cchip" role="radio" aria-checked="false" data-exp="${k}">${l}</button>`).join('')}</div>
      <input type="datetime-local" id="ctExp" aria-label="Expiry date and time" hidden><p class="cexpn" id="ctExpN"></p></div>
     <div class="cs"><h3>Send on WhatsApp</h3><div class="cwa"><select id="ctCc" aria-label="Country code">${ccs.map(([k, n]) => `<option value="${k}"${k === cc0 ? ' selected' : ''}>+${k} ${h(n)}</option>`).join('')}</select><input type="tel" id="ctTel" dir="ltr" inputmode="tel" value="${h(num0)}" placeholder="050-1234567" aria-label="WhatsApp number"></div>
      <textarea id="ctMsg" aria-label="Message">Hi ${h(nm1)}, we have prepared a jewellery catalogue for you from Albert Lebar:</textarea></div>
     <p class="msg" id="ctErr" role="status"></p>
     <div class="cact"><button type="button" class="cmainbtn" id="ctSend">${WA_SVG.replace('width="15" height="15"', 'width="20" height="20"').replace('margin-right:5px', 'margin:0')}Save &amp; send on WhatsApp</button>
      <div class="c2"><button type="button" class="btn" id="ctGo">Save only</button><button type="button" class="btn" id="ctPv">Preview</button></div>
      <button type="button" class="clink" id="ctX">Cancel</button></div>
    </aside></div></div>`;
  cd.showModal();
  const $c = s => cd.querySelector(s);
  const err = (m, bad) => { $c('#ctErr').textContent = m; $c('#ctErr').classList.toggle('bad', !!bad); };
  $c('#ctX').onclick = () => cd.close();
  $c('#ctClose').onclick = () => cd.close();
  const {data: items, error} = await db.from('items').select('id,sku,name,category,karat,color,stones,size,price,photo_path,audience,catalogue').is('deleted_at', null).neq('audience', 'Hidden').order('sku');
  if (error) { $c('#ctShown').textContent = 'Could not load pieces: ' + error.message; return; }
  const need = [...new Set(items.map(i => i.photo_path).filter(p => p && !THUMB[p]))];
  for (let k = 0; k < need.length; k += 200) {
    const {data} = await db.storage.from('item-photos').createSignedUrls(need.slice(k, k + 200), 60 * 60 * 6);
    (data || []).forEach(d => { if (d.signedUrl) THUMB[d.path] = d.signedUrl; });
  }
  let {data: ex} = await db.from('customer_catalogues').select('id,token,pin,show_prices,require_app,items,expires_at').eq('customer_id', cust.id).maybeSingle();
  if (ex) { const skus = new Set((ex.items || []).map(x => x.sku)); items.forEach(i => { if (skus.has(i.sku)) sel.add(i.id); }); $c('#ctP').checked = !!ex.show_prices; $c('#ctReq').checked = !!ex.require_app; }

  /* link expiry: No expiry / 7 days / 30 days / Pick date… (an existing expiry stays as it is) */
  let expMode = ex && ex.expires_at ? 'pick' : '7';   // Dec 15 (Albert): every catalogue needs a date — new ones start at 7 days
  if (ex && ex.expires_at) $c('#ctExp').value = dtL(ex.expires_at);
  $c('#ctExp').min = nowL();
  const expVal = () => expMode === 'none' ? '' : expMode === 'pick' ? $c('#ctExp').value : dtL(Date.now() + (+expMode) * 864e5);
  const expNote = () => { const v = expVal(); $c('#ctExpN').textContent = !v ? 'The link keeps working until you change it.' : v < nowL() ? 'Expired on ' + fmtDT(v) + '. Pick a new date and save to reopen it.' : 'The link stops working on ' + fmtDT(v) + '.'; };
  const setExp = m => {
    expMode = m;
    cd.querySelectorAll('[data-exp]').forEach(b => { const on = b.dataset.exp === m; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    $c('#ctExp').hidden = m !== 'pick';
    if (m === 'pick' && !$c('#ctExp').value) $c('#ctExp').value = dtL(Date.now() + 14 * 864e5);
    expNote();
  };
  $c('.cexp').onclick = e => { const b = e.target.closest('[data-exp]'); if (b) setExp(b.dataset.exp); };
  $c('#ctExp').onchange = expNote;
  setExp(expMode);
  let savedExp = ex && ex.expires_at ? dtL(ex.expires_at) : '';

  /* the customer's link and code (saving keeps the same link and the same code) */
  let cur = ex ? {token: ex.token, pin: ex.pin} : null;
  const linkUrl = () => cur ? CAT_BASE + '/c.html?c=' + cur.token : '';
  const waUrl = () => { const u = linkUrl(); const txt = $c('#ctMsg').value.trim() + (u ? '\n' + u : '') + (cur && cur.pin ? '\nYour personal code: ' + cur.pin : '') + (savedExp ? '\nValid until: ' + fmtDT(savedExp) : ''); return 'https://wa.me/' + waFull($c('#ctCc').value, $c('#ctTel').value) + '?text=' + encodeURIComponent(txt); };
  const showLink = note => {
    const u = linkUrl();
    $c('#ctOpen').href = u;
    $c('#ctCopy').textContent = 'Copy link';
    $c('#ctCopy').onclick = async () => { try { await navigator.clipboard.writeText(u); $c('#ctCopy').textContent = 'Link copied'; } catch (e) { err(u); } };
    $c('#ctDoneT').textContent = note; $c('#ctDone').hidden = false;
    if (cur && cur.pin) { $c('#ctCode').textContent = cur.pin; $c('#ctTag').hidden = false; }
  };
  if (ex) showLink(nm1 + ' already has a catalogue. Change the pieces and save, or resend the link.');

  /* Dec 14 (Albert): "this page need the same filter as catalogue" — Catalogue, Description, Size, Customer type, Status, Search,
     tick-box lists (msel.js) and the Inventory size charts */
  ['dk', 'dc', 'dz', 'da', 'dst'].forEach(id => { (window.MSEL = window.MSEL || {})[id] = []; });
  const uq = a => [...new Set(a.filter(Boolean))].sort((x, y) => String(x).localeCompare(String(y), undefined, {numeric: true}));
  const addOpts = (id, vals) => vals.forEach(v => $c('#' + id).add(new Option(v, v)));
  addOpts('dk', uq(items.map(i => i.catalogue || 'Lebar'))); addOpts('dc', uq(items.map(i => i.category))); addOpts('da', uq(items.map(i => i.audience || 'Both')));
  const mv = id => ((window.MSEL || {})[id] || []).slice(), SC = () => window.SIZE_CHARTS || {};
  const zRow = i => { const c = SC(); return i.category === 'Rings' && c.ringRow ? c.ringRow(i.size) : i.category === 'Bracelets' && c.braceletRow ? c.braceletRow(i.size) : i.category === 'Pendants' && c.pendantRow ? c.pendantRow(i.size) : null; };
  const fillSizes = () => {
    const c = mv('dc'), ch = SC(), rings = c.includes('Rings'), brace = c.includes('Bracelets'), pend = c.includes('Pendants');
    const chart = cat => (rings && cat === 'Rings') || (brace && cat === 'Bracelets') || (pend && cat === 'Pendants');
    const zs = [...(rings && ch.RING_SIZES ? ch.RING_SIZES.map(r => r.label) : []), ...(brace && ch.BRACELET_SIZES ? ch.BRACELET_SIZES.map(r => r.label) : []), ...(pend && ch.PENDANT_SIZES ? ch.PENDANT_SIZES.map(r => r.label) : []),
      ...uq(items.filter(i => (!c.length || c.includes(i.category)) && !chart(i.category)).map(i => i.size && String(i.size)))];
    const fz = $c('#dz'), have = [...fz.options].slice(1).map(o => o.value);
    if (have.join('\u0001') !== zs.join('\u0001')) { while (fz.options.length > 1) fz.remove(1); zs.forEach(v => fz.add(new Option(v, v))); }
    window.MSEL.dz = mv('dz').filter(v => zs.includes(v));
  };
  fillSizes();
  let PST = null;
  db.from('item_pieces').select('item_id,status').is('deleted_at', null).then(({data}) => { if (!data) return; PST = new Map(); data.forEach(p => { const v = p.status || 'Available'; if (!PST.has(p.item_id)) PST.set(p.item_id, new Set()); PST.get(p.item_id).add(v); }); if (mv('dst').length) draw(); });
  if (window.MSEL_RELABEL) window.MSEL_RELABEL();
  let shown = [], onlySel = false;
  const count = () => {
    $c('#ctN').textContent = sel.size; $c('#ctNl').textContent = sel.size === 1 ? 'piece' : 'pieces'; $c('#ctOnlyN').textContent = sel.size;
    const pick = items.filter(i => sel.has(i.id)), max = 10;
    /* Dec 16 (Albert): "when click on the item i need to access to it" – each selected piece opens its details */
    $c('#ctTh').innerHTML = pick.slice(0, max).map(i => `<button type="button" class="cthb" data-thopen="${i.id}" title="Open ${h(i.sku)}" aria-label="Open ${h(i.sku)}">${THUMB[i.photo_path] ? `<img src="${h(THUMB[i.photo_path])}" alt="">` : h(i.sku)}</button>`).join('') + (pick.length > max ? `<span>+${pick.length - max}</span>` : '');
  };
  const card = i => `<button type="button" class="ci${sel.has(i.id) ? ' on' : ''}" data-ci="${i.id}" aria-pressed="${sel.has(i.id)}"><span class="tk">${TICK}</span><div class="ph">${THUMB[i.photo_path] ? `<img src="${h(THUMB[i.photo_path])}" alt="" loading="lazy">` : '<span class="muted">No photo</span>'}</div><div class="lb"><b>${h(i.sku)}</b><span>${h(title(i))}${i.size ? ' · ' + h(i.size) : ''}</span></div></button>`;
  const draw = () => {
    const q = $c('#ctQ').value.toLowerCase(), c = mv('dc'), a = mv('da'), k = mv('dk'), z = mv('dz'), st = mv('dst');
    const zOk = i => !z.length || z.includes(String(i.size || '')) || (() => { const r = zRow(i); return !!r && z.includes(r.label); })();
    shown = items.filter(i => (!onlySel || sel.has(i.id)) && (!c.length || c.includes(i.category)) && (!a.length || a.includes(i.audience || 'Both')) && (!k.length || k.includes(i.catalogue || 'Lebar')) && zOk(i)
      && (!st.length || (PST && PST.get(i.id) && st.some(x => PST.get(i.id).has(x)))) && [i.sku, i.name, i.stones, i.category, title(i)].join(' ').toLowerCase().includes(q));
    $c('#ctShown').textContent = shown.length + (shown.length === 1 ? ' piece shown' : ' pieces shown');
    $c('#ctG').innerHTML = shown.length ? shown.map(card).join('') : `<p class="muted">${onlySel ? 'No pieces selected yet.' : 'No pieces match.'}</p>`;
  };
  $c('#ctQ').oninput = draw; ['#dk', '#dc', '#dz', '#da', '#dst'].forEach(id => $c(id).onchange = () => { if (id === '#dc') fillSizes(); draw(); });
  $c('#ctTh').onclick = e => {
    const b = e.target.closest('[data-thopen]'); if (!b) return;
    const A = window.ALX || {}, id = +b.dataset.thopen;
    const row = ((A.allItems && A.allItems()) || []).find(x => +x.id === id) || items.find(x => +x.id === id);
    if (row && A.openForm) A.openForm('items', row);
  };
  $c('#ctG').onclick = e => { const b = e.target.closest('[data-ci]'); if (!b) return; const id = +b.dataset.ci; sel.has(id) ? sel.delete(id) : sel.add(id); b.classList.toggle('on', sel.has(id)); b.setAttribute('aria-pressed', sel.has(id)); count(); };
  $c('#ctOnly').onclick = () => { onlySel = !onlySel; $c('#ctOnly').classList.toggle('on', onlySel); $c('#ctOnly').setAttribute('aria-pressed', onlySel); draw(); };
  $c('#ctAll').onclick = () => { shown.forEach(i => sel.add(i.id)); draw(); count(); };
  $c('#ctNone').onclick = () => { sel.clear(); draw(); count(); };
  draw(); count();

  $c('#ctPv').onclick = () => {
    const pick = items.filter(i => sel.has(i.id)), prices = $c('#ctP').checked;
    pv.innerHTML = `<button type="button" class="pvx" aria-label="Close preview" title="Close">&times;</button><div class="pvbar">Preview: this is how ${h(nm1)} will see the catalogue</div><header><p class="pvlogo">Albert Lebar</p><p class="pvtag">Fine Jewellery · Diamond Exchange, Ramat Gan</p><p class="pvfor">Selected for ${h(nm1)}</p></header><main>${pick.length ? `<div class="pvgrid">${pick.map(i => `<article class="pvcard"><div class="pvph">${THUMB[i.photo_path] ? `<img src="${h(THUMB[i.photo_path])}" alt="">` : '<span class="pvno">Photo on request</span>'}</div><div class="pvtx"><h3>${h(title(i))}</h3><div class="pvcode">${h(i.sku)}</div>${[metal(i), i.stones, i.size ? 'Size ' + i.size : ''].filter(Boolean).map(x => `<div class="pvdet">${h(x)}</div>`).join('')}${prices && Number(i.price) > 0 ? `<div class="pvprice">₪${Math.round(i.price).toLocaleString('en-US')}</div>` : '<div class="pvask">Price on request</div>'}</div></article>`).join('')}</div>` : '<p class="pvmsg">No pieces selected yet.</p>'}</main>`;
    pv.querySelector('.pvx').onclick = () => pv.close();
    pv.showModal(); pv.scrollTop = 0;
  };
  const busy = on => ['#ctSend', '#ctGo'].forEach(id => { $c(id).disabled = on; });
  const telOk = () => { const t = $c('#ctTel').value.trim(), n = waFull($c('#ctCc').value, t); return !t || (n.length >= 9 && n.length <= 15); };
  /* Save works as before: a customer who already has a catalogue keeps the same link and the same code */
  const save = async () => {
    if (!telOk()) { err('The WhatsApp number looks incomplete. Fix it, or leave it empty to choose the contact in WhatsApp.', 1); return false; }
    const exv = expVal();
    if (!exv) { err('Choose when the link expires (7 days, 30 days or a date). Without a date the customer cannot log in.', 1); return false; }
    if (exv < nowL()) { err('That time has already passed. Pick a later date and time.', 1); return false; }
    busy(true); err(ex ? 'Saving the catalogue…' : 'Creating the catalogue…');
    const pick = items.filter(i => sel.has(i.id)), prices = $c('#ctP').checked;
    const paths = pick.map(i => i.photo_path).filter(Boolean), long = {};
    for (let k = 0; k < paths.length; k += 200) {
      const {data} = await db.storage.from('item-photos').createSignedUrls(paths.slice(k, k + 200), 60 * 60 * 24 * 365);
      (data || []).forEach(d => { if (d.signedUrl) long[d.path] = d.signedUrl; });
    }
    const snap = pick.map(i => ({sku: i.sku, title: title(i), metal: metal(i), stones: i.stones || '', size: i.size || '', price: prices && Number(i.price) > 0 ? Number(i.price) : null, photo: long[i.photo_path] || null}));
    const rec = {customer_name: cust.name, show_prices: prices, require_app: $c('#ctReq').checked, items: snap, expires_at: exv ? new Date(exv).toISOString() : null, updated_at: new Date().toISOString()};
    const {data: row, error: e2} = ex
      ? await db.from('customer_catalogues').update(rec).eq('id', ex.id).select('token,pin').single()
      : await db.from('customer_catalogues').insert(Object.assign({customer_id: cust.id}, rec)).select('id,token,pin').single();
    busy(false);
    if (e2) { err('Could not save the catalogue: ' + e2.message, 1); return false; }
    if (!ex) ex = row;
    cur = {token: row.token, pin: row.pin}; savedExp = exv;
    err(''); showLink('Catalogue saved. The link stays the same for ' + nm1 + '.');
    TOK = null; tagRows();
    return true;
  };
  $c('#ctGo').onclick = () => { save(); };
  $c('#ctSend').onclick = async () => {
    const t = $c('#ctTel').value.trim();
    if (!t) { err('Add the WhatsApp number first.', 1); $c('#ctTel').focus(); return; }
    if (!telOk()) { err('The WhatsApp number looks incomplete.', 1); $c('#ctTel').focus(); return; }
    /* Dec 14 (Albert): on a phone (or in the installed app) an empty window opened first often stays blank, so WhatsApp never opens.
       There: save, then go straight to WhatsApp in the same window (the phone hands the wa.me link to the WhatsApp app). */
    const phone = /android|iphone|ipad|ipod/i.test(navigator.userAgent) || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    const win = phone ? null : window.open('', '_blank');           // computer: opened on the click, so the browser does not block it after saving
    const ok = await save();
    if (!ok) { if (win) win.close(); return; }
    const url = waUrl();
    if (win) { try { win.opener = null; } catch (e) {} win.location.href = url; } else location.href = url;
  };
}

function attach() {
  const t = form.querySelector('h2');
  if (!t || !/^Edit (customer|contact)$/.test(t.textContent.trim()) || form.querySelector('#mkCat')) return;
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
    { const ci = form.querySelector('#f_country') || form.querySelector('#f_city'), at = (ci && ci.closest('label')) || phLbl; at.after(lb); }   /* after the address line (Country) */   /* Dec 23 (Albert): First | Last | Phone on the first line, Email | City, then the catalogue code */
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
        const note = () => { const v = expIn.value, t0 = nowL(); (form.querySelector('#f_cexpN') || {}).textContent = !tok ? 'Set with the catalogue' : !v ? 'No date – the customer cannot log in' : v < t0 ? 'Expired. Pick a new date and save to reopen it.' : 'Link works until ' + fmtDT(v); };
        if (tok && c) { expIn.value = exp; expIn.dataset.orig = exp; expIn.dataset.cid = c.id; expIn.disabled = false; }
        expIn.addEventListener('input', () => { exp = expIn.value; note(); upd(); mark(); }); note();
        /* Dec 15 (Albert): same quick choices as "Create catalogue" — No expiry · 7 days · 30 days · Pick date… */
        const qc = document.createElement('div'); qc.className = 'cexq'; qc.setAttribute('role', 'group'); qc.setAttribute('aria-label', 'Quick expiry');
        qc.innerHTML = [['7', '7 days'], ['30', '30 days'], ['pick', 'Pick date…']].map(([k, l]) => `<button type="button" class="cchip" data-qexp="${k}"${tok && c ? '' : ' disabled'}>${l}</button>`).join('');
        expIn.closest('label').appendChild(qc);
        let qPick = false;
        const mark = () => { const v = expIn.value, d = v ? Math.round((new Date(v) - Date.now()) / 864e5) : null, k = qPick ? 'pick' : !v ? '' : d === 7 ? '7' : d === 30 ? '30' : 'pick'; qc.querySelectorAll('[data-qexp]').forEach(b => b.classList.toggle('on', b.dataset.qexp === k)); };
        qc.addEventListener('click', e => {
          const b = e.target.closest('[data-qexp]'); if (!b || b.disabled) return; e.preventDefault();
          const k = b.dataset.qexp; qPick = k === 'pick';
          if (k === 'pick') { mark(); setTimeout(() => { if (expIn._fp) expIn._fp.open(); else expIn.focus(); }, 0); return; }
          expIn.value = k === 'none' ? '' : dtL(Math.ceil((Date.now() + (+k) * 864e5) / 9e5) * 9e5);   // rounded up to the next quarter hour
          expIn.dispatchEvent(new Event('input', {bubbles: true}));
        });
        mark();
      }
      codeIn.addEventListener('input', () => { codeIn.value = codeIn.value.replace(/\D/g, '').slice(0, 4); pin = codeIn.value.length === 4 ? codeIn.value : pin; upd(); });
    }
    const upd = () => {
      const l = waLink({name: nm, phone: (form.querySelector('#f_phone') || {}).value}, tok, pin, exp);
      w.href = l || '#';
      w.style.opacity = l ? '' : '.35'; w.style.pointerEvents = l ? '' : 'none';
      w.title = l ? (tok ? 'Send the catalogue on WhatsApp' : 'Open a WhatsApp chat') : 'The phone number is missing or incomplete';
      const em = ((form.querySelector('#f_email') || {}).value || '').trim(), okm = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em);
      m.href = 'https://mail.google.com/mail/?view=cm&fs=1' + (okm ? '&to=' + encodeURIComponent(em) : '') + '&su=' + encodeURIComponent(tok ? 'Your catalogue from Albert Lebar' : 'Albert Lebar') + '&body=' + encodeURIComponent(catMsg(nm, tok, pin, exp));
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
let busy = false, CUS = {}, PIN = {}, EXP = {}, SEEN = {}, NIC = {}, ONL = null;
const DIAL = {1:'US',7:'RU',20:'EG',27:'ZA',30:'GR',31:'NL',32:'BE',33:'FR',34:'ES',36:'HU',39:'IT',40:'RO',41:'CH',43:'AT',44:'GB',45:'DK',46:'SE',47:'NO',48:'PL',49:'DE',51:'PE',52:'MX',54:'AR',55:'BR',56:'CL',57:'CO',58:'VE',60:'MY',61:'AU',62:'ID',63:'PH',64:'NZ',65:'SG',66:'TH',81:'JP',82:'KR',84:'VN',86:'CN',90:'TR',91:'IN',92:'PK',98:'IR',212:'MA',213:'DZ',216:'TN',234:'NG',251:'ET',254:'KE',351:'PT',352:'LU',353:'IE',356:'MT',357:'CY',358:'FI',359:'BG',370:'LT',371:'LV',372:'EE',373:'MD',374:'AM',375:'BY',380:'UA',381:'RS',385:'HR',386:'SI',420:'CZ',421:'SK',852:'HK',886:'TW',961:'LB',962:'JO',965:'KW',966:'SA',971:'AE',972:'IL',973:'BH',974:'QA',994:'AZ',995:'GE',998:'UZ'};
const country = raw => { const t = String(raw || '').trim(); let d = t.replace(/\D/g, ''); if (!d) return ''; if (t.startsWith('+')) {} else if (d.startsWith('00')) d = d.slice(2); else if (d.startsWith('0')) return 'IL'; else if (!d.startsWith('972') && d.length <= 10) return 'IL'; for (const n of [3, 2, 1]) if (DIAL[d.slice(0, n)]) return DIAL[d.slice(0, n)]; return ''; };
let RN = null; try { RN = new Intl.DisplayNames(['en'], {type: 'region'}); } catch (e) {}
const flagHTML = raw => { const c = country(raw); return c ? `<img class="fl" src="https://flagcdn.com/w40/${c.toLowerCase()}.png" alt="${c}" title="${RN ? RN.of(c) : c}" width="22" height="16" loading="lazy">` : ''; };
const CLIST = Object.entries(DIAL).map(([k, c]) => ({k, c, n: RN ? RN.of(c) : c})).sort((a, b) => a.c === 'IL' ? -1 : b.c === 'IL' ? 1 : a.n.localeCompare(b.n));
const phoneCountry = () => {
  if (!/customer|contact/i.test((form.querySelector('h2') || {}).textContent || '')) return;   // Dec 13: the window is now "Edit contact"
  [['#f_phone', 'phCc'], ['#f_phone2', 'phCc2']].forEach(([q, ccId]) => {   /* Dec 23 (Albert): Phone 2 gets the same flag box as Phone */
  const ph = form.querySelector(q);
  if (!ph || form.querySelector('#' + ccId)) return;
  const row = document.createElement('div'); row.className = 'phrow';
  ph.before(row);
  const cc = document.createElement('span'); cc.className = 'phcc'; cc.id = ccId;
  cc.innerHTML = '<span class="phccv"></span><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg><select aria-label="Country">' + CLIST.map(o => `<option value="${o.k}">${h(o.n)} (+${o.k})</option>`).join('') + '</select>';
  row.appendChild(cc); row.appendChild(ph);
  const sel = cc.querySelector('select'), lab = cc.querySelector('.phccv');
  const show = () => { const c = country(ph.value) || 'IL', k = (CLIST.find(o => o.c === c) || {}).k || '972'; sel.value = k; lab.innerHTML = flagHTML('+' + k) + (ph.value.trim().startsWith('+') ? '' : '+' + k);   /* Dec 23 (Albert): "+82 shows twice" — the number already starts with +82, so the box shows the flag only */ cc.title = (RN ? RN.of(c) : c) + ' (+' + k + ')'; };
  sel.onchange = () => {
    const k = sel.value, v = ph.value.trim(), cur = (CLIST.find(o => o.c === (country(v) || 'IL')) || {}).k || '972';
    let d = v.replace(/\D/g, '');
    if (v.startsWith('+')) d = d.slice(cur.length); else if (d.startsWith('00')) d = d.slice(2 + cur.length); else if (d.startsWith('0')) d = d.slice(1);
    ph.value = k === '972' ? (d ? '0' + d : '') : '+' + k + ' ' + d;
    ph.dispatchEvent(new Event('input', {bubbles: true}));
    show(); ph.focus();
  };
  ph.addEventListener('input', show); show();
  });
};
new MutationObserver(phoneCountry).observe(form, {childList: true});
let CT = null;
const custType = async () => {
  /* Dec 14 (Albert): Customer type moved into the "Customer type + Categories" box (app.js). Here only Code and
     Catalogue expiration stay side by side, where they were. */
  const t = ((form.querySelector('h2') || {}).textContent || '').trim();
  if (!/customer|contact/i.test(t) || form.querySelector('.trio')) return;
  const code = form.querySelector('#f_code'), cx = form.querySelector('#f_cexp');
  if (code && cx) { const row = document.createElement('div'); row.className = 'trio duo'; code.closest('label').before(row); row.appendChild(code.closest('label')); row.appendChild(cx.closest('label')); }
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
const normT = v => { if (TYPES.includes(v)) return v; if (v == null) return ''; const C = window.CTYPES; return C ? (C.pw(v) || (C.list(v).length ? '' : 'Private')) : 'Private'; };   // Dec 15: reads "Private,Supplier" etc. as its P/W part
const keepCS = (raw, pw) => { const C = window.CTYPES; if (!C) return pw; const rest = C.list(raw).filter(x => x !== 'Private' && x !== 'Wholesale'); if (!rest.length) return pw; const l = (pw === 'Both' ? ['Private', 'Wholesale'] : pw ? [pw] : []).concat(rest); return C.join(l); };   // cycling P/W here keeps C and S
const tKey = v => ({Private: 'p', Wholesale: 'w', Both: 'b'})[v] || 'e';
const tName = v => v || 'None';
const stSrc = (ty, on) => { const k = tKey(ty); return k === 'p' || k === 'w' ? BADGE[on ? k : k + 'off'] : BADGE[k]; };
const stTip = (ty, on, ls) => tName(ty) + ' · ' + (on ? 'online now' : (ls ? seenTxt(ls).toLowerCase() : 'not online'));
const drawOnl = () => { const o = document.getElementById('onl'); if (!o) return; const ls = SEEN[+o.dataset.cid], on = isOn(ls), ty = o.dataset.ty || ''; o.className = on ? 'on' : ''; o.innerHTML = `<img class="stb" alt="${h(stTip(ty, on, ls))}" title="${h(stTip(ty, on, ls))}" src="${stSrc(ty, on)}">` + (on ? 'Online now: viewing the catalogue' : seenTxt(ls)); };
const seenTxt = t => { if (!t) return 'Has not opened the catalogue yet'; const x = new Date(t), m = Math.round((Date.now() - x) / 60000); return 'Last seen ' + (m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : fmtDT(dtL(x))); };
const stHTML = id => { const on = isOn(SEEN[id]), ty = normT((CUS[id] || {}).customer_type), tip = stTip(ty, on, SEEN[id]); return `<span class="olb" data-ol="${id}"><button type="button" class="sb" data-ty="${id}" title="${h(tip)} (tap to change the type)" aria-label="${h(tip)}. Tap to change the customer type."><img alt="" src="${stSrc(ty, on)}"></button></span>`; };
const onHTML = id => `<span class="ol on" data-olt="${id}"${isOn(SEEN[id]) ? '' : ' hidden'}>Online</span>`;
/* Dec 15 (Albert): "Online" button on the contact cards — same rule (catalogue seen in the last 2 minutes), shown / hidden on every refresh */
const drawCardsOnl = () => document.querySelectorAll('[data-olc]').forEach(b => { const on = isOn(SEEN[+b.dataset.olc]); if (b.hidden === on) b.hidden = !on; });
const drawOnline = id => { document.querySelectorAll(`[data-olc="${id}"]`).forEach(b => { b.hidden = !isOn(SEEN[id]); }); const sp = document.querySelector(`[data-ol="${id}"]`); if (sp) { const tmp = document.createElement('span'); tmp.innerHTML = stHTML(id); sp.replaceWith(tmp.firstChild); } const ot = document.querySelector(`[data-olt="${id}"]`); if (ot) ot.hidden = !isOn(SEEN[id]); };
const WA_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true" style="margin-right:5px"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3z"/></svg>';
const WA_ICO = WA_SVG.replace('width="15" height="15"', 'width="20" height="20"').replace('margin-right:5px', 'margin:0');
const MAIL_ICO = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/></svg>';
const catMsg = (name, t, pin, exp) => t ? `Hi ${name}, we have prepared a jewellery catalogue for you from Albert Lebar:\n${CAT_BASE}/c.html?c=${t}\n1. Open the link and tap "Add to my phone".\n2. Open Albert Lebar from your home screen and sign in.${pin ? '\nYour personal code: ' + pin : ''}${exp ? '\nValid until: ' + fmtDT(String(exp)) : ''}` : `Hi ${name}, `;
const waLink = (c, t, pin, exp) => { const n = waNumber(c && c.phone); if (n.length < 9 || n.length > 15 || (n.startsWith('9725') && n.length !== 12)) return ''; const msg = t ? `Hi ${c.name}, we have prepared a jewellery catalogue for you from Albert Lebar:\n${CAT_BASE}/c.html?c=${t}\n1. Open the link and tap "Add to my phone".\n2. Open Albert Lebar from your home screen and sign in.${pin ? '\nYour personal code: ' + pin : ''}${exp ? '\nValid until: ' + fmtDT(String(exp)) : ''}` : `Hi ${c.name}, `; return 'https://wa.me/' + n + '?text=' + encodeURIComponent(msg); };
async function tagRows() {
  const tb = document.querySelector('#cus table');
  if (!tb || busy) return;
  const rows = [...tb.querySelectorAll('tr.row[data-t="customers"]')];
  if (!rows.length || rows.every(r => r.querySelector('td.vc'))) return;
  busy = true;
  if (!TOK) {
    const [{data}, {data: cs}] = await Promise.all([db.from('customer_catalogues').select('customer_id,token,pin,expires_at,last_seen_at,items'), db.from('customers').select('id,name,phone,customer_type')]);
    TOK = {}; CUS = {}; NIC = {};
    (data || []).forEach(r => { NIC[r.customer_id] = Array.isArray(r.items) ? r.items.length : 0; TOK[r.customer_id] = r.token; PIN[r.customer_id] = r.pin; EXP[r.customer_id] = r.expires_at ? dtL(r.expires_at) : ''; SEEN[r.customer_id] = r.last_seen_at; });
    (cs || []).forEach(c => { CUS[c.id] = c; });
  }
  busy = false;
  const hr = tb.querySelector('thead tr');
  if (hr && !hr.querySelector('th.vc')) hr.insertAdjacentHTML('beforeend', '<th class="vc">Catalogue</th>');
  /* Dec 11 (Albert): how many pieces are in each customer's catalogue */
  if (hr && !hr.querySelector('th.ic')) hr.querySelector('th.vc').insertAdjacentHTML('beforebegin', '<th class="ic n">Items</th>');
  if (hr && !hr.querySelector('th.pc') && hr.children[1]) hr.children[1].insertAdjacentHTML('afterend', '<th class="pc">Code</th>');
  tb.querySelectorAll('tr.row[data-t="customers"]').forEach(r => {
    let td = r.querySelector('td.vc');
    if (!td) { td = document.createElement('td'); td.className = 'vc'; td.dataset.l = 'Catalogue'; r.appendChild(td); }
    const id = +r.dataset.id, t = TOK[id];
    let ic = r.querySelector('td.ic');
    if (!ic) { ic = document.createElement('td'); ic.className = 'ic n'; ic.dataset.l = 'Items'; td.before(ic); }
    ic.textContent = t ? String(NIC[id] || 0) : '—';
    ic.title = t ? (NIC[id] || 0) + (NIC[id] === 1 ? ' piece' : ' pieces') + ' in this customer\'s catalogue' : 'No catalogue yet';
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
    const raw = CUS[id].customer_type, old = normT(raw), nv = keepCS(raw, TYPES[(TYPES.indexOf(old) + 1) % TYPES.length]);
    const paint = v => { CUS[id].customer_type = v || null; drawOnline(id); };
    rb.disabled = true; paint(nv);
    const {error} = await db.from('customers').update({customer_type: nv || null}).eq('id', id);
    if (error) { paint(raw); alert('Could not save the customer type. Try again.'); }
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
if (view) new MutationObserver(() => { if (document.querySelector('#cus table')) tagRows(); if (document.querySelector('[data-olc]')) drawCardsOnl(); }).observe(view, {childList: true, subtree: true});
const editDlg = form.closest('dialog'); if (editDlg) editDlg.addEventListener('close', () => { TOK = null; });
const toast = msg => { let box = document.getElementById('olToast'); if (!box) { box = document.createElement('div'); box.id = 'olToast'; document.body.appendChild(box); } const d = document.createElement('div'); d.innerHTML = '<i></i>' + h(msg); box.appendChild(d); setTimeout(() => d.remove(), 10000); };
const poll = async () => {
  const {data} = await db.from('customer_catalogues').select('customer_id,customer_name,last_seen_at');
  if (!data) return;
  const now = {};
  data.forEach(r => { SEEN[r.customer_id] = r.last_seen_at; now[r.customer_id] = isOn(r.last_seen_at); if (ONL && now[r.customer_id] && !ONL[r.customer_id]) toast(r.customer_name + ' is viewing the catalogue now'); });
  ONL = now;
  document.querySelectorAll('[data-ol]').forEach(sp => drawOnline(+sp.dataset.ol));
  drawCardsOnl();
  const o = document.getElementById('onl');
  if (o) drawOnl();
};
poll(); setInterval(poll, 30000);
})();
