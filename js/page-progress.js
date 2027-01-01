(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var phone = window.matchMedia && window.matchMedia("(max-width: 768px)");
  var observer = null;
  var track = null;
  var sections = [];

  function textOf(el) {
    return el ? String(el.textContent || "").replace(/\s+/g, " ").trim() : "";
  }

  var JOINING = {
    a: 1, an: 1, the: 1, and: 1, or: 1, of: 1, to: 1, for: 1, in: 1, on: 1,
    at: 1, by: 1, with: 1, from: 1, we: 1, our: 1, your: 1, how: 1, what: 1,
    it: 1, is: 1, are: 1, be: 1, as: 1, if: 1, when: 1, that: 1, this: 1,
    these: 1, those: 1, my: 1, me: 1, you: 1, they: 1, their: 1, its: 1,
    can: 1, may: 1, will: 1, do: 1, does: 1, did: 1, not: 1, then: 1
  };

  function wordKey(word) {
    return String(word || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
  }

  function trimJoining(words) {
    var out = words.slice();
    while (out.length > 1 && JOINING[wordKey(out[out.length - 1])]) out.pop();
    return out;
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
    var words = clean.replace(/[?!.]+$/g, "").split(" ").filter(Boolean);
    if (!words.length) return "Section";
    var picked;
    if (words.length <= 3) {
      picked = trimJoining(words);
    } else {
      picked = [];
      for (var i = 0; i < words.length && picked.length < 3; i++) {
        if (!picked.length && JOINING[wordKey(words[i])]) continue;
        picked.push(words[i]);
      }
      picked = trimJoining(picked);
    }
    if (!picked.length) picked = trimJoining(words.slice(0, 2));
    if (!picked.length) picked = words.slice(0, 1);
    return picked.join(" ");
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
      || section.hasAttribute("data-compact-wiper-guide")
      || section.hasAttribute("data-compact-engine-air-filter-guide")
      || section.hasAttribute("data-compact-service-guide");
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
      var customLabel = String(section.getAttribute("data-progress-label") || heading.getAttribute("data-progress-label") || "").replace(/\s+/g, " ").trim();
      var label = customLabel || shortLabel(headingText, out.length - 1);
      if (section.id === "brake-faq-more") label = "More brake Qs";
      else if (labelCounts[label] && section.id.indexOf("faq") !== -1) label = "More Qs";
      label = uniqueLabel(label, headingText, labelCounts);
      labelCounts[label] = (labelCounts[label] || 0) + 1;
      out.push({ el: section, label: label });
    });
    return out.slice(0, 10);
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

  function navStickyTop() {
    var nav = document.querySelector(".nav");
    var h = nav ? Math.round(nav.getBoundingClientRect().height) : 0;
    if (h <= 0) {
      var cssH = parseFloat(window.getComputedStyle(document.documentElement).getPropertyValue("--nav-h"));
      h = cssH > 0 ? Math.round(cssH) : 73;
    }
    return h;
  }

  function syncProgressMetrics() {
    var top = navStickyTop();
    if (document.documentElement.style.getPropertyValue("--nav-h") !== top + "px") {
      document.documentElement.style.setProperty("--nav-h", top + "px");
    }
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
    document.documentElement.classList.add("tfa-progress-ready");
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
    var grids = document.querySelectorAll("#tfa-home .rev-grid, #tfa-sample .si-recs, #tfa-sample .si-grid");
    if (!("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(grids, wrapSwipe);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        wrapSwipe(entry.target);
      });
    }, { rootMargin: "180px 0px" });
    Array.prototype.forEach.call(grids, function (grid) {
      if (grid.parentNode && grid.parentNode.classList.contains("tfa-swipe-wrap")) return;
      io.observe(grid);
    });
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
    if (track) syncProgressMetrics();
  }

  window.TFAExperience = { refresh: refresh };

  function boot() {
    if (document.body && document.body.id === "tfa-home") {
      var go = function () {
        window.requestAnimationFrame(function () {
          window.requestAnimationFrame(refresh);
        });
      };
      var armed = false;
      var idle = function () {
        if (armed) return;
        armed = true;
        if ("requestIdleCallback" in window) requestIdleCallback(go, { timeout: 1800 });
        else setTimeout(go, 220);
      };
      if (window.__tfaCssReady) idle();
      else {
        document.addEventListener("tfa-css-ready", idle, { once: true });
        setTimeout(idle, 4000);
      }
      return;
    }
    refresh();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  window.addEventListener("resize", function () {
    setupSwipe();
    syncProgressMetrics();
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncProgressMetrics);
  }
  if ("ResizeObserver" in window) {
    var navEl = document.querySelector(".nav");
    if (navEl) {
      var progressQueued = false;
      new ResizeObserver(function () {
        if (progressQueued) return;
        progressQueued = true;
        requestAnimationFrame(function () {
          progressQueued = false;
          syncProgressMetrics();
        });
      }).observe(navEl);
    }
  }
  if ("MutationObserver" in window && document.body) {
    var chromeObserver = new MutationObserver(function () { syncProgressMetrics(); });
    chromeObserver.observe(document.body, { childList: true });
  }
})();
