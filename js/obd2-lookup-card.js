(function () {
  var roots = document.querySelectorAll("[data-obd-card]");
  if (!roots.length) return;

  var DATA = window.TFA_CODE_DATA || {};
  var CODE_RE = /^[PBCU][0-3][0-9A-F]{3}$/;
  var URGENCY_LABEL = { low: "Low", soon: "Check Soon", stop: "Stop / Urgent" };

  function normalizeToken(raw) {
    var t = String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (/^[0-9]{4}$/.test(t)) t = "P" + t;
    if (/^[0-9][0-9A-F]{3}$/.test(t)) t = "P" + t;
    return t;
  }

  function lookup(code) {
    if (DATA[code]) {
      var rec = DATA[code];
      return {
        code: code,
        known: true,
        title: rec.title,
        urgency: rec.urgency,
        means: rec.means,
        reality: rec.reality
      };
    }
    if (!CODE_RE.test(code)) return null;
    return {
      code: code,
      known: false,
      title: "Valid code, not in the TrueFix short list",
      urgency: "soon",
      means: "This is a real OBD-II shape. Open the full lookup for the SAE breakdown.",
      reality: "A code names a failed test. TrueFix tests the cause before quoting a part."
    };
  }

  function bind(root) {
    var inputEl = root.querySelector("[data-obd-input]");
    var badgeEl = root.querySelector("[data-obd-badge]");
    var statusEl = root.querySelector("[data-obd-status]");
    var detailEl = root.querySelector("[data-obd-detail]");
    var noteEl = root.querySelector("[data-obd-note]");
    var fullEl = root.querySelector("[data-obd-full]");
    var copyBtn = root.querySelector("[data-obd-copy]");
    var shareBtn = root.querySelector("[data-obd-share]");
    var result = root.querySelector("[data-obd-result]");
    var lastText = "";
    var lastCode = "";

    function setBadge(text, kind) {
      badgeEl.textContent = text;
      badgeEl.classList.toggle("is-ok", kind === "ok");
      badgeEl.classList.toggle("is-due", kind === "due");
    }

    function setNote(text) {
      noteEl.hidden = !text;
      noteEl.textContent = text || "";
    }

    function fullHref(code) {
      return code ? ("/code-lookup.html?code=" + encodeURIComponent(code)) : "/code-lookup.html";
    }

    function resetReadout() {
      statusEl.textContent = "—";
      detailEl.textContent = "Enter a code such as P0420.";
      setBadge("Waiting for a code", "");
      setNote("");
        if (fullEl) fullEl.href = "/code-lookup.html";
      lastText = "";
      lastCode = "";
      if (result) result.hidden = true;
      root.querySelectorAll("[data-obd-chip]").forEach(function (chip) {
        chip.classList.remove("is-on");
      });
    }

    function render() {
      var code = normalizeToken(inputEl.value);
      if (!code) {
        resetReadout();
        return;
      }
      var view = lookup(code);
      if (!view) {
        statusEl.textContent = "Check the code";
        detailEl.textContent = "Use a 5-character code such as P0420.";
        setBadge("Need a full code", "due");
        setNote("");
        if (fullEl) fullEl.href = "/code-lookup.html";
        if (result) result.hidden = false;
        lastText = "";
        lastCode = "";
        return;
      }
      lastCode = view.code;
      statusEl.textContent = view.code + " · " + view.title;
      detailEl.textContent = view.means;
      setBadge(URGENCY_LABEL[view.urgency] || "Check Soon", view.urgency === "low" ? "ok" : "due");
      setNote(view.reality || "");
      if (fullEl) fullEl.href = "/code-lookup.html?code=" + encodeURIComponent(view.code);
      if (result) result.hidden = false;
      root.querySelectorAll("[data-obd-chip]").forEach(function (chip) {
        chip.classList.toggle("is-on", chip.getAttribute("data-obd-chip") === view.code);
      });
      lastText = [
        "TrueFix OBD2 Code Lookup",
        view.code + ": " + view.title,
        view.means,
        view.reality || "",
        "Full readout: https://truefixauto.co/code-lookup.html?code=" + view.code,
        "TrueFix Auto — (719) 877-3191"
      ].filter(Boolean).join("\n");
    }

    inputEl.addEventListener("input", render);
    inputEl.addEventListener("change", render);
    root.querySelectorAll("[data-obd-chip]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        inputEl.value = chip.getAttribute("data-obd-chip") || "";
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
    shareBtn.addEventListener("click", function () {
      if (!lastText) return;
      var payload = {
        title: "TrueFix OBD2 Code Lookup",
        text: lastText,
        url: lastCode ? (location.origin + "/code-lookup.html?code=" + encodeURIComponent(lastCode)) : (location.origin + location.pathname)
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

  Array.prototype.forEach.call(roots, bind);
})();
