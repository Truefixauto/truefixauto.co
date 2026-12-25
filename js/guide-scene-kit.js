(function () {
  var STAGE = "#141D18";
  var WHITE = "#F4F7F2";
  var GREEN = "#2B4D38";
  var MINT = "#D7F5C8";
  var AMBER = "#E0B93A";
  var RED = "#E03E3E";
  var GRAY = "#7A8694";
  var CAR = "#3D4A46";
  var CAR2 = "#2C3834";
  var BLACK = "#15191C";
  var STEEL = "#C5CED6";
  var GLASS = "#8FB7C9";
  var RUBBER = "#11161A";
  var HUB = "#6B7780";

  function grid() {
    var out = "";
    for (var y = 16; y < 350; y += 20) out += '<path d="M12 ' + y + ' H628" stroke="#24352C" stroke-width="1"/>';
    for (var x = 16; x < 630; x += 20) out += '<path d="M' + x + ' 12 V348" stroke="#24352C" stroke-width="1"/>';
    return out;
  }

  function defs() {
    return "<defs>" +
      '<linearGradient id="tfaCar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4E5C57"/><stop offset="1" stop-color="#2C3834"/></linearGradient>' +
      '<linearGradient id="tfaGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B7D4E2"/><stop offset="1" stop-color="#6F9AAD"/></linearGradient>' +
      '<linearGradient id="tfaSteel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8EEF2"/><stop offset="0.45" stop-color="#9AA6B0"/><stop offset="1" stop-color="#6D7882"/></linearGradient>' +
      '<linearGradient id="tfaRim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D5DDE3"/><stop offset="1" stop-color="#7A868F"/></linearGradient>' +
      '<linearGradient id="tfaRubber" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A3238"/><stop offset="1" stop-color="#0C1013"/></linearGradient>' +
      '<linearGradient id="tfaAmber" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0D36A"/><stop offset="1" stop-color="#C4921A"/></linearGradient>' +
      '<linearGradient id="tfaOil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8C45A"/><stop offset="1" stop-color="#A87418"/></linearGradient>' +
      '<linearGradient id="tfaCool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ED0A0"/><stop offset="1" stop-color="#2F8A58"/></linearGradient>' +
      '<linearGradient id="tfaTank" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#D7E8F2" stop-opacity="0.55"/><stop offset="0.5" stop-color="#F4F7F2" stop-opacity="0.18"/><stop offset="1" stop-color="#9BB8C8" stop-opacity="0.4"/></linearGradient>' +
      '<linearGradient id="tfaJack" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0C14A"/><stop offset="1" stop-color="#B8860B"/></linearGradient>' +
      '<radialGradient id="tfaHub" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#E8EEF2"/><stop offset="1" stop-color="#6B7780"/></radialGradient>' +
      "</defs>";
  }

  function txt(x, y, text, fill, size, anchor) {
    return '<text x="' + x + '" y="' + y + '" fill="' + (fill || WHITE) + '" font-size="' + (size || 18) +
      '" font-family="Barlow Condensed, Barlow, Arial, sans-serif" font-weight="800" text-anchor="' + (anchor || "middle") + '">' + text + "</text>";
  }

  function wrap(inner, label) {
    return '<svg class="js-scene" viewBox="0 0 640 360" role="img" aria-label="' + label + '" focusable="false">' +
      '<rect width="640" height="360" rx="22" fill="' + STAGE + '"/>' + grid() + defs() + inner + "</svg>";
  }

  function badge(x, y, n, r) {
    var rad = r || 16;
    return '<circle cx="' + x + '" cy="' + y + '" r="' + rad + '" fill="' + GREEN + '" stroke="' + MINT + '" stroke-width="3"/>' +
      txt(x, y + 6, String(n), WHITE, rad > 14 ? 16 : 13);
  }

  function pill(x, y, w, h, fill) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (h / 2) + '" fill="' + fill + '"/>';
  }

  function arrow(x1, y1, x2, y2, color, width) {
    var c = color || MINT;
    var w = width || 4;
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hx = x2 - Math.cos(ang) * 12;
    var hy = y2 - Math.sin(ang) * 12;
    var left = ang + 2.5;
    var right = ang - 2.5;
    return '<path d="M' + x1 + " " + y1 + " L" + hx + " " + hy + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"/>' +
      '<path d="M' + x2 + " " + y2 + " L" + (x2 + Math.cos(left) * 12) + " " + (y2 + Math.sin(left) * 12) +
      " L" + (x2 + Math.cos(right) * 12) + " " + (y2 + Math.sin(right) * 12) + ' Z" fill="' + c + '"/>';
  }

  function lugAngles() {
    return [-90, -18, 54, 126, 198];
  }

  function lugPoints(cx, cy, r) {
    return lugAngles().map(function (deg) {
      var a = deg * Math.PI / 180;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    });
  }

  function lugNut(x, y, s) {
    var r = s || 7;
    return '<polygon points="' +
      (x) + "," + (y - r) + " " +
      (x + r * 0.86) + "," + (y - r * 0.5) + " " +
      (x + r * 0.86) + "," + (y + r * 0.5) + " " +
      (x) + "," + (y + r) + " " +
      (x - r * 0.86) + "," + (y + r * 0.5) + " " +
      (x - r * 0.86) + "," + (y - r * 0.5) +
      '" fill="url(#tfaSteel)" stroke="#3A444C" stroke-width="1.2"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.28) + '" fill="#2A3238"/>';
  }

  function wheel(cx, cy, r, opts) {
    opts = opts || {};
    var tireR = r;
    var rimR = r * 0.62;
    var hubR = r * 0.2;
    var lugR = r * 0.34;
    var flat = !!opts.flat;
    var spare = !!opts.spare;
    var out = "";
    out += '<ellipse cx="' + cx + '" cy="' + (cy + tireR * 0.92) + '" rx="' + (tireR * 0.78) + '" ry="' + (flat ? 8 : 10) + '" fill="#101418"/>';
    if (flat) {
      out += '<ellipse cx="' + cx + '" cy="' + (cy + 8) + '" rx="' + tireR + '" ry="' + (tireR * 0.78) + '" fill="url(#tfaRubber)" stroke="#6A7580" stroke-width="3"/>';
      out += '<ellipse cx="' + cx + '" cy="' + (cy + 8) + '" rx="' + (tireR - 8) + '" ry="' + (tireR * 0.78 - 8) + '" fill="#243038"/>';
    } else {
      out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + tireR + '" fill="url(#tfaRubber)" stroke="#6A7580" stroke-width="3"/>';
      out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (tireR - 7) + '" fill="#243038"/>';
    }
    var cy2 = flat ? cy + 6 : cy;
    out += '<circle cx="' + cx + '" cy="' + cy2 + '" r="' + rimR + '" fill="url(#tfaRim)" stroke="#4A5560" stroke-width="2"/>';
    for (var i = 0; i < 5; i++) {
      var a = (-90 + i * 72) * Math.PI / 180;
      var x2 = cx + Math.cos(a) * (rimR - 6);
      var y2 = cy2 + Math.sin(a) * (rimR - 6);
      out += '<path d="M' + cx + " " + cy2 + " L" + x2 + " " + y2 + '" stroke="#5C6870" stroke-width="' + Math.max(5, r * 0.08) + '" stroke-linecap="round"/>';
    }
    out += '<circle cx="' + cx + '" cy="' + cy2 + '" r="' + hubR + '" fill="url(#tfaHub)" stroke="#3A444C" stroke-width="1.5"/>';
    if (opts.lugs !== false) {
      lugPoints(cx, cy2, lugR).forEach(function (p) {
        out += lugNut(p[0], p[1], Math.max(5, r * 0.09));
      });
    }
    if (spare) {
      out += '<circle cx="' + cx + '" cy="' + cy2 + '" r="' + (tireR - 2) + '" fill="none" stroke="' + AMBER + '" stroke-width="3" stroke-dasharray="6 5"/>';
    }
    if (opts.tread) {
      for (var t = 0; t < 16; t++) {
        var ta = (t * 22.5) * Math.PI / 180;
        var tx1 = cx + Math.cos(ta) * (tireR - 2);
        var ty1 = cy2 + Math.sin(ta) * (tireR - 2);
        var tx2 = cx + Math.cos(ta) * (tireR - 8);
        var ty2 = cy2 + Math.sin(ta) * (tireR - 8);
        out += '<path d="M' + tx1 + " " + ty1 + " L" + tx2 + " " + ty2 + '" stroke="#3A444C" stroke-width="2"/>';
      }
    }
    return out;
  }

  function rotor(cx, cy, r) {
    var out = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#8A939C"/>';
    out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r - 8) + '" fill="#6E787F"/>';
    out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.42) + '" fill="#4A545A"/>';
    out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.22) + '" fill="#2A3238"/>';
    for (var i = 0; i < 12; i++) {
      var a = (i * 30) * Math.PI / 180;
      out += '<circle cx="' + (cx + Math.cos(a) * r * 0.62) + '" cy="' + (cy + Math.sin(a) * r * 0.62) + '" r="3.2" fill="#3A444C"/>';
    }
    lugPoints(cx, cy, r * 0.28).forEach(function (p) {
      out += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" fill="url(#tfaSteel)" stroke="#2A3238" stroke-width="1"/>';
      out += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2" fill="#1A2228"/>';
    });
    return out;
  }

  function carSide(x, y, opts) {
    opts = opts || {};
    var flip = !!opts.flip;
    var s = flip ? -1 : 1;
    var ox = flip ? x + 250 : x;
    var lift = opts.lift || 0;
    var out = '<g transform="translate(' + ox + " " + (y - lift) + ") scale(" + s + ' 1)">';
    out += '<ellipse cx="128" cy="196" rx="112" ry="12" fill="#101418"/>';
    out += '<path d="M18 148c6-18 16-28 34-34l28-8c10-28 34-50 70-56 38-6 70 8 90 36l22 8c18 6 30 20 34 38 4 14-4 26-18 30H36c-16-2-24-8-18-14z" fill="url(#tfaCar)"/>';
    out += '<path d="M78 108c12-24 36-38 66-36 24 2 44 14 56 34H86z" fill="url(#tfaGlass)"/>';
    out += '<path d="M92 78h28v28H86c2-12 4-20 6-28z" fill="#7EABC0"/>';
    out += '<path d="M168 72h34l16 34h-42z" fill="#7EABC0"/>';
    out += '<path d="M148 78v34" stroke="#2C3834" stroke-width="3"/>';
    out += '<rect x="28" y="140" width="214" height="28" rx="8" fill="' + CAR2 + '"/>';
    out += '<path d="M36 146 H236" stroke="#5A6A64" stroke-width="2"/>';
    out += '<rect x="118" y="128" width="18" height="6" rx="2" fill="#8A939C"/>';
    out += '<path d="M214 112 l16 -8 4 8 -14 8z" fill="#4A5852"/>';
    if (opts.hoodOpen) {
      out += '<path d="M176 86 L248 42 L258 54 L188 98 Z" fill="#4E5C57" stroke="#2C3834" stroke-width="2"/>';
    }
    if (opts.trunkOpen) {
      out += '<path d="M28 108 L8 48 L28 40 L52 100 Z" fill="#4E5C57" stroke="#2C3834" stroke-width="2"/>';
      out += '<rect x="34" y="108" width="52" height="34" rx="4" fill="#121816"/>';
      out += wheel(58, 124, 16, { flat: true, lugs: false });
    }
    out += wheelAt(72, 168, 28, !!opts.flatRear);
    out += wheelAt(196, 168, 28, !!opts.flatFront);
    out += '<rect x="228" y="128" width="18" height="12" rx="3" fill="#E8C15A"/>';
    out += '<rect x="22" y="130" width="14" height="12" rx="3" fill="#E03E3E"/>';
    if (opts.hazards) {
      out += hazard(236, 108);
      out += hazard(28, 108);
    }
    if (opts.pinch) {
      out += '<rect x="124" y="166" width="22" height="8" fill="#C5CED6"/>';
      out += '<path d="M128 174 H142 L139 182 H131 Z" fill="#E8EEF2"/>';
    }
    out += "</g>";
    return out;
  }

  function wheelAt(cx, cy, r, flat) {
    var out = "";
    if (flat) {
      out += '<ellipse cx="' + cx + '" cy="' + (cy + 5) + '" rx="' + r + '" ry="' + (r * 0.7) + '" fill="' + RUBBER + '" stroke="#6A7580" stroke-width="2"/>';
      out += '<ellipse cx="' + cx + '" cy="' + (cy + 5) + '" rx="' + (r * 0.42) + '" ry="' + (r * 0.28) + '" fill="' + HUB + '"/>';
    } else {
      out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + RUBBER + '" stroke="#6A7580" stroke-width="2"/>';
      out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.46) + '" fill="url(#tfaRim)"/>';
      out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.18) + '" fill="' + HUB + '"/>';
    }
    return out;
  }

  function hazard(x, y) {
    return '<g>' +
      '<path d="M' + x + " " + (y - 16) + " L" + (x + 14) + " " + (y + 10) + " L" + (x - 14) + " " + (y + 10) + ' Z" fill="' + AMBER + '" stroke="#8A6A12" stroke-width="1.5"/>' +
      txt(x, y + 6, "!", "#141D18", 14) +
      "</g>";
  }

  function chock(x, y) {
    return '<g>' +
      '<path d="M' + x + " " + (y + 28) + " L" + (x + 46) + " " + (y + 28) + " L" + (x + 46) + " " + y + ' Z" fill="' + AMBER + '" stroke="#8A6A12" stroke-width="2"/>' +
      '<path d="M' + (x + 8) + " " + (y + 22) + " L" + (x + 38) + " " + (y + 22) + '" stroke="#8A6A12" stroke-width="2"/>' +
      "</g>";
  }

  function parkBrake(x, y) {
    return '<g>' +
      '<rect x="' + x + '" y="' + (y + 18) + '" width="54" height="16" rx="6" fill="#2A3238"/>' +
      '<rect x="' + (x + 8) + '" y="' + y + '" width="10" height="28" rx="4" fill="' + STEEL + '"/>' +
      '<path d="M' + (x + 18) + " " + (y + 8) + " L" + (x + 46) + " " + (y - 6) + '" stroke="' + STEEL + '" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="' + (x + 48) + '" cy="' + (y - 8) + '" r="6" fill="' + RED + '"/>' +
      "</g>";
  }

  function scissorJack(x, y, lift) {
    var h = 78 + (lift || 0);
    var mid = y + h * 0.48;
    var out = "";
    out += '<rect x="' + (x - 28) + '" y="' + (y + h) + '" width="56" height="10" rx="3" fill="#6D7882"/>';
    out += '<path d="M' + x + " " + y + " L" + (x - 26) + " " + mid + " L" + x + " " + (y + h) + " L" + (x + 26) + " " + mid + ' Z" fill="none" stroke="url(#tfaJack)" stroke-width="7" stroke-linejoin="round"/>';
    out += '<path d="M' + (x - 26) + " " + mid + " L" + (x + 26) + " " + mid + '" stroke="#8A939C" stroke-width="5"/>';
    out += '<circle cx="' + x + '" cy="' + mid + '" r="7" fill="#3A444C" stroke="' + STEEL + '" stroke-width="2"/>';
    out += '<rect x="' + (x - 16) + '" y="' + (y - 10) + '" width="32" height="12" rx="3" fill="#D5DDE3" stroke="#6D7882" stroke-width="1.5"/>';
    out += '<path d="M' + (x + 26) + " " + mid + " L" + (x + 58) + " " + (mid + 10) + '" stroke="' + STEEL + '" stroke-width="5" stroke-linecap="round"/>';
    out += '<circle cx="' + (x + 62) + '" cy="' + (mid + 12) + '" r="7" fill="#8A939C"/>';
    return out;
  }

  function lugWrench(x, y, rot) {
    return '<g transform="translate(' + x + " " + y + ") rotate(" + (rot || -28) + ')">' +
      '<rect x="-7" y="-78" width="14" height="86" rx="5" fill="url(#tfaSteel)"/>' +
      '<rect x="-28" y="-8" width="56" height="14" rx="5" fill="#9AA6B0"/>' +
      '<rect x="-11" y="4" width="22" height="18" rx="4" fill="#6D7882"/>' +
      '<rect x="-9" y="20" width="18" height="16" rx="3" fill="#3A444C"/>' +
      '<polygon points="-7,36 7,36 5,46 -5,46" fill="#2A3238"/>' +
      "</g>";
  }

  function road(y) {
    return '<rect x="16" y="' + y + '" width="608" height="18" rx="4" fill="#1A2220"/>' +
      '<path d="M28 ' + (y + 9) + ' H612" stroke="#3A4A40" stroke-width="2" stroke-dasharray="16 12"/>';
  }

  function hoodBay() {
    var out = "";
    out += '<path d="M78 78 L118 42 H522 L562 78 V292 H78 Z" fill="#1A2420" stroke="#3D6E4F" stroke-width="4"/>';
    out += '<path d="M118 42 L148 28 H492 L522 42" fill="#2C3834" stroke="#4A5852" stroke-width="3"/>';
    out += '<rect x="168" y="96" width="210" height="128" rx="14" fill="#2C3834" stroke="#5A6A64" stroke-width="3"/>';
    out += '<rect x="186" y="112" width="174" height="22" rx="6" fill="#3D4A46"/>';
    out += txt(273, 128, "ENGINE", MINT, 12);
    out += '<circle cx="214" cy="168" r="14" fill="#1A2228" stroke="#6A7580" stroke-width="2"/>';
    out += '<circle cx="258" cy="168" r="14" fill="#1A2228" stroke="#6A7580" stroke-width="2"/>';
    out += '<circle cx="302" cy="168" r="14" fill="#1A2228" stroke="#6A7580" stroke-width="2"/>';
    out += '<circle cx="346" cy="168" r="14" fill="#1A2228" stroke="#6A7580" stroke-width="2"/>';
    out += '<rect x="196" y="196" width="154" height="14" rx="4" fill="#3A444C"/>';
    out += '<rect x="404" y="108" width="78" height="58" rx="8" fill="#3E4C48" stroke="#6A7580" stroke-width="2"/>';
    out += '<rect x="416" y="96" width="18" height="16" rx="4" fill="' + RED + '"/>';
    out += '<rect x="452" y="96" width="18" height="16" rx="4" fill="' + GRAY + '"/>';
    out += txt(443, 142, "BATT", WHITE, 12);
    return out;
  }

  function dipstick(x, y, pulled, oilY) {
    var out = "";
    out += '<rect x="' + (x - 7) + '" y="' + (y + 18) + '" width="14" height="128" rx="4" fill="#8A939C"/>';
    out += '<circle cx="' + x + '" cy="' + y + '" r="16" fill="none" stroke="' + AMBER + '" stroke-width="7"/>';
    out += '<circle cx="' + x + '" cy="' + y + '" r="6" fill="#C4921A"/>';
    if (pulled) {
      out += '<rect x="' + (x - 5) + '" y="' + (y + 18) + '" width="10" height="118" rx="3" fill="url(#tfaSteel)"/>';
      if (oilY) {
        out += '<rect x="' + (x - 5) + '" y="' + oilY + '" width="10" height="' + (y + 136 - oilY) + '" rx="2" fill="url(#tfaOil)"/>';
      }
    }
    return out;
  }

  function rag(x, y) {
    return '<path d="M' + x + " " + y + " q18 -16 40 -4 q16 10 8 28 q-8 18 -30 16 q-24 -2 -28 -18 q-4 -14 10 -22z" + '" fill="#E8E2D4" stroke="#C8C0B0" stroke-width="2"/>';
  }

  function funnel(x, y) {
    return '<path d="M' + (x - 22) + " " + y + " L" + (x + 22) + " " + y + " L" + (x + 8) + " " + (y + 28) + " L" + (x + 8) + " " + (y + 52) +
      " L" + (x - 8) + " " + (y + 52) + " L" + (x - 8) + " " + (y + 28) + ' Z" fill="#E0B93A" stroke="#8A6A12" stroke-width="2"/>';
  }

  function oilBottle(x, y) {
    return '<g>' +
      '<rect x="' + x + '" y="' + (y + 16) + '" width="52" height="78" rx="8" fill="#2B4D38" stroke="' + MINT + '" stroke-width="2"/>' +
      '<rect x="' + (x + 16) + '" y="' + y + '" width="20" height="20" rx="4" fill="#3D6E4F"/>' +
      txt(x + 26, y + 62, "5W-30", WHITE, 12) +
      "</g>";
  }

  function valveStem(x, y, capOff) {
    var out = '<rect x="' + (x - 6) + '" y="' + y + '" width="12" height="36" rx="3" fill="url(#tfaSteel)"/>';
    out += '<rect x="' + (x - 8) + '" y="' + (y + 32) + '" width="16" height="8" rx="2" fill="#6D7882"/>';
    if (capOff) {
      out += '<rect x="' + (x + 22) + '" y="' + (y - 6) + '" width="14" height="18" rx="4" fill="#8A939C"/>';
    } else {
      out += '<rect x="' + (x - 8) + '" y="' + (y - 14) + '" width="16" height="16" rx="4" fill="#8A939C"/>';
    }
    return out;
  }

  function gauge(x, y, psi) {
    return '<g>' +
      '<rect x="' + x + '" y="' + y + '" width="92" height="118" rx="14" fill="#1A2420" stroke="' + MINT + '" stroke-width="3"/>' +
      '<circle cx="' + (x + 46) + '" cy="' + (y + 48) + '" r="32" fill="#0D140F" stroke="' + STEEL + '" stroke-width="3"/>' +
      '<path d="M' + (x + 46) + " " + (y + 48) + " L" + (x + 64) + " " + (y + 30) + '" stroke="' + AMBER + '" stroke-width="3" stroke-linecap="round"/>' +
      txt(x + 46, y + 100, String(psi) + " PSI", WHITE, 16) +
      '<rect x="' + (x + 38) + '" y="' + (y + 118) + '" width="16" height="22" rx="3" fill="#8A939C"/>' +
      "</g>";
  }

  function compressor(x, y) {
    return '<g>' +
      '<rect x="' + x + '" y="' + (y + 28) + '" width="110" height="70" rx="12" fill="#2C3834" stroke="#4A5852" stroke-width="3"/>' +
      '<circle cx="' + (x + 32) + '" cy="' + (y + 64) + '" r="18" fill="#1A2228" stroke="' + STEEL + '" stroke-width="3"/>' +
      '<rect x="' + (x + 62) + '" y="' + (y + 48) + '" width="36" height="28" rx="6" fill="#0D140F"/>' +
      txt(x + 80, y + 68, "32", MINT, 14) +
      '<path d="M' + (x + 110) + " " + (y + 64) + " C" + (x + 150) + " " + (y + 64) + ", " + (x + 160) + " " + (y + 90) + ", " + (x + 188) + " " + (y + 108) + '" fill="none" stroke="#3A444C" stroke-width="8" stroke-linecap="round"/>' +
      '<rect x="' + (x + 180) + '" y="' + (y + 100) + '" width="22" height="16" rx="4" fill="' + STEEL + '"/>' +
      "</g>";
  }

  function doorJamb() {
    var out = "";
    out += '<path d="M90 46 H250 L270 310 H70 Z" fill="#2C3834" stroke="#4A5852" stroke-width="4"/>';
    out += '<rect x="108" y="78" width="132" height="196" rx="8" fill="#1A2420"/>';
    out += '<rect x="300" y="70" width="250" height="200" rx="10" fill="#F4F1EA" stroke="#C8C0B0" stroke-width="3"/>';
    out += txt(425, 100, "TIRE AND LOADING", "#2B4D38", 16);
    out += txt(425, 128, "INFORMATION", "#2B4D38", 16);
    out += '<path d="M324 142 H526" stroke="#C8C0B0" stroke-width="2"/>';
    out += txt(360, 172, "FRONT", "#141D18", 16);
    out += txt(490, 172, "32 PSI", "#2B4D38", 20);
    out += txt(360, 206, "REAR", "#141D18", 16);
    out += txt(490, 206, "32 PSI", "#2B4D38", 20);
    out += txt(425, 246, "COLD  ·  DO NOT USE SIDEWALL MAX", "#E03E3E", 12);
    return out;
  }

  function tempGauge(x, y, cold) {
    return '<g>' +
      '<circle cx="' + x + '" cy="' + y + '" r="54" fill="#0D140F" stroke="' + STEEL + '" stroke-width="4"/>' +
      '<path d="M' + (x - 36) + " " + (y + 18) + " A40 40 0 0 1 " + (x + 36) + " " + (y + 18) + '" fill="none" stroke="#3D6E4F" stroke-width="8"/>' +
      '<path d="M' + x + " " + y + " L" + (cold ? x - 28 : x + 28) + " " + (y - 8) + '" stroke="' + (cold ? MINT : RED) + '" stroke-width="4" stroke-linecap="round"/>' +
      txt(x - 28, y + 36, "C", MINT, 14) +
      txt(x + 28, y + 36, "H", RED, 14) +
      "</g>";
  }

  function coolantTank(x, y, level, color) {
    var fill = color || "#3D9A64";
    var top = y + 28 + (1 - level) * 120;
    var out = "";
    out += '<rect x="' + (x + 48) + '" y="' + y + '" width="36" height="22" rx="6" fill="#8A939C"/>';
    out += '<rect x="' + x + '" y="' + (y + 20) + '" width="132" height="168" rx="16" fill="url(#tfaTank)" stroke="#D7E8F2" stroke-width="4"/>';
    out += '<rect x="' + (x + 10) + '" y="' + top + '" width="112" height="' + (y + 176 - top) + '" rx="8" fill="' + fill + '" opacity="0.85"/>';
    out += '<path d="M' + x + " " + (y + 62) + " H" + (x + 132) + '" stroke="' + WHITE + '" stroke-width="2"/>';
    out += '<path d="M' + x + " " + (y + 148) + " H" + (x + 132) + '" stroke="' + WHITE + '" stroke-width="2"/>';
    out += txt(x + 142, y + 68, "MAX", WHITE, 14, "start");
    out += txt(x + 142, y + 154, "MIN", WHITE, 14, "start");
    out += txt(x + 66, y + 206, "COLD", MINT, 13);
    return out;
  }

  function wiperGlass() {
    return '<rect x="48" y="42" width="544" height="236" rx="28" fill="#1B2A32" stroke="#3D6E4F" stroke-width="6"/>' +
      '<path d="M78 70 H560" stroke="#8FB7C9" stroke-width="2" opacity="0.35"/>' +
      '<rect x="70" y="250" width="500" height="16" rx="6" fill="#2C3834"/>';
  }

  function towel(x, y) {
    return '<g>' +
      '<rect x="' + x + '" y="' + y + '" width="150" height="46" rx="8" fill="#E8E2D4" stroke="#C8C0B0" stroke-width="2"/>' +
      '<path d="M' + (x + 12) + " " + (y + 14) + " H" + (x + 138) + " M" + (x + 12) + " " + (y + 24) + " H" + (x + 138) + " M" + (x + 12) + " " + (y + 34) + " H" + (x + 138) + '" stroke="#D4CBBA" stroke-width="2"/>' +
      "</g>";
  }

  function jHook(x, y) {
    return '<path d="M' + x + " " + y + " q0 28 22 28 q18 0 18 -16" + '" fill="none" stroke="' + STEEL + '" stroke-width="8" stroke-linecap="round"/>';
  }

  function wiperBlade(x, y, len, rot, cracked) {
    var rubber = cracked ? "#6A4030" : "#1A2228";
    var out = '<g transform="translate(' + x + " " + y + ") rotate(" + (rot || 0) + ')">';
    out += '<rect x="0" y="0" width="' + len + '" height="18" rx="6" fill="#8A939C"/>';
    out += '<rect x="6" y="14" width="' + (len - 12) + '" height="10" rx="3" fill="' + rubber + '"/>';
    out += '<rect x="' + (len * 0.42) + '" y="-8" width="28" height="16" rx="4" fill="#2B4D38"/>';
    if (cracked) {
      out += '<path d="M24 18 l10 -8 M' + (len * 0.4) + ' 20 l-8 -10 M' + (len * 0.7) + ' 18 l12 -9" stroke="#E03E3E" stroke-width="2"/>';
    }
    out += "</g>";
    return out;
  }

  window.TFASceneKit = {
    STAGE: STAGE, WHITE: WHITE, GREEN: GREEN, MINT: MINT, AMBER: AMBER, RED: RED,
    GRAY: GRAY, CAR: CAR, CAR2: CAR2, BLACK: BLACK, STEEL: STEEL, GLASS: GLASS,
    txt: txt, wrap: wrap, badge: badge, pill: pill, arrow: arrow,
    lugAngles: lugAngles, lugPoints: lugPoints, lugNut: lugNut,
    wheel: wheel, rotor: rotor, carSide: carSide, hazard: hazard, chock: chock,
    parkBrake: parkBrake, scissorJack: scissorJack, lugWrench: lugWrench, road: road,
    hoodBay: hoodBay, dipstick: dipstick, rag: rag, funnel: funnel, oilBottle: oilBottle,
    valveStem: valveStem, gauge: gauge, compressor: compressor, doorJamb: doorJamb,
    tempGauge: tempGauge, coolantTank: coolantTank, wiperGlass: wiperGlass, towel: towel, jHook: jHook, wiperBlade: wiperBlade
  };
})();
