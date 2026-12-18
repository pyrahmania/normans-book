(function () {
  var dataNode = document.getElementById("book-data");
  var book = JSON.parse(dataNode.textContent);
  var chapters = book.chapters;
  var savedKey = "normans-book:chapter";

  var home = document.getElementById("home");
  var reader = document.getElementById("reader");
  var contents = document.getElementById("contents");
  var about = document.getElementById("about");
  var chapterEl = document.getElementById("chapter");
  var titleEl = document.getElementById("chapter-title");
  var positionEl = document.getElementById("position");
  var prevLink = document.getElementById("prev");
  var nextLink = document.getElementById("next");
  var continueLink = document.getElementById("continue");
  var contentsList = document.getElementById("contents-list");
  var contentsNav = document.getElementById("nav-contents");
  var aboutBody = document.getElementById("about-body");

  var index = 0;
  var touchX = 0;
  var touchY = 0;

  aboutBody.innerHTML = book.aboutHtml;

  function savedIndex() {
    var raw = localStorage.getItem(savedKey);
    var value = Number(raw);
    if (!raw || !isFinite(value) || value < 0 || value >= chapters.length) return null;
    return value;
  }

  function show(name) {
    home.hidden = name !== "home";
    reader.hidden = name !== "reader";
    contents.hidden = name !== "contents";
    about.hidden = name !== "about";
    if (name === "contents") contentsNav.setAttribute("aria-current", "page");
    else contentsNav.removeAttribute("aria-current");
  }

  function refreshContinue() {
    var saved = savedIndex();
    if (saved === null) {
      continueLink.hidden = true;
      return;
    }
    var chapter = chapters[saved];
    continueLink.hidden = false;
    continueLink.href = "#/read/" + chapter.id;
    continueLink.textContent = "Continue · " + chapter.title;
  }

  function markCurrent() {
    var items = contentsList.querySelectorAll(".toc-item");
    items.forEach(function (item) {
      if (item.getAttribute("href") === "#/read/" + chapters[index].id) {
        item.setAttribute("aria-current", "page");
      } else {
        item.removeAttribute("aria-current");
      }
    });
  }

  function indexFromHash() {
    var match = location.hash.match(/^#\/read\/([^/?#]+)/);
    if (!match) return null;
    var id = decodeURIComponent(match[1]);
    for (var i = 0; i < chapters.length; i += 1) {
      if (chapters[i].id === id) return i;
    }
    return null;
  }

  function setPager(link, target) {
    if (!target) {
      link.hidden = true;
      return;
    }
    link.hidden = false;
    link.href = "#/read/" + target.id;
  }

  function render() {
    refreshContinue();
    var hash = location.hash;

    if (hash === "#/contents") {
      show("contents");
      document.title = "Contents · " + book.title;
      markCurrent();
      return;
    }

    if (hash === "#/about") {
      show("about");
      document.title = "About this text · " + book.title;
      return;
    }

    var found = indexFromHash();
    if (found !== null) {
      index = found;
      var chapter = chapters[index];
      show("reader");
      titleEl.textContent = chapter.title;
      document.title = chapter.title + " · " + book.title;
      chapterEl.innerHTML = chapter.html;
      positionEl.textContent = index + 1 + " of " + chapters.length;
      setPager(prevLink, index > 0 ? chapters[index - 1] : null);
      setPager(nextLink, index < chapters.length - 1 ? chapters[index + 1] : null);
      localStorage.setItem(savedKey, String(index));
      markCurrent();
      return;
    }

    show("home");
    document.title = book.title;
  }

  function buildContents() {
    chapters.forEach(function (chapter, chapterIndex) {
      var link = document.createElement("a");
      link.className = "toc-item";
      link.href = "#/read/" + chapter.id;
      link.innerHTML = '<span class="toc-num"></span><span class="toc-title"></span>';
      link.querySelector(".toc-num").textContent = String(chapterIndex + 1);
      link.querySelector(".toc-title").textContent = chapter.title;
      contentsList.appendChild(link);
    });
  }

  reader.addEventListener("touchstart", function (event) {
    touchX = event.changedTouches[0].clientX;
    touchY = event.changedTouches[0].clientY;
  }, { passive: true });

  reader.addEventListener("touchend", function (event) {
    if (reader.hidden) return;
    var dx = event.changedTouches[0].clientX - touchX;
    var dy = event.changedTouches[0].clientY - touchY;
    if (Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    if (dx < 0 && index < chapters.length - 1) location.hash = "#/read/" + chapters[index + 1].id;
    if (dx > 0 && index > 0) location.hash = "#/read/" + chapters[index - 1].id;
  }, { passive: true });

  document.addEventListener("keydown", function (event) {
    if (reader.hidden) return;
    var tag = event.target && event.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "A") return;
    if (event.key === "ArrowRight" && index < chapters.length - 1) {
      location.hash = "#/read/" + chapters[index + 1].id;
    }
    if (event.key === "ArrowLeft" && index > 0) {
      location.hash = "#/read/" + chapters[index - 1].id;
    }
  });

  window.addEventListener("hashchange", function () {
    render();
    window.scrollTo(0, 0);
  });

  buildContents();
  render();
})();
