(function () {
  if (window.__tfaCompactServiceGuide) return;
  window.__tfaCompactServiceGuide = true;

  var GUIDES = {
    "engine-air-filter": [
      { title: "Park, set the brake, and shut the engine off", copy: "Park on level ground, set the parking brake, and shut the engine off. Let the bay cool enough to touch." },
      { title: "Find the black intake airbox", copy: "Look for a black plastic box with a wide intake tube running toward the engine. Trace that tube if the box is hard to spot." },
      { title: "Release the clips or screws on the lid", copy: "Flip the spring clips or loosen the lid screws. Do not pry a lid that will not open. Look for a hidden fastener first." },
      { title: "Lift out the old filter and note which way it sat", copy: "Raise the lid and lift the old filter straight out. Note the rubber seal and any corner notch so the new one goes in the same way." },
      { title: "Wipe leaves and grit out of the housing", copy: "Wipe or vacuum leaves and grit from the bottom of the airbox. Keep debris out of the tube that leads to the engine." },
      { title: "Seat the new filter flat and close every clip", copy: "Drop the new filter in the same direction. Run a finger around the seal so no corner rides up, then close every clip or screw." },
      { title: "Start the engine and listen for a sealed box", copy: "Start the engine and listen. A rattle or whistle at the airbox means the lid is not seated. Shut it off and reseat the lid." }
    ],
    "cabin-air-filter": [
      { title: "Check the owner's manual for the filter location", copy: "Look up the cabin filter in the owner's manual. Most sit behind the glove box or under the passenger-side cowl." },
      { title: "Empty the glove box or clear the cowl cover", copy: "Empty the glove box, or clear leaves from the cowl, so you can reach the filter door." },
      { title: "Open the filter door with the engine off", copy: "Unclip the cover. Do not force plastic tabs. If the door is not there, stop and check the manual again." },
      { title: "Slide the old filter out and note the airflow arrow", copy: "Slide the old filter out. Note which way the airflow arrow points so the new one goes in the same direction." },
      { title: "Clear leaves and dust from the housing", copy: "Wipe or vacuum leaves and dust from the tray so the new filter can sit flat." },
      { title: "Slide the new filter in with the arrow matching", copy: "Slide the new filter in with the airflow arrow matching the old one. Seat it fully in the tray." },
      { title: "Close the cover and run the fan on high", copy: "Close the cover fully, then run the fan on high. Weak air or a loose cover means reseat the filter and the door." }
    ],
    "brake-fluid": [
      { title: "Park level, set the brake, and shut the engine off", copy: "Park on level ground, set the parking brake, and shut the engine off." },
      { title: "Find the small reservoir on the firewall", copy: "Look on the driver-side firewall for a small tank above the master cylinder. The cap is often marked with the DOT spec." },
      { title: "Wipe the cap and read MIN and MAX through the tank", copy: "Wipe the cap. Read MIN and MAX through the plastic. Leave the cap shut if the marks are visible." },
      { title: "Check the color through the plastic", copy: "Pale or light amber is the usual healthy look. Dark or muddy fluid needs a shop test." },
      { title: "If the level is low, have the brakes inspected", copy: "A slow drop can follow pad wear. A sudden drop is a leak. Either way, have the brakes inspected. Do not treat a low tank as a casual top-off." },
      { title: "If the pedal is soft or the brake light stays on, do not drive", copy: "A soft pedal or a brake light that stays on is a stop. Leave the car parked and call the shop. Do not bleed the brakes yourself." }
    ],
    "battery-corrosion": [
      { title: "Park, engine off, keys out, and put on gloves", copy: "Park, shut the engine off, and take the keys out. Put on gloves and eye protection. Take off metal rings and watches." },
      { title: "Look at the posts and the battery case", copy: "White or blue-green crust on the posts is corrosion. A swollen or cracked case is a stop. Do not clean a damaged battery." },
      { title: "Loosen the negative clamp first, then the positive", copy: "Loosen the negative clamp first and tuck it aside, then the positive. Keep the wrench off body metal." },
      { title: "Brush baking-soda paste onto the posts and clamps", copy: "Mix baking soda with a little water and brush it onto the posts and clamps. It will fizz as it works. Keep the paste out of open vent caps." },
      { title: "Scrub to dull metal, wipe, and dry fully", copy: "Scrub the posts and the inside of the clamps to dull metal. Wipe with a damp rag, then dry everything fully." },
      { title: "Reconnect positive first, then negative", copy: "Fit the positive clamp first, then the negative. Tighten both so they cannot twist by hand." },
      { title: "Start the car and see if the crank is still slow", copy: "Start the car. If it still cranks slowly, or the crust returns soon, have the battery and charging system tested." }
    ],
    "engine-oil": [
      { title: "Park level and shut the engine off", copy: "Park on level ground, set the parking brake, and shut the engine off." },
      { title: "Pull the dipstick", copy: "Open the hood, find the dipstick, and pull it out." },
      { title: "Wipe the stick clean", copy: "Wipe the dipstick clean with a rag." },
      { title: "Push the stick all the way in", copy: "Seat the dipstick fully before you read it." },
      { title: "Read the ADD and FULL marks", copy: "Pull the stick again and read the film between ADD and FULL." },
      { title: "Check the oil color", copy: "Healthy oil looks amber. Milky, foamy, or glittery oil is a stop-and-check." },
      { title: "Top off or schedule service", copy: "If the stick is low, add a little of the grade printed on the fill cap." }
    ],
    "coolant": [
      { title: "Wait until the engine is completely cold", copy: "Park, shut the engine off, and wait until the engine is completely cold. Never open a hot coolant cap." },
      { title: "Find the coolant overflow tank", copy: "Locate the translucent coolant overflow tank under the hood." },
      { title: "Read the COLD MIN and MAX lines", copy: "Look at the side of the tank and read the COLD MIN and MAX marks." },
      { title: "Check the coolant color", copy: "Clean green, orange, or pink is normal. Rusty or milky coolant is a stop-and-check." },
      { title: "Top off only if slightly low", copy: "If the tank is slightly low, add the 50/50 mix named in the owner's manual." },
      { title: "Have it checked if the level keeps dropping", copy: "If the level keeps dropping or the coolant looks milky, have the cooling system checked." }
    ]
  };

  function bind(root) {
    var steps = GUIDES[root.getAttribute("data-guide")] || [];
    if (!steps.length) return;
    var eyebrow = root.querySelector("[data-csg-eyebrow]");
    var stage = root.querySelector("[data-csg-stage]");
    var title = root.querySelector("[data-csg-title]");
    var copy = root.querySelector("[data-csg-copy]");
    var back = root.querySelector("[data-csg-back]");
    var next = root.querySelector("[data-csg-next]");
    var step = 0;
    var total = steps.length;

    function hideCar() {
      root.querySelectorAll(".tfa-drive, #tfa-drive").forEach(function (el) {
        el.remove();
      });
    }

    function render() {
      var item = steps[step];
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
    document.querySelectorAll("[data-compact-service-guide]").forEach(bind);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
