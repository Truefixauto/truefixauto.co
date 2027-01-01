/* Apply full homepage CSS after the hero image has painted. CSP-safe. */
(function () {
  var hrefs = [
    "css/site.css?v=140",
    "css/site-shared.css?v=22",
    "css/site-search.css?v=5",
    "css/toolbox.css?v=27",
    "css/toolbox-community.css?v=16",
    "css/dvi-scan.css?v=5",
    "css/scroll-reveal.css?v=5"
  ];
  var links = Array.prototype.slice.call(document.querySelectorAll("link[data-async-css]"));
  if (!links.length) {
    hrefs.forEach(function (href) {
      var link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      link.setAttribute("data-async-css", "");
      document.head.appendChild(link);
      links.push(link);
    });
  }
  var index = 0;
  var started = false;

  function applyNext() {
    if (index >= links.length) {
      window.__tfaCssReady = true;
      document.dispatchEvent(new Event("tfa-css-ready"));
      return;
    }
    var link = links[index++];
    var advanced = false;
    function advance() {
      if (advanced) return;
      advanced = true;
      if (window.requestIdleCallback) window.requestIdleCallback(applyNext, { timeout: 600 });
      else window.setTimeout(applyNext, 32);
    }
    if (link.rel === "stylesheet" && link.sheet) {
      advance();
      return;
    }
    link.addEventListener("load", advance, { once: true });
    link.addEventListener("error", advance, { once: true });
    link.rel = "stylesheet";
    link.removeAttribute("as");
    window.setTimeout(advance, 1500);
  }

  function afterHeroPaint() {
    if (started) return;
    started = true;
    if (window.requestAnimationFrame) {
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(applyNext);
      });
    } else {
      applyNext();
    }
  }

  function start() {
    var img = document.querySelector("img.hero-shop");
    if (img && !img.complete) {
      img.addEventListener("load", afterHeroPaint, { once: true });
      img.addEventListener("error", afterHeroPaint, { once: true });
      window.setTimeout(afterHeroPaint, 2500);
    } else {
      afterHeroPaint();
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
