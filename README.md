# Quick Reply Templates (Chrome extension)

A small Chrome extension (Manifest V3) that keeps your reply templates and pastes them into WhatsApp Web, or any other text box, with one click. Made for small shops and service businesses that answer the same questions every day. It never sends anything for you: you always check the message and press Send yourself.

**Page:** https://itsmefaijas.github.io/whatsapp-quick-replies-extension/

## Features

- Popup with search, category chips and sorting (your order, most used, recently used); favourites stay on top
- Shortcuts: give a template a shortcut like `price` and type `/price` in the popup
- Keyboard only: arrows to choose, Enter to paste, Esc to go back
- Puts the text at the cursor of the box you are typing in; also copies it, so you can paste it anywhere
- Variables filled for you: `{name}` (typed in the popup), `{greeting}` (good morning, afternoon or evening), `{date}`, `{time}`, `{time12}`, `{day}`, `{tomorrow}`, `{month}`, `{year}`
- Your own variables like `{price}` or `{item}` get a box in the popup with a live preview before pasting
- Options page to add, edit, find, reorder, duplicate and delete templates, with a preview, character count, use count, import and export (JSON)
- Nine starter templates in English and Arabic, plus packs for shops, restaurants, services and Arabic replies
- A "Try it here" demo on the project page
- Keyboard shortcut Alt + Shift + R
- Privacy: only `storage`, `activeTab` and `scripting` permissions; it touches a page only when you pick a template; no server, no tracking

## Install

1. Download this repository and unzip it.
2. Open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and choose the `extension` folder.
3. Pin the extension to your toolbar.

It works in Chrome, Edge, Brave and other Chromium browsers.

## Development

`npm install` then `npm test`. `npm run zip` builds a zip of the `extension` folder for the Chrome Web Store.

Not made by, or connected to, WhatsApp or Meta.

## License

MIT © Faijas · AutoTechServe
