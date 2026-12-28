(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, list = QR.DEFAULTS.concat(QR.PACKS.shop.list).map(function (t) { return Object.assign({}, t); }), cat = '', pending = null, sel = 0, shown = [];
  function el(t, txt) { var e = document.createElement(t); if (txt != null) e.textContent = txt; return e; }
  function chips() { var b = $('cats'); b.textContent = ''; [''].concat(QR.categories(list)).forEach(function (c) { var x = el('button', c || 'All'); x.type = 'button'; x.setAttribute('aria-pressed', String(c === cat)); x.onclick = function () { cat = c; sel = 0; chips(); render(); }; b.appendChild(x); }); }
  function render() {
    var ul = $('list'); ul.textContent = ''; shown = QR.search(list, $('q').value, { cat: cat }); if (sel >= shown.length) sel = 0;
    shown.forEach(function (t, k) { var li = el('li'), b = el('button'), h = el('b', (t.fav ? '★ ' : '') + t.title), s = el('span', t.text); if (t.key) h.appendChild(el('kbd', '/' + t.key)); s.dir = 'auto'; b.type = 'button'; if (k === sel) b.className = 'sel'; b.appendChild(h); b.appendChild(s); b.onclick = function () { pick(t); }; li.appendChild(b); ul.appendChild(li); });
    if (!shown.length) ul.appendChild(el('li', 'No template matches.'));
  }
  function values() { var o = { name: $('name').value.trim() }; Array.prototype.forEach.call($('vf').querySelectorAll('input'), function (i) { if (i.value.trim()) o[i.name] = i.value.trim(); }); return o; }
  function pick(t) { var vs = QR.vars(t.text).filter(function (v) { return v !== 'name'; }); if (!vs.length) return put(QR.fill(t.text, values())); pending = t; $('vars').hidden = false; $('list').hidden = true; $('vt').textContent = t.title; var f = $('vf'); f.textContent = ''; vs.forEach(function (v, i) { var l = el('label'), i2 = el('input'); l.appendChild(el('span', v)); i2.name = v; i2.oninput = prev; l.appendChild(i2); f.appendChild(l); if (!i) i2.focus(); }); prev(); }
  function prev() { if (pending) $('pv').textContent = QR.fill(pending.text, values()); }
  function back() { pending = null; $('vars').hidden = true; $('list').hidden = false; }
  function put(text) { var b = $('box'), s = b.selectionStart != null ? b.selectionStart : b.value.length, e = b.selectionEnd != null ? b.selectionEnd : b.value.length; b.value = b.value.slice(0, s) + text + b.value.slice(e); b.focus(); try { b.setSelectionRange(s + text.length, s + text.length); } catch (x) {} $('dmsg').textContent = 'Inserted. In real chats you would now check it and press Send yourself.'; }
  $('vars').onsubmit = function (e) { e.preventDefault(); if (pending) { var t = QR.fill(pending.text, values()); back(); put(t); } };
  $('back').onclick = back;
  $('q').oninput = function () { sel = 0; render(); };
  $('q').onkeydown = function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (shown.length) { sel = (sel + (e.key === 'ArrowDown' ? 1 : shown.length - 1)) % shown.length; render(); } } else if (e.key === 'Enter') { e.preventDefault(); if (shown[sel]) pick(shown[sel]); } };
  $('copy').onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText($('box').value) : Promise.reject()).then(function () { $('dmsg').textContent = 'Copied.'; }, function () { $('dmsg').textContent = 'Select the text and copy it.'; }); };
  $('clear').onclick = function () { $('box').value = ''; };
  chips(); render();
})();
