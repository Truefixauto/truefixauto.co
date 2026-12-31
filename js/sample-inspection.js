(function () {
  var root = document.getElementById("tfa-sample");
  if (!root) return;

  var items = Array.prototype.slice.call(root.querySelectorAll("[data-status]"));
  var statusFilters = Array.prototype.slice.call(root.querySelectorAll("[data-filter]"));
  var categoryFilters = Array.prototype.slice.call(root.querySelectorAll("[data-category-filter]"));
  var sections = Array.prototype.slice.call(root.querySelectorAll("[data-section]"));
  var empty = document.getElementById("si-empty");
  var totalEl = document.getElementById("si-total");
  var choicesEl = document.getElementById("si-choices-copy");
  var approvedCountEl = document.getElementById("si-approved-count");
  var declinedCountEl = document.getElementById("si-declined-count");
  var openCountEl = document.getElementById("si-open-count");
  var resetBtn = document.getElementById("si-reset");
  var recs = Array.prototype.slice.call(root.querySelectorAll("[data-rec]"));
  var barGood = root.querySelector("[data-bar='good']");
  var barMonitor = root.querySelector("[data-bar='monitor']");
  var barAttention = root.querySelector("[data-bar='attention']");
  var currentStatus = "all";
  var currentCategory = "all";
  var flashTimer = 0;

  (function paintInspectedDate() {
    var el = document.getElementById("si-inspected");
    if (!el) return;
    try {
      el.textContent = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Denver",
        month: "short",
        day: "numeric",
        year: "numeric"
      }).format(new Date());
    } catch (err) {}
  })();

  function counts() {
    var tally = { all: items.length, good: 0, monitor: 0, attention: 0 };
    items.forEach(function (item) {
      var status = item.getAttribute("data-status");
      if (tally[status] != null) tally[status] += 1;
    });
    return tally;
  }

  function paintCounts() {
    var tally = counts();
    if (totalEl) totalEl.textContent = tally.all + " Points Checked";
    statusFilters.forEach(function (btn) {
      var key = btn.getAttribute("data-filter");
      var countNode = btn.querySelector("[data-count]");
      if (countNode && tally[key] != null) countNode.textContent = String(tally[key]);
    });
    if (tally.all) {
      if (barGood) barGood.style.width = (tally.good / tally.all) * 100 + "%";
      if (barMonitor) barMonitor.style.width = (tally.monitor / tally.all) * 100 + "%";
      if (barAttention) barAttention.style.width = (tally.attention / tally.all) * 100 + "%";
    }
  }

  function applyFilters() {
    statusFilters.forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-filter") === currentStatus ? "true" : "false");
    });
    categoryFilters.forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-category-filter") === currentCategory ? "true" : "false");
    });
    var visible = 0;
    items.forEach(function (item) {
      var statusOk = currentStatus === "all" || item.getAttribute("data-status") === currentStatus;
      var categoryOk = currentCategory === "all" || item.getAttribute("data-category") === currentCategory;
      var show = statusOk && categoryOk;
      item.hidden = !show;
      if (show) visible += 1;
    });
    sections.forEach(function (section) {
      var any = Array.prototype.some.call(section.querySelectorAll("[data-status]"), function (item) {
        return !item.hidden;
      });
      section.hidden = !any;
    });
    if (empty) empty.hidden = visible !== 0;
  }

  function paintChoice(card) {
    var value = card.getAttribute("data-choice") || "";
    var approve = card.querySelector("[data-choice-btn='approve']");
    var decline = card.querySelector("[data-choice-btn='decline']");
    var state = card.querySelector("[data-choice-state]");
    if (approve) {
      approve.setAttribute("aria-pressed", value === "approve" ? "true" : "false");
      approve.textContent = value === "approve" ? "Approved" : "Approve";
    }
    if (decline) {
      decline.setAttribute("aria-pressed", value === "decline" ? "true" : "false");
      decline.textContent = value === "decline" ? "Declined" : "Decline";
    }
    if (state) {
      if (value === "approve") {
        state.hidden = false;
        state.textContent = "Approved";
      } else if (value === "decline") {
        state.hidden = false;
        state.textContent = "Declined";
      } else {
        state.hidden = true;
        state.textContent = "";
      }
    }
  }

  function choiceSummary() {
    var approved = [];
    var declined = [];
    recs.forEach(function (card) {
      var name = card.getAttribute("data-rec");
      var state = card.getAttribute("data-choice") || "";
      if (state === "approve") approved.push(name);
      if (state === "decline") declined.push(name);
    });
    var decided = approved.length + declined.length;
    if (approvedCountEl) approvedCountEl.textContent = String(approved.length);
    if (declinedCountEl) declinedCountEl.textContent = String(declined.length);
    if (openCountEl) openCountEl.textContent = String(recs.length - decided);
    if (resetBtn) resetBtn.hidden = decided === 0;
    if (!choicesEl) return;
    if (!decided) {
      choicesEl.textContent = "No picks yet. This practice report stays on your screen. At TrueFix, we only start approved work.";
      return;
    }
    var parts = [];
    if (approved.length) parts.push("Approved: " + approved.join(", "));
    if (declined.length) parts.push("Declined: " + declined.join(", "));
    choicesEl.textContent = parts.join(". ") + ". This practice report stays on your screen. At TrueFix, we only start approved work.";
  }

  function setChoice(card, next) {
    var current = card.getAttribute("data-choice") || "";
    var value = current === next ? "" : next;
    card.setAttribute("data-choice", value);
    paintChoice(card);
    choiceSummary();
  }

  function resetChoices() {
    recs.forEach(function (card) {
      card.setAttribute("data-choice", "");
      paintChoice(card);
    });
    choiceSummary();
  }

  function headerOffset() {
    var nav = document.querySelector(".nav");
    var holiday = document.getElementById("tfa-holiday") || document.querySelector(".holiday-bar, #holiday-bar");
    var hours = document.getElementById("tfa-holiday-hours");
    var track = document.querySelector(".tfa-progress");
    var offset = 12;
    if (nav) offset += Math.max(0, nav.getBoundingClientRect().bottom);
    else {
      if (holiday) offset += holiday.getBoundingClientRect().height;
      if (hours) offset += hours.getBoundingClientRect().height;
    }
    if (track) offset += track.getBoundingClientRect().height;
    return offset;
  }

  function flashItem(target) {
    items.forEach(function (item) { item.classList.remove("is-flash"); });
    target.classList.add("is-flash");
    if (flashTimer) window.clearTimeout(flashTimer);
    flashTimer = window.setTimeout(function () {
      target.classList.remove("is-flash");
    }, 2200);
  }

  function resolveItem(id) {
    if (!id) return null;
    var aliases = {
      "item-front-pads": "item-front-brake-pads",
      "item-cabin-filter": "item-cabin-air-filter",
      "item-battery": "item-battery-test"
    };
    return document.getElementById(id) || document.getElementById(aliases[id] || "");
  }

  function revealItem(target) {
    var section = target.closest("[data-section]");
    if (section) section.hidden = false;
    target.hidden = false;
    target.classList.add("is-open");
    var details = target.querySelector("details");
    if (details) details.open = true;
  }

  function scrollItemIntoPlace(target) {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var top = target.getBoundingClientRect().top + window.pageYOffset - headerOffset();
    window.scrollTo({
      top: Math.max(0, top),
      behavior: reduce ? "auto" : "smooth"
    });
  }

  function landOnItem(id, updateHash) {
    var target = resolveItem(id);
    if (!target) return false;
    currentStatus = "all";
    currentCategory = "all";
    applyFilters();
    revealItem(target);
    scrollItemIntoPlace(target);
    if (typeof target.focus === "function") target.focus({ preventScroll: true });
    flashItem(target);
    if (updateHash && history.replaceState) {
      history.replaceState(null, "", "#" + target.id);
    }
    window.setTimeout(function () { scrollItemIntoPlace(target); }, 180);
    window.setTimeout(function () { scrollItemIntoPlace(target); }, 600);
    return true;
  }

  function landFromHash() {
    var hash = (location.hash || "").replace(/^#/, "");
    if (!hash) return;
    var run = function () { landOnItem(hash, false); };
    if (document.readyState === "complete") run();
    else window.addEventListener("load", run, { once: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
    window.setTimeout(run, 40);
  }

  statusFilters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      currentStatus = btn.getAttribute("data-filter") || "all";
      applyFilters();
    });
  });

  categoryFilters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      currentCategory = btn.getAttribute("data-category-filter") || "all";
      applyFilters();
    });
  });

  recs.forEach(function (card) {
    var approve = card.querySelector("[data-choice-btn='approve']");
    var decline = card.querySelector("[data-choice-btn='decline']");
    if (approve) approve.addEventListener("click", function () { setChoice(card, "approve"); });
    if (decline) decline.addEventListener("click", function () { setChoice(card, "decline"); });
  });

  if (resetBtn) resetBtn.addEventListener("click", resetChoices);

  root.querySelectorAll("[data-jump]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      var id = link.getAttribute("data-jump");
      if (!resolveItem(id)) return;
      event.preventDefault();
      landOnItem(id, true);
    });
  });

  window.addEventListener("hashchange", landFromHash);

  recs.forEach(paintChoice);
  paintCounts();
  applyFilters();
  choiceSummary();
  landFromHash();

  (function countUpSummary() {
    var nodes = Array.prototype.slice.call(root.querySelectorAll(".si-stat [data-count]"));
    if (!nodes.length) return;
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var items = nodes.map(function (el) {
      return { el: el, end: parseInt(el.getAttribute("data-count-end") || el.textContent, 10) || 0 };
    });
    var section = root.querySelector(".si-stats") || root.querySelector(".si-stat") || root;
    var playing = false;
    var raf = 0;
    var duration = 3600;
    function paint(progress) {
      items.forEach(function (item) {
        item.el.textContent = String(Math.round(item.end * progress));
      });
    }
    function reset() {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      playing = false;
      paint(reduceMotion ? 1 : 0);
    }
    function run() {
      if (playing) return;
      playing = true;
      if (reduceMotion) {
        paint(1);
        return;
      }
      paint(0);
      var start = 0;
      function frame(now) {
        if (!start) start = now;
        var t = Math.min(1, (now - start) / duration);
        var eased = 1 - Math.pow(1 - t, 3);
        paint(eased);
        if (t < 1) raf = window.requestAnimationFrame(frame);
        else {
          raf = 0;
          paint(1);
        }
      }
      raf = window.requestAnimationFrame(frame);
    }
    if (reduceMotion) {
      paint(1);
      return;
    }
    paint(0);
    if (!("IntersectionObserver" in window)) {
      run();
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) run();
        else reset();
      });
    }, { threshold: 0 });
    observer.observe(section);
  })();
})();
