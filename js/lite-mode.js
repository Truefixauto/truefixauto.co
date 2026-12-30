/* Shared lite mode for older or slower phones. Keep this file small. */
(function () {
  if (window.TFA_LITE) return;

  var KEY = "tfa-lite";
  var SESSION = "tfa-lite-session";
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

  function readSession() {
    try { return sessionStorage.getItem(SESSION) || ""; } catch (err) { return ""; }
  }

  function writeSession(value) {
    try {
      if (value) sessionStorage.setItem(SESSION, value);
      else sessionStorage.removeItem(SESSION);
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

  function isPhone() {
    var coarse = !!(nativeMatchMedia && nativeMatchMedia("(pointer: coarse)").matches);
    var shortSide = Math.min(window.screen && window.screen.width || 0, window.screen && window.screen.height || 0);
    var narrow = (window.innerWidth || 0) <= 900 || shortSide <= 900;
    return coarse && narrow;
  }

  function reducedMotion() {
    return !!(nativeMatchMedia && nativeMatchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function detect() {
    var saved = readStore();
    var forced = queryFlag();
    if (forced === "lite") {
      writeSession("lite");
      return { on: true, reason: "query", saved: saved };
    }
    if (forced === "full") {
      writeSession("");
      return { on: false, reason: "query", saved: saved };
    }

    if (saved === "lite") return { on: true, reason: "saved", saved: saved };
    if (saved === "full") return { on: false, reason: "saved", saved: saved };

    if (readSession() === "lite") return { on: true, reason: "session", saved: saved };

    if (!isPhone()) return { on: false, reason: "default", saved: saved };

    var conn = connection();
    if (conn && conn.saveData) {
      writeSession("lite");
      return { on: true, reason: "save-data", saved: saved };
    }
    if (conn && (conn.effectiveType === "slow-2g" || conn.effectiveType === "2g")) {
      writeSession("lite");
      return { on: true, reason: "slow-network", saved: saved };
    }

    var memory = navigator.deviceMemory;
    if (typeof memory === "number" && memory > 0 && memory <= 2) {
      writeSession("lite");
      return { on: true, reason: "low-memory", saved: saved };
    }

    return { on: false, reason: "default", saved: saved };
  }

  function fakeReduceQuery(query) {
    var listeners = [];
    return {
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
      ".tfa-lite-switch{margin:12px auto 0;text-align:center;font-size:13px;line-height:1.35}" +
      ".tfa-lite-switch button{padding:0;border:0;background:none;color:#438B35;font:inherit;" +
      "text-decoration:underline;cursor:pointer;min-height:44px}" +
      "#tfa-lights .tfa-lite-switch button,#tfa-toolbox .tfa-lite-switch button," +
      "#tfa-codes .tfa-lite-switch button,#tfa-sample .tfa-lite-switch button," +
      "#tfa-fluids .tfa-lite-switch button{color:#B2D1A4}" +
      ".footer .tfa-lite-switch button{color:#B2D1A4}" +
      "html.tfa-lite #tfa-lights .wl-stage-card,html.tfa-lite #tfa-lights .wl-toolbar{display:none!important}" +
      "html.tfa-lite #tfa-lights #wl-fallback{display:none!important}" +
      "html.tfa-lite #tfa-lights .wl-stage:not(.is-ready)::after{content:none}" +
      "html.tfa-lite .tb-glow,html.tfa-lite .tb-beacon,html.tfa-lite .tb-hit,html.tfa-lite .tb-beacon::after," +
      "html.tfa-lite .dvi-scan-laser,html.tfa-lite .dvi-scan-sonar{animation:none!important}";
    (document.head || root).appendChild(style);
  }

  function applyClass() {
    root.classList.toggle("tfa-lite", !!state.on);
    if (state.on) {
      root.classList.remove("has-scroll-reveal");
      patchMotion();
      injectCss();
    }
  }

  function quiet() {
    return !!(state.on || reducedMotion());
  }

  function reloadPage() {
    try {
      var url = new URL(window.location.href);
      var changed = url.searchParams.has("lite") || url.searchParams.has("full");
      url.searchParams.delete("lite");
      url.searchParams.delete("full");
      if (changed) history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch (err) {}
    window.location.reload();
  }

  function setMode(mode) {
    var next = mode === "lite" ? "lite" : "full";
    writeStore(next);
    writeSession("");
    state.on = next === "lite";
    state.reason = "saved";
    state.saved = next;
    applyClass();
    reloadPage();
  }

  function mountSwitch() {
    if (!document.body || document.getElementById("tfa-lite-switch")) return;
    var home = document.body.id === "tfa-home";
    var showLiteExit = !!state.on;
    var showReturn = !state.on && state.saved === "full";
    if (!showLiteExit && !showReturn) return;

    var wrap = document.createElement("p");
    wrap.className = "tfa-lite-switch";
    wrap.id = "tfa-lite-switch";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = state.on ? "Use full visuals" : "Use lite mode";
    btn.setAttribute("aria-pressed", state.on ? "true" : "false");
    btn.addEventListener("click", function () {
      setMode(state.on ? "full" : "lite");
    });
    wrap.appendChild(btn);

    if (showReturn || (showLiteExit && home)) {
      injectCss();
      var foot = document.querySelector(".footer .wrap") || document.querySelector(".footer");
      if (foot) foot.appendChild(wrap);
      return;
    }

    injectCss();
    var host = document.querySelector("main .hero .hero-inner") || document.querySelector("main .hero") || document.querySelector("main");
    if (host) host.appendChild(wrap);
  }

  function watchFrames() {
    if (state.on || state.saved === "full" || !isPhone() || navigator.webdriver) return;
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
        writeSession("lite");
        applyClass();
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
    watchFrames: watchFrames,
    isPhone: isPhone
  };

  applyClass();

  function ready() {
    mountSwitch();
    if (isPhone() && (document.getElementById("wl-canvas") || document.getElementById("tb-stage") || document.body.id === "tfa-home")) {
      watchFrames();
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
