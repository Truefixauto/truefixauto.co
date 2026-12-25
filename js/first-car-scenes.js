(function () {
  var K = window.TFASceneKit;

  function cap(x, y, fill, label, ink) {
    return '<circle cx="' + x + '" cy="' + y + '" r="28" fill="' + fill + '" stroke="#F4F7F2" stroke-width="2"/>' +
      K.txt(x, y + 6, label, ink || K.WHITE, 12);
  }

  function scene1() {
    return K.wrap(
      K.hoodBay() +
      cap(150, 252, "#C4921A", "OIL", "#141D18") +
      cap(220, 252, "#2F8A58", "COOL", K.WHITE) +
      cap(290, 252, "#7A8694", "WASH", K.WHITE) +
      cap(360, 252, "#C5CED6", "BRAKE", "#141D18") +
      K.dipstick(508, 128, false) +
      K.txt(548, 176, "STICK", K.AMBER, 13) +
      K.txt(320, 42, "UNDER-HOOD FLUID MAP", K.MINT, 20) +
      K.txt(320, 332, "OIL  ·  COOLANT  ·  WASHER  ·  BRAKE FLUID", K.WHITE, 15),
      "Open engine bay with oil, coolant, washer, and brake fluid check points"
    );
  }

  function scene2() {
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

  function scene3() {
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
      K.txt(461, 96, "TRUNK", K.MINT, 16) +
      K.wheel(400, 168, 42, { spare: true, tread: true }) +
      K.scissorJack(500, 128, 0) +
      '<path d="M470 230 C 500 210, 530 250, 560 228" fill="none" stroke="#E03E3E" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M470 242 C 500 222, 530 262, 560 240" fill="none" stroke="#15191C" stroke-width="6" stroke-linecap="round"/>' +
      K.txt(320, 42, "PAPERS AND TRUNK TOOLS", K.MINT, 18) +
      K.txt(320, 332, "KEEP THEM IN THIS CAR", K.WHITE, 16),
      "Glovebox with owner's manual and papers, plus trunk spare, jack, and jumper cables"
    );
  }

  function scene4() {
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

  function scene5() {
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

  function scene6() {
    return K.wrap(
      K.road(268) +
      K.carSide(70, 92, { hazards: true }) +
      '<rect x="430" y="88" width="168" height="120" rx="14" fill="#3A1515" stroke="' + K.RED + '" stroke-width="3"/>' +
      K.txt(514, 128, "PULL OVER", K.WHITE, 20) +
      K.txt(514, 158, "WHEN SAFE", K.AMBER, 16) +
      K.txt(514, 186, "(719) 877-3191", K.MINT, 14) +
      K.txt(320, 42, "IF THE CAR FEELS UNSAFE", K.MINT, 20) +
      K.txt(320, 332, "GET OFF THE ROAD AND CALL TRUEFIX", K.WHITE, 16),
      "Car pulled onto the shoulder with hazards on and a call-the-shop badge"
    );
  }

  var SCENES = [scene1, scene2, scene3, scene4, scene5, scene6];
  window.TFAGuideScenes = {
    render: function (step) {
      return SCENES[Math.max(0, Math.min(5, step - 1))]();
    }
  };
})();
