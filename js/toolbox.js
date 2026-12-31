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
    var submit = form.querySelector('button[type="submit"]');
    var err = document.getElementById("tb-suggest-err");
    var honey = form.querySelector('[name="_honey"]');
    if (err) err.hidden = true;
    if (submit) {
      submit.disabled = true;
      submit.textContent = "Sending...";
    }
    fetch("https://formsubmit.co/ajax/service@truefixauto.co", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        idea: idea ? idea.value.trim() : "",
        page: window.location.href,
        _subject: "Toolbox tool suggestion - TrueFix Auto",
        _template: "table",
        _honey: honey ? honey.value : ""
      })
    }).then(function (res) {
      if (!res.ok) throw new Error("send");
      return res.json();
    }).then(function (data) {
      if (!data || !(data.success === "true" || data.success === true)) throw new Error("send");
      form.hidden = true;
      if (thanks) thanks.hidden = false;
    }).catch(function () {
      if (submit) {
        submit.disabled = false;
        submit.textContent = "Send idea";
      }
      if (err) {
        err.hidden = false;
        err.textContent = (window.TFAFormsDown && window.TFAFormsDown.message) || "The online form is temporarily down. Please call (719) 877-3191 or book online.";
      }
    });
  });
})();
