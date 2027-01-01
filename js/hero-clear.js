/* Homepage only. Hide the car launcher and Questions bubble when they would
   cover the hero buttons or address, and keep the Call bar off that content. */
(function () {
  if (!document.body || document.body.id !== "tfa-home") return;
  var drive = document.getElementById("tfa-drive");
  var qq = document.getElementById("tfa-qq");
  var inner = document.querySelector("#tfa-home #top .hero-inner");
  if (!inner) return;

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
    return [
      document.querySelector("#tfa-home #top .btn-book"),
      document.querySelector("#tfa-home #top .btn-call"),
      document.querySelector("#tfa-home #top .btn-toolbox"),
      document.querySelector("#tfa-home #top .hero-meta"),
      document.querySelector("#tfa-home #top .hero-addr")
    ];
  }

  function heroButtons() {
    return [
      document.querySelector("#tfa-home #top .btn-book"),
      document.querySelector("#tfa-home #top .btn-call"),
      document.querySelector("#tfa-home #top .btn-toolbox")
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

  function callbarBox() {
    var bar = document.querySelector(".callbar");
    if (!bar) return null;
    var style = window.getComputedStyle(bar);
    if (style.display === "none" || style.visibility === "hidden") return null;
    return rectOf(bar);
  }

  function setLaunchersHidden(hidden) {
    var nodes = [drive, qq];
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (!node) continue;
      if (hidden) {
        node.classList.add("is-deferred");
        node.classList.remove("is-ready");
      } else if (node.classList.contains("is-deferred")) {
        node.classList.add("is-ready");
      }
    }
  }

  function buttonsPastLaunchers() {
    var launch = drive && drive.querySelector(".tfa-drive-launch");
    var box = rectOf(launch);
    var limit = box ? box.top : window.innerHeight - 120;
    var buttons = heroButtons();
    for (var i = 0; i < buttons.length; i++) {
      var r = rectOf(buttons[i]);
      if (r && r.bottom > limit - 4) return false;
    }
    return window.scrollY >= 600 || buttons.length > 0;
  }

  function clearCallbar() {
    inner.style.transform = "";
    document.documentElement.classList.remove("tfa-hero-clear");
    document.documentElement.style.removeProperty("--tfa-hero-clear");

    var bar = callbarBox();
    if (!bar) return;

    var targets = heroTargets();
    var covered = false;
    var shiftNeed = 0;
    for (var i = 0; i < targets.length; i++) {
      var r = rectOf(targets[i]);
      if (!r) continue;
      if (r.bottom > bar.top) covered = true;
      var visible = r.bottom > 0 && r.top < window.innerHeight;
      if (visible && r.bottom > bar.top && r.top < bar.bottom) {
        shiftNeed = Math.max(shiftNeed, r.bottom - bar.top + 8);
      }
    }
    if (!covered) return;

    var currentPad = parseFloat(window.getComputedStyle(inner).paddingBottom) || 0;
    var needPad = Math.ceil(window.innerHeight - bar.top + 16);
    document.documentElement.style.setProperty("--tfa-hero-clear", Math.max(currentPad, needPad) + "px");
    document.documentElement.classList.add("tfa-hero-clear");

    if (shiftNeed <= 0) return;
    shiftHero(shiftNeed);
  }

  function shiftHero(shiftNeed) {
    var logo = document.querySelector("#tfa-home #top .hero-logo");
    var nav = document.querySelector("nav.nav");
    var logoTop = logo ? logo.getBoundingClientRect().top : 0;
    var navBottom = nav ? nav.getBoundingClientRect().bottom : 0;
    var room = Math.max(0, logoTop - navBottom - 4);
    var shift = Math.min(shiftNeed, room);
    if (shift > 0) inner.style.transform = "translateY(" + (-shift) + "px)";
  }

  function visibleCallbarOverlap() {
    var bar = callbarBox();
    if (!bar) return 0;
    var worst = 0;
    var targets = heroTargets();
    for (var i = 0; i < targets.length; i++) {
      var r = rectOf(targets[i]);
      if (!r) continue;
      var visible = r.bottom > 0 && r.top < window.innerHeight;
      if (visible && r.bottom > bar.top && r.top < bar.bottom) {
        worst = Math.max(worst, r.bottom - bar.top + 8);
      }
    }
    return worst;
  }

  function update() {
    scheduled = false;
    document.documentElement.classList.remove("tfa-hero-tight", "tfa-hero-tight-2", "tfa-hero-tight-3", "tfa-hero-tight-4", "tfa-hero-tight-5", "tfa-hero-tight-6");
    clearCallbar();
    var leftover = visibleCallbarOverlap();
    var tight = ["tfa-hero-tight", "tfa-hero-tight-2", "tfa-hero-tight-3", "tfa-hero-tight-4", "tfa-hero-tight-5", "tfa-hero-tight-6"];
    for (var t = 0; leftover > 0 && t < tight.length; t++) {
      document.documentElement.classList.add(tight[t]);
      clearCallbar();
      leftover = visibleCallbarOverlap();
      if (leftover > 0) shiftHero(leftover);
      leftover = visibleCallbarOverlap();
    }
    var targets = heroTargets();
    var car = drive ? rectOf(drive.querySelector(".tfa-drive-launch")) : null;
    var bubble = qq ? rectOf(qq.querySelector(".tfa-qq-launch")) : null;
    var wouldCover = hitsAny(car, targets) || hitsAny(bubble, targets);
    if (wouldCover && !(window.scrollY >= 600 && buttonsPastLaunchers())) setLaunchersHidden(true);
    else setLaunchersHidden(false);

    if (!wouldCover) return;
    car = drive ? rectOf(drive.querySelector(".tfa-drive-launch")) : null;
    bubble = qq ? rectOf(qq.querySelector(".tfa-qq-launch")) : null;
    if ((hitsAny(car, heroButtons()) || hitsAny(bubble, heroButtons())) && drive && !drive.classList.contains("is-deferred")) {
      setLaunchersHidden(true);
    }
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
  if ("ResizeObserver" in window) new ResizeObserver(schedule).observe(inner);
})();
