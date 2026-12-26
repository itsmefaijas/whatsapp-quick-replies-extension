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
  assert.deepEqual(QR.search(QR.DEFAULTS, 'order').map(t => t.title), ['Order received']);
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
