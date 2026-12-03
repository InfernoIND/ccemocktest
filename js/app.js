/* એપ શરૂઆત, પાના-માર્ગ (routing), મુખ્ય પાનું અને પરીક્ષા સૂચનાઓ. */
(function (root) {
  'use strict';
  var GEP = root.GEP;
  var h = GEP.h, engine = GEP.engine;

  GEP.badge = function (official) {
    return official
      ? h('span', { class: 'badge verified' }, 'ચકાસાયેલ પેટર્ન')
      : h('span', { class: 'badge custom' }, 'કસ્ટમ પ્રેક્ટિસ ટેસ્ટ');
  };

  var app = GEP.app = { data: null, lastResult: null, lastResultSaved: true };

  app.questions = function () {
    var overlay = GEP.storage.getOverlay();
    var safe = {};
    Object.keys(overlay.upserts).forEach(function (id) {
      var r = engine.validateQuestion(overlay.upserts[id], app.data.subjects);
      if (r.ok && r.question.id === id) safe[id] = r.question;
    });
    return engine.mergeQuestions(app.data.baseQuestions, { upserts: safe, deleted: overlay.deleted });
  };

  app.show = function (content, active) {
    var link = function (key, href, label) {
      return h('a', { href: href, 'aria-current': active === key ? 'page' : null }, label);
    };
    GEP.mount(h('div', { class: 'shell' },
      h('header', { class: 'site-header' },
        h('div', { class: 'wrap' },
          h('a', { class: 'brand', href: '#/' },
            h('strong', {}, 'CCE Exam Practice'), h('span', {}, 'Mock Test · GSSSB પ્રાથમિક')),
          h('nav', { 'aria-label': 'મુખ્ય' },
            link('home', '#/', 'મુખ્ય પાનું'), link('history', '#/history', 'પરિણામ ઇતિહાસ'),
            link('questions', '#/questions', 'પ્રશ્ન બેંક')))),
      !GEP.storage.isAvailable() ? h('div', { class: 'wrap' }, h('div', { class: 'alert danger' },
        'આ બ્રાઉઝરમાં સ્થાનિક સંગ્રહ બંધ છે. પરિણામ અને ફેરફાર સાચવાશે નહીં.')) : null,
      GEP.storage.corrupted.length ? h('div', { class: 'wrap' }, h('div', { class: 'alert danger' },
        'સાચવેલો કેટલોક ડેટા વાંચી શકાયો નથી; તેની નકલ અલગ રાખી છે.')) : null,
      h('main', { class: 'wrap page', id: 'main', tabindex: '-1' }, content),
      h('footer', { class: 'site-footer' }, h('div', { class: 'wrap' },
        'આ કોઈ સરકારી વેબસાઇટ નથી. ફક્ત અભ્યાસ માટેનું સાધન. સત્તાવાર માહિતી માટે સંબંધિત ભરતી બોર્ડની જાહેરાત જુઓ.'))));
  };

  function facts(c, count) {
    return [
      ['પ્રશ્નો', GEP.num(count)],
      ['સમય', GEP.num(c.durationMinutes) + ' મિનિટ'],
      ['કુલ ગુણ', GEP.marks(count * c.positiveMarks)],
      ['સાચો જવાબ', '+' + GEP.marks(c.positiveMarks)],
      ['ખોટો જવાબ', '−' + GEP.marks(c.negativeMarks)]
    ];
  }
  function factList(rows) {
    return h('dl', { class: 'facts' }, rows.map(function (r) { return h('div', {}, h('dt', {}, r[0]), h('dd', {}, r[1])); }));
  }

  /* ---- GSSSB CCE પ્રાથમિક: ચાર સ્તર, દરેક વખતે નવા 150 પ્રશ્નો ---- */
  var EXAM_DATE = '2026-12-16'; // વપરાશકર્તાએ આપેલી તારીખ — GSSSB સાઇટ પર ખાતરી કરો
  var PATTERN = [['english', 15], ['gujarati', 15], ['gk', 30], ['quant', 30], ['reasoning', 60]];
  function configFor(lv) {
    return {
      id: 'cce-' + lv.id, name: 'GSSSB CCE પ્રાથમિક — ' + lv.name, generated: true, level: lv.level,
      patternStatus: 'custom', language: 'gu', totalQuestions: 150, durationMinutes: 120, totalMarks: 150,
      positiveMarks: 1, negativeMarks: 0.25, shuffleQuestions: false, questionBanks: ['*']
    };
  }
  app.configs = function () { return GEP.gen.LEVELS.map(configFor); };

  function daysLeft() {
    var t = new Date(EXAM_DATE + 'T00:00:00+05:30').getTime();
    return Math.ceil((t - Date.now()) / 86400000);
  }

  function home() {
    var left = daysLeft(), mine = app.questions().length;
    app.show([
      h('h1', {}, 'CCE Exam Practice Mock Test — GSSSB પ્રાથમિક'),
      h('p', { class: 'sub' }, left > 0 ? 'પરીક્ષાને હવે ' + GEP.num(left) + ' દિવસ બાકી (૧૬ ડિસેમ્બર ૨૦૨૬ — તારીખ GSSSB ની સાઇટ પર ચકાસી લો).'
        : left === 0 ? 'આજે પરીક્ષા છે. શુભેચ્છા!' : ''),
      h('div', { class: 'alert' }, 'દરેક ટેસ્ટ વખતે ગણિત અને તાર્કિક ક્ષમતાના પ્રશ્નો અને જવાબ કોડ દ્વારા નવા બને છે (ક્યારેય એકસરખા નહીં). અંગ્રેજી, ગુજરાતી અને સામાન્ય જ્ઞાનના પ્રશ્નો તથ્ય-કોષ્ટકોમાંથી નવા સંયોજનોમાં બને છે. આ સત્તાવાર જૂના પ્રશ્નપત્રો (PYQ) નથી.'),
      h('h2', {}, 'સ્તર પસંદ કરો'),
      h('div', { class: 'exam-list' }, GEP.gen.LEVELS.map(function (lv) {
        var c = configFor(lv);
        return h('article', { class: 'card exam-card', 'data-exam': c.id },
          h('h2', {}, lv.name), h('p', { class: 'sub' }, lv.note),
          factList(facts(c, 150)),
          h('a', { class: 'btn primary block', href: '#/instructions/' + encodeURIComponent(c.id) }, 'ટેસ્ટ શરૂ કરવા આગળ વધો'));
      })),
      h('h2', {}, 'સત્તાવાર પેટર્ન (GSSSB જાહેરાત ક્રમાંક 458/202627)'),
      h('div', { class: 'table-wrap' }, h('table', { class: 'summary' }, h('tbody', {}, PATTERN.map(function (r) {
        var sj = GEP.gen.SUBJECTS[r[0]];
        return h('tr', {}, h('th', { scope: 'row' }, sj.name), h('td', {}, GEP.num(r[1]) + ' પ્રશ્ન'));
      }).concat([h('tr', {}, h('th', { scope: 'row' }, 'કુલ'), h('td', {}, '૧૫૦ પ્રશ્ન · ૧૨૦ મિનિટ · ખોટા જવાબે −૦.૨૫'))])))),
      h('p', { class: 'sub' }, 'જાહેરાતમાં પ્રાથમિક પરીક્ષાનો વિષય-સ્તરનો સિલેબસ આપેલો નથી; ફક્ત વિષય અને ગુણની વહેંચણી છે. પ્રાથમિક પરીક્ષા ફક્ત ગળણી (સ્ક્રીનિંગ) છે, લઘુતમ ૪૦% ગુણ જરૂરી.'),
      h('div', { class: 'card' }, h('h2', {}, 'જૂના પ્રશ્નપત્ર (PYQ) ઉમેરો'),
        h('p', {}, 'સત્તાવાર જૂના પ્રશ્નપત્રના પ્રશ્નો તમે "પ્રશ્ન બેંક" પાનાથી ઉમેરી શકો છો (JSON આયાત). ઉમેરેલા પ્રશ્નો દરેક ટેસ્ટમાં વિષય મુજબ ૩૦% સુધી ભળશે. હાલ ઉમેરેલા: ' + GEP.num(mine) + '.'),
        h('a', { class: 'btn', href: '#/questions' }, 'પ્રશ્ન બેંક'))
    ], 'home');
  }

  function instructions(id) {
    var c = app.configs().filter(function (x) { return x.id === id; })[0];
    if (!c) { location.replace('#/'); return; }
    var start = h('button', {
      type: 'button', class: 'btn primary', id: 'start-test', disabled: true,
      onclick: function () { start.disabled = true; if (!GEP.exam.start(c)) start.disabled = false; }
    }, 'ટેસ્ટ શરૂ કરો');
    var agree = h('input', { type: 'checkbox', id: 'agree', onchange: function () { start.disabled = !agree.checked; } });
    app.show([
      h('h1', {}, c.name),
      h('p', {}, GEP.badge(false)),
      h('div', { class: 'alert' }, 'પ્રશ્ન સંખ્યા, સમય અને નેગેટિવ માર્કિંગ GSSSB CCE પ્રાથમિક પેટર્ન મુજબ છે. પ્રશ્નો આ ક્ષણે જનરેટ થાય છે — અભ્યાસ માટે, સત્તાવાર નહીં.'),
      h('div', { class: 'card' }, factList(facts(c, 150))),
      h('h2', {}, 'વિષયવાર પ્રશ્નો'),
      h('div', { class: 'table-wrap' }, h('table', { class: 'summary' }, h('tbody', {}, PATTERN.map(function (r) {
        return h('tr', {}, h('th', { scope: 'row' }, GEP.gen.SUBJECTS[r[0]].name), h('td', {}, GEP.num(r[1])));
      })))),
      h('h2', {}, 'સૂચનાઓ'),
      h('ol', { class: 'instructions' }, [
        '"ટેસ્ટ શરૂ કરો" દબાવતાં જ ટાઈમર શરૂ થશે અને અટકાવી શકાશે નહીં.',
        'સમય પૂરો થતાં ટેસ્ટ આપમેળે સબમિટ થશે.',
        'દરેક પ્રશ્નના ચાર વિકલ્પોમાંથી એક પસંદ કરો. પસંદ કરેલો જવાબ તરત સચવાય છે અને બદલી શકાય છે.',
        '"સાચવો અને આગળ" આગલા પ્રશ્ન પર લઈ જાય છે; "માર્ક કરો અને આગળ" પ્રશ્નને રિવ્યુ માટે માર્ક કરે છે.',
        'જવાબ ન આપેલા પ્રશ્નો માટે ગુણ કપાશે નહીં; ખોટા જવાબે ૦.૨૫ ગુણ કપાશે.',
        'પેજ રિફ્રેશ કે બંધ કરશો તો પણ ટાઈમર ચાલુ રહેશે. ફરી ખોલતાં સચવાયેલી ટેસ્ટ ચાલુ થશે.'
      ].map(function (t) { return h('li', {}, t); })),
      h('h2', {}, 'પ્રશ્ન સૂચિના રંગ'),
      h('ul', { class: 'legend card' }, GEP.exam.STATUS.map(function (s, i) {
        return h('li', {}, h('span', { class: 'pal ' + s[0] }, GEP.num(i + 1)), h('span', {}, s[1]));
      })),
      h('label', { class: 'check' }, agree, ' મેં બધી સૂચનાઓ વાંચી અને સમજી છે.'),
      h('div', { class: 'row' }, start, h('a', { class: 'btn', href: '#/' }, 'પાછા જાઓ'))
    ], 'home');
  }

  var current = null;
  app.route = function () {
    var parts = location.hash.replace(/^#\/?/, '').split('/');
    var page = parts[0], arg = '';
    try { arg = decodeURIComponent(parts[1] || ''); } catch (e) { arg = ''; }
    GEP.closeModals();

    // ચાલુ ટેસ્ટ હોય ત્યારે બીજા પાને જઈ શકાતું નથી
    if (GEP.exam.hasActive() && page !== 'exam') {
      if (current === 'exam') GEP.toast('ટેસ્ટ ચાલુ છે. બહાર જવા પહેલાં સબમિટ કરો.');
      history.replaceState(null, '', '#/exam');
      if (!GEP.exam.isLive()) { current = 'exam'; GEP.exam.render(); }
      return;
    }
    if (page === 'exam' && GEP.exam.isLive() && GEP.exam.hasActive()) return;
    current = page;
    if (page !== 'exam') GEP.exam.teardown();
    if (page === 'exam') GEP.exam.render();
    else if (page === 'instructions') instructions(arg);
    else if (page === 'result') GEP.results.renderResult(arg);
    else if (page === 'history') GEP.results.renderHistory();
    else if (page === 'questions') GEP.questionManager.render();
    else home();
    if (page !== 'exam') root.scrollTo(0, 0);
  };

  GEP.loadData().then(function (data) {
    app.data = data;
    root.addEventListener('hashchange', app.route);
    app.route();
  }).catch(function (e) {
    GEP.mount(h('main', { class: 'page narrow' }, h('div', { class: 'card' },
      h('h1', {}, 'ડેટા લોડ થઈ શક્યો નથી'),
      h('p', {}, 'data/ ફોલ્ડરની ફાઇલો તપાસો. ફાઇલ સીધી ખોલતા હો તો "node tools/build-data.js" ચલાવો.'),
      h('p', { class: 'source', lang: 'en' }, e.message))));
    if (root.console) root.console.error(e);
  });
})(window);
