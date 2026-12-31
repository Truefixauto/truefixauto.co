/* TrueFix Garage Club. Tiny deferred boot; panel and extras stay idle until needed. */
(function () {
  if (window.__tfaGarageClub) return;
  window.__tfaGarageClub = 1;

  var KEY = "tfa-garage-club";
  var CSS_ID = "tfa-gc-css";
  var ES = (document.documentElement.lang || "").toLowerCase().indexOf("es") === 0;
  if (ES) return;

  function svg(path) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + "</svg>";
  }

  var ICO = {
    key: svg('<circle cx="8" cy="14" r="3"/><path d="M10.5 12.5 20 3m-3 0h3v3"/>'),
    scan: svg('<path d="M4 8V5h3M16 5h3v3M20 16v3h-3M8 19H5v-3"/><path d="M8 12h8"/>'),
    search: svg('<circle cx="11" cy="11" r="6"/><path d="m20 20-3.5-3.5"/>'),
    gauge: svg('<path d="M5 16a7 7 0 1 1 14 0"/><path d="M12 16l4-5"/>'),
    wrench: svg('<path d="M14.7 6.3a4 4 0 0 0-5.6 5.6L4 17l3 3 5.1-5.1a4 4 0 0 0 5.6-5.6L15 12l-3-3z"/>'),
    paw: svg('<circle cx="8" cy="8" r="1.4"/><circle cx="12" cy="6.5" r="1.4"/><circle cx="16" cy="8" r="1.4"/><path d="M8.2 14.2c.4-2 2-3.2 3.8-3.2s3.4 1.2 3.8 3.2c.3 1.6-.8 3.3-3.8 3.3s-4.1-1.7-3.8-3.3z"/>'),
    pin: svg('<path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z"/><circle cx="12" cy="11" r="1.8"/>'),
    moon: svg('<path d="M16 3.5A8.5 8.5 0 1 0 20.5 14 7 7 0 0 1 16 3.5z"/>'),
    trophy: svg('<path d="M8 4h8v3a4 4 0 0 1-8 0V4z"/><path d="M8 5H5a3 3 0 0 0 3 4M16 5h3a3 3 0 0 1-3 4"/><path d="M12 11v3M9 20h6M10 17h4v3h-4z"/>'),
    gear: svg('<circle cx="12" cy="12" r="3"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>'),
    finger: svg('<path d="M8 11V7a2 2 0 1 1 4 0v4"/><path d="M12 11V6a2 2 0 1 1 4 0v7"/><path d="M8 13v-1a2 2 0 0 0-4 0v3a6 6 0 0 0 6 6h1a6 6 0 0 0 6-6v-2"/>'),
    star: svg('<path d="m12 3 2.2 4.6L19 8.2l-3.5 3.4.8 4.9L12 14.8 7.7 16.5l.8-4.9L5 8.2l4.8-.6z"/>'),
    shield: svg('<path d="M12 3 5 6v5c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/>'),
    stamp: svg('<path d="M7 4h10v6H7z"/><path d="M5 14h14v6H5z"/><path d="M9 10v4M15 10v4"/>'),
    door: svg('<path d="M5 20V5h10v15"/><path d="M15 12h4v8"/><circle cx="12" cy="12" r="0.8"/>'),
    bow: svg('<path d="M12 10c-3-4-7-3-7 0s4 3 7 0 7-3 7 0-4 4-7 0z"/><path d="M12 10v8"/>'),
    bolt: svg('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
    drop: svg('<path d="M12 3s6 6.2 6 10a6 6 0 1 1-12 0c0-3.8 6-10 6-10z"/>'),
    clock: svg('<circle cx="12" cy="12" r="8"/><path d="M12 8v5l3 2"/>'),
    wallet: svg('<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M16 13h3"/><path d="M3 10h18"/>'),
    heart: svg('<path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z"/>'),
    lock: svg('<rect x="6" y="11" width="12" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>')
  };

  var ACHIEVEMENTS = [
    { id: "octopus", name: "Under the Hood", hint: "A tool is waiting near the bottom of the shop.", line: "You found the hidden wrench.", flavor: "The wrench was hiding in plain sight.", icon: "wrench", rarity: "common" },
    { id: "mater", name: "Night Mechanic", hint: "Something that stores a charge sits near the copyright line.", line: "You found the hidden battery.", flavor: "That battery still has some charge left.", icon: "moon", rarity: "common" },
    { id: "truecrew", name: "Secret Agent", hint: "The shop mark on the home page likes a triple tap.", line: "You opened the hidden bay.", flavor: "Triple tap. The bay door noticed.", icon: "finger", rarity: "common" },
    { id: "integrity-tap", name: "Integrity Drive", hint: "The shop motto rewards a persistent tap.", line: "You tapped the shop motto.", flavor: "Persistent tapping. Integrity approved.", icon: "shield", rarity: "rare" },
    { id: "reviews-tap", name: "Neighbor Proof", hint: "The Google rating on the home page has more to say.", line: "You tapped the review line.", flavor: "The neighbors had more to say.", icon: "star", rarity: "common" },
    { id: "veteran-tap", name: "Service Thanks", hint: "A home-page card about service has a thank-you underneath.", line: "You found the veteran thank-you.", flavor: "A thank-you was waiting under the card.", icon: "heart", rarity: "rare" },
    { id: "military-tap", name: "Service Salute", hint: "Keep exploring. This one takes patience.", line: "You found the service salute.", flavor: "Five taps. Salute received.", icon: "shield", rarity: "epic" },
    { id: "empty-bay", name: "Open Bay", hint: "An empty bay on a missing page still opens.", line: "You opened the empty bay.", flavor: "Even a missing page has an open bay.", icon: "door", rarity: "rare" },
    { id: "diesel", name: "Dog Whisperer", hint: "A shop dog peeks out on a few pages.", line: "Diesel checked the bay. The wrench stays. You can keep looking.", flavor: "Diesel checked the bay and approved.", icon: "paw", rarity: "common" },
    { id: "princess", name: "Princess Spotter", hint: "Keep exploring. This one is well hidden.", line: "Princess, 16 years young, has supervised this garage longer than most mechanics.", flavor: "Princess has been supervising longer than most of us.", icon: "bow", rarity: "legendary" },
    { id: "socket", name: "Socket Hunter", hint: "Every mechanic has lost one of these near the footer.", line: "You found it! Every mechanic has lost one of these.", flavor: "You finally found the missing 10mm!", icon: "wrench", rarity: "common" },
    { id: "search-turbo", name: "First Gear", hint: "Try searching for a boost.", line: "Turbo engaged.", flavor: "Turbo engaged. Try not to grin.", icon: "bolt", rarity: "common" },
    { id: "search-socket", name: "Toolbox Scout", hint: "Search for the missing shop tool.", line: "We've been looking for that too.", flavor: "We've been looking for that too.", icon: "search", rarity: "common" },
    { id: "search-integrity", name: "Detective", hint: "Search the shop motto.", line: "Thanks for stopping by. We're glad you're here.", flavor: "The motto still drives.", icon: "search", rarity: "epic" },
    { id: "million-mile", name: "Million Miler", hint: "What's Due can go farther than most odometers.", line: "At this point, your car deserves its own retirement plan.", flavor: "This odometer deserves a retirement party.", icon: "gauge", rarity: "rare" },
    { id: "sport-mode", name: "Redline", hint: "Keep exploring. This one takes patience.", line: "Sport Mode: the cluster just woke up.", flavor: "The cluster just woke up.", icon: "gauge", rarity: "legendary" },
    { id: "garage-legend", name: "Garage Legend", hint: "Find every Easter egg in the shop.", line: "You found every TrueFix Easter egg.", flavor: "Every Easter egg. The shop is impressed.", icon: "trophy", rarity: "legendary", legend: true }
  ];
  var RANKS = [
    { min: 0, name: "Rookie", icon: "key" },
    { min: 3, name: "Garage Explorer", icon: "search" },
    { min: 6, name: "Gearhead", icon: "gear" },
    { min: 9, name: "Master Mechanic", icon: "wrench" },
    { min: 12, name: "TrueFix Elite", icon: "star" },
    { min: 16, name: "Garage Legend", icon: "trophy" }
  ];
  var RARITY_LABEL = { common: "Common", rare: "Rare", epic: "Epic", legendary: "Legendary" };
  var BY_ID = {};
  ACHIEVEMENTS.forEach(function (item) { BY_ID[item.id] = item; });

  var SEARCH_EGGS = [
    { id: "search-turbo", test: /^(turbo|turbo boost)$/i, boost: true },
    { id: "search-socket", test: /^(10mm|10 mm|10mm socket|10 mm socket)$/i },
    { id: "search-integrity", test: /where integrity drives/i, sign: true },
    { id: "octopus", test: /^octopus$/i },
    { id: "mater", test: /^mater$/i }
  ];
  var DOG_SEARCH = [
    { dog: "diesel", need: "diesel", test: /^diesel$/i, line: "Diesel checked the bay. The wrench stays. You can keep looking." },
    { dog: "princess", need: "princess", test: /^princess$/i, line: "Princess, 16 years young, has supervised this garage longer than most mechanics." }
  ];

  var toastTimer = 0;
  var toastEl = null;
  var panelEl = null;
  var lastFocus = null;
  var toastQueue = [];
  var toastBusy = false;
  var heldToast = null;
  var focusEgg = "";
  var filter = "all";
  var state = load();
  if (!state.fresh) state.fresh = {};

  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || "{}") || {};
      return {
        unlocked: raw.unlocked && typeof raw.unlocked === "object" ? raw.unlocked : {},
        fresh: raw.fresh && typeof raw.fresh === "object" ? raw.fresh : {},
        celebrated: raw.celebrated ? 1 : 0,
        claim: typeof raw.claim === "string" ? raw.claim : "",
        claimMonth: typeof raw.claimMonth === "string" ? raw.claimMonth : "",
        rankSeen: typeof raw.rankSeen === "number" ? raw.rankSeen : -1
      };
    } catch (err) {
      return { unlocked: {}, fresh: {}, celebrated: 0, claim: "", claimMonth: "", rankSeen: -1 };
    }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) {}
  }
  function huntTotal() {
    var n = 0;
    ACHIEVEMENTS.forEach(function (item) { if (!item.legend) n += 1; });
    return n;
  }
  function huntCount() {
    var n = 0;
    ACHIEVEMENTS.forEach(function (item) {
      if (!item.legend && state.unlocked[item.id]) n += 1;
    });
    return n;
  }
  function count() {
    return huntCount();
  }
  var HUNT = huntTotal();
  function rankFor(n) {
    var current = RANKS[0];
    for (var i = 0; i < RANKS.length; i++) {
      if (n >= RANKS[i].min) current = RANKS[i];
    }
    return current;
  }
  function nextRank(n) {
    for (var i = 0; i < RANKS.length; i++) {
      if (n < RANKS[i].min) return RANKS[i];
    }
    return null;
  }
  function rankLine() {
    var n = count();
    var rank = rankFor(n);
    var pct = Math.round((n / HUNT) * 100);
    var next = nextRank(n);
    var line = rank.name + " · " + n + " of " + HUNT + " found · " + pct + "% complete";
    if (next) line += " · " + (next.min - n) + " more to reach the next rank";
    return line;
  }
  function rarityOf(item) {
    return (item && item.rarity) || "common";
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
    link.href = "/css/garage-club.css?v=10";
    document.head.appendChild(link);
  }
  function track(name, params) {
    try {
      if (typeof window.gtag === "function") window.gtag("event", name, params || {});
    } catch (err) {}
  }
  function maybeLegend() {
    if (state.unlocked["garage-legend"]) return;
    if (huntCount() < HUNT) return;
    state.unlocked["garage-legend"] = 1;
    state.fresh["garage-legend"] = 1;
    save();
    track("achievement_unlocked", { egg_id: "garage-legend", rarity: "legendary" });
    track("garage_club_completed");
  }
  function unlock(id) {
    var item = BY_ID[id];
    if (!item || item.legend || state.unlocked[id]) return false;
    state.unlocked[id] = 1;
    state.fresh[id] = 1;
    save();
    track("achievement_unlocked", { egg_id: id, rarity: rarityOf(item) });
    var hadLegend = !!state.unlocked["garage-legend"];
    maybeLegend();
    var nowRank = rankFor(count());
    if (state.rankSeen < 0) state.rankSeen = 0;
    toastQueue.push({ item: item });
    if (nowRank.min > state.rankSeen) {
      state.rankSeen = nowRank.min;
      save();
      track("garage_rank_up", { rank: nowRank.name });
      toastQueue.push({ rank: nowRank });
    }
    if (!hadLegend && state.unlocked["garage-legend"]) toastQueue.push({ item: BY_ID["garage-legend"] });
    pumpToasts();
    renderPanel();
    return true;
  }

  function eggPopupOpen() {
    var nodes = document.querySelectorAll(".tfa-note, .tfa-stamp, .tfa-10mm-toast, .tfa-cel-toast, .tfa-insider, #tfa-search-overlay, #tfa-search-hint");
    for (var i = 0; i < nodes.length; i++) {
      if (!nodes[i].hidden) return true;
    }
    return false;
  }

  function pumpToasts() {
    if (toastBusy || eggPopupOpen()) return;
    var next = heldToast || toastQueue.shift();
    heldToast = null;
    if (!next) return;
    toastBusy = true;
    if (next.rank) showRankToast(next.rank);
    else showToast(next.item);
  }

  function watchPopups() {
    var obs = new MutationObserver(function () {
      if (eggPopupOpen()) {
        if (toastBusy && toastEl && !toastEl.hidden) {
          heldToast = toastEl.getAttribute("data-rank") === "1"
            ? { rank: { min: Number(toastEl.getAttribute("data-rank-min") || 0), name: toastEl.querySelector(".tfa-gc-toast-name").textContent, icon: "star" } }
            : { item: BY_ID[toastEl.getAttribute("data-egg")] || BY_ID["garage-legend"] };
          hideToast();
        }
        return;
      }
      pumpToasts();
    });
    obs.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
  }

  function placeToast() {
    if (!toastEl || toastEl.hidden) return;
    var nav = document.querySelector("nav.nav");
    var top = (nav ? nav.getBoundingClientRect().bottom : 64) + 8;
    var hint = document.getElementById("tfa-search-hint");
    if (hint && !hint.hidden) {
      var hintBox = hint.getBoundingClientRect();
      if (hintBox.height > 2) top = Math.max(top, hintBox.bottom + 8);
    }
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
  }

  function hideToast() {
    if (!toastEl || toastEl.hidden) return;
    toastEl.classList.remove("is-in");
    toastEl.classList.add("is-out");
    if (toastTimer) { clearTimeout(toastTimer); toastTimer = 0; }
    setTimeout(function () {
      if (!toastEl) return;
      toastEl.hidden = true;
      toastEl.classList.remove("is-out");
      toastBusy = false;
      pumpToasts();
    }, reducedMotion() ? 180 : 220);
  }

  function showToast(item) {
    ensureCss();
    if (!toastEl) {
      toastEl = document.createElement("button");
      toastEl.id = "tfa-gc-toast";
      toastEl.className = "tfa-gc-toast";
      toastEl.type = "button";
      toastEl.setAttribute("aria-live", "polite");
      toastEl.hidden = true;
      toastEl.innerHTML = '<span class="tfa-gc-toast-badge"></span><span class="tfa-gc-toast-copy"><span class="tfa-gc-toast-kicker">ACHIEVEMENT UNLOCKED</span><strong class="tfa-gc-toast-name"></strong><span class="tfa-gc-toast-flavor"></span><span class="tfa-gc-toast-bar"><i></i></span><span class="tfa-gc-toast-prog"></span></span><span class="tfa-gc-toast-shine" aria-hidden="true"></span>';
      document.body.appendChild(toastEl);
      toastEl.addEventListener("click", function () {
        var egg = toastEl.getAttribute("data-egg") || "";
        hideToast();
        openPanel(egg);
      });
    }
    var found = count();
    var rarity = rarityOf(item);
    toastEl.className = "tfa-gc-toast is-rarity-" + rarity;
    toastEl.querySelector(".tfa-gc-toast-badge").innerHTML = ICO[item.icon] || ICO.trophy;
    toastEl.querySelector(".tfa-gc-toast-kicker").textContent = "ACHIEVEMENT UNLOCKED";
    toastEl.querySelector(".tfa-gc-toast-name").textContent = item.name;
    toastEl.querySelector(".tfa-gc-toast-flavor").textContent = item.flavor || item.line;
    toastEl.querySelector(".tfa-gc-toast-prog").textContent = found + " of " + HUNT + " Easter eggs";
    toastEl.querySelector(".tfa-gc-toast-bar i").style.transform = "scaleX(" + (found / HUNT) + ")";
    toastEl.setAttribute("data-egg", item.id);
    toastEl.setAttribute("data-rank", "0");
    toastEl.setAttribute("aria-label", "Achievement unlocked: " + item.name + ". " + (item.flavor || item.line) + " " + found + " of " + HUNT + " Easter eggs. Open Garage Club.");
    toastEl.hidden = false;
    toastEl.classList.remove("is-out");
    var badge = toastEl.querySelector(".tfa-gc-toast-badge");
    badge.classList.remove("is-burst");
    placeToast();
    if (reducedMotion()) toastEl.classList.add("is-in");
    else {
      toastEl.classList.remove("is-in");
      requestAnimationFrame(function () {
        toastEl.classList.add("is-in");
        badge.classList.add("is-burst");
      });
    }
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { hideToast(); }, 3500);
  }

  function showRankToast(rank) {
    showToast({
      id: "rank-" + rank.min,
      name: rank.name,
      flavor: "You reached a new Garage Club rank.",
      icon: rank.icon,
      rarity: rank.min >= 16 ? "legendary" : "rare",
      line: rank.name
    });
    if (!toastEl) return;
    toastEl.querySelector(".tfa-gc-toast-kicker").textContent = "RANK UP";
    toastEl.setAttribute("aria-label", "Rank up: " + rank.name + ". Open Garage Club.");
    toastEl.setAttribute("data-egg", "");
    toastEl.setAttribute("data-rank", "1");
    toastEl.setAttribute("data-rank-min", String(rank.min));
  }

  function flipBadge(btn) {
    var on = btn.classList.contains("is-flipped");
    btn.classList.toggle("is-flipped", !on);
    btn.setAttribute("aria-pressed", on ? "false" : "true");
    var item = BY_ID[btn.getAttribute("data-egg")];
    if (!item) return;
    var unlocked = !!state.unlocked[item.id];
    if (!on && !unlocked) track("achievement_hint_viewed", { egg_id: item.id, rarity: rarityOf(item) });
    btn.setAttribute("aria-label", item.name + (unlocked ? ", unlocked. " : ", locked. ") + (on ? "Showing front." : (unlocked ? "Found! " + item.line : item.hint)));
  }

  function monthLabel() {
    var d = new Date();
    var months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    return months[d.getMonth()] + " " + d.getFullYear();
  }

  function testClaimMode() {
    try {
      var params = new URL(window.location.href).searchParams;
      if (params.get("gcclaim") === "test") return true;
      if (localStorage.getItem("tfa-gc-test") === "1") return true;
    } catch (err) {}
    return false;
  }
  function randomChunk() {
    var alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var out = "";
    var bytes = new Uint8Array(8);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(bytes);
    else {
      for (var i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    var used = 0;
    for (var b = 0; b < bytes.length && used < 4; b++) {
      if (bytes[b] >= 224) continue;
      out += alphabet.charAt(bytes[b] % 32);
      used += 1;
    }
    while (out.length < 4) out += alphabet.charAt(out.length % alphabet.length);
    return out;
  }
  function claimCode() {
    if (testClaimMode()) {
      state.claim = "TF-TEST-CODE";
      state.claimMonth = monthLabel();
      save();
      return state.claim;
    }
    if (state.claim && state.claim !== "TF-TEST-CODE") return state.claim;
    state.claim = "TF-" + randomChunk() + "-" + randomChunk();
    if (state.claim === "TF-TEST-CODE") state.claim = "TF-" + randomChunk() + "-" + randomChunk();
    state.claimMonth = monthLabel();
    save();
    return state.claim;
  }

  function showWinner() {
    if (!panelEl || !state.unlocked["garage-legend"]) return;
    var card = panelEl.querySelector(".tfa-gc-card");
    var grid = panelEl.querySelector(".tfa-gc-grid");
    var meter = panelEl.querySelector(".tfa-gc-meter");
    var head = panelEl.querySelector(".tfa-gc-head");
    if (grid) grid.hidden = true;
    if (meter) meter.hidden = true;
    if (head) head.hidden = true;
    var extras = panelEl.querySelectorAll(".tfa-gc-rankline, .tfa-gc-ladder, .tfa-gc-flip-hint, .tfa-gc-filters");
    Array.prototype.forEach.call(extras, function (el) { el.hidden = true; });
    card.classList.add("is-winner");
    card.scrollTop = 0;
    var win = card.querySelector(".tfa-gc-winner");
    if (!win) {
      win = document.createElement("div");
      win.className = "tfa-gc-winner";
      card.appendChild(win);
    }
    var code = claimCode();
    var when = state.claimMonth || monthLabel();
    win.hidden = false;
    win.innerHTML = '<div class="tfa-gc-trophy" aria-hidden="true">' + ICO.trophy + '</div>' +
      '<h2>You found every Easter egg!</h2>' +
      '<p class="tfa-gc-prize">Claim your free alignment</p>' +
      '<p class="tfa-gc-code">' + code + "</p>" +
      '<p class="tfa-gc-when">' + when + "</p>" +
      '<div class="tfa-gc-winner-acts">' +
      '<button type="button" class="tfa-gc-claim">Claim my prize</button>' +
      '<a class="tfa-gc-call" href="tel:+17198773191">Call (719) 877-3191</a>' +
      "</div>" +
      '<p class="tfa-gc-fine">First 3 verified claims each month. One per person. Terms apply.</p>' +
      '<details class="tfa-gc-rules"><summary>Prize rules</summary><ul>' +
      "<li>No purchase necessary.</li>" +
      "<li>First 3 verified claims received each month win. The count resets on the 1st of each month (Mountain Time).</li>" +
      "<li>If that month's 3 prizes are already claimed, your claim is first in line for next month.</li>" +
      "<li>Limit one prize per person.</li>" +
      "<li>Free alignment is available only if the vehicle can be aligned.</li>" +
      "<li>Any parts needed for the alignment are paid separately.</li>" +
      "<li>No cash value. Can't be transferred or combined with other discounts.</li>" +
      "<li>TrueFix Auto may verify claim codes and may change or end this contest at any time.</li>" +
      "<li>Show this screen or your claim code at TrueFix Auto.</li>" +
      '</ul><p><a href="/terms.html#garage-club-prize-rules">Garage Club prize rules</a></p></details>' +
      '<form class="tfa-gc-claim-form" hidden>' +
      '<label>Name <input name="name" autocomplete="name" required></label>' +
      '<label>Phone <input name="phone" type="tel" autocomplete="tel" required></label>' +
      '<button type="submit">Send claim</button>' +
      '<p class="tfa-gc-claim-status" role="status" hidden></p>' +
      "</form>" +
      '<button type="button" class="tfa-gc-back-grid">Back to badges</button>';
    win.querySelector(".tfa-gc-claim").addEventListener("click", function () {
      win.querySelector(".tfa-gc-claim-form").hidden = false;
      win.querySelector('[name="name"]').focus();
    });
    win.querySelector(".tfa-gc-back-grid").addEventListener("click", function () {
      win.hidden = true;
      card.classList.remove("is-winner");
      if (grid) grid.hidden = false;
      if (meter) meter.hidden = false;
      if (head) head.hidden = false;
      Array.prototype.forEach.call(panelEl.querySelectorAll(".tfa-gc-rankline, .tfa-gc-ladder, .tfa-gc-flip-hint, .tfa-gc-filters"), function (el) { el.hidden = false; });
    });
    win.querySelector(".tfa-gc-claim-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var form = e.target;
      var status = form.querySelector(".tfa-gc-claim-status");
      if (!form.querySelector('[name="name"]').value.trim() || !form.querySelector('[name="phone"]').value.trim()) {
        status.hidden = false;
        status.textContent = "Enter your name and phone.";
        return;
      }
      status.hidden = false;
      status.textContent = "Sending...";
      fetch("https://formsubmit.co/ajax/service@truefixauto.co", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: form.querySelector('[name="name"]').value.trim(),
          phone: form.querySelector('[name="phone"]').value.trim(),
          prize: "alignment",
          claim_code: code,
          month: when,
          page: window.location.href,
          _subject: "Garage Legend prize claim from truefixauto.co",
          _template: "table"
        })
      }).then(function (res) {
        if (!res.ok) throw new Error("send");
        return res.json();
      }).then(function (data) {
        if (!data || !(data.success === "true" || data.success === true)) throw new Error("send");
        track("prize_claimed");
        status.textContent = "Thanks. The shop has your claim.";
      }).catch(function () {
        status.textContent = "Could not send right now. Please call (719) 877-3191.";
      });
    });
  }

  function celebrateLegend() {
    if (!panelEl || !state.unlocked["garage-legend"]) return;
    if (state.celebrated) {
      showWinner();
      return;
    }
    state.celebrated = 1;
    save();
    if (reducedMotion()) {
      showWinner();
      return;
    }
    var card = panelEl.querySelector(".tfa-gc-card");
    var old = card.querySelector(".tfa-gc-confetti");
    if (old) old.remove();
    var box = document.createElement("div");
    box.className = "tfa-gc-confetti";
    box.setAttribute("aria-hidden", "true");
    var colors = ["#c9962a", "#4ade80", "#438B35", "#f4f1ea", "#e8b84a"];
    for (var i = 0; i < 18; i++) {
      var bit = document.createElement("i");
      bit.style.left = (6 + (i * 5) % 90) + "%";
      bit.style.background = colors[i % colors.length];
      bit.style.animationDelay = (i % 6) * 40 + "ms";
      box.appendChild(bit);
    }
    card.appendChild(box);
    setTimeout(function () {
      if (box.parentNode) box.remove();
      showWinner();
    }, 1400);
  }

  function renderPanel() {
    if (!panelEl) return;
    var grid = panelEl.querySelector(".tfa-gc-grid");
    var html = "";
    ACHIEVEMENTS.forEach(function (item) {
      var on = !!state.unlocked[item.id];
      if (filter === "found" && !on) return;
      if (filter === "missing" && on) return;
      var fresh = !!state.fresh[item.id];
      var rarity = rarityOf(item);
      var cls = "tfa-gc-badge is-rarity-" + rarity + (on ? " is-on" : " is-locked") + (item.legend ? " is-legend" : "") + (fresh ? " is-fresh" : "");
      html += '<button type="button" class="' + cls + '" data-egg="' + item.id + '" aria-pressed="false" aria-label="' + item.name + ", " + RARITY_LABEL[rarity] + (on ? ", unlocked" : ", locked") + '. Tap to flip.">';
      html += '<span class="tfa-gc-flip"><span class="tfa-gc-face tfa-gc-front">';
      html += ICO[item.icon] ? ICO[item.icon].replace("<svg ", '<svg class="tfa-gc-ico" ') : "";
      html += "<strong>" + item.name + "</strong>";
      if (on) html += '<span class="tfa-gc-rarity">' + RARITY_LABEL[rarity] + "</span>";
      if (on) html += '<span class="tfa-gc-state">Unlocked</span>';
      else html += '<span class="tfa-gc-state">' + ICO.lock.replace("<svg ", '<svg class="tfa-gc-lock" ') + "Locked</span>";
      html += '</span><span class="tfa-gc-face tfa-gc-back">';
      if (on) html += '<span class="tfa-gc-found">Found!</span><p>' + item.line + "</p>";
      else html += "<p>" + item.hint + "</p>";
      html += "</span></span></button>";
    });
    grid.innerHTML = html;
    var rankEl = panelEl.querySelector(".tfa-gc-rankline");
    if (rankEl) rankEl.textContent = rankLine();
    var countEl = panelEl.querySelector(".tfa-gc-count");
    if (countEl) countEl.textContent = huntCount() + " / " + HUNT;
    var ladder = panelEl.querySelector(".tfa-gc-ladder");
    if (ladder) {
      var n = count();
      var ladderHtml = "";
      RANKS.forEach(function (rank) {
        var reached = n >= rank.min;
        ladderHtml += '<span class="tfa-gc-rung' + (reached ? " is-reached" : "") + '">' + (ICO[rank.icon] || ICO.trophy) + "<em>" + rank.name + "</em>" + (reached ? '<b aria-hidden="true">✓</b>' : "") + "</span>";
      });
      ladder.innerHTML = ladderHtml;
    }
    Array.prototype.forEach.call(panelEl.querySelectorAll(".tfa-gc-filters button"), function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-filter") === filter ? "true" : "false");
    });
    Array.prototype.forEach.call(grid.querySelectorAll(".tfa-gc-badge"), function (btn) {
      btn.addEventListener("click", function () { flipBadge(btn); });
    });
  }

  function fillMeter() {
    var bar = panelEl && panelEl.querySelector(".tfa-gc-meter i");
    if (!bar) return;
    var pct = huntCount() / HUNT;
    if (reducedMotion()) {
      bar.style.transform = "scaleX(" + pct + ")";
      return;
    }
    bar.style.transform = "scaleX(0)";
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { bar.style.transform = "scaleX(" + pct + ")"; });
    });
  }

  function openPanel(eggId) {
    ensureCss();
    lastFocus = document.activeElement;
    focusEgg = eggId || "";
    if (!panelEl) {
      panelEl = document.createElement("div");
      panelEl.id = "tfa-gc-panel";
      panelEl.className = "tfa-gc-panel";
      panelEl.hidden = true;
      panelEl.innerHTML = '<div class="tfa-gc-card" role="dialog" aria-modal="true" aria-labelledby="tfa-gc-title"><div class="tfa-gc-sticky"><button type="button" class="tfa-gc-close" aria-label="Close Garage Club">&times;</button><div class="tfa-gc-head"><h2 id="tfa-gc-title">' + ICO.trophy + " TrueFix Garage Club</h2><p class=\"tfa-gc-count\"></p></div><p class=\"tfa-gc-rankline\"></p><div class=\"tfa-gc-meter\" aria-hidden=\"true\"><i></i></div></div><div class=\"tfa-gc-ladder\" aria-label=\"Rank ladder\"></div><p class=\"tfa-gc-flip-hint\">Tap a badge to flip it for a hint.</p><div class=\"tfa-gc-filters\" role=\"group\" aria-label=\"Filter badges\"><button type=\"button\" data-filter=\"all\" aria-pressed=\"true\">All</button><button type=\"button\" data-filter=\"found\" aria-pressed=\"false\">Found</button><button type=\"button\" data-filter=\"missing\" aria-pressed=\"false\">Not found</button></div><div class=\"tfa-gc-grid\"></div></div>";
      document.body.appendChild(panelEl);
      panelEl.querySelector(".tfa-gc-close").addEventListener("click", closePanel);
      panelEl.querySelector(".tfa-gc-filters").addEventListener("click", function (e) {
        var btn = e.target.closest("button");
        if (!btn) return;
        filter = btn.getAttribute("data-filter") || "all";
        renderPanel();
      });
      panelEl.addEventListener("click", function (e) { if (e.target === panelEl) closePanel(); });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && panelEl && !panelEl.hidden) closePanel();
      });
    }
    renderPanel();
    panelEl.hidden = false;
    document.documentElement.classList.add("tfa-gc-open");
    track("garage_club_open");
    fillMeter();
    celebrateLegend();
    var pulsed = false;
    Array.prototype.forEach.call(panelEl.querySelectorAll(".tfa-gc-badge.is-fresh"), function (btn) {
      pulsed = true;
    });
    if (pulsed) {
      state.fresh = {};
      save();
      setTimeout(function () {
        if (!panelEl) return;
        Array.prototype.forEach.call(panelEl.querySelectorAll(".tfa-gc-badge.is-fresh"), function (btn) {
          btn.classList.remove("is-fresh");
        });
      }, reducedMotion() ? 0 : 1000);
    }
    if (focusEgg) {
      var spot = panelEl.querySelector('.tfa-gc-badge[data-egg="' + focusEgg + '"]');
      if (spot) {
        spot.classList.add("is-spot");
        spot.scrollIntoView({ block: "nearest", inline: "nearest" });
        spot.focus();
        return;
      }
    }
    panelEl.querySelector(".tfa-gc-close").focus();
  }
  function closePanel() {
    if (!panelEl || panelEl.hidden) return;
    panelEl.hidden = true;
    document.documentElement.classList.remove("tfa-gc-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function addFooter() {
    var legal = document.querySelector(".footer-legal");
    if (!legal || document.querySelector(".tfa-gc-foot")) return;
    var card = document.createElement("div");
    card.className = "tfa-gc-foot";
    card.innerHTML = '<div class="tfa-gc-foot-top">' + ICO.trophy + '<strong>TrueFix Garage Club</strong></div><p>16 Easter eggs are hidden around our site. Find them all for a chance at a free alignment. The first 3 verified claims each month win.</p><button type="button">Explore the Garage Club</button><p class="tfa-gc-foot-fine">Free to play. No account needed.</p>';
    legal.parentNode.insertBefore(card, legal.nextSibling);
    card.querySelector("button").addEventListener("click", function () { openPanel(); });

    var socket = document.createElement("button");
    socket.type = "button";
    socket.className = "tfa-gc-socket";
    socket.setAttribute("aria-label", "Small metal piece");
    socket.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M8 3h8v4l3 3v8l-3 3H8l-3-3v-8l3-3V3z"/><circle cx="12" cy="13" r="3"/></svg>';
    card.parentNode.insertBefore(socket, card);
    socket.addEventListener("click", function () { unlock("socket"); });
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
    if (kind === "princess") host.style.paddingBottom = "64px";
    host.appendChild(btn);
    btn.addEventListener("click", function () { unlock(kind); });
  }

  function addPeeks() {
    var file = fileOf();
    if (file === "about.html") addPeek("diesel", "#team", "tfa-gc-peek-diesel-about", "Something peeking from the team bay");
    if (file === "oil-change-colorado-springs.html") addPeek("diesel", ".intro-lift", "tfa-gc-peek-diesel-oil", "Something peeking from the service card");
    if (file === "toolbox.html") addPeek("diesel", ".tb-stage-card", "tfa-gc-peek-diesel-toolbox", "Something peeking from the toolbox");
    if (file === "404.html" || document.body.id === "tfa-404") addPeek("diesel", "#content .wrap", "tfa-gc-peek-diesel-404", "Something peeking from the empty bay");
    if (file === "careers.html") addPeek("princess", "main .wrap.narrow", "tfa-gc-peek-princess-careers", "Something small peeking nearby");
  }

  function matchSearch(query) {
    var q = String(query || "").replace(/\s+/g, " ").trim();
    if (!q) return null;
    for (var i = 0; i < SEARCH_EGGS.length; i++) {
      if (SEARCH_EGGS[i].test.test(q)) return SEARCH_EGGS[i];
    }
    return null;
  }
  function matchDogSearch(query) {
    var q = String(query || "").replace(/\s+/g, " ").trim();
    if (!q) return null;
    for (var i = 0; i < DOG_SEARCH.length; i++) {
      if (DOG_SEARCH[i].test.test(q) && state.unlocked[DOG_SEARCH[i].need]) return DOG_SEARCH[i];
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
    var dog = egg ? null : matchDogSearch(input.value);
    var stamp = String(input.value || "") + "|" + (egg ? egg.id : "") + "|" + (dog ? dog.dog : "");
    var existing = body.querySelector(".tfa-gc-search-egg");
    if (stamp === lastSearchPaint && (((egg || dog) && existing) || (!(egg || dog) && !existing))) return;
    lastSearchPaint = stamp;
    if (existing) existing.remove();
    if (overlay) overlay.classList.toggle("tfa-gc-boost", !!(egg && egg.boost && !reducedMotion()));
    if (!egg && !dog) return;
    var box = document.createElement("div");
    box.className = "tfa-gc-search-egg";
    var html = "";
    if (dog) {
      html = "<p>" + dog.line + "</p>";
      html += '<img src="/img/garage-club/' + dog.dog + '.webp" alt="" width="' + (dog.dog === "diesel" ? 146 : 164) + '" height="220">';
    } else {
      var item = BY_ID[egg.id];
      unlock(egg.id);
      html = "<p>" + item.line + "</p>";
      if (egg.sign) html += '<p class="tfa-gc-sign">Cowboy &amp; the TrueFix family</p>';
    }
    box.innerHTML = html;
    body.insertBefore(box, body.firstChild);
  }

  function armSearchInput() {
    var input = document.getElementById("tfa-search-input");
    if (!input || input.getAttribute("data-gc") !== "1") {
      if (!input) return;
      input.setAttribute("data-gc", "1");
      input.addEventListener("input", function () { setTimeout(paintSearchEgg, 100); });
      input.addEventListener("keydown", function (e) { if (e.key === "Enter") setTimeout(paintSearchEgg, 0); });
      var body = document.getElementById("tfa-search-body");
      if (body) new MutationObserver(function () { paintSearchEgg(); }).observe(body, { childList: true });
    }
  }

  function watchSearch() {
    document.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest(".tfa-search-btn")) setTimeout(armSearchInput, 0);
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
    if (results) new MutationObserver(check).observe(results, { attributes: true, attributeFilter: ["hidden"], childList: true });
  }

  function watchExisting() {
    document.addEventListener("click", function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest(".tfa-10mm-btn")) unlock("octopus");
      if (t.closest(".tfa-cel-btn")) unlock("mater");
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
      if (/Thank you for your service/i.test(text) && !/military-discount/.test(location.pathname)) unlock("veteran-tap");
    });
    noteWatch.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
  }

  function watchSport() {
    window.addEventListener("tfa-garage-sport", function () { unlock("sport-mode"); });
  }

  function pruneRemoved() {
    var changed = false;
    Object.keys(state.unlocked).forEach(function (id) {
      if (!BY_ID[id]) {
        delete state.unlocked[id];
        changed = true;
      }
    });
    if (state.unlocked["garage-legend"] && huntCount() < HUNT) {
      delete state.unlocked["garage-legend"];
      changed = true;
    }
    if (!state.unlocked["garage-legend"] && huntCount() >= HUNT) {
      state.unlocked["garage-legend"] = 1;
      changed = true;
    }
    if (state.claim === "TF-TEST-CODE" && !testClaimMode()) {
      state.claim = "";
      changed = true;
    }
    if (changed) save();
  }

  function boot() {
    pruneRemoved();
    if (state.rankSeen < 0) {
      state.rankSeen = rankFor(huntCount()).min;
      save();
    }
    ensureCss();
    addFooter();
    addPeeks();
    watchSearch();
    watchDue();
    watchExisting();
    watchSport();
    watchPopups();
    if (/military-discount/.test(location.pathname)) {
      var mission = document.querySelector("header.hero h1");
      if (mission) {
        var taps = [];
        mission.addEventListener("pointerup", function () {
          var now = Date.now();
          taps = taps.filter(function (t) { return now - t < 2200; });
          taps.push(now);
          if (taps.length >= 5) {
            taps = [];
            unlock("military-tap");
          }
        });
      }
    }
    window.addEventListener("resize", placeToast);
    window.TFAGarageClub = { unlock: unlock, open: openPanel, count: huntCount, total: HUNT };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
