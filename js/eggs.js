(function () {
  var COPY = {
    wrench: {
      msg: "Congrats! You found our hidden wrench and unlocked $15 off! Put it back before we have to borrow yours.",
      word: "OCTOPUS"
    },
    battery: {
      msg: "Congrats! You found a hidden TrueFix Auto reward: $15 off unlocked! Fully charged and ready for Colorado mornings.",
      word: "MATER"
    },
    insider: {
      title: "Congrats, you unlocked the secret bay!",
      msg: "You stumbled onto a hidden TrueFix Auto reward. Thanks for poking around our site. Enjoy $15 off your next visit.",
      word: "TRUECREW"
    }
  };

  function setText(root, sel, text) {
    var el = root && root.querySelector(sel);
    if (el) el.textContent = text;
  }

  window.tfaFillEgg = function (kind, root) {
    var copy = COPY[kind];
    if (!copy || !root || root.getAttribute("data-tfa-filled") === "1") return;
    if (copy.title) setText(root, "#tfa-insider-title", copy.title);
    setText(root, ".tfa-egg-msg", copy.msg);
    setText(root, ".tfa-crew", "From Cowboy & the TrueFix crew");
    setText(root, ".tfa-code-offer", "$15 off ANY service");
    setText(root, ".tfa-code-mention", "Mention this secret word when you book or come in:");
    setText(root, ".tfa-code-value", copy.word);
    setText(root, ".tfa-code-fine", "One per customer. Cannot combine with other offers.");
    root.setAttribute("data-tfa-filled", "1");
  };
})();
