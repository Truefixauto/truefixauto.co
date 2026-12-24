/* Homepage-only parallax, card glide, and progress bar. */
(function () {
  window.__tfaScrollRevealReady = true;
  var ROOT = document.documentElement;
  var PARALLAX_PX = 22;
  var PARALLAX_SCALE = 1.08;
  var PARALLAX_SAFETY_PX = 2;
  var SETTLE_FROM_BOTTOM = 0.3;
  var GLOW_MS = 420;
  var SAFETY_MS = 4000;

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
    var opacity = 0.35 + 0.65 * p;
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

  function clipFrameFor(layer) {
    var kind = layer.getAttribute("data-tfa-parallax");
    if (kind === "glovebox") {
      return layer.closest(".tb-stage-card") || layer.parentElement;
    }
    if (kind === "hero") {
      return layer.closest("#top.hero") || layer.parentElement;
    }
    return layer.parentElement;
  }

  function layerScale(layer) {
    var raw = "";
    try {
      raw = window.getComputedStyle(layer).getPropertyValue("--tfa-parallax-scale");
    } catch (err) {}
    var scale = parseFloat(raw);
    return scale > 1 ? scale : PARALLAX_SCALE;
  }

  function maxParallaxTravel(layer) {
    var frame = clipFrameFor(layer);
    if (!frame) return 0;
    var layerH = layer.offsetHeight;
    var frameH = frame.offsetHeight;
    if (!layerH || !frameH) return 0;
    var overscan = (layerH * layerScale(layer) - frameH) / 2;
    return Math.max(0, Math.min(PARALLAX_PX, overscan - PARALLAX_SAFETY_PX));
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

    function viewportHeight() {
      return window.innerHeight || document.documentElement.clientHeight;
    }

    function updateProgressBar() {
      var doc = document.documentElement;
      var max = Math.max(1, doc.scrollHeight - viewportHeight());
      var progress = clamp(window.scrollY / max, 0, 1);
      bar.style.transform = "scaleX(" + progress.toFixed(4) + ")";
    }

    function updateParallax() {
      var vh = viewportHeight();
      for (var i = 0; i < layers.length; i++) {
        var layer = layers[i];
        var host = layer.closest("#top, #glovebox, section") || layer.parentElement;
        var rect = host.getBoundingClientRect();
        var mid = rect.top + rect.height / 2;
        var delta = (vh / 2 - mid) / vh;
        var limit = maxParallaxTravel(layer);
        var shift = clamp(delta * PARALLAX_PX, -limit, limit);
        layer.style.setProperty("--tfa-parallax", shift.toFixed(2) + "px");
      }
    }

    function cardProgress(el) {
      var rect = el.getBoundingClientRect();
      var vh = viewportHeight();
      var start = vh;
      var end = vh * (1 - SETTLE_FROM_BOTTOM);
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
        if (rect.top < vh && rect.bottom > 0 && rect.top <= vh * (1 - SETTLE_FROM_BOTTOM)) {
          lock(el, true);
          continue;
        }
        if (rect.bottom <= 0) {
          lock(el, false);
          continue;
        }
        applyGlide(el, cardProgress(el));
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

    settleVisibleNow();
    updateProgressBar();
    updateParallax();

    window.addEventListener("scroll", requestTick, { passive: true });
    window.addEventListener("resize", requestTick);

    for (var li = 0; li < layers.length; li++) {
      var layerImgs = layers[li].matches("img")
        ? [layers[li]]
        : layers[li].querySelectorAll("img");
      for (var lj = 0; lj < layerImgs.length; lj++) {
        if (!layerImgs[lj].complete) {
          layerImgs[lj].addEventListener("load", requestTick);
        }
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

    window.addEventListener("scroll", function () {
      var doc = document.documentElement;
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) {
        for (var i = 0; i < targets.length; i++) {
          if (!targets[i].classList.contains("is-settled")) lock(targets[i], false);
        }
      }
    }, { passive: true });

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
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  } catch (err) {
    revealAllNow();
  }
})();
