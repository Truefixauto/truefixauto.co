(function () {
  var root = document.getElementById("tfa-guide");
  if (!root || !window.TFAGuide) return;

  var guide = window.TFAGuide;
  var STEPS = guide.steps || [];
  var STORE = "tfa-guide-" + guide.id;
  var step = 0;
  var showAll = false;
  try { step = Math.max(0, Math.min(STEPS.length - 1, parseInt(sessionStorage.getItem(STORE) || "0", 10) || 0)); } catch (err) { step = 0; }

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
  var total = STEPS.length;

  function save() {
    try { sessionStorage.setItem(STORE, String(step)); } catch (err) {}
  }

  function render() {
    var item = STEPS[step];
    if (badge) badge.textContent = "TRUEFIX GUIDE · STEP " + (step + 1) + " OF " + total;
    if (count) count.textContent = (step + 1) + " / " + total;
    if (fill) fill.style.width = Math.round(((step + 1) / total) * 100) + "%";
    if (title) title.textContent = item.title;
    if (copy) copy.textContent = item.copy;
    if (safe) {
      var hideSafe = !item.safe;
      safe.hidden = hideSafe;
      safe.setAttribute("aria-hidden", hideSafe ? "true" : "false");
      safe.textContent = item.safe || "";
    }
    if (stage && window.TFAGuideScenes) stage.innerHTML = window.TFAGuideScenes.render(step + 1);
    if (back) back.disabled = step < 1;
    if (next) next.textContent = step === total - 1 ? "Done ✓" : "Next step →";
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
    if (step < total - 1) step += 1;
    showAll = false;
    render();
  });
  if (viewAll) viewAll.addEventListener("click", function () {
    showAll = !showAll;
    render();
  });

  function guideText() {
    return [guide.title].concat(STEPS.map(function (item, i) {
      return (i + 1) + ". " + item.title + " " + item.copy;
    })).concat([guide.url, "TrueFix Auto — (719) 877-3191"]).join("\n");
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
  var copyBtn = root.querySelector("[data-js-copy-btn]");
  var shareBtn = root.querySelector("[data-js-share-btn]");
  if (copyBtn) copyBtn.addEventListener("click", function () {
    copyGuide(guideText(), copyBtn, "Copied!");
  });
  if (shareBtn) shareBtn.addEventListener("click", function () {
    var payload = { title: guide.title, text: guideText(), url: guide.url };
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
