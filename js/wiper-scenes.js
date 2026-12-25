(function () {
  var K = window.TFASceneKit;
  function glass() {
    return '<rect x="70" y="48" width="500" height="230" rx="22" fill="#1B2A24" stroke="#3D6E4F" stroke-width="6"/>';
  }
  function arm(lifted) {
    var y = lifted ? 92 : 168;
    return '<path d="M150 ' + (lifted ? 250 : 250) + ' L470 ' + y + '" stroke="#C5CED6" stroke-width="14" stroke-linecap="round"/>' +
      '<rect x="430" y="' + (y - 18) + '" width="70" height="28" rx="8" fill="#2B4D38"/>';
  }
  function scene(step) {
    var inner = glass();
    if (step === 1) {
      inner += '<rect x="120" y="210" width="160" height="46" rx="10" fill="#F4F1EA"/>' +
        K.txt(200, 240, "TOWEL", "#141D18", 16) +
        arm(true) +
        K.txt(320, 320, "TOWEL ON THE GLASS", K.MINT, 18);
    } else if (step === 2) {
      inner += arm(true) +
        '<rect x="448" y="58" width="54" height="22" rx="6" fill="#E0B93A"/>' +
        K.txt(475, 74, "TAB", "#141D18", 12) +
        K.txt(320, 320, "TILT AND PRESS THE TAB", K.MINT, 18);
    } else if (step === 3) {
      inner += arm(true) +
        '<path d="M500 92 H560" stroke="#E0B93A" stroke-width="10" stroke-linecap="round"/>' +
        K.txt(320, 320, "SLIDE THE OLD BLADE OFF", K.MINT, 18);
    } else if (step === 4) {
      inner = '<rect x="70" y="90" width="220" height="36" rx="10" fill="#2B4D38"/>' +
        '<rect x="350" y="110" width="180" height="36" rx="10" fill="#3D6E4F"/>' +
        K.txt(180, 160, "DRIVER", K.WHITE, 18) +
        K.txt(440, 180, "PASSENGER", K.WHITE, 18) +
        K.txt(320, 70, "MATCH EACH LENGTH", K.MINT, 20) +
        K.txt(320, 300, "DRIVER AND PASSENGER OFTEN DIFFER", K.AMBER, 16);
    } else if (step === 5) {
      inner += arm(true) +
        K.txt(500, 70, "CLICK", K.AMBER, 18) +
        K.txt(320, 320, "SNAP UNTIL IT CLICKS", K.MINT, 18);
    } else if (step === 6) {
      inner += arm(false) +
        K.txt(320, 320, "LOWER THE ARM GENTLY", K.MINT, 18);
    } else {
      inner += arm(false) +
        '<path d="M180 120 C 240 90, 300 150, 360 110" stroke="#7EC8E3" stroke-width="8" fill="none" stroke-linecap="round"/>' +
        K.txt(320, 320, "TEST WITH WASHER FLUID", K.MINT, 18);
    }
    return K.wrap(inner, "Wiper blade step " + step);
  }
  window.TFAGuideScenes = { render: scene };
})();
