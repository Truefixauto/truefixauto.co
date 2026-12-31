(function () {
  if (window.__tfaCompactEngineAirFilterGuide) return;
  window.__tfaCompactEngineAirFilterGuide = true;

  var STEPS = [
    { title: "Park, set the brake, and shut the engine off", copy: "Park on level ground, set the parking brake, and shut the engine off. Let the bay cool enough to touch." },
    { title: "Find the black intake airbox", copy: "Look for a black plastic box with a wide intake tube running toward the engine. Trace that tube if the box is hard to spot." },
    { title: "Release the clips or screws on the lid", copy: "Flip the spring clips or loosen the lid screws. Do not pry a lid that will not open. Look for a hidden fastener first." },
    { title: "Lift out the old filter and note which way it sat", copy: "Raise the lid and lift the old filter straight out. Note the rubber seal and any corner notch so the new one goes in the same way." },
    { title: "Wipe leaves and grit out of the housing", copy: "Wipe or vacuum leaves and grit from the bottom of the airbox. Keep debris out of the tube that leads to the engine." },
    { title: "Seat the new filter flat and close every clip", copy: "Drop the new filter in the same direction. Run a finger around the seal so no corner rides up, then close every clip or screw." },
    { title: "Start the engine and listen for a sealed box", copy: "Start the engine and listen. A rattle or whistle at the airbox means the lid is not seated. Shut it off and reseat the lid." }
  ];

  function bind(root) {
    var eyebrow = root.querySelector("[data-ceaf-eyebrow]");
    var stage = root.querySelector("[data-ceaf-stage]");
    var title = root.querySelector("[data-ceaf-title]");
    var copy = root.querySelector("[data-ceaf-copy]");
    var back = root.querySelector("[data-ceaf-back]");
    var next = root.querySelector("[data-ceaf-next]");
    var step = 0;
    var total = STEPS.length;

    function hideCar() {
      root.querySelectorAll(".tfa-drive, #tfa-drive").forEach(function (el) {
        el.remove();
      });
    }

    function render() {
      var item = STEPS[step];
      if (eyebrow) eyebrow.textContent = "TRUEFIX GUIDE · STEP " + (step + 1) + " OF " + total;
      if (title) title.textContent = item.title;
      if (copy) copy.textContent = item.copy;
      if (stage && window.TFAGuideScenes) stage.innerHTML = window.TFAGuideScenes.render(step + 1);
      if (back) back.disabled = step < 1;
      if (next) next.disabled = step >= total - 1;
      hideCar();
    }

    if (back) {
      back.addEventListener("click", function () {
        if (step > 0) step -= 1;
        render();
      });
    }
    if (next) {
      next.addEventListener("click", function () {
        if (step < total - 1) step += 1;
        render();
      });
    }

    render();
  }

  function start() {
    document.querySelectorAll("[data-compact-engine-air-filter-guide]").forEach(bind);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
