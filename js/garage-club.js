/* TrueFix Garage Club. Tiny deferred boot; panel and extras stay idle until needed. */
(function () {
  if (window.__tfaGarageClub) return;
  window.__tfaGarageClub = 1;

  var KEY = "tfa-garage-club";
  var CSS_ID = "tfa-gc-css";
  var ES = (document.documentElement.lang || "").toLowerCase().indexOf("es") === 0;
  if (ES) return;

  var ACHIEVEMENTS = [
    { id: "octopus", title: "Hidden wrench", hint: "A tool is waiting near the bottom of the shop.", line: "You found the hidden wrench." },
    { id: "mater", title: "Charged secret", hint: "Something that stores a charge sits near the copyright line.", line: "You found the hidden battery." },
    { id: "truecrew", title: "Secret bay", hint: "The shop mark on the home page likes a triple tap.", line: "You opened the secret bay." },
    { id: "search-scout", title: "Search scout", hint: "The first-visit search tip is pointing at a useful habit.", line: "You used shop search." },
    { id: "elevation", title: "Thin air", hint: "The street address is higher than it looks.", line: "You checked the shop elevation." },
    { id: "integrity-tap", title: "Integrity tap", hint: "The shop motto rewards a persistent tap.", line: "You tapped the shop motto." },
    { id: "reviews-tap", title: "Neighbor proof", hint: "The Google rating on the home page has more to say.", line: "You tapped the review line." },
    { id: "veteran-tap", title: "Veteran thanks", hint: "A home-page card about service has a thank-you underneath.", line: "You found the veteran thank-you." },
    { id: "military-tap", title: "Service salute", hint: "The military discount headline answers a triple tap.", line: "You found the service salute." },
    { id: "warranty-stamp", title: "Warranty stamp", hint: "The warranty line likes a double tap.", line: "You stamped the warranty." },
    { id: "empty-bay", title: "Empty bay", hint: "An empty bay on a missing page still opens.", line: "You opened the empty bay." },
    { id: "diesel", title: "Find Diesel", hint: "A shop dog peeks out on a few pages.", line: "Diesel checked the bay. The wrench stays. You can keep looking." },
    { id: "princess", title: "Find Princess", hint: "A smaller shop dog is harder to spot.", line: "Princess, 16 years young, has supervised this garage longer than most mechanics." },
    { id: "socket", title: "Lost 10mm socket", hint: "Every mechanic has lost one of these near the footer.", line: "You found it! Every mechanic has lost one of these." },
    { id: "search-turbo", title: "Turbo search", hint: "Try searching for a boost.", line: "Turbo engaged." },
    { id: "search-socket", title: "Socket search", hint: "Search for the missing shop tool.", line: "We've been looking for that too." },
    { id: "search-blinker", title: "Blinker fluid", hint: "Search for a fluid nobody stocks.", line: "Nice try. We don't sell that here." },
    { id: "search-flux", title: "Flux capacitor", hint: "Search for a time-travel part.", line: "Please return when you reach 88 MPH." },
    { id: "search-wallet", title: "Wallet light", hint: "Search for a warning light that is not official.", line: "Unfortunately, that isn't an official warning light." },
    { id: "search-diesel", title: "Diesel cameo", hint: "Search for the black shop dog.", line: "Diesel heard his name and trotted into search." },
    { id: "search-princess", title: "Princess cameo", hint: "Search for the white shop dog.", line: "Princess, 16 years young, has supervised this garage longer than most mechanics." },
    { id: "search-integrity", title: "Integrity search", hint: "Search the shop motto.", line: "Thanks for stopping by. We're glad you're here." },
    { id: "million-mile", title: "Million Mile Club", hint: "What's Due can go farther than most odometers.", line: "At this point, your car deserves its own retirement plan." },
    { id: "sport-mode", title: "Sport Mode", hint: "The speedometer on the 3D cluster likes a triple tap.", line: "Sport Mode: the cluster just woke up." }
  ];
  var BY_ID = {};
  ACHIEVEMENTS.forEach(function (item) { BY_ID[item.id] = item; });
  var N = ACHIEVEMENTS.length;

  var SEARCH_EGGS = [
    { id: "search-turbo", test: /^(turbo|turbo boost)$/i, boost: true },
    { id: "search-socket", test: /^(10mm|10 mm|10mm socket|10 mm socket)$/i },
    { id: "search-blinker", test: /^blinker fluid$/i },
    { id: "search-flux", test: /^flux capacitor$/i },
    { id: "search-wallet", test: /^(check wallet light|wallet light)$/i },
    { id: "search-diesel", test: /^diesel$/i, dog: "diesel" },
    { id: "search-princess", test: /^princess$/i, dog: "princess" },
    { id: "search-integrity", test: /where integrity drives/i, sign: true },
    { id: "octopus", test: /^octopus$/i },
    { id: "mater", test: /^mater$/i }
  ];

  var toastTimer = 0;
  var toastEl = null;
  var panelEl = null;
  var lastFocus = null;
  var state = load();

  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || "{}") || {};
      return { unlocked: raw.unlocked && typeof raw.unlocked === "object" ? raw.unlocked : {} };
    } catch (err) {
      return { unlocked: {} };
    }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) {}
  }
  function count() {
    var n = 0;
    ACHIEVEMENTS.forEach(function (item) { if (state.unlocked[item.id]) n += 1; });
    return n;
  }
  function reducedMotion() {
    try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
    catch (err) { return false; }
  }
  function fileOf() {
    var path = String(location.pathname || "").split("?")[0].replace(/\/+$/, "");
    var file = (path.split("/").pop() || "index.html").toLowerCase();
    if (!file || file.indexOf(".") === -1) file = "index.html";
    return file;
  }
  function ensureCss() {
    if (document.getElementById(CSS_ID)) return;
    var link = document.createElement("link");
    link.id = CSS_ID;
    link.rel = "stylesheet";
    link.href = "/css/garage-club.css?v=1";
    document.head.appendChild(link);
  }
  function track(id) {
    try {
      if (typeof window.gtag === "function") window.gtag("event", "garage_club_unlock", { achievement_id: id });
    } catch (err) {}
  }
  function unlock(id, extraLine) {
    var item = BY_ID[id];
    if (!item || state.unlocked[id]) {
      if (extraLine) showLine(extraLine);
      return false;
    }
    state.unlocked[id] = 1;
    save();
    track(id);
    showToast();
    if (extraLine) showLine(extraLine);
    renderPanel();
    return true;
  }
  function showLine(text) {
    var old = document.querySelector(".tfa-gc-float-line");
    if (old) old.remove();
    var note = document.createElement("div");
    note.className = "tfa-gc-line tfa-gc-float-line";
    note.setAttribute("role", "status");
    note.textContent = text;
    note.style.position = "fixed";
    note.style.left = "12px";
    note.style.right = "12px";
    note.style.bottom = "96px";
    note.style.zIndex = "45";
    note.style.maxWidth = "420px";
    note.style.margin = "0 auto";
    document.body.appendChild(note);
    setTimeout(function () { if (note.parentNode) note.remove(); }, reducedMotion() ? 2800 : 4200);
  }

  function bookingOrCallCovered() {
    return false;
  }

  function placeToast() {
    if (!toastEl || toastEl.hidden) return;
    var nav = document.querySelector("nav.nav");
    var top = (nav ? nav.getBoundingClientRect().bottom : 64) + 8;
    toastEl.style.top = Math.round(top) + "px";
    var books = document.querySelectorAll(".nav .btn-book, .nav-call, .nav-actions .btn, header .btn-book, header .btn-call, .callbar, .tfa-drive-launch, .tfa-qq-launch");
    var box = toastEl.getBoundingClientRect();
    for (var i = 0; i < books.length; i++) {
      var r = books[i].getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      if (r.bottom < 0 || r.top > window.innerHeight) continue;
      var hit = !(box.right < r.left || box.left > r.right || box.bottom < r.top || box.top > r.bottom);
      if (hit) {
        toastEl.style.top = Math.round(Math.max(top, r.bottom + 8)) + "px";
        box = toastEl.getBoundingClientRect();
      }
    }
    bookingOrCallCovered();
  }

  function hideToast() {
    if (!toastEl) return;
    toastEl.hidden = true;
    if (toastTimer) { clearTimeout(toastTimer); toastTimer = 0; }
  }

  function showToast() {
    ensureCss();
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.id = "tfa-gc-toast";
      toastEl.className = "tfa-gc-toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      toastEl.hidden = true;
      toastEl.innerHTML = '<button type="button" class="tfa-gc-x" aria-label="Dismiss achievement">&times;</button><p></p><div class="tfa-gc-toast-actions"><button type="button" class="tfa-gc-open">Garage Club</button></div>';
      document.body.appendChild(toastEl);
      toastEl.querySelector(".tfa-gc-x").addEventListener("click", hideToast);
      toastEl.querySelector(".tfa-gc-open").addEventListener("click", function () {
        hideToast();
        openPanel();
      });
    }
    toastEl.querySelector("p").textContent = "Achievement unlocked! You've discovered " + count() + " of " + N + " TrueFix secrets.";
    toastEl.hidden = false;
    placeToast();
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 5600);
  }

  function renderPanel() {
    if (!panelEl) return;
    var grid = panelEl.querySelector(".tfa-gc-grid");
    var html = "";
    ACHIEVEMENTS.forEach(function (item) {
      var on = !!state.unlocked[item.id];
      html += '<div class="tfa-gc-badge' + (on ? " is-on" : "") + '"><strong>' + (on ? item.title : "Locked secret") + "</strong><span>" + (on ? item.line : item.hint) + "</span></div>";
    });
    grid.innerHTML = html;
    panelEl.querySelector(".tfa-gc-count").textContent = count() + " of " + N + " secrets found";
  }

  function openPanel() {
    ensureCss();
    lastFocus = document.activeElement;
    if (!panelEl) {
      panelEl = document.createElement("div");
      panelEl.id = "tfa-gc-panel";
      panelEl.className = "tfa-gc-panel";
      panelEl.hidden = true;
      panelEl.innerHTML = '<div class="tfa-gc-card" role="dialog" aria-modal="true" aria-labelledby="tfa-gc-title"><button type="button" class="tfa-gc-close" aria-label="Close Garage Club">&times;</button><h2 id="tfa-gc-title">Garage Club</h2><p class="tfa-gc-count"></p><div class="tfa-gc-grid"></div></div>';
      document.body.appendChild(panelEl);
      panelEl.querySelector(".tfa-gc-close").addEventListener("click", closePanel);
      panelEl.addEventListener("click", function (e) { if (e.target === panelEl) closePanel(); });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && panelEl && !panelEl.hidden) closePanel();
      });
    }
    renderPanel();
    panelEl.hidden = false;
    panelEl.querySelector(".tfa-gc-close").focus();
  }
  function closePanel() {
    if (!panelEl || panelEl.hidden) return;
    panelEl.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function addFooter() {
    var legal = document.querySelector(".footer-legal");
    if (!legal || document.querySelector(".tfa-gc-foot")) return;
    var p = document.createElement("p");
    p.className = "tfa-gc-foot";
    p.innerHTML = '<button type="button">Not everything under the hood is visible. How many TrueFix secrets can you find?</button>';
    legal.parentNode.insertBefore(p, legal.nextSibling);
    p.querySelector("button").addEventListener("click", openPanel);

    var socket = document.createElement("button");
    socket.type = "button";
    socket.className = "tfa-gc-socket";
    socket.setAttribute("aria-label", "Small metal piece");
    socket.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M8 3h8v4l3 3v8l-3 3H8l-3-3v-8l3-3V3z"/><circle cx="12" cy="13" r="3"/></svg>';
    p.parentNode.insertBefore(socket, p);
    socket.addEventListener("click", function () {
      unlock("socket");
      showLine("You found it! Every mechanic has lost one of these.");
    });
  }

  function hostFor(sel) {
    var el = document.querySelector(sel);
    if (!el) return null;
    var style = window.getComputedStyle(el);
    if (style.position === "static") el.style.position = "relative";
    return el;
  }

  function addPeek(kind, hostSel, cls, label) {
    var host = hostFor(hostSel);
    if (!host || host.querySelector("." + cls)) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tfa-gc-peek " + cls;
    btn.setAttribute("aria-label", label);
    var img = document.createElement("img");
    img.src = "/img/garage-club/" + kind + ".webp";
    img.alt = "";
    img.width = kind === "diesel" ? 146 : 164;
    img.height = 220;
    img.decoding = "async";
    btn.appendChild(img);
    if (kind === "princess") host.style.paddingBottom = "92px";
    host.appendChild(btn);
    btn.addEventListener("click", function () {
      var item = BY_ID[kind];
      unlock(kind);
      showLine(item.line);
    });
  }

  function addPeeks() {
    var file = fileOf();
    if (file === "about.html") addPeek("diesel", "#team", "tfa-gc-peek-diesel-about", "Something peeking from the team bay");
    if (file === "oil-change-colorado-springs.html") addPeek("diesel", ".intro-lift", "tfa-gc-peek-diesel-oil", "Something peeking from the service card");
    if (file === "toolbox.html") addPeek("diesel", ".tb-stage-card", "tfa-gc-peek-diesel-toolbox", "Something peeking from the toolbox");
    if (file === "404.html" || document.body.id === "tfa-404") addPeek("diesel", "#content .wrap", "tfa-gc-peek-diesel-404", "Something peeking from the empty bay");
    if (file === "reviews.html") addPeek("princess", "section.band.cream .wrap", "tfa-gc-peek-princess-reviews", "Something small peeking nearby");
    if (file === "contact.html") addPeek("princess", "section.band.cream .wrap", "tfa-gc-peek-princess-contact", "Something small peeking nearby");
  }

  function matchSearch(query) {
    var q = String(query || "").replace(/\s+/g, " ").trim();
    if (!q) return null;
    for (var i = 0; i < SEARCH_EGGS.length; i++) {
      if (SEARCH_EGGS[i].test.test(q)) return SEARCH_EGGS[i];
    }
    return null;
  }

  var lastSearchPaint = "";
  function paintSearchEgg() {
    var input = document.getElementById("tfa-search-input");
    var body = document.getElementById("tfa-search-body");
    var overlay = document.getElementById("tfa-search-overlay");
    if (!input || !body) return;
    var egg = matchSearch(input.value);
    var stamp = String(input.value || "") + "|" + (egg ? egg.id : "");
    var existing = body.querySelector(".tfa-gc-search-egg");
    if (stamp === lastSearchPaint && ((egg && existing) || (!egg && !existing))) return;
    lastSearchPaint = stamp;
    if (existing) existing.remove();
    if (overlay) overlay.classList.toggle("tfa-gc-boost", !!(egg && egg.boost && !reducedMotion()));
    if (!egg) return;
    var item = BY_ID[egg.id];
    unlock(egg.id);
    var box = document.createElement("div");
    box.className = "tfa-gc-search-egg";
    var html = "<p>" + item.line + "</p>";
    if (egg.sign) html += '<p class="tfa-gc-sign">Cowboy &amp; the TrueFix family</p>';
    if (egg.dog) html += '<img src="/img/garage-club/' + egg.dog + '.webp" alt="" width="' + (egg.dog === "diesel" ? 146 : 164) + '" height="220">';
    box.innerHTML = html;
    body.insertBefore(box, body.firstChild);
  }

  function armSearchInput() {
    var input = document.getElementById("tfa-search-input");
    if (!input || input.getAttribute("data-gc") === "1") return;
    input.setAttribute("data-gc", "1");
    input.addEventListener("input", function () { setTimeout(paintSearchEgg, 100); });
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") setTimeout(paintSearchEgg, 0); });
    var body = document.getElementById("tfa-search-body");
    if (body) {
      new MutationObserver(function () { paintSearchEgg(); }).observe(body, { childList: true });
    }
  }

  function watchSearch() {
    document.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest(".tfa-search-btn")) {
        unlock("search-scout");
        setTimeout(armSearchInput, 0);
      }
    }, true);
    var obs = new MutationObserver(function () { armSearchInput(); });
    obs.observe(document.documentElement, { childList: true, subtree: true });
  }

  function watchDue() {
    if (fileOf() !== "whats-due.html" && document.body.id !== "tfa-due") return;
    function check() {
      var results = document.getElementById("wd-results");
      if (!results || results.hidden) return;
      var a = document.getElementById("wd-miles");
      var b = document.getElementById("wd-vin-miles");
      var miles = Number(String((a && a.value) || (b && b.value) || "").replace(/,/g, ""));
      if (!(miles >= 1000000)) return;
      var note = document.getElementById("tfa-gc-million");
      if (!note) {
        note = document.createElement("p");
        note.id = "tfa-gc-million";
        note.className = "tfa-gc-line";
        note.textContent = "At this point, your car deserves its own retirement plan.";
        results.insertBefore(note, results.firstChild);
      }
      unlock("million-mile");
    }
    document.addEventListener("submit", function () { setTimeout(check, 50); }, true);
    document.addEventListener("click", function () { setTimeout(check, 80); }, true);
    var results = document.getElementById("wd-results");
    if (results) {
      new MutationObserver(check).observe(results, { attributes: true, attributeFilter: ["hidden"], childList: true });
    }
  }

  function watchExisting() {
    document.addEventListener("click", function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest(".tfa-10mm-btn")) unlock("octopus");
      if (t.closest(".tfa-cel-btn")) unlock("mater");
      if (t.closest(".tfa-elev")) unlock("elevation");
      if (t.closest(".tfa-bay")) unlock("empty-bay");
    }, true);

    var insider = document.querySelector(".tfa-insider");
    if (insider) {
      new MutationObserver(function () {
        if (!insider.hidden) unlock("truecrew");
      }).observe(insider, { attributes: true, attributeFilter: ["hidden"] });
    }

    var noteWatch = new MutationObserver(function () {
      var note = document.querySelector(".tfa-note");
      if (!note || note.hidden) return;
      var text = (note.textContent || "").replace(/\s+/g, " ");
      if (/turning wrenches the right way/i.test(text)) unlock("integrity-tap");
      if (/Zero paid reviews/i.test(text)) unlock("reviews-tap");
      if (/Thank you for your service/i.test(text)) {
        if (/military-discount/.test(location.pathname)) unlock("military-tap");
        else unlock("veteran-tap");
      }
      var stamp = document.querySelector(".tfa-stamp");
      if (stamp && !stamp.hidden) unlock("warranty-stamp");
    });
    noteWatch.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
  }

  function watchSport() {
    window.addEventListener("tfa-garage-sport", function () { unlock("sport-mode"); });
  }

  function boot() {
    ensureCss();
    addFooter();
    addPeeks();
    watchSearch();
    watchDue();
    watchExisting();
    watchSport();
    window.addEventListener("resize", placeToast);
    window.TFAGarageClub = { unlock: unlock, open: openPanel, count: count, total: N };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
