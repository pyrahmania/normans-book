# Norman Richards

A website for Norman Richards’s memoir. The words are his, including the spelling of the typescript.

Read it at https://pyrahmania.github.io/normans-book/

On a phone, the site opens on the cover. **Start reading** goes into the memoir. On a wider screen, the cover sits beside a short welcome. There are 47 pages. Previous, Next, or a sideways swipe moves between them. Contents lists every page, and the browser remembers the last page you opened.

## On this Mac

The scans in `Capture/` stay on this computer. They are not part of the website.

```bash
npm run build
npm start
```

Then open http://127.0.0.1:4173

`npm run build` writes the site into `dist/` and copies it to `docs/`. GitHub Pages serves `docs/`.

## Files

- `Norman_Richards.md` is the memoir.
- `Norman_richards_cover.jpeg` is the cover.
- `web/` is the page, the stylesheet, and the reader.
- `scripts/build.js` turns the memoir into the site.
- `scripts/serve.js` serves the site on this Mac.
