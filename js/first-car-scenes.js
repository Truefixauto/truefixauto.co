(function () {
  var K = window.TFASceneKit;

  function scene1() {
    return K.wrap(
      '<rect x="70" y="78" width="500" height="196" rx="18" fill="#1A2420" stroke="#4A5852" stroke-width="3"/>' +
      K.txt(320, 118, "VIN PLATE", K.MINT, 18) +
      '<rect x="118" y="142" width="404" height="54" rx="8" fill="#0D140F" stroke="#D7F5C8" stroke-width="2"/>' +
      K.txt(320, 176, "1HGCM82633A123456", K.WHITE, 22) +
      K.txt(320, 230, "YEAR  ·  MAKE  ·  MODEL", K.AMBER, 16) +
      K.txt(320, 42, "DECODE THE VIN FIRST", K.MINT, 20) +
      K.txt(320, 332, "KNOW THE YEAR, MAKE, AND MODEL", K.WHITE, 15),
      "VIN plate showing a sample 17-character VIN"
    );
  }

  function scene2() {
    return K.wrap(
      '<rect x="86" y="78" width="468" height="196" rx="18" fill="#1A2420" stroke="#4A5852" stroke-width="3"/>' +
      K.txt(320, 124, "RECALL CAMPAIGNS", K.MINT, 18) +
      K.txt(320, 164, "YEAR / MAKE / MODEL", K.WHITE, 20) +
      K.txt(320, 204, "THEN CONFIRM THE VIN ON NHTSA", K.AMBER, 15) +
      K.txt(320, 42, "LOOK UP RECALLS", K.MINT, 20) +
      K.txt(320, 332, "CAMPAIGNS ARE NOT A VIN-SPECIFIC CHECK", K.WHITE, 14),
      "Recall lookup card for year, make, and model with NHTSA VIN confirmation"
    );
  }

  function scene3() {
    return K.wrap(
      K.wheel(130, 168, 70, { tread: true }) +
      '<rect x="118" y="150" width="24" height="36" rx="3" fill="#C5CED6"/>' +
      K.txt(130, 258, "TREAD / PSI", K.WHITE, 14) +
      '<rect x="230" y="70" width="170" height="210" rx="10" fill="#F4F1EA"/>' +
      K.txt(315, 100, "MAINT. LOG", "#2B4D38", 16) +
      '<path d="M250 120 H380 M250 148 H380 M250 176 H380 M250 204 H380 M250 232 H380" stroke="#C8C0B0" stroke-width="2"/>' +
      '<rect x="424" y="86" width="168" height="188" rx="10" fill="#F4F1EA" stroke="#2B4D38" stroke-width="3"/>' +
      K.txt(508, 118, "TRUEFIX", "#2B4D38", 16) +
      K.txt(508, 142, "INSPECTION", "#2B4D38", 16) +
      '<rect x="444" y="160" width="18" height="18" rx="3" fill="#2B4D38"/>' +
      '<rect x="444" y="190" width="18" height="18" rx="3" fill="#2B4D38"/>' +
      '<rect x="444" y="220" width="18" height="18" rx="3" fill="none" stroke="#2B4D38" stroke-width="2"/>' +
      K.txt(530, 174, "OIL", "#141D18", 13) +
      K.txt(536, 204, "TIRES", "#141D18", 13) +
      K.txt(540, 234, "BRAKES", "#141D18", 13) +
      K.txt(320, 42, "KNOW WHAT SERVICE IS DUE", K.MINT, 20) +
      K.txt(320, 332, "CHECK TREAD, PRESSURE, AND THE DUE LIST", K.WHITE, 15),
      "Tire tread and pressure check beside a maintenance log and TrueFix inspection card"
    );
  }

  function scene4() {
    return K.wrap(
      '<rect x="70" y="70" width="500" height="200" rx="24" fill="#1A2228" stroke="#4A5852" stroke-width="4"/>' +
      '<circle cx="200" cy="160" r="62" fill="#0D140F" stroke="#8A939C" stroke-width="4"/>' +
      '<circle cx="440" cy="160" r="62" fill="#0D140F" stroke="#8A939C" stroke-width="4"/>' +
      K.txt(200, 168, "55", K.WHITE, 28) +
      K.txt(440, 168, "2", K.WHITE, 28) +
      '<circle cx="300" cy="118" r="16" fill="' + K.RED + '"/>' +
      K.txt(300, 123, "!", K.WHITE, 16) +
      '<circle cx="340" cy="118" r="16" fill="' + K.AMBER + '"/>' +
      K.txt(340, 123, "!", "#141D18", 16) +
      '<rect x="286" y="168" width="68" height="28" rx="8" fill="#2B4D38"/>' +
      K.txt(320, 188, "OIL", K.WHITE, 14) +
      K.txt(200, 248, "SPEED", K.MINT, 13) +
      K.txt(440, 248, "RPM", K.MINT, 13) +
      K.txt(320, 42, "DASH WARNING LIGHTS", K.MINT, 20) +
      K.txt(320, 332, "RED MEANS STOP SAFELY  ·  AMBER MEANS GET IT CHECKED", K.WHITE, 14),
      "Dashboard cluster with red and amber warning lights"
    );
  }

  function scene5() {
    return K.wrap(
      K.road(268) +
      K.carSide(36, 86, { hazards: true }) +
      '<rect x="430" y="96" width="168" height="120" rx="14" fill="#3A1515" stroke="' + K.RED + '" stroke-width="3"/>' +
      K.txt(514, 136, "PULL OVER", K.WHITE, 20) +
      K.txt(514, 166, "WHEN SAFE", K.AMBER, 16) +
      K.txt(514, 194, "(719) 877-3191", K.MINT, 14) +
      K.txt(320, 42, "IF THE CAR FEELS UNSAFE", K.MINT, 20) +
      K.txt(320, 332, "GET OFF THE ROAD AND CALL TRUEFIX", K.WHITE, 16),
      "Car pulled onto the shoulder with hazards on and a call-the-shop badge"
    );
  }

  function scene6() {
    return K.wrap(
      '<rect x="36" y="78" width="250" height="200" rx="16" fill="#1A2420" stroke="#4A5852" stroke-width="3"/>' +
      K.txt(161, 104, "SPARE SETUP", K.MINT, 16) +
      K.wheel(110, 176, 40, { spare: true, tread: true }) +
      K.scissorJack(210, 138, 0) +
      K.txt(161, 258, "SPARE · JACK · WRENCH", K.WHITE, 12) +
      '<rect x="314" y="78" width="290" height="200" rx="16" fill="#2C3834" stroke="#4A5852" stroke-width="3"/>' +
      K.txt(459, 104, "REPAIR KIT SETUP", K.MINT, 16) +
      '<rect x="338" y="124" width="92" height="78" rx="10" fill="#C45A2A" stroke="#F4F1EA" stroke-width="2"/>' +
      K.txt(384, 158, "SEALANT", K.WHITE, 13) +
      K.txt(384, 180, "EXP. DATE", K.AMBER, 12) +
      '<rect x="448" y="128" width="128" height="70" rx="12" fill="#1A2420" stroke="#D7F5C8" stroke-width="2"/>' +
      K.txt(512, 158, "12V AIR", K.WHITE, 14) +
      K.txt(512, 180, "COMPRESSOR", K.MINT, 12) +
      '<path d="M512 198 V228" stroke="#C5CED6" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="512" cy="236" r="8" fill="#7A8694"/>' +
      K.txt(459, 258, "CHECK DATE AND COMPRESSOR", K.WHITE, 12) +
      K.txt(320, 42, "SPARE OR TIRE REPAIR KIT", K.MINT, 20) +
      K.txt(320, 332, "KNOW WHICH KIT THIS CAR CARRIES", K.WHITE, 15),
      "Trunk comparison of a spare tire setup and a tire repair kit with sealant and a 12V air compressor"
    );
  }

  function scene7() {
    return K.wrap(
      K.wheel(168, 176, 78, { tread: true }) +
      '<rect x="300" y="92" width="250" height="168" rx="14" fill="#1A2420" stroke="#4A5852" stroke-width="3"/>' +
      K.txt(425, 128, "DOOR JAMB", K.MINT, 16) +
      K.txt(425, 164, "COLD PSI", K.WHITE, 22) +
      K.txt(425, 204, "NOT THE SIDEWALL MAX", K.AMBER, 13) +
      K.txt(320, 42, "CHECK COLD TIRE PRESSURE", K.MINT, 20) +
      K.txt(320, 332, "USE THE DRIVER DOOR-JAMB STICKER", K.WHITE, 15),
      "Tire beside a driver door-jamb cold PSI sticker"
    );
  }

  function scene8() {
    return K.wrap(
      '<rect x="48" y="70" width="250" height="210" rx="16" fill="#2C3834" stroke="#4A5852" stroke-width="3"/>' +
      '<rect x="68" y="92" width="210" height="28" rx="6" fill="#1A2420"/>' +
      K.txt(173, 112, "GLOVEBOX", K.MINT, 16) +
      '<rect x="78" y="136" width="90" height="118" rx="6" fill="#F4F1EA"/>' +
      K.txt(123, 186, "OWNER", "#2B4D38", 14) +
      K.txt(123, 206, "MANUAL", "#2B4D38", 14) +
      '<rect x="180" y="148" width="96" height="70" rx="6" fill="#E8E2D4"/>' +
      K.txt(228, 178, "REG.", "#141D18", 13) +
      K.txt(228, 198, "INSURE", "#141D18", 13) +
      '<rect x="330" y="70" width="262" height="210" rx="16" fill="#1A2420" stroke="#4A5852" stroke-width="3"/>' +
      K.txt(461, 96, "KEEP IN THIS CAR", K.MINT, 16) +
      K.txt(461, 150, "REGISTRATION", K.WHITE, 16) +
      K.txt(461, 182, "INSURANCE", K.WHITE, 16) +
      K.txt(461, 222, "CURRENT CARDS", K.AMBER, 14) +
      K.txt(320, 42, "PAPERS IN THE CAR", K.MINT, 20) +
      K.txt(320, 332, "REGISTRATION AND INSURANCE CARDS", K.WHITE, 15),
      "Glovebox with owner's manual, registration, and insurance cards"
    );
  }

  var SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8];
  window.TFAGuideScenes = {
    render: function (step) {
      return SCENES[Math.max(0, Math.min(7, step - 1))]();
    }
  };
})();
