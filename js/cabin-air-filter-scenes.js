(function () {
  var K = window.TFASceneKit;

  function cabinFilter(x, y, w, h, dirty) {
    var paper = dirty ? "#7D7260" : "#D9D0BE";
    var pleat = dirty ? "#5A5144" : "#B7AD9A";
    var out = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="#2A3238" stroke="#6A7580" stroke-width="3"/>';
    out += '<rect x="' + (x + 8) + '" y="' + (y + 8) + '" width="' + (w - 16) + '" height="' + (h - 16) + '" rx="3" fill="' + paper + '"/>';
    var n = Math.max(10, Math.round(w / 12));
    for (var i = 0; i < n; i++) {
      var px = x + 14 + i * ((w - 28) / (n - 1));
      out += '<path d="M' + px + " " + (y + 12) + " V" + (y + h - 12) + '" stroke="' + pleat + '" stroke-width="2"/>';
    }
    out += '<path d="M' + (x + w - 28) + " " + (y + h / 2) + " L" + (x + w - 12) + " " + (y + h / 2) + '" stroke="' + K.AMBER + '" stroke-width="3" stroke-linecap="round"/>';
    out += '<path d="M' + (x + w - 18) + " " + (y + h / 2 - 6) + " L" + (x + w - 10) + " " + (y + h / 2) + " L" + (x + w - 18) + " " + (y + h / 2 + 6) + '" fill="' + K.AMBER + '"/>';
    if (dirty) {
      out += '<path d="M' + (x + 30) + " " + (y + 28) + " q12 -10 22 2" + '" fill="#6A8A3A"/>';
      out += '<circle cx="' + (x + w * 0.55) + '" cy="' + (y + h * 0.62) + '" r="8" fill="#4A4034" opacity="0.7"/>';
    }
    return out;
  }

  function glovebox(open) {
    var out = "";
    out += '<path d="M70 70 H300 L318 292 H52 Z" fill="#3D4A46" stroke="#6A7A74" stroke-width="3"/>';
    out += '<rect x="92" y="96" width="176" height="70" rx="6" fill="#8FB7C9" opacity="0.55"/>';
    if (open) {
      out += '<path d="M88 188 H276 L268 268 H96 Z" fill="#1A2420" stroke="#6A7580" stroke-width="2"/>';
      out += '<rect x="118" y="206" width="132" height="18" rx="3" fill="#2C3834"/>';
    } else {
      out += '<rect x="96" y="186" width="176" height="78" rx="8" fill="#2C3834" stroke="#6A7580" stroke-width="2"/>';
      out += '<rect x="164" y="216" width="40" height="10" rx="3" fill="#8A939C"/>';
    }
    return out;
  }

  function scene1() {
    return K.wrap(
      '<rect x="150" y="70" width="160" height="210" rx="10" fill="#F4F1EA" stroke="#C8C0B0" stroke-width="3"/>' +
      K.txt(230, 108, "OWNER'S", "#2B4D38", 18) +
      K.txt(230, 134, "MANUAL", "#2B4D38", 18) +
      K.txt(230, 176, "CABIN FILTER", "#141D18", 14) +
      K.txt(230, 200, "LOCATION", "#141D18", 14) +
      cabinFilter(360, 118, 200, 92, false) +
      K.txt(460, 236, "BEHIND GLOVE BOX", K.WHITE, 13) +
      K.txt(460, 258, "OR UNDER COWL", K.MINT, 13) +
      K.txt(320, 42, "FIND WHERE THIS CAR HIDES THE FILTER", K.MINT, 16) +
      K.txt(320, 332, "MOST SIT BEHIND THE GLOVE BOX OR UNDER THE COWL", K.WHITE, 13),
      "Owner's manual beside a cabin air filter, noting glove box or cowl locations"
    );
  }

  function scene2() {
    return K.wrap(
      glovebox(true) +
      K.txt(186, 250, "EMPTY FIRST", K.AMBER, 14) +
      cabinFilter(380, 120, 190, 88, true) +
      K.txt(475, 236, "FILTER DOOR", K.WHITE, 14) +
      K.txt(320, 42, "CLEAR THE GLOVE BOX OR COWL COVER", K.MINT, 18) +
      K.txt(320, 332, "ENGINE OFF BEFORE YOU OPEN THE HOUSING", K.WHITE, 15),
      "Open glove box cleared so the cabin filter door can be reached"
    );
  }

  function scene3() {
    return K.wrap(
      '<rect x="120" y="86" width="400" height="180" rx="14" fill="#1A2420" stroke="#3D6E4F" stroke-width="4"/>' +
      '<rect x="156" y="118" width="328" height="116" rx="8" fill="#121816"/>' +
      cabinFilter(176, 132, 200, 88, true) +
      '<rect x="400" y="150" width="56" height="52" rx="6" fill="#2C3834" stroke="#C5CED6" stroke-width="2"/>' +
      K.txt(428, 182, "DOOR", K.WHITE, 12) +
      K.txt(320, 42, "OPEN THE FILTER DOOR", K.MINT, 20) +
      K.txt(320, 332, "UNCLIP THE COVER  ·  DO NOT FORCE PLASTIC TABS", K.WHITE, 14),
      "Cabin filter housing door opened to show the dusty filter inside"
    );
  }

  function scene4() {
    return K.wrap(
      cabinFilter(70, 108, 230, 110, true) +
      K.txt(185, 246, "OLD  ·  NOTE ARROW", K.RED, 14) +
      cabinFilter(340, 108, 230, 110, false) +
      K.txt(455, 246, "NEW  ·  SAME SIZE", K.MINT, 14) +
      K.txt(320, 42, "SLIDE THE OLD FILTER OUT", K.MINT, 20) +
      K.txt(320, 332, "THE AIRFLOW ARROW SHOWS WHICH WAY IT SAT", K.WHITE, 14),
      "Dirty cabin filter removed beside a new filter with airflow arrows"
    );
  }

  function scene5() {
    return K.wrap(
      '<rect x="110" y="96" width="280" height="150" rx="12" fill="#1A2228" stroke="#6A7580" stroke-width="3"/>' +
      '<path d="M160 140 q16 -14 28 0" fill="#6A8A3A"/>' +
      '<circle cx="230" cy="180" r="7" fill="#7D7260"/>' +
      '<circle cx="300" cy="150" r="5" fill="#8A7350"/>' +
      K.rag(430, 130) +
      K.arrow(420, 168, 340, 168, K.MINT, 4) +
      K.txt(470, 214, "CLEAR DEBRIS", K.WHITE, 14) +
      K.txt(320, 42, "WIPE LEAVES AND DUST FROM THE HOUSING", K.MINT, 16) +
      K.txt(320, 332, "A CLEAN TRAY LETS THE NEW FILTER SEAL", K.WHITE, 15),
      "Cabin filter housing with leaves and dust being wiped out"
    );
  }

  function scene6() {
    return K.wrap(
      '<rect x="90" y="100" width="300" height="150" rx="12" fill="#1A2228" stroke="#6A7580" stroke-width="3"/>' +
      cabinFilter(118, 124, 244, 104, false) +
      K.arrow(430, 176, 500, 176, K.AMBER, 5) +
      K.txt(530, 182, "AIRFLOW", K.AMBER, 14) +
      K.txt(320, 42, "SLIDE THE NEW FILTER IN WITH THE ARROW", K.MINT, 16) +
      K.txt(320, 332, "MATCH THE DIRECTION PRINTED ON THE FRAME", K.WHITE, 15),
      "New cabin filter sliding into the housing with the airflow arrow marked"
    );
  }

  function scene7() {
    return K.wrap(
      glovebox(false) +
      '<circle cx="470" cy="150" r="54" fill="#0D140F" stroke="' + K.MINT + '" stroke-width="4"/>' +
      '<path d="M470 150 L498 128" stroke="' + K.AMBER + '" stroke-width="4" stroke-linecap="round"/>' +
      K.txt(470, 176, "FAN HIGH", K.WHITE, 13) +
      K.txt(470, 230, "STEADY AIRFLOW", K.MINT, 14) +
      K.txt(320, 42, "CLOSE THE COVER AND RUN THE FAN", K.MINT, 18) +
      K.txt(320, 332, "WEAK AIR OR A LOOSE COVER MEANS RESEAT IT", K.WHITE, 14),
      "Closed glove box and a fan dial set to high after the cabin filter swap"
    );
  }

  var SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7];
  window.TFAGuideScenes = {
    render: function (step) {
      return SCENES[Math.max(0, Math.min(6, step - 1))]();
    }
  };
})();
