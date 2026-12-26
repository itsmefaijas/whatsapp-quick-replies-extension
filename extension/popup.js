(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, list = [], api = window.chrome;
  function msg(t, err) { $('msg').textContent = t; $('msg').className = err ? 'err' : ''; }
  function render() {
    var ul = $('list'); ul.textContent = '';
    QR.search(list, $('q').value).forEach(function (t, k) {
      var li = document.createElement('li'), b = document.createElement('button'), h = document.createElement('b'), s = document.createElement('span');
      b.type = 'button'; h.textContent = t.title; s.textContent = t.text; b.appendChild(h); b.appendChild(s); b.title = t.text; b.onclick = function () { use(t); }; li.appendChild(b); ul.appendChild(li);
    });
    if (!ul.children.length) { var li = document.createElement('li'); li.textContent = list.length ? 'No template matches.' : 'No templates yet. Click Manage to add some.'; li.style.padding = '.5rem'; ul.appendChild(li); }
  }
  function copy(text) { return navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject(); }
  function use(t) {
    var text = QR.fill(t.text, { name: $('name').value.trim() });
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
  $('q').addEventListener('input', render);
  $('q').addEventListener('keydown', function (e) { if (e.key === 'Enter') { var f = QR.search(list, $('q').value)[0]; if (f) use(f); } });
  api.storage.local.get({ templates: null }, function (d) { list = d.templates || QR.DEFAULTS; if (!d.templates) api.storage.local.set({ templates: list }); render(); });
})();
