(function () {
  var root = document.getElementById("tfa-jump");
  if (!root) return;

  var STEPS = [
    { title: "Step 1: Park the cars close, engines off", copy: "Set both parking brakes and keep faces and jewelry away from the batteries." },
    { title: "Step 2: Find the positive and negative posts", copy: "Open both hoods and locate the + and − posts on each battery." },
    { title: "Step 3: Red clamp to the dead battery's positive", copy: "Clip the red cable to the dead battery's positive post." },
    { title: "Step 4: Red clamp to the donor battery's positive", copy: "Clip the other red clamp to the donor battery's positive post." },
    { title: "Step 5: Black clamp to the donor battery's negative", copy: "Clip the black cable to the donor battery's negative post." },
    { title: "Step 6: Black clamp to bare metal ground", copy: "Clip the last black clamp to unpainted metal on the dead car, away from the battery.", safe: "Never clamp to the dead battery's negative post." },
    { title: "Step 7: Start the donor car, then the dead car", copy: "Start the donor car, wait about a minute, then start the car that was dead." },
    { title: "Step 8: Remove the clamps in reverse order", copy: "Take off ground, donor negative, donor positive, then dead positive." }
  ];

  var STORE = "tfa-jump-start-step";
  var step = 0;
  var showAll = false;
  try { step = Math.max(0, Math.min(7, parseInt(sessionStorage.getItem(STORE) || "0", 10) || 0)); } catch (err) { step = 0; }

  var guided = root.querySelector("[data-js-guided]");
  var all = root.querySelector("[data-js-all]");
  var stage = root.querySelector("[data-js-stage]");
  var badge = root.querySelector("[data-js-badge]");
  var count = root.querySelector("[data-js-count]");
  var fill = root.querySelector("[data-js-fill]");
  var title = root.querySelector("[data-js-title]");
  var copy = root.querySelector("[data-js-copy]");
  var safe = root.querySelector("[data-js-safe]");
  var back = root.querySelector("[data-js-back]");
  var next = root.querySelector("[data-js-next]");
  var viewAll = root.querySelector("[data-js-view-all]");

  function save() {
    try { sessionStorage.setItem(STORE, String(step)); } catch (err) {}
  }

  function render() {
    var item = STEPS[step];
    if (badge) badge.textContent = "TRUEFIX GUIDE · STEP " + (step + 1) + " OF 8";
    if (count) count.textContent = (step + 1) + " / 8";
    if (fill) fill.style.width = Math.round(((step + 1) / 8) * 100) + "%";
    if (title) title.textContent = item.title;
    if (copy) copy.textContent = item.copy;
    if (safe) {
      var hideSafe = !item.safe;
      safe.hidden = hideSafe;
      safe.setAttribute("aria-hidden", hideSafe ? "true" : "false");
      safe.textContent = item.safe || "";
    }
    if (stage && window.TFAJumpScenes) stage.innerHTML = window.TFAJumpScenes.render(step + 1);
    if (back) back.disabled = step < 1;
    if (next) next.textContent = step === 7 ? "Done ✓" : "Next step →";
    if (guided) {
      guided.hidden = showAll;
      guided.setAttribute("aria-hidden", showAll ? "true" : "false");
    }
    if (all) {
      all.hidden = !showAll;
      all.setAttribute("aria-hidden", showAll ? "false" : "true");
    }
    if (viewAll) viewAll.textContent = showAll ? "Back to guided steps" : "View all steps";
    save();
  }

  if (back) back.addEventListener("click", function () {
    if (step > 0) step -= 1;
    showAll = false;
    render();
  });
  if (next) next.addEventListener("click", function () {
    if (step < 7) step += 1;
    showAll = false;
    render();
  });
  if (viewAll) viewAll.addEventListener("click", function () {
    showAll = !showAll;
    render();
  });

  var copyBtn = root.querySelector("[data-js-copy-btn]");
  var shareBtn = root.querySelector("[data-js-share-btn]");
  function guideText() {
    return ["Jump-Starting a Car"].concat(STEPS.map(function (item, i) {
      return (i + 1) + ". " + item.title + " " + item.copy;
    })).concat(["https://truefixauto.co/jump-start-a-car.html", "TrueFix Auto — (719) 877-3191"]).join("\n");
  }
  function flash(btn, label) {
    var original = btn.textContent;
    btn.textContent = label;
    window.setTimeout(function () { btn.textContent = original; }, 1400);
  }
  function copyGuide(text, btn, okLabel) {
    var write = window.TFAShare && TFAShare.copyText ? TFAShare.copyText(text) : (
      navigator.clipboard && navigator.clipboard.writeText
        ? navigator.clipboard.writeText(text)
        : Promise.reject(new Error("copy"))
    );
    return write.then(function () {
      flash(btn, okLabel);
    }).catch(function () {
      if (window.TFAShare && TFAShare.showManualCopy) TFAShare.showManualCopy(text, btn);
      else window.prompt("Copy this text", text);
    });
  }
  if (copyBtn) copyBtn.addEventListener("click", function () {
    copyGuide(guideText(), copyBtn, "Copied!");
  });
  if (shareBtn) shareBtn.addEventListener("click", function () {
    var payload = { title: "Jump-Starting a Car", text: guideText(), url: "https://truefixauto.co/jump-start-a-car.html" };
    if (navigator.share) {
      navigator.share(payload).catch(function (err) {
        if (err && err.name === "AbortError") return;
        copyGuide(payload.text, shareBtn, "Copied to share!");
      });
      return;
    }
    copyGuide(payload.text, shareBtn, "Copied to share!");
  });

  render();
})();
