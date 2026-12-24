/* ---------- Catalogue Preview tab: real photos, same design as the customer catalogue (c.html) ---------- */
(() => {
if (!window.supabase) return;
const db = window.supabase.createClient('https://fwzholwhnxgzjnrtidhv.supabase.co', 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-');
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const ONE = {Rings:'Ring',Necklaces:'Necklace',Earrings:'Earrings',Bracelets:'Bracelet',Bangles:'Bangle',Pendants:'Pendant',Chains:'Chain'};
const title = i => ONE[i.category] || i.category || 'Piece';
const metal = i => [i.karat, i.color ? i.color + ' gold' : ''].filter(Boolean).join(' ');
document.head.insertAdjacentHTML('beforeend', `<style>
.cpv{background:#fbfaf6;border:1px solid #e7e2d6;border-radius:6px;color:#141414;font:400 17px/1.6 'Cormorant Garamond',Georgia,serif;margin-top:4px}
.cpv header{text-align:center;padding:28px 20px 24px;border:0;border-bottom:1px solid #e7e2d6;background:transparent}
.cpv .lg{font-weight:700;font-size:clamp(31px,5.4vw,40px);line-height:1.1;letter-spacing:.14em;text-transform:uppercase;margin:0;color:#000}
.cpv .tg{font-weight:500;letter-spacing:2px;text-transform:uppercase;color:#9C814D;margin:16px 0 0;line-height:1.4}
.cpv .tg span{display:block;font-size:12px}.cpv .tg span+span{font-size:10px;margin-top:4px}
.cpv .rl{width:40px;height:1px;background:#9C814D;border:0;margin:18px auto}
.cpv .fr{font-weight:500;font-style:italic;font-size:clamp(22px,2.4vw,26px);line-height:1.3;margin:0;color:#000}
.cpv .bd{padding:24px 20px 48px}
.cpv .ct{font:400 14px Inter,system-ui,sans-serif;color:#6b6b6b;margin:0 0 16px}
.cpv .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:28px}
.cpv .cd{background:#fff;border:1px solid #e7e2d6;border-radius:4px;overflow:hidden;display:flex;flex-direction:column}
.cpv .ph{aspect-ratio:1/1;background:#fff;display:flex;align-items:center;justify-content:center}
.cpv .ph img{width:86%;height:86%;object-fit:contain}
.cpv .no{font:500 12px Inter,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#6b6b6b}
.cpv .tx{padding:18px 22px 24px;border-top:1px solid #e7e2d6;text-align:center}
.cpv .tx h3{font-weight:600;font-size:26px;line-height:1.2;margin:0}
.cpv .cdz{font:500 12px Inter,system-ui,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#6b6b6b;margin-top:4px}
.cpv .dt{font-size:17px;color:#3a3a3a;margin-top:10px}
.cpv .pr{font-weight:500;font-size:21px;margin-top:12px;color:#9a7b2f}
.cpv .ask{font-style:italic;font-size:17px;margin-top:12px;color:#6b6b6b}
.phead .pacts .invbar.cpvbar{grid-template-columns:repeat(7,minmax(90px,1fr)) minmax(140px,2fr) auto}
.cpv .cd .ph{position:relative}.cpv .hid{position:absolute;top:10px;left:10px;z-index:2;padding:4px 9px;border-radius:999px;background:#F3F1EC;border:1px solid #DDD8CC;color:#6b6b6b;font:600 11px/1.2 Inter,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase}
.phead .pacts .invbar.cpvbar .cpvcur select{min-width:130px}
@media(max-width:900px){.phead .pacts .invbar.cpvbar{grid-template-columns:1fr 1fr}.phead .pacts .invbar.cpvbar .sq{grid-column:1/-1}}
@media(max-width:600px){#view .phead .pacts .invbar.cpvbar{grid-template-columns:repeat(4,minmax(0,1fr))}#view .phead .pacts .invbar.cpvbar .sq{grid-column:1/-1}#view .phead .pacts .invbar.cpvbar .cpvcur{grid-column:1/3}#view .phead .pacts .invbar.cpvbar .cpvcur select{min-width:0}}
.cpv .fb{display:grid;grid-template-columns:minmax(180px,2fr) repeat(4,minmax(120px,1fr));gap:12px;margin:0 0 18px;align-items:end;font-family:Inter,system-ui,sans-serif}
.cpv .fb label{display:grid;gap:4px;font-size:12px;color:#6b6b6b}
.cpv .fb input,.cpv .fb select{min-height:42px;border:1px solid #e7e2d6;border-radius:8px;background:#fff;padding:0 10px;font:400 15px Inter,system-ui,sans-serif;color:#141414}
@media(max-width:800px){.cpv .fb{grid-template-columns:1fr 1fr}.cpv .fb .q{grid-column:1/-1}}
.cpv .ms{text-align:center;color:#6b6b6b;font-size:20px;padding:60px 20px}
/* Cart preview (Albert, Dec 8): the same "+ Add to cart", bag and cart panel as the customer catalogue. Look only: nothing is sent or saved in the database. */
.cpv header{position:relative}
.cpv .bag{position:absolute;top:20px;right:20px;width:50px;height:50px;border:1px solid #e7e2d6;border-radius:50%;background:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#141414;padding:0;box-shadow:0 2px 10px rgba(0,0,0,.08)}
.cpv .bag:hover{border-color:#141414}
.cpv .bag .bdg{position:absolute;top:-5px;right:-5px;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:#2F5D3A;color:#fff;font:600 12px/22px Inter,system-ui,sans-serif;text-align:center}
.cpv .abtn{display:block;width:100%;margin-top:16px;min-height:48px;border:1px solid #2F5D3A;border-radius:8px;background:#2F5D3A;color:#fff;font:600 15px Inter,system-ui,sans-serif;letter-spacing:.02em;cursor:pointer}
.cpv .abtn:hover{background:#264D30;border-color:#264D30}
.cpv .abtn.on{background:#e4f0e5;color:#2F5D3A;border-color:#b7d3bb}
.cpv .bag:focus-visible,.cpv .abtn:focus-visible,#apCart button:focus-visible,#apCart select:focus-visible{outline:2px solid #9C814D;outline-offset:2px}
#apCart{margin:0 0 0 auto;padding:0;border:0;border-left:1px solid #e7e2d6;width:min(460px,100vw);max-width:100vw;height:100%;max-height:100%;background:#fbfaf6}
#apCart::backdrop{background:rgba(20,20,20,.45)}
#apCart .cp{display:flex;flex-direction:column;height:100%;font-family:Inter,system-ui,sans-serif;color:#141414}
#apCart .pvn{margin:0;padding:8px 20px;background:#f0a63a;color:#241400;font-size:13px;font-weight:600}
#apCart .chd{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;border-bottom:1px solid #e7e2d6}
#apCart .chd h2{font:600 27px/1.2 'Cormorant Garamond',Georgia,serif;margin:0}#apCart .chd h2 span{color:#6b6b6b;font-weight:500}
#apCart .cx{flex:none;width:44px;height:44px;border-radius:50%;border:1px solid #e7e2d6;background:#fff;font-size:24px;line-height:1;cursor:pointer;color:#141414}
#apCart .cbd{flex:1;overflow-y:auto;padding:4px 20px 20px}
#apCart .cl{list-style:none;margin:0;padding:0}
#apCart .cl li{display:flex;gap:14px;padding:16px 0;border-bottom:1px solid #e7e2d6}
#apCart .cim{flex:none;width:78px;height:78px;border:1px solid #e7e2d6;border-radius:8px;background:#fff;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:10px;color:#6b6b6b;text-align:center}
#apCart .cim img{width:100%;height:100%;object-fit:contain}
#apCart .cin{flex:1;min-width:0}
#apCart .cin b{display:block;font-size:15px;font-weight:600}#apCart .cin .cc{font-weight:500;color:#6b6b6b;letter-spacing:.06em}
#apCart .cd{font-size:13px;line-height:1.45;color:#555;margin-top:2px}
#apCart .crow{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;margin-top:10px}
#apCart .crow select{min-height:40px;max-width:100%;border:1px solid #e7e2d6;border-radius:8px;background:#fff;padding:0 8px;font:400 14px Inter,system-ui,sans-serif;color:#141414}
#apCart .crow select.bad{border:2px solid #b3261e}
#apCart .cq{display:inline-flex;align-items:center;border:1px solid #e7e2d6;border-radius:8px;background:#fff}
#apCart .cq button{width:40px;height:40px;border:0;background:none;font-size:19px;cursor:pointer;color:#141414}
#apCart .cq button:disabled{color:#c9c9c9;cursor:default}
#apCart .cq span{min-width:24px;text-align:center;font-size:15px}
#apCart .crm{border:0;background:none;padding:8px 2px;font:400 13px Inter,system-ui,sans-serif;color:#555;text-decoration:underline;cursor:pointer}
#apCart .cerr{color:#b3261e;font-size:13px;font-weight:600}
#apCart .cnl{display:block;font-size:14px;color:#5b5b5b;margin:18px 0 8px}
#apCart textarea{width:100%;min-height:84px;border:1px solid #e7e2d6;border-radius:10px;padding:10px 12px;font:400 15px Inter,system-ui,sans-serif;color:#141414;resize:vertical;background:#fff;box-sizing:border-box}
#apCart .cft{border-top:1px solid #e7e2d6;padding:14px 20px calc(16px + env(safe-area-inset-bottom));background:#fbfaf6;display:grid;gap:10px}
#apCart .cfn{margin:0;font-size:13px;line-height:1.5;color:#6b6b6b}
#apCart .oerr{margin:0;color:#b3261e;font-size:14px}#apCart .oerr:empty{display:none}#apCart .oerr.ok{color:#1f6b35}
#apCart .osend{width:100%;min-height:48px;padding:0 20px;border:1px solid #2F5D3A;border-radius:8px;background:#2F5D3A;color:#fff;font:600 15px Inter,system-ui,sans-serif;cursor:pointer}
#apCart .osend:disabled{opacity:.4;cursor:not-allowed}
#apCart .cmore{min-height:46px;border:1px solid #e7e2d6;border-radius:8px;background:#fff;font:500 15px Inter,system-ui,sans-serif;cursor:pointer;color:#141414}
#apCart .cempty{color:#6b6b6b;font-size:15px;line-height:1.6;padding:34px 6px;text-align:center}
.mc .abtn{display:block;width:100%;margin-top:12px;min-height:42px;border:1px solid #2F5D3A;border-radius:8px;background:#2F5D3A;color:#fff;font:600 14px Inter,system-ui,sans-serif;letter-spacing:.02em;cursor:pointer}
.mc .abtn:hover{background:#264D30;border-color:#264D30}
.mc .abtn.on{background:#e4f0e5;color:#2F5D3A;border-color:#b7d3bb}
.mc .abtn:focus-visible,.ib .bag:focus-visible{outline:2px solid #9C814D;outline-offset:2px}
.phead .pacts .invbar .ib:has(.bag){display:flex;gap:10px;align-items:center}
.ib .bag{position:relative;flex:none;width:48px;height:48px;border:1px solid var(--line);border-radius:50%;background:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#141414;padding:0}
.ib .bag:hover{border-color:#141414}
#hcart svg{width:21px!important;height:21px!important}#hcart.on{background:var(--goldbg,#EEF4EC);border-color:#2F5D3A}
.ib .bag .bdg{position:absolute;top:-5px;right:-5px;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:#2F5D3A;color:#fff;font:600 12px/22px Inter,system-ui,sans-serif;text-align:center}
@media(max-width:900px){.phead .pacts .invbar .ib:has(.bag) .btn{flex:1 1 auto}}
/* Card (Albert, Dec 9): the same "Catalogue card" design as the customer catalogue: photo slider, code · name, price, View and Add to cart icons */
.cpv .gr{grid-template-columns:repeat(auto-fill,260px);justify-content:center;gap:24px}
.cpv .cd{width:260px;border:1px solid #E3E6DA;border-radius:18px;background:#fff}
.cpv .cd .ph{position:relative;height:220px;aspect-ratio:auto;cursor:pointer;user-select:none;touch-action:pan-y;border-bottom:1px solid #E3E6DA}
.cpv .cd .ph img{max-width:88%;max-height:86%;width:auto;height:auto;object-fit:contain;-webkit-user-drag:none}
.cpv .ar,#apVw .ar{position:absolute;top:50%;transform:translateY(-50%);width:34px;height:34px;border-radius:50%;border:1px solid #E3E6DA;background:#fff;display:grid;place-items:center;cursor:pointer;color:#141414;padding:0}
.cpv .ar:hover,#apVw .ar:hover{border-color:#141414}.cpv .ar.l,#apVw .ar.l{left:10px}.cpv .ar.r,#apVw .ar.r{right:10px}
.cpv .dts,#apVw .dts{position:absolute;bottom:10px;left:0;right:0;display:flex;justify-content:center;gap:6px;pointer-events:none}
.cpv .dts i,#apVw .dts i{width:7px;height:7px;border-radius:50%;background:#d6d4cc}.cpv .dts i.on,#apVw .dts i.on{background:#141414}
.cpv .cd .tx{padding:16px;border-top:0;text-align:center}
.cpv .tl{display:flex;justify-content:center}
.cpv .tl h3{position:relative;font:600 28px/1.15 'Cormorant Garamond',Georgia,serif;margin:0;color:#141414;text-align:center}
.cpv .tl .cc{position:absolute;right:100%;bottom:.28em;margin-right:8px;font:400 15px/1 Inter,system-ui,sans-serif;color:#ABA89F;white-space:nowrap}
.cpv .tl.wide h3{display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:0 6px}.cpv .tl.wide .cc{position:static;margin:0}
.cpv .pz,#apVw .pz{font:italic 400 17px/1.4 'Cormorant Garamond',Georgia,serif;color:#8A877E;text-align:center;margin-top:6px}
.cpv .icr{display:flex;justify-content:space-between;align-items:center;margin-top:14px}
.cpv .cib{width:40px;height:40px;border-radius:10px;border:1px solid #E3E6DA;background:none;display:grid;place-items:center;cursor:pointer;color:#141414;padding:0}
.cpv .cib:hover{background:#f6f7f2}
.cpv .cib.ad{color:#2F5D3A;border-color:#2F5D3A}.cpv .cib.ad:hover{background:#eef5ef}.cpv .cib.ad.on{background:#e4f0e5}
.cpv .cib:focus-visible,.cpv .ar:focus-visible,#apVw button:focus-visible,.cpv .cd .ph:focus-visible{outline:2px solid #9C814D;outline-offset:2px}
#apFlash{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;background:#141414;color:#fff;font:500 15px Inter,system-ui,sans-serif;padding:12px 20px;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.25);opacity:0;pointer-events:none;transition:opacity .2s}
#apFlash.on{opacity:1}
/* View window (Albert, Dec 9, "View window - now vs new", same as the customer catalogue): one big photo with arrows and dots, details list, Add to cart */
#apVw{border:0;padding:0;border-radius:20px;width:min(1000px,94vw);max-width:94vw;max-height:92vh;background:#fff;color:#141414;box-shadow:0 24px 60px rgba(0,0,0,.25)}
#apVw::backdrop{background:rgba(20,20,20,.6)}
#apVw .vb{display:grid;grid-template-columns:540px minmax(0,1fr);gap:36px;padding:28px 32px 28px 28px;align-items:start}
#apVw .vx{position:absolute;top:14px;right:14px;width:42px;height:42px;border-radius:50%;border:1px solid #E3E6DA;background:#fff;font-size:24px;line-height:1;cursor:pointer;z-index:2;color:#141414}
#apVw .vx:hover{border-color:#141414}
#apVw .vp{position:relative;width:100%;height:440px;aspect-ratio:auto;cursor:default;display:flex;align-items:center;justify-content:center;border:1px solid #E3E6DA;border-radius:14px;background:#fff;user-select:none;touch-action:pan-y;overflow:hidden}
#apVw .vp img{max-width:90%;max-height:86%;object-fit:contain;-webkit-user-drag:none}
/* Product video (Albert, Dec 10): a 360° video plays as one more slide after the photos */
.cpv .cd .ph video,#apVw .vp video{max-width:88%;max-height:86%;width:auto;height:auto;object-fit:contain;display:block;pointer-events:none}
.cpv .v3{position:absolute;top:10px;left:10px;z-index:3;display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 10px 0 8px;border:0;border-radius:13px;background:rgba(20,20,20,.75);color:#fff;font:600 11px/1 Inter,system-ui,sans-serif;letter-spacing:.06em;cursor:pointer}
.cpv .v3 svg{display:block}.cpv .v3:focus-visible{outline:2px solid #9C814D;outline-offset:2px}
#apVw .vp .no{font:500 12px Inter,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#6b6b6b}
#apVw .vi{padding-top:34px;min-width:0}
#apVw .vt1{margin:0;display:flex;flex-wrap:wrap;align-items:baseline;gap:0 10px;line-height:1.1}
#apVw .vt1 .vc{font:400 16px Inter,system-ui,sans-serif;color:#ABA89F;white-space:nowrap}
#apVw .vt1 b{font:600 40px/1.1 'Cormorant Garamond',Georgia,serif;color:#141414}
#apVw .pz{text-align:left;font:italic 400 21px/1.4 'Cormorant Garamond',Georgia,serif;color:#8A877E;margin:6px 0 18px}
#apVw .vl{margin:0;padding:0;border-top:1px solid #E3E6DA;font:400 14px/1.45 Inter,system-ui,sans-serif}
#apVw .vl div{display:flex;justify-content:space-between;align-items:baseline;gap:16px;padding:12px 0;border-bottom:1px solid #E3E6DA}
#apVw .vl dt{color:#8A877E;flex:none;display:flex;align-items:center;gap:8px}
#apVw .vl dd{margin:0;color:#141414;text-align:right;min-width:0;overflow-wrap:anywhere}
#apVw .tm{font:600 10px/1 Inter,system-ui,sans-serif;letter-spacing:.12em;color:#9C814D;border:1px solid #d9c9a4;background:#fbf6ea;border-radius:999px;padding:4px 7px}
#apVw .av{display:inline-flex;align-items:center;gap:7px}
#apVw .av.in{color:#2F5D3A}#apVw .av.in i{width:8px;height:8px;border-radius:50%;background:#2F7D45}
#apVw .vadd{margin-top:24px;width:100%;min-height:50px;border:1px solid #2F5D3A;border-radius:10px;background:#2F5D3A;color:#fff;font:600 16px Inter,system-ui,sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px}
#apVw .vadd:hover{background:#264D30}
#apVw .vnote{margin:12px 0 0;text-align:center;font:400 12.5px/1.4 Inter,system-ui,sans-serif;color:#8A877E}
@media(max-width:960px){#apVw .vb{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)}}
@media(max-width:720px){#apVw{width:100vw;max-width:100vw;max-height:100%;height:100%;border-radius:0;margin:0}#apVw .vb{grid-template-columns:minmax(0,1fr);gap:18px;padding:64px 16px 28px}#apVw .vp{height:320px}#apVw .vi{padding-top:0}#apVw .vt1 b{font-size:34px}}
@media(max-width:600px){.cpv .bd{padding-left:12px;padding-right:12px}.cpv .gr{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.cpv .cd{width:auto;border-radius:14px}.cpv .cd .ph{height:160px}.cpv .ar{width:28px;height:28px}.cpv .ar.l{left:6px}.cpv .ar.r{right:6px}.cpv .cd .tx{padding:12px 10px}.cpv .tl h3{font-size:22px}.cpv .tl .cc{font-size:12px;margin-right:5px}.cpv .pz{font-size:15px}.cpv .icr{margin-top:10px}}

@media(max-width:600px){.cpv header{padding-top:64px}.cpv .bag{top:12px;right:12px;width:46px;height:46px}#apCart{width:100vw;border:0}#apCart .chd{padding:12px 16px}#apCart .cbd{padding:4px 16px 16px}#apCart .cft{padding-left:16px;padding-right:16px}}
</style>`);
let ITEMS = null, at = 0, URLS = {};
const loadItems = async () => {
  if (ITEMS && Date.now() - at < 60000) return ITEMS;
  const all = [];
  for (let i = 0; i < 20; i++) {
    const {data, error} = await db.from('items').select('id,sku,category,karat,color,weight_g,stones,dia_ct,dia_pcs,dia_quality,qty,size,price,photo_path,photos,video,catalogue,audience,in_catalogue').is('deleted_at', null).order('sku').range(i * 1000, i * 1000 + 999);
    if (error || !data) break;
    all.push(...data);
    if (data.length < 1000) break;
  }
  ITEMS = all; at = Date.now();
  return all;
};
const sign = async paths => {
  const need = [...new Set(paths.filter(p => p && !URLS[p]))];
  for (let k = 0; k < need.length; k += 300) {
    const {data} = await db.storage.from('item-photos').createSignedUrls(need.slice(k, k + 300), 60 * 60 * 6);
    (data || []).forEach(d => { if (d.signedUrl) URLS[d.path] = d.signedUrl; });
  }
};
/* currency rates: read them from the header the app already fills */
const rate = id => { const t = (document.getElementById(id) || {}).textContent || ''; const n = parseFloat(t.replace(/[^\d.]/g, '')); return n > 0 ? n : null; };
/* Dec 24 (Albert): product prices are kept in US dollars; ₪ and £ are worked out from today's rates */
const money = (p, cur) => {
  const R = {usd: rate('rUsd'), gbp: rate('rGbp')};
  if (cur === 'ILS' && R.usd) return '₪' + Math.round(p * R.usd).toLocaleString('en-US');
  if (cur === 'GBP' && R.usd && R.gbp) return '£' + Math.round(p * R.usd / R.gbp).toLocaleString('en-US');
  return '$' + Math.round(p).toLocaleString('en-US');
};
/* Dec 9: the same card as the customer catalogue (c.html) */
const PH = {};
const EYE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const BAGP = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8z"/><path d="M9 10V7a3 3 0 0 1 6 0v3M12 12.5v5M9.5 15h5"/></svg>';
const ARW = d => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
/* never show brand names, and hide placeholder text such as "xxxxxxxxx1xxxxxxxxx2" */
const BRANDS = /\b(van\s*cleef(\s*(&|and)\s*arpels)?|vca|cartier|bvlgari|bulgari|messika|chopard|tiffany(\s*&\s*co\.?)?|graff|boucheron|piaget|harry\s*winston|chanel|dior|herm[eè]s|pomellato|de\s*beers|david\s*yurman|buccellati|damiani|mikimoto|chaumet)\b/ig;
const clean = v => { const t = String(v || '').replace(BRANDS, '').replace(/\s{2,}/g, ' ').replace(/^[\s·,\-]+|[\s·,\-]+$/g, ''); return /^[\sx0-9.\-_]*$/i.test(t) ? '' : t; };
const dots = n => n > 1 ? `<button type="button" class="ar l" data-csl="-1" aria-label="Previous photo">${ARW('M15 6l-6 6 6 6')}</button><button type="button" class="ar r" data-csl="1" aria-label="Next photo">${ARW('M9 6l6 6-6 6')}</button><div class="dts" aria-hidden="true">${Array.from({length: n}, (_, k) => `<i${k ? '' : ' class="on"'}></i>`).join('')}</div>` : '';
let CUR = 'ILS';
const priceOf = i => Number(i.price) > 0 ? money(Number(i.price), CUR) : 'Price on request';
const isV = u => /\.(mp4|mov|webm|m4v)(\?|#|$)/i.test(String(u || ''));
const isUrl = v => /^(\/|https?:)/.test(String(v || ''));
const vidUrl = i => !i.video ? '' : isUrl(i.video) ? i.video : URLS[i.video] || '';
const PLAY = '<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M7 5l12 7-12 7z" fill="currentColor"/></svg>';
const card = (i, cur) => {
  CUR = cur;
  const list = [i.photo_path, ...(i.photos || [])].filter((p, k, a) => p && a.indexOf(p) === k).map(p => URLS[p]).filter(Boolean);
  const vu = vidUrl(i); if (vu) list.push(vu);
  PH[i.sku] = list;
  return `<article class="cd"><div class="ph" data-sku="${h(i.sku)}" data-n="0" role="button" tabindex="0" aria-label="View ${h(title(i))} ${h(i.sku)}">${list[0] && !isV(list[0]) ? `<img src="${h(list[0])}" alt="${h(title(i))}" loading="lazy" draggable="false">` : list[0] ? '' : '<span class="no">Photo on request</span>'}${i.in_catalogue ? '' : '<span class="hid" title="Not in the customer catalogue">Hidden</span>'}${dots(list.length)}${vu ? `<button type="button" class="v3" data-v3="${h(i.sku)}" aria-label="Play the 360° video of ${h(i.sku)}" title="360° video">${PLAY}360°</button>` : ''}</div>
<div class="tx"><div class="tl"><h3><span class="cc">${h(i.sku)} ·</span>${h(title(i))}</h3></div><div class="pz">${priceOf(i)}</div>
<div class="icr"><button type="button" class="cib vw" data-v="${h(i.sku)}" title="View" aria-label="View ${h(i.sku)}">${EYE}</button><button type="button" class="cib ad" data-a="${h(i.sku)}" title="Add to cart" aria-label="Add ${h(i.sku)} to cart">${BAGP}</button></div></div></article>`;
};
const setPh = (box, n) => {
  const list = PH[box.dataset.sku] || []; if (!list.length) return;
  n = (n + list.length) % list.length; box.dataset.n = n;
  const u = list[n], tag = isV(u) ? 'VIDEO' : 'IMG';
  let m = box.querySelector(':scope > img, :scope > video');
  if (!m || m.tagName !== tag) {
    const no = box.querySelector('.no'); if (no) no.remove(); if (m) m.remove();
    m = document.createElement(tag);
    if (tag === 'IMG') { m.alt = ''; m.draggable = false; } else { m.muted = true; m.loop = true; m.autoplay = true; m.playsInline = true; m.setAttribute('playsinline', ''); m.setAttribute('muted', ''); m.preload = 'auto'; }
    box.prepend(m);
  }
  if (m.getAttribute('src') !== u) m.src = u;
  if (tag === 'VIDEO') { const pl = m.play(); if (pl && pl.catch) pl.catch(() => {}); }
  box.querySelectorAll('.dts i').forEach((x, k) => x.classList.toggle('on', k === n));
  if (box.closest('#apVw')) document.querySelectorAll('#apVw .vt button').forEach((x, k) => x.classList.toggle('on', k === n));
};
const fitCodes = () => document.querySelectorAll('.cpv .cd .tl').forEach(t => { t.classList.remove('wide'); const c = t.querySelector('.cc'), r = t.closest('.cd').getBoundingClientRect(); if (r.width && c.getBoundingClientRect().left < r.left + 12) t.classList.add('wide'); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fitCodes());
let fitT = null; window.addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(fitCodes, 150); });
let token = 0;
const F = {q: '', k: '', c: '', a: '', z: '', v: 'all'};
/* Dec 16 (Albert): "all team can see all catalogue" — the team sees every piece here; "Customers" shows only the pieces marked "Show in catalogue" */
try { if (localStorage.getItem('al_cpv_v') === 'cust') F.v = 'cust'; } catch (e) {}
const opts = (vals, all) => `<option value="">${all}</option>` + vals.map(v => `<option${v ? '' : ' value=""'}>${h(v)}</option>`).join('');
const uniq = (arr, num) => [...new Set(arr.filter(Boolean))].sort((x, y) => num ? String(x).localeCompare(String(y), undefined, {numeric: true}) : String(x).localeCompare(String(y)));
/* Dec 14 (Albert): "Catalogue filter same as inventory" — Catalogue, Description, Size, Customer type, Status, Search,
   each a tick-box list (msel.js keeps the ticks in window.MSEL), and the same size charts as Inventory */
let PST = null;   // item id -> Set of piece statuses (from Stock)
const mv = id => ((window.MSEL || {})[id] || []).slice();
const SC = () => window.SIZE_CHARTS || {};
const zRow = i => { const c = SC(); return i.category === 'Rings' && c.ringRow ? c.ringRow(i.size) : i.category === 'Bracelets' && c.braceletRow ? c.braceletRow(i.size) : i.category === 'Pendants' && c.pendantRow ? c.pendantRow(i.size) : null; };
const match = i => {
  const k = mv('pk'), c = mv('pc'), a = mv('pa'), z = mv('pz'), st = mv('pst'), co = mv('pco');
  const zOk = !z.length || z.includes(i.size) || (() => { const r = zRow(i); return !!r && z.includes(r.label); })();
  if (F.v === 'cust' && !i.in_catalogue) return false;
  return (!k.length || k.includes(i.catalogue || 'Lebar')) && (!c.length || c.includes(i.category)) && (!a.length || a.includes(i.audience || 'Hidden')) && zOk
    && (!co.length || co.includes(i.color || 'No colour'))
    && (!st.length || (PST && PST.get(i.id) && st.some(x => PST.get(i.id).has(x))))
    && (!F.q || [i.sku, title(i), i.stones, i.karat, i.color, i.category].join(' ').toLowerCase().includes(F.q));
};
const sizeList = items => {
  const c = mv('pc'), ch = SC(), rings = c.includes('Rings'), brace = c.includes('Bracelets'), pend = c.includes('Pendants');
  const chart = cat => (rings && cat === 'Rings') || (brace && cat === 'Bracelets') || (pend && cat === 'Pendants');
  const plain = [...new Set(items.filter(i => (!c.length || c.includes(i.category)) && !chart(i.category)).map(i => i.size && String(i.size)).filter(Boolean))].sort((x, y) => x.localeCompare(y, undefined, {numeric: true}));
  return [...(rings && ch.RING_SIZES ? ch.RING_SIZES.map(r => r.label) : []), ...(brace && ch.BRACELET_SIZES ? ch.BRACELET_SIZES.map(r => r.label) : []), ...(pend && ch.PENDANT_SIZES ? ch.PENDANT_SIZES.map(r => r.label) : []), ...plain];
};
const fillSizes = items => {
  const fz = document.getElementById('pz'); if (!fz) return;
  const zs = sizeList(items), have = [...fz.options].slice(1).map(o => o.value);
  if (have.join('\u0001') !== zs.join('\u0001')) { while (fz.options.length > 1) fz.remove(1); zs.forEach(v => fz.add(new Option(v, v))); }
  if (window.MSEL && window.MSEL.pz) window.MSEL.pz = window.MSEL.pz.filter(v => zs.includes(v));
};
const drawGrid = (g, items, cur) => {
  const r = items.filter(match), box = g.querySelector('.res'); if (!box) return;
  CUR_ITEMS = items;
  const nOn = items.filter(i => i.in_catalogue).length, base = F.v === 'cust' ? nOn : items.length;
  const head = F.v === 'cust' ? `${nOn} pieces are marked “Show in catalogue”. This is how they look to a customer.` : `All ${items.length.toLocaleString('en-US')} pieces · ${nOn} shown to customers. Pieces marked “Hidden” are not in the customer catalogue.`;
  box.innerHTML = `<p class="ct">${r.length === base ? head : `Showing ${r.length.toLocaleString('en-US')} of ${base.toLocaleString('en-US')} pieces.`}</p>${r.length ? `<div class="gr">${r.map(i => card(i, cur)).join('')}</div>` : '<p class="ms">No pieces match.</p>'}`;
  sync(); fitCodes();
};
const render = async g => {
  const my = ++token;
  const cur = (document.getElementById('cur') || {}).value || 'ILS';
  const shell = body => `<div class="cpv" data-cpv="1"><header><p class="lg">Albert Lebar</p><p class="tg"><span>Fine Jewellery</span><span>Diamond Exchange · Ramat Gan</span></p><hr class="rl"><p class="fr">Exclusively Selected for You</p><button type="button" class="bag" data-bag aria-label="Your selection, 0 pieces" title="Your selection (preview)"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/></svg><span class="bdg" hidden>0</span></button></header><div class="bd">${body}</div></div>`;
  if (!g.querySelector('[data-cpv]')) g.innerHTML = shell('<p class="ms">Loading the catalogue…</p>');
  const items = await loadItems();
  if (my !== token || !g.isConnected) return;
  await sign([].concat(...items.map(i => [i.photo_path, ...(i.photos || []), i.video && !isUrl(i.video) ? i.video : null])));
  if (my !== token || !g.isConnected) return;
  if (!items.length) { g.innerHTML = shell('<p class="ms">No pieces are marked “Show in catalogue” yet.</p>'); return; }
  g.innerHTML = shell('<div class="res"></div>');
  /* Dec 11 (Albert): the filters sit at the top of the page, in the green header, in the same order as Inventory:
     Category, Description, Size, Customer type, Search, then the currency */
  const pa = document.querySelector('#view>.phead .pacts');
  const bar = document.createElement('div'); bar.className = 'invbar cpvbar';
  const IST = ['Available', 'Reserved', 'On approval', 'Sold', 'In workshop'];   // same as Inventory / Stock
  bar.innerHTML = `<label class="fl cpvshow"><span>Show</span><select id="pv"><option value="all"${F.v === 'all' ? ' selected' : ''}>All</option><option value="cust"${F.v === 'cust' ? ' selected' : ''}>Customers</option></select></label>
   <label class="fl"><span>Catalogue</span><select id="pk">${opts(uniq(items.map(i => i.catalogue || 'Lebar')), 'Select')}</select></label>
   <label class="fl"><span>Description</span><select id="pc">${opts(uniq(items.map(i => i.category)), 'Select')}</select></label>
   <label class="fl"><span>Size</span><select id="pz">${opts(sizeList(items), 'Select')}</select></label>
   <label class="fl"><span>Colour</span><select id="pco">${opts([...['Yellow', 'White', 'Rose', 'Two-tone'].filter(v => items.some(i => i.color === v)), ...uniq(items.map(i => i.color)).filter(v => !['Yellow', 'White', 'Rose', 'Two-tone'].includes(v)), ...(items.some(i => !i.color) ? ['No colour'] : [])], 'Select')}</select></label>
   <label class="fl"><span>Customer type</span><select id="pa">${opts(uniq(items.map(i => i.audience || 'Hidden')), 'Select')}</select></label>
   <label class="fl"><span>Status</span><select id="pst">${opts(IST, 'Select')}</select></label>
   <label class="fl sq"><span>Search</span><input type="search" data-f="q" autocomplete="off" value="${h(F.q)}" aria-label="Search by code or description"></label>
   <label class="fl cpvcur"><span>Prices</span></label>`;
  const curSel = document.getElementById('cur');
  if (curSel) { const old = curSel.closest('.bar'); bar.querySelector('.cpvcur').appendChild(curSel); if (old && !old.children.length) old.remove(); } else bar.querySelector('.cpvcur').remove();
  if (pa) { pa.querySelectorAll('.cpvbar').forEach(x => x.remove()); pa.appendChild(bar); } else g.prepend(bar);
  const pv = bar.querySelector('#pv'); pv.addEventListener('change', () => { F.v = pv.value; try { localStorage.setItem('al_cpv_v', F.v); } catch (e) {} drawGrid(g, items, cur); });
  bar.querySelectorAll('[data-f]').forEach(el => el.addEventListener('input', () => { F.q = el.value.trim().toLowerCase(); drawGrid(g, items, cur); }));
  ['pk', 'pc', 'pz', 'pco', 'pa', 'pst'].forEach(id => { const el = document.getElementById(id); el && el.addEventListener('change', () => { if (id === 'pc') fillSizes(items); drawGrid(g, items, cur); }); });
  if (!PST) db.from('item_pieces').select('item_id,status').is('deleted_at', null).then(({data}) => { if (!data) return; PST = new Map(); data.forEach(p => { const v = p.status || 'Available'; if (!PST.has(p.item_id)) PST.set(p.item_id, new Set()); PST.get(p.item_id).add(v); }); if (g.isConnected) drawGrid(g, items, cur); });
  drawGrid(g, items, cur);
};
/* ---------- cart preview ---------- */
let CUR_ITEMS = [], CART = [], NOTE = '', BAD = new Set();
try { const v = JSON.parse(localStorage.getItem('al_admin_cart') || '{}'); CART = Array.isArray(v.items) ? v.items : []; NOTE = typeof v.note === 'string' ? v.note : ''; } catch (e) {}
const save = () => { csLater(); let cust = null; try { cust = (JSON.parse(localStorage.getItem('al_admin_cart') || '{}') || {}).cust || null; } catch (e) {} try { CART.length || NOTE || cust ? localStorage.setItem('al_admin_cart', JSON.stringify({items: CART, note: NOTE, cust})) : localStorage.removeItem('al_admin_cart'); } catch (e) {} };   // Dec 14: keeps the Cart page's customer
/* Dec 19 (Albert): ONE shared Cart for the whole team, kept in the database (table cart_lines, one row per line).
   This browser keeps a copy (al_admin_cart) so the page opens fast; every change is sent to the database a moment later,
   and the Cart is read again when you open it, every 20 s while it is open, and when the window gets focus.
   Catalogue requests, "+ New order" and orders from Contacts all arrive here first. Each line has its own customer (c.cust). */
const CS = {snap: new Map(), t: null, busy: false, off: false, last: 0};
const sbx = () => (window.ALX && window.ALX.sb) || null;
const lineOf = c => { const o = Object.assign({}, c); delete o._id; return o; };
const csPush = async () => {
  CS.t = null; const sb = sbx(); if (!sb || CS.off || CS.busy) { if (!CS.off) CS.t = setTimeout(csPush, 800); return; }
  CS.busy = true;
  try {
    const keep = new Set();
    for (const c of CART) {
      if (!c.cust && typeof CUST !== 'undefined' && CUST && !c._id) c.cust = CUST;
      const js = JSON.stringify(lineOf(c));
      if (!c._id) { const {data, error} = await sb.from('cart_lines').insert({line: lineOf(c)}).select('id').single(); if (error) throw error; c._id = data.id; CS.snap.set(c._id, js); }
      else if (CS.snap.get(c._id) !== js) { const {error} = await sb.from('cart_lines').update({line: lineOf(c), updated_at: new Date().toISOString()}).eq('id', c._id); if (error) throw error; CS.snap.set(c._id, js); }
      keep.add(c._id);
    }
    const gone = [...CS.snap.keys()].filter(id => !keep.has(id));
    if (gone.length) { const {error} = await sb.from('cart_lines').delete().in('id', gone); if (error) throw error; gone.forEach(id => CS.snap.delete(id)); }
    try { localStorage.setItem('al_admin_cart', JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('al_admin_cart') || '{}'), {items: CART}))); } catch (e) {}
  } catch (e) { if (/cart_lines|relation|schema cache/i.test(String(e && e.message))) CS.off = true; else console.warn('cart sync', e); }
  CS.busy = false;
};
const csLater = () => { if (CS.off) return; clearTimeout(CS.t); CS.t = setTimeout(csPush, 400); };
const csPull = async (force) => {
  const sb = sbx(); if (!sb || CS.off || CS.busy || CS.t) return;
  if (!force && Date.now() - CS.last < 3000) return; CS.last = Date.now();
  CS.busy = true; let changed = false;
  try {
    const {data, error} = await sb.from('cart_lines').select('id,line').order('id'); if (error) throw error;
    const local = CART.filter(c => !c._id);   /* lines added here that the database does not have yet (also the old private Cart) */
    const fresh = (data || []).map(r => Object.assign({}, r.line || {}, {_id: r.id}));
    const was = JSON.stringify(CART.filter(c => c._id));
    CS.snap = new Map((data || []).map(r => [r.id, JSON.stringify(r.line || {})]));
    if (JSON.stringify(fresh) !== was || local.length) { CART = fresh.concat(local); changed = true; }
  } catch (e) { if (/cart_lines|relation|schema cache/i.test(String(e && e.message))) CS.off = true; else console.warn('cart read', e); }
  CS.busy = false;
  if (CART.some(c => !c._id)) csLater();
  if (changed) { try { sync(); } catch (e) {} if (typeof OPT === 'undefined' || OPT < 0) { if (document.getElementById('cartRoot') && typeof cartPage === 'function') cartPage(); } }
};
setTimeout(() => csPull(true), 1500);
window.addEventListener('focus', () => csPull());
window.addEventListener('hashchange', () => { if (location.hash === '#cart') csPull(true); });
setInterval(() => { if (location.hash === '#cart' && !document.hidden) csPull(); }, 20000);
window.ALCART = {pull: () => csPull(true), supplierOf: (oid) => { const c = CART.find(x => +x.order === +oid); return c ? supOf(c) : ''; },
  /* Dec 24 (Albert): a card on the Orders board opens that order's "Order details" in the Cart */
  openOrder: (oid, src) => { let ix = CART.findIndex(c => +c.order === +oid);
    if (ix < 0 && src && (src.lines || []).length) {   /* Dec 24 (Albert): an order that is not in the Cart is brought into it, linked to its order number */
      const now = new Date().toISOString();
      src.lines.forEach(l => { const it = l.item || null, sku = it ? it.sku : String(l.description || '').split(/\s*·\s*/)[0] || ('C' + Date.now().toString(36).toUpperCase());
        const pts = String(l.description || '').split(/\s*·\s*/);
        CART.push({sku, qty: Math.max(1, Math.min(20, +l.qty || 1)), size: l.size || '', cust: src.customer_id || null, order: +oid, src: 'orders', added: src.created_at || now,
          metal: it ? '' : '', ...(pts[1] ? {metal: pts[1]} : {}), ...(pts[2] ? {colour: pts[2]} : {}), it: it ? snap(it) : {sku, category: 'Custom', name: l.description || 'Custom piece'}}); });
      try { localStorage.setItem('al_admin_cart', JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('al_admin_cart') || '{}'), {items: CART}))); } catch (e) {} csLater();
      ix = CART.findIndex(c => +c.order === +oid); }
    if (ix < 0) return false;
    OPT = ix; loadSups(); const go = () => { const g = document.getElementById('cartRoot'); if (!g) return setTimeout(go, 80); cartPage(); totCalc(document.querySelector('#cartRoot .kopt'));
      const k = document.querySelector('#cartRoot .kopt'); if (k) k.scrollIntoView({block: 'center'}); };
    if (location.hash !== '#cart') location.hash = '#cart'; setTimeout(go, 60); return true; },
  /* Dec 19: "+ New order" (Orders) and Contacts send their pieces here instead of making an order straight away */
  add: (ls, cust, src) => { const now = new Date().toISOString(); (ls || []).forEach((l, n) => { const it = l.item || null, sku = it ? it.sku : 'C' + Date.now().toString(36).toUpperCase() + n;
    CART.push({sku, qty: Math.max(1, Math.min(20, +l.qty || 1)), size: l.size || '', note: l.description && !it ? '' : (l.note || ''), cust: cust || null, src: src || 'orders', added: now, it: it ? snap(it) : {sku, category: 'Custom', name: l.description || 'Custom piece'}, ...(it ? {} : {fix: l.price || undefined})}); });
    try { localStorage.setItem('al_admin_cart', JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('al_admin_cart') || '{}'), {items: CART}))); } catch (e) {} csLater(); try { sync(); } catch (e) {} }};
const itemOf = sku => (ITEMS || []).find(x => x.sku === sku) || (CART.find(c => c.sku === sku) || {}).it;
const snap = i => ({sku: i.sku, category: i.category, karat: i.karat, color: i.color, stones: i.stones, size: i.size, photo_path: i.photo_path});
const sizeOpts = i => {
  if (!i) return null;
  let l = i.category === 'Rings' ? Array.from({length: 23}, (_, n) => 'EU ' + (44 + n)) : (i.category === 'Bracelets' || i.category === 'Bangles') ? ['15 cm', '16 cm', '17 cm', '18 cm', '19 cm', '20 cm', '21 cm'] : null;
  if (!l) return null;
  if (i.size && !l.includes(String(i.size))) l = [String(i.size), ...l];
  return [...l, 'Not sure, please help'];
};
const pieces = () => CART.reduce((a, c) => a + (c.order ? 0 : c.qty), 0);
const pcs = n => n + (n === 1 ? ' piece' : ' pieces');
function sync() {
  { const al = (window.ALX && window.ALX.allItems && window.ALX.allItems()) || []; if ((ITEMS || []).length || al.length) CART = CART.filter(c => itemOf(c.sku) || al.some(x => x.sku === c.sku) || (c.it && c.it.category === 'Custom')); }   /* Dec 19: shared Cart lines are kept while the items list is still loading */
  const n = pieces();
  document.querySelectorAll('.cpv [data-bag], .ib [data-bag]').forEach(b => { b.setAttribute('aria-label', 'Your selection, ' + pcs(n)); const d = b.querySelector('.bdg'); d.textContent = n; d.hidden = !n; });
  const hc = document.getElementById('hcart'); if (hc) { hc.setAttribute('aria-label', 'Cart, ' + pcs(n)); const d = hc.querySelector('.badge'); d.textContent = n; d.hidden = !n; hc.classList.toggle('on', location.hash === '#cart'); }
  document.querySelectorAll('.cpv [data-a], .mc [data-ia]').forEach(b => { const on = CART.some(c => c.sku === (b.dataset.a || b.dataset.ia)); b.classList.toggle('on', on); if (b.classList.contains('ib2') || b.classList.contains('cib')) { b.title = on ? 'In cart' : 'Add to cart'; b.setAttribute('aria-pressed', on); } else b.textContent = on ? '✓ Added' : '+ Add to cart'; });
}
let dlg = null;
function drawCart() {
  const n = pieces(), sc = dlg.querySelector('.cbd'), top = sc ? sc.scrollTop : 0;
  dlg.innerHTML = `<div class="cp"><p class="pvn">Preview: this is what the customer sees. Nothing is sent from here.</p><div class="chd"><h2>Your selection <span>· ${pcs(n)}</span></h2><button type="button" class="cx" data-cx aria-label="Close">&times;</button></div>
  <div class="cbd">${CART.length ? `<ul class="cl">${CART.map((c, ix) => { const i = itemOf(c.sku), so = sizeOpts(i), bad = BAD.has(ix); return `<li data-ix="${ix}">
    <div class="cim">${URLS[i.photo_path] ? `<img src="${h(URLS[i.photo_path])}" alt="">` : 'Photo on request'}</div>
    <div class="cin"><b>${h(title(i))} · <span class="cc">${h(i.sku)}</span></b><div class="cd">${h([metal(i), i.stones].filter(Boolean).join(' · '))}</div>
    <div class="crow">${so ? `<select data-sz aria-label="Size for ${h(i.sku)}"${bad ? ' class="bad" aria-invalid="true"' : ''}><option value="">Size…</option>${so.map(z => `<option${z === c.size ? ' selected' : ''}>${h(z)}</option>`).join('')}</select>${bad ? '<span class="cerr" role="alert">Please choose a size</span>' : ''}` : ''}
    <div class="cq"><button type="button" data-q="-1" aria-label="One less"${c.qty <= 1 ? ' disabled' : ''}>&minus;</button><span>${c.qty}</span><button type="button" data-q="1" aria-label="One more"${c.qty >= 20 ? ' disabled' : ''}>+</button></div>
    <button type="button" class="crm" data-rm>Remove</button></div></div></li>`; }).join('')}</ul>
    <label class="cnl" for="apNote">Note for us (optional)</label><textarea id="apNote" maxlength="1000" placeholder="Engraving, changes, delivery date…">${h(NOTE)}</textarea>`
    : '<p class="cempty">Your selection is empty.<br>Press “+ Add to cart” on a piece to add it here.</p>'}</div>
  <div class="cft"><p class="cfn">Prices are set by the day’s gold price. We will contact you to confirm prices and details before anything is made or charged.</p>
  <p class="oerr" id="apErr" role="alert"></p>
  <button type="button" class="osend" data-send${n ? '' : ' disabled'}>Send order request · ${pcs(n)}</button><button type="button" class="cmore" data-cx>Continue browsing</button></div></div>`;
  const nb = dlg.querySelector('.cbd'); if (nb) nb.scrollTop = top;
}
function openCart() {
  if (!dlg) {
    dlg = document.createElement('dialog'); dlg.id = 'apCart'; dlg.setAttribute('aria-label', 'Your selection (preview)'); document.body.appendChild(dlg);
    dlg.addEventListener('click', e => {
      if (e.target === dlg || e.target.closest('[data-cx]')) return dlg.close();
      const li = e.target.closest('li[data-ix]'), ix = li ? +li.dataset.ix : -1, q = e.target.closest('[data-q]');
      if (q && ix >= 0) { CART[ix].qty = Math.min(20, Math.max(1, CART[ix].qty + +q.dataset.q)); save(); sync(); return drawCart(); }
      if (e.target.closest('[data-rm]') && ix >= 0) { CART.splice(ix, 1); BAD = new Set(); save(); sync(); return drawCart(); }
      if (e.target.closest('[data-send]')) {
        BAD = new Set(CART.map((c, i) => sizeOpts(itemOf(c.sku)) && !c.size ? i : -1).filter(x => x >= 0));
        drawCart(); const er = dlg.querySelector('#apErr');
        if (BAD.size) { er.textContent = 'Please choose a size for ' + (BAD.size === 1 ? 'the piece marked in red.' : 'the pieces marked in red.'); return; }
        er.classList.add('ok'); er.textContent = 'Preview only: nothing was sent. A customer sends this from their own catalogue link, and it then appears in Orders as a New request.';
      }
    });
    dlg.addEventListener('change', e => { const s = e.target.closest('[data-sz]'); if (!s) return; const ix = +s.closest('li').dataset.ix; CART[ix].size = s.value; save(); if (BAD.has(ix) && s.value) { BAD.delete(ix); drawCart(); } });
    dlg.addEventListener('input', e => { if (e.target.id === 'apNote') { NOTE = e.target.value.slice(0, 1000); save(); } });
  }
  BAD = new Set(); drawCart(); if (!dlg.open) dlg.showModal();
}
const flash = m => { let f = document.getElementById('apFlash'); if (!f) { f = document.createElement('div'); f.id = 'apFlash'; f.setAttribute('role', 'status'); f.setAttribute('aria-live', 'polite'); document.body.appendChild(f); } f.textContent = m; f.classList.add('on'); clearTimeout(f._t); f._t = setTimeout(() => f.classList.remove('on'), 2000); };
/* Dec 24 (Albert): + to cart asks first, because the Cart is shared by the whole team */
const askAdd = (i, go) => {
  let d = document.getElementById('apAsk');
  if (!d) { d = document.createElement('dialog'); d.id = 'apAsk'; d.setAttribute('aria-label', 'Add to cart'); document.body.appendChild(d); }
  const inCart = CART.find(x => x.sku === i.sku), ph = (PH[i.sku] || []).find(u => !isV(u));
  d.innerHTML = `<form method="dialog" class="ask"><div class="askb">${ph ? `<img src="${h(ph)}" alt="">` : ''}<div><b>Add to the cart?</b><p><span class="vc">${h(i.sku)}</span> · ${h(title(i))}</p>${inCart ? `<p class="askn">Already in the cart ×${inCart.qty} · this adds one more</p>` : ''}</div></div>
    <div class="aska"><button value="no" class="btn">Cancel</button><button value="yes" class="btn pri" autofocus>Add to cart</button></div></form>`;
  d.onclose = () => { if (d.returnValue === 'yes') go(); };
  d.returnValue = ''; d.showModal();
};
const addToCart = sku => {
  const i = itemOf(sku); if (!i) return;
  if (!addToCart.ok) return askAdd(i, () => { addToCart.ok = true; try { addToCart(sku); } finally { addToCart.ok = false; } });
  const c = CART.find(x => x.sku === sku);
  if (c) c.qty = Math.min(20, c.qty + 1);
  else { const so = sizeOpts(i); CART.push({sku, size: so && i.size && so.includes(String(i.size)) ? String(i.size) : '', qty: 1, it: snap(i), added: new Date().toISOString()}); }
  save(); sync(); flash('Added to cart ✓');
};
let vw = null;
const openView = (sku, start) => {
  const i = itemOf(sku); if (!i) return;
  if (!vw) {
    vw = document.createElement('dialog'); vw.id = 'apVw'; vw.setAttribute('aria-label', 'Piece details'); document.body.appendChild(vw);
    vw.addEventListener('close', () => vw.querySelectorAll('video').forEach(v => v.pause()));
    vw.addEventListener('click', e => {
      if (e.target === vw || e.target.closest('[data-vx]')) return vw.close();
      const sl = e.target.closest('[data-csl]'); if (sl) { const b = sl.closest('.vp'); return setPh(b, +b.dataset.n + +sl.dataset.csl); }
      const t = e.target.closest('[data-vt]'); if (t) return setPh(vw.querySelector('.vp'), +t.dataset.vt);
      const a = e.target.closest('[data-va]'); if (a) addToCart(a.dataset.va);
    });
  }
  /* Dec 9: same View window as the customer catalogue; this is the team's app, so Availability is always shown (never the number) */
  const list = PH[sku] || [];
  const txt = v => { const t = String(v ?? '').trim(); return !t || /^[\sx0-9.\-_]*$/i.test(t) && /x/i.test(t) ? '' : t; };
  const numTxt = (v, unit) => { const n = Number(v); return v === null || v === undefined || v === '' || !isFinite(n) || n <= 0 ? '' : n.toFixed(2) + unit; };
  const mt = [txt(i.karat), txt(i.color)].filter(Boolean).join(', '), gram = (n => n > 0 ? (Number.isInteger(n) ? n : n.toFixed(2)) + ' g' : '')(Number(i.weight_g));   /* Dec 24 (Albert): weight in its own Gram row */
  const pcsN = parseInt(i.dia_pcs, 10);
  const dia = [numTxt(i.dia_ct, 'ct'), pcsN > 0 ? pcsN + 'Pcs' : '', txt(i.dia_quality)].filter(Boolean).join(', ');
  const rows = [['Brand', txt(i.catalogue)], ['Category', txt(i.category)], ['Metal', mt], ['Gram', gram], ['Diamond', dia]].filter(x => x[1] || x[0] === 'Gram')
    .map(([k, v]) => `<div${k === 'Gram' ? ' class="vgr"' + (v ? '' : ' hidden') : ''}><dt>${k}</dt><dd dir="auto">${h(v)}</dd></div>`);
  if ('qty' in i) rows.push(`<div><dt>Availability <span class="tm">TEAM ONLY</span></dt><dd>${Number(i.qty) > 0 ? '<span class="av in"><i></i>In stock</span>' : '<span class="av">On order</span>'}</dd></div>`);
  vw.innerHTML = `<button type="button" class="vx" data-vx aria-label="Close">&times;</button><div class="vb">
   <div class="vp" data-sku="${h(sku)}" data-n="0">${list[0] && isV(list[0]) ? '' : list[0] ? `<img src="${h(list[0])}" alt="${h(title(i))}" draggable="false">` : '<span class="no">Photo on request</span>'}${dots(list.length)}</div>
   <div class="vi"><h3 class="vt1"><span class="vc">${h(sku)} ·</span><b>${h(title(i))}</b></h3><div class="pz">${priceOf(i)}</div>
   ${rows.length ? `<dl class="vl">${rows.join('')}</dl>` : ''}
   <button type="button" class="vadd" data-va="${h(sku)}">${BAGP}<span>Add to cart</span></button>
   <p class="vnote">Each piece is checked by hand before it is sent</p></div></div>`;
  /* Dec 24 (Albert): Gram = the product's weight, which the database keeps at the average of its pieces in stock, rounded up */
  vw.showModal(); vw.scrollTop = 0;
  if (start > 0 || isV(list[0])) setPh(vw.querySelector('.vp'), start > 0 ? start : 0);
};
let moved = false, sw = null;
document.addEventListener('click', e => {
  if (!e.target.closest('.cpv')) return;
  if (e.target.closest('[data-bag]')) { location.hash = '#cart'; return; }   // Dec 14: full Cart page
  const sl = e.target.closest('.cd [data-csl]'); if (sl) { const b = sl.closest('.ph'); return setPh(b, +b.dataset.n + +sl.dataset.csl); }
  const v3 = e.target.closest('[data-v3]'); if (v3) return openView(v3.dataset.v3, (PH[v3.dataset.v3] || []).findIndex(isV));
  const v = e.target.closest('[data-v]'); if (v) return openView(v.dataset.v);
  const a = e.target.closest('[data-a]'); if (a) return addToCart(a.dataset.a);
  const p = e.target.closest('.cd .ph[data-sku]'); if (p && !moved) openView(p.dataset.sku);
});
document.addEventListener('keydown', e => { const p = e.target.closest && e.target.closest('.cpv .cd .ph[data-sku]'); if (p && e.target === p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openView(p.dataset.sku); } });
/* swipe between photos on phones (card and View window) */
document.addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('.cpv .cd .ph[data-sku], #apVw .vp'); sw = b && !e.target.closest('.ar') ? {b, x: e.clientX, y: e.clientY} : null; });
document.addEventListener('pointerup', e => { if (!sw) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y, b = sw.b; sw = null; if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy) && (PH[b.dataset.sku] || []).length > 1) { moved = true; setPh(b, +b.dataset.n + (dx < 0 ? 1 : -1)); setTimeout(() => { moved = false; }, 50); } });
/* Inventory (Albert, Dec 9): the same "+ Add to cart" on each design card, and the bag next to "+ New Product" */
const BAG = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/></svg>';
const hdrCart = () => {
  const bell = document.getElementById('bell');
  if (!bell || document.getElementById('hcart')) return;
  bell.insertAdjacentHTML('beforebegin', `<button type="button" class="btn" id="hcart" data-hbag aria-label="Cart, 0 pieces" title="Cart" style="position:relative">${BAG}<span class="badge" hidden>0</span></button>`);
  document.getElementById('hcart').addEventListener('click', () => { location.hash = '#cart'; });
  sync();
};
const invCards = () => {
  if (location.hash.slice(1) !== 'inventory') return;
  const ib = document.querySelector('.invbar .ib');
  let added = false;
  /* Dec 18 (Albert): "the cart i would like to see here" – the bag moved from next to "+ New Product" to the top bar, next to the bell (see hdrCart below) */
  hdrCart();
  document.querySelectorAll('#inv .mc').forEach(card => {
    if (card.querySelector('[data-ia]')) return;
    const sku = (card.querySelector('.code') || {}).textContent, id = (card.querySelector('[data-edit]') || {}).dataset;
    if (!sku || !id) return;
    card.querySelector('.tx').insertAdjacentHTML('beforeend', `<button type="button" class="abtn" data-ia="${h(sku)}" data-iid="${h(id.edit)}">+ Add to cart</button>`);
    added = true;
  });
  if (!added && !document.querySelector('#inv .mc [data-ia]:not([data-synced])')) return;
  document.querySelectorAll('#inv .mc [data-ia]').forEach(b => b.dataset.synced = '1');
  sync();   /* only when new buttons appeared, so this observer does not loop */
};
document.addEventListener('click', async e => {
  if (e.target.closest('.ib [data-bag]')) { location.hash = '#cart'; return; }   // Dec 14: full Cart page
  const b = e.target.closest('.mc [data-ia]'); if (!b) return;
  e.stopPropagation();
  const sku = b.dataset.ia;
  if (!CART.some(c => c.sku === sku)) {
    b.disabled = true;
    const {data} = await db.from('items').select('id,sku,category,karat,color,stones,size,photo_path').eq('id', +b.dataset.iid).maybeSingle();
    b.disabled = false;
    if (!data) return;
    await sign([data.photo_path]).catch(() => {});
    const so = sizeOpts(data);
    CART.push({sku, size: so && data.size && so.includes(String(data.size)) ? String(data.size) : '', qty: 1, it: snap(data), added: new Date().toISOString()}); save(); sync();
  }
  openCart();
}, true);
/* Dec 9 (Albert): prices in the Catalogue tab start in US dollars; a currency picked in the list is remembered on this device */
const curDefault = () => {
  const c = document.getElementById('cur'); if (!c || c.dataset.def) return;
  c.dataset.def = '1';
  let v = 'USD'; try { v = localStorage.getItem('al_cur') || 'USD'; } catch (e) {}
  if ([...c.options].some(o => o.value === v)) c.value = v;
  c.addEventListener('change', () => { try { localStorage.setItem('al_cur', c.value); } catch (e) {} });
};
const watch = new MutationObserver(() => { const g = document.getElementById('catg'); if (g && !g.querySelector('[data-cpv]')) { curDefault(); render(g); } });
const hook = () => {
  const g = document.getElementById('catg');
  if (!g || g.dataset.cpvHook) return;
  curDefault();
  g.dataset.cpvHook = '1';
  watch.observe(g, {childList: true});
  render(g);
};
/* ---------- Cart PAGE (Albert, Dec 14: "the Cart tab now opens a full CART PAGE") ----------
   Same CART as the side panel (localStorage al_admin_cart). New per line: ref, note. New for the cart: cust (contact id). */
let CUST = null;
try { const v = JSON.parse(localStorage.getItem('al_admin_cart') || '{}'); CUST = v.cust || null; } catch (e) {}
const save2 = () => { csLater(); try { CART.length || NOTE || CUST ? localStorage.setItem('al_admin_cart', JSON.stringify({items: CART, note: NOTE, cust: CUST})) : localStorage.removeItem('al_admin_cart'); } catch (e) {} };
const A = () => window.ALX || {};
const full = c => ((A().allItems && A().allItems()) || []).find(x => x.sku === c.sku) || itemOf(c.sku) || c.it || {sku: c.sku};
const needSize = c => !!sizeOpts(full(c));
const DOT = {White: '#D8D8D2', Yellow: '#D9B85C', Rose: '#E3A58F'};
const WAI2 = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>';
const BIN = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>';
const waNum2 = p => { let d = String(p || '').replace(/\D/g, ''); if (!d) return ''; if (d.startsWith('00')) d = d.slice(2); if (d.startsWith('0')) d = '972' + d.slice(1); else if (d.length === 9) d = '972' + d; return d; };
const ini2 = n => (String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('') || '?').toUpperCase();
const custOf = () => CUST && ((A().customers && A().customers()) || []).find(c => c.id === CUST) || null;
const ono = id => (((A().orders && A().orders()) || []).find(o => o.id === id) || {}).order_no || id;   /* Dec 20 (Albert): show your own order number */
const custById = id => id && ((A().customers && A().customers()) || []).find(c => c.id === +id) || null;
const lineCust = c => custById(c.cust) || custOf();   /* Dec 19 (Albert): each Cart line has its own customer; the one on the right is the default */
let PICK = false, PQ = '', MSG = null, MISS = new Set(), OPT = -1;
let SUPS = [], SUPL = false, CONTS = [];
const loadSups = async () => { if (SUPL) return; SUPL = true; try { const {data} = await A().sb.from('customers').select('name').ilike('customer_type', '%supplier%').order('name');   /* Dec 17: suppliers = Contacts with the Supplier category */ SUPS = (data || []).map(x => x.name).filter(Boolean); try { const r = await A().sb.from('customers').select('name').order('name'); CONTS = [...new Set((r.data || []).map(x => x.name).filter(Boolean))]; } catch (e) {}   /* Dec 19 (Albert): Ref picks from Contact names */ if (OPT >= 0) cartPage(); } catch (e) { SUPL = false; } };
const KMET = ['24k', '22k', '18k', '14k', '9k', 'Platinum', 'Silver'], KCOL = ['Yellow', 'White', 'Rose', 'Two-tone'];
document.head.insertAdjacentHTML('beforeend', `<style>
#cartRoot{font-family:Inter,system-ui,sans-serif}
.kp{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:22px;align-items:start;margin-top:22px}
.ktw{overflow-x:auto;border-radius:16px}
.kwhite{background:#fff!important;color:var(--ink)!important;border:1px solid var(--line)!important}
.kt{width:100%;border-collapse:collapse;background:#fff;border:1px solid #E3E6DA;border-radius:16px;overflow:hidden}
.kt th{font-size:12px;font-weight:600;letter-spacing:.04em;color:var(--mute);text-align:left;padding:12px 7px;border-bottom:1px solid #E3E6DA;background:#fafbf7}
.kt th:first-child,.kt td:first-child{padding-left:14px}.kt td{padding:10px 7px;border-bottom:1px solid #EEF0E8;vertical-align:middle;font-size:14px}
.kt tr:last-child td{border-bottom:0}
.kim{width:64px;height:64px;border:1px solid #E3E6DA;border-radius:10px;overflow:hidden;display:grid;place-items:center;background:#fff;color:#9a9a9a;font-size:11px;text-align:center}
.kim img{width:100%;height:100%;object-fit:contain}.kim svg{display:block;margin:0 auto 2px}
.kpr{min-width:110px}.kpr b{display:block;font:600 20px/1.15 'Cormorant Garamond',Georgia,serif}.kpr small{color:var(--mute);font-size:13px}
.kdot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;vertical-align:-1px;border:1px solid rgba(0,0,0,.08)}
.ksz{min-height:38px;border:1px solid #E3E6DA;border-radius:8px;background:#fff;padding:0 6px;font:inherit;font-size:13px;max-width:112px}
.ksz.bad{border:2px solid #b3261e}
.kq{display:inline-flex;align-items:center;border:1px solid #E3E6DA;border-radius:8px;background:#fff}
.kq button{width:32px;height:36px;border:0;background:none;font-size:17px;cursor:pointer}.kq button:disabled{color:#ccc;cursor:default}.kq span{min-width:22px;text-align:center}
.kin{width:100%;min-width:58px;max-width:110px;min-height:36px;border:1px solid #E3E6DA;border-radius:8px;padding:0 8px;font:inherit;font-size:13px;background:#fff}
.kact{display:flex;gap:6px;align-items:center;white-space:nowrap}
.kact .btn{min-height:36px;padding:0 12px;font-size:13px}
.kgo{background:var(--green);color:#fff;border:1px solid var(--green)}
.kico{width:36px;height:36px;padding:0!important;display:grid;place-items:center}
.kt td.kdt{white-space:nowrap;color:#55594F;font-size:13px}
.kt td.kono{white-space:nowrap}.kt td.kono a{color:#2F5D3A;font-weight:600}.kt th,.kt td{padding-left:8px;padding-right:8px}@media(min-width:761px){.kt .kin{min-width:48px;max-width:72px}.kt td.kdt{font-size:12px;white-space:normal;max-width:52px;line-height:1.3}.kt .kim{width:56px;height:56px}.kt .kq button{width:26px}.kt th,.kt td{padding-left:6px;padding-right:6px}}.kt tr.kdone td{opacity:.75}.kt tr.kdone td.kac,.kt tr.kdone td.kono{opacity:1}.kdn{background:#E8EFE6!important;color:#2F5D3A!important;border:1px solid #CFE0CB!important;cursor:default}
.kt .ksw{padding:0;border:0;margin:0;justify-content:flex-start}.ksw input{position:absolute;opacity:0;width:1px;height:1px;pointer-events:none}.ksw i{position:relative;display:inline-block;flex:none;width:40px;height:22px;border-radius:11px;background:#d5d8cd;transition:background .15s}.ksw i::after{content:'';position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .15s}.ksw input:checked+i{background:#2F5D3A}.ksw input:checked+i::after{transform:translateX(18px)}.ksw input:focus-visible+i{outline:2px solid #2F5D3A;outline-offset:2px}.ksw{position:relative}.ksw{display:inline-flex;align-items:center;gap:8px;min-width:48px;font-size:13px;font-weight:600;color:#55594F;cursor:pointer;margin:0}.ksw span{min-width:52px}
.kt3{position:relative;flex:none;width:46px;height:16px;border-radius:8px;border:1px solid #D7DBCD;padding:0;background:#EEF0E8;cursor:pointer}.kt3 i{position:absolute;top:1px;left:2px;width:12px;height:12px;border-radius:50%;background:#B9BDB2;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:left .15s,background .15s}.kt3.p1 i{left:16px;background:#2F5D3A}.kt3.p2 i{left:30px;background:#A4302A}.kt3:focus-visible{outline:2px solid #2F5D3A;outline-offset:2px}
#cartRoot,#cartRoot *{border-radius:0!important}#cartRoot .kt3{border-radius:8px!important}#cartRoot .kt3 i{border-radius:50%!important}
.kico.on{border:2px solid #2F5D3A;background:#F5FFF7}
.kt tr.kopr td{border-top:0;padding-top:0}.kopt{margin-left:auto;width:960px;max-width:100%;box-sizing:border-box;background:#fff;border:1px solid #E3E6DA;border-radius:16px;box-shadow:0 14px 36px rgba(0,0,0,.12);padding:18px 20px}
.kopt h5 span:last-child{white-space:nowrap}.kopt h5{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 16px;margin:0 0 14px;font:600 15px Inter,system-ui,sans-serif}.kopt p{margin:0 0 12px;color:var(--mute);font-size:12.5px}
.kreq{color:#A4302A;font-weight:600}#cartRoot .kopt [data-kopr]{color:#A4302A!important;font-weight:600}#cartRoot .kopt [data-kog="cost"]{color:#A4302A!important;font-weight:600}.kof input.kbad,.kof select.kbad{border-color:#A4302A!important;box-shadow:0 0 0 2px rgba(164,48,42,.15)}
.kof{display:block;margin-bottom:12px}.kof2{display:flex;gap:10px;align-items:stretch}.kofs{display:flex;flex-direction:column}.korow{display:flex;gap:10px;align-items:end}.kw-met{width:62px}.kw-col{width:100px}.kw-ref{width:90px}.kw-pr{width:86px}.kw-siz{width:72px}.kw-sup{width:100px}.kw-wt{width:108px}.kw-kp{width:86px}.kw-gl{width:70px}.kw-pu{width:86px}.kw-siz1{width:62px}.kogem{margin-top:14px;padding-top:12px;border-top:1px solid #2F5D3A}.kogr+.kogr .kof>span{display:none}.kogr+.kogr{margin-top:-4px}.kogx{border:0;background:none;color:#A4302A;font-size:14px;cursor:pointer;height:32px;padding:0 4px;margin-bottom:12px}.kogem[hidden]{display:none}.kogon{display:block;border:1px solid #2F5D3A;background:#fff;color:#2F5D3A;font:600 12px Inter,system-ui,sans-serif;height:28px;padding:0 12px;cursor:pointer;margin:14px 0 2px}.kogp{flex:none;width:32px;height:32px;border:1px solid #2F5D3A;background:#2F5D3A;color:#fff;font:600 18px/1 Inter,system-ui,sans-serif;cursor:pointer;margin-bottom:12px;padding:0}.kogp[hidden]{display:none}.kogh{display:flex;justify-content:space-between;align-items:baseline;margin:0 0 6px}.kopt .kcur{color:#A4302A;font-weight:700;font-size:14px;margin-left:1px}.kgold-t .kcur{align-self:baseline;margin-left:-3px}#cartRoot .kopt .kmon{display:flex;align-items:center;height:32px;border:1px solid #D7DBCD;background:#fff;padding:0 10px;cursor:text}#cartRoot .kopt .kmon:focus-within{border-color:#2F5D3A}#cartRoot .kopt .kmon input{border:0!important;padding:0!important;height:auto!important;width:auto!important;min-width:1ch;field-sizing:content;background:transparent;outline:0;box-shadow:none!important}#cartRoot .kopt .kmon b{font-weight:400;color:inherit}#cartRoot .kopt .kmon input:placeholder-shown+b{color:#9AA08F}.kob .ktot{margin-left:auto!important;align-self:center}.kob .ktot>span{font-size:13px!important;color:#1F2A1F!important;font-weight:700!important}.kob .ktot input{font-size:16px!important}.kob .ktot .kcur{font-size:16px;margin-left:-3px}@media(min-width:760px){#cartRoot .kopt .korow>.kw-fx{flex:none!important;width:108px!important}#cartRoot .kopt .korow>.kw-met{flex-shrink:0!important;min-width:66px}#cartRoot .kopt .korow>.kof>span{white-space:nowrap}@media(min-width:760px){#cartRoot .kopt .korow>.kw-wt{width:84px!important;flex:0 1 84px!important;min-width:84px}#cartRoot .kopt .korow>.kw-gl{min-width:64px}}}#cartRoot .kob .btn{white-space:nowrap}@media(max-width:759px){#cartRoot .kob{flex-wrap:wrap}#cartRoot .kob .ktot{flex-basis:100%;justify-content:flex-end}}#cartRoot .kopt .kofs>.korow+.korow{border-top:1px solid #2F5D3A;padding-top:10px;margin-top:2px}@media(min-width:760px){#cartRoot .kopt .kofs>.korow{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr)) minmax(0,.5fr) repeat(6,minmax(0,1fr));column-gap:6px}#cartRoot .kopt .kofs>.korow>.kw-pdt{grid-column:1}#cartRoot .kopt .kofs>.korow>.kw-ref{grid-column:2}#cartRoot .kopt .kofs>.korow>.kw-sup{grid-column:3}#cartRoot .kopt .kofs>.korow>.kw-qty2{grid-column:4}#cartRoot .kopt .kofs>.korow>.kw-wt2{grid-column:5}#cartRoot .kopt .kofs>.korow>.kw-fx{grid-column:6}#cartRoot .kopt .kofs>.korow>.kw-gl2{grid-column:7}#cartRoot .kopt .kofs>.korow>.kw-tot2{grid-column:8}#cartRoot .kopt .kofs>.korow>.kw-rcv{grid-column:9}#cartRoot .kopt .kofs>.korow>.kof{width:auto!important;min-width:0!important;flex:none!important}#cartRoot .kopt .kofs .kof select{padding:0 10px 0 5px!important;text-overflow:clip;background-position:right 1px center!important;letter-spacing:-.1px}#cartRoot .kopt .kofs .kof>input{padding-left:8px!important;padding-right:6px!important}#cartRoot .kopt .kofs .kof select,#cartRoot .kopt .kofs .kof input{font-size:13px!important}#cartRoot .kopt .kofs .kmon{padding:0 6px 0 8px!important}}@media(min-width:760px){#cartRoot .kopt .kof2>.kopi{width:135px!important;height:135px!important}#cartRoot .kopt .kgold-r{margin-top:8px}}#cartRoot .kopt [data-kogl2]{background:#F6F7F2!important;color:#1F2A1F;font-weight:600;cursor:default}#cartRoot .kopt [data-kogl2].kneg{color:#B3261E!important}#cartRoot .kopt [data-kogl2].kpos{color:#2F5D3A!important}#cartRoot .kopt [data-koqty],#cartRoot .kopt [data-koqty2]{-moz-appearance:textfield;text-align:center}#cartRoot .kopt [data-koqty]::-webkit-inner-spin-button,#cartRoot .kopt [data-koqty]::-webkit-outer-spin-button,#cartRoot .kopt [data-koqty2]::-webkit-inner-spin-button,#cartRoot .kopt [data-koqty2]::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}#cartRoot .kopt .kofs>.kopc+.kopc{border-top:0!important;padding-top:0!important;margin-top:6px!important}@media(min-width:760px){#cartRoot .kopt .kofs>.kopc+.kopc .kof>span{display:none}#cartRoot .kopt .kofs>.kopc .kof{margin-bottom:0!important}#cartRoot .kopt .kofs>.kopc+.kopc{margin-top:8px!important}}@media(max-width:759px){#cartRoot .kopt .kofs>.kopc+.kopc{border-top:1px dashed #D7DBCD!important;padding-top:8px!important}}#cartRoot .kopt [data-koqty2]{background:#F6F7F2!important}#cartRoot .kacth{display:inline-flex;align-items:center;gap:8px}#cartRoot .kvall{width:30px!important;min-width:0!important;height:30px!important;min-height:0!important;padding:0!important;display:inline-grid;place-items:center}.kvallm{display:none!important}@media(max-width:759px){.kvallm{display:inline-flex!important}}#cartRoot .kopt .kw-rcv{display:flex;flex-direction:column;width:max-content!important;align-items:stretch}#cartRoot .kopt .kofs .kopc .kof.kw-rcv{width:max-content!important;max-width:max-content!important;justify-self:start;flex:none!important}@media(min-width:760px){#cartRoot .kopt .kopc .kw-rcv{justify-content:flex-end;padding-bottom:6px}}#cartRoot .kopt .krcv{position:relative;width:54px!important;align-self:flex-start;min-width:0!important;height:26px!important;min-height:0!important;margin:6px 0 0;border-radius:13px!important;flex:none;border:1px solid #1E2320!important;background:#ECEDEA;padding:0;cursor:pointer;transition:background .15s}#cartRoot .kopt .krcv i{position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%!important;background:#B3261E;border:1px solid #1E2320;box-sizing:border-box;transition:left .15s,background .15s}#cartRoot .kopt .krcv.on{background:#ECEDEA}#cartRoot .kopt .krcv.on i{left:calc(100% - 21px);background:#2F5D3A}@media(min-width:760px){#cartRoot .kopt .kopc .kof>input,#cartRoot .kopt .kopc .kof>select,#cartRoot .kopt .kopc .kmon{height:26px!important;min-height:0!important;line-height:24px}#cartRoot .kopt .kopc .kmon input{height:24px!important}#cartRoot .kopt .kopc .kof>select{padding-top:0!important;padding-bottom:0!important}#cartRoot .kopt .kopc .krcv{margin:0!important}#cartRoot .kopt .kopc .kw-rcv{padding-bottom:0!important}#cartRoot .kopt .kofs>.kopc+.kopc{margin-top:6px!important}}#cartRoot .kopt .kofs .kopc .kw-pdt input{min-width:0;width:100%}#cartRoot .kopt [data-kopdt]::-webkit-calendar-picker-indicator{display:none}#cartRoot .kcin{min-width:120px}#cartRoot .kcin.bad{border-color:#B3261E!important}#cartRoot .ksrc{display:block;font-size:11px;color:#2F5D3A;margin-top:3px}#cartRoot .kosupt{font-size:13px;font-weight:500;color:#2F5D3A;margin-left:4px}@media(min-width:760px){#cartRoot .kopt .kof2>.kopi{height:auto!important;align-self:stretch!important;min-height:135px}}   /* Dec 24 (Albert): the photo box runs down to the last piece line */
#cartRoot .kopc .kof input[data-kopdt],#cartRoot .kopc .kof input[data-kopdt]+.fp-alt,#cartRoot .kopc .kof input.fp-alt{padding:0 4px!important;font-size:12.5px!important;text-align:center}   /* Dec 24 (Albert): the date dd.mm.yy fits in full */
#cartRoot .kopc select{-webkit-appearance:none;appearance:none;padding:0 13px 0 6px!important;background:#fff url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='5'%3E%3Cpath d='M0 0l4 5 4-5z' fill='%23555'/%3E%3C/svg%3E\") no-repeat right 4px center!important;font-size:12.5px!important;text-overflow:clip}   /* Dec 24 (Albert): equal boxes; the supplier name gets the room the arrow took */
#apAsk{border:1px solid #E3E6DA;border-radius:14px;padding:0;width:min(420px,92vw)}#apAsk::backdrop{background:rgba(0,0,0,.3)}#apAsk .ask{padding:20px;display:grid;gap:16px}#apAsk .askb{display:flex;gap:14px;align-items:center}#apAsk .askb img{width:64px;height:64px;object-fit:contain;border:1px solid #E3E6DA;border-radius:8px;background:#fff}#apAsk b{font-size:17px}#apAsk p{margin:4px 0 0;color:#5d6258;font-size:14px}#apAsk .askn{color:#9a7b2f}#apAsk .aska{display:flex;gap:10px;justify-content:flex-end}#apAsk .btn.pri{background:#2F5D3A;border-color:#2F5D3A;color:#fff}
.kgem-r{display:flex;justify-content:flex-end;margin-top:-4px}.kogh>b{font-size:12px;font-weight:700;color:#1E2320}.kgold-r{display:flex;justify-content:flex-end;margin-top:-4px}.kgold-t{display:flex!important;align-items:baseline;justify-content:flex-end;gap:4px;margin:0!important;width:auto!important;flex:none!important}.kgold-t>span{display:inline!important;margin:0!important;font-size:12px;font-weight:600;color:#55594F;white-space:nowrap}#cartRoot .kopt .kgold-t input{border:0!important;padding:0!important;height:auto!important;width:auto!important;min-width:0;flex:none;field-sizing:content;min-width:3ch;text-align:right;font-size:14px!important;font-weight:700!important;background:transparent}.kogt{font-size:12px;font-weight:600;color:#55594F}.kogt output{color:#A4302A;font-weight:700;font-size:14px;margin-left:4px}.kogem>b{display:block;font-size:12px;font-weight:700;color:#1E2320;margin:0 0 6px}.kw-gs{width:80px}.kw-gst{width:92px}.kw-gct{width:58px}.kw-gcl{width:50px}.kw-gq{width:54px}.kogr.korow{gap:8px}.kw-gn{width:62px}.kw-gc{width:120px}.kw-gco{width:68px}.kogr .kof>span{white-space:nowrap}@media(min-width:761px){.kofs{flex:1;min-width:0}.kofs .korow .kof:last-child{flex:1;width:auto}.kogr .kw-gc{flex:1;width:auto}.kogr .kogp{margin-left:0}}.kof2 .kopi{flex:none;width:122px;height:122px;align-self:flex-start;margin:0}.kopi{width:72px;height:72px;border:1px solid #E3E6DA;border-radius:0;overflow:hidden;display:grid;place-items:center;background:#fff;margin-bottom:12px}.kopi img{width:100%;height:100%;object-fit:contain}.kof>span{display:block;font-size:12px;font-weight:600;color:#55594F;margin-bottom:5px}.kof select,.kof input{width:100%;box-sizing:border-box;height:32px;border:1px solid #D7DBCD;border-radius:8px;padding:0 8px;font:13px Inter,system-ui,sans-serif;background:#fff}
.kchips{display:flex;gap:6px;flex-wrap:wrap}.kchips button{border:1px solid #D7DBCD;background:#fff;border-radius:18px;padding:7px 12px;font:13px Inter,system-ui,sans-serif;cursor:pointer;display:inline-flex;align-items:center;gap:6px}.kchips button.on{border:2px solid #2F5D3A;background:#F5FFF7;font-weight:600}.kchips .kdot{margin:0}
.kob{display:flex;justify-content:flex-start;gap:8px;margin-top:12px;padding-top:12px;border-top:1px solid #2F5D3A}.kob .kprt,.kob .kogon{margin:0!important}.kob .kogon{margin:0 auto 0 0;height:32px}.kob .kprt:has(+.kogon){margin-right:0}.kob .kprt{margin-right:auto;width:32px;padding:0!important;display:grid;place-items:center}.kob .btn{min-height:32px;height:32px;padding:0 14px;font-size:13px}
@media(max-width:1100px){.kopt{margin-left:0;position:sticky;left:0}}@media(max-width:760px){.kt tr.kopr{display:block!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important}.kt tr.kopr td{display:block!important;width:auto!important;padding:0 0 12px!important}.kt tr.kopr td::before{content:none!important}.kopt{width:auto;margin:0}.kof2{flex-direction:column;gap:0}.kof2 .kopi{width:72px;height:72px;margin:0 auto 8px}.korow{flex-wrap:wrap}.korow .kof{flex:1 1 40%;width:auto}.korow.kogr{flex-wrap:wrap;gap:0 6px}.kogr .kof{flex:1 1 28%;min-width:0;width:auto}.kogr .kw-gs{flex:1 1 28%}.kogr+.kogr{margin-top:6px;padding-top:8px;border-top:1px dashed #D7DBCD}.kogr+.kogr .kof>span{display:block}.kogr .kof>span{font-size:11px}.kogr .kof input{padding:0 6px}}
.kbin{color:#b3261e}
.knote{margin-top:16px}.knote label{display:block;font-size:14px;color:var(--mute);margin-bottom:6px}
.knote textarea{width:100%;min-height:80px;border:1px solid #E3E6DA;border-radius:12px;padding:10px 12px;font:inherit;font-size:14px;resize:vertical;background:#fff;box-sizing:border-box}
.kbox{background:#fff;border:1px solid #E3E6DA;border-radius:16px;padding:18px;margin-bottom:16px}
.kbox h3{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--mute);margin:0 0 12px}
.kcu{display:flex;align-items:center;gap:12px}.kcu .cav{width:46px;height:46px;font-size:15px}
.kcu .ccn small{display:block}
.kpick{margin-top:12px;position:relative}
.kpick input{width:100%;min-height:40px;border:1px solid #E3E6DA;border-radius:8px;padding:0 10px;font:inherit;font-size:14px;box-sizing:border-box}
.kpick ul{list-style:none;margin:6px 0 0;padding:0;max-height:240px;overflow:auto;border:1px solid #E3E6DA;border-radius:10px}
.kpick li button{width:100%;text-align:left;border:0;background:#fff;padding:9px 12px;font:inherit;font-size:14px;cursor:pointer;display:flex;justify-content:space-between;gap:8px}
.kpick li button:hover{background:#f3f8f1}.kpick li small{color:var(--mute)}
.klinks{display:flex;gap:14px;margin-top:12px}.klinks button{border:0;background:none;color:var(--green);font:inherit;font-weight:600;cursor:pointer;padding:0}
.ksum{display:grid;grid-template-columns:1fr auto;gap:8px 12px;font-size:14px;margin:0}.ksum dt{color:var(--mute)}.ksum dd{margin:0;text-align:right;font-weight:600}
.kwarn{color:#b3261e;font-size:13px;font-weight:600;margin:12px 0 0}
.kgold{background:#F6F1DF;border-radius:10px;padding:10px 12px;font-size:13px;line-height:1.5;color:#5b4a1e;margin:14px 0}
.kbtns{display:grid;gap:10px}.kbtns .btn{min-height:46px;justify-content:center;display:flex;align-items:center;gap:8px;font-size:15px}
.kwa{background:#fff;color:var(--green);border:1.5px solid var(--green)}
.kmsg{margin:10px 0 0;font-size:14px}.kmsg.bad{color:#b3261e;font-weight:600}.kmsg.ok{color:#1f6b35;font-weight:600}
.kempty{background:#fff;border:1px dashed #cfd9c7;border-radius:16px;padding:40px;text-align:center;color:var(--mute)}
.kclr{color:#b3261e!important}
@media(max-width:1180px){.kp{grid-template-columns:minmax(0,1fr)}}
@media(max-width:760px){.kt thead{display:none}.kt,.kt tbody,.kt tr,.kt td{display:block;width:100%;box-sizing:border-box}.kt{border:0;background:none}
 .kt tr{background:#fff;border:1px solid #E3E6DA;border-radius:16px;margin-bottom:12px;padding:12px;display:grid;grid-template-columns:70px 1fr;gap:6px 12px}
 .kt td{border:0;padding:0}.kt td.kc1{grid-row:span 2}.kt td[data-l]{display:flex;justify-content:space-between;align-items:center;gap:10px;grid-column:1/-1}
 .kt td[data-l]::before{content:attr(data-l);color:var(--mute);font-size:13px}.kt td.kc2,.kt td.kc3{grid-column:2}.kt td.kac{grid-column:1/-1;padding-top:8px}.kt td.kac .kact{justify-content:flex-end}.kt td[data-l="Colour"]{justify-content:space-between}.kin{max-width:60%}}
</style>`);
/* Dec 17 (Albert): ✎ on a Cart row = Metal, Colour and Size for this order only (the product does not change) */
/* Dec 18 (Albert): Gem = Shape, Carat, Colour, Clarity, Pcs. Starts from the product (dia_ct, dia_pcs, dia_quality "G VS") */
const ct2 = v => { const n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(n) ? n.toFixed(2) : ''; };
/* + appears at the end of the last stone line only when all its boxes are filled */
const gemPlus = g => { if (!g) return; const rows = [...g.querySelectorAll('.kogr')]; rows.forEach((r, n) => { const b = r.querySelector('[data-kogadd]'); if (b) b.hidden = n !== rows.length - 1 || [...r.querySelectorAll('input:not([data-opt])')].some(x => !x.value.trim()); }); };
document.addEventListener('input', e => { if (e.target.matches && e.target.matches('#cartRoot [data-kog]')) { const k = e.target.dataset.kog, r = e.target.closest('.kogr');
  if ((k === 'ct' || k === 'ctp') && r) { const ct = parseFloat(String(r.querySelector('[data-kog="ct"]').value).replace(',', '.')), cp = parseFloat(String(r.querySelector('[data-kog="ctp"]').value).replace(/[^0-9.]/g, '')); if (isFinite(ct) && isFinite(cp)) r.querySelector('[data-kog="cost"]').value = (ct * cp).toFixed(2); }   /* Cost = Carat × Ct price */
  gemPlus(e.target.closest('.kogem')); } });
/* Dec 18 (Albert): no stones on the piece and none added → no Gem section, only a small "+ Gem" */
const hasGem = (c, i) => Array.isArray(c.gem) ? c.gem.some(g => g && Object.values(g).some(Boolean)) : (c.gem && typeof c.gem === 'object') ? Object.values(c.gem).some(Boolean) : !!(i.stones || i.dia_ct || i.dia_pcs || i.dia_quality);
const gemsOf = (c, i) => Array.isArray(c.gem) ? (c.gem.length ? c.gem : [{}]) : [gemOf(c, i)];
/* price: commas are thousands (2,100 = 2100.00) */
/* Dec 18 (Albert): "it should calculated" – Total ($) = (karat price × Weight + Gold loss % of that + Labour + every stone's Cost (or Carat × Ct price) + Inlay × Pcs) + 5%.
   It updates as you type; typing in Total yourself stops the calculation for that order. */
const num = v => { const n = parseFloat(String(v == null ? '' : v).replace(',', '.').replace(/[^0-9.]/g, '')); return isFinite(n) ? n : 0; };
const supOf = c => [...new Set((Array.isArray(c.pieces) && c.pieces.length ? c.pieces.map(p => p.supplier) : [c.supplier]).map(x => String(x || '').trim()).filter(Boolean))].join(', ');   /* Dec 24 (Albert): supplier name(s) of a Cart line */
const piecesOf = c => { const n = Math.max(1, c.qty || 1), b = Array.isArray(c.pieces) && c.pieces.length ? c.pieces : [{ref: c.ref, supplier: c.supplier, wt: c.wt2, fix: c.fix, tot: c.tot2, totAuto: c.tot2Auto}], out = []; for (let k = 0; k < n; k++) { const q = Object.assign({}, b[k] || {supplier: b[0].supplier, fix: b[0].fix}); if (!q.ref || q.refAuto) { q.ref = c.ref || ''; q.refAuto = true; } out.push(q); } return out; };   /* Dec 19 (Albert): one second line per piece */
const syncPieces = box => { const q = box.querySelector('[data-koqty]'); if (!q) return; const n = Math.min(20, Math.max(1, Math.round(parseFloat(q.value)) || 1)); let rows = box.querySelectorAll('.kopc'); if (!rows.length) return; while (rows.length > n) { rows[rows.length - 1].remove(); rows = box.querySelectorAll('.kopc'); } while (rows.length < n) { const r = rows[0].cloneNode(true), last = rows[rows.length - 1]; r.dataset.pi = rows.length; r.querySelectorAll('[data-kowt2]').forEach(x => { x.value = ''; }); { const rf = r.querySelector('[data-kor]'), m = CART[OPT] ? (CART[OPT].ref || '') : ''; if (rf) { rf.value = m; rf.setAttribute('data-auto', ''); } } const t = r.querySelector('[data-kotot2]'); if (t) { t.value = ''; t.setAttribute('data-auto', ''); } const g = r.querySelector('[data-kogl2]'); if (g) g.value = ''; r.querySelectorAll('.fp-alt').forEach(x => x.remove()); { const d = r.querySelector('[data-kopdt]'); if (d) { d.removeAttribute('value'); d.value = ''; d.type = 'date'; d.classList.remove('flatpickr-input'); } } const rc = r.querySelector('[data-korcv]'); if (rc) { rc.classList.remove('on'); rc.setAttribute('aria-pressed', 'false'); rc.title = 'Not received yet'; } r.querySelector('[data-kosp]').value = rows[0].querySelector('[data-kosp]').value; last.after(r); rows = box.querySelectorAll('.kopc'); } };
const totCalc = box => {
  if (!box) return;
  const v = q => num((box.querySelector(q) || {}).value);
  const w = v('[data-kowt]'), kp = v('[data-kokp]'), loss = v('[data-kogl]'), fee = v('[data-kofee]');
  let gems = 0;
  if (!box.querySelector('.kogem[hidden]')) box.querySelectorAll('.kogr').forEach(r => { const g = k => num((r.querySelector(`[data-kog="${k}"]`) || {}).value); const pcs = g('pcs') || 1; gems += (g('cost') || g('ct') * g('ctp')) + g('inl') * pcs; });
  const gt = box.querySelector('[data-kogt]'); if (gt) gt.textContent = (gems * 1.05).toFixed(2);   /* Dec 18 (Albert): Gem total + 5% (shown only; the main Total already adds its own 5%) */   /* Dec 18 (Albert): Gem section total = every stone's Cost + Inlay × Pcs */
  const gold = kp * w;
  { const es = box.querySelector('[data-koest]'); if (es && es.hasAttribute('data-auto')) { const q = Math.max(1, Math.round(v('[data-koqty]')) || 1), g = q * w * kp, e = g + g * loss / 100 + fee; es.value = e > 0 ? e.toFixed(2) : ''; } }   /* Dec 19 (Albert): Estimate = Qty × Weight × 18k price + Loss + Labour */
  syncPieces(box);
  box.querySelectorAll('.kopc').forEach(r => { const rv = q => num((r.querySelector(q) || {}).value), t2 = r.querySelector('[data-kotot2]'), fx = rv('[data-kofx]'); if (t2 && t2.hasAttribute('data-auto')) { const g2 = rv('[data-kowt2]') * fx, t = g2 + g2 * loss / 100 + (g2 > 0 ? fee : 0); t2.value = t > 0 ? t.toFixed(2) : ''; } const d2 = r.querySelector('[data-kogl2]'); if (d2) { const d = fx > 0 && kp > 0 ? (kp / fx - 1) * 100 : NaN; d2.value = isFinite(d) ? (+d.toFixed(2)) + '%' : ''; d2.classList.toggle('kneg', isFinite(d) && +d.toFixed(2) < 0); d2.classList.toggle('kpos', isFinite(d) && +d.toFixed(2) >= 0); } });   /* Dec 19 (Albert): per piece: Total = Weight × Fix Price + Loss + Labour; Diff Loss */
  let goldT = 0; box.querySelectorAll('.kopc [data-kotot2]').forEach(x => { goldT += num(x.value); });   /* Dec 19 (Albert): Gold total = sum of the per-piece Totals */
  const go = box.querySelector('[data-kogold]'); if (go) go.textContent = goldT.toFixed(2);   /* Dec 18 (Albert): Gold total = gold only (+5%); the bottom Total = Gold total + Gem Total */
  const t = box.querySelector('[data-kopr]'); if (!t || !t.hasAttribute('data-auto')) return;   // Dec 18 (Albert, step 2): "18k * weight + loss + labour", then "Total +5%"
  const tot = goldT + gems * 1.05;   /* Dec 19 (Albert): bottom Total = Gold total + Gem Total */
  t.value = tot > 0 ? tot.toFixed(2) : '';
};
document.addEventListener('input', e => { const x = e.target; if (!x.closest || !x.closest('#cartRoot .kopt')) return; if (x.matches('[data-kopr], [data-koest]')) { x.removeAttribute('data-auto'); return; } if (x.matches('[data-kotot2], [data-kor]')) x.removeAttribute('data-auto'); const b = x.closest('.kopt'); setTimeout(() => totCalc(b), 0); });
document.addEventListener('change', e => { const x = e.target; if (x.closest && x.closest('#cartRoot .kopt')) setTimeout(() => totCalc(x.closest('.kopt') || document.querySelector('#cartRoot .kopt')), 0); });
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#cartRoot [data-kogadd], #cartRoot [data-kogx], #cartRoot [data-kogon]')) setTimeout(() => totCalc(document.querySelector('#cartRoot .kopt')), 0); });
const pr2 = v => { const n = parseFloat(String(v == null ? '' : v).replace(/[^0-9.]/g, '')); return isFinite(n) ? n.toFixed(2) : ''; };
/* Dec 18 (Albert): karat price per gram = today's 24k gold price × purity; can be changed by hand */
const KPUR = {'24k': 1, '22k': 0.916, '18k': 0.755, '14k': 0.585, '9k': 0.375};   // Dec 18 (Albert): 18k = 0.755
const pureAuto = () => { const r = (A().rates ? A().rates() : {}) || {}, g = Number(r.gold); return g > 0 ? g.toFixed(2) : ''; };
/* Dec 18 (Albert, step 1): "pure * metal = 18k price" – karat price ($/g) = Pure × purity (18k 0.755, 14k 0.585); the loss is not in it */
const kpAuto = (met, pure) => { const g = Number(pure != null && pure !== '' ? pure : pureAuto()), k = KPUR[String(met || '').toLowerCase()]; return g > 0 && k ? (g * k).toFixed(2) : ''; };
/* Dec 18 (Albert): Loss shows as a percent without extra zeros: 12.50 → 12.5%, 12 → 12% */
const pct = v => { const n = parseFloat(String(v == null ? '' : v).replace(',', '.').replace(/[^0-9.]/g, '')); return isFinite(n) && String(v).trim() !== '' ? (+n.toFixed(2)) + '%' : ''; };
const gemOf = (c, i) => { if (c.gem && typeof c.gem === 'object') return c.gem; const q = String(i.dia_quality || '').trim().split(/\s+/); return {shape: '', ct: ct2(i.dia_ct), col: q.length > 1 ? q[0] : '', cla: q.length > 1 ? q.slice(1).join(' ') : (q[0] || ''), pcs: i.dia_pcs != null ? String(i.dia_pcs) : ''}; };
const gemTxt = g => g ? [g.stone && g.stone !== 'Diamond' ? g.stone : '', g.shape, g.ct ? g.ct + ' ct' : '', g.col, g.cla, g.pcs ? g.pcs + ' pcs' : '', g.cert ? 'Cert ' + g.cert : ''].filter(Boolean).join(' · ') : '';
const optRow = (c, i, so, met, col, pic) => `<tr class="kopr"><td colspan="12"><div class="kopt" role="group" aria-label="Order details for ${h(i.sku)}">
  <h5><span>Order details · ${h(i.sku)}${i.category ? ' ' + h(i.category) : ''}${supOf(c) ? ` <small class="kosupt">· Supplier: ${h(supOf(c))}</small>` : ''}</span><span>${[c.order ? '#' + h(c.order) : '', c.added ? h(new Date(c.added).toLocaleDateString('en-GB', {day: '2-digit', month: 'short', year: 'numeric'})) : ''].filter(Boolean).join(' · ')}</span></h5>
  <div class="kof2"><div class="kopi">${pic || ''}</div><div class="kofs"><div class="korow"><label class="kof kw-met"><span>Metal <b class="kreq" aria-hidden="true">*</b></span><select data-kom required><option value="">—</option>${[...new Set([...KMET, met].filter(Boolean))].map(v => `<option${v === met ? ' selected' : ''}>${h(v)}</option>`).join('')}</select></label><label class="kof kw-col"><span>Colour <b class="kreq" aria-hidden="true">*</b></span><select data-koc required><option value="">Choose</option>${[...new Set([...KCOL, col].filter(Boolean))].map(v => `<option${v === col ? ' selected' : ''}>${h(v)}</option>`).join('')}</select></label><label class="kof kw-siz1"><span>Size${needSize(c) ? ' <b class="kreq" aria-hidden="true">*</b>' : ''}</span><input data-kos${needSize(c) ? ' required' : ''} list="kosl" value="${h(c.size || '')}" maxlength="20" placeholder="Type" autocomplete="off">${so ? `<datalist id="kosl">${so.map(z => `<option value="${h(z)}">`).join('')}</datalist>` : ''}</label><label class="kof kw-qty"><span>Qty</span><input data-koqty type="number" inputmode="numeric" min="1" max="20" step="1" value="${h(c.qty || 1)}" autocomplete="off"></label><label class="kof kw-wt"><span>Est Weight</span><input data-kowt inputmode="decimal" value="${h(pr2(c.weight != null && c.weight !== '' ? c.weight : (i.weight_g != null ? i.weight_g : '')))}" maxlength="10" autocomplete="off" placeholder="0.00"></label><label class="kof kw-pr"><span>Labour</span><div class="kmon"><input data-kofee inputmode="decimal" value="${h(String(c.fee || '').replace(/\.00$/, ''))}" maxlength="12" autocomplete="off" placeholder="0"><b>$</b></div></label><label class="kof kw-pu"><span>Pure</span><div class="kmon"><input data-kopure inputmode="decimal" value="${h(c.pure || pureAuto())}" ${c.pure ? '' : 'data-auto'} maxlength="12" autocomplete="off" placeholder="0.00"><b>$</b></div></label><label class="kof kw-kp"><span data-kplbl>${h(met || 'Metal')} price</span><div class="kmon"><input data-kokp inputmode="decimal" value="${h(c.kp || kpAuto(met, c.pure))}" ${c.kp ? '' : 'data-auto'} maxlength="12" autocomplete="off" placeholder="0.00"><b>$</b></div></label><label class="kof kw-gl"><span>Loss</span><input data-kogl inputmode="decimal" value="${h(pct(c.loss))}" maxlength="8" autocomplete="off" placeholder="0%"></label><label class="kof kw-est"><span>Estimate</span><div class="kmon"><input data-koest inputmode="decimal" value="${h(c.est || '')}" ${c.est && !c.estAuto ? '' : 'data-auto'} maxlength="12" autocomplete="off" placeholder="0.00" title="Qty × Weight × 18k price + Loss % of that + Labour. Type a number to set it yourself."><b>$</b></div></label></div>${piecesOf(c).map((p, k) => `<div class="korow kopc" data-pi="${k}"><label class="kof kw-pdt"><span>Date</span><input data-kopdt type="date" data-alt-format="d.m.y" placeholder="dd.mm.yy" value="${h(p.date || '')}" title="Date for this piece (filled with today when you switch it to Received)"></label><label class="kof kw-ref"><span>Ref:</span><input data-kor list="korl" value="${h(p.ref || '')}" ${p.refAuto ? 'data-auto' : ''} placeholder="Contact" title="Same as the Main Ref unless you pick another" maxlength="60" autocomplete="off"></label><label class="kof kw-sup kosup"><span>Supplier</span><select data-kosp><option value="">Choose</option>${[...new Set([...SUPS, p.supplier || ''].filter(Boolean))].map(v => `<option${v === (p.supplier || (SUPS.length === 1 ? SUPS[0] : '')) ? ' selected' : ''}>${h(v)}</option>`).join('')}</select></label><label class="kof kw-qty2"><span>Qty</span><input data-koqty2 value="1" readonly tabindex="-1" title="One line per piece"></label><label class="kof kw-wt2"><span>Weight</span><input data-kowt2 inputmode="decimal" value="${h(p.wt ? pr2(p.wt) : '')}" maxlength="10" autocomplete="off" placeholder="0.00"></label><label class="kof kw-fx"><span>Fix Price</span><div class="kmon"><input data-kofx inputmode="decimal" value="${h(p.fix || '')}" maxlength="12" autocomplete="off" placeholder="0.00"><b>$</b></div></label><label class="kof kw-gl2"><span>Diff Loss</span><input data-kogl2 value="" readonly tabindex="-1" placeholder="—" title="Difference between the 18k price and Fix Price, in percent: (18k price ÷ Fix Price − 1) × 100"></label><label class="kof kw-tot2"><span>Total</span><div class="kmon"><input data-kotot2 inputmode="decimal" value="${h(p.tot || '')}" ${p.tot && !p.totAuto ? '' : 'data-auto'} maxlength="12" autocomplete="off" placeholder="0.00" title="Weight × Fix Price + Loss % of that + Labour (this piece). Type a number to set it yourself."><b>$</b></div></label><div class="kof kw-rcv"><span>Received</span><button type="button" class="krcv${p.recv ? ' on' : ''}" data-korcv aria-pressed="${p.recv ? 'true' : 'false'}" title="${p.recv ? 'Received' : 'Not received yet'}"><i></i></button></div></div>`).join('')}</div></div><div class="kgold-r"><span class="kogt kgold-o">Gold total: <output data-kogold>0.00</output><b class="kcur">$</b></span></div>
  <div class="kogem"${hasGem(c, i) ? '' : ' hidden'}><div class="kogh"><b>💎 Gem:</b></div>${gemsOf(c, i).map((g, n) => `<div class="korow kogr">${[['stone', 'Gem', 'kw-gs kw-gst', 'list="kogstl"'], ['shape', 'Shape', 'kw-gs', 'list="kogsl"'], ['ct', 'Carat', 'kw-gct', 'inputmode="decimal" placeholder="0.00"'], ['col', 'Colour', 'kw-gcl', ''], ['cla', 'Clarity', 'kw-gq', ''], ['pcs', 'Pcs', 'kw-gcl', 'inputmode="numeric"'], ['ctp', 'Ct price', 'kw-gco', 'inputmode="decimal" placeholder="$ 0.00" data-opt'], ['cost', 'Cost', 'kw-gco', 'inputmode="decimal" placeholder="$ 0.00" data-opt'], ['inl', 'Inlay', 'kw-gco', 'inputmode="decimal" placeholder="0.00" data-opt'], ['cert', 'Cert', 'kw-gc', 'placeholder="e.g. GIA 123" data-opt']].map(([k, l, w, x]) => `<label class="kof ${w}"><span>${l}:</span>${({ct: 1, inl: 1})[k] ? '<div class="kmon">' : ''}<input data-kog="${k}" value="${h(g[k] || (k === 'stone' ? 'Diamond' : ''))}" maxlength="24" autocomplete="off" ${x}>${({ct: '<b>ct</b></div>', inl: '<b>$</b></div>'})[k] || ''}</label>`).join('')}<button type="button" class="kogp" data-kogadd title="Add stone" aria-label="Add another stone" hidden>+</button>${n ? '<button type="button" class="kogx" data-kogx title="Remove this stone" aria-label="Remove this stone">✕</button>' : ''}</div>`).join('')}<div class="kgem-r"><span class="kogt">Gem Total: <output data-kogt>0.00</output><b class="kcur">$</b></span></div><datalist id="kogstl">${['Diamond', 'Ruby', 'Sapphire', 'Emerald', 'Pearl'].map(z => `<option value="${z}">`).join('')}</datalist><datalist id="kogsl">${['Round', 'Princess', 'Oval', 'Pear', 'Marquise', 'Emerald', 'Cushion', 'Heart', 'Baguette', 'Radiant', 'Asscher'].map(z => `<option value="${z}">`).join('')}</datalist></div>
  <div class="kob"><button type="button" class="btn kwhite kprt" data-koview title="View" aria-label="Preview the order sheet"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button><button type="button" class="btn kwhite kprt" data-koprt title="Print" aria-label="Print this order"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8"/><path d="M6 14h12v7H6z"/></svg></button>${hasGem(c, i) ? '' : '<button type="button" class="kogon" data-kogon>+ Gem</button>'}<button type="button" class="btn kwhite" data-kocx>Cancel</button><button type="button" class="btn kgo" data-kosv>Save</button><label class="kof kw-pr kgold-t ktot"><span>Total:</span><input data-kopr inputmode="decimal" value="${h(c.price != null && c.price !== '' ? c.price : (Number(i.price) > 0 ? Number(i.price).toFixed(2) : ''))}" ${c.price != null && c.price !== '' && !c.priceAuto ? '' : 'data-auto'} maxlength="12" autocomplete="off" placeholder="0.00" title="Gold total + Gem Total. Type a number to set it yourself."><b class="kcur">$</b></label></div></div></td></tr>`;
/* Dec 18 (Albert): rows added before the Date column get a date once: ordered rows = the day the order was created, the rest = today */
const fillDates = async () => { if (fillDates._d) return; fillDates._d = 1; const miss = CART.filter(c => !c.added); if (!miss.length) return;
  const ids = miss.map(c => c.order).filter(Boolean); let byId = {};
  if (ids.length) { try { const {data} = await A().sb.from('orders').select('id,created_at').in('id', ids); (data || []).forEach(o => { byId[o.id] = o.created_at; }); } catch (e) {} }
  const now = new Date().toISOString(); miss.forEach(c => { c.added = (c.order && byId[c.order]) || now; }); save2(); cartPage(); };
const cartPage = () => {
  fillDates();
  const root = document.getElementById('cartRoot'); if (!root) return;
  const ALx = A(); const head = ALx.head || ((t, s) => `<h1>${t}</h1><p>${s}</p>`);
  const n = pieces(), d = CART.length, dOpen = CART.filter(c => !c.order).length, cu = custOf(), rates = ALx.rates ? ALx.rates() : {};
  const missing = CART.filter((c, i) => needSize(c) && !c.size);
  const prices = CART.map(c => Number(full(c).price) || 0), allP = CART.length && prices.every(p => p > 0);
  const total = allP ? CART.reduce((a, c, i) => a + prices[i] * c.qty, 0) : 0;
  const ty = cu ? (['Private', 'Wholesale', 'Both'].includes(cu.customer_type) ? cu.customer_type : cu.customer_type ? ((window.CTYPES && window.CTYPES.pw(cu.customer_type)) || 'Private') : '') : '';
  const BG = {Private: '/badges/p-off.webp', Wholesale: '/badges/w-off.webp', Both: '/badges/b.webp'};
  const ph = i => { const u = ALx.photo && i.photo_path ? ALx.photo(i.photo_path) : URLS[i.photo_path]; return u ? `<img src="${h(u)}" alt="">` : '<span><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#b5b5b5" stroke-width="1.5"><path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M12 21 8 9l4-6 4 6z"/></svg>Photo</span>'; };
  const rows = CART.map((c, ix) => { const i = full(c), so = sizeOpts(i), bad = (MISS.has(ix) || false) && !c.size; const col = c.colour || i.color || '', met = c.metal || i.karat || '';
    return `<tr data-ix="${ix}"${c.order ? ' class="kdone"' : ''}><td data-l="Date" class="kdt">${c.added ? h(new Date(c.added).toLocaleDateString('en-GB', {day: '2-digit', month: 'short', year: 'numeric'})) : '—'}</td><td class="kc1"><div class="kim">${ph(i)}</div></td><td class="kc2"><b>${h(i.sku)}</b></td><td data-l="#No:" class="kono">${c.order ? `<a href="#orders">#${h(ono(c.order))}</a>` : '—'}</td><td data-l="Customer"><input class="kin kcin${lineCust(c) ? '' : ' bad'}" data-kcust list="kcul" value="${h((custById(c.cust) || {}).name || '')}" placeholder="${h((custOf() || {}).name || 'Customer')}" maxlength="80" aria-label="Customer for ${h(i.sku)}"${c.order ? ' disabled' : ''}>${c.src === 'catalogue' ? '<small class="ksrc">From catalogue</small>' : c.src === 'orders' ? '<small class="ksrc">From Orders</small>' : ''}</td>
     <td class="kc3 kpr"><b>${h(i.category || '—')}</b></td>
     <td data-l="Metal">${h(met || '—')}</td><td data-l="Colour">${h(col || '—')}</td>
     <td data-l="Size">${so ? `<select class="ksz${!c.size ? ' bad' : ''}" data-ksz aria-label="Size for ${h(i.sku)}"><option value="">Choose</option>${so.map(z => `<option${z === c.size ? ' selected' : ''}>${h(z)}</option>`).join('')}</select>` : h(c.size || '—')}</td>
     <td data-l="Qty"><div class="kq"><button type="button" data-kq="-1"${c.qty <= 1 ? ' disabled' : ''} aria-label="One less">&minus;</button><span>${c.qty}</span><button type="button" data-kq="1"${c.qty >= 20 ? ' disabled' : ''} aria-label="One more">+</button></div></td>
     <td data-l="Ref"><input class="kin" data-kf="ref" list="korl" placeholder="Main" value="${h(c.ref || '')}" maxlength="60" aria-label="Ref for ${h(i.sku)}"></td>
     <td data-l="Notes"><input class="kin" data-kf="note" value="${h(c.note || '')}" maxlength="200" aria-label="Notes for ${h(i.sku)}"></td>
     <td class="kac"><div class="kact"><button type="button" class="kt3 p${c.order ? (c.recv ? 2 : 1) : 0}" data-k3 title="${c.order ? (c.recv ? 'Received' : 'Ordered') : 'Click to order'}" aria-label="${c.order ? (c.recv ? 'Received' : 'Ordered') : 'Not ordered'} ${h(i.sku)}"><i></i></button><button type="button" class="btn kico${OPT === ix ? ' on' : ''}" data-kopt title="Order details" aria-label="Order details for ${h(i.sku)}" aria-expanded="${OPT === ix}">✎</button><button type="button" class="btn kico kbin" data-krm title="Remove" aria-label="Remove ${h(i.sku)}">${BIN}</button></div></td></tr>${OPT === ix ? optRow(c, i, so, met, col, ph(i)) : ''}`; }).join('');
  const list = PICK ? ((ALx.customers && ALx.customers()) || []).filter(c => [c.name, c.phone, c.city].join(' ').toLowerCase().includes(PQ.toLowerCase())).slice(0, 40) : [];
  root.innerHTML = head('Cart', `${dOpen} design${dOpen === 1 ? '' : 's'} · ${pcs(n)}. Choose a customer, check sizes, then create the order.`, `<div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="btn kwhite kvallm" data-kvall aria-label="View order sheet for all lines">👁 View all</button><button type="button" class="btn kwhite kvallm" data-kvall data-kpall aria-label="Print order sheet for all lines">🖨 Print all</button><button type="button" class="btn kwhite" data-kback>← Continue browsing</button>${d ? `<button type="button" class="btn kclr" data-kclr>🗑 Clear cart</button>` : ''}</div>`, [['dashboard', 'Dashboard']]) +
   (d ? `<div class="kp"><div><div class="ktw"><table class="kt"><thead><tr><th>Date</th><th>Image</th><th>Code</th><th>#No:</th><th>Customer</th><th>Product</th><th>Metal</th><th>Colour</th><th>Size</th><th>Qty</th><th>Ref</th><th>Notes</th><th><span class="kacth">Action<button type="button" class="btn kico kvall" data-kvall title="View all lines" aria-label="View order sheet for all lines"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button><button type="button" class="btn kico kvall" data-kvall data-kpall title="Print all lines" aria-label="Print order sheet for all lines"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8"/><path d="M6 14h12v7H6z"/></svg></button></span></th></tr></thead><tbody>${rows}</tbody></table></div><datalist id="kcul">${((ALx.customers && ALx.customers()) || []).filter(x => !/supplier/i.test(x.customer_type || '')).map(x => `<option value="${h(x.name)}">`).join('')}</datalist><datalist id="korl">${CONTS.map(z => `<option value="${h(z)}">`).join('')}</datalist>
     <div class="knote"><label for="kNote">Note for this order (optional)</label><textarea id="kNote" maxlength="1000" placeholder="Engraving, changes, delivery date…">${h(NOTE)}</textarea></div></div>
     <aside><div class="kbox"><h3>Customer</h3>${cu ? `<div class="kcu"><span class="cav ${ty === 'Wholesale' ? 'w' : 'p'}">${h(ini2(cu.name))}</span><div class="ccn"><b>${h(cu.name)}</b><small>${h(ty || 'No type')} · <span dir="ltr">${h(cu.phone || 'No phone')}</span></small></div>${BG[ty] ? `<img class="ccb" src="${BG[ty]}" alt="${ty}">` : ''}</div>` : '<p class="muted" style="margin:0">No customer chosen yet.</p>'}
      <div class="klinks"><button type="button" data-kpick>${cu ? 'Change customer' : 'Choose customer'} ▾</button><button type="button" data-knew>+ New contact</button></div>
      ${PICK ? `<div class="kpick"><input id="kPq" type="search" placeholder="Search name, phone or city" value="${h(PQ)}" autocomplete="off"><ul>${list.map(c => `<li><button type="button" data-kc="${c.id}"><span>${h(c.name)}</span><small dir="ltr">${h(c.phone || '')}</small></button></li>`).join('') || '<li class="muted" style="padding:10px">No contacts match.</li>'}</ul></div>` : ''}</div>
     <div class="kbox"><h3>Summary</h3><dl class="ksum"><dt>Designs</dt><dd>${dOpen}</dd><dt>Pieces</dt><dd>${n}</dd><dt>Total</dt><dd>${allP ? '$' + Math.round(total).toLocaleString('en-US') : 'Price on request'}</dd></dl>
      ${missing.length ? `<p class="kwarn">⚠ ${missing.length} piece${missing.length === 1 ? '' : 's'} need${missing.length === 1 ? 's' : ''} a size (${h(missing.map(c => c.sku).join(', '))})</p>` : ''}
      <p class="kgold">Prices follow the day's gold price (${rates.gold ? '$' + Number(rates.gold).toFixed(2) : '$—'} / g today). The order is saved as “New request” in Orders.</p>
      <div class="kbtns"><button type="button" class="btn kgo" data-kall${n ? '' : ' disabled'}>Create order for all · ${pcs(n)}</button><button type="button" class="btn kwa" data-kwa>${WAI2}Send to customer on WhatsApp</button><button type="button" class="btn" data-kcat>Add to customer's catalogue link</button></div>
      ${MSG ? `<p class="kmsg ${MSG.k}">${MSG.t}</p>` : ''}</div></aside></div>`
    : `<div class="kempty" style="margin-top:22px">${MSG ? `<p class="kmsg ${MSG.k}" style="margin:0 0 10px">${MSG.t}</p>` : ''}The cart is empty.<br>Press “+ Add to cart” on a piece in Inventory or Catalogue.</div>`);
  gemPlus(root.querySelector('.kogem')); totCalc(root.querySelector('.kopt'));
  const need = CART.map(c => full(c).photo_path).filter(p => p && ALx.photo && !ALx.photo(p));
  if (need.length && ALx.signPhotos && !cartPage._s) { cartPage._s = 1; ALx.signPhotos(need).then(() => { cartPage._s = 0; if (document.getElementById('cartRoot')) cartPage(); }); }
};
const say = (t, k) => { MSG = {t, k: k || 'bad'}; cartPage(); };
const check = lines => {
  { const nc = lines.filter(c => !lineCust(c)); if (nc.length) return 'Choose the customer for ' + nc.map(c => c.sku).join(', ') + '.'; }
  const nm = lines.filter(c => !(c.metal || full(c).karat)); if (nm.length) return 'Choose the metal for ' + nm.map(c => c.sku).join(', ') + ' (✎ Order details).';   // Dec 18 (Albert): "Metal it must"
  const nc = lines.filter(c => !(c.colour || full(c).color)); if (nc.length) return 'Choose the colour for ' + nc.map(c => c.sku).join(', ') + ' (✎ Order details).';   // Dec 18 (Albert): "color and size as well"
  const m = lines.filter(c => needSize(c) && !c.size); if (m.length) { MISS = new Set(m.map(c => CART.indexOf(c))); return 'Choose a size for ' + m.map(c => c.sku).join(', ') + '.'; }
  return '';
};
const reqOf = c => ({sku: c.sku, qty: c.qty, size: c.size || '', metal: c.metal || '', colour: c.colour || '', supplier: c.supplier || '', weight: c.weight || '', price: c.price || '', fee: c.fee || '', kp: c.kp || '', pure: c.pure || '', loss: c.loss || '', gem: c.gem || '', added: c.added || '', ref: c.ref || '', note: c.note || ''});
/* Dec 18 (Albert): every code gets its own order number */
const createOrder = async lines => {
  const why = check(lines); if (why) return say(why);
  const ALx = A(), made = [];
  for (const c of lines) {
    const p = Number(c.price !== undefined && c.price !== '' ? c.price : full(c).price) || 0;
    const cu = lineCust(c), rec = {customer_id: cu.id, status: 'New request', source: 'cart', description: c.sku, notes: NOTE || null, request: [reqOf(c)], total: p > 0 ? p * c.qty : 0};
    const {data, error} = c.req ? await ALx.sb.from('orders').update({customer_id: cu.id, total: rec.total, notes: rec.notes}).eq('id', c.req).select('id').single() : await ALx.sb.from('orders').insert(rec).select('id').single();   /* a catalogue request keeps its own number */
    if (error) { save2(); sync(); await ALx.load('orders'); return say((made.length ? `Created ${made.map(n => '#' + n).join(', ')}, then stopped. ` : '') + 'Could not create the order: ' + error.message); }
    c.order = data.id; made.push(data.id);   /* ordered rows stay in the Cart with their order number */
    { const it = full(c), ln = {order_id: data.id, item_id: it && it.id ? it.id : null, kind: 'custom', description: [c.sku, c.metal, c.colour].filter(Boolean).join(' · ').slice(0, 300), size: c.size || null, qty: c.qty || 1, price: p > 0 ? p : 0, status: 'New request'}; const r2 = await ALx.sb.from('order_lines').insert(ln); if (r2.error) console.warn('order line', r2.error); }   /* Dec 19 (Albert): a Cart order also shows on the Orders board */
  }
  if (!CART.some(c => !c.order)) NOTE = ''; MISS = new Set(); save2(); sync();
  await ALx.load('orders');
  say(`${made.length === 1 ? 'Order' : 'Orders'} ${made.map(n => '#' + n).join(', ')} created ✓ <a href="#orders">Open Orders</a>`, 'ok');
};
document.addEventListener('change', e => { if (e.target.matches && e.target.matches('#cartRoot [data-kom]')) { const b = e.target.closest('.kopt'), l = b.querySelector('[data-kplbl]'), kp = b.querySelector('[data-kokp]'); if (l) l.textContent = (e.target.value || 'Metal') + ' price'; if (kp && kp.hasAttribute('data-auto')) kp.value = kpAuto(e.target.value, b.querySelector('[data-kopure]').value); } });
document.addEventListener('input', e => { if (!e.target.matches) return; if (e.target.matches('#cartRoot [data-kokp], #cartRoot [data-kopure]')) e.target.removeAttribute('data-auto');
  if (e.target.matches('#cartRoot [data-kopure]')) { const b = e.target.closest('.kopt'), kp = b.querySelector('[data-kokp]'); if (kp && kp.hasAttribute('data-auto')) kp.value = kpAuto(b.querySelector('[data-kom]').value, e.target.value); } });
document.addEventListener('focusout', e => { if (e.target && e.target.matches && e.target.matches('#cartRoot [data-kogl]') && e.target.value.trim()) e.target.value = pct(e.target.value); });
document.addEventListener('focusin', e => { const x = e.target; if (!x || !x.matches || !x.matches('#cartRoot [data-kor], #cartRoot [data-kf="ref"]')) return; x.dataset.prev = x.value; x.dataset.ph = x.placeholder; if (x.value) { x.placeholder = x.value; x.value = ''; } });   /* Dec 19 (Albert): clicking a Ref shows the whole contact list, the old name stays until you pick another */
document.addEventListener('focusout', e => { const x = e.target; if (!x || !x.matches || !x.matches('#cartRoot [data-kor], #cartRoot [data-kf="ref"]') || x.dataset.prev == null) return; if (!x.value.trim()) x.value = x.dataset.prev; x.placeholder = x.dataset.ph || ''; delete x.dataset.prev; });
document.addEventListener('focusout', e => { const x = e.target; if (x && x.matches && x.matches('#cartRoot [data-kog="ct"]') && x.value.trim()) x.value = ct2(x.value); if (x && x.matches && x.matches('#cartRoot [data-kowt], #cartRoot [data-kowt2], #cartRoot [data-kotot2], #cartRoot [data-kopr], #cartRoot [data-kofx], #cartRoot [data-koest], #cartRoot [data-kokp], #cartRoot [data-kopure], #cartRoot [data-kog="cost"], #cartRoot [data-kog="ctp"], #cartRoot [data-kog="inl"]') && x.value.trim()) x.value = pr2(x.value); if (x && x.matches && x.matches('#cartRoot [data-kofee]') && x.value.trim()) x.value = pr2(x.value).replace(/\.00$/, ''); });
document.addEventListener('click', async e => {
  if (!e.target.closest('#cartRoot')) return;
  /* Dec 18 (Albert): Order on/off switch. On = create the order; off = cancel it (stays in Orders as Cancelled) */
  /* Dec 18 (Albert): 3-step switch. Grey = not ordered → green = ordered (creates the order) → gold = received (status Received) → click again = cancel */
  const t3 = e.target.closest('[data-k3]'); if (t3) { const tr0 = t3.closest('tr[data-ix]'), c = CART[tr0 ? +tr0.dataset.ix : -1]; if (!c) return;
    if (!c.order) return createOrder([c]);
    if (!c.recv) { await A().sb.from('order_lines').update({status: 'Received'}).eq('order_id', c.order).neq('status', 'Cancelled'); const {error} = await A().sb.from('orders').update({status: 'Received'}).eq('id', c.order); if (error) return say('Could not update order #' + c.order + ': ' + error.message);
      c.recv = true; save2(); A().load('orders'); return say(`Order #${c.order} received ✓`, 'ok'); }
    if (!confirm(`Cancel order #${c.order}? It stays in Orders marked "Cancelled".`)) return;
    const no = c.order; await A().sb.from('order_lines').update({status: 'Cancelled'}).eq('order_id', no); const {error} = await A().sb.from('orders').update({status: 'Cancelled'}).eq('id', no);
    if (error) return say('Could not cancel order #' + no + ': ' + error.message);
    delete c.order; delete c.recv; save2(); sync(); A().load('orders'); return say(`Order #${no} cancelled`, 'ok'); }
  const tr = e.target.closest('tr[data-ix]'), ix = tr ? +tr.dataset.ix : -1;
  if (e.target.closest('[data-kback]')) { if (history.length > 1) history.back(); else location.hash = '#inventory'; return; }
  if (e.target.closest('[data-kclr]')) { if (confirm(`Remove all ${CART.length} rows from the shared cart, for the whole team? (Orders already created stay in Orders.)`)) { CART = []; NOTE = ''; MISS = new Set(); MSG = null; save2(); sync(); cartPage(); } return; }
  const q = e.target.closest('[data-kq]'); if (q && ix >= 0 && !CART[ix].order) { CART[ix].qty = Math.min(20, Math.max(1, CART[ix].qty + +q.dataset.kq)); save2(); sync(); return cartPage(); }
  if (e.target.closest('[data-krm]') && ix >= 0) { CART.splice(ix, 1); OPT = -1; MISS = new Set(); save2(); sync(); return cartPage(); }
  { const dp = e.target.closest('#cartRoot [data-kopdt]'); if (dp && dp.showPicker) { try { dp.showPicker(); } catch (er) {} } }
  { const rc = e.target.closest('#cartRoot [data-korcv]'); if (rc) { const on = !rc.classList.contains('on'); rc.classList.toggle('on', on); rc.setAttribute('aria-pressed', String(on)); rc.title = on ? 'Received' : 'Not received yet'; if (on) { const d = rc.closest('.kopc') && rc.closest('.kopc').querySelector('[data-kopdt]'); if (d && !d.value) { const t = new Date(); d.value = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); } } return; } }   /* Dec 19 (Albert): Received switch per piece */
  if (e.target.closest('[data-kvall]')) { if (!CART.length) return say('The cart is empty.'); const pa = !!e.target.closest('[data-kpall]');   /* Dec 19 (Albert): 👁 next to Action = one order sheet with every line */
    const pc = x => { const n = parseFloat(String(x == null ? '' : x)); return isFinite(n) && String(x).trim() !== '' ? (+n.toFixed(2)) + '%' : ''; };
    const blocks = CART.map((c, ix) => { const i = full(c), tr = document.querySelector(`#cartRoot tr[data-ix="${ix}"]`), img = tr ? tr.querySelector('img') : null, dt = c.added ? new Date(c.added).toLocaleDateString('en-GB', {day: '2-digit', month: 'short', year: 'numeric'}) : '';
      const rows = [['Metal', c.metal || ''], ['Colour', c.colour || ''], ['Ref', c.ref || ''], ['Size', c.size || ''], ['Supplier', c.supplier || ''], ['Est Weight', c.weight ? pr2(c.weight) + ' g' : ''], ['Fix Price', c.fix ? pr2(c.fix) + '$' : ''], ['Loss', pc(c.loss)], ['Labour', c.fee ? String(pr2(c.fee)).replace(/\.00$/, '') + '$' : ''], ...((c.gem || []).map((g, n, all) => [all.length > 1 ? 'Gem ' + (n + 1) : 'Gem', gemTxt(g)])), ['Qty', String(c.qty || 1)]];
      return `<div class="it"><div class="hd"><b>${h(i.sku)} · ${h(i.category || '')}</b><span>${[c.order ? 'Order #' + h(ono(c.order)) : '', h(dt)].filter(Boolean).join(' · ')}</span></div><div class="bd"><div class="ph">${img ? `<img src="${img.currentSrc || img.src}">` : ''}</div><table>${rows.map(r => `<tr><td>${r[0]}</td><td>${h(r[1] || '—')}</td></tr>`).join('')}</table></div>${c.note ? `<div class="nt">Notes: ${h(c.note)}</div>` : ''}</div>`; }).join('');
    const w = window.open('', '_blank', 'width=720,height=900'); if (!w) return say(pa ? 'Allow pop-ups for this site to print.' : 'Allow pop-ups for this site to see the order sheet.');
    w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Cart · ${CART.length} line${CART.length === 1 ? '' : 's'}</title><style>
      html,body{margin:0}body{font:13px Inter,Arial,sans-serif;color:#1E2320;background:#fff}.pg{width:182mm;margin:0 auto;padding:10mm 0}@media print{.pg{padding:0}}h1{font:700 26px Georgia,serif;letter-spacing:.12em;margin:0}.sub{font-size:11px;letter-spacing:.3em;margin:2px 0 22px}
      .it{margin-bottom:18px;break-inside:avoid}.hd{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #1E2320;padding-bottom:10px;margin-bottom:18px}.hd b{font-size:18px}
      .bd{display:flex;gap:24px;align-items:flex-start}.ph{width:200px;height:200px;border:1px solid #ccc;display:flex;align-items:center;justify-content:center;flex:none;box-sizing:border-box}.ph img{max-width:90%;max-height:90%}
      table{border-collapse:collapse;flex:0 0 58%}td{border-bottom:1px solid #ddd;padding:5px 6px}td:first-child{color:#666;width:110px}.nt{margin-top:12px;font-size:12px;color:#666}@page{size:A4;margin:14mm}@media print{body{margin:0}}</style></head><body>
      <div class="pg"><h1>ALBERT LEBAR</h1><div class="sub">JEWELLERY</div>${blocks}</div>
      <script>(function(){var f=function(){document.querySelectorAll('.bd').forEach(function(b){var t=b.querySelector('table'),p=b.querySelector('.ph');if(t&&p){var room=b.getBoundingClientRect().width-t.getBoundingClientRect().width-24,x=Math.round(Math.min(t.getBoundingClientRect().height,room))+'px';p.style.width=x;p.style.height=x;}});};f();var fit=function(){var g=document.querySelector('.pg');g.style.zoom='';f();var max=1010,hh=g.scrollHeight;if(hh>max)g.style.zoom=(max/hh).toFixed(3);};fit();window.addEventListener('load',fit);window.addEventListener('beforeprint',fit);})()<\/script>${pa ? '<script>window.onload=()=>{setTimeout(()=>{window.print();},300)}<\/script>' : ''}</body></html>`);
    w.document.close(); return; }
  if (e.target.closest('[data-krv]') && ix >= 0) { const prev = OPT; OPT = ix; loadSups(); cartPage(); totCalc(document.querySelector('#cartRoot .kopt')); const vb = document.querySelector('#cartRoot [data-koview]'); if (vb) vb.click(); OPT = prev; cartPage(); if (OPT >= 0) totCalc(document.querySelector('#cartRoot .kopt')); return; }   /* Dec 19 (Albert): 👁 on the Cart row opens the order sheet */
  if (e.target.closest('[data-kopt]') && ix >= 0) { OPT = OPT === ix ? -1 : ix; loadSups(); cartPage(); totCalc(document.querySelector('#cartRoot .kopt')); const f = document.querySelector('#cartRoot [data-kom]'); if (f) f.focus(); return; }
  if (e.target.closest('[data-kogadd]')) { const r0 = e.target.closest('.kogr'), r = r0.cloneNode(true);
    r.querySelectorAll('input').forEach(x => { x.value = x.dataset.kog === 'stone' ? 'Diamond' : ''; }); if (!r.querySelector('[data-kogx]')) r.insertAdjacentHTML('beforeend', '<button type="button" class="kogx" data-kogx title="Remove this stone" aria-label="Remove this stone">✕</button>');
    r0.after(r); gemPlus(r.closest('.kogem')); r.querySelector('[data-kog="shape"]').focus(); return; }
  if (e.target.closest('[data-kogon]')) { const b0 = e.target.closest('[data-kogon]'), g0 = b0.closest('.kopt').querySelector('.kogem'); if (g0) { g0.hidden = false; gemPlus(g0); const f = g0.querySelector('input'); if (f) f.focus(); } b0.remove(); return; }
  if (e.target.closest('[data-kogx]')) { const g0 = e.target.closest('.kogem'); e.target.closest('.kogr').remove(); gemPlus(g0); return; }
  if (e.target.closest('[data-kocx]')) { OPT = -1; return cartPage(); }
  /* Dec 18 (Albert): print the order details shown in the window (what is in the boxes now) */
  if (e.target.closest('[data-koprt], [data-koview]') && OPT >= 0 && CART[OPT]) { const pv = !!e.target.closest('[data-koview]'), box = e.target.closest('.kopt'), c = CART[OPT], i = full(c), v = q => { const el = box.querySelector(q); return el ? el.value.trim() : ''; };
    const img = box.querySelector('.kopi img'), dt = c.added ? new Date(c.added).toLocaleDateString('en-GB', {day: '2-digit', month: 'short', year: 'numeric'}) : '';
    const rows = [['Metal', v('[data-kom]')], ['Colour', v('[data-koc]')], ['Ref', v('[data-kor]')], ['Size', v('[data-kos]')], ['Supplier', v('[data-kosp]')], ['Est Weight', v('[data-kowt]') ? v('[data-kowt]') + ' g' : ''], ['Fix Price', v('[data-kofx]') ? v('[data-kofx]').replace(/\$$/, '') + '$' : ''], ['Loss', v('[data-kogl]') ? (/%$/.test(v('[data-kogl]')) ? v('[data-kogl]') : v('[data-kogl]') + '%') : ''], ['Labour', v('[data-kofee]') ? v('[data-kofee]').replace(/\.00$/, '') + '$' : ''], ...[...box.querySelectorAll('.kogem:not([hidden]) .kogr')].map((r, n, all) => { const g = {}; r.querySelectorAll('[data-kog]').forEach(x => { g[x.dataset.kog] = x.value.trim(); }); return [all.length > 1 ? 'Gem ' + (n + 1) : 'Gem', gemTxt(g)]; }), ['Qty', String(c.qty || 1)]];
    const w = window.open('', '_blank', 'width=720,height=900'); if (!w) return say(pv ? 'Allow pop-ups for this site to see the order sheet.' : 'Allow pop-ups for this site to print.');
    w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Order ${c.order ? '#' + h(c.order) : h(i.sku)}</title><style>
      body{font:14px Inter,Arial,sans-serif;color:#1E2320;margin:32px}h1{font:700 26px Georgia,serif;letter-spacing:.12em;margin:0}.sub{font-size:11px;letter-spacing:.3em;margin:2px 0 22px}
      .hd{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #1E2320;padding-bottom:10px;margin-bottom:18px}.hd b{font-size:18px}
      .bd{display:flex;gap:24px;align-items:flex-start}.ph{width:200px;height:200px;border:1px solid #ccc;display:flex;align-items:center;justify-content:center;flex:none;box-sizing:border-box}.ph img{max-width:90%;max-height:90%}
      table{border-collapse:collapse;flex:1}td{border-bottom:1px solid #ddd;padding:8px 6px}td:first-child{color:#666;width:110px}.nt{margin-top:22px;font-size:12px;color:#666}@page{margin:14mm}</style></head><body>
      <h1>ALBERT LEBAR</h1><div class="sub">JEWELLERY</div>
      <div class="hd"><b>${h(i.sku)} · ${h(i.category || '')}</b><span>${[c.order ? 'Order #' + h(ono(c.order)) : '', h(dt)].filter(Boolean).join(' · ')}</span></div>
      <div class="bd"><div class="ph">${img ? `<img src="${img.currentSrc || img.src}">` : ''}</div><table>${rows.map(r => `<tr><td>${r[0]}</td><td>${h(r[1] || '—')}</td></tr>`).join('')}</table></div>
      ${c.note ? `<div class="nt">Notes: ${h(c.note)}</div>` : ''}
      <script>(function(){var f=function(){var t=document.querySelector('table'),p=document.querySelector('.ph');if(t&&p){var x=Math.round(t.getBoundingClientRect().height)+'px';p.style.width=x;p.style.height=x;}};f();window.addEventListener('load',f);})()<\/script>${pv ? '' : '<script>window.onload=()=>{setTimeout(()=>{window.print();},300)}<\/script>'}</body></html>`);
    w.document.close(); return; }
  if (e.target.closest('[data-kosv]') && OPT >= 0 && CART[OPT]) { const box = e.target.closest('.kopt'), c = CART[OPT];
    /* Dec 18 (Albert): "Metal it must", "color and size as well" – no save without metal, colour and (for rings, bracelets, bangles) size */
    { const need = [['[data-kom]', 'Choose the metal (18k, 14k…)'], ['[data-koc]', 'Choose the colour'], ...(needSize(c) ? [['[data-kos]', 'Type the size']] : [])];
      for (const [q, t] of need) { const m = box.querySelector(q); if (m && !m.value.trim()) { m.classList.add('kbad'); m.setCustomValidity(t); m.reportValidity(); m.focus(); const ok = () => { if (m.value.trim()) { m.classList.remove('kbad'); m.setCustomValidity(''); } }; m.addEventListener('change', ok); m.addEventListener('input', ok); return; } } }
    c.metal = box.querySelector('[data-kom]').value || ''; c.colour = box.querySelector('[data-koc]').value || '';  c.price = pr2(box.querySelector('[data-kopr]').value); c.priceAuto = box.querySelector('[data-kopr]').hasAttribute('data-auto'); c.fee = pr2(box.querySelector('[data-kofee]').value); c.loss = pr2(box.querySelector('[data-kogl]').value); { const q = box.querySelector('[data-koqty]'); if (q) { const n = Math.round(parseFloat(q.value)); c.qty = isFinite(n) ? Math.min(20, Math.max(1, n)) : (c.qty || 1); } }   /* Dec 19 (Albert): Qty in Order details */ { const q2 = box.querySelector('[data-koqty2]'); if (q2) { const n = Math.round(parseFloat(q2.value)); c.qty2 = isFinite(n) ? Math.min(99, Math.max(0, n)) : ''; c.qty2Auto = q2.hasAttribute('data-auto'); } }   /* Dec 19 (Albert): second Qty after Supplier */ { const w2 = box.querySelector('[data-kowt2]'); if (w2) c.wt2 = w2.value.trim() ? pr2(w2.value.trim().replace(',', '.').slice(0, 10)) : ''; }   /* Dec 19 (Albert): actual Weight on the second line */ { const t2 = box.querySelector('[data-kotot2]'); if (t2) { c.tot2 = t2.value.trim() ? pr2(t2.value.trim().replace(',', '.').slice(0, 12)) : ''; c.tot2Auto = t2.hasAttribute('data-auto'); } }   /* Dec 19 (Albert): second-line Total (formula to come) */ c.pieces = [...box.querySelectorAll('.kopc')].map(r => { const g = q => { const e = r.querySelector(q); return e ? e.value.trim() : ''; }, t = r.querySelector('[data-kotot2]'); const rf = r.querySelector('[data-kor]'), rc = r.querySelector('[data-korcv]'); return {date: g('[data-kopdt]'), recv: !!(rc && rc.classList.contains('on')), refAuto: !!(rf && rf.hasAttribute('data-auto')), ref: g('[data-kor]').slice(0, 60), supplier: g('[data-kosp]'), wt: g('[data-kowt2]') ? pr2(g('[data-kowt2]').replace(',', '.')) : '', fix: g('[data-kofx]') ? pr2(g('[data-kofx]').replace(',', '.')) : '', tot: g('[data-kotot2]') ? pr2(g('[data-kotot2]').replace(',', '.')) : '', totAuto: !!(t && t.hasAttribute('data-auto'))}; });   /* Dec 19 (Albert): one line per piece */ { const es = box.querySelector('[data-koest]'); if (es) { c.est = es.value.trim() ? pr2(es.value.trim().replace(',', '.').slice(0, 12)) : ''; c.estAuto = es.hasAttribute('data-auto'); } }   /* Dec 19 (Albert): Estimate cost */ { const l2 = box.querySelector('[data-kogl2]'); if (l2) c.loss2 = l2.value.trim(); }   /* Dec 19 (Albert): Diff Loss (calculated, kept for reference) */ { const kp = box.querySelector('[data-kokp]'), pu = box.querySelector('[data-kopure]'); c.kp = kp.hasAttribute('data-auto') ? '' : pr2(kp.value); c.pure = pu.hasAttribute('data-auto') ? '' : pr2(pu.value); } c.weight = pr2(box.querySelector('[data-kowt]').value.trim().replace(',', '.').slice(0, 10));   /* Dec 18 (Albert): weight with 2 decimals */ { const fx = box.querySelector('[data-kofx]'); if (fx) c.fix = fx.value.trim() ? pr2(fx.value.trim().replace(',', '.').slice(0, 12)) : ''; }   /* Dec 19 (Albert): Fix rate */ c.gem = box.querySelector('.kogem[hidden]') ? [] : [...box.querySelectorAll('.kogr')].map(r => { const g = {}; r.querySelectorAll('[data-kog]').forEach(x => { g[x.dataset.kog] = x.dataset.kog === 'ct' ? ct2(x.value) : ['cost', 'ctp', 'inl'].includes(x.dataset.kog) ? pr2(x.value) : x.value.trim().slice(0, 24); }); return g; }).filter(g => Object.values(g).some(Boolean)); c.supplier = box.querySelector('[data-kosp]').value || ''; c.size = box.querySelector('[data-kos]').value.trim().slice(0, 20);
    if (c.order) { const {data: od} = await A().sb.from('orders').select('request').eq('id', c.order).maybeSingle(); let rq = Array.isArray(od && od.request) ? od.request.slice() : []; const k = rq.findIndex(x => x && x.sku === c.sku); if (k >= 0) rq[k] = reqOf(c); else rq.push(reqOf(c));
      const pr = Number(c.price) || 0, upd = {request: rq}; if (rq.length === 1) upd.total = pr * (c.qty || 1); const {error} = await A().sb.from('orders').update(upd).eq('id', c.order); if (error) return say('Could not update order #' + c.order + ': ' + error.message);
      /* Dec 24 (Albert): once a supplier is chosen, a new order moves to Confirmed on the Orders board */
      let moved = false; if (supOf(c)) { const r2 = await A().sb.from('order_lines').update({status: 'Confirmed'}).eq('order_id', c.order).eq('status', 'New request').select('id'); moved = !r2.error && (r2.data || []).length > 0; }
      A().load('orders'); MSG = {t: `Order #${c.order} updated ✓${moved ? ' · moved to Confirmed (supplier: ' + supOf(c) + ')' : ''}`, k: 'ok'}; }
    OPT = -1; MISS = new Set(); save2(); sync(); return cartPage(); }
  if (e.target.closest('[data-kord]') && ix >= 0 && !CART[ix].order) return createOrder([CART[ix]]);
  if (e.target.closest('[data-kall]')) return createOrder(CART.filter(c => !c.order));
  if (e.target.closest('[data-kpick]')) { PICK = !PICK; cartPage(); const i = document.getElementById('kPq'); if (i) i.focus(); return; }
  if (e.target.closest('[data-knew]')) { A().openForm('customers'); return; }
  const kc = e.target.closest('[data-kc]'); if (kc) { CUST = +kc.dataset.kc; PICK = false; PQ = ''; MSG = null; save2(); return cartPage(); }
  if (e.target.closest('[data-kwa]')) {
    const cu = custOf(); if (!cu) return say('Choose a customer first.'); const wa = waNum2(cu.phone); if (!wa) return say('This customer has no phone number.');
    const txt = `Hi ${cu.name}, here are the pieces we prepared for you:\n` + CART.map(c => { const i = full(c); return `${c.sku} · ${i.category || ''}${c.metal ? ' · ' + c.metal : ''}${c.colour ? ' · ' + c.colour : ''} · qty ${c.qty}${c.size ? ' · size ' + c.size : ''}`; }).join('\n');
    window.open('https://wa.me/' + wa + '?text=' + encodeURIComponent(txt), '_blank', 'noopener'); return;
  }
  if (e.target.closest('[data-kcat]')) {
    const cu = custOf(); if (!cu) return say('Choose a customer first.');
    const ALx = A(); const {data: cc} = await ALx.sb.from('customer_catalogues').select('id,items,expires_at,show_prices').eq('customer_id', cu.id).maybeSingle();
    if (!cc || !cc.expires_at || new Date(cc.expires_at) <= new Date()) return say(`This customer has no catalogue link. <button type="button" class="btn" data-mk="${cu.id}" style="margin-left:8px">Create catalogue</button>`);
    const have = new Set((cc.items || []).map(x => x.sku)), add = CART.filter(c => !have.has(c.sku));
    if (!add.length) return say('All these pieces are already in ' + h(cu.name) + "'s catalogue.", 'ok');
    const paths = add.map(c => full(c).photo_path).filter(Boolean), long = {};
    if (paths.length) { const {data: su} = await ALx.sb.storage.from('item-photos').createSignedUrls(paths, 60 * 60 * 24 * 365); (su || []).forEach(x => { if (x.signedUrl) long[x.path] = x.signedUrl; }); }
    const snapC = add.map(c => { const i = full(c); return {sku: i.sku, title: title(i), metal: metal(i), stones: i.stones || '', size: i.size || '', price: cc.show_prices && Number(i.price) > 0 ? Number(i.price) : null, photo: long[i.photo_path] || null}; });
    const {error} = await ALx.sb.from('customer_catalogues').update({items: [...(cc.items || []), ...snapC], updated_at: new Date().toISOString()}).eq('id', cc.id);
    if (error) return say('Could not update the catalogue: ' + error.message);
    return say(`${add.length} piece${add.length === 1 ? '' : 's'} added to ${h(cu.name)}'s catalogue link ✓`, 'ok');
  }
});
document.addEventListener('change', e => { const s = e.target.closest('#cartRoot [data-ksz]'); if (!s) return; const ix = +s.closest('tr').dataset.ix; CART[ix].size = s.value; save2(); cartPage(); });
document.addEventListener('input', e => {
  if (!e.target.closest('#cartRoot')) return;
  if (e.target.id === 'kNote') { NOTE = e.target.value.slice(0, 1000); save2(); return; }
  if (e.target.id === 'kPq') { PQ = e.target.value; const pos = e.target.selectionStart; cartPage(); const i = document.getElementById('kPq'); if (i) { i.focus(); i.setSelectionRange(pos, pos); } return; }
  { const k = e.target.closest('[data-kcust]'); if (k) { const ix = +k.closest('tr').dataset.ix, nm = k.value.trim().toLowerCase(), m = ((A().customers && A().customers()) || []).find(x => (x.name || '').trim().toLowerCase() === nm); if (m) { CART[ix].cust = m.id; k.classList.remove('bad'); save2(); } else if (!nm) { delete CART[ix].cust; save2(); } return; } }
  const f = e.target.closest('[data-kf]'); if (f) { const ix = +f.closest('tr').dataset.ix; CART[ix][f.dataset.kf] = f.value; save2(); if (f.dataset.kf === 'ref' && ix === OPT) document.querySelectorAll('#cartRoot .kopc [data-kor][data-auto]').forEach(x => { x.value = f.value; }); }
});
window.addEventListener('al:cart', () => { MSG = null; MISS = new Set(); sync(); cartPage(); });
const view = document.getElementById('view');
if (view) { new MutationObserver(hook).observe(view, {childList: true}); new MutationObserver(invCards).observe(view, {childList: true, subtree: true}); }
hdrCart(); addEventListener('hashchange', () => { const hc = document.getElementById('hcart'); if (hc) hc.classList.toggle('on', location.hash === '#cart'); });
hook();
})();
