const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const EXT = path.join(__dirname, '..', 'extension');
function open(page, store) {
  const html = fs.readFileSync(path.join(EXT, page), 'utf8').replace(/<script src="[^"]+"><\/script>/g, '');
  const d = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'chrome-extension://x/' + page }), w = d.window, calls = [];
  w.chrome = { storage: { local: { get: (def, cb) => cb(Object.assign({}, def, store)), set: (o, cb) => { Object.assign(store, JSON.parse(JSON.stringify(o))); cb && cb(); } } },
    tabs: { query: (q, cb) => cb([{ id: 1, url: 'https://web.whatsapp.com/' }]) }, scripting: { executeScript: (o, cb) => { calls.push(o.args[0]); cb([{ result: { ok: true } }]); } }, runtime: {} };
  w.navigator.clipboard = { writeText: async () => {} }; w.close = () => {}; w.confirm = () => true; w.HTMLElement.prototype.scrollIntoView = () => {};
  (html.match(/src="([^"]+\.js)"/g) || []); fs.readFileSync(path.join(EXT, page), 'utf8').replace(/<script src="([^"]+)"><\/script>/g, (m, s) => { w.eval(fs.readFileSync(path.join(EXT, s), 'utf8')); });
  return { w, d: w.document, calls, store };
}
const tick = () => new Promise(r => setTimeout(r, 20));
test('popup: categories, shortcut search, keyboard, variable boxes and use counts', async () => {
  const p = open('popup.html', {}), $ = id => p.d.getElementById(id);
  assert.ok(p.store.templates.length >= 9, 'defaults saved');
  assert.equal($('list').querySelector('b').textContent.startsWith('★ Greeting'), true, 'favourite first');
  assert.ok([...$('cats').children].map(b => b.textContent).includes('Orders'));
  [...$('cats').children].find(b => b.textContent === 'Info').click(); assert.equal($('list').children.length, 2);
  [...$('cats').children][0].click();
  $('q').value = '/ty'; $('q').dispatchEvent(new p.w.Event('input')); assert.equal($('list').children.length, 1);
  $('name').value = 'Ali'; $('q').dispatchEvent(new p.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await tick();
  assert.equal(p.calls[0], 'Thank you for choosing us, Ali. Have a great day!');
  assert.equal(p.store.templates.find(t => t.key === 'ty').uses, 1);
  $('q').value = '/price'; $('q').dispatchEvent(new p.w.Event('input')); $('list').querySelector('button').click();
  assert.equal($('vars').hidden, false); const ins = $('vf').querySelectorAll('input'); assert.deepEqual([...ins].map(i => i.name), ['item', 'price']);
  ins[0].value = 'Oud perfume'; ins[0].dispatchEvent(new p.w.Event('input')); assert.equal($('pv').textContent, 'The price of Oud perfume is {price}. Would you like me to reserve one for you?');
  ins[1].value = '12 OMR'; $('vars').dispatchEvent(new p.w.Event('submit', { cancelable: true })); await tick();
  assert.equal(p.calls[1], 'The price of Oud perfume is 12 OMR. Would you like me to reserve one for you?'); assert.equal($('vars').hidden, true);
  $('q').value = ''; $('q').dispatchEvent(new p.w.Event('input')); p.d.dispatchEvent(new p.w.KeyboardEvent('keydown', { key: 'ArrowDown' })); assert.equal($('list').querySelectorAll('.sel').length, 1);
  $('sort').value = 'used'; $('sort').dispatchEvent(new p.w.Event('change')); assert.equal(p.store.popupSort, 'used');
});
test('options: favourite, category, shortcut clash, duplicate, pack and find', async () => {
  const o = open('options.html', { templates: [{ title: 'A', text: 'Hello {name} {promo}', key: 'a' }, { title: 'B', text: 'Bye' }] }), $ = id => o.d.getElementById(id);
  const cards = () => [...$('list').children];
  assert.match(cards()[0].querySelector('.meta').textContent, /boxes in the popup: promo/); assert.match(cards()[0].querySelector('.prev').textContent, /Hello Sara \{promo\}/);
  cards()[1].querySelector('.star').click(); await tick(); assert.equal(o.store.templates[1].fav, true);
  const key = cards()[1].querySelectorAll('input')[2]; key.value = '/A'; key.dispatchEvent(new o.w.Event('change')); assert.match($('msg').textContent, /already uses \/a/);
  const cat = cards()[1].querySelectorAll('input')[1]; cat.value = 'Shop'; cat.dispatchEvent(new o.w.Event('change'));
  [...cards()[0].querySelectorAll('button')].find(b => b.textContent === 'Duplicate').click(); assert.equal(cards().length, 3); assert.equal(cards()[1].querySelector('input').value, 'A (copy)');
  $('pack').value = 'restaurant'; $('pack').dispatchEvent(new o.w.Event('change')); assert.match($('msg').textContent, /Added 3 templates/); assert.equal(cards().length, 6);
  $('find').value = 'pickup'; $('find').dispatchEvent(new o.w.Event('input')); assert.equal(cards().length, 1);
  await tick(); await new Promise(r => setTimeout(r, 200)); assert.equal(o.store.templates.length, 6); assert.equal(o.store.templates[2].cat, 'Shop');
});
