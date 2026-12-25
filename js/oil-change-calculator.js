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
    var result = root.querySelector("[data-oil-result]");
    var kickerEl = root.querySelector("[data-oil-kicker]");
    var statusEl = root.querySelector("[data-oil-status]");
    var nextEl = root.querySelector("[data-oil-next]");
    var noteEl = root.querySelector("[data-oil-note]");
    var copyBtn = root.querySelector("[data-oil-copy]");
    var shareBtn = root.querySelector("[data-oil-share]");
    var lastText = "";
    var severeOn = false;

    function interval() {
      var base = parseInt(typeEl.value, 10) || 5000;
      if (!severeOn) return { due: base, windowEnd: base };
      var due = Math.min(base, 3500);
      var windowEnd = base <= 3500 ? base : 5000;
      return { due: due, windowEnd: windowEnd };
    }

    function setNote(text) {
      if (!noteEl) return;
      noteEl.hidden = !text;
      noteEl.textContent = text || "";
    }

    function render() {
      var last = num(lastEl);
      var now = num(nowEl);
      var months = num(monthsEl);
      if (!isFinite(last) || !isFinite(now) || last < 0 || now < 0) {
        result.hidden = true;
        lastText = "";
        return;
      }
      if (now < last) {
        result.hidden = false;
        kickerEl.textContent = "Check the mileage";
        statusEl.textContent = "Current odometer is below the last oil change mileage.";
        nextEl.textContent = "";
        setNote("");
        lastText = statusEl.textContent + "\nTrueFix Auto — (719) 877-3191";
        return;
      }

      var span = interval();
      var dueAt = last + span.due;
      var remain = dueAt - now;
      var timeDue = isFinite(months) && months >= 6;
      var kicker;
      var status;

      if (remain <= 0 || timeDue) {
        kicker = "Oil change status";
        if (remain < 0) status = "Due now · " + fmt(Math.abs(remain)) + " miles overdue";
        else status = "Due now";
        if (timeDue && remain > 0) status = "Due now · 6 months or more since the last change";
      } else {
        kicker = "Miles until next oil change";
        status = fmt(remain);
      }

      kickerEl.textContent = kicker;
      statusEl.textContent = status;
      nextEl.textContent = "Next due mileage: " + fmt(dueAt);

      if (severeOn && span.windowEnd > span.due) {
        setNote("Severe window: " + fmt(last + span.due) + " to " + fmt(last + span.windowEnd) + " miles.");
      } else if (severeOn) {
        setNote("Severe / Colorado Springs driving keeps the shorter interval for this oil type.");
      } else {
        setNote("");
      }

      result.hidden = false;
      lastText = [kicker + ": " + status, nextEl.textContent, noteEl && !noteEl.hidden ? noteEl.textContent : "", "TrueFix Auto — (719) 877-3191"].filter(Boolean).join("\n");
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
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { flash(btn, okLabel); }).catch(function () { flash(btn, okLabel); });
        return;
      }
      flash(btn, okLabel);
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
          navigator.share(payload).catch(function () {});
          return;
        }
        copyText(lastText, shareBtn, "Copied to share!");
      });
    }
  }

  Array.prototype.forEach.call(roots, bind);
})();
