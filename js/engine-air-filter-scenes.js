(function () {
  var K = window.TFASceneKit;

  function panelFilter(x, y, w, h, dirty) {
    var paper = dirty ? "#8A7350" : "#E8D7B0";
    var pleat = dirty ? "#6A5438" : "#C4B08A";
    var out = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" fill="#2A3238" stroke="#6A7580" stroke-width="3"/>';
    out += '<rect x="' + (x + 8) + '" y="' + (y + 8) + '" width="' + (w - 16) + '" height="' + (h - 16) + '" rx="4" fill="' + paper + '"/>';
    var n = Math.max(8, Math.round(w / 14));
    for (var i = 0; i < n; i++) {
      var px = x + 14 + i * ((w - 28) / (n - 1));
      out += '<path d="M' + px + " " + (y + 12) + " V" + (y + h - 12) + '" stroke="' + pleat + '" stroke-width="2"/>';
    }
    if (dirty) {
      out += '<circle cx="' + (x + w * 0.28) + '" cy="' + (y + h * 0.38) + '" r="7" fill="#5A4630" opacity="0.7"/>';
      out += '<circle cx="' + (x + w * 0.62) + '" cy="' + (y + h * 0.58) + '" r="9" fill="#4A3828" opacity="0.65"/>';
      out += '<path d="M' + (x + w * 0.4) + " " + (y + h * 0.72) + " q10 -8 18 0" + '" fill="none" stroke="#3A2A1C" stroke-width="2"/>';
    }
    out += '<rect x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + (w - 8) + '" height="8" rx="2" fill="#1A2228"/>';
    return out;
  }

  function airbox(x, y, open, filter) {
    var out = "";
    out += '<rect x="' + x + '" y="' + (y + 36) + '" width="220" height="128" rx="12" fill="#1A2228" stroke="#6A7580" stroke-width="3"/>';
    out += '<path d="M' + (x + 220) + " " + (y + 78) + " H" + (x + 268) + '" stroke="#8A939C" stroke-width="22" stroke-linecap="round"/>';
    out += '<path d="M' + (x + 268) + " " + (y + 78) + " H" + (x + 300) + '" stroke="#6D7882" stroke-width="16" stroke-linecap="round"/>';
    if (open) {
      out += '<path d="M' + x + " " + (y + 36) + " L" + (x + 18) + " " + y + " H" + (x + 202) + " L" + (x + 220) + " " + (y + 36) + '" fill="#2C3834" stroke="#6A7580" stroke-width="3"/>';
      if (filter !== "empty") out += panelFilter(x + 28, y + 58, 164, 84, filter !== "clean");
    } else {
      out += '<rect x="' + x + '" y="' + y + '" width="220" height="44" rx="10" fill="#2C3834" stroke="#6A7580" stroke-width="3"/>';
      out += '<rect x="' + (x + 18) + '" y="' + (y + 16) + '" width="28" height="12" rx="3" fill="#C5CED6"/>';
      out += '<rect x="' + (x + 174) + '" y="' + (y + 16) + '" width="28" height="12" rx="3" fill="#C5CED6"/>';
    }
    out += '<rect x="' + (x + 10) + '" y="' + (y + 48) + '" width="18" height="10" rx="2" fill="#C5CED6"/>';
    out += '<rect x="' + (x + 192) + '" y="' + (y + 48) + '" width="18" height="10" rx="2" fill="#C5CED6"/>';
    return out;
  }

  function scene1() {
    return K.wrap(
      K.road(268) +
      K.carSide(36, 86, {}) +
      K.parkBrake(430, 168) +
      K.txt(500, 150, "ENGINE OFF", K.WHITE, 18) +
      K.txt(500, 176, "BAY COOL", K.MINT, 16) +
      K.txt(320, 42, "PARK LEVEL  ·  PARKING BRAKE SET", K.MINT, 18) +
      K.txt(320, 332, "OPEN THE AIRBOX ONLY WITH THE ENGINE OFF", K.WHITE, 15),
      "Car parked with the engine off and the parking brake set before an air filter swap"
    );
  }

  function scene2() {
    return K.wrap(
      K.hoodBay({ hideBattery: true, hideEngineLabel: true }) +
      airbox(318, 100, false) +
      K.arrow(360, 150, 392, 150, K.AMBER, 4) +
      K.txt(248, 132, "ENGINE", K.MINT, 12) +
      K.txt(320, 42, "FIND THE BLACK INTAKE AIRBOX", K.MINT, 18) +
      K.txt(320, 338, "TRACE THE WIDE TUBE BACK FROM THE ENGINE", K.WHITE, 14),
      "Open engine bay with the black intake airbox and wide intake tube highlighted"
    );
  }

  function scene3() {
    return K.wrap(
      airbox(150, 78, false) +
      '<rect x="168" y="94" width="28" height="12" rx="3" fill="' + K.AMBER + '"/>' +
      '<rect x="324" y="94" width="28" height="12" rx="3" fill="' + K.AMBER + '"/>' +
      K.arrow(430, 100, 360, 100, K.WHITE, 4) +
      K.txt(500, 108, "CLIPS", K.AMBER, 16) +
      K.txt(500, 150, "OR SCREWS", K.WHITE, 14) +
      K.txt(320, 42, "RELEASE THE LID FASTENERS", K.MINT, 20) +
      K.txt(320, 332, "DO NOT PRY A LID THAT WILL NOT OPEN", K.WHITE, 15),
      "Airbox lid with spring clips highlighted for release"
    );
  }

  function scene4() {
    return K.wrap(
      airbox(70, 88, true, "dirty") +
      panelFilter(360, 92, 200, 120, true) +
      K.arrow(330, 150, 352, 150, K.AMBER, 4) +
      K.txt(460, 236, "NOTE THE SEAL", K.AMBER, 14) +
      K.txt(460, 258, "AND ANY NOTCH", K.WHITE, 14) +
      K.txt(320, 42, "LIFT THE OLD FILTER STRAIGHT OUT", K.MINT, 18) +
      K.txt(320, 332, "THE NEW FILTER GOES IN THE SAME WAY", K.WHITE, 15),
      "Open airbox with a dusty pleated engine air filter lifted out"
    );
  }

  function scene5() {
    return K.wrap(
      '<rect x="90" y="88" width="260" height="150" rx="14" fill="#1A2228" stroke="#6A7580" stroke-width="3"/>' +
      '<circle cx="150" cy="150" r="8" fill="#8A7350"/>' +
      '<circle cx="210" cy="188" r="6" fill="#6A5438"/>' +
      '<path d="M250 130 q18 -10 28 6" fill="none" stroke="#7A9A4A" stroke-width="3"/>' +
      K.rag(390, 128) +
      K.arrow(380, 160, 300, 168, K.MINT, 4) +
      K.txt(430, 210, "WIPE THE TRAY", K.WHITE, 16) +
      K.txt(320, 42, "CLEAR LEAVES AND GRIT FROM THE HOUSING", K.MINT, 16) +
      K.txt(320, 332, "KEEP DEBRIS OUT OF THE TUBE TO THE ENGINE", K.WHITE, 14),
      "Empty airbox tray with leaves and grit being wiped out"
    );
  }

  function scene6() {
    return K.wrap(
      airbox(86, 86, true, "clean") +
      panelFilter(400, 108, 168, 100, false) +
      '<rect x="372" y="228" width="172" height="28" rx="8" fill="' + K.GREEN + '" stroke="' + K.MINT + '" stroke-width="2"/>' +
      K.txt(458, 248, "SEATED FLAT", K.WHITE, 14) +
      K.txt(320, 42, "SEAT THE NEW FILTER AND CLOSE EVERY CLIP", K.MINT, 16) +
      K.txt(320, 332, "A RAISED CORNER LETS UNFILTERED AIR PAST", K.AMBER, 14),
      "Clean pleated engine air filter seated flat in the airbox"
    );
  }

  function scene7() {
    return K.wrap(
      K.hoodBay({ hideBattery: true }) +
      airbox(318, 108, false) +
      '<rect x="392" y="248" width="180" height="40" rx="12" fill="#2B4D38" stroke="' + K.MINT + '" stroke-width="3"/>' +
      K.txt(482, 274, "NO RATTLE", K.WHITE, 16) +
      K.txt(320, 42, "START THE ENGINE AND LISTEN", K.MINT, 20) +
      K.txt(320, 338, "A WHISTLE AT THE BOX MEANS RESEAT THE LID", K.WHITE, 14),
      "Closed airbox after the swap with a no-rattle check"
    );
  }

  var SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7];
  window.TFAGuideScenes = {
    render: function (step) {
      return SCENES[Math.max(0, Math.min(6, step - 1))]();
    }
  };
})();
