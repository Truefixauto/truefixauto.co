(function () {
  var ES = document.documentElement.lang === "es";
  var COPY = ES ? {
    wrench: {
      msg: "¡Felicidades! Encontró nuestra llave escondida y desbloqueó $15 de descuento. Devuélvala antes de que tengamos que pedir prestada la suya.",
      word: "OCTOPUS"
    },
    battery: {
      msg: "¡Felicidades! Encontró una recompensa escondida de TrueFix Auto: $15 de descuento. Cargada y lista para las mañanas de Colorado.",
      word: "MATER"
    },
    insider: {
      title: "¡Felicidades, desbloqueó la bahía secreta!",
      msg: "Encontró una recompensa escondida de TrueFix Auto. Gracias por explorar nuestro sitio. Disfrute $15 de descuento en su próxima visita.",
      word: "TRUECREW"
    }
  } : {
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
    setText(root, ".tfa-crew", ES ? "De Cowboy y el equipo de TrueFix" : "From Cowboy & the TrueFix crew");
    setText(root, ".tfa-code-offer", ES ? "$15 de descuento en CUALQUIER servicio" : "$15 off ANY service");
    setText(root, ".tfa-code-mention", ES ? "Mencione esta palabra secreta cuando agende o llegue:" : "Mention this secret word when you book or come in:");
    setText(root, ".tfa-code-value", copy.word);
    setText(root, ".tfa-code-fine", ES ? "Uno por cliente. No se combina con otras ofertas." : "One per customer. Cannot combine with other offers.");
    root.setAttribute("data-tfa-filled", "1");
  };
})();
