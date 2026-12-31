(function () {
  var root = document.getElementById("home-symptom");
  if (!root) return;

  var ANSWERS = {
    dash: {
      copy: "A dash light is the car asking for a check. Decode the symbol first, and if it is the check-engine light we can test the stored code.",
      href: "warning-lights.html",
      label: "Open Warning Lights",
      extraHref: "check-engine-light-colorado-springs.html",
      extraLabel: "Check Engine Light"
    },
    brake: {
      copy: "A squeal, grind, or scrape when you slow down is worth a look. TrueFix offers a free brake inspection so you can see the pads and rotors.",
      href: "brake-repair-colorado-springs.html",
      label: "Open Brakes",
      extraHref: "#trust",
      extraLabel: "Free Brake Inspection"
    },
    heat: {
      copy: "No heat from the vents often comes from low coolant, a thermostat stuck open, a clogged heater core, or a blend door or actuator that will not move. Low coolant can also let the engine overheat, so the cooling system is worth a check.",
      href: "car-heater-repair-colorado-springs.html",
      label: "Open Heater Repair",
      extraHref: "checking-coolant.html",
      extraLabel: "Checking Coolant"
    },
    start: {
      copy: "If the car will not crank or start, the battery, starter, or a safety switch is often involved. Check whether it is safe to keep trying, then we can test starting and charging.",
      href: "battery-replacement-colorado-springs.html",
      label: "Open Battery and Starting",
      extraHref: "is-it-safe-to-drive.html",
      extraLabel: "Safe to Drive"
    }
  };

  var pills = Array.prototype.slice.call(root.querySelectorAll("[data-symptom]"));
  var panel = document.getElementById("home-symptom-answer");
  var copyEl = document.getElementById("home-symptom-copy");
  var jump = document.getElementById("home-symptom-jump");
  var extra = document.getElementById("home-symptom-extra");
  var active = "";

  function paint(id) {
    var item = ANSWERS[id];
    if (!item || !panel || !copyEl || !jump) return;
    active = id;
    pills.forEach(function (btn) {
      var on = btn.getAttribute("data-symptom") === id;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.classList.toggle("is-on", on);
    });
    copyEl.textContent = item.copy;
    jump.href = item.href;
    jump.textContent = item.label;
    if (extra) {
      if (item.extraHref) {
        extra.hidden = false;
        extra.href = item.extraHref;
        extra.textContent = item.extraLabel;
      } else {
        extra.hidden = true;
        extra.removeAttribute("href");
        extra.textContent = "";
      }
    }
    panel.hidden = false;
  }

  pills.forEach(function (btn) {
    btn.addEventListener("click", function () {
      paint(btn.getAttribute("data-symptom"));
    });
    btn.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft" && event.key !== "Home" && event.key !== "End") return;
      event.preventDefault();
      var index = pills.indexOf(btn);
      if (event.key === "Home") index = 0;
      else if (event.key === "End") index = pills.length - 1;
      else if (event.key === "ArrowRight") index = (index + 1) % pills.length;
      else index = (index - 1 + pills.length) % pills.length;
      pills[index].focus();
      paint(pills[index].getAttribute("data-symptom"));
    });
  });
})();
