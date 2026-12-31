(function () {
  var roots = document.querySelectorAll(".js-psi-calc");
  if (!roots.length) return;

  function bind(root) {
    var targetEl = root.querySelector("[data-psi-target]");
    var gaugeEl = root.querySelector("[data-psi-gauge]");
    var tempEl = root.querySelector("[data-psi-temp]");
    var warmEl = root.querySelector("[data-psi-warm]");
    var result = root.querySelector("[data-psi-result]");
    var statusEl = root.querySelector("[data-psi-status]");
    var actionEl = root.querySelector("[data-psi-action]");
    var noteEl = root.querySelector("[data-psi-note]");
    var badgeEl = root.querySelector("[data-psi-badge]");
    var liveEl = root.querySelector("[data-psi-live]");
    var copyBtn = root.querySelector("[data-psi-copy]");
    var shareBtn = root.querySelector("[data-psi-share]");
    var compact = root.classList.contains("tfa-tb-card");
    var lastText = "";
    var warmOn = false;
    var BASE_F = 70;

    if (!targetEl || !gaugeEl || !result || !statusEl || !actionEl) return;

    function num(el) {
      if (!el || el.value === "") return NaN;
      var n = parseFloat(el.value);
      return isFinite(n) ? n : NaN;
    }

    function fmt(n) {
      var rounded = Math.round(n * 10) / 10;
      return (Math.round(rounded) === rounded ? String(Math.round(rounded)) : rounded.toFixed(1));
    }

    function setBadge(text, kind) {
      if (!badgeEl) return;
      badgeEl.textContent = text;
      badgeEl.classList.toggle("is-ok", kind === "ok");
      badgeEl.classList.toggle("is-due", kind === "due");
    }

    function resetReadout() {
      statusEl.textContent = "—";
      actionEl.textContent = "Enter the door-jamb PSI and the gauge reading.";
      if (noteEl) {
        noteEl.hidden = true;
        noteEl.textContent = "";
      }
      setBadge("Waiting for PSI", "");
      if (liveEl) {
        liveEl.textContent = "Waiting for PSI";
        liveEl.classList.add("is-wait");
        liveEl.classList.remove("is-due");
      }
      result.hidden = true;
      lastText = "";
    }

    function render() {
      var target = num(targetEl);
      var gauge = num(gaugeEl);
      var temp = num(tempEl);
      if (!isFinite(target) || !isFinite(gauge) || target <= 0 || gauge < 0) {
        resetReadout();
        return;
      }

      var coldEq = warmOn ? gauge - 4 : gauge;
      var notes = [];
      if (warmOn) notes.push("Warm tires read about 3–4 PSI higher than cold, so this uses a 4 PSI correction.");
      if (isFinite(temp)) {
        notes.push("The door-jamb PSI is the cold target. Temperature does not change that target. Colorado Springs cold mornings can drop about 1 PSI per 10°F from 70°F, so recheck when the tires are cold.");
      }

      var delta = target - coldEq;
      var status;
      var action;
      var kind;
      if (delta > 3) {
        status = "Underinflated — Top Up Now";
        action = "Add " + fmt(delta) + " PSI";
        kind = "due";
      } else if (delta > 1) {
        status = "Slightly Low";
        action = "Add " + fmt(delta) + " PSI";
        kind = "due";
      } else if (delta < -1) {
        status = "Overinflated";
        action = "Release " + fmt(Math.abs(delta)) + " PSI";
        kind = "due";
      } else {
        status = "Good";
        action = "No air to add or release";
        kind = "ok";
      }

      statusEl.textContent = status;
      actionEl.textContent = action;
      if (noteEl) {
        noteEl.hidden = !notes.length;
        noteEl.textContent = notes.join(" ");
      }
      setBadge(kind === "ok" ? "Spot On" : "Check pressure", kind);
      if (liveEl) {
        liveEl.textContent = kind === "ok" ? "Spot On" : action;
        liveEl.classList.toggle("is-due", kind === "due");
        liveEl.classList.remove("is-wait");
      }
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
      if (warmEl) {
        warmEl.setAttribute("aria-pressed", warmOn ? "true" : "false");
        warmEl.classList.toggle("is-on", warmOn);
      }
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
          title: "TrueFix Tire Pressure Calculator",
          text: lastText,
          url: compact ? (location.origin + location.pathname) : "https://truefixauto.co/checking-tire-pressure.html"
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
  }

  Array.prototype.forEach.call(roots, bind);
})();
