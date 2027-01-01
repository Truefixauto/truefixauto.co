/* Homepage only. Launchers start hidden in CSS. Reveal them when they
   would not cover the hero buttons or address. This script does not
   change hero spacing, so the first paint stays put. */
(function () {
  if (!document.body || document.body.id !== "tfa-home") return;
  var drive = document.getElementById("tfa-drive");
  var qq = document.getElementById("tfa-qq");
  if (!drive && !qq) return;

  var scheduled = false;

  function rectOf(el) {
    if (!el) return null;
    var r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return null;
    return r;
  }

  function overlaps(a, b) {
    return !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
  }

  function heroTargets() {
    var sentence = null;
    var paras = document.querySelectorAll("#tfa-home #top .hero-inner > p");
    for (var i = 0; i < paras.length; i++) {
      if (!paras[i].classList.contains("hero-addr") && !paras[i].classList.contains("hero-meta")) {
        sentence = paras[i];
        break;
      }
    }
    return [
      document.querySelector("#tfa-home #top h1"),
      sentence,
      document.querySelector("#tfa-home #top .btn-book"),
      document.querySelector("#tfa-home #top .btn-call"),
      document.querySelector("#tfa-home #top .btn-toolbox"),
      document.querySelector("#tfa-home #top .hero-addr")
    ];
  }

  function hitsAny(box, els) {
    if (!box) return false;
    for (var i = 0; i < els.length; i++) {
      var r = rectOf(els[i]);
      if (r && overlaps(r, box)) return true;
    }
    return false;
  }

  function launcherBox(root, sel) {
    if (!root) return null;
    var el = root.querySelector(sel);
    if (!el) return null;
    var r = el.getBoundingClientRect();
    if (r.width >= 2 && r.height >= 2) return r;
    return null;
  }

  function buttonsClear() {
    var targets = heroTargets();
    var car = launcherBox(drive, ".tfa-drive-launch");
    var bubble = launcherBox(qq, ".tfa-qq-launch");
    return !hitsAny(car, targets) && !hitsAny(bubble, targets);
  }

  function setReady(ready) {
    var nodes = [drive, qq];
    for (var i = 0; i < nodes.length; i++) {
      if (!nodes[i]) continue;
      if (ready) nodes[i].classList.add("is-ready");
      else nodes[i].classList.remove("is-ready");
    }
  }

  function addrBottom() {
    var addr = document.querySelector("#tfa-home #top .hero-addr");
    if (!addr || window.getComputedStyle(addr).display === "none") return 0;
    var bottom = addr.getBoundingClientRect().bottom;
    try {
      var range = document.createRange();
      range.selectNodeContents(addr);
      var rects = range.getClientRects();
      for (var i = 0; i < rects.length; i++) bottom = Math.max(bottom, rects[i].bottom);
    } catch (e) {}
    return bottom;
  }

  function callbarOverlap() {
    var bar = document.querySelector(".callbar");
    if (!bar || window.getComputedStyle(bar).display === "none") return false;
    var br = bar.getBoundingClientRect();
    var els = heroTargets();
    for (var i = 0; i < els.length; i++) {
      var r = rectOf(els[i]);
      if (!r) continue;
      if (r.top < window.innerHeight && r.bottom > 0 && overlaps(r, br)) return true;
    }
    var lineBottom = addrBottom();
    return lineBottom > 0 && lineBottom > br.top - 8;
  }

  function reserveCallbarClearance(overlap) {
    var bar = document.querySelector(".callbar");
    var inner = document.querySelector("#tfa-home #top .hero-inner");
    var addr = document.querySelector("#tfa-home #top .hero-addr");
    if (!bar || !inner || window.getComputedStyle(bar).display === "none") return;
    if (addr) addr.style.marginTop = "";
    if (!overlap) {
      document.documentElement.classList.remove("tfa-hero-scroll-clear");
      inner.style.paddingBottom = "";
      return;
    }
    var clear = Math.ceil(bar.getBoundingClientRect().height) + 12;
    document.documentElement.classList.add("tfa-hero-scroll-clear");
    if (inner.style.paddingBottom !== clear + "px") inner.style.paddingBottom = clear + "px";
    if (!addr) return;
    var addrBox = addr.getBoundingClientRect();
    var barTop = bar.getBoundingClientRect().top;
    if (addrBox.top < window.innerHeight && addrBox.bottom > barTop) {
      var push = Math.ceil(window.innerHeight - addrBox.top + 8);
      addr.style.marginTop = push + "px";
    }
  }

  function update() {
    scheduled = false;
    var overlap = callbarOverlap();
    if (overlap) document.documentElement.classList.add("tfa-hero-fit");
    if (overlap) document.documentElement.classList.add("tfa-hero-fit-2");
    if (overlap) document.documentElement.classList.add("tfa-hero-fit-3");
    if (overlap) document.documentElement.classList.add("tfa-hero-fit-4");
    if (overlap) document.documentElement.classList.add("tfa-hero-fit-5");
    reserveCallbarClearance(callbarOverlap());
    var targets = heroTargets();
    var car = launcherBox(drive, ".tfa-drive-launch");
    var bubble = launcherBox(qq, ".tfa-qq-launch");
    var wouldCover = hitsAny(car, targets) || hitsAny(bubble, targets);
    var scrolledPast = window.scrollY >= 600 && buttonsClear();
    setReady(!wouldCover || scrolledPast);
    if ((drive && drive.classList.contains("is-ready")) && !buttonsClear()) setReady(false);
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(update);
  }

  update();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
  var inner = document.querySelector("#tfa-home #top .hero-inner");
  if (inner && "ResizeObserver" in window) new ResizeObserver(schedule).observe(inner);
  var nav = document.querySelector("nav.nav");
  if (nav && "ResizeObserver" in window) new ResizeObserver(schedule).observe(nav);
})();
