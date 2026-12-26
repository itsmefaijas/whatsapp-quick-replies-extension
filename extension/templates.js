/* Reply template logic shared by the popup and the options page. Browser: window.QR. Node: require('./templates.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.QR = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var DEFAULTS = [
    { title: 'Greeting', text: 'Hello {name}, thank you for your message. How can I help you today?' },
    { title: 'Greeting (Arabic)', text: 'مرحباً {name}، شكراً لتواصلك معنا. كيف أقدر أساعدك؟' },
    { title: 'Opening hours', text: 'We are open Saturday to Thursday, 9:00 to 21:00, and Friday from 16:00.' },
    { title: 'Order received', text: 'Thank you {name}! We received your order on {date} and will confirm the delivery time soon.' },
    { title: 'Payment details', text: 'You can pay by bank transfer or cash on delivery. Please send a screenshot after paying.' },
    { title: 'Location', text: 'Here is our location on the map: ' },
    { title: 'Follow up', text: 'Hi {name}, just checking whether you had a chance to look at our quotation. Happy to answer any questions.' },
    { title: 'Thanks', text: 'Thank you for choosing us, {name}. Have a great day!' }
  ];
  function pad(n) { return ('0' + n).slice(-2); }
  /** replace {name} {date} {time} {day} and any custom {key}; unknown keys stay as typed */
  function fill(text, vars, now) {
    now = now || new Date(); vars = vars || {};
    var base = { date: now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()), time: pad(now.getHours()) + ':' + pad(now.getMinutes()), day: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][now.getDay()] };
    return String(text).replace(/\{(\w+)\}/g, function (m, k) { var v = vars[k] != null && String(vars[k]).trim() !== '' ? vars[k] : base[k]; return v != null ? String(v) : k === 'name' ? '' : m; }).replace(/ +([,!.،])/g, '$1').replace(/\s{2,}/g, ' ').trim();
  }
  function vars(text) { var s = {}, out = []; String(text).replace(/\{(\w+)\}/g, function (m, k) { if (!s[k] && ['date', 'time', 'day'].indexOf(k) < 0) { s[k] = 1; out.push(k); } }); return out; }
  function search(list, q) { q = (q || '').trim().toLowerCase(); return list.map(function (t, i) { return Object.assign({ index: i }, t); }).filter(function (t) { return !q || (t.title + ' ' + t.text).toLowerCase().indexOf(q) >= 0; }); }
  /** clean imported data; throws on bad shape */
  function clean(data) {
    var list = Array.isArray(data) ? data : data && Array.isArray(data.templates) ? data.templates : null; if (!list) throw new Error('Not a templates file');
    return list.filter(function (t) { return t && typeof t.text === 'string' && t.text.trim(); }).slice(0, 500).map(function (t) { return { title: String(t.title || t.text).slice(0, 60).trim(), text: String(t.text).slice(0, 4000) }; });
  }
  return { DEFAULTS: DEFAULTS, fill: fill, vars: vars, search: search, clean: clean };
});
