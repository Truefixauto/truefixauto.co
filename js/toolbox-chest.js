(function () {
  var stage = document.getElementById("tb-stage");
  if (!stage) return;

  var hits = stage.querySelectorAll(".tb-hit");
  var spot = stage.querySelector(".tb-spot");
  var sheen = stage.querySelector(".tb-sheen");
  var readout = document.getElementById("tb-readout");
  var idle = readout ? readout.textContent : "Tap a tool on the chest";
  var hoverOk = window.matchMedia && window.matchMedia("(hover: hover)").matches;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var raf = 0;
  var pendingX = 50;
  var pendingY = 40;

  function setReadout(text) {
    if (!readout) return;
    readout.textContent = text || idle;
    readout.classList.toggle("is-live", !!text);
  }

  function placeSpot(hit) {
    if (!spot || !hit) return;
    var sr = stage.getBoundingClientRect();
    var hr = hit.getBoundingClientRect();
    var x = ((hr.left + hr.width / 2) - sr.left) / sr.width * 100;
    var y = ((hr.top + hr.height / 2) - sr.top) / sr.height * 100;
    var w = Math.max(18, hr.width / sr.width * 100 + 10);
    var h = Math.max(18, hr.height / sr.height * 100 + 12);
    spot.style.setProperty("--tb-spot-x", x.toFixed(2) + "%");
    spot.style.setProperty("--tb-spot-y", y.toFixed(2) + "%");
    spot.style.setProperty("--tb-spot-w", w.toFixed(2) + "%");
    spot.style.setProperty("--tb-spot-h", h.toFixed(2) + "%");
    spot.classList.add("is-on");
    stage.classList.add("is-lit");
  }

  function clearSpot() {
    if (spot) spot.classList.remove("is-on");
    stage.classList.remove("is-lit");
    setReadout("");
  }

  function applySheen() {
    raf = 0;
    stage.style.setProperty("--tb-sheen-x", pendingX.toFixed(2) + "%");
    stage.style.setProperty("--tb-sheen-y", pendingY.toFixed(2) + "%");
  }

  hits.forEach(function (hit) {
    hit.addEventListener("pointerenter", function () {
      placeSpot(hit);
      setReadout(hit.getAttribute("data-tool-name") || hit.getAttribute("aria-label") || "");
    });
    hit.addEventListener("focus", function () {
      placeSpot(hit);
      setReadout(hit.getAttribute("data-tool-name") || hit.getAttribute("aria-label") || "");
    });
    hit.addEventListener("pointerleave", function () {
      if (stage.contains(document.activeElement) && document.activeElement.classList.contains("tb-hit")) return;
      clearSpot();
    });
    hit.addEventListener("blur", function () {
      clearSpot();
    });
    hit.addEventListener("pointerdown", function () {
      hit.classList.add("is-press");
      placeSpot(hit);
      setReadout(hit.getAttribute("data-tool-name") || hit.getAttribute("aria-label") || "");
    });
    hit.addEventListener("pointerup", function () {
      hit.classList.remove("is-press");
    });
    hit.addEventListener("pointercancel", function () {
      hit.classList.remove("is-press");
    });
  });

  stage.addEventListener("pointerleave", function () {
    if (!stage.contains(document.activeElement)) clearSpot();
    stage.classList.remove("is-sheen");
  });

  if (hoverOk && sheen && !reduce) {
    stage.addEventListener("pointermove", function (event) {
      var rect = stage.getBoundingClientRect();
      pendingX = ((event.clientX - rect.left) / rect.width) * 100;
      pendingY = ((event.clientY - rect.top) / rect.height) * 100;
      stage.classList.add("is-sheen");
      if (!raf) raf = requestAnimationFrame(applySheen);
    });
  }
})();
