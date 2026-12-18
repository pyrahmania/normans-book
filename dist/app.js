(function () {
  var dataNode = document.getElementById("book-data");
  var book = JSON.parse(dataNode.textContent);
  var chapters = book.chapters;
  var savedKey = "normans-book:chapter";

  var cover = document.getElementById("cover");
  var reader = document.getElementById("reader");
  var chapterEl = document.getElementById("chapter");
  var titleEl = document.getElementById("chapter-title");
  var positionEl = document.getElementById("position");
  var progressEl = document.getElementById("progress");
  var prevButton = document.getElementById("prev");
  var nextButton = document.getElementById("next");
  var continueButton = document.getElementById("continue");
  var contents = document.getElementById("contents");
  var contentsList = document.getElementById("contents-list");
  var contentsButton = document.getElementById("open-contents");

  var index = 0;
  var touchX = 0;
  var touchY = 0;

  function savedIndex() {
    var raw = localStorage.getItem(savedKey);
    var value = Number(raw);
    if (!raw || !isFinite(value) || value < 0 || value >= chapters.length) return null;
    return value;
  }

  function showCover() {
    closeContents();
    reader.hidden = true;
    cover.hidden = false;
    document.title = book.title;
    var saved = savedIndex();
    continueButton.hidden = saved === null || saved === 0;
    history.replaceState(null, "", "#/");
  }

  function showChapter(nextIndex, push) {
    index = Math.max(0, Math.min(chapters.length - 1, nextIndex));
    var chapter = chapters[index];
    closeContents();
    cover.hidden = true;
    reader.hidden = false;
    titleEl.textContent = chapter.title;
    document.title = chapter.title + " · " + book.title;
    chapterEl.innerHTML = chapter.html;
    chapterEl.scrollTop = 0;
    positionEl.textContent = index + 1 + " of " + chapters.length;
    progressEl.style.width = ((index + 1) / chapters.length) * 100 + "%";
    prevButton.disabled = index === 0;
    nextButton.disabled = index === chapters.length - 1;
    localStorage.setItem(savedKey, String(index));
    markCurrent();
    var hash = "#/read/" + chapter.id;
    if (push) history.pushState({ index: index }, "", hash);
    else history.replaceState({ index: index }, "", hash);
  }

  function markCurrent() {
    var items = contentsList.querySelectorAll(".toc-item[data-index]");
    items.forEach(function (item) {
      if (Number(item.dataset.index) === index) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });
  }

  function openContents() {
    contents.hidden = false;
    contentsButton.setAttribute("aria-expanded", "true");
    var current = contentsList.querySelector('[aria-current="page"]');
    if (current) current.scrollIntoView({ block: "center" });
    document.getElementById("close-contents").focus();
  }

  function closeContents() {
    if (contents.hidden) return;
    contents.hidden = true;
    contentsButton.setAttribute("aria-expanded", "false");
  }

  function buildContents() {
    chapters.forEach(function (chapter, chapterIndex) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "toc-item";
      button.dataset.index = String(chapterIndex);
      button.innerHTML =
        '<span class="toc-num">' + (chapterIndex + 1) + '</span>' +
        '<span class="toc-title"></span>';
      button.querySelector(".toc-title").textContent = chapter.title;
      button.addEventListener("click", function () {
        showChapter(chapterIndex, true);
      });
      contentsList.appendChild(button);
    });

    var about = document.createElement("button");
    about.type = "button";
    about.className = "toc-item toc-about";
    about.innerHTML = '<span class="toc-num"></span><span class="toc-title">About this text</span>';
    about.addEventListener("click", function () {
      showAbout(true);
    });
    contentsList.appendChild(about);
  }

  function showAbout(push) {
    closeContents();
    cover.hidden = true;
    reader.hidden = false;
    titleEl.textContent = "About this text";
    document.title = "About this text · " + book.title;
    chapterEl.innerHTML = book.aboutHtml;
    chapterEl.scrollTop = 0;
    positionEl.textContent = "Note";
    prevButton.disabled = true;
    nextButton.disabled = true;
    contentsList.querySelectorAll(".toc-item").forEach(function (item) {
      item.removeAttribute("aria-current");
    });
    if (push) history.pushState({ about: true }, "", "#/about");
    else history.replaceState({ about: true }, "", "#/about");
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

  function openFromLocation() {
    if (location.hash === "#/about") {
      showAbout(false);
      return;
    }
    var fromHash = indexFromHash();
    if (fromHash !== null) showChapter(fromHash, false);
    else showCover();
  }

  document.getElementById("read").addEventListener("click", function () {
    showChapter(0, true);
  });

  continueButton.addEventListener("click", function () {
    showChapter(savedIndex() || 0, true);
  });

  document.getElementById("to-cover").addEventListener("click", showCover);
  contentsButton.addEventListener("click", function () {
    if (contents.hidden) openContents();
    else closeContents();
  });
  document.getElementById("close-contents").addEventListener("click", function () {
    closeContents();
    contentsButton.focus();
  });

  prevButton.addEventListener("click", function () {
    if (index > 0) showChapter(index - 1, true);
  });
  nextButton.addEventListener("click", function () {
    if (index < chapters.length - 1) showChapter(index + 1, true);
  });

  chapterEl.addEventListener("touchstart", function (event) {
    touchX = event.changedTouches[0].clientX;
    touchY = event.changedTouches[0].clientY;
  }, { passive: true });

  chapterEl.addEventListener("touchend", function (event) {
    if (!contents.hidden) return;
    var dx = event.changedTouches[0].clientX - touchX;
    var dy = event.changedTouches[0].clientY - touchY;
    if (Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    if (dx < 0 && index < chapters.length - 1) showChapter(index + 1, true);
    if (dx > 0 && index > 0) showChapter(index - 1, true);
  }, { passive: true });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !contents.hidden) {
      closeContents();
      return;
    }
    if (reader.hidden || !contents.hidden) return;
    if (event.key === "ArrowRight" && index < chapters.length - 1) showChapter(index + 1, true);
    if (event.key === "ArrowLeft" && index > 0) showChapter(index - 1, true);
  });

  window.addEventListener("popstate", openFromLocation);

  buildContents();
  openFromLocation();
})();
