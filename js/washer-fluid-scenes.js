(function () {
  var K = window.TFASceneKit;

  function extraDefs() {
    return "<defs>" +
      '<linearGradient id="wfTank" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8F4FA" stop-opacity="0.55"/><stop offset="0.5" stop-color="#B7D4E2" stop-opacity="0.22"/><stop offset="1" stop-color="#7AA0B4" stop-opacity="0.4"/></linearGradient>' +
      '<linearGradient id="wfFluid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5AA0FF"/><stop offset="1" stop-color="#1E5FBF"/></linearGradient>' +
      '<linearGradient id="wfCap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4C8FE0"/><stop offset="1" stop-color="#1E4A86"/></linearGradient>' +
      '<linearGradient id="wfJug" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2A6FBF"/><stop offset="1" stop-color="#163E78"/></linearGradient>' +
      "</defs>";
  }

  function sprayIcon(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')">' +
      '<path d="M-16 8 C -14 -8, 14 -8, 16 8" fill="none" stroke="#E8F4FA" stroke-width="2.2"/>' +
      '<path d="M-16 8 H16" stroke="#E8F4FA" stroke-width="2.2"/>' +
      '<path d="M0 8 V-2" stroke="#E8F4FA" stroke-width="2"/>' +
      '<path d="M0 -2 C -8 -8, -12 -2, -14 -8" fill="none" stroke="#E8F4FA" stroke-width="1.8"/>' +
      '<path d="M0 -2 C 8 -8, 12 -2, 14 -8" fill="none" stroke="#E8F4FA" stroke-width="1.8"/>' +
      "</g>";
  }

  function washerTank(x, y, level) {
    var fluidTop = y + 78 + (1 - level) * 118;
    var out = extraDefs();
    out += '<ellipse cx="' + (x + 92) + '" cy="' + (y + 232) + '" rx="86" ry="10" fill="#0C1012" opacity="0.5"/>';
    out += '<path d="M' + (x + 58) + " " + (y + 36) + " H" + (x + 118) + " V" + (y + 58) + " H" + (x + 168) +
      " C" + (x + 196) + " " + (y + 58) + " " + (x + 204) + " " + (y + 86) + " " + (x + 198) + " " + (y + 118) +
      " L" + (x + 186) + " " + (y + 214) + " C" + (x + 182) + " " + (y + 236) + " " + (x + 150) + " " + (y + 244) + " " + (x + 118) + " " + (y + 244) +
      " H" + (x + 52) + " C" + (x + 18) + " " + (y + 244) + " " + (x + 8) + " " + (y + 214) + " " + (x + 14) + " " + (y + 176) +
      " L" + (x + 28) + " " + (y + 78) + " C" + (x + 32) + " " + (y + 52) + " " + (x + 42) + " " + (y + 36) + " " + (x + 58) + " " + (y + 36) + ' Z" fill="url(#wfTank)" stroke="#D7E8F2" stroke-width="3.5"/>';
    out += '<path d="M' + (x + 28) + " " + fluidTop + " H" + (x + 176) + " L" + (x + 170) + " " + (y + 214) +
      " C" + (x + 160) + " " + (y + 230) + " " + (x + 40) + " " + (y + 230) + " " + (x + 30) + " " + (y + 214) + ' Z" fill="url(#wfFluid)" opacity="0.88"/>';
    out += '<path d="M' + (x + 40) + " " + (y + 70) + " C" + (x + 48) + " " + (y + 120) + " " + (x + 44) + " " + (y + 170) + " " + (x + 38) + " " + (y + 210) + '" fill="none" stroke="#F4F7F2" stroke-width="3" opacity="0.35"/>';
    out += '<rect x="' + (x + 62) + '" y="' + y + '" width="52" height="40" rx="10" fill="url(#wfCap)" stroke="#163E78" stroke-width="2"/>';
    out += sprayIcon(x + 88, y + 20, 1);
    out += '<path d="M' + (x + 186) + " " + (y + 150) + " C" + (x + 220) + " " + (y + 150) + " " + (x + 228) + " " + (y + 188) + " " + (x + 214) + " " + (y + 214) + '" fill="none" stroke="#6A7580" stroke-width="8" stroke-linecap="round"/>' ;
    return out;
  }

  function jug(x, y) {
    return extraDefs() + '<g>' +
      '<path d="M' + (x + 18) + " " + (y + 36) + " H" + (x + 86) + " L" + (x + 96) + " " + (y + 58) + " V" + (y + 168) +
      " C" + (x + 96) + " " + (y + 184) + " " + (x + 8) + " " + (y + 184) + " " + (x + 8) + " " + (y + 168) +
      " V" + (y + 58) + ' Z" fill="url(#wfJug)" stroke="#7EC8E3" stroke-width="3"/>' +
      '<rect x="' + (x + 34) + '" y="' + y + '" width="36" height="28" rx="6" fill="#1E4A86"/>' +
      '<path d="M' + (x + 96) + " " + (y + 78) + " C" + (x + 128) + " " + (y + 78) + " " + (x + 128) + " " + (y + 140) + " " + (x + 96) + " " + (y + 140) + '" fill="none" stroke="#7EC8E3" stroke-width="8"/>' +
      K.txt(x + 52, y + 108, "WINTER", K.WHITE, 13) +
      K.txt(x + 52, y + 128, "MIX", K.MINT, 13) +
      "</g>";
  }

  function waterBottle(x, y) {
    return '<g>' +
      '<rect x="' + (x + 22) + '" y="' + y + '" width="22" height="18" rx="4" fill="#D7E8F2"/>' +
      '<path d="M' + (x + 10) + " " + (y + 28) + " H" + (x + 56) + " L" + (x + 62) + " " + (y + 48) + " V" + (y + 128) +
      " C" + (x + 62) + " " + (y + 142) + " " + (x + 4) + " " + (y + 142) + " " + (x + 4) + " " + (y + 128) +
      " V" + (y + 48) + ' Z" fill="#D7EAF4" stroke="#8FB7C9" stroke-width="2.5"/>' +
      '<path d="M' + (x + 12) + " " + (y + 78) + " H" + (x + 54) + " V" + (y + 128) + " H" + (x + 12) + ' Z" fill="#9FCBE0" opacity="0.7"/>' +
      '<path d="M' + (x + 8) + " " + (y + 40) + " L" + (x + 60) + " " + (y + 136) + '" stroke="' + K.RED + '" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M' + (x + 60) + " " + (y + 40) + " L" + (x + 8) + " " + (y + 136) + '" stroke="' + K.RED + '" stroke-width="5" stroke-linecap="round"/>' +
      "</g>";
  }

  function scene1() {
    return K.wrap(
      K.road(278) +
      K.carSide(24, 78, { hoodOpen: true }) +
      K.txt(320, 40, "PARK AND OPEN THE HOOD", K.MINT, 20) +
      K.txt(320, 336, "FIND THE WASHER TANK BEFORE YOU POUR", K.WHITE, 15),
      "Car parked with the hood open, ready to fill washer fluid"
    );
  }

  function scene2() {
    return K.wrap(
      extraDefs() +
      K.hoodBay({ hideBattery: true }) +
      washerTank(368, 52, 0.42) +
      K.txt(320, 40, "FIND THE MOLDED TANK WITH THE SPRAY CAP", K.MINT, 17) +
      K.txt(320, 338, "FRONT CORNER  ·  NOT THE COOLANT CAP", K.WHITE, 14),
      "Engine bay with a molded washer reservoir and a windshield-spray cap"
    );
  }

  function scene3() {
    return K.wrap(
      washerTank(86, 36, 0.28) +
      washerTank(330, 36, 0.82) +
      K.txt(178, 300, "LOW", K.AMBER, 16) +
      K.txt(422, 300, "FULL", K.MINT, 16) +
      K.txt(320, 40, "READ THE LEVEL THROUGH THE PLASTIC", K.MINT, 18) +
      K.txt(320, 336, "A DRY TANK LEAVES THE GLASS UNWASHED", K.WHITE, 15),
      "Low and full molded washer reservoirs with fluid visible through the plastic"
    );
  }

  function scene4() {
    return K.wrap(
      jug(48, 70) +
      washerTank(230, 40, 0.36) +
      K.arrow(176, 160, 228, 150, K.AMBER, 4) +
      waterBottle(500, 88) +
      K.txt(320, 40, "POUR WASHER FLUID, FREEZE-RATED IN WINTER", K.MINT, 16) +
      K.txt(320, 336, "PLAIN WATER CAN FREEZE IN THE LINES", K.WHITE, 15),
      "Winter washer jug pouring toward the reservoir, with a crossed-out water bottle"
    );
  }

  function scene5() {
    return K.wrap(
      washerTank(70, 28, 0.88) +
      K.funnel(340, 78) +
      jug(400, 70) +
      K.txt(320, 40, "FILL CLOSE TO THE NECK", K.MINT, 20) +
      K.txt(320, 336, "LEAVE A LITTLE ROOM IN A FREEZE", K.WHITE, 15),
      "Washer reservoir filled near the neck, with a funnel and winter jug"
    );
  }

  function scene6() {
    return K.wrap(
      K.wiperGlass() +
      K.wiperBlade(150, 196, 250, -12, false) +
      '<path d="M168 118 C 230 78, 310 148, 390 96 C 450 64, 510 124, 548 92" fill="none" stroke="#7EC8E3" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M176 156 C 250 124, 330 184, 410 140" fill="none" stroke="#7EC8E3" stroke-width="5" stroke-linecap="round" opacity="0.75"/>' +
      sprayIcon(118, 86, 1.3) +
      K.txt(320, 26, "CLOSE THE CAP AND SPRAY THE GLASS", K.MINT, 18) +
      K.txt(320, 332, "BOTH NOZZLES SHOULD HIT THE WINDSHIELD", K.WHITE, 15),
      "Washer spray hitting the windshield after the tank is filled"
    );
  }

  var SCENES = [scene1, scene2, scene3, scene4, scene5, scene6];
  window.TFAGuideScenes = {
    render: function (step) {
      return SCENES[Math.max(0, Math.min(5, step - 1))]();
    }
  };
})();
