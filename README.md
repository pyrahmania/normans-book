# Norman Richards

A mobile-first reading edition of Norman Richards’s memoir. The text comes from `Norman_Richards.md`. The cover is `Norman_richards_cover.jpeg`.

The scanned pages in `Capture/` stay on this Mac. They are not part of the site.

## Read it

```bash
npm run build
npm start
```

Then open http://127.0.0.1:4173

`npm run build` writes the finished site to `dist/`. On a phone, the cover fills the screen, Read opens the memoir, and you move between the 47 sections with Previous, Next, or a sideways swipe. Contents lists every section. The phone remembers the last section you opened.

## Project

- `Norman_Richards.md` is the memoir.
- `web/` is the page, the stylesheet, and the reader.
- `scripts/build.js` turns the memoir into the site.
- `scripts/serve.js` serves `dist/` on this Mac.
- `dist/` is the built site.
