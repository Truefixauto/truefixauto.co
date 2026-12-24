(function () {
  var data = window.TFA_SAFE_DRIVE;
  if (!data) return;

  var state = {
    zone: "all",
    sense: "hear",
    when: "any",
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

  function matches(item) {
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
      parts.push("Red flag: " + flags.map(function (f) { return f.label; }).join("; "));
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
    var hits = document.querySelectorAll(".sd-zone-hit");
    for (var i = 0; i < hits.length; i++) {
      hits[i].classList.toggle("is-on", hits[i].getAttribute("data-zone") === state.zone);
    }
  }

  function renderSenses() {
    setPressed(document.querySelectorAll("[data-sense]"), "data-sense", state.sense);
  }

  function renderWhen() {
    setPressed(document.querySelectorAll("[data-when]"), "data-when", state.when);
  }

  function renderCards() {
    var wrap = $("sd-cards");
    var empty = $("sd-empty");
    var list = filtered();
    wrap.innerHTML = "";
    if (!list.length) {
      empty.hidden = false;
      empty.textContent = "No notes match this mix. Try All areas, Any time, or another sense.";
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
    if (live) live.textContent = verdict ? verdict.title + ". " + verdict.blurb : "Pick a symptom or a red-flag switch to light the meter.";
  }

  function chip(href, label) {
    var a = document.createElement("a");
    a.className = "sd-chip";
    a.href = href;
    a.textContent = label;
    return a;
  }

  function renderResult() {
    var panel = $("sd-result");
    var item = scenarioById(state.scenarioId);
    var flags = activeFlags();
    var verdict = currentVerdict();
    var override = $("sd-override");
    var body = $("sd-result-body");
    var note = $("sd-note-text");
    var actions = $("sd-actions");
    var takeBox = $("sd-take");
    var questionsBox = $("sd-questions");

    renderMeter();

    if (!item && !flags.length) {
      panel.hidden = false;
      override.hidden = true;
      body.hidden = true;
      actions.hidden = true;
      if (takeBox) takeBox.hidden = true;
      if (questionsBox) questionsBox.hidden = true;
      var copyWrap = document.querySelector(".sd-note-copy");
      if (copyWrap) copyWrap.hidden = true;
      $("sd-result-title").textContent = "Waiting on a symptom";
      $("sd-result-lead").hidden = false;
      $("sd-result-lead").textContent = "Tap a zone, pick a sense, then choose the note that matches the car.";
      note.textContent = "Shop note will land here once you pick a symptom.";
      return;
    }

    panel.hidden = false;
    $("sd-result-lead").hidden = true;
    body.hidden = false;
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
      $("sd-result-title").textContent = "Red-flag override";
      $("sd-why").textContent = "A dealbreaker is happening right now, so the meter stays red even before you pick a single symptom.";
      $("sd-culprits").innerHTML = "<li>Stop in a safe spot</li><li>Shut the engine off if it is safe to do so</li><li>Call for a tow</li>";
      $("sd-check").textContent = "Do not keep driving to finish the trip. Get people clear of traffic first.";
      $("sd-shop").textContent = "Call TrueFix and tell us the red flag. We will help you plan the tow and the inspection.";
      if (takeBox) {
        takeBox.hidden = false;
        $("sd-take-text").textContent = currentTake();
      }
      $("sd-links").innerHTML = "";
      $("sd-links").appendChild(chip("/warning-lights.html", "Warning lights"));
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
      var card = e.target.closest("[data-scenario]");
      if (card) {
        state.scenarioId = card.getAttribute("data-scenario");
        var picked = scenarioById(state.scenarioId);
        if (picked) {
          state.zone = picked.zone;
          state.sense = picked.sense;
        }
        render();
        var result = $("sd-result");
        if (result && window.matchMedia("(max-width: 899px)").matches) {
          result.scrollIntoView({ block: "nearest", behavior: "smooth" });
        }
        return;
      }
      var flag = e.target.closest("[data-flag]");
      if (flag) {
        var id = flag.getAttribute("data-flag");
        state.flags[id] = !state.flags[id];
        flag.classList.toggle("is-on", !!state.flags[id]);
        flag.setAttribute("aria-pressed", state.flags[id] ? "true" : "false");
        renderResult();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var hit = e.target.closest(".sd-zone-hit");
      if (!hit) return;
      e.preventDefault();
      hit.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });

    $("sd-reset").addEventListener("click", function () {
      state.zone = "all";
      state.sense = "hear";
      state.when = "any";
      state.scenarioId = "";
      state.flags = {};
      document.querySelectorAll("[data-flag]").forEach(function (btn) {
        btn.classList.remove("is-on");
        btn.setAttribute("aria-pressed", "false");
      });
      $("sd-copy").classList.remove("is-copied");
      $("sd-copy").textContent = "Copy notes";
      $("sd-copy-status").hidden = true;
      render();
    });

    $("sd-copy").addEventListener("click", function () {
      var text = shopNote();
      if (!text) return;
      copyText(text).then(function () {
        $("sd-copy").classList.add("is-copied");
        $("sd-copy").textContent = "Copied!";
        $("sd-copy-status").hidden = false;
        $("sd-copy-status").textContent = "Copied! Paste into Schedule Service or read it on the phone.";
      }).catch(function () {
        $("sd-copy-status").hidden = false;
        $("sd-copy-status").textContent = text;
      });
    });

    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();
