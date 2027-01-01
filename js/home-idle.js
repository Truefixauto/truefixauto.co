/* Load below-the-fold homepage scripts after window load and idle time. */
(function () {
  var sources = [
    "js/toolbox-chest.js?v=6",
    "js/toolbox-community.js?v=12",
    "js/toolbox-mobile.js?v=3",
    "js/home-symptoms.js?v=2",
    "js/dvi-scan.js?v=4",
    "js/scroll-reveal.js?v=5"
  ];
  var index = 0;
  function loadNext() {
    if (index >= sources.length) return;
    var script = document.createElement("script");
    script.src = sources[index++];
    script.defer = true;
    script.onload = loadNext;
    script.onerror = loadNext;
    document.body.appendChild(script);
  }
  function start() {
    if ("requestIdleCallback" in window) requestIdleCallback(loadNext, { timeout: 1600 });
    else setTimeout(loadNext, 400);
  }
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
})();
