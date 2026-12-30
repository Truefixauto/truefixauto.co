(function () {
  var roots = document.querySelectorAll("[data-vin-card]");
  if (!roots.length) return;

  var VIN_OK = /^[A-HJ-NPR-Z0-9]{17}$/;
  var TRANS = {
    A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, J: 1, K: 2, L: 3, M: 4,
    N: 5, P: 7, R: 9, S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9
  };
  var WEIGHTS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];

  function cleanVin(raw) {
    return String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 17);
  }

  function forbiddenHits(vin) {
    var hits = [];
    for (var i = 0; i < vin.length; i++) {
      var ch = vin.charAt(i);
      if (ch === "I" || ch === "O" || ch === "Q") hits.push(i + 1);
    }
    return hits;
  }

  function charValue(ch) {
    if (/[0-9]/.test(ch)) return Number(ch);
    if (TRANS[ch] != null) return TRANS[ch];
    return null;
  }

  function checkDigit(vin) {
    if (vin.length !== 17) return "";
    var sum = 0;
    for (var i = 0; i < 17; i++) {
      var value = charValue(vin.charAt(i));
      if (value == null) return "";
      sum += value * WEIGHTS[i];
    }
    var rem = sum % 11;
    return rem === 10 ? "X" : String(rem);
  }

  function bind(root) {
    var inputEl = root.querySelector("[data-vin-input]");
    var countEl = root.querySelector("[data-vin-count]");
    var badgeEl = root.querySelector("[data-vin-badge]");
    var statusEl = root.querySelector("[data-vin-status]");
    var detailEl = root.querySelector("[data-vin-detail]");
    var noteEl = root.querySelector("[data-vin-note]");
    var nhtsaEl = root.querySelector("[data-vin-nhtsa]");
    var fullEl = root.querySelector("[data-vin-full]");
    var recallEl = root.querySelector("[data-vin-recall]");
    var copyBtn = root.querySelector("[data-vin-copy]");
    var copyVinBtn = root.querySelector("[data-vin-copy-vin]");
    var shareBtn = root.querySelector("[data-vin-share]");
    var formEl = root.querySelector("[data-vin-form]");
    var result = root.querySelector("[data-vin-result]");
    var lastText = "";
    var lastVin = "";
    var checked = false;

    function setBadge(text, kind) {
      badgeEl.textContent = text;
      badgeEl.classList.toggle("is-ok", kind === "ok");
      badgeEl.classList.toggle("is-due", kind === "due");
    }

    function setNote(text) {
      noteEl.hidden = !text;
      noteEl.textContent = text || "";
    }

    function setLinks(vin) {
      var ready = vin.length === 17;
      nhtsaEl.href = "https://www.nhtsa.gov/recalls";
      fullEl.href = "/vin-validator.html";
      recallEl.href = "/recall-checker.html";
      if (ready && window.TFAVehicle) window.TFAVehicle.set({ vin: vin });
    }

    function render() {
      var vin = cleanVin(inputEl.value);
      if (inputEl.value !== vin) inputEl.value = vin;
      countEl.textContent = vin.length + " / 17";
      setLinks(vin);
      lastVin = "";
      lastText = "";

      if (!vin) {
        statusEl.textContent = "—";
        detailEl.textContent = "Enter all 17 characters from the dash or door jamb.";
        setBadge("Waiting for a VIN", "");
        setNote("");
        if (result) result.hidden = true;
        return;
      }
      if (result && (checked || vin.length === 17)) result.hidden = false;

      var hits = forbiddenHits(vin);
      if (hits.length) {
        statusEl.textContent = "Check the letters";
        detailEl.textContent = "VINs never use I, O, or Q.";
        setBadge("Invalid characters", "due");
        setNote("Check character" + (hits.length > 1 ? "s " : " ") + hits.join(", ") + ".");
        return;
      }

      if (vin.length < 17) {
        statusEl.textContent = vin.length + " of 17";
        detailEl.textContent = "Keep typing until the VIN is complete.";
        setBadge("Incomplete", "");
        setNote("");
        return;
      }

      var expected = checkDigit(vin);
      var valid = VIN_OK.test(vin) && expected && vin.charAt(8) === expected;
      lastVin = vin;
      if (valid) {
        statusEl.textContent = "VIN checks out";
        detailEl.textContent = (window.TFAVehicle && TFAVehicle.maskVin) ? TFAVehicle.maskVin(vin) : (vin.slice(0, 3) + "••••••••••" + vin.slice(-4));
        detailEl.setAttribute("data-clarity-mask", "true");
        setBadge("Valid VIN", "ok");
        setNote("Check digit matches. Open NHTSA or the TrueFix Recall Checker next.");
      } else {
        statusEl.textContent = "Check digit does not match";
        detailEl.textContent = (window.TFAVehicle && TFAVehicle.maskVin) ? TFAVehicle.maskVin(vin) : (vin.slice(0, 3) + "••••••••••" + vin.slice(-4));
        detailEl.setAttribute("data-clarity-mask", "true");
        setBadge("Check the VIN", "due");
        setNote("The 9th character should be " + (expected || "a valid check digit") + ". Confirm the VIN from the dash or door jamb.");
      }
      lastText = [
        "TrueFix VIN Decoder",
        (window.TFAVehicle && TFAVehicle.maskVin) ? TFAVehicle.maskVin(vin) : (vin.slice(0, 3) + "••••••••••" + vin.slice(-4)),
        statusEl.textContent,
        noteEl.hidden ? "" : noteEl.textContent,
        "TrueFix Auto — (719) 877-3191"
      ].filter(Boolean).join("\n");
    }

    inputEl.addEventListener("input", render);
    inputEl.addEventListener("change", render);
    if (formEl) {
      formEl.addEventListener("submit", function (event) {
        event.preventDefault();
        checked = true;
        render();
      });
    }

    function flash(btn, label) {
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
    copyBtn.addEventListener("click", function () {
      copyText(lastText, copyBtn, "Copied!");
    });
    if (copyVinBtn) {
      copyVinBtn.addEventListener("click", function () {
        if (lastVin) copyText(lastVin, copyVinBtn, "VIN copied");
      });
    }
    shareBtn.addEventListener("click", function () {
      if (!lastText) return;
      var payload = {
        title: "TrueFix VIN Decoder",
        text: lastText,
        url: location.origin + "/recall-checker.html"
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

    render();
  }

  Array.prototype.forEach.call(roots, bind);
})();
