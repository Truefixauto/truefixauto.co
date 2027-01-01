/* TrueFix Garage Club. Tiny deferred boot; panel and extras stay idle until needed. */
(function () {
  if (window.__tfaGarageClub) return;
  window.__tfaGarageClub = 1;

  var KEY = "tfa-garage-club";
  var CLAIMS_CHECKER_URL = "https://garage-claims.truefixauto.workers.dev";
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
    lock: svg('<rect x="6" y="11" width="12" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    octopus: svg('<circle cx="12" cy="9" r="4"/><path d="M8 12c-2 1-3 3-3 5M16 12c2 1 3 3 3 5M9 13c-1 2-1 4 0 6M15 13c1 2 1 4 0 6M12 13v7"/><circle cx="10.4" cy="8.6" r="0.6"/><circle cx="13.6" cy="8.6" r="0.6"/>'),
    night: svg('<path d="M15.5 4A7 7 0 1 0 19 15.5 5.6 5.6 0 0 1 15.5 4z"/><path d="M5 19.5 9.2 15"/><path d="M8.2 13.2a2.2 2.2 0 0 0 3 3"/>'),
    shades: svg('<path d="M3 11h18"/><path d="M4 11.5c0 2.4 1.6 4 3.6 4s3.2-1.4 3.4-3.2"/><path d="M13 12.3c.2 1.8 1.5 3.2 3.4 3.2s3.6-1.6 3.6-4"/><path d="M11 12.2h2"/>'),
    wheel: svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 4v6M12 14v6M4.8 9.2 10 12M14 12l5.2-2.8"/>'),
    flag: svg('<path d="M6 21V4"/><path d="M6 5h11l-2 3.5L17 12H6"/>'),
    salute: svg('<circle cx="12" cy="6.5" r="2.2"/><path d="M8 20v-5.2c0-1.6 1.6-2.8 4-2.8s4 1.2 4 2.8V20"/><path d="M15.2 11.2 18 8.2"/>'),
    garage: svg('<path d="M3 10.5 12 4l9 6.5V20H3z"/><path d="M7 20v-6h10v6"/><path d="M7 16h10M7 18h10"/>'),
    crown: svg('<path d="M4 16 6.5 8l3.2 4L12 6l2.3 6 3.2-4L20 16z"/><path d="M5 16h14v3H5z"/>'),
    socket: svg('<path d="M8 3h8v4l3 3v8l-3 3H8l-3-3v-8l3-3V3z"/><circle cx="12" cy="13" r="3"/>'),
    shifter: svg('<path d="M8 20h8"/><path d="M12 20V9"/><circle cx="12" cy="6.5" r="2.2"/><path d="M8 12h8"/>'),
    toolbox: svg('<rect x="3" y="9" width="18" height="11" rx="1.5"/><path d="M8 9V7a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/>'),
    odo: svg('<rect x="3" y="7" width="18" height="10" rx="2"/><path d="M7 12h2M11 12h2M15 12h2"/>'),
    tach: svg('<path d="M5 16a7 7 0 1 1 14 0"/><path d="M12 16l5-6"/><path d="M16.5 8.2 18 7"/>'),
    mystery: svg('<path d="M9.2 9a2.8 2.8 0 1 1 4.2 2.4c-.8.5-1.4 1.1-1.4 2.1"/><path d="M12 17.2h.01"/>'),
    ignition: svg('<circle cx="12" cy="12" r="7"/><path d="M12 8v4"/><path d="M9.2 14.2a3.4 3.4 0 0 0 5.6 0"/>'),
    drawers: svg('<rect x="4" y="5" width="16" height="14" rx="1.5"/><path d="M4 10h16M4 14.5h16"/><path d="M10 7.5h4M10 12.2h4M10 16.7h4"/>'),
    boost: svg('<path d="M5 16a7 7 0 1 1 14 0"/><path d="M12 16l5-7"/><path d="M7.2 12.2 5.8 11"/>'),
    horn: svg('<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="2.4"/><path d="M12 4.2v5.2M7.1 16.4 10.2 13.4M16.9 16.4 13.8 13.4"/>')
  };

  var ACHIEVEMENTS = [
    { id: "octopus", name: "Under the Hood", hints: ["A tool is hiding in the shop.", "It sits low, near the bottom of the page.", "Look for the small wrench by the footer."], line: "You found the hidden wrench.", flavor: "The wrench was hiding in plain sight.", icon: "octopus", rarity: "common" },
    { id: "mater", name: "Night Mechanic", hints: ["Something that stores a charge is nearby.", "It waits by the copyright line.", "Tap the battery icon near the bottom of the page."], line: "You found the hidden battery.", flavor: "That battery still has some charge left.", icon: "night", rarity: "common" },
    { id: "honk", name: "Honk If You Know", hints: ["A steering wheel is parked somewhere quiet.", "Look near the bottom of the home page.", "On the home page, tap the small steering wheel, then tap the horn."], line: "Honk. The shop heard you.", flavor: "A friendly honk from the bay.", icon: "horn", rarity: "common" },
    { id: "integrity-tap", name: "Integrity Drive", hints: ["The shop motto rewards patience.", "Find the line that says where integrity drives.", "Triple-tap “TrueFix Auto. Where Integrity Drives.”"], line: "You tapped the shop motto.", flavor: "Persistent tapping. Integrity approved.", icon: "wheel", rarity: "rare" },
    { id: "veteran-tap", name: "Service Thanks", hints: ["A home-page card has a thank-you underneath.", "Look for the card about being veteran-owned.", "Triple-tap the Veteran-owned card on the home page."], line: "You found the veteran thank-you.", flavor: "A thank-you was waiting under the card.", icon: "flag", rarity: "rare" },
    { id: "military-tap", name: "Service Salute", hints: ["This one takes patience.", "A military page has a headline worth tapping.", "On the military discount page, tap the main headline 3 times."], line: "You found the service salute.", flavor: "Three taps. Salute received.", icon: "salute", rarity: "epic" },
    { id: "empty-bay", name: "Open Bay", hints: ["Every shop has a bay with a local number.", "Check the list of everything we do.", "Tap Bay 719 on the Services page."], line: "You opened the empty bay.", flavor: "Even a missing page has an open bay.", icon: "garage", rarity: "rare" },
    { id: "diesel", name: "Dog Whisperer", hints: ["A shop dog peeks out on a few pages.", "Check About, Oil Change, or a missing page.", "Tap Diesel when he peeks from the edge of one of those pages."], line: "Diesel checked the bay. The wrench stays. You can keep looking.", flavor: "Diesel checked the bay and approved.", icon: "paw", rarity: "common" },
    { id: "princess", name: "Princess Spotter", hints: ["This one is well hidden.", "She is not on every page.", "On Careers, tap Princess when she peeks nearby."], line: "Princess, 16 years young, has supervised this garage longer than most mechanics.", flavor: "Princess has been supervising longer than most of us.", icon: "crown", rarity: "epic" },
    { id: "socket", name: "Socket Hunter", hints: ["Every mechanic has lost one.", "Sometimes things fall to the bottom.", "Look near the website footer."], line: "You found it! Every mechanic has lost one of these.", flavor: "You finally found the missing 10mm!", icon: "socket", rarity: "common" },
    { id: "turbo-boost", name: "Turbo Boost", hints: ["Search can wake a boost gauge.", "Open search and type a short car word.", "Search for turbo, then hold the accelerator until the gauge is full."], line: "Full boost. Nice and easy.", flavor: "The needle hit the top.", icon: "boost", rarity: "common" },
    { id: "secret-toolbox", name: "Secret Toolbox", hints: ["A small red toolbox is hiding on the Toolbox page.", "Look in the top-left corner of the green chest frame, not on its drawers.", "Tap the small red toolbox, open a drawer, and tap the golden wrench."], line: "You found the golden wrench.", flavor: "The golden wrench was in the drawer.", icon: "drawers", rarity: "common" },
    { id: "start-engine", name: "Start Your Engine", hints: ["The warning-light cluster can wake up.", "Open Dashboard Warning Lights.", "On Warning Lights, press the small START button."], line: "The cluster lit up and settled at idle.", flavor: "Bulb check. Then a smooth idle.", icon: "ignition", rarity: "rare" },
    { id: "million-mile", name: "Million Miler", hints: ["What's Due can go farther than most odometers.", "Open What's Due and enter a very high mileage.", "Enter 1,000,000 miles, pick a vehicle, and tap Show What's Due."], line: "At this point, your car deserves its own retirement plan.", flavor: "This odometer deserves a retirement party.", icon: "odo", rarity: "rare" },
    { id: "sport-mode", name: "Redline", hints: ["This one takes patience.", "The warning-light cluster has a hidden control.", "On Warning Lights, tap the speedometer 5 times."], line: "Sport Mode: the cluster just woke up.", flavor: "The cluster just woke up.", icon: "tach", rarity: "epic", mystery: true },
    { id: "garage-legend", name: "Garage Legend", hints: ["Find the other 15 Easter eggs.", "Keep flipping badges and following the hints.", "Unlock every other badge to earn Garage Legend."], line: "You found every TrueFix Easter egg.", flavor: "Every Easter egg. The shop is impressed.", icon: "trophy", rarity: "legendary", legend: true }
  ];
  var RANKS = [
    { min: 0, name: "Rookie", icon: "key" },
    { min: 3, name: "Garage Explorer", icon: "search" },
    { min: 6, name: "Gearhead", icon: "gear" },
    { min: 9, name: "Master Mechanic", icon: "wrench" },
    { min: 13, name: "TrueFix Elite", icon: "star" },
    { min: 16, name: "Garage Legend", icon: "trophy" }
  ];
  var RARITY_LABEL = { common: "Common", rare: "Rare", epic: "Epic", legendary: "Legendary" };
  var BY_ID = {};
  ACHIEVEMENTS.forEach(function (item) { BY_ID[item.id] = item; });

  var SEARCH_EGGS = [
    { id: "turbo-boost", test: /^(turbo|turbo boost)$/i, boost: true, game: true },
    { id: "octopus", test: /^octopus$/i },
    { id: "mater", test: /^mater$/i }
  ];
  var SEARCH_JOKES = [
    { test: /^blinker fluid$/i, line: "Blinker fluid is topped off. The turn signal still needs a driver." },
    { test: /^flux capacitor$/i, line: "Flux capacitor charged. Please keep it under 88 mph." }
  ];
  var ID_MIGRATE = {
    truecrew: "honk",
    "search-turbo": "turbo-boost",
    "search-socket": "secret-toolbox",
    "search-integrity": "start-engine"
  };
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
        rankSeen: typeof raw.rankSeen === "number" ? raw.rankSeen : -1,
        hints: raw.hints && typeof raw.hints === "object" ? raw.hints : {},
        foundAt: raw.foundAt && typeof raw.foundAt === "object" ? raw.foundAt : {}
      };
    } catch (err) {
      return { unlocked: {}, fresh: {}, celebrated: 0, claim: "", claimMonth: "", rankSeen: -1, hints: {}, foundAt: {} };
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
    var n = 0;
    ACHIEVEMENTS.forEach(function (item) { if (state.unlocked[item.id]) n += 1; });
    return n;
  }
  var HUNT = huntTotal();
  var TOTAL = ACHIEVEMENTS.length;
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
    var hunt = huntCount();
    var rank = rankFor(n);
    var pct = Math.round((hunt / HUNT) * 100);
    var next = nextRank(n);
    var line = rank.name + " · " + hunt + " of " + HUNT + " found · " + pct + "% complete";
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
    if (!file) file = "index.html";
    else if (file.indexOf(".") === -1) file = file + ".html";
    return file;
  }
  function ensureCss() {
    if (document.getElementById(CSS_ID)) return;
    if (document.body && document.body.id === "tfa-home" && !window.__tfaHeroPainted) {
      document.addEventListener("tfa-hero-painted", ensureCss, { once: true });
      return;
    }
    var link = document.createElement("link");
    link.id = CSS_ID;
    link.rel = "stylesheet";
    link.href = "/css/garage-club.css?v=26";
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
    if (!state.foundAt) state.foundAt = {};
    if (!state.foundAt["garage-legend"]) state.foundAt["garage-legend"] = new Date().toISOString();
    save();
    track("achievement_unlocked", { egg_id: "garage-legend", rarity: "legendary" });
    track("garage_club_completed");
  }
  function unlock(id, opts) {
    var item = BY_ID[id];
    if (!item || item.legend || state.unlocked[id]) return false;
    state.unlocked[id] = 1;
    state.fresh[id] = 1;
    if (!state.foundAt) state.foundAt = {};
    state.foundAt[id] = new Date().toISOString();
    save();
    track("achievement_unlocked", { egg_id: id, rarity: rarityOf(item) });
    var hadLegend = !!state.unlocked["garage-legend"];
    maybeLegend();
    var nowRank = rankFor(count());
    if (state.rankSeen < 0) state.rankSeen = 0;
    var rankUp = nowRank.min > state.rankSeen;
    if (rankUp) {
      state.rankSeen = nowRank.min;
      save();
      track("garage_rank_up", { rank: nowRank.name });
    }
    var legendNow = !hadLegend && state.unlocked["garage-legend"];
    function announce() {
      toastQueue.push({ item: item });
      if (rankUp) toastQueue.push({ rank: nowRank });
      if (legendNow) toastQueue.push({ item: BY_ID["garage-legend"] });
      pumpToasts();
    }
    var delay = opts && opts.toastDelay ? opts.toastDelay : 0;
    if (delay) setTimeout(announce, delay);
    else announce();
    renderPanel();
    return true;
  }

  function eggPopupOpen() {
    var nodes = document.querySelectorAll(".tfa-note, .tfa-stamp, .tfa-10mm-toast, .tfa-cel-toast, .tfa-insider, #tfa-search-overlay, #tfa-search-hint, .tfa-gc-game");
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
            ? { rank: { min: Number(toastEl.getAttribute("data-rank-min") || 0), name: (toastEl.querySelector("strong") || {}).textContent || "", icon: toastEl.getAttribute("data-rank-icon") || "star" } }
            : { item: BY_ID[toastEl.getAttribute("data-egg")] || BY_ID["garage-legend"] };
          hideToast();
        }
        return;
      }
      pumpToasts();
    });
    obs.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
  }

  function panelIsOpen() {
    return !!(panelEl && !panelEl.hidden);
  }

  function placeToast() {
    if (!toastEl || toastEl.hidden) return;
    if (panelIsOpen()) {
      toastEl.classList.add("is-panel-open");
      toastEl.style.top = "auto";
      var callbar = document.querySelector(".callbar");
      var bottom = 12;
      if (callbar) {
        var callBox = callbar.getBoundingClientRect();
        if (callBox.height > 2 && callBox.top < window.innerHeight) bottom = Math.max(12, Math.round(window.innerHeight - callBox.top + 8));
      }
      toastEl.style.bottom = bottom + "px";
      return;
    }
    toastEl.classList.remove("is-panel-open");
    toastEl.style.bottom = "";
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
      toastEl.type = "button";
      document.body.appendChild(toastEl);
    }
    if (!toastEl.querySelector(".tfa-gc-toast-badge")) {
      toastEl.className = "tfa-gc-toast";
      toastEl.setAttribute("aria-live", "polite");
      toastEl.innerHTML = '<span class="tfa-gc-toast-badge"></span><span class="tfa-gc-toast-copy"><span class="tfa-gc-toast-kicker">ACHIEVEMENT UNLOCKED</span><strong class="tfa-gc-toast-name"></strong><span class="tfa-gc-toast-flavor"></span><span class="tfa-gc-toast-bar"><i></i></span><span class="tfa-gc-toast-prog"></span></span><span class="tfa-gc-toast-shine" aria-hidden="true"></span>';
      toastEl.onclick = function () {
        var egg = toastEl.getAttribute("data-egg") || "";
        hideToast();
        openPanel(egg);
      };
    }
    var found = huntCount();
    var rarity = rarityOf(item);
    var prog = item.legend ? "Garage Legend unlocked" : (found + " of " + HUNT + " Easter eggs");
    var bar = item.legend ? 1 : (found / HUNT);
    toastEl.className = "tfa-gc-toast is-rarity-" + rarity;
    toastEl.querySelector(".tfa-gc-toast-badge").innerHTML = ICO[item.icon] || ICO.trophy;
    toastEl.querySelector(".tfa-gc-toast-kicker").textContent = "ACHIEVEMENT UNLOCKED";
    toastEl.querySelector(".tfa-gc-toast-name").textContent = item.name;
    toastEl.querySelector(".tfa-gc-toast-flavor").textContent = item.flavor || item.line;
    toastEl.querySelector(".tfa-gc-toast-prog").textContent = prog;
    toastEl.querySelector(".tfa-gc-toast-bar i").style.transform = "scaleX(" + bar + ")";
    toastEl.setAttribute("data-egg", item.id);
    toastEl.setAttribute("data-rank", "0");
    toastEl.setAttribute("aria-label", "Achievement unlocked: " + item.name + ". " + (item.flavor || item.line) + " " + prog + ". Open Garage Club.");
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
    toastTimer = setTimeout(function () { hideToast(); }, panelIsOpen() ? 1800 : 3500);
  }

  function showRankToast(rank) {
    ensureCss();
    if (!toastEl) {
      toastEl = document.createElement("button");
      toastEl.id = "tfa-gc-toast";
      toastEl.type = "button";
      document.body.appendChild(toastEl);
    }
    toastEl.className = "tfa-gc-rankpop";
    toastEl.hidden = false;
    toastEl.setAttribute("aria-live", "polite");
    toastEl.innerHTML = '<span class="tfa-gc-rankpop-icon">' + (ICO[rank.icon] || ICO.star) + '</span><span class="tfa-gc-rankpop-copy"><span class="tfa-gc-rankpop-kicker">NEW RANK</span><strong></strong></span>';
    toastEl.querySelector("strong").textContent = rank.name;
    toastEl.setAttribute("aria-label", "New rank: " + rank.name);
    toastEl.setAttribute("data-egg", "");
    toastEl.setAttribute("data-rank", "1");
    toastEl.setAttribute("data-rank-min", String(rank.min));
    toastEl.setAttribute("data-rank-icon", rank.icon || "star");
    toastEl.onclick = function () { hideToast(); openPanel(); };
    placeToast();
    toastEl.classList.remove("is-out");
    if (reducedMotion()) toastEl.classList.add("is-in");
    else {
      toastEl.classList.remove("is-in");
      requestAnimationFrame(function () { toastEl.classList.add("is-in"); });
    }
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { hideToast(); }, panelIsOpen() ? 1800 : 3500);
  }

  function foundLabel(id) {
    var iso = state.foundAt && state.foundAt[id];
    if (!iso) return "Found earlier";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "Found earlier";
    var parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Denver", month: "short", day: "numeric", year: "numeric" }).formatToParts(d);
    var month = "";
    var day = "";
    var year = "";
    parts.forEach(function (part) {
      if (part.type === "month") month = part.value;
      if (part.type === "day") day = part.value;
      if (part.type === "year") year = part.value;
    });
    return "Found " + month + " " + day + ", " + year;
  }

  function hintLevel(id) {
    var n = state.hints && state.hints[id];
    return n === 2 || n === 3 ? n : 1;
  }
  function hintText(item) {
    var hints = item.hints || [];
    return hints[hintLevel(item.id) - 1] || hints[0] || "";
  }
  function flipBadge(btn) {
    var badge = btn.closest(".tfa-gc-badge") || btn;
    var on = badge.classList.contains("is-flipped");
    badge.classList.toggle("is-flipped", !on);
    btn.setAttribute("aria-pressed", on ? "false" : "true");
    var item = BY_ID[btn.getAttribute("data-egg")];
    if (!item) return;
    var unlocked = !!state.unlocked[item.id];
    if (!on && !unlocked) track("achievement_hint_viewed", { egg_id: item.id, rarity: rarityOf(item) });
    btn.setAttribute("aria-label", item.name + (unlocked ? ", unlocked. " : ", locked. ") + (on ? "Showing front." : (unlocked ? "Found! " + item.line : hintText(item))));
  }
  function revealHint(btn) {
    var id = btn.getAttribute("data-egg");
    var item = BY_ID[id];
    if (!item || state.unlocked[id]) return;
    var next = Math.min(3, hintLevel(id) + 1);
    if (!state.hints) state.hints = {};
    state.hints[id] = next;
    save();
    track("achievement_hint_viewed", { egg_id: id, rarity: rarityOf(item) });
    var badge = btn.closest(".tfa-gc-badge");
    var copy = badge && badge.querySelector(".tfa-gc-hint-copy");
    if (copy) copy.textContent = hintText(item);
    if (next >= 3) btn.hidden = true;
    var flip = badge && badge.querySelector(".tfa-gc-flip");
    if (flip) flip.setAttribute("aria-label", item.name + ", locked. " + hintText(item));
  }

  function monthLabel() {
    var parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Denver", year: "numeric", month: "2-digit" }).formatToParts(new Date());
    var year = "";
    var month = "";
    parts.forEach(function (part) {
      if (part.type === "year") year = part.value;
      if (part.type === "month") month = part.value;
    });
    if ((year + "-" + month) < "2027-01") {
      year = "2027";
      month = "01";
    }
    var months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    return months[Number(month) - 1] + " " + year;
  }

  function denverDay(date) {
    var parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Denver", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
    var year = "";
    var month = "";
    var day = "";
    parts.forEach(function (part) {
      if (part.type === "year") year = part.value;
      if (part.type === "month") month = part.value;
      if (part.type === "day") day = part.value;
    });
    return year + "-" + month + "-" + day;
  }
  function foundBeforeJan2027() {
    var iso = state.foundAt && (state.foundAt["garage-legend"] || "");
    if (!iso) {
      ACHIEVEMENTS.forEach(function (item) {
        var stamp = state.foundAt && state.foundAt[item.id];
        if (stamp && (!iso || stamp > iso)) iso = stamp;
      });
    }
    var d = iso ? new Date(iso) : new Date();
    if (isNaN(d.getTime())) d = new Date();
    return denverDay(d) < "2027-01-01";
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
  function checkerReady() {
    return CLAIMS_CHECKER_URL.indexOf("PLACEHOLDER") === -1;
  }
  function checkerLabel(result) {
    if (!result || !result.status) return "UNVERIFIED - checker offline";
    if (result.status === "approved") return "APPROVED #" + result.number;
    if (result.status === "waitlist") return "WAITLIST #" + result.position;
    if (result.status === "duplicate") return "DUPLICATE";
    return "UNVERIFIED - checker offline";
  }
  function checkerMessage(result) {
    if (!result || !result.status) return "Thanks. The shop will confirm your claim. The prize checker is offline right now.";
    if (result.status === "approved") return "You're approved. You are winner " + result.number + " of 3 this month. The shop has your claim.";
    if (result.status === "waitlist") return "If this month's 3 prizes are already claimed, you'll move to the front of next month's list, in the order you finished. You are position " + result.position + ". The shop has your claim.";
    if (result.status === "duplicate") return "This phone number already received a Garage Club prize. Limit one prize per person.";
    return "Thanks. The shop will confirm your claim.";
  }
  function checkClaim(payload) {
    if (!checkerReady()) {
      return Promise.resolve({ status: "", label: "UNVERIFIED - checker offline", message: checkerMessage(null) });
    }
    return fetch(CLAIMS_CHECKER_URL.replace(/\/$/, "") + "/claim", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload)
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (res.status === 429) {
          var busy = new Error("rate");
          busy.visitor = "Please try again later.";
          throw busy;
        }
        if (!res.ok || !data.status) throw new Error("checker");
        return { status: data.status, number: data.number, position: data.position, label: checkerLabel(data), message: checkerMessage(data) };
      });
    }).catch(function (err) {
      if (err && err.visitor) throw err;
      return { status: "", label: "UNVERIFIED - checker offline", message: checkerMessage(null) };
    });
  }
  function sendClaimEmail(body) {
    return fetch("https://formsubmit.co/ajax/service@truefixauto.co", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body)
    }).then(function (res) {
      if (!res.ok) throw new Error("send");
      return res.json();
    }).then(function (data) {
      if (!data || !(data.success === "true" || data.success === true)) throw new Error("send");
    });
  }
  function hidePrizeLeft(el) {
    if (!el) return;
    el.hidden = true;
    el.textContent = "";
  }
  function showPrizeLeft(el) {
    if (!el) return;
    hidePrizeLeft(el);
    if (!checkerReady()) return;
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var settled = false;
    var timer = setTimeout(function () {
      if (settled) return;
      settled = true;
      if (ctrl) ctrl.abort();
      hidePrizeLeft(el);
    }, 4000);
    var opts = { headers: { Accept: "application/json" } };
    if (ctrl) opts.signal = ctrl.signal;
    fetch(CLAIMS_CHECKER_URL.replace(/\/$/, "") + "/status", opts).then(function (res) {
      if (!res.ok) throw new Error("status");
      return res.json();
    }).then(function (data) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (!data || typeof data.remaining !== "number" || !isFinite(data.remaining)) {
        hidePrizeLeft(el);
        return;
      }
      el.hidden = false;
      el.textContent = data.remaining + " of 3 prizes left this month";
    }).catch(function () {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      hidePrizeLeft(el);
    });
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

  function shareUrl() {
    return "https://truefixauto.co/#garage-club";
  }
  function shareText() {
    return "I found all 15 TrueFix Garage Club Easter eggs. Think you can find them all?";
  }
  function drawShareCard(done) {
    var canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    var ctx = canvas.getContext("2d");
    ctx.fillStyle = "#f4f1ea";
    ctx.fillRect(0, 0, 1080, 1350);
    ctx.fillStyle = "#101410";
    ctx.fillRect(0, 0, 1080, 280);
    var logo = new Image();
    logo.onload = function () {
      var w = 520;
      var h = Math.round(logo.height * (w / logo.width));
      ctx.drawImage(logo, (1080 - w) / 2, 36, w, h);
      finish();
    };
    logo.onerror = function () { finish(); };
    logo.src = "/img/logo-transparent-v2.png?v=7";
    function finish() {
      ctx.fillStyle = "#fff4d2";
      ctx.beginPath();
      ctx.arc(540, 430, 92, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#c9962a";
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.strokeStyle = "#8a6410";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(500, 392);
      ctx.lineTo(580, 392);
      ctx.lineTo(572, 430);
      ctx.quadraticCurveTo(540, 468, 508, 430);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(500, 404);
      ctx.quadraticCurveTo(468, 404, 476, 432);
      ctx.moveTo(580, 404);
      ctx.quadraticCurveTo(612, 404, 604, 432);
      ctx.moveTo(540, 468);
      ctx.lineTo(540, 492);
      ctx.moveTo(512, 504);
      ctx.lineTo(568, 504);
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillStyle = "#8a6410";
      ctx.font = "800 64px Barlow, sans-serif";
      ctx.fillText("GARAGE LEGEND", 540, 600);
      ctx.fillStyle = "#1a2218";
      ctx.font = "800 72px Barlow, sans-serif";
      ctx.fillText("15 / 15", 540, 700);
      ctx.font = "700 40px Barlow, sans-serif";
      ctx.fillText("All Easter eggs found.", 540, 780);
      ctx.fillStyle = "#3d4a38";
      ctx.font = "600 36px Barlow, sans-serif";
      ctx.fillText("Think you can find them all?", 540, 860);
      ctx.fillStyle = "#438B35";
      ctx.font = "800 40px Barlow, sans-serif";
      ctx.fillText("truefixauto.co", 540, 980);
      ctx.fillStyle = "#256A22";
      ctx.font = "700 34px Barlow, sans-serif";
      ctx.fillText("Where Integrity Drives.", 540, 1050);
      canvas.toBlob(function (blob) { done(blob); }, "image/png");
    }
  }
  function copyShareLink(status) {
    var link = shareUrl();
    function ok() { if (status) status.textContent = "Link copied."; }
    function fail() { if (status) status.textContent = link; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).then(ok).catch(fail);
    } else fail();
  }
  function challengeFriend(status) {
    var text = "I found " + huntCount() + " of 15 Easter eggs on truefixauto.co. Think you can find them all?";
    var link = shareUrl();
    if (navigator.share) {
      navigator.share({ title: "TrueFix Garage Club", text: text, url: link }).catch(function () {
        copyShareLink(status);
      });
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text + " " + link).then(function () {
        if (status) status.textContent = "Challenge copied.";
      }).catch(function () { copyShareLink(status); });
      return;
    }
    copyShareLink(status);
  }

  function shareLegend(status) {
    var link = shareUrl();
    var text = shareText();
    drawShareCard(function (blob) {
      var file = blob ? new File([blob], "garage-legend.png", { type: "image/png" }) : null;
      var payload = { title: "Garage Legend", text: text, url: link };
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) payload.files = [file];
      if (navigator.share) {
        navigator.share(payload).catch(function () { copyShareLink(status); });
        return;
      }
      copyShareLink(status);
    });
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
    var extras = panelEl.querySelectorAll(".tfa-gc-rankline, .tfa-gc-ladder, .tfa-gc-flip-hint, .tfa-gc-filters, .tfa-gc-challenge, .tfa-gc-challenge-status");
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
    win.innerHTML = '<img class="tfa-gc-winner-logo" src="/img/logo-transparent-v2.png?v=7" alt="TrueFix Auto" width="204" height="112">' +
      '<div class="tfa-gc-trophy" aria-hidden="true">' + ICO.trophy + '</div>' +
      '<p class="tfa-gc-legend-kicker">LEGENDARY ACHIEVEMENT</p>' +
      '<h2>Welcome to the Legends.</h2>' +
      '<p class="tfa-gc-legend-count">15 / 15</p>' +
      '<p class="tfa-gc-prize">You\'ve explored every corner of TrueFix.</p>' +
      '<p class="tfa-gc-legend-line">You\'re officially a Garage Legend.</p>' +
      '<p class="tfa-gc-code">' + code + "</p>" +
      '<p class="tfa-gc-when">' + when + "</p>" +
      (foundBeforeJan2027() ? '<p class="tfa-gc-month-note">Found before January 1? Your claim counts toward January 2027.</p>' : "") +
      '<p class="tfa-gc-prize-left" hidden></p>' +
      '<div class="tfa-gc-winner-acts">' +
      '<button type="button" class="tfa-gc-claim">Claim my free alignment</button>' +
      '<button type="button" class="tfa-gc-share">Share my achievement</button>' +
      '<button type="button" class="tfa-gc-save">Save image</button>' +
      '<a class="tfa-gc-call" href="tel:+17198773191">Call (719) 877-3191</a>' +
      "</div>" +
      '<div class="tfa-gc-sharecard">' +
      '<img src="/img/logo-transparent-v2.png?v=7" alt="TrueFix Auto" width="204" height="112">' +
      '<div class="tfa-gc-share-trophy" aria-hidden="true">' + ICO.trophy + "</div>" +
      "<strong>GARAGE LEGEND</strong>" +
      "<b>15 / 15</b>" +
      "<p>All Easter eggs found.</p>" +
      "<p>Think you can find them all?</p>" +
      "<span>truefixauto.co</span>" +
      "<em>Where Integrity Drives.</em>" +
      "</div>" +
      '<p class="tfa-gc-share-status" role="status"></p>' +
      '<p class="tfa-gc-fine">First 3 verified claims each month. One per person. Terms apply.</p>' +
      '<details class="tfa-gc-rules"><summary>Prize rules</summary><ul>' +
      "<li>No purchase necessary.</li>" +
      "<li>First 3 verified claims received each month win. The count resets on the 1st of each month (Mountain Time).</li>" +
      "<li>If this month's 3 prizes are already claimed, you'll move to the front of next month's list, in the order you finished.</li>" +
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
      '<label>Email <input name="email" type="email" autocomplete="email"></label>' +
      '<label>Vehicle <input name="vehicle" autocomplete="off" required></label>' +
      '<button type="submit">Send claim</button>' +
      '<p class="tfa-gc-claim-status" role="status" hidden></p>' +
      "</form>" +
      '<button type="button" class="tfa-gc-back-grid">Back to badges</button>';
    win.querySelector(".tfa-gc-share").addEventListener("click", function () {
      shareLegend(win.querySelector(".tfa-gc-share-status"));
    });
    win.querySelector(".tfa-gc-save").addEventListener("click", function () {
      var status = win.querySelector(".tfa-gc-share-status");
      drawShareCard(function (blob) {
        if (!blob) {
          status.textContent = "Could not save the image.";
          return;
        }
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "truefix-garage-legend.png";
        a.click();
        status.textContent = "Image saved.";
      });
    });
    win.querySelector(".tfa-gc-claim").addEventListener("click", function () {
      win.querySelector(".tfa-gc-claim-form").hidden = false;
      win.querySelector('[name="name"]').focus();
    });
    showPrizeLeft(win.querySelector(".tfa-gc-prize-left"));
    win.querySelector(".tfa-gc-back-grid").addEventListener("click", function () {
      win.hidden = true;
      card.classList.remove("is-winner");
      if (grid) grid.hidden = false;
      if (meter) meter.hidden = false;
      if (head) head.hidden = false;
      Array.prototype.forEach.call(panelEl.querySelectorAll(".tfa-gc-rankline, .tfa-gc-ladder, .tfa-gc-flip-hint, .tfa-gc-filters, .tfa-gc-challenge, .tfa-gc-challenge-status"), function (el) { el.hidden = false; });
    });
    win.querySelector(".tfa-gc-claim-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var form = e.target;
      var status = form.querySelector(".tfa-gc-claim-status");
      var claimName = form.querySelector('[name="name"]').value.trim();
      var claimPhone = form.querySelector('[name="phone"]').value.trim();
      var claimEmail = form.querySelector('[name="email"]').value.trim();
      var claimVehicle = form.querySelector('[name="vehicle"]').value.trim();
      if (!claimName || !claimPhone || !claimVehicle) {
        status.hidden = false;
        status.textContent = "Enter your name, phone, and vehicle.";
        return;
      }
      status.hidden = false;
      status.textContent = "Checking your claim...";
      checkClaim({ name: claimName, phone: claimPhone, email: claimEmail, vehicle: claimVehicle, code: code }).then(function (checker) {
        status.textContent = "Sending...";
        return sendClaimEmail({
          name: claimName,
          phone: claimPhone,
          email: claimEmail,
          vehicle: claimVehicle,
          prize: "alignment",
          claim_code: code,
          month: when,
          checker_status: checker.label,
          page: window.location.href,
          _subject: "Garage Legend prize claim from truefixauto.co",
          _template: "table"
        }).then(function () { return checker; });
      }).then(function (checker) {
        track("prize_claimed");
        status.textContent = checker.message;
      }).catch(function (err) {
        status.textContent = (err && err.visitor) || ((window.TFAFormsDown && window.TFAFormsDown.claimMessage) || "The claim form is temporarily down. Call (719) 877-3191 with your code to claim your free alignment.");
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
      var mystery = !!item.mystery && !on;
      var shownName = mystery ? "???" : item.name;
      var shownIcon = mystery ? "mystery" : item.icon;
      var cls = "tfa-gc-badge is-rarity-" + rarity + (on ? " is-on" : " is-locked") + (item.legend ? " is-legend" : "") + (mystery ? " is-mystery" : "") + (fresh ? " is-fresh" : "");
      html += '<div class="' + cls + '" data-egg="' + item.id + '">';
      html += '<button type="button" class="tfa-gc-flip" data-egg="' + item.id + '" aria-pressed="false" aria-label="' + (mystery ? "Mystery badge" : item.name) + ", " + RARITY_LABEL[rarity] + (on ? ", unlocked" : ", locked") + '. Tap to flip.">';
      html += '<span class="tfa-gc-face tfa-gc-front">';
      html += ICO[shownIcon] ? ICO[shownIcon].replace("<svg ", '<svg class="tfa-gc-ico" ') : "";
      html += "<strong>" + shownName + "</strong>";
      if (on) html += '<span class="tfa-gc-rarity">' + RARITY_LABEL[rarity] + "</span>";
      if (on) html += '<span class="tfa-gc-state">Unlocked</span>';
      else html += '<span class="tfa-gc-state">' + ICO.lock.replace("<svg ", '<svg class="tfa-gc-lock" ') + "Locked</span>";
      html += '</span><span class="tfa-gc-face tfa-gc-back">';
      if (on) html += '<span class="tfa-gc-found">Found!</span><p>' + item.line + '</p><span class="tfa-gc-found-on">' + foundLabel(item.id) + "</span>";
      else html += '<p class="tfa-gc-hint-copy">' + hintText(item) + "</p>";
      html += "</span></button>";
      if (!on) html += '<button type="button" class="tfa-gc-morehint" data-egg="' + item.id + '"' + (hintLevel(item.id) >= 3 ? " hidden" : "") + ">Need another hint?</button>";
      html += "</div>";
    });
    if (!html) {
      if (filter === "found") html = '<p class="tfa-gc-empty">No Easter eggs found yet. Check the hints to get started.</p>';
      else if (filter === "missing") html = '<p class="tfa-gc-empty">You found them all. Garage Legend!</p>';
    }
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
    Array.prototype.forEach.call(grid.querySelectorAll(".tfa-gc-flip"), function (btn) {
      btn.addEventListener("click", function () { flipBadge(btn); });
    });
    syncPanelPad();
    Array.prototype.forEach.call(grid.querySelectorAll(".tfa-gc-morehint"), function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        revealHint(btn);
      });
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
      panelEl.innerHTML = '<div class="tfa-gc-card" role="dialog" aria-modal="true" aria-labelledby="tfa-gc-title"><div class="tfa-gc-sticky"><button type="button" class="tfa-gc-close" aria-label="Close Garage Club">&times;</button><div class="tfa-gc-head"><h2 id="tfa-gc-title">' + ICO.trophy + " TrueFix Garage Club</h2><p class=\"tfa-gc-count\"></p></div><p class=\"tfa-gc-rankline\"></p><div class=\"tfa-gc-meter\" aria-hidden=\"true\"><i></i></div><p class=\"tfa-gc-rules-link\"><a href=\"/terms.html#garage-club-prize-rules\">Prize rules &amp; FAQ</a></p></div><div class=\"tfa-gc-ladder\" aria-label=\"Rank ladder\"></div><p class=\"tfa-gc-flip-hint\">Tap a badge to flip it for a hint.</p><div class=\"tfa-gc-filters\" role=\"group\" aria-label=\"Filter badges\"><button type=\"button\" data-filter=\"all\" aria-pressed=\"true\">All</button><button type=\"button\" data-filter=\"found\" aria-pressed=\"false\">Found</button><button type=\"button\" data-filter=\"missing\" aria-pressed=\"false\">Not found</button></div><button type=\"button\" class=\"tfa-gc-challenge\">Challenge a friend</button><p class=\"tfa-gc-challenge-status\" role=\"status\"></p><div class=\"tfa-gc-grid\"></div></div>";
      panelEl.querySelector(".tfa-gc-challenge").addEventListener("click", function () {
        challengeFriend(panelEl.querySelector(".tfa-gc-challenge-status"));
      });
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
    syncPanelPad();
    var card = panelEl.querySelector(".tfa-gc-card");
    if (card) card.scrollTop = 0;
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
      var spot = panelEl.querySelector('.tfa-gc-flip[data-egg="' + focusEgg + '"]');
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

  function addBay719() {
    if (fileOf() !== "services.html" || document.querySelector(".tfa-gc-bay719")) return;
    var host = document.querySelector("#repair .wrap") || document.querySelector("main .wrap");
    if (!host) return;
    ensureCss();
    var sign = document.createElement("button");
    sign.type = "button";
    sign.className = "tfa-gc-bay719";
    sign.setAttribute("aria-label", "Bay 719");
    sign.innerHTML = '<span class="tfa-gc-bay719-frame" aria-hidden="true"><span class="tfa-gc-bay719-door"></span></span><span class="tfa-gc-bay719-label">Bay 719</span>';
    sign.addEventListener("click", function () {
      sign.classList.add("is-open");
      sign.setAttribute("aria-label", "Bay 719, open");
      unlock("empty-bay");
    });
    host.appendChild(sign);
  }

  function addFooter() {
    var legal = document.querySelector(".footer-legal");
    if (!legal || document.querySelector(".tfa-gc-foot")) return;
    var card = document.createElement("div");
    card.className = "tfa-gc-foot";
    card.id = "garage-club";
    card.innerHTML = '<div class="tfa-gc-foot-top">' + ICO.trophy + '<strong>TrueFix Garage Club</strong></div><p>15 hidden Easter eggs + the Garage Legend badge. Find them all for a chance at a free alignment. The first 3 verified claims each month win.</p><div class="tfa-gc-foot-acts"><button type="button">Explore the Garage Club</button></div><p class="tfa-gc-foot-fine">Free to play. No account needed.</p>';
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
    if (kind === "princess") host.style.paddingBottom = "48px";
    host.appendChild(btn);
    btn.addEventListener("click", function () {
      if (state.unlocked[kind]) {
        btn.classList.remove("is-wag", "is-bow");
        void btn.offsetWidth;
        btn.classList.add(kind === "diesel" ? "is-wag" : "is-bow");
        return;
      }
      unlock(kind);
    });
  }

  function addPeeks() {
    var file = fileOf();
    if (file === "about.html") addPeek("diesel", "#team", "tfa-gc-peek-diesel-about", "Something peeking from the team bay");
    if (file === "oil-change-colorado-springs.html") addPeek("diesel", ".intro-lift", "tfa-gc-peek-diesel-oil", "Something peeking from the service card");
    if (file === "404.html" || document.body.id === "tfa-404") addPeek("diesel", "#content .wrap", "tfa-gc-peek-diesel-404", "Something peeking from the empty bay");
    if (file === "careers.html") addPeek("princess", "main .wrap.narrow", "tfa-gc-peek-princess-careers", "Something small peeking nearby");
    placeDiesel404();
  }
  function syncPanelPad() {
    if (!panelEl) return;
    var card = panelEl.querySelector(".tfa-gc-card");
    var sticky = panelEl.querySelector(".tfa-gc-sticky");
    if (!card || !sticky) return;
    card.style.scrollPaddingTop = Math.ceil(sticky.getBoundingClientRect().height + 8) + "px";
  }
  function placeDiesel404() {
    var peek = document.querySelector(".tfa-gc-peek-diesel-404");
    var bay = document.querySelector("#tfa-404 .tfa-bay, .tfa-bay");
    var wrap = document.querySelector("#content .wrap");
    var btns = document.querySelector("#content .btns");
    if (!peek || !bay || !wrap) return;
    var wrapBox = wrap.getBoundingClientRect();
    var bayBox = bay.getBoundingClientRect();
    var peekW = peek.offsetWidth || 44;
    var peekH = peek.offsetHeight || 44;
    var room = wrapBox.right - bayBox.right;
    peek.style.left = "auto";
    peek.style.right = "0px";
    peek.style.bottom = "auto";
    if (room >= peekW + 4) {
      wrap.style.paddingBottom = "";
      peek.style.top = Math.max(0, Math.round(bayBox.bottom - wrapBox.top - peekH)) + "px";
    } else if (btns) {
      wrap.style.paddingBottom = (peekH + 16) + "px";
      peek.style.top = Math.round(btns.getBoundingClientRect().bottom - wrapBox.top + 10) + "px";
    }
  }

  function matchSearch(query) {
    var q = String(query || "").replace(/\s+/g, " ").trim();
    if (!q) return null;
    for (var i = 0; i < SEARCH_EGGS.length; i++) {
      if (SEARCH_EGGS[i].test.test(q)) return SEARCH_EGGS[i];
    }
    return null;
  }
  function matchJoke(query) {
    var q = String(query || "").replace(/\s+/g, " ").trim();
    if (!q) return null;
    for (var i = 0; i < SEARCH_JOKES.length; i++) {
      if (SEARCH_JOKES[i].test.test(q)) return SEARCH_JOKES[i];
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
    var joke = egg ? null : matchJoke(input.value);
    var dog = (egg || joke) ? null : matchDogSearch(input.value);
    var stamp = String(input.value || "") + "|" + (egg ? egg.id : "") + "|" + (joke ? joke.line : "") + "|" + (dog ? dog.dog : "");
    var existing = body.querySelector(".tfa-gc-search-egg");
    if (stamp === lastSearchPaint && (((egg || joke || dog) && existing) || (!(egg || joke || dog) && !existing))) return;
    lastSearchPaint = stamp;
    if (existing) existing.remove();
    if (overlay) overlay.classList.toggle("tfa-gc-boost", !!(egg && egg.boost && !reducedMotion()));
    if (overlay) overlay.classList.toggle("tfa-gc-turbo-on", !!(egg && egg.game));
    if (!egg && !joke && !dog) return;
    var box = document.createElement("div");
    box.className = "tfa-gc-search-egg";
    var html = "";
    if (joke) {
      html = "<p>" + joke.line + "</p>";
    } else if (dog) {
      html = "<p>" + dog.line + "</p>";
      html += '<img src="/img/garage-club/' + dog.dog + '.webp" alt="" width="' + (dog.dog === "diesel" ? 146 : 164) + '" height="220">';
    } else if (egg.game) {
      html = turboMarkup();
    } else {
      var item = BY_ID[egg.id];
      unlock(egg.id);
      html = "<p>" + item.line + "</p>";
      if (egg.sign) html += '<p class="tfa-gc-sign">Cowboy &amp; the TrueFix family</p>';
    }
    box.innerHTML = html;
    body.insertBefore(box, body.firstChild);
    if (egg && egg.game) armTurbo(box);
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

    var noteWatch = new MutationObserver(function () {
      var note = document.querySelector(".tfa-note");
      if (!note || note.hidden) return;
      var text = (note.textContent || "").replace(/\s+/g, " ");
      if (/turning wrenches the right way/i.test(text)) unlock("integrity-tap");
      if (/Thank you for your service/i.test(text) && !/military-discount/.test(location.pathname)) unlock("veteran-tap");
    });
    noteWatch.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
  }

  function watchSport() {
    window.addEventListener("tfa-garage-sport", function () { unlock("sport-mode"); });
  }

  function migrateIds(map) {
    if (!map || typeof map !== "object") return false;
    var changed = false;
    Object.keys(ID_MIGRATE).forEach(function (oldId) {
      if (!map[oldId]) return;
      var next = ID_MIGRATE[oldId];
      if (!map[next]) map[next] = map[oldId];
      delete map[oldId];
      changed = true;
    });
    return changed;
  }
  function pruneRemoved() {
    var changed = false;
    if (migrateIds(state.unlocked)) changed = true;
    if (migrateIds(state.fresh)) changed = true;
    if (migrateIds(state.hints)) changed = true;
    if (migrateIds(state.foundAt)) changed = true;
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

  function beep(kind) {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      var ctx = new Ctx();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = kind === "honk" ? 420 : 180;
      gain.gain.value = 0.04;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.16);
    } catch (err) {}
  }
  function wheelArt() {
    return '<svg class="tfa-gc-wheelart" viewBox="0 0 80 80" aria-hidden="true" focusable="false">' +
      '<circle cx="40" cy="40" r="36" fill="#1b211e" stroke="#d5dde0" stroke-width="5"/>' +
      '<circle cx="40" cy="40" r="29" fill="none" stroke="#2c3531" stroke-width="7"/>' +
      '<path d="M40 14.5v16.5" stroke="#c5ced1" stroke-width="5.5" stroke-linecap="round"/>' +
      '<path d="M16.8 51.2 30.4 43.2" stroke="#c5ced1" stroke-width="5.5" stroke-linecap="round"/>' +
      '<path d="M63.2 51.2 49.6 43.2" stroke="#c5ced1" stroke-width="5.5" stroke-linecap="round"/>' +
      '<circle cx="40" cy="40" r="13.5" fill="#2a322e" stroke="#e8eef0" stroke-width="2.2"/>' +
      '<circle cx="40" cy="40" r="6.2" fill="#438B35"/>' +
      '<circle cx="40" cy="40" r="2.2" fill="#d7f5cf"/>' +
      "</svg>";
  }
  function chestArt() {
    return '<svg class="tfa-gc-chestart" viewBox="0 0 72 64" aria-hidden="true" focusable="false">' +
      '<rect x="24" y="3" width="24" height="8" rx="3" fill="#8d1b13"/>' +
      '<rect x="28" y="5" width="16" height="4" rx="2" fill="#f0c9c4"/>' +
      '<rect x="6" y="12" width="60" height="40" rx="5" fill="#c62828"/>' +
      '<rect x="8" y="14" width="56" height="8" rx="1.5" fill="#9e1c16"/>' +
      '<rect x="8" y="24" width="56" height="8" rx="1.5" fill="#9e1c16"/>' +
      '<rect x="8" y="34" width="56" height="8" rx="1.5" fill="#9e1c16"/>' +
      '<rect x="28" y="16.5" width="16" height="3" rx="1.5" fill="#e8eef0"/>' +
      '<rect x="28" y="26.5" width="16" height="3" rx="1.5" fill="#e8eef0"/>' +
      '<rect x="28" y="36.5" width="16" height="3" rx="1.5" fill="#e8eef0"/>' +
      '<rect x="10" y="50" width="52" height="5" rx="1" fill="#8d1b13"/>' +
      '<circle cx="18" cy="57" r="5" fill="#1b1f1c" stroke="#c5ced1" stroke-width="1.4"/>' +
      '<circle cx="54" cy="57" r="5" fill="#1b1f1c" stroke="#c5ced1" stroke-width="1.4"/>' +
      "</svg>";
  }
  function boostTicks() {
    var html = "";
    var i;
    for (i = 0; i <= 10; i++) {
      var psi = i * 2;
      var ang = (-120 + (psi / 20) * 240) * Math.PI / 180;
      var major = psi % 5 === 0;
      var inner = major ? 58 : 64;
      var x1 = 100 + Math.sin(ang) * inner;
      var y1 = 96 - Math.cos(ang) * inner;
      var x2 = 100 + Math.sin(ang) * 72;
      var y2 = 96 - Math.cos(ang) * 72;
      html += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#d7f5cf" stroke-width="' + (major ? 2.2 : 1.2) + '"/>';
    }
    [0, 5, 10, 15, 20].forEach(function (psi) {
      var ang = (-120 + (psi / 20) * 240) * Math.PI / 180;
      var lx = 100 + Math.sin(ang) * 46;
      var ly = 96 - Math.cos(ang) * 46 + 4;
      html += '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="middle" fill="#f4f1ea" font-size="11" font-weight="700">' + psi + "</text>";
    });
    return html;
  }
  function turboMarkup() {
    var done = !!state.unlocked["turbo-boost"];
    return '<div class="tfa-gc-turbo" data-boost="0">' +
      '<p class="tfa-gc-game-kicker">TURBO BOOST</p>' +
      '<div class="tfa-gc-boost-gauge" aria-hidden="true">' +
        '<svg viewBox="0 0 200 150" focusable="false">' +
          '<circle cx="100" cy="96" r="86" fill="#0c1410" stroke="#c5ced1" stroke-width="5"/>' +
          '<circle cx="100" cy="96" r="78" fill="#121a16"/>' +
          '<path class="tfa-gc-boost-track" d="M32.5 135 A78 78 0 1 1 167.5 135" pathLength="100" fill="none" stroke="#24352c" stroke-width="12" stroke-linecap="round"/>' +
          '<path class="tfa-gc-boost-fill" d="M32.5 135 A78 78 0 1 1 167.5 135" pathLength="100" fill="none" stroke="#438B35" stroke-width="12" stroke-linecap="round" stroke-dasharray="100" stroke-dashoffset="100"/>' +
          boostTicks() +
          '<g class="tfa-gc-boost-needle"><polygon points="100,26 95,96 105,96" fill="#f7f4ea"/><circle cx="100" cy="96" r="8" fill="#438B35" stroke="#f4f1ea" stroke-width="2"/></g>' +
          '<text x="100" y="128" text-anchor="middle" fill="#8fdf7a" font-size="11" font-weight="800">PSI</text>' +
        "</svg>" +
      "</div>" +
      '<p class="tfa-gc-boost-pct">0 PSI</p>' +
      '<p class="tfa-gc-limiter" hidden>LIMITER</p>' +
      '<p class="tfa-gc-boost-read" aria-live="polite">' + (done ? "Full boost." : "Hold the accelerator to spool the turbo.") + "</p>" +
      '<button type="button" class="tfa-gc-accel">Hold to boost</button>' +
      '<button type="button" class="tfa-gc-sound" aria-pressed="false">Sound off</button>' +
      "</div>";
  }
  function armTurbo(root) {
    var box = root.querySelector(".tfa-gc-turbo");
    var btn = root.querySelector(".tfa-gc-accel");
    var sound = root.querySelector(".tfa-gc-sound");
    var needle = root.querySelector(".tfa-gc-boost-needle");
    var fill = root.querySelector(".tfa-gc-boost-fill");
    var gauge = root.querySelector(".tfa-gc-boost-gauge");
    var read = root.querySelector(".tfa-gc-boost-read");
    var pct = root.querySelector(".tfa-gc-boost-pct");
    if (!box || !btn || !needle || !fill) return;
    var HOLD_MS = 2500;
    var level = state.unlocked["turbo-boost"] ? 1 : 0;
    var holding = false;
    var raf = 0;
    var last = 0;
    var holdStarted = 0;
    var holdTimer = 0;
    var decayStarted = 0;
    var decayFrom = 0;
    var fullAt = 0;
    var limiterOn = false;
    var soundOn = false;
    var limiterEl = root.querySelector(".tfa-gc-limiter");
    function paint() {
      var shown = limiterOn && !reducedMotion() ? Math.min(1, level + Math.sin(performance.now() / 70) * 0.06) : level;
      var psi = Math.round(level * 20);
      needle.setAttribute("transform", "rotate(" + (-120 + shown * 240) + " 100 96)");
      fill.style.strokeDashoffset = String(100 - level * 100);
      fill.style.opacity = level <= 0.01 ? "0" : "1";
      fill.style.stroke = level >= 0.78 ? "#d64545" : (level >= 0.48 ? "#d4a017" : "#438B35");
      box.setAttribute("data-boost", String(Math.round(level * 100)));
      if (gauge) gauge.classList.toggle("is-full", level >= 1);
      box.classList.toggle("is-limiter", limiterOn);
      if (limiterEl) limiterEl.hidden = !limiterOn;
      if (pct) pct.textContent = psi + " PSI";
    }
    function finish() {
      level = 1;
      paint();
      if (read) read.textContent = "Full boost.";
      if (!state.unlocked["turbo-boost"]) {
        track("garage_turbo_boost");
        unlock("turbo-boost");
      }
    }
    function hitLimiter() {
      if (limiterOn) return;
      limiterOn = true;
      level = 1;
      paint();
      if (read) read.textContent = "Boost limiter. Easy on the pedal.";
      if (!reducedMotion()) {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(step);
      }
    }
    function step(now) {
      if (!holding && level <= 0 && !limiterOn) return;
      last = now;
      if (holding) {
        if (level < 1) level = Math.min(1, (now - holdStarted) / HOLD_MS);
        else {
          if (!fullAt) fullAt = now;
          if (!state.unlocked["turbo-boost"]) finish();
          if (now - fullAt >= 380) hitLimiter();
        }
      } else {
        limiterOn = false;
        fullAt = 0;
        var gone = Math.min(1, (now - decayStarted) / 700);
        level = Math.max(0, decayFrom * (1 - gone));
        if (read) {
          if (level <= 0.01) read.textContent = "Hold the accelerator to spool the turbo.";
          else if (level < 1) read.textContent = "Boost dropping.";
        }
      }
      paint();
      if (holding || level > 0 || limiterOn) raf = requestAnimationFrame(step);
    }
    function startHold(e) {
      if (e) e.preventDefault();
      if (holding) return;
      holding = true;
      holdStarted = performance.now();
      last = holdStarted;
      fullAt = level >= 1 ? holdStarted : 0;
      if (e && e.currentTarget && e.pointerId != null && e.currentTarget.setPointerCapture) {
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
      }
      if (soundOn) beep("boost");
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      holdTimer = setTimeout(function () {
        holdTimer = 0;
        if (holding && level < 1) finish();
      }, HOLD_MS);
      if (reducedMotion()) {
        finish();
        if (holding) hitLimiter();
        return;
      }
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(step);
    }
    function endHold() {
      if (!holding) return;
      holding = false;
      limiterOn = false;
      fullAt = 0;
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      decayStarted = performance.now();
      decayFrom = level;
      last = decayStarted;
      if (read && level < 1) read.textContent = level <= 0.01 ? "Hold the accelerator to spool the turbo." : "Boost dropping.";
      else if (read && limiterOn === false && level >= 1) read.textContent = "Full boost.";
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(step);
    }
    function bindHold(el) {
      if (!el) return;
      el.addEventListener("pointerdown", startHold);
      el.addEventListener("pointerup", endHold);
      el.addEventListener("pointerleave", endHold);
      el.addEventListener("pointercancel", endHold);
    }
    bindHold(btn);
    bindHold(gauge);
    btn.addEventListener("keydown", function (e) {
      if (e.key !== " " && e.key !== "Enter") return;
      if (e.repeat) return;
      startHold(e);
    });
    btn.addEventListener("keyup", function (e) {
      if (e.key !== " " && e.key !== "Enter") return;
      endHold();
    });
    if (sound) {
      sound.addEventListener("click", function () {
        soundOn = !soundOn;
        sound.setAttribute("aria-pressed", soundOn ? "true" : "false");
        sound.textContent = soundOn ? "Sound on" : "Sound off";
      });
    }
    paint();
  }
  function addStartEngine() {
    if (fileOf() !== "warning-lights.html" || document.querySelector(".tfa-gc-ignition")) return;
    var host = document.querySelector(".wl-toolbar") || document.querySelector(".wl-stage-card") || document.querySelector("#tfa-lights");
    if (!host) return;
    ensureCss();
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tfa-gc-ignition";
    btn.setAttribute("aria-label", "Start the warning-light cluster");
    btn.innerHTML = '<span class="tfa-gc-ignition-ring" aria-hidden="true"></span><span class="tfa-gc-ignition-label">START</span>';
    btn.addEventListener("click", function () {
      if (btn.classList.contains("is-on")) {
        btn.classList.remove("is-on");
        btn.querySelector(".tfa-gc-ignition-label").textContent = "START";
        btn.setAttribute("aria-label", "Start the warning-light cluster");
        try { window.dispatchEvent(new CustomEvent("tfa-garage-shutdown")); } catch (err) {}
        return;
      }
      btn.classList.add("is-on");
      btn.querySelector(".tfa-gc-ignition-label").textContent = "STOP";
      btn.setAttribute("aria-label", "Cluster started, now at idle");
      try { window.dispatchEvent(new CustomEvent("tfa-garage-ignition")); } catch (err) {}
      track("garage_start_engine");
      unlock("start-engine", { toastDelay: reducedMotion() ? 560 : 2500 });
    });
    host.appendChild(btn);
  }
  function addSecretToolbox() {
    if (fileOf() !== "toolbox.html" || document.querySelector(".tfa-gc-mini-chest")) return;
    var stage = document.querySelector(".tb-stage-card");
    if (!stage) return;
    ensureCss();
    var launch = document.createElement("button");
    launch.type = "button";
    launch.className = "tfa-gc-mini-chest";
    launch.setAttribute("aria-label", "Small red toolbox");
    launch.innerHTML = chestArt();
    var panel = null;
    function drawerTools(n) {
      if (n === "1") {
        return '<svg class="tfa-gc-toolsvg" viewBox="0 0 72 36" aria-hidden="true"><rect x="6" y="6" width="8" height="24" rx="2" fill="#e0b43a"/><rect x="8" y="16" width="4" height="16" rx="1" fill="#d5dee2"/><path d="M28 10h18l6 8-6 8H28l-4-8z" fill="none" stroke="#d5dee2" stroke-width="3"/></svg>';
      }
      if (n === "3") {
        return '<svg class="tfa-gc-toolsvg" viewBox="0 0 88 36" aria-hidden="true"><circle cx="16" cy="18" r="9" fill="none" stroke="#d5dee2" stroke-width="4"/><circle cx="38" cy="18" r="7" fill="none" stroke="#d5dee2" stroke-width="3"/><rect x="52" y="14" width="28" height="8" rx="3" fill="#d5dee2"/></svg>';
      }
      return '<svg class="tfa-gc-toolsvg" viewBox="0 0 36 36" aria-hidden="true"><rect x="14" y="4" width="8" height="18" rx="2" fill="#e0b43a"/><rect x="16" y="18" width="4" height="14" rx="1" fill="#d5dee2"/></svg>';
    }
    launch.addEventListener("click", function () {
      if (!panel) {
        panel = document.createElement("div");
        panel.className = "tfa-gc-game";
        panel.innerHTML = '<div class="tfa-gc-game-card tfa-gc-chest-card" role="dialog" aria-modal="true" aria-labelledby="tfa-gc-chest-title">' +
          '<button type="button" class="tfa-gc-game-x" aria-label="Close toolbox">&times;</button>' +
          '<p class="tfa-gc-game-kicker">SECRET TOOLBOX</p>' +
          '<h2 id="tfa-gc-chest-title">Open a drawer</h2>' +
          '<div class="tfa-gc-rollchest">' +
            '<div class="tfa-gc-rollchest-lid" aria-hidden="true"><i></i></div>' +
            '<div class="tfa-gc-rollchest-body">' +
              '<div class="tfa-gc-bay" data-drawer="1"><div class="tfa-gc-cavity">' + drawerTools("1") + '<p class="tfa-gc-drawer-note">Spare 10mm. Last seen helping someone else.</p></div><button type="button" class="tfa-gc-drawer" data-drawer="1" aria-expanded="false">Top drawer</button></div>' +
              '<div class="tfa-gc-bay" data-drawer="2"><div class="tfa-gc-cavity">' + drawerTools("2") + '<button type="button" class="tfa-gc-gold" hidden><svg viewBox="0 0 64 24" aria-hidden="true"><path d="M4 7.5C4 4.5 6.2 3 9 3h4v4.2H11c-.8 0-1.4.6-1.4 1.4v6.8c0 .8.6 1.4 1.4 1.4h2V21H9c-2.8 0-5-1.6-5-4.6V7.5z" fill="#3a2a08"/><rect x="12" y="9" width="34" height="6" rx="2" fill="#3a2a08"/><circle cx="52" cy="12" r="8" fill="none" stroke="#3a2a08" stroke-width="4.2"/></svg><span>Golden wrench</span></button></div><button type="button" class="tfa-gc-drawer" data-drawer="2" aria-expanded="false">Middle drawer</button></div>' +
              '<div class="tfa-gc-bay" data-drawer="3"><div class="tfa-gc-cavity">' + drawerTools("3") + '<p class="tfa-gc-drawer-note">Zip ties and a clean rag. The shop emergency kit.</p></div><button type="button" class="tfa-gc-drawer" data-drawer="3" aria-expanded="false">Bottom drawer</button></div>' +
            "</div>" +
            '<div class="tfa-gc-rollchest-base" aria-hidden="true"><i></i><i></i></div>' +
          "</div></div>";
        document.body.appendChild(panel);
        function closeChest() {
          panel.hidden = true;
          document.documentElement.classList.remove("tfa-gc-game-open");
        }
        panel.querySelector(".tfa-gc-game-x").addEventListener("click", closeChest);
        panel.addEventListener("click", function (e) { if (e.target === panel) closeChest(); });
        Array.prototype.forEach.call(panel.querySelectorAll(".tfa-gc-drawer"), function (drawer) {
          drawer.addEventListener("click", function () {
            var bay = drawer.parentNode;
            var open = !bay.classList.contains("is-open");
            bay.classList.toggle("is-open", open);
            drawer.classList.toggle("is-open", open);
            drawer.setAttribute("aria-expanded", open ? "true" : "false");
            if (drawer.getAttribute("data-drawer") !== "2") return;
            var gold = bay.querySelector(".tfa-gc-gold");
            if (!gold) return;
            gold.hidden = !open;
            if (state.unlocked["secret-toolbox"]) gold.querySelector("span").textContent = "Found";
          });
        });
        panel.querySelector(".tfa-gc-gold").addEventListener("click", function (e) {
          e.stopPropagation();
          track("garage_secret_toolbox");
          unlock("secret-toolbox");
          this.querySelector("span").textContent = "Found";
        });
      }
      panel.hidden = false;
      document.documentElement.classList.add("tfa-gc-game-open");
      panel.querySelector(".tfa-gc-game-x").focus();
    });
    stage.appendChild(launch);
  }
  function addHonk() {
    var path = String(location.pathname || "");
    if (!(fileOf() === "index.html" || path === "/" || path === "")) return;
    if (document.querySelector(".tfa-gc-wheel")) return;
    var host = document.querySelector("#garage-club .tfa-gc-foot-acts") || document.getElementById("garage-club") || document.querySelector(".footer") || document.body;
    ensureCss();
    var launch = document.createElement("button");
    launch.type = "button";
    launch.className = "tfa-gc-wheel";
    launch.setAttribute("aria-label", "Small steering wheel");
    launch.innerHTML = wheelArt();
    var panel = null;
    launch.addEventListener("click", function () {
      if (!panel) {
        panel = document.createElement("div");
        panel.className = "tfa-gc-game";
        panel.innerHTML = '<div class="tfa-gc-game-card" role="dialog" aria-modal="true" aria-labelledby="tfa-gc-honk-title">' +
          '<button type="button" class="tfa-gc-game-x" aria-label="Close horn">&times;</button>' +
          '<p class="tfa-gc-game-kicker">HONK IF YOU KNOW</p>' +
          '<h2 id="tfa-gc-honk-title">Tap the horn</h2>' +
          '<div class="tfa-gc-honk-stage">' +
            '<span class="tfa-gc-honk-burst" aria-hidden="true">HONK!</span>' +
            '<button type="button" class="tfa-gc-hornbtn" aria-label="Honk the horn">' + wheelArt() + "</button>" +
          "</div>" +
          '<p class="tfa-gc-honk-copy" aria-live="polite"></p>' +
          '<button type="button" class="tfa-gc-sound" aria-pressed="false">Sound off</button>' +
          "</div>";
        document.body.appendChild(panel);
        var soundOn = false;
        function closeHonk() {
          panel.hidden = true;
          document.documentElement.classList.remove("tfa-gc-game-open");
        }
        panel.querySelector(".tfa-gc-game-x").addEventListener("click", closeHonk);
        panel.addEventListener("click", function (e) { if (e.target === panel) closeHonk(); });
        panel.querySelector(".tfa-gc-sound").addEventListener("click", function () {
          soundOn = !soundOn;
          this.setAttribute("aria-pressed", soundOn ? "true" : "false");
          this.textContent = soundOn ? "Sound on" : "Sound off";
        });
        panel.querySelector(".tfa-gc-hornbtn").addEventListener("click", function () {
          var stage = panel.querySelector(".tfa-gc-honk-stage");
          var horn = panel.querySelector(".tfa-gc-hornbtn");
          stage.classList.remove("is-honk");
          horn.classList.remove("is-honk");
          void stage.offsetWidth;
          stage.classList.add("is-honk");
          horn.classList.add("is-honk");
          panel.querySelector(".tfa-gc-honk-copy").textContent = "Honk honk. The bay heard that.";
          if (soundOn) beep("honk");
          track("garage_honk");
          unlock("honk");
        });
      }
      panel.hidden = false;
      document.documentElement.classList.add("tfa-gc-game-open");
      panel.querySelector(".tfa-gc-hornbtn").focus();
    });
    host.appendChild(launch);
  }

  function boot() {
    pruneRemoved();
    if (state.rankSeen < 0) {
      state.rankSeen = rankFor(count()).min;
      save();
    }
    ensureCss();
    var startClub = function () {
      addFooter();
      addPeeks();
    };
    var clubCss = document.getElementById(CSS_ID);
    if (document.body && document.body.id === "tfa-home" && (!clubCss || !clubCss.sheet)) {
      var startedClub = false;
      var runClub = function () {
        if (startedClub) return;
        startedClub = true;
        ensureCss();
        var link = document.getElementById(CSS_ID);
        if (link && !link.sheet) {
          link.addEventListener("load", startClub, { once: true });
          link.addEventListener("error", startClub, { once: true });
        } else {
          startClub();
        }
      };
      if (!window.__tfaHeroPainted) document.addEventListener("tfa-hero-painted", runClub, { once: true });
      else runClub();
    } else {
      startClub();
    }
    window.addEventListener("resize", function () {
      placeDiesel404();
      syncPanelPad();
    });
    window.addEventListener("load", placeDiesel404);
    watchSearch();
    watchDue();
    watchExisting();
    watchSport();
    watchPopups();
    addBay719();
    addStartEngine();
    addSecretToolbox();
    addHonk();
    if (/military-discount/.test(location.pathname)) {
      var mission = document.querySelector("header.hero h1");
      if (mission) {
        var taps = [];
        mission.addEventListener("pointerup", function () {
          var now = Date.now();
          taps = taps.filter(function (t) { return now - t < 2200; });
          taps.push(now);
          if (taps.length >= 3) {
            taps = [];
            unlock("military-tap");
          }
        });
      }
    }
    window.addEventListener("resize", placeToast);
    if (location.hash === "#garage-club") {
      var showEntry = function (tries) {
        var entry = document.getElementById("garage-club");
        if (!entry) return;
        var top = entry.getBoundingClientRect().top + window.scrollY - Math.max(12, (window.innerHeight - entry.offsetHeight) / 2);
        window.scrollTo(0, Math.max(0, Math.round(top)));
        if (tries === 0) {
          var explore = entry.querySelector("button");
          if (explore) explore.focus({ preventScroll: true });
        }
        if (tries < 10) setTimeout(function () { showEntry(tries + 1); }, 160);
      };
      showEntry(0);
    }
    window.TFAGarageClub = { unlock: unlock, open: openPanel, count: count, total: TOTAL };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
