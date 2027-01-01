/* Apply full homepage CSS after the hero paints, one complete sheet at a time. */
(function () {
  var hrefs = [
    "css/site.css?v=140",
    "css/site-shared.css?v=23",
    "css/site-search.css?v=5",
    "css/toolbox.css?v=27",
    "css/toolbox-community.css?v=16",
    "css/dvi-scan.css?v=5",
    "css/scroll-reveal.css?v=5"
  ];
  var index = 0;
  var faces = [
    ["Barlow", "400", "/fonts/barlow-400.woff2?v=2"],
    ["Barlow", "600", "/fonts/barlow-600.woff2?v=2"],
    ["Barlow Condensed", "600", "/fonts/barlow-condensed-600.woff2?v=2"],
    ["Barlow Condensed", "700", "/fonts/barlow-condensed-700.woff2?v=2"]
  ];

  function loadFaces(done) {
    if (!window.FontFace || !document.fonts) {
      done();
      return;
    }
    var pending = faces.map(function (face) {
      var font = new FontFace(face[0], "url(" + face[2] + ")", { weight: face[1], style: "normal", display: "swap" });
      return font.load().then(function (loaded) {
        document.fonts.add(loaded);
      }).catch(function () {});
    });
    Promise.all(pending).then(done, done);
  }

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

  loadFaces(applyNext);
})();
