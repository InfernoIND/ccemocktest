/* અનંત પ્રશ્ન જનરેટર: દર વખતે નવા પ્રશ્નો + જવાબ, કોડથી ગણેલા. ઇન્ટરનેટ/API/ખર્ચ વગર. સ્તર 1=સરળ 2=મધ્યમ 3=કઠિન 4=નિષ્ણાત */
(function (root) {
  'use strict';
  var GEP = root.GEP || (root.GEP = {});
  var D = GEP.genData;
  var rand = Math.random;
  var GD = '૦૧૨૩૪૫૬૭૮૯';
  function ri(a, b) { return a + Math.floor(rand() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(rand() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function g(x) { return String(x).replace(/\d/g, function (d) { return GD[d]; }); }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function byLv(L, a, b, c, d) { return [a, b, c, d][L - 1]; }
  var AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var rupee = function (n) { return '₹' + g(n); };
  var withU = function (u) { return function (n) { return g(n) + ' ' + u; }; };
  var pct = function (n) { return g(n) + '%'; };

  function mk(topic, q, o, ex) { return { topic: topic, q: q, options: o.options, idx: o.idx, ex: ex }; }
  // સંખ્યાત્મક જવાબ + ખોટા વિકલ્પો
  function numOpts(ans, step, fmt, extra, min) {
    if (Number.isInteger(ans)) step = Math.max(1, Math.round(step));
    var seen = {}; seen[ans] = 1; var pool = [];
    (extra || []).forEach(function (v) { if (!seen[v] && isFinite(v) && (min == null || v >= min)) { seen[v] = 1; pool.push(v); } });
    var picks = shuffle(pool).slice(0, 2);
    for (var k = 1; picks.length < 3 && k < 80; k++) {
      [1, -1].forEach(function (s) {
        var v = ans + s * step * k;
        if (picks.length < 3 && !seen[v] && (min == null || v >= min)) { seen[v] = 1; picks.push(v); }
      });
    }
    var all = shuffle(picks.concat([ans]));
    return { options: all.map(fmt), idx: all.indexOf(ans) };
  }
  function strOpts(ans, wrongs) {
    if (/^[A-Z]$/.test(ans)) wrongs = wrongs.concat(AL.split(''));
    var w = []; wrongs.forEach(function (x) { if (x !== ans && w.indexOf(x) === -1) w.push(x); });
    w = shuffle(w).slice(0, 3);
    var all = shuffle(w.concat([ans]));
    return { options: all, idx: all.indexOf(ans) };
  }

  /* ================= ગણિત (Quantitative Aptitude) ================= */
  var Q = {};
  Q.percent = function (L) {
    var v = ri(0, L >= 3 ? 3 : 1);
    if (v === 0) {
      var n = ri(2, byLv(L, 20, 50, 100, 150)) * 20, p = pick([5, 10, 15, 20, 25, 30, 40, 50, 60, 75]), a = n * p / 100;
      return mk('ટકાવારી', g(n) + ' ના ' + g(p) + '% કેટલા થાય?', numOpts(a, Math.max(1, Math.round(a / 8)), g, [], 0), g(n) + ' × ' + g(p) + ' ÷ ૧૦૦ = ' + g(a) + '.');
    }
    if (v === 1) {
      var x = ri(2, 30) * 20, k = pick([10, 20, 25, 30, 40, 50, 60, 75]), up = rand() < .6, y = up ? x + x * k / 100 : x - x * k / 100;
      return mk('ટકાવારી', 'કોઈ સંખ્યા ' + g(x) + ' થી ' + (up ? 'વધીને ' : 'ઘટીને ') + g(y) + ' થાય, તો તેમાં કેટલા ટકા ' + (up ? 'વધારો' : 'ઘટાડો') + ' થયો?',
        numOpts(k, 5, pct, [k + 10, k * 2], 1), 'ફેરફાર ' + g(Math.abs(y - x)) + '; ટકા = ' + g(Math.abs(y - x)) + ' ÷ ' + g(x) + ' × ૧૦૦ = ' + g(k) + '%.');
    }
    if (v === 2) {
      var n1 = ri(2, 40) * 20, p1 = pick([5, 10, 15, 20, 25, 30, 40]), n2 = ri(2, 40) * 20, p2 = pick([5, 10, 15, 20, 25, 30, 40]), r = n1 * p1 / 100 + n2 * p2 / 100;
      return mk('ટકાવારી', g(n1) + ' ના ' + g(p1) + '% અને ' + g(n2) + ' ના ' + g(p2) + '% નો સરવાળો કેટલો?', numOpts(r, Math.max(2, Math.round(r / 10)), g, [Math.abs(n1 * p1 / 100 - n2 * p2 / 100)], 0),
        g(n1 * p1 / 100) + ' + ' + g(n2 * p2 / 100) + ' = ' + g(r) + '.');
    }
    var pp = pick([10, 20, 30, 40, 50]), qq = pick([10, 20, 30, 40, 50]), net = pp - qq - pp * qq / 100;
    var f = function (n) { return n >= 0 ? g(n) + '% વધારો' : g(-n) + '% ઘટાડો'; };
    return mk('ટકાવારી', 'કોઈ કિંમતમાં પહેલાં ' + g(pp) + '% વધારો કર્યો અને પછી નવી કિંમતમાં ' + g(qq) + '% ઘટાડો કર્યો. મૂળ કિંમતની સરખામણીમાં કુલ ફેરફાર કેટલો?',
      numOpts(net, 5, f, [pp - qq, -(pp - qq), net + 5], -999), 'નેટ ફેરફાર = ' + g(pp) + ' − ' + g(qq) + ' − (' + g(pp) + '×' + g(qq) + ')/૧૦૦ = ' + (net >= 0 ? g(net) : '−' + g(-net)) + '%.');
  };
  Q.profit = function (L) {
    var cp = ri(5, byLv(L, 40, 80, 150, 250)) * 20, pr = pick([5, 10, 20, 25, 40, 50]);
    var v = ri(0, L === 1 ? 2 : L === 2 ? 3 : 4);
    if (v === 0) { var sp = cp * (100 + pr) / 100; return mk('નફો-ખોટ', rupee(cp) + ' માં ખરીદેલી વસ્તુ ' + g(pr) + '% નફાથી વેચતાં વેચાણ કિંમત કેટલી?', numOpts(sp, Math.max(5, sp / 20), rupee, [cp, cp * (100 - pr) / 100], 1), 'વેચાણ કિંમત = ' + g(cp) + ' × (૧૦૦+' + g(pr) + ')/૧૦૦ = ' + g(sp) + '.'); }
    if (v === 1) { var s2 = cp * (100 - pr) / 100; return mk('નફો-ખોટ', 'એક વસ્તુ ' + rupee(cp) + ' માં ખરીદી ' + rupee(s2) + ' માં વેચતાં કેટલા ટકા ખોટ જાય?', numOpts(pr, 5, pct, [pr * 2], 1), 'ખોટ ' + g(cp - s2) + '; ખોટ% = ' + g(cp - s2) + '/' + g(cp) + ' × ૧૦૦ = ' + g(pr) + '%.'); }
    if (v === 2) { var s3 = cp * (100 + pr) / 100; return mk('નફો-ખોટ', 'એક વસ્તુ ' + rupee(cp) + ' માં ખરીદી ' + rupee(s3) + ' માં વેચતાં કેટલા ટકા નફો થાય?', numOpts(pr, 5, pct, [pr * 2], 1), 'નફો% = ' + g(s3 - cp) + '/' + g(cp) + ' × ૧૦૦ = ' + g(pr) + '%.'); }
    if (v === 3) { var s4 = cp * (100 + pr) / 100; return mk('નફો-ખોટ', g(pr) + '% નફાથી એક વસ્તુ ' + rupee(s4) + ' માં વેચાય છે. તેની ખરીદ કિંમત કેટલી?', numOpts(cp, Math.max(5, cp / 20), rupee, [s4 - pr, cp + pr], 1), 'ખરીદ કિંમત = ' + g(s4) + ' × ૧૦૦/(૧૦૦+' + g(pr) + ') = ' + g(cp) + '.'); }
    var combos = [[20, 10], [20, 5], [50, 20], [40, 10], [30, 10], [50, 10], [60, 25], [20, 25], [40, 25], [80, 25]], c, res;
    do { c = pick(combos); res = (100 + c[0]) * (100 - c[1]) / 100 - 100; } while (Math.abs(res - Math.round(res)) > 1e-9 || res === 0);
    var fm = function (n) { return n > 0 ? g(n) + '% નફો' : g(-n) + '% ખોટ'; };
    return mk('નફો-ખોટ', 'દુકાનદાર વસ્તુની અંકિત કિંમત ખરીદ કિંમત કરતાં ' + g(c[0]) + '% વધુ રાખે છે અને અંકિત કિંમત પર ' + g(c[1]) + '% વટાવ આપે છે. તેને કેટલો નફો/ખોટ થાય?',
      numOpts(Math.round(res), 4, fm, [c[0] - c[1], -(c[0] - c[1])], -99), 'ધારો ખરીદ કિંમત ૧૦૦; અંકિત ' + g(100 + c[0]) + '; વેચાણ = ' + g((100 + c[0]) * (100 - c[1]) / 100) + '; ' + fm(Math.round(res)) + '.');
  };
  Q.interest = function (L) {
    var v = L === 1 ? ri(0, 1) : L === 2 ? ri(0, 2) : ri(1, 4);
    var P = ri(2, byLv(L, 20, 40, 80, 100)) * 500, R = pick([4, 5, 6, 8, 10]), T = pick([2, 3, 4, 5]), si = P * R * T / 100;
    if (v === 0) return mk('સાદું વ્યાજ', rupee(P) + ' નું વાર્ષિક ' + g(R) + '% ના સાદા વ્યાજે ' + g(T) + ' વર્ષનું વ્યાજ કેટલું?', numOpts(si, Math.max(10, si / 10), rupee, [P + si], 1), 'વ્યાજ = ' + g(P) + '×' + g(R) + '×' + g(T) + '/૧૦૦ = ' + g(si) + '.');
    if (v === 1) return mk('સાદું વ્યાજ', rupee(P) + ' નું ' + g(T) + ' વર્ષનું સાદું વ્યાજ ' + rupee(si) + ' થાય, તો વાર્ષિક દર કેટલો?', numOpts(R, 1, pct, [], 1), 'દર = ' + g(si) + '×૧૦૦/(' + g(P) + '×' + g(T) + ') = ' + g(R) + '%.');
    if (v === 2) { var Rr = pick([4, 5, 8, 10]), P2 = ri(2, 30) * 500, T2 = pick([2, 4, 5]), s2 = P2 * Rr * T2 / 100; return mk('સાદું વ્યાજ', 'કોઈ રકમનું વાર્ષિક ' + g(Rr) + '% ના સાદા વ્યાજે ' + g(T2) + ' વર્ષનું વ્યાજ ' + rupee(s2) + ' છે. મૂળ રકમ કેટલી?', numOpts(P2, 500, rupee, [P2 + s2], 1), 'મૂળ રકમ = ' + g(s2) + '×૧૦૦/(' + g(Rr) + '×' + g(T2) + ') = ' + g(P2) + '.'); }
    var r = pick([5, 10, 20]), base = r === 5 ? 400 : r === 10 ? 100 : 25, Pc = base * ri(2, 40) * (r === 10 ? 10 : 1);
    var ci = Pc * ((100 + r) * (100 + r) - 10000) / 10000;
    if (v === 3) return mk('ચક્રવૃદ્ધિ વ્યાજ', rupee(Pc) + ' નું વાર્ષિક ' + g(r) + '% ના ચક્રવૃદ્ધિ વ્યાજે ૨ વર્ષનું ચક્રવૃદ્ધિ વ્યાજ કેટલું?', numOpts(ci, Math.max(5, ci / 12), rupee, [Pc * r * 2 / 100], 1), 'રકમ = ' + g(Pc) + '×(૧+' + g(r) + '/૧૦૦)² = ' + g(Pc + ci) + '; વ્યાજ = ' + g(ci) + '.');
    var diff = Pc * r * r / 10000;
    return mk('ચક્રવૃદ્ધિ વ્યાજ', rupee(Pc) + ' પર વાર્ષિક ' + g(r) + '% ના દરે ૨ વર્ષના ચક્રવૃદ્ધિ વ્યાજ અને સાદા વ્યાજ વચ્ચેનો તફાવત કેટલો?', numOpts(diff, Math.max(1, diff / 4), rupee, [diff * 2, diff / 2], 1), 'તફાવત = P×(r/૧૦૦)² = ' + g(Pc) + '×(' + g(r) + '/૧૦૦)² = ' + g(diff) + '.');
  };
  Q.average = function (L) {
    var v = ri(0, L === 1 ? 0 : L === 2 ? 1 : 3);
    if (v === 0) { var xs = [], i; for (i = 0; i < 5; i++) xs.push(ri(10, byLv(L, 60, 90, 99, 99))); var t = xs.reduce(function (a, b) { return a + b; }, 0); xs[4] += (5 - t % 5) % 5; t = xs.reduce(function (a, b) { return a + b; }, 0); var a = t / 5;
      return mk('સરેરાશ', xs.map(g).join(', ') + ' ની સરેરાશ કેટલી?', numOpts(a, 2, g, [], 1), 'સરવાળો ' + g(t) + ' ÷ ૫ = ' + g(a) + '.'); }
    if (v === 1) { var n = pick([4, 5, 6, 9]), A = ri(10, 60), B = A + ri(1, 5), x = B * (n + 1) - n * A; return mk('સરેરાશ', g(n) + ' સંખ્યાની સરેરાશ ' + g(A) + ' છે. તેમાં સંખ્યા ' + g(x) + ' ઉમેરતાં નવી સરેરાશ કેટલી?', numOpts(B, 1, g, [], 1), 'નવી સરેરાશ = (' + g(n * A) + '+' + g(x) + ')/' + g(n + 1) + ' = ' + g(B) + '.'); }
    if (v === 2) { var m = pick([4, 5, 6, 8, 10]), A2 = ri(20, 70), old = ri(10, 60), dlt = m * ri(1, 4), nw = old + dlt; return mk('સરેરાશ', g(m) + ' સંખ્યાની સરેરાશ ' + g(A2) + ' છે. એક સંખ્યા ' + g(old) + ' ને બદલે ' + g(nw) + ' લેતાં નવી સરેરાશ કેટલી?', numOpts(A2 + dlt / m, 1, g, [A2 - dlt / m], 1), 'સરેરાશ ' + g(dlt) + '/' + g(m) + ' = ' + g(dlt / m) + ' જેટલી વધે; નવી = ' + g(A2 + dlt / m) + '.'); }
    var n1 = pick([10, 20, 30, 40]), n2 = pick([20, 30, 50, 60]), Av = ri(30, 70), tt = ri(1, 3), a1 = Av - n2 / gcd(n1, n2) * tt, a2 = Av + n1 / gcd(n1, n2) * tt;
    return mk('સરેરાશ', 'એક જૂથના ' + g(n1) + ' સભ્યોની સરેરાશ ઉંમર ' + g(a1) + ' વર્ષ અને બીજા જૂથના ' + g(n2) + ' સભ્યોની ' + g(a2) + ' વર્ષ છે. બંને જૂથની ભેગી સરેરાશ ઉંમર કેટલી?', numOpts(Av, 1, withU('વર્ષ'), [(a1 + a2) / 2 | 0], 1), 'કુલ = ' + g(n1 * a1) + ' + ' + g(n2 * a2) + ' = ' + g(n1 * a1 + n2 * a2) + '; ÷ ' + g(n1 + n2) + ' = ' + g(Av) + '.');
  };
  Q.ratio = function (L) {
    var pr = pick([[2, 3], [3, 5], [4, 5], [3, 7], [2, 5], [5, 7], [1, 4], [3, 4], [5, 8]]), a = pr[0], b = pr[1], u = ri(2, byLv(L, 20, 40, 60, 80));
    var v = ri(0, L === 1 ? 0 : L === 2 ? 1 : 3);
    if (v === 0) return mk('ગુણોત્તર', rupee((a + b) * u) + ' ને ' + g(a) + ':' + g(b) + ' ના ગુણોત્તરમાં વહેંચતાં મોટો ભાગ કેટલો?', numOpts(Math.max(a, b) * u, u, rupee, [Math.min(a, b) * u * 2], 1), 'એક ભાગ ' + g(u) + '; મોટો ભાગ = ' + g(Math.max(a, b) * u) + '.');
    if (v === 1) return mk('ગુણોત્તર', 'બે સંખ્યાઓનો ગુણોત્તર ' + g(a) + ':' + g(b) + ' છે. નાની સંખ્યા ' + g(Math.min(a, b) * u) + ' હોય, તો મોટી સંખ્યા કેટલી?', numOpts(Math.max(a, b) * u, u, g, [], 1), 'એક ભાગ ' + g(u) + '; મોટી = ' + g(Math.max(a, b) * u) + '.');
    if (v === 2) { var c = pick([2, 3, 4, 5]), d = pick([3, 5, 7]), A = a * c, B = b * c, C = b * d, t = gcd(gcd(A, B), C); if (a === b || b === d) return Q.ratio(L);
      var ans = (A / t) + ':' + (B / t) + ':' + (C / t); var mkS = function (x, y, z) { return g(x) + ':' + g(y) + ':' + g(z); };
      return mk('ગુણોત્તર', 'A : B = ' + g(a) + ':' + g(b) + ' અને B : C = ' + g(c) + ':' + g(d) + ' હોય, તો A : B : C = ?', strOpts(mkS(A / t, B / t, C / t), [mkS(a, b, d), mkS(a * d, b * d, c), mkS(a, c, d), mkS(A / t + 1, B / t, C / t), mkS(a * c, b * d, d * c)]),
        'A:B:C = ' + mkS(A, B, C) + (t > 1 ? ' → ' + mkS(A / t, B / t, C / t) : '') + '.'); }
    var aa = pick([2, 3, 4]), bb = aa + pick([1, 2, 3]), k = ri(3, 12), x = ri(3, 12), n1 = aa * k + x, n2 = bb * k + x, tg = gcd(n1, n2), r1 = n1 / tg, r2 = n2 / tg;
    if (r1 === aa && r2 === bb) return Q.ratio(L);
    return mk('ગુણોત્તર', 'બે સંખ્યાઓનો ગુણોત્તર ' + g(aa) + ':' + g(bb) + ' છે. દરેકમાં ' + g(x) + ' ઉમેરતાં ગુણોત્તર ' + g(r1) + ':' + g(r2) + ' થાય છે. મોટી સંખ્યા કઈ?', numOpts(bb * k, k, g, [aa * k, n2], 1), 'ધારો સંખ્યાઓ ' + g(aa) + 'k, ' + g(bb) + 'k. (' + g(aa) + 'k+' + g(x) + ')/(' + g(bb) + 'k+' + g(x) + ') = ' + g(r1) + '/' + g(r2) + ' ⇒ k = ' + g(k) + '; મોટી = ' + g(bb * k) + '.');
  };
  var WORK = [[10, 15], [12, 24], [20, 30], [15, 30], [12, 12], [30, 45], [24, 24], [8, 8], [6, 12], [18, 36], [20, 20], [12, 6], [30, 30], [40, 60], [10, 40], [16, 48], [9, 18], [14, 28]];
  Q.work = function (L) {
    var v = ri(0, L === 1 ? 0 : L === 2 ? 2 : 4), pr = pick(WORK), x = pr[0], y = pr[1], d = x * y / (x + y);
    if (v === 0) return mk('કામ અને સમય', 'A એક કામ ' + g(x) + ' દિવસમાં અને B એ જ કામ ' + g(y) + ' દિવસમાં પૂરું કરે છે. બંને સાથે મળીને કેટલા દિવસમાં પૂરું કરે?', numOpts(d, 1, withU('દિવસ'), [(x + y) / 2], 1), '૧ દિવસનું કામ = ૧/' + g(x) + ' + ૧/' + g(y) + ' = ૧/' + g(d) + '; ' + g(d) + ' દિવસ.');
    if (v === 1) return mk('કામ અને સમય', 'A અને B સાથે કામ ' + g(d) + ' દિવસમાં પૂરું કરે છે. A એકલો ' + g(x) + ' દિવસમાં કરે, તો B એકલો કેટલા દિવસમાં કરે?', numOpts(y, 2, withU('દિવસ'), [x + d, Math.abs(x - d)], 1), '૧/' + g(d) + ' − ૧/' + g(x) + ' = ૧/' + g(y) + '; B = ' + g(y) + ' દિવસ.');
    if (v === 2) { var tr = pick([[12, 24, 8], [10, 15, 30], [20, 30, 60], [6, 12, 12], [15, 30, 10], [18, 36, 12], [24, 48, 16]]), s = 1 / tr[0] + 1 / tr[1] + 1 / tr[2], t = Math.round(1 / s);
      if (Math.abs(1 / s - t) > 1e-9) return Q.work(L);
      return mk('કામ અને સમય', 'A, B, C એકલા કામ અનુક્રમે ' + g(tr[0]) + ', ' + g(tr[1]) + ', ' + g(tr[2]) + ' દિવસમાં કરે છે. ત્રણે સાથે કેટલા દિવસમાં પૂરું કરે?', numOpts(t, 1, withU('દિવસ'), [], 1), 'સાથેનું ૧ દિવસનું કામ = ૧/' + g(tr[0]) + '+૧/' + g(tr[1]) + '+૧/' + g(tr[2]) + ' = ૧/' + g(t) + '.'); }
    if (v === 3) { var fx = pick([[12, 20], [10, 15], [20, 30], [12, 24], [15, 10], [30, 20]]); var ox = fx[0], oz = fx[1];
      if (oz <= ox) { var tmp = ox; ox = oz; oz = tmp + ox; }
      var tm = ox * oz / (oz - ox); if (Math.abs(tm - Math.round(tm)) > 1e-9) return Q.work(L);
      return mk('નળ અને ટાંકી', 'એક નળ ટાંકી ' + g(ox) + ' કલાકમાં ભરે છે અને બીજો નળ આખી ભરેલી ટાંકી ' + g(oz) + ' કલાકમાં ખાલી કરે છે. બંને નળ ખુલ્લા હોય તો ખાલી ટાંકી કેટલા કલાકમાં ભરાય?', numOpts(tm, 2, withU('કલાક'), [ox + oz], 1), '૧/' + g(ox) + ' − ૧/' + g(oz) + ' = ૧/' + g(tm) + '; ' + g(tm) + ' કલાક.'); }
    var t0 = ri(1, 4), a = pr[0], b = pr[1], left = (1 - t0 * (1 / a + 1 / b)) * b;
    if (left <= 0 || Math.abs(left - Math.round(left)) > 1e-9) return Q.work(L);
    left = Math.round(left);
    return mk('કામ અને સમય', 'A એકલો કામ ' + g(a) + ' દિવસમાં અને B એકલો ' + g(b) + ' દિવસમાં કરે છે. બંનેએ ' + g(t0) + ' દિવસ સાથે કામ કર્યું, પછી A નીકળી ગયો. બાકીનું કામ B એકલો કેટલા દિવસમાં પૂરું કરશે?', numOpts(left, 1, withU('દિવસ'), [], 1),
      g(t0) + ' દિવસમાં થયેલું કામ = ' + g(t0) + '(૧/' + g(a) + '+૧/' + g(b) + '); બાકીનું B ના દરે ' + g(left) + ' દિવસ.');
  };
  Q.speed = function (L) {
    var v = ri(0, L === 1 ? 1 : L === 2 ? 2 : 4);
    if (v === 0) { var s = ri(6, 18) * 5, t = ri(2, 8); return mk('સમય અને અંતર', 'એક કાર ' + g(s) + ' કિમી/કલાકની ઝડપે ' + g(t) + ' કલાક ચાલે, તો કેટલું અંતર કાપશે?', numOpts(s * t, s, withU('કિમી'), [], 1), g(s) + '×' + g(t) + ' = ' + g(s * t) + '.'); }
    if (v === 1) { var pr = pick([[36, 10], [54, 15], [72, 20], [90, 25]]), tt = pick([6, 8, 10, 12, 15, 20]); return mk('ટ્રેન', g(pr[1] * tt) + ' મીટર લાંબી ટ્રેન ' + g(pr[0]) + ' કિમી/કલાકની ઝડપે થાંભલાને કેટલા સમયમાં પસાર કરે?', numOpts(tt, 2, withU('સેકન્ડ'), [], 1), 'ઝડપ = ' + g(pr[0]) + '×૫/૧૮ = ' + g(pr[1]) + ' મી/સે; સમય ' + g(tt) + ' સેકન્ડ.'); }
    if (v === 2) { var p2 = pick([[40, 60, 48], [30, 60, 40], [60, 90, 72], [20, 30, 24], [50, 75, 60], [30, 45, 36]]); return mk('સમય અને અંતર', 'કોઈ અંતર ' + g(p2[0]) + ' કિમી/કલાકની ઝડપે જઈ સમાન અંતર ' + g(p2[1]) + ' કિમી/કલાકની ઝડપે પાછા ફરતાં સરેરાશ ઝડપ કેટલી?', numOpts(p2[2], 2, withU('કિમી/કલાક'), [(p2[0] + p2[1]) / 2], 1), 'સરેરાશ = ૨×' + g(p2[0]) + '×' + g(p2[1]) + '/(' + g(p2[0]) + '+' + g(p2[1]) + ') = ' + g(p2[2]) + '.'); }
    if (v === 3) { var sm = pick([54, 72, 90, 108]), v1 = ri(2, sm / 9 - 2) * 9 / 1 | 0; v1 = Math.min(Math.max(v1, 18), sm - 18); var v2 = sm - v1, ms = sm * 5 / 18, l1 = ms * ri(2, 6) * 2, l2 = ms * ri(1, 4) * 2, tm = (l1 + l2) / ms;
      return mk('ટ્રેન', g(l1) + ' મી. અને ' + g(l2) + ' મી. લાંબી બે ટ્રેન સામસામી દિશામાં ' + g(v1) + ' અને ' + g(v2) + ' કિમી/કલાકની ઝડપે જાય છે. એકબીજાને સંપૂર્ણ પસાર કરતાં કેટલો સમય લાગે?', numOpts(tm, 1, withU('સેકન્ડ'), [], 1), 'સાપેક્ષ ઝડપ = ' + g(sm) + '×૫/૧૮ = ' + g(ms) + ' મી/સે; સમય = ' + g(l1 + l2) + '/' + g(ms) + ' = ' + g(tm) + ' સેકન્ડ.'); }
    var a = ri(3, 8) * 5, b = ri(3, 8) * 5, hd = ri(1, 3), D0 = (a + b) * ri(2, 6) + a * hd, tm2 = (D0 - a * hd) / (a + b);
    return mk('સમય અને અંતર', 'બે શહેરો વચ્ચે ' + g(D0) + ' કિમી અંતર છે. A પહેલા ' + g(a) + ' કિમી/કલાકે નીકળે છે અને ' + g(hd) + ' કલાક પછી B સામેથી ' + g(b) + ' કિમી/કલાકે નીકળે છે. B ના નીકળ્યા પછી તેઓ કેટલા કલાકે મળશે?', numOpts(tm2, 1, withU('કલાક'), [D0 / (a + b)], 1), g(hd) + ' કલાકમાં A ' + g(a * hd) + ' કિમી ગયો; બાકી ' + g(D0 - a * hd) + ' ÷ ' + g(a + b) + ' = ' + g(tm2) + '.');
  };
  Q.lcm = function (L) {
    var v = ri(0, L === 1 ? 1 : L === 2 ? 1 : 3);
    var h = pick([2, 3, 4, 5, 6, 7, 8, 9, 12]), mn = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 7], [2, 7], [4, 7]]), a = h * mn[0], b = h * mn[1];
    if (v === 0) return mk('ગુ.સા.અ. - લ.સા.અ.', g(a) + ' અને ' + g(b) + ' નો ગુ.સા.અ. (HCF) કેટલો?', numOpts(h, 1, g, [a, b, mn[0]], 1), 'સામાન્ય અવયવોમાં સૌથી મોટો = ' + g(h) + '.');
    if (v === 1) return mk('ગુ.સા.અ. - લ.સા.અ.', g(a) + ' અને ' + g(b) + ' નો લ.સા.અ. (LCM) કેટલો?', numOpts(lcm(a, b), h, g, [a * b], 1), 'લ.સા.અ. = ' + g(a) + '×' + g(b) + '/' + g(h) + ' = ' + g(lcm(a, b)) + '.');
    var tr = pick([[4, 6, 8], [6, 8, 12], [3, 4, 5], [6, 9, 15], [8, 12, 20], [10, 15, 25], [12, 18, 24], [5, 6, 9]]), l = lcm(lcm(tr[0], tr[1]), tr[2]);
    if (v === 2) return mk('ગુ.સા.અ. - લ.સા.અ.', g(tr[0]) + ', ' + g(tr[1]) + ' અને ' + g(tr[2]) + ' થી પૂરેપૂરી ભાગી શકાય તેવી સૌથી નાની સંખ્યા કઈ?', numOpts(l, Math.max(1, tr[0]), g, [tr[0] * tr[1] * tr[2]], 1), 'ત્રણેનો લ.સા.અ. = ' + g(l) + '.');
    var rm = ri(1, 3);
    return mk('ગુ.સા.અ. - લ.સા.અ.', g(tr[0]) + ', ' + g(tr[1]) + ' અને ' + g(tr[2]) + ' થી ભાગતાં દરેકમાં શેષ ' + g(rm) + ' વધે તેવી સૌથી નાની સંખ્યા કઈ?', numOpts(l + rm, Math.max(1, tr[0]), g, [l, l - rm, 2 * l + rm], 1), 'લ.સા.અ. + શેષ = ' + g(l) + ' + ' + g(rm) + ' = ' + g(l + rm) + '.');
  };
  Q.geometry = function (L) {
    var v = ri(0, L === 1 ? 2 : L === 2 ? 4 : 7);
    if (v === 0) { var l = ri(5, 40), b = ri(3, 30); return mk('ક્ષેત્રફળ-પરિમિતિ', 'લંબચોરસની લંબાઈ ' + g(l) + ' મી. અને પહોળાઈ ' + g(b) + ' મી. હોય, તો તેનું ક્ષેત્રફળ કેટલું?', numOpts(l * b, l, withU('ચો.મી.'), [2 * (l + b)], 1), g(l) + '×' + g(b) + ' = ' + g(l * b) + '.'); }
    if (v === 1) { var s = ri(4, 30), p = 4 * s; return mk('ક્ષેત્રફળ-પરિમિતિ', 'ચોરસની પરિમિતિ ' + g(p) + ' મી. હોય, તો તેનું ક્ષેત્રફળ કેટલું?', numOpts(s * s, s, withU('ચો.મી.'), [p], 1), 'બાજુ ' + g(s) + '; ક્ષેત્રફળ ' + g(s * s) + '.'); }
    if (v === 2) { var a = ri(3, 15); return mk('ઘનફળ', a % 2 ? g(a) + ' સેમી બાજુવાળા ઘનનું ઘનફળ કેટલું?' : g(a) + ' સેમી બાજુવાળા ઘનની કુલ સપાટીનું ક્ષેત્રફળ કેટલું?', a % 2 ? numOpts(a * a * a, a, withU('ઘ.સેમી'), [6 * a * a], 1) : numOpts(6 * a * a, a, withU('ચો.સેમી'), [a * a * a], 1), a % 2 ? g(a) + '³ = ' + g(a * a * a) + '.' : '૬×' + g(a) + '² = ' + g(6 * a * a) + '.'); }
    if (v === 3) { var r = pick([7, 14, 21, 28]); return mk('ક્ષેત્રફળ-પરિમિતિ', g(r) + ' સેમી ત્રિજ્યાવાળા વર્તુળનું ક્ષેત્રફળ કેટલું? (π = ૨૨/૭)', numOpts(22 * r * r / 7, r * 2, withU('ચો.સેમી'), [44 * r / 7], 1), '૨૨/૭×' + g(r) + '² = ' + g(22 * r * r / 7) + '.'); }
    if (v === 4) { var t = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [20, 21, 29]]); return mk('ક્ષેત્રફળ-પરિમિતિ', 'લંબચોરસની બાજુઓ ' + g(t[0]) + ' સેમી અને ' + g(t[1]) + ' સેમી છે. તેનો વિકર્ણ કેટલો?', numOpts(t[2], 1, withU('સેમી'), [t[0] + t[1]], 1), '√(' + g(t[0]) + '²+' + g(t[1]) + '²) = ' + g(t[2]) + '.'); }
    if (v === 5) { var l5 = ri(8, 40), b5 = ri(6, 30), w = ri(1, 4), ar = (l5 + 2 * w) * (b5 + 2 * w) - l5 * b5; return mk('ક્ષેત્રફળ-પરિમિતિ', g(l5) + ' મી. × ' + g(b5) + ' મી. ના બગીચાની બહારની બાજુ ' + g(w) + ' મી. પહોળો રસ્તો છે. રસ્તાનું ક્ષેત્રફળ કેટલું?', numOpts(ar, 4, withU('ચો.મી.'), [4 * w * (l5 + b5)], 1), '(' + g(l5 + 2 * w) + '×' + g(b5 + 2 * w) + ') − ' + g(l5 * b5) + ' = ' + g(ar) + '.'); }
    if (v === 6) { var l6 = ri(10, 60), b6 = ri(8, 40), rt = ri(2, 9) * 5, cost = 2 * (l6 + b6) * rt; return mk('ક્ષેત્રફળ-પરિમિતિ', g(l6) + ' મી. × ' + g(b6) + ' મી. ના મેદાનને તાર-વાડ કરવાનો ખર્ચ પ્રતિ મીટર ' + rupee(rt) + ' હોય, તો કુલ ખર્ચ કેટલો?', numOpts(cost, rt * 5, rupee, [l6 * b6 * rt], 1), 'પરિમિતિ ' + g(2 * (l6 + b6)) + ' × ' + g(rt) + ' = ' + g(cost) + '.'); }
    var r7 = pick([7, 14, 21]), h7 = ri(2, 10), vol = 22 * r7 * r7 * h7 / 7; return mk('ઘનફળ', 'નળાકારની ત્રિજ્યા ' + g(r7) + ' સેમી અને ઊંચાઈ ' + g(h7) + ' સેમી છે. તેનું ઘનફળ કેટલું? (π = ૨૨/૭)', numOpts(vol, r7 * 4, withU('ઘ.સેમી'), [vol / 3], 1), 'πr²h = ૨૨/૭×' + g(r7) + '²×' + g(h7) + ' = ' + g(vol) + '.');
  };
  Q.age = function (L) {
    var v = ri(0, L === 1 ? 0 : L === 2 ? 1 : 3);
    if (v === 0) { var s = ri(5, 20), k = pick([2, 3, 4]); return mk('ઉંમર', 'પિતાની ઉંમર પુત્ર કરતાં ' + g(k) + ' ગણી છે. બંનેની ઉંમરનો સરવાળો ' + g((k + 1) * s) + ' વર્ષ હોય, તો પિતાની ઉંમર કેટલી?', numOpts(k * s, 2, withU('વર્ષ'), [s], 1), 'પુત્ર = ' + g(s) + '; પિતા = ' + g(k * s) + '.'); }
    if (v === 1) { var f = ri(30, 50), so = ri(8, 20), n = ri(3, 8); return mk('ઉંમર', 'હાલ પિતાની ઉંમર ' + g(f) + ' અને પુત્રની ' + g(so) + ' વર્ષ છે. ' + g(n) + ' વર્ષ પછી બંનેની ઉંમરનો સરવાળો કેટલો થશે?', numOpts(f + so + 2 * n, 2, withU('વર્ષ'), [f + so + n], 1), g(f) + '+' + g(so) + '+૨×' + g(n) + ' = ' + g(f + so + 2 * n) + '.'); }
    if (v === 2) { var a = pick([[3, 2], [4, 3], [5, 3], [5, 4], [7, 4]]), k2 = ri(3, 9), nn = ri(2, 6), S = (a[0] + a[1]) * k2 + 2 * nn; return mk('ઉંમર', 'બે વ્યક્તિની ઉંમરનો ગુણોત્તર ' + g(a[0]) + ':' + g(a[1]) + ' છે. ' + g(nn) + ' વર્ષ પછી તેમની ઉંમરનો સરવાળો ' + g(S) + ' વર્ષ થાય, તો મોટી વ્યક્તિની હાલની ઉંમર કેટલી?', numOpts(a[0] * k2, 1, withU('વર્ષ'), [a[0] * k2 + nn], 1), 'હાલનો સરવાળો ' + g(S - 2 * nn) + '; ' + g(a[0] + a[1]) + ' ભાગ ⇒ ભાગ = ' + g(k2) + '; મોટી = ' + g(a[0] * k2) + '.'); }
    var so4 = ri(14, 26), m = ri(2, 8), j = pick([3, 4]), fa = j * (so4 - m) + m, nn4 = ri(3, 10);
    return mk('ઉંમર', g(m) + ' વર્ષ પહેલાં પિતાની ઉંમર પુત્રની ઉંમર કરતાં ' + g(j) + ' ગણી હતી. પુત્રની હાલની ઉંમર ' + g(so4) + ' વર્ષ હોય, તો ' + g(nn4) + ' વર્ષ પછી પિતાની ઉંમર કેટલી થશે?', numOpts(fa + nn4, 2, withU('વર્ષ'), [j * so4 + nn4], 1), 'પુત્ર ' + g(m) + ' વર્ષ પહેલાં ' + g(so4 - m) + '; પિતા ત્યારે ' + g(j * (so4 - m)) + '; હાલ ' + g(fa) + '; ' + g(nn4) + ' વર્ષ પછી ' + g(fa + nn4) + '.');
  };
  Q.simplify = function (L) {
    var v = ri(0, L === 1 ? 0 : L === 2 ? 2 : 4);
    if (v === 0) { var a = ri(10, 60), b = ri(2, 9), c = ri(2, 9), d = ri(1, 30), ans = a + b * c - d; return mk('સાદું રૂપ', 'સાદું રૂપ આપો: ' + g(a) + ' + ' + g(b) + ' × ' + g(c) + ' − ' + g(d), numOpts(ans, 1, g, [(a + b) * c - d], 0), 'પહેલાં ગુણાકાર: ' + g(b * c) + '; ' + g(a) + '+' + g(b * c) + '−' + g(d) + ' = ' + g(ans) + '.'); }
    if (v === 1) { var c1 = ri(2, 9), d1 = ri(2, 9), s = ri(2, 12) * d1, b1 = ri(1, s - 1), a1 = s - b1; return mk('સાદું રૂપ', 'સાદું રૂપ આપો: (' + g(a1) + ' + ' + g(b1) + ') × ' + g(c1) + ' ÷ ' + g(d1), numOpts(s * c1 / d1, 2, g, [], 0), g(s) + '×' + g(c1) + '÷' + g(d1) + ' = ' + g(s * c1 / d1) + '.'); }
    if (v === 2) { var x = ri(11, 40), y = ri(2, 10); return mk('સાદું રૂપ', g(x) + '² − ' + g(y) + '² = ?', numOpts(x * x - y * y, 10, g, [(x - y) * (x - y)], 0), '(' + g(x) + '+' + g(y) + ')(' + g(x) + '−' + g(y) + ') = ' + g(x * x - y * y) + '.'); }
    if (v === 3) { var p = ri(5, 20), q = ri(2, 8), ans3 = p * p + q * q + 2 * p * q; return mk('સાદું રૂપ', '(' + g(p) + ' + ' + g(q) + ')² = ?', numOpts(ans3, 2 * q, g, [p * p + q * q, p * p + q * q + p * q], 0), '(a+b)² = a²+b²+૨ab = ' + g(ans3) + '.'); }
    var sq = ri(5, 20), cu = ri(2, 8), ex = ri(1, 30); return mk('સાદું રૂપ', '√' + g(sq * sq) + ' + ∛' + g(cu * cu * cu) + ' − ' + g(ex) + ' = ?', numOpts(sq + cu - ex, 1, g, [sq * sq + cu - ex], -99), g(sq) + ' + ' + g(cu) + ' − ' + g(ex) + ' = ' + g(sq + cu - ex) + '.');
  };
  Q.numbers = function (L) {
    var v = ri(0, L === 1 ? 2 : L === 2 ? 3 : 5);
    if (v === 0) { var n = ri(10, 60); return mk('સંખ્યા પદ્ધતિ', '૧ થી ' + g(n) + ' સુધીની પ્રાકૃતિક સંખ્યાઓનો સરવાળો કેટલો?', numOpts(n * (n + 1) / 2, n, g, [n * n], 1), 'n(n+1)/૨ = ' + g(n * (n + 1) / 2) + '.'); }
    if (v === 1) { var d = ri(5, 19), a = ri(100, 999), r = a % d; return mk('સંખ્યા પદ્ધતિ', g(a) + ' ને ' + g(d) + ' વડે ભાગતાં શેષ કેટલી?', numOpts(r, 1, g, [], 0), g(a) + ' = ' + g(d) + '×' + g((a - r) / d) + ' + ' + g(r) + '.'); }
    if (v === 2) { var m = ri(12, 45); return Math.random() < .5 ? mk('સંખ્યા પદ્ધતિ', '√' + g(m * m) + ' = ?', numOpts(m, 1, g, [], 2), g(m) + '×' + g(m) + ' = ' + g(m * m) + '.') : mk('સંખ્યા પદ્ધતિ', g(Math.min(m, 15)) + ' નો ઘન કેટલો?', numOpts(Math.pow(Math.min(m, 15), 3), Math.min(m, 15) * 3, g, [], 1), g(Math.min(m, 15)) + '³ = ' + g(Math.pow(Math.min(m, 15), 3)) + '.'); }
    if (v === 3) { var b = ri(2, 9), e = ri(10, 99), cyc = []; var last = (function () { var x = 1; for (var i = 0; i < e; i++) x = (x * b) % 10; return x; })();
      return mk('સંખ્યા પદ્ધતિ', g(b) + '^' + g(e) + ' નો એકમનો અંક કયો?', numOpts(last, 1, g, [], 0), 'એકમના અંકનું ચક્ર પુનરાવર્તિત થાય છે; ' + g(b) + '^' + g(e) + ' નો એકમ અંક ' + g(last) + '.'); }
    if (v === 4) { var k = ri(3, 12), lo = ri(10, 100), hi = lo + ri(50, 300), c = Math.floor(hi / k) - Math.floor((lo - 1) / k); return mk('સંખ્યા પદ્ધતિ', g(lo) + ' થી ' + g(hi) + ' સુધી (બંને સહિત) ' + g(k) + ' ના કેટલા ગુણિત આવે?', numOpts(c, 1, g, [c + 1, c - 1], 0), '⌊' + g(hi) + '/' + g(k) + '⌋ − ⌊' + g(lo - 1) + '/' + g(k) + '⌋ = ' + g(c) + '.'); }
    var N = pick([12, 18, 20, 24, 28, 30, 36, 40, 42, 48, 60, 72]), cnt = 0; for (var i = 1; i <= N; i++) if (N % i === 0) cnt++;
    return mk('સંખ્યા પદ્ધતિ', g(N) + ' ના કુલ કેટલા અવયવ (ભાજક) છે?', numOpts(cnt, 1, g, [cnt + 2, cnt - 2], 2), g(N) + ' ના અવયવ ગણતાં કુલ ' + g(cnt) + ' મળે.');
  };
  Q.stats = function (L) {
    var v = ri(0, L === 1 ? 1 : 2);
    if (v === 0) { var xs = []; while (xs.length < 5) { var t = ri(5, 99); if (xs.indexOf(t) < 0) xs.push(t); } var s = xs.slice().sort(function (a, b) { return a - b; }), m = s[2];
      return mk('આંકડાશાસ્ત્ર', xs.map(g).join(', ') + ' નો મધ્યસ્થ કેટલો?', numOpts(m, 1, g, [s[1], s[3]], 1), 'ચડતા ક્રમમાં: ' + s.map(g).join(', ') + '; વચ્ચેનો = ' + g(m) + '.'); }
    if (v === 1) { var base = []; while (base.length < 4) { var u = ri(5, 60); if (base.indexOf(u) < 0) base.push(u); } var mo = pick(base), arr = shuffle(base.concat([mo, mo])); return mk('આંકડાશાસ્ત્ર', arr.map(g).join(', ') + ' નો બહુલક કેટલો?', numOpts(mo, 1, g, base.filter(function (x) { return x !== mo; }), 1), g(mo) + ' સૌથી વધુ વાર (૩ વાર) આવે છે.'); }
    var n = pick([5, 6, 8]), Av = ri(20, 60), rm = ri(5, 90), M2 = Av + (Av * n - rm) / (n - 1) - Av; 
    var tot = Av * n, rest = tot - rm; if (rest % (n - 1) !== 0) return Q.stats(L); var Av2 = rest / (n - 1);
    return mk('આંકડાશાસ્ત્ર', g(n) + ' સંખ્યાની સરેરાશ ' + g(Av) + ' છે. એક સંખ્યા ' + g(rm) + ' કાઢી નાખતાં બાકીની સંખ્યાઓની સરેરાશ કેટલી થાય?', numOpts(Av2, 1, g, [], 0), 'કુલ ' + g(tot) + ' − ' + g(rm) + ' = ' + g(rest) + '; ÷ ' + g(n - 1) + ' = ' + g(Av2) + '.');
  };
  Q.boat = function (L) {
    var b = ri(8, 20), u = ri(2, 6); if (u >= b) u = 2;
    var v = ri(0, L === 1 ? 0 : L === 2 ? 1 : 3);
    if (v <= 1) { var down = v === 0 ? rand() < .5 : true; var ans = down ? b + u : b - u; return mk('નાવ અને પ્રવાહ', 'સ્થિર પાણીમાં નાવની ઝડપ ' + g(b) + ' કિમી/કલાક અને પ્રવાહની ઝડપ ' + g(u) + ' કિમી/કલાક છે. ' + (down ? 'પ્રવાહની દિશામાં' : 'પ્રવાહની વિરુદ્ધ') + ' નાવની ઝડપ કેટલી?', numOpts(ans, 1, withU('કિમી/કલાક'), [b, down ? b - u : b + u], 1), (down ? 'ઝડપ+પ્રવાહ' : 'ઝડપ−પ્રવાહ') + ' = ' + g(ans) + '.'); }
    if (v === 2) { var dn = b + u, up = b - u; return mk('નાવ અને પ્રવાહ', 'નાવની પ્રવાહની દિશામાં ઝડપ ' + g(dn) + ' અને પ્રવાહની વિરુદ્ધ ઝડપ ' + g(up) + ' કિમી/કલાક છે. પ્રવાહની ઝડપ કેટલી?', numOpts(u, 1, withU('કિમી/કલાક'), [b], 1), '(' + g(dn) + '−' + g(up) + ')/૨ = ' + g(u) + '.'); }
    var l = lcm(b + u, b - u), dist = l * (l > 60 ? 1 : ri(1, 3)); if (dist > 400) return Q.boat(L);
    var tm = dist / (b + u) + dist / (b - u);
    return mk('નાવ અને પ્રવાહ', 'સ્થિર પાણીમાં ઝડપ ' + g(b) + ' અને પ્રવાહની ઝડપ ' + g(u) + ' કિમી/કલાક છે. નાવ ' + g(dist) + ' કિમી પ્રવાહની દિશામાં જઈ પાછી આવે, તો કુલ સમય કેટલો?', numOpts(tm, 1, withU('કલાક'), [2 * dist / b | 0], 1), g(dist) + '/' + g(b + u) + ' + ' + g(dist) + '/' + g(b - u) + ' = ' + g(tm) + ' કલાક.');
  };
  var QUANT = Object.keys(Q).map(function (k) { return Q[k]; });

  /* ================= તાર્કિક ક્ષમતા (Reasoning) ================= */
  var R = {};
  R.series = function (L) {
    var v = ri(0, byLv(L, 2, 5, 8, 10));
    if (v === 0) { var a = ri(1, 40), d = pick([2, 3, 4, 5, 6, 7, 8, 9, 11, 12]); return mk('સંખ્યા શ્રેણી', 'શ્રેણી પૂર્ણ કરો: ' + [0, 1, 2, 3, 4].map(function (k) { return g(a + d * k); }).join(', ') + ', ?', numOpts(a + 5 * d, 1, g, [a + 5 * d + d, a + 4 * d + 1], 1), 'દરેક વખતે ' + g(d) + ' ઉમેરાય છે; જવાબ ' + g(a + 5 * d) + '.'); }
    if (v === 1) { var pr = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47], s = ri(0, 7), ans = pr[s + 5]; return mk('સંખ્યા શ્રેણી', 'શ્રેણી પૂર્ણ કરો: ' + pr.slice(s, s + 5).map(g).join(', ') + ', ?', numOpts(ans, 2, g, [ans + 1, ans - 1, ans + 2].filter(function (x) { return pr.indexOf(x) < 0; }), 1), 'ક્રમિક અવિભાજ્ય સંખ્યાઓ; આગળ ' + g(ans) + '.'); }
    if (v === 2) { var a2 = ri(2, 7), r = pick([2, 3]); return mk('સંખ્યા શ્રેણી', 'શ્રેણી પૂર્ણ કરો: ' + [0, 1, 2, 3, 4].map(function (k) { return g(a2 * Math.pow(r, k)); }).join(', ') + ', ?', numOpts(a2 * Math.pow(r, 5), a2, g, [a2 * Math.pow(r, 4) * (r + 1)], 1), 'દરેક સંખ્યા પહેલાની ' + g(r) + ' ગણી; જવાબ ' + g(a2 * Math.pow(r, 5)) + '.'); }
    if (v <= 5) { var n0 = ri(2, 9), forms = [[function (n) { return n * n; }, 'n²'], [function (n) { return n * n * n; }, 'n³'], [function (n) { return n * n + 1; }, 'n²+૧'], [function (n) { return n * (n + 1); }, 'n(n+1)'], [function (n) { return n * n - 1; }, 'n²−૧']], f = forms[v === 3 ? 0 : v === 4 ? ri(0, 4) : ri(1, 4)];
      return mk('સંખ્યા શ્રેણી', 'શ્રેણી પૂર્ણ કરો: ' + [0, 1, 2, 3, 4].map(function (k) { return g(f[0](n0 + k)); }).join(', ') + ', ?', numOpts(f[0](n0 + 5), ri(1, 4), g, [f[0](n0 + 5) + 2 * (n0 + 5)], 1), 'નિયમ: ' + f[1] + '; n=' + g(n0 + 5) + ' માટે ' + g(f[0](n0 + 5)) + '.'); }
    if (v === 6) { var s6 = ri(1, 12), d0 = ri(1, 4), k = ri(1, 3), xs = [s6], d = d0; for (var i = 0; i < 5; i++) { xs.push(xs[xs.length - 1] + d); d += k; } var an = xs[5] + 0; xs = xs.slice(0, 5); var next = xs[4] + (d0 + 4 * k);
      return mk('સંખ્યા શ્રેણી', 'શ્રેણી પૂર્ણ કરો: ' + xs.map(g).join(', ') + ', ?', numOpts(next, 1, g, [next + k, next - k], 1), 'તફાવત ' + g(d0) + ', ' + g(d0 + k) + ', ' + g(d0 + 2 * k) + ', ... (દર વખતે ' + g(k) + ' વધે); જવાબ ' + g(next) + '.'); }
    if (v <= 8) { var a8 = ri(1, 10), b8 = ri(8, 25), p = ri(2, 4), q = ri(3, 8), xs8 = []; for (var j = 0; j < 3; j++) xs8.push(a8 + p * j, b8 + q * j);
      return mk('સંખ્યા શ્રેણી', 'શ્રેણી પૂર્ણ કરો: ' + xs8.map(g).join(', ') + ', ?', numOpts(a8 + 3 * p, 1, g, [b8 + 3 * q], 1), 'બે શ્રેણી ભેગી છે: એકી સ્થાને +' + g(p) + ', બેકી સ્થાને +' + g(q) + '; જવાબ ' + g(a8 + 3 * p) + '.'); }
    if (v === 9) { var a9 = ri(1, 4), k9 = ri(1, 3), xs9 = [a9]; for (var m = 0; m < 5; m++) xs9.push(xs9[m] * 2 + k9); var nx = xs9[5]; xs9 = xs9.slice(0, 5);
      return mk('સંખ્યા શ્રેણી', 'શ્રેણી પૂર્ણ કરો: ' + xs9.map(g).join(', ') + ', ?', numOpts(nx, 1, g, [xs9[4] * 2 - k9, xs9[4] * 2 + k9 + 1], 1), 'નિયમ: આગળની = પહેલાની × ૨ + ' + g(k9) + '; જવાબ ' + g(nx) + '.'); }
    var a10 = ri(1, 5), xs10 = [a10]; for (var z = 1; z < 6; z++) xs10.push(xs10[z - 1] * z + 1); var nx10 = xs10[5]; xs10 = xs10.slice(0, 5);
    return mk('સંખ્યા શ્રેણી', 'શ્રેણી પૂર્ણ કરો: ' + xs10.map(g).join(', ') + ', ?', numOpts(nx10, 1, g, [xs10[4] * 5 + 2, xs10[4] * 6 + 2], 1), 'નિયમ: આગળની = પહેલાની × ક્રમ + ૧ (×૧, ×૨, ×૩, ×૪, ×૫); જવાબ ' + g(nx10) + '.');
  };
  R.letters = function (L) {
    var v = ri(0, L === 1 ? 0 : 1);
    if (v === 0) { var d = pick([1, 2, 3, 4]), s = ri(0, 25 - 5 * d), ans = AL[s + 5 * d]; var ws = []; for (var i = 0; i < 5; i++) ws.push(AL[s + d * i]);
      return mk('અક્ષર શ્રેણી', 'શ્રેણી પૂર્ણ કરો: ' + ws.join(', ') + ', ?', strOpts(ans, [AL[s + 5 * d - 1], AL[s + 5 * d + 1], AL[Math.min(25, s + 5 * d + 2)], AL[Math.max(0, s + 5 * d - 2)]]), 'દરેક અક્ષર વચ્ચે ' + g(d) + ' સ્થાનનો તફાવત; જવાબ ' + ans + '.'); }
    var s2 = ri(0, 5), d0 = pick([1, 2]), xs = [s2], dd = d0; for (var j = 0; j < 4; j++) { xs.push(xs[xs.length - 1] + dd); dd++; } var an = xs[4] + dd; if (an > 25) return R.letters(L);
    return mk('અક્ષર શ્રેણી', 'શ્રેણી પૂર્ણ કરો: ' + xs.map(function (x) { return AL[x]; }).join(', ') + ', ?', strOpts(AL[an], [AL[an - 1], AL[an + 1 > 25 ? an - 2 : an + 1], AL[an - 2 < 0 ? an + 2 : an - 2]]), 'અક્ષરોનો તફાવત ' + g(d0) + ', ' + g(d0 + 1) + ', ... વધતો જાય છે; જવાબ ' + AL[an] + '.');
  };
  var WORDS = ['CAT', 'DOG', 'BOOK', 'PLAN', 'FARM', 'LION', 'TIME', 'MILK', 'ROAD', 'HOME', 'CITY', 'WORD', 'GAME', 'BIRD', 'TREE', 'RAIN', 'MOON', 'FISH', 'LAMP', 'SAND'];
  function shiftW(w, d) { return w.split('').map(function (c) { return AL[(AL.indexOf(c) + d + 26) % 26]; }).join(''); }
  R.coding = function (L) {
    var v = ri(0, byLv(L, 1, 2, 3, 4)), ws = shuffle(WORDS), w1 = ws[0], w2 = ws[1];
    if (v === 0) { var d = pick([1, 2, 3, -1, -2, -3, 4]); return mk('સાંકેતિક ભાષા', 'જો ' + w1 + ' ને ' + shiftW(w1, d) + ' લખાય, તો ' + w2 + ' ને કેવી રીતે લખાય?', strOpts(shiftW(w2, d), [1, 2, 3, -1, -2, -3, 4, 5].map(function (e) { return shiftW(w2, e); })), 'દરેક અક્ષર ' + g(Math.abs(d)) + ' સ્થાન ' + (d > 0 ? 'આગળ' : 'પાછળ') + ' લીધો; ' + w2 + ' → ' + shiftW(w2, d) + '.'); }
    var opp = function (w) { return w.split('').map(function (c) { return AL[25 - AL.indexOf(c)]; }).join(''); };
    if (v === 1) return mk('સાંકેતિક ભાષા', 'જો ' + w1 + ' ને ' + opp(w1) + ' લખાય (વિરુદ્ધ અક્ષર: A↔Z, B↔Y ...), તો ' + w2 + ' ને કેવી રીતે લખાય?', strOpts(opp(w2), [shiftW(w2, 1), shiftW(w2, -1), shiftW(opp(w2), 1), w2.split('').reverse().join('')]), 'દરેક અક્ષરનો વિરુદ્ધ અક્ષર લીધો; ' + w2 + ' → ' + opp(w2) + '.');
    var alt = function (w, a, b) { return w.split('').map(function (c, i) { return AL[(AL.indexOf(c) + (i % 2 === 0 ? a : b) + 26) % 26]; }).join(''); };
    if (v === 2) { var a = pick([1, 2, 3]), b = -pick([1, 2, 3]); return mk('સાંકેતિક ભાષા', 'જો ' + w1 + ' ને ' + alt(w1, a, b) + ' લખાય (એકી સ્થાને આગળ, બેકી સ્થાને પાછળ), તો ' + w2 + ' ને કેવી રીતે લખાય?', strOpts(alt(w2, a, b), [alt(w2, b, a), shiftW(w2, a), alt(w2, a + 1, b), alt(w2, a, b - 1)]), 'એકી સ્થાને ' + g(a) + ' આગળ, બેકી સ્થાને ' + g(-b) + ' પાછળ; ' + w2 + ' → ' + alt(w2, a, b) + '.'); }
    var wv = pick(['BAG', 'CAB', 'FACE', 'DEAF', 'HEAD', 'BEAD', 'JADE', 'CODE', 'FADE', 'GOLD', 'HIDE', 'RIDE']), sum = wv.split('').reduce(function (s, c) { return s + AL.indexOf(c) + 1; }, 0);
    return mk('સાંકેતિક ભાષા', 'જો A=૧, B=૨, ... Z=૨૬ હોય, તો ' + wv + ' ના અક્ષરોની કિંમતોનો સરવાળો કેટલો?', numOpts(sum, ri(1, 3), g, [], 1), wv.split('').map(function (c) { return g(AL.indexOf(c) + 1); }).join(' + ') + ' = ' + g(sum) + '.');
  };
  var DIRS = ['ઉત્તર', 'પૂર્વ', 'દક્ષિણ', 'પશ્ચિમ'];
  R.direction = function (L) {
    var v = ri(0, L === 1 ? 1 : 2);
    if (v === 0) { var t = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [15, 20, 25]]), d1 = pick(DIRS), turn = pick(['જમણે', 'ડાબે']); return mk('દિશા જ્ઞાન', 'રમેશ ' + d1 + ' તરફ ' + g(t[0]) + ' કિમી ચાલે છે, પછી ' + turn + ' વળીને ' + g(t[1]) + ' કિમી ચાલે છે. તે શરૂઆતના સ્થળથી સીધો કેટલો દૂર છે?', numOpts(t[2], 1, withU('કિમી'), [t[0] + t[1], Math.abs(t[0] - t[1])], 1), 'બંને દિશા લંબ છે; √(' + g(t[0]) + '²+' + g(t[1]) + '²) = ' + g(t[2]) + ' કિમી.'); }
    var cur = ri(0, 3), k = L === 1 ? 2 : ri(3, 5), txt = [], steps = [], c = cur;
    for (var i = 0; i < k; i++) { var tn = pick(['જમણે', 'ડાબે', 'જમણે', 'ડાબે', 'પાછળ']); c = (c + { 'જમણે': 1, 'ડાબે': 3, 'પાછળ': 2 }[tn]) % 4; txt.push(tn === 'પાછળ' ? 'પાછળ ફરે છે' : tn + ' વળે છે'); steps.push(DIRS[c]); }
    var opts = shuffle(DIRS.slice());
    return mk('દિશા જ્ઞાન', 'એક વ્યક્તિ ' + DIRS[cur] + ' તરફ મુખ રાખીને ઊભી છે. તે ' + txt.join(', પછી ') + '. હવે તેનું મુખ કઈ દિશામાં છે?', { options: opts, idx: opts.indexOf(DIRS[c]) }, 'ક્રમશઃ દિશા: ' + steps.join(' → ') + '.');
  };
  var BLOOD = [
    ['{A} એ {B} ના પિતા છે. {B} એ {C} ની માતા છે.', '{A} એ {C} ના શું થાય?', 'નાના', ['દાદા', 'મામા', 'કાકા'], 'માતાના પિતા = નાના.', 1],
    ['{A} એ {B} ની માતા છે. {B} એ {C} ના પિતા છે.', '{A} એ {C} ની શું થાય?', 'દાદી', ['નાની', 'ફોઈ', 'માસી'], 'પિતાની માતા = દાદી.', 1],
    ['{A} એ {B} નો ભાઈ છે. {B} એ {C} ની માતા છે.', '{A} એ {C} ના શું થાય?', 'મામા', ['કાકા', 'નાના', 'દાદા'], 'માતાનો ભાઈ = મામા.', 1],
    ['{A} એ {B} ની બહેન છે. {B} એ {C} ના પિતા છે.', '{A} એ {C} ની શું થાય?', 'ફોઈ', ['માસી', 'નાની', 'દાદી'], 'પિતાની બહેન = ફોઈ.', 1],
    ['{A} એ {B} ના પિતા છે. {C} એ {B} નો પુત્ર છે.', '{C} એ {A} ના શું થાય?', 'પૌત્ર', ['પુત્ર', 'ભત્રીજો', 'ભાણેજ'], 'પુત્રનો પુત્ર = પૌત્ર.', 2],
    ['{A} એ {B} ની પુત્રી છે. {B} એ {C} ની બહેન છે. {C} પુરુષ છે.', '{C} એ {A} ના શું થાય?', 'મામા', ['કાકા', 'દાદા', 'ભાઈ'], 'માતા ({B}) નો ભાઈ = મામા.', 2],
    ['{A} એ {B} ના પુત્ર છે. {B} એ {C} ના ભાઈ છે. {C} પુરુષ છે.', '{C} એ {A} ના શું થાય?', 'કાકા', ['મામા', 'દાદા', 'ફૂવા'], 'પિતાનો ભાઈ = કાકા.', 2],
    ['{A} નો પુત્ર {B} છે. {B} ની બહેન {C} છે. {C} ના પતિ {D} છે.', '{D} એ {A} ના શું થાય?', 'જમાઈ', ['સસરા', 'ભત્રીજો', 'ભાણેજ'], '{C} એ {A} ની પુત્રી છે; પુત્રીનો પતિ = જમાઈ.', 3],
    ['{A} અને {B} ભાઈ-બહેન છે. {A} પુરુષ છે. {B} ની પુત્રી {C} છે.', '{A} એ {C} ના શું થાય?', 'મામા', ['કાકા', 'ફૂવા', 'દાદા'], 'માતા ({B}) નો ભાઈ = મામા.', 2],
    ['{A} એ {B} ના પિતા છે. {B} એ {C} ની બહેન છે.', '{A} એ {C} ના શું થાય?', 'પિતા', ['દાદા', 'મામા', 'કાકા'], '{B}, {C} સગાં ભાઈ-બહેન છે.', 2],
    ['{A} ની માતા {B} છે. {B} ના પતિ {C} છે. {D} એ {C} ના પિતા છે.', '{D} એ {A} ના શું થાય?', 'દાદા', ['નાના', 'કાકા', 'પિતા'], '{C} એ {A} ના પિતા; પિતાના પિતા = દાદા.', 3]
  ];
  R.blood = function (L) {
    var pool = BLOOD.filter(function (b) { return L === 1 ? b[5] === 1 : L === 2 ? b[5] <= 2 : L === 3 ? b[5] >= 2 && b[5] <= 3 : b[5] >= 3; });
    var b = pick(pool), Ls = pick([['A', 'B', 'C', 'D'], ['P', 'Q', 'R', 'S'], ['M', 'N', 'O', 'T'], ['X', 'Y', 'Z', 'W'], ['K', 'L', 'S', 'V']]), m = { A: Ls[0], B: Ls[1], C: Ls[2], D: Ls[3] };
    var fill = function (s) { return s.replace(/\{(\w)\}/g, function (_, k) { return m[k]; }); };
    var o = strOpts(b[2], b[3].concat(['કાકા', 'ફૂવા', 'માસી']));
    return mk('લોહીના સંબંધ', fill(b[0]) + ' ' + fill(b[1]), o, fill(b[4]));
  };
  var NAMES = ['રમેશ', 'સુરેશ', 'મહેશ', 'દિનેશ', 'કમલેશ', 'જીતેશ', 'નીલેશ', 'હિતેશ'];
  R.rank = function (L) {
    var v = ri(0, L === 1 ? 1 : 2);
    if (v === 0) { var m = ri(5, 25), n = ri(5, 25), nm = pick(NAMES); return mk('ક્રમાંક', 'એક હરોળમાં ' + nm + ' ડાબેથી ' + g(m) + 'મા અને જમણેથી ' + g(n) + 'મા ક્રમે છે. હરોળમાં કુલ કેટલા લોકો છે?', numOpts(m + n - 1, 1, g, [m + n, m + n + 1], 1), 'કુલ = ' + g(m) + '+' + g(n) + '−૧ = ' + g(m + n - 1) + '.'); }
    if (v === 1) { var tot = ri(30, 60), mm = ri(5, 25); return mk('ક્રમાંક', g(tot) + ' વિદ્યાર્થીઓના વર્ગમાં ' + pick(NAMES) + ' નો ક્રમ ઉપરથી ' + g(mm) + 'મો છે. નીચેથી તેનો ક્રમ કેટલામો?', numOpts(tot - mm + 1, 1, g, [tot - mm, tot - mm + 2], 1), g(tot) + '−' + g(mm) + '+૧ = ' + g(tot - mm + 1) + '.'); }
    var t2 = ri(20, 50), a = ri(3, 10), b = ri(3, 10), mid = t2 - a - b; return mk('ક્રમાંક', g(t2) + ' વિદ્યાર્થીઓની હરોળમાં A ડાબેથી ' + g(a) + 'મો અને B જમણેથી ' + g(b) + 'મો છે (A, B ની ડાબી બાજુ). A અને B વચ્ચે કેટલા વિદ્યાર્થી?', numOpts(mid, 1, g, [mid + 1, mid - 1], 0), 'B ડાબેથી ' + g(t2 - b + 1) + 'મો; વચ્ચે = ' + g(t2 - b + 1) + '−' + g(a) + '−૧ = ' + g(mid) + '.');
  };
  var DAYS = ['સોમવાર', 'મંગળવાર', 'બુધવાર', 'ગુરુવાર', 'શુક્રવાર', 'શનિવાર', 'રવિવાર'], MONTHS = ['જાન્યુઆરી', 'ફેબ્રુઆરી', 'માર્ચ', 'એપ્રિલ', 'મે', 'જૂન', 'જુલાઈ', 'ઑગસ્ટ', 'સપ્ટેમ્બર', 'ઑક્ટોબર', 'નવેમ્બર', 'ડિસેમ્બર'];
  R.calendar = function (L) {
    if (L <= 2 || rand() < .5) { var i0 = ri(0, 6), k = ri(8, byLv(L, 30, 100, 400, 800)), ans = DAYS[(i0 + k) % 7]; return mk('કેલેન્ડર', 'જો આજે ' + DAYS[i0] + ' હોય, તો ' + g(k) + ' દિવસ પછી કયો વાર હશે?', strOpts(ans, DAYS), g(k) + ' ÷ ૭ ની શેષ ' + g(k % 7) + '; ' + DAYS[i0] + ' + ' + g(k % 7) + ' = ' + ans + '.'); }
    var dt = new Date(Date.UTC(ri(1950, 2040), ri(0, 11), ri(1, 28))), wd = (dt.getUTCDay() + 6) % 7;
    return mk('કેલેન્ડર', g(dt.getUTCDate()) + ' ' + MONTHS[dt.getUTCMonth()] + ' ' + g(dt.getUTCFullYear()) + ' ના રોજ કયો વાર હતો/હશે?', strOpts(DAYS[wd], DAYS), 'વિષમ દિવસ (odd days) ની ગણતરીથી જવાબ: ' + DAYS[wd] + '.');
  };
  function clk(mins) { var h = Math.floor(mins / 60) % 12 || 12, m = mins % 60; return g(h) + ':' + g(('0' + m).slice(-2)); }
  R.clock = function (L) {
    if (L <= 3 || rand() < .5) { var h = ri(1, 12), m = pick(L === 1 ? [0, 30] : [0, 10, 20, 30, 40, 50]), ang = Math.abs(30 * (h % 12) - 5.5 * m); if (ang > 180) ang = 360 - ang;
      if (ang !== Math.round(ang)) return R.clock(L);
      return mk('ઘડિયાળ', g(h) + ':' + g(('0' + m).slice(-2)) + ' વાગ્યે ઘડિયાળના બે કાંટા વચ્ચેનો ખૂણો કેટલા અંશનો?', numOpts(ang, 5, function (x) { return g(x) + '°'; }, [Math.abs(ang - 30), ang + 15], 0), '|૩૦×' + g(h % 12) + ' − ૫.૫×' + g(m) + '| = ' + g(ang) + '°.'); }
    var t = ri(70, 650); if (t % 60 === 0) t += 10; var real = 720 - t, wrong = [real + 10, real - 10, real + 20, real - 20, real + 60, t].filter(function (x) { return x > 0 && x < 720 && x !== real; });
    return mk('ઘડિયાળ', 'અરીસામાં ઘડિયાળનો સમય ' + clk(t) + ' દેખાય છે. વાસ્તવિક સમય કેટલો?', strOpts(clk(real), wrong.map(clk)), 'વાસ્તવિક = ૧૨:૦૦ − ' + clk(t) + ' = ' + clk(real) + '.');
  };
  R.odd = function (L) {
    var v = ri(0, 2), k, nums, odd;
    if (v === 0) { k = pick([3, 4, 5, 6, 7, 9]); nums = shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]).slice(0, 3).map(function (x) { return k * x; }); odd = k * ri(2, 15) + ri(1, k - 1); return mk('વિષમ પદ', 'કઈ સંખ્યા બાકીનાથી અલગ છે?', strOpts(g(odd), nums.map(g)), 'બાકીની ત્રણ ' + g(k) + ' ના ગુણિત છે; ' + g(odd) + ' નથી.'); }
    if (v === 1) { var sq = shuffle([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]).slice(0, 3).map(function (x) { return x * x; }); odd = pick([x => x * x + 1, x => x * x - 1, x => x * x + 2].map(function (f) { return f(ri(4, 15)); })); if (Number.isInteger(Math.sqrt(odd))) odd += 1; return mk('વિષમ પદ', 'કઈ સંખ્યા બાકીનાથી અલગ છે?', strOpts(g(odd), sq.map(g)), 'બાકીની ત્રણ પૂર્ણ વર્ગ છે; ' + g(odd) + ' નથી.'); }
    var pr = shuffle([11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]).slice(0, 3); odd = pick([21, 27, 33, 39, 45, 49, 51, 55, 57, 63, 65, 77, 91]); return mk('વિષમ પદ', 'કઈ સંખ્યા બાકીનાથી અલગ છે?', strOpts(g(odd), pr.map(g)), 'બાકીની ત્રણ અવિભાજ્ય છે; ' + g(odd) + ' નથી.');
  };
  R.analogy = function (L) {
    var forms = [[function (n) { return n * n; }, 'વર્ગ'], [function (n) { return n * n * n; }, 'ઘન'], [function (n) { return 2 * n + 1; }, '૨n+૧'], [function (n) { return n * n + 1; }, 'n²+૧'], [function (n) { return n * (n + 1); }, 'n(n+1)'], [function (n) { return 3 * n - 1; }, '૩n−૧'], [function (n) { return n * n * n + n; }, 'n³+n'], [function (n) { return 2 * n * n - 1; }, '૨n²−૧']],
      f = forms[L === 1 ? ri(0, 2) : L === 2 ? ri(0, 5) : ri(2, 7)], a = ri(2, 11), b = ri(2, 11); if (a === b) b++;
    return mk('સંખ્યા સાદૃશ્ય', g(a) + ' : ' + g(f[0](a)) + ' :: ' + g(b) + ' : ?', numOpts(f[0](b), ri(1, 4), g, [], 1), 'નિયમ: ' + f[1] + '; ' + g(b) + ' માટે ' + g(f[0](b)) + '.');
  };
  R.alpha = function (L) {
    var v = ri(0, 2);
    if (v === 0) { var k = ri(3, 24); return mk('વર્ણમાળા', 'અંગ્રેજી વર્ણમાળામાં ડાબેથી ' + g(k) + 'મો અક્ષર કયો?', strOpts(AL[k - 1], [AL[k - 2], AL[k], AL[k + 1] || 'Z', AL[k - 3] || 'A']), 'ડાબેથી ' + g(k) + 'મો અક્ષર ' + AL[k - 1] + '.'); }
    if (v === 1) { var k2 = ri(3, 24); return mk('વર્ણમાળા', 'અંગ્રેજી વર્ણમાળામાં જમણેથી ' + g(k2) + 'મો અક્ષર કયો?', strOpts(AL[26 - k2], [AL[26 - k2 - 1], AL[26 - k2 + 1] || 'Z', AL[k2 - 1], AL[26 - k2 - 2] || 'A']), 'જમણેથી ' + g(k2) + 'મો = ડાબેથી ' + g(27 - k2) + 'મો = ' + AL[26 - k2] + '.'); }
    var p = ri(1, 26), q = ri(1, 26), c = Math.abs(p - q) - 1; if (c < 1) return R.alpha(L);
    return mk('વર્ણમાળા', 'અંગ્રેજી વર્ણમાળામાં ' + AL[p - 1] + ' અને ' + AL[q - 1] + ' વચ્ચે કેટલા અક્ષરો આવે?', numOpts(c, 1, g, [c + 1], 1), '|' + g(p) + '−' + g(q) + '|−૧ = ' + g(c) + '.');
  };
  var SYL = [
    [['બધા {A} એ {B} છે.', 'બધા {B} એ {C} છે.'], ['બધા {A} એ {C} છે.', 'બધા {C} એ {A} છે.'], 'only1', 'A ⊂ B ⊂ C; તેથી I અનુસરે, II નહીં.', 2],
    [['કેટલાક {A} એ {B} છે.', 'બધા {B} એ {C} છે.'], ['કેટલાક {A} એ {C} છે.', 'બધા {A} એ {C} છે.'], 'only1', 'કેટલાક A એ B ⊂ C; "બધા A" નિશ્ચિત નથી.', 2],
    [['બધા {A} એ {B} છે.', 'કોઈ {B} એ {C} નથી.'], ['કોઈ {A} એ {C} નથી.', 'કેટલાક {A} એ {C} છે.'], 'only1', 'A ⊂ B અને B–C અલગ; તેથી કોઈ A એ C નથી.', 2],
    [['કેટલાક {A} એ {B} છે.', 'કેટલાક {B} એ {C} છે.'], ['કેટલાક {A} એ {C} છે.', 'કેટલાક {C} એ {B} છે.'], 'only2', 'બે "કેટલાક" પરથી A–C સંબંધ નિશ્ચિત નથી; "કેટલાક C એ B" અનુસરે.', 3],
    [['કોઈ {A} એ {B} નથી.'], ['કોઈ {B} એ {A} નથી.', 'કેટલાક {A} એ {B} છે.'], 'only1', 'નકારાત્મક વિધાન ઉલટાવી શકાય; II વિરુદ્ધ.', 1],
    [['બધા {A} એ {B} છે.', 'બધા {C} એ {B} છે.'], ['બધા {A} એ {C} છે.', 'કેટલાક {A} એ {C} છે.'], 'none', 'A અને C બંને B માં છે, પણ તેમની વચ્ચે સંબંધ નિશ્ચિત નથી.', 4],
    [['કેટલાક {A} એ {B} છે.', 'કોઈ {B} એ {C} નથી.'], ['કેટલાક {A} એ {C} નથી.', 'કોઈ {A} એ {C} નથી.'], 'only1', 'જે A એ B છે તે C નથી; "કોઈ A" નિશ્ચિત નથી.', 3],
    [['બધા {A} એ {B} છે.', 'બધા {B} એ {C} છે.'], ['કેટલાક {C} એ {A} છે.', 'કોઈ {A} એ {C} નથી.'], 'only1', 'બધા A એ C છે ⇒ કેટલાક C એ A છે; II ખોટું.', 3],
    [['બધા {A} એ {B} છે.', 'કેટલાક {C} એ {A} નથી.'], ['કેટલાક {C} એ {B} નથી.', 'કેટલાક {B} એ {C} છે.'], 'none', 'બંને તારણ નિશ્ચિત નથી.', 4]
  ];
  var SYLT = { only1: 'ફક્ત તારણ I અનુસરે છે', only2: 'ફક્ત તારણ II અનુસરે છે', both: 'બંને તારણ અનુસરે છે', none: 'એકેય તારણ અનુસરતું નથી' };
  R.syllogism = function (L) {
    var pool = SYL.filter(function (s) { return L === 1 ? s[4] === 1 : L === 2 ? s[4] <= 2 : L === 3 ? s[4] >= 2 : s[4] >= 3; });
    if (!pool.length) pool = SYL; var s = pick(pool), Ls = pick([['A', 'B', 'C'], ['P', 'Q', 'R'], ['X', 'Y', 'Z'], ['M', 'N', 'O']]), m = { A: Ls[0], B: Ls[1], C: Ls[2] };
    var fill = function (t) { return t.replace(/\{(\w)\}/g, function (_, k) { return m[k]; }); }, c = s[1].slice(), key = s[2];
    if (c.length === 2 && (key === 'only1' || key === 'only2') && rand() < .5) { c = [c[1], c[0]]; key = key === 'only1' ? 'only2' : 'only1'; }
    var keys = shuffle(['only1', 'only2', 'both', 'none']);
    return mk('સિલોજિઝમ', 'વિધાનો: ' + s[0].map(fill).join(' ') + ' તારણો: ' + c.map(function (t, i) { return (i ? 'II. ' : 'I. ') + fill(t); }).join(' '), { options: keys.map(function (k) { return SYLT[k]; }), idx: keys.indexOf(key) }, fill(s[3]));
  };
  R.order = function (L) {
    var n5 = shuffle(NAMES).slice(0, L >= 3 ? 5 : 4), pairs = []; for (var i = 0; i < n5.length - 1; i++) pairs.push(n5[i] + ' એ ' + n5[i + 1] + ' કરતાં ઊંચો છે.');
    var w = pick(['tall', 'short', 'mid']), ans = w === 'tall' ? n5[0] : w === 'short' ? n5[n5.length - 1] : n5[Math.floor(n5.length / 2)];
    var qs = w === 'tall' ? 'સૌથી ઊંચો કોણ?' : w === 'short' ? 'સૌથી નીચો કોણ?' : (n5.length === 5 ? 'ઊંચાઈમાં ત્રીજા ક્રમે કોણ?' : 'ઊંચાઈમાં ત્રીજા ક્રમે કોણ?'); if (n5.length === 4 && w === 'mid') ans = n5[2];
    return mk('ક્રમ ગોઠવણી', 'વિધાનો: ' + shuffle(pairs).join(' ') + ' ' + qs, strOpts(ans, n5.concat(NAMES.filter(function (x) { return n5.indexOf(x) < 0; }))), 'ઊંચાઈ ક્રમ (ઊંચાથી નીચે): ' + n5.join(' > ') + '.');
  };
  R.operation = function (L) {
    var ops = [[function (a, b) { return 2 * a + b; }, 'a ★ b = 2a + b'], [function (a, b) { return a * b - a; }, 'a ★ b = a × b − a'], [function (a, b) { return a * a + b; }, 'a ★ b = a² + b'], [function (a, b) { return a + b * b; }, 'a ★ b = a + b²'],
      [function (a, b) { return 3 * a - b; }, 'a ★ b = 3a − b'], [function (a, b) { return a * b + a + b; }, 'a ★ b = ab + a + b'], [function (a, b) { return (a + b) * (a - b); }, 'a ★ b = (a+b)(a−b)'], [function (a, b) { return a * a * b - a; }, 'a ★ b = a²b − a']],
      o = ops[L === 1 ? ri(0, 2) : ri(0, ops.length - 1)], a = ri(2, 12), b = ri(2, 9), r = o[0](a, b);
    if (L === 4) { var c = ri(2, 6), inner = o[0](a, b), r2 = o[0](inner, c); return mk('ગાણિતિક ક્રિયાઓ', 'જો ' + o[1] + ' હોય, તો (' + g(a) + ' ★ ' + g(b) + ') ★ ' + g(c) + ' = ?', numOpts(r2, ri(1, 7), g, [o[0](a, o[0](b, c))], null), g(a) + '★' + g(b) + ' = ' + g(inner) + '; ' + g(inner) + '★' + g(c) + ' = ' + g(r2) + '.'); }
    return mk('ગાણિતિક ક્રિયાઓ', 'જો ' + o[1] + ' હોય, તો ' + g(a) + ' ★ ' + g(b) + ' = ?', numOpts(r, ri(1, 5), g, [o[0](b, a)], null), 'a=' + g(a) + ', b=' + g(b) + ' મૂકતાં ' + g(r) + '.');
  };
  R.pattern = function (L) {
    var rows = [], f = pick([[function (a, b) { return a * b; }, 'પહેલી × બીજી'], [function (a, b) { return a + b; }, 'પહેલી + બીજી'], [function (a, b) { return a * b + a; }, 'પહેલી × બીજી + પહેલી'], [function (a, b) { return a * a + b; }, 'પહેલી² + બીજી'], [function (a, b) { return 2 * a + 3 * b; }, '૨×પહેલી + ૩×બીજી']]);
    for (var i = 0; i < 4; i++) rows.push([ri(2, 9), ri(2, 9)]);
    var ans = f[0](rows[3][0], rows[3][1]);
    return mk('સંખ્યા પેટર્ન', rows.slice(0, 3).map(function (r) { return '(' + g(r[0]) + ', ' + g(r[1]) + ') → ' + g(f[0](r[0], r[1])); }).join('; ') + '; તો (' + g(rows[3][0]) + ', ' + g(rows[3][1]) + ') → ?', numOpts(ans, ri(1, 4), g, [rows[3][0] + rows[3][1], rows[3][0] * rows[3][1]], 1), 'નિયમ: ' + f[1] + '; જવાબ ' + g(ans) + '.');
  };
  var REASON = Object.keys(R).map(function (k) { return R[k]; });
  var REASON_W = { series: 3, letters: 1, coding: 2, direction: 1, blood: 1, rank: 1, calendar: 1, clock: 1, odd: 1, analogy: 1, alpha: 1, syllogism: 1, order: 1, operation: 1, pattern: 1 };
  function weighted(map, obj) { var arr = []; Object.keys(obj).forEach(function (k) { for (var i = 0; i < (map[k] || 1); i++) arr.push(obj[k]); }); return arr; }
  var REASON_BAG = weighted(REASON_W, R);

  /* ================= English / ગુજરાતી / સામાન્ય જ્ઞાન (તથ્ય-કોષ્ટકોમાંથી નવા સંયોજનો) ================= */
  function tierPool(items, L, ti) {
    ti = ti == null ? 2 : ti;
    var lo = L === 1 ? 1 : L - 1, hi = L === 1 ? 2 : L === 4 ? 4 : L;
    var p = items.filter(function (x) { return x[ti] >= lo && x[ti] <= hi; });
    return p.length ? p : items;
  }
  function recall(items, L, ti, build) { return build(pick(tierPool(items, L, ti))); }
  var E = {};
  E.syn = function (L) {
    var it = pick(tierPool(D.enSyn, L, 2)), wr = D.enSyn.filter(function (x) { return x[3] !== it[3] && x[0] !== it[0]; }).map(function (x) { return x[1]; });
    return mk('Synonyms', 'Choose the word closest in meaning to: "' + it[0] + '"', strOpts(it[1], wr), '"' + it[0] + '" નો અર્થ "' + it[1] + '" થાય.');
  };
  E.ant = function (L) {
    var it = pick(tierPool(D.enAnt, L, 2)), wr = D.enAnt.filter(function (x) { return x[3] !== it[3] && x[0] !== it[0]; }).map(function (x) { return x[1]; });
    return mk('Antonyms', 'Choose the word opposite in meaning to: "' + it[0] + '"', strOpts(it[1], wr), '"' + it[0] + '" નો વિરોધી શબ્દ "' + it[1] + '".');
  };
  E.one = function (L) {
    var it = pick(tierPool(D.enOne, L, 2)); return mk('One word substitution', 'One word for: ' + it[0], strOpts(it[1], D.enOne.map(function (x) { return x[1]; })), it[0] + ' = ' + it[1] + '.');
  };
  E.idiom = function (L) {
    var it = pick(tierPool(D.enIdiom, L, 2)); return mk('Idioms', 'Meaning of the idiom "' + it[0] + '":', strOpts(it[1], D.enIdiom.map(function (x) { return x[1]; })), '"' + it[0] + '" = ' + it[1] + '.');
  };
  E.verb = function (L) {
    var it = pick(tierPool(D.enVerb, L, 3)), which = rand() < .5; var ans = which ? it[1] : it[2];
    return mk('Verb forms', 'Choose the correct ' + (which ? 'past tense' : 'past participle') + ' of "' + it[0] + '":', strOpts(ans, [it[0], which ? it[2] : it[1], it[0] + 'ed', it[0] + 'en'].filter(function (x) { return x !== ans; })), it[0] + ' – ' + it[1] + ' – ' + it[2] + '.');
  };
  function misspell(w) {
    var ops = [function () { var i = ri(1, w.length - 2); return w.slice(0, i) + w[i] + w.slice(i); }, function () { var m = w.match(/(.)\1/); return m ? w.replace(m[0], m[1]) : null; },
      function () { return /ei/.test(w) ? w.replace('ei', 'ie') : /ie/.test(w) ? w.replace('ie', 'ei') : null; }, function () { var i = ri(1, w.length - 2); var vs = 'aeiou'; return vs.indexOf(w[i]) >= 0 ? w.slice(0, i) + pick(vs.split('').filter(function (x) { return x !== w[i]; })) + w.slice(i + 1) : null; },
      function () { var i = ri(1, w.length - 3); return w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2); }];
    for (var t = 0; t < 30; t++) { var r = pick(ops)(); if (r && r !== w && D.enSpell.indexOf(r) < 0) return r; } return w + 'e';
  }
  E.spell = function (L) {
    var w = pick(D.enSpell), wr = []; while (wr.length < 3) { var x = misspell(w); if (wr.indexOf(x) < 0) wr.push(x); }
    return mk('Spelling', 'Choose the correctly spelt word:', strOpts(w, wr), 'સાચી જોડણી: ' + w + '.');
  };
  E.prep = function (L) {
    var it = pick(tierPool(D.enPrep, L, 2)), ps = ['at', 'of', 'to', 'on', 'in', 'for', 'by', 'with', 'from', 'over', 'since'].filter(function (x) { return x !== it[1]; });
    var wrong = shuffle(ps).slice(0, 3); if (it[1] === 'since') wrong = ['for', 'from', 'at']; if (it[1] === 'for') wrong = ['since', 'from', 'at'];
    return mk('Prepositions', 'Fill in the blank: ' + it[0], strOpts(it[1], wrong), 'સાચો શબ્દ "' + it[1] + '".');
  };
  E.sv = function (L) {
    var it = pick(tierPool(D.enSV, L, 3)); return mk('Grammar', 'Fill in the blank: ' + it[0], strOpts(it[1], it[2]), 'સાચો શબ્દ "' + it[1] + '".');
  };
  var EN = [E.syn, E.ant, E.one, E.idiom, E.verb, E.spell, E.prep, E.sv, E.syn, E.ant, E.sv, E.prep];

  var U = {};
  U.syn = function (L) { var it = pick(tierPool(D.guSyn, L, 2)); return mk('સમાનાર્થી', '"' + it[0] + '" નો સમાનાર્થી શબ્દ કયો?', strOpts(it[1], D.guSyn.map(function (x) { return x[1]; })), it[0] + ' = ' + it[1] + '.'); };
  U.ant = function (L) { var it = pick(tierPool(D.guAnt, L, 2)); return mk('વિરોધી શબ્દ', '"' + it[0] + '" નો વિરોધી શબ્દ કયો?', strOpts(it[1], D.guAnt.map(function (x) { return x[1]; })), it[0] + ' × ' + it[1] + '.'); };
  U.one = function (L) { var it = pick(tierPool(D.guOne, L, 2)); return mk('શબ્દસમૂહ માટે એક શબ્દ', '"' + it[0] + '" – માટે એક શબ્દ કયો?', strOpts(it[1], D.guOne.map(function (x) { return x[1]; })), it[0] + ' = ' + it[1] + '.'); };
  U.idiom = function (L) { var it = pick(tierPool(D.guIdiom, L, 2)); return mk('રૂઢિપ્રયોગ', 'રૂઢિપ્રયોગ "' + it[0] + '" નો અર્થ શું?', strOpts(it[1], D.guIdiom.map(function (x) { return x[1]; })), it[0] + ' = ' + it[1] + '.'); };
  U.month = function (L) {
    var i = ri(0, 11), k = ri(1, 3), fwd = rand() < .7, j = ((fwd ? i + k : i - k) % 12 + 12) % 12, ms = D.guMonths;
    return mk('વિક્રમ સંવતના માસ', 'વિક્રમ સંવતના માસ (ચૈત્ર, વૈશાખ, જેઠ, અષાઢ, શ્રાવણ, ભાદરવો, આસો, કારતક, માગશર, પોષ, મહા, ફાગણ) ક્રમમાં, "' + ms[i] + '" ની ' + (fwd ? 'પછી ' : 'પહેલાં ') + g(k) + ' માસે કયો માસ આવે?', strOpts(ms[j], ms), 'ક્રમ મુજબ ' + ms[i] + (fwd ? ' → ' : ' ← ') + ms[j] + '.');
  };
  var GU = [U.syn, U.ant, U.one, U.idiom, U.syn, U.ant, U.month];

  function numPerturb(txt) {
    var m = txt.match(/^([૦-૯]+)(.*)$/); if (!m) return null;
    var n = parseInt(m[1].replace(/[૦-૯]/g, function (d) { return GD.indexOf(d); }), 10), tail = m[2];
    var st = n >= 1000 ? pick([2, 3, 5, 7]) : n >= 100 ? pick([5, 10, 20]) : n >= 20 ? pick([1, 2, 5]) : 1, out = [];
    [1, -1, 2, -2].forEach(function (k) { var v = n + k * st; if (v > 0 && v !== n) out.push(g(v) + tail); });
    return out;
  }
  var K = {};
  K.capital = function (L) { var it = pick(tierPool(D.capitals, L, 2)), rev = rand() < .3;
    if (rev && it[1] !== 'ચંદીગઢ' && it[1] !== 'હૈદરાબાદ') return mk('રાજ્યો અને રાજધાની', it[1] + ' કયા રાજ્યની રાજધાની છે?', strOpts(it[0], D.capitals.map(function (x) { return x[0]; })), it[1] + ' એ ' + it[0] + 'ની રાજધાની છે.');
    return mk('રાજ્યો અને રાજધાની', it[0] + 'ની રાજધાની કઈ?', strOpts(it[1], D.capitals.map(function (x) { return x[1]; })), it[0] + 'ની રાજધાની ' + it[1] + '.'); };
  K.author = function (L) { var it = pick(tierPool(D.authors, L, 2)); return mk('સાહિત્ય', '"' + it[0] + '" ના લેખક કોણ છે?', strOpts(it[1], D.authors.map(function (x) { return x[1]; })), it[0] + ' – ' + it[1] + '.'); };
  K.article = function (L) { var it = pick(tierPool(D.articles, L, 2)); return mk('બંધારણ', it[0] + ' – કયા અનુચ્છેદ સાથે સંકળાયેલ છે?', strOpts(it[1], D.articles.map(function (x) { return x[1]; })), it[0] + ' – ' + it[1] + '.'); };
  K.dam = function (L) { var it = pick(tierPool(D.dams, L, 2)); return mk('ભૂગોળ', it[0] + ' બંધ/યોજના કઈ નદી પર આવેલ છે?', strOpts(it[1], D.dams.map(function (x) { return x[1]; })), it[0] + ' – ' + it[1] + ' નદી.'); };
  K.place = function (L) { var it = pick(tierPool(D.gujPlaces, L, 2)); return mk('ગુજરાત દર્શન', it[0] + ' કયા જિલ્લામાં આવેલ છે?', strOpts(it[1], D.gujPlaces.map(function (x) { return x[1]; })), it[0] + ' – ' + it[1] + ' જિલ્લો.'); };
  K.symbol = function (L) { var it = pick(tierPool(D.symbols, L, 2)), rev = rand() < .5; return rev
    ? mk('વિજ્ઞાન', 'રાસાયણિક સંજ્ઞા "' + it[1] + '" કયા તત્ત્વની છે?', strOpts(it[0], D.symbols.map(function (x) { return x[0]; })), it[1] + ' = ' + it[0] + '.')
    : mk('વિજ્ઞાન', it[0] + 'ની રાસાયણિક સંજ્ઞા કઈ?', strOpts(it[1], D.symbols.map(function (x) { return x[1]; })), it[0] + ' = ' + it[1] + '.'); };
  K.vitamin = function (L) { var it = pick(tierPool(D.vitamins, L, 2)); return mk('વિજ્ઞાન', it[0] + 'ની ઊણપથી કયો રોગ થાય?', strOpts(it[1], D.vitamins.map(function (x) { return x[1]; })), it[0] + ' ↔ ' + it[1] + '.'); };
  K.unit = function (L) { var it = pick(tierPool(D.units, L, 2)); return mk('વિજ્ઞાન', it[0] + 'નો SI એકમ કયો?', strOpts(it[1], D.units.map(function (x) { return x[1]; })), it[0] + 'નો એકમ ' + it[1] + '.'); };
  K.country = function (L) { var it = pick(tierPool(D.countries, L, 2)); return mk('વિશ્વ', it[0] + 'ની રાજધાની કઈ?', strOpts(it[1], D.countries.map(function (x) { return x[1]; })), it[0] + 'ની રાજધાની ' + it[1] + '.'); };
  K.qa = function (L) {
    var it = pick(tierPool(D.qa, L, 3)), wrong;
    if (it[4]) wrong = it[4];
    else if (it[2] === 'y' || it[2] === 'n') wrong = numPerturb(it[1], L) || [];
    else wrong = D.qa.filter(function (x) { return x[2] === it[2] && x[1] !== it[1]; }).map(function (x) { return x[1]; });
    if (wrong.length < 3) return K.qa(L);
    return mk('સામાન્ય જ્ઞાન', it[0], strOpts(it[1], wrong), 'જવાબ: ' + it[1] + '.');
  };
  var GK = [K.qa, K.qa, K.qa, K.qa, K.capital, K.author, K.article, K.dam, K.place, K.place, K.symbol, K.vitamin, K.unit, K.country];

  var SUBJ = {
    english: { name: 'અંગ્રેજી', n: 15, bag: EN }, gujarati: { name: 'ગુજરાતી', n: 15, bag: GU }, gk: { name: 'સામાન્ય જાગૃતિ અને કરંટ અફેર્સ', n: 30, bag: GK },
    quant: { name: 'ગણિત (Quantitative Aptitude)', n: 30, bag: QUANT }, reasoning: { name: 'તાર્કિક ક્ષમતા (Reasoning)', n: 60, bag: REASON_BAG }
  };
  var ORDER = ['english', 'gujarati', 'gk', 'quant', 'reasoning'];
  var LEVELS = [
    { id: 'easy', level: 1, name: 'સરળ (Easy)', note: 'નાની સંખ્યાઓ, સીધા સૂત્ર અને પાયાના પ્રશ્નો' },
    { id: 'medium', level: 2, name: 'મધ્યમ (Medium)', note: 'પરીક્ષા સ્તરના એક-બે પગલાંના પ્રશ્નો' },
    { id: 'hard', level: 3, name: 'કઠિન (Hard)', note: 'મોટી સંખ્યાઓ, બહુ-પગલાંના પ્રશ્નો' },
    { id: 'expert', level: 4, name: 'નિષ્ણાત (Expert)', note: 'મિશ્ર ખ્યાલો, ફસાવતા વિકલ્પો, સૌથી અઘરું' }
  ];

  function one(subject, L) {
    return pick(SUBJ[subject].bag)(L);
  }
  function finalize(raw, subject, L, n) {
    var letters = 'ABCD';
    return {
      id: 'gen-' + Date.now().toString(36) + '-' + n + '-' + ri(1000, 9999),
      subject: subject, subjectName: SUBJ[subject].name, topic: raw.topic,
      question: raw.q, options: raw.options, correctAnswer: letters[raw.idx], explanation: raw.ex,
      difficulty: ['easy', 'medium', 'hard', 'hard'][L - 1], level: L, source: 'જનરેટર (અભ્યાસ પ્રશ્ન, સત્તાવાર નહીં)', generated: true
    };
  }
  // સંપૂર્ણ પ્રશ્નપત્ર: 150 પ્રશ્નો (15/15/30/30/60). imported = તમે ઉમેરેલા (PYQ) પ્રશ્નો, વિષય મુજબ ૩૦% સુધી ભળે.
  function paper(level, imported) {
    var L = Math.min(4, Math.max(1, level | 0)), out = [], seen = {}, n = 0;
    ORDER.forEach(function (sj) {
      var need = SUBJ[sj].n, mine = shuffle((imported || []).filter(function (q) { return q.subject === sj; })).slice(0, Math.floor(need * 0.3));
      mine.forEach(function (q) { var c = JSON.parse(JSON.stringify(q)); delete c.bankId; delete c.edited; c.subjectName = SUBJ[sj].name; if (!seen[c.question]) { seen[c.question] = 1; out.push(c); } });
      var have = mine.length, guard = 0;
      while (have < need && guard < need * 80) {
        guard++;
        var raw = one(sj, L);
        if (!raw || seen[raw.q] || new Set(raw.options).size !== 4) continue;
        seen[raw.q] = 1; out.push(finalize(raw, sj, L, n++)); have++;
      }
    });
    return { questions: out, notices: [], official: false };
  }
  GEP.gen = { paper: paper, one: one, finalize: finalize, LEVELS: LEVELS, SUBJECTS: SUBJ, ORDER: ORDER, setRandom: function (f) { rand = f; } };
})(typeof window !== 'undefined' ? window : globalThis);
