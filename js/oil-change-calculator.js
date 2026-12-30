(function () {
  var roots = document.querySelectorAll("[data-oil-calc]");
  if (!roots.length) return;

  function num(el) {
    if (!el || el.value === "") return NaN;
    var n = parseFloat(el.value);
    return isFinite(n) ? n : NaN;
  }

  function fmt(n) {
    return Math.round(n).toLocaleString("en-US");
  }

  function bind(root) {
    var typeEl = root.querySelector("[data-oil-type]");
    var severeEl = root.querySelector("[data-oil-severe]");
    var lastEl = root.querySelector("[data-oil-last]");
    var nowEl = root.querySelector("[data-oil-now]");
    var monthsEl = root.querySelector("[data-oil-months]");
    var kickerEl = root.querySelector("[data-oil-kicker]");
    var statusEl = root.querySelector("[data-oil-status]");
    var nextEl = root.querySelector("[data-oil-next]");
    var errorEl = root.querySelector("[data-oil-error]");
    var resultEl = root.querySelector("[data-oil-result]");
    var barEl = root.querySelector("[data-oil-bar]");
    var copyBtn = root.querySelector("[data-oil-copy]");
    var shareBtn = root.querySelector("[data-oil-share]");
    var moreEl = root.querySelector(".tfa-oil-calc-more");
    var summaryEl = moreEl ? moreEl.querySelector("summary") : null;
    var lastText = "";
    var severeOn = false;

    function interval() {
      var base = parseInt(typeEl.value, 10) || 5000;
      if (!severeOn) return { due: base, windowEnd: base };
      var due = Math.min(base, 3500);
      var windowEnd = base <= 3500 ? base : 5000;
      return { due: due, windowEnd: windowEnd };
    }

    function setBar(pct) {
      if (!barEl) return;
      var width = Math.max(0, Math.min(100, pct));
      barEl.style.width = width + "%";
    }

    function showError(text) {
      if (!errorEl) return;
      errorEl.hidden = !text;
      errorEl.textContent = text || "";
    }

    function hideResult() {
      if (resultEl) resultEl.hidden = true;
      lastText = "";
      setBar(0);
    }

    function render() {
      var last = num(lastEl);
      var now = num(nowEl);
      var months = num(monthsEl);
      if (!isFinite(last) || !isFinite(now)) {
        showError("");
        hideResult();
        return;
      }
      if (last < 0 || now < 0) {
        showError("Enter mileage as a positive number.");
        hideResult();
        return;
      }
      if (now < last) {
        showError("Last oil change mileage is above the current mileage.");
        hideResult();
        return;
      }

      showError("");
      var span = interval();
      var dueAt = last + span.due;
      var remain = dueAt - now;
      var used = now - last;
      var timeDue = isFinite(months) && months >= 6;
      var kicker;
      var status;

      if (remain <= 0 || timeDue) {
        kicker = "Oil change status";
        if (remain < 0) status = "Due now";
        else status = "Due now";
        if (remain < 0) nextEl.textContent = fmt(Math.abs(remain)) + " miles overdue · next due at " + fmt(dueAt);
        else if (timeDue && remain > 0) nextEl.textContent = "6 months or more since the last change · next due at " + fmt(dueAt);
        else nextEl.textContent = "Next due mileage: " + fmt(dueAt);
      } else {
        kicker = "Miles until next oil change";
        status = fmt(remain);
        nextEl.textContent = "Next due mileage: " + fmt(dueAt);
      }

      kickerEl.textContent = kicker;
      statusEl.textContent = status;
      setBar(span.due ? (used / span.due) * 100 : 0);
      if (resultEl) resultEl.hidden = false;
      lastText = [kicker + ": " + status, nextEl.textContent, "TrueFix Auto — (719) 877-3191"].filter(Boolean).join("\n");
    }

    function setSevere(on) {
      severeOn = !!on;
      severeEl.setAttribute("aria-pressed", severeOn ? "true" : "false");
      severeEl.classList.toggle("is-on", severeOn);
      render();
    }

    if (severeEl) {
      severeEl.addEventListener("click", function () {
        setSevere(!severeOn);
      });
    }

    if (moreEl && summaryEl) {
      moreEl.addEventListener("toggle", function () {
        summaryEl.textContent = moreEl.open ? "More options ▴" : "More options ▾";
      });
    }

    [typeEl, lastEl, nowEl, monthsEl].forEach(function (el) {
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
          title: "TrueFix Oil Change Calculator",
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

    hideResult();
  }

  Array.prototype.forEach.call(roots, bind);
})();
