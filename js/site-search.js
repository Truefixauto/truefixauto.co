/* TrueFix Auto instant search dialog. */
(function () {
  if (window.TFASearch) return;

  var engine = window.TFASearchEngine;
  var index = null;
  var indexPromise = null;
  var overlay = null;
  var input = null;
  var body = null;
  var lastFocus = null;
  var activeIndex = -1;
  var debounceTimer = 0;
  var analyticsTimer = 0;
  var lastTracked = "";
  var searched = false;

  var ICONS = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
    close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    arrow: '<svg class="ss-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>',
    brake: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="12" r="8"/><circle cx="11" cy="12" r="3"/><path d="M18 5c3 3 4 10 1 14"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4.5 6v5.5c0 4.5 3 7.6 7.5 9.5 4.5-1.9 7.5-5 7.5-9.5V6L12 3Z"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5V4.5Z"/><path d="M8 6h8M8 10h6"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 2Z"/></svg>',
    oil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z"/></svg>',
    wheel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/></svg>',
    warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 4h.01"/></svg>',
    code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8"/></svg>',
    check: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>'
  };

  function shopId() {
    return (index && index.shopId) || "3cb3215a-6490-4fc7-a79a-b58e09e67d48";
  }
  function phoneTel() {
    return (index && index.phoneTel) || "+17198773191";
  }

  function track(name, params) {
    var host = location.hostname;
    if (host !== "truefixauto.co" && host !== "www.truefixauto.co") return;
    if (navigator.webdriver) return;
    if (location.search.indexOf("no_analytics=1") !== -1) return;
    var payload = params || {};
    payload.page_path = location.pathname;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: name }, payload));
    if (typeof window.gtag === "function") window.gtag("event", name, payload);
  }

  function markSearchSession() {
    try { sessionStorage.setItem("tfa-search-session", "1"); } catch (err) {}
  }

  function loadIndex() {
    if (index) return Promise.resolve(index);
    if (indexPromise) return indexPromise;
    indexPromise = fetch("/search.json?v=5", { credentials: "same-origin" }).then(function (res) {
      if (!res.ok) throw new Error("index");
      return res.json();
    }).then(function (data) {
      index = data;
      return index;
    });
    return indexPromise;
  }

  function iconFor(item) {
    var url = (item && item.url) || "";
    if (/oil-change/.test(url)) return ICONS.oil;
    if (/brake/.test(url)) return ICONS.brake;
    if (/alignment/.test(url)) return ICONS.wheel;
    if (/warning-lights/.test(url)) return ICONS.warning;
    if (/code-lookup/.test(url)) return ICONS.code;
    if (item && item.kind === "tool") return ICONS.shield;
    if (item && item.kind === "guide") return ICONS.book;
    return ICONS.wheel;
  }

  function cardHtml(item, extraClass) {
    var esc = engine.escapeHtml;
    var cls = "ss-card" + (extraClass ? " " + extraClass : "");
    var price = item.price ? '<span class="ss-price">' + esc(item.price) + "</span>" : "";
    var badge = item.badge ? '<span class="ss-badge">' + ICONS.check + esc(item.badge) + "</span>" : "";
    var desc = item.desc ? '<span class="ss-desc">' + esc(item.desc) + "</span>" : "";
    return '<a class="' + cls + '" href="' + esc(item.url) + '" data-kind="' + esc(item.kind || "") + '">' +
      '<span class="ss-icon">' + iconFor(item) + "</span>" +
      '<span class="ss-copy"><span class="ss-name">' + esc(item.title) + "</span>" + desc + badge + "</span>" +
      price + ICONS.arrow + "</a>";
  }

  function section(label, html) {
    if (!html) return "";
    return '<section><div class="ss-label">' + engine.escapeHtml(label) + "</div>" + html + "</section>";
  }

  function cards(list, extraClass) {
    return (list || []).map(function (item) { return cardHtml(item, extraClass); }).join("");
  }

  function renderEmpty() {
    var common = engine.commonSearches(index || {});
    body.innerHTML = section("Common searches", '<div class="ss-common">' + common.map(function (item) {
      return cardHtml(item);
    }).join("") + "</div>");
    activeIndex = -1;
  }

  function renderResults(result) {
    if (result.privacy && result.privacy.blocked) {
      body.innerHTML = '<p class="ss-status">' + engine.escapeHtml(result.note) + "</p>";
      activeIndex = -1;
      return;
    }
    if (result.empty) {
      renderEmpty();
      return;
    }
    if (result.noResults) {
      body.innerHTML = '<p class="ss-status">' + engine.escapeHtml(result.note || "No matching pages. Call TrueFix or schedule service and we can help from there.") + "</p>";
      activeIndex = -1;
      trackNoResults(result.query);
      return;
    }
    var html = "";
    if (result.recommended && result.recommended.compact) {
      html += cardHtml(result.recommended);
      if (result.recommended.callHref) {
        html += '<p class="ss-note"><a href="' + engine.escapeHtml(result.recommended.callHref) + '">' + engine.escapeHtml(result.recommended.callLabel || "Call") + "</a></p>";
      }
    } else if (result.recommended) {
      html += section(result.recommended.kind === "tool" ? "Recommended tool" : "Recommended service", cardHtml(result.recommended, "ss-primary"));
      if (result.note) html += '<p class="ss-note">' + engine.escapeHtml(result.note) + "</p>";
    }
    if (result.tools && result.tools.length) html += section("Related tools", cards(result.tools, "ss-tool"));
    if (result.guides && result.guides.length) html += section("Related guides", cards(result.guides));
    if (result.vehicles && result.vehicles.length) html += section("Vehicles", cards(result.vehicles));
    if (result.pages && result.pages.length) html += section("More pages", cards(result.pages));
    body.innerHTML = html;
    activeIndex = -1;
  }

  function resultLinks() {
    return overlay ? Array.prototype.slice.call(overlay.querySelectorAll(".ss-card")) : [];
  }

  function setActive(next) {
    var links = resultLinks();
    if (!links.length) {
      activeIndex = -1;
      return;
    }
    if (next < 0) next = links.length - 1;
    if (next >= links.length) next = 0;
    activeIndex = next;
    links.forEach(function (link, i) {
      link.classList.toggle("is-active", i === activeIndex);
    });
    links[activeIndex].focus();
  }

  function trackSearch(query, result) {
    var safe = engine.sanitizeForAnalytics(query);
    if (!safe || safe === lastTracked) return;
    lastTracked = safe;
    searched = true;
    markSearchSession();
    track("site_search", { search_term: safe, result_count: result && result.noResults ? 0 : 1 });
  }

  function trackNoResults(query) {
    var safe = engine.sanitizeForAnalytics(query);
    if (!safe) return;
    track("site_search_no_results", { search_term: safe });
  }

  function runSearch() {
    var query = input.value;
    overlay.querySelector(".ss-clear").hidden = !query;
    if (!engine) return;
    var result = engine.search(query, index || { pages: [], prices: {} });
    renderResults(result);
    clearTimeout(analyticsTimer);
    if (query.trim() && !(result.privacy && result.privacy.blocked)) {
      analyticsTimer = setTimeout(function () { trackSearch(query, result); }, 500);
    }
  }

  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = document.getElementById("tfa-search-overlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "tfa-search-overlay";
      document.body.appendChild(overlay);
    }
    if (overlay.getAttribute("data-ready") === "1") return overlay;
    var keptValue = "";
    var prior = overlay.querySelector("#tfa-search-input");
    if (prior) keptValue = prior.value;
    overlay.hidden = true;
    overlay.innerHTML =
      '<div class="ss-dialog" role="dialog" aria-modal="true" aria-labelledby="tfa-search-title">' +
        '<div class="ss-head"><div class="ss-titlebar"><h2 class="ss-title" id="tfa-search-title">Search TrueFix Auto</h2>' +
        '<button class="ss-close" type="button" aria-label="Close search">' + ICONS.close + " Close</button></div>" +
        '<div class="ss-inputwrap">' + ICONS.search +
        '<input id="tfa-search-input" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Search services, symptoms, or codes" placeholder="Search services or codes" data-clarity-mask="true">' +
        '<button class="ss-clear" type="button" aria-label="Clear search" hidden>×</button></div></div>' +
        '<div class="ss-body" id="tfa-search-body"></div>' +
        '<div class="ss-footer"><div class="ss-actions">' +
        '<button class="ss-action ss-book" type="button">' + ICONS.calendar + "Schedule Service</button>" +
        '<a class="ss-action ss-call" href="tel:' + phoneTel() + '">' + ICONS.phone + "Call TrueFix</a>" +
        '</div><div class="ss-keys"><span><kbd>↑</kbd><kbd>↓</kbd>Move</span><span><kbd>Enter</kbd>Open</span><span><kbd>Esc</kbd>Close</span></div></div>' +
      "</div>";
    input = overlay.querySelector("#tfa-search-input");
    body = overlay.querySelector("#tfa-search-body");
    if (keptValue) input.value = keptValue;

    overlay.querySelector(".ss-close").addEventListener("click", close);
    overlay.querySelector(".ss-clear").addEventListener("click", function () {
      input.value = "";
      input.focus();
      runSearch();
    });
    overlay.querySelector(".ss-book").addEventListener("click", function () {
      if (searched) {
        try {
          if (sessionStorage.getItem("tfa-search-session") === "1") track("site_search_booking", { link_text: "Schedule Service" });
        } catch (err) {
          track("site_search_booking", { link_text: "Schedule Service" });
        }
      }
      close();
      if (typeof window.onShowBooking === "function") window.onShowBooking(shopId());
      else if (window.TFABooking && typeof window.TFABooking.showFallback === "function") window.TFABooking.showFallback();
    });
    overlay.addEventListener("click", function (event) {
      if (event.target === overlay) close();
      var link = event.target.closest && event.target.closest(".ss-card");
      if (link) {
        var safe = engine.sanitizeForAnalytics(input.value);
        track("site_search_result_click", { search_term: safe, link_url: link.getAttribute("href") || "", link_text: (link.querySelector(".ss-name") || {}).textContent || "" });
        markSearchSession();
      }
    });
    input.addEventListener("input", function () {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(runSearch, 80);
    });
    input.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        clearTimeout(debounceTimer);
        runSearch();
      }
    });
    overlay.addEventListener("keydown", onKey);
    overlay.setAttribute("data-ready", "1");
    return overlay;
  }

  function focusables() {
    return Array.prototype.slice.call(overlay.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])')).filter(function (el) {
      return !el.hidden && el.offsetParent !== null;
    });
  }

  function onKey(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive(activeIndex + 1);
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive(activeIndex - 1);
      return;
    }
    if (event.key === "Enter" && document.activeElement === input) {
      event.preventDefault();
      clearTimeout(debounceTimer);
      runSearch();
      var links = resultLinks();
      if (links[0]) links[Math.max(0, activeIndex)].click();
      return;
    }
    if (event.key === "Tab") {
      var items = focusables();
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  function currentZoom() {
    var zoom = parseFloat(window.getComputedStyle(document.documentElement).zoom);
    return zoom > 0 ? zoom : 1;
  }

  function fitViewport() {
    if (!overlay || overlay.hidden) return;
    var zoom = currentZoom();
    var viewport = window.visualViewport;
    var height = (viewport ? viewport.height : window.innerHeight) / zoom;
    var top = (viewport ? viewport.offsetTop : 0) / zoom;
    overlay.style.position = "fixed";
    overlay.style.top = top + "px";
    overlay.style.height = height + "px";
    overlay.style.bottom = "auto";
    overlay.style.maxHeight = height + "px";
  }

  function open() {
    ensureOverlay();
    lastFocus = document.querySelector(".tfa-search-btn") || document.activeElement;
    overlay.hidden = false;
    document.documentElement.style.overflow = "hidden";
    input.focus({ preventScroll: true });
    loadIndex().then(function () {
      overlay.querySelector(".ss-call").setAttribute("href", "tel:" + phoneTel());
      runSearch();
    }).catch(function () {
      body.innerHTML = '<p class="ss-status">Search is unavailable right now. You can still schedule service or call.</p>';
    });
    if (!index) renderEmptySafe();
    fitViewport();
  }

  function renderEmptySafe() {
    if (!body) return;
    if (engine) renderEmpty();
    else body.innerHTML = '<p class="ss-status">Loading search…</p>';
  }

  function close() {
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    overlay.style.height = "";
    overlay.style.top = "";
    document.documentElement.style.overflow = "";
    var searchBtn = document.querySelector(".tfa-search-btn");
    if (searchBtn && searchBtn.focus) searchBtn.focus();
    else if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  window.addEventListener("resize", fitViewport);
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", fitViewport);
    window.visualViewport.addEventListener("scroll", fitViewport);
  }

  window.TFASearch = { open: open, close: close, loadIndex: loadIndex };
})();
