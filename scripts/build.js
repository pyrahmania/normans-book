const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const source = path.join(root, "Norman_Richards.md");
const cover = path.join(root, "Norman_richards_cover.jpeg");
const web = path.join(root, "web");
const dist = path.join(root, "dist");

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function inline(value) {
  return escapeHtml(value)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

function renderBlocks(markdown) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const html = [];
  let paragraph = [];

  function flush() {
    const text = paragraph.join(" ").replace(/\s+/g, " ").trim();
    paragraph = [];
    if (!text || text === "---") return;
    if (text.startsWith("### ")) {
      html.push("<h3>" + inline(text.slice(4)) + "</h3>");
      return;
    }
    html.push("<p>" + inline(text) + "</p>");
  }

  lines.forEach(function (line) {
    if (!line.trim() || line.trim() === "---") flush();
    else paragraph.push(line.trim());
  });
  flush();
  return html.join("\n");
}

function slug(title, index) {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return base || "chapter-" + (index + 1);
}

const markdown = fs.readFileSync(source, "utf8").replace(/\r\n/g, "\n");
const parts = markdown.split(/\n(?=## )/);
const preamble = parts.shift().replace(/^# .+\n+/, "").trim();
const chapters = parts.map(function (part, index) {
  const breakAt = part.indexOf("\n");
  const title = part.slice(3, breakAt).trim();
  const body = part.slice(breakAt + 1);
  return {
    id: slug(title, index),
    title: title,
    html: renderBlocks(body),
  };
});

if (chapters.length !== 47) {
  throw new Error("Expected 47 chapters, got " + chapters.length);
}
if (chapters[0].html.indexOf("Darlington") === -1) {
  throw new Error("Opening chapter is missing the expected text");
}
if (chapters[chapters.length - 1].title !== "Page 47") {
  throw new Error("Last chapter is " + chapters[chapters.length - 1].title);
}

const book = {
  title: "Norman Richards",
  subtitle: "The story of Norman Richards",
  aboutHtml: renderBlocks(preamble),
  chapters: chapters,
};

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

["styles.css", "app.js", "manifest.webmanifest"].forEach(function (name) {
  fs.copyFileSync(path.join(web, name), path.join(dist, name));
});
fs.copyFileSync(cover, path.join(dist, "cover.jpeg"));

const template = fs.readFileSync(path.join(web, "index.html"), "utf8");
const payload = JSON.stringify(book).replace(/</g, "\\u003c");
if (!template.includes("<!-- BOOK -->")) {
  throw new Error("index.html is missing the book placeholder");
}
fs.writeFileSync(
  path.join(dist, "index.html"),
  template.replace("<!-- BOOK -->", payload)
);

const docs = path.join(root, "docs");
fs.rmSync(docs, { recursive: true, force: true });
fs.cpSync(dist, docs, { recursive: true });
fs.writeFileSync(path.join(docs, ".nojekyll"), "");

const bytes = fs.statSync(path.join(dist, "index.html")).size;
console.log(
  "Built " + chapters.length + " chapters, " + bytes + " bytes, into dist/ and docs/"
);
