(function () {
  var bodyId = document.body && document.body.id;
  if (bodyId !== "tfa-toolbox" && bodyId !== "tfa-home") return;

  var toggle = document.getElementById("tb-list-toggle");
  var nav = document.getElementById("tb-tools-nav");
  var hint = document.getElementById("tb-swipe-hint");
  var scroller = document.getElementById("tb-bench-scroll");
  var mobileQuery = bodyId === "tfa-home" ? "(max-width: 768px)" : "(max-width: 767px)";
  var mobile = window.matchMedia && window.matchMedia(mobileQuery);

  function setList(open) {
    if (!toggle || !nav) return;
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.textContent = open ? "Hide tool list ▴" : "Or view all tools as a list ▾";
  }

  if (toggle && nav) {
    setList(!(mobile && mobile.matches));
    toggle.addEventListener("click", function () {
      setList(!nav.classList.contains("is-open"));
    });
  } else if (nav && bodyId === "tfa-home") {
    nav.classList.add("is-open");
  }

  if (scroller) {
    scroller.scrollLeft = 0;
    var fadeHint = function () {
      if (hint) hint.classList.add("is-faded");
    };
    scroller.addEventListener("scroll", fadeHint, { passive: true });
    scroller.addEventListener("pointerdown", fadeHint, { passive: true });
  }

  if (mobile && mobile.addEventListener) {
    mobile.addEventListener("change", function () {
      if (!toggle) return;
      if (!mobile.matches) setList(true);
      else setList(false);
    });
  }
})();
