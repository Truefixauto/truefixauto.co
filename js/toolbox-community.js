(function () {
  var drawer = document.getElementById("tb-community");
  var toggle = document.getElementById("tb-drawer-toggle");
  if (!drawer || !toggle) return;

  var STORE = "tfa-community-steps";
  var PHONE = "TrueFix Auto — (719) 877-3191";
  var slots = drawer.querySelectorAll(".tb-foam-slot");
  var cards = drawer.querySelectorAll("[data-resource-card]");

  function setOpen(open) {
    drawer.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    var cue = toggle.querySelector(".tb-drawer-cue");
    if (cue) {
      cue.textContent = open
        ? "PUSH CLOSED · DRIVER GUIDES & FIRST-CAR CHECKLIST"
        : "PULL OPEN · DRIVER GUIDES & FIRST-CAR CHECKLIST";
    }
  }

  function showCard(id) {
    slots.forEach(function (slot) {
      var on = slot.getAttribute("data-resource") === id;
      slot.classList.toggle("is-active", on);
      slot.setAttribute("aria-pressed", on ? "true" : "false");
    });
    cards.forEach(function (card) {
      card.hidden = card.getAttribute("data-resource-card") !== id;
    });
  }

  function readStore() {
    try { return JSON.parse(sessionStorage.getItem(STORE) || "{}") || {}; } catch (err) { return {}; }
  }

  function writeStore(saved) {
    try { sessionStorage.setItem(STORE, JSON.stringify(saved)); } catch (err) {}
  }

  function boxesFor(id) {
    var card = document.getElementById("tb-resource-" + id);
    return card ? card.querySelectorAll("[data-check]") : [];
  }

  function updateGuide(id) {
    var card = document.getElementById("tb-resource-" + id);
    if (!card) return;
    var boxes = boxesFor(id);
    var n = 0;
    boxes.forEach(function (box) { if (box.checked) n += 1; });
    var total = boxes.length;
    var countEl = card.querySelector("[data-check-count]");
    var fill = card.querySelector("[data-progress-fill]");
    var bar = card.querySelector("[role='progressbar']");
    var reset = card.querySelector("[data-reset]");
    if (countEl) countEl.textContent = n + " of " + total + " steps done";
    if (fill) fill.style.width = (total ? Math.round((n / total) * 100) : 0) + "%";
    if (bar) {
      bar.setAttribute("aria-valuemax", String(total));
      bar.setAttribute("aria-valuenow", String(n));
    }
    if (reset) reset.hidden = n < 1;
  }

  function loadChecks() {
    var saved = readStore();
    cards.forEach(function (card) {
      var id = card.getAttribute("data-resource-card");
      var guide = saved[id] || {};
      boxesFor(id).forEach(function (box) {
        box.checked = !!guide[box.getAttribute("data-check")];
      });
      updateGuide(id);
    });
  }

  function saveGuide(id) {
    var saved = readStore();
    var guide = {};
    boxesFor(id).forEach(function (box) {
      guide[box.getAttribute("data-check")] = !!box.checked;
    });
    saved[id] = guide;
    writeStore(saved);
    updateGuide(id);
  }

  function resetGuide(id) {
    boxesFor(id).forEach(function (box) { box.checked = false; });
    var saved = readStore();
    delete saved[id];
    writeStore(saved);
    updateGuide(id);
  }

  function textOf(el) {
    return el ? String(el.textContent || "").replace(/\s+/g, " ").trim() : "";
  }

  function cardText(id) {
    var card = document.getElementById("tb-resource-" + id);
    if (!card) return "";
    var lines = [textOf(card.querySelector("h3"))];
    var lead = textOf(card.querySelector(".tb-resource-lead"));
    if (lead) lines.push(lead);
    lines.push(textOf(card.querySelector("[data-check-count]")));
    card.querySelectorAll(".tb-check-list li").forEach(function (item, i) {
      var box = item.querySelector("input");
      var label = textOf(item.querySelector(".tb-step-text"));
      lines.push((box && box.checked ? "[x] " : "[ ] ") + (i + 1) + ". " + label);
    });
    var note = textOf(card.querySelector(".tb-resource-note"));
    if (note) lines.push(note);
    lines.push("https://truefixauto.co/toolbox.html");
    lines.push(PHONE);
    return lines.join("\n");
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.focus();
    area.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
    area.remove();
    return ok;
  }

  function copyText(text) {
    if (window.TFAShare && typeof window.TFAShare.copyText === "function") {
      return window.TFAShare.copyText(text);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        if (!fallbackCopy(text)) throw new Error("copy");
      });
    }
    return fallbackCopy(text) ? Promise.resolve() : Promise.reject(new Error("copy"));
  }

  function flash(btn, label) {
    if (!btn) return;
    if (window.TFAShare && typeof window.TFAShare.flash === "function") {
      window.TFAShare.flash(btn, label);
      return;
    }
    var original = btn.getAttribute("data-label") || btn.textContent;
    btn.setAttribute("data-label", original);
    btn.textContent = label;
    btn.classList.add("is-copied");
    window.clearTimeout(btn._tbTimer);
    btn._tbTimer = window.setTimeout(function () {
      btn.textContent = original;
      btn.classList.remove("is-copied");
    }, 1600);
  }

  toggle.addEventListener("click", function () {
    setOpen(!drawer.classList.contains("is-open"));
  });

  slots.forEach(function (slot) {
    slot.addEventListener("click", function () {
      if (!drawer.classList.contains("is-open")) setOpen(true);
      showCard(slot.getAttribute("data-resource"));
    });
  });

  drawer.addEventListener("change", function (event) {
    var box = event.target;
    if (!box || !box.matches || !box.matches("[data-check]")) return;
    saveGuide(box.getAttribute("data-guide"));
  });

  drawer.addEventListener("click", function (event) {
    var resetBtn = event.target.closest("[data-reset]");
    if (resetBtn) {
      event.preventDefault();
      resetGuide(resetBtn.getAttribute("data-reset"));
      return;
    }
    var copyBtn = event.target.closest("[data-copy-card]");
    if (copyBtn) {
      event.preventDefault();
      var copyId = copyBtn.getAttribute("data-copy-card");
      flash(copyBtn, "Copied!");
      copyText(cardText(copyId)).then(function () {
        flash(copyBtn, "Copied!");
      }).catch(function () {});
      return;
    }
    var shareBtn = event.target.closest("[data-share-card]");
    if (shareBtn) {
      event.preventDefault();
      var shareId = shareBtn.getAttribute("data-share-card");
      var payload = {
        title: textOf(document.querySelector("#tb-resource-" + shareId + " h3")) || "TrueFix Auto Toolbox",
        text: cardText(shareId),
        url: "https://truefixauto.co/toolbox.html"
      };
      if (window.TFAShare && typeof window.TFAShare.sharePayload === "function") {
        window.TFAShare.sharePayload(payload, shareBtn);
        return;
      }
      if (navigator.share) {
        navigator.share(payload).catch(function (err) {
          if (err && err.name === "AbortError") return;
          copyText(payload.text).then(function () { flash(shareBtn, "Copied to share!"); });
        });
        return;
      }
      flash(shareBtn, "Copied to share!");
      copyText(payload.text).then(function () {
        flash(shareBtn, "Copied to share!");
      }).catch(function () {});
    }
  });

  loadChecks();
})();
