/* Temporary notice while the online form service is down. Set TFA_FORMS_DOWN to false to remove it. */
(function () {
  window.TFA_FORMS_DOWN = true;

  var PHONE_TEL = "+17198773191";
  var PHONE_DISPLAY = "(719) 877-3191";
  var SHOP = "3cb3215a-6490-4fc7-a79a-b58e09e67d48";
  var MESSAGE = "The online form is temporarily down. Please call " + PHONE_DISPLAY + " or book online.";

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

  function notice() {
    var box = document.createElement("div");
    box.className = "tfa-forms-down";
    box.setAttribute("role", "status");
    var text = document.createElement("p");
    text.textContent = MESSAGE;
    var acts = document.createElement("div");
    acts.className = "tfa-forms-down-acts";
    var call = document.createElement("a");
    call.className = "tfa-forms-down-call";
    call.href = "tel:" + PHONE_TEL;
    call.textContent = "Call " + PHONE_DISPLAY;
    var book = document.createElement("button");
    book.type = "button";
    book.className = "btn btn-book tfa-forms-down-book";
    book.textContent = "Book online";
    book.addEventListener("click", bookOnline);
    acts.appendChild(call);
    acts.appendChild(book);
    box.appendChild(text);
    box.appendChild(acts);
    return box;
  }

  function formVisible(el) {
    if (!el || el.hidden) return false;
    if (el.closest && el.closest("[hidden]")) return false;
    return true;
  }

  function mountBefore(el) {
    if (!window.TFA_FORMS_DOWN || !el || !el.parentNode) return null;
    var prev = el.previousElementSibling;
    var shown = formVisible(el);
    if (prev && prev.classList.contains("tfa-forms-down")) {
      prev.hidden = !shown;
      return prev;
    }
    if (!shown) return null;
    var box = notice();
    el.parentNode.insertBefore(box, el);
    if (el.id === "tb-suggest-form" || el.classList.contains("tfa-gc-claim-form") || el.classList.contains("tfa-qq-sendform")) {
      if (box.scrollIntoView) box.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
    return box;
  }

  function scan() {
    if (!window.TFA_FORMS_DOWN) return;
    var forms = document.querySelectorAll('form[action*="formsubmit.co"], #tb-suggest-form, .tfa-gc-claim-form, .tfa-qq-sendform');
    for (var i = 0; i < forms.length; i++) mountBefore(forms[i]);
  }

  window.TFAFormsDown = {
    down: true,
    message: MESSAGE,
    mountBefore: mountBefore,
    scan: scan
  };

  function boot() {
    scan();
    if (!window.MutationObserver) return;
    var obs = new MutationObserver(scan);
    obs.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
