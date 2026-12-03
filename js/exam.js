/* પરીક્ષા સ્ક્રીન: જવાબ, નેવિગેશન, ટાઈમર, રિફ્રેશ પછી પુનઃપ્રારંભ અને સબમિટ. */
(function (root) {
  'use strict';
  var GEP = root.GEP;
  var h = GEP.h, engine = GEP.engine;

  var INSTANCE = GEP.uid('tab');  // દરેક પેજ-લોડની અલગ ઓળખ
  var STALE_MS = 8000;
  var STATUS = [
    ['answered', 'જવાબ આપેલ'],
    ['notAnswered', 'જવાબ નથી આપ્યો'],
    ['marked', 'રિવ્યુ માટે માર્ક'],
    ['answeredMarked', 'જવાબ આપેલ અને માર્ક'],
    ['notVisited', 'હજી જોયો નથી']
  ];

  var session = null, timer = null, live = false, submitting = false;
  var ui = {}, lastSave = 0, showEnglish = false, warned = {};
  var waitingFor = null; // બીજી ટેબમાં ચાલતી ટેસ્ટની id

  function teardown() {
    if (timer) timer.stop();
    timer = null; live = false; session = null; ui = {}; waitingFor = null;
    document.body.classList.remove('in-exam');
  }

  function stored() { return GEP.storage.getSession(); }
  function hasActive() { return !!stored(); }

  function start(config) {
    if (hasActive()) { location.hash = '#/exam'; return false; }
    var paper = config.generated ? GEP.gen.paper(config.level, GEP.app.questions())
      : engine.buildPaper(config, GEP.app.questions(), GEP.app.data.subjects);
    if (!paper.questions.length) { GEP.toast('આ ટેસ્ટ માટે પ્રશ્નો ઉપલબ્ધ નથી.'); return false; }
    var s = engine.createSession(config, paper, Date.now());
    s.ownerId = null;
    GEP.storage.saveSession(s);
    showEnglish = false;
    location.hash = '#/exam';
    return true;
  }

  function goResult(id) {
    teardown();
    GEP.closeModals();
    var target = '#/result/' + encodeURIComponent(id);
    if (location.hash === target) GEP.app.route();
    else location.replace(target);
  }

  // આ ટેબ પાસે હજી ટેસ્ટનો કબજો છે કે નહીં
  function checkOwner() {
    if (!live) return false;
    var s = stored();
    if (!s) {
      if (GEP.storage.getResult(session.attemptId)) { goResult(session.attemptId); return false; }
      return true;
    }
    if (s.attemptId !== session.attemptId || (s.ownerId && s.ownerId !== INSTANCE)) {
      lostOwnership();
      return false;
    }
    return true;
  }

  function save() {
    session.elapsedSec = Math.max(session.elapsedSec || 0, timer ? timer.elapsed() : 0);
    session.heartbeat = Date.now();
    session.ownerId = INSTANCE;
    var ok = GEP.storage.saveSession(session);
    lastSave = Date.now();
    if (ui.saveWarning) ui.saveWarning.hidden = ok;
    return ok;
  }

  function showTakeover(id) {
    waitingFor = id;
    document.body.classList.add('in-exam');
    GEP.mount(h('main', { class: 'page narrow' },
      h('div', { class: 'card' },
        h('h1', {}, 'ટેસ્ટ બીજી ટેબમાં ખુલ્લી છે'),
        h('p', {}, 'એક સમયે ફક્ત એક ટેબમાં ટેસ્ટ આપી શકાય. ટાઈમર ચાલુ જ છે.'),
        h('button', { type: 'button', class: 'btn primary', id: 'takeover', onclick: function () { render(true); } },
          'આ ટેબમાં ચાલુ રાખો'))));
  }

  function lostOwnership() {
    var id = session.attemptId;
    teardown();
    GEP.closeModals();
    showTakeover(id);
  }

  function render(force) {
    teardown();
    submitting = false; warned = {};
    var s = stored();
    if (!s) { location.replace('#/'); return; }
    if (!engine.isValidSession(s)) {
      GEP.storage.clearSession();
      GEP.toast('સાચવેલી ટેસ્ટ બગડેલી હતી, તેથી દૂર કરી.');
      location.replace('#/');
      return;
    }
    if (GEP.storage.getResult(s.attemptId)) { GEP.storage.clearSession(); goResult(s.attemptId); return; }

    var elapsed = Math.max((Date.now() - s.startedAt) / 1000, s.elapsedSec || 0);
    var expired = elapsed >= s.durationSec;
    if (!expired && !force && s.ownerId && s.ownerId !== INSTANCE && Date.now() - s.heartbeat < STALE_MS) {
      showTakeover(s.attemptId);
      return;
    }

    session = s;
    live = true;
    timer = GEP.createTimer({
      durationSec: s.durationSec, startedAt: s.startedAt, elapsedSec: s.elapsedSec,
      onTick: onTick,
      onExpire: function () { submit('timeout'); }
    });
    if (expired) { submit('timeout'); return; }
    buildLayout();
    save();
    update();
    timer.start();
  }

  function onTick(left) {
    if (!live) return;
    if (ui.clock) {
      ui.clock.textContent = GEP.clock(left);
      ui.timerBox.classList.toggle('low', left <= Math.min(300, session.durationSec * 0.2));
    }
    [300, 60].forEach(function (mark) {
      if (left <= mark && left > mark - 3 && session.durationSec > mark && !warned[mark]) {
        warned[mark] = true;
        var msg = GEP.num(mark / 60) + ' મિનિટ બાકી છે.';
        ui.announce.textContent = msg;
        GEP.toast(msg);
      }
    });
    if (left > 0 && Date.now() - lastSave >= 2000 && checkOwner()) save();
  }

  // દરેક વપરાશકર્તા ક્રિયા અહીંથી પસાર થાય છે
  function act(change, rerender) {
    if (!live || submitting) return;
    if (timer.remaining() <= 0) { submit('timeout'); return; }
    if (!checkOwner()) return;
    var before = session.current;
    change(session);
    save();
    update(rerender || before !== session.current);
  }

  function buildLayout() {
    document.body.classList.add('in-exam');
    ui = {};
    ui.clock = h('strong', { id: 'clock' }, '');
    ui.timerBox = h('div', { class: 'timer', role: 'timer' }, h('span', {}, 'બાકી સમય'), ui.clock);
    ui.announce = h('div', { class: 'sr-only', 'aria-live': 'assertive' });
    ui.saveWarning = h('div', { class: 'alert danger', hidden: true },
      'ચેતવણી: બ્રાઉઝરમાં સાચવી શકાતું નથી. પેજ બંધ કે રિફ્રેશ કરશો નહીં.');
    ui.tabs = h('nav', { class: 'tabs', 'aria-label': 'વિષયો' });
    ui.head = h('div', { class: 'q-head' });
    ui.content = h('div', { class: 'q-content' });
    ui.prev = button('prev', '← પાછળ', '', function () { act(function (s) { engine.goTo(s, s.current - 1); }); });
    ui.next = button('next', 'આગળ →', '', function () { act(function (s) { engine.goTo(s, s.current + 1); }); });
    var clear = button('clear', 'જવાબ રદ કરો', '', function () { act(function (s) { engine.clear(s); }, true); });
    var mark = button('mark', 'માર્ક કરો અને આગળ', 'purple', function () { stepWith(engine.markAndNext, 'પ્રશ્ન રિવ્યુ માટે માર્ક થયો.'); });
    var saveNext = button('savenext', 'સાચવો અને આગળ', 'success', function () { stepWith(engine.saveAndNext, 'જવાબ સાચવ્યો. આ છેલ્લો પ્રશ્ન છે.'); });
    ui.legend = h('ul', { class: 'legend' });
    ui.grid = h('div', { class: 'grid' });
    ui.palette = h('aside', { class: 'palette', id: 'palette', 'aria-label': 'પ્રશ્ન સૂચિ' },
      h('div', { class: 'palette-title' }, h('h2', {}, 'પ્રશ્ન સૂચિ'),
        button('close-palette', 'બંધ કરો', 'small palette-close', function () { togglePalette(false); })),
      h('div', { class: 'palette-scroll' }, ui.legend, ui.grid),
      button('submit', 'ટેસ્ટ સબમિટ કરો', 'primary block', confirmSubmit));
    ui.backdrop = h('div', { class: 'backdrop', onclick: function () { togglePalette(false); } });
    ui.toggle = button('open-palette', 'પ્રશ્ન સૂચિ', 'small palette-open', function () { togglePalette(true); });
    ui.toggle.setAttribute('aria-controls', 'palette');
    ui.toggle.setAttribute('aria-expanded', 'false');

    GEP.mount(h('div', { class: 'exam' },
      h('header', { class: 'exam-bar' },
        h('div', { class: 'exam-name' }, h('strong', {}, session.exam.name), GEP.badge(session.exam.official)),
        ui.timerBox, ui.toggle),
      ui.saveWarning, ui.announce, ui.tabs,
      h('div', { class: 'exam-body' },
        h('main', { class: 'question-panel' }, ui.head, ui.content,
          h('div', { class: 'action-bar' }, ui.prev, clear, mark, ui.next, saveNext)),
        ui.palette, ui.backdrop)));
  }

  function button(id, label, cls, fn) {
    return h('button', { type: 'button', id: 'btn-' + id, class: 'btn ' + cls, onclick: fn }, label);
  }

  function stepWith(step, lastMessage) {
    var wasLast = session && session.current === session.questions.length - 1;
    act(function (s) { step(s); }, true);
    if (wasLast && live) GEP.toast(lastMessage);
  }

  function togglePalette(open) {
    if (!ui.palette) return;
    ui.palette.classList.toggle('open', open);
    ui.backdrop.classList.toggle('open', open);
    ui.toggle.setAttribute('aria-expanded', String(open));
  }

  function update(questionChanged) {
    if (!live) return;
    if (questionChanged !== false) renderQuestion();
    renderPalette();
  }

  function renderQuestion() {
    var q = session.questions[session.current];
    ui.head.textContent = '';
    [
      h('strong', { id: 'q-number' }, 'પ્રશ્ન ' + GEP.num(session.current + 1) + ' / ' + GEP.num(session.questions.length)),
      h('span', { class: 'chip' }, q.subjectName),
      h('span', { class: 'chip' }, 'સાચો +' + GEP.marks(session.exam.positiveMarks) +
        ' · ખોટો −' + GEP.marks(session.exam.negativeMarks)),
      q.demo ? h('span', { class: 'chip demo' }, 'ડેમો પ્રશ્ન') : null,
      q.questionEn ? h('button', {
        type: 'button', class: 'btn small', 'aria-pressed': String(showEnglish),
        onclick: function () { showEnglish = !showEnglish; renderQuestion(); }
      }, showEnglish ? 'અંગ્રેજી છુપાવો' : 'અંગ્રેજી બતાવો') : null
    ].forEach(function (n) { if (n) ui.head.appendChild(n); });

    var chosen = GEP.has(session.answers, q.id) ? session.answers[q.id] : -1;
    ui.content.textContent = '';
    ui.content.appendChild(h('p', { class: 'q-text', id: 'q-text' }, q.question));
    if (showEnglish && q.questionEn) ui.content.appendChild(h('p', { class: 'q-text en', lang: 'en' }, q.questionEn));
    if (q.image) ui.content.appendChild(h('img', { class: 'q-image', src: q.image, alt: 'પ્રશ્નની આકૃતિ' }));
    ui.content.appendChild(h('div', { class: 'options', role: 'radiogroup', 'aria-labelledby': 'q-text' },
      q.options.map(function (option, i) {
        return h('label', { class: 'option' },
          h('input', {
            type: 'radio', name: 'answer', value: String(i), checked: chosen === i,
            onchange: function () {
              act(function (s) { engine.select(s, i); }, false);
            }
          }),
          h('span', { class: 'letter' }, engine.LETTERS[i]),
          h('span', {}, option));
      })));
    ui.content.scrollTop = 0;
    ui.prev.disabled = session.current === 0;
    ui.next.disabled = session.current === session.questions.length - 1;
  }

  function renderPalette() {
    var counts = engine.counts(session);
    ui.legend.textContent = '';
    STATUS.forEach(function (row) {
      ui.legend.appendChild(h('li', {},
        h('span', { class: 'pal ' + row[0], 'data-count': row[0] }, GEP.num(counts[row[0]])), h('span', {}, row[1])));
    });

    var activeSubject = session.questions[session.current].subject;
    var focused = document.activeElement && document.activeElement.getAttribute('data-q');
    ui.grid.textContent = '';
    var seen = {};
    ui.tabs.textContent = '';
    session.questions.forEach(function (q, i) {
      var status = engine.statusOf(session, q.id);
      var label = STATUS.filter(function (r) { return r[0] === status; })[0][1];
      ui.grid.appendChild(h('button', {
        type: 'button', 'data-q': String(i),
        class: 'pal ' + status + (i === session.current ? ' current' : ''),
        'aria-label': 'પ્રશ્ન ' + GEP.num(i + 1) + ': ' + label,
        'aria-current': i === session.current ? 'true' : null,
        onclick: function () { togglePalette(false); act(function (s) { engine.goTo(s, i); }); }
      }, GEP.num(i + 1)));
      if (!GEP.has(seen, q.subject)) {
        seen[q.subject] = true;
        ui.tabs.appendChild(h('button', {
          type: 'button', class: 'tab' + (q.subject === activeSubject ? ' active' : ''),
          'aria-current': q.subject === activeSubject ? 'true' : null,
          onclick: function () { act(function (s) { engine.goTo(s, i); }); }
        }, q.subjectName));
      }
    });
    if (focused !== null && focused !== undefined) {
      var again = ui.grid.querySelector('[data-q="' + focused + '"]');
      if (again) again.focus();
    }
    var tab = ui.tabs.querySelector('.active');
    if (tab) ui.tabs.scrollLeft = Math.max(0, tab.offsetLeft - ui.tabs.offsetLeft - 40);
  }

  function confirmSubmit() {
    if (!live || submitting) return;
    if (timer.remaining() <= 0) { submit('timeout'); return; }
    togglePalette(false);
    var id = session.attemptId;
    var c = engine.counts(session);
    var rows = [
      ['કુલ પ્રશ્નો', session.questions.length],
      ['જવાબ આપેલા (માર્ક સહિત)', c.answered + c.answeredMarked],
      ['જવાબ વગરના', session.questions.length - c.answered - c.answeredMarked],
      ['રિવ્યુ માટે માર્ક', c.marked + c.answeredMarked]
    ];
    GEP.modal({
      title: 'ટેસ્ટ સબમિટ કરવી છે?',
      body: [
        h('table', { class: 'summary' }, h('tbody', {}, rows.map(function (r) {
          return h('tr', {}, h('th', { scope: 'row' }, r[0]), h('td', {}, GEP.num(r[1])));
        }))),
        h('p', {}, 'બાકી સમય: ' + GEP.clock(Math.ceil(timer.remaining()))),
        h('p', {}, 'સબમિટ કર્યા પછી જવાબ બદલી શકાશે નહીં.')
      ],
      actions: [
        { label: 'ટેસ્ટ ચાલુ રાખો', value: false, autofocus: true },
        { label: 'હા, સબમિટ કરો', value: true, class: 'primary' }
      ]
    }).then(function (yes) {
      if (yes === true && live && session.attemptId === id) submit('manual');
    });
  }

  function submit(reason) {
    if (!live || submitting) return;
    submitting = true;
    if (timer.remaining() <= 0) reason = 'timeout';
    else if (!checkOwner()) { submitting = false; return; }
    var latest = stored();
    var id = session.attemptId;
    if (!latest && GEP.storage.getResult(id)) { goResult(id); return; } // બીજી ટેબમાં સબમિટ થઈ ચૂકી
    if (latest && latest.attemptId === id && latest.ownerId !== INSTANCE && engine.isValidSession(latest)) {
      session = latest; // સૌથી તાજા જવાબ
    }
    var elapsed = timer.elapsed();
    timer.stop();
    var result = engine.finalize(session, reason, elapsed, Date.now());
    live = false;
    GEP.storage.clearSession(); // પહેલાં જગ્યા ખાલી કરો, પછી પરિણામ સાચવો
    var out = GEP.storage.addResult(result);
    GEP.app.lastResult = result;
    GEP.app.lastResultSaved = GEP.storage.isAvailable() && out.saved;
    goResult(id);
    if (reason === 'timeout') GEP.toast('સમય પૂરો થયો. ટેસ્ટ આપમેળે સબમિટ થઈ.');
    else if (out.trimmed) GEP.toast('જગ્યા માટે જૂના પ્રયાસોની કેટલીક વિગત દૂર કરી.');
  }

  /* ---------- બ્રાઉઝર ઘટનાઓ ---------- */
  root.addEventListener('beforeunload', function (e) {
    if (live) { e.preventDefault(); e.returnValue = ''; }
  });
  root.addEventListener('pagehide', function () {
    if (!live) return;
    var s = stored();
    if (s && s.attemptId === session.attemptId && s.ownerId === INSTANCE) {
      session.elapsedSec = Math.max(session.elapsedSec || 0, timer.elapsed());
      session.ownerId = null; // રિફ્રેશ પછી સીધું ચાલુ થઈ શકે
      GEP.storage.saveSession(session);
    }
  });
  root.addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });
  document.addEventListener('visibilitychange', function () { if (live && timer) timer.tick(); });
  root.addEventListener('storage', function (e) {
    if (e.key !== GEP.storage.KEYS.session) return;
    if (live) checkOwner();
    else if (waitingFor && !stored() && GEP.storage.getResult(waitingFor)) goResult(waitingFor);
  });

  GEP.exam = {
    STATUS: STATUS, start: start, render: render, teardown: teardown,
    hasActive: hasActive, isLive: function () { return live; }
  };
})(window);
