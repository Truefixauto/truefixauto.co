(function () {
  var roots = document.querySelectorAll(".js-volt");
  if (!roots.length) return;

  function bind(root) {
    var modeEl = root.querySelector("[data-volt-mode]");
    var inputEl = root.querySelector("[data-volt-input]");
    var sliderEl = root.querySelector("[data-volt-slider]");
    var result = root.querySelector("[data-volt-result]");
    var statusEl = root.querySelector("[data-volt-status]");
    var detailEl = root.querySelector("[data-volt-detail]");
    var badgeEl = root.querySelector("[data-volt-badge]");
    var copyBtn = root.querySelector("[data-volt-copy]");
    var shareBtn = root.querySelector("[data-volt-share]");
    var compact = root.classList.contains("tfa-tb-card");
    var lastText = "";
    var running = false;

    if (!inputEl || !result || !statusEl || !detailEl) return;

    function verdict(v) {
      if (running) {
        if (v >= 13.7 && v <= 14.7) return { status: "Charging Normally", detail: "Engine running: 13.7V–14.7V = Charging Normally", kind: "ok" };
        return { status: "Alternator Issue", detail: "Engine running: under 13.5V or over 15V = Alternator Issue", kind: "due" };
      }
      if (compact) {
        if (v >= 12.6) return { status: "Fully charged", detail: "Engine off: Fully charged (12.6V+). A load test is needed to judge battery health.", kind: "ok" };
        if (v >= 12.2) return { status: "Low", detail: "Engine off: 12.2–12.4V = Low", kind: "due" };
        if (v >= 12.0) return { status: "Needs Charge", detail: "Engine off: 12.0V = Needs Charge", kind: "due" };
        return { status: "Weak", detail: "Engine off: Under 12.0V = Weak", kind: "due" };
      }
      if (v >= 12.6) return { status: "Fully charged (12.6V+)", detail: "Engine off: Fully charged (12.6V+). A load test is needed to judge battery health.", kind: "ok" };
      if (v >= 12.4) return { status: "~75%", detail: "Engine off: 12.4V = ~75%", kind: "ok" };
      if (v >= 12.2) return { status: "~50% Weak", detail: "Engine off: 12.2V = ~50% Weak", kind: "due" };
      if (v >= 12.0) return { status: "~25% Needs Charge", detail: "Engine off: 12.0V = ~25% Needs Charge", kind: "due" };
      if (v >= 11.9) return { status: "Needs Charge", detail: "Engine off: 12.0V = ~25% Needs Charge", kind: "due" };
      return { status: "Discharged / Likely Bad", detail: "Engine off: Under 11.9V = Discharged / Likely Bad", kind: "due" };
    }

    function setBadge(text, kind) {
      if (!badgeEl) return;
      badgeEl.textContent = text;
      badgeEl.classList.toggle("is-ok", kind === "ok");
      badgeEl.classList.toggle("is-due", kind === "due");
    }

    function highlight(v) {
      var valid = isFinite(v) && v > 0;
      root.querySelectorAll("[data-volt-row]").forEach(function (row) {
        var key = row.getAttribute("data-volt-row");
        var on = false;
        if (!valid) on = false;
        else if (running) on = key === "charge-ok" ? (v >= 13.7 && v <= 14.7) : key === "charge-bad" && (v < 13.5 || v > 15);
        else if (compact && key === "healthy") on = v >= 12.6;
        else if (compact && key === "75") on = v >= 12.2 && v < 12.6;
        else if (compact && key === "bad") on = v < 12.0;
        else if (key === "healthy") on = v >= 12.6;
        else if (key === "75") on = v >= 12.4 && v < 12.6;
        else if (key === "50") on = v >= 12.2 && v < 12.4;
        else if (key === "25") on = v >= 12.0 && v < 12.2;
        else if (key === "bad") on = v < 11.9;
        row.classList.toggle("is-on", on);
      });
    }

    function resetReadout() {
      statusEl.textContent = "—";
      detailEl.textContent = "Enter a reading or tap a chart row.";
      setBadge("Waiting for a reading", "");
      result.hidden = true;
      lastText = "";
      highlight(-1);
    }

    function render() {
      var v = parseFloat(inputEl.value);
      if (!isFinite(v)) {
        resetReadout();
        return;
      }
      var view = verdict(v);
      statusEl.textContent = view.status;
      detailEl.textContent = v.toFixed(1) + "V · " + view.detail;
      setBadge(running ? "Engine running" : "Engine off", view.kind);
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
      if (modeEl) {
        modeEl.setAttribute("aria-pressed", running ? "true" : "false");
        modeEl.classList.toggle("is-on", running);
        modeEl.textContent = running ? "Engine running · alternator check" : "Engine off · resting voltage";
      }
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
      if (compact) {
        var typed = parseFloat(inputEl.value);
        if (isFinite(typed)) running = typed >= 13.5;
      }
      render();
    }

    if (modeEl) modeEl.addEventListener("click", function () { setRunning(!running); });
    if (sliderEl) sliderEl.addEventListener("input", syncFromSlider);
    inputEl.addEventListener("input", syncFromInput);
    inputEl.addEventListener("change", syncFromInput);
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
      if (!btn) return;
      var original = btn.textContent;
      btn.textContent = label;
      window.setTimeout(function () { btn.textContent = original; }, 1400);
    }
    function copyText(text, btn, okLabel) {
      if (!text) return;
      var write = window.TFAShare && TFAShare.copyText ? TFAShare.copyText(text) : (
        navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(text) : Promise.reject(new Error("copy"))
      );
      write.then(function () { flash(btn, okLabel); }).catch(function () {
        if (window.TFAShare && TFAShare.showManualCopy) TFAShare.showManualCopy(text, btn);
        else window.prompt("Copy this text", text);
      });
    }
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        copyText(lastText, copyBtn, "Copied!");
      });
    }
    if (shareBtn) {
      shareBtn.addEventListener("click", function () {
        if (!lastText) return;
        var payload = {
          title: "TrueFix Battery Voltage Chart",
          text: lastText,
          url: compact ? (location.origin + location.pathname) : "https://truefixauto.co/jump-start-a-car.html"
        };
        if (navigator.share) {
          navigator.share(payload).catch(function (err) {
            if (err && err.name === "AbortError") return;
            copyText(lastText, shareBtn, "Copied to share!");
          });
          return;
        }
        copyText(lastText, shareBtn, "Copied to share!");
      });
    }

    setRunning(false);
  }

  Array.prototype.forEach.call(roots, bind);
})();
