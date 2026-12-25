(function () {
  var root = document.querySelector(".js-psi-calc");
  if (!root) return;

  var targetEl = root.querySelector("[data-psi-target]");
  var gaugeEl = root.querySelector("[data-psi-gauge]");
  var tempEl = root.querySelector("[data-psi-temp]");
  var warmEl = root.querySelector("[data-psi-warm]");
  var result = root.querySelector("[data-psi-result]");
  var statusEl = root.querySelector("[data-psi-status]");
  var actionEl = root.querySelector("[data-psi-action]");
  var noteEl = root.querySelector("[data-psi-note]");
  var lastText = "";
  var warmOn = false;
  var BASE_F = 70;

  function num(el) {
    if (!el || el.value === "") return NaN;
    var n = parseFloat(el.value);
    return isFinite(n) ? n : NaN;
  }

  function fmt(n) {
    var rounded = Math.round(n * 10) / 10;
    return (Math.round(rounded) === rounded ? String(Math.round(rounded)) : rounded.toFixed(1));
  }

  function render() {
    var target = num(targetEl);
    var gauge = num(gaugeEl);
    var temp = num(tempEl);
    if (!isFinite(target) || !isFinite(gauge) || target <= 0 || gauge < 0) {
      result.hidden = true;
      lastText = "";
      return;
    }

    var coldEq = warmOn ? gauge - 4 : gauge;
    var adjusted = target;
    var notes = [];
    if (warmOn) notes.push("Warm tires read about 3–4 PSI higher than cold, so this uses a 4 PSI correction.");
    if (isFinite(temp)) {
      var drop = (BASE_F - temp) / 10;
      adjusted = target + drop;
      notes.push("Colorado Springs cold mornings drop about 1 PSI per 10°F from 70°F.");
    }

    var delta = adjusted - coldEq;
    var status;
    var action;
    if (delta > 3) {
      status = "Underinflated — Top Up Now";
      action = "Add " + fmt(delta) + " PSI";
    } else if (delta > 1) {
      status = "Slightly Low";
      action = "Add " + fmt(delta) + " PSI";
    } else if (delta < -1) {
      status = "Overinflated";
      action = "Release " + fmt(Math.abs(delta)) + " PSI";
    } else {
      status = "Good";
      action = "No air to add or release";
    }

    statusEl.textContent = status;
    actionEl.textContent = action;
    noteEl.hidden = !notes.length;
    noteEl.textContent = notes.join(" ");
    result.hidden = false;
    lastText = [
      "Tire Pressure Calculator",
      "Status: " + status,
      action,
      "Door-jamb cold PSI: " + fmt(target),
      "Gauge reading: " + fmt(gauge),
      warmOn ? "Warm-tire reading" : "Cold-tire reading",
      isFinite(temp) ? "Outside temperature: " + fmt(temp) + "°F" : "",
      notes.join(" "),
      "TrueFix Auto — (719) 877-3191"
    ].filter(Boolean).join("\n");
  }

  function setWarm(on) {
    warmOn = !!on;
    warmEl.setAttribute("aria-pressed", warmOn ? "true" : "false");
    warmEl.classList.toggle("is-on", warmOn);
    render();
  }

  if (warmEl) {
    warmEl.addEventListener("click", function () { setWarm(!warmOn); });
  }
  [targetEl, gaugeEl, tempEl].forEach(function (el) {
    if (!el) return;
    el.addEventListener("input", render);
    el.addEventListener("change", render);
  });

  function flash(btn, label) {
    var original = btn.textContent;
    btn.textContent = label;
    window.setTimeout(function () { btn.textContent = original; }, 1400);
  }
  function copyText(text, btn, okLabel) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { flash(btn, okLabel); }).catch(function () { flash(btn, okLabel); });
      return;
    }
    flash(btn, okLabel);
  }
  root.querySelector("[data-psi-copy]").addEventListener("click", function () {
    copyText(lastText, root.querySelector("[data-psi-copy]"), "Copied!");
  });
  root.querySelector("[data-psi-share]").addEventListener("click", function () {
    if (!lastText) return;
    var payload = { title: "TrueFix Tire Pressure Calculator", text: lastText, url: "https://truefixauto.co/checking-tire-pressure.html" };
    if (navigator.share) {
      navigator.share(payload).catch(function () {});
      return;
    }
    copyText(lastText, root.querySelector("[data-psi-share]"), "Copied to share!");
  });
})();
