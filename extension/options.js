(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, api = window.chrome, list = [], timer = null;
  function save(note) { clearTimeout(timer); timer = setTimeout(function () { api.storage.local.set({ templates: list }); }, 150); if (note) $('msg').textContent = note; }
  function cats() { var dl = $('catlist'); dl.textContent = ''; QR.categories(list).forEach(function (c) { var o = document.createElement('option'); o.value = c; dl.appendChild(o); }); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function render() {
    var box = $('list'), q = $('find').value; box.textContent = ''; cats();
    var show = q ? QR.search(list, q).map(function (t) { return t.index; }) : list.map(function (t, i) { return i; });
    if (!show.length) box.appendChild(el('p', 'meta', list.length ? 'No template matches.' : 'No templates. Add one or restore the examples.'));
    show.forEach(function (i) {
      var t = list[i], d = el('div', 't' + (t.fav ? ' fav' : ''));
      var top = el('div', 'row'), ti = el('input'), ca = el('input'), ke = el('input'), star = el('button', 'star', '★');
      ti.value = t.title; ti.maxLength = 60; ti.setAttribute('aria-label', 'Title'); ti.oninput = function () { t.title = ti.value; save(); };
      ca.value = t.cat || ''; ca.placeholder = 'Category'; ca.maxLength = 30; ca.setAttribute('list', 'catlist'); ca.setAttribute('aria-label', 'Category'); ca.style.maxWidth = '10rem'; ca.onchange = function () { t.cat = ca.value.trim(); if (!t.cat) delete t.cat; save(); cats(); };
      ke.value = t.key ? '/' + t.key : ''; ke.placeholder = '/shortcut'; ke.setAttribute('aria-label', 'Shortcut'); ke.style.maxWidth = '7rem'; ke.onchange = function () { var k = QR.slug(ke.value); var clash = k && list.some(function (o, j) { return j !== i && o.key === k; }); if (clash) { $('msg').textContent = 'Another template already uses /' + k + '.'; ke.value = t.key ? '/' + t.key : ''; return; } if (k) t.key = k; else delete t.key; ke.value = k ? '/' + k : ''; save(); };
      star.type = 'button'; star.setAttribute('aria-pressed', String(!!t.fav)); star.setAttribute('aria-label', 'Favourite (shown first)'); star.onclick = function () { if (t.fav) delete t.fav; else t.fav = true; save(); render(); };
      top.appendChild(star); top.appendChild(ti); top.appendChild(ca); top.appendChild(ke);
      var tx = el('textarea'); tx.value = t.text; tx.maxLength = 4000; tx.setAttribute('aria-label', 'Text'); tx.dir = 'auto';
      var meta = el('div', 'meta'), pv = el('div', 'prev'); pv.dir = 'auto';
      function info() { var vs = QR.vars(tx.value).filter(function (v) { return v !== 'name'; }); meta.textContent = tx.value.length + ' characters' + (vs.length ? ' · boxes in the popup: ' + vs.join(', ') : '') + (t.uses ? ' · used ' + t.uses + ' time' + (t.uses === 1 ? '' : 's') : ''); pv.textContent = 'Preview: ' + QR.fill(tx.value, { name: 'Sara' }); }
      tx.oninput = function () { t.text = tx.value; info(); save(); }; info();
      var row = el('div', 'row');
      [['↑', 'Move up', function () { if (i) { list.splice(i - 1, 0, list.splice(i, 1)[0]); save(); render(); } }], ['↓', 'Move down', function () { if (i < list.length - 1) { list.splice(i + 1, 0, list.splice(i, 1)[0]); save(); render(); } }], ['Duplicate', 'Duplicate template', function () { var c = Object.assign({}, t, { title: t.title + ' (copy)' }); delete c.key; delete c.uses; delete c.last; list.splice(i + 1, 0, c); save('Duplicated.'); render(); }], ['Delete', 'Delete template', function () { if (confirm('Delete "' + t.title + '"?')) { list.splice(i, 1); save('Deleted.'); render(); } }]].forEach(function (b) { var x = el('button', '', b[0]); x.type = 'button'; x.setAttribute('aria-label', b[1]); x.onclick = b[2]; row.appendChild(x); });
      d.appendChild(top); d.appendChild(tx); d.appendChild(meta); d.appendChild(pv); d.appendChild(row); box.appendChild(d);
    });
  }
  Object.keys(QR.PACKS).forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = QR.PACKS[k].label + ' (' + QR.PACKS[k].list.length + ')'; $('pack').appendChild(o); });
  $('pack').onchange = function () { var r = QR.addPack(list, this.value); list = r.list; this.value = ''; save(r.added ? 'Added ' + r.added + ' templates.' : 'Those templates are already here.'); render(); };
  $('find').oninput = render;
  $('add').onclick = function () { $('find').value = ''; list.unshift({ title: 'New template', text: '' }); save(); render(); var t = document.querySelector('#list textarea'); if (t) t.focus(); };
  $('exp').onclick = function () { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'quick-reply-templates', version: 2, templates: QR.clean(list) }, null, 2)], { type: 'application/json' })); a.download = 'quick-replies.json'; document.body.appendChild(a); a.click(); a.remove(); };
  $('imp').onchange = function () { var f = this.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { try { var n = QR.clean(JSON.parse(r.result)), keys = {}; list.forEach(function (t) { if (t.key) keys[t.key] = 1; }); n.forEach(function (t) { if (t.key && keys[t.key]) delete t.key; }); list = n.concat(list); save('Imported ' + n.length + ' templates.'); render(); } catch (e) { $('msg').textContent = 'That file is not a templates export.'; } }; r.readAsText(f); this.value = ''; };
  $('reset').onclick = function () { if (confirm('Add the example templates back?')) { var have = {}; list.forEach(function (t) { have[t.title + '\u0000' + t.text] = 1; }); var add = QR.DEFAULTS.filter(function (t) { return !have[t.title + '\u0000' + t.text]; }).map(function (t) { var c = Object.assign({}, t); if (c.key && list.some(function (o) { return o.key === c.key; })) delete c.key; return c; }); list = add.concat(list); save(add.length ? 'Examples added.' : 'The examples are already here.'); render(); } };
  api.storage.local.get({ templates: null }, function (d) { list = d.templates || QR.DEFAULTS.map(function (t) { return Object.assign({}, t); }); render(); });
})();
