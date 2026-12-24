(function () {
  var root = document.getElementById("tfa-sample");
  if (!root) return;

  var items = Array.prototype.slice.call(root.querySelectorAll("[data-status]"));
  var filters = Array.prototype.slice.call(root.querySelectorAll("[data-filter]"));
  var sections = Array.prototype.slice.call(root.querySelectorAll("[data-section]"));
  var empty = document.getElementById("si-empty");
  var totalEl = document.getElementById("si-total");
  var choicesEl = document.getElementById("si-choices-copy");
  var recs = Array.prototype.slice.call(root.querySelectorAll("[data-rec]"));
  var barGood = root.querySelector("[data-bar='good']");
  var barMonitor = root.querySelector("[data-bar='monitor']");
  var barAttention = root.querySelector("[data-bar='attention']");
  var currentFilter = "all";

  function counts() {
    var tally = { all: items.length, good: 0, monitor: 0, attention: 0 };
    items.forEach(function (item) {
      var status = item.getAttribute("data-status");
      if (tally[status] != null) tally[status] += 1;
    });
    return tally;
  }

  function paintCounts() {
    var tally = counts();
    if (totalEl) totalEl.textContent = tally.all + " items inspected";
    filters.forEach(function (btn) {
      var key = btn.getAttribute("data-filter");
      var countNode = btn.querySelector("[data-count]");
      if (countNode && tally[key] != null) countNode.textContent = String(tally[key]);
    });
    if (tally.all) {
      if (barGood) barGood.style.width = (tally.good / tally.all) * 100 + "%";
      if (barMonitor) barMonitor.style.width = (tally.monitor / tally.all) * 100 + "%";
      if (barAttention) barAttention.style.width = (tally.attention / tally.all) * 100 + "%";
    }
    sections.forEach(function (section) {
      var sectionItems = Array.prototype.slice.call(section.querySelectorAll("[data-status]"));
      var good = 0;
      var monitor = 0;
      var attention = 0;
      sectionItems.forEach(function (item) {
        var status = item.getAttribute("data-status");
        if (status === "good") good += 1;
        if (status === "monitor") monitor += 1;
        if (status === "attention") attention += 1;
      });
      var goodNode = section.querySelector("[data-dot='good']");
      var monitorNode = section.querySelector("[data-dot='monitor']");
      var attentionNode = section.querySelector("[data-dot='attention']");
      if (goodNode) goodNode.textContent = "• " + good;
      if (monitorNode) monitorNode.textContent = "• " + monitor;
      if (attentionNode) attentionNode.textContent = "• " + attention;
    });
  }

  function applyFilter(next) {
    currentFilter = next || "all";
    filters.forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-filter") === currentFilter ? "true" : "false");
    });
    var visible = 0;
    items.forEach(function (item) {
      var show = currentFilter === "all" || item.getAttribute("data-status") === currentFilter;
      item.hidden = !show;
      if (show) visible += 1;
    });
    sections.forEach(function (section) {
      var any = Array.prototype.some.call(section.querySelectorAll("[data-status]"), function (item) {
        return !item.hidden;
      });
      section.hidden = !any;
    });
    if (empty) empty.hidden = visible !== 0;
  }

  function choiceSummary() {
    if (!choicesEl) return;
    var approved = [];
    var declined = [];
    recs.forEach(function (card) {
      var name = card.getAttribute("data-rec");
      var state = card.getAttribute("data-choice") || "";
      if (state === "approve") approved.push(name);
      if (state === "decline") declined.push(name);
    });
    if (!approved.length && !declined.length) {
      choicesEl.textContent = "Nothing decided yet. Demo only — nothing is sent. On a real visit, we never touch a bolt without your OK.";
      return;
    }
    var parts = [];
    if (approved.length) parts.push("Approved: " + approved.join(", "));
    if (declined.length) parts.push("Declined: " + declined.join(", "));
    choicesEl.textContent = parts.join(". ") + ". Demo only — nothing is sent. On a real visit, we never touch a bolt without your OK.";
  }

  function setChoice(card, next) {
    var current = card.getAttribute("data-choice") || "";
    var value = current === next ? "" : next;
    card.setAttribute("data-choice", value);
    var approve = card.querySelector("[data-choice-btn='approve']");
    var decline = card.querySelector("[data-choice-btn='decline']");
    if (approve) approve.setAttribute("aria-pressed", value === "approve" ? "true" : "false");
    if (decline) decline.setAttribute("aria-pressed", value === "decline" ? "true" : "false");
    choiceSummary();
  }

  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyFilter(btn.getAttribute("data-filter"));
    });
  });

  recs.forEach(function (card) {
    var approve = card.querySelector("[data-choice-btn='approve']");
    var decline = card.querySelector("[data-choice-btn='decline']");
    if (approve) approve.addEventListener("click", function () { setChoice(card, "approve"); });
    if (decline) decline.addEventListener("click", function () { setChoice(card, "decline"); });
  });

  root.querySelectorAll("[data-jump]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      var id = link.getAttribute("data-jump");
      var target = id ? document.getElementById(id) : null;
      if (!target) return;
      event.preventDefault();
      if (target.hidden || (target.closest("[data-section]") && target.closest("[data-section]").hidden)) {
        applyFilter("all");
      }
      target.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start"
      });
      if (typeof target.focus === "function") target.focus({ preventScroll: true });
    });
  });

  paintCounts();
  applyFilter("all");
  choiceSummary();
})();
