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
  var beacons = Array.prototype.slice.call(stage.querySelectorAll(".tb-beacon"));
  var waveTools = [
    { beacon: 2, name: "Code Lookup" },
    { beacon: 3, name: "VIN Validator" },
    { beacon: 4, name: "Sample Inspection" },
    { beacon: 1, name: "Warning Lights" },
    { beacon: 5, name: "Fluid Check Guide" },
    { beacon: 6, name: "What's due on my car?" },
    { beacon: 7, name: "Recall Checker" },
    { beacon: 8, name: "Is It Safe to Drive?" }
  ];
  var waveOrder = waveTools.map(function (tool) {
    return stage.querySelector(".tb-beacon-" + tool.beacon);
  }).filter(Boolean);
  var labelLinks = document.querySelectorAll(".tb-tools a[data-tool-name]");
  var hitLinks = stage.querySelectorAll(".tb-hit[data-tool-name]");
  var waveIndex = 0;
  var waveTimer = 0;
  var wavePaused = false;
  var resumeTimer = 0;
  var scroller = document.getElementById("tb-bench-scroll");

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

  function chestSrc() {
    var img = stage.querySelector("img");
    return img ? (img.currentSrc || img.src) : "";
  }

  function paintWaveCrop(hit) {
    var src = chestSrc();
    if (!src || !hit) return;
    hit.style.backgroundImage = "url('" + src.replace(/'/g, "%27") + "')";
    hit.style.backgroundSize = stage.clientWidth + "px " + stage.clientHeight + "px";
    hit.style.backgroundPosition = (-hit.offsetLeft) + "px " + (-hit.offsetTop) + "px";
  }

  function clearWaveCrop(hit) {
    hit.style.backgroundImage = "";
    hit.style.backgroundSize = "";
    hit.style.backgroundPosition = "";
  }

  function clearWave() {
    beacons.forEach(function (beacon) { beacon.classList.remove("is-wave"); });
    hitLinks.forEach(function (hit) {
      hit.classList.remove("is-wave");
      clearWaveCrop(hit);
    });
    labelLinks.forEach(function (link) { link.classList.remove("is-wave"); });
  }

  function showWave() {
    if (!waveOrder.length) return;
    clearWave();
    var tool = waveTools[waveIndex % waveTools.length];
    var beacon = stage.querySelector(".tb-beacon-" + tool.beacon);
    if (beacon) beacon.classList.add("is-wave");
    hitLinks.forEach(function (hit) {
      if (hit.getAttribute("data-tool-name") === tool.name) {
        paintWaveCrop(hit);
        hit.classList.add("is-wave");
      }
    });
    labelLinks.forEach(function (link) {
      if (link.getAttribute("data-tool-name") === tool.name) link.classList.add("is-wave");
    });
    waveIndex += 1;
  }

  function pauseWave() {
    wavePaused = true;
    if (resumeTimer) clearTimeout(resumeTimer);
    resumeTimer = 0;
  }

  function resumeWaveSoon() {
    if (resumeTimer) clearTimeout(resumeTimer);
    resumeTimer = setTimeout(function () {
      wavePaused = false;
      resumeTimer = 0;
    }, 2200);
  }

  function tickWave() {
    if (!wavePaused && !reduce) showWave();
    waveTimer = setTimeout(tickWave, 2000);
  }

  if (waveOrder.length && !reduce) {
    stage.classList.add("is-wave-ready");
    showWave();
    waveTimer = setTimeout(tickWave, 2000);
    stage.addEventListener("pointerenter", pauseWave);
    stage.addEventListener("pointerleave", resumeWaveSoon);
    stage.addEventListener("pointerdown", pauseWave);
    stage.addEventListener("focusin", pauseWave);
    stage.addEventListener("focusout", resumeWaveSoon);
    stage.addEventListener("touchstart", pauseWave, { passive: true });
    stage.addEventListener("touchend", resumeWaveSoon, { passive: true });
    if (scroller) {
      scroller.addEventListener("scroll", function () {
        pauseWave();
        resumeWaveSoon();
      }, { passive: true });
    }
  }
})();
