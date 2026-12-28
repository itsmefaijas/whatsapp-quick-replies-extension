/* Reply template logic shared by the popup and the options page. Browser: window.QR. Node: require('./templates.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.QR = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var DEFAULTS = [
    { title: 'Greeting', text: '{greeting} {name}, thank you for your message. How can I help you today?', cat: 'Greetings', key: 'hi', fav: true },
    { title: 'Greeting (Arabic)', text: 'مرحباً {name}، شكراً لتواصلك معنا. كيف أقدر أساعدك؟', cat: 'Greetings', key: 'mar' },
    { title: 'Opening hours', text: 'We are open Saturday to Thursday, 9:00 to 21:00, and Friday from 16:00.', cat: 'Info', key: 'hours' },
    { title: 'Order received', text: 'Thank you {name}! We received your order on {date} and will confirm the delivery time soon.', cat: 'Orders', key: 'ord' },
    { title: 'Price', text: 'The price of {item} is {price}. Would you like me to reserve one for you?', cat: 'Orders', key: 'price' },
    { title: 'Payment details', text: 'You can pay by bank transfer or cash on delivery. Please send a screenshot after paying.', cat: 'Orders', key: 'pay' },
    { title: 'Location', text: 'Here is our location on the map: ', cat: 'Info', key: 'loc' },
    { title: 'Follow up', text: 'Hi {name}, just checking whether you had a chance to look at our quotation. Happy to answer any questions.', cat: 'Follow up', key: 'fu' },
    { title: 'Thanks', text: 'Thank you for choosing us, {name}. Have a great day!', cat: 'Greetings', key: 'ty' }
  ];
  var PACKS = {
    shop: { label: 'Shop', list: [
      { title: 'In stock', text: 'Yes {name}, {item} is in stock. Shall I keep one for you until {tomorrow}?', cat: 'Shop' },
      { title: 'Out of stock', text: 'Sorry {name}, {item} is out of stock right now. I will message you as soon as it is back.', cat: 'Shop' },
      { title: 'Delivery time', text: 'Delivery takes {days} working days. You will get a message when it is on the way.', cat: 'Shop' },
      { title: 'Return policy', text: 'You can return unused items within {days} days with the receipt.', cat: 'Shop' }] },
    restaurant: { label: 'Restaurant', list: [
      { title: 'Table booked', text: 'Your table for {people} is booked for {when}, {name}. See you soon!', cat: 'Restaurant' },
      { title: 'Menu', text: 'Here is our menu: {link}. Today\'s special is {special}.', cat: 'Restaurant' },
      { title: 'Order ready', text: 'Hi {name}, your order is ready for pickup.', cat: 'Restaurant' }] },
    services: { label: 'Services', list: [
      { title: 'Appointment', text: 'Your appointment is confirmed for {when}. Please reply here if you need to change it.', cat: 'Services' },
      { title: 'Reminder', text: 'Hi {name}, a reminder of your appointment {when}. See you then!', cat: 'Services' },
      { title: 'Quotation sent', text: 'Hi {name}, I have sent the quotation for {job}. The total is {price}.', cat: 'Services' }] },
    arabic: { label: 'Arabic', list: [
      { title: 'تأكيد الطلب', text: 'شكراً {name}! وصلنا طلبك بتاريخ {date} وسنؤكد موعد التوصيل قريباً.', cat: 'عربي' },
      { title: 'ساعات العمل', text: 'نعمل من السبت إلى الخميس من 9 صباحاً حتى 9 مساءً، والجمعة من 4 عصراً.', cat: 'عربي' },
      { title: 'شكر', text: 'شكراً لاختيارك لنا يا {name}، نتمنى لك يوماً سعيداً!', cat: 'عربي' }] }
  };
  var BUILT = ['date', 'time', 'time12', 'day', 'month', 'year', 'tomorrow', 'greeting'];
  function pad(n) { return ('0' + n).slice(-2); }
  /** replace {name} {date} {time} {day} and any custom {key}; unknown keys stay as typed */
  function fill(text, vars, now) {
    now = now || new Date(); vars = vars || {};
    var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], tm = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1), h = now.getHours();
    var base = { date: now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()), time: pad(h) + ':' + pad(now.getMinutes()), time12: ((h % 12) || 12) + ':' + pad(now.getMinutes()) + (h < 12 ? ' AM' : ' PM'), day: DAYS[now.getDay()], month: MONTHS[now.getMonth()], year: String(now.getFullYear()), tomorrow: DAYS[tm.getDay()] + ' ' + tm.getDate() + ' ' + MONTHS[tm.getMonth()], greeting: h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening' };
    return String(text).replace(/\{(\w+)\}/g, function (m, k) { var v = vars[k] != null && String(vars[k]).trim() !== '' ? vars[k] : base[k]; return v != null ? String(v) : k === 'name' ? '' : m; }).replace(/ +([,!.،])/g, '$1').replace(/\s{2,}/g, ' ').trim();
  }
  function vars(text) { var s = {}, out = []; String(text).replace(/\{(\w+)\}/g, function (m, k) { if (!s[k] && BUILT.indexOf(k) < 0) { s[k] = 1; out.push(k); } }); return out; }
  /** search title, text, category and shortcut; "/key" matches a shortcut exactly. opts: {cat, sort: 'order'|'used'|'recent'} */
  function search(list, q, opts) {
    q = (q || '').trim().toLowerCase(); opts = opts || {};
    var all = list.map(function (t, i) { return Object.assign({ index: i }, t); });
    if (/^\/\S+$/.test(q)) { var k = q.slice(1), exact = all.filter(function (t) { return t.key && t.key.toLowerCase() === k; }); if (exact.length) return exact; return all.filter(function (t) { return t.key && t.key.toLowerCase().indexOf(k) === 0; }); }
    var out = all.filter(function (t) { return (!opts.cat || (t.cat || '') === opts.cat) && (!q || q.split(/\s+/).every(function (w) { return (t.title + ' ' + t.text + ' ' + (t.cat || '') + ' ' + (t.key || '')).toLowerCase().indexOf(w) >= 0; })); });
    var by = opts.sort === 'used' ? function (a, b) { return (b.uses || 0) - (a.uses || 0) || a.index - b.index; } : opts.sort === 'recent' ? function (a, b) { return (b.last || 0) - (a.last || 0) || a.index - b.index; } : function (a, b) { return a.index - b.index; };
    return out.sort(function (a, b) { return (b.fav ? 1 : 0) - (a.fav ? 1 : 0) || by(a, b); });
  }
  function categories(list) { var s = {}, out = []; list.forEach(function (t) { var c = (t.cat || '').trim(); if (c && !s[c]) { s[c] = 1; out.push(c); } }); return out; }
  /** count a use of list[i]; returns a new list */
  function used(list, i, now) { return list.map(function (t, k) { return k === i ? Object.assign({}, t, { uses: (t.uses || 0) + 1, last: now || Date.now() }) : t; }); }
  /** add a pack's templates that are not there yet (same title and text); returns {list, added} */
  function addPack(list, name) { var p = PACKS[name]; if (!p) return { list: list, added: 0 }; var have = {}; list.forEach(function (t) { have[t.title + '\u0000' + t.text] = 1; }); var add = p.list.filter(function (t) { return !have[t.title + '\u0000' + t.text]; }).map(function (t) { return Object.assign({}, t); }); return { list: list.concat(add), added: add.length }; }
  function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 12); }
  /** clean imported data; throws on bad shape */
  function clean(data) {
    var list = Array.isArray(data) ? data : data && Array.isArray(data.templates) ? data.templates : null; if (!list) throw new Error('Not a templates file');
    return list.filter(function (t) { return t && typeof t.text === 'string' && t.text.trim(); }).slice(0, 500).map(function (t) { var o = { title: String(t.title || t.text).slice(0, 60).trim(), text: String(t.text).slice(0, 4000) }; if (t.cat) o.cat = String(t.cat).slice(0, 30).trim(); if (t.key && slug(t.key)) o.key = slug(t.key); if (t.fav === true) o.fav = true; return o; });
  }
  return { DEFAULTS: DEFAULTS, PACKS: PACKS, BUILT: BUILT, fill: fill, vars: vars, search: search, categories: categories, used: used, addPack: addPack, slug: slug, clean: clean };
});
