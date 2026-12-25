(function () {
  var K = window.TFASceneKit;
  function wheel(x, y, label) {
    return '<circle cx="' + x + '" cy="' + y + '" r="54" fill="#1B2420" stroke="#D7F5C8" stroke-width="8"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="18" fill="#3D6E4F"/>' +
      K.txt(x, y + 78, label, K.WHITE, 16);
  }
  function scene(step) {
    var inner = "";
    if (step === 1) {
      inner = '<rect x="70" y="150" width="220" height="70" rx="18" fill="#3D4A46"/>' +
        wheel(120, 230, "FLAT") +
        '<rect x="360" y="210" width="70" height="36" rx="8" fill="#E0B93A"/>' +
        K.txt(395, 234, "CHOCK", "#141D18", 14) +
        K.txt(320, 80, "SAFE FLAT SPOT", K.MINT, 22) +
        K.txt(320, 320, "HAZARDS ON · PARKING BRAKE SET", K.WHITE, 16);
    } else if (step === 2) {
      inner = wheel(320, 170, "") +
        K.txt(320, 70, "¼ TURN", K.AMBER, 28) +
        K.txt(320, 310, "TIRE STILL ON THE GROUND", K.WHITE, 18);
    } else if (step === 3) {
      inner = '<rect x="150" y="120" width="340" height="90" rx="16" fill="#3D4A46"/>' +
        '<rect x="292" y="200" width="56" height="70" rx="8" fill="#8A939C"/>' +
        '<rect x="250" y="262" width="140" height="18" rx="6" fill="#C5CED6"/>' +
        K.txt(320, 80, "JACK ON THE LIFT POINT", K.MINT, 22) +
        K.txt(320, 320, "NEVER CRAWL UNDER THE CAR", K.RED, 16);
    } else if (step === 4) {
      inner = wheel(220, 170, "FLAT OFF") +
        '<circle cx="430" cy="170" r="28" fill="#2B4D38"/>' +
        K.txt(320, 70, "REMOVE LUG NUTS AND FLAT", K.WHITE, 20);
    } else if (step === 5) {
      inner = wheel(320, 170, "SPARE") +
        K.txt(320, 70, "MOUNT THE SPARE", K.MINT, 22);
    } else if (step === 6) {
      inner = wheel(320, 160, "") +
        K.txt(320, 70, "HAND-TIGHTEN EACH NUT", K.MINT, 22) +
        K.txt(320, 310, "START EVERY NUT BY HAND", K.WHITE, 16);
    } else if (step === 7) {
      var pts = [[320, 92], [392, 144], [364, 228], [276, 228], [248, 144]];
      inner = '<circle cx="320" cy="168" r="92" fill="#1B2420" stroke="#F4F1EA" stroke-width="6"/>';
      pts.forEach(function (p, i) {
        inner += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="16" fill="#2B4D38"/>' + K.txt(p[0], p[1] + 6, String(i + 1), K.WHITE, 16);
      });
      inner += '<path d="M320 92 L364 228 L248 144 L392 144 L276 228 Z" fill="none" stroke="#E0B93A" stroke-width="4"/>';
      inner += K.txt(320, 320, "STAR PATTERN 1 → 2 → 3 → 4 → 5", K.AMBER, 18);
    } else {
      inner = wheel(320, 160, "SPARE") +
        K.txt(320, 70, "COMPACT SPARE", K.AMBER, 22) +
        K.txt(320, 310, "NOT A HIGHWAY TIRE · DRIVE GENTLY", K.WHITE, 16);
    }
    return K.wrap(inner, "Flat tire step " + step);
  }
  window.TFAGuideScenes = { render: scene };
})();
