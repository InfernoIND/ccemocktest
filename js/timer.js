/*
 * કાઉન્ટડાઉન ટાઈમર.
 * બાકી સમય શરૂઆતના સમય પરથી ગણાય છે (ટિક ગણીને નહીં), તેથી રિફ્રેશ, બેકગ્રાઉન્ડ ટેબ
 * અથવા ધીમા ઉપકરણથી ફરક પડતો નથી. ઘડિયાળ પાછી કરવાથી સમય વધતો નથી.
 */
(function (root) {
  'use strict';
  var GEP = root.GEP || (root.GEP = {});

  GEP.createTimer = function (opt) {
    var now = opt.now || function () { return Date.now(); };
    var mono = opt.mono || function () { return root.performance.now(); };
    var setI = opt.setInterval || function (f, ms) { return root.setInterval(f, ms); };
    var clearI = opt.clearInterval || function (id) { root.clearInterval(id); };

    var baseElapsed = Math.max(0, opt.elapsedSec || 0);
    var baseMono = mono();
    var handle = null, expired = false, stopped = false;

    function elapsed() {
      return Math.max(0, (now() - opt.startedAt) / 1000, baseElapsed + (mono() - baseMono) / 1000);
    }
    function remaining() { return Math.max(0, opt.durationSec - elapsed()); }
    function stop() {
      stopped = true;
      if (handle !== null) { clearI(handle); handle = null; }
    }
    function tick() {
      if (stopped) return;
      var left = remaining();
      if (opt.onTick) opt.onTick(Math.ceil(left), elapsed());
      if (left <= 0 && !expired) {
        expired = true;
        stop();
        if (opt.onExpire) opt.onExpire();
      }
    }
    return {
      start: function () {
        if (handle !== null || stopped) return;
        handle = setI(tick, 250);
        tick();
      },
      stop: stop,
      tick: tick,
      elapsed: elapsed,
      remaining: remaining,
      running: function () { return handle !== null; }
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
