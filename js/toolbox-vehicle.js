(function () {
  var KEY = "tfa-toolbox-vehicle";

  function cleanVin(raw) {
    return String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 17);
  }

  function maskVin(vin) {
    var clean = cleanVin(vin);
    if (clean.length !== 17) return "";
    return clean.slice(0, 3) + "••••••••••" + clean.slice(-4);
  }

  function read() {
    try {
      var raw = sessionStorage.getItem(KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || typeof data !== "object") return null;
      return {
        vin: cleanVin(data.vin),
        year: String(data.year || "").trim(),
        make: String(data.make || "").trim(),
        model: String(data.model || "").trim()
      };
    } catch (err) {
      return null;
    }
  }

  function write(partial) {
    var cur = read() || { vin: "", year: "", make: "", model: "" };
    var next = {
      vin: partial.vin != null ? cleanVin(partial.vin) : cur.vin,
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

  function stripVinFromUrl() {
    try {
      var url = new URL(window.location.href);
      if (!url.searchParams.has("vin")) return "";
      var vin = cleanVin(url.searchParams.get("vin"));
      url.searchParams.delete("vin");
      var next = url.pathname + url.search + url.hash;
      if (window.history && history.replaceState) history.replaceState(null, "", next);
      return vin;
    } catch (err) {
      return "";
    }
  }

  function consumeIncomingVin() {
    var vin = stripVinFromUrl();
    if (vin.length === 17) write({ vin: vin });
    return vin;
  }

  function label(data) {
    data = data || read();
    if (!data) return "";
    var name = [data.year, data.make, data.model].filter(Boolean).join(" ");
    if (name) return name;
    if (data.vin) return maskVin(data.vin);
    return "";
  }

  consumeIncomingVin();

  window.TFAVehicle = {
    key: KEY,
    get: read,
    set: write,
    clear: clear,
    label: label,
    maskVin: maskVin,
    cleanVin: cleanVin,
    stripVinFromUrl: stripVinFromUrl,
    consumeIncomingVin: consumeIncomingVin
  };
})();
