/* Injected into the active tab only when you pick a template. Puts text at the cursor of the focused box. It never presses Send. */
function insertQuickReply(text) {
  var el = document.activeElement;
  if (!el || el === document.body) { var c = document.querySelectorAll('[contenteditable="true"][role="textbox"], footer [contenteditable="true"], textarea, input[type=text]'); el = c[c.length - 1]; if (el) el.focus(); }
  if (!el) return { ok: false, reason: 'no-box' };
  if (el.isContentEditable || el.getAttribute('contenteditable') === 'true') { var ok = document.execCommand('insertText', false, text); if (!ok) { el.textContent += text; el.dispatchEvent(new InputEvent('input', { bubbles: true, data: text, inputType: 'insertText' })); } return { ok: true }; }
  if ('value' in el && !el.readOnly && !el.disabled) { var s = el.selectionStart != null ? el.selectionStart : el.value.length, e = el.selectionEnd != null ? el.selectionEnd : el.value.length; el.value = el.value.slice(0, s) + text + el.value.slice(e); try { el.setSelectionRange(s + text.length, s + text.length); } catch (x) {} el.dispatchEvent(new Event('input', { bubbles: true })); return { ok: true }; }
  return { ok: false, reason: 'not-editable' };
}
if (typeof module === 'object' && module.exports) module.exports = insertQuickReply;
