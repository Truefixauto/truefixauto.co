/* Shared NHTSA JSON fetch with timeout vs intentional-cancel distinction. */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.TFANhtsaRequest = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function fetchJson(url, options) {
    var opts = options || {};
    var timeoutMs = opts.timeoutMs || 15000;
    var ctrl = opts.controller || (typeof AbortController === "function" ? new AbortController() : null);
    var timedOut = false;
    var timer = setTimeout(function () {
      timedOut = true;
      if (ctrl) ctrl.abort();
    }, timeoutMs);
    var fetchFn = opts.fetch || fetch;
    return fetchFn(url, { signal: ctrl ? ctrl.signal : undefined, headers: { Accept: "application/json" } })
      .then(function (res) {
        if (!res.ok) throw new Error("bad status");
        return res.text().then(function (text) {
          var data;
          try { data = JSON.parse(text); } catch (err) { throw new Error("malformed"); }
          if (!data || typeof data !== "object") throw new Error("incomplete");
          return data;
        });
      })
      .catch(function (err) {
        if (err && err.name === "AbortError") {
          var next = new Error(timedOut ? "timeout" : "aborted");
          next.name = timedOut ? "TimeoutError" : "AbortError";
          throw next;
        }
        throw err;
      })
      .finally(function () { clearTimeout(timer); });
  }

  function isIntentionalAbort(err) {
    return !!(err && err.name === "AbortError");
  }

  function isTimeout(err) {
    return !!(err && (err.name === "TimeoutError" || err.message === "timeout"));
  }

  return {
    fetchJson: fetchJson,
    isIntentionalAbort: isIntentionalAbort,
    isTimeout: isTimeout
  };
});
