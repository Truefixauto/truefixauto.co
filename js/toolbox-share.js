(function () {
  var PHONE_LINE = "TrueFix Auto — (719) 877-3191";
  var SITE = "https://truefixauto.co";
  var COPY_OK = "Copied!";
  var SHARE_OK = "Copied to share!";

  var TOOLS = {
    "tfa-toolbox": {
      title: "TrueFix Auto Toolbox",
      blurb: "Free TrueFix Auto Toolbox for Colorado Springs drivers. Warning lights, codes, maintenance, VIN, recalls, fluids, and more."
    },
    "tfa-codes": {
      title: "Look Up an OBD-II Code",
      blurb: "Look up an OBD-II code with TrueFix Auto. Short readout of what the code means and what a shop checks first."
    },
    "tfa-lights": {
      title: "Dashboard warning lights",
      blurb: "Tap a dashboard warning light for a short TrueFix Auto next step."
    },
    "tfa-sample": {
      title: "Sample Digital Inspection",
      blurb: "See a sample TrueFix Auto digital inspection with measurements and Approve or Decline."
    },
    "tfa-fluids": {
      title: "Fluid Check Guide",
      blurb: "Check a fluid, puddle, or under-hood smell with the TrueFix Auto Fluid Check Guide."
    },
    "tfa-due": {
      title: "What's due on my car?",
      blurb: "See what maintenance is due now, coming up next, and the next scheduled milestone with TrueFix Auto."
    },
    "tfa-recall": {
      title: "Recall Checker",
      blurb: "Look up NHTSA recall campaigns for a year, make, and model with TrueFix Auto. Confirm the exact VIN at nhtsa.gov/recalls."
    },
    "tfa-vin": {
      title: "VIN Decoder",
      blurb: "Check a 17-character VIN and decode the vehicle with TrueFix Auto."
    },
    "tfa-safe": {
      title: "Is It Safe to Drive?",
      blurb: "Get a red, amber, or green next step for a noise or symptom with TrueFix Auto."
    }
  };

  function textOf(el) {
    return el ? String(el.textContent || "").replace(/\s+/g, " ").trim() : "";
  }

  function maskVin(vin) {
    var clean = String(vin || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (clean.length !== 17) return "";
    return clean.slice(0, 3) + "••••••••••" + clean.slice(-4);
  }

  function activeToolId() {
    var host = document.getElementById("tb-tool-host");
    if (host && host.getAttribute("data-tool-id")) return host.getAttribute("data-tool-id");
    return document.body && document.body.id;
  }

  function pageMeta() {
    return TOOLS[activeToolId()] || {
      title: document.title || "TrueFix Auto Toolbox",
      blurb: "TrueFix Auto Toolbox"
    };
  }

  function cleanUrl(href) {
    try {
      var url = new URL(href || window.location.href, window.location.href);
      url.hash = "";
      url.searchParams.delete("no_analytics");
      url.searchParams.delete("book");
      if (url.hostname === "truefixauto.co" || url.hostname === "www.truefixauto.co") {
        url.protocol = "https:";
        url.hostname = "truefixauto.co";
      }
      return url.toString();
    } catch (err) {
      return SITE + (window.location.pathname || "/");
    }
  }

  function pageUrl() {
    return cleanUrl(window.location.href);
  }

  function canonicalToolUrl() {
    var path = window.location.pathname || "/toolbox.html";
    if (path === "/" || path === "") path = "/toolbox.html";
    if (window.location.hostname === "truefixauto.co" || window.location.hostname === "www.truefixauto.co") {
      return SITE + path;
    }
    return window.location.origin + path;
  }

  function pack(summary, url) {
    var lines = [];
    var note = String(summary || "").trim();
    if (note) lines.push(note);
    if (url) lines.push(url);
    lines.push(PHONE_LINE);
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
    if (window.TFAShare && window.TFAShare.copyText && window.TFAShare.copyText !== copyText) {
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
    var original = btn.getAttribute("data-tfa-label") || btn.textContent;
    btn.setAttribute("data-tfa-label", original);
    btn.textContent = label;
    btn.classList.add("is-copied");
    window.clearTimeout(btn._tfaShareTimer);
    btn._tfaShareTimer = window.setTimeout(function () {
      btn.textContent = original;
      btn.classList.remove("is-copied");
    }, 1600);
  }

  function hideManualCopy() {
    var box = document.getElementById("tfa-copy-fallback");
    if (box) box.remove();
  }

  function showManualCopy(text, anchor) {
    if (window.TFAShare && window.TFAShare.showManualCopy && window.TFAShare.showManualCopy !== showManualCopy) {
      return window.TFAShare.showManualCopy(text, anchor);
    }
    hideManualCopy();
    var wrap = document.createElement("div");
    wrap.id = "tfa-copy-fallback";
    wrap.className = "tfa-copy-fallback";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-label", "Copy this text manually");
    var note = document.createElement("p");
    note.textContent = "Copy is blocked in this browser. Select the text below, then copy it.";
    var area = document.createElement("textarea");
    area.readOnly = true;
    area.value = text;
    area.setAttribute("aria-label", "Text to copy");
    var close = document.createElement("button");
    close.type = "button";
    close.textContent = "Close";
    close.addEventListener("click", hideManualCopy);
    wrap.appendChild(note);
    wrap.appendChild(area);
    wrap.appendChild(close);
    var host = (anchor && anchor.parentNode) || document.body;
    host.appendChild(wrap);
    area.focus();
    area.select();
    return wrap;
  }

  function dueSummary() {
    var vehicle = textOf(document.getElementById("wd-vehicle-name"));
    if (!vehicle || vehicle === "Vehicle") return "";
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
    else lines.push("No items are at the current mileage milestone. This does not mean earlier services were completed.");
    return lines.join("\n");
  }

  function lightSummary() {
    var name = textOf(document.getElementById("wl-title"));
    if (!name) return "";
    var urgency = textOf(document.getElementById("wl-urgency"));
    var drive = textOf(document.getElementById("wl-drive"));
    var meaning = textOf(document.getElementById("wl-copy"));
    var lines = [name + (urgency ? " · " + urgency : "")];
    if (drive) lines.push("Can I keep driving? " + drive);
    if (meaning) lines.push(meaning);
    return lines.join("\n");
  }

  function codeSummary() {
    var cards = document.querySelectorAll("#cl-result .cl-card, #cl-result .cl-combo");
    if (!cards.length) return "";
    var lines = [];
    cards.forEach(function (card) {
      var code = textOf(card.querySelector(".cl-badge"));
      var title = textOf(card.querySelector("h3"));
      var urgency = textOf(card.querySelector(".cl-pill"));
      var means = textOf(card.querySelector("p"));
      var head = [code, title].filter(Boolean).join(" · ");
      if (urgency) head += " · " + urgency;
      if (head) lines.push(head);
      if (means) lines.push(means);
    });
    return lines.slice(0, 6).join("\n");
  }

  function vinSummary() {
    var vin = String((document.getElementById("vv-vin") || {}).value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (vin.length !== 17) return "";
    var verdict = textOf(document.getElementById("vv-verdict-title"));
    var decoded = textOf(document.getElementById("vv-specs-name"));
    var year = textOf(document.getElementById("vv-year"));
    var lines = ["VIN: " + maskVin(vin) + " (full VIN omitted from this share summary)"];
    if (verdict) lines.push(verdict);
    if (decoded) lines.push(decoded);
    else if (year && year !== "—") lines.push("Model year from digit 10: " + year);
    return lines.join("\n");
  }

  function recallSummary() {
    var vehicle = textOf(document.getElementById("rc-vehicle-name"));
    var verdict = textOf(document.getElementById("rc-verdict-title"));
    var sub = textOf(document.getElementById("rc-verdict-sub"));
    var vin = textOf(document.getElementById("rc-vehicle-vin"));
    if (!vehicle && !verdict) return "";
    var lines = [];
    var masked = maskVin(vin);
    if (vehicle) lines.push(vehicle + (masked ? " · VIN " + masked : ""));
    if (verdict) lines.push(verdict);
    if (sub) lines.push(sub);
    if (masked) lines.push("Full VIN omitted. Use Copy VIN if you want to share the 17-character VIN.");
    return lines.join("\n");
  }

  function sampleSummary() {
    var vehicle = textOf(document.querySelector(".si-vehicle-title"));
    var spec = textOf(document.querySelector(".si-spec"));
    var good = textOf(document.querySelector(".si-stat.is-good [data-count]"));
    var monitor = textOf(document.querySelector(".si-stat.is-monitor [data-count]"));
    var attention = textOf(document.querySelector(".si-stat.is-attention [data-count]"));
    var picks = textOf(document.getElementById("si-choices-copy"));
    var lines = ["TrueFix sample digital inspection"];
    if (vehicle) lines.push(vehicle);
    if (spec) lines.push(spec);
    if (good || monitor || attention) {
      lines.push((good || "0") + " good, " + (monitor || "0") + " monitor, " + (attention || "0") + " needs attention.");
    }
    if (picks) lines.push(picks);
    return lines.join("\n");
  }

  function fluidSummary() {
    var hoodTitle = textOf(document.getElementById("fc-title"));
    var hoodNote = textOf(document.getElementById("fc-verdict-note"));
    var leakTitle = textOf(document.getElementById("fc-leak-title"));
    var leakNext = textOf(document.getElementById("fc-leak-next"));
    var smellTitle = textOf(document.getElementById("fc-smell-title"));
    var smellNext = textOf(document.getElementById("fc-smell-next"));
    var puddleOn = document.getElementById("fc-tab-puddle") && !document.getElementById("fc-tab-puddle").hidden;
    if (puddleOn && leakTitle) return "Puddle check: " + leakTitle + (leakNext ? ". " + leakNext : "");
    if (puddleOn && smellTitle) return "Smell check: " + smellTitle + (smellNext ? ". " + smellNext : "");
    if (hoodTitle) return "Fluid check: " + hoodTitle + (hoodNote ? ". " + hoodNote : "");
    return "";
  }

  function safeSummary() {
    var title = textOf(document.getElementById("sd-result-title"));
    var verdict = textOf(document.getElementById("sd-verdict-title"));
    var note = textOf(document.getElementById("sd-note-text"));
    if (!title && !verdict) return "";
    var lines = [];
    if (verdict) lines.push(verdict);
    if (title) lines.push(title);
    if (note && note.indexOf("Shop note will land") === -1) lines.push(note);
    return lines.join("\n");
  }

  function resultSummary() {
    var id = activeToolId();
    if (id === "tfa-due") return dueSummary();
    if (id === "tfa-lights") return lightSummary();
    if (id === "tfa-codes") return codeSummary();
    if (id === "tfa-vin") return vinSummary();
    if (id === "tfa-recall") return recallSummary();
    if (id === "tfa-sample") return sampleSummary();
    if (id === "tfa-fluids") return fluidSummary();
    if (id === "tfa-safe") return safeSummary();
    return "";
  }

  function resultUrl() {
    return canonicalToolUrl();
  }

  function toolPayload() {
    var meta = pageMeta();
    var url = canonicalToolUrl();
    return {
      title: meta.title,
      text: pack(meta.blurb, url),
      url: url
    };
  }

  function resultPayload() {
    var meta = pageMeta();
    var summary = resultSummary();
    var url = resultUrl();
    if (!summary) return null;
    return {
      title: meta.title,
      text: pack(summary, url),
      url: url
    };
  }

  function sharePayload(payload, btn) {
    if (!payload || !payload.text) return Promise.resolve(false);
    if (navigator.share) {
      return navigator.share({
        title: payload.title,
        text: payload.text,
        url: payload.url
      }).then(function () {
        return true;
      }).catch(function (err) {
        if (err && err.name === "AbortError") return false;
        return copyText(payload.text).then(function () {
          flash(btn, SHARE_OK);
          return true;
        }).catch(function () {
          showManualCopy(payload.text, btn);
          return false;
        });
      });
    }
    return copyText(payload.text).then(function () {
      flash(btn, SHARE_OK);
      return true;
    }).catch(function () {
      showManualCopy(payload.text, btn);
      return false;
    });
  }

  function copyPayload(text, btn) {
    if (!text) return Promise.resolve(false);
    return copyText(text).then(function () {
      flash(btn, COPY_OK);
      return true;
    }).catch(function () {
      showManualCopy(text, btn);
      return false;
    });
  }

  function onClick(event) {
    var shareTool = event.target.closest("[data-tfa-share='tool']");
    if (shareTool) {
      event.preventDefault();
      sharePayload(toolPayload(), shareTool);
      return;
    }
    var copyLink = event.target.closest("[data-tfa-copy='link']");
    if (copyLink) {
      event.preventDefault();
      copyPayload(canonicalToolUrl(), copyLink);
      return;
    }
    var copyResult = event.target.closest("[data-tfa-copy='result']");
    if (copyResult) {
      event.preventDefault();
      var copyPack = resultPayload();
      if (copyPack) copyPayload(copyPack.text, copyResult);
      return;
    }
    var shareResult = event.target.closest("[data-tfa-share='result']");
    if (shareResult) {
      event.preventDefault();
      var sharePack = resultPayload();
      if (sharePack) sharePayload(sharePack, shareResult);
    }
  }

  function bind() {
    document.addEventListener("click", onClick);
  }

  window.TFAShare = Object.assign(window.TFAShare || {}, {
    pack: pack,
    pageUrl: pageUrl,
    canonicalToolUrl: canonicalToolUrl,
    copyText: copyText,
    flash: flash,
    maskVin: maskVin,
    showManualCopy: showManualCopy,
    resultSummary: resultSummary,
    resultPayload: resultPayload,
    toolPayload: toolPayload,
    sharePayload: sharePayload,
    copyPayload: copyPayload,
    PHONE_LINE: PHONE_LINE
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();
