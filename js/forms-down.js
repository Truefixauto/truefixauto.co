/* Temporary notice while the online form service is down. Set TFA_FORMS_DOWN to false to remove it. */
(function () {
  window.TFA_FORMS_DOWN = true;

  var PHONE_TEL = "+17198773191";
  var PHONE_DISPLAY = "(719) 877-3191";
  var SHOP = "3cb3215a-6490-4fc7-a79a-b58e09e67d48";
  var MESSAGE = "The online form is temporarily down. Please call " + PHONE_DISPLAY + " or book online.";
  var CLAIM_MESSAGE = "The claim form is temporarily down. Call " + PHONE_DISPLAY + " with your code to claim your free alignment.";

  function bookOnline() {
    if (typeof window.onShowBooking === "function") {
      window.onShowBooking(SHOP);
      return;
    }
    if (window.TFABooking && typeof window.TFABooking.showFallback === "function") {
      window.TFABooking.showFallback();
      return;
    }
    window.location.href = "https://booking.tekmetric.com/?shop=" + SHOP;
  }

  function kindFor(el) {
    if (el.classList.contains("tfa-qq-sendform")) return "text";
    if (el.classList.contains("tfa-gc-claim-form")) return "claim";
    return "full";
  }

  function notice(kind) {
    var box = document.createElement("div");
    box.className = "tfa-forms-down" + (kind === "text" ? " tfa-forms-down-text" : "") + (kind === "claim" ? " tfa-forms-down-claim" : "");
    box.setAttribute("role", "status");
    var text = document.createElement("p");
    text.textContent = kind === "claim" ? CLAIM_MESSAGE : MESSAGE;
    box.appendChild(text);
    if (kind === "text") return box;

    var acts = document.createElement("div");
    acts.className = "tfa-forms-down-acts";
    var call = document.createElement("a");
    call.className = "tfa-forms-down-call";
    call.href = "tel:" + PHONE_TEL;
    call.textContent = "Call " + PHONE_DISPLAY;
    acts.appendChild(call);
    if (kind !== "claim") {
      var book = document.createElement("button");
      book.type = "button";
      book.className = "tfa-forms-down-book";
      book.textContent = "Book online";
      book.addEventListener("click", bookOnline);
      acts.appendChild(book);
    }
    box.appendChild(acts);
    return box;
  }

  function formVisible(el) {
    if (!el || el.hidden) return false;
    if (el.closest && el.closest("[hidden]")) return false;
    return true;
  }

  function buttonsOverflow(acts) {
    if (!acts || acts.children.length < 2) return false;
    var call = acts.children[0];
    var book = acts.children[1];
    return call.scrollWidth > call.clientWidth + 1 || book.scrollWidth > book.clientWidth + 1;
  }

  function syncStack(box) {
    var acts = box && box.querySelector(".tfa-forms-down-acts");
    if (!acts || acts.children.length < 2) return;
    acts.classList.remove("is-stack");
    var narrow = window.innerWidth <= 340;
    var largeText = false;
    try {
      largeText = (parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16) >= 22;
    } catch (err) {}
    if (narrow || largeText || buttonsOverflow(acts)) acts.classList.add("is-stack");
  }

  function isDownForm(form) {
    if (!form || form.tagName !== "FORM") return false;
    var action = form.getAttribute("action") || "";
    return action.indexOf("formsubmit.co") !== -1 || form.id === "tb-suggest-form" || form.classList.contains("tfa-gc-claim-form") || form.classList.contains("tfa-qq-sendform");
  }

  function lockForm(form) {
    if (!window.TFA_FORMS_DOWN || !form || form.getAttribute("data-tfa-forms-locked") === "1") return;
    form.setAttribute("data-tfa-forms-locked", "1");
    form.classList.add("tfa-form-disabled");
    form.setAttribute("aria-disabled", "true");
    var fields = form.querySelectorAll("input, textarea, select, button");
    for (var i = 0; i < fields.length; i++) {
      var field = fields[i];
      if (field.type === "hidden" || field.name === "_honey") continue;
      field.disabled = true;
      field.setAttribute("aria-disabled", "true");
    }
  }

  function blockSubmit(event) {
    if (!window.TFA_FORMS_DOWN) return;
    var form = event.target;
    if (!isDownForm(form)) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.stopImmediatePropagation) event.stopImmediatePropagation();
    lockForm(form);
  }

  function mountBefore(el) {
    if (!window.TFA_FORMS_DOWN || !el || !el.parentNode) return null;
    lockForm(el);
    var prev = el.previousElementSibling;
    var shown = formVisible(el);
    if (prev && prev.classList.contains("tfa-forms-down")) {
      prev.hidden = !shown;
      if (shown) syncStack(prev);
      return prev;
    }
    if (!shown) return null;
    var box = notice(kindFor(el));
    el.parentNode.insertBefore(box, el);
    syncStack(box);
    return box;
  }

  function scan() {
    if (!window.TFA_FORMS_DOWN) return;
    var forms = document.querySelectorAll('form[action*="formsubmit.co"], #tb-suggest-form, .tfa-gc-claim-form, .tfa-qq-sendform');
    for (var i = 0; i < forms.length; i++) mountBefore(forms[i]);
  }

  var scanQueued = false;
  function scheduleScan() {
    if (scanQueued) return;
    scanQueued = true;
    window.requestAnimationFrame(function () {
      scanQueued = false;
      scan();
    });
  }

  window.TFAFormsDown = {
    down: true,
    message: MESSAGE,
    claimMessage: CLAIM_MESSAGE,
    mountBefore: mountBefore,
    scan: scan
  };

  function boot() {
    document.addEventListener("submit", blockSubmit, true);
    scan();
    window.addEventListener("resize", scheduleScan);
    if (!window.MutationObserver) return;
    var obs = new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        var target = records[i].target;
        if (target && target.classList && target.classList.contains("path-car")) continue;
        scheduleScan();
        return;
      }
    });
    obs.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
