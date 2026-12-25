(function () {
  if (window.__tfaCompactWiperGuide) return;
  window.__tfaCompactWiperGuide = true;

  var STEPS = [
    { title: "Lift the arm and lay a towel on the glass", copy: "Lift the wiper arm carefully and lay a towel on the windshield." },
    { title: "Tilt the blade and press the release tab", copy: "Tilt the old blade and press the release tab on the connector." },
    { title: "Slide the old J-hook connector off", copy: "Slide the old blade off the J-hook on the wiper arm." },
    { title: "Match blade length, driver vs passenger", copy: "Check the new blade length. Driver and passenger sizes often differ." },
    { title: "Snap the new blade until it clicks", copy: "Slide the new connector onto the hook until it clicks." },
    { title: "Lower the arm gently", copy: "Lower the wiper arm gently so it does not slap the glass." },
    { title: "Test with washer fluid", copy: "Spray washer fluid and confirm the new blades wipe clean." }
  ];

  function bind(root) {
    var eyebrow = root.querySelector("[data-cwg-eyebrow]");
    var stage = root.querySelector("[data-cwg-stage]");
    var title = root.querySelector("[data-cwg-title]");
    var copy = root.querySelector("[data-cwg-copy]");
    var back = root.querySelector("[data-cwg-back]");
    var next = root.querySelector("[data-cwg-next]");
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
    document.querySelectorAll("[data-compact-wiper-guide]").forEach(bind);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
