(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var phone = window.matchMedia && window.matchMedia("(max-width: 768px)");
  var observer = null;
  var track = null;
  var sections = [];

  function textOf(el) {
    return el ? String(el.textContent || "").replace(/\s+/g, " ").trim() : "";
  }

  function shortLabel(text) {
    var clean = String(text || "").replace(/\s+/g, " ").trim();
    if (clean.length <= 22) return clean;
    return clean.slice(0, 20).replace(/\s+\S*$/, "") + "…";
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
    main.querySelectorAll("section").forEach(function (section, index) {
      var heading = section.querySelector("h2");
      if (!heading) return;
      if (!section.id) section.id = "tfa-sec-" + (index + 1);
      out.push({ el: section, label: shortLabel(textOf(heading)) });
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
    track.querySelectorAll(".tfa-progress-btn").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-target") === id);
    });
  }

  function jumpTo(el) {
    if (!el) return;
    var top = el.getBoundingClientRect().top + window.pageYOffset - ((track && track.offsetHeight) || 0) - 8;
    var nav = document.querySelector(".nav");
    if (nav) top -= 0;
    window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
  }

  function buildTrack(items, host) {
    clearTrack();
    if (!items.length || items.length < 2) return;
    sections = items;
    track = document.createElement("nav");
    track.className = "tfa-progress";
    track.setAttribute("aria-label", "Page sections");
    items.forEach(function (item) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tfa-progress-btn";
      btn.setAttribute("data-target", item.el.id);
      btn.textContent = item.label;
      btn.addEventListener("click", function () { jumpTo(item.el); });
      track.appendChild(btn);
    });
    if (host.firstChild) host.insertBefore(track, host.firstChild);
    else host.appendChild(track);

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
    dots.setAttribute("aria-hidden", "true");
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
        dot.classList.toggle("is-active", index === best);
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
      buildTrack(collectSampleSections(sample), host);
      return;
    }
    if (isServicePage()) {
      var main = document.querySelector("main#content") || document.querySelector("main");
      if (main) buildTrack(collectServiceSections(), main);
    } else {
      clearTrack();
    }
  }

  function refresh() {
    setupProgress();
    setupSwipe();
  }

  window.TFAExperience = { refresh: refresh };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", refresh);
  else refresh();
  window.addEventListener("resize", function () {
    setupSwipe();
  });
})();
