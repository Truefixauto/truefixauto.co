/* Apply full homepage CSS after first paint, one sheet at a time. CSP-safe. */
(function () {
  var links = document.querySelectorAll("link[data-async-css]");
  var i = 0;
  function next() {
    if (i >= links.length) return;
    var link = links[i++];
    link.rel = "stylesheet";
    link.removeAttribute("as");
    if (i < links.length) {
      if (window.requestIdleCallback) window.requestIdleCallback(next, { timeout: 400 });
      else window.setTimeout(next, 0);
    }
  }
  function start() {
    if (window.requestAnimationFrame) {
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(next);
      });
    } else {
      next();
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
