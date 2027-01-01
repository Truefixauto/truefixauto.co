/* Fleet account request: Web3Forms when this form is available, info sheet when this form is unavailable. */
(function () {
  var EMAIL = "fleet@truefixauto.co";
  var PHONE_TEL = "+17198773191";
  var PHONE_DISPLAY = "(719) 877-3191";
  var NOTICE = "The fleet form is temporarily unavailable. Please call " + PHONE_DISPLAY + " or book online.";

  function $(id) {
    return document.getElementById(id);
  }

  function formsDown() {
    return !!(window.TFAForms && window.TFAForms.isDown("fleet"));
  }

  function fieldValue(form, name) {
    var el = form && form.elements ? form.elements[name] : null;
    if (!el) return "";
    if (el.type === "checkbox") return el.checked ? String(el.value || "yes").trim() : "";
    return String(el.value || "").trim();
  }

  function pilotChecked(form) {
    var el = form && form.elements ? form.elements.fleet_pilot : null;
    return !!(el && el.checked);
  }

  var INDUSTRY_LABELS = {
    "pest-control": "Pest Control",
    "construction": "Construction",
    "hvac": "HVAC",
    "plumbing": "Plumbing",
    "delivery": "Delivery",
    "landscaping": "Landscaping",
    "other": "Other"
  };

  function sheetText(form) {
    var lines = [
      "TrueFix Auto fleet info sheet",
      "Company name: " + fieldValue(form, "company"),
      "Industry: " + fieldValue(form, "industry"),
      "Contact name: " + fieldValue(form, "contact"),
      "Phone: " + fieldValue(form, "phone"),
      "Email: " + fieldValue(form, "email"),
      "Number of vehicles: " + fieldValue(form, "vehicles"),
      "Vehicle types: " + fieldValue(form, "vehicle_types"),
      "Message: " + fieldValue(form, "message"),
      "30-day fleet pilot: " + (pilotChecked(form) ? "Yes" : "No")
    ];
    return lines.join("\n");
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.focus();
    area.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
    area.remove();
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        if (!fallbackCopy(text)) throw new Error("copy");
      });
    }
    return fallbackCopy(text) ? Promise.resolve() : Promise.reject(new Error("copy"));
  }

  function setStatus(text) {
    var status = $("fleet-sheet-status");
    if (!status) return;
    status.hidden = !text;
    status.textContent = text || "";
  }

  function mailtoHref(form) {
    var subject = "Fleet account request from truefixauto.co";
    var body = sheetText(form);
    return "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  function syncEmailLink() {
    var form = $("fleet-sheet");
    var link = $("fleet-sheet-email");
    if (form && link) link.setAttribute("href", mailtoHref(form));
  }

  function applyMode() {
    var down = formsDown();
    var live = $("fleet-form-live");
    var fallback = $("fleet-form-down");
    var form = $("fleet-inquiry-form");
    document.documentElement.classList.toggle("fleet-forms-down", down);
    document.documentElement.classList.toggle("fleet-forms-up", !down);
    if (live) live.classList.toggle("fleet-mode-hidden", down);
    if (fallback) fallback.classList.toggle("fleet-mode-hidden", !down);
    if (live) live.setAttribute("aria-hidden", down ? "true" : "false");
    if (fallback) fallback.setAttribute("aria-hidden", down ? "false" : "true");
    if (form) form.setAttribute("aria-hidden", down ? "true" : "false");
    var notice = $("fleet-down-notice-text");
    if (notice) {
      notice.textContent = "The fleet form is temporarily unavailable. Please ";
      var call = document.createElement("a");
      call.href = "tel:" + PHONE_TEL;
      call.textContent = PHONE_DISPLAY;
      var book = document.createElement("a");
      book.href = "https://booking.tekmetric.com/?shop=3cb3215a-6490-4fc7-a79a-b58e09e67d48";
      book.textContent = "book online";
      notice.appendChild(call);
      notice.appendChild(document.createTextNode(" or "));
      notice.appendChild(book);
      notice.appendChild(document.createTextNode("."));
    }
    syncEmailLink();
  }

  function bindSheet() {
    var form = $("fleet-sheet");
    if (!form || form.getAttribute("data-bound") === "1") return;
    form.setAttribute("data-bound", "1");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
    });
    form.addEventListener("input", syncEmailLink);
    form.addEventListener("change", syncEmailLink);

    var copyBtn = $("fleet-sheet-copy");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        copyText(sheetText(form)).then(function () {
          setStatus("Copied. Paste it into an email or keep it on your phone.");
        }).catch(function () {
          setStatus("Copy did not work. Select the sheet and copy it yourself, or use Email.");
        });
      });
    }

    var emailLink = $("fleet-sheet-email");
    if (emailLink) {
      emailLink.addEventListener("click", function () {
        syncEmailLink();
      });
    }

    var printBtn = $("fleet-sheet-print");
    if (printBtn) {
      printBtn.addEventListener("click", function () {
        document.body.classList.add("fleet-print-sheet");
        window.print();
      });
    }

    window.addEventListener("afterprint", function () {
      document.body.classList.remove("fleet-print-sheet");
    });
  }

  function reduceMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function bindIndustries() {
    var grid = document.querySelector(".fleet-industries");
    var items = document.querySelectorAll(".fleet-industry-item");
    var tiles = document.querySelectorAll(".fleet-industry");
    var panel = document.getElementById("fleet-industry-panel");
    if (!grid || !panel) return;

    function closeAll() {
      for (var i = 0; i < tiles.length; i++) {
        tiles[i].classList.remove("is-open");
        tiles[i].setAttribute("aria-expanded", "false");
      }
      panel.hidden = true;
      panel.innerHTML = "";
    }

    function placePanel(tile) {
      var item = tile.closest(".fleet-industry-item") || tile;
      var top = item.offsetTop;
      var last = item;
      for (var i = 0; i < items.length; i++) {
        if (Math.abs(items[i].offsetTop - top) < 4) last = items[i];
      }
      if (last.nextSibling !== panel) grid.insertBefore(panel, last.nextSibling);
    }

    function openTile(tile) {
      var item = tile.closest(".fleet-industry-item");
      var body = item ? item.querySelector(".fleet-industry-body") : null;
      var label = tile.querySelector(".fleet-industry-label");
      closeAll();
      tile.classList.add("is-open");
      tile.setAttribute("aria-expanded", "true");
      panel.innerHTML = "<h3>" + (label ? label.textContent : "") + "</h3>" + (body ? body.innerHTML : "");
      panel.hidden = false;
      placePanel(tile);
      var bar = document.querySelector(".callbar");
      if (bar && getComputedStyle(bar).display !== "none") {
        var panelBox = panel.getBoundingClientRect();
        var barBox = bar.getBoundingClientRect();
        if (panelBox.bottom > barBox.top - 8) {
          var root = document.documentElement;
          var prev = root.style.scrollBehavior;
          root.style.scrollBehavior = "auto";
          window.scrollBy(0, panelBox.bottom - barBox.top + 16);
          root.style.scrollBehavior = prev;
        }
      }
    }

    for (var i = 0; i < tiles.length; i++) {
      (function (tile) {
        tile.setAttribute("aria-expanded", "false");
        tile.setAttribute("aria-controls", "fleet-industry-panel");
        tile.addEventListener("click", function () {
          if (tile.classList.contains("is-open")) closeAll();
          else openTile(tile);
        });
      })(tiles[i]);
    }

    window.addEventListener("resize", function () {
      var open = document.querySelector(".fleet-industry.is-open");
      if (open && !panel.hidden) placePanel(open);
    });
  }

  function normalizeIndustry(raw) {
    var key = String(raw || "").trim().toLowerCase().replace(/[_ ]+/g, "-");
    if (INDUSTRY_LABELS[key]) return key;
    var labels = Object.keys(INDUSTRY_LABELS);
    for (var i = 0; i < labels.length; i++) {
      if (INDUSTRY_LABELS[labels[i]].toLowerCase() === String(raw || "").trim().toLowerCase()) return labels[i];
    }
    return "";
  }

  function industryFromLocation() {
    var search = "";
    try { search = new URLSearchParams(location.search).get("industry") || ""; } catch (err) { search = ""; }
    if (search) return normalizeIndustry(search);
    var hash = String(location.hash || "");
    var match = hash.match(/[?&]industry=([^&]+)/i);
    if (match) return normalizeIndustry(decodeURIComponent(match[1]));
    return "";
  }

  function setIndustry(slug) {
    var label = INDUSTRY_LABELS[slug];
    if (!label) return;
    var selects = document.querySelectorAll('select[name="industry"]');
    for (var i = 0; i < selects.length; i++) selects[i].value = label;
    syncEmailLink();
  }

  function requestSection() {
    return $("request-fleet-account") || $("fleet-request");
  }

  function focusFirstEmptyField() {
    var form = formsDown() ? $("fleet-sheet") : $("fleet-inquiry-form");
    if (!form) return;
    var fields = form.querySelectorAll("input, select, textarea");
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!el || el.type === "hidden" || el.name === "_honey" || el.disabled) continue;
      if (!String(el.value || "").trim()) {
        el.focus({ preventScroll: true });
        return;
      }
    }
    var company = form.elements.company;
    if (company && company.focus) company.focus({ preventScroll: true });
  }

  function writeIndustryUrl(slug) {
    var hash = "#request-fleet-account" + (slug ? "?industry=" + encodeURIComponent(slug) : "");
    var next = location.pathname + location.search + hash;
    if (history.replaceState) history.replaceState(null, "", next);
    else location.hash = hash;
  }

  function scrollInstant(el) {
    if (!el) return;
    var root = document.documentElement;
    var prev = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    if (el.scrollIntoView) el.scrollIntoView({ block: "start", inline: "nearest" });
    root.style.scrollBehavior = prev;
  }

  function goToFleetRequest(slug) {
    var key = normalizeIndustry(slug);
    if (key) setIndustry(key);
    writeIndustryUrl(key);
    scrollInstant(requestSection());
    window.setTimeout(focusFirstEmptyField, 40);
  }

  function bindIndustryPrefill() {
    var slug = industryFromLocation();
    if (slug) setIndustry(slug);
    var hash = String(location.hash || "");
    if (slug && /request-fleet-account|fleet-request/.test(hash)) {
      var section = requestSection();
      scrollInstant(section);
    }
    document.addEventListener("click", function (event) {
      var link = event.target && event.target.closest ? event.target.closest("a[data-industry]") : null;
      if (!link) return;
      event.preventDefault();
      goToFleetRequest(link.getAttribute("data-industry"));
    });
    window.addEventListener("hashchange", function () {
      var next = industryFromLocation();
      var nextHash = String(location.hash || "");
      if (next) setIndustry(next);
      if (next && /request-fleet-account|fleet-request/.test(nextHash)) {
        scrollInstant(requestSection());
        window.setTimeout(focusFirstEmptyField, 40);
      }
    });
  }

  function pilotFromLocation() {
    var hash = String(location.hash || "");
    if (/^#pilot(?:[/?&]|$)/i.test(hash)) return true;
    if (/[?&]pilot=1(?:&|$)/i.test(hash)) return true;
    try {
      if ((new URLSearchParams(location.search).get("pilot") || "") === "1") return true;
    } catch (err) {}
    return false;
  }

  function setPilotChecked(on) {
    var boxes = document.querySelectorAll('input[type="checkbox"][name="fleet_pilot"]');
    for (var i = 0; i < boxes.length; i++) boxes[i].checked = !!on;
    syncEmailLink();
  }

  function visibleFormAnchor() {
    return $("fleet-request") || requestSection();
  }

  function headerClearance() {
    var nav = document.querySelector(".nav");
    var navBottom = nav ? nav.getBoundingClientRect().bottom : 0;
    return Math.max(navBottom, 0) + 12;
  }

  function placeFormHeading() {
    var heading = visibleFormAnchor();
    var nav = document.querySelector(".nav");
    if (!heading || !nav) return;
    var root = document.documentElement;
    var prev = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    var docTop = heading.getBoundingClientRect().top + window.pageYOffset;
    var target = docTop - nav.getBoundingClientRect().height - 12;
    window.scrollTo(0, Math.max(0, Math.round(target)));
    var gap = heading.getBoundingClientRect().top - nav.getBoundingClientRect().bottom;
    if (gap < 0 || gap > 150) window.scrollBy(0, gap - 12);
    root.style.scrollBehavior = prev;
  }

  var pilotScrollToken = 0;

  function scrollToFleetRequest() {
    var token = ++pilotScrollToken;
    function ready(next) {
      var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
      fonts.then(function () {
        if (token !== pilotScrollToken) return;
        next();
      }).catch(function () {
        if (token !== pilotScrollToken) return;
        next();
      });
    }
    function settle() {
      if (token !== pilotScrollToken) return;
      placeFormHeading();
      var corrected = false;
      var observer = null;
      function recorrect() {
        if (corrected || token !== pilotScrollToken) return;
        corrected = true;
        if (observer) observer.disconnect();
        placeFormHeading();
      }
      if (window.ResizeObserver) {
        var seen = 0;
        observer = new ResizeObserver(function () {
          seen += 1;
          if (seen < 2) return;
          window.requestAnimationFrame(recorrect);
        });
        observer.observe(document.documentElement);
        var main = document.querySelector("main");
        if (main) observer.observe(main);
      }
      window.setTimeout(recorrect, 450);
    }
    if (document.readyState === "complete") ready(settle);
    else window.addEventListener("load", function () { ready(settle); }, { once: true });
  }

  function applyPilotIntent(shouldScroll) {
    if (!pilotFromLocation()) return;
    setPilotChecked(true);
    if (shouldScroll) scrollToFleetRequest();
  }

  function bindPilotInterest() {
    applyPilotIntent(true);
    document.addEventListener("click", function (event) {
      var link = event.target && event.target.closest ? event.target.closest("a[data-fleet-pilot]") : null;
      if (!link) return;
      event.preventDefault();
      setPilotChecked(true);
      var next = location.pathname + location.search + "#fleet-request?pilot=1";
      if (history.replaceState) history.replaceState(null, "", next);
      else location.hash = "#fleet-request?pilot=1";
      scrollToFleetRequest();
    });
    window.addEventListener("hashchange", function () {
      applyPilotIntent(true);
    });
  }

  function bindCallClearance() {
    document.addEventListener("focusin", function (event) {
      var el = event.target;
      if (!el || !el.closest || !el.closest("#fleet-request, #request-fleet-account, #fleet-calc")) return;
      window.setTimeout(function () {
        var bar = document.querySelector(".callbar");
        var box = el.getBoundingClientRect();
        var covered = box.bottom < 8 || box.top > window.innerHeight - 8;
        if (bar && getComputedStyle(bar).display !== "none") {
          var barBox = bar.getBoundingClientRect();
          if (box.bottom > barBox.top - 8) covered = true;
        }
        if (covered && el.scrollIntoView) el.scrollIntoView({ block: "center", inline: "nearest" });
      }, 50);
    });
  }

  function bindFleetRoad() {
    var board = document.querySelector("#fleet-how .path-board");
    var track = document.getElementById("fleet-road-track");
    var center = document.getElementById("fleet-road-center");
    var mobileSvg = document.querySelector("#fleet-how .path-road-mobile");
    var mobileTrack = document.querySelector("#fleet-how .path-road-mobile-track");
    var mobileCenter = document.querySelector("#fleet-how .path-road-mobile-center");
    var pickup = document.querySelector("#fleet-how .fleet-convoy-pickup");
    var van = document.querySelector("#fleet-how .fleet-convoy-van");
    var steps = Array.prototype.slice.call(document.querySelectorAll("#fleet-how .path-step"));
    if (!board || !track || !pickup || !van || steps.length < 4) return;

    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    var mobile = window.matchMedia("(max-width: 640px)");
    var vehicles = [
      { el: pickup, lag: 0 },
      { el: van, lag: 0.16 }
    ];
    var DURATION = 12000;
    var FADE = 0.045;
    var raf = 0;
    var elapsed = 0;
    var lastNow = 0;
    var inView = !("IntersectionObserver" in window);
    var pageHidden = document.visibilityState === "hidden";
    var nodeProgress = [0.12, 0.38, 0.64, 0.9];
    var lookup = [];
    var litState = [-1, -1, -1, -1];

    function fmt(n) {
      return (Math.round(n * 10) / 10).toFixed(1);
    }

    function nodeCenters() {
      var boardBox = board.getBoundingClientRect();
      return Array.prototype.slice.call(board.querySelectorAll(".path-node")).map(function (node) {
        var box = node.getBoundingClientRect();
        return {
          cx: box.left + box.width / 2 - boardBox.left,
          cy: box.top + box.height / 2 - boardBox.top,
          r: box.width / 2,
          top: box.top - boardBox.top,
          bottom: box.bottom - boardBox.top
        };
      });
    }

    function setEvenSpacing() {
      var path = activeTrack();
      var len = path.getTotalLength();
      if (!len) return;
      var gap = mobile.matches ? 52 : 78;
      vehicles[0].lag = 0;
      vehicles[1].lag = Math.min(0.28, gap / len);
    }

    function sizeSvg(svg, width, height, pad) {
      svg.setAttribute("viewBox", (-pad) + " " + (-pad) + " " + (width + pad * 2) + " " + (height + pad * 2));
      svg.setAttribute("preserveAspectRatio", "none");
      svg.style.left = (-pad) + "px";
      svg.style.top = (-pad) + "px";
      svg.style.width = (width + pad * 2) + "px";
      svg.style.height = (height + pad * 2) + "px";
    }

    function buildDesktopRoad() {
      var boardBox = board.getBoundingClientRect();
      var width = Math.max(1, Math.round(boardBox.width));
      var height = Math.max(1, Math.round(boardBox.height));
      var pad = 12;
      var roadSvg = track.ownerSVGElement;
      sizeSvg(roadSvg, width, height, pad);
      var nodes = nodeCenters();
      if (nodes.length < 2) return;
      var steps = Array.prototype.slice.call(board.querySelectorAll(".path-step"));
      var textBoxes = steps.map(function (step) {
        var h3 = step.querySelector("h3").getBoundingClientRect();
        var p = step.querySelector("p").getBoundingClientRect();
        return {
          left: Math.min(h3.left, p.left) - boardBox.left,
          right: Math.max(h3.right, p.right) - boardBox.left
        };
      });
      var halfLen = Math.max(van.offsetWidth, pickup.offsetWidth) / 2;
      var halfThick = Math.max(van.offsetHeight, pickup.offsetHeight) / 2;
      var clear = Math.hypot(halfLen, halfThick) + 8;
      var d = "M" + fmt(nodes[0].cx) + " " + fmt(nodes[0].cy);
      for (var i = 0; i < nodes.length - 1; i++) {
        var from = nodes[i];
        var to = nodes[i + 1];
        var descending = to.cy > from.cy;
        var leaveX = descending ? textBoxes[i].right + clear : from.cx;
        var arriveX = descending ? to.cx : textBoxes[i + 1].left - clear;
        if (descending) leaveX = Math.min(Math.max(leaveX, from.cx + 8), to.cx - 24);
        else arriveX = Math.max(Math.min(arriveX, to.cx - 8), from.cx + 24);
        var midX = (leaveX + arriveX) / 2;
        d += " L" + fmt(leaveX) + " " + fmt(from.cy);
        d += " C" + fmt(midX) + " " + fmt(from.cy) + ", " + fmt(midX) + " " + fmt(to.cy) + ", " + fmt(arriveX) + " " + fmt(to.cy);
        d += " L" + fmt(to.cx) + " " + fmt(to.cy);
      }
      track.setAttribute("d", d);
      if (center) center.setAttribute("d", d);
    }

    function buildMobileRoad() {
      if (!mobileSvg || !mobileTrack || !mobileCenter) return;
      var boardBox = board.getBoundingClientRect();
      var width = Math.max(1, Math.round(boardBox.width));
      var height = Math.max(1, Math.round(boardBox.height));
      var pad = 16;
      sizeSvg(mobileSvg, width, height, pad);
      var nodes = nodeCenters();
      var labels = Array.prototype.slice.call(board.querySelectorAll(".path-step h3, .path-step p"));
      if (nodes.length < 2) return;
      var labelLeft = labels.reduce(function (min, label) {
        return Math.min(min, label.getBoundingClientRect().left - boardBox.left);
      }, width);
      var strokeClear = 12;
      var minX = Math.max(-pad + strokeClear, strokeClear - boardBox.left + 4);
      var maxX = Math.min(width - strokeClear, labelLeft - 20);
      function curve(c1x, c1y, c2x, c2y, x, y) {
        return " C" + fmt(c1x) + " " + fmt(c1y) + ", " + fmt(c2x) + " " + fmt(c2y) + ", " + fmt(x) + " " + fmt(y);
      }
      var outer = nodes.map(function (node, index) {
        var side = index % 2 === 0 ? 1 : -1;
        var outX = node.cx + side * (node.r + 12);
        if (side > 0) outX = Math.min(outX, maxX);
        else outX = Math.max(outX, minX);
        return { x: outX, y: node.cy };
      });
      var first = nodes[0];
      var last = nodes[nodes.length - 1];
      var lead = 14;
      var d = "M" + fmt(first.cx) + " " + fmt(first.cy);
      d += curve(first.cx + lead, first.cy, outer[0].x, outer[0].y - lead, outer[0].x, outer[0].y);
      for (var i = 0; i < outer.length - 1; i++) {
        var from = outer[i];
        var to = outer[i + 1];
        var dy = Math.max(36, Math.abs(to.y - from.y) * 0.72);
        d += curve(from.x, from.y + dy, to.x, to.y - dy, to.x, to.y);
      }
      d += curve(outer[outer.length - 1].x, last.cy + 8, last.cx - 8, last.cy, last.cx, last.cy);
      mobileTrack.setAttribute("d", d);
      mobileCenter.setAttribute("d", d);
    }

    function activeTrack() {
      return mobile.matches && mobileTrack && mobileTrack.getAttribute("d") ? mobileTrack : track;
    }

    function wrapProgress(progress) {
      if (progress >= 1) return 1;
      var wrapped = progress % 1;
      return wrapped < 0 ? wrapped + 1 : wrapped;
    }

    function buildLookup() {
      var path = activeTrack();
      var svg = path.ownerSVGElement;
      var len = path.getTotalLength();
      lookup = [];
      if (!len) return;
      var svgBox = svg.getBoundingClientRect();
      var boardBox = board.getBoundingClientRect();
      var vb = svg.viewBox.baseVal;
      var scaleX = vb.width ? svgBox.width / vb.width : 1;
      var scaleY = vb.height ? svgBox.height / vb.height : 1;
      var count = mobile.matches ? 420 : 280;
      for (var i = 0; i <= count; i++) {
        var dist = len * (i / count);
        var point = path.getPointAtLength(dist);
        var look = Math.max(mobile.matches ? 8 : 2, len * (mobile.matches ? 0.012 : 0.004));
        var ahead = Math.min(len, dist + look);
        var behind = Math.max(0, ahead - look);
        if (ahead - behind < 0.5) {
          ahead = len;
          behind = Math.max(0, len - look);
        }
        var next = path.getPointAtLength(ahead);
        var prev = path.getPointAtLength(behind);
        lookup.push({
          x: (point.x - vb.x) * scaleX + (svgBox.left - boardBox.left),
          y: (point.y - vb.y) * scaleY + (svgBox.top - boardBox.top),
          angle: Math.atan2((next.y - prev.y) * scaleY, (next.x - prev.x) * scaleX) * 180 / Math.PI
        });
      }
      for (var pass = 0; pass < 2; pass++) {
        var angles = lookup.map(function (sample) { return sample.angle; });
        for (var s = 1; s < lookup.length - 1; s++) {
          var prevAngle = angles[s - 1];
          var nextAngle = angles[s + 1];
          if (prevAngle - angles[s] > 180) prevAngle -= 360;
          if (prevAngle - angles[s] < -180) prevAngle += 360;
          if (nextAngle - angles[s] > 180) nextAngle -= 360;
          if (nextAngle - angles[s] < -180) nextAngle += 360;
          lookup[s].angle = (prevAngle + angles[s] + nextAngle) / 3;
        }
      }
    }

    function pointOnPath(progress) {
      if (!lookup.length) return null;
      var wrapped = wrapProgress(progress);
      var scaled = wrapped * (lookup.length - 1);
      var index = Math.min(lookup.length - 2, Math.floor(scaled));
      var frac = scaled - index;
      var from = lookup[index];
      var to = lookup[index + 1];
      var delta = to.angle - from.angle;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      return {
        x: from.x + (to.x - from.x) * frac,
        y: from.y + (to.y - from.y) * frac,
        angle: from.angle + delta * frac
      };
    }

    function fadeOpacity(progress) {
      var wrapped = wrapProgress(progress);
      if (wrapped < FADE) return wrapped / FADE;
      if (wrapped > 1 - FADE) return (1 - wrapped) / FADE;
      return 1;
    }

    function measureNodes() {
      if (!lookup.length) return;
      var nodes = nodeCenters();
      nodeProgress = nodes.map(function (node) {
        var best = 0;
        var bestDist = Infinity;
        for (var i = 0; i < lookup.length; i++) {
          var dx = lookup[i].x - node.cx;
          var dy = lookup[i].y - node.cy;
          var dist = dx * dx + dy * dy;
          if (dist < bestDist) {
            bestDist = dist;
            best = i / (lookup.length - 1);
          }
        }
        return best;
      });
    }

    function lightSteps(lead) {
      var wrapped = wrapProgress(lead);
      for (var i = 0; i < steps.length; i++) {
        var lit = wrapped + 0.012 >= nodeProgress[i] ? 1 : 0;
        if (litState[i] === lit) continue;
        litState[i] = lit;
        steps[i].classList.toggle("is-lit", lit === 1);
      }
    }

    function placeVehicle(vehicle, lead) {
      var progress = lead - vehicle.lag;
      var pose = pointOnPath(progress);
      if (!pose) return;
      vehicle.el.style.transform = "translate(" + pose.x + "px," + pose.y + "px) rotate(" + pose.angle + "deg)";
      vehicle.el.style.opacity = String(fadeOpacity(progress));
    }

    function paint(lead) {
      for (var i = 0; i < vehicles.length; i++) placeVehicle(vehicles[i], lead);
      lightSteps(lead);
    }

    function canRun() {
      return inView && !pageHidden && !reduce.matches;
    }

    function tick(now) {
      if (!canRun()) {
        raf = 0;
        lastNow = 0;
        return;
      }
      if (!lastNow) lastNow = now;
      elapsed += now - lastNow;
      lastNow = now;
      paint((elapsed / DURATION) % 1);
      raf = window.requestAnimationFrame(tick);
    }

    function pauseLoop() {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      lastNow = 0;
    }

    function resumeLoop() {
      if (raf || !canRun()) return;
      lastNow = 0;
      raf = window.requestAnimationFrame(tick);
    }

    function showFinal() {
      for (var i = 0; i < vehicles.length; i++) {
        var pose = pointOnPath(1 - vehicles[i].lag);
        if (!pose) continue;
        vehicles[i].el.style.transform = "translate(" + pose.x + "px," + pose.y + "px) rotate(" + pose.angle + "deg)";
        vehicles[i].el.style.opacity = "1";
      }
      for (var s = 0; s < steps.length; s++) {
        litState[s] = 1;
        steps[s].classList.add("is-lit");
      }
    }

    var built = false;
    var rebuildQueued = false;
    var section = document.getElementById("fleet-how") || board;

    function sectionNear() {
      var box = section.getBoundingClientRect();
      return box.bottom > -240 && box.top < window.innerHeight + 240;
    }

    function start() {
      pauseLoop();
      if (mobile.matches) buildMobileRoad();
      else buildDesktopRoad();
      setEvenSpacing();
      buildLookup();
      measureNodes();
      built = true;
      litState = [-1, -1, -1, -1];
      if (reduce.matches) {
        showFinal();
        return;
      }
      if (canRun()) resumeLoop();
      else paint((elapsed / DURATION) % 1);
    }

    function scheduleRebuild() {
      if (rebuildQueued) return;
      rebuildQueued = true;
      window.requestAnimationFrame(function () {
        rebuildQueued = false;
        if (!built && !sectionNear()) return;
        start();
      });
    }

    if ("IntersectionObserver" in window) {
      var buildObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) scheduleRebuild();
        });
      }, { rootMargin: "240px", threshold: 0 });
      buildObserver.observe(section);
    } else {
      scheduleRebuild();
    }
    window.addEventListener("resize", scheduleRebuild);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(scheduleRebuild);
    if (reduce.addEventListener) reduce.addEventListener("change", scheduleRebuild);
    if (mobile.addEventListener) mobile.addEventListener("change", scheduleRebuild);
    document.addEventListener("visibilitychange", function () {
      pageHidden = document.visibilityState === "hidden";
      if (pageHidden) pauseLoop();
      else resumeLoop();
    });
    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          inView = entry.isIntersecting;
          if (inView) resumeLoop();
          else pauseLoop();
        });
      }, { rootMargin: "100px", threshold: 0 });
      observer.observe(section);
    }
  }

  function bindReveal() {
    var cards = document.querySelectorAll(".fleet-reveal");
    if (!cards.length) return;
    document.documentElement.classList.add("fleet-js");
    if (reduceMotion() || !window.IntersectionObserver) {
      for (var i = 0; i < cards.length; i++) cards[i].classList.add("is-in");
      return;
    }
    var obs = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          entries[i].target.classList.add("is-in");
          obs.unobserve(entries[i].target);
        }
      }
    }, { threshold: 0.2 });
    for (var j = 0; j < cards.length; j++) obs.observe(cards[j]);
    window.setTimeout(function () {
      for (var k = 0; k < cards.length; k++) {
        var rect = cards[k].getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) cards[k].classList.add("is-in");
      }
    }, 50);
  }

  function money(n) {
    try {
      return n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
    } catch (err) {
      return "$" + Math.round(n);
    }
  }

  function bindCalc() {
    var trucks = $("fleet-calc-trucks");
    var hours = $("fleet-calc-hours");
    var rate = $("fleet-calc-rate");
    var out = $("fleet-calc-result");
    if (!trucks || !hours || !rate || !out) return;
    function num(el) {
      var v = String(el.value || "").trim();
      if (!v) return null;
      var n = Number(v);
      return isFinite(n) && n >= 0 ? n : null;
    }
    function update() {
      var a = num(trucks);
      var b = num(hours);
      var c = num(rate);
      if (a === null || b === null || c === null) {
        out.textContent = "Enter your numbers to see estimated monthly lost revenue.";
        return;
      }
      out.textContent = "Estimated monthly lost revenue: " + money(a * b * c) + ".";
    }
    trucks.addEventListener("input", update);
    hours.addEventListener("input", update);
    rate.addEventListener("input", update);
    update();
  }

  function dropProgress() {
    var bar = document.querySelector(".tfa-progress");
    if (bar) bar.remove();
  }

  function boot() {
    applyMode();
    bindSheet();
    bindIndustries();
    bindIndustryPrefill();
    bindPilotInterest();
    bindFleetRoad();
    bindReveal();
    bindCalc();
    bindCallClearance();
    dropProgress();
    if (window.MutationObserver) {
      var watch = new MutationObserver(dropProgress);
      watch.observe(document.documentElement, { childList: true, subtree: true });
      window.setTimeout(function () { watch.disconnect(); dropProgress(); }, 2500);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  window.addEventListener("load", applyMode);
})();
