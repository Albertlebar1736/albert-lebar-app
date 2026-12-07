/* Frozen top band (Albert, Dec 5). Measures the header and stacks the breadcrumb and page title right under it.
   Styles are in theme.css. Dec 7: phones keep the whole band on screen too, same as desktop. */
(() => {
  const header = document.querySelector('#appScreen > header');
  const view = document.getElementById('view');
  if (!header || !view) return;
  const top = header.querySelector('.top');
  const phone = matchMedia('(max-width: 600px)');
  const root = document.documentElement.style;
  const parts = () => [...view.children].filter(el => el.matches('.kick, .crumb, .phead'));

  const place = () => {
    root.setProperty('--al-top-h', (top ? top.offsetHeight : 0) + 'px');
    let y = header.offsetHeight;
    parts().forEach(el => {
      el.style.top = y + 'px';
      y += el.offsetHeight;
    });
  };

  const sizes = new ResizeObserver(place);
  sizes.observe(header);
  const watch = () => { parts().forEach(el => sizes.observe(el)); place(); };
  new MutationObserver(watch).observe(view, {childList: true});
  phone.addEventListener('change', place);
  window.addEventListener('resize', place);
  watch();
})();
