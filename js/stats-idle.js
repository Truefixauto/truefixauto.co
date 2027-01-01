/* Load Google Analytics and Microsoft Clarity after window load and idle time. */
(function () {
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  var host = location.hostname;
  if (host !== "truefixauto.co" && host !== "www.truefixauto.co") return;
  if (navigator.webdriver) return;
  if (/HeadlessChrome|Playwright|Puppeteer|bot|crawl|spider|slurp|lighthouse|pagespeed|gtmetrix/i.test(navigator.userAgent || "")) return;
  if (location.search.indexOf("no_analytics=1") !== -1) return;

  function loadStats() {
    if (window.__tfaStatsLoaded) return;
    window.__tfaStatsLoaded = 1;
    var ga = document.createElement("script");
    ga.async = true;
    ga.src = "https://www.googletagmanager.com/gtag/js?id=G-QNPCPGHSTY";
    document.head.appendChild(ga);
    window.gtag("js", new Date());
    window.gtag("config", "G-QNPCPGHSTY");
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r);
      t.async = 1;
      t.src = "https://www.clarity.ms/tag/" + i;
      y = l.getElementsByTagName(r)[0];
      y.parentNode.insertBefore(t, y);
    })(window, document, "clarity", "script", "znkiz37swa");
  }

  function soon() {
    if ("requestIdleCallback" in window) requestIdleCallback(loadStats, { timeout: 2500 });
    else setTimeout(loadStats, 1200);
  }

  if (document.readyState === "complete") soon();
  else window.addEventListener("load", soon);
})();
