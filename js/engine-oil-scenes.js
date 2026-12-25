(function () {
  var K = window.TFASceneKit;

  function scene1() {
    return K.wrap(
      K.road(268) +
      K.carSide(48, 86, {}) +
      '<circle cx="500" cy="150" r="62" fill="#0D140F" stroke="' + K.MINT + '" stroke-width="4"/>' +
      '<path d="M500 150 L500 108" stroke="' + K.AMBER + '" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M500 150 L528 150" stroke="' + K.WHITE + '" stroke-width="3" stroke-linecap="round"/>' +
      K.txt(500, 186, "WAIT", K.MINT, 16) +
      K.txt(500, 236, "ENGINE OFF", K.WHITE, 18) +
      K.txt(500, 260, "COOL A FEW MIN", K.AMBER, 14) +
      K.txt(320, 42, "LEVEL GROUND  ·  PARKING BRAKE SET", K.MINT, 18) +
      K.txt(320, 332, "LET THE OIL DRAIN BACK INTO THE PAN", K.WHITE, 16),
      "Car parked level with the engine off and a cool-down timer"
    );
  }

  function scene2() {
    return K.wrap(
      K.hoodBay() +
      K.dipstick(512, 128, true, 220) +
      '<circle cx="512" cy="128" r="26" fill="none" stroke="' + K.AMBER + '" stroke-width="4"/>' +
      K.txt(512, 78, "DIPSTICK LOOP", K.AMBER, 14) +
      K.txt(320, 42, "OPEN THE HOOD  ·  FIND THE DIPSTICK", K.MINT, 18) +
      K.txt(320, 332, "PULL THE YELLOW LOOP STRAIGHT OUT", K.WHITE, 16),
      "Open engine bay highlighting the yellow dipstick loop handle"
    );
  }

  function scene3() {
    return K.wrap(
      K.dipstick(250, 70, true, 0) +
      K.rag(348, 150) +
      K.txt(386, 214, "SHOP RAG", K.WHITE, 16) +
      K.arrow(336, 168, 272, 168, K.MINT, 4) +
      K.txt(320, 42, "WIPE THE METAL STICK CLEAN", K.MINT, 20) +
      K.txt(320, 332, "A CLEAN STICK GIVES A TRUE READING", K.WHITE, 16),
      "Metal dipstick pulled out and wiped clean with a shop rag"
    );
  }

  function scene4() {
    return K.wrap(
      K.hoodBay() +
      '<rect x="500" y="150" width="24" height="70" rx="6" fill="#6D7882"/>' +
      K.dipstick(512, 118, false) +
      K.arrow(512, 78, 512, 98, K.AMBER, 4) +
      K.txt(556, 168, "SEATED", K.MINT, 14) +
      K.txt(320, 42, "PUSH THE DIPSTICK FULLY IN", K.MINT, 20) +
      K.txt(320, 332, "THE HANDLE SHOULD SIT ON THE TUBE", K.WHITE, 16),
      "Dipstick re-inserted fully into the dipstick tube"
    );
  }

  function scene5() {
    return K.wrap(
      '<rect x="250" y="48" width="28" height="250" rx="8" fill="url(#tfaSteel)" stroke="#4A5560" stroke-width="2"/>' +
      '<rect x="254" y="168" width="20" height="118" rx="4" fill="url(#tfaOil)"/>' +
      '<path d="M246 150 H282 M246 210 H282" stroke="' + K.WHITE + '" stroke-width="3"/>' +
      '<path d="M254 156 H274 M254 168 H274 M254 180 H274 M254 192 H274 M254 204 H274" stroke="#8A6A12" stroke-width="1.4"/>' +
      K.txt(318, 156, "MAX", K.WHITE, 16, "start") +
      K.txt(318, 216, "MIN", K.WHITE, 16, "start") +
      K.txt(168, 156, "FULL", K.MINT, 16) +
      K.txt(168, 216, "ADD", K.AMBER, 16) +
      '<circle cx="264" cy="178" r="10" fill="none" stroke="' + K.MINT + '" stroke-width="3"/>' +
      K.txt(430, 170, "OIL FILM", K.AMBER, 18) +
      K.txt(430, 196, "BETWEEN MARKS", K.WHITE, 16) +
      K.txt(320, 42, "READ THE CROSSHATCHED TIP", K.MINT, 20) +
      K.txt(320, 338, "CLEAN AMBER LEVEL BETWEEN MIN AND MAX", K.WHITE, 15),
      "Dipstick tip close-up with crosshatched MIN and MAX marks and amber oil between them"
    );
  }

  function scene6() {
    return K.wrap(
      '<circle cx="200" cy="160" r="62" fill="url(#tfaOil)" stroke="#8A6A12" stroke-width="3"/>' +
      '<circle cx="440" cy="160" r="62" fill="#D8D3C4" stroke="#8A939C" stroke-width="3"/>' +
      '<circle cx="440" cy="160" r="28" fill="#C4B8A4"/>' +
      K.txt(200, 248, "CLEAN AMBER", K.AMBER, 16) +
      K.txt(440, 248, "DARK OR MILKY", K.RED, 16) +
      K.txt(320, 42, "CHECK OIL COLOR AND CONDITION", K.MINT, 20) +
      K.txt(320, 332, "MILKY, FOAMY, OR GLITTERY OIL IS A STOP-AND-CHECK", K.WHITE, 14),
      "Clean amber oil compared with dark or milky oil"
    );
  }

  function scene7() {
    return K.wrap(
      K.hoodBay({ hideEngineLabel: true }) +
      '<circle cx="248" cy="188" r="22" fill="#1A2228" stroke="' + K.AMBER + '" stroke-width="4"/>' +
      K.txt(248, 194, "OIL", K.AMBER, 13) +
      K.funnel(248, 114) +
      K.oilBottle(470, 128) +
      K.arrow(468, 214, 278, 196, K.MINT, 4) +
      K.txt(320, 42, "TOP OFF ONLY IF THE STICK IS LOW", K.MINT, 18) +
      K.txt(320, 332, "ADD THE GRADE ON THE FILL CAP  ·  A LITTLE AT A TIME", K.WHITE, 14),
      "Funnel pouring oil into the filler cap when the dipstick is low"
    );
  }

  var SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7];
  window.TFAGuideScenes = {
    render: function (step) {
      return SCENES[Math.max(0, Math.min(6, step - 1))]();
    }
  };
})();
