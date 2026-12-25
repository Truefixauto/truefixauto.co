(function () {
  var STAGE = "#141D18";
  var WHITE = "#F4F1EA";
  var GREEN = "#2B4D38";
  var MINT = "#D7F5C8";
  var AMBER = "#E0B93A";
  var RED = "#E03E3E";

  function grid() {
    var out = "";
    for (var y = 16; y < 350; y += 20) out += '<path d="M12 ' + y + ' H628" stroke="#24352C" stroke-width="1"/>';
    for (var x = 16; x < 630; x += 20) out += '<path d="M' + x + ' 12 V348" stroke="#24352C" stroke-width="1"/>';
    return out;
  }
  function txt(x, y, text, fill, size) {
    return '<text x="' + x + '" y="' + y + '" fill="' + (fill || WHITE) + '" font-size="' + (size || 18) +
      '" font-family="Barlow Condensed, Barlow, Arial, sans-serif" font-weight="800" text-anchor="middle">' + text + "</text>";
  }
  function wrap(inner, label) {
    return '<svg class="js-scene" viewBox="0 0 640 360" role="img" aria-label="' + label + '" focusable="false">' +
      '<rect width="640" height="360" rx="22" fill="' + STAGE + '"/>' + grid() + inner + "</svg>";
  }
  window.TFASceneKit = { STAGE: STAGE, WHITE: WHITE, GREEN: GREEN, MINT: MINT, AMBER: AMBER, RED: RED, txt: txt, wrap: wrap };
})();
