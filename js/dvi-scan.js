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

  function jumpToItem(id) {
    if (!id) return;
    if (location.hash === "#" + id) {
      if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
    }
    location.hash = id;
  }

  function renderReadout(root, finding) {
    var box = root.querySelector("[data-dvi-scan-readout]");
    if (!box || !finding) return;
    var mode = root.getAttribute("data-mode") || "preview";
    var action = mode === "sample"
      ? '<button class="dvi-scan-link" type="button" data-dvi-scan-jump="' + finding.item + '">Jump to item ↓</button>'
      : '<a class="dvi-scan-link" href="/sample-inspection.html#' + finding.item + '">Open sample report →</a>';
    box.innerHTML =
      '<span class="dvi-scan-badge is-' + finding.status + '">' + finding.badge + "</span>" +
      '<p class="dvi-scan-name">' + finding.name + "</p>" +
      '<p class="dvi-scan-note">' + finding.note + "</p>" +
      action;
    var jump = box.querySelector("[data-dvi-scan-jump]");
    if (jump) {
      jump.addEventListener("click", function () {
        jumpToItem(jump.getAttribute("data-dvi-scan-jump"));
      });
    }
  }

  function bind(root) {
    var dots = Array.prototype.slice.call(root.querySelectorAll(".dvi-scan-dot"));
    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        var key = dot.getAttribute("data-finding");
        var finding = FINDINGS[key];
        if (!finding) return;
        dots.forEach(function (other) {
          other.setAttribute("aria-pressed", other === dot ? "true" : "false");
        });
        renderReadout(root, finding);
        if ((root.getAttribute("data-mode") || "") === "sample") {
          var target = document.getElementById(finding.item);
          if (target) {
            target.classList.add("is-flash");
            window.setTimeout(function () { target.classList.remove("is-flash"); }, 2200);
          }
        }
      });
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-dvi-scan]"), bind);
})();
