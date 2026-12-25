(function () {
  var K = window.TFASceneKit;
  function scene(step) {
    var inner = "";
    if (step === 1) {
      inner = '<rect x="120" y="80" width="400" height="200" rx="20" fill="#3D4A46"/>' +
        '<circle cx="220" cy="170" r="36" fill="#E0B93A"/>' + K.txt(220, 176, "OIL", "#141D18", 14) +
        '<circle cx="320" cy="170" r="36" fill="#3D6E4F"/>' + K.txt(320, 176, "COOL", K.WHITE, 14) +
        '<circle cx="420" cy="170" r="36" fill="#7A8694"/>' + K.txt(420, 176, "WASH", K.WHITE, 14) +
        K.txt(320, 320, "UNDER-HOOD FLUID MAP", K.MINT, 18);
    } else if (step === 2) {
      inner = '<circle cx="180" cy="170" r="48" fill="#E03E3E"/>' + K.txt(180, 176, "RED", K.WHITE, 16) +
        '<circle cx="320" cy="170" r="48" fill="#E0B93A"/>' + K.txt(320, 176, "AMBER", "#141D18", 16) +
        '<circle cx="460" cy="170" r="48" fill="#3D6E4F"/>' + K.txt(460, 176, "GREEN", K.WHITE, 16) +
        K.txt(320, 280, "DASH WARNING LIGHT COLORS", K.MINT, 18);
    } else if (step === 3) {
      inner = '<rect x="140" y="100" width="160" height="140" rx="16" fill="#3D4A46"/>' + K.txt(220, 175, "GLOVEBOX", K.WHITE, 16) +
        '<rect x="340" y="100" width="160" height="140" rx="16" fill="#3D4A46"/>' + K.txt(420, 175, "TRUNK", K.WHITE, 16) +
        K.txt(320, 300, "PAPERS, SPARE, JACK, WRENCH", K.MINT, 16);
    } else if (step === 4) {
      inner = '<rect x="120" y="90" width="400" height="160" rx="16" fill="#3D4A46"/>' +
        K.txt(320, 150, "OIL · TIRES · BRAKES", K.WHITE, 22) +
        K.txt(320, 190, "FOLLOW THE DUE LIST", K.MINT, 18) +
        K.txt(320, 300, "SIMPLE MAINTENANCE INTERVALS", K.MINT, 16);
    } else {
      inner = '<rect x="150" y="110" width="340" height="120" rx="18" fill="#2B4D38"/>' +
        K.txt(320, 165, "PULL OVER", K.WHITE, 28) +
        K.txt(320, 200, "CALL THE SHOP", K.MINT, 18) +
        K.txt(320, 300, "WHEN THE CAR FEELS UNSAFE", K.WHITE, 16);
    }
    return K.wrap(inner, "First-car step " + step);
  }
  window.TFAGuideScenes = { render: scene };
})();
