(function () {
  var board = document.querySelector("#how .path-board");
  var track = document.getElementById("path-road-track");
  var mobileSvg = document.querySelector("#how .path-road-mobile");
  var mobileTrack = document.querySelector("#how .path-road-mobile-track");
  var mobileCenter = document.querySelector("#how .path-road-mobile-center");
  var car = document.querySelector("#how .path-car");
  var steps = Array.prototype.slice.call(document.querySelectorAll("#how .path-step"));
  if (!board || !track || !car) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var mobile = window.matchMedia("(max-width: 640px)");
  var raf = 0;
  var started = 0;
  var lookup = [];
  var nodeProgress = [0.12, 0.38, 0.64, 0.9];
  var litState = [];
  function fmt(n) {
    return (Math.round(n * 10) / 10).toFixed(1);
  }
  function curve(c1x, c1y, c2x, c2y, x, y) {
    return " C" + fmt(c1x) + " " + fmt(c1y) + ", " + fmt(c2x) + " " + fmt(c2y) + ", " + fmt(x) + " " + fmt(y);
  }
  function buildMobileRoad() {
    if (!mobileSvg || !mobileTrack || !mobileCenter) return;
    var boardBox = board.getBoundingClientRect();
    var width = Math.max(1, Math.round(boardBox.width));
    var height = Math.max(1, Math.round(boardBox.height));
    var pad = 16;
    mobileSvg.setAttribute("viewBox", (-pad) + " " + (-pad) + " " + (width + pad * 2) + " " + (height + pad * 2));
    mobileSvg.setAttribute("preserveAspectRatio", "none");
    mobileSvg.style.left = (-pad) + "px";
    mobileSvg.style.top = (-pad) + "px";
    mobileSvg.style.width = (width + pad * 2) + "px";
    mobileSvg.style.height = (height + pad * 2) + "px";
    var nodes = Array.prototype.slice.call(board.querySelectorAll(".path-node"));
    var labels = Array.prototype.slice.call(board.querySelectorAll(".path-step h3"));
    if (nodes.length < 2) return;
    var circles = nodes.map(function (node) {
      var box = node.getBoundingClientRect();
      return {
        cx: box.left + box.width / 2 - boardBox.left,
        cy: box.top + box.height / 2 - boardBox.top,
        r: box.width / 2
      };
    });
    var labelLeft = labels.reduce(function (min, label) {
      return Math.min(min, label.getBoundingClientRect().left - boardBox.left);
    }, width);
    var strokeClear = 12;
    var minX = Math.max(-pad + strokeClear, strokeClear - boardBox.left + 4);
    var maxX = Math.min(width - strokeClear, labelLeft - 20);
    var outer = circles.map(function (circle, index) {
      var side = index % 2 === 0 ? 1 : -1;
      var outX = circle.cx + side * (circle.r + 12);
      if (side > 0) outX = Math.min(outX, maxX);
      else outX = Math.max(outX, minX);
      return { x: outX, y: circle.cy };
    });
    var first = circles[0];
    var last = circles[circles.length - 1];
    var lead = 14;
    var d = "M" + fmt(first.cx) + " " + fmt(first.cy);
    d += curve(first.cx + lead, first.cy, outer[0].x, outer[0].y - lead, outer[0].x, outer[0].y);
    for (var i = 0; i < outer.length - 1; i++) {
      var from = outer[i];
      var to = outer[i + 1];
      var dy = Math.max(22, Math.abs(to.y - from.y) * 0.5);
      d += curve(from.x, from.y + dy, to.x, to.y - dy, to.x, to.y);
    }
    d += curve(outer[outer.length - 1].x, last.cy + 8, last.cx - 8, last.cy, last.cx, last.cy);
    mobileTrack.setAttribute("d", d);
    mobileCenter.setAttribute("d", d);
  }
  function activeTrack() {
    return mobile.matches && mobileTrack && mobileTrack.getAttribute("d") ? mobileTrack : track;
  }
  var lookupToken = 0;
  function buildLookup(done) {
    var token = ++lookupToken;
    var path = activeTrack();
    var svg = path.ownerSVGElement;
    var len = path.getTotalLength();
    lookup = [];
    if (!len) {
      if (done) done();
      return;
    }
    var vb = svg.viewBox.baseVal;
    var count = 120;
    var points = [];
    var i = 0;
    function sampleChunk() {
      if (token !== lookupToken) return;
      var end = Math.min(count, i + 15);
      for (; i <= end; i++) points.push(path.getPointAtLength(len * (i / count)));
      if (i <= count) window.requestAnimationFrame(sampleChunk);
      else finishLookup();
    }
    function finishLookup() {
    if (token !== lookupToken) return;
    var svgBox = svg.getBoundingClientRect();
    var boardBox = board.getBoundingClientRect();
    var scaleX = vb.width ? svgBox.width / vb.width : 1;
    var scaleY = vb.height ? svgBox.height / vb.height : 1;
    for (var p = 0; p < points.length; p++) {
      var sample = points[p];
      var prev = points[Math.max(0, p - 1)];
      var next = points[Math.min(points.length - 1, p + 1)];
      lookup.push({
        x: (sample.x - vb.x) * scaleX + (svgBox.left - boardBox.left),
        y: (sample.y - vb.y) * scaleY + (svgBox.top - boardBox.top),
        angle: Math.atan2((next.y - prev.y) * scaleY, (next.x - prev.x) * scaleX) * 180 / Math.PI
      });
    }
    var nodes = Array.prototype.slice.call(board.querySelectorAll(".path-node"));
    var nodeBoxes = nodes.map(function (node) { return node.getBoundingClientRect(); });
    nodeProgress = nodeBoxes.map(function (box) {
      var cx = box.left + box.width / 2 - boardBox.left;
      var cy = box.top + box.height / 2 - boardBox.top;
      var best = 0;
      var bestDist = Infinity;
      for (var s = 0; s < lookup.length; s++) {
        var dx = lookup[s].x - cx;
        var dy = lookup[s].y - cy;
        var dist2 = dx * dx + dy * dy;
        if (dist2 < bestDist) {
          bestDist = dist2;
          best = s / (lookup.length - 1);
        }
      }
      return best;
    });
    for (var n = 1; n < nodeProgress.length; n++) {
      if (!(nodeProgress[n] > nodeProgress[n - 1] + 0.02)) {
        nodeProgress = [0.12, 0.38, 0.64, 0.9];
        break;
      }
    }
    litState = [];
    if (done) done();
    }
    sampleChunk();
  }
  function lightSteps(progress) {
    for (var i = 0; i < steps.length; i++) {
      var lit = progress + 0.012 >= nodeProgress[i] ? 1 : 0;
      if (litState[i] === lit) continue;
      litState[i] = lit;
      steps[i].classList.toggle("is-lit", lit === 1);
    }
  }
  function place(progress) {
    if (!lookup.length) return;
    var wrapped = progress >= 1 ? 1 : progress % 1;
    if (wrapped < 0) wrapped += 1;
    var scaled = wrapped * (lookup.length - 1);
    var index = Math.min(lookup.length - 2, Math.floor(scaled));
    var frac = scaled - index;
    var from = lookup[index];
    var to = lookup[index + 1];
    var delta = to.angle - from.angle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    var x = from.x + (to.x - from.x) * frac;
    var y = from.y + (to.y - from.y) * frac;
    var angle = from.angle + delta * frac;
    car.style.transform = "translate(" + x + "px," + y + "px) rotate(" + angle + "deg)";
    lightSteps(wrapped);
  }
  var section = document.getElementById("how") || board;
  var inView = !("IntersectionObserver" in window);
  var pageHidden = document.visibilityState === "hidden";
  var elapsed = 0;
  var lastNow = 0;
  function canRun() {
    return inView && !pageHidden && !reduce.matches;
  }
  function tick(now) {
    if (!canRun()) {
      raf = 0;
      lastNow = 0;
      return;
    }
    if (!lastNow) lastNow = now;
    elapsed += now - lastNow;
    lastNow = now;
    place((elapsed / 9000) % 1);
    raf = window.requestAnimationFrame(tick);
  }
  function pauseLoop() {
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
    lastNow = 0;
  }
  function resumeLoop() {
    if (raf || !canRun()) return;
    lastNow = 0;
    raf = window.requestAnimationFrame(tick);
  }
  var built = false;
  var rebuildQueued = false;
  var builtWidth = 0;
  var builtHeight = 0;
  var building = false;
  function sectionNear() {
    var box = section.getBoundingClientRect();
    return box.bottom > -240 && box.top < window.innerHeight + 240;
  }
  function start() {
    var boardBox = board.getBoundingClientRect();
    var nextWidth = Math.round(boardBox.width);
    var nextHeight = Math.round(boardBox.height);
    if ((built || building) && nextWidth === builtWidth && nextHeight === builtHeight) return;
    builtWidth = nextWidth;
    builtHeight = nextHeight;
    building = true;
    pauseLoop();
    if (mobile.matches) buildMobileRoad();
    buildLookup(function () {
      building = false;
      built = true;
      if (reduce.matches) {
        place(1);
        for (var i = 0; i < steps.length; i++) {
          litState[i] = 1;
          steps[i].classList.add("is-lit");
        }
        return;
      }
      if (canRun()) resumeLoop();
      else place((elapsed / 9000) % 1);
    });
  }
  function scheduleRebuild() {
    if (rebuildQueued) return;
    rebuildQueued = true;
    window.requestAnimationFrame(function () {
      rebuildQueued = false;
      if (!built && !sectionNear()) return;
      start();
    });
  }
  var watching = false;
  function watchRoad() {
    if (watching) return;
    watching = true;
    if ("IntersectionObserver" in window) {
      var buildObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) scheduleRebuild();
        });
      }, { rootMargin: "240px", threshold: 0 });
      buildObserver.observe(section);
    } else {
      scheduleRebuild();
    }
  }
  if (window.__tfaCssReady) watchRoad();
  else {
    document.addEventListener("tfa-css-ready", watchRoad, { once: true });
    window.setTimeout(watchRoad, 4000);
  }
  window.addEventListener("resize", scheduleRebuild);
  document.addEventListener("tfa-css-ready", function () {
    built = false;
    builtWidth = 0;
    builtHeight = 0;
    scheduleRebuild();
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(scheduleRebuild);
  if (reduce.addEventListener) reduce.addEventListener("change", scheduleRebuild);
  if (mobile.addEventListener) mobile.addEventListener("change", scheduleRebuild);
  document.addEventListener("visibilitychange", function () {
    pageHidden = document.visibilityState === "hidden";
    if (pageHidden) pauseLoop();
    else resumeLoop();
  });
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        inView = entry.isIntersecting;
        if (inView) resumeLoop();
        else pauseLoop();
      });
    }, { rootMargin: "100px", threshold: 0 });
    observer.observe(section);
  }
})();
