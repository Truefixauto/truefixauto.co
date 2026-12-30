/* Tiny search bootstrap. Loads the engine and index only after intent or open. */
(function () {
  if (window.__tfaSearchBoot) return;
  window.__tfaSearchBoot = 1;

  var phoneQuery = window.matchMedia("(max-width: 900px)");
  var loading = null;
  var pendingOpen = false;

  function $(sel, root) { return (root || document).querySelector(sel); }

  function placeButton() {
    var btn = $(".tfa-search-btn");
    var actions = $(".nav-actions");
    var links = $(".nav .nav-links");
    var nav = $(".nav");
    if (!btn || !actions || !links || !nav) return;
    var compact = phoneQuery.matches || nav.classList.contains("tfa-search-compact");
    if (compact) {
      if (btn.previousElementSibling !== links) links.after(btn);
    } else if (btn.parentNode !== actions || actions.firstElementChild !== btn) {
      actions.insertBefore(btn, actions.firstChild);
    }
  }

  function syncCompactNav() {
    var nav = $(".nav");
    if (!nav || phoneQuery.matches) {
      if (nav) nav.classList.remove("tfa-search-compact");
      placeButton();
      return;
    }
    nav.classList.remove("tfa-search-compact");
    placeButton();
    var overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
    if (overflow) nav.classList.add("tfa-search-compact");
    placeButton();
  }

  function loadCss() {
    if (document.getElementById("tfa-search-css")) return;
    var link = document.createElement("link");
    link.id = "tfa-search-css";
    link.rel = "stylesheet";
    link.href = "/css/site-search.css?v=2";
    document.head.appendChild(link);
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var existing = document.querySelector('script[src="' + src + '"]');
      if (existing) {
        if (existing.getAttribute("data-loaded") === "1") resolve();
        else existing.addEventListener("load", function () { resolve(); });
        return;
      }
      var script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = function () {
        script.setAttribute("data-loaded", "1");
        resolve();
      };
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  function preload() {
    if (loading) return loading;
    loadCss();
    loading = loadScript("/js/search-engine.js?v=1").then(function () {
      return loadScript("/js/site-search.js?v=1");
    }).then(function () {
      if (pendingOpen && window.TFASearch && window.TFASearch.open) {
        pendingOpen = false;
        window.TFASearch.open();
      }
    }).catch(function () {
      loading = null;
    });
    return loading;
  }

  function focusShell() {
    var overlay = document.getElementById("tfa-search-overlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "tfa-search-overlay";
      overlay.innerHTML = '<div class="ss-dialog" role="dialog" aria-modal="true" aria-labelledby="tfa-search-title"><div class="ss-head"><div class="ss-titlebar"><h2 class="ss-title" id="tfa-search-title">Search TrueFix Auto</h2><button class="ss-close" type="button" aria-label="Close search">Close</button></div><div class="ss-inputwrap"><input id="tfa-search-input" type="search" enterkeyhint="search" autocomplete="off" aria-label="Search services, symptoms, or codes" placeholder="Search services, symptoms, or codes" data-clarity-mask="true"><button class="ss-clear" type="button" aria-label="Clear search" hidden>×</button></div></div><div class="ss-body" id="tfa-search-body"></div><div class="ss-footer"><div class="ss-actions"><button class="ss-action ss-book" type="button">Schedule Service</button><a class="ss-action ss-call" href="tel:+17198773191">Call TrueFix</a></div></div></div>';
      document.body.appendChild(overlay);
    }
    overlay.hidden = false;
    var field = overlay.querySelector("#tfa-search-input");
    if (field) field.focus({ preventScroll: true });
  }

  function openSearch() {
    pendingOpen = true;
    if (!(window.TFASearch && window.TFASearch.open)) focusShell();
    preload();
    if (window.TFASearch && window.TFASearch.open) {
      pendingOpen = false;
      window.TFASearch.open();
    }
  }

  function bind() {
    placeButton();
    var btn = $(".tfa-search-btn");
    if (!btn || btn.getAttribute("data-bound") === "1") return;
    btn.setAttribute("data-bound", "1");
    btn.addEventListener("pointerenter", preload, { passive: true });
    btn.addEventListener("focus", preload);
    btn.addEventListener("pointerdown", preload, { passive: true });
    btn.addEventListener("click", function (event) {
      event.preventDefault();
      openSearch();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
  window.addEventListener("resize", syncCompactNav);
  if (phoneQuery.addEventListener) phoneQuery.addEventListener("change", syncCompactNav);
  else if (phoneQuery.addListener) phoneQuery.addListener(syncCompactNav);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", syncCompactNav);
  else syncCompactNav();
  window.addEventListener("load", syncCompactNav);
  if (window.ResizeObserver) {
    var overflowWatch = new ResizeObserver(function () { syncCompactNav(); });
    overflowWatch.observe(document.documentElement);
  }
})();
