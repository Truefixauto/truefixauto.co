(function () {
  var data = window.TFA_SAFE_DRIVE;
  if (!data) return;

  var state = {
    zone: "all",
    sense: "hear",
    when: "any",
    query: "",
    scenarioId: "",
    flags: {},
    step: 1,
    step2Open: false,
    step2Done: false,
    pickerOpen: true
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

  function hasVerdict() {
    return !!(state.scenarioId || activeFlags().length);
  }

  function step2Unlocked() {
    return !!(state.scenarioId || state.step2Open || activeFlags().length);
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

  function shareUrl() {
    if (window.TFAShare && TFAShare.pageUrl) return TFAShare.pageUrl();
    return "https://truefixauto.co/is-it-safe-to-drive.html";
  }

  function packedNote() {
    var text = shopNote();
    if (!text) return "";
    if (window.TFAShare && TFAShare.pack) return TFAShare.pack(text, shareUrl());
    return text + "\n" + shareUrl() + "\nTrueFix Auto — (719) 877-3191";
  }

  function setPressed(nodes, attr, value) {
    for (var i = 0; i < nodes.length; i++) {
      var on = nodes[i].getAttribute(attr) === value;
      nodes[i].classList.toggle("is-on", on);
      nodes[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  function headerOffset() {
    var nav = document.querySelector(".nav");
    var holiday = document.getElementById("tfa-holiday");
    var progress = $("sd-progress");
    var navH = nav ? nav.getBoundingClientRect().height : 0;
    var holH = 0;
    if (holiday && getComputedStyle(holiday).display !== "none") {
      holH = holiday.getBoundingClientRect().height || 0;
    }
    var progH = progress ? progress.getBoundingClientRect().height : 0;
    return Math.ceil(holH + navH + progH + 12);
  }

  function scrollToEl(el) {
    if (!el) return;
    el.style.scrollMarginTop = headerOffset() + "px";
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function keepVerdictButtonClear() {
    var btn = $("sd-to-verdict");
    var call = document.querySelector(".callbar");
    if (!btn || btn.offsetParent === null) return;
    var gap = 12;
    var limit = window.innerHeight - gap;
    if (call && getComputedStyle(call).display !== "none") {
      limit = Math.min(limit, call.getBoundingClientRect().top - gap);
    }
    var rect = btn.getBoundingClientRect();
    if (rect.bottom > limit) {
      window.scrollBy({ top: rect.bottom - limit, behavior: "smooth" });
    }
  }

  function renderProgress() {
    var buttons = document.querySelectorAll("[data-goto]");
    for (var i = 0; i < buttons.length; i++) {
      var n = Number(buttons[i].getAttribute("data-goto"));
      var done = (n === 1 && !!state.scenarioId) || (n === 2 && state.step2Done) || (n === 3 && state.step2Done && hasVerdict());
      buttons[i].classList.toggle("is-active", n === state.step);
      buttons[i].classList.toggle("is-done", done && n !== state.step);
      if (n === state.step) buttons[i].setAttribute("aria-current", "step");
      else buttons[i].removeAttribute("aria-current");
    }
  }

  function renderSteps() {
    var step1 = $("sd-step-1");
    var step2 = $("sd-step-2");
    var step3 = $("sd-step-3");
    var unlocked = step2Unlocked();
    var item = scenarioById(state.scenarioId);

    step1.classList.toggle("is-active", state.step === 1);
    step1.classList.toggle("is-collapsed", !state.pickerOpen && !!item);
    step2.classList.toggle("is-active", state.step === 2);
    step2.classList.toggle("is-locked", !unlocked);
    step3.classList.toggle("is-active", state.step === 3);

    $("sd-step1-body").hidden = !state.pickerOpen;
    $("sd-picked").hidden = !item;
    if (item) $("sd-picked-title").textContent = item.title;

    $("sd-step2-lock").hidden = unlocked;
    $("sd-step2-open").hidden = !unlocked;

    var next = $("sd-to-verdict");
    if (next) {
      next.textContent = activeFlags().length
        ? "See my verdict (Warning sign active)"
        : "None of these — show my verdict";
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

  function chip(href, label) {
    var a = document.createElement("a");
    a.className = "sd-chip";
    a.href = href;
    a.textContent = label;
    return a;
  }

  function renderResult() {
    var item = scenarioById(state.scenarioId);
    var flags = activeFlags();
    var verdict = currentVerdict();
    var placeholder = $("sd-placeholder");
    var wrap = $("sd-verdict-wrap");
    var banner = $("sd-verdict");
    var override = $("sd-override");
    var takeBox = $("sd-take");
    var questionsBox = $("sd-questions");
    var grade = $("sd-grade");
    var note = $("sd-note-text");
    var live = $("sd-live");
    var copyWrap = document.querySelector(".sd-note-copy");

    if (!hasVerdict()) {
      placeholder.hidden = false;
      wrap.hidden = true;
      if (live) live.textContent = "Pick what's happening in Step 1 to see whether you should tow it, drive gently to the shop, or book soon.";
      return;
    }

    placeholder.hidden = true;
    wrap.hidden = false;
    banner.classList.remove("is-red", "is-amber", "is-green");
    banner.classList.add("is-" + verdict.key);
    $("sd-verdict-kicker").textContent = verdict.key === "red" ? "Stop now" : verdict.key === "amber" ? "Drive gently" : "Book soon";
    $("sd-verdict-title").textContent = verdict.title;
    $("sd-verdict-blurb").textContent = verdict.blurb;
    if (live) live.textContent = verdict.title + ". " + verdict.blurb;

    override.hidden = !flags.length;
    if (flags.length) override.textContent = data.overrideCopy;
    if (copyWrap) copyWrap.hidden = false;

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
      $("sd-why").textContent = "A stop-driving warning sign is happening right now, so the next step stays red even before you pick a single symptom.";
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
    renderProgress();
    renderSteps();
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

  function goToStep(n, shouldScroll) {
    if (n === 2 && !step2Unlocked()) return;
    if (n === 3 && !hasVerdict() && !state.step2Done) return;
    state.step = n;
    if (n === 1) state.pickerOpen = true;
    render();
    if (!shouldScroll) return;
    if (n === 1) scrollToEl($("sd-step-1"));
    if (n === 2) scrollToEl($("sd-step-2"));
    if (n === 3) scrollToEl($("sd-step-3"));
  }

  function selectScenario(id, shouldAdvance) {
    var picked = scenarioById(id);
    if (!picked) return;
    state.scenarioId = picked.id;
    state.zone = picked.zone;
    state.sense = picked.sense;
    state.query = "";
    state.pickerOpen = false;
    state.step2Open = true;
    state.step = 2;
    render();
    if (shouldAdvance) {
      scrollToEl($("sd-step-2"));
      window.setTimeout(keepVerdictButtonClear, 280);
    }
  }

  function openEmergency() {
    state.step2Open = true;
    state.step = 2;
    render();
    scrollToEl($("sd-step-2"));
    window.setTimeout(keepVerdictButtonClear, 280);
  }

  function changeSymptom() {
    state.scenarioId = "";
    state.pickerOpen = true;
    state.step2Done = false;
    state.step = 1;
    if (!activeFlags().length) state.step2Open = false;
    render();
    scrollToEl($("sd-step-1"));
    var search = $("sd-search");
    if (search) search.focus();
  }

  function bind() {
    document.addEventListener("click", function (e) {
      var gotoBtn = e.target.closest("[data-goto]");
      if (gotoBtn) {
        goToStep(Number(gotoBtn.getAttribute("data-goto")), true);
        return;
      }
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
        state.step2Open = true;
        render();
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
      render();
      if ($("sd-when-fold")) $("sd-when-fold").open = false;
    });

    $("sd-change").addEventListener("click", changeSymptom);
    $("sd-emergency").addEventListener("click", openEmergency);
    $("sd-to-verdict").addEventListener("click", function () {
      if (!hasVerdict() && !state.scenarioId) {
        if (!activeFlags().length) {
          state.step2Done = false;
        }
      }
      if (!hasVerdict()) return;
      state.step2Done = true;
      goToStep(3, true);
    });

    $("sd-copy").addEventListener("click", function () {
      var text = packedNote();
      if (!text) return;
      var write = window.TFAShare && TFAShare.copyText ? TFAShare.copyText(text) : copyText(text);
      write.then(function () {
        $("sd-copy").classList.add("is-copied");
        $("sd-copy").textContent = "Copied!";
        showCopyStatus("Copied! Paste into Schedule Service or read it on the phone.");
        window.setTimeout(function () {
          $("sd-copy").classList.remove("is-copied");
          $("sd-copy").textContent = "Copy Results";
        }, 1600);
      }).catch(function () {
        if (window.TFAShare && TFAShare.showManualCopy) TFAShare.showManualCopy(text, $("sd-copy"));
        showCopyStatus("Copy blocked. Select the note and copy it yourself.");
      });
    });

    $("sd-share").addEventListener("click", function () {
      var text = packedNote();
      if (!text) return;
      if (navigator.share) {
        navigator.share({ title: "Is It Safe to Drive?", text: text, url: shareUrl() }).then(function () {
          showCopyStatus("Shared. You can also paste the note into a text.");
        }).catch(function (err) {
          if (err && err.name === "AbortError") return;
          var write = window.TFAShare && TFAShare.copyText ? TFAShare.copyText(text) : copyText(text);
          write.then(function () {
            $("sd-share").classList.add("is-copied");
            $("sd-share").textContent = "Copied to share!";
            showCopyStatus("Copied to share!");
            window.setTimeout(function () {
              $("sd-share").classList.remove("is-copied");
              $("sd-share").textContent = "Share";
            }, 1600);
          }).catch(function () {
            if (window.TFAShare && TFAShare.showManualCopy) TFAShare.showManualCopy(text, $("sd-share"));
            showCopyStatus("Copy blocked. Select the note and copy it yourself.");
          });
        });
        return;
      }
      var write = window.TFAShare && TFAShare.copyText ? TFAShare.copyText(text) : copyText(text);
      write.then(function () {
        $("sd-share").classList.add("is-copied");
        $("sd-share").textContent = "Copied to share!";
        showCopyStatus("Copied to share!");
        window.setTimeout(function () {
          $("sd-share").classList.remove("is-copied");
          $("sd-share").textContent = "Share";
        }, 1600);
      }).catch(function () {
        if (window.TFAShare && TFAShare.showManualCopy) TFAShare.showManualCopy(text, $("sd-share"));
        showCopyStatus("Copy blocked. Select the note and copy it yourself.");
      });
    });

    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();
