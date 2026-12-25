(function () {
  var root = document.querySelector(".js-volt");
  if (!root) return;

  var modeEl = root.querySelector("[data-volt-mode]");
  var inputEl = root.querySelector("[data-volt-input]");
  var sliderEl = root.querySelector("[data-volt-slider]");
  var result = root.querySelector("[data-volt-result]");
  var statusEl = root.querySelector("[data-volt-status]");
  var detailEl = root.querySelector("[data-volt-detail]");
  var lastText = "";
  var running = false;

  var REST = [
    { min: 12.6, label: "12.6V+ = 100% Healthy" },
    { min: 12.4, label: "12.4V = ~75%" },
    { min: 12.2, label: "12.2V = ~50% Weak" },
    { min: 12.0, label: "12.0V = ~25% Needs Charge" },
    { min: 0, label: "Under 11.9V = Discharged / Likely Bad" }
  ];

  function verdict(v) {
    if (running) {
      if (v >= 13.7 && v <= 14.7) return { status: "Charging Normally", detail: "Engine running: 13.7V–14.7V = Charging Normally" };
      return { status: "Alternator Issue", detail: "Engine running: under 13.5V or over 15V = Alternator Issue" };
    }
    if (v >= 12.6) return { status: "100% Healthy", detail: "Engine off: 12.6V+ = 100% Healthy" };
    if (v >= 12.4) return { status: "~75%", detail: "Engine off: 12.4V = ~75%" };
    if (v >= 12.2) return { status: "~50% Weak", detail: "Engine off: 12.2V = ~50% Weak" };
    if (v >= 12.0) return { status: "~25% Needs Charge", detail: "Engine off: 12.0V = ~25% Needs Charge" };
    if (v >= 11.9) return { status: "Needs Charge", detail: "Engine off: 12.0V = ~25% Needs Charge" };
    return { status: "Discharged / Likely Bad", detail: "Engine off: Under 11.9V = Discharged / Likely Bad" };
  }

  function highlight(v) {
    root.querySelectorAll("[data-volt-row]").forEach(function (row) {
      var key = row.getAttribute("data-volt-row");
      var on = false;
      if (running) on = key === "charge-ok" ? (v >= 13.7 && v <= 14.7) : key === "charge-bad" && (v < 13.5 || v > 15);
      else if (key === "healthy") on = v >= 12.6;
      else if (key === "75") on = v >= 12.4 && v < 12.6;
      else if (key === "50") on = v >= 12.2 && v < 12.4;
      else if (key === "25") on = v >= 12.0 && v < 12.2;
      else if (key === "bad") on = v < 11.9;
      row.classList.toggle("is-on", on);
    });
  }

  function render() {
    var v = parseFloat(inputEl.value);
    if (!isFinite(v)) {
      result.hidden = true;
      lastText = "";
      highlight(-1);
      return;
    }
    var view = verdict(v);
    statusEl.textContent = view.status;
    detailEl.textContent = v.toFixed(1) + "V · " + view.detail;
    result.hidden = false;
    highlight(v);
    lastText = [
      "TrueFix Battery Voltage Chart",
      (running ? "Engine running" : "Engine off") + ": " + v.toFixed(1) + "V",
      view.status,
      view.detail,
      "TrueFix Auto — (719) 877-3191"
    ].join("\n");
  }

  function setRunning(on) {
    running = !!on;
    modeEl.setAttribute("aria-pressed", running ? "true" : "false");
    modeEl.classList.toggle("is-on", running);
    modeEl.textContent = running ? "Engine running · alternator check" : "Engine off · resting voltage";
    if (sliderEl) {
      sliderEl.min = running ? "12.0" : "11.0";
      sliderEl.max = running ? "15.5" : "13.0";
    }
    render();
  }

  function syncFromSlider() {
    inputEl.value = sliderEl.value;
    render();
  }
  function syncFromInput() {
    if (sliderEl && inputEl.value !== "") sliderEl.value = inputEl.value;
    render();
  }

  if (modeEl) modeEl.addEventListener("click", function () { setRunning(!running); });
  if (sliderEl) sliderEl.addEventListener("input", syncFromSlider);
  if (inputEl) {
    inputEl.addEventListener("input", syncFromInput);
    inputEl.addEventListener("change", syncFromInput);
  }
  root.querySelectorAll("[data-volt-row]").forEach(function (row) {
    row.addEventListener("click", function () {
      var sample = row.getAttribute("data-volt-sample");
      var key = row.getAttribute("data-volt-row");
      if (!sample) return;
      if (key === "charge-ok" || key === "charge-bad") setRunning(true);
      else setRunning(false);
      inputEl.value = sample;
      if (sliderEl) sliderEl.value = sample;
      render();
    });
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
  root.querySelector("[data-volt-copy]").addEventListener("click", function () {
    copyText(lastText, root.querySelector("[data-volt-copy]"), "Copied!");
  });
  root.querySelector("[data-volt-share]").addEventListener("click", function () {
    if (!lastText) return;
    var payload = { title: "TrueFix Battery Voltage Chart", text: lastText, url: "https://truefixauto.co/jump-start-a-car.html" };
    if (navigator.share) {
      navigator.share(payload).catch(function () {});
      return;
    }
    copyText(lastText, root.querySelector("[data-volt-share]"), "Copied to share!");
  });

  setRunning(false);
})();
