(function () {
  var drawer = document.getElementById("tb-community");
  var toggle = document.getElementById("tb-drawer-toggle");
  if (!drawer || !toggle) return;

  var STORE = "tfa-community-steps";
  var PHONE = "TrueFix Auto — (719) 877-3191";
  var panel = document.getElementById("tb-drawer-panel");
  var handle = document.getElementById("tb-drawer-handle");
  var cue = document.getElementById("tb-drawer-cue");
  var foam = document.getElementById("tb-community-foam");
  var slider = drawer.querySelector(".tb-drawer-slider");
  var slots = drawer.querySelectorAll(".tb-foam-slot");
  var cards = drawer.querySelectorAll("[data-resource-card]");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mobileQuery = window.matchMedia && window.matchMedia("(max-width: 768px)");
  var drag = null;
  var suppressClick = false;
  var SAFE = {
    jump: {
      1: "If a battery is cracked, leaking, or frozen, do not jump it. Call for help.",
      6: "Never clamp the last black cable to the dead battery's negative post."
    },
    flat: {
      1: "Work on level ground, out of traffic.",
      5: "Never crawl under a car that is only on a jack."
    },
    oil: {
      6: "Milky, foamy, or glittery oil is a stop-and-check."
    },
    psi: {
      2: "The sidewall number is a maximum, not the target.",
      7: "TrueFix Auto rotates tires and checks alignment. We do not sell or replace tires."
    }
  };

  function isMobile() {
    return !!(mobileQuery && mobileQuery.matches);
  }

  function trayHeight() {
    var tray = drawer.querySelector(".tb-drawer-tray");
    return tray ? tray.getBoundingClientRect().height : 0;
  }

  function updateCue(open) {
    if (!cue) return;
    if (isMobile()) {
      cue.textContent = open ? "Push handle up to close · or tap" : "Pull handle down to open · or tap";
    } else {
      cue.textContent = open ? "Drawer open · tap the handle to close" : "Tap the handle to open";
    }
  }

  function setOpen(open) {
    drawer.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (panel) {
      panel.inert = !open;
      panel.setAttribute("aria-hidden", open ? "false" : "true");
      if (!drawer.classList.contains("is-dragging")) {
        panel.style.height = "";
      }
    }
    updateCue(open);
    if (open) updateSlider();
  }

  function cardOf(id) {
    return document.getElementById("tb-resource-" + id);
  }

  function boxesFor(id) {
    var card = cardOf(id);
    return card ? card.querySelectorAll("[data-check]") : [];
  }

  function readStore() {
    try { return JSON.parse(sessionStorage.getItem(STORE) || "{}") || {}; } catch (err) { return {}; }
  }

  function writeStore(saved) {
    try { sessionStorage.setItem(STORE, JSON.stringify(saved)); } catch (err) {}
  }

  function guideState(id) {
    var saved = readStore();
    var raw = saved[id];
    if (!raw) return { checks: {}, step: 0, mode: "guided", done: false };
    if (raw.checks) {
      return {
        checks: raw.checks || {},
        step: Math.max(0, parseInt(raw.step, 10) || 0),
        mode: raw.mode === "all" ? "all" : "guided",
        done: !!raw.done
      };
    }
    return { checks: raw, step: 0, mode: "guided", done: false };
  }

  function saveState(id, state) {
    var saved = readStore();
    saved[id] = state;
    writeStore(saved);
  }

  function checkedCount(id) {
    var n = 0;
    boxesFor(id).forEach(function (box) { if (box.checked) n += 1; });
    return n;
  }

  function applyChecks(id, checks) {
    boxesFor(id).forEach(function (box) {
      box.checked = !!checks[box.getAttribute("data-check")];
    });
  }

  function collectChecks(id) {
    var checks = {};
    boxesFor(id).forEach(function (box) {
      checks[box.getAttribute("data-check")] = !!box.checked;
    });
    return checks;
  }

  function setMode(id, mode) {
    var card = cardOf(id);
    if (!card) return;
    var state = guideState(id);
    state.mode = mode === "all" ? "all" : "guided";
    saveState(id, state);
    card.querySelectorAll("[data-mode]").forEach(function (btn) {
      var on = btn.getAttribute("data-mode") === state.mode;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
    var guided = card.querySelector("[data-guided]");
    var all = card.querySelector("[data-all]");
    if (guided) guided.hidden = state.mode !== "guided";
    if (all) all.hidden = state.mode !== "all";
    renderGuide(id);
  }

  function renderDots(id, total, current) {
    var wrap = cardOf(id) && cardOf(id).querySelector("[data-step-dots]");
    if (!wrap) return;
    wrap.innerHTML = "";
    for (var i = 0; i < total; i++) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tb-step-dot" + (i === current ? " is-active" : "");
      btn.setAttribute("data-jump-step", String(i));
      btn.setAttribute("data-guide", id);
      btn.setAttribute("aria-label", "Go to step " + (i + 1));
      btn.textContent = String(i + 1);
      wrap.appendChild(btn);
    }
  }

  function renderGuide(id) {
    var card = cardOf(id);
    if (!card) return;
    var boxes = boxesFor(id);
    var total = boxes.length;
    var state = guideState(id);
    applyChecks(id, state.checks);
    if (state.step >= total) state.step = Math.max(0, total - 1);
    var n = checkedCount(id);
    var countEl = card.querySelector("[data-check-count]");
    var fill = card.querySelector("[data-progress-fill]");
    var bar = card.querySelector("[data-all] [role='progressbar']");
    card.querySelectorAll("[data-reset]").forEach(function (reset) {
      reset.hidden = n < 1 && !state.done && state.step < 1;
    });
    if (countEl) countEl.textContent = n + " of " + total + " steps done";
    if (fill) fill.style.width = (total ? Math.round((n / total) * 100) : 0) + "%";
    if (bar) {
      bar.setAttribute("aria-valuemax", String(total));
      bar.setAttribute("aria-valuenow", String(n));
    }

    var stepIndex = state.done ? total - 1 : state.step;
    var item = card.querySelectorAll(".tb-check-list li")[stepIndex];
    var text = item ? (item.querySelector(".tb-step-text") || {}).textContent : "";
    var guidedCount = card.querySelector("[data-guided-count]");
    var guidedFill = card.querySelector("[data-guided-fill]");
    var guidedBar = card.querySelector("[data-guided] [role='progressbar']");
    var kicker = card.querySelector("[data-guided-kicker]");
    var stepEl = card.querySelector("[data-guided-step]");
    var safeEl = card.querySelector("[data-guided-safe]");
    var diagram = card.querySelector("[data-diagram]");
    var back = card.querySelector("[data-guided-back]");
    var next = card.querySelector("[data-guided-next]");
    var doneBox = card.querySelector("[data-guided-done]");
    var linkWrap = card.querySelector("[data-guided-link]");
    if (guidedCount) guidedCount.textContent = state.done ? "Step " + total + " of " + total : "Step " + (stepIndex + 1) + " of " + total;
    if (guidedFill) guidedFill.style.width = (total ? Math.round(((state.done ? total : stepIndex + 1) / total) * 100) : 0) + "%";
    if (guidedBar) {
      guidedBar.setAttribute("aria-valuemax", String(total));
      guidedBar.setAttribute("aria-valuenow", String(state.done ? total : stepIndex + 1));
    }
    if (kicker) kicker.textContent = "Step " + (stepIndex + 1);
    if (stepEl) stepEl.textContent = text || "";
    var safe = SAFE[id] && SAFE[id][stepIndex + 1];
    if (safeEl) {
      safeEl.hidden = !safe || state.done;
      safeEl.textContent = safe || "";
    }
    if (diagram && window.TFACommunityDiagrams) {
      diagram.innerHTML = window.TFACommunityDiagrams.render(id, stepIndex + 1);
    }
    renderDots(id, total, stepIndex);
    if (back) back.disabled = stepIndex < 1 && !state.done;
    if (next) next.textContent = stepIndex === total - 1 ? "Done ✓" : "Next Step →";
    if (doneBox) doneBox.hidden = !state.done;
    if (linkWrap) {
      var link = item ? item.querySelector(".tb-step-link") : null;
      if (link && state.mode === "guided" && !state.done) {
        linkWrap.hidden = false;
        linkWrap.innerHTML = "";
        linkWrap.appendChild(link.cloneNode(true));
      } else {
        linkWrap.hidden = true;
        linkWrap.innerHTML = "";
      }
    }
    card.classList.toggle("is-guided-done", !!state.done);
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
    setMode(id, guideState(id).mode);
  }

  function loadChecks() {
    cards.forEach(function (card) {
      var id = card.getAttribute("data-resource-card");
      var state = guideState(id);
      applyChecks(id, state.checks);
      renderGuide(id);
    });
  }

  function markStep(id, index, checked) {
    var boxes = boxesFor(id);
    if (!boxes[index]) return;
    boxes[index].checked = !!checked;
    var state = guideState(id);
    state.checks = collectChecks(id);
    saveState(id, state);
  }

  function goStep(id, index) {
    var total = boxesFor(id).length;
    var state = guideState(id);
    state.done = false;
    state.step = Math.max(0, Math.min(total - 1, index));
    saveState(id, state);
    renderGuide(id);
  }

  function nextStep(id) {
    var total = boxesFor(id).length;
    var state = guideState(id);
    markStep(id, state.step, true);
    state = guideState(id);
    if (state.step >= total - 1) {
      state.done = true;
      saveState(id, state);
      renderGuide(id);
      return;
    }
    state.step += 1;
    saveState(id, state);
    renderGuide(id);
  }

  function resetGuide(id) {
    boxesFor(id).forEach(function (box) { box.checked = false; });
    saveState(id, { checks: {}, step: 0, mode: guideState(id).mode, done: false });
    renderGuide(id);
  }

  function textOf(el) {
    return el ? String(el.textContent || "").replace(/\s+/g, " ").trim() : "";
  }

  function cardText(id) {
    var card = cardOf(id);
    if (!card) return "";
    var lines = [textOf(card.querySelector("h3"))];
    var lead = textOf(card.querySelector(".tb-resource-lead"));
    if (lead) lines.push(lead);
    lines.push(checkedCount(id) + " of " + boxesFor(id).length + " steps done");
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

  function setupSlider() {
    if (!foam || !slider) return;
    var cardsEls = foam.querySelectorAll(".tb-foam-slot");
    var dotsWrap = slider.querySelector(".tb-drawer-dots");
    if (!dotsWrap || cardsEls.length < 2) return;
    dotsWrap.innerHTML = "";
    for (var i = 0; i < cardsEls.length; i++) {
      dotsWrap.appendChild(document.createElement("i"));
    }
    foam.setAttribute("tabindex", "0");
    foam.setAttribute("role", "region");
    foam.setAttribute("aria-label", "Community Resources guides, swipe for more");
    foam.addEventListener("scroll", updateSlider, { passive: true });
    updateSlider();
  }

  function updateSlider() {
    if (!foam || !slider || !isMobile()) return;
    var cardsEls = foam.querySelectorAll(".tb-foam-slot");
    var dots = slider.querySelectorAll(".tb-drawer-dots i");
    if (cardsEls.length < 2 || !dots.length) return;
    var step = cardsEls[1].offsetLeft - cardsEls[0].offsetLeft;
    var max = foam.scrollWidth - foam.clientWidth;
    var idx = step ? Math.round(foam.scrollLeft / step) : 0;
    if (foam.scrollLeft >= max - 2) idx = cardsEls.length - 1;
    idx = Math.max(0, Math.min(cardsEls.length - 1, idx));
    dots.forEach(function (dot, i) { dot.classList.toggle("is-active", i === idx); });
  }

  function setupHomeTools() {
    if (!document.body || document.body.id !== "tfa-home") return;
    var chips = document.querySelector("#glovebox .tb-tools");
    if (!chips) return;
    var progress = document.getElementById("tb-tools-progress");
    if (!progress) {
      progress = document.createElement("p");
      progress.className = "tb-tools-progress";
      progress.id = "tb-tools-progress";
      progress.innerHTML = '<span>Swipe for all 8 tools →</span><span class="tb-tools-track" aria-hidden="true"><i></i></span>';
      chips.parentNode.appendChild(progress);
    }
    var thumb = progress.querySelector("i");
    function updateTools() {
      if (!thumb) return;
      var max = Math.max(0, chips.scrollWidth - chips.clientWidth);
      var ratio = Math.min(1, chips.clientWidth / Math.max(1, chips.scrollWidth));
      thumb.style.width = (ratio * 100) + "%";
      thumb.style.left = ((max ? chips.scrollLeft / max : 0) * (1 - ratio) * 100) + "%";
    }
    chips.addEventListener("scroll", updateTools, { passive: true });
    window.addEventListener("resize", updateTools);
    updateTools();
  }

  function canDrag() {
    return isMobile() && handle && panel;
  }

  if (handle) {
    handle.addEventListener("pointerdown", function (event) {
      if (!canDrag()) return;
      if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
      suppressClick = false;
      drag = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        start: drawer.classList.contains("is-open") ? trayHeight() : 0,
        full: (drawer.querySelector(".tb-drawer-tray") || panel).offsetHeight || trayHeight() || panel.scrollHeight,
        wasOpen: drawer.classList.contains("is-open"),
        moved: false,
        time: Date.now()
      };
      try { handle.setPointerCapture(event.pointerId); } catch (err) {}
    });

    handle.addEventListener("pointermove", function (event) {
      if (!drag || event.pointerId !== drag.id) return;
      var dy = event.clientY - drag.y;
      var dx = event.clientX - drag.x;
      if (!drag.moved) {
        if (Math.max(Math.abs(dy), Math.abs(dx)) < 8) return;
        drag.moved = true;
        drawer.classList.add("is-dragging");
        panel.style.height = drag.start + "px";
        panel.inert = false;
      }
      event.preventDefault();
      var next = Math.max(0, Math.min(drag.full, drag.start + dy));
      panel.style.height = next + "px";
    });

    function finishDrag(event, cancel) {
      if (!drag || event.pointerId !== drag.id) return;
      var state = drag;
      drag = null;
      drawer.classList.remove("is-dragging");
      try {
        if (handle.hasPointerCapture(event.pointerId)) handle.releasePointerCapture(event.pointerId);
      } catch (err) {}
      panel.style.height = "";
      if (!state.moved) return;
      suppressClick = true;
      var dy = event.clientY - state.y;
      if (cancel) {
        setOpen(state.wasOpen);
        return;
      }
      var height = Math.max(0, Math.min(state.full, state.start + dy));
      var velocity = dy / Math.max(1, Date.now() - state.time);
      if (!state.wasOpen) setOpen(height >= Math.min(70, state.full * 0.35) || (dy > 24 && velocity > 0.45));
      else setOpen(!(dy <= -Math.min(70, state.full * 0.35) || (dy < -24 && velocity < -0.45)));
    }

    handle.addEventListener("pointerup", function (event) { finishDrag(event, false); });
    handle.addEventListener("pointercancel", function (event) { finishDrag(event, true); });
    handle.addEventListener("lostpointercapture", function (event) {
      if (drag) finishDrag(event, true);
    });
  }

  toggle.addEventListener("click", function (event) {
    if (suppressClick && event.detail !== 0) {
      suppressClick = false;
      event.preventDefault();
      return;
    }
    suppressClick = false;
    setOpen(!drawer.classList.contains("is-open"));
  });

  toggle.addEventListener("keydown", function (event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(false);
    }
  });

  slots.forEach(function (slot) {
    if (slot.tagName === "A" && slot.getAttribute("href")) return;
    slot.addEventListener("click", function () {
      var id = slot.getAttribute("data-resource");
      if (!drawer.classList.contains("is-open")) setOpen(true);
      showCard(id);
    });
  });

  drawer.addEventListener("change", function (event) {
    var box = event.target;
    if (!box || !box.matches || !box.matches("[data-check]")) return;
    var id = box.getAttribute("data-guide");
    var state = guideState(id);
    state.checks = collectChecks(id);
    saveState(id, state);
    renderGuide(id);
  });

  drawer.addEventListener("click", function (event) {
    var modeBtn = event.target.closest("[data-mode]");
    if (modeBtn) {
      event.preventDefault();
      setMode(modeBtn.getAttribute("data-guide"), modeBtn.getAttribute("data-mode"));
      return;
    }
    var dot = event.target.closest("[data-jump-step]");
    if (dot) {
      event.preventDefault();
      goStep(dot.getAttribute("data-guide"), parseInt(dot.getAttribute("data-jump-step"), 10) || 0);
      return;
    }
    var backBtn = event.target.closest("[data-guided-back]");
    if (backBtn) {
      event.preventDefault();
      var backId = backBtn.getAttribute("data-guided-back");
      var backState = guideState(backId);
      if (backState.done) {
        backState.done = false;
        saveState(backId, backState);
        renderGuide(backId);
        return;
      }
      goStep(backId, backState.step - 1);
      return;
    }
    var nextBtn = event.target.closest("[data-guided-next]");
    if (nextBtn) {
      event.preventDefault();
      nextStep(nextBtn.getAttribute("data-guided-next"));
      return;
    }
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
      copyText(cardText(copyId)).then(function () {
        flash(copyBtn, "Copied!");
      }).catch(function () {
        if (window.TFAShare && typeof window.TFAShare.showManualCopy === "function") {
          window.TFAShare.showManualCopy(cardText(copyId), copyBtn);
        }
      });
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
      copyText(payload.text).then(function () {
        flash(shareBtn, "Copied to share!");
      }).catch(function () {
        if (window.TFAShare && typeof window.TFAShare.showManualCopy === "function") {
          window.TFAShare.showManualCopy(payload.text, shareBtn);
        }
      });
    }
  });

  if (window.ResizeObserver && panel) {
    var trayQueued = false;
    new ResizeObserver(function () {
      if (trayQueued) return;
      trayQueued = true;
      requestAnimationFrame(function () {
        trayQueued = false;
        if (drag || !drawer.classList.contains("is-open") || !drawer.classList.contains("is-dragging")) return;
        panel.style.height = trayHeight() + "px";
      });
    }).observe(drawer.querySelector(".tb-drawer-tray") || panel);
  }

  if (mobileQuery && mobileQuery.addEventListener) {
    mobileQuery.addEventListener("change", function () {
      updateCue(drawer.classList.contains("is-open"));
      updateSlider();
    });
  }

  if (reduce) drawer.classList.add("is-reduced");
  setupSlider();
  setupHomeTools();
  setOpen(false);
  loadChecks();
})();
