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
            h('strong', {}, 'ગુજરાત સ્પર્ધાત્મક પરીક્ષા'), h('span', {}, 'મૉક ટેસ્ટ પોર્ટલ')),
          h('nav', { 'aria-label': 'મુખ્ય' },
            link('home', '#/', 'પરીક્ષાઓ'), link('history', '#/history', 'પરિણામ ઇતિહાસ'),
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

  function home() {
    var pool = app.questions();
    app.show([
      h('h1', {}, 'પરીક્ષા પસંદ કરો'),
      h('p', { class: 'sub' }, 'હાલના પ્રશ્નો ચકાસણી માટેના ડેમો પ્રશ્નો છે; તે સત્તાવાર જૂના પ્રશ્નપત્રો (PYQ) નથી.'),
      app.data.problems.length ? h('details', { class: 'alert danger' },
        h('summary', {}, 'ડેટા ફાઇલોમાં ' + GEP.num(app.data.problems.length) + ' ભૂલ'),
        h('ul', {}, app.data.problems.map(function (p) { return h('li', {}, p); }))) : null,
      h('div', { class: 'exam-list' }, app.data.exams.map(function (e) {
        var c = e.config;
        if (e.errors.length) {
          return h('article', { class: 'card' }, h('h2', {}, c.name || e.file),
            h('ul', { class: 'errors' }, e.errors.map(function (x) { return h('li', {}, x); })));
        }
        var plan = engine.planPaper(c, pool, app.data.subjects);
        return h('article', { class: 'card exam-card', 'data-exam': c.id },
          h('h2', {}, c.name), GEP.badge(plan.official),
          factList(facts(c, plan.count)),
          plan.shortage ? h('p', { class: 'warn' }, 'પ્રશ્નો ઓછા છે: ' + GEP.num(plan.count) + ' / ' + GEP.num(c.totalQuestions)) : null,
          plan.count
            ? h('a', { class: 'btn primary block', href: '#/instructions/' + encodeURIComponent(c.id) }, 'ટેસ્ટ જુઓ')
            : h('p', { class: 'warn' }, 'પ્રશ્નો ઉપલબ્ધ નથી.'));
      }))
    ], 'home');
  }

  function instructions(id) {
    var entry = app.data.exams.filter(function (e) { return e.config.id === id && !e.errors.length; })[0];
    if (!entry) { location.replace('#/'); return; }
    var c = entry.config;
    var plan = engine.planPaper(c, app.questions(), app.data.subjects);
    var start = h('button', {
      type: 'button', class: 'btn primary', id: 'start-test', disabled: true,
      onclick: function () { start.disabled = true; if (!GEP.exam.start(c)) start.disabled = false; }
    }, 'ટેસ્ટ શરૂ કરો');
    var agree = h('input', { type: 'checkbox', id: 'agree', onchange: function () { start.disabled = !agree.checked || !plan.count; } });
    var source = engine.isVerified(c) ? c.patternSource : null;

    app.show([
      h('h1', {}, c.name),
      h('p', {}, GEP.badge(plan.official)),
      source
        ? h('p', { class: 'sub' }, 'પેટર્નનો સ્રોત: ', h('a', { href: source.url, target: '_blank', rel: 'noopener' }, source.title),
          ' (ચકાસણી: ' + GEP.num(source.checkedOn) + ')')
        : h('div', { class: 'alert' }, 'આ સત્તાવાર પરીક્ષા પેટર્ન નથી. પ્રશ્ન સંખ્યા, સમય અને ગુણ ફક્ત અભ્યાસ માટે ગોઠવેલા છે.'),
      plan.notices.concat(entry.warnings).map(function (n) { return h('div', { class: 'alert' }, n); }),
      h('div', { class: 'card' }, factList(facts(c, plan.count))),
      h('h2', {}, 'વિષયવાર પ્રશ્નો'),
      h('div', { class: 'table-wrap' }, h('table', { class: 'summary' }, h('tbody', {}, plan.rows.map(function (r) {
        return h('tr', {}, h('th', { scope: 'row' }, r.name), h('td', {}, GEP.num(r.count)));
      })))),
      h('h2', {}, 'સૂચનાઓ'),
      h('ol', { class: 'instructions' }, [
        '"ટેસ્ટ શરૂ કરો" દબાવતાં જ ટાઈમર શરૂ થશે અને અટકાવી શકાશે નહીં.',
        'સમય પૂરો થતાં ટેસ્ટ આપમેળે સબમિટ થશે.',
        'દરેક પ્રશ્નના ચાર વિકલ્પોમાંથી એક પસંદ કરો. પસંદ કરેલો જવાબ તરત સચવાય છે અને બદલી શકાય છે.',
        '"સાચવો અને આગળ" આગલા પ્રશ્ન પર લઈ જાય છે અને રિવ્યુનું માર્ક દૂર કરે છે.',
        '"માર્ક કરો અને આગળ" પ્રશ્નને રિવ્યુ માટે માર્ક કરે છે. માર્ક કરેલા પ્રશ્નનો પસંદ કરેલો જવાબ પણ મૂલ્યાંકનમાં ગણાશે.',
        '"જવાબ રદ કરો" પસંદ કરેલો જવાબ ભૂંસે છે.',
        'પ્રશ્ન સૂચિમાંથી કોઈપણ પ્રશ્ન પર સીધા જઈ શકાય છે.',
        'જવાબ ન આપેલા પ્રશ્નો માટે ગુણ કપાશે નહીં.',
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
