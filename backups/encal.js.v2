/* English calendar (Albert, Dec 12): every date, time and date+time field in the app uses the same
   English calendar (flatpickr, /vendor) instead of the browser's own picker, which follows the browser language.
   The field keeps its normal value (2026-12-14 / 10:30 / 2026-12-14T10:30), so the rest of the app is unchanged;
   people see "14 Dec 2026", "10:30" or "14 Dec 2026, 10:30". */
(() => {
  const css = document.createElement('style');
  css.textContent = `.flatpickr-calendar{font-family:Inter,system-ui,sans-serif;border-radius:14px;box-shadow:0 14px 40px rgba(15,42,58,.22)}
.flatpickr-calendar .flatpickr-day.selected,.flatpickr-calendar .flatpickr-day.selected:hover,.flatpickr-calendar .flatpickr-day.selected:focus,.flatpickr-calendar .flatpickr-day.startRange,.flatpickr-calendar .flatpickr-day.endRange{background:#2F5A3D;border-color:#2F5A3D;color:#fff}
.flatpickr-calendar .flatpickr-day.today{border-color:#9C814D}.flatpickr-calendar .flatpickr-day.today:hover{background:#f3efe4;color:#0F2A3A;border-color:#9C814D}
.flatpickr-months .flatpickr-month,.flatpickr-current-month .flatpickr-monthDropdown-months{font-weight:600;color:#0F2A3A}
span.flatpickr-weekday{color:#5b7385;font-weight:500}
.flatpickr-time input:hover,.flatpickr-time input:focus,.flatpickr-time .flatpickr-am-pm:hover{background:#eef5ee}
.flatpickr-wrapper{display:block;width:100%}
input.flatpickr-input.form-control[readonly]{cursor:pointer;background:#fff}`;
  document.head.appendChild(css);

  const OPT = {
    date: {dateFormat: 'Y-m-d', altFormat: 'j M Y'},
    time: {enableTime: true, noCalendar: true, dateFormat: 'H:i', altFormat: 'H:i', time_24hr: true, minuteIncrement: 15},
    'datetime-local': {enableTime: true, dateFormat: 'Y-m-d\\TH:i', altFormat: 'j M Y, H:i', time_24hr: true, minuteIncrement: 15}
  };
  const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');

  const init = el => {
    if (el._fp || !window.flatpickr) return;
    let o = OPT[(el.getAttribute('type') || '').toLowerCase()];
    if (!o) return;
    if (el.dataset.altFormat) o = Object.assign({}, o, {altFormat: el.dataset.altFormat});   /* Dec 19 (Albert): a field can ask for its own display, e.g. 18.12.26 */
    const inDlg = !!el.closest('dialog');
    const fp = window.flatpickr(el, Object.assign({
      altInput: true, allowInput: false, disableMobile: true, static: inDlg,
      locale: {firstDayOfWeek: 0},
      onChange: () => { el.dispatchEvent(new Event('input', {bubbles: true})); el.dispatchEvent(new Event('change', {bubbles: true})); }
    }, o, el.getAttribute('min') ? {minDate: el.getAttribute('min')} : {}, el.getAttribute('max') ? {maxDate: el.getAttribute('max')} : {}));
    el._fp = fp;
    /* Dec 15: the calendar's own hour / minute boxes must never block a form from saving (e.g. 08:08 with 15-minute steps) */
    [fp.hourElement, fp.minuteElement].forEach(x => { if (x) { x.setAttribute('step', 'any'); x.removeAttribute('required'); } });
    /* the alt field looks like the original one */
    if (fp.altInput) {
      fp.altInput.className = (el.className || '') + ' fp-alt';
      ['style', 'aria-label', 'placeholder'].forEach(a => { if (el.getAttribute(a)) fp.altInput.setAttribute(a, el.getAttribute(a)); });
      if (!fp.altInput.placeholder) fp.altInput.placeholder = o.noCalendar ? 'Select time' : o.enableTime ? 'Select date and time' : 'Select date';
      if (el.required) fp.altInput.required = true;
      if (el.disabled) fp.altInput.disabled = true;
      /* Dec 15: when the app turns the field on or off later (e.g. Catalogue expiration in Edit contact), the shown field follows */
      fp.altInput.hidden = el.hidden;
      new MutationObserver(() => { fp.altInput.disabled = el.disabled; fp.altInput.required = el.required; fp.altInput.hidden = el.hidden; }).observe(el, {attributes: true, attributeFilter: ['disabled', 'required', 'hidden']});
    }
    /* when the app sets or clears the value in code, the calendar follows */
    let busy = false;
    Object.defineProperty(el, 'value', {configurable: true,
      get() { return proto.get.call(el); },
      set(v) { proto.set.call(el, v); if (!busy && el._fp) { busy = true; try { el._fp.setDate(v || null, false); } finally { busy = false; } } }});
  };

  const scan = root => (root.querySelectorAll ? root.querySelectorAll('input[type="date"],input[type="time"],input[type="datetime-local"]') : []).forEach(init);
  const start = () => {
    scan(document);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) { if (n.matches && n.matches('input')) init(n); scan(n); } }))).observe(document.body, {childList: true, subtree: true});
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
