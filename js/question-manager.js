/* પ્રશ્ન બેંક વ્યવસ્થાપન. ફેરફાર આ બ્રાઉઝરમાં સાચવાય છે; મૂળ JSON ફાઇલો બદલાતી નથી. */
(function (root) {
  'use strict';
  var GEP = root.GEP;
  var h = GEP.h, engine = GEP.engine;
  var PAGE = 20;
  var MAX_IMPORT = 5 * 1024 * 1024;
  var MAX_IMAGE = 200 * 1024;
  var FIELDS = ['id', 'question', 'questionEn', 'options', 'correctAnswer', 'subject', 'topic',
    'difficulty', 'explanation', 'source', 'image', 'demo'];
  var filter = { subject: '', topic: '', search: '', page: 0 };

  function subjects() { return GEP.app.data.subjects; }
  function subjectName(id) {
    var s = subjects().filter(function (x) { return x.id === id; })[0];
    return s ? s.name : id;
  }
  function clean(q) {
    var out = {};
    FIELDS.forEach(function (k) { if (q[k] !== undefined) out[k] = q[k]; });
    return out;
  }
  function isBase(id) { return GEP.app.data.baseQuestions.some(function (q) { return q.id === id; }); }

  function commit(change) {
    var overlay = GEP.storage.getOverlay();
    change(overlay);
    if (GEP.storage.saveOverlay(overlay)) return true;
    GEP.modal({ title: 'સાચવી શકાયું નથી', body: h('p', {}, 'બ્રાઉઝરમાં પૂરતી જગ્યા નથી અથવા સંગ્રહ બંધ છે. કંઈ બદલાયું નથી.') });
    return false;
  }
  function put(overlay, q) {
    overlay.upserts[q.id] = clean(q);
    delete overlay.deleted[q.id];
  }

  function filtered(all) {
    var term = filter.search.trim().toLowerCase();
    return all.filter(function (q) {
      if (filter.subject && q.subject !== filter.subject) return false;
      if (filter.topic && q.topic !== filter.topic) return false;
      if (!term) return true;
      return [q.id, q.question, q.questionEn || '', q.topic].join(' ').toLowerCase().indexOf(term) !== -1;
    });
  }

  function exportQuestions(list, name) {
    if (!list.length) { GEP.toast('નિકાસ કરવા કોઈ પ્રશ્ન નથી.'); return; }
    var stamp = new Date().toISOString().slice(0, 10);
    var data = {
      bankId: 'bank-' + name + '-' + stamp, title: 'નિકાસ કરેલી પ્રશ્ન બેંક', format: 'gep-question-bank',
      version: 1, exportedAt: new Date().toISOString(), questions: list.map(clean)
    };
    var url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    var a = h('a', { href: url, download: 'questions-' + name + '-' + stamp + '.json' });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
    GEP.toast(GEP.num(list.length) + ' પ્રશ્નો નિકાસ કર્યા.');
  }

  function importFile(file) {
    if (file.size > MAX_IMPORT) {
      GEP.modal({ title: 'ફાઇલ બહુ મોટી છે', body: h('p', {}, 'વધુમાં વધુ ૫ MB ની ફાઇલ આયાત કરો.') });
      return;
    }
    file.text().then(function (text) {
      var data;
      try { data = JSON.parse(text.replace(/^﻿/, '')); } catch (e) {
        GEP.modal({ title: 'JSON માં ભૂલ', body: [h('p', {}, 'ફાઇલ માન્ય JSON નથી. કંઈ આયાત થયું નથી.'), h('p', { class: 'source', lang: 'en' }, e.message)] });
        return;
      }
      var report = engine.analyzeImport(data, GEP.app.questions(), subjects());
      if (report.error) { GEP.modal({ title: 'આયાત થઈ શકી નથી', body: h('p', {}, report.error) }); return; }
      var actions = [{ label: 'રદ કરો', value: false, autofocus: true }];
      if (report.fresh.length) actions.push({ label: 'ફક્ત નવા ઉમેરો (' + GEP.num(report.fresh.length) + ')', value: 'new', class: 'primary' });
      if (report.conflicts.length) actions.push({ label: 'નવા ઉમેરો અને જૂના બદલો (' + GEP.num(report.fresh.length + report.conflicts.length) + ')', value: 'replace' });
      GEP.modal({
        title: 'આયાત પહેલાં તપાસ',
        body: [
          h('ul', { id: 'import-report' },
            h('li', {}, 'ફાઇલમાં કુલ: ' + GEP.num(report.total)),
            h('li', {}, 'નવા: ' + GEP.num(report.fresh.length)),
            h('li', {}, 'પહેલેથી હાજર id: ' + GEP.num(report.conflicts.length)),
            h('li', {}, 'ભૂલવાળા (આયાત નહીં થાય): ' + GEP.num(report.invalid.length))),
          report.invalid.length ? h('ol', { class: 'errors' }, report.invalid.slice(0, 20).map(function (x) {
            return h('li', { value: String(x.index) }, (x.id ? x.id + ' — ' : '') + x.errors.join('; '));
          })) : null
        ],
        actions: actions
      }).then(function (choice) {
        if (choice !== 'new' && choice !== 'replace') return;
        var list = choice === 'replace' ? report.fresh.concat(report.conflicts) : report.fresh;
        if (commit(function (o) { list.forEach(function (q) { put(o, q); }); })) {
          render();
          GEP.toast(GEP.num(list.length) + ' પ્રશ્નો આયાત થયા.');
        }
      });
    }).catch(function () { GEP.toast('ફાઇલ વાંચી શકાઈ નથી.'); });
  }

  function remove(q) {
    GEP.modal({
      title: 'પ્રશ્ન દૂર કરવો છે?',
      body: [h('p', {}, q.question), h('p', { class: 'source' }, q.id)],
      actions: [{ label: 'ના', value: false, autofocus: true }, { label: 'હા, દૂર કરો', value: true, class: 'danger' }]
    }).then(function (yes) {
      if (yes !== true) return;
      var ok = commit(function (o) {
        delete o.upserts[q.id];
        if (isBase(q.id)) o.deleted[q.id] = true;
      });
      if (ok) { render(); GEP.toast('પ્રશ્ન દૂર કર્યો.'); }
    });
  }

  function render() {
    var all = GEP.app.questions();
    var topics = [];
    all.forEach(function (q) {
      if ((!filter.subject || q.subject === filter.subject) && topics.indexOf(q.topic) === -1) topics.push(q.topic);
    });
    if (filter.topic && topics.indexOf(filter.topic) === -1) filter.topic = '';

    var results = h('div', { id: 'qm-results' });
    function refresh() {
      var list = filtered(all);
      var pages = Math.max(1, Math.ceil(list.length / PAGE));
      filter.page = Math.min(filter.page, pages - 1);
      results.textContent = '';
      results.appendChild(h('p', { class: 'sub', id: 'qm-count' }, 'દેખાતા પ્રશ્નો: ' + GEP.num(list.length) + ' / ' + GEP.num(all.length)));
      var lastGroup = '';
      list.slice().sort(function (a, b) {
        var order = subjects().map(function (s) { return s.id; });
        return order.indexOf(a.subject) - order.indexOf(b.subject) || a.topic.localeCompare(b.topic, 'gu') || a.id.localeCompare(b.id);
      }).slice(filter.page * PAGE, (filter.page + 1) * PAGE).forEach(function (q) {
        var group = subjectName(q.subject) + ' › ' + q.topic;
        if (group !== lastGroup) { results.appendChild(h('h3', {}, group)); lastGroup = group; }
        results.appendChild(h('article', { class: 'card q-row', 'data-id': q.id },
          h('div', {},
            h('p', { class: 'q-text' }, q.question),
            h('div', { class: 'q-head' },
              h('span', { class: 'chip', lang: 'en' }, q.id),
              h('span', { class: 'chip' }, engine.DIFFICULTY[q.difficulty]),
              h('span', { class: 'chip' }, 'સાચો: ' + q.correctAnswer),
              q.demo ? h('span', { class: 'chip demo' }, 'ડેમો') : null,
              q.bankId === 'local' ? h('span', { class: 'chip' }, 'તમે ઉમેરેલ') : null,
              q.edited ? h('span', { class: 'chip' }, 'સુધારેલ') : null)),
          h('div', { class: 'row' },
            h('button', { type: 'button', class: 'btn small edit', onclick: function () { editor(q); } }, 'સુધારો'),
            h('button', { type: 'button', class: 'btn small danger delete', onclick: function () { remove(q); } }, 'દૂર કરો'))));
      });
      if (pages > 1) {
        var move = function (d) { filter.page += d; refresh(); results.scrollIntoView(); };
        results.appendChild(h('div', { class: 'row pager' },
          h('button', { type: 'button', class: 'btn', disabled: filter.page === 0, onclick: function () { move(-1); } }, '← પાછલું પાનું'),
          h('span', {}, GEP.num(filter.page + 1) + ' / ' + GEP.num(pages)),
          h('button', { type: 'button', class: 'btn', disabled: filter.page >= pages - 1, onclick: function () { move(1); } }, 'આગલું પાનું →')));
      }
    }

    var file = h('input', {
      type: 'file', id: 'import-file', accept: '.json,application/json', class: 'sr-only', tabindex: '-1',
      onchange: function () { if (file.files[0]) importFile(file.files[0]); file.value = ''; }
    });
    var option = function (v, label) { return h('option', { value: v }, label); };
    var overlay = GEP.storage.getOverlay();
    var changes = Object.keys(overlay.upserts).length + Object.keys(overlay.deleted).length;

    GEP.app.show([
      h('h1', {}, 'પ્રશ્ન બેંક'),
      h('p', { class: 'sub' }, 'ફેરફાર ફક્ત આ બ્રાઉઝરમાં સાચવાય છે. બેકઅપ માટે નિકાસ કરો.'),
      h('div', { class: 'row toolbar' },
        h('button', { type: 'button', class: 'btn primary', id: 'add-question', onclick: function () { editor(null); } }, '+ નવો પ્રશ્ન'),
        h('button', { type: 'button', class: 'btn', onclick: function () { file.click(); } }, 'JSON આયાત કરો'),
        h('button', { type: 'button', class: 'btn', id: 'export-filtered', onclick: function () { exportQuestions(filtered(all), filter.subject || 'selected'); } }, 'દેખાતા પ્રશ્નો નિકાસ કરો'),
        h('button', { type: 'button', class: 'btn', id: 'export-all', onclick: function () { exportQuestions(all, 'all'); } }, 'બધા નિકાસ કરો'),
        changes ? h('button', {
          type: 'button', class: 'btn danger', id: 'reset-bank', onclick: function () {
            GEP.modal({
              title: 'મૂળ પ્રશ્ન બેંક પાછી લાવવી છે?',
              body: h('p', {}, 'તમે ઉમેરેલા, સુધારેલા અને દૂર કરેલા પ્રશ્નોના બધા ફેરફાર ભૂંસાશે. પહેલાં નિકાસ કરી લો.'),
              actions: [{ label: 'ના', value: false, autofocus: true }, { label: 'હા, મૂળ બેંક લાવો', value: true, class: 'danger' }]
            }).then(function (yes) { if (yes === true) { GEP.storage.clearOverlay(); render(); } });
          }
        }, 'મારા ફેરફાર ભૂંસો') : null,
        file),
      h('div', { class: 'card filters' },
        h('label', {}, 'વિષય', h('select', {
          id: 'filter-subject', value: filter.subject,
          onchange: function (e) { filter.subject = e.target.value; filter.topic = ''; filter.page = 0; render(); }
        }, option('', 'બધા વિષયો'), subjects().map(function (s) {
          var n = all.filter(function (q) { return q.subject === s.id; }).length;
          return option(s.id, s.name + ' (' + GEP.num(n) + ')');
        }))),
        h('label', {}, 'ટૉપિક', h('select', {
          id: 'filter-topic', value: filter.topic,
          onchange: function (e) { filter.topic = e.target.value; filter.page = 0; refresh(); }
        }, option('', 'બધા ટૉપિક'), topics.sort().map(function (t) { return option(t, t); }))),
        h('label', {}, 'શોધો', h('input', {
          type: 'search', id: 'filter-search', value: filter.search, placeholder: 'પ્રશ્ન, id અથવા ટૉપિક',
          oninput: function (e) { filter.search = e.target.value; filter.page = 0; refresh(); }
        }))),
      results
    ], 'questions');
    refresh();
  }

  function editor(existing) {
    var q = existing || {
      id: GEP.uid('q'), question: '', options: ['', '', '', ''], correctAnswer: '',
      subject: filter.subject || subjects()[0].id, topic: filter.topic, difficulty: 'medium'
    };
    var f = {};
    var input = function (key, label, value, attrs) {
      f[key] = h(attrs && attrs.rows ? 'textarea' : 'input', Object.assign({ id: 'f-' + key, value: value || '' }, attrs || {}));
      return h('label', {}, label, f[key]);
    };
    var radios = engine.LETTERS.map(function (letter) {
      return h('input', { type: 'radio', name: 'correct', value: letter, checked: q.correctAnswer === letter, 'aria-label': 'વિકલ્પ ' + letter + ' સાચો છે' });
    });
    var errors = h('ul', { class: 'alert danger errors', role: 'alert', hidden: true });
    f.subject = h('select', { id: 'f-subject', value: q.subject }, subjects().map(function (s) { return h('option', { value: s.id }, s.name); }));
    f.difficulty = h('select', { id: 'f-difficulty', value: q.difficulty }, Object.keys(engine.DIFFICULTY).map(function (k) {
      return h('option', { value: k }, engine.DIFFICULTY[k]);
    }));
    var topics = [];
    GEP.app.questions().forEach(function (x) { if (topics.indexOf(x.topic) === -1) topics.push(x.topic); });
    var demo = h('input', { type: 'checkbox', id: 'f-demo', checked: !!q.demo });
    var picker = h('input', {
      type: 'file', accept: 'image/png,image/jpeg,image/gif,image/webp', class: 'sr-only', tabindex: '-1',
      onchange: function () {
        var chosen = picker.files[0];
        if (!chosen) return;
        if (chosen.size > MAX_IMAGE) { GEP.toast('છબી ૨૦૦ KB થી નાની હોવી જોઈએ.'); return; }
        var reader = new FileReader();
        reader.onload = function () { f.image.value = reader.result; GEP.toast('છબી ઉમેરાઈ.'); };
        reader.readAsDataURL(chosen);
      }
    });

    var form = h('form', { class: 'card editor', novalidate: true, onsubmit: submit },
      input('id', 'ઓળખ (id)' + (existing ? ' — બદલી શકાતી નથી' : ''), q.id, { readonly: !!existing, lang: 'en' }),
      h('div', { class: 'cols' },
        h('label', {}, 'વિષય', f.subject),
        input('topic', 'ટૉપિક', q.topic, { list: 'topic-list' }),
        h('label', {}, 'કઠિનતા', f.difficulty)),
      h('datalist', { id: 'topic-list' }, topics.map(function (t) { return h('option', { value: t }); })),
      input('question', 'પ્રશ્ન (ગુજરાતી) *', q.question, { rows: '3' }),
      input('questionEn', 'પ્રશ્ન (અંગ્રેજી, વૈકલ્પિક)', q.questionEn, { rows: '2', lang: 'en' }),
      h('fieldset', {}, h('legend', {}, 'ચાર વિકલ્પો * — સાચા જવાબ પાસેનું ગોળ ચિહ્ન પસંદ કરો'),
        engine.LETTERS.map(function (letter, i) {
          f['option' + i] = h('input', { id: 'f-option' + i, value: q.options[i] || '', 'aria-label': 'વિકલ્પ ' + letter });
          return h('div', { class: 'option-edit' }, radios[i], h('span', { class: 'letter' }, letter), f['option' + i]);
        })),
      input('explanation', 'સમજૂતી', q.explanation, { rows: '2' }),
      input('source', 'સ્રોત / સંદર્ભ (ચકાસ્યા વગર PYQ લખશો નહીં)', q.source),
      input('image', 'છબીનું સરનામું (વૈકલ્પિક), દા.ત. assets/figure.png', q.image, { lang: 'en' }),
      h('p', {}, h('button', { type: 'button', class: 'btn small', onclick: function () { picker.click(); } }, 'ઉપકરણમાંથી છબી પસંદ કરો'), picker),
      h('label', { class: 'check' }, demo, ' ડેમો પ્રશ્ન'),
      errors,
      h('div', { class: 'row' },
        h('button', { type: 'submit', class: 'btn primary', id: 'save-question' }, 'પ્રશ્ન સાચવો'),
        h('button', { type: 'button', class: 'btn', onclick: render }, 'રદ કરો')));

    function submit(e) {
      e.preventDefault();
      var picked = radios.filter(function (r) { return r.checked; })[0];
      var raw = {
        id: f.id.value, question: f.question.value, questionEn: f.questionEn.value,
        options: [0, 1, 2, 3].map(function (i) { return f['option' + i].value; }),
        correctAnswer: picked ? picked.value : '', subject: f.subject.value, topic: f.topic.value,
        difficulty: f.difficulty.value, explanation: f.explanation.value, source: f.source.value,
        image: f.image.value, demo: demo.checked
      };
      var check = engine.validateQuestion(raw, subjects());
      var problems = check.errors.slice();
      if (!existing && GEP.app.questions().some(function (x) { return x.id === raw.id.trim(); })) {
        problems.push('આ id પહેલેથી વપરાયેલી છે');
      }
      if (problems.length) {
        errors.textContent = '';
        problems.forEach(function (p) { errors.appendChild(h('li', {}, p)); });
        errors.hidden = false;
        errors.scrollIntoView({ block: 'nearest' });
        return;
      }
      if (commit(function (o) { put(o, check.question); })) {
        render();
        GEP.toast('પ્રશ્ન સાચવ્યો.');
      }
    }

    GEP.app.show([h('h1', {}, existing ? 'પ્રશ્ન સુધારો' : 'નવો પ્રશ્ન ઉમેરો'), form], 'questions');
  }

  GEP.questionManager = { render: render };
})(window);
