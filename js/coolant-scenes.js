(function () {
  var K = window.TFASceneKit;
  function tank(level, color) {
    return '<rect x="230" y="70" width="180" height="200" rx="18" fill="#D7E8F2" opacity="0.28"/>' +
      '<rect x="230" y="70" width="180" height="200" rx="18" fill="none" stroke="#F4F1EA" stroke-width="6"/>' +
      '<rect x="246" y="' + level + '" width="148" height="' + (254 - level) + '" rx="10" fill="' + color + '"/>' +
      '<path d="M230 120 H410 M230 210 H410" stroke="#F4F1EA" stroke-width="3"/>' +
      K.txt(448, 126, "MAX", K.WHITE, 16) +
      K.txt(444, 216, "MIN", K.WHITE, 16);
  }
  function scene(step) {
    var inner = "";
    if (step === 1) {
      inner = '<circle cx="220" cy="170" r="70" fill="#3D4A46"/>' +
        K.txt(220, 176, "COLD", K.MINT, 28) +
        '<rect x="360" y="110" width="120" height="120" rx="60" fill="#2B4D38"/>' +
        K.txt(420, 176, "CAP", K.WHITE, 20) +
        '<path d="M372 122 L468 218 M468 122 L372 218" stroke="#E03E3E" stroke-width="10" stroke-linecap="round"/>' +
        K.txt(320, 320, "NEVER OPEN A HOT CAP", K.RED, 18);
    } else if (step === 2) {
      inner = tank(150, "#3D6E4F") + K.txt(320, 320, "OVERFLOW TANK", K.MINT, 18);
    } else if (step === 3) {
      inner = tank(168, "#3D6E4F") + K.txt(320, 50, "READ FROM THE SIDE", K.MINT, 18) + K.txt(320, 320, "COLD MIN / MAX", K.WHITE, 18);
    } else if (step === 4) {
      inner = '<circle cx="150" cy="160" r="42" fill="#3D6E4F"/>' +
        '<circle cx="250" cy="160" r="42" fill="#E07A2F"/>' +
        '<circle cx="350" cy="160" r="42" fill="#E08AB0"/>' +
        '<circle cx="470" cy="160" r="42" fill="#8A5A32"/>' +
        K.txt(150, 230, "GREEN", K.MINT, 14) +
        K.txt(250, 230, "ORANGE", K.AMBER, 14) +
        K.txt(350, 230, "PINK", K.WHITE, 14) +
        K.txt(470, 230, "RUSTY", K.RED, 14) +
        K.txt(320, 70, "CHECK COOLANT COLOR", K.WHITE, 20);
    } else if (step === 5) {
      inner = tank(190, "#3D6E4F") +
        '<rect x="70" y="120" width="90" height="120" rx="14" fill="#2B4D38"/>' +
        K.txt(115, 186, "50/50", K.WHITE, 18) +
        K.txt(320, 320, "TOP OFF ONLY IF SLIGHTLY LOW", K.MINT, 16);
    } else {
      inner = '<rect x="150" y="90" width="340" height="140" rx="18" fill="#2B4D38"/>' +
        K.txt(320, 150, "CALL TRUEFIX", K.WHITE, 24) +
        K.txt(320, 190, "(719) 877-3191", K.MINT, 20) +
        K.txt(320, 300, "IF IT KEEPS DROPPING OR LOOKS MILKY", K.AMBER, 15);
    }
    return K.wrap(inner, "Coolant check step " + step);
  }
  window.TFAGuideScenes = { render: scene };
})();
