/* Shared lite mode for older or slower phones. Keep this file small. */
(function () {
  if (window.TFA_LITE) return;

  var KEY = "tfa-lite";
  var root = document.documentElement;
  var nativeMatchMedia = window.matchMedia ? window.matchMedia.bind(window) : null;
  var patched = false;

  function readStore() {
    try { return localStorage.getItem(KEY) || ""; } catch (err) { return ""; }
  }

  function writeStore(value) {
    try {
      if (value) localStorage.setItem(KEY, value);
      else localStorage.removeItem(KEY);
    } catch (err) {}
  }

  function queryFlag() {
    try {
      var params = new URLSearchParams(window.location.search);
      if (params.get("lite") === "1") return "lite";
      if (params.get("lite") === "0" || params.get("full") === "1") return "full";
    } catch (err) {}
    return "";
  }

  function connection() {
    return navigator.connection || navigator.mozConnection || navigator.webkitConnection || null;
  }

  function hasWebGL() {
    try {
      var canvas = document.createElement("canvas");
      return !!(canvas.getContext("webgl") || canvas.getContext("experimental-webgl"));
    } catch (err) {
      return false;
    }
  }

  function reducedMotion() {
    return !!(nativeMatchMedia && nativeMatchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function detect() {
    var forced = queryFlag();
    if (forced === "lite") return { on: true, reason: "query", saved: readStore() };
    if (forced === "full") return { on: false, reason: "query", saved: readStore() };

    var saved = readStore();
    if (saved === "lite") return { on: true, reason: "saved", saved: saved };
    if (saved === "full") return { on: false, reason: "saved", saved: saved };

    var conn = connection();
    if (conn && conn.saveData) return { on: true, reason: "save-data", saved: saved };
    if (conn && (conn.effectiveType === "slow-2g" || conn.effectiveType === "2g")) {
      return { on: true, reason: "slow-network", saved: saved };
    }

    var memory = navigator.deviceMemory;
    if (typeof memory === "number" && memory > 0 && memory <= 2) {
      return { on: true, reason: "low-memory", saved: saved };
    }

    if (!hasWebGL()) return { on: true, reason: "no-webgl", saved: saved };

    return { on: false, reason: "default", saved: saved };
  }

  function fakeReduceQuery(query) {
    var listeners = [];
    var mql = {
      matches: true,
      media: query,
      onchange: null,
      addListener: function (fn) { if (typeof fn === "function") listeners.push(fn); },
      removeListener: function (fn) { listeners = listeners.filter(function (item) { return item !== fn; }); },
      addEventListener: function (type, fn) { if (type === "change" && typeof fn === "function") listeners.push(fn); },
      removeEventListener: function (type, fn) {
        if (type === "change") listeners = listeners.filter(function (item) { return item !== fn; });
      },
      dispatchEvent: function () { return false; }
    };
    return mql;
  }

  function patchMotion() {
    if (patched || !nativeMatchMedia) return;
    patched = true;
    window.matchMedia = function (query) {
      var text = String(query || "");
      if (state.on && /prefers-reduced-motion\s*:\s*reduce/.test(text)) return fakeReduceQuery(text);
      return nativeMatchMedia(query);
    };
  }

  function injectCss() {
    if (document.getElementById("tfa-lite-css")) return;
    var style = document.createElement("style");
    style.id = "tfa-lite-css";
    style.textContent =
      "html.tfa-lite *,html.tfa-lite *::before,html.tfa-lite *::after{" +
      "animation-duration:.01ms!important;animation-iteration-count:1!important;" +
      "transition-duration:.01ms!important;scroll-behavior:auto!important}" +
      "html.tfa-lite .tfa-reveal,html.tfa-lite .has-scroll-reveal .tfa-reveal{opacity:1!important;transform:none!important}" +
      ".tfa-lite-switch{margin:8px 0 0;font-size:13px;line-height:1.35}" +
      ".tfa-lite-switch button{padding:0;border:0;background:none;color:#438B35;font:inherit;" +
      "text-decoration:underline;cursor:pointer;min-height:44px}" +
      "#tfa-lights .tfa-lite-switch button,#tfa-toolbox .tfa-lite-switch button," +
      "#tfa-codes .tfa-lite-switch button,#tfa-sample .tfa-lite-switch button," +
      "#tfa-fluids .tfa-lite-switch button{color:#B2D1A4}" +
      "html.tfa-lite #tfa-lights .wl-stage-card,html.tfa-lite #tfa-lights .wl-toolbar{display:none!important}" +
      "html.tfa-lite #tfa-lights #wl-fallback{display:block;margin:12px 0 0;padding:14px 16px;" +
      "border:1px solid rgba(67,139,53,.55);border-radius:16px;background:#12181f;color:#F3EBDD}" +
      "html.tfa-lite #tfa-lights .wl-stage:not(.is-ready)::after{content:none}" +
      "html.tfa-lite .tb-glow,html.tfa-lite .tb-beacon,html.tfa-lite .tb-hit,html.tfa-lite .tb-beacon::after," +
      "html.tfa-lite .dvi-scan-laser,html.tfa-lite .dvi-scan-sonar{animation:none!important}";
    (document.head || root).appendChild(style);
  }

  function applyClass() {
    root.classList.toggle("tfa-lite", !!state.on);
    root.classList.toggle("tfa-full", !state.on);
    root.setAttribute("data-tfa-lite", state.on ? "1" : "0");
    if (state.on) {
      root.classList.remove("has-scroll-reveal");
      patchMotion();
    }
  }

  function quiet() {
    return !!(state.on || reducedMotion());
  }

  function setMode(mode, persist) {
    var next = mode === "lite" ? "lite" : "full";
    if (persist !== false) writeStore(next);
    state.on = next === "lite";
    state.reason = "saved";
    state.saved = next;
    applyClass();
    try {
      var url = new URL(window.location.href);
      url.searchParams.delete("lite");
      url.searchParams.delete("full");
      window.location.replace(url.pathname + url.search + url.hash);
    } catch (err) {
      window.location.reload();
    }
  }

  function heavierPage() {
    var id = document.body && document.body.id;
    return id === "tfa-lights" || id === "tfa-toolbox" || id === "tfa-home" ||
      id === "tfa-sample" || id === "tfa-fluids" || id === "tfa-codes" ||
      id === "tfa-vin" || id === "tfa-due" || id === "tfa-recall" || id === "tfa-safe";
  }

  function mountSwitch() {
    if (!document.body || document.getElementById("tfa-lite-switch")) return;
    if (!heavierPage() && !state.on) return;
    var host = document.querySelector("main .hero .hero-inner") || document.querySelector("main .hero") || document.querySelector("main");
    if (!host) return;
    var wrap = document.createElement("p");
    wrap.className = "tfa-lite-switch";
    wrap.id = "tfa-lite-switch";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = state.on ? "Use full visuals" : "Use lite mode";
    btn.setAttribute("aria-pressed", state.on ? "true" : "false");
    btn.addEventListener("click", function () {
      setMode(state.on ? "full" : "lite", true);
    });
    wrap.appendChild(btn);
    host.appendChild(wrap);
  }

  function watchFrames() {
    if (state.on || state.saved === "full" || navigator.webdriver) return;
    if (typeof window.requestAnimationFrame !== "function") return;
    var startAt = 0;
    var last = 0;
    var frames = 0;
    var slow = 0;
    var elapsed = 0;

    function sample(now) {
      if (state.on || document.visibilityState === "hidden") return;
      if (!startAt) {
        startAt = now;
        last = now;
        window.requestAnimationFrame(sample);
        return;
      }
      var dt = now - last;
      last = now;
      if (now - startAt < 1200) {
        window.requestAnimationFrame(sample);
        return;
      }
      frames += 1;
      elapsed += dt;
      if (dt > 48) slow += 1;
      if (frames < 90) {
        window.requestAnimationFrame(sample);
        return;
      }
      var avg = frames / (elapsed / 1000);
      if (avg < 20 && slow / frames >= 0.45) {
        state.on = true;
        state.reason = "slow-frames";
        writeStore("lite");
        applyClass();
        injectCss();
        mountSwitch();
        try { window.dispatchEvent(new Event("tfa-lite-change")); } catch (err) {}
      }
    }

    function arm() {
      window.setTimeout(function () {
        window.requestAnimationFrame(sample);
      }, 400);
    }
    if (document.readyState === "complete") arm();
    else window.addEventListener("load", arm);
  }

  var state = detect();
  window.TFA_LITE = {
    get on() { return !!state.on; },
    get reason() { return state.reason; },
    isLite: function () { return !!state.on; },
    quiet: quiet,
    setMode: setMode,
    watchFrames: watchFrames
  };

  applyClass();
  injectCss();

  function ready() {
    mountSwitch();
    if (heavierPage() || document.getElementById("wl-canvas") || document.getElementById("tb-stage")) {
      watchFrames();
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
