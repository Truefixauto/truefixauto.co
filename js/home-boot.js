/* Start homepage scripts after load, so they stay off the LCP path. */
(function () {
  var sources = [
    "js/eggs.js?v=2",
    "js/forms-down.js?v=4",
    "js/lite-mode.js?v=2",
    "js/search-hint.js?v=6",
    "js/site-shared.js?v=30",
    "js/search-boot.js?v=6",
    "js/garage-club.js?v=27",
    "js/stats-idle.js?v=1",
    "js/site.js?v=55",
    "js/home-road.js?v=1",
    "js/home-idle.js?v=2"
  ];
  var index = 0;
  var started = false;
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
    if (document.querySelector("script[data-tfa-load-css]")) return;
    var script = document.createElement("script");
    script.src = "js/load-css.js?v=7";
    script.setAttribute("data-tfa-load-css", "1");
    document.body.appendChild(script);
  }
  function afterPaint() {
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(startCss);
    });
  }
  var img = document.querySelector("img.hero-shop");
  if (img && !img.complete) img.addEventListener("load", afterPaint, { once: true });
  else afterPaint();
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
})();
