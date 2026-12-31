(function () {
  var K = window.TFASceneKit;

  function extraDefs() {
    return "<defs>" +
      '<linearGradient id="bfTank" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4F7F2" stop-opacity="0.5"/><stop offset="1" stop-color="#9BB8C8" stop-opacity="0.28"/></linearGradient>' +
      '<linearGradient id="bfFluid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0E2A8"/><stop offset="1" stop-color="#C4A24A"/></linearGradient>' +
      '<linearGradient id="bfCap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D5DDE3"/><stop offset="1" stop-color="#6D7882"/></linearGradient>' +
      '<linearGradient id="bfCyl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A939C"/><stop offset="1" stop-color="#3A444C"/></linearGradient>' +
      "</defs>";
  }

  function shopRag(x, y) {
    return '<g transform="translate(' + x + " " + y + ') rotate(-14)">' +
      '<rect x="0" y="10" width="108" height="68" rx="4" fill="#E7DCC4" stroke="#B7A88C" stroke-width="2.2"/>' +
      '<path d="M10 26 H98 M10 42 H98 M10 58 H98" stroke="#CDBFA6" stroke-width="2"/>' +
      '<path d="M0 10 H108 V28 H68 L54 10" fill="#D9CCB2" stroke="#B7A88C" stroke-width="1.6"/>' +
      '<path d="M82 58 L108 78 L92 78 L72 60" fill="#D9CCB2" stroke="#B7A88C" stroke-width="1.5"/>' +
      "</g>";
  }

  function brakeTank(x, y, level, color, labels) {
    if (labels === undefined) labels = true;
    var fill = color || "url(#bfFluid)";
    var top = y + 52 + (1 - level) * 108;
    var out = extraDefs();
    out += '<ellipse cx="' + (x + 70) + '" cy="' + (y + 248) + '" rx="62" ry="9" fill="#0C1012" opacity="0.45"/>';
    out += '<rect x="' + (x + 18) + '" y="' + (y + 196) + '" width="104" height="42" rx="8" fill="url(#bfCyl)" stroke="#2A3238" stroke-width="2"/>';
    out += '<rect x="' + (x + 8) + '" y="' + (y + 208) + '" width="18" height="16" rx="3" fill="#6D7882"/>' ;
    out += '<rect x="' + (x + 114) + '" y="' + (y + 208) + '" width="18" height="16" rx="3" fill="#6D7882"/>' ;
    out += '<circle cx="' + (x + 70) + '" cy="' + (y + 217) + '" r="8" fill="#C5CED6"/>';
    out += '<rect x="' + (x + 8) + '" y="' + (y + 36) + '" width="124" height="164" rx="14" fill="url(#bfTank)" stroke="#D7E8F2" stroke-width="3.5"/>';
    out += '<rect x="' + (x + 18) + '" y="' + top + '" width="104" height="' + (y + 188 - top) + '" rx="8" fill="' + fill + '" opacity="0.9"/>';
    out += '<path d="M' + (x + 22) + " " + (y + 52) + " V" + (y + 180) + '" stroke="#F4F7F2" stroke-width="3" opacity="0.28"/>';
    out += '<path d="M' + (x + 8) + " " + (y + 78) + " H" + (x + 132) + '" stroke="' + K.WHITE + '" stroke-width="2"/>';
    out += '<path d="M' + (x + 8) + " " + (y + 150) + " H" + (x + 132) + '" stroke="' + K.WHITE + '" stroke-width="2"/>';
    if (labels) {
      out += K.txt(x + 146, y + 84, "MAX", K.WHITE, 14, "start");
      out += K.txt(x + 146, y + 156, "MIN", K.WHITE, 14, "start");
    }
    out += '<rect x="' + (x + 40) + '" y="' + (y + 8) + '" width="60" height="32" rx="8" fill="url(#bfCap)" stroke="#3A444C" stroke-width="2"/>';
    out += '<rect x="' + (x + 58) + '" y="' + y + '" width="24" height="12" rx="3" fill="#8A939C"/>';
    out += K.txt(x + 70, y + 30, "DOT 3", "#141D18", 11);
    return out;
  }

  function rotorCaliper(x, y) {
    return K.rotor(x, y, 62) +
      '<path d="M' + (x + 28) + " " + (y - 48) + " H" + (x + 78) + " V" + (y + 48) + " H" + (x + 28) +
      " C" + (x + 8) + " " + (y + 48) + " " + (x + 8) + " " + (y - 48) + " " + (x + 28) + " " + (y - 48) + ' Z" fill="#8A3A32" stroke="#5A221C" stroke-width="2"/>' +
      '<rect x="' + (x + 40) + '" y="' + (y - 18) + '" width="28" height="36" rx="4" fill="#C5CED6"/>';
  }

  function pedal(x, y, soft) {
    var drop = soft ? 28 : 8;
    return '<g>' +
      '<rect x="' + x + '" y="' + y + '" width="18" height="70" rx="4" fill="#6D7882"/>' +
      '<path d="M' + (x + 9) + " " + (y + 70) + " L" + (x + 9) + " " + (y + 70 + drop) + '" stroke="#C5CED6" stroke-width="6"/>' +
      '<rect x="' + (x - 16) + '" y="' + (y + 68 + drop) + '" width="50" height="16" rx="4" fill="#2A3238" stroke="#8A939C" stroke-width="2"/>' +
      "</g>";
  }

  function scene1() {
    return K.wrap(
      K.road(278) +
      K.carSide(24, 78, {}) +
      K.parkBrake(448, 176) +
      K.txt(320, 40, "PARK LEVEL  ·  PARKING BRAKE SET", K.MINT, 18) +
      K.txt(320, 336, "READ THE RESERVOIR WITH THE ENGINE OFF", K.WHITE, 15),
      "Car parked level with the engine off before a brake fluid check"
    );
  }

  function scene2() {
    return K.wrap(
      extraDefs() +
      K.hoodBay({ hideBattery: true, hideEngineLabel: true }) +
      '<rect x="78" y="86" width="18" height="180" rx="3" fill="#3D4A46"/>' +
      brakeTank(392, 48, 0.7) +
      K.txt(248, 168, "ENGINE", K.MINT, 12) +
      K.txt(320, 40, "FIND THE RESERVOIR ON THE FIREWALL", K.MINT, 17) +
      K.txt(320, 338, "DRIVER SIDE  ·  ABOVE THE MASTER CYLINDER", K.WHITE, 14),
      "Engine bay with the brake fluid reservoir and master cylinder on the firewall"
    );
  }

  function scene3() {
    return K.wrap(
      brakeTank(70, 28, 0.62) +
      shopRag(300, 118) +
      K.arrow(292, 150, 230, 70, K.MINT, 4) +
      K.txt(470, 140, "WIPE THE CAP", K.WHITE, 16) +
      K.txt(470, 166, "THEN READ", K.MINT, 16) +
      K.txt(470, 192, "MIN AND MAX", K.AMBER, 16) +
      K.txt(320, 40, "WIPE THE CAP  ·  READ THROUGH THE TANK", K.MINT, 17) +
      K.txt(320, 336, "LEAVE THE CAP SHUT IF THE MARKS ARE VISIBLE", K.WHITE, 14),
      "Brake reservoir with a folded shop rag wiping the cap"
    );
  }

  function scene4() {
    return K.wrap(
      brakeTank(28, 36, 0.7, "#F0E2A8", false) +
      brakeTank(178, 36, 0.7, "#C4A24A", false) +
      brakeTank(328, 36, 0.7, "#8A5A22", false) +
      brakeTank(478, 36, 0.7, "#3A2414", false) +
      K.txt(106, 300, "PALE", K.MINT, 14) +
      K.txt(256, 300, "AMBER", K.AMBER, 14) +
      K.txt(406, 300, "DARK", K.WHITE, 14) +
      K.txt(556, 300, "MUDDY", K.RED, 14) +
      K.txt(320, 40, "CHECK THE COLOR THROUGH THE PLASTIC", K.MINT, 17) +
      K.txt(320, 336, "DARK OR MUDDY FLUID NEEDS A SHOP LOOK", K.WHITE, 15),
      "Four brake reservoirs showing pale, amber, dark, and muddy fluid"
    );
  }

  function scene5() {
    return K.wrap(
      brakeTank(48, 28, 0.2, "#C4A24A") +
      rotorCaliper(430, 168) +
      K.txt(320, 40, "A LOW LEVEL MEANS HAVE THE BRAKES INSPECTED", K.MINT, 15) +
      K.txt(320, 336, "PADS WEAR DOWN  ·  A SUDDEN DROP IS A LEAK", K.WHITE, 14),
      "Low brake fluid reservoir beside a brake rotor and caliper"
    );
  }

  function scene6() {
    return K.wrap(
      pedal(120, 88, true) +
      K.txt(130, 230, "SOFT PEDAL", K.RED, 16) +
      rotorCaliper(340, 150) +
      '<rect x="470" y="108" width="120" height="88" rx="16" fill="#1A2420" stroke="' + K.MINT + '" stroke-width="3"/>' +
      '<path d="M500 140 h60 a10 10 0 0 1 10 10 v18 a10 10 0 0 1 -10 10 h-36 l-16 14 v-14 h-8 a10 10 0 0 1 -10 -10 v-18 a10 10 0 0 1 10 -10z" fill="#2B4D38" stroke="' + K.MINT + '" stroke-width="2"/>' +
      K.txt(530, 214, "CALL", K.WHITE, 14) +
      K.txt(320, 40, "A SOFT PEDAL OR BRAKE LIGHT MEANS DO NOT DRIVE", K.MINT, 15) +
      K.txt(320, 336, "DO NOT BLEED THE BRAKES YOURSELF", K.WHITE, 15),
      "Soft brake pedal, rotor, and a call icon, with no DIY bleeding"
    );
  }

  var SCENES = [scene1, scene2, scene3, scene4, scene5, scene6];
  window.TFAGuideScenes = {
    render: function (step) {
      return SCENES[Math.max(0, Math.min(5, step - 1))]();
    }
  };
})();
