(function () {
  var K = window.TFASceneKit;

  function scene1() {
    return K.wrap(
      K.road(292) +
      K.carSide(150, 78, { hazards: true, flatRear: true }) +
      K.chock(368, 232) +
      K.parkBrake(478, 92) +
      K.txt(505, 154, "PARK BRAKE", K.WHITE, 14) +
      K.txt(391, 276, "CHOCK", K.AMBER, 13) +
      K.txt(320, 42, "SAFE FLAT SHOULDER", K.MINT, 20) +
      K.txt(320, 338, "HAZARDS ON  ·  PARKING BRAKE SET  ·  WHEEL CHOCKED", K.WHITE, 15),
      "Car parked on a flat shoulder with hazards, parking brake, and a wheel chock"
    );
  }

  function scene2() {
    var nuts = K.lugPoints(250, 176, 38);
    return K.wrap(
      K.road(300) +
      K.wheel(250, 176, 92, { tread: true }) +
      K.lugWrench(nuts[0][0] + 4, nuts[0][1] + 22, -28) +
      '<path d="M318 92 A78 78 0 0 0 188 118" fill="none" stroke="' + K.AMBER + '" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M188 118 L176 104 L198 108 Z" fill="' + K.AMBER + '"/>' +
      K.txt(430, 120, "1/4 TURN", K.AMBER, 26) +
      K.txt(430, 150, "COUNTERCLOCKWISE", K.WHITE, 16) +
      K.txt(430, 186, "TIRE STILL ON", K.MINT, 16) +
      K.txt(430, 208, "THE PAVEMENT", K.MINT, 16) +
      K.txt(320, 338, "CRACK EACH LUG NUT BEFORE JACKING", K.WHITE, 16),
      "Five-lug wheel on the pavement with a lug wrench loosening a nut a quarter turn"
    );
  }

  function scene3() {
    return K.wrap(
      K.road(308) +
      '<path d="M48 78 H392 L418 128 H36 Z" fill="url(#tfaCar)"/>' +
      '<path d="M70 92 H250 L268 124 H78 Z" fill="url(#tfaGlass)"/>' +
      '<rect x="40" y="124" width="372" height="36" rx="6" fill="#2C3834"/>' +
      '<path d="M52 132 H400" stroke="#5A6A64" stroke-width="2"/>' +
      '<path d="M78 160 Q118 214 168 160" fill="none" stroke="#1A2228" stroke-width="10"/>' +
      '<path d="M300 160 Q348 214 392 160" fill="none" stroke="#1A2228" stroke-width="10"/>' +
      '<rect x="206" y="156" width="44" height="12" fill="#C5CED6"/>' +
      '<path d="M216 168 H240 L234 184 H222 Z" fill="#E8EEF2" stroke="#8A939C" stroke-width="1.5"/>' +
      K.wheel(118, 214, 58, { flat: true, tread: true }) +
      K.wheel(348, 236, 50, { tread: true }) +
      K.scissorJack(228, 168, 18) +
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
      K.arrow(150, 176, 96, 230, K.AMBER, 5) +
      K.txt(320, 42, "HUB AND ROTOR EXPOSED", K.MINT, 20) +
      K.txt(320, 338, "PULL THE FLAT AWAY  ·  KEEP THE NUTS TOGETHER", K.WHITE, 15),
      "Exposed five-lug brake rotor with lug nuts laid beside it and the flat tire pulled away"
    );
  }

  function scene5() {
    return K.wrap(
      K.rotor(230, 176, 70) +
      K.wheel(400, 176, 78, { spare: true, tread: true }) +
      K.arrow(330, 176, 292, 176, K.MINT, 5) +
      K.arrow(330, 132, 292, 148, K.AMBER, 4) +
      K.arrow(330, 220, 292, 204, K.AMBER, 4) +
      K.txt(400, 278, "SPARE", K.AMBER, 16) +
      K.txt(230, 278, "5 STUDS", K.WHITE, 16) +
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
      K.txt(460, 130, "HAND TIGHT", K.MINT, 22) +
      K.txt(460, 162, "EVERY NUT", K.WHITE, 18) +
      K.txt(460, 194, "FLUSH TO THE RIM", K.AMBER, 16) +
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
      K.txt(470, 120, "STAR PATTERN", K.AMBER, 20) +
      K.txt(470, 152, "1 → 2 → 3 → 4 → 5", K.WHITE, 18) +
      K.txt(470, 188, "WHEEL ON THE", K.MINT, 16) +
      K.txt(470, 210, "PAVEMENT", K.MINT, 16) +
      K.txt(320, 42, "LOWER THE CAR, THEN TIGHTEN", K.MINT, 20) +
      K.txt(320, 338, "FINISH IN THE SAME STAR PATTERN", K.WHITE, 16),
      "Lowered spare with numbered five-point star tightening pattern"
    );
  }

  function scene8() {
    return K.wrap(
      K.carSide(48, 78, { trunkOpen: true }) +
      '<path d="M92 168 L82 188 L92 208 L102 188 Z" fill="none" stroke="#E0B93A" stroke-width="4"/>' +
      '<rect x="84" y="206" width="16" height="5" rx="1" fill="#8A939C"/>' +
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
