(function () {
  var K = window.TFASceneKit;

  function scene1() {
    return K.wrap(
      K.road(268) +
      K.carSide(36, 86, {}) +
      '<rect x="468" y="78" width="28" height="120" rx="14" fill="#D7E8F2"/>' +
      '<rect x="474" y="128" width="16" height="62" rx="8" fill="#6FB7D4"/>' +
      '<circle cx="482" cy="206" r="18" fill="#6FB7D4"/>' +
      K.txt(548, 120, "COLD", K.MINT, 22) +
      K.txt(548, 148, "TIRES", K.WHITE, 20) +
      K.txt(548, 180, "UNDER 1 MILE", K.AMBER, 14) +
      K.txt(320, 42, "CHECK PRESSURE BEFORE DRIVING FAR", K.MINT, 18) +
      K.txt(320, 332, "WARM TIRES READ HIGH", K.WHITE, 16),
      "Parked car with a cool thermometer for a cold-tire pressure check"
    );
  }

  function scene2() {
    return K.wrap(
      K.doorJamb() +
      K.txt(320, 42, "DRIVER DOOR-JAMB PSI PLACARD", K.MINT, 18) +
      K.txt(320, 332, "FRONT AND REAR COLD PSI  ·  NOT THE SIDEWALL MAX", K.WHITE, 14),
      "Driver-side door jamb placard showing recommended front and rear PSI"
    );
  }

  function scene3() {
    return K.wrap(
      K.wheel(210, 176, 100, { tread: true }) +
      K.valveStem(318, 156, true) +
      K.txt(448, 140, "VALVE STEM", K.WHITE, 18) +
      K.txt(448, 168, "CAP UNSCREWED", K.AMBER, 16) +
      K.txt(448, 196, "SET THE CAP ASIDE", K.MINT, 14) +
      K.txt(320, 42, "UNSCREW THE VALVE CAP", K.MINT, 20) +
      K.txt(320, 332, "KEEP THE CAP WHERE YOU CAN FIND IT", K.WHITE, 16),
      "Tire valve stem with the cap unscrewed"
    );
  }

  function scene4() {
    return K.wrap(
      K.wheel(150, 186, 92, { tread: true }) +
      K.valveStem(248, 164, true) +
      K.gauge(276, 94, 32, { side: true }) +
      K.arrow(292, 230, 262, 196, K.AMBER, 4) +
      K.txt(512, 150, "PRESS", K.MINT, 20) +
      K.txt(512, 178, "STRAIGHT ON", K.WHITE, 16) +
      K.txt(512, 206, "THE STEM", K.WHITE, 16) +
      K.txt(320, 42, "READ THE GAUGE", K.MINT, 20) +
      K.txt(320, 338, "A HISSING LEAK MEANS THE GAUGE IS COCKED", K.WHITE, 14),
      "Tire pressure gauge pressed squarely onto the valve stem with a PSI readout"
    );
  }

  function scene5() {
    return K.wrap(
      '<rect x="70" y="78" width="220" height="180" rx="14" fill="#F4F1EA"/>' +
      K.txt(180, 118, "DOOR JAMB", "#2B4D38", 18) +
      K.txt(180, 162, "32 PSI", "#141D18", 36) +
      K.txt(180, 206, "COLD TARGET", "#2B4D38", 16) +
      K.gauge(360, 88, 32) +
      K.txt(520, 250, "MATCH", K.MINT, 20) +
      K.txt(320, 42, "COMPARE THE READING WITH THE STICKER", K.MINT, 18) +
      K.txt(320, 332, "USE THE DOOR-JAMB NUMBER FOR THAT CAR", K.WHITE, 15),
      "Gauge reading compared with the door-jamb PSI sticker"
    );
  }

  function scene6() {
    return K.wrap(
      K.wheel(140, 196, 88, { tread: true }) +
      K.valveStem(232, 174, true) +
      K.compressor(330, 96) +
      '<path d="M330 162 C 300 176, 270 188, 254 196" fill="none" stroke="#3A444C" stroke-width="8" stroke-linecap="round"/>' +
      '<rect x="236" y="188" width="22" height="16" rx="4" fill="' + K.STEEL + '"/>' +
      K.txt(520, 250, "SHORT BURSTS", K.AMBER, 18) +
      K.txt(320, 42, "ADD AIR, THEN RECHECK", K.MINT, 20) +
      K.txt(320, 332, "STOP AT THE DOOR-JAMB PSI  ·  DO NOT OVERFILL", K.WHITE, 15),
      "Air compressor chuck inflating the tire toward the target PSI"
    );
  }

  function scene7() {
    return K.wrap(
      K.wheel(210, 176, 100, { tread: true }) +
      K.valveStem(318, 156, false) +
      K.txt(448, 150, "CAP ON", K.MINT, 22) +
      K.txt(448, 180, "THEN THE NEXT TIRE", K.WHITE, 16) +
      K.txt(320, 42, "SCREW THE VALVE CAP BACK ON", K.MINT, 20) +
      K.txt(320, 332, "REPEAT FOR ALL FOUR TIRES AND THE SPARE", K.WHITE, 15),
      "Valve cap screwed back onto the tire valve stem"
    );
  }

  var SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7];
  window.TFAGuideScenes = {
    render: function (step) {
      return SCENES[Math.max(0, Math.min(6, step - 1))]();
    }
  };
})();
