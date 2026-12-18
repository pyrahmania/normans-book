# Norman Richards

A friendly, mobile-first website for Norman Richards’s memoir. The text comes from `Norman_Richards.md`. The cover is `Norman_richards_cover.jpeg`.

The scanned pages in `Capture/` stay on this Mac. They are not part of the site.

## Read it

```bash
npm run build
npm start
```

Then open http://127.0.0.1:4173

The same site is published for phones at https://pyrahmania.github.io/normans-book/

`npm run build` writes the finished site to `dist/`. On a phone, the site opens on the cover, and Start reading goes into the memoir. On a wider screen, the cover sits beside a short welcome. Each of the 47 pages scrolls like a normal web page. Previous, Next, or a sideways swipe moves between them. Contents lists every page. The phone remembers the last page you opened.

## Project

- `Norman_Richards.md` is the memoir.
- `web/` is the page, the stylesheet, and the reader.
- `scripts/build.js` turns the memoir into the site.
- `scripts/serve.js` serves `dist/` on this Mac.
- `dist/` is the built site.
