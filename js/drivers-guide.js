(function () {
  var root = document.getElementById("tfa-guide");
  if (!root) return;

  var PHONE = (window.TFAShare && window.TFAShare.PHONE_LINE) || "TrueFix Auto — (719) 877-3191";

  function textOf(el) {
    return el ? String(el.textContent || "").replace(/\s+/g, " ").trim() : "";
  }

  function pageUrl() {
    if (window.TFAShare && typeof window.TFAShare.canonicalToolUrl === "function") {
      return window.TFAShare.canonicalToolUrl();
    }
    return "https://truefixauto.co/drivers-guide.html";
  }

  function pack(summary) {
    if (window.TFAShare && typeof window.TFAShare.pack === "function") {
      return window.TFAShare.pack(summary, pageUrl());
    }
    return [summary, pageUrl(), PHONE].filter(Boolean).join("\n");
  }

  function flash(btn, label) {
    if (window.TFAShare && typeof window.TFAShare.flash === "function") {
      window.TFAShare.flash(btn, label);
      return;
    }
    if (!btn) return;
    var original = btn.getAttribute("data-tfa-label") || btn.textContent;
    btn.setAttribute("data-tfa-label", original);
    btn.textContent = label;
    window.setTimeout(function () { btn.textContent = original; }, 1600);
  }

  function copyText(text) {
    if (window.TFAShare && typeof window.TFAShare.copyText === "function") {
      return window.TFAShare.copyText(text);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return Promise.reject(new Error("copy"));
  }

  function shareText(title, text, btn) {
    var payload = { title: title, text: text, url: pageUrl() };
    if (window.TFAShare && typeof window.TFAShare.sharePayload === "function") {
      return window.TFAShare.sharePayload(payload, btn);
    }
    flash(btn, "Copied to share!");
    return copyText(text);
  }

  function cardSummary(card) {
    if (!card) return "";
    var custom = card.getAttribute("data-share-text");
    if (custom) return custom;
    var title = textOf(card.querySelector("h2, h3"));
    var lines = [];
    if (title) lines.push(title);
    card.querySelectorAll("li, .dg-step p, .dg-lead").forEach(function (node) {
      var line = textOf(node);
      if (line) lines.push(line);
    });
    return lines.join("\n");
  }

  function checklistSummary() {
    var card = document.getElementById("dg-checklist-card");
    if (!card) return "";
    var items = Array.prototype.slice.call(card.querySelectorAll("[data-check]"));
    var done = [];
    var open = [];
    items.forEach(function (box) {
      var label = textOf(box.closest("label") || box.parentNode);
      if (!label) return;
      if (box.checked) done.push(label);
      else open.push(label);
    });
    var lines = ["TrueFix Auto First-Car Checklist"];
    lines.push(done.length + " checked, " + open.length + " still open.");
    if (done.length) lines.push("Checked: " + done.join("; "));
    if (open.length) lines.push("Still open: " + open.join("; "));
    return lines.join("\n");
  }

  function summaryFor(card) {
    if (card && card.id === "dg-checklist-card") return checklistSummary();
    return cardSummary(card);
  }

  root.addEventListener("change", function (event) {
    var box = event.target.closest("[data-check]");
    if (!box) return;
    var row = box.closest(".dg-check");
    if (row) row.classList.toggle("is-on", box.checked);
    var count = document.getElementById("dg-check-count");
    if (count) {
      var boxes = root.querySelectorAll("[data-check]");
      var n = 0;
      boxes.forEach(function (item) { if (item.checked) n += 1; });
      count.textContent = n + " of " + boxes.length + " checked";
    }
  });

  root.addEventListener("click", function (event) {
    var copyBtn = event.target.closest("[data-dg-copy]");
    if (copyBtn) {
      event.preventDefault();
      var card = copyBtn.closest("[data-dg-card]");
      var summary = summaryFor(card);
      if (!summary) return;
      flash(copyBtn, "Copied!");
      copyText(pack(summary)).then(function () { flash(copyBtn, "Copied!"); }).catch(function () {});
      return;
    }
    var shareBtn = event.target.closest("[data-dg-share]");
    if (shareBtn) {
      event.preventDefault();
      var shareCard = shareBtn.closest("[data-dg-card]");
      var shareSummary = summaryFor(shareCard);
      if (!shareSummary) return;
      var title = textOf(shareCard && shareCard.querySelector("h2, h3")) || "TrueFix Driver's Guide";
      shareText(title, pack(shareSummary), shareBtn);
    }
  });
})();
