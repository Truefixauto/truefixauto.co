(function () {
  var roots = document.querySelectorAll("[data-fluid-card]");
  if (!roots.length) return;

  var VERDICT = { good: "Looks healthy", soon: "Check soon", stop: "Stop and call" };

  function bind(root) {
    var badgeEl = root.querySelector("[data-fluid-badge]");
    var statusEl = root.querySelector("[data-fluid-status]");
    var detailEl = root.querySelector("[data-fluid-detail]");
    var copyBtn = root.querySelector("[data-fluid-copy]");
    var shareBtn = root.querySelector("[data-fluid-share]");
    var fluidName = root.getAttribute("data-fluid-name") || "Fluid";
    var result = root.querySelector("[data-fluid-result]");
    var lastText = "";

    function setBadge(text, kind) {
      badgeEl.textContent = text;
      badgeEl.classList.toggle("is-ok", kind === "ok");
      badgeEl.classList.toggle("is-due", kind === "due");
    }

    function select(btn) {
      root.querySelectorAll("[data-fluid-swatch]").forEach(function (el) {
        el.classList.toggle("is-on", el === btn);
      });
      var verdict = btn.getAttribute("data-verdict") || "soon";
      var label = btn.getAttribute("data-label") || btn.textContent.trim();
      var note = btn.getAttribute("data-note") || "";
      statusEl.textContent = label;
      detailEl.textContent = note;
      setBadge(VERDICT[verdict] || "Check soon", verdict === "good" ? "ok" : "due");
      if (result) result.hidden = false;
      lastText = [
        "TrueFix " + fluidName + " Color Checker",
        label,
        note,
        "TrueFix Auto — (719) 877-3191"
      ].join("\n");
    }

    root.querySelectorAll("[data-fluid-swatch]").forEach(function (btn) {
      btn.addEventListener("click", function () { select(btn); });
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
        title: "TrueFix " + fluidName + " Color Checker",
        text: lastText,
        url: location.origin + location.pathname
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
