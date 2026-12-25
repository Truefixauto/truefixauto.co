(function () {
  var K = window.TFASceneKit;
  function stick(level) {
    return '<rect x="292" y="48" width="56" height="220" rx="16" fill="#C9A227"/>' +
      '<rect x="306" y="150" width="28" height="70" rx="8" fill="' + level + '"/>' +
      '<path d="M292 150 H348 M292 220 H348" stroke="#F4F1EA" stroke-width="3"/>' +
      K.txt(390, 158, "FULL", K.WHITE, 16) +
      K.txt(388, 228, "ADD", K.WHITE, 16);
  }
  function scene(step) {
    var inner = "";
    if (step === 1) inner = '<rect x="150" y="120" width="340" height="110" rx="18" fill="#3D4A46"/>' + K.txt(320, 80, "LEVEL GROUND", K.MINT, 22) + K.txt(320, 300, "ENGINE OFF", K.WHITE, 20);
    else if (step === 2) inner = stick("#8A6A1A") + K.txt(320, 320, "PULL THE DIPSTICK", K.MINT, 20);
    else if (step === 3) inner = stick("#8A6A1A") + '<rect x="150" y="150" width="90" height="70" rx="12" fill="#F4F1EA"/>' + K.txt(195, 192, "RAG", "#141D18", 16) + K.txt(320, 320, "WIPE THE STICK CLEAN", K.MINT, 20);
    else if (step === 4) inner = stick("#8A6A1A") + K.txt(320, 320, "PUSH IT ALL THE WAY IN", K.MINT, 20);
    else if (step === 5) inner = stick("#E0B93A") + K.txt(320, 320, "READ BETWEEN ADD AND FULL", K.MINT, 18);
    else if (step === 6) inner = '<circle cx="220" cy="170" r="54" fill="#E0B93A"/>' + '<circle cx="420" cy="170" r="54" fill="#D8D3C4"/>' + K.txt(220, 250, "AMBER", K.AMBER, 18) + K.txt(420, 250, "MILKY", K.RED, 18) + K.txt(320, 70, "CHECK OIL COLOR", K.WHITE, 22);
    else inner = '<rect x="230" y="90" width="180" height="150" rx="20" fill="#3D6E4F"/>' + K.txt(320, 170, "TOP OFF", K.WHITE, 22) + K.txt(320, 300, "OR SCHEDULE SERVICE", K.MINT, 18);
    return K.wrap(inner, "Engine oil step " + step);
  }
  window.TFAGuideScenes = { render: scene };
})();
