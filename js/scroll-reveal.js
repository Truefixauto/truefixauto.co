/* Homepage-only fade-and-lift. Progressive enhancement for index.html. */
(function () {
  window.__tfaScrollRevealReady = true;
  var ROOT = document.documentElement;
  var READY_FLAG = "__tfaScrollRevealReady";
  var STAGGER_MS = 60;
  var STAGGER_CAP_MS = 240;
  var SAFETY_MS = 4000;
  var IO_OPTIONS = { threshold: 0.12, rootMargin: "0px 0px -40px 0px" };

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

  function revealAllNow() {
    ROOT.classList.remove("has-scroll-reveal");
    var nodes = document.querySelectorAll(".tfa-reveal");
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].classList.add("is-revealed", "is-instant", "is-settled");
      nodes[i].style.removeProperty("--tfa-reveal-delay");
    }
  }

  function isInOrAboveViewport(el) {
    var rect = el.getBoundingClientRect();
    return rect.top < (window.innerHeight || document.documentElement.clientHeight);
  }

  function settle(el) {
    el.classList.add("is-settled");
    el.style.removeProperty("--tfa-reveal-delay");
  }

  function reveal(el, instant) {
    if (!el || el.classList.contains("is-revealed")) return;
    if (instant) el.classList.add("is-instant");
    el.classList.add("is-revealed");
    if (instant) {
      settle(el);
      return;
    }
    var done = false;
    function finish() {
      if (done) return;
      done = true;
      el.removeEventListener("transitionend", onEnd);
      settle(el);
    }
    function onEnd(event) {
      if (event.target !== el) return;
      if (event.propertyName && event.propertyName !== "opacity" && event.propertyName !== "transform") return;
      finish();
    }
    el.addEventListener("transitionend", onEnd);
    window.setTimeout(finish, 550 + STAGGER_CAP_MS + 80);
  }

  function markGroupDelays(group) {
    var children = [];
    for (var i = 0; i < group.children.length; i++) {
      if (group.children[i].classList.contains("tfa-reveal")) children.push(group.children[i]);
    }
    for (var j = 0; j < children.length; j++) {
      var delay = Math.min(j * STAGGER_MS, STAGGER_CAP_MS);
      children[j].style.setProperty("--tfa-reveal-delay", delay + "ms");
    }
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
            markGroupDelays(child);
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

  function init() {
    window[READY_FLAG] = true;

    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      revealAllNow();
      return;
    }

    ROOT.classList.add("has-scroll-reveal");

    var targets;
    try {
      targets = collectTargets();
    } catch (err) {
      revealAllNow();
      return;
    }

    if (!targets.length) {
      revealAllNow();
      return;
    }

    for (var i = 0; i < targets.length; i++) {
      if (isInOrAboveViewport(targets[i])) reveal(targets[i], true);
    }

    /* Force a style read so in-viewport items never flash hidden. */
    void document.body.offsetHeight;

    var observer = new IntersectionObserver(function (entries) {
      for (var e = 0; e < entries.length; e++) {
        var entry = entries[e];
        if (!entry.isIntersecting) continue;
        reveal(entry.target, false);
        observer.unobserve(entry.target);
      }
    }, IO_OPTIONS);

    for (var t = 0; t < targets.length; t++) {
      if (!targets[t].classList.contains("is-revealed")) observer.observe(targets[t]);
    }

    function revealVisibleLeftovers(instant) {
      for (var n = 0; n < targets.length; n++) {
        var el = targets[n];
        if (el.classList.contains("is-revealed")) continue;
        var rect = el.getBoundingClientRect();
        var vh = window.innerHeight || document.documentElement.clientHeight;
        if (rect.top < vh && rect.bottom > 0) reveal(el, instant);
        else if (rect.bottom <= 0) reveal(el, true);
      }
    }

    function revealIfAtEnd() {
      var doc = document.documentElement;
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) {
        for (var n = 0; n < targets.length; n++) {
          if (!targets[n].classList.contains("is-revealed")) reveal(targets[n], true);
        }
      }
    }

    var fallbackTimer = 0;
    function scheduleFallback() {
      if (fallbackTimer) return;
      fallbackTimer = window.setTimeout(function () {
        fallbackTimer = 0;
        revealVisibleLeftovers(true);
        revealIfAtEnd();
      }, 900);
    }

    window.addEventListener("scroll", scheduleFallback, { passive: true });
    window.addEventListener("resize", scheduleFallback);
    window.setTimeout(function () {
      revealVisibleLeftovers(true);
      revealIfAtEnd();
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
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  } catch (err) {
    revealAllNow();
  }
})();
