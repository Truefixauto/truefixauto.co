(function () {
  var K = window.TFASceneKit;

  function scene1() {
    return K.wrap(
      K.road(292) +
      K.carSide(78, 86, { hazards: true, flatRear: true }) +
      K.chock(214, 248) +
      K.parkBrake(478, 96) +
      K.txt(505, 158, "PARK BRAKE", K.WHITE, 14) +
      K.txt(237, 324, "CHOCK", K.AMBER, 13) +
      K.txt(320, 42, "SAFE FLAT SHOULDER", K.MINT, 20) +
      K.txt(320, 338, "HAZARDS ON  ·  PARKING BRAKE SET  ·  WHEEL CHOCKED", K.WHITE, 15),
      "Car parked on a flat shoulder with hazards, parking brake, and a wheel chock"
    );
  }

  function scene2() {
    var nuts = K.lugPoints(236, 176, 38);
    return K.wrap(
      K.road(300) +
      K.wheel(236, 176, 92, { tread: true }) +
      K.lugWrench(nuts[0][0] + 18, nuts[0][1] - 8, -18) +
      '<path d="M318 92 A78 78 0 0 0 168 118" fill="none" stroke="' + K.AMBER + '" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M168 118 L156 104 L178 108 Z" fill="' + K.AMBER + '"/>' +
      K.txt(448, 120, "1/4 TURN", K.AMBER, 26) +
      K.txt(448, 150, "COUNTERCLOCKWISE", K.WHITE, 16) +
      K.txt(448, 186, "TIRE STILL ON", K.MINT, 16) +
      K.txt(448, 208, "THE PAVEMENT", K.MINT, 16) +
      K.txt(320, 338, "CRACK EACH LUG NUT BEFORE JACKING", K.WHITE, 16),
      "Five-lug wheel on the pavement with a lug wrench loosening a nut a quarter turn"
    );
  }

  function scene3() {
    return K.wrap(
      K.road(308) +
      K.carSide(36, 70, { lift: 36, flatRear: true, pinch: true }) +
      K.scissorJack(188, 202, 22) +
      '<rect x="448" y="86" width="156" height="100" rx="12" fill="#1A2420" stroke="' + K.MINT + '" stroke-width="2"/>' +
      K.txt(526, 118, "ROCKER PANEL", K.MINT, 15) +
      K.txt(526, 142, "PINCH-WELD", K.WHITE, 16) +
      K.txt(526, 166, "SCISSOR JACK", K.AMBER, 14) +
      K.txt(320, 42, "JACK ON THE LIFT POINT", K.MINT, 20) +
      K.txt(320, 342, "FLAT JUST OFF THE PAVEMENT  ·  NEVER CRAWL UNDER", K.RED, 15),
      "Car rocker panel with a scissor jack seated on the pinch-weld notch lifting the flat tire"
    );
  }

  function scene4() {
    var nuts = [[468, 118], [500, 142], [488, 176], [448, 176], [436, 142]];
    var laid = "";
    nuts.forEach(function (p) { laid += K.lugNut(p[0], p[1], 9); });
    return K.wrap(
      K.rotor(230, 176, 78) +
      laid +
      K.txt(468, 206, "LUG NUTS", K.WHITE, 14) +
      K.wheel(78, 250, 36, { flat: true, tread: true }) +
      K.arrow(150, 176, 108, 226, K.AMBER, 5) +
      K.txt(320, 42, "HUB AND ROTOR EXPOSED", K.MINT, 20) +
      K.txt(320, 338, "PULL THE FLAT AWAY  ·  KEEP THE NUTS TOGETHER", K.WHITE, 15),
      "Exposed five-lug brake rotor with lug nuts laid beside it and the flat tire pulled away"
    );
  }

  function scene5() {
    return K.wrap(
      K.rotor(196, 176, 70) +
      K.wheel(430, 176, 78, { spare: true, tread: true }) +
      K.arrow(338, 176, 286, 176, K.MINT, 5) +
      K.txt(430, 278, "SPARE", K.AMBER, 16) +
      K.txt(196, 278, "5 STUDS", K.WHITE, 16) +
      K.txt(320, 42, "LINE THE SPARE UP ON THE STUDS", K.MINT, 20) +
      K.txt(320, 338, "SLIDE THE WHEEL ON SQUARE", K.WHITE, 16),
      "Spare wheel aligning onto five wheel studs on the hub"
    );
  }

  function scene6() {
    var pts = K.lugPoints(250, 172, 40);
    var arrows = "";
    pts.forEach(function (p, i) {
      var a = K.lugAngles()[i] * Math.PI / 180;
      arrows += '<path d="M' + (p[0] + Math.cos(a - 0.8) * 16) + " " + (p[1] + Math.sin(a - 0.8) * 16) +
        " A16 16 0 0 1 " + (p[0] + Math.cos(a + 0.8) * 16) + " " + (p[1] + Math.sin(a + 0.8) * 16) +
        '" fill="none" stroke="' + K.AMBER + '" stroke-width="3"/>';
    });
    return K.wrap(
      K.wheel(250, 172, 96, { spare: true, tread: true }) +
      arrows +
      K.txt(470, 130, "HAND TIGHT", K.MINT, 22) +
      K.txt(470, 162, "EVERY NUT", K.WHITE, 18) +
      K.txt(470, 194, "FLUSH TO THE RIM", K.AMBER, 16) +
      K.txt(320, 42, "START EVERY NUT BY HAND", K.MINT, 20) +
      K.txt(320, 338, "DO NOT USE THE WRENCH YET", K.WHITE, 16),
      "Spare wheel with hand-tightening arrows on every lug nut"
    );
  }

  function scene7() {
    var cx = 250, cy = 168, r = 46;
    var ring = K.lugPoints(cx, cy, r);
    var order = [0, 2, 4, 1, 3];
    var star = "";
    for (var i = 0; i < 5; i++) {
      var a = ring[order[i]];
      var b = ring[order[(i + 1) % 5]];
      star += '<path d="M' + a[0] + " " + a[1] + " L" + b[0] + " " + b[1] + '" stroke="' + K.AMBER + '" stroke-width="4"/>';
    }
    var badges = "";
    order.forEach(function (idx, n) {
      badges += K.badge(ring[idx][0], ring[idx][1], n + 1, 15);
    });
    return K.wrap(
      K.road(300) +
      K.wheel(cx, cy, 96, { spare: true, lugs: false, tread: true }) +
      star + badges +
      K.txt(480, 120, "STAR PATTERN", K.AMBER, 20) +
      K.txt(480, 152, "1 → 2 → 3 → 4 → 5", K.WHITE, 18) +
      K.txt(480, 188, "WHEEL ON THE", K.MINT, 16) +
      K.txt(480, 210, "PAVEMENT", K.MINT, 16) +
      K.txt(320, 42, "LOWER THE CAR, THEN TIGHTEN", K.MINT, 20) +
      K.txt(320, 338, "FINISH IN THE SAME STAR PATTERN", K.WHITE, 16),
      "Lowered spare with numbered five-point star tightening pattern"
    );
  }

  function scene8() {
    return K.wrap(
      K.carSide(36, 86, { trunkOpen: true }) +
      '<rect x="400" y="78" width="196" height="168" rx="16" fill="#1A2420" stroke="' + K.AMBER + '" stroke-width="3"/>' +
      K.txt(498, 112, "COMPACT SPARE", K.AMBER, 18) +
      K.txt(498, 148, "50 MPH MAX", K.WHITE, 22) +
      K.txt(498, 180, "50 MILES MAX", K.WHITE, 22) +
      K.txt(498, 214, "GET-HOME TIRE ONLY", K.MINT, 14) +
      K.txt(320, 42, "STOW THE FLAT AND THE JACK", K.MINT, 20) +
      K.txt(320, 338, "DRIVE GENTLY  ·  HAVE THE TIRE LOOKED AT SOON", K.WHITE, 15),
      "Open trunk with the flat and jack stowed, plus a compact-spare speed and distance caution"
    );
  }

  var SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8];
  window.TFAGuideScenes = {
    render: function (step) {
      return SCENES[Math.max(0, Math.min(7, step - 1))]();
    }
  };
})();
