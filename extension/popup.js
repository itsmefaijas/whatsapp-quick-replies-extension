(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, list = [], api = window.chrome, cat = '', sel = 0, shown = [], pending = null;
  function msg(t, err) { $('msg').textContent = t; $('msg').className = err ? 'err' : ''; }
  function save() { api.storage.local.set({ templates: list }); }
  function chips() {
    var box = $('cats'), cs = QR.categories(list); box.textContent = ''; box.hidden = cs.length < 2; if (cs.indexOf(cat) < 0) cat = '';
    [''].concat(cs).forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.textContent = c || 'All'; b.setAttribute('aria-pressed', String(c === cat)); b.onclick = function () { cat = c; sel = 0; chips(); render(); }; box.appendChild(b); });
  }
  function render() {
    var ul = $('list'); ul.textContent = ''; shown = QR.search(list, $('q').value, { cat: cat, sort: $('sort').value }); if (sel >= shown.length) sel = Math.max(0, shown.length - 1);
    shown.forEach(function (t, k) {
      var li = document.createElement('li'), b = document.createElement('button'), h = document.createElement('b'), s = document.createElement('span');
      b.type = 'button'; h.textContent = (t.fav ? '★ ' : '') + t.title; if (t.key) { var kb = document.createElement('kbd'); kb.textContent = '/' + t.key; h.appendChild(kb); } s.textContent = t.text; s.dir = 'auto'; b.appendChild(h); b.appendChild(s); b.title = t.text; b.onclick = function () { pick(t); };
      if (k === sel) b.className = 'sel'; li.appendChild(b); ul.appendChild(li);
    });
    if (!shown.length) { var li = document.createElement('li'); li.className = 'empty'; li.textContent = list.length ? 'No template matches.' : 'No templates yet. Click Manage to add some.'; ul.appendChild(li); }
  }
  function pick(t) {
    var vs = QR.vars(t.text).filter(function (v) { return v !== 'name'; });
    if (!vs.length) return insert(t, {});
    pending = t; $('main').hidden = true; $('vars').hidden = false; $('vt').textContent = t.title; var f = $('vf'); f.textContent = '';
    vs.forEach(function (v, i) { var l = document.createElement('label'), sp = document.createElement('span'), inp = document.createElement('input'); sp.textContent = v; inp.name = v; inp.dir = 'auto'; inp.oninput = preview; l.appendChild(sp); l.appendChild(inp); f.appendChild(l); if (!i) setTimeout(function () { inp.focus(); }, 0); });
    preview();
  }
  function values() { var o = { name: $('name').value.trim() }; Array.prototype.forEach.call($('vf').querySelectorAll('input'), function (i) { if (i.value.trim()) o[i.name] = i.value.trim(); }); return o; }
  function preview() { if (pending) $('pv').textContent = QR.fill(pending.text, values()); }
  function back() { pending = null; $('vars').hidden = true; $('main').hidden = false; $('q').focus(); }
  function copy(text) { return navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject(); }
  function insert(t, extra) {
    var v = Object.assign({ name: $('name').value.trim() }, extra), text = QR.fill(t.text, v);
    list = QR.used(list, t.index); save();
    copy(text).catch(function () {}).then(function () {
      api.tabs.query({ active: true, currentWindow: true }, function (tabs) {
        var tab = tabs && tabs[0]; if (!tab || !/^https?:/.test(tab.url || '')) { msg('Copied. Paste it with Ctrl+V.'); return; }
        api.scripting.executeScript({ target: { tabId: tab.id }, func: insertQuickReply, args: [text] }, function (res) {
          var r = res && res[0] && res[0].result;
          if (api.runtime.lastError || !r || !r.ok) msg('Copied. Click the message box and paste with Ctrl+V.'); else { msg('Inserted. Check it, then press Send yourself.'); setTimeout(function () { window.close(); }, 900); }
        });
      });
    });
  }
  $('vars').onsubmit = function (e) { e.preventDefault(); if (pending) { var t = pending, v = values(); back(); insert(t, v); } };
  $('back').onclick = back;
  $('q').addEventListener('input', function () { sel = 0; render(); });
  $('sort').onchange = function () { api.storage.local.set({ popupSort: this.value }); render(); };
  document.addEventListener('keydown', function (e) {
    if (!$('vars').hidden) { if (e.key === 'Escape') { e.preventDefault(); back(); } return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!shown.length) return; e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : shown.length - 1)) % shown.length; render(); var b = $('list').querySelector('.sel'); if (b && b.scrollIntoView) b.scrollIntoView({ block: 'nearest' }); }
    else if (e.key === 'Enter' && (e.target === $('q') || e.target === $('name'))) { e.preventDefault(); if (shown[sel]) pick(shown[sel]); }
  });
  api.storage.local.get({ templates: null, popupSort: 'order' }, function (d) { list = d.templates || QR.DEFAULTS.map(function (t) { return Object.assign({}, t); }); if (!d.templates) save(); $('sort').value = d.popupSort; chips(); render(); });
})();
