/* Homepage-only parallax, card glide, and progress bar. */
(function () {
  window.__tfaScrollRevealReady = true;
  var ROOT = document.documentElement;
  var PARALLAX_PX = 22;
  var PARALLAX_SCALE = 1.08;
  var PARALLAX_SAFETY_PX = 2;
  var SETTLE_FROM_BOTTOM = 0.3;
  var BOTTOM_SETTLE_FROM_BOTTOM = 0.02;
  var BOTTOM_ROOT_MARGIN_PX = 250;
  var GLOW_MS = 420;
  var SAFETY_MS = 4000;
  var BOTTOM_SECTION_SELECTOR = "#reviews, #contact, #service-area, #faq";

  var SECTION_SELECTOR = "main#content > section.band";
  var GROUP_SELECTORS = [
    ".why-grid",
    ".grid",
    ".price-cards",
    ".check-grid",
    ".path",
    ".partner-row",
    ".rev-grid",
    ".faq"
  ];

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function smoothstep(t) {
    return t * t * (3 - 2 * t);
  }

  function revealAllNow() {
    ROOT.classList.remove("has-scroll-reveal");
    var nodes = document.querySelectorAll(".tfa-reveal");
    for (var i = 0; i < nodes.length; i++) {
      lock(nodes[i], false);
    }
    var layers = document.querySelectorAll("[data-tfa-parallax]");
    for (var j = 0; j < layers.length; j++) {
      layers[j].style.removeProperty("transform");
      layers[j].style.removeProperty("--tfa-parallax");
    }
    var bar = document.querySelector(".tfa-scroll-progress");
    if (bar) bar.style.transform = "scaleX(0)";
  }

  function lock(el, glow) {
    if (!el) return;
    el.classList.add("is-settled");
    el.style.opacity = "1";
    el.style.removeProperty("transform");
    if (glow) {
      el.classList.add("is-glow");
      window.setTimeout(function () {
        el.classList.remove("is-glow");
      }, GLOW_MS);
    }
  }

  function applyGlide(el, progress) {
    var p = smoothstep(clamp(progress, 0, 1));
    var opacity = 0.92 + 0.08 * p;
    var y = 14 * (1 - p);
    var scale = 0.97 + 0.03 * p;
    el.style.opacity = String(opacity);
    el.style.transform = "translate3d(0," + y.toFixed(2) + "px,0) scale(" + scale.toFixed(4) + ")";
  }

  function collectTargets() {
    var sections = document.querySelectorAll(SECTION_SELECTOR);
    var targets = [];

    function isDecorative(el) {
      if (!el || !el.matches) return false;
      return el.matches(".path-car, .path-road, .path-road-mobile, .path-line, svg");
    }

    function add(el) {
      if (!el || el.classList.contains("tfa-reveal")) return;
      if (el.closest && el.closest(".hero, .nav, #tfa-holiday, .callbar, #tfa-qq")) return;
      if (isDecorative(el)) return;
      el.classList.add("tfa-reveal");
      targets.push(el);
    }

    for (var s = 0; s < sections.length; s++) {
      var section = sections[s];
      if (section.hidden || section.hasAttribute("hidden")) continue;

      var groups = [];
      for (var g = 0; g < GROUP_SELECTORS.length; g++) {
        var found = section.querySelectorAll(GROUP_SELECTORS[g]);
        for (var f = 0; f < found.length; f++) groups.push(found[f]);
      }

      if (!groups.length) {
        add(section.querySelector(".wrap") || section);
        continue;
      }

      function isGroupNode(node) {
        for (var gi = 0; gi < groups.length; gi++) {
          if (node === groups[gi]) return true;
        }
        return false;
      }

      function containsGroup(node) {
        for (var gi = 0; gi < groups.length; gi++) {
          if (node.contains(groups[gi])) return true;
        }
        return false;
      }

      function markContainer(container) {
        for (var k = 0; k < container.children.length; k++) {
          var child = container.children[k];
          if (isGroupNode(child)) {
            for (var c = 0; c < child.children.length; c++) add(child.children[c]);
          } else if (containsGroup(child)) {
            markContainer(child);
          } else if (!isDecorative(child)) {
            add(child);
          }
        }
      }

      markContainer(section.querySelector(".wrap") || section);
    }

    return targets;
  }

  function ensureProgressBar() {
    var bar = document.querySelector(".tfa-scroll-progress");
    if (bar) return bar;
    bar = document.createElement("div");
    bar.className = "tfa-scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    return bar;
  }

  function markParallaxLayers() {
    var layers = [];
    var heroShop = document.querySelector("#top .hero-shop");
    var toolbox = document.querySelector("#glovebox .tb-stage");
    if (heroShop) {
      heroShop.setAttribute("data-tfa-parallax", "hero");
      layers.push(heroShop);
    }
    if (toolbox) {
      toolbox.setAttribute("data-tfa-parallax", "glovebox");
      layers.push(toolbox);
    }
    return layers;
  }

  function init() {
    if (prefersReducedMotion()) {
      revealAllNow();
      return;
    }

    ROOT.classList.add("has-scroll-reveal");

    var targets;
    var layers;
    var bar;
    try {
      targets = collectTargets();
      layers = markParallaxLayers();
      bar = ensureProgressBar();
    } catch (err) {
      revealAllNow();
      return;
    }

    var ticking = false;
    var cachedMaxScroll = 1;
    var layerVisible = [];
    var targetVisible = [];

    function viewportHeight() {
      return window.innerHeight || document.documentElement.clientHeight;
    }

    function refreshScrollRange() {
      cachedMaxScroll = Math.max(1, ROOT.scrollHeight - viewportHeight());
    }

    function updateProgressBar() {
      var progress = clamp(window.scrollY / cachedMaxScroll, 0, 1);
      bar.style.transform = "scaleX(" + progress.toFixed(4) + ")";
    }

    function layerTravelLimit(layer) {
      var height = layer.offsetHeight || 0;
      var overscan = ((PARALLAX_SCALE - 1) / 2) * height;
      var maxTravel = Math.max(0, overscan - PARALLAX_SAFETY_PX);
      return Math.min(PARALLAX_PX, maxTravel);
    }

    function updateParallax() {
      var vh = viewportHeight();
      for (var i = 0; i < layers.length; i++) {
        if (layerVisible[i] === false) continue;
        var layer = layers[i];
        var host = layer.closest("#top, #glovebox, section") || layer.parentElement;
        var rect = host.getBoundingClientRect();
        var mid = rect.top + rect.height / 2;
        var delta = (vh / 2 - mid) / vh;
        var travel = layerTravelLimit(layer);
        var shift = clamp(delta * travel, -travel, travel);
        layer.style.setProperty("--tfa-parallax", shift.toFixed(2) + "px");
      }
    }

    function isBottomTarget(el) {
      return !!(el.closest && el.closest(BOTTOM_SECTION_SELECTOR));
    }

    function settleLine(el, vh) {
      var fromBottom = isBottomTarget(el) ? BOTTOM_SETTLE_FROM_BOTTOM : SETTLE_FROM_BOTTOM;
      return vh * (1 - fromBottom);
    }

    function cardProgressFromRect(rect, vh, el) {
      var start = isBottomTarget(el) ? vh + BOTTOM_ROOT_MARGIN_PX : vh;
      var end = settleLine(el, vh);
      if (rect.bottom <= 0) return 1;
      if (rect.top >= start) return 0;
      if (rect.top <= end) return 1;
      return (start - rect.top) / (start - end);
    }

    function updateCards() {
      var vh = viewportHeight();
      for (var i = 0; i < targets.length; i++) {
        var el = targets[i];
        if (el.classList.contains("is-settled")) continue;
        var rect = el.getBoundingClientRect();
        var bottomTarget = isBottomTarget(el);
        var lead = bottomTarget ? BOTTOM_ROOT_MARGIN_PX : 0;
        if (targetVisible[i] === false && !(bottomTarget && rect.top < vh + lead && rect.bottom > -lead)) continue;
        if (bottomTarget && rect.top < vh + lead && rect.bottom > -lead) {
          lock(el, true);
          continue;
        }
        if (rect.top < vh && rect.bottom > 0 && rect.top <= settleLine(el, vh)) {
          lock(el, true);
          continue;
        }
        if (rect.bottom <= 0) {
          lock(el, false);
          continue;
        }
        applyGlide(el, cardProgressFromRect(rect, vh, el));
      }
    }

    function settleRemaining() {
      for (var i = 0; i < targets.length; i++) {
        if (!targets[i].classList.contains("is-settled")) lock(targets[i], false);
      }
    }

    function update() {
      ticking = false;
      updateProgressBar();
      updateParallax();
      updateCards();
    }

    function requestTick() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    function settleVisibleNow() {
      var vh = viewportHeight();
      for (var i = 0; i < targets.length; i++) {
        var rect = targets[i].getBoundingClientRect();
        if (rect.top < vh) lock(targets[i], false);
        else applyGlide(targets[i], 0);
      }
    }

    refreshScrollRange();
    window.requestAnimationFrame(function () {
      settleVisibleNow();
      updateProgressBar();
      updateParallax();
    });

    window.addEventListener("scroll", requestTick, { passive: true });
    window.addEventListener("resize", function () {
      refreshScrollRange();
      requestTick();
    });

    if ("IntersectionObserver" in window) {
      var layerObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var idx = layers.indexOf(entry.target);
          if (idx === -1) {
            idx = layers.findIndex(function (layer) {
              return layer === entry.target || layer.contains(entry.target) || entry.target.contains(layer);
            });
          }
          if (idx !== -1) layerVisible[idx] = entry.isIntersecting;
        });
        requestTick();
      }, { rootMargin: "120px", threshold: 0 });
      for (var liObs = 0; liObs < layers.length; liObs++) {
        layerVisible[liObs] = true;
        var host = layers[liObs].closest("#top, #glovebox, section") || layers[liObs];
        layerObserver.observe(host);
      }

      var cardObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var idx = targets.indexOf(entry.target);
          if (idx === -1) return;
          targetVisible[idx] = entry.isIntersecting;
          if (!entry.isIntersecting && entry.boundingClientRect.bottom <= 0) {
            lock(entry.target, false);
          }
        });
        requestTick();
      }, { rootMargin: "250px 0px", threshold: 0 });
      for (var ti = 0; ti < targets.length; ti++) {
        targetVisible[ti] = true;
        cardObserver.observe(targets[ti]);
      }

      var sentinel = document.createElement("div");
      sentinel.setAttribute("aria-hidden", "true");
      sentinel.style.cssText = "width:1px;height:1px;pointer-events:none;";
      document.body.appendChild(sentinel);
      var bottomObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) settleRemaining();
        });
      }, { rootMargin: "0px 0px 8px 0px", threshold: 0 });
      bottomObserver.observe(sentinel);
    }

    if (typeof ResizeObserver === "function") {
      var sizeQueued = false;
      var sizeWatch = new ResizeObserver(function () {
        if (sizeQueued) return;
        sizeQueued = true;
        requestAnimationFrame(function () {
          sizeQueued = false;
          refreshScrollRange();
          requestTick();
        });
      });
      sizeWatch.observe(document.body);
    }

    for (var li = 0; li < layers.length; li++) {
      var layerImg = layers[li].matches("img") ? layers[li] : layers[li].querySelector("img");
      if (layerImg && !layerImg.complete) {
        layerImg.addEventListener("load", function () {
          refreshScrollRange();
          requestTick();
        });
      }
    }

    window.setTimeout(function () {
      var vh = viewportHeight();
      for (var i = 0; i < targets.length; i++) {
        if (targets[i].classList.contains("is-settled")) continue;
        var rect = targets[i].getBoundingClientRect();
        if (rect.top < vh || rect.bottom <= 0) lock(targets[i], false);
      }
    }, SAFETY_MS);

    if (window.matchMedia) {
      var mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      var onChange = function () {
        if (mq.matches) revealAllNow();
      };
      if (mq.addEventListener) mq.addEventListener("change", onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }

  try {
    var startInit = function () {
      window.requestAnimationFrame(init);
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", startInit);
    } else {
      startInit();
    }
  } catch (err) {
    revealAllNow();
  }
})();
