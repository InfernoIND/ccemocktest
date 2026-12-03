/* પરિણામ, વિશ્લેષણ, પ્રશ્નવાર સમીક્ષા અને પ્રયાસ ઇતિહાસ. */
(function (root) {
  'use strict';
  var GEP = root.GEP;
  var h = GEP.h, engine = GEP.engine;
  var OUTCOME = { correct: 'સાચો', incorrect: 'ખોટો', unattempted: 'છોડેલો' };

  function pct(v) { return v === null ? '—' : GEP.marks(v) + '%'; }
  function find(id) {
    var saved = GEP.storage.getResult(id);
    if (saved) return saved;
    var last = GEP.app.lastResult;
    return last && last.attemptId === id ? last : null;
  }

  function table(head, rows) {
    return h('div', { class: 'table-wrap' }, h('table', { class: 'data' },
      h('thead', {}, h('tr', {}, head.map(function (t) { return h('th', { scope: 'col' }, t); }))),
      h('tbody', {}, rows.map(function (cells) {
        return h('tr', {}, cells.map(function (c, i) { return h('td', { 'data-label': head[i] }, c); }));
      }))));
  }

  function renderResult(id) {
    var r = find(id);
    if (!r) {
      GEP.app.show(h('div', { class: 'card' }, h('h1', {}, 'પરિણામ મળ્યું નથી'),
        h('p', {}, h('a', { href: '#/history' }, 'પરિણામ ઇતિહાસ જુઓ'))), 'history');
      return;
    }
    var stat = function (key, label, value, cls) {
      return h('div', { class: 'stat ' + (cls || '') }, h('span', {}, label), h('strong', { id: 'stat-' + key }, value));
    };
    var unsaved = !GEP.storage.getResult(id) || GEP.app.lastResultSaved === false && GEP.app.lastResult &&
      GEP.app.lastResult.attemptId === id;

    GEP.app.show([
      h('h1', {}, 'પરિણામ'),
      h('p', { class: 'sub' }, h('strong', {}, r.examName), ' ', GEP.badge(r.official), ' · ' + GEP.date(r.submittedAt)),
      r.reason === 'timeout' ? h('div', { class: 'alert' }, 'સમય પૂરો થવાથી ટેસ્ટ આપમેળે સબમિટ થઈ હતી.') : null,
      unsaved ? h('div', { class: 'alert danger' }, 'આ પરિણામ બ્રાઉઝરમાં સાચવી શકાયું નથી. પેજ બંધ થતાં તે ગુમ થશે.') : null,
      h('section', { class: 'stats' },
        stat('score', 'મેળવેલા ગુણ', GEP.marks(r.score), 'main'),
        stat('total', 'કુલ ગુણ', GEP.marks(r.totalMarks)),
        stat('correct', 'સાચા જવાબ', GEP.num(r.correct), 'good'),
        stat('incorrect', 'ખોટા જવાબ', GEP.num(r.incorrect), 'bad'),
        stat('unattempted', 'છોડેલા પ્રશ્નો', GEP.num(r.unattempted)),
        stat('accuracy', 'ચોકસાઈ', pct(r.accuracy)),
        stat('time', 'લીધેલો સમય', GEP.durationText(r.timeTakenSec))),
      h('p', { class: 'formula' }, 'ગણતરી: (' + GEP.num(r.correct) + ' × ' + GEP.marks(r.positiveMarks) + ') − (' +
        GEP.num(r.incorrect) + ' × ' + GEP.marks(r.negativeMarks) + ') = ' + GEP.marks(r.score) +
        '. ચોકસાઈ = સાચા ÷ પ્રયાસ કરેલા પ્રશ્નો.'),
      h('h2', {}, 'વિષયવાર દેખાવ'),
      table(['વિષય', 'પ્રશ્નો', 'સાચા', 'ખોટા', 'છોડેલા', 'ગુણ', 'ચોકસાઈ'], r.subjects.map(function (s) {
        return [s.name, GEP.num(s.total), GEP.num(s.correct), GEP.num(s.incorrect), GEP.num(s.unattempted),
          GEP.marks(s.score) + ' / ' + GEP.marks(s.totalMarks), pct(s.accuracy)];
      })),
      review(r),
      h('p', { class: 'row' },
        h('a', { class: 'btn primary', href: '#/instructions/' + encodeURIComponent(r.examId) }, 'ફરી ટેસ્ટ આપો'),
        h('a', { class: 'btn', href: '#/history' }, 'પરિણામ ઇતિહાસ'))
    ], 'history');
  }

  function review(r) {
    if (!r.questions) {
      return h('div', { class: 'alert' }, 'જગ્યા બચાવવા આ જૂના પ્રયાસની પ્રશ્નવાર વિગત દૂર કરવામાં આવી છે.');
    }
    var list = h('div', { id: 'review-list' });
    var filters = [['all', 'બધા'], ['correct', 'સાચા'], ['incorrect', 'ખોટા'], ['unattempted', 'છોડેલા'], ['marked', 'માર્ક કરેલા']];
    var buttons = filters.map(function (f) {
      var n = r.questions.filter(function (q) { return matches(r, q, f[0]); }).length;
      return h('button', { type: 'button', class: 'tab', 'data-filter': f[0], onclick: function () { show(f[0]); } },
        f[1] + ' (' + GEP.num(n) + ')');
    });
    function show(filter) {
      buttons.forEach(function (b) {
        var on = b.getAttribute('data-filter') === filter;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      list.textContent = '';
      r.questions.forEach(function (q, i) { if (matches(r, q, filter)) list.appendChild(item(r, q, i)); });
      if (!list.firstChild) list.appendChild(h('p', {}, 'આ શ્રેણીમાં કોઈ પ્રશ્ન નથી.'));
    }
    show('all');
    return h('section', {}, h('h2', {}, 'પ્રશ્નવાર સમીક્ષા'), h('div', { class: 'tabs' }, buttons), list);
  }

  function matches(r, q, filter) {
    if (filter === 'all') return true;
    if (filter === 'marked') return GEP.has(r.marked, q.id);
    return engine.outcome(q, r.answers) === filter;
  }

  function item(r, q, i) {
    var outcome = engine.outcome(q, r.answers);
    var chosen = GEP.has(r.answers, q.id) ? engine.LETTERS[r.answers[q.id]] : null;
    var describe = function (letter) {
      return letter ? letter + '. ' + q.options[engine.LETTERS.indexOf(letter)] : 'જવાબ આપ્યો નથી';
    };
    return h('article', { class: 'card review ' + outcome },
      h('div', { class: 'q-head' },
        h('strong', {}, 'પ્રશ્ન ' + GEP.num(i + 1)),
        h('span', { class: 'chip ' + outcome }, OUTCOME[outcome]),
        h('span', { class: 'chip' }, q.subjectName + ' · ' + q.topic),
        GEP.has(r.marked, q.id) ? h('span', { class: 'chip' }, 'માર્ક કરેલ') : null,
        q.demo ? h('span', { class: 'chip demo' }, 'ડેમો પ્રશ્ન') : null),
      h('p', { class: 'q-text' }, q.question),
      q.questionEn ? h('p', { class: 'q-text en', lang: 'en' }, q.questionEn) : null,
      q.image ? h('img', { class: 'q-image', src: q.image, alt: 'પ્રશ્નની આકૃતિ' }) : null,
      h('ul', { class: 'review-options' }, q.options.map(function (o, n) {
        var letter = engine.LETTERS[n];
        var right = letter === q.correctAnswer, mine = letter === chosen;
        return h('li', { class: right ? 'right' : mine ? 'wrong' : '' },
          h('span', { class: 'letter' }, letter), h('span', {}, o),
          right ? h('em', {}, '✓ સાચો જવાબ') : null,
          mine ? h('em', {}, right ? '(તમારો જવાબ)' : '✗ તમારો જવાબ') : null);
      })),
      h('p', {}, h('b', {}, 'તમારો જવાબ: '), describe(chosen)),
      h('p', {}, h('b', {}, 'સાચો જવાબ: '), describe(q.correctAnswer)),
      q.explanation ? h('p', { class: 'explain' }, h('b', {}, 'સમજૂતી: '), q.explanation) : null,
      q.source ? h('p', { class: 'source' }, 'સ્રોત: ' + q.source) : null);
  }

  function renderHistory() {
    var list = GEP.storage.getHistory();
    var confirmThen = function (title, text, fn) {
      GEP.modal({
        title: title, body: h('p', {}, text),
        actions: [{ label: 'ના', value: false, autofocus: true }, { label: 'હા, દૂર કરો', value: true, class: 'danger' }]
      }).then(function (yes) { if (yes === true) { fn(); GEP.app.route(); } });
    };
    GEP.app.show([
      h('h1', {}, 'પરિણામ ઇતિહાસ'),
      h('p', { class: 'sub' }, 'પ્રયાસો ફક્ત આ બ્રાઉઝરમાં સાચવાય છે (વધુમાં વધુ ' + GEP.num(GEP.storage.MAX_HISTORY) + ').'),
      list.length ? [
        table(['તારીખ', 'પરીક્ષા', 'ગુણ', 'સાચા / ખોટા / છોડેલા', 'ચોકસાઈ', 'સમય', 'ક્રિયા'], list.map(function (r) {
          return [GEP.date(r.submittedAt), r.examName,
            GEP.marks(r.score) + ' / ' + GEP.marks(r.totalMarks),
            GEP.num(r.correct + ' / ' + r.incorrect + ' / ' + r.unattempted),
            pct(r.accuracy), GEP.durationText(r.timeTakenSec),
            h('span', { class: 'row' },
              h('a', { class: 'btn small', href: '#/result/' + encodeURIComponent(r.attemptId) }, 'જુઓ'),
              h('button', {
                type: 'button', class: 'btn small danger',
                onclick: function () {
                  confirmThen('પ્રયાસ દૂર કરવો છે?', 'આ પરિણામ કાયમ માટે દૂર થશે.',
                    function () { GEP.storage.deleteResult(r.attemptId); GEP.app.lastResult = null; });
                }
              }, 'દૂર કરો'))];
        })),
        h('p', {}, h('button', {
          type: 'button', class: 'btn danger', id: 'clear-history',
          onclick: function () {
            confirmThen('આખો ઇતિહાસ દૂર કરવો છે?', 'બધાં પરિણામો કાયમ માટે દૂર થશે.', function () {
              GEP.storage.clearHistory(); GEP.app.lastResult = null;
            });
          }
        }, 'આખો ઇતિહાસ દૂર કરો'))
      ] : h('div', { class: 'card' }, h('p', {}, 'હજી સુધી કોઈ ટેસ્ટ સબમિટ થઈ નથી.'),
        h('a', { class: 'btn primary', href: '#/' }, 'પરીક્ષા પસંદ કરો'))
    ], 'history');
  }

  GEP.results = { renderResult: renderResult, renderHistory: renderHistory };
})(window);
