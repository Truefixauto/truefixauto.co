(function () {
  var CONFIRM = "Copied! Paste into Schedule Service or save on your phone.";

  function textOf(el) {
    return el ? String(el.textContent || "").replace(/\s+/g, " ").trim() : "";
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

  function dueNotes() {
    var vehicle = textOf(document.getElementById("wd-vehicle-name"));
    if (!vehicle) return "";
    var nowN = textOf(document.getElementById("wd-n-now")) || "0";
    var soonN = textOf(document.getElementById("wd-n-soon")) || "0";
    var nowItems = [];
    var soonItems = [];
    document.querySelectorAll("#wd-rows .wd-row").forEach(function (row) {
      var name = textOf(row.querySelector(".wd-name"));
      if (!name) return;
      if (row.querySelector(".wd-pill.is-now")) nowItems.push(name);
      else if (row.querySelector(".wd-pill.is-soon")) soonItems.push(name);
    });
    var lines = [
      "What's due on my car: " + vehicle,
      nowN + " due now, " + soonN + " coming up next."
    ];
    if (nowItems.length) lines.push("Due now: " + nowItems.slice(0, 4).join(", ") + (nowItems.length > 4 ? "…" : ""));
    else if (soonItems.length) lines.push("Coming up next: " + soonItems.slice(0, 4).join(", ") + (soonItems.length > 4 ? "…" : ""));
    else lines.push("Nothing on the normal-service list is due right now.");
    return lines.slice(0, 4).join("\n");
  }

  function lightNotes() {
    var name = textOf(document.getElementById("wl-title"));
    if (!name) return "";
    var urgency = textOf(document.getElementById("wl-urgency"));
    var drive = textOf(document.getElementById("wl-drive"));
    var meaning = textOf(document.getElementById("wl-copy"));
    var lines = [name + (urgency ? " · " + urgency : "")];
    if (drive) lines.push("Can I keep driving? " + drive);
    if (meaning) lines.push(meaning);
    return lines.slice(0, 4).join("\n");
  }

  function safeNotes() {
    var picked = document.querySelector('input[name="symptom"]:checked');
    if (!picked) return "";
    var panel = document.getElementById("panel-" + picked.value);
    if (!panel) return "";
    var label = textOf(picked.parentNode.querySelector("span"));
    var heading = textOf(panel.querySelector("h2"));
    var answer = textOf(panel.querySelector(".safe-answer"));
    var lines = ["Safe to drive? " + label];
    if (heading) lines.push(heading);
    if (answer) lines.push(answer);
    return lines.slice(0, 4).join("\n");
  }

  function vinNotes() {
    var vin = String((document.getElementById("vv-vin") || {}).value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (vin.length !== 17) return "";
    var verdict = textOf(document.getElementById("vv-verdict-title"));
    var decoded = textOf(document.getElementById("vv-specs-name"));
    var year = textOf(document.getElementById("vv-year"));
    var masked = vin.slice(0, 3) + "••••••••••" + vin.slice(-4);
    var lines = ["VIN: " + masked + " (full VIN omitted from this share summary)"];
    if (verdict) lines.push(verdict);
    if (decoded) lines.push(decoded);
    else if (year && year !== "—") lines.push("Model year from digit 10: " + year);
    return lines.slice(0, 4).join("\n");
  }

  function recallNotes() {
    var vehicle = textOf(document.getElementById("rc-vehicle-name"));
    var verdict = textOf(document.getElementById("rc-verdict-title"));
    var sub = textOf(document.getElementById("rc-verdict-sub"));
    var vin = textOf(document.getElementById("rc-vehicle-vin"));
    if (!vehicle && !verdict) return "";
    var lines = [];
    var masked = String(vin || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    masked = masked.length === 17 ? masked.slice(0, 3) + "••••••••••" + masked.slice(-4) : "";
    if (vehicle) lines.push(vehicle + (masked ? " · VIN " + masked : ""));
    if (verdict) lines.push(verdict);
    if (sub) lines.push(sub);
    return lines.slice(0, 4).join("\n");
  }

  function notesForPage() {
    if (document.getElementById("wd-results")) return dueNotes();
    if (document.getElementById("wl-result")) return lightNotes();
    if (document.getElementById("safe-result")) return safeNotes();
    if (document.getElementById("vv-results")) return vinNotes();
    if (document.getElementById("rc-results")) return recallNotes();
    return "";
  }

  function syncVinButton() {
    var wrap = document.getElementById("vv-notes-wrap");
    if (!wrap) return;
    var vin = String((document.getElementById("vv-vin") || {}).value || "").replace(/[^A-Za-z0-9]/g, "");
    wrap.hidden = vin.length !== 17;
  }

  function bind() {
    var btn = document.getElementById("tfa-copy-notes");
    if (!btn || btn.getAttribute("data-bound") === "1") return;
    btn.setAttribute("data-bound", "1");
    var status = document.getElementById("tfa-copy-notes-status");
    btn.addEventListener("click", function () {
      var text = notesForPage();
      if (!text) return;
      copyText(text).then(function () {
        btn.classList.add("is-copied");
        if (status) {
          status.hidden = false;
          status.textContent = CONFIRM;
        }
      }).catch(function () {
        if (window.TFAShare && TFAShare.showManualCopy) TFAShare.showManualCopy(text, btn);
        if (status) {
          status.hidden = false;
          status.textContent = "Copy blocked. Select the text and copy it yourself.";
        }
      });
    });
    var vinInput = document.getElementById("vv-vin");
    if (vinInput) {
      vinInput.addEventListener("input", syncVinButton);
      document.querySelectorAll(".vv-sample, #vv-clear, #vv-paste").forEach(function (el) {
        el.addEventListener("click", function () { setTimeout(syncVinButton, 0); });
      });
      syncVinButton();
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();
