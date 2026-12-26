(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, api = window.chrome, list = [];
  function save(note) { api.storage.local.set({ templates: list }, function () { if (note) $('msg').textContent = note; }); }
  function render() {
    var box = $('list'); box.textContent = '';
    list.forEach(function (t, i) {
      var d = document.createElement('div'); d.className = 't';
      var ti = document.createElement('input'); ti.value = t.title; ti.maxLength = 60; ti.setAttribute('aria-label', 'Title'); ti.oninput = function () { t.title = ti.value; save(); };
      var tx = document.createElement('textarea'); tx.value = t.text; tx.maxLength = 4000; tx.setAttribute('aria-label', 'Text'); tx.dir = 'auto'; tx.oninput = function () { t.text = tx.value; save(); };
      var row = document.createElement('div'); row.className = 'row';
      [['↑', 'Move up', function () { if (i) { list.splice(i - 1, 0, list.splice(i, 1)[0]); save(); render(); } }], ['↓', 'Move down', function () { if (i < list.length - 1) { list.splice(i + 1, 0, list.splice(i, 1)[0]); save(); render(); } }], ['Delete', 'Delete template', function () { if (confirm('Delete "' + t.title + '"?')) { list.splice(i, 1); save('Deleted.'); render(); } }]].forEach(function (b) { var x = document.createElement('button'); x.type = 'button'; x.textContent = b[0]; x.setAttribute('aria-label', b[1]); x.onclick = b[2]; row.appendChild(x); });
      d.appendChild(ti); d.appendChild(tx); d.appendChild(row); box.appendChild(d);
    });
  }
  $('add').onclick = function () { list.unshift({ title: 'New template', text: '' }); save(); render(); var t = document.querySelector('#list textarea'); if (t) t.focus(); };
  $('exp').onclick = function () { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'quick-reply-templates', templates: list }, null, 2)], { type: 'application/json' })); a.download = 'quick-replies.json'; document.body.appendChild(a); a.click(); a.remove(); };
  $('imp').onchange = function () { var f = this.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { try { var n = QR.clean(JSON.parse(r.result)); list = n.concat(list); save('Imported ' + n.length + ' templates.'); render(); } catch (e) { $('msg').textContent = 'That file is not a templates export.'; } }; r.readAsText(f); };
  $('reset').onclick = function () { if (confirm('Add the example templates back?')) { list = QR.DEFAULTS.map(function (t) { return Object.assign({}, t); }).concat(list); save('Examples added.'); render(); } };
  api.storage.local.get({ templates: null }, function (d) { list = d.templates || QR.DEFAULTS.slice(); render(); });
})();
