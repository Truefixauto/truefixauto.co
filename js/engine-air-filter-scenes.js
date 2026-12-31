(function () {
  var K = window.TFASceneKit;

  function extraDefs() {
    return "<defs>" +
      '<linearGradient id="afBox" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A444C"/><stop offset="0.45" stop-color="#232B31"/><stop offset="1" stop-color="#141A1E"/></linearGradient>' +
      '<linearGradient id="afLid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A5560"/><stop offset="1" stop-color="#2A3238"/></linearGradient>' +
      '<linearGradient id="afHose" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5A656E"/><stop offset="0.5" stop-color="#2C343A"/><stop offset="1" stop-color="#1A2024"/></linearGradient>' +
      '<linearGradient id="afPaper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0E2C0"/><stop offset="1" stop-color="#D2BE96"/></linearGradient>' +
      '<linearGradient id="afDirty" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A89068"/><stop offset="1" stop-color="#6E5A3C"/></linearGradient>' +
      '<linearGradient id="afClip" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8EEF2"/><stop offset="1" stop-color="#7A868F"/></linearGradient>' +
      "</defs>";
  }

  function hose(x, y, len) {
    var out = '<path d="M' + x + " " + y + " C" + (x + len * 0.35) + " " + (y - 18) + " " + (x + len * 0.7) + " " + (y + 16) + " " + (x + len) + " " + y + '" fill="none" stroke="url(#afHose)" stroke-width="28" stroke-linecap="round"/>';
    for (var i = 0; i < 9; i++) {
      var t = i / 8;
      var hx = x + len * t;
      var hy = y + Math.sin(t * Math.PI) * 8 - 4;
      out += '<ellipse cx="' + hx + '" cy="' + hy + '" rx="5" ry="15" fill="none" stroke="#8A939C" stroke-width="2" opacity="0.7"/>';
    }
    out += '<rect x="' + (x + len - 8) + '" y="' + (y - 16) + '" width="14" height="32" rx="3" fill="#C5CED6" stroke="#4A5560" stroke-width="1.5"/>';
    return out;
  }

  function clip(x, y, open) {
    var rot = open ? -52 : 8;
    return '<g transform="translate(' + x + " " + y + ") rotate(" + rot + ')">' +
      '<path d="M-11 8 C -12 -10, 12 -10, 11 8" fill="none" stroke="url(#afClip)" stroke-width="4.5" stroke-linecap="round"/>' +
      '<path d="M-8 6 H8" stroke="#5C6870" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="0" cy="-12" r="3.2" fill="#E8EEF2" stroke="#3A444C" stroke-width="1"/>' +
      '<path d="M-3 10 L0 16 L3 10" fill="#8A939C"/>' +
      "</g>";
  }

  function panelFilter(x, y, w, h, dirty) {
    var paper = dirty ? "url(#afDirty)" : "url(#afPaper)";
    var pleat = dirty ? "#5A4630" : "#B79A68";
    var out = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="#1A2228"/>';
    out += '<rect x="' + (x + 7) + '" y="' + (y + 7) + '" width="' + (w - 14) + '" height="' + (h - 14) + '" rx="3" fill="' + paper + '"/>';
    var n = Math.max(12, Math.round(w / 11));
    for (var i = 0; i < n; i++) {
      var px = x + 14 + i * ((w - 28) / (n - 1));
      out += '<path d="M' + px + " " + (y + 12) + " L" + (px + 3) + " " + (y + h / 2) + " L" + px + " " + (y + h - 12) + '" fill="none" stroke="' + pleat + '" stroke-width="1.8"/>';
    }
    out += '<rect x="' + (x + 3) + '" y="' + (y + 3) + '" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="5" fill="none" stroke="#3A2A1C" stroke-width="5"/>';
    out += '<path d="M' + (x + w - 22) + " " + (y + 10) + " h12 v10 h-12 z" + '" fill="#2A3238"/>';
    if (dirty) {
      out += '<ellipse cx="' + (x + w * 0.3) + '" cy="' + (y + h * 0.4) + '" rx="16" ry="10" fill="#4A3824" opacity="0.55"/>';
      out += '<ellipse cx="' + (x + w * 0.62) + '" cy="' + (y + h * 0.58) + '" rx="20" ry="12" fill="#3A2C1C" opacity="0.5"/>';
      out += '<path d="M' + (x + 28) + " " + (y + h - 28) + " q14 -16 26 -2" + '" fill="#6A8A3A"/>';
      out += '<circle cx="' + (x + w * 0.48) + '" cy="' + (y + 28) + '" r="3" fill="#C4B08A"/>';
    }
    return out;
  }

  function airbox(x, y, open, filter) {
    var out = extraDefs();
    out += '<ellipse cx="' + (x + 130) + '" cy="' + (y + 196) + '" rx="128" ry="12" fill="#0C1012" opacity="0.55"/>';
    out += '<path d="M' + x + " " + (y + 58) + " L" + (x + 18) + " " + (y + 42) + " H" + (x + 214) + " L" + (x + 236) + " " + (y + 58) + " V" + (y + 176) + " H" + x + ' Z" fill="url(#afBox)" stroke="#6A7580" stroke-width="3"/>';
    for (var r = 0; r < 6; r++) {
      out += '<path d="M' + (x + 16) + " " + (y + 78 + r * 16) + " H" + (x + 220) + '" stroke="#4A5560" stroke-width="2" opacity="0.55"/>';
    }
    out += hose(x + 236, y + 112, 92);
    if (open) {
      out += '<path d="M' + (x + 8) + " " + (y + 52) + " L" + (x + 36) + " " + (y - 8) + " H" + (x + 214) + " L" + (x + 228) + " " + (y + 52) + '" fill="url(#afLid)" stroke="#8A939C" stroke-width="2.5"/>';
      for (var lr = 0; lr < 4; lr++) {
        out += '<path d="M' + (x + 48) + " " + (y + 6 + lr * 10) + " H" + (x + 200) + '" stroke="#5A656E" stroke-width="2"/>';
      }
      out += '<rect x="' + (x + 22) + '" y="' + (y + 68) + '" width="192" height="92" rx="6" fill="#0E1418"/>';
      if (filter !== "empty") out += panelFilter(x + 34, y + 76, 168, 76, filter !== "clean");
      out += clip(x + 18, y + 64, true);
      out += clip(x + 218, y + 64, true);
    } else {
      out += '<path d="M' + (x + 6) + " " + (y + 58) + " L" + (x + 22) + " " + (y + 18) + " H" + (x + 214) + " L" + (x + 230) + " " + (y + 58) + '" fill="url(#afLid)" stroke="#8A939C" stroke-width="2.5"/>';
      for (var cr = 0; cr < 4; cr++) {
        out += '<path d="M' + (x + 40) + " " + (y + 28 + cr * 7) + " H" + (x + 196) + '" stroke="#5A656E" stroke-width="2"/>';
      }
      out += clip(x + 28, y + 62, false);
      out += clip(x + 208, y + 62, false);
    }
    out += clip(x + 28, y + 168, false);
    out += clip(x + 208, y + 168, false);
    return out;
  }

  function shopRag(x, y) {
    return '<g transform="translate(' + x + " " + y + ') rotate(-12)">' +
      '<rect x="0" y="8" width="92" height="58" rx="4" fill="#E7DCC4" stroke="#B7A88C" stroke-width="2"/>' +
      '<path d="M8 22 H84 M8 36 H84 M8 50 H84" stroke="#CDBFA6" stroke-width="2"/>' +
      '<path d="M0 8 H92 V22 H58 L46 8" fill="#D9CCB2" stroke="#B7A88C" stroke-width="1.5"/>' +
      '<path d="M70 50 L92 66 L78 66 L62 52" fill="#D9CCB2" stroke="#B7A88C" stroke-width="1.4"/>' +
      "</g>";
  }

  function scene1() {
    return K.wrap(
      K.road(278) +
      K.carSide(18, 78, {}) +
      K.parkBrake(448, 176) +
      K.txt(320, 40, "PARK LEVEL  ·  PARKING BRAKE SET", K.MINT, 18) +
      K.txt(320, 336, "OPEN THE AIRBOX ONLY WITH THE ENGINE OFF", K.WHITE, 15),
      "Car parked with the engine off and the parking brake set before an air filter swap"
    );
  }

  function scene2() {
    return K.wrap(
      extraDefs() +
      K.hoodBay({ hideBattery: true, hideEngineLabel: true }) +
      '<g transform="translate(348 92) scale(0.72)">' + airbox(0, 0, false) + "</g>" +
      K.txt(248, 168, "ENGINE", K.MINT, 12) +
      K.txt(320, 40, "FIND THE RIBBED INTAKE AIRBOX", K.MINT, 18) +
      K.txt(320, 338, "TRACE THE CORRUGATED HOSE BACK FROM THE ENGINE", K.WHITE, 14),
      "Open engine bay with a ribbed airbox, metal clips, and a corrugated intake hose"
    );
  }

  function scene3() {
    return K.wrap(
      airbox(70, 70, false) +
      clip(430, 120, true) +
      clip(500, 120, false) +
      K.txt(430, 168, "OPEN", K.AMBER, 14) +
      K.txt(500, 168, "SHUT", K.MINT, 14) +
      K.txt(320, 40, "FLIP THE SPRING CLIPS OFF THE LID", K.MINT, 18) +
      K.txt(320, 336, "DO NOT PRY A LID THAT WILL NOT OPEN", K.WHITE, 15),
      "Ribbed airbox lid with spring clips, one clip flipped open"
    );
  }

  function scene4() {
    return K.wrap(
      airbox(28, 72, true, "empty") +
      panelFilter(390, 96, 200, 118, true) +
      K.arrow(360, 150, 382, 150, K.AMBER, 4) +
      K.txt(490, 240, "RUBBER SEAL", K.AMBER, 14) +
      K.txt(490, 260, "AND CORNER NOTCH", K.WHITE, 13) +
      K.txt(320, 40, "LIFT THE OLD FILTER STRAIGHT OUT", K.MINT, 18) +
      K.txt(320, 336, "THE NEW FILTER GOES IN THE SAME WAY", K.WHITE, 15),
      "Open ribbed airbox with a dusty pleated filter lifted out"
    );
  }

  function scene5() {
    return K.wrap(
      airbox(36, 68, true, "empty") +
      '<ellipse cx="150" cy="168" rx="14" ry="8" fill="#6A5438"/>' +
      '<path d="M188 150 q16 -18 30 0 q-8 14 -22 10" fill="#6A8A3A"/>' +
      '<circle cx="230" cy="176" r="4" fill="#C4B08A"/>' +
      shopRag(400, 118) +
      K.arrow(392, 168, 300, 168, K.MINT, 4) +
      K.txt(320, 40, "WIPE LEAVES AND GRIT FROM THE TRAY", K.MINT, 17) +
      K.txt(320, 336, "KEEP DEBRIS OUT OF THE HOSE TO THE ENGINE", K.WHITE, 14),
      "Open airbox tray with leaves and grit, and a folded shop rag"
    );
  }

  function scene6() {
    return K.wrap(
      airbox(28, 70, true, "clean") +
      panelFilter(400, 108, 188, 112, false) +
      K.txt(494, 246, "SAME SIZE", K.MINT, 14) +
      K.txt(320, 40, "SEAT THE NEW FILTER FLAT IN THE TRAY", K.MINT, 18) +
      K.txt(320, 336, "A RAISED CORNER LETS UNFILTERED AIR PAST", K.AMBER, 14),
      "Clean pleated engine air filter seated in the ribbed airbox"
    );
  }

  function scene7() {
    return K.wrap(
      extraDefs() +
      K.hoodBay({ hideBattery: true }) +
      '<g transform="translate(348 96) scale(0.72)">' + airbox(0, 0, false) + "</g>" +
      K.txt(320, 40, "CLOSE EVERY CLIP AND START THE ENGINE", K.MINT, 17) +
      K.txt(320, 338, "A WHISTLE AT THE BOX MEANS RESEAT THE LID", K.WHITE, 14),
      "Closed ribbed airbox with clips shut and the corrugated hose attached"
    );
  }

  var SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7];
  window.TFAGuideScenes = {
    render: function (step) {
      return SCENES[Math.max(0, Math.min(6, step - 1))]();
    }
  };
})();
