(function () {
  var data = window.TFA_SAFE_DRIVE;
  if (!data) return;

  var state = {
    zone: "all",
    sense: "hear",
    when: "any",
    query: "",
    scenarioId: "",
    flags: {}
  };

  function $(id) { return document.getElementById(id); }

  function zoneLabel(id) {
    for (var i = 0; i < data.zones.length; i++) {
      if (data.zones[i].id === id) return data.zones[i].label;
    }
    return id;
  }

  function senseLabel(id) {
    for (var i = 0; i < data.senses.length; i++) {
      if (data.senses[i].id === id) return data.senses[i].label;
    }
    return id;
  }

  function whenLabel(id) {
    for (var i = 0; i < data.when.length; i++) {
      if (data.when[i].id === id) return data.when[i].label;
    }
    return id;
  }

  function scenarioById(id) {
    for (var i = 0; i < data.scenarios.length; i++) {
      if (data.scenarios[i].id === id) return data.scenarios[i];
    }
    return null;
  }

  function activeFlags() {
    var list = [];
    for (var i = 0; i < data.flags.length; i++) {
      if (state.flags[data.flags[i].id]) list.push(data.flags[i]);
    }
    return list;
  }

  function normalize(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function haystack(item) {
    return normalize([
      item.title,
      item.why,
      item.take,
      item.check,
      item.shop,
      zoneLabel(item.zone),
      item.zone,
      senseLabel(item.sense),
      item.sense,
      (item.keywords || []).join(" "),
      (item.codes || []).join(" "),
      (item.culprits || []).join(" "),
      (item.when || []).join(" ")
    ].join(" "));
  }

  function queryMatch(item, query) {
    var tokens = normalize(query).split(/\s+/).filter(Boolean);
    if (!tokens.length) return true;
    var hay = haystack(item);
    return tokens.every(function (token) { return hay.indexOf(token) !== -1; });
  }

  function matches(item) {
    if (state.query) return queryMatch(item, state.query);
    if (state.zone !== "all" && item.zone !== state.zone) return false;
    if (item.sense !== state.sense) return false;
    if (state.when !== "any" && item.when.indexOf(state.when) === -1 && item.when.indexOf("any") === -1) return false;
    return true;
  }

  function filtered() {
    return data.scenarios.filter(matches);
  }

  function currentVerdict() {
    if (activeFlags().length) return data.verdicts.red;
    var item = scenarioById(state.scenarioId);
    if (item) return data.verdicts[item.verdict];
    return null;
  }

  function currentSystem() {
    var item = scenarioById(state.scenarioId);
    if (item && item.system) return item.system;
    var flags = activeFlags();
    if (flags.length && data.flagSystems) return data.flagSystems[flags[0].id] || "fluids";
    return "";
  }

  function currentQuestions() {
    var system = currentSystem();
    return (system && data.questions && data.questions[system]) ? data.questions[system] : [];
  }

  function currentTake() {
    var item = scenarioById(state.scenarioId);
    if (item && item.take) return item.take;
    if (activeFlags().length) return data.flagTake || "";
    return "";
  }

  function currentGrade() {
    var item = scenarioById(state.scenarioId);
    if (item && item.gradeNote) return item.gradeNote;
    var flags = activeFlags();
    if (!flags.length || !data.gradeNotes) return "";
    if (flags[0].id === "pedal") return data.gradeNotes.brakes;
    if (flags[0].id === "temp") return data.gradeNotes.cooling;
    return "";
  }

  function shopNote() {
    var parts = [];
    var item = scenarioById(state.scenarioId);
    if (item) {
      parts.push(zoneLabel(item.zone));
      parts.push(item.title + (state.when !== "any" ? " · " + whenLabel(state.when) : ""));
    } else if (state.zone !== "all") {
      parts.push(zoneLabel(state.zone));
    }
    var flags = activeFlags();
    if (flags.length) {
      parts.push("Stop-driving warning: " + flags.map(function (f) { return f.label; }).join("; "));
    }
    var summary = parts.join(" • ");
    var questions = currentQuestions();
    if (!summary && !questions.length) return "";
    var lines = [];
    if (summary) lines.push(summary);
    if (questions.length) {
      lines.push("3 questions to ask any mechanic:");
      questions.forEach(function (q, i) {
        lines.push((i + 1) + ". " + q);
      });
    }
    return lines.join("\n");
  }

  function setPressed(nodes, attr, value) {
    for (var i = 0; i < nodes.length; i++) {
      var on = nodes[i].getAttribute(attr) === value;
      nodes[i].classList.toggle("is-on", on);
      nodes[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  function renderZones() {
    setPressed(document.querySelectorAll("[data-zone]"), "data-zone", state.zone);
    var hits = document.querySelectorAll(".sd-zone-hit, .sd-pin");
    for (var i = 0; i < hits.length; i++) {
      hits[i].classList.toggle("is-on", hits[i].getAttribute("data-zone") === state.zone);
    }
    var status = $("sd-zone-status");
    var now = $("sd-zone-now");
    var picked = state.zone && state.zone !== "all";
    if (status) status.hidden = !picked;
    if (now) now.textContent = picked ? zoneLabel(state.zone) : "";
  }

  function renderSenses() {
    setPressed(document.querySelectorAll("[data-sense]"), "data-sense", state.sense);
  }

  function renderWhen() {
    setPressed(document.querySelectorAll("[data-when]"), "data-when", state.when);
  }

  function renderQuicks() {
    var buttons = document.querySelectorAll("[data-quick]");
    for (var i = 0; i < buttons.length; i++) {
      var on = buttons[i].getAttribute("data-quick") === state.scenarioId;
      buttons[i].classList.toggle("is-on", on);
      buttons[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  function renderSearch() {
    var input = $("sd-search");
    var clear = $("sd-search-clear");
    var status = $("sd-search-status");
    if (input && input.value !== state.query) input.value = state.query;
    if (clear) clear.hidden = !state.query;
    if (!status) return;
    if (!state.query) {
      status.hidden = true;
      status.textContent = "";
      return;
    }
    var count = filtered().length;
    status.hidden = false;
    status.textContent = count === 1 ? "1 matching note" : count + " matching notes";
  }

  function renderCards() {
    var wrap = $("sd-cards");
    var empty = $("sd-empty");
    var list = filtered();
    wrap.innerHTML = "";
    if (!list.length) {
      empty.hidden = false;
      empty.textContent = state.query
        ? "No notes match those words. Try grinding, smoke, oil light, or sweet smell."
        : "No notes match this mix. Try Show all areas, Any time, or another way you notice it.";
      return;
    }
    empty.hidden = true;
    list.forEach(function (item) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sd-card" + (item.id === state.scenarioId ? " is-on" : "");
      btn.setAttribute("data-scenario", item.id);
      btn.setAttribute("aria-pressed", item.id === state.scenarioId ? "true" : "false");
      btn.innerHTML = "<strong></strong><span></span>";
      btn.querySelector("strong").textContent = item.title;
      btn.querySelector("span").textContent = zoneLabel(item.zone);
      wrap.appendChild(btn);
    });
  }

  function renderMeter() {
    var verdict = currentVerdict();
    var rows = document.querySelectorAll("[data-verdict]");
    for (var i = 0; i < rows.length; i++) {
      var on = verdict && rows[i].getAttribute("data-verdict") === verdict.key;
      rows[i].classList.toggle("is-on", !!on);
    }
    var live = $("sd-live");
    if (live) live.textContent = verdict ? verdict.title + ". " + verdict.blurb : "Type what's happening, tap a common issue, or flip a stop-driving warning sign.";
  }

  function chip(href, label) {
    var a = document.createElement("a");
    a.className = "sd-chip";
    a.href = href;
    a.textContent = label;
    return a;
  }

  function headerOffset() {
    var nav = document.querySelector(".nav");
    var holiday = document.getElementById("tfa-holiday");
    var navH = nav ? nav.getBoundingClientRect().height : 0;
    var holH = 0;
    if (holiday && getComputedStyle(holiday).display !== "none") {
      holH = holiday.getBoundingClientRect().height || 0;
    }
    return Math.ceil(holH + navH + 12);
  }

  function meterComfortablyInView() {
    var meter = $("sd-meter") || $("sd-result");
    if (!meter) return false;
    var rect = meter.getBoundingClientRect();
    var topMin = headerOffset();
    var viewH = window.innerHeight || document.documentElement.clientHeight;
    var visibleTop = Math.max(rect.top, topMin);
    var visibleBottom = Math.min(rect.bottom, viewH - 12);
    var visible = visibleBottom - visibleTop;
    return rect.top >= topMin - 8 && visible >= Math.min(Math.max(rect.height, 1), 140);
  }

  function pulseMeter() {
    var result = $("sd-result");
    if (!result) return;
    result.classList.remove("is-just-updated");
    void result.offsetWidth;
    result.classList.add("is-just-updated");
    window.setTimeout(function () {
      result.classList.remove("is-just-updated");
    }, 900);
  }

  function scrollResultIntoView() {
    var result = $("sd-result");
    if (!result) return;
    pulseMeter();
    if (meterComfortablyInView()) return;
    result.style.scrollMarginTop = headerOffset() + "px";
    result.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderResult() {
    var panel = $("sd-result");
    var item = scenarioById(state.scenarioId);
    var flags = activeFlags();
    var override = $("sd-override");
    var body = $("sd-result-body");
    var more = $("sd-result-more");
    var note = $("sd-note-text");
    var actions = $("sd-actions");
    var takeBox = $("sd-take");
    var questionsBox = $("sd-questions");
    var grade = $("sd-grade");

    renderMeter();

    if (!item && !flags.length) {
      panel.hidden = false;
      panel.classList.remove("is-live");
      override.hidden = true;
      body.hidden = true;
      if (more) more.hidden = true;
      actions.hidden = true;
      if (takeBox) takeBox.hidden = true;
      if (questionsBox) questionsBox.hidden = true;
      if (grade) {
        grade.hidden = true;
        grade.textContent = "";
      }
      var copyWrap = document.querySelector(".sd-note-copy");
      if (copyWrap) copyWrap.hidden = true;
      $("sd-result-title").textContent = "Start with a word or a tap";
      $("sd-result-lead").hidden = false;
      $("sd-result-lead").textContent = "Type what's happening, tap a common issue, or flip a stop-driving warning sign. The meter will show the next step.";
      note.textContent = "Shop note will land here once you pick a symptom.";
      return;
    }

    panel.hidden = false;
    panel.classList.add("is-live");
    $("sd-result-lead").hidden = true;
    body.hidden = false;
    if (more) more.hidden = false;
    actions.hidden = false;
    var copyWrapOn = document.querySelector(".sd-note-copy");
    if (copyWrapOn) copyWrapOn.hidden = false;
    override.hidden = !flags.length;
    if (flags.length) override.textContent = data.overrideCopy;

    if (item) {
      $("sd-result-title").textContent = item.title;
      $("sd-why").textContent = item.why;
      var ul = $("sd-culprits");
      ul.innerHTML = "";
      item.culprits.forEach(function (c) {
        var li = document.createElement("li");
        li.textContent = c;
        ul.appendChild(li);
      });
      $("sd-check").textContent = item.check;
      $("sd-shop").textContent = item.shop;
      if (takeBox) {
        takeBox.hidden = false;
        $("sd-take-text").textContent = currentTake();
      }
      var links = $("sd-links");
      links.innerHTML = "";
      (item.codes || []).forEach(function (code) {
        links.appendChild(chip("/code-lookup.html?code=" + encodeURIComponent(code), code));
      });
      if (item.lights) links.appendChild(chip("/warning-lights.html", "Warning lights"));
      if (item.service) links.appendChild(chip(item.service.href, item.service.label));
    } else {
      $("sd-result-title").textContent = "Stop-driving warning";
      $("sd-why").textContent = "A stop-driving warning sign is happening right now, so the meter stays red even before you pick a single symptom.";
      $("sd-culprits").innerHTML = "<li>Stop in a safe spot</li><li>Shut the engine off if it is safe to do so</li><li>Call for a tow</li>";
      $("sd-check").textContent = "Do not keep driving to finish the trip. Get people clear of traffic first.";
      $("sd-shop").textContent = "Call TrueFix and tell us the warning sign. We will help you plan the tow and the inspection.";
      if (takeBox) {
        takeBox.hidden = false;
        $("sd-take-text").textContent = currentTake();
      }
      $("sd-links").innerHTML = "";
      $("sd-links").appendChild(chip("/warning-lights.html", "Warning lights"));
    }

    var gradeText = currentGrade();
    if (grade) {
      grade.hidden = !gradeText;
      grade.textContent = gradeText || "";
    }

    var questions = currentQuestions();
    if (questionsBox) {
      questionsBox.hidden = !questions.length;
      var list = $("sd-question-list");
      list.innerHTML = "";
      questions.forEach(function (q) {
        var li = document.createElement("li");
        li.textContent = q;
        list.appendChild(li);
      });
    }

    var summary = shopNote().split("\n")[0];
    note.textContent = summary || "Shop note will land here once you pick a symptom.";
  }

  function render() {
    renderZones();
    renderSenses();
    renderWhen();
    renderQuicks();
    renderSearch();
    renderCards();
    renderResult();
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
      area.remove();
      if (ok) resolve();
      else reject(new Error("copy"));
    });
  }

  function showCopyStatus(message) {
    $("sd-copy-status").hidden = false;
    $("sd-copy-status").textContent = message;
  }

  function isMobileShare() {
    return window.matchMedia("(max-width: 959px)").matches || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || "");
  }

  function selectScenario(id, shouldScroll) {
    var picked = scenarioById(id);
    if (!picked) return;
    state.scenarioId = picked.id;
    state.zone = picked.zone;
    state.sense = picked.sense;
    render();
    if (shouldScroll) scrollResultIntoView();
  }

  function bind() {
    document.addEventListener("click", function (e) {
      var zoneBtn = e.target.closest("[data-zone]");
      if (zoneBtn) {
        state.zone = zoneBtn.getAttribute("data-zone");
        var still = scenarioById(state.scenarioId);
        if (still && state.zone !== "all" && still.zone !== state.zone) state.scenarioId = "";
        render();
        return;
      }
      var senseBtn = e.target.closest("[data-sense]");
      if (senseBtn) {
        state.sense = senseBtn.getAttribute("data-sense");
        var keep = scenarioById(state.scenarioId);
        if (keep && keep.sense !== state.sense) state.scenarioId = "";
        render();
        return;
      }
      var whenBtn = e.target.closest("[data-when]");
      if (whenBtn) {
        state.when = whenBtn.getAttribute("data-when");
        render();
        return;
      }
      var quick = e.target.closest("[data-quick]");
      if (quick) {
        state.query = "";
        selectScenario(quick.getAttribute("data-quick"), true);
        return;
      }
      var card = e.target.closest("[data-scenario]");
      if (card) {
        selectScenario(card.getAttribute("data-scenario"), true);
        return;
      }
      var flag = e.target.closest("[data-flag]");
      if (flag) {
        var id = flag.getAttribute("data-flag");
        state.flags[id] = !state.flags[id];
        flag.classList.toggle("is-on", !!state.flags[id]);
        flag.setAttribute("aria-pressed", state.flags[id] ? "true" : "false");
        renderResult();
        if (state.flags[id]) scrollResultIntoView();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var hit = e.target.closest(".sd-zone-hit");
      if (!hit) return;
      e.preventDefault();
      hit.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });

    $("sd-search").addEventListener("input", function () {
      state.query = $("sd-search").value;
      var list = filtered();
      if (state.scenarioId && list.every(function (item) { return item.id !== state.scenarioId; })) {
        state.scenarioId = "";
      }
      render();
    });

    $("sd-search-clear").addEventListener("click", function () {
      state.query = "";
      $("sd-search").value = "";
      $("sd-search").focus();
      render();
    });

    $("sd-reset").addEventListener("click", function () {
      state.zone = "all";
      state.sense = "hear";
      state.when = "any";
      state.query = "";
      state.scenarioId = "";
      state.flags = {};
      document.querySelectorAll("[data-flag]").forEach(function (btn) {
        btn.classList.remove("is-on");
        btn.setAttribute("aria-pressed", "false");
      });
      $("sd-copy").classList.remove("is-copied");
      $("sd-copy").textContent = "Copy notes";
      $("sd-share").classList.remove("is-copied");
      $("sd-share").textContent = "Share / Text this note";
      $("sd-copy-status").hidden = true;
      if ($("sd-when-fold")) $("sd-when-fold").open = false;
      render();
    });

    $("sd-copy").addEventListener("click", function () {
      var text = shopNote();
      if (!text) return;
      copyText(text).then(function () {
        $("sd-copy").classList.add("is-copied");
        $("sd-copy").textContent = "Copied!";
        showCopyStatus("Copied! Paste into Schedule Service or read it on the phone.");
      }).catch(function () {
        showCopyStatus(text);
      });
    });

    $("sd-share").addEventListener("click", function () {
      var text = shopNote();
      if (!text) return;
      if (isMobileShare() && navigator.share) {
        navigator.share({ title: "TrueFix shop note", text: text }).then(function () {
          showCopyStatus("Shared. You can also paste the note into a text.");
        }).catch(function (err) {
          if (err && err.name === "AbortError") return;
          window.location.href = "sms:?&body=" + encodeURIComponent(text);
        });
        return;
      }
      if (isMobileShare()) {
        window.location.href = "sms:?&body=" + encodeURIComponent(text);
        return;
      }
      copyText(text).then(function () {
        $("sd-share").classList.add("is-copied");
        $("sd-share").textContent = "Copied to share";
        showCopyStatus("Copied. Paste the note into a text or email.");
      }).catch(function () {
        showCopyStatus(text);
      });
    });

    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();
