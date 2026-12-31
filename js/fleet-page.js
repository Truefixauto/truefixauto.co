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

  function bindStepper() {
    var buttons = document.querySelectorAll(".fleet-step");
    var details = document.querySelectorAll("#fleet-step-details p");
    var bar = $("fleet-stepper-progress");
    function show(step) {
      for (var i = 0; i < buttons.length; i++) {
        var on = buttons[i].getAttribute("data-step") === String(step);
        buttons[i].classList.toggle("is-active", on);
        buttons[i].setAttribute("aria-pressed", on ? "true" : "false");
      }
      for (var j = 0; j < details.length; j++) {
        details[j].classList.toggle("is-active", details[j].getAttribute("data-step") === String(step));
      }
      if (bar) bar.style.width = ((Number(step) - 1) / 3) * 100 + "%";
    }
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", function () {
        show(this.getAttribute("data-step"));
      });
    }
    show(1);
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
    bindStepper();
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
