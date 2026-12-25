(function () {
  var root = document.querySelector(".js-calc");
  if (!root) return;

  var typeEl = root.querySelector("[data-oil-type]");
  var lastEl = root.querySelector("[data-oil-last]");
  var nowEl = root.querySelector("[data-oil-now]");
  var monthsEl = root.querySelector("[data-oil-months]");
  var result = root.querySelector("[data-oil-result]");
  var statusEl = root.querySelector("[data-oil-status]");
  var nextEl = root.querySelector("[data-oil-next]");
  var lastText = "";

  function num(el) {
    var n = parseFloat(el && el.value);
    return isFinite(n) ? n : NaN;
  }

  function render() {
    var interval = parseInt(typeEl.value, 10) || 5000;
    var last = num(lastEl);
    var now = num(nowEl);
    var months = num(monthsEl);
    if (!isFinite(last) || !isFinite(now)) {
      result.hidden = true;
      lastText = "";
      return;
    }
    var dueAt = last + interval;
    var remain = dueAt - now;
    var timeDue = isFinite(months) && months >= 6;
    var status;
    if (remain <= 0 || timeDue) {
      status = remain < 0 ? "Due now · " + Math.abs(Math.round(remain)) + " miles overdue" : "Due now";
      if (timeDue && remain > 0) status = "Due now · 6 months or more since the last change";
    } else {
      status = Math.round(remain) + " miles until next oil change";
    }
    statusEl.textContent = status;
    nextEl.textContent = "Next due mileage: " + Math.round(dueAt);
    result.hidden = false;
    lastText = status + "\nNext due mileage: " + Math.round(dueAt) + "\nTrueFix Auto — (719) 877-3191";
  }

  [typeEl, lastEl, nowEl, monthsEl].forEach(function (el) {
    el.addEventListener("input", render);
    el.addEventListener("change", render);
  });

  function flash(btn, label) {
    var original = btn.textContent;
    btn.textContent = label;
    window.setTimeout(function () { btn.textContent = original; }, 1400);
  }
  root.querySelector("[data-oil-copy]").addEventListener("click", function () {
    if (!lastText) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastText).then(function () { flash(root.querySelector("[data-oil-copy]"), "Copied!"); });
    }
  });
  root.querySelector("[data-oil-share]").addEventListener("click", function () {
    if (!lastText) return;
    var payload = { title: "TrueFix Oil Change Calculator", text: lastText, url: "https://truefixauto.co/checking-engine-oil.html" };
    if (navigator.share) {
      navigator.share(payload).catch(function () {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastText).then(function () { flash(root.querySelector("[data-oil-share]"), "Copied to share!"); });
    }
  });
})();
