(function () {
  if (!document.body || document.body.id !== "tfa-toolbox") return;

  var TOOLS = {
    code: {
      id: "code",
      path: "code-lookup.html",
      bodyId: "tfa-codes",
      css: ["css/code-lookup.css?v=5"],
      js: ["js/code-lookup-data.js?v=2", "js/code-lookup.js?v=9"]
    },
    lights: {
      id: "lights",
      path: "warning-lights.html",
      bodyId: "tfa-lights",
      css: ["css/warning-lights.css?v=1", "css/copy-notes.css?v=2"],
      js: ["js/copy-notes.js?v=4"],
      modules: ["js/warning-lights.js?v=10"]
    },
    vin: {
      id: "vin",
      path: "vin-validator.html",
      bodyId: "tfa-vin",
      css: ["css/vin-validator.css?v=9", "css/copy-notes.css?v=2"],
      js: ["js/toolbox-vehicle.js?v=3", "js/vin-validator.js?v=8", "js/copy-notes.js?v=4"]
    },
    sample: {
      id: "sample",
      path: "sample-inspection.html",
      bodyId: "tfa-sample",
      css: ["css/sample-inspection.css?v=14"],
      js: ["js/sample-inspection.js?v=11"]
    },
    fluids: {
      id: "fluids",
      path: "fluid-check-guide.html",
      bodyId: "tfa-fluids",
      css: ["css/fluid-check-guide.css?v=6"],
      js: ["js/fluid-check-guide.js?v=12"]
    },
    due: {
      id: "due",
      path: "whats-due.html",
      bodyId: "tfa-due",
      css: ["css/whats-due.css?v=21"],
      js: ["js/toolbox-vehicle.js?v=3", "js/nhtsa-request.js?v=1", "js/whats-due-logic.js?v=2", "js/whats-due.js?v=19"]
    },
    recall: {
      id: "recall",
      path: "recall-checker.html",
      bodyId: "tfa-recall",
      css: ["css/recall-checker.css?v=7", "css/copy-notes.css?v=2"],
      js: ["js/toolbox-vehicle.js?v=3", "js/nhtsa-request.js?v=1", "js/recall-checker.js?v=9", "js/copy-notes.js?v=4"]
    },
    safe: {
      id: "safe",
      path: "is-it-safe-to-drive.html",
      bodyId: "tfa-safe",
      css: ["css/safe-drive.css?v=7"],
      js: ["js/safe-drive-data.js?v=3", "js/safe-drive.js?v=9"]
    }
  };

  var PATH_TO_ID = {
    "code-lookup.html": "code",
    "warning-lights.html": "lights",
    "vin-validator.html": "vin",
    "sample-inspection.html": "sample",
    "fluid-check-guide.html": "fluids",
    "whats-due.html": "due",
    "recall-checker.html": "recall",
    "is-it-safe-to-drive.html": "safe"
  };

  var workspace = document.getElementById("tb-workspace");
  var host = document.getElementById("tb-tool-host");
  var rail = document.getElementById("tb-dock-rail");
  var closeBtn = document.getElementById("tb-dock-close");
  var landing = document.getElementById("tb-landing");
  if (!workspace || !host || !rail || !closeBtn) return;

  var cache = {};
  var cssLoaded = {};
  var active = "";
  var opening = false;
  var moduleNonce = 0;
  var reduce = (window.TFA_LITE && TFA_LITE.quiet && TFA_LITE.quiet()) || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var saveData = (navigator.connection && navigator.connection.saveData) || (window.TFA_LITE && TFA_LITE.isLite && TFA_LITE.isLite());

  function fileOf(href) {
    try {
      var url = new URL(href, window.location.href);
      var parts = url.pathname.split("/");
      return { file: parts[parts.length - 1] || "", search: url.search || "", hash: url.hash || "" };
    } catch (err) {
      return { file: "", search: "", hash: "" };
    }
  }

  function toolFromHref(href) {
    var info = fileOf(href);
    return PATH_TO_ID[info.file] || "";
  }

  function absUrl(path) {
    return new URL(path, window.location.href).toString();
  }

  function prefetch(href) {
    if (saveData || !href) return;
    var url = absUrl(href);
    if (cache[url] && cache[url].prefetched) return;
    cache[url] = cache[url] || {};
    cache[url].prefetched = true;
    fetch(url, { credentials: "same-origin" }).then(function (res) {
      if (!res.ok) return;
      return res.text();
    }).then(function (html) {
      if (html) cache[url].html = html;
    }).catch(function () {});
    var id = toolFromHref(href);
    if (id && TOOLS[id]) {
      TOOLS[id].css.concat(TOOLS[id].js || []).concat(TOOLS[id].modules || []).forEach(function (src) {
        var link = document.createElement("link");
        link.rel = "prefetch";
        link.href = src;
        document.head.appendChild(link);
      });
    }
  }

  function loadCss(href) {
    if (cssLoaded[href]) return cssLoaded[href];
    cssLoaded[href] = new Promise(function (resolve, reject) {
      var existing = document.querySelector('link[data-tb-dock-css="' + href + '"]');
      if (existing) { resolve(); return; }
      var link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      link.setAttribute("data-tb-dock-css", href);
      link.onload = function () { resolve(); };
      link.onerror = function () { reject(new Error("css")); };
      document.head.appendChild(link);
    });
    return cssLoaded[href];
  }

  function loadScript(src, asModule) {
    return new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      script.src = src;
      script.async = false;
      if (asModule) script.type = "module";
      script.onload = function () {
        script.remove();
        resolve();
      };
      script.onerror = function () { reject(new Error("js")); };
      document.body.appendChild(script);
    });
  }

  function fetchHtml(path) {
    var url = absUrl(path);
    if (cache[url] && cache[url].html) return Promise.resolve(cache[url].html);
    return fetch(url, { credentials: "same-origin" }).then(function (res) {
      if (!res.ok) throw new Error("fetch");
      return res.text();
    }).then(function (html) {
      cache[url] = cache[url] || {};
      cache[url].html = html;
      return html;
    });
  }

  function extractMain(html) {
    var doc = new DOMParser().parseFromString(html, "text/html");
    var main = doc.querySelector("main#content") || doc.querySelector("main");
    if (!main) throw new Error("main");
    var clone = main.cloneNode(true);
    clone.removeAttribute("id");
    clone.querySelectorAll("script").forEach(function (el) { el.remove(); });
    return clone.innerHTML;
  }

  function setActiveRail(id) {
    rail.querySelectorAll(".tb-dock-btn").forEach(function (btn) {
      var match = btn.getAttribute("data-dock-tool") === id;
      btn.classList.toggle("is-active", match);
      if (btn.tagName === "A") {
        if (match) btn.setAttribute("aria-current", "page");
        else btn.removeAttribute("aria-current");
      }
    });
    var activeBtn = rail.querySelector(".tb-dock-btn.is-active");
    if (activeBtn && window.matchMedia && window.matchMedia("(max-width: 900px)").matches) {
      var left = activeBtn.offsetLeft - (rail.clientWidth - activeBtn.offsetWidth) / 2;
      rail.scrollTo({ left: Math.max(0, left), behavior: reduce ? "auto" : "smooth" });
    }
  }

  function syncChrome() {
    var nav = document.querySelector(".nav");
    var height = nav ? nav.getBoundingClientRect().bottom : 73;
    document.documentElement.style.setProperty("--tb-chrome-h", Math.max(0, Math.round(height)) + "px");
  }

  function showWorkspace() {
    syncChrome();
    document.body.classList.add("tb-docked");
    workspace.hidden = false;
    if (landing) landing.hidden = true;
    var close = document.querySelector(".tb-close");
    if (close) close.hidden = true;
    var hero = document.querySelector("#tfa-toolbox .hero.short");
    if (hero) hero.hidden = true;
  }

  function disposeActive() {
    if (typeof window.__tfaLightsDispose === "function") {
      try { window.__tfaLightsDispose(); } catch (err) {}
    }
  }

  function hideWorkspace() {
    disposeActive();
    document.body.classList.remove("tb-docked");
    workspace.hidden = true;
    host.innerHTML = "";
    host.removeAttribute("data-tool-id");
    if (landing) landing.hidden = false;
    var close = document.querySelector(".tb-close");
    if (close) close.hidden = false;
    var hero = document.querySelector("#tfa-toolbox .hero.short");
    if (hero) hero.hidden = false;
    active = "";
    setActiveRail("");
  }

  function mountTool(id, search) {
    var tool = TOOLS[id];
    if (!tool) return Promise.reject(new Error("tool"));
    opening = true;
    disposeActive();
    host.classList.add("is-loading");
    return fetchHtml(tool.path).then(function (html) {
      return Promise.all(tool.css.map(loadCss)).then(function () { return html; });
    }).then(function (html) {
      host.innerHTML = '<div class="tb-tool-scope" id="' + tool.bodyId + '">' + extractMain(html) + "</div>";
      host.setAttribute("data-tool-id", tool.bodyId);
      host.setAttribute("data-tool", id);
      if (search) host.setAttribute("data-tool-search", search);
      else host.removeAttribute("data-tool-search");
      showWorkspace();
      var chain = Promise.resolve();
      (tool.js || []).forEach(function (src) {
        chain = chain.then(function () { return loadScript(src, false); });
      });
      (tool.modules || []).forEach(function (src) {
        chain = chain.then(function () {
          moduleNonce += 1;
          var join = src.indexOf("?") === -1 ? "?" : "&";
          return loadScript(src + join + "dock=" + moduleNonce, true);
        });
      });
      return chain;
    }).then(function () {
      active = id;
      setActiveRail(id);
      showWorkspace();
      window.dispatchEvent(new Event("resize"));
      host.classList.remove("is-loading");
      host.classList.remove("is-enter");
      if (!reduce) {
        void host.offsetWidth;
        host.classList.add("is-enter");
      }
      opening = false;
      syncChrome();
      window.scrollTo(0, 0);
      if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
      requestAnimationFrame(function () {
        window.scrollTo(0, 0);
        if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
        if (window.TFAExperience && typeof window.TFAExperience.refresh === "function") {
          window.TFAExperience.refresh();
        }
      });
    }).catch(function () {
      opening = false;
      host.classList.remove("is-loading");
      window.location.href = tool.path + (search || "");
    });
  }

  function openTool(id, opts) {
    opts = opts || {};
    var tool = TOOLS[id];
    if (!tool) return;
    var search = opts.search || "";
    var url = "/" + tool.path + search;
    if (!opts.fromPop) {
      if (active) history.pushState({ tbDock: id }, "", url);
      else history.pushState({ tbDock: id }, "", url);
    }
    if (active === id && host.innerHTML && !search) {
      showWorkspace();
      setActiveRail(id);
      return;
    }
    mountTool(id, search);
  }

  function closeDock(opts) {
    opts = opts || {};
    if (!opts.fromPop) history.pushState({ tbDock: "" }, "", "/toolbox.html");
    hideWorkspace();
    window.scrollTo(0, 0);
    if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
  }

  function onClick(event) {
    if (event.defaultPrevented) return;
    if (event.button && event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var link = event.target.closest("a[href]");
    if (!link) return;
    var href = link.getAttribute("href") || "";
    var info = fileOf(href);
    var inScope = link.closest("#tfa-toolbox");
    if (!inScope) return;
    if (document.body.classList.contains("tb-docked") && (info.file === "toolbox.html" || href === "/toolbox.html" || href === "toolbox.html")) {
      event.preventDefault();
      closeDock();
      return;
    }
    var id = PATH_TO_ID[info.file] || "";
    if (!id) return;
    event.preventDefault();
    openTool(id, { search: info.search });
  }

  document.addEventListener("click", onClick);

  closeBtn.addEventListener("click", function () {
    closeDock();
  });

  window.addEventListener("popstate", function () {
    var info = fileOf(window.location.href);
    var id = PATH_TO_ID[info.file] || "";
    if (id) openTool(id, { fromPop: true, search: info.search });
    else closeDock({ fromPop: true });
  });

  function bindPrefetch(root) {
    if (!root) return;
    root.querySelectorAll("a[href]").forEach(function (link) {
      var href = link.getAttribute("href");
      if (!/\.html($|\?)/.test(href || "")) return;
      ["pointerenter", "touchstart", "focus"].forEach(function (ev) {
        link.addEventListener(ev, function () { prefetch(href); }, { passive: true });
      });
    });
  }

  bindPrefetch(document.getElementById("tb-stage"));
  bindPrefetch(document.querySelector(".tb-tools"));
  bindPrefetch(rail);
  syncChrome();
  window.addEventListener("resize", syncChrome);
  window.addEventListener("scroll", syncChrome, { passive: true });

  var boot = fileOf(window.location.href);
  if (PATH_TO_ID[boot.file]) {
    openTool(PATH_TO_ID[boot.file], { fromPop: true, search: boot.search });
  } else {
    history.replaceState({ tbDock: "" }, "", window.location.pathname + window.location.search);
  }
})();
