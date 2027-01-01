/* Start homepage scripts after the hero image has painted, so they stay off the LCP path. */
(function () {
  var sources = [
    "js/load-css.js?v=3",
    "js/stats-idle.js?v=1",
    "js/site.js?v=55",
    "js/home-idle.js?v=2"
  ];
  var started = false;
  function inject() {
    if (started) return;
    started = true;
    sources.forEach(function (src) {
      var script = document.createElement("script");
      script.src = src;
      script.defer = true;
      document.body.appendChild(script);
    });
  }
  function afterPaint() {
    var mark = function () {
      window.__tfaHeroPainted = true;
      document.dispatchEvent(new Event("tfa-hero-painted"));
      inject();
    };
    if (window.requestAnimationFrame) {
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(mark);
      });
    } else {
      mark();
    }
  }
  function start() {
    var img = document.querySelector("img.hero-shop");
    if (img && !img.complete) {
      img.addEventListener("load", afterPaint, { once: true });
      img.addEventListener("error", afterPaint, { once: true });
      window.setTimeout(afterPaint, 1800);
    } else {
      afterPaint();
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
