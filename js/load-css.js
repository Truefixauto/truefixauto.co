/* Apply full homepage CSS after the hero paints, one complete sheet at a time. */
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
  var index = 0;

  function applyNext() {
    if (index >= hrefs.length) {
      window.__tfaCssReady = true;
      document.dispatchEvent(new Event("tfa-css-ready"));
      return;
    }
    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = hrefs[index++];
    var advanced = false;
    function advance() {
      if (advanced) return;
      advanced = true;
      window.requestAnimationFrame(function () {
        window.setTimeout(applyNext, 0);
      });
    }
    link.addEventListener("load", advance, { once: true });
    link.addEventListener("error", advance, { once: true });
    window.setTimeout(advance, 2500);
    document.head.appendChild(link);
  }

  applyNext();
})();
