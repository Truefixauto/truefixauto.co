(function () {
  if (!document.body || document.body.id !== "tfa-toolbox") return;

  var toggle = document.getElementById("tb-list-toggle");
  var nav = document.getElementById("tb-tools-nav");
  var hint = document.getElementById("tb-swipe-hint");
  var scroller = document.getElementById("tb-bench-scroll");
  var mobile = window.matchMedia && window.matchMedia("(max-width: 767px)");

  function setList(open) {
    if (!toggle || !nav) return;
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.textContent = open ? "Hide tool list ▴" : "Or view all tools as a list ▾";
  }

  if (toggle && nav) {
    setList(false);
    toggle.addEventListener("click", function () {
      setList(!nav.classList.contains("is-open"));
    });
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
      if (!mobile.matches) setList(true);
      else setList(false);
    });
  }
})();
