/* ---------- Edit team member window (light blue design) ---------- */
(() => {
const TU = 'https://fwzholwhnxgzjnrtidhv.supabase.co';
const TK = 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-';
if (!window.supabase) return;
const db = window.supabase.createClient(TU, TK);
const form = document.getElementById('dlgForm');
if (!form) return;
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const SEES = ['Dashboard', 'Inventory', 'Customers', 'Catalogue', 'RFID scan', 'Team'];
const PERMS = ['Admin', 'Edit', 'View only'];
const PARTS = {
  Dashboard: ['Stock weight', 'Gold content value today', 'Open orders', 'Balance to collect', 'Open orders by due date', 'Needs attention'],
  Inventory: ['Recently deleted', 'New Product', 'Show in catalogue', 'Add to cart', 'Edit', 'Photos', 'Delete'],
  Stock: ['Summary cards', 'Raw materials', 'Movements', 'Scan RFID', 'Add Item', 'Scan to find'],
  BOM: ['New BOM', 'Edit', 'Duplicate', 'Delete', 'Pricing & margin'],
  Catalogue: ['Filters', 'Prices selector', 'Prices', 'Add to cart'],
  Orders: ['Order requests', 'New order', 'Item', 'Status', 'Due', 'Total', 'Paid', 'Balance'],
  Customers: ['Add customer', 'Phone', 'Code', 'City', 'Sizes', 'Orders', 'Lifetime spend', 'Notes', 'Items', 'Catalogue', 'Edit'],
  Supplier: ['Add supplier', 'Supplies', 'Phone', 'Terms', 'We owe'],
  Team: ['Status', 'Email', 'Role', 'Access'],
  'To Do List': ['Checklist tab', 'People', 'Edit lists', 'New checklist']};
/* BOM (Albert, Dec 12): off for everyone until ticked here; the BOM tab also needs Inventory. Owner and Admins always see it.
   It is not in SEES, so a new person starts with BOM off too. */
/* every page has a switch. Stock, Supplier and Orders live on another page's data, so they need that page on
   (stored as "-Inventory/Stock page" etc. when off). To Do List is on unless "-To Do List"; Changes is off unless "Changes". */
const ROW = ['Dashboard', 'Inventory', 'Stock', 'Catalogue', 'Orders', 'Customers', 'RFID scan', 'Team', 'BOM', 'Changes', 'To Do List'];
const DEP = {Stock: ['Inventory', '-Inventory/Stock page'], Supplier: ['Inventory', '-Inventory/Supplier page'], Orders: ['Customers', '-Customers/Orders page']};
const NEG = {'To Do List': '-To Do List'};
const isOn = (x, sees) => DEP[x] ? sees.includes(DEP[x][0]) && !sees.includes(DEP[x][1]) : NEG[x] ? !sees.includes(NEG[x]) : sees.includes(x);
const sid = x => 'tmSee' + x.replace(/\W/g, '');
const ICON = {
  user: '<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="#a07c3a" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="8.5" r="3.5"/><path d="M5.5 19a6.5 6.5 0 0 1 13 0"/></svg>',
  cam: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.3"/></svg>',
  mail: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#c0392b" stroke-width="2" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/></svg>',
  wa: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#1f8a3e" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z"/><path d="M9 8.6c0 3.2 2.9 6.3 6.3 6.4l1.2-1.4-2-1-1 .8c-1-.4-2.4-1.8-2.8-2.8l.8-1-1-2z" fill="#1f8a3e" stroke="none"/></svg>',
  eye: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  g: '<svg viewBox="0 0 48 48" width="22" height="22"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>'
};
document.head.insertAdjacentHTML('beforeend', `<style>
dialog.tmdlg{width:min(900px,96vw)!important;max-width:96vw!important;background:#F2F8FC!important}
/* Dec 11 (Albert): wider window on computers so phone number and job title fit */
@media(min-width:1000px){dialog.tmdlg{width:min(1180px,94vw)!important}}
/* Dec 11 (Albert): phone number box sized for 9 digits on computers; the freed space goes to the other boxes */
@media(min-width:1000px){dialog.tmdlg .tm .w4{grid-template-columns:minmax(0,0.6fr) minmax(0,1.1fr) max-content minmax(0,1.35fr)}dialog.tmdlg .tm .w4 #tmPhone{flex:none;width:calc(9ch + 36px);font-variant-numeric:tabular-nums}}
#dlgForm .tm{grid-column:1/-1;display:grid;gap:14px 28px;grid-template-columns:1fr 1fr;color:#0F2A3A}
#dlgForm .tm *{box-sizing:border-box}
.tm .thead{grid-column:1/-1;display:flex;align-items:center;gap:22px;padding-right:56px;margin-bottom:6px}
/* Dec 8: the top part (photo, title, status, close) stays in place while the window scrolls */
dialog.tmdlg .tm .thead{position:sticky;top:0;z-index:6;background:#F2F8FC;margin:-22px -22px 6px;padding:18px 84px 16px 22px;box-shadow:0 8px 10px -8px rgba(15,42,58,.14)}
.tm .av{position:relative;flex:none;width:96px;height:96px;border-radius:50%;background:#e2eef6;display:flex;align-items:center;justify-content:center;overflow:visible}
.tm .av img.ph{width:100%;height:100%;border-radius:50%;object-fit:cover}
.tm .avb{position:absolute;right:-4px;bottom:-2px;width:44px;height:44px;padding:5px;border:0;background:none;cursor:pointer;border-radius:50%}
.tm .avb span{display:flex;width:34px;height:34px;border-radius:50%;background:#8FCBEA;align-items:center;justify-content:center;box-shadow:0 0 0 3px #F2F8FC}
.tm .thead h2{margin:0!important;padding:0!important;font:600 34px/1.15 Inter,system-ui,sans-serif;color:#0F2A3A}
.tm .tst{display:flex;align-items:center;gap:8px;margin-top:6px;font:400 16px Inter,system-ui,sans-serif;color:#5b6b78;flex-wrap:wrap}
.tm .tst i{width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#8fd16a,#2f7d1f 70%);box-shadow:0 0 0 1px rgba(0,0,0,.15)}
.tm .tst b{font-weight:600;color:#2e7d32}
.tm .tst.off i{background:radial-gradient(circle at 40% 35%,#f08a7e,#a3261b 70%)}.tm .tst.off b{color:#b3261e}
.tm .sec{grid-column:1/-1;margin:14px 0 0;font:600 13px 'Cormorant Garamond',Georgia,serif;letter-spacing:.28em;text-transform:uppercase;color:#9a7b2f}
.tm .fld{display:grid;gap:8px;align-content:start;min-width:0}
.tm .fld>span{font:400 15px Inter,system-ui,sans-serif;color:#5b6b78}
.tm input[type=text],.tm input[type=email],.tm input[type=tel],.tm input[type=date],.tm textarea{width:100%;min-height:52px;border:1px solid #d3e3ee;border-radius:12px;background:#fff;padding:0 16px;font:400 17px Inter,system-ui,sans-serif;color:#0F2A3A}
.tm textarea{padding:14px 16px;min-height:52px;height:52px;resize:vertical}
.tm input:focus,.tm textarea:focus{outline:none;border-color:#9a7b2f;box-shadow:0 0 0 1px #9a7b2f}
.tm input[readonly]{background:#f7fbfd}
.tm input::placeholder,.tm textarea::placeholder{color:#a3b1bc;opacity:1}
/* Dec 8: "View as" button (Admins only) next to the close button */
dialog.tmdlg .tm .thead{padding-right:22px}
.tm .tacts{margin-left:auto;align-self:flex-start;display:flex;align-items:center;gap:10px;flex:none}
dialog.tmdlg #dlgForm .tm .tacts>.fx{position:static;margin:0}
.tm .tva{display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:0 18px;border:1.5px solid #2F5D3A;border-radius:12px;background:#fff;color:#2F5D3A;font:600 16px Inter,system-ui,sans-serif;cursor:pointer;white-space:nowrap}
.tm .tva:hover{background:#eef5ef}
.tm .tva svg{flex:none}
.tm .w3{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px 28px}
/* Dec 11 (Albert): Full name, Job title, Phone, Email on one row */
.tm .w4{grid-column:1/-1;display:grid;grid-template-columns:0.6fr 1.1fr 1.25fr 1.35fr;gap:14px 16px}
/* Dec 11 (Albert): City, Address, Zip code on one row */
.tm .wad{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,0.9fr) minmax(0,1.5fr) minmax(0,0.6fr) minmax(0,1.3fr);gap:14px 16px}
@media(max-width:999px){.tm .wad{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
@media(max-width:999px){.tm .w4{grid-template-columns:1fr 1fr}}
.tm .phr{display:flex;gap:10px}
.tm .cc{position:relative;flex:none;display:flex;align-items:center;gap:8px;min-height:52px;padding:0 14px;border:1px solid #d3e3ee;border-radius:12px;background:#fff;font:400 17px Inter,system-ui,sans-serif;color:#0F2A3A;cursor:pointer}
.tm .cc .ccv{display:inline-flex;align-items:center;gap:8px}
.tm .cc img.fl{display:block!important;margin:0!important;width:28px;height:20px}
.tm .cc select{position:absolute;inset:0;opacity:0;cursor:pointer;font-size:16px;width:100%}
.tm .cc:focus-within{border-color:#9a7b2f}
.tm .phr input{flex:1;min-width:0}
.tm .seg{display:flex;min-height:52px;border:1px solid #d3e3ee;border-radius:12px;overflow:hidden;background:#fff}
.tm .seg button{flex:1;border:0;background:none;font:400 17px Inter,system-ui,sans-serif;color:#5b6b78;cursor:pointer;min-height:50px;padding:0 8px}
.tm .seg button.on{background:#8FCBEA;color:#0F2A3A;font-weight:600}
.tm .seg button:disabled{cursor:default}
.tm .sgn{display:flex;align-items:center;gap:12px;min-height:52px;padding:0 16px;border:1px solid #d3e3ee;border-radius:12px;background:#fff;font:400 17px Inter,system-ui,sans-serif;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.tm .sgn svg{flex:none}
.tm .cans{grid-column:1/-1}
.tm .fld .opt{font-style:normal;color:#8a9aa5;font-size:.85em}
.tm .chks{display:flex;flex-wrap:wrap;gap:18px 30px}
.tm .chks .ci{display:inline-flex;flex-direction:column;align-items:flex-start;gap:8px;min-width:96px}.tm .chks .ci .cn{font:500 16px Inter,system-ui,sans-serif;color:#0F2A3A;cursor:pointer;min-height:0}.tm .chks .ci .cr{display:flex;align-items:center;gap:8px}.tm .chks .ci .cs{min-height:0}.tm .chks .arw{display:inline-flex;align-items:center;gap:4px;min-height:28px;min-width:28px;padding:0 8px;border:1px solid #d3e3ee;border-radius:8px;background:#fff;color:#0F2A3A;cursor:pointer;font:400 13px Inter,system-ui,sans-serif}
.tm .chks .arw svg{transition:transform .15s}.tm .chks .arw[aria-expanded="true"] svg{transform:rotate(90deg)}.tm .chks .arw em{font-style:normal;color:#5b7385}
.tm .chks .arw:disabled{opacity:.4;cursor:default}
dialog.pdlg{border:0;border-radius:20px;padding:0;width:min(560px,94vw);max-height:90vh;background:#F2F8FC;color:#0F2A3A;box-shadow:0 24px 60px rgba(15,42,58,.3)}dialog.pdlg::backdrop{background:rgba(15,42,58,.45)}
.pdlg .pdh{display:flex;align-items:center;gap:14px;padding:22px 24px 16px;border-bottom:1px solid #d3e3ee;background:#fff}.pdlg .pdh h3{margin:0;font:600 24px Inter,system-ui,sans-serif}.pdlg .pdh p{margin:2px 0 0;color:#5b7385;font:400 15px Inter,system-ui,sans-serif}
.pdlg .pbk{flex:none;width:44px;height:44px;display:grid;place-items:center;border:1px solid #d3e3ee;border-radius:12px;background:#fff;color:#0F2A3A;cursor:pointer}
.pdlg .pall{display:flex;align-items:center;gap:10px;padding:14px 24px 4px}.pdlg .pall button{min-height:40px;padding:0 14px;border:1px solid #d3e3ee;border-radius:10px;background:#fff;font:400 15px Inter,system-ui,sans-serif;color:#0F2A3A;cursor:pointer}.pdlg .pcnt{margin-left:auto;color:#5b7385;font:400 14px Inter,system-ui,sans-serif}
.tm .pdlg .dsub{display:block;margin:8px 24px;border:1px solid #d3e3ee;border-radius:14px;background:#fff;overflow:hidden}
.tm .pdlg .dsub label{display:flex;align-items:center;gap:14px;min-height:56px;padding:0 18px;border-bottom:1px solid #e6eff5}.tm .pdlg .dsub label:last-child{border-bottom:0}
.pdlg .pft{display:flex;justify-content:flex-end;gap:12px;padding:14px 24px 22px}.pdlg .pft .tb{min-height:48px;padding:0 22px;font-size:17px}.pdlg .pft .pdone{background:#2F5A3D;border-color:#2F5A3D;color:#fff;font-weight:500}
@media(max-width:600px){.pdlg .pft .tb{flex:1}}
/* computer: all Can see pages on one line */
@media(min-width:1000px){
dialog.tmdlg .tm .chks:not(.dsub){flex-wrap:nowrap;gap:10px;justify-content:space-between}
dialog.tmdlg .tm .chks:not(.dsub) .ci{min-width:0;gap:6px}
dialog.tmdlg .tm .chks:not(.dsub) .ci .cn{font-size:13.5px;white-space:nowrap}
dialog.tmdlg .tm .chks:not(.dsub) .ci .cr{gap:5px;min-height:26px;align-items:center}
dialog.tmdlg .tm .chks:not(.dsub) input{width:34px;height:20px}
dialog.tmdlg .tm .chks:not(.dsub) input::after{top:3px;left:3px;width:14px;height:14px}
dialog.tmdlg .tm .chks:not(.dsub) input:checked::after{left:17px;width:14px;height:14px}
dialog.tmdlg .tm .chks:not(.dsub) .arw{min-height:24px;min-width:24px;padding:0 5px;gap:2px;border-radius:7px;font-size:12px}
dialog.tmdlg .tm .chks:not(.dsub) .arw svg{width:12px;height:12px}}
/* on/off switches instead of tick boxes in Can see and the selection windows */
.tm .chks input{appearance:none;-webkit-appearance:none;margin:0;cursor:pointer;width:40px;height:22px;border:0;border-radius:999px;background:#C0392B;display:block;position:relative;flex:none;transition:background .15s}
.tm .chks input::after{content:'';position:absolute;top:3px;left:3px;width:16px;height:16px;border:0;border-radius:50%;background:linear-gradient(135deg,transparent 45%,#6f808b 45%,#6f808b 55%,transparent 55%),radial-gradient(circle at 35% 30%,#ffffff 0%,#eef2f5 55%,#c9d3da 100%);box-shadow:0 1px 3px rgba(15,42,58,.3);transform:none;transition:left .15s}
.tm .chks input:checked{background:#2F5A3D}.tm .chks input:checked::after{left:21px;width:16px;height:16px;border:0;transform:none}
.tm .chks input:disabled{opacity:.45;cursor:default}
.tm .pdlg .dsub label{justify-content:space-between;flex-direction:row-reverse}
.tm .chks label{display:flex;align-items:center;gap:12px;min-height:44px;font:400 17px Inter,system-ui,sans-serif;color:#0F2A3A;cursor:pointer}
.tm .tact{grid-column:1/-1;display:flex;gap:14px;flex-wrap:wrap;margin-top:18px;align-items:center}
.tm .tact .sp{flex:1}
.tm .tb{min-height:56px;min-width:56px;padding:0 22px;border:1px solid #d3e3ee;border-radius:12px;background:#fff;font:400 19px Inter,system-ui,sans-serif;color:#0F2A3A;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;text-decoration:none}
.tm .tb.ic{width:64px;padding:0}
.tm .ask{grid-column:1/-1;display:flex;align-items:center;flex-wrap:wrap;gap:10px 12px;margin-top:-2px;padding-bottom:22px;border-bottom:1px solid #d3e3ee}.tm .ask>span{flex:1 1 260px;font:400 15px Inter,system-ui,sans-serif;color:#5b7385}.tm .ask .tb{min-height:44px;padding:0 16px;font-size:16px;gap:8px;text-decoration:none}.tm .ask .tb b{font-weight:500}.tm .ask .rcv{display:block;font-style:normal;color:#2e7d32;font-weight:500;margin-top:4px}
.tm .tb.rm{color:#b3261e}.tm .tb.rm.sure{background:#b3261e;color:#fff;border-color:#b3261e}
.tm .tb.sv{background:#8FCBEA;border-color:#8FCBEA;color:#0F2A3A;font-weight:500}
.tm .tb:disabled{opacity:.6;cursor:default}
.tm .terr{grid-column:1/-1;margin:0;color:#b3261e;font-size:14px;min-height:0}
dialog.tmdlg #dlgForm .fx{background:#fff;border-color:#d3e3ee;width:56px;height:56px;color:#0F2A3A}
@media(max-width:700px){#dlgForm .tm{grid-template-columns:minmax(0,1fr)}.tm .w3{grid-template-columns:minmax(0,1fr)}.tm .w4{grid-template-columns:minmax(0,1fr)}.tm .wad{grid-template-columns:minmax(0,1fr)}.tm .thead{gap:14px}.tm .thead{padding-right:48px}.tm .thead h2{font-size:24px}dialog.tmdlg .tm .thead{flex-wrap:wrap}.tm .tacts{order:-1;width:100%;justify-content:flex-end}.tm .thead>div:not(.av):not(.tacts){flex:1 1 0;min-width:0}.tm .tva{min-height:44px;padding:0 14px;font-size:15px}dialog.tmdlg #dlgForm .fx{width:44px;height:44px}.tm .av{width:76px;height:76px}.tm .tact .sp{display:none}.tm .tb{padding:0 16px}}
</style>`);
const ago = t => { if (!t) return 'Never signed in'; const m = Math.max(0, Math.round((Date.now() - new Date(t)) / 60000));
  return 'Last sign-in ' + (m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + (Math.round(m / 1440) === 1 ? ' day ago' : ' days ago')); };
const DIAL = {1:'US',7:'RU',20:'EG',27:'ZA',30:'GR',31:'NL',32:'BE',33:'FR',34:'ES',36:'HU',39:'IT',40:'RO',41:'CH',43:'AT',44:'GB',45:'DK',46:'SE',47:'NO',48:'PL',49:'DE',51:'PE',52:'MX',54:'AR',55:'BR',56:'CL',57:'CO',58:'VE',60:'MY',61:'AU',62:'ID',63:'PH',64:'NZ',65:'SG',66:'TH',81:'JP',82:'KR',84:'VN',86:'CN',90:'TR',91:'IN',92:'PK',98:'IR',212:'MA',213:'DZ',216:'TN',234:'NG',251:'ET',254:'KE',351:'PT',352:'LU',353:'IE',356:'MT',357:'CY',358:'FI',359:'BG',370:'LT',371:'LV',372:'EE',373:'MD',374:'AM',375:'BY',380:'UA',381:'RS',385:'HR',386:'SI',420:'CZ',421:'SK',852:'HK',886:'TW',961:'LB',962:'JO',965:'KW',966:'SA',971:'AE',972:'IL',973:'BH',974:'QA',994:'AZ',995:'GE',998:'UZ'};
let RN = null; try { RN = new Intl.DisplayNames(['en'], {type: 'region'}); } catch (e) {}
const CL = Object.entries(DIAL).map(([k, c]) => ({k, c, n: RN ? RN.of(c) : c})).sort((a, b) => a.c === 'IL' ? -1 : b.c === 'IL' ? 1 : a.n.localeCompare(b.n));
const ccList = () => CL;
const flag = k => { const c = DIAL[k]; return c ? `<img class="fl" src="https://flagcdn.com/w40/${c.toLowerCase()}.png" alt="${c}" width="28" height="20">` : ''; };
const APP = 'https://albert-lebar-app.vercel.app';
const invite = (name, e) => `Hi ${(name || '').trim().split(/\s+/)[0] || 'there'},\n\nYou now have access to the Albert Lebar management app:\n${APP}\n\nFirst time:\n1. Open the link and tap "First time here? Create your password".\n2. Enter your email: ${e || '(your work email)'}\n3. Choose a password (at least 8 characters).\n4. Confirm the email we send you, then sign in.\n\nAlbert Lebar`;
const gm = (e, name) => 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(e) + '&su=' + encodeURIComponent('Your access to the Albert Lebar app') + '&body=' + encodeURIComponent(invite(name, e));
const first = n => (n || '').trim().split(/\s+/)[0] || 'there';
const askTxt = n => `Hi ${first(n)},\n\nPlease fill in your personal details (City, Address, Zip code and Emergency contact) in the Albert Lebar app:\n${APP}/?details=1\n\nSign in, fill in the 4 fields and tap "Save and send back to Albert". First time in the app? Tap "First time here? Create your password" and use this email address; the form opens by itself after you sign in. You can open the same link any time to update them.\n\nThank you,\nAlbert`;
const askMail = (e, n) => 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(e) + '&su=' + encodeURIComponent('Please fill in your personal details') + '&body=' + encodeURIComponent(askTxt(n));
let building = false;
const build = async () => {
  const dlg = form.closest('dialog');
  const t = ((form.querySelector('h2') || {}).textContent || '').trim();
  const isTm = /team member/i.test(t);
  if (dlg) dlg.classList.toggle('tmdlg', isTm || !!form.querySelector('.tm'));
  if (!isTm || form.querySelector('.tm') || building) return;
  building = true;
  const isNew = /^new/i.test(t);
  const val = id => ((form.querySelector('#' + id) || {}).value || '').trim();
  const email = val('f_email').toLowerCase();
  let r = {email, name: val('f_name'), role: val('f_role'), access: val('f_access')};
  let last = null;
  if (!isNew && email) {
    try { const {data} = await db.from('staff').select('*').eq('email', email).maybeSingle(); if (data) r = data; } catch (e) {}
    if (r.details_sent_at && (!r.details_seen_at || r.details_seen_at < r.details_sent_at)) { try { await db.from('staff').update({details_seen_at: new Date().toISOString()}).eq('email', email); window.dispatchEvent(new CustomEvent('al:detailsSeen', {detail: email})); } catch (e) {} }
    try { const {data} = await db.rpc('staff_sign_ins'); const x = (data || []).find(z => z.email === email); last = x && x.last_sign_in_at; } catch (e) {}
  }
  let iAmAdmin = false; try { const {data} = await db.rpc('is_owner'); iAmAdmin = !!data; } catch (e) {}
  const owner = !!r.is_owner;
  const perm = owner ? 'Admin' : (r.permission || (r.view_only ? 'View only' : (isNew ? 'View only' : 'Edit')));
  const sees = Array.isArray(r.can_see) ? r.can_see : SEES;
  const cc = String(r.phone_cc || '972').replace(/\D/g, '') || '972';
  const active = r.active !== false;
  let photoUrl = null;
  if (r.photo_path) { try { const {data} = await db.storage.from('item-photos').createSignedUrl(r.photo_path, 21600); photoUrl = data && data.signedUrl; } catch (e) {} }
  const oldSubmit = form.onsubmit;
  form.innerHTML = `<h2 hidden>${isNew ? 'New' : 'Edit'} team member</h2><button type="button" class="fx" aria-label="Close" title="Close">&times;</button>
<div class="tm">
 <div class="thead"><div class="av"><span class="avi">${photoUrl ? `<img class="ph" alt="" src="${h(photoUrl)}">` : ICON.user}</span><button type="button" class="avb" id="tmCam" aria-label="Upload photo" title="Upload photo"><span>${ICON.cam}</span></button><input type="file" id="tmFile" accept="image/*" hidden></div>
  <div><h2>${isNew ? 'New team member' : 'Edit team member'}</h2><div class="tst${active ? '' : ' off'}" id="tmSt">${isNew ? '<span>Not signed in yet</span>' : `<i></i><b>${active ? 'Active' : 'Not active'}</b><span>· ${h(ago(last))}</span>`}</div></div></div>
 <p class="sec">Personal details</p>
 <div class="w4"><label class="fld"><span>Full name *</span><input type="text" id="tmName" required value="${h(r.name)}"></label>
 <label class="fld"><span>Job title *</span><input type="text" id="tmRole" required value="${h(r.role === 'Staff' && isNew ? '' : r.role)}"></label>
 <div class="fld"><span>Phone${r.phone_optional ? ' <em class="opt">(optional)</em>' : ' *'}</span><div class="phr"><label class="cc" id="tmCc"><span class="ccv"></span><select id="tmCcSel" aria-label="Country code">${ccList().map(o => `<option value="${o.k}"${o.k === cc ? ' selected' : ''}>${h(o.n)} (+${o.k})</option>`).join('')}</select></label><input type="tel" inputmode="tel" id="tmPhone"${r.phone_optional ? '' : ' required'} placeholder="Phone number" aria-label="Phone" value="${h(r.phone)}"></div></div>
 <label class="fld"><span>Email (used to sign in) *</span><input type="email" id="tmEmail" required value="${h(r.email)}"${isNew ? '' : ' readonly'}></label></div>
 <div class="wad"><label class="fld"><span>City</span><input type="text" id="tmCity" placeholder="City" value="${h(r.city)}"></label>
 <label class="fld"><span>Address</span><input type="text" id="tmAddr" placeholder="Street and number" autocomplete="street-address" value="${h(r.address)}"></label>
 <label class="fld"><span>Zip code</span><input type="text" id="tmZip" inputmode="numeric" autocomplete="postal-code" placeholder="Zip" value="${h(r.zip_code)}"></label>
 <label class="fld"><span>Emergency contact</span><input type="text" id="tmEmg" placeholder="Name and phone" value="${h(r.emergency_contact)}"></label></div>
 ${isNew || owner || !iAmAdmin ? '' : `<div class="ask"><span>Ask ${h(first(r.name))} to fill in City, Address, Zip code and Emergency contact${r.details_sent_at ? `<em class="rcv">✓ Received from ${h(first(r.name))} · ${h(new Date(r.details_sent_at).toLocaleDateString('en-GB', {day: 'numeric', month: 'short'}))}</em>` : ''}</span><a class="tb" id="tmAskWa" target="_blank" rel="noopener" href="#">${ICON.wa}<b>WhatsApp</b></a><a class="tb" id="tmAskMail" target="_blank" rel="noopener" href="#">${ICON.mail}<b>Email</b></a></div>`}
 <p class="sec">Work</p>
 <div class="w3"><label class="fld"><span>Start date</span><input type="date" id="tmStart" value="${h(r.start_date)}"></label>
  <div class="fld"><span>Employment</span><div class="seg" id="tmEmp">${['Full time', 'Part time'].map(x => `<button type="button" data-v="${x}"${(r.employment || '') === x ? ' class="on"' : ''}>${x}</button>`).join('')}</div></div>
  <label class="fld"><span>Working days</span><input type="text" id="tmDays" placeholder="Sun – Thu" value="${h(r.working_days)}"></label></div>
 <p class="sec">App access</p>
 <div class="fld"><span>Permission level</span><div class="seg" id="tmPerm">${PERMS.map(x => `<button type="button" data-v="${x}"${perm === x ? ' class="on"' : ''}${owner ? ' disabled' : ''}>${x}</button>`).join('')}</div></div>
 <div class="fld"><span>Sign-in</span><div class="sgn" id="tmSgn">${ICON.g}<span>Google · ${h(r.email || 'email above')}</span></div></div>
 <div class="fld cans"><span>Can see</span><div class="chks">${ROW.map(x => `<span class="ci"><label class="cn" for="tmSee${x.replace(/\W/g, '')}">${x}</label><span class="cr"><label class="cs"><input type="checkbox" id="tmSee${x.replace(/\W/g, '')}" value="${x}" aria-label="${x}"${isOn(x, sees) ? ' checked' : ''}${owner ? ' disabled' : ''}></label>${PARTS[x] ? `<button type="button" class="arw" data-arw="${x}" aria-expanded="false" title="Choose what they see on ${x}"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg><em></em></button>` : ''}</span></span>`).join('')}</div>
 ${Object.keys(PARTS).map(pg => `<dialog class="pdlg" data-dlg="${pg}"><div class="pdh"><button type="button" class="pbk" data-x="cancel" aria-label="Back"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6-6 6 6 6"/></svg></button><div><h3>${pg}</h3><p>Choose what ${h(first(r.name))} can see on the ${pg} page</p></div></div>
 <div class="pall"><button type="button" data-x="all">Select all</button><button type="button" data-x="none">Clear all</button><span class="pcnt"></span></div>
 <div class="chks dsub" data-pnl="${pg}">${PARTS[pg].map(x => `<label><input type="checkbox" data-part="${x}"${sees.includes('-' + pg + '/' + x) ? '' : ' checked'}${owner ? ' disabled' : ''}><span>${x}</span></label>`).join('')}</div>
 <div class="pft"><button type="button" class="tb" data-x="cancel">Cancel</button><button type="button" class="tb pdone" data-x="done">Done</button></div></dialog>`).join('')}</div>
 <label class="fld"><span>Notes on access</span><textarea id="tmAcc" rows="1">${h(r.access)}</textarea></label>
 <label class="fld"><span>Notes</span><textarea id="tmNotes" rows="1" placeholder="Anything else">${h(r.notes)}</textarea></label>
 <p class="terr" id="tmErr"></p>
 <div class="tact">${isNew || owner ? '' : `<button type="button" class="tb rm" id="tmRm">Remove</button><button type="button" class="tb" id="tmAct">${active ? 'Deactivate' : 'Activate'}</button>`}<span class="sp"></span>
  <a class="tb ic" id="tmMail" aria-label="Send email in Gmail" title="Send email in Gmail" target="_blank" rel="noopener" href="${r.email ? h(gm(r.email, r.name)) : '#'}">${ICON.mail}</a><a class="tb ic" id="tmWa" aria-label="Send invite on WhatsApp" title="Send invite on WhatsApp" target="_blank" rel="noopener" href="#">${ICON.wa}</a>
  <button type="button" class="tb" id="tmCancel">Cancel</button><button class="tb sv" id="tmSave">Save</button></div>
</div>`;
  building = false;
  const $ = s => form.querySelector(s);
  const close = () => dlg && dlg.close();
  $('.fx').onclick = close; $('#tmCancel').onclick = close;
  { const th = $('.thead'), fx = $('.fx');   // the close button (and View as) stay with the fixed top part
    const ta = document.createElement('div'); ta.className = 'tacts';
    if (iAmAdmin && !isNew && !owner && email) {
      const va = document.createElement('button'); va.type = 'button'; va.className = 'tva'; va.id = 'tmView';
      const nm = (r.name || email).trim();
      va.innerHTML = `${ICON.eye}<span>View as ${h(nm.split(/\s+/)[0])}</span>`; va.setAttribute('aria-label', 'View the app as ' + nm);
      va.onclick = () => { try { sessionStorage.setItem('al_viewas', email); } catch (e) {} close(); location.hash = '#dashboard'; location.reload(); };
      ta.appendChild(va);
    }
    if (fx) ta.appendChild(fx);
    if (th) th.appendChild(ta); }
  const ccShow = () => { const k = $('#tmCcSel').value; $('#tmCc .ccv').innerHTML = flag(k) + '+' + k; };
  $('#tmCcSel').onchange = ccShow; ccShow();
  const waUrl = () => { let d = $('#tmPhone').value.replace(/\D/g, ''); if (!d) return '#'; d = d.replace(/^0+/, ''); return 'https://wa.me/' + $('#tmCcSel').value + d; };
  const upd = () => { if ($('#tmAskWa')) { const w = waUrl(), e2 = $('#tmEmail').value.trim(); $('#tmAskWa').href = w === '#' ? '#' : w + '?text=' + encodeURIComponent(askTxt($('#tmName').value)); $('#tmAskMail').href = e2 ? askMail(e2, $('#tmName').value) : '#'; } $('#tmWa').href = waUrl() === '#' ? '#' : waUrl() + '?text=' + encodeURIComponent(invite($('#tmName').value, $('#tmEmail').value.trim()));   /* Dec 14 (Albert): WhatsApp now sends the same invite as the email */ const e = $('#tmEmail').value.trim(); $('#tmMail').href = e ? gm(e, $('#tmName').value) : '#'; $('#tmSgn span').textContent = 'Google · ' + (e || 'email above'); };
  ['#tmPhone', '#tmEmail', '#tmCcSel', '#tmName'].forEach(s => $(s).addEventListener('input', upd)); $('#tmCcSel').addEventListener('change', upd); upd();
  ['#tmAskWa', '#tmAskMail'].forEach(k => $(k) && $(k).addEventListener('click', () => { if ($(k).getAttribute('href') !== '#' && email) db.from('staff').update({details_asked_at: new Date().toISOString()}).eq('email', email).then(() => {}, () => {}); }));
  Object.entries(DEP).forEach(([k, [need]]) => { const par = form.querySelector('#' + sid(need)), ch = form.querySelector('#' + sid(k));
    if (!par || !ch) return; const sync = () => { if (!par.checked) ch.checked = false; ch.disabled = !par.checked || par.disabled; ch.dispatchEvent(new Event('change')); };
    par.addEventListener('change', sync); const was = ch.checked; sync(); ch.checked = was && par.checked; ch.dispatchEvent(new Event('change')); });
  form.querySelectorAll('.arw[data-arw]').forEach(arw => { const k = arw.dataset.arw, dlg = form.querySelector(`.pdlg[data-dlg="${k}"]`), pg = form.querySelector(`.chks:not(.dsub) input[value="${k}"]`);
    if (!dlg || !pg) return;
    const ins = () => [...dlg.querySelectorAll('.dsub input')];
    const cnt = () => { const on = ins().filter(x => x.checked).length; arw.querySelector('em').textContent = pg.checked ? on + '/' + ins().length : ''; dlg.querySelector('.pcnt').textContent = on + ' of ' + ins().length + ' selected'; arw.disabled = !pg.checked; };
    let keep = [];
    arw.onclick = () => { if (!pg.checked) return; keep = ins().map(x => x.checked); dlg.showModal(); };
    dlg.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b || pg.disabled) { if (b && b.dataset.x !== 'all' && b.dataset.x !== 'none') dlg.close(); return; }
      const x = b.dataset.x;
      if (x === 'all' || x === 'none') ins().forEach(i => i.checked = x === 'all');
      if (x === 'cancel') { ins().forEach((i, n) => i.checked = keep[n]); dlg.close(); }
      if (x === 'done') dlg.close();
      cnt(); });
    dlg.addEventListener('cancel', () => { ins().forEach((i, n) => i.checked = keep[n]); cnt(); });
    pg.addEventListener('change', cnt); dlg.addEventListener('change', cnt); cnt(); });
  ['#tmMail', '#tmWa', '#tmAskWa', '#tmAskMail'].forEach(s => $(s) && $(s).addEventListener('click', e => { if ($(s).getAttribute('href') === '#') { e.preventDefault(); $('#tmErr').textContent = /Wa$/.test(s) ? 'Add a phone number first.' : 'Add an email first.'; } }));
  form.querySelectorAll('.seg').forEach(g => g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); }));
  let newFile = null;
  $('#tmCam').onclick = () => $('#tmFile').click();
  $('#tmFile').onchange = async () => {
    const f = $('#tmFile').files[0]; if (!f) return;
    $('.avi').innerHTML = `<img class="ph" alt="" src="${URL.createObjectURL(f)}">`;
    if (isNew) { newFile = f; return; }
    const p = await upPhoto(email, f); if (!p) return;
    const {error} = await db.from('staff').update({photo_path: p}).eq('email', email);
    $('#tmErr').textContent = error ? error.message : '';
  };
  const upPhoto = async (em, f) => {
    const ext = (f.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const p = `staff/${em.replace(/[^\w.-]/g, '_')}/${Date.now()}.${ext}`;
    $('#tmErr').textContent = 'Uploading photo…';
    const {error} = await db.storage.from('item-photos').upload(p, f, {contentType: f.type || undefined, upsert: false});
    if (error) { $('#tmErr').textContent = 'Photo upload failed: ' + error.message; return null; }
    $('#tmErr').textContent = ''; return p;
  };
  const refresh = () => { const b = document.getElementById('refresh'); if (b) b.click(); };
  if ($('#tmAct')) $('#tmAct').onclick = async () => {
    const b = $('#tmAct'), on = b.textContent === 'Activate'; b.disabled = true;
    const {error} = await db.from('staff').update({active: on}).eq('email', email);
    b.disabled = false;
    if (error) { $('#tmErr').textContent = error.message; return; }
    b.textContent = on ? 'Deactivate' : 'Activate';
    const st = $('#tmSt'); st.classList.toggle('off', !on); st.querySelector('b').textContent = on ? 'Active' : 'Not active';
    refresh();
  };
  if ($('#tmRm')) $('#tmRm').onclick = async () => {
    const b = $('#tmRm');
    if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = 'Click again to remove'; return; }
    const {error} = await db.from('staff').delete().eq('email', email);
    if (error) { $('#tmErr').textContent = error.message; return; }
    close(); refresh();
  };
  form.onsubmit = async e => {
    e.preventDefault();
    const em = $('#tmEmail').value.trim().toLowerCase();
    const p = (form.querySelector('#tmPerm .on') || {}).dataset;
    const pm = owner ? 'Admin' : (p && p.v) || 'View only';
    const emp = (form.querySelector('#tmEmp .on') || {}).dataset;
    const nb = v => (/^\[.*\]$/.test(v) ? '' : v);   // design placeholders such as [City] are never saved
    ['#tmCity', '#tmAddr', '#tmZip', '#tmEmg', '#tmNotes', '#tmPhone', '#tmDays', '#tmAcc'].forEach(k => { $(k).value = nb($(k).value.trim()); });
    const rec = {name: $('#tmName').value.trim(), role: $('#tmRole').value.trim() || 'Staff', phone: $('#tmPhone').value.trim() || null, phone_cc: $('#tmCcSel').value,
      city: $('#tmCity').value.trim() || null, address: $('#tmAddr').value.trim() || null, zip_code: $('#tmZip').value.trim() || null, emergency_contact: $('#tmEmg').value.trim() || null, start_date: $('#tmStart').value || null,
      employment: emp ? emp.v : null, working_days: $('#tmDays').value.trim() || null, access: $('#tmAcc').value.trim() || null, notes: $('#tmNotes').value.trim() || null};
    if (!owner) { rec.permission = pm; rec.view_only = pm === 'View only'; rec.can_see = [...form.querySelectorAll('.chks:not(.dsub) input:checked')].map(x => x.value).filter(v => !DEP[v] && !NEG[v]).concat([...form.querySelectorAll('.chks:not(.dsub) input:not(:checked)')].map(x => DEP[x.value] ? DEP[x.value][1] : NEG[x.value]).filter(Boolean)).concat([...form.querySelectorAll('.dsub input:not(:checked)')].map(x => '-' + x.closest('.dsub').dataset.pnl + '/' + x.dataset.part)); }
    $('#tmSave').disabled = true;
    if (isNew) { rec.email = em; if (newFile) { const ph = await upPhoto(em, newFile); if (ph) rec.photo_path = ph; } }
    const {error} = isNew ? await db.from('staff').insert(rec) : await db.from('staff').update(rec).eq('email', email);
    $('#tmSave').disabled = false;
    if (error) { $('#tmErr').textContent = error.message; return; }
    close(); refresh();
  };
  void oldSubmit;
};
new MutationObserver(build).observe(form, {childList: true});
/* ?details=1 — the signed-in team member fills in their own City, Address, Zip code, Emergency contact */
{
  const viaLink = new URLSearchParams(location.search).has('details');
  const css = document.createElement('style');
  css.textContent = `dialog.mydlg{border:0;border-radius:20px;padding:0;width:min(760px,94vw);background:#F2F8FC;color:#0F2A3A;box-shadow:0 24px 60px rgba(15,42,58,.25)}dialog.mydlg::backdrop{background:rgba(15,42,58,.45)}
dialog.mydlg form.myd{display:block;padding:28px 30px;font-family:Inter,system-ui,sans-serif;max-width:none}dialog.mydlg form.myd>*{grid-column:auto}.myd h2{margin:0 0 4px;font:600 28px Inter,system-ui,sans-serif}.myd p.s{margin:0 0 22px;color:#5b7385;font-size:16px}
.myd .g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}.myd label{display:flex;flex-direction:column;gap:8px;font-size:16px;color:#5b7385}
.myd input{min-height:52px;border:1px solid #d3e3ee;border-radius:12px;background:#fff;padding:0 16px;font:400 18px Inter,system-ui,sans-serif;color:#0F2A3A}
.myd .a{display:flex;justify-content:flex-end;gap:12px;margin-top:24px}.myd button{min-height:52px;padding:0 24px;border:1px solid #d3e3ee;border-radius:12px;background:#fff;font:400 18px Inter,system-ui,sans-serif;color:#0F2A3A;cursor:pointer}
.myd button.sv{background:#8FCBEA;border-color:#8FCBEA;font-weight:500}.myd .e{color:#b3261e;min-height:1em;margin:12px 0 0}
@media(max-width:600px){.myd{padding:22px 18px}.myd .g{grid-template-columns:minmax(0,1fr)}.myd .a button{flex:1}}`;
  document.head.appendChild(css);
  let opened = false;
  const open = async () => {
    let me = {};
    try { const {data: ss} = await db.auth.getSession(); const em = ((ss && ss.session && ss.session.user.email) || '').toLowerCase(); const {data} = await db.from('staff').select('name,city,address,zip_code,emergency_contact').eq('email', em).maybeSingle(); if (data) me = data; } catch (e) {}
    const d = document.createElement('dialog'); d.className = 'mydlg';
    d.innerHTML = `<form class="myd" method="dialog"><h2>My details</h2><p class="s">Hi ${h(first(me.name))}, please fill in or update your details.</p>
<div class="g"><label>City<input id="mdCity" placeholder="City" value="${h(me.city)}"></label>
<label>Address<input id="mdAddr" placeholder="Street and number" autocomplete="street-address" value="${h(me.address)}"></label>
<label>Zip code<input id="mdZip" inputmode="numeric" autocomplete="postal-code" placeholder="Zip" value="${h(me.zip_code)}"></label>
<label>Emergency contact<input id="mdEmg" placeholder="Name and phone" value="${h(me.emergency_contact)}"></label></div>
<p class="e" id="mdErr"></p><div class="a"><button type="button" id="mdCancel">Cancel</button><button type="submit" class="sv" id="mdSave">Save and send back to Albert</button></div></form>`;
    document.body.appendChild(d);
    const q = s => d.querySelector(s);
    const done = () => { d.close(); d.remove(); try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {} };
    q('#mdCancel').onclick = done;
    q('form').onsubmit = async ev => {
      ev.preventDefault(); q('#mdSave').disabled = true; q('#mdErr').textContent = '';
      const v = [q('#mdCity').value, q('#mdAddr').value, q('#mdZip').value, q('#mdEmg').value].map(x => x.trim());
      const {data, error} = await db.rpc('update_my_details', {p_city: v[0], p_address: v[1], p_zip: v[2], p_emergency: v[3]});
      q('#mdSave').disabled = false;
      if (error || !data) { q('#mdErr').textContent = 'Could not send. Please try again.'; return; }
      try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
      q('form').innerHTML = `<h2>✓ Sent to Albert</h2><p class="s">Thank you, ${h(first(me.name))}. Your details are saved.</p><div class="a"><button type="button" class="sv" id="mdOk">Close</button></div>`;
      q('#mdOk').onclick = done;
    };
    d.showModal();
  };
  const t = setInterval(async () => {
    const app = document.getElementById('appScreen');
    if (opened || !app || app.hidden) return;
    opened = true; clearInterval(t);
    if (viaLink) return open();
    try {   /* Albert asked (WhatsApp / Email) and nothing sent back since: open once per visit */
      const {data: ss} = await db.auth.getSession(); const em = ((ss && ss.session && ss.session.user.email) || '').toLowerCase();
      if (!em || sessionStorage.getItem('al_md_skip') === em) return;
      const {data} = await db.from('staff').select('details_asked_at,details_sent_at').eq('email', em).maybeSingle();
      if (data && data.details_asked_at && (!data.details_sent_at || data.details_sent_at < data.details_asked_at)) { sessionStorage.setItem('al_md_skip', em); open(); }
    } catch (e) {}
  }, 400);
}
})();
