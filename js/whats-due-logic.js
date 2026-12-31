/* Pure What's Due planner logic. Browser + Node. */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.TFAWhatsDueLogic = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  var MAX_MILES = 2000000;

  function trim(value) {
    return String(value == null ? "" : value).trim();
  }

  function parseMileage(raw, options) {
    var opts = options || {};
    var text = trim(raw);
    var label = opts.label || "mileage";
    if (!text) {
      if (opts.allowBlank) return { ok: true, blank: true, value: null };
      return { ok: false, blank: true, value: null, error: "Enter the current mileage." };
    }
    if (!/^[0-9]+$/.test(text.replace(/,/g, ""))) {
      if (/^-/.test(text)) {
        return { ok: false, blank: false, value: null, error: "Mileage cannot be negative. Enter a whole number of miles." };
      }
      return { ok: false, blank: false, value: null, error: "Enter " + label + " as a whole number of miles." };
    }
    var n = Number(text.replace(/,/g, ""));
    if (!Number.isFinite(n) || n > MAX_MILES) {
      return { ok: false, blank: false, value: null, error: "Enter " + label + " between 0 and 2,000,000 miles." };
    }
    return { ok: true, blank: false, value: n };
  }

  function todayStamp(now) {
    var d = now instanceof Date ? now : new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function parseHistoryDate(raw, now) {
    var text = trim(raw);
    if (!text) return { ok: true, blank: true, value: "" };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
      return { ok: false, blank: false, value: "", error: "Enter the service date as a calendar date." };
    }
    var parts = text.split("-");
    var dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (dt.getFullYear() !== Number(parts[0]) || dt.getMonth() !== Number(parts[1]) - 1 || dt.getDate() !== Number(parts[2])) {
      return { ok: false, blank: false, value: "", error: "That service date is not a real calendar date." };
    }
    if (text > todayStamp(now)) {
      return { ok: false, blank: false, value: "", error: "Service dates cannot be in the future." };
    }
    return { ok: true, blank: false, value: text };
  }

  function daysInMonth(year, month) {
    return new Date(year, month, 0).getDate();
  }

  function monthsSince(dateStr, now) {
    if (!dateStr) return null;
    var parts = String(dateStr).split("-");
    if (parts.length !== 3) return null;
    var y1 = Number(parts[0]);
    var m1 = Number(parts[1]);
    var d1 = Number(parts[2]);
    if (!y1 || !m1 || !d1) return null;
    var current = now instanceof Date ? now : new Date();
    var y2 = current.getFullYear();
    var m2 = current.getMonth() + 1;
    var d2 = current.getDate();
    var months = (y2 - y1) * 12 + (m2 - m1);
    var anniversaryDay = Math.min(d1, daysInMonth(y2, m2));
    if (d2 < anniversaryDay) months -= 1;
    return months;
  }

  function emptyHistory() {
    return {
      oilMi: "",
      oilDate: "",
      brakeMi: "",
      brakeDate: "",
      coolMi: "",
      coolDate: "",
      battDate: "",
      plugsMi: ""
    };
  }

  function validateHistory(history, currentMiles, now) {
    var src = history || {};
    var errors = [];
    var fields = [
      ["oilMi", "last oil change mileage"],
      ["brakeMi", "last brake fluid mileage"],
      ["coolMi", "last coolant service mileage"],
      ["plugsMi", "last spark plug mileage"]
    ];
    var dates = [
      ["oilDate", "last oil change date"],
      ["brakeDate", "last brake fluid date"],
      ["coolDate", "last coolant service date"],
      ["battDate", "last battery test date"]
    ];
    var cleaned = emptyHistory();
    fields.forEach(function (pair) {
      var parsed = parseMileage(src[pair[0]], { allowBlank: true, label: pair[1] });
      if (!parsed.ok) {
        errors.push({ field: pair[0], error: parsed.error });
        return;
      }
      if (!parsed.blank && currentMiles != null && parsed.value > currentMiles) {
        errors.push({
          field: pair[0],
          error: "Last service mileage cannot be higher than the vehicle's current mileage."
        });
        return;
      }
      cleaned[pair[0]] = parsed.blank ? "" : String(parsed.value);
    });
    dates.forEach(function (pair) {
      var parsed = parseHistoryDate(src[pair[0]], now);
      if (!parsed.ok) {
        errors.push({ field: pair[0], error: parsed.error });
        return;
      }
      cleaned[pair[0]] = parsed.value;
    });
    return { ok: !errors.length, errors: errors, history: cleaned };
  }

  function historyMiles(history, key) {
    var parsed = parseMileage(history && history[key], { allowBlank: true, label: "mileage" });
    return parsed.ok && !parsed.blank ? parsed.value : null;
  }

  function statusFor(miles, next, interval) {
    var toGo = next - miles;
    if (toGo <= 1000) return "now";
    if (toGo <= Math.max(5000, Math.round((interval || 30000) * 0.25))) return "soon";
    return "ok";
  }

  function dueReason(item) {
    var mileDue = item.mileageDue === true;
    var timeDue = item.timeDue === true;
    if (mileDue && timeDue) return "both";
    if (timeDue) return "time";
    if (mileDue) return "mileage";
    return "";
  }

  function dueReasonText(item) {
    var reason = dueReason(item);
    if (reason === "both") return "Due because of mileage and time";
    if (reason === "time") return "Due because of time";
    if (reason === "mileage") return "Due because of mileage";
    return "";
  }

  function applyHistory(item, miles, history, historyUnknown, now) {
    var lastMi = null;
    var lastDate = "";
    var timeLimit = item.timeMonths || 0;
    var hist = history || {};
    if (item.id === "oil") {
      lastMi = historyMiles(hist, "oilMi");
      lastDate = hist.oilDate || "";
      timeLimit = 12;
    } else if (item.id === "brakeFluid") {
      lastMi = historyMiles(hist, "brakeMi");
      lastDate = hist.brakeDate || "";
      timeLimit = 36;
    } else if (item.id === "coolant") {
      lastMi = historyMiles(hist, "coolMi");
      lastDate = hist.coolDate || "";
      timeLimit = 60;
    } else if (item.id === "battery" || item.id === "winter") {
      lastDate = hist.battDate || "";
      timeLimit = 12;
    } else if (item.id === "plugs") {
      lastMi = historyMiles(hist, "plugsMi");
    }

    item.mileageDue = item.status === "now" && item.kind !== "time";
    item.timeDue = false;
    item.dueReason = "";

    if (!historyUnknown && lastMi != null && lastMi > miles) lastMi = null;
    if (!historyUnknown && lastMi != null && item.interval) {
      item.next = lastMi + item.interval;
      item.status = statusFor(miles, item.next, item.interval);
      item.historyNote = "Last recorded at " + Number(lastMi).toLocaleString() + " mi";
      item.mileageDue = item.next - miles <= 1000;
    }

    var age = monthsSince(lastDate, now);
    if (!historyUnknown && age != null && timeLimit && age >= timeLimit) {
      item.status = "now";
      item.timeDue = true;
      item.historyNote = (item.historyNote ? item.historyNote + " · " : "") + "Last recorded " + age + " months ago";
    } else if (timeLimit && item.kind !== "time") {
      item.timeHint = "Also due by time: about every " + timeLimit + " months, whichever comes first.";
    }

    if (item.kind === "time" && item.status === "now") item.timeDue = true;
    if (item.status === "now" && item.kind !== "time" && !item.timeDue) item.mileageDue = true;
    item.dueReason = dueReason(item);

    if (historyUnknown || (lastMi == null && !lastDate)) {
      item.unknownHistory = lastMi == null && !lastDate;
    } else {
      item.unknownHistory = false;
    }
    return item;
  }

  function actionLabel(item) {
    if (item.id === "rotate" || item.action === "routine") return "Routine maintenance";
    if (item.action === "inspect") return "Inspection";
    return "Recommended replacement";
  }

  function classifyItem(item) {
    if (item.id === "rotate") {
      item.action = "routine";
      item.priority = item.priority || "routine";
    }
    return item;
  }

  function historyHasAny(history) {
    var hist = history || {};
    return Object.keys(emptyHistory()).some(function (key) {
      return trim(hist[key]) !== "";
    });
  }

  return {
    MAX_MILES: MAX_MILES,
    parseMileage: parseMileage,
    parseHistoryDate: parseHistoryDate,
    monthsSince: monthsSince,
    emptyHistory: emptyHistory,
    validateHistory: validateHistory,
    historyMiles: historyMiles,
    applyHistory: applyHistory,
    dueReason: dueReason,
    dueReasonText: dueReasonText,
    actionLabel: actionLabel,
    classifyItem: classifyItem,
    historyHasAny: historyHasAny,
    todayStamp: todayStamp
  };
});
