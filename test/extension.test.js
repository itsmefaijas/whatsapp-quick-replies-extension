const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const QR = require('../extension/templates.js');
const EXT = path.join(__dirname, '..', 'extension');
test('fill variables', () => {
  const now = new Date(2026, 11, 26, 9, 5);
  assert.equal(QR.fill('Hi {name}, order on {date} at {time} ({day}).', { name: 'Ali' }, now), 'Hi Ali, order on 2026-12-26 at 09:05 (Saturday).');
  assert.equal(QR.fill('Hello {name}, thanks!', {}, now), 'Hello, thanks!'); assert.equal(QR.fill('مرحباً {name}، شكراً', {}, now), 'مرحباً، شكراً');
  assert.equal(QR.fill('Code {promo}', {}, now), 'Code {promo}'); assert.equal(QR.fill('Code {promo}', { promo: 'EID10' }, now), 'Code EID10');
  assert.deepEqual(QR.vars('Hi {name}, {date} {promo} {name}'), ['name', 'promo']);
});
test('search and import cleaning', () => {
  assert.deepEqual(QR.search(QR.DEFAULTS, 'order').map(t => t.title), ['Order received', 'Price', 'Payment details']);
  assert.equal(QR.search(QR.DEFAULTS, '').length, QR.DEFAULTS.length);
  assert.deepEqual(QR.clean({ templates: [{ title: 'A', text: 'x' }, { text: '' }, { text: 'no title here' }, 5] }), [{ title: 'A', text: 'x' }, { title: 'no title here', text: 'no title here' }]);
  assert.throws(() => QR.clean({ nope: 1 }));
});
test('manifest is MV3 with minimal permissions and all files present', () => {
  const m = JSON.parse(fs.readFileSync(path.join(EXT, 'manifest.json'), 'utf8'));
  assert.equal(m.manifest_version, 3); assert.deepEqual(m.permissions.sort(), ['activeTab', 'scripting', 'storage']); assert.ok(!m.host_permissions && !m.content_scripts && !m.background, 'no always-on access');
  [m.action.default_popup, m.options_page, ...Object.values(m.icons)].forEach(f => assert.ok(fs.existsSync(path.join(EXT, f)), f));
  ['popup.html', 'options.html'].forEach(f => { const h = fs.readFileSync(path.join(EXT, f), 'utf8'); (h.match(/src="([^"]+)"/g) || []).forEach(s => assert.ok(fs.existsSync(path.join(EXT, s.slice(5, -1))), s)); assert.ok(!/<script>(?!<)/.test(h.replace(/<script src/g, '')), 'no inline scripts (MV3 CSP) in ' + f); });
  assert.ok(m.name.length <= 45 && m.description.length <= 132);
});
test('insert puts text at the cursor and never sends', () => {
  const { JSDOM } = require('jsdom'), d = new JSDOM('<textarea id="t">ab</textarea><div contenteditable="true" role="textbox" id="c"></div><button id="send" onclick="window.sent=1">Send</button>', { runScripts: 'outside-only' });
  const w = d.window; w.eval(fs.readFileSync(path.join(EXT, 'insert.js'), 'utf8'));
  const t = w.document.getElementById('t'); t.focus(); t.setSelectionRange(1, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(w.insertQuickReply('XY'))), { ok: true }); assert.equal(t.value, 'aXYb');
  w.document.getElementById('c').focus(); w.document.execCommand = () => false; w.insertQuickReply('hello'); assert.equal(w.document.getElementById('c').textContent, 'hello');
  assert.equal(w.sent, undefined);
});
test('new variables, shortcuts, categories, sorting, favourites, packs', () => {
  const now = new Date(2026, 11, 26, 15, 5);
  assert.equal(QR.fill('{greeting} {name}. {time12}, {month} {year}, back {tomorrow}', { name: 'Sara' }, now), 'Good afternoon Sara. 3:05 PM, December 2026, back Sunday 27 December');
  assert.equal(QR.fill('{greeting}', {}, new Date(2026, 0, 1, 8)), 'Good morning'); assert.equal(QR.fill('{greeting}', {}, new Date(2026, 0, 1, 20)), 'Good evening');
  assert.equal(QR.fill('{time12}', {}, new Date(2026, 0, 1, 0, 7)), '12:07 AM');
  assert.deepEqual(QR.vars('The price of {item} is {price} on {tomorrow} {greeting}'), ['item', 'price']);
  assert.deepEqual(QR.search(QR.DEFAULTS, '/price').map(t => t.title), ['Price']); assert.deepEqual(QR.search(QR.DEFAULTS, '/h').map(t => t.title), ['Greeting', 'Opening hours'], 'prefix of a shortcut'); assert.deepEqual(QR.search(QR.DEFAULTS, '/zzz'), []);
  assert.deepEqual(QR.search(QR.DEFAULTS, 'thank greet').map(t => t.title), ['Greeting', 'Thanks']);
  assert.deepEqual(QR.categories(QR.DEFAULTS), ['Greetings', 'Info', 'Orders', 'Follow up']);
  assert.deepEqual(QR.search(QR.DEFAULTS, '', { cat: 'Info' }).map(t => t.title), ['Opening hours', 'Location']);
  assert.equal(QR.search(QR.DEFAULTS, '')[0].title, 'Greeting', 'favourite first');
  let l = QR.used(QR.DEFAULTS, 5, 100); l = QR.used(l, 5, 200); l = QR.used(l, 2, 300);
  assert.equal(l[5].uses, 2); assert.equal(QR.DEFAULTS[5].uses, undefined, 'no mutation');
  assert.deepEqual(QR.search(l, '', { sort: 'used' }).slice(0, 3).map(t => t.title), ['Greeting', 'Payment details', 'Opening hours']);
  assert.deepEqual(QR.search(l, '', { sort: 'recent' }).slice(0, 3).map(t => t.title), ['Greeting', 'Opening hours', 'Payment details']);
  const p = QR.addPack(QR.DEFAULTS, 'shop'); assert.equal(p.added, 4); assert.equal(QR.addPack(p.list, 'shop').added, 0); assert.equal(QR.addPack([], 'nope').added, 0);
  Object.keys(QR.PACKS).forEach(k => QR.PACKS[k].list.forEach(t => assert.ok(t.title && t.text && t.cat)));
  assert.deepEqual(QR.clean([{ title: 'A', text: 'x', cat: ' Shop ', key: '/Price!', fav: true, uses: 9 }]), [{ title: 'A', text: 'x', cat: 'Shop', key: 'price', fav: true }]);
});
