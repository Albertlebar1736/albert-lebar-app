/* ---------- Business card on Contacts (Albert, Dec 23) ----------
   Edit contact / New contact → "Business card" box with Front and Back.
   Tap a side to take a photo or choose a file; ✕ removes it; tap a saved card to see it big.
   Files go to the private storage bucket "contact-cards" as <contact id>/front.jpg and back.jpg.
   Only the team members who can see Contacts can open them (storage policies), and only editors can change them.
   Nothing in the database tables changes.
   Adding a card photo also reads it and fills the empty contact fields (see readCard below). */
(() => {
const B = 'contact-cards', SIDES = [['front', 'Front'], ['back', 'Back']];
const sb = () => window.ALX && window.ALX.sb;
const ro = () => !!(window.ALX && window.ALX.ro && window.ALX.ro());
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let pend = {};   // side → {file} | {del:true}

document.head.insertAdjacentHTML('beforeend', `<style>
.bzc{display:flex;flex-direction:column;gap:6px}
.bzc .bzr{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.bzs{position:relative;border:1.5px dashed #c9c4b8;border-radius:10px;aspect-ratio:1.75/1;background:#faf9f6;display:flex;align-items:center;justify-content:center;overflow:hidden;cursor:pointer}
.bzs.has{border-style:solid;border-color:#d9d4c8;background:#fff}
.bzs img{width:100%;height:100%;object-fit:contain;display:none}
.bzs.has img{display:block}
.bzs .bze{display:flex;flex-direction:column;align-items:center;gap:4px;color:#6b6b6b;font:500 12.5px/1.2 Inter,system-ui,sans-serif;text-align:center;padding:6px}
.bzs .bze b{font:600 22px/1 Inter,system-ui,sans-serif;color:#2F5D3A}
.bzs.has .bze{display:none}
.bzs .bzl{position:absolute;left:6px;top:6px;background:rgba(255,255,255,.92);border-radius:6px;padding:2px 7px;font:600 11px/1.4 Inter,system-ui,sans-serif;color:#141414;display:none}
.bzs.has .bzl{display:block}
.bzs .bzx{position:absolute;right:6px;top:6px;width:26px;height:26px;border-radius:50%;border:0;background:rgba(20,20,20,.72);color:#fff;font:600 14px/26px Inter,system-ui,sans-serif;text-align:center;cursor:pointer;display:none;padding:0}
.bzs.has .bzx{display:block}
.bzs .bzw{position:absolute;inset:auto 0 0 0;background:rgba(255,255,255,.9);font:500 11px/1.6 Inter,system-ui,sans-serif;text-align:center;color:#6b6b6b}
.bzc input[type=file]{display:none}
.bzc.ro .bzx{display:none!important}
.bzc .bzm{color:#6b6b6b;font:500 12.5px/1.4 Inter,system-ui,sans-serif}
.bzc .bzm.ok{color:#2F5D3A}
.bzfill{background:#EAF3EC!important}
.bzc .bzh{display:flex;align-items:center;justify-content:space-between;gap:10px}
.bzc .bzscan{display:inline-flex;align-items:center;gap:7px;min-height:38px;padding:0 14px;border-radius:10px;border:1px solid #2F5D3A;background:#2F5D3A;color:#fff;font:600 13.5px/1 Inter,system-ui,sans-serif;cursor:pointer}
.bzc .bzscan svg{width:17px;height:17px}
.bzc.ro .bzscan{display:none}
.bzcam{position:fixed;inset:0;z-index:10000;background:#0f1210;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:16px}
.bzcam .bzv{position:relative;width:min(100%,760px);aspect-ratio:4/3;max-height:70vh;border-radius:12px;overflow:hidden;background:#000}
.bzcam video{width:100%;height:100%;object-fit:cover;display:block}
.bzcam .bzg{position:absolute;left:8%;right:8%;top:50%;transform:translateY(-50%);aspect-ratio:1.75/1;border:3px solid #fff;border-radius:12px;box-shadow:0 0 0 2000px rgba(0,0,0,.45)}
.bzcam .bzt{color:#fff;font:500 15px/1.4 Inter,system-ui,sans-serif;text-align:center}
.bzcam .bzb{display:flex;gap:12px}
.bzcam button{min-height:48px;padding:0 22px;border-radius:12px;border:1px solid #fff;background:transparent;color:#fff;font:600 15px/1 Inter,system-ui,sans-serif;cursor:pointer}
.bzcam button.go{background:#fff;color:#141414}
.bzbig{position:fixed;inset:0;z-index:9999;background:rgba(15,18,16,.88);display:flex;align-items:center;justify-content:center;padding:20px;cursor:zoom-out}
.bzbig img{max-width:100%;max-height:100%;border-radius:8px;background:#fff}
</style>`);

const slot = ([k, l]) => `<div class="bzs" data-bzs="${k}" role="button" tabindex="0" aria-label="${l} of business card">
  <img alt="${l} of business card"><span class="bzl">${l}</span>
  <button type="button" class="bzx" data-bzx="${k}" title="Remove ${l.toLowerCase()}" aria-label="Remove ${l.toLowerCase()}">✕</button>
  <span class="bze"><b>+</b>${l}<small>photo or file</small></span>
  <input type="file" accept="image/*" data-bzf="${k}"></div>`;
const CAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-2.5h6L17 8h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/></svg>';

const html = row => {
  pend = {};
  const id = row && row.id ? row.id : '';
  if (id) setTimeout(() => fill(id), 0);
  return `<div class="f w bzc${ro() ? ' ro' : ''}" id="bzBox" data-id="${esc(id)}"><div class="bzh"><span>Business card</span><button type="button" class="bzscan" id="bzScan">${CAM}Scan card</button></div><input type="file" accept="image/*" capture="environment" id="bzCapIn" hidden><div class="bzr">${SIDES.map(slot).join('')}</div></div>`;
};

const setImg = (k, src) => {
  const s = document.querySelector(`#bzBox [data-bzs="${k}"]`); if (!s) return;
  const im = s.querySelector('img');
  if (src) { im.src = src; s.classList.add('has'); } else { im.removeAttribute('src'); s.classList.remove('has'); }
};

async function fill(id) {
  const box = document.getElementById('bzBox'); if (!box || box.dataset.id !== String(id) || !sb()) return;
  const {data, error} = await sb().storage.from(B).list(String(id), {limit: 20});
  if (error || !data) return;
  for (const [k] of SIDES) {
    const f = data.find(x => x.name.split('.')[0] === k); if (!f || pend[k]) continue;
    const {data: u} = await sb().storage.from(B).createSignedUrl(`${id}/${f.name}`, 3600);
    if (u && u.signedUrl && document.getElementById('bzBox') === box && !pend[k]) setImg(k, u.signedUrl);
  }
}

/* phone photos are big: make them a JPG up to 1800 px before upload */
const shrink = file => new Promise(res => {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return res(file);
  const im = new Image(), url = URL.createObjectURL(file);
  im.onload = () => {
    const m = 1800, r = Math.min(1, m / Math.max(im.naturalWidth, im.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * r); c.height = Math.round(im.naturalHeight * r);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    c.toBlob(b => res(b || file), 'image/jpeg', 0.88);
  };
  im.onerror = () => { URL.revokeObjectURL(url); res(file); };
  im.src = url;
});


/* ---------- Read the card (Albert, Dec 23): "when add card automatic all information goes to the field" ----------
   When a card photo is added, the text on it is read in the browser (Tesseract, English + Hebrew, loaded only when needed)
   and Name, Phone, Email and City are filled in — only fields that are still empty, nothing typed is replaced.
   Company, job title, website, other phones (office / fax) and the street address go into Notes when Notes is empty. Nothing is saved until Save. */
const TB = location.origin + '/vendor/tesseract', TJS = TB + '/tesseract.min.js';   // kept in the app (vendor/tesseract), no outside site needed
let tjs = null, worker = null, wEn = null;
const loadT = () => tjs || (tjs = new Promise((ok, no) => { if (window.Tesseract) return ok(); const sc = document.createElement('script'); sc.src = TJS; sc.onload = ok; sc.onerror = () => { tjs = null; no(new Error('could not load the card reader')); }; document.head.appendChild(sc); }));
const getW = async () => { await loadT(); if (!worker) worker = await window.Tesseract.createWorker(['eng', 'heb'], 1, {workerPath: TB + '/worker.min.js', corePath: TB, langPath: TB + '/lang'}); return worker; };
/* Dec 23 (Albert): a card in English reads better with English only (Hebrew mixed in broke numbers like 3710) */
const getEn = async () => { await loadT(); if (!wEn) wEn = await window.Tesseract.createWorker(['eng'], 1, {workerPath: TB + '/worker.min.js', corePath: TB, langPath: TB + '/lang'}); return wEn; };

const CITIES = [['Ramat Gan','רמת גן'],['Tel Aviv','תל אביב'],['Jerusalem','ירושלים'],['Haifa','חיפה'],['Bnei Brak','בני ברק'],['Petah Tikva','פתח תקווה','פתח תקוה'],['Givatayim','גבעתיים'],['Holon','חולון'],['Bat Yam','בת ים'],['Rishon LeZion','ראשון לציון'],['Netanya','נתניה'],['Herzliya','הרצליה'],["Ra'anana",'רעננה','Raanana'],['Kfar Saba','כפר סבא'],['Hod Hasharon','הוד השרון'],['Ashdod','אשדוד'],['Ashkelon','אשקלון'],['Beer Sheva','באר שבע','Beersheba'],['Rehovot','רחובות'],['Modiin','מודיעין'],['Eilat','אילת'],['Nazareth','נצרת'],['Or Yehuda','אור יהודה'],['Kiryat Ono','קריית אונו'],['Rosh HaAyin','ראש העין'],['Yavne','יבנה'],['Lod','לוד'],['Ramla','רמלה'],['Nahariya','נהריה'],['Afula','עפולה'],['Tiberias','טבריה'],['Antwerp','אנטוורפן'],['New York'],['London'],['Dubai'],['Mumbai'],['Hong Kong'],['Paris'],['Geneva'],['Milan']];
const COMPANY = /\b(ltd|limited|inc|llc|gmbh|co\.|corp|company|group|jewel|jewell?ery|diamonds?|gold|gems?|studio)\b|בע["״ ]?מ|יהלומים|תכשיטים|זהב/i;
const TITLE = /\b(ceo|cto|cfo|coo|founder|owner|manager|director|sales|designer|partner|president|vp|head|marketing|representative|agent)\b|מנכ["״ ]?ל|מנהל|מנהלת|בעלים|מעצב|מעצבת|שותף|סמנכ["״ ]?ל|נציג|מכירות/i;
const WEB = /\b(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|co\.il|net|org|io|il|biz|info|co|shop|store)(?:\/\S*)?\b/i;
/* Dec 24: Country is only filled with a real country name (a blurry photo gave "uy -") */
const COUNTRY_OK = (() => { const set = new Set(['usa', 'us', 'uk', 'uae', 'israel', 'ישראל', 'england', 'korea', 'south korea', 'hong kong']); try { const dn = new Intl.DisplayNames(['en'], {type: 'region'}); for (let a = 65; a <= 90; a++) for (let b = 65; b <= 90; b++) { const c = String.fromCharCode(a, b); try { const n = dn.of(c); if (n && n !== c) set.add(n.toLowerCase()); } catch (e) {} } } catch (e) {} return n => set.has(String(n).trim().toLowerCase()); })();
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/;

function parse(text, lines) {
  const out = {}, rest = [];
  const L = (lines && lines.length ? lines : String(text).split(/\n/).map(t => ({text: t, h: 0})))
    .map(l => ({t: String(l.text || '').replace(/[|_~`"“”]+/g, ' ').replace(/\s+/g, ' ').trim(), h: l.h || 0})).filter(l => l.t.length > 1);
  /* Dec 24 (Albert, Jennifer Capon card): a two-column card is read as "JENNIFER Office +1 212…" — the words before the label
     (Office / Mobile / Email / Address…) are the left column and are read as their own lines, first */
  { const LAB = /\s(?=(?:office|mobile|mob|cell|tel|phone|fax|e-?mail|address|web|website)\b\s*[:.]?\s*\S)/i, left = [];
    for (const l of L) { const m = l.t.match(LAB); if (m && m.index >= 2) { const lt = l.t.slice(0, m.index).trim(); if (/^[A-Za-z\u0590-\u05FF'’.\- ]{2,34}$/.test(lt)) { left.push({t: lt, h: l.h}); l.t = l.t.slice(m.index + 1).trim(); } } }
    if (left.length) L.unshift(...left); }
  const all = L.map(l => l.t).join('\n');
  const em = all.match(EMAIL); if (em) out.email = em[0].replace(/[.,;]+$/, '').toLowerCase();
  /* phones: +972 / 0 / international, 9–13 digits; a mobile (05x) first */
  const ph = [];
  for (const l of L) {
    if (EMAIL.test(l.t)) continue;
    for (const m of l.t.matchAll(/(\+?\d[\d\s().\-\/]{7,18}\d)/g)) {
      const raw = m[1].trim(), d = raw.replace(/\D/g, '');
      if (d.length < 9 || d.length > 13) continue;
      const fax = /fax|פקס/i.test(l.t.slice(0, m.index + 6));
      const lead = l.t.slice(0, m.index).replace(/[^A-Za-z\u0590-\u05FF]/g, ' ').trim().split(/\s+/).pop() || '';
      const mob = /^(05\d|9725\d|8210|447|010)/.test(d) || /^(m|mob|mobile|cell|hp|נייד|ניד)$/i.test(lead);
      const pre = l.t.slice(0, m.index), lab = fax ? 'Fax' : mob ? 'Mobile' : /office|tel\b|phone|טל|משרד/i.test(pre.slice(-14)) || /^(t|tel|o|off|ph)$/i.test(lead) ? 'Office' : 'Phone';
      ph.push({raw: raw.replace(/\s{2,}/g, ' '), score: (mob ? 2 : 1) - (fax ? 3 : 0), lab, line: l});
    }
  }
  ph.sort((a, b) => b.score - a.score); let main = ph.length && ph[0].score > 0 ? ph[0] : null;
  /* Dec 23 (Albert): T = Phone, M = Mobile. With both on the card the landline goes to Phone and the mobile to Mobile */
  const land = ph.find(x => x.lab !== 'Mobile' && x.lab !== 'Fax'), mobN = ph.find(x => x.lab === 'Mobile');
  if (land && mobN) main = land;
  if (main) out.phone = main.raw;
  const morePh = ph.filter(x => x !== main && x.raw.replace(/\D/g, '') !== (main ? main.raw.replace(/\D/g, '') : ''));
  const p2 = morePh.find(x => x.lab === 'Mobile') || morePh.find(x => x.lab !== 'Fax'); if (p2) out.phone2 = p2.raw;   /* Dec 23 (Albert): the mobile (M) goes to Mobile, under Phone */
  /* Dec 24 (Albert, Jennifer Capon card): a US/Canada number (+1) keeps exactly 10 digits after +1 and is written +1 212-433-1818;
     a stray digit the photo added at the end is dropped */
  const fmtIntl = r => { const t = String(r || '').trim(), d = t.replace(/\D/g, '');
    if (/^\+?1[\s\-.(]*[2-9]\d{2}/.test(t) && d.length >= 11 && d[0] === '1') { const n = d.slice(1, 11); return `+1 ${n.slice(0, 3)}-${n.slice(3, 6)}-${n.slice(6)}`; }
    return t.replace(/^\+\s+/, '+'); };
  if (out.phone) out.phone = fmtIntl(out.phone);
  if (out.phone2) out.phone2 = fmtIntl(out.phone2);
  if (out.phone) { const d = out.phone.replace(/\D/g, '');   // the form has its own +972 box: an Israeli number goes in as 05x-xxx-xxxx
    const loc = /^972\d{8,9}$/.test(d) ? '0' + d.slice(3) : /^0\d{8,9}$/.test(d) ? d : null;
    if (loc) out.phone = loc.length === 10 ? `${loc.slice(0, 3)}-${loc.slice(3, 6)}-${loc.slice(6)}` : `${loc.slice(0, 2)}-${loc.slice(2, 5)}-${loc.slice(5)}`; }
  /* city: from the address line */
  for (const c of CITIES) { if (c.some(n => all.toLowerCase().includes(n.toLowerCase()))) { out.city = c[0]; break; } }
  /* no known city: take it from the address, e.g. "Iksan-si" → Iksan, "..., Antwerp 2018" */
  if (!out.city) { const m = all.match(/\b([A-Z][a-z]{2,})-(?:si|shi|city)\b/) || all.match(/\b([Il]?[a-z]{2,})-si\b/i); if (m) out.city = (m[1][0] === 'l' ? 'I' + m[1].slice(1) : m[1]).replace(/^./, c => c.toUpperCase()); }
  /* company, title, website */
  const web = L.map(l => (l.t.replace(EMAIL, ' ').match(WEB) || [])[0]).find(w => w);
  const comp = L.find(l => COMPANY.test(l.t) && !EMAIL.test(l.t) && !/\d{4,}/.test(l.t));
  const titl = L.find(l => TITLE.test(l.t) && l !== comp && !/\d{3,}/.test(l.t));
  /* name: 2–4 words of letters only, not company / title / address; the biggest text wins */
  const cand = L.filter(l => l !== comp && l !== titl && !/[\d@:]/.test(l.t) && !WEB.test(l.t) && !COMPANY.test(l.t) && !TITLE.test(l.t)
    && /^[A-Za-z\u0590-\u05FF'’.,\- ]+$/.test(l.t) && l.t.replace(/,/g, ' ').trim().split(/\s+/).length >= 2 && l.t.split(' ').length <= 4 && l.t.length <= 34
    && !CITIES.some(c => c.some(n => l.t.toLowerCase().includes(n.toLowerCase()))));
  /* Dec 24 (Albert, Jennifer Capon card): first and last name on two lines (JENNIFER / CAPON) */
  if (!cand.length) { const one = l => l && /^[A-Za-z\u0590-\u05FF'’\-]{2,20}$/.test(l.t) && !COMPANY.test(l.t) && !TITLE.test(l.t) && !CITIES.some(c => c.some(n => l.t.toLowerCase() === n.toLowerCase()));
    const ones = L.filter(one).slice(0, 2);   /* the first two one-word lines, even with a phone line between them */
    if (ones.length === 2) cand.push({t: ones[0].t + ' ' + ones[1].t, h: Math.max(ones[0].h, ones[1].h)}); }
  cand.sort((a, b) => b.h - a.h);
  if (cand.length) out.name = cand[0].t.replace(/\s*,\s*/g, ' ').replace(/\b([a-z])([a-z]*)\b/g, (m, a, b) => m === m.toUpperCase() ? m : a.toUpperCase() + b);
  if (out.name && out.name === out.name.toUpperCase() && /[A-Z]/.test(out.name)) out.name = out.name.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  const heq = t => t.replace(/בע ?מ(?=$|[\s.,])/g, 'בע"מ').replace(/(סמנכ|מנכ) ?ל/g, '$1"ל');
  /* street address: a line with a street word, or the line with the city that is not only a phone / email */
  const STREET = /\b(st|st\.|street|rd|road|ave|avenue|blvd|floor|building|tower|suite|p\.?o\.? box)\b|-(ro|gil|dong|gu|si)\b|רח['׳]?\s|רחוב|שדרות|שד['׳]|קומה|בניין|מגדל|ת\.?ד/i;
  const addr = L.find(l => !EMAIL.test(l.t) && (STREET.test(l.t) || (out.city && CITIES.some(c => c.some(n => l.t.toLowerCase().includes(n.toLowerCase()))))) && !/(\d[\s\-]?){8,}/.test(l.t));
  if (comp) rest.push('Company: ' + heq(comp.t));
  if (titl) out.title = heq(titl.t.replace(/\s*[\[\]=|{}<>©®@0-9]+.*$/, '').trim() || titl.t);   /* Dec 23 (Albert): Title and Website get their own boxes */
  if (web) out.website = web;
  for (const x of morePh) if (x !== p2) rest.push(`${x.lab}: ${x.raw}`);
  if (addr) { let a = addr.t.replace(/^.{0,10}?\b(address|addr|כתובת)\b\s*[:\-.]?\s*/i, '').replace(/^[^A-Za-z0-9\u0590-\u05FF]+/, '').replace(/^(?:[0O@©®A]{1,2}\s+)(?=\d)/, '');
    /* Dec 24 (Albert, Jennifer Capon card): the next lines of the same address (18th Floor / New York, NY 10017) are added too */
    for (let j = L.indexOf(addr) + 1, n = 0; j < L.length && n < 3; j++, n++) {
      const nt = L[j].t; if (EMAIL.test(nt) || /(\d[\s\-]?){8,}/.test(nt) || WEB.test(nt)) break;
      const looks = /,\s*$/.test(a) || STREET.test(nt) || /\b[A-Z]{2}\s+\d{5}\b/.test(nt) || (out.city && nt.toLowerCase().includes(out.city.toLowerCase())) || /^\d{4,7}\b/.test(nt);
      if (!looks) break;
      a = a.replace(/,?\s*$/, ', ') + nt.replace(/[^A-Za-z0-9\u0590-\u05FF.,\-' ]+.*$/, '').trim(); }
    a = a.replace(/\b(Easy|Eas[t+l1]|Fast|Ea< |Eost)\b(?=\s+\d+(st|nd|rd|th)\b)/gi, 'East').replace(/\b(Wesl|Wes[t+l1]|Vest)\b(?=\s+\d+(st|nd|rd|th)\b)/gi, 'West');
    { const us = a.match(/,?\s*\b(A[KLRZ]|C[AOT]|D[CE]|FL|GA|HI|I[ADLN]|K[SY]|LA|M[ADEINOST]|N[CDEHJMVY]|O[HKR]|PA|RI|S[CD]|T[NX]|UT|V[AT]|W[AIVY])\s+(\d{5})(?:-\d{4})?\b/);
      if (us) { out.province = us[1]; out.zip = us[2]; out.country = 'United States'; a = a.replace(us[0], ''); } }
    { const parts = a.split(/\s*,\s*/), pv = parts.findIndex(x => /\b[A-Za-z]+-do\b|\bprovince\b|\bprefecture\b|\bstate\b|מחוז/i.test(x));   /* Dec 23 (Albert): province (e.g. Jeonbuk-do) gets its own box */
      if (pv >= 0) { out.province = parts[pv]; parts.splice(pv, 1); }
      const ci = out.city ? parts.findIndex(x => x.toLowerCase().includes(out.city.toLowerCase())) : -1; if (ci > 0) parts.splice(ci, 1);
      if (parts.length > 1) { const last = parts[parts.length - 1], zip = (last.match(/\b\d{4,7}\b/) || [])[0], nm = last.replace(/\b\d{4,7}\b/, '').trim();   /* Dec 23 (Albert): country gets its own box */
        if (nm && nm.length >= 4 && /^[A-Za-z\u0590-\u05FF .'\-]+$/.test(nm) && COUNTRY_OK(nm)) { out.country = nm; parts.pop(); if (zip && !out.zip) out.zip = zip; } }
      if (!out.zip) { const zi = parts.findIndex(x => /^\d{4,7}$/.test(x)); if (zi > 0) { out.zip = parts[zi]; parts.splice(zi, 1); } }   /* Dec 23 (Albert): zip code gets its own box */
      a = parts.join(', '); }
    out.street = a; }   /* Dec 23 (Albert): the address goes to Street */
  /* photo blur fixes for the email: ".co.l" → ".co.il", and the domain spelled like the website on the card */
  if (out.email) {
    out.email = out.email.replace(/\.co\.[l1i|]{1,2}$/, '.co.il').replace(/\.c0m$/, '.com');
    const wd = web ? web.toLowerCase().replace(/^(https?:\/\/)?(www\.)?/, '').split('/')[0] : '', [u, ed] = out.email.split('@');
    const dist = (a, b) => { const m = a.length, n = b.length, d = Array.from({length: m + 1}, (_, i) => [i]); for (let j = 1; j <= n; j++) d[0][j] = j;
      for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; };
    if (wd && ed && wd !== ed && dist(wd, ed) <= 2) out.email = u + '@' + wd;
    { const nm = wd.split('.')[0], [u2, d2] = out.email.split('@'), lt = u2.replace(/[^a-z]/gi, '').toLowerCase();   /* the name before @ spelled like the website, e.g. jjc.exp79 → ijc.exp79 */
      if (nm.length >= 4 && lt.length >= nm.length && lt.slice(0, nm.length) !== nm && lt.slice(1, nm.length) === nm.slice(1) && /[ijl1|]/i.test(u2[0])) out.email = nm[0] + u2.replace(/^[^a-z0-9]*[a-z0-9|]/i, '') + '@' + d2; }
  }
  /* Dec 24 (Albert, Jennifer Capon card): jen@ read as len@ — the name before @ is fixed to match the person's first name */
  if (out.email && out.name) { const fn = out.name.split(/\s+/)[0].toLowerCase(), [u3, d3] = out.email.split('@');
    if (fn.length >= 3 && u3.length >= 3 && u3[0] !== fn[0] && /[ijl1|t]/.test(u3[0]) && fn.startsWith(fn[0] + u3.slice(1, Math.min(u3.length, fn.length))) && u3.slice(1, 3) === fn.slice(1, 3)) out.email = fn[0] + u3.slice(1) + '@' + d3; }
  /* no website on the card: the company's email domain is its website (not gmail, yahoo and the like) */
  if (!out.website && out.email) { const dm = out.email.split('@')[1]; if (dm && !/^(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|icloud|me|aol|walla|012|netvision|bezeqint|zahav|naver|daum|qq|163|126|proton|protonmail)\./i.test(dm)) out.website = dm; }
  if (rest.length) out.notes = rest.join('\n');
  return out;
}

const NAMES = {name: 'First name', last_name: 'Last name', phone2: 'Mobile', title: 'Title', website: 'Website', street: 'Street', province: 'Province', zip: 'Zip code', country: 'Country', phone: 'Phone', email: 'Email', city: 'City', notes: 'Notes'};
const say = (msg, ok) => { const box = document.getElementById('bzBox'); if (!box) return; let m = box.querySelector('.bzm'); if (!m) { m = document.createElement('small'); m.className = 'bzm'; box.appendChild(m); } m.textContent = msg; m.classList.toggle('ok', !!ok); m.hidden = !msg; };

/* small or screenshot cards read badly: make the picture at least 2000 px wide, grey, with more contrast */
const prep = file => new Promise(res => {
  const im = new Image(), url = URL.createObjectURL(file);
  im.onload = () => {
    const w0 = im.naturalWidth, h0 = im.naturalHeight, r = Math.min(4, Math.max(1, 2000 / Math.max(w0, 1)));
    const c = document.createElement('canvas'); c.width = Math.round(w0 * r); c.height = Math.round(h0 * r);
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
    try { const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
      for (let i = 0; i < p.length; i += 4) { let g = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2]; g = Math.max(0, Math.min(255, (g - 128) * 1.35 + 128)); p[i] = p[i + 1] = p[i + 2] = g; }
      x.putImageData(d, 0, 0); } catch (e) {}
    URL.revokeObjectURL(url); res(c);
  };
  im.onerror = () => { URL.revokeObjectURL(url); res(file); };
  im.src = url;
});
/* QR code (jsQR, kept in the app) */
let jq = null;
const loadQ = () => jq || (jq = new Promise((ok, no) => { if (window.jsQR) return ok(); const sc = document.createElement('script'); sc.src = TB + '/jsQR.js'; sc.onload = ok; sc.onerror = () => { jq = null; no(); }; document.head.appendChild(sc); }));
async function readQR(c) {
  try { await loadQ(); if (!c.getContext) return null;
    for (const sc of [1, 0.5, 0.25]) {   // try a few sizes: a small QR needs the big picture, a big one reads faster small
      const w = Math.round(c.width * sc), h = Math.round(c.height * sc), t = document.createElement('canvas'); t.width = w; t.height = h;
      const x = t.getContext('2d'); x.drawImage(c, 0, 0, w, h); const d = x.getImageData(0, 0, w, h);
      const r = window.jsQR(d.data, w, h, {inversionAttempts: 'attemptBoth'}); if (r && r.data) return r.data;
    }
  } catch (e) {}
  return null;
}
function vcard(t) {
  t = String(t || ''); const o = {}, more = [];
  if (/^BEGIN:VCARD/i.test(t)) {
    const L = t.replace(/\r/g, '').replace(/\n[ \t]/g, '').split('\n'), get = re => L.filter(l => re.test(l)).map(l => l.slice(l.indexOf(':') + 1).trim()).filter(Boolean);
    const fn = get(/^FN[;:]/i)[0] || (get(/^N[;:]/i)[0] || '').split(';').slice(0, 2).reverse().join(' ').trim(); if (fn) o.name = fn;
    const tels = L.filter(l => /^TEL[;:]/i.test(l)), cell = tels.find(l => /CELL|MOBILE/i.test(l)) || tels[0];
    if (cell) o.phone = cell.slice(cell.indexOf(':') + 1).replace(/^tel:/i, '').trim();
    for (const l of tels) if (l !== cell) more.push((/FAX/i.test(l) ? 'Fax: ' : /WORK|OFFICE/i.test(l) ? 'Office: ' : 'Phone: ') + l.slice(l.indexOf(':') + 1).replace(/^tel:/i, '').trim());
    const em = get(/^EMAIL[;:]/i)[0]; if (em) o.email = em.toLowerCase();
    const adr = get(/^ADR[;:]/i)[0]; if (adr) { const a = adr.split(';'); if (a[3]) o.city = a[3]; more.push('Address: ' + a.filter(Boolean).join(', ')); }
    const org = get(/^ORG[;:]/i)[0], ti = get(/^TITLE[;:]/i)[0], url = get(/^URL[;:]/i)[0];
    if (org) more.unshift('Company: ' + org.replace(/;/g, ' ').trim()); if (ti) more.splice(org ? 1 : 0, 0, 'Title: ' + ti); if (url) more.push('Website: ' + url);
  } else if (/^MECARD:/i.test(t)) {
    const f = k => ((t.match(new RegExp('[:;]' + k + ':([^;]*)', 'i')) || [])[1] || '').trim();
    const n = f('N'); if (n) o.name = n.includes(',') ? n.split(',').reverse().join(' ').trim() : n;
    if (f('TEL')) o.phone = f('TEL'); if (f('EMAIL')) o.email = f('EMAIL').toLowerCase();
    if (f('ADR')) more.push('Address: ' + f('ADR')); if (f('URL')) more.push('Website: ' + f('URL')); if (f('ORG')) more.unshift('Company: ' + f('ORG'));
  } else return null;
  if (more.length) o.notes = more.join('\n');
  return o;
}
let readP = null, readOf = null;   // the card being read now, and which file it is
function readCard(file) { readOf = file; readP = readCard0(file).finally(() => { if (readOf === file) readP = null; }); return readP; }
async function readCard0(file) {
  const box = document.getElementById('bzBox'); if (!box || ro()) return;
  say('Reading the card…');
  try {
    const w = await getW();
    const pic = await prep(file), qr = await readQR(pic);
    let {data} = await w.recognize(pic);
    const nHe = ((data.text || '').match(/[\u0590-\u05FF]/g) || []).length, nEn = ((data.text || '').match(/[A-Za-z]/g) || []).length;
    if (nHe < nEn * 0.3) { try { const en = await getEn(); const r2 = await en.recognize(pic); if (r2 && r2.data && (r2.data.text || '').trim()) data = r2.data; } catch (e) {} }   /* mostly English on the card (a few Hebrew letters are just noise): read again in English only */
    if (document.getElementById('bzBox') !== box) return;
    const lines = (data.lines || []).map(l => ({text: l.text, h: l.bbox ? l.bbox.y1 - l.bbox.y0 : 0}));
    const got = parse(data.text || '', lines), done = []; file.__bzRead = true;
    if (qr) {   // a QR code on the card: a vCard is exact, so it wins; a web link goes to Notes
      const v = vcard(qr);
      if (v) { for (const k of ['name', 'phone', 'email', 'city']) if (v[k]) got[k] = v[k]; if (v.notes) got.notes = [v.notes, got.notes].filter(Boolean).join('\n'); }
      else if (!String(got.notes || '').includes(qr.trim())) got.notes = [got.notes, 'QR: ' + qr.trim()].filter(Boolean).join('\n');
    }
    if (got.name && document.getElementById('f_last_name')) { const p = got.name.trim().split(/\s+/); got.name = p.shift(); if (p.length) got.last_name = p.join(' '); }   /* Dec 23: card name → First + Last */
    for (const k of Object.keys(NAMES)) {
      const el = document.getElementById('f_' + k); if (!el || !got[k]) continue;
      if (String(el.value || '').trim()) continue;   // never replace what is already there
      el.value = got[k]; el.dispatchEvent(new Event('input', {bubbles: true})); el.classList.add('bzfill'); if (el.tagName === 'TEXTAREA') { el.style.height = 'auto'; el.style.height = (el.scrollHeight + 4) + 'px'; } done.push(NAMES[k]);
    }
    if (document.getElementById('bzBox') !== box) return;
    say(done.length ? `Filled from the card: ${done.join(', ')}. Please check before Save.` : 'Read the card — nothing new to fill (fields already have details, or the text was not clear).', done.length);
  } catch (err) { file.__bzRead = true; say('Could not read the card: ' + (err && err.message || err) + '. You can type the details and Save.'); }
}

async function save(id) {
  const ks = Object.keys(pend); if (!ks.length || !sb()) return null;
  const st = sb().storage.from(B);
  const {data: have} = await st.list(String(id), {limit: 20});
  const old = k => (have || []).filter(x => x.name.split('.')[0] === k).map(x => `${id}/${x.name}`);
  for (const k of ks) {
    const p = pend[k];
    if (p.file) {
      const blob = await shrink(p.file), jpg = blob.type === 'image/jpeg';
      const ext = jpg ? 'jpg' : ((p.file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg');
      const path = `${id}/${k}.${ext}`, gone = old(k).filter(x => x !== path);
      const {error} = await st.upload(path, blob, {contentType: blob.type || p.file.type || 'image/jpeg', upsert: true});
      if (error) return 'Business card upload failed: ' + error.message;
      if (gone.length) await st.remove(gone);
    } else if (p.del) {
      const gone = old(k); if (gone.length) { const {error} = await st.remove(gone); if (error) return 'Could not remove the business card: ' + error.message; }
    }
  }
  pend = {};
  return null;
}

/* contact deleted → its card photos go too */
async function purge(id) {
  if (!sb() || !id) return;
  const st = sb().storage.from(B), {data} = await st.list(String(id), {limit: 20});
  if (data && data.length) await st.remove(data.map(x => `${id}/${x.name}`));
}

document.addEventListener('click', e => {
  const x = e.target.closest('#bzBox [data-bzx]');
  if (x) { e.preventDefault(); e.stopPropagation(); const k = x.dataset.bzx; pend[k] = {del: true}; setImg(k, null); return; }
  const s = e.target.closest('#bzBox [data-bzs]'); if (!s) return;
  const k = s.dataset.bzs, im = s.querySelector('img');
  if (s.classList.contains('has') && (ro() || e.target === im)) {   // a saved card → see it big
    const d = document.createElement('div'); d.className = 'bzbig'; d.innerHTML = `<img src="${esc(im.src)}" alt="">`;
    d.onclick = () => d.remove(); (s.closest('dialog') || document.body).appendChild(d); return;
  }
  if (ro()) return;
  s.querySelector('[data-bzf]').click();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { const d = document.querySelector('.bzbig'); if (d) { e.preventDefault(); d.remove(); return; } }
  const s = e.target.closest && e.target.closest('#bzBox [data-bzs]'); if (s && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); s.click(); }
});
/* Albert, Dec 24: "on add contact need option to scan card".
   Scan card opens the camera (back camera on a phone, webcam on a computer) with a card-shaped frame;
   the photo goes into Front, or Back when Front already has one, and is read like an uploaded card.
   No camera or no permission → the phone's own camera / file picker (capture input). */
/* Albert, Dec 24: "after I take pictures for card please scan it so it be clear".
   Every card photo (Scan card, or a photo/file put in Front/Back) is cleaned like a scanner before it is
   saved and read: shadows evened out, paper made white, text darker and sharper. If anything fails the
   original photo is kept. */
/* Dec 24 (Albert): "it still show the same" — the card is cut out of the photo (hand, table, room removed) and straightened
   like a scanner app: find the bright paper, its 4 corners, and flatten it to a rectangle. No clear card found → the whole photo is kept. */
const cropCard = src => {
  try {
    const W0 = src.width, H0 = src.height, k = 320 / Math.max(W0, H0), w = Math.max(8, Math.round(W0 * k)), h = Math.max(8, Math.round(H0 * k));
    const sc = document.createElement('canvas'); sc.width = w; sc.height = h; const sx = sc.getContext('2d', {willReadFrequently: true}); sx.drawImage(src, 0, 0, w, h);
    const p = sx.getImageData(0, 0, w, h).data, n = w * h, v = new Float32Array(n);
    for (let i = 0; i < n; i++) { const r = p[i * 4], g = p[i * 4 + 1], b = p[i * 4 + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b); v[i] = (r * 77 + g * 150 + b * 29) / 256 - 1.4 * (mx - mn); }
    /* Otsu threshold: paper vs the rest */
    let lo = Infinity, hi = -Infinity; for (let i = 0; i < n; i++) { if (v[i] < lo) lo = v[i]; if (v[i] > hi) hi = v[i]; }
    const hist = new Float64Array(256), sp = (hi - lo) || 1; for (let i = 0; i < n; i++) hist[Math.min(255, ((v[i] - lo) / sp * 255) | 0)]++;
    let sum = 0; for (let t = 0; t < 256; t++) sum += t * hist[t];
    let wB = 0, sB = 0, best = 0, th = 128; for (let t = 0; t < 256; t++) { wB += hist[t]; if (!wB) continue; const wF = n - wB; if (!wF) break; sB += t * hist[t]; const mB = sB / wB, mF = (sum - sB) / wF, bv = wB * wF * (mB - mF) * (mB - mF); if (bv > best) { best = bv; th = t; } }
    const fg = new Uint8Array(n); for (let i = 0; i < n; i++) fg[i] = ((v[i] - lo) / sp * 255) > th ? 1 : 0;
    /* close small gaps (text on the card) */
    const dil = (a, val) => { const o = new Uint8Array(n); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let hit = 0; for (let dy = -2; dy <= 2 && !hit; dy++) for (let dx = -2; dx <= 2; dx++) { const yy = y + dy, xx = x + dx; if (yy >= 0 && yy < h && xx >= 0 && xx < w && a[yy * w + xx] === val) { hit = 1; break; } } o[y * w + x] = hit ? val : 1 - val; } return o; };
    const closed = dil(dil(fg, 1), 0);
    /* cut thin bright bridges (blinds, a lamp) that join the card to the background */
    const op = (() => { const er = dil(closed, 0), o = new Uint8Array(n); for (let i = 0; i < n; i++) o[i] = er[i]; return o; })();
    /* biggest connected bright area */
    const lab = new Int32Array(n).fill(-1); let bestC = -1, bestN = 0; const st = [];
    const cx0 = w / 2, cy0 = h / 2;   /* the card is the bright area in the middle of the photo */
    let bestScore = 0;
    for (let i = 0; i < n; i++) { if (!op[i] || lab[i] >= 0) continue; let cnt = 0, mid = 0; st.push(i); lab[i] = i;
      while (st.length) { const q = st.pop(); cnt++; const qx = q % w, qy = (q / w) | 0; if (Math.abs(qx - cx0) < w * 0.2 && Math.abs(qy - cy0) < h * 0.2) mid++; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = qx + dx, yy = qy + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const j = yy * w + xx; if (op[j] && lab[j] < 0) { lab[j] = i; st.push(j); } } }
      const score = cnt * (1 + 4 * mid / Math.max(1, n * 0.16)); if (score > bestScore) { bestScore = score; bestN = cnt; bestC = i; } }
    if (bestC < 0 || bestN < n * 0.18 || bestN > n * 0.96) return src;
    const pts = []; for (let i = 0; i < n; i++) if (lab[i] === bestC) { const x = i % w, y = (i / w) | 0; if (x === 0 || y === 0 || x === w - 1 || y === h - 1 || lab[i - 1] !== bestC || lab[i + 1] !== bestC || lab[i - w] !== bestC || lab[i + w] !== bestC) pts.push([x, y]); }
    /* 4 corners: the two points farthest apart, then the farthest point on each side of that line, then the corner opposite each */
    const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
    let A = pts[0], B = pts[0]; for (const q of pts) if (d2(q, A) > d2(B, A)) B = q; A = B; for (const q of pts) if (d2(q, A) > d2(B, A)) B = q;
    const side = q => (B[0] - A[0]) * (q[1] - A[1]) - (B[1] - A[1]) * (q[0] - A[0]);
    let C = null, D = null, cs = 0, ds = 0; for (const q of pts) { const sd = side(q); if (sd > cs) { cs = sd; C = q; } if (sd < ds) { ds = sd; D = q; } }
    if (!C || !D) return src;
    let quad = [A, C, B, D];   /* in order around the card */
    const area = Math.abs(quad.reduce((a, q, i) => { const r = quad[(i + 1) % 4]; return a + q[0] * r[1] - r[0] * q[1]; }, 0)) / 2;
    if (area < n * 0.18 || area > n * 0.97) return src;
    /* the bright area must really be a four-sided card: it fills most of the shape, and little of it sticks out */
    if (bestN / area < 0.86 || bestN / area > 1.12) return src;
    /* the whole card must be in the photo: two corners on the picture's edge = part of the card is cut off → keep the whole photo */
    if (quad.filter(q => q[0] <= 2 || q[1] <= 2 || q[0] >= w - 3 || q[1] >= h - 3).length >= 2) return src;
    /* start from the top-left corner, clockwise */
    const ccx = quad.reduce((a, q) => a + q[0], 0) / 4, ccy = quad.reduce((a, q) => a + q[1], 0) / 4;
    quad.sort((a, b) => Math.atan2(a[1] - ccy, a[0] - ccx) - Math.atan2(b[1] - ccy, b[0] - ccx));
    let ti = 0; quad.forEach((q, i) => { if (q[0] + q[1] < quad[ti][0] + quad[ti][1]) ti = i; }); quad = [...quad.slice(ti), ...quad.slice(0, ti)];
    const Q = quad.map(q => [(q[0] + 0.5) / k, (q[1] + 0.5) / k]);
    const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    let ow = (len(Q[0], Q[1]) + len(Q[3], Q[2])) / 2, oh = (len(Q[0], Q[3]) + len(Q[1], Q[2])) / 2;
    const ar = ow / oh; if (!(ar > 1.25 && ar < 2.4) && !(1 / ar > 1.25 && 1 / ar < 2.4)) return src;
    const f = Math.min(1, 1800 / Math.max(ow, oh)); ow = Math.round(ow * f); oh = Math.round(oh * f);
    /* homography: output rectangle → photo quad */
    const sol = (() => { const [x0, y0] = Q[0], [x1, y1] = Q[1], [x2, y2] = Q[2], [x3, y3] = Q[3], dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx2 = x0 - x1 + x2 - x3, sy2 = y0 - y1 + y2 - y3;
      let g = 0, hh = 0; const den = dx1 * dy2 - dx2 * dy1; if (Math.abs(sx2) > 1e-9 || Math.abs(sy2) > 1e-9) { g = (sx2 * dy2 - dx2 * sy2) / den; hh = (dx1 * sy2 - sx2 * dy1) / den; }
      return [x1 - x0 + g * x1, x3 - x0 + hh * x3, x0, y1 - y0 + g * y1, y3 - y0 + hh * y3, y0, g, hh]; })();
    const sd = src.getContext('2d', {willReadFrequently: true}).getImageData(0, 0, W0, H0).data;
    const oc = document.createElement('canvas'); oc.width = ow; oc.height = oh; const ox = oc.getContext('2d'); const od = ox.createImageData(ow, oh), o = od.data;
    const [a, b, c, dd, e, ff, g, hh] = sol;
    for (let y = 0; y < oh; y++) { const vv = (y + 0.5) / oh; for (let x = 0; x < ow; x++) { const u = (x + 0.5) / ow, z = g * u + hh * vv + 1, X = (a * u + b * vv + c) / z - 0.5, Y = (dd * u + e * vv + ff) / z - 0.5;
      const x0 = Math.max(0, Math.min(W0 - 1, X | 0)), y0 = Math.max(0, Math.min(H0 - 1, Y | 0)), x1 = Math.min(W0 - 1, x0 + 1), y1 = Math.min(H0 - 1, y0 + 1), fx = Math.max(0, Math.min(1, X - x0)), fy = Math.max(0, Math.min(1, Y - y0)), oi = (y * ow + x) * 4;
      for (let ch = 0; ch < 3; ch++) { const p00 = sd[(y0 * W0 + x0) * 4 + ch], p10 = sd[(y0 * W0 + x1) * 4 + ch], p01 = sd[(y1 * W0 + x0) * 4 + ch], p11 = sd[(y1 * W0 + x1) * 4 + ch]; o[oi + ch] = (p00 * (1 - fx) + p10 * fx) * (1 - fy) + (p01 * (1 - fx) + p11 * fx) * fy; }
      o[oi + 3] = 255; } }
    ox.putImageData(od, 0, 0);
    /* trim 1.5 % off each edge so no table shows along the border */
    const tx = Math.round(ow * 0.015), ty = Math.round(oh * 0.015), tc = document.createElement('canvas'); tc.width = ow - 2 * tx; tc.height = oh - 2 * ty; tc.getContext('2d').drawImage(oc, -tx, -ty);
    return tc;
  } catch (e) { return src; }
};
const cleanCard = file => new Promise(res => {
  if (!/^image\//.test(file.type)) return res(file);
  const url = URL.createObjectURL(file), im = new Image();
  im.onerror = () => { URL.revokeObjectURL(url); res(file); };
  im.onload = () => {
    try {
      const m = 2400, r = Math.min(1, m / Math.max(im.naturalWidth, im.naturalHeight));
      const c0 = document.createElement('canvas'); c0.width = Math.round(im.naturalWidth * r); c0.height = Math.round(im.naturalHeight * r);
      c0.getContext('2d', {willReadFrequently: true}).drawImage(im, 0, 0, c0.width, c0.height);
      const c = cropCard(c0), W = c.width, H = c.height;
      const x = c.getContext('2d', {willReadFrequently: true});
      const id = x.getImageData(0, 0, W, H), d = id.data, N = W * H;
      /* 1. background light per colour: small grid, the paper's value in each cell (90th percentile,
         so the ink doesn't count), the brightest of the cells around it (so a logo doesn't count), smoothed */
      const S = 24, gw = Math.ceil(W / S), gh = Math.ceil(H / S), R = 4;
      const grids = [0, 1, 2].map(() => new Float32Array(gw * gh));
      for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
        const hs = [new Uint32Array(256), new Uint32Array(256), new Uint32Array(256)]; let n = 0;
        for (let y = gy * S; y < Math.min(H, gy * S + S); y += 2) for (let xx = gx * S; xx < Math.min(W, gx * S + S); xx += 2) {
          const i = (y * W + xx) * 4; hs[0][d[i]]++; hs[1][d[i + 1]]++; hs[2][d[i + 2]]++; n++;
        }
        for (let ch = 0; ch < 3; ch++) { let acc = 0, v = 255; for (let k = 255; k >= 0; k--) { acc += hs[ch][k]; if (acc >= n * 0.1) { v = k; break; } } grids[ch][gy * gw + gx] = v; }
      }
      const smooth = g => {
        const t = new Float32Array(gw * gh);
        for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
          let mx = 0; for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const yy = gy + dy, xx = gx + dx; if (yy >= 0 && yy < gh && xx >= 0 && xx < gw) mx = Math.max(mx, g[yy * gw + xx]); }
          t[gy * gw + gx] = mx;
        }
        for (let pass = 0; pass < 2; pass++) for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
          let sum = 0, n = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const yy = gy + dy, xx = gx + dx; if (yy >= 0 && yy < gh && xx >= 0 && xx < gw) { sum += t[yy * gw + xx]; n++; } }
          g[gy * gw + gx] = Math.max(60, sum / n);
        }
      };
      grids.forEach(smooth);
      const bgAt = (g, xx, y) => {   // bilinear
        const fx = Math.min(gw - 1, Math.max(0, xx / S - 0.5)), fy = Math.min(gh - 1, Math.max(0, y / S - 0.5));
        const x0 = fx | 0, y0 = fy | 0, x1 = Math.min(gw - 1, x0 + 1), y1 = Math.min(gh - 1, y0 + 1), ax = fx - x0, ay = fy - y0;
        return (g[y0 * gw + x0] * (1 - ax) + g[y0 * gw + x1] * ax) * (1 - ay) + (g[y1 * gw + x0] * (1 - ax) + g[y1 * gw + x1] * ax) * ay;
      };
      /* 2. divide by the background (even light, white paper), then make the ink a little darker */
      const out = new Uint8ClampedArray(d.length);
      for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) {
        const i = (y * W + xx) * 4;
        for (let ch = 0; ch < 3; ch++) {
          const f = Math.min(2.4, 255 / bgAt(grids[ch], xx, y));
          let v = Math.min(255, d[i + ch] * f) / 255;
          v = v >= 0.92 ? 1 : Math.pow(v / 0.92, 1.3);
          out[i + ch] = v * 255;
        }
        out[i + 3] = 255;
      }
      /* 3. sharpen (3x3 unsharp) */
      const sh = new Uint8ClampedArray(d.length), k = 0.6;
      for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) {
        const i = (y * W + xx) * 4;
        if (y === 0 || xx === 0 || y === H - 1 || xx === W - 1) { sh[i] = out[i]; sh[i + 1] = out[i + 1]; sh[i + 2] = out[i + 2]; sh[i + 3] = 255; continue; }
        for (let ch = 0; ch < 3; ch++) {
          const c0 = out[i + ch], nb = out[i - 4 + ch] + out[i + 4 + ch] + out[i - W * 4 + ch] + out[i + W * 4 + ch];
          sh[i + ch] = c0 + k * (4 * c0 - nb);
        }
        sh[i + 3] = 255;
      }
      d.set(sh); x.putImageData(id, 0, 0);
      URL.revokeObjectURL(url);
      c.toBlob(b => res(b ? new File([b], (file.name || 'card').replace(/\.\w+$/, '') + '.jpg', {type: 'image/jpeg'}) : file), 'image/jpeg', 0.92);
    } catch (e) { URL.revokeObjectURL(url); res(file); }
  };
  im.src = url;
});
const nextSide = () => { const f = document.querySelector('#bzBox [data-bzs="front"]'); return f && f.classList.contains('has') ? 'back' : 'front'; };
const useShot = async raw => { const k = nextSide(); pend[k] = {file: raw}; setImg(k, URL.createObjectURL(raw)); const file = await cleanCard(raw); pend[k] = {file}; setImg(k, URL.createObjectURL(file)); readCard(file); };
async function scanCam() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return document.getElementById('bzCapIn').click();
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({video: {facingMode: {ideal: 'environment'}, width: {ideal: 1920}, height: {ideal: 1440}}, audio: false}); }
  catch (e) { return document.getElementById('bzCapIn').click(); }
  const side = nextSide() === 'front' ? 'Front' : 'Back';
  const d = document.createElement('div'); d.className = 'bzcam';
  d.innerHTML = `<div class="bzt">${side} of the card · fit it inside the frame</div><div class="bzv"><video playsinline autoplay muted></video><div class="bzg"></div></div><div class="bzb"><button type="button" data-c="x">Cancel</button><button type="button" class="go" data-c="go">Take photo</button></div>`;
  (document.querySelector('#bzBox') && document.querySelector('#bzBox').closest('dialog') || document.body).appendChild(d);
  const v = d.querySelector('video'); v.srcObject = stream;
  const close = () => { stream.getTracks().forEach(t => t.stop()); d.remove(); };
  d.addEventListener('click', ev => {
    const b = ev.target.closest('[data-c]'); if (!b) return; ev.preventDefault(); ev.stopPropagation();
    if (b.dataset.c === 'x') return close();
    const vw = v.videoWidth, vh = v.videoHeight; if (!vw) return;
    /* crop to the frame: the view is object-fit:cover, the frame is 84% of the view width, ratio 1.75 */
    const box = d.querySelector('.bzv').getBoundingClientRect(), sc = Math.max(box.width / vw, box.height / vh);
    const g = d.querySelector('.bzg').getBoundingClientRect();
    const ox = (vw * sc - box.width) / 2, oy = (vh * sc - box.height) / 2;
    let sx = (g.left - box.left + ox) / sc, sy = (g.top - box.top + oy) / sc, sw = g.width / sc, sh = g.height / sc;
    const pad = 0.04; sx -= sw * pad; sy -= sh * pad; sw *= 1 + 2 * pad; sh *= 1 + 2 * pad;
    sx = Math.max(0, sx); sy = Math.max(0, sy); sw = Math.min(vw - sx, sw); sh = Math.min(vh - sy, sh);
    const c = document.createElement('canvas'); c.width = Math.round(sw); c.height = Math.round(sh);
    c.getContext('2d').drawImage(v, sx, sy, sw, sh, 0, 0, c.width, c.height);
    c.toBlob(bl => { close(); if (bl) useShot(new File([bl], 'scan.jpg', {type: 'image/jpeg'})); }, 'image/jpeg', 0.92);
  });
}
document.addEventListener('click', e => { if (e.target.closest('#bzScan')) { e.preventDefault(); if (!ro()) scanCam(); } });
document.addEventListener('change', e => {
  if (e.target.id === 'bzCapIn') { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) useShot(f); return; }
});
document.addEventListener('change', e => {
  const f = e.target.closest('#bzBox [data-bzf]'); if (!f || !f.files || !f.files[0]) return;
  const k = f.dataset.bzf, raw = f.files[0]; f.value = '';
  pend[k] = {file: raw}; setImg(k, URL.createObjectURL(raw));
  cleanCard(raw).then(file => { if (!pend[k] || pend[k].file !== raw) return; pend[k] = {file}; setImg(k, URL.createObjectURL(file)); readCard(file); });
});

/* Albert, Dec 23: "when I upload a card and press Save, the information goes in automatically".
   Save waits for the card to be read (or reads it now), fills the empty fields, then saves. */
document.addEventListener('click', async e => {
  const btn = e.target.closest('#dlgForm button[value=save]'); if (!btn || !document.getElementById('bzBox') || ro()) return;
  const card = (pend.front && pend.front.file) || (pend.back && pend.back.file); if (!card) return;
  const nm = document.getElementById('f_name');
  if (card.__bzRead && !readP) return;   // already read: normal Save
  e.preventDefault(); e.stopPropagation();
  btn.disabled = true;
  try { await (readP && readOf === card ? readP : readCard(card)); } finally { btn.disabled = false; }
  card.__bzRead = true;
  if (nm && !String(nm.value || '').trim()) { say('Could not find the name on the card. Please type the name and press Save.'); nm.focus(); return; }
  btn.form.requestSubmit(btn);
}, true);

window.BIZ = Object.freeze({html, save, purge, parse});
})();
