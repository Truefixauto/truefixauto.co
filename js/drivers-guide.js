(function () {
  var root = document.getElementById("tfa-guide");
  if (!root) return;
  var list = root.querySelector("#dg-checklist");
  var summary = root.querySelector("#dg-check-summary");
  if (!list) return;

  function paint() {
    var boxes = list.querySelectorAll("input[type='checkbox']");
    var done = 0;
    boxes.forEach(function (box) {
      if (box.checked) done += 1;
    });
    if (summary) {
      summary.textContent = done + " of " + boxes.length + " first-car checks marked.";
    }
  }

  list.addEventListener("change", paint);
  paint();
})();
