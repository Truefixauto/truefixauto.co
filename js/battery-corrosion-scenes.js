(function () {
  var K = window.TFASceneKit;

  function battery(x, y, crust) {
    var out = "";
    out += '<rect x="' + x + '" y="' + (y + 28) + '" width="220" height="150" rx="16" fill="#3E4C48" stroke="#6A7580" stroke-width="3"/>';
    out += '<rect x="' + (x + 16) + '" y="' + (y + 42) + '" width="188" height="18" rx="8" fill="#51625C"/>';
    out += '<rect x="' + (x + 36) + '" y="' + y + '" width="44" height="40" rx="8" fill="' + K.RED + '"/>';
    out += '<rect x="' + (x + 140) + '" y="' + y + '" width="44" height="40" rx="8" fill="' + K.GRAY + '"/>';
    out += K.txt(x + 58, y + 28, "+", K.WHITE, 22);
    out += K.txt(x + 162, y + 28, "−", K.WHITE, 22);
    out += K.txt(x + 110, y + 118, "12V", K.WHITE, 18);
    if (crust) {
      out += '<circle cx="' + (x + 58) + '" cy="' + (y + 8) + '" r="16" fill="#D7E8C8" opacity="0.85"/>';
      out += '<circle cx="' + (x + 162) + '" cy="' + (y + 10) + '" r="14" fill="#8FCBD4" opacity="0.8"/>';
      out += '<circle cx="' + (x + 70) + '" cy="' + (y + 22) + '" r="8" fill="#E8F0D8"/>';
    }
    return out;
  }

  function glove(x, y) {
    return '<path d="M' + x + " " + (y + 40) + " q0 -28 18 -34 q10 -4 16 8 v-18 q0 -10 10 -10 q10 0 10 10 v16 q4 -12 14 -10 q10 2 8 14 v10 q6 -8 14 -4 q8 6 2 16 l-8 28 h-70 z" +
      '" fill="#D7F5C8" stroke="#2B4D38" stroke-width="2"/>';
  }

  function goggles(x, y) {
    return '<g>' +
      '<rect x="' + x + '" y="' + y + '" width="54" height="28" rx="10" fill="#8FB7C9" stroke="#D7E8F2" stroke-width="3"/>' +
      '<rect x="' + (x + 62) + '" y="' + y + '" width="54" height="28" rx="10" fill="#8FB7C9" stroke="#D7E8F2" stroke-width="3"/>' +
      '<path d="M' + (x + 54) + " " + (y + 14) + " H" + (x + 62) + '" stroke="#D7E8F2" stroke-width="4"/>' +
      "</g>";
  }

  function scene1() {
    return K.wrap(
      K.carSide(24, 86, { hoodOpen: true }) +
      glove(400, 88) +
      goggles(430, 188) +
      K.txt(500, 250, "GLOVES + EYES", K.MINT, 13) +
      K.txt(320, 42, "ENGINE OFF  ·  KEYS OUT  ·  GEAR ON", K.MINT, 18) +
      K.txt(320, 332, "NO SPARKS, FLAMES, OR SMOKING NEAR THE BATTERY", K.RED, 14),
      "Open hood with gloves and eye protection before cleaning battery corrosion"
    );
  }

  function scene2() {
    return K.wrap(
      battery(80, 78, true) +
      K.txt(190, 250, "WHITE OR BLUE CRUST", K.AMBER, 14) +
      '<rect x="380" y="100" width="200" height="140" rx="14" fill="#3A1515" stroke="' + K.RED + '" stroke-width="3"/>' +
      K.txt(480, 150, "SWOLLEN OR", K.WHITE, 16) +
      K.txt(480, 176, "CRACKED CASE", K.WHITE, 16) +
      K.txt(480, 208, "STOP AND CALL", K.AMBER, 14) +
      K.txt(320, 42, "LOOK AT THE POSTS AND THE CASE", K.MINT, 18) +
      K.txt(320, 332, "A DAMAGED BATTERY IS NOT A CLEANING JOB", K.WHITE, 14),
      "Battery posts with white and blue corrosion, and a damaged-case warning"
    );
  }

  function scene3() {
    return K.wrap(
      battery(200, 78, true) +
      K.badge(168, 92, 1, 16) +
      K.badge(452, 92, 2, 16) +
      K.txt(168, 250, "NEGATIVE FIRST", K.MINT, 14) +
      K.txt(452, 250, "THEN POSITIVE", K.AMBER, 14) +
      K.txt(320, 42, "LOOSEN THE CLAMPS IN THIS ORDER", K.MINT, 18) +
      K.txt(320, 332, "NEGATIVE OFF FIRST  ·  KEEP THE WRENCH OFF BODY METAL", K.WHITE, 13),
      "Battery with numbered clamps: negative first, then positive"
    );
  }

  function scene4() {
    return K.wrap(
      battery(70, 86, true) +
      '<rect x="360" y="100" width="90" height="120" rx="12" fill="#F4F1EA" stroke="#C8C0B0" stroke-width="3"/>' +
      K.txt(405, 156, "BAKING", "#2B4D38", 14) +
      K.txt(405, 178, "SODA", "#2B4D38", 14) +
      K.arrow(360, 160, 300, 140, K.AMBER, 4) +
      K.txt(500, 150, "IT WILL", K.WHITE, 16) +
      K.txt(500, 176, "FIZZ", K.MINT, 18) +
      K.txt(320, 42, "BRUSH BAKING-SODA PASTE ON THE POSTS", K.MINT, 16) +
      K.txt(320, 332, "KEEP THE PASTE OUT OF OPEN VENT CAPS", K.WHITE, 15),
      "Baking soda paste applied to corroded battery posts"
    );
  }

  function scene5() {
    return K.wrap(
      battery(80, 86, false) +
      '<rect x="360" y="108" width="28" height="110" rx="8" fill="#C5CED6"/>' +
      '<rect x="352" y="96" width="44" height="22" rx="6" fill="#8A939C"/>' +
      K.rag(430, 140) +
      K.txt(500, 210, "DRY FULLY", K.MINT, 14) +
      K.txt(320, 42, "SCRUB TO DULL METAL, THEN DRY", K.MINT, 18) +
      K.txt(320, 332, "MOISTURE LEFT ON THE POSTS BRINGS THE CRUST BACK", K.WHITE, 13),
      "Clean battery posts after scrubbing, with a brush and a drying rag"
    );
  }

  function scene6() {
    return K.wrap(
      battery(200, 78, false) +
      K.badge(452, 92, 1, 16) +
      K.badge(168, 92, 2, 16) +
      K.txt(452, 250, "POSITIVE FIRST", K.AMBER, 14) +
      K.txt(168, 250, "THEN NEGATIVE", K.MINT, 14) +
      K.txt(320, 42, "RECONNECT IN THE REVERSE ORDER", K.MINT, 18) +
      K.txt(320, 332, "TIGHTEN UNTIL THE CLAMPS CANNOT TWIST BY HAND", K.WHITE, 14),
      "Battery clamps reconnected positive first, then negative"
    );
  }

  function scene7() {
    return K.wrap(
      K.carSide(28, 90, {}) +
      '<rect x="360" y="96" width="230" height="150" rx="16" fill="#2B4D38"/>' +
      K.txt(475, 146, "STILL SLOW?", K.WHITE, 20) +
      K.txt(475, 176, "BATTERY", K.MINT, 18) +
      K.txt(475, 202, "REPLACEMENT", K.MINT, 18) +
      K.txt(320, 42, "START THE CAR AND LISTEN TO THE CRANK", K.MINT, 16) +
      K.txt(320, 332, "IF THE CRUST RETURNS SOON, HAVE IT TESTED", K.WHITE, 14),
      "Car after cleaning, with a Battery Replacement next step if cranking stays slow"
    );
  }

  var SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7];
  window.TFAGuideScenes = {
    render: function (step) {
      return SCENES[Math.max(0, Math.min(6, step - 1))]();
    }
  };
})();
