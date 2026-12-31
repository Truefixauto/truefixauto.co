(function () {
  var K = window.TFASceneKit;

  function extraDefs() {
    return "<defs>" +
      '<linearGradient id="btCase" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A5854"/><stop offset="0.4" stop-color="#2E3A36"/><stop offset="1" stop-color="#1C2422"/></linearGradient>' +
      '<linearGradient id="btTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5A6864"/><stop offset="1" stop-color="#343E3A"/></linearGradient>' +
      '<linearGradient id="btPost" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8EEF2"/><stop offset="1" stop-color="#8A939C"/></linearGradient>' +
      '<linearGradient id="btRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F06060"/><stop offset="1" stop-color="#A02424"/></linearGradient>' +
      '<linearGradient id="btBlk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A545C"/><stop offset="1" stop-color="#1A2024"/></linearGradient>' +
      "</defs>";
  }

  function crust(x, y, blue) {
    var c1 = blue ? "#8FCBD4" : "#E4EED4";
    var c2 = blue ? "#5A9AA4" : "#C5D4B0";
    return '<g>' +
      '<ellipse cx="' + x + '" cy="' + y + '" rx="22" ry="14" fill="' + c1 + '" opacity="0.92"/>' +
      '<ellipse cx="' + (x + 10) + '" cy="' + (y + 6) + '" rx="12" ry="8" fill="' + c2 + '"/>' +
      '<circle cx="' + (x - 12) + '" cy="' + (y + 4) + '" r="6" fill="' + c1 + '"/>' +
      '<circle cx="' + (x + 16) + '" cy="' + (y - 6) + '" r="5" fill="#F4F7F2"/>' +
      '<path d="M' + (x - 8) + " " + (y + 10) + " q8 10 4 18" + '" fill="none" stroke="' + c2 + '" stroke-width="4" stroke-linecap="round"/>' +
      "</g>";
  }

  function clamp(x, y, positive) {
    var fill = positive ? "url(#btRed)" : "url(#btBlk)";
    return '<g>' +
      '<path d="M' + (x - 22) + " " + (y - 8) + " H" + (x + 22) + " V" + (y + 16) + " H" + (x - 22) + ' Z" fill="' + fill + '" stroke="#1A1010" stroke-width="1.5"/>' +
      '<rect x="' + (x - 8) + '" y="' + (y + 14) + '" width="16" height="18" rx="3" fill="' + fill + '"/>' +
      '<circle cx="' + (x + 18) + '" cy="' + (y + 4) + '" r="5" fill="#C5CED6" stroke="#3A444C" stroke-width="1"/>' +
      "</g>";
  }

  function cable(d, color) {
    return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="14" stroke-linecap="round"/>' +
      '<path d="' + d + '" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.18" stroke-linecap="round"/>';
  }

  function battery(x, y, opts) {
    opts = opts || {};
    var out = extraDefs();
    out += '<ellipse cx="' + (x + 130) + '" cy="' + (y + 214) + '" rx="120" ry="12" fill="#0C1012" opacity="0.5"/>';
    out += '<rect x="' + x + '" y="' + (y + 36) + '" width="260" height="168" rx="12" fill="url(#btCase)" stroke="#6A7580" stroke-width="3"/>';
    out += '<rect x="' + (x + 12) + '" y="' + (y + 48) + '" width="236" height="28" rx="6" fill="url(#btTop)"/>';
    for (var i = 0; i < 6; i++) {
      out += '<rect x="' + (x + 28 + i * 36) + '" y="' + (y + 54) + '" width="22" height="16" rx="3" fill="#1A2220" stroke="#6A7580" stroke-width="1"/>';
    }
    out += '<rect x="' + (x + 18) + '" y="' + (y + 96) + '" width="224" height="8" rx="2" fill="#24302C"/>';
    out += '<rect x="' + (x + 86) + '" y="' + (y + 128) + '" width="88" height="36" rx="4" fill="#1A2420"/>';
    out += K.txt(x + 130, y + 152, "12V", K.WHITE, 16);
    out += '<rect x="' + (x + 48) + '" y="' + (y + 8) + '" width="36" height="34" rx="6" fill="url(#btPost)" stroke="#4A5560" stroke-width="1.5"/>';
    out += '<rect x="' + (x + 176) + '" y="' + (y + 8) + '" width="36" height="34" rx="6" fill="url(#btPost)" stroke="#4A5560" stroke-width="1.5"/>';
    out += '<rect x="' + (x + 40) + '" y="' + y + '" width="52" height="16" rx="4" fill="#C43A3A"/>';
    out += '<rect x="' + (x + 168) + '" y="' + y + '" width="52" height="16" rx="4" fill="#5A656E"/>';
    out += K.txt(x + 66, y + 13, "+", K.WHITE, 14);
    out += K.txt(x + 194, y + 13, "−", K.WHITE, 14);
    if (opts.clamps !== false) {
      out += clamp(x + 66, y + 18, true);
      out += clamp(x + 194, y + 18, false);
      out += cable("M" + (x + 66) + " " + (y + 48) + " C " + (x + 40) + " " + (y + 90) + ", " + (x + 20) + " " + (y + 140) + ", " + (x + 8) + " " + (y + 200), "#C43A3A");
      out += cable("M" + (x + 194) + " " + (y + 48) + " C " + (x + 230) + " " + (y + 96) + ", " + (x + 250) + " " + (y + 150) + ", " + (x + 262) + " " + (y + 206), "#1A2024");
    }
    if (opts.crust) {
      out += crust(x + 66, y + 16, false);
      out += crust(x + 194, y + 18, true);
    }
    if (opts.swollen) {
      out += '<path d="M' + (x + 250) + " " + (y + 70) + " Q" + (x + 286) + " " + (y + 120) + " " + (x + 250) + " " + (y + 176) + '" fill="#3E4C48" stroke="#E03E3E" stroke-width="3"/>';
      out += '<path d="M' + (x + 40) + " " + (y + 170) + " L" + (x + 70) + " " + (y + 150) + '" stroke="#E03E3E" stroke-width="3"/>';
    }
    return out;
  }

  function brush(x, y) {
    var out = '<g transform="translate(' + x + " " + y + ') rotate(-28)">' +
      '<rect x="-10" y="0" width="20" height="78" rx="6" fill="#C4A46A" stroke="#8A6A32" stroke-width="2"/>' +
      '<rect x="-16" y="72" width="32" height="18" rx="4" fill="#8A939C"/>';
    for (var i = 0; i < 7; i++) {
      out += '<path d="M' + (-12 + i * 4) + ' 90 V118" stroke="#D5DDE3" stroke-width="2"/>';
    }
    out += '<circle cx="0" cy="128" r="16" fill="none" stroke="#C5CED6" stroke-width="4"/>';
    for (var j = 0; j < 10; j++) {
      var a = (j * 36) * Math.PI / 180;
      out += '<path d="M' + Math.cos(a) * 10 + " " + (128 + Math.sin(a) * 10) + " L" + Math.cos(a) * 18 + " " + (128 + Math.sin(a) * 18) + '" stroke="#E8EEF2" stroke-width="1.6"/>';
    }
    out += "</g>";
    return out;
  }

  function sodaBox(x, y) {
    return '<g>' +
      '<rect x="' + x + '" y="' + (y + 18) + '" width="86" height="110" rx="6" fill="#F4F1EA" stroke="#C8C0B0" stroke-width="2.5"/>' +
      '<path d="M' + x + " " + (y + 18) + " L" + (x + 16) + " " + y + " H" + (x + 86) + " L" + (x + 70) + " " + (y + 18) + '" fill="#E7DCC4" stroke="#C8C0B0" stroke-width="2"/>' +
      K.txt(x + 43, y + 70, "BAKING", "#2B4D38", 13) +
      K.txt(x + 43, y + 90, "SODA", "#2B4D38", 13) +
      "</g>";
  }

  function glove(x, y) {
    return '<path d="M' + x + " " + (y + 52) + " q2 -34 22 -40 q12 -4 16 10 v-22 q0 -12 12 -12 q12 0 12 12 v20 q4 -14 16 -12 q12 2 10 16 v12 q8 -10 16 -4 q10 8 2 20 l-10 34 h-84 z" +
      '" fill="#D7F5C8" stroke="#2B4D38" stroke-width="2.2"/>';
  }

  function goggles(x, y) {
    return '<g>' +
      '<rect x="' + x + '" y="' + y + '" width="62" height="32" rx="12" fill="#8FB7C9" stroke="#E8F4FA" stroke-width="3"/>' +
      '<rect x="' + (x + 72) + '" y="' + y + '" width="62" height="32" rx="12" fill="#8FB7C9" stroke="#E8F4FA" stroke-width="3"/>' +
      '<path d="M' + (x + 62) + " " + (y + 16) + " H" + (x + 72) + '" stroke="#E8F4FA" stroke-width="5"/>' +
      '<path d="M' + x + " " + (y + 16) + " H" + (x - 16) + '" stroke="#E8F4FA" stroke-width="4"/>' +
      '<path d="M' + (x + 134) + " " + (y + 16) + " H" + (x + 150) + '" stroke="#E8F4FA" stroke-width="4"/>' +
      "</g>";
  }

  function shopRag(x, y) {
    return '<g transform="translate(' + x + " " + y + ') rotate(-10)">' +
      '<rect x="0" y="8" width="96" height="60" rx="4" fill="#E7DCC4" stroke="#B7A88C" stroke-width="2"/>' +
      '<path d="M8 22 H88 M8 36 H88 M8 50 H88" stroke="#CDBFA6" stroke-width="2"/>' +
      '<path d="M0 8 H96 V22 H60 L48 8" fill="#D9CCB2" stroke="#B7A88C" stroke-width="1.5"/>' +
      "</g>";
  }

  function scene1() {
    return K.wrap(
      K.carSide(8, 78, { hoodOpen: true }) +
      glove(400, 78) +
      goggles(418, 196) +
      K.txt(320, 40, "ENGINE OFF  ·  KEYS OUT  ·  GEAR ON", K.MINT, 18) +
      K.txt(320, 336, "NO SPARKS, FLAMES, OR SMOKING NEAR THE BATTERY", K.RED, 14),
      "Open hood with gloves and eye protection before cleaning battery corrosion"
    );
  }

  function scene2() {
    return K.wrap(
      battery(28, 58, { crust: true }) +
      battery(360, 70, { swollen: true, clamps: false }) +
      K.txt(158, 300, "CRUST ON THE POSTS", K.AMBER, 14) +
      K.txt(490, 300, "SWOLLEN CASE", K.RED, 14) +
      K.txt(320, 40, "LOOK AT THE POSTS AND THE CASE", K.MINT, 18) +
      K.txt(320, 336, "A DAMAGED BATTERY IS NOT A CLEANING JOB", K.WHITE, 14),
      "Battery with crusty posts beside a swollen battery case"
    );
  }

  function scene3() {
    return K.wrap(
      battery(170, 52, { crust: true }) +
      K.badge(236, 78, 1, 16) +
      K.badge(364, 78, 2, 16) +
      K.txt(236, 300, "NEGATIVE FIRST", K.MINT, 14) +
      K.txt(364, 300, "THEN POSITIVE", K.AMBER, 14) +
      K.txt(320, 40, "LOOSEN THE CLAMPS IN THIS ORDER", K.MINT, 18) +
      K.txt(320, 336, "NEGATIVE OFF FIRST  ·  KEEP THE WRENCH OFF BODY METAL", K.WHITE, 13),
      "Battery with clamps and cables, numbered negative first then positive"
    );
  }

  function scene4() {
    return K.wrap(
      battery(24, 58, { crust: true, clamps: false }) +
      sodaBox(360, 78) +
      brush(500, 70) +
      K.arrow(350, 150, 300, 120, K.AMBER, 4) +
      K.txt(320, 40, "BRUSH BAKING-SODA PASTE ON THE POSTS", K.MINT, 16) +
      K.txt(320, 336, "KEEP THE PASTE OUT OF OPEN VENT CAPS", K.WHITE, 15),
      "Corroded battery posts with a baking soda box and a terminal brush"
    );
  }

  function scene5() {
    return K.wrap(
      battery(24, 58, { clamps: false }) +
      brush(360, 64) +
      shopRag(470, 150) +
      K.txt(320, 40, "SCRUB TO DULL METAL, THEN DRY", K.MINT, 18) +
      K.txt(320, 336, "MOISTURE LEFT ON THE POSTS BRINGS THE CRUST BACK", K.WHITE, 13),
      "Clean battery posts with a terminal brush and a drying rag"
    );
  }

  function scene6() {
    return K.wrap(
      battery(170, 52, {}) +
      K.badge(364, 78, 1, 16) +
      K.badge(236, 78, 2, 16) +
      K.txt(364, 300, "POSITIVE FIRST", K.AMBER, 14) +
      K.txt(236, 300, "THEN NEGATIVE", K.MINT, 14) +
      K.txt(320, 40, "RECONNECT IN THE REVERSE ORDER", K.MINT, 18) +
      K.txt(320, 336, "TIGHTEN UNTIL THE CLAMPS CANNOT TWIST BY HAND", K.WHITE, 14),
      "Battery with clamps and cables reconnected positive first"
    );
  }

  function scene7() {
    return K.wrap(
      K.carSide(8, 86, {}) +
      battery(330, 58, {}) +
      K.txt(320, 40, "START THE CAR AND LISTEN TO THE CRANK", K.MINT, 16) +
      K.txt(320, 336, "IF IT STILL CRANKS SLOWLY, BOOK BATTERY REPLACEMENT", K.WHITE, 13),
      "Car and battery after cleaning, with Battery Replacement if cranking stays slow"
    );
  }

  var SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7];
  window.TFAGuideScenes = {
    render: function (step) {
      return SCENES[Math.max(0, Math.min(6, step - 1))]();
    }
  };
})();
