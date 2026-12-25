(function () {
  var K = window.TFASceneKit;

  function scene1() {
    return K.wrap(
      K.carSide(48, 88, {}) +
      K.tempGauge(430, 150, true) +
      '<rect x="392" y="230" width="196" height="48" rx="12" fill="#3A1515" stroke="' + K.RED + '" stroke-width="3"/>' +
      K.txt(490, 260, "NEVER OPEN HOT", K.WHITE, 16) +
      K.txt(320, 42, "HOOD CLOSED  ·  ENGINE COLD", K.MINT, 20) +
      K.txt(320, 332, "WAIT UNTIL THE GAUGE SITS ON C", K.WHITE, 16),
      "Cold engine with the hood closed, temperature gauge at C, and a never-open-hot warning"
    );
  }

  function scene2() {
    return K.wrap(
      K.hoodBay() +
      '<rect x="400" y="92" width="90" height="78" rx="8" fill="#1A2420"/>' +
      K.coolantTank(400, 108, 0.62, "#3D9A64") +
      '<circle cx="250" cy="168" r="26" fill="#6D7882" stroke="#C5CED6" stroke-width="3"/>' +
      K.txt(250, 174, "CAP", K.WHITE, 12) +
      '<path d="M228 146 L272 190 M272 146 L228 190" stroke="' + K.RED + '" stroke-width="5" stroke-linecap="round"/>' +
      K.txt(250, 214, "NOT THIS CAP", K.RED, 13) +
      K.txt(320, 42, "FIND THE TRANSLUCENT RESERVOIR", K.MINT, 18) +
      K.txt(320, 338, "PLASTIC TANK ONLY  ·  RADIATOR CAP STAYS SHUT", K.WHITE, 14),
      "Engine bay highlighting the translucent coolant overflow reservoir, not the metal radiator cap"
    );
  }

  function scene3() {
    return K.wrap(
      K.coolantTank(230, 58, 0.58, "#3D9A64") +
      K.txt(470, 118, "READ FROM", K.WHITE, 18) +
      K.txt(470, 144, "THE SIDE", K.MINT, 18) +
      K.txt(470, 188, "COLD MIN / MAX", K.AMBER, 16) +
      K.txt(320, 42, "COOLANT LEVEL IN THE TANK", K.MINT, 20) +
      K.txt(320, 332, "LEVEL SHOULD SIT BETWEEN THE COLD MARKS", K.WHITE, 15),
      "Close-up of the translucent coolant tank with COLD MIN and MAX lines"
    );
  }

  function scene4() {
    return K.wrap(
      '<circle cx="150" cy="150" r="48" fill="#3D9A64"/>' +
      '<circle cx="270" cy="150" r="48" fill="#E07A2F"/>' +
      '<circle cx="390" cy="150" r="48" fill="#E08AB0"/>' +
      '<circle cx="510" cy="150" r="48" fill="#8A5A32"/>' +
      K.txt(150, 222, "GREEN", K.MINT, 14) +
      K.txt(270, 222, "ORANGE", K.AMBER, 14) +
      K.txt(390, 222, "PINK", K.WHITE, 14) +
      K.txt(510, 222, "RUSTY / OILY", K.RED, 13) +
      K.txt(320, 42, "CHECK COOLANT COLOR", K.MINT, 20) +
      K.txt(270, 268, "CLEAN", K.MINT, 16) +
      K.txt(510, 268, "STOP AND CHECK", K.RED, 14) +
      K.txt(320, 332, "MILKY OR RUSTY COOLANT NEEDS A SHOP LOOK", K.WHITE, 15),
      "Clean green, orange, and pink coolant compared with rusty or oily coolant"
    );
  }

  function scene5() {
    return K.wrap(
      K.coolantTank(250, 70, 0.38, "#3D9A64") +
      '<rect x="78" y="108" width="92" height="130" rx="12" fill="#2B4D38" stroke="' + K.MINT + '" stroke-width="3"/>' +
      K.txt(124, 168, "50/50", K.WHITE, 20) +
      K.txt(124, 194, "PREMIX", K.MINT, 14) +
      K.arrow(180, 168, 240, 150, K.AMBER, 4) +
      K.txt(470, 150, "ONLY IF", K.WHITE, 16) +
      K.txt(470, 176, "SLIGHTLY LOW", K.AMBER, 16) +
      K.txt(470, 204, "AND COLD", K.MINT, 16) +
      K.txt(320, 42, "TOP OFF WITH 50/50 PREMIX", K.MINT, 20) +
      K.txt(320, 332, "NEVER OPEN THE SYSTEM WHILE IT IS HOT", K.RED, 15),
      "Slightly low coolant tank being topped off with 50/50 premix while cold"
    );
  }

  function scene6() {
    return K.wrap(
      K.coolantTank(120, 70, 0.22, "#8A5A32") +
      '<rect x="360" y="96" width="220" height="140" rx="16" fill="#2B4D38"/>' +
      K.txt(470, 146, "CALL TRUEFIX", K.WHITE, 22) +
      K.txt(470, 180, "(719) 877-3191", K.MINT, 18) +
      K.txt(470, 210, "LEVEL DROPPING", K.AMBER, 14) +
      K.txt(320, 42, "IF IT KEEPS DROPPING OR LOOKS MILKY", K.MINT, 18) +
      K.txt(320, 332, "A SLOW LEAK DOES NOT FIX ITSELF", K.WHITE, 16),
      "Low rusty coolant tank beside a call TrueFix badge"
    );
  }

  var SCENES = [scene1, scene2, scene3, scene4, scene5, scene6];
  window.TFAGuideScenes = {
    render: function (step) {
      return SCENES[Math.max(0, Math.min(5, step - 1))]();
    }
  };
})();
