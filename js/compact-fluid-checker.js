(function () {
  if (window.__tfaCompactFluidChecker) return;
  window.__tfaCompactFluidChecker = true;

  var FLUIDS = {
    oil: { name: "Engine Oil", hash: "oil" },
    coolant: { name: "Coolant", hash: "coolant" },
    brake: { name: "Brake Fluid", hash: "brake" },
    trans: { name: "Automatic Transmission Fluid", hash: "trans" },
    steer: { name: "Power Steering Fluid", hash: "steer" },
    washer: { name: "Washer Fluid", hash: "washer" }
  };
  var VERDICT = { good: "Looks healthy", soon: "Check soon", stop: "Stop and call" };
  var TONE = { good: "good", soon: "soon", stop: "stop" };

  function bindTile(root) {
    var tip = root.querySelector("[data-cfc-tip]");
    root.querySelectorAll("[data-cfc-pin]").forEach(function (pin) {
      pin.addEventListener("click", function () {
        var on = pin.getAttribute("aria-pressed") !== "true";
        root.querySelectorAll("[data-cfc-pin]").forEach(function (other) {
          var active = on && other === pin;
          other.classList.toggle("is-on", active);
          other.setAttribute("aria-pressed", active ? "true" : "false");
        });
        if (!tip) return;
        if (!on) {
          tip.hidden = true;
          tip.textContent = "";
          return;
        }
        tip.hidden = false;
        tip.textContent = pin.getAttribute("aria-label") + ": " + (pin.getAttribute("data-tip") || "");
      });
    });
  }

  function bind(root) {
    if (root.hasAttribute("data-cfc-tile")) {
      bindTile(root);
      return;
    }
    var nameEl = root.querySelector("[data-cfc-name]");
    var cueEl = root.querySelector("[data-cfc-cue-name]");
    var verdictBox = root.querySelector("[data-cfc-verdict]");
    var badgeEl = root.querySelector("[data-cfc-badge]");
    var noteEl = root.querySelector("[data-cfc-note]");
    var fullLink = root.querySelector("[data-cfc-full]");
    var selected = root.getAttribute("data-fluid") || "oil";

    function clearSwatches() {
      root.querySelectorAll("[data-cfc-swatch]").forEach(function (btn) {
        btn.classList.remove("is-on");
      });
      if (verdictBox) verdictBox.hidden = true;
    }

    function selectFluid(id) {
      var info = FLUIDS[id];
      if (!info) return;
      selected = id;
      root.setAttribute("data-fluid", id);
      root.setAttribute("data-fluid-hash", info.hash);
      if (nameEl) nameEl.textContent = info.name;
      if (cueEl) cueEl.textContent = info.name;
      if (fullLink) fullLink.setAttribute("href", "/fluid-check-guide.html#" + info.hash);
      root.querySelectorAll("[data-cfc-pin]").forEach(function (pin) {
        var on = pin.getAttribute("data-cfc-pin") === id;
        pin.classList.toggle("is-on", on);
        pin.setAttribute("aria-pressed", on ? "true" : "false");
      });
      root.querySelectorAll("[data-cfc-group]").forEach(function (group) {
        group.hidden = group.getAttribute("data-cfc-group") !== id;
      });
      clearSwatches();
    }

    function selectSwatch(btn) {
      var group = btn.closest("[data-cfc-group]");
      if (!group || group.hidden) return;
      group.querySelectorAll("[data-cfc-swatch]").forEach(function (el) {
        el.classList.toggle("is-on", el === btn);
      });
      var verdict = btn.getAttribute("data-verdict") || "soon";
      var note = btn.getAttribute("data-note") || "";
      if (badgeEl) {
        badgeEl.textContent = VERDICT[verdict] || "Check soon";
        badgeEl.setAttribute("data-tone", TONE[verdict] || "soon");
      }
      if (noteEl) noteEl.textContent = note;
      if (verdictBox) verdictBox.hidden = false;
    }

    root.querySelectorAll("[data-cfc-pin]").forEach(function (pin) {
      pin.addEventListener("click", function () {
        selectFluid(pin.getAttribute("data-cfc-pin"));
      });
    });
    root.querySelectorAll("[data-cfc-swatch]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectSwatch(btn);
      });
    });

    selectFluid(selected);
  }

  function start() {
    document.querySelectorAll("[data-compact-fluid-checker]").forEach(function (root) {
      if (root.hasAttribute("data-cfc-lazy") && "IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            io.disconnect();
            bind(root);
          });
        }, { rootMargin: "160px" });
        io.observe(root);
        return;
      }
      bind(root);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
