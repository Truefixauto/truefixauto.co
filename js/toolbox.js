(function () {
  var launch = document.getElementById("tb-suggest");
  var modal = document.getElementById("tb-suggest-modal");
  var form = document.getElementById("tb-suggest-form");
  var thanks = document.getElementById("tb-suggest-thanks");
  var idea = document.getElementById("tb-suggest-idea");
  if (!launch || !modal || !form) return;

  function openModal() {
    modal.hidden = false;
    document.body.classList.add("tb-modal-open");
    launch.setAttribute("aria-expanded", "true");
    if (idea) idea.focus();
  }

  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove("tb-modal-open");
    launch.setAttribute("aria-expanded", "false");
    launch.focus();
  }

  launch.addEventListener("click", openModal);
  modal.querySelectorAll("[data-close]").forEach(function (el) {
    el.addEventListener("click", closeModal);
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !modal.hidden) closeModal();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;
    if (window.TFAForms && window.TFAForms.status("toolbox").pending) return;
    var submit = form.querySelector('button[type="submit"]');
    var err = document.getElementById("tb-suggest-err");
    var honey = form.querySelector('[name="botcheck"]');
    if (err) err.hidden = true;
    if (submit) {
      submit.disabled = true;
      submit.textContent = "Sending...";
    }
    (window.TFAForms ? window.TFAForms.send("toolbox", {
      idea: idea ? idea.value.trim() : "",
      page: window.location.origin + window.location.pathname,
      botcheck: !!(honey && honey.checked)
    }, form) : Promise.reject(new Error("unavailable"))).then(function (data) {
      if (!data || !(data.success === "true" || data.success === true)) throw new Error("send");
      form.hidden = true;
      if (thanks) thanks.hidden = false;
    }).catch(function () {
      if (submit) {
        submit.disabled = false;
        submit.textContent = "Send idea";
      }
      if (err) {
        if (window.TFAForms) err.hidden = true;
        else {
          err.hidden = false;
          err.innerHTML = 'We couldn\'t send your idea. Please call <a href="tel:+17198773191">(719) 877-3191</a> or <a href="https://booking.tekmetric.com/?shop=3cb3215a-6490-4fc7-a79a-b58e09e67d48">book online</a>.';
        }
      }
    });
  });
})();
