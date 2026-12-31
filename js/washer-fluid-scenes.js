(function () {
  var K = window.TFASceneKit;

  function washerTank(x, y, level) {
    var top = y + 36 + (1 - level) * 110;
    var out = "";
    out += '<rect x="' + (x + 52) + '" y="' + y + '" width="48" height="28" rx="8" fill="#2F6FBF" stroke="#1E4A86" stroke-width="2"/>';
    out += '<path d="M' + (x + 60) + " " + (y + 20) + " Q" + (x + 76) + " " + (y + 8) + " " + (x + 92) + " " + (y + 20) + '" fill="none" stroke="#D7E8F2" stroke-width="2"/>';
    out += '<path d="M' + (x + 60) + " " + (y + 20) + " H" + (x + 92) + '" stroke="#D7E8F2" stroke-width="2"/>';
    out += '<path d="M' + (x + 76) + " " + (y + 20) + " v-6" + '" stroke="#D7E8F2" stroke-width="2"/>';
    out += '<path d="M' + (x + 70) + " " + (y + 12) + " q6 -6 12 0" + '" fill="none" stroke="#D7E8F2" stroke-width="1.6"/>';
    out += '<rect x="' + x + '" y="' + (y + 26) + '" width="152" height="168" rx="16" fill="url(#tfaTank)" stroke="#D7E8F2" stroke-width="4"/>';
    out += '<rect x="' + (x + 12) + '" y="' + top + '" width="128" height="' + (y + 182 - top) + '" rx="8" fill="#2F7DFF" opacity="0.78"/>';
    out += K.txt(x + 76, y + 214, "WASHER", K.WHITE, 13);
    return out;
  }

  function jug(x, y) {
    return '<g>' +
      '<rect x="' + x + '" y="' + (y + 22) + '" width="78" height="118" rx="12" fill="#1E4A86" stroke="#7EC8E3" stroke-width="3"/>' +
      '<rect x="' + (x + 24) + '" y="' + y + '" width="30" height="26" rx="6" fill="#2F6FBF"/>' +
      K.txt(x + 39, y + 78, "WINTER", K.WHITE, 12) +
      K.txt(x + 39, y + 98, "MIX", "#D7F5C8", 12) +
      "</g>";
  }

  function scene1() {
    return K.wrap(
      K.road(268) +
      K.carSide(40, 86, { hoodOpen: true }) +
      K.txt(470, 150, "HOOD OPEN", K.MINT, 18) +
      K.txt(470, 178, "ENGINE OFF", K.WHITE, 16) +
      K.txt(320, 42, "PARK AND OPEN THE HOOD", K.MINT, 20) +
      K.txt(320, 332, "FIND THE WASHER TANK BEFORE YOU POUR", K.WHITE, 15),
      "Car parked with the hood open, ready to fill washer fluid"
    );
  }

  function scene2() {
    return K.wrap(
      K.hoodBay({ hideBattery: true }) +
      washerTank(392, 78, 0.42) +
      K.arrow(388, 150, 412, 140, K.AMBER, 4) +
      K.txt(320, 42, "FIND THE WINDSHIELD-SPRAY CAP", K.MINT, 18) +
      K.txt(320, 338, "USUALLY A FRONT-CORNER TANK  ·  NOT THE COOLANT CAP", K.WHITE, 13),
      "Engine bay highlighting the washer tank with a blue windshield-spray cap"
    );
  }

  function scene3() {
    return K.wrap(
      washerTank(230, 58, 0.28) +
      K.txt(470, 130, "READ THE", K.WHITE, 18) +
      K.txt(470, 156, "LEVEL", K.MINT, 18) +
      K.txt(470, 196, "THROUGH", K.WHITE, 16) +
      K.txt(470, 220, "THE PLASTIC", K.AMBER, 16) +
      K.txt(320, 42, "CHECK HOW LOW THE TANK IS", K.MINT, 20) +
      K.txt(320, 332, "A DRY TANK LEAVES THE GLASS UNWASHED", K.WHITE, 15),
      "Translucent washer tank showing a low fluid level"
    );
  }

  function scene4() {
    return K.wrap(
      jug(78, 88) +
      washerTank(250, 70, 0.34) +
      K.arrow(168, 160, 240, 150, K.AMBER, 4) +
      '<rect x="470" y="108" width="120" height="88" rx="12" fill="#3A1515" stroke="' + K.RED + '" stroke-width="3"/>' +
      K.txt(530, 146, "NOT PLAIN", K.WHITE, 14) +
      K.txt(530, 170, "WATER", K.RED, 16) +
      K.txt(320, 42, "USE WASHER FLUID, FREEZE-RATED IN WINTER", K.MINT, 16) +
      K.txt(320, 332, "WATER CAN FREEZE IN THE LINES OVERNIGHT", K.WHITE, 15),
      "Winter washer fluid jug beside the tank, with a not-plain-water warning"
    );
  }

  function scene5() {
    return K.wrap(
      washerTank(150, 62, 0.86) +
      K.funnel(360, 88) +
      K.txt(470, 150, "NEAR THE", K.WHITE, 18) +
      K.txt(470, 176, "NECK", K.MINT, 18) +
      K.txt(470, 214, "LEAVE ROOM", K.AMBER, 14) +
      K.txt(320, 42, "FILL CLOSE TO THE NECK", K.MINT, 20) +
      K.txt(320, 332, "DO NOT PACK THE TANK TO THE BRIM IN A FREEZE", K.WHITE, 14),
      "Washer tank filled near the neck with a funnel in place"
    );
  }

  function scene6() {
    return K.wrap(
      K.wiperGlass() +
      '<path d="M180 120 C 240 88, 310 150, 380 108 C 430 82, 480 130, 530 100" fill="none" stroke="#7EC8E3" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M170 168 C 240 140, 310 196, 390 154" fill="none" stroke="#7EC8E3" stroke-width="6" stroke-linecap="round" opacity="0.7"/>' +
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
