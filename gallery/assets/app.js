(function () {
  "use strict";

  var grid = document.getElementById("grid");
  var tabs = document.getElementById("tabs");
  var cards = Array.prototype.slice.call(grid.querySelectorAll(".card"));
  var imageCards = cards.filter(function (c) { return c.dataset.kind === "image"; });

  /* ── 개수 배지 ── */
  function countFor(filter) {
    if (filter === "all") return cards.length;
    return cards.filter(function (c) { return c.dataset.cat === filter; }).length;
  }
  tabs.querySelectorAll(".tab").forEach(function (tab) {
    var n = countFor(tab.dataset.filter);
    var badge = tab.querySelector(".cnt");
    if (badge) badge.textContent = n;
  });

  /* ── 카테고리 필터 ── */
  var current = "all";
  function applyFilter(filter) {
    current = filter;
    cards.forEach(function (c) {
      c.hidden = !(filter === "all" || c.dataset.cat === filter);
    });
    tabs.querySelectorAll(".tab").forEach(function (t) {
      t.classList.toggle("is-active", t.dataset.filter === filter);
    });
  }
  tabs.addEventListener("click", function (e) {
    var tab = e.target.closest(".tab");
    if (!tab) return;
    applyFilter(tab.dataset.filter);
    window.scrollTo({ top: Math.min(window.scrollY, tabs.offsetTop), behavior: "smooth" });
  });

  /* ── 라이트박스 ── */
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbTitle = document.getElementById("lbTitle");
  var lbDesc = document.getElementById("lbDesc");
  var lbCount = document.getElementById("lbCount");
  var lbDl = document.getElementById("lbDl");
  var lbPrev = document.getElementById("lbPrev");
  var lbNext = document.getElementById("lbNext");
  var list = [];   // 현재 필터 안의 이미지 카드들
  var pos = 0;

  function visibleImages() {
    return imageCards.filter(function (c) { return !c.hidden; });
  }
  function show(i) {
    if (!list.length) return;
    pos = (i + list.length) % list.length;
    var c = list[pos];
    lbImg.src = c.dataset.src;
    lbImg.alt = c.dataset.title || "";
    lbTitle.textContent = c.dataset.title || "";
    lbDesc.textContent = c.dataset.desc || "";
    lbCount.textContent = (pos + 1) + " / " + list.length;
    lbDl.href = c.dataset.dl;
    lbDl.setAttribute("download", (c.dataset.name || "image") + ".webp");
    var single = list.length < 2;
    lbPrev.disabled = single;
    lbNext.disabled = single;
  }
  function openAt(card) {
    list = visibleImages();
    var i = list.indexOf(card);
    if (i < 0) { list = imageCards; i = imageCards.indexOf(card); }
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    show(i);
  }
  function close() {
    lb.hidden = true;
    document.body.style.overflow = "";
    lbImg.removeAttribute("src");
  }

  grid.addEventListener("click", function (e) {
    var card = e.target.closest(".card--image");
    if (card) { openAt(card); return; }
  });
  document.getElementById("lbClose").addEventListener("click", close);
  lbPrev.addEventListener("click", function (e) { e.stopPropagation(); show(pos - 1); });
  lbNext.addEventListener("click", function (e) { e.stopPropagation(); show(pos + 1); });
  lb.addEventListener("click", function (e) {
    if (e.target === lb || e.target.classList.contains("lb-figure")) close();
  });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(pos - 1);
    else if (e.key === "ArrowRight") show(pos + 1);
  });
  // 좌우 스와이프
  var sx = 0, sy = 0, moved = false;
  lb.addEventListener("touchstart", function (e) {
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; moved = false;
  }, { passive: true });
  lb.addEventListener("touchmove", function (e) {
    if (Math.abs(e.touches[0].clientX - sx) > 12 || Math.abs(e.touches[0].clientY - sy) > 12) moved = true;
  }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (!moved) return;
    var dx = e.changedTouches[0].clientX - sx;
    var dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
      show(dx < 0 ? pos + 1 : pos - 1);
    }
  });

  /* ── 블로그 글 펼치기 · 복사 ── */
  var toast = document.getElementById("toast");
  var toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 1800);
  }
  grid.addEventListener("click", function (e) {
    var toggle = e.target.closest(".btn--toggle");
    if (toggle) {
      var body = document.getElementById(toggle.dataset.target);
      var open = body.hidden;
      body.hidden = !open;
      toggle.textContent = open ? "접기" : "펼쳐 보기";
      toggle.setAttribute("aria-expanded", String(open));
      if (open) body.scrollIntoView({ block: "start", behavior: "smooth" });
      return;
    }
    var copy = e.target.closest(".btn--copy");
    if (copy) {
      var text = document.getElementById(copy.dataset.copy).querySelector("pre").textContent;
      var done = function () { showToast("본문을 복사했습니다"); };
      var fail = function () { showToast("복사가 막혔습니다 · 글을 길게 눌러 복사해 주세요"); };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, fail);
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (err) { fail(); }
        document.body.removeChild(ta);
      }
    }
  });
})();
