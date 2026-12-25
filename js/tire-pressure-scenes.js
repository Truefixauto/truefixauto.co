(function () {
  var K = window.TFASceneKit;
  function tire() {
    return '<circle cx="220" cy="180" r="78" fill="#1B2420" stroke="#F4F1EA" stroke-width="8"/><circle cx="220" cy="180" r="28" fill="#3D6E4F"/>';
  }
  function scene(step) {
    var inner = tire();
    if (step === 1) inner += K.txt(430, 160, "COLD", K.AMBER, 28) + K.txt(430, 200, "TIRES", K.WHITE, 22);
    else if (step === 2) inner = '<rect x="150" y="70" width="340" height="180" rx="16" fill="#3D4A46"/>' + '<rect x="190" y="110" width="260" height="100" rx="10" fill="#F4F1EA"/>' + K.txt(320, 155, "DOOR JAMB", "#141D18", 22) + K.txt(320, 185, "PSI STICKER", "#2B4D38", 20) + K.txt(320, 310, "NOT THE SIDEWALL MAX", K.RED, 16);
    else if (step === 3) inner += '<rect x="400" y="150" width="36" height="70" rx="10" fill="#C5CED6"/>' + K.txt(430, 260, "CAP OFF", K.MINT, 18);
    else if (step === 4) inner += '<rect x="390" y="140" width="70" height="90" rx="12" fill="#2B4D38"/>' + K.txt(425, 192, "GAUGE", K.WHITE, 14) + K.txt(320, 320, "PRESS STRAIGHT ON THE STEM", K.MINT, 16);
    else if (step === 5) inner += K.txt(450, 160, "32", K.WHITE, 36) + K.txt(450, 200, "VS STICKER", K.MINT, 16);
    else if (step === 6) inner += K.txt(450, 170, "SHORT", K.AMBER, 24) + K.txt(450, 205, "BURSTS", K.AMBER, 24);
    else inner += '<rect x="400" y="150" width="36" height="70" rx="10" fill="#C5CED6"/>' + K.txt(430, 260, "CAP ON", K.MINT, 18);
    return K.wrap(inner, "Tire pressure step " + step);
  }
  window.TFAGuideScenes = { render: scene };
})();
