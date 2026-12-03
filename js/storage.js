/* LocalStorage સંગ્રહ: ચાલુ ટેસ્ટ, પરિણામ ઇતિહાસ અને પ્રશ્ન બેંકના ફેરફાર. */
(function (root) {
  'use strict';
  var GEP = root.GEP || (root.GEP = {});

  var KEYS = { session: 'gep.session.v1', history: 'gep.history.v1', overlay: 'gep.overlay.v1' };
  var MAX_HISTORY = 50;

  GEP.createStorage = function (backend) {
    var memory = {};   // લખાણ નિષ્ફળ જાય તો પેજ ખુલ્લું રહે ત્યાં સુધીની નકલ
    var available = true;
    try {
      if (!backend) throw new Error('no storage');
      backend.setItem('gep.probe', '1');
      backend.removeItem('gep.probe');
    } catch (e) {
      // જગ્યા ભરાઈ ગઈ હોય તો પણ વાંચી શકાય છે
      try { backend.getItem(KEYS.history); } catch (e2) { available = false; }
    }

    function read(key, fallback) {
      if (GEP.has(memory, key)) return JSON.parse(memory[key]);
      if (!available) return fallback;
      var raw;
      try { raw = backend.getItem(key); } catch (e) { return fallback; }
      if (raw === null || raw === undefined) return fallback;
      try { return JSON.parse(raw); } catch (e) {
        try { backend.setItem(key + '.corrupt', raw); backend.removeItem(key); } catch (e2) { /* અવગણો */ }
        api.corrupted.push(key);
        return fallback;
      }
    }

    function tryWrite(key, text) {
      if (!available) return false;
      try { backend.setItem(key, text); delete memory[key]; return true; } catch (e) { return false; }
    }

    function remove(key) {
      delete memory[key];
      if (available) { try { backend.removeItem(key); } catch (e) { /* અવગણો */ } }
    }

    function getHistory() {
      var list = read(KEYS.history, []);
      return Array.isArray(list) ? list.filter(function (r) { return r && r.attemptId; }) : [];
    }

    // જગ્યા ઓછી પડે તો પહેલાં જૂના પ્રયાસોની પ્રશ્ન-વિગત, પછી જૂના પ્રયાસો દૂર થાય છે.
    function writeHistory(original) {
      var list = original.slice();
      var trimmed = 0;
      while (true) {
        var text = JSON.stringify(list);
        if (tryWrite(KEYS.history, text)) return { saved: true, trimmed: trimmed };
        if (!available) break;
        var i = list.length - 1;
        while (i > 0 && !list[i].questions) i--;
        if (i > 0) {
          list[i] = Object.assign({}, list[i], { detailsRemoved: true });
          delete list[i].questions; delete list[i].answers; delete list[i].marked;
          trimmed++;
        } else if (list.length > 1) {
          list.pop(); trimmed++;
        } else break;
      }
      // કંઈ લખાયું નથી: જૂનો સંગ્રહ યથાવત્ છે, મેમરીમાં પૂરી યાદી રાખો
      memory[KEYS.history] = JSON.stringify(original);
      return { saved: false, trimmed: 0 };
    }

    var api = {
      KEYS: KEYS,
      MAX_HISTORY: MAX_HISTORY,
      corrupted: [],
      isAvailable: function () { return available; },

      getSession: function () { return read(KEYS.session, null); },
      saveSession: function (session) {
        var text = JSON.stringify(session);
        if (tryWrite(KEYS.session, text)) return true;
        // જૂનો ઇતિહાસ નાનો કરીને ફરી પ્રયાસ
        var list = getHistory();
        for (var i = list.length - 1; i > 0; i--) {
          if (!list[i].questions) continue;
          list[i].detailsRemoved = true;
          delete list[i].questions; delete list[i].answers; delete list[i].marked;
          tryWrite(KEYS.history, JSON.stringify(list));
          if (tryWrite(KEYS.session, text)) return true;
        }
        memory[KEYS.session] = text;
        return false;
      },
      clearSession: function () { remove(KEYS.session); },

      getHistory: getHistory,
      getResult: function (id) {
        return getHistory().filter(function (r) { return r.attemptId === id; })[0] || null;
      },
      // એક જ attemptId બે વાર ક્યારેય સાચવાતો નથી.
      addResult: function (result) {
        var list = getHistory();
        if (list.some(function (r) { return r.attemptId === result.attemptId; })) {
          var retry = GEP.has(memory, KEYS.history) ? writeHistory(list) : { saved: true, trimmed: 0 };
          retry.duplicate = true;
          return retry;
        }
        list.unshift(result);
        var over = Math.max(0, list.length - MAX_HISTORY);
        if (over) list.length = MAX_HISTORY;
        var out = writeHistory(list);
        out.trimmed += over;
        return out;
      },
      deleteResult: function (id) {
        return writeHistory(getHistory().filter(function (r) { return r.attemptId !== id; }));
      },
      clearHistory: function () { remove(KEYS.history); },

      getOverlay: function () {
        var o = read(KEYS.overlay, null) || {};
        return { upserts: o.upserts || {}, deleted: o.deleted || {} };
      },
      // પ્રશ્ન બેંક: સાચવાય તો જ true. નિષ્ફળ જાય તો કંઈ બદલાતું નથી.
      saveOverlay: function (overlay) { return tryWrite(KEYS.overlay, JSON.stringify(overlay)); },
      clearOverlay: function () { remove(KEYS.overlay); }
    };
    return api;
  };

  var browserBackend = null;
  try { browserBackend = root.localStorage || null; } catch (e) { browserBackend = null; }
  if (typeof root.document !== 'undefined') GEP.storage = GEP.createStorage(browserBackend);
})(typeof window !== 'undefined' ? window : globalThis);
