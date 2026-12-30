(function () {
  var FINDINGS = {
    oil: {
      status: "good",
      badge: "Good",
      name: "Engine oil and filter",
      note: "Full synthetic service completed · level at the full mark",
      item: "item-oil"
    },
    battery: {
      status: "monitor",
      badge: "Monitor",
      name: "Battery test",
      note: "395 CCA measured / 550 CCA rated · 12.3 V resting",
      item: "item-battery-test"
    },
    cabin: {
      status: "attention",
      badge: "Needs attention",
      name: "Cabin air filter",
      note: "Packed with Front Range dust and pine needles",
      item: "item-cabin-air-filter"
    },
    pads: {
      status: "attention",
      badge: "Needs attention",
      name: "Front brake pads",
      note: "3 mm inner / 4 mm outer",
      item: "item-front-brake-pads"
    }
  };

  function renderReadout(root, finding) {
    var box = root.querySelector("[data-dvi-scan-readout]");
    if (!box || !finding) return;
    box.innerHTML =
      '<span class="dvi-scan-badge is-' + finding.status + '">' + finding.badge + "</span>" +
      '<p class="dvi-scan-name">' + finding.name + "</p>" +
      '<p class="dvi-scan-note">' + finding.note + "</p>" +
      '<a class="dvi-scan-link" href="/sample-inspection.html#' + finding.item + '">Open sample report →</a>';
  }

  function activate(root, dots, dot) {
    var finding = FINDINGS[dot.getAttribute("data-finding")];
    if (!finding) return;
    dots.forEach(function (other) {
      other.setAttribute("aria-pressed", other === dot ? "true" : "false");
    });
    renderReadout(root, finding);
  }

  function nearestDot(art, dots, clientX, clientY) {
    var rect = art.getBoundingClientRect();
    var maxRadius = Math.max(26, Math.min(rect.width, rect.height) * 0.3);
    var best = null;
    var bestDist = Infinity;
    dots.forEach(function (dot) {
      var box = dot.getBoundingClientRect();
      var dx = clientX - (box.left + box.width / 2);
      var dy = clientY - (box.top + box.height / 2);
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < bestDist) {
        bestDist = dist;
        best = dot;
      }
    });
    if (!best || bestDist > maxRadius) return null;
    return best;
  }

  function bind(root) {
    var dots = Array.prototype.slice.call(root.querySelectorAll(".dvi-scan-dot"));
    var art = root.querySelector(".dvi-scan-art");
    dots.forEach(function (dot) {
      dot.addEventListener("click", function (event) {
        event.stopPropagation();
        activate(root, dots, dot);
      });
    });
    if (!art) return;
    art.addEventListener("click", function (event) {
      var nearest = nearestDot(art, dots, event.clientX, event.clientY);
      if (!nearest) return;
      activate(root, dots, nearest);
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-dvi-scan]"), bind);
})();
