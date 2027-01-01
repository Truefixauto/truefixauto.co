/* Load below-the-fold homepage scripts after load, one at a time, when idle. */
(function () {
  var sources = [
    "js/toolbox-chest.js?v=6",
    "js/toolbox-community.js?v=12",
    "js/toolbox-mobile.js?v=3",
    "js/home-symptoms.js?v=2",
    "js/scroll-reveal.js?v=5",
    "js/dvi-scan.js?v=4"
  ];
  var index = 0;
  function loadNext() {
    if (index >= sources.length) return;
    var script = document.createElement("script");
    script.src = sources[index++];
    script.defer = true;
    script.onload = scheduleNext;
    script.onerror = scheduleNext;
    document.body.appendChild(script);
  }
  function scheduleNext() {
    if (index >= sources.length) return;
    if ("requestIdleCallback" in window) requestIdleCallback(loadNext, { timeout: 900 });
    else setTimeout(loadNext, 48);
  }
  function start() {
    if ("requestIdleCallback" in window) requestIdleCallback(loadNext, { timeout: 2200 });
    else setTimeout(loadNext, 500);
  }
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
})();
