(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var phone = window.matchMedia && window.matchMedia("(max-width: 768px)");
  var observer = null;
  var track = null;
  var sections = [];

  function textOf(el) {
    return el ? String(el.textContent || "").replace(/\s+/g, " ").trim() : "";
  }

  function shortLabel(text, index) {
    var clean = String(text || "").replace(/\s+/g, " ").trim();
    var lower = clean.toLowerCase();
    if (/sign/.test(lower)) return "Signs";
    if (/includ/.test(lower)) return "Included";
    if (/why choose truefix|why truefix/.test(lower)) return "Why TrueFix";
    if (/warrant/.test(lower)) return "Warranty";
    if (/before you|faq|question/.test(lower)) return "FAQ";
    if (/other work|related/.test(lower)) return "Related";
    if (/happy|review/.test(lower)) return "Reviews";
    if (/\bcheck/.test(lower) && !/checker|checklist/.test(lower)) return "Checks";
    if (/overview|intro/.test(lower)) return "Overview";
    if (index === 0) return "Overview";
    var words = clean.split(" ").filter(Boolean);
    return words.slice(0, 2).join(" ");
  }

  function headingWords(text) {
    return String(text || "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  }

  function uniqueLabel(label, headingText, used) {
    if (!used[label]) return label;
    var words = headingWords(headingText);
    var n;
    for (n = 3; n <= words.length; n++) {
      var candidate = words.slice(0, n).join(" ");
      if (candidate && !used[candidate]) return candidate;
    }
    var clean = words.join(" ");
    if (clean && !used[clean]) return clean;
    return label;
  }

  function isWidgetSection(section) {
    if (!section) return false;
    if (section.classList && (
      section.classList.contains("tfa-tb-card")
      || section.classList.contains("tfa-oil-calc")
      || section.classList.contains("tfa-cfc")
      || section.classList.contains("tfa-cwg")
    )) return true;
    return section.hasAttribute("data-obd-card")
      || section.hasAttribute("data-fluid-card")
      || section.hasAttribute("data-volt-card")
      || section.hasAttribute("data-psi-card")
      || section.hasAttribute("data-vin-card")
      || section.hasAttribute("data-oil-calc")
      || section.hasAttribute("data-compact-fluid-checker")
      || section.hasAttribute("data-compact-wiper-guide");
  }

  function isNestedSection(section, main) {
    var node = section.parentElement;
    while (node && node !== main) {
      if (node.tagName === "SECTION") return true;
      node = node.parentElement;
    }
    return false;
  }

  function ownHeading(section) {
    var headings = section.querySelectorAll("h2");
    for (var i = 0; i < headings.length; i++) {
      var heading = headings[i];
      var owner = heading.closest ? heading.closest("section") : null;
      if (!owner || owner === section) return heading;
    }
    return null;
  }

  function isServicePage() {
    var crumbs = document.querySelector("main .crumbs, main .hero .crumbs");
    return Boolean(crumbs && /Services/i.test(crumbs.textContent || ""));
  }

  function sampleRoot() {
    return document.getElementById("tfa-sample");
  }

  function collectServiceSections() {
    var main = document.querySelector("main#content") || document.querySelector("main");
    if (!main) return [];
    var out = [];
    var hero = main.querySelector("header.hero, header");
    if (hero) {
      if (!hero.id) hero.id = "tfa-sec-top";
      out.push({ el: hero, label: "Top" });
    }
    var labelCounts = {};
    main.querySelectorAll("section").forEach(function (section, index) {
      if (isWidgetSection(section) || isNestedSection(section, main)) return;
      var heading = ownHeading(section);
      if (!heading) return;
      if (!section.id) section.id = "tfa-sec-" + (index + 1);
      var headingText = textOf(heading);
      var label = shortLabel(headingText, out.length - 1);
      if (section.id === "brake-faq-more") label = "More brake Qs";
      else if (labelCounts[label] && section.id.indexOf("faq") !== -1) label = "More Qs";
      label = uniqueLabel(label, headingText, labelCounts);
      labelCounts[label] = (labelCounts[label] || 0) + 1;
      out.push({ el: section, label: label });
    });
    return out.slice(0, 8);
  }

  function collectSampleSections(root) {
    var map = [
      { sel: ".si-hero", label: "Report" },
      { sel: ".si-ticket", label: "Vehicle" },
      { sel: "[aria-labelledby='si-recs-heading']", label: "Picks" },
      { sel: "#si-checklist", label: "Checklist" },
      { sel: ".si-after", label: "Visit" }
    ];
    var out = [];
    map.forEach(function (item, index) {
      var el = root.querySelector(item.sel);
      if (!el) return;
      if (!el.id) el.id = "tfa-sample-sec-" + (index + 1);
      out.push({ el: el, label: item.label });
    });
    return out;
  }

  function clearTrack() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    if (track && track.parentNode) track.parentNode.removeChild(track);
    track = null;
    sections = [];
  }

  function setActive(id) {
    if (!track) return;
    var buttons = track.querySelectorAll(".tfa-progress-btn");
    var activeIndex = 0;
    buttons.forEach(function (btn, index) {
      var on = btn.getAttribute("data-target") === id;
      btn.classList.toggle("is-active", on);
      if (on) activeIndex = index;
    });
    var fill = track.querySelector(".tfa-progress-fill > span");
    if (fill && buttons.length) {
      fill.style.width = (((activeIndex + 1) / buttons.length) * 100) + "%";
    }
  }

  function visibleChromeBottom() {
    var bottom = 0;
    function take(el) {
      if (!el) return;
      var style = window.getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") return;
      var rect = el.getBoundingClientRect();
      if (rect.height <= 0 || rect.bottom <= 0) return;
      if (rect.top > bottom + 2) return;
      bottom = Math.max(bottom, rect.bottom);
    }
    take(document.getElementById("tfa-holiday"));
    take(document.getElementById("tfa-holiday-hours"));
    take(document.querySelector(".nav"));
    if (document.body.classList.contains("tb-docked") && window.matchMedia("(max-width: 900px)").matches) {
      take(document.querySelector(".tb-dock-rail-wrap"));
    }
    if (bottom <= 0) {
      var nav = document.querySelector(".nav");
      bottom = nav ? nav.getBoundingClientRect().height : 73;
    }
    return Math.max(0, Math.round(bottom));
  }

  function syncProgressMetrics() {
    var top = visibleChromeBottom();
    document.documentElement.style.setProperty("--tfa-progress-top", top + "px");
    var height = track ? Math.round(track.getBoundingClientRect().height) : 46;
    if (height > 0) document.documentElement.style.setProperty("--tfa-progress-h", height + "px");
    return top;
  }

  function jumpTo(el) {
    if (!el) return;
    var chrome = syncProgressMetrics();
    var tabH = (track && track.offsetHeight) || 0;
    var isHero = el.classList && (el.classList.contains("si-hero") || el.classList.contains("hero"));
    var offset = chrome + (isHero ? 8 : tabH + 8);
    var top = el.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
  }

  function insertTrack(host, anchor) {
    if (anchor && anchor.parentNode) {
      if (anchor.nextSibling) anchor.parentNode.insertBefore(track, anchor.nextSibling);
      else anchor.parentNode.appendChild(track);
      return;
    }
    if (host.firstChild) host.insertBefore(track, host.firstChild);
    else host.appendChild(track);
  }

  function buildTrack(items, host, anchor) {
    clearTrack();
    if (!items.length || items.length < 2) return;
    sections = items;
    track = document.createElement("nav");
    track.className = "tfa-progress";
    track.setAttribute("aria-label", "Page sections");
    var steps = document.createElement("div");
    steps.className = "tfa-progress-steps";
    items.forEach(function (item) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tfa-progress-btn";
      btn.setAttribute("data-target", item.el.id);
      btn.textContent = item.label;
      btn.addEventListener("click", function () { jumpTo(item.el); });
      steps.appendChild(btn);
    });
    var fill = document.createElement("div");
    fill.className = "tfa-progress-fill";
    fill.setAttribute("aria-hidden", "true");
    fill.appendChild(document.createElement("span"));
    track.appendChild(steps);
    track.appendChild(fill);
    insertTrack(host, anchor);
    syncProgressMetrics();

    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(function (entries) {
        var visible = entries.filter(function (entry) { return entry.isIntersecting; })
          .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; })[0];
        if (visible && visible.target && visible.target.id) setActive(visible.target.id);
      }, { rootMargin: "-20% 0px -55% 0px", threshold: [0.15, 0.4, 0.7] });
      items.forEach(function (item) { observer.observe(item.el); });
    }
    setActive(items[0].el.id);
  }

  function wrapSwipe(grid) {
    if (!grid || grid.getAttribute("data-tfa-swipe") === "1") return;
    grid.setAttribute("data-tfa-swipe", "1");
    grid.classList.add("tfa-swipe");
    var wrap = document.createElement("div");
    wrap.className = "tfa-swipe-wrap";
    grid.parentNode.insertBefore(wrap, grid);
    wrap.appendChild(grid);
    var dots = document.createElement("div");
    dots.className = "tfa-swipe-dots";
    dots.setAttribute("role", "group");
    dots.setAttribute("aria-label", "Swipe pages");
    wrap.appendChild(dots);

    function cards() {
      return Array.prototype.filter.call(grid.children, function (child) {
        return child.nodeType === 1 && child.offsetParent !== null && !child.hidden;
      });
    }

    function paintDots() {
      var list = cards();
      dots.innerHTML = "";
      if (!phone.matches || list.length < 2) return;
      list.forEach(function (card, index) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "tfa-swipe-dot" + (index === 0 ? " is-active" : "");
        dot.setAttribute("aria-label", "Show item " + (index + 1) + " of " + list.length);
        if (index === 0) dot.setAttribute("aria-current", "true");
        dot.addEventListener("click", function () {
          card.scrollIntoView({ behavior: reduce ? "auto" : "smooth", inline: "start", block: "nearest" });
        });
        dots.appendChild(dot);
      });
    }

    function syncDots() {
      var list = cards();
      if (!list.length) return;
      var left = grid.scrollLeft;
      var best = 0;
      var bestDist = Infinity;
      list.forEach(function (card, index) {
        var dist = Math.abs(card.offsetLeft - left);
        if (dist < bestDist) {
          bestDist = dist;
          best = index;
        }
      });
      dots.querySelectorAll(".tfa-swipe-dot").forEach(function (dot, index) {
        var on = index === best;
        dot.classList.toggle("is-active", on);
        if (on) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
    }

    paintDots();
    grid.addEventListener("scroll", syncDots, { passive: true });
    window.addEventListener("resize", paintDots);
  }

  function setupSwipe() {
    if (!phone.matches) return;
    document.querySelectorAll("#tfa-home .rev-grid, #tfa-sample .si-recs, #tfa-sample .si-grid").forEach(wrapSwipe);
  }

  function setupProgress() {
    var sample = sampleRoot();
    if (sample) {
      var host = sample.querySelector("main") || sample;
      buildTrack(collectSampleSections(sample), host, sample.querySelector(".si-hero"));
      return;
    }
    if (isServicePage()) {
      var main = document.querySelector("main#content") || document.querySelector("main");
      if (main) buildTrack(collectServiceSections(), main, main.querySelector("header.hero, header"));
    } else {
      clearTrack();
    }
  }

  function refresh() {
    setupProgress();
    setupSwipe();
    syncProgressMetrics();
  }

  window.TFAExperience = { refresh: refresh };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", refresh);
  else refresh();
  window.addEventListener("resize", function () {
    setupSwipe();
    syncProgressMetrics();
  });
  window.addEventListener("scroll", syncProgressMetrics, { passive: true });
  if ("MutationObserver" in window && document.body) {
    var chromeObserver = new MutationObserver(function () { syncProgressMetrics(); });
    chromeObserver.observe(document.body, { childList: true });
  }
})();
