/* First-visit search hint. Points at the nav search button, then gets out of the way. */
(function () {
  if (window.__tfaSearchHint) return;
  window.__tfaSearchHint = 1;

  var SEEN_KEY = "tfa-search-hint-seen";
  var USED_KEY = "tfa-search-used";
  var DELAY_MS = 2000;
  var STAY_MS = 4000;
  var FADE_MS = 280;
  var STYLE_ID = "tfa-search-hint-css";
  var HINT_ID = "tfa-search-hint";

  var force = false;
  try {
    force = new URL(window.location.href).searchParams.get("searchhint") === "1";
  } catch (err) {}

  var tip = null;
  var showTimer = 0;
  var hideTimer = 0;
  var fadeTimer = 0;
  var waitTimer = 0;
  var startedAt = 0;
  var visible = false;
  var finished = false;
  var holding = false;

  function fileOf(path) {
    var clean = String(path || "").split("?")[0].split("#")[0].replace(/\/+$/, "");
    var parts = clean.split("/");
    return (parts[parts.length - 1] || "").toLowerCase();
  }

  function excludedPage() {
    var body = document.body;
    var path = String(location.pathname || "").split("?")[0].replace(/\/+$/, "").toLowerCase();
    var file = fileOf(path);
    var lang = (document.documentElement.getAttribute("lang") || "").toLowerCase();
    if (lang.indexOf("es") === 0) return true;
    if (body) {
      if (body.id === "tfa-404") return true;
      if (body.classList.contains("tfa-hide-drive")) return true;
    }
    if (file === "404.html" || file === "404" || file === "espanol.html" || file === "espanol") return true;
    if (file === "toolbox.html" || file === "toolbox" || path === "/toolbox" || path.slice(-8) === "/toolbox") return true;
    if (path === "/404" || path.slice(-4) === "/404") return true;
    return false;
  }

  function readStore(key) {
    try {
      return { ok: true, value: localStorage.getItem(key) };
    } catch (err) {
      return { ok: false, value: null };
    }
  }

  function writeStore(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (err) {
      return false;
    }
  }

  function searchAlreadyUsed() {
    var used = readStore(USED_KEY);
    if (!used.ok) return true;
    if (used.value === "1") return true;
    try {
      if (sessionStorage.getItem("tfa-search-session") === "1") return true;
    } catch (err) {}
    return false;
  }

  function markSearchUsed() {
    writeStore(USED_KEY, "1");
  }

  function markSeen() {
    writeStore(SEEN_KEY, "1");
  }

  function reducedMotion() {
    try {
      return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (err) {
      return false;
    }
  }

  function phoneLayout() {
    try {
      return !!(window.matchMedia && window.matchMedia("(max-width: 900px)").matches);
    } catch (err) {
      return window.innerWidth <= 900;
    }
  }

  function zoomFactor() {
    var z = parseFloat(window.getComputedStyle(document.documentElement).zoom);
    return z > 0 ? z : 1;
  }

  function cssRect(el) {
    var rect = el.getBoundingClientRect();
    var z = zoomFactor();
    if (z === 1) return rect;
    return {
      left: rect.left / z,
      right: rect.right / z,
      top: rect.top / z,
      bottom: rect.bottom / z,
      width: rect.width / z,
      height: rect.height / z
    };
  }

  function visibleBox(el) {
    if (!el || el.hidden) return null;
    var style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden" || style.visibility === "collapse") return null;
    if (Number(style.opacity) === 0) return null;
    var rect = cssRect(el);
    if (rect.width < 2 || rect.height < 2) return null;
    return rect;
  }

  function searchButton() {
    var buttons = document.querySelectorAll(".tfa-search-btn");
    for (var i = 0; i < buttons.length; i++) {
      if (visibleBox(buttons[i])) return buttons[i];
    }
    return buttons[0] || null;
  }

  function panelOpen() {
    if (document.documentElement.classList.contains("tfa-booking-open")) return true;
    if (document.querySelector(".nav-drop.is-open")) return true;

    var overlay = document.getElementById("tfa-search-overlay");
    if (overlay && !overlay.hidden && visibleBox(overlay)) return true;

    var booking = document.getElementById("tekmetricBookingModal");
    if (booking && visibleBox(booking)) return true;

    var loading = document.getElementById("tfa-book-loading");
    if (loading && !loading.hidden && visibleBox(loading)) return true;

    var fail = document.getElementById("tfa-book-fail");
    if (fail && !fail.hidden && visibleBox(fail)) return true;

    var drivePanel = document.getElementById("tfa-drive-panel");
    if (drivePanel && !drivePanel.hidden && visibleBox(drivePanel)) return true;

    var qq = document.getElementById("tfa-qq-panel");
    if (qq && !qq.hidden && visibleBox(qq)) return true;

    var insider = document.querySelector(".tfa-insider");
    if (insider && !insider.hidden && visibleBox(insider)) return true;

    var toast = document.getElementById("tfa-gc-toast");
    if (toast && !toast.hidden) return true;

    var dialogs = document.querySelectorAll('[role="dialog"], [aria-modal="true"]');
    for (var i = 0; i < dialogs.length; i++) {
      var dialog = dialogs[i];
      if (tip && (dialog === tip || tip.contains(dialog))) continue;
      if (dialog.hidden) continue;
      if (visibleBox(dialog)) return true;
    }
    return false;
  }

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent =
      "#" + HINT_ID + "{position:fixed;z-index:49;box-sizing:border-box;width:max-content;max-width:calc(100vw - 20px);margin:0;background:#408432;color:#fff;font-family:Barlow,\"Barlow Fallback\",sans-serif;font-weight:600;letter-spacing:0;text-align:center;pointer-events:none;opacity:0;}" +
      "#" + HINT_ID + ".is-in{opacity:1;}" +
      "#" + HINT_ID + ".is-fade{transition:opacity " + FADE_MS + "ms ease;}" +
      "#" + HINT_ID + "[hidden]{display:none!important;}" +
      "#" + HINT_ID + " .tfa-search-hint-tail{display:none;}" +
      "@media (min-width:901px){" +
        "#" + HINT_ID + "{padding:9px 14px;border-radius:10px;font-size:16px;line-height:20px;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.28);}" +
        "#" + HINT_ID + "::before{content:\"\";position:absolute;top:-8px;left:var(--arrow,50%);width:0;height:0;border-left:8px solid transparent;border-right:8px solid transparent;border-bottom:8px solid #408432;}" +
      "}" +
      "@media (max-width:900px){" +
        "#" + HINT_ID + "{padding:5px 11px;border-radius:16px;font-size:12.5px;line-height:16px;white-space:nowrap;box-shadow:0 3px 9px rgba(0,0,0,.25);}" +
        "#" + HINT_ID + " .tfa-search-hint-tail{display:block;position:absolute;top:-6px;left:var(--arrow,calc(100% - 30px));width:15px;height:9px;overflow:visible;fill:#408432;}" +
      "}" +
      "@media (prefers-reduced-motion:reduce){#" + HINT_ID + ".is-fade{transition:none;}}" +
      "@media (max-width:900px) and (max-width:340px){#" + HINT_ID + "{white-space:normal;}}" +
      "#" + HINT_ID + ".is-compact{padding:3px 8px;font-size:11px;line-height:14px;}";
    document.head.appendChild(style);
  }

  function ensureTip() {
    if (tip && tip.parentNode) return tip;
    ensureStyle();
    tip = document.createElement("div");
    tip.id = HINT_ID;
    tip.setAttribute("role", "tooltip");
    tip.hidden = true;
    var landmark = document.querySelector("header, nav, main") || document.body;
    if (landmark === document.body) tip.setAttribute("role", "region");
    landmark.appendChild(tip);
    return tip;
  }

  function fillTip() {
    var mobile = phoneLayout();
    var mode = mobile ? "mobile" : "desktop";
    if (tip.getAttribute("data-mode") === mode) return;
    tip.setAttribute("data-mode", mode);
    if (mobile) {
      tip.innerHTML = '<span>Search services &amp; prices</span><svg class="tfa-search-hint-tail" viewBox="0 0 15 9" aria-hidden="true"><path d="M0 9C5 8 9.5 4.5 14 0C14.4 3.5 13.6 6.8 11.5 9Z"/></svg>';
    } else {
      tip.textContent = "Search services, prices and more";
    }
  }

  function overlaps(a, b, pad) {
    if (!a || !b) return false;
    return !(a.right < b.left - pad || a.left > b.right + pad || a.bottom < b.top - pad || a.top > b.bottom + pad);
  }

  function footerInView() {
    var footer = document.querySelector(".footer");
    if (!footer) return false;
    var box = footer.getBoundingClientRect();
    return box.top < window.innerHeight - 4 && box.bottom > 4;
  }

  var delayed = false;

  function nearTop() {
    if ((window.scrollY || window.pageYOffset || 0) > 32) return false;
    if (footerInView()) return false;
    var btn = searchButton();
    var box = btn && visibleBox(btn);
    if (!box) return false;
    return box.bottom > 8 && box.top < window.innerHeight - 8;
  }

  function placeTip() {
    if (!tip || tip.hidden) return false;
    if (!nearTop() && !delayed) return false;
    if (delayed && footerInView()) return false;
    var btn = searchButton();
    var nav = document.querySelector("nav.nav");
    if (!btn || !nav) return false;
    var btnBox = visibleBox(btn);
    var navBox = cssRect(nav);
    if (!btnBox || navBox.height < 2) return false;

    fillTip();
    tip.classList.remove("is-compact");
    var icon = btn.querySelector("svg") || btn;
    var iconBox = cssRect(icon);
    var center = iconBox.left + iconBox.width / 2;
    var mobile = phoneLayout();
    var blockers = document.querySelectorAll("nav.nav, .nav-links, .nav-links a, .nav-links .nav-drop-btn, .hero-logo, #top h1, h1, h2, h3, #top .hero-inner > p, .hero-addr, .hero-meta, #top .btn, .tfa-drive-launch, .tfa-qq-launch, .footer-social, .footer, .footer a, #garage-club, .tfa-gc-foot, .callbar, .btn-book, .nav-actions .btn, .nye-cta");

    function measure() {
      tip.style.left = "0px";
      tip.style.top = "0px";
      var tipBox = cssRect(tip);
      return { tw: tipBox.width, th: tipBox.height };
    }

    function clearOfBlockers(left, top, tw, th) {
      if (left < 8 || top < 4 || left + tw > window.innerWidth - 8 || top + th > window.innerHeight - 8) return false;
      var placed = { left: left, right: left + tw, top: top - (mobile ? 8 : 0), bottom: top + th };
      for (var b = 0; b < blockers.length; b++) {
        var blockBox = visibleBox(blockers[b]);
        if (!blockBox) continue;
        if (blockBox.bottom < 0 || blockBox.top > window.innerHeight) continue;
        if (overlaps(placed, blockBox, 3)) return false;
      }
      return true;
    }

    function candidates(tw, th) {
      var list = [];
      var below = Math.max(navBox.bottom, btnBox.bottom) + (mobile ? 12 : 10);
      var preferredLeft = mobile
        ? Math.max(10, Math.min(window.innerWidth - 10 - tw, center + 16 - tw))
        : Math.max(10, Math.min(center - tw / 2, window.innerWidth - 10 - tw));
      list.push({ left: preferredLeft, top: below });
      var texts = document.querySelectorAll("h1, h2, h3, .hero-addr, #top .hero-inner > p, #top .btn, #top .hero-logo");
      for (var i = 0; i < texts.length; i++) {
        var box = visibleBox(texts[i]);
        if (!box || box.bottom < 0 || box.top > window.innerHeight) continue;
        list.push({ left: preferredLeft, top: box.bottom + 18 });
        list.push({ left: 10, top: box.bottom + 18 });
        list.push({ left: Math.max(8, window.innerWidth - 8 - tw), top: box.bottom + 18 });
      }
      var start = Math.max(navBox.bottom, btnBox.bottom) + 8;
      var lefts = [preferredLeft, 10, Math.max(8, window.innerWidth - 8 - tw)];
      for (var top = start; top + th <= window.innerHeight - 8; top += 6) {
        for (var li = 0; li < lefts.length; li++) list.push({ left: lefts[li], top: top });
      }
      return list;
    }

    function choose(tw, th) {
      var options = candidates(tw, th);
      for (var i = 0; i < options.length; i++) {
        var left = options[i].left;
        var top = options[i].top;
        if (clearOfBlockers(left, top, tw, th)) return { left: left, top: top };
      }
      return null;
    }

    var size = measure();
    var spot = choose(size.tw, size.th);
    if (!spot) {
      tip.classList.add("is-compact");
      size = measure();
      spot = choose(size.tw, size.th);
    }
    if (!spot) return false;

    var arrow = center - spot.left - (mobile ? 14 : 8);
    tip.style.left = Math.round(spot.left) + "px";
    tip.style.top = Math.round(spot.top) + "px";
    tip.style.setProperty("--arrow", Math.round(Math.max(8, Math.min(size.tw - 22, arrow))) + "px");
    return true;
  }

  function clearTimers() {
    if (showTimer) { clearTimeout(showTimer); showTimer = 0; }
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = 0; }
    if (fadeTimer) { clearTimeout(fadeTimer); fadeTimer = 0; }
    if (waitTimer) { clearTimeout(waitTimer); waitTimer = 0; }
  }

  function releaseHold() {
    if (!holding) return;
    holding = false;
    if (window.TFASearchHint) {
      window.TFASearchHint.holding = false;
      window.TFASearchHint.done = true;
    }
    try {
      window.dispatchEvent(new Event("tfa-search-hint-done"));
    } catch (err) {
      var ev = document.createEvent("Event");
      ev.initEvent("tfa-search-hint-done", true, true);
      window.dispatchEvent(ev);
    }
  }

  function finishHint() {
    if (finished) return;
    finished = true;
    visible = false;
    clearTimers();
    if (tip) {
      tip.classList.remove("is-in");
      tip.hidden = true;
    }
    releaseHold();
  }

  function hideNow(immediate) {
    if (!visible && !tip) {
      finishHint();
      return;
    }
    visible = false;
    clearTimers();
    if (!tip) {
      finishHint();
      return;
    }
    tip.classList.remove("is-in");
    if (immediate || reducedMotion()) {
      finishHint();
      return;
    }
    fadeTimer = setTimeout(finishHint, FADE_MS);
  }

  function showTip() {
    if (finished) return;
    if (searchAlreadyUsed() && !force) {
      finishHint();
      return;
    }
    if (panelOpen()) {
      waitTimer = setTimeout(showTip, 200);
      return;
    }
    if (!nearTop() && !delayed) {
      finishHint();
      return;
    }
    ensureTip();
    fillTip();
    tip.hidden = false;
    if (!placeTip()) {
      tip.hidden = true;
      delayed = true;
      return;
    }
    markSeen();
    visible = true;
    if (reducedMotion()) tip.classList.add("is-in");
    else {
      tip.classList.add("is-fade");
      requestAnimationFrame(function () {
        if (tip && visible) tip.classList.add("is-in");
      });
    }
    hideTimer = setTimeout(hideNow, STAY_MS + (reducedMotion() ? 0 : FADE_MS));
  }

  function scheduleShow() {
    if (finished) return;
    var wait = DELAY_MS;
    if (startedAt) wait = Math.max(0, DELAY_MS - (Date.now() - startedAt));
    showTimer = setTimeout(function () {
      showTimer = 0;
      showTip();
    }, wait);
  }

  function onSearchIntent(event) {
    var target = event.target;
    if (!target || !target.closest) return;
    if (target.closest(".tfa-search-btn") || target.closest("#tfa-search-overlay")) {
      markSearchUsed();
      if (visible || holding) hideNow(true);
      else if (!finished && holding) finishHint();
    }
  }

  var uiTick = 0;
  function onUiChange() {
    if (uiTick) return;
    uiTick = 1;
    requestAnimationFrame(function () {
      uiTick = 0;
      if (searchAlreadyUsed() && !force && (visible || holding) && !finished) {
        hideNow(true);
        return;
      }
      if (visible && panelOpen()) hideNow(true);
      else if (visible && !placeTip()) {
        if (delayed) {
          visible = false;
          tip.hidden = true;
        } else hideNow(true);
      } else if (visible && !nearTop() && !delayed) hideNow(true);
    });
  }

  function bindWatchers() {
    document.addEventListener("pointerdown", onSearchIntent, true);
    document.addEventListener("click", onSearchIntent, true);
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && visible) hideNow(true);
    });
    window.addEventListener("resize", function () { if (visible) placeTip(); });
    window.addEventListener("scroll", function () {
      if (delayed && !finished && !visible) {
        showTip();
        return;
      }
      if (!visible) return;
      if (!placeTip()) {
        if (delayed) {
          visible = false;
          if (tip) tip.hidden = true;
        } else hideNow(true);
      } else if (!nearTop() && !delayed) hideNow(true);
    }, { passive: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", function () { if (visible) placeTip(); });
      window.visualViewport.addEventListener("scroll", function () { if (visible) placeTip(); });
    }
    var observer = new MutationObserver(onUiChange);
    observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden", "aria-expanded"] });
    var holiday = document.getElementById("tfa-holiday");
    if (holiday) {
      holiday.addEventListener("click", function () {
        setTimeout(function () { if (visible) placeTip(); }, 0);
      });
    }
    document.addEventListener("click", function (event) {
      if (event.target && event.target.closest && event.target.closest(".nye-dismiss, #tfa-holiday")) {
        setTimeout(function () { if (visible) placeTip(); }, 0);
        setTimeout(function () { if (visible) placeTip(); }, 80);
      }
    });
  }

  function decideShow() {
    if (excludedPage() || !searchButton()) return false;
    if (force) return true;
    var seen = readStore(SEEN_KEY);
    var used = readStore(USED_KEY);
    if (!seen.ok || !used.ok) return false;
    return seen.value !== "1" && !searchAlreadyUsed();
  }

  function boot() {
    startedAt = Date.now();
    bindWatchers();

    if (!decideShow()) {
      finished = true;
      releaseHold();
      return;
    }

    holding = true;
    window.TFASearchHint = { holding: true, done: false };
    scheduleShow();
  }

  window.TFASearchHint = { holding: true, done: false };
  holding = true;

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
