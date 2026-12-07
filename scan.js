/* Barcode scan window (Albert, Dec 7). window.alScan(onCode, title) opens it; onCode(code) gets the scanned text.
   Works with the phone/tablet camera and with a USB/Bluetooth scanner (which types the code + Enter).
   Used by additems.js: Scan in Edit product fills Code in a new "Add items" row. */
(() => {
const ZX = 'https://cdn.jsdelivr.net/npm/@zxing/browser@0.2.1/umd/zxing-browser.min.js';
const ZX_SRI = 'sha384-HRtzk9lZgkbSgvUyQrnfC/GxiXZgwaNyD7hC9wcXlsBpDhkS80ISl73juef2FRuf';
const ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 8v8M10 8v8M14 8v8M17 8v8"/></svg>';

document.head.insertAdjacentHTML('beforeend', `<style>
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
  dlg.innerHTML = `<div class="sd"><h3><span>Scan</span> <button type="button" class="btn sm" data-x aria-label="Close">✕</button></h3>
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

function openScan(onDone, title) {
  const d = ensureDlg(), inp = d.querySelector('#scanIn'), msg = d.querySelector('.msg');
  const say = (m, bad) => { msg.textContent = m; msg.classList.toggle('bad', !!bad); };
  d.querySelector('h3 span').textContent = title || 'Scan';
  let done = false;
  const onCode = raw => {
    const code = String(raw || '').trim().slice(0, 64);
    if (!code || done) return;
    done = true; stop(); d.close(); onDone(code);
  };
  inp.value = ''; say('');
  inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); onCode(inp.value); } };
  d.showModal(); inp.focus();
  startCamera(onCode, say);
}
window.alScan = openScan;
window.alScanIcon = ICON;
})();
