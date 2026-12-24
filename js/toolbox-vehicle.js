(function () {
  var KEY = "tfa-toolbox-vehicle";

  function read() {
    try {
      var raw = sessionStorage.getItem(KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || typeof data !== "object") return null;
      return {
        vin: String(data.vin || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 17),
        year: String(data.year || "").trim(),
        make: String(data.make || "").trim(),
        model: String(data.model || "").trim()
      };
    } catch (err) {
      return null;
    }
  }

  function write( partial ) {
    var cur = read() || { vin: "", year: "", make: "", model: "" };
    var next = {
      vin: partial.vin != null ? String(partial.vin || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 17) : cur.vin,
      year: partial.year != null ? String(partial.year || "").trim() : cur.year,
      make: partial.make != null ? String(partial.make || "").trim() : cur.make,
      model: partial.model != null ? String(partial.model || "").trim() : cur.model
    };
    if (!next.vin && !next.year && !next.make && !next.model) {
      clear();
      return null;
    }
    try { sessionStorage.setItem(KEY, JSON.stringify(next)); } catch (err) {}
    return next;
  }

  function clear() {
    try { sessionStorage.removeItem(KEY); } catch (err) {}
  }

  function label(data) {
    data = data || read();
    if (!data) return "";
    var name = [data.year, data.make, data.model].filter(Boolean).join(" ");
    if (name) return name;
    if (data.vin) return data.vin;
    return "";
  }

  window.TFAVehicle = {
    key: KEY,
    get: read,
    set: write,
    clear: clear,
    label: label
  };
})();
