(function () {
  var K = window.TFASceneKit;

  function extraDefs() {
    return "<defs>" +
      '<linearGradient id="cfDash" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A5852"/><stop offset="1" stop-color="#2A3430"/></linearGradient>' +
      '<linearGradient id="cfDoor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A4440"/><stop offset="1" stop-color="#232B28"/></linearGradient>' +
      '<linearGradient id="cfPaper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8DFCC"/><stop offset="1" stop-color="#CDBFA6"/></linearGradient>' +
      '<linearGradient id="cfDirty" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A7B62"/><stop offset="1" stop-color="#5C5142"/></linearGradient>' +
      "</defs>";
  }

  function cabinFilter(x, y, w, h, dirty) {
    var paper = dirty ? "url(#cfDirty)" : "url(#cfPaper)";
    var pleat = dirty ? "#4A4034" : "#A89878";
    var out = extraDefs();
    out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5" fill="#1C2428" stroke="#6A7580" stroke-width="2.5"/>';
    out += '<rect x="' + (x + 8) + '" y="' + (y + 8) + '" width="' + (w - 16) + '" height="' + (h - 16) + '" rx="2" fill="' + paper + '"/>';
    var n = Math.max(14, Math.round(w / 10));
    for (var i = 0; i < n; i++) {
      var px = x + 14 + i * ((w - 28) / (n - 1));
      out += '<path d="M' + px + " " + (y + 12) + " L" + (px + 2.5) + " " + (y + h / 2) + " L" + px + " " + (y + h - 12) + '" fill="none" stroke="' + pleat + '" stroke-width="1.6"/>';
    }
    out += '<rect x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + (w - 8) + '" height="' + (h - 8) + '" rx="4" fill="none" stroke="#2A3230" stroke-width="4"/>';
    out += '<path d="M' + (x + w - 36) + " " + (y + h / 2) + " H" + (x + w - 16) + '" stroke="' + K.AMBER + '" stroke-width="3" stroke-linecap="round"/>';
    out += '<path d="M' + (x + w - 22) + " " + (y + h / 2 - 7) + " L" + (x + w - 12) + " " + (y + h / 2) + " L" + (x + w - 22) + " " + (y + h / 2 + 7) + '" fill="' + K.AMBER + '"/>';
    if (dirty) {
      out += '<path d="M' + (x + 28) + " " + (y + 26) + " q12 -14 24 0 q-6 12 -18 8" + '" fill="#6A8A3A"/>';
      out += '<ellipse cx="' + (x + w * 0.55) + '" cy="' + (y + h * 0.62) + '" rx="18" ry="10" fill="#3E3428" opacity="0.55"/>';
    }
    return out;
  }

  function cabin(dropped) {
    var out = extraDefs();
    out += '<path d="M36 58 H604 V300 H36 Z" fill="url(#cfDash)" stroke="#6A7A74" stroke-width="3"/>';
    out += '<path d="M56 78 H300 V168 H56 Z" fill="#7EABC0" opacity="0.45"/>';
    out += '<rect x="330" y="86" width="70" height="18" rx="4" fill="#1A2220"/>';
    out += '<rect x="414" y="86" width="70" height="18" rx="4" fill="#1A2220"/>';
    out += '<circle cx="540" cy="128" r="28" fill="#1A2220" stroke="#8A939C" stroke-width="3"/>';
    out += '<path d="M540 128 L558 112" stroke="' + K.AMBER + '" stroke-width="3" stroke-linecap="round"/>';
    if (dropped) {
      out += '<path d="M78 176 H292 L278 292 H92 Z" fill="url(#cfDoor)" stroke="#8A939C" stroke-width="2.5"/>';
      out += '<rect x="150" y="214" width="56" height="10" rx="3" fill="#C5CED6"/>';
      out += '<rect x="96" y="168" width="188" height="78" rx="4" fill="#0E1416" stroke="#6A7580" stroke-width="2"/>';
      out += cabinFilter(112, 180, 156, 54, true);
    } else {
      out += '<rect x="78" y="176" width="214" height="96" rx="8" fill="url(#cfDoor)" stroke="#8A939C" stroke-width="2.5"/>';
      out += '<rect x="156" y="214" width="58" height="12" rx="3" fill="#C5CED6"/>';
    }
    return out;
  }

  function shopRag(x, y) {
    return '<g transform="translate(' + x + " " + y + ') rotate(-12)">' +
      '<rect x="0" y="8" width="92" height="58" rx="4" fill="#E7DCC4" stroke="#B7A88C" stroke-width="2"/>' +
      '<path d="M8 22 H84 M8 36 H84 M8 50 H84" stroke="#CDBFA6" stroke-width="2"/>' +
      '<path d="M0 8 H92 V22 H58 L46 8" fill="#D9CCB2" stroke="#B7A88C" stroke-width="1.5"/>' +
      "</g>";
  }

  function scene1() {
    return K.wrap(
      cabin(false) +
      cabinFilter(360, 176, 200, 88, false) +
      K.txt(320, 40, "MOST CABIN FILTERS SIT BEHIND THE GLOVE BOX", K.MINT, 16) +
      K.txt(320, 336, "CHECK THE OWNER'S MANUAL IF THE DOOR IS NOT THERE", K.WHITE, 13),
      "Passenger dash with a closed glove box and a cabin air filter beside it"
    );
  }

  function scene2() {
    return K.wrap(
      cabin(true) +
      K.txt(320, 40, "DROP THE GLOVE BOX AND FIND THE FILTER SLOT", K.MINT, 16) +
      K.txt(320, 336, "ENGINE OFF BEFORE YOU OPEN THE HOUSING", K.WHITE, 15),
      "Glove box dropped down, showing the cabin filter slot behind it"
    );
  }

  function scene3() {
    return K.wrap(
      cabin(true) +
      '<rect x="330" y="176" width="150" height="96" rx="6" fill="#2C3834" stroke="#C5CED6" stroke-width="2"/>' +
      '<rect x="372" y="214" width="66" height="12" rx="3" fill="#8A939C"/>' +
      K.txt(320, 40, "UNCLIP THE FILTER DOOR", K.MINT, 20) +
      K.txt(320, 336, "DO NOT FORCE THE PLASTIC TABS", K.WHITE, 15),
      "Dropped glove box with the cabin filter door unclipped beside the slot"
    );
  }

  function scene4() {
    return K.wrap(
      cabinFilter(48, 96, 250, 128, true) +
      cabinFilter(342, 96, 250, 128, false) +
      K.txt(173, 252, "OLD", K.RED, 16) +
      K.txt(467, 252, "NEW  ·  SAME SIZE", K.MINT, 16) +
      K.txt(320, 40, "SLIDE THE OLD FILTER OUT", K.MINT, 20) +
      K.txt(320, 336, "THE AIRFLOW ARROW SHOWS WHICH WAY IT SAT", K.WHITE, 14),
      "Dirty cabin filter beside a new filter with airflow arrows"
    );
  }

  function scene5() {
    return K.wrap(
      extraDefs() +
      '<rect x="48" y="78" width="340" height="190" rx="10" fill="#12181A" stroke="#6A7580" stroke-width="3"/>' +
      '<path d="M96 140 q18 -20 34 0 q-8 16 -24 12" fill="#6A8A3A"/>' +
      '<ellipse cx="190" cy="188" rx="16" ry="9" fill="#5C5142"/>' +
      '<circle cx="250" cy="150" r="5" fill="#C4B08A"/>' +
      shopRag(430, 128) +
      K.arrow(420, 176, 340, 176, K.MINT, 4) +
      K.txt(320, 40, "WIPE LEAVES AND DUST FROM THE SLOT", K.MINT, 17) +
      K.txt(320, 336, "A CLEAN SLOT LETS THE NEW FILTER SEAL", K.WHITE, 15),
      "Empty cabin filter slot with leaves and dust, and a folded shop rag"
    );
  }

  function scene6() {
    return K.wrap(
      extraDefs() +
      '<rect x="48" y="86" width="360" height="180" rx="10" fill="#12181A" stroke="#6A7580" stroke-width="3"/>' +
      cabinFilter(78, 118, 300, 116, false) +
      K.arrow(430, 176, 520, 176, K.AMBER, 5) +
      K.txt(548, 182, "AIR", K.AMBER, 14) +
      K.txt(320, 40, "SLIDE THE NEW FILTER IN WITH THE ARROW", K.MINT, 17) +
      K.txt(320, 336, "MATCH THE DIRECTION PRINTED ON THE FRAME", K.WHITE, 14),
      "New cabin filter seated in the slot with the airflow arrow pointing out"
    );
  }

  function scene7() {
    return K.wrap(
      cabin(false) +
      K.txt(320, 40, "CLOSE THE GLOVE BOX AND RUN THE FAN", K.MINT, 18) +
      K.txt(320, 336, "WEAK AIR OR A LOOSE DOOR MEANS RESEAT IT", K.WHITE, 14),
      "Closed glove box and a fan dial set high after the cabin filter swap"
    );
  }

  var SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7];
  window.TFAGuideScenes = {
    render: function (step) {
      return SCENES[Math.max(0, Math.min(6, step - 1))]();
    }
  };
})();
