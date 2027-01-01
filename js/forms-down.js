/* Shared website form delivery. Each form has its own availability and error state. */
(function () {
  "use strict";
  var PHONE_TEL = "+17198773191";
  var PHONE_DISPLAY = "(719) 877-3191";
  var SHOP = "3cb3215a-6490-4fc7-a79a-b58e09e67d48";
  var BOOK_URL = "https://booking.tekmetric.com/?shop=" + SHOP;
  var rawConfig = window.TFA_FORMS_CONFIG || { endpoint: "", forms: {}, recipients: {} };
  var config = { endpoint: rawConfig.endpoint, forms: {} };
  Object.keys(rawConfig.forms || {}).forEach(function (name) {
    var f = rawConfig.forms[name];
    var recipient = (rawConfig.recipients || {})[f.recipient] || {};
    config.forms[name] = {
      enabled: f.enabled,
      subject: f.subject,
      access_key: recipient.access_key || "",
      recipient: recipient.email || ""
    };
  });
  var states = {};

  function state(name) {
    if (!states[name]) states[name] = { status: "ready", pending: false, sent: false };
    return states[name];
  }
  function cfg(name) {
    return (config.forms && Object.prototype.hasOwnProperty.call(config.forms, name)) ? config.forms[name] : null;
  }
  function isDown(name) {
    var c = cfg(name);
    return !c || c.enabled !== true || !c.access_key || !config.endpoint;
  }
  function nameFor(form) {
    if (!form) return "";
    if (form.getAttribute("data-tfa-form")) return form.getAttribute("data-tfa-form");
    if (form.classList.contains("tfa-gc-claim-form")) return "garage";
    if (form.classList.contains("tfa-qq-sendform")) return "questions";
    if (form.id === "tb-suggest-form") return "toolbox";
    return "";
  }
  function link(text, href) {
    var a = document.createElement("a");
    a.href = href;
    a.textContent = text;
    a.style.color = "#2F6B24";
    a.style.fontWeight = "700";
    a.style.textDecoration = "underline";
    return a;
  }
  function syncStack(box) {
    var acts = box.querySelector(".tfa-forms-down-acts");
    if (!acts || acts.children.length < 2) return;
    acts.classList.remove("is-stack");
    var narrow = window.innerWidth <= 340;
    var large = (parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16) >= 22;
    var call = acts.querySelector(".tfa-forms-down-call");
    var wrapped = false;
    if (call) {
      var range = document.createRange();
      range.selectNodeContents(call);
      var rects = Array.prototype.filter.call(range.getClientRects(), function (r) { return r.width > 0; });
      wrapped = new Set(rects.map(function (r) { return Math.round(r.top); })).size > 1 || call.scrollWidth > call.clientWidth + 1;
    }
    acts.classList.toggle("is-stack", narrow || large || wrapped);
  }

  function clear(form) {
    if (!form) return;
    var next = form.nextElementSibling;
    if (next && next.hasAttribute("data-tfa-form-error")) next.remove();
    form.querySelectorAll("[data-tfa-form-error]").forEach(function (el) { el.remove(); });
  }

  function fallback(form, name, initial) {
    if (!form || !form.parentNode) return null;
    clear(form);
    var box = document.createElement("div");
    box.className = "tfa-forms-down";
    box.setAttribute("role", initial ? "status" : "alert");
    box.setAttribute("data-tfa-form-error", name);
    box.style.margin = "12px 0";
    var p = document.createElement("p");
    if (name === "garage") {
      p.textContent = initial
        ? "The claim form is temporarily unavailable. Your claim has not been sent by this form. Call or contact the shop with your claim code."
        : "We couldn't confirm that your claim was sent. Please keep your claim code and call or contact the shop.";
    } else {
      p.textContent = initial
        ? "This form is temporarily unavailable. Please call or book online."
        : "We couldn't send your message. Your information is still here, so you can try again, call, or book online.";
    }
    box.appendChild(p);
    var acts = document.createElement("div");
    acts.className = "tfa-forms-down-acts";
    var call = document.createElement("a");
    call.className = "tfa-forms-down-call";
    call.href = "tel:" + PHONE_TEL;
    call.textContent = "Call " + PHONE_DISPLAY;
    var book = document.createElement("a");
    book.className = "tfa-forms-down-book";
    book.href = BOOK_URL;
    book.textContent = "Book online";
    book.addEventListener("click", function (e) {
      if (typeof window.onShowBooking === "function") {
        e.preventDefault();
        window.onShowBooking(SHOP);
      } else if (window.TFABooking && typeof window.TFABooking.showFallback === "function") {
        e.preventDefault();
        window.TFABooking.showFallback();
      }
    });
    acts.appendChild(call);
    acts.appendChild(book);
    box.appendChild(acts);
    if (initial) form.parentNode.insertBefore(box, form);
    else form.parentNode.insertBefore(box, form.nextSibling);
    syncStack(box);
    return box;
  }

  function lock(form) {
    if (form.getAttribute("data-tfa-forms-locked") === "1") return;
    form.setAttribute("data-tfa-forms-locked", "1");
    form.classList.add("tfa-form-disabled");
    form.setAttribute("aria-disabled", "true");
    form.querySelectorAll("input, textarea, select, button").forEach(function (field) {
      if (field.type === "hidden" || field.name === "botcheck") return;
      field.disabled = true;
    });
  }

  function mount(form) {
    var name = nameFor(form);
    if (!name || !isDown(name)) return;
    lock(form);
    if (form.getAttribute("data-tfa-fallback-mounted") === "1") return;
    if (form.closest("[hidden]") || form.hidden) return;
    form.setAttribute("data-tfa-fallback-mounted", "1");
    if (name === "fleet") return;
    var initial = document.querySelector('[data-tfa-initial="' + name + '"]');
    if (initial) return;
    fallback(form, name, true);
  }

  function pageAddress() {
    return window.location.origin + window.location.pathname;
  }

  function send(name, data, form) {
    var s = state(name);
    if (isDown(name)) {
      s.status = "unavailable";
      return Promise.reject(new Error("unavailable"));
    }
    if (s.pending) return Promise.reject(new Error("pending"));
    s.pending = true;
    s.status = "sending";
    if (form) clear(form);

    var c = cfg(name);
    var body = {};
    Object.keys(data || {}).forEach(function (key) {
      if (["_subject", "_template", "_captcha", "_next", "_honey", "access_key", "redirect", "subject", "ccemail", "bcc", "to"].indexOf(key) !== -1) return;
      body[key] = data[key];
    });
    body.access_key = c.access_key;
    body.subject = c.subject;
    body.from_name = "TrueFix Auto website";
    body.form = name;
    if (!body.page) body.page = pageAddress();

    var honey = form && form.querySelector('[name="botcheck"]');
    var spam = !!(honey && (honey.type === "checkbox" ? honey.checked : honey.value)) || !!data._honey || !!data.botcheck;
    body.botcheck = spam;
    if (typeof body.email === "string" && body.email) body.replyto = body.email;
    else if (name === "questions" && typeof body.contact === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.contact)) body.replyto = body.contact;

    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var timer;
    var timeout = new Promise(function (_, reject) {
      timer = window.setTimeout(function () {
        if (ctrl) ctrl.abort();
        reject(new Error("timeout"));
      }, 15000);
    });
    var options = {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
      credentials: "omit"
    };
    if (ctrl) options.signal = ctrl.signal;

    var request = Promise.resolve().then(function () {
      if (spam) throw new Error("spam");
      return fetch(config.endpoint, options);
    }).then(function (res) {
      if (!res.ok) throw new Error("send");
      return res.json();
    }).then(function (result) {
      if (!result || !(result.success === true || result.success === "true")) throw new Error("send");
      return result;
    });

    return Promise.race([request, timeout]).then(function (result) {
      s.status = "success";
      s.sent = true;
      return result;
    }).catch(function (err) {
      s.status = "error";
      s.sent = false;
      if (form) fallback(form, name, false);
      throw err;
    }).finally(function () {
      window.clearTimeout(timer);
      s.pending = false;
    });
  }

  function messageFor(field) {
    var name = (field.getAttribute("name") || "").toLowerCase();
    if (field.type === "email") return "Please enter a valid email.";
    if (name === "name" || name === "contact") return "Please enter your name.";
    if (name === "company") return "Please enter your company name.";
    if (name === "phone") return "Please enter your phone number.";
    if (field.tagName === "TEXTAREA") return "Please fill in this field.";
    return "Please fill in this field.";
  }
  function clearField(field) {
    field.removeAttribute("aria-invalid");
    var id = field.id && field.getAttribute("data-tfa-error-id");
    if (id) {
      var old = document.getElementById(id);
      if (old) old.remove();
      if (field.getAttribute("aria-describedby") === id) field.removeAttribute("aria-describedby");
      field.removeAttribute("data-tfa-error-id");
    }
  }

  function bindMain(form) {
    var name = nameFor(form);
    if (["contact", "careers", "fleet"].indexOf(name) === -1 || !form.id) return;
    if (form.getAttribute("data-tfa-bound") === "1") return;
    form.setAttribute("data-tfa-bound", "1");
    form.noValidate = true;
    var errorCount = 0;
    form.addEventListener("input", function (e) {
      if (e.target && e.target.checkValidity && e.target.checkValidity()) clearField(e.target);
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var s = state(name);
      if (s.pending || s.sent) return;
      if (isDown(name)) {
        lock(form);
        if (!document.querySelector('[data-tfa-initial="' + name + '"], [data-tfa-form-error="' + name + '"]')) fallback(form, name, true);
        return;
      }
      var bad = [];
      form.querySelectorAll("input, textarea, select").forEach(function (field) {
        if (field.type === "hidden" || field.name === "botcheck" || !field.willValidate) return;
        clearField(field);
        var whitespace = field.required && typeof field.value === "string" && field.type !== "checkbox" && !field.value.trim();
        if (!field.checkValidity() || whitespace) {
          bad.push(field);
          var error = document.createElement("p");
          error.className = "field-error";
          error.id = "tfa-form-error-" + name + "-" + (++errorCount);
          error.textContent = messageFor(field);
          field.setAttribute("aria-invalid", "true");
          field.setAttribute("data-tfa-error-id", error.id);
          if (!field.hasAttribute("aria-describedby")) field.setAttribute("aria-describedby", error.id);
          field.parentNode.appendChild(error);
        }
      });
      if (bad.length) {
        bad[0].focus();
        return;
      }
      var submit = form.querySelector('button[type="submit"]');
      var label = submit ? submit.textContent : "";
      if (submit) {
        submit.disabled = true;
        submit.textContent = "Sending...";
      }
      var data = {};
      new FormData(form).forEach(function (value, key) { data[key] = typeof value === "string" ? value.trim() : value; });
      var oldError = document.getElementById("form-error");
      if (oldError) oldError.hidden = true;
      send(name, data, form).then(function () {
        form.hidden = true;
        var thanks = document.getElementById("form-thanks");
        if (thanks) {
          thanks.hidden = false;
          thanks.setAttribute("tabindex", "-1");
          thanks.focus();
        }
        try { document.dispatchEvent(new CustomEvent("tfa:form-success", { detail: { form: name } })); } catch (e) {}
      }).catch(function () {}).finally(function () {
        if (submit) {
          submit.disabled = false;
          submit.textContent = label;
        }
      });
    });
  }

  function scan() {
    document.querySelectorAll("form").forEach(function (form) {
      if (!nameFor(form)) return;
      bindMain(form);
      mount(form);
    });
  }

  window.TFAForms = {
    isDown: isDown,
    send: send,
    clear: clear,
    fallback: fallback,
    scan: scan,
    status: function (name) { return Object.assign({}, state(name)); }
  };

  function boot() {
    document.addEventListener("submit", function (event) {
      var form = event.target;
      var name = nameFor(form);
      if (!name) return;
      if (isDown(name) || state(name).pending) {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (isDown(name)) {
          lock(form);
          mount(form);
        }
      }
    }, true);
    document.addEventListener("DOMContentLoaded", scan);
    scan();

    var anyDown = Object.keys(config.forms).some(isDown);
    if (window.MutationObserver && anyDown) {
      var queued = false;
      var observer = new MutationObserver(function (records) {
        if (queued) return;
        var relevant = records.some(function (r) {
          if (r.type === "attributes") return r.target.tagName === "FORM" || !!r.target.querySelector(".tfa-gc-claim-form, .tfa-qq-sendform, #tb-suggest-form");
          return Array.prototype.some.call(r.addedNodes, function (n) {
            return n.nodeType === 1 && (n.tagName === "FORM" || n.querySelector("form"));
          });
        });
        if (!relevant) return;
        queued = true;
        window.requestAnimationFrame(function () { queued = false; scan(); });
      });
      observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
    }
    window.addEventListener("resize", function () {
      document.querySelectorAll("[data-tfa-form-error]").forEach(syncStack);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
