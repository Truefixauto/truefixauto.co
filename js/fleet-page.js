/* Fleet account request: FormSubmit when forms are up, info sheet when they are down. */
(function () {
  var EMAIL = "service@truefixauto.co";
  var PHONE_TEL = "+17198773191";
  var PHONE_DISPLAY = "(719) 877-3191";
  var NOTICE = "The online form is temporarily down. Please call " + PHONE_DISPLAY + " or book online.";

  function $(id) {
    return document.getElementById(id);
  }

  function formsDown() {
    return window.TFA_FORMS_DOWN === true;
  }

  function fieldValue(form, name) {
    var el = form && form.elements ? form.elements[name] : null;
    return el ? String(el.value || "").trim() : "";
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
      "Message: " + fieldValue(form, "message")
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
    if (notice) notice.textContent = NOTICE;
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
    var START = 0.22;
    var raf = 0;
    var elapsed = 0;
    var lastNow = 0;
    var inView = true;
    var pageHidden = document.visibilityState === "hidden";
    var nodeProgress = [0.12, 0.38, 0.64, 0.9];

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
      var gap = mobile.matches ? 86 : 148;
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
      var points = nodes.map(function (node) {
        var y = Math.max(16, Math.min(height - 16, node.bottom + 52));
        return { x: node.cx, y: y };
      });
      var d = "M" + fmt(Math.max(18, points[0].x - 36)) + " " + fmt(points[0].y);
      d += " L" + fmt(points[0].x) + " " + fmt(points[0].y);
      for (var i = 0; i < points.length - 1; i++) {
        var from = points[i];
        var to = points[i + 1];
        var midX = (from.x + to.x) / 2;
        d += " C" + fmt(midX) + " " + fmt(from.y) + ", " + fmt(midX) + " " + fmt(to.y) + ", " + fmt(to.x) + " " + fmt(to.y);
      }
      d += " L" + fmt(Math.min(width - 18, points[points.length - 1].x + 36)) + " " + fmt(points[points.length - 1].y);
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
      var labels = Array.prototype.slice.call(board.querySelectorAll(".path-step h3"));
      if (nodes.length < 2) return;
      var labelLeft = labels.reduce(function (min, label) {
        return Math.min(min, label.getBoundingClientRect().left - boardBox.left);
      }, width);
      var strokeClear = 14;
      var minX = Math.max(-pad + strokeClear, strokeClear - boardBox.left + 4);
      var maxX = Math.min(width - strokeClear, labelLeft - 18);
      function curve(c1x, c1y, c2x, c2y, x, y) {
        return " C" + fmt(c1x) + " " + fmt(c1y) + ", " + fmt(c2x) + " " + fmt(c2y) + ", " + fmt(x) + " " + fmt(y);
      }
      var outer = nodes.map(function (node, index) {
        var side = index % 2 === 0 ? 1 : -1;
        var outX = node.cx + side * (node.r + 54);
        if (side > 0) outX = Math.min(outX, maxX);
        else outX = Math.max(outX, minX);
        return { x: outX, y: node.cy };
      });
      var d = "M" + fmt(outer[0].x) + " " + fmt(Math.max(10, nodes[0].cy - 16));
      d += " L" + fmt(outer[0].x) + " " + fmt(outer[0].y);
      for (var i = 0; i < outer.length - 1; i++) {
        var from = outer[i];
        var to = outer[i + 1];
        var dy = Math.max(22, Math.abs(to.y - from.y) * 0.5);
        d += curve(from.x, from.y + dy, to.x, to.y - dy, to.x, to.y);
      }
      d += " L" + fmt(outer[outer.length - 1].x) + " " + fmt(Math.min(height - 10, nodes[nodes.length - 1].cy + 16));
      mobileTrack.setAttribute("d", d);
      mobileCenter.setAttribute("d", d);
    }

    function activeTrack() {
      return mobile.matches && mobileTrack && mobileTrack.getAttribute("d") ? mobileTrack : track;
    }

    function pointOnPath(path, progress) {
      var svg = path.ownerSVGElement;
      var len = path.getTotalLength();
      if (!len) return null;
      var clamped = Math.max(0, Math.min(1, progress));
      var dist = len * clamped;
      var point = path.getPointAtLength(dist);
      var look = 3;
      var ahead = Math.min(len, dist + look);
      var behind = Math.max(0, ahead - look);
      if (ahead - behind < 0.5) {
        ahead = len;
        behind = Math.max(0, len - look);
      }
      var next = path.getPointAtLength(ahead);
      var prev = path.getPointAtLength(behind);
      var svgBox = svg.getBoundingClientRect();
      var boardBox = board.getBoundingClientRect();
      var vb = svg.viewBox.baseVal;
      var scaleX = vb.width ? svgBox.width / vb.width : 1;
      var scaleY = vb.height ? svgBox.height / vb.height : 1;
      return {
        x: (point.x - vb.x) * scaleX + (svgBox.left - boardBox.left),
        y: (point.y - vb.y) * scaleY + (svgBox.top - boardBox.top),
        angle: Math.atan2((next.y - prev.y) * scaleY, (next.x - prev.x) * scaleX) * 180 / Math.PI
      };
    }

    function measureNodes() {
      var path = activeTrack();
      var len = path.getTotalLength();
      if (!len) return;
      var nodes = nodeCenters();
      var boardBox = board.getBoundingClientRect();
      nodeProgress = nodes.map(function (node) {
        var best = 0;
        var bestDist = Infinity;
        for (var i = 0; i <= 80; i++) {
          var t = i / 80;
          var pt = path.getPointAtLength(len * t);
          var svg = path.ownerSVGElement;
          var svgBox = svg.getBoundingClientRect();
          var vb = svg.viewBox.baseVal;
          var scaleX = vb.width ? svgBox.width / vb.width : 1;
          var scaleY = vb.height ? svgBox.height / vb.height : 1;
          var x = (pt.x - vb.x) * scaleX + (svgBox.left - boardBox.left);
          var y = (pt.y - vb.y) * scaleY + (svgBox.top - boardBox.top);
          var dx = x - node.cx;
          var dy = y - node.cy;
          var dist = dx * dx + dy * dy;
          if (dist < bestDist) {
            bestDist = dist;
            best = t;
          }
        }
        return best;
      });
    }

    function lightSteps(lead) {
      for (var i = 0; i < steps.length; i++) {
        var lit = lead + 0.012 >= nodeProgress[i];
        steps[i].classList.toggle("is-lit", lit);
      }
    }

    function placeVehicle(vehicle, lead) {
      var pose = pointOnPath(activeTrack(), Math.max(0, lead - vehicle.lag));
      if (!pose) return;
      vehicle.el.style.transform = "translate(" + pose.x + "px," + pose.y + "px) rotate(" + pose.angle + "deg)";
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
      paint(START + ((elapsed / DURATION) % (1 - START)));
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
      paint(1);
      for (var i = 0; i < steps.length; i++) steps[i].classList.add("is-lit");
    }

    function start() {
      pauseLoop();
      if (mobile.matches) buildMobileRoad();
      else buildDesktopRoad();
      setEvenSpacing();
      measureNodes();
      if (reduce.matches) {
        showFinal();
        return;
      }
      if (canRun()) resumeLoop();
      else paint(START + ((elapsed / DURATION) % (1 - START)));
    }

    start();
    window.addEventListener("load", start);
    window.addEventListener("resize", start);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(start);
    if (reduce.addEventListener) reduce.addEventListener("change", start);
    if (mobile.addEventListener) mobile.addEventListener("change", start);
    document.addEventListener("visibilitychange", function () {
      pageHidden = document.visibilityState === "hidden";
      if (pageHidden) pauseLoop();
      else resumeLoop();
    });
    if ("IntersectionObserver" in window) {
      var section = document.getElementById("fleet-how") || board;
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
