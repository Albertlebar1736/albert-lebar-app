/* ---------- Catalogue preview header: same as the customer catalogue (c.html) ---------- */
(() => {
const pv = document.getElementById('pvDlg');
if (!pv) return;
document.head.insertAdjacentHTML('beforeend', `<style>
#pvDlg header{background:transparent!important;padding:28px 20px 24px!important}
#pvDlg .pvlogo{font-weight:700;font-size:clamp(31px,5.4vw,40px)!important;line-height:1.1;color:#000;font-family:'Cormorant Garamond',Georgia,serif}
#pvDlg .pvtag{font-weight:500!important;letter-spacing:2px!important;color:#9C814D!important;margin:16px 0 0!important;line-height:1.4;font-size:12px}
#pvDlg .pvtag span{display:block;font-size:12px}#pvDlg .pvtag span+span{font-size:10px;margin-top:4px}
#pvDlg .pvrule{width:40px;height:1px;background:#9C814D;border:0;margin:18px auto}
#pvDlg .pvfor{font-weight:500;font-style:italic;font-size:clamp(22px,2.4vw,26px)!important;line-height:1.3;margin:0!important;color:#000}
#pvDlg main{padding-top:24px!important}
</style>`);
const fix = () => {
  const tag = pv.querySelector('header .pvtag');
  if (tag && !tag.querySelector('span')) {
    tag.innerHTML = '<span>Fine Jewellery</span><span>Diamond Exchange · Ramat Gan</span>';
    tag.insertAdjacentHTML('afterend', '<hr class="pvrule">');
  }
  const f = pv.querySelector('header .pvfor');
  if (f && /^Selected for /.test(f.textContent)) f.textContent = 'Exclusively ' + f.textContent;
};
new MutationObserver(fix).observe(pv, {childList: true});
})();
