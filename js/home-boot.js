/* Start homepage CSS after the hero paints, and below-fold scripts after load. */
(function () {
  var sources = [
    "js/stats-idle.js?v=1",
    "js/home-road.js?v=3",
    "js/home-idle.js?v=2"
  ];
  var index = 0;
  var started = false;
  var cssStarted = false;
  function next() {
    if (index >= sources.length) return;
    var script = document.createElement("script");
    script.src = sources[index++];
    script.onload = next;
    script.onerror = next;
    document.body.appendChild(script);
  }
  function start() {
    if (started) return;
    started = true;
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(next);
    });
  }
  function startCss() {
    if (cssStarted || document.querySelector("script[data-tfa-load-css]")) return;
    cssStarted = true;
    var script = document.createElement("script");
    script.src = "js/load-css.js?v=11";
    script.setAttribute("data-tfa-load-css", "1");
    document.body.appendChild(script);
  }
  function afterPaint() {
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(startCss);
    });
  }
  var img = document.querySelector("img.hero-shop");
  if (img && !img.complete) {
    img.addEventListener("load", afterPaint, { once: true });
    img.addEventListener("error", afterPaint, { once: true });
  } else {
    afterPaint();
  }
  window.setTimeout(startCss, 1800);
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
})();
