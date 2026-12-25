(function () {
  var STAGE = "#141D18";
  var RED = "#E03E3E";
  var GRAY = "#7A8694";
  var GREEN = "#2B4D38";
  var MINT = "#D7F5C8";
  var WHITE = "#F4F7F2";
  var CAR = "#3D4A46";
  var CAR2 = "#2C3834";
  var BATT = "#3E4C48";
  var BLACK = "#15191C";

  function dots() {
    var out = "";
    for (var y = 16; y < 350; y += 20) {
      out += '<path d="M12 ' + y + ' H628" stroke="#24352C" stroke-width="1"/>';
    }
    for (var x = 16; x < 630; x += 20) {
      out += '<path d="M' + x + ' 12 V348" stroke="#24352C" stroke-width="1"/>';
    }
    return out;
  }

  function wrap(inner, label) {
    return '<svg class="js-scene" viewBox="0 0 640 360" role="img" aria-label="' + label + '" focusable="false">' +
      '<rect width="640" height="360" rx="22" fill="' + STAGE + '"/>' + dots() + inner + "</svg>";
  }

  function txt(x, y, text, fill, size, anchor) {
    return '<text x="' + x + '" y="' + y + '" fill="' + (fill || WHITE) + '" font-size="' + (size || 18) +
      '" font-family="Barlow Condensed, Barlow, Arial, sans-serif" font-weight="800" text-anchor="' + (anchor || "middle") + '">' + text + "</text>";
  }

  function car(x, flip, label) {
    var s = flip ? -1 : 1;
    var nose = flip ? x + 18 : x + 168;
    return '<g transform="translate(' + x + ' 0)">' +
      '<ellipse cx="96" cy="248" rx="78" ry="12" fill="#101418"/>' +
      '<path d="M18 196c8-46 28-78 78-86 42-6 78 10 96 42l18 28c8 12 6 28-8 34H28c-14-4-18-12-10-18z" fill="' + CAR + '"/>' +
      '<path d="M52 128c16-22 40-32 68-30 22 2 40 14 52 34H58z" fill="#8FB7C9"/>' +
      '<rect x="28" y="188" width="168" height="28" rx="10" fill="' + CAR2 + '"/>' +
      '<circle cx="58" cy="214" r="22" fill="#11161A"/><circle cx="58" cy="214" r="10" fill="#6B7780"/>' +
      '<circle cx="154" cy="214" r="22" fill="#11161A"/><circle cx="154" cy="214" r="10" fill="#6B7780"/>' +
      '<rect x="' + (flip ? 18 : 176) + '" y="176" width="16" height="10" rx="3" fill="#E8C15A"/>' +
      "</g>" + txt(x + 96, 278, label, WHITE, 16);
  }

  function battery(x, y, title) {
    return '<g>' +
      '<rect x="' + x + '" y="' + (y + 22) + '" width="196" height="156" rx="20" fill="' + BATT + '"/>' +
      '<rect x="' + (x + 12) + '" y="' + (y + 34) + '" width="172" height="22" rx="10" fill="#51625C"/>' +
      '<rect x="' + (x + 34) + '" y="' + y + '" width="42" height="34" rx="10" fill="' + RED + '"/>' +
      '<rect x="' + (x + 120) + '" y="' + y + '" width="42" height="34" rx="10" fill="' + GRAY + '"/>' +
      txt(x + 55, y + 24, "+", WHITE, 24) +
      txt(x + 141, y + 24, "−", WHITE, 24) +
      txt(x + 98, y + 206, title, WHITE, 18) +
      "</g>";
  }

  function post(x, y, kind) {
    return '<circle cx="' + x + '" cy="' + y + '" r="22" fill="' + (kind === "+" ? RED : GRAY) + '"/>' +
      txt(x, y + 8, kind, WHITE, 24);
  }

  function clamp(x, y, color, n) {
    return '<g>' +
      '<rect x="' + (x - 28) + '" y="' + (y - 16) + '" width="56" height="32" rx="10" fill="' + color + '"/>' +
      '<rect x="' + (x - 10) + '" y="' + (y + 12) + '" width="20" height="22" rx="6" fill="' + color + '"/>' +
      '<circle cx="' + (x + 34) + '" cy="' + (y - 28) + '" r="16" fill="' + GREEN + '" stroke="' + MINT + '" stroke-width="3"/>' +
      txt(x + 34, y - 22, String(n), WHITE, 16) +
      "</g>";
  }

  function cable(d, color) {
    return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>';
  }

  function scene1() {
    return wrap(
      car(36, false, "DEAD CAR") +
      car(392, true, "DONOR CAR") +
      txt(320, 168, "GAP", MINT, 20) +
      '<rect x="268" y="188" width="104" height="28" rx="14" fill="' + GREEN + '"/>' +
      txt(320, 208, "PARK", WHITE, 16) +
      txt(320, 318, "ENGINES OFF", WHITE, 18),
      "Two cars parked close with engines off"
    );
  }

  function scene2() {
    return wrap(
      battery(78, 58, "DEAD BATTERY") +
      battery(366, 58, "DONOR BATTERY") +
      '<circle cx="133" cy="74" r="32" fill="none" stroke="' + MINT + '" stroke-width="4"/>' +
      '<circle cx="219" cy="74" r="32" fill="none" stroke="' + MINT + '" stroke-width="4"/>' +
      '<circle cx="421" cy="74" r="32" fill="none" stroke="' + MINT + '" stroke-width="4"/>' +
      '<circle cx="507" cy="74" r="32" fill="none" stroke="' + MINT + '" stroke-width="4"/>' +
      txt(320, 318, "FIND + AND − POSTS", WHITE, 18),
      "Dead and donor batteries with positive and negative posts"
    );
  }

  function batteriesBase() {
    return battery(78, 52, "DEAD BATTERY") + battery(366, 52, "DONOR BATTERY");
  }

  function scene3() {
    return wrap(
      batteriesBase() +
      clamp(133, 68, RED, 1) +
      cable("M133 96 C 120 170, 86 220, 64 268", RED) +
      txt(320, 318, "CLAMP 1 · RED TO DEAD +", WHITE, 18),
      "First red clamp on the dead battery positive post"
    );
  }

  function scene4() {
    return wrap(
      batteriesBase() +
      clamp(133, 68, RED, 1) +
      clamp(421, 68, RED, 2) +
      cable("M133 96 C 190 220, 360 220, 421 96", RED) +
      txt(320, 318, "CLAMP 2 · RED TO DONOR +", WHITE, 18),
      "Red cable connecting both positive posts"
    );
  }

  function scene5() {
    return wrap(
      batteriesBase() +
      clamp(133, 68, RED, 1) +
      clamp(421, 68, RED, 2) +
      clamp(507, 68, BLACK, 3) +
      cable("M133 96 C 190 220, 360 220, 421 96", RED) +
      cable("M507 96 C 548 160, 566 220, 552 268", "#2A3136") +
      txt(320, 318, "CLAMP 3 · BLACK TO DONOR −", WHITE, 18),
      "Black clamp on the donor battery negative post"
    );
  }

  function scene6() {
    return wrap(
      batteriesBase() +
      clamp(133, 68, RED, 1) +
      clamp(421, 68, RED, 2) +
      clamp(507, 68, BLACK, 3) +
      cable("M133 96 C 190 220, 360 220, 421 96", RED) +
      cable("M507 96 C 590 150, 600 230, 560 300", "#2A3136") +
      '<rect x="430" y="292" width="120" height="36" rx="10" fill="#8A939C"/>' +
      '<rect x="442" y="300" width="96" height="20" rx="6" fill="#D5DDE3"/>' +
      txt(490, 315, "GROUND", "#141D18", 13) +
      clamp(560, 286, BLACK, 4) +
      txt(248, 42, "EMPTY", MINT, 14) +
      txt(250, 348, "CLAMP 4 · BLACK TO BARE METAL", WHITE, 16),
      "Black clamp on unpainted metal, dead negative post empty"
    );
  }

  function scene7() {
    return wrap(
      batteriesBase() +
      clamp(133, 68, RED, 1) +
      clamp(421, 68, RED, 2) +
      clamp(507, 68, BLACK, 3) +
      cable("M133 96 C 190 220, 360 220, 421 96", RED) +
      cable("M507 96 C 590 150, 600 230, 560 300", "#2A3136") +
      '<rect x="430" y="292" width="120" height="36" rx="10" fill="#8A939C"/>' +
      clamp(560, 286, BLACK, 4) +
      '<circle cx="320" cy="168" r="28" fill="' + GREEN + '"/>' +
      txt(320, 174, "RUN", WHITE, 16) +
      cable("M366 150 C 330 150, 300 150, 274 150", MINT) +
      txt(320, 330, "DONOR RUNNING · THEN START DEAD CAR", WHITE, 16),
      "Donor car running and sending charge to the dead battery"
    );
  }

  function scene8() {
    return wrap(
      batteriesBase() +
      '<rect x="118" y="248" width="100" height="36" rx="10" fill="#8A939C"/>' +
      txt(168, 272, "GROUND", WHITE, 14) +
      '<g>' +
      '<circle cx="150" cy="300" r="18" fill="' + GREEN + '"/>' + txt(150, 306, "4", WHITE, 16) +
      '<circle cx="230" cy="300" r="18" fill="' + GREEN + '"/>' + txt(230, 306, "3", WHITE, 16) +
      '<circle cx="310" cy="300" r="18" fill="' + GREEN + '"/>' + txt(310, 306, "2", WHITE, 16) +
      '<circle cx="390" cy="300" r="18" fill="' + GREEN + '"/>' + txt(390, 306, "1", WHITE, 16) +
      "</g>" +
      txt(190, 306, "→", MINT, 20) +
      txt(270, 306, "→", MINT, 20) +
      txt(350, 306, "→", MINT, 20) +
      txt(320, 48, "REMOVE 4 → 3 → 2 → 1", WHITE, 20),
      "Remove clamps in reverse order 4 to 1"
    );
  }

  var SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8];

  window.TFAJumpScenes = {
    render: function (step) {
      var fn = SCENES[Math.max(0, Math.min(7, step - 1))];
      return fn();
    }
  };
})();
