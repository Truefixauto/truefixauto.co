(function () {
  var K = window.TFASceneKit;

  function brakeTank(x, y, level, color) {
    var fill = color || "#E8D48A";
    var top = y + 34 + (1 - level) * 108;
    var out = "";
    out += '<rect x="' + (x + 38) + '" y="' + y + '" width="44" height="26" rx="6" fill="#8A939C" stroke="#4A5560" stroke-width="2"/>';
    out += '<rect x="' + (x + 50) + '" y="' + (y - 10) + '" width="20" height="14" rx="3" fill="#6D7882"/>';
    out += '<rect x="' + x + '" y="' + (y + 24) + '" width="120" height="156" rx="12" fill="url(#tfaTank)" stroke="#D7E8F2" stroke-width="4"/>';
    out += '<rect x="' + (x + 10) + '" y="' + top + '" width="100" height="' + (y + 168 - top) + '" rx="6" fill="' + fill + '" opacity="0.88"/>';
    out += '<path d="M' + x + " " + (y + 62) + " H" + (x + 120) + '" stroke="' + K.WHITE + '" stroke-width="2"/>';
    out += '<path d="M' + x + " " + (y + 138) + " H" + (x + 120) + '" stroke="' + K.WHITE + '" stroke-width="2"/>';
    out += K.txt(x + 132, y + 68, "MAX", K.WHITE, 14, "start");
    out += K.txt(x + 132, y + 144, "MIN", K.WHITE, 14, "start");
    out += '<rect x="' + (x + 28) + '" y="' + (y + 180) + '" width="64" height="28" rx="6" fill="#6D7882"/>';
    out += K.txt(x + 60, y + 200, "DOT", K.WHITE, 12);
    return out;
  }

  function firewall() {
    return '<rect x="70" y="58" width="500" height="18" rx="4" fill="#3D4A46"/>' +
      '<path d="M90 76 V250" stroke="#4A5852" stroke-width="8"/>' +
      '<path d="M550 76 V250" stroke="#4A5852" stroke-width="8"/>';
  }

  function scene1() {
    return K.wrap(
      K.road(268) +
      K.carSide(40, 86, {}) +
      K.parkBrake(430, 168) +
      K.txt(500, 150, "ENGINE OFF", K.WHITE, 18) +
      K.txt(320, 42, "PARK LEVEL  ·  PARKING BRAKE SET", K.MINT, 18) +
      K.txt(320, 332, "READ THE RESERVOIR WITH THE ENGINE OFF", K.WHITE, 15),
      "Car parked level with the engine off before a brake fluid check"
    );
  }

  function scene2() {
    return K.wrap(
      K.hoodBay({ hideBattery: true, hideEngineLabel: true }) +
      firewall() +
      brakeTank(392, 92, 0.7, "#E8D48A") +
      K.txt(248, 132, "ENGINE", K.MINT, 12) +
      K.txt(320, 42, "FIND THE SMALL TANK ON THE FIREWALL", K.MINT, 18) +
      K.txt(320, 338, "DRIVER SIDE  ·  ABOVE THE MASTER CYLINDER", K.WHITE, 14),
      "Engine bay showing the small brake fluid reservoir on the firewall"
    );
  }

  function scene3() {
    return K.wrap(
      brakeTank(150, 62, 0.62, "#E8D48A") +
      K.rag(340, 118) +
      K.txt(470, 130, "READ MIN", K.WHITE, 18) +
      K.txt(470, 156, "AND MAX", K.MINT, 18) +
      K.txt(470, 196, "THROUGH", K.WHITE, 16) +
      K.txt(470, 220, "THE TANK", K.AMBER, 16) +
      K.txt(320, 42, "WIPE THE CAP  ·  READ THE LEVEL", K.MINT, 18) +
      K.txt(320, 332, "LEAVE THE CAP SHUT IF THE MARKS ARE VISIBLE", K.WHITE, 14),
      "Brake fluid reservoir with MIN and MAX marks read through the plastic"
    );
  }

  function scene4() {
    return K.wrap(
      '<circle cx="150" cy="150" r="46" fill="#E8D48A"/>' +
      '<circle cx="270" cy="150" r="46" fill="#C4A24A"/>' +
      '<circle cx="390" cy="150" r="46" fill="#8A5A22"/>' +
      '<circle cx="510" cy="150" r="46" fill="#3A2414"/>' +
      K.txt(150, 220, "PALE", K.MINT, 14) +
      K.txt(270, 220, "AMBER", K.AMBER, 14) +
      K.txt(390, 220, "DARK", K.WHITE, 14) +
      K.txt(510, 220, "MUDDY", K.RED, 14) +
      K.txt(210, 262, "HEALTHY RANGE", K.MINT, 14) +
      K.txt(450, 262, "HAVE IT TESTED", K.RED, 14) +
      K.txt(320, 42, "CHECK THE COLOR THROUGH THE PLASTIC", K.MINT, 18) +
      K.txt(320, 332, "DARK OR MUDDY FLUID NEEDS A SHOP LOOK", K.WHITE, 15),
      "Pale and amber brake fluid compared with dark and muddy fluid"
    );
  }

  function scene5() {
    return K.wrap(
      brakeTank(90, 70, 0.22, "#C4A24A") +
      '<rect x="340" y="96" width="230" height="150" rx="16" fill="#2B4D38"/>' +
      K.txt(455, 146, "HAVE BRAKES", K.WHITE, 20) +
      K.txt(455, 176, "INSPECTED", K.MINT, 20) +
      K.txt(455, 210, "LOW LEVEL", K.AMBER, 14) +
      K.txt(320, 42, "A LOW LEVEL IS NOT A CASUAL TOP-OFF", K.MINT, 16) +
      K.txt(320, 332, "PADS WEAR DOWN  ·  A SUDDEN DROP IS A LEAK", K.WHITE, 14),
      "Low brake fluid reservoir beside a have-brakes-inspected badge"
    );
  }

  function scene6() {
    return K.wrap(
      '<rect x="70" y="88" width="220" height="160" rx="16" fill="#3A1515" stroke="' + K.RED + '" stroke-width="3"/>' +
      K.txt(180, 150, "SOFT PEDAL", K.WHITE, 20) +
      K.txt(180, 182, "OR BRAKE LIGHT", K.AMBER, 16) +
      K.txt(180, 214, "DO NOT DRIVE", K.RED, 16) +
      '<rect x="340" y="96" width="230" height="150" rx="16" fill="#2B4D38"/>' +
      K.txt(455, 150, "CALL TRUEFIX", K.WHITE, 22) +
      K.txt(455, 184, "(719) 877-3191", K.MINT, 18) +
      K.txt(455, 216, "NO DIY BLEEDING", K.AMBER, 14) +
      K.txt(320, 42, "BRAKE WORK STAYS WITH THE SHOP", K.MINT, 18) +
      K.txt(320, 332, "THIS GUIDE STOPS AT THE LEVEL AND COLOR CHECK", K.WHITE, 14),
      "Soft pedal warning and a call TrueFix badge, with no DIY bleeding"
    );
  }

  var SCENES = [scene1, scene2, scene3, scene4, scene5, scene6];
  window.TFAGuideScenes = {
    render: function (step) {
      return SCENES[Math.max(0, Math.min(5, step - 1))]();
    }
  };
})();
