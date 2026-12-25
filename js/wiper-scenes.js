(function () {
  var K = window.TFASceneKit;

  function arm(lifted) {
    if (lifted) {
      return '<path d="M150 248 L400 108" stroke="#C5CED6" stroke-width="10" stroke-linecap="round"/>' +
        K.wiperBlade(168, 214, 210, -28, false) +
        K.jHook(392, 86);
    }
    return '<path d="M150 248 L470 176" stroke="#C5CED6" stroke-width="10" stroke-linecap="round"/>' +
      K.wiperBlade(168, 214, 250, -12, false);
  }

  function scene1() {
    return K.wrap(
      K.wiperGlass() +
      K.towel(168, 196) +
      arm(true) +
      K.txt(320, 26, "LIFT THE ARM  ·  TOWEL ON THE GLASS", K.MINT, 18) +
      K.txt(320, 332, "A BARE ARM CAN CRACK THE WINDSHIELD", K.RED, 15),
      "Wiper arm lifted off the windshield with a folded towel protecting the glass"
    );
  }

  function scene2() {
    return K.wrap(
      '<rect x="70" y="70" width="500" height="210" rx="18" fill="#1B2A32" stroke="#3D6E4F" stroke-width="4"/>' +
      '<path d="M120 220 L340 118" stroke="#C5CED6" stroke-width="14" stroke-linecap="round"/>' +
      K.wiperBlade(150, 188, 200, -24, true) +
      K.jHook(328, 96) +
      '<rect x="400" y="128" width="70" height="28" rx="8" fill="' + K.AMBER + '"/>' +
      K.txt(435, 148, "TAB", "#141D18", 14) +
      K.arrow(536, 142, 482, 142, K.WHITE, 4) +
      K.txt(508, 188, "PRESS TAB", K.WHITE, 16) +
      K.txt(320, 42, "J-HOOK AND RELEASE TAB", K.MINT, 20) +
      K.txt(320, 332, "TILT THE BLADE, THEN PRESS THE TAB", K.WHITE, 16),
      "Close-up of the J-hook wiper arm and release tab"
    );
  }

  function scene3() {
    return K.wrap(
      '<path d="M90 230 L340 100" stroke="#C5CED6" stroke-width="14" stroke-linecap="round"/>' +
      K.jHook(328, 82) +
      K.wiperBlade(250, 168, 210, -24, true) +
      K.arrow(400, 168, 500, 128, K.AMBER, 5) +
      K.txt(500, 188, "SLIDE OFF", K.AMBER, 16) +
      K.txt(320, 42, "UNHOOK THE OLD BLADE", K.MINT, 20) +
      K.txt(320, 332, "SLIDE THE CONNECTOR DOWN AND OFF THE HOOK", K.WHITE, 15),
      "Old wiper blade sliding down and unhooking from the J-hook"
    );
  }

  function scene4() {
    return K.wrap(
      K.wiperBlade(70, 96, 230, 0, true) +
      K.txt(185, 156, "OLD  ·  CRACKED", K.RED, 16) +
      K.wiperBlade(340, 96, 230, 0, false) +
      K.txt(455, 156, "NEW  ·  SAME LENGTH", K.MINT, 16) +
      '<rect x="90" y="196" width="200" height="28" rx="8" fill="#2B4D38"/>' +
      '<rect x="360" y="206" width="160" height="28" rx="8" fill="#3D6E4F"/>' +
      K.txt(190, 216, "DRIVER", K.WHITE, 14) +
      K.txt(440, 226, "PASSENGER", K.WHITE, 14) +
      K.txt(320, 42, "MATCH EACH BLADE LENGTH", K.MINT, 20) +
      K.txt(320, 332, "DRIVER AND PASSENGER SIZES OFTEN DIFFER", K.AMBER, 15),
      "Old cracked wiper blade compared with a new blade of matching length"
    );
  }

  function scene5() {
    return K.wrap(
      '<path d="M100 230 L350 100" stroke="#C5CED6" stroke-width="14" stroke-linecap="round"/>' +
      K.wiperBlade(168, 188, 200, -24, false) +
      K.jHook(338, 82) +
      '<rect x="430" y="70" width="92" height="40" rx="12" fill="' + K.GREEN + '" stroke="' + K.MINT + '" stroke-width="3"/>' +
      K.txt(476, 96, "CLICK", K.WHITE, 18) +
      K.txt(320, 42, "SNAP THE NEW BLADE ON", K.MINT, 20) +
      K.txt(320, 332, "SLIDE IT ONTO THE HOOK UNTIL IT CLICKS", K.WHITE, 16),
      "New wiper blade clicking onto the J-hook with a CLICK badge"
    );
  }

  function scene6() {
    return K.wrap(
      K.wiperGlass() +
      arm(false) +
      K.arrow(360, 92, 360, 150, K.MINT, 4) +
      K.txt(320, 26, "LOWER THE ARM GENTLY", K.MINT, 20) +
      K.txt(320, 332, "DO NOT LET IT SLAP THE GLASS", K.WHITE, 16),
      "Wiper arm gently lowered back onto the windshield"
    );
  }

  function scene7() {
    return K.wrap(
      K.wiperGlass() +
      arm(false) +
      '<path d="M180 120 C 240 88, 310 150, 380 108 C 430 82, 480 130, 530 100" fill="none" stroke="#7EC8E3" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M170 168 C 240 140, 310 196, 390 154" fill="none" stroke="#7EC8E3" stroke-width="6" stroke-linecap="round" opacity="0.7"/>' +
      K.txt(320, 26, "TEST WITH WASHER FLUID", K.MINT, 20) +
      K.txt(320, 332, "THE NEW BLADES SHOULD SWEEP CLEAN ARCS", K.WHITE, 16),
      "Washer spray test sweeping clean arcs across the windshield"
    );
  }

  var SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7];
  window.TFAGuideScenes = {
    render: function (step) {
      return SCENES[Math.max(0, Math.min(6, step - 1))]();
    }
  };
})();
