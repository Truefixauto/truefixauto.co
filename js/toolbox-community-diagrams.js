(function () {
  var GREEN = "#3f7a32";
  var GREEN2 = "#5fa84e";
  var RED = "#e05252";
  var AMBER = "#e5a93c";
  var WHITE = "#f4f7f2";
  var MUTED = "#9aab96";
  var SLATE = "#121814";

  function svgWrap(inner, label) {
    return '<svg class="tb-diagram-svg" viewBox="0 0 360 176" role="img" aria-label="' + label + '" focusable="false">' +
      '<rect width="360" height="176" rx="12" fill="' + SLATE + '"/>' + inner + "</svg>";
  }

  function label(x, y, text, fill, size) {
    return '<text x="' + x + '" y="' + y + '" fill="' + (fill || WHITE) + '" font-size="' + (size || 11) + '" font-family="Barlow, Arial, sans-serif" font-weight="700" text-anchor="middle">' + text + "</text>";
  }

  function jumpDiagram(step) {
    var deadPlus = step === 3 || step === 8;
    var helpPlus = step === 4 || step === 8;
    var helpMinus = step === 5 || step === 8;
    var ground = step === 6 || step === 8;
    var posts = step === 2;
    var park = step === 1;
    var run = step === 7;
    var inner = "";
    inner += '<rect x="18" y="28" width="132" height="78" rx="10" fill="#1a2420" stroke="' + (park ? GREEN2 : "#3a4a3c") + '" stroke-width="2"/>';
    inner += '<rect x="210" y="28" width="132" height="78" rx="10" fill="#1a2420" stroke="' + (park ? GREEN2 : "#3a4a3c") + '" stroke-width="2"/>';
    inner += label(84, 22, "DEAD CAR", WHITE, 11);
    inner += label(276, 22, "HELPER CAR", WHITE, 11);
    inner += label(180, 70, "GAP", MUTED, 10);
    inner += '<rect x="36" y="46" width="96" height="42" rx="6" fill="#0d120f" stroke="#d7e8c8" stroke-width="1.6"/>';
    inner += '<rect x="228" y="46" width="96" height="42" rx="6" fill="#0d120f" stroke="#d7e8c8" stroke-width="1.6"/>';
    inner += '<circle cx="58" cy="67" r="11" fill="' + (deadPlus || posts ? RED : "#5a2424") + '" stroke="' + (deadPlus ? GREEN2 : RED) + '" stroke-width="' + (deadPlus ? 3 : 1.5) + '"/>';
    inner += label(58, 71, "+", WHITE, 13);
    inner += '<circle cx="110" cy="67" r="11" fill="#2a2f2c" stroke="' + (posts ? WHITE : MUTED) + '" stroke-width="1.5"/>';
    inner += label(110, 71, "−", WHITE, 13);
    inner += '<circle cx="250" cy="67" r="11" fill="' + (helpPlus || posts ? RED : "#5a2424") + '" stroke="' + (helpPlus ? GREEN2 : RED) + '" stroke-width="' + (helpPlus ? 3 : 1.5) + '"/>';
    inner += label(250, 71, "+", WHITE, 13);
    inner += '<circle cx="302" cy="67" r="11" fill="' + (helpMinus ? "#1d1d1d" : "#2a2f2c") + '" stroke="' + (helpMinus ? GREEN2 : WHITE) + '" stroke-width="' + (helpMinus ? 3 : 1.5) + '"/>';
    inner += label(302, 71, "−", WHITE, 13);
    inner += label(58, 100, "1  +", deadPlus ? GREEN2 : MUTED, 10);
    inner += label(250, 100, "2  +", helpPlus ? GREEN2 : MUTED, 10);
    inner += label(302, 100, "3  −", helpMinus ? GREEN2 : MUTED, 10);
    inner += '<rect x="36" y="118" width="70" height="22" rx="6" fill="#243028" stroke="' + (ground ? GREEN2 : "#4b5c4e") + '" stroke-width="' + (ground ? 3 : 1.4) + '"/>';
    inner += label(71, 133, "4 GROUND", ground ? GREEN2 : WHITE, 10);
    inner += '<circle cx="128" cy="129" r="12" fill="none" stroke="' + RED + '" stroke-width="2.4"/>';
    inner += '<path d="M121 122l14 14M135 122l-14 14" stroke="' + RED + '" stroke-width="2.4" stroke-linecap="round"/>';
    inner += label(128, 156, "NO dead −", RED, 10);
    if (deadPlus) inner += '<path d="M58 56 C 90 18, 210 18, 250 56" fill="none" stroke="' + RED + '" stroke-width="3"/>';
    if (helpMinus) inner += '<path d="M302 78 C 280 112, 120 150, 71 140" fill="none" stroke="#d7e8c8" stroke-width="3"/>';
    if (run) {
      inner += label(180, 128, "HELPER RUNNING", GREEN2, 12);
      inner += label(180, 146, "WAIT, THEN START", AMBER, 11);
    } else if (step === 8) {
      inner += label(230, 128, "REMOVE 4 → 3 → 2 → 1", AMBER, 11);
    } else if (park) {
      inner += label(180, 150, "ENGINES OFF · BRAKES SET", GREEN2, 11);
    } else if (posts) {
      inner += label(180, 150, "FIND + AND − POSTS", GREEN2, 11);
    } else if (ground) {
      inner += label(230, 150, "BARE METAL, AWAY FROM BATTERY", GREEN2, 10);
    }
    return svgWrap(inner, "Jump-start cable order diagram");
  }

  function flatDiagram(step) {
    var inner = "";
    inner += '<rect x="28" y="36" width="150" height="78" rx="16" fill="#1a2420" stroke="' + GREEN + '" stroke-width="2"/>';
    inner += '<circle cx="58" cy="118" r="16" fill="#0d120f" stroke="' + (step === 1 || step === 4 ? AMBER : WHITE) + '" stroke-width="3"/>';
    inner += '<circle cx="148" cy="118" r="16" fill="#0d120f" stroke="' + WHITE + '" stroke-width="3"/>';
    inner += label(103, 70, "LEVEL GROUND", WHITE, 11);
    if (step === 1) {
      inner += label(250, 58, "HAZARDS ON", AMBER, 12);
      inner += label(250, 78, "PARK BRAKE", GREEN2, 12);
      inner += label(250, 98, "OFF THE ROAD", WHITE, 11);
    } else if (step === 2) {
      inner += label(250, 70, "STAND ON", WHITE, 12);
      inner += label(250, 90, "SHOULDER SIDE", GREEN2, 12);
    } else if (step === 3) {
      inner += '<circle cx="268" cy="78" r="28" fill="none" stroke="' + GREEN2 + '" stroke-width="4"/>';
      inner += label(268, 82, "SPARE", WHITE, 11);
      inner += label(268, 128, "CHECK AIR FIRST", AMBER, 11);
    } else if (step === 4) {
      inner += label(250, 62, "¼ TURN", AMBER, 14);
      inner += label(250, 84, "TIRE STILL", WHITE, 11);
      inner += label(250, 102, "ON THE GROUND", WHITE, 11);
    } else if (step === 5) {
      inner += '<rect x="78" y="108" width="50" height="10" rx="2" fill="' + GREEN2 + '"/>';
      inner += label(103, 150, "JACK ON LIFT POINT", GREEN2, 11);
      inner += label(250, 78, "NEVER CRAWL", RED, 12);
      inner += label(250, 98, "UNDER THE CAR", RED, 12);
    } else if (step === 6) {
      inner += label(250, 70, "START NUTS", WHITE, 12);
      inner += label(250, 90, "BY HAND", GREEN2, 12);
    } else if (step === 7) {
      var pts = [[268, 48], [300, 72], [288, 112], [248, 112], [236, 72]];
      var order = [0, 2, 4, 1, 3];
      inner += '<circle cx="268" cy="82" r="40" fill="#0d120f" stroke="' + WHITE + '" stroke-width="2"/>';
      pts.forEach(function (p, i) {
        inner += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8" fill="' + GREEN + '"/>';
        inner += label(p[0], p[1] + 4, String(i + 1), WHITE, 10);
      });
      inner += '<path d="M' + order.map(function (idx) {
        return pts[idx][0] + " " + pts[idx][1];
      }).join(" L") + '" fill="none" stroke="' + AMBER + '" stroke-width="2"/>';
      inner += label(268, 150, "STAR 1-2-3-4-5", AMBER, 11);
    } else {
      inner += label(250, 62, "COMPACT SPARE", AMBER, 12);
      inner += label(250, 82, "NOT A HIGHWAY", WHITE, 11);
      inner += label(250, 100, "TIRE", WHITE, 11);
      inner += label(250, 128, "DRIVE GENTLY", GREEN2, 12);
    }
    return svgWrap(inner, "Flat tire step diagram");
  }

  function oilDiagram(step) {
    var inner = "";
    inner += '<rect x="24" y="40" width="150" height="70" rx="10" fill="#1a2420" stroke="' + GREEN + '" stroke-width="2"/>';
    inner += label(99, 68, "ENGINE", WHITE, 12);
    inner += label(99, 88, step === 1 ? "OFF · LEVEL" : "BAY", step === 1 ? GREEN2 : MUTED, 11);
    inner += '<rect x="214" y="28" width="18" height="118" rx="8" fill="#2a2416" stroke="' + WHITE + '" stroke-width="2"/>';
    inner += '<rect x="218" y="78" width="10" height="28" fill="' + (step >= 4 ? AMBER : "#5a4a22") + '"/>';
    inner += '<path d="M214 78h18M214 106h18" stroke="' + WHITE + '" stroke-width="1.6"/>';
    inner += label(248, 82, "FULL", WHITE, 10);
    inner += label(248, 110, "ADD", WHITE, 10);
    inner += '<rect x="216" y="78" width="14" height="28" fill="none" stroke="' + GREEN2 + '" stroke-width="1.4" stroke-dasharray="2 2"/>';
    if (step === 2) inner += label(99, 140, "PULL THE DIPSTICK", GREEN2, 11);
    if (step === 3) inner += label(99, 140, "WIPE THE STICK CLEAN", GREEN2, 11);
    if (step === 4) inner += label(99, 140, "SEAT THE STICK FULLY", GREEN2, 11);
    if (step === 5) inner += label(99, 140, "READ ADD TO FULL", GREEN2, 11);
    if (step === 6) {
      inner += '<circle cx="99" cy="132" r="10" fill="' + AMBER + '"/>';
      inner += label(99, 156, "HEALTHY AMBER", AMBER, 11);
      inner += label(300, 140, "MILKY = STOP", RED, 11);
    }
    if (step === 7) inner += label(99, 140, "ADD A LITTLE AT A TIME", GREEN2, 11);
    if (step === 1) inner += label(99, 140, "PARK LEVEL, ENGINE OFF", GREEN2, 11);
    return svgWrap(inner, "Engine oil dipstick diagram");
  }

  function psiDiagram(step) {
    var inner = "";
    inner += '<rect x="22" y="34" width="120" height="100" rx="8" fill="#1a2420" stroke="' + GREEN + '" stroke-width="2"/>';
    inner += '<rect x="36" y="50" width="92" height="52" rx="4" fill="#0d120f" stroke="' + (step === 2 ? GREEN2 : WHITE) + '" stroke-width="' + (step === 2 ? 3 : 1.5) + '"/>';
    inner += label(82, 72, "DOOR JAMB", WHITE, 11);
    inner += label(82, 90, "PSI STICKER", GREEN2, 11);
    inner += '<circle cx="230" cy="86" r="42" fill="#0d120f" stroke="' + WHITE + '" stroke-width="3"/>';
    inner += '<circle cx="230" cy="86" r="28" fill="none" stroke="' + (step === 1 ? AMBER : GREEN2) + '" stroke-width="3"/>';
    inner += label(230, 90, step === 1 ? "COLD" : "TIRE", WHITE, 12);
    if (step === 2) {
      inner += label(300, 48, "NOT SIDEWALL", RED, 11);
      inner += label(300, 66, "MAX NUMBER", RED, 11);
    }
    if (step === 3) inner += label(230, 150, "UNSCREW THE VALVE CAP", GREEN2, 11);
    if (step === 4) {
      inner += '<rect x="292" y="78" width="18" height="36" rx="4" fill="' + GREEN + '"/>';
      inner += label(301, 132, "GAUGE", WHITE, 10);
      inner += label(230, 150, "PRESS STRAIGHT ON STEM", GREEN2, 11);
    }
    if (step === 5) inner += label(230, 150, "MATCH THE JAMB PSI", GREEN2, 11);
    if (step === 6) inner += label(230, 150, "ADD AIR, THEN RECHECK", AMBER, 11);
    if (step === 7) inner += label(230, 150, "CAP ON · REPEAT TIRES", GREEN2, 11);
    if (step === 1) inner += label(82, 150, "CHECK BEFORE DRIVING", AMBER, 10);
    return svgWrap(inner, "Tire pressure check diagram");
  }

  function checklistDiagram(step) {
    var inner = "";
    inner += '<rect x="70" y="28" width="220" height="120" rx="28" fill="#1a2420" stroke="' + GREEN + '" stroke-width="2"/>';
    inner += '<rect x="96" y="44" width="70" height="40" rx="6" fill="#0d120f" stroke="' + (step <= 3 ? GREEN2 : MUTED) + '" stroke-width="' + (step <= 3 ? 3 : 1.4) + '"/>';
    inner += label(131, 68, "HOOD", WHITE, 11);
    inner += '<circle cx="250" cy="64" r="16" fill="#0d120f" stroke="' + (step === 4 || step === 5 ? AMBER : MUTED) + '" stroke-width="' + (step === 4 || step === 5 ? 3 : 1.4) + '"/>';
    inner += label(250, 68, "DASH", WHITE, 9);
    inner += '<rect x="214" y="96" width="52" height="34" rx="6" fill="#0d120f" stroke="' + (step === 6 || step === 7 ? GREEN2 : MUTED) + '" stroke-width="' + (step === 6 || step === 7 ? 3 : 1.4) + '"/>';
    inner += label(240, 117, "TRUNK", WHITE, 10);
    inner += '<rect x="96" y="96" width="70" height="34" rx="6" fill="#0d120f" stroke="' + (step === 8 ? GREEN2 : MUTED) + '" stroke-width="' + (step === 8 ? 3 : 1.4) + '"/>';
    inner += label(131, 117, "PAPERS", WHITE, 10);
    var captions = [
      "VIN PLATE / DOOR JAMB",
      "RECALL CHECK ON THAT VIN",
      "MAINTENANCE DUE",
      "DASH WARNING LIGHTS",
      "SAFE TO DRIVE CHECK",
      "SPARE OR TIRE REPAIR KIT",
      "COLD PSI ON DOOR JAMB",
      "REGISTRATION + INSURANCE"
    ];
    inner += label(180, 166, captions[step - 1] || "FIRST-CAR CHECK", GREEN2, 11);
    return svgWrap(inner, "First-car checkpoint diagram");
  }

  window.TFACommunityDiagrams = {
    render: function (guide, step) {
      if (guide === "jump") return jumpDiagram(step);
      if (guide === "flat") return flatDiagram(step);
      if (guide === "oil") return oilDiagram(step);
      if (guide === "psi") return psiDiagram(step);
      return checklistDiagram(step);
    }
  };
})();
