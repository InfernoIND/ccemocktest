/*
 * ગોઠવણી અને પ્રશ્ન બેંક લોડ કરે છે.
 * સર્વર પર (http/https): data/ ની JSON ફાઇલો સીધી વંચાય છે.
 * ફાઇલ સીધી ખોલી હોય (file://): data/bundle.js વપરાય છે (tools/build-data.js થી બને છે).
 */
(function (root) {
  'use strict';
  var GEP = root.GEP || (root.GEP = {});

  function readJson(path) {
    if (root.location.protocol === 'file:') {
      var files = root.GEP_BUNDLE || {};
      if (!GEP.has(files, path)) return Promise.reject(new Error('data/bundle.js માં ફાઇલ નથી'));
      return Promise.resolve(JSON.parse(JSON.stringify(files[path])));
    }
    return fetch(path, { cache: 'no-cache' }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    });
  }

  GEP.loadData = function () {
    var problems = [];
    var safe = function (path) {
      return readJson(path).catch(function (e) {
        problems.push(path + ' વાંચી શકાઈ નહીં (' + e.message + ')');
        return null;
      });
    };
    return Promise.all([readJson('data/manifest.json'), readJson('data/subjects.json')]).then(function (first) {
      var manifest = first[0], subjects = first[1].subjects;
      return Promise.all([
        Promise.all(manifest.exams.map(function (f) { return safe('data/exams/' + f); })),
        Promise.all(manifest.questionBanks.map(function (f) { return safe('data/questions/' + f); }))
      ]).then(function (all) {
        var exams = [], examIds = {};
        all[0].forEach(function (config, i) {
          if (!config) return;
          var check = GEP.engine.validateConfig(config, subjects);
          if (config.id && GEP.has(examIds, config.id)) {
            problems.push('પરીક્ષા id બે વાર છે: ' + config.id + ' (' + manifest.exams[i] + ')');
            return;
          }
          examIds[config.id] = true;
          exams.push({ config: config, errors: check.errors, warnings: check.warnings, file: manifest.exams[i] });
        });
        var questions = [], seen = {};
        all[1].forEach(function (bank, i) {
          if (!bank) return;
          var file = manifest.questionBanks[i];
          if (!Array.isArray(bank.questions)) { problems.push(file + ': "questions" array નથી'); return; }
          var bankId = bank.bankId || file.replace(/\.json$/, '');
          bank.questions.forEach(function (raw, n) {
            // બેંક સ્તરે આપેલો વિષય દરેક પ્રશ્નને લાગુ પડે
            var r = GEP.engine.validateQuestion(Object.assign({ subject: bank.subject }, raw), subjects);
            if (!r.ok) { problems.push(file + ' પ્રશ્ન ' + (n + 1) + ': ' + r.errors.join('; ')); return; }
            if (GEP.has(seen, r.question.id)) { problems.push(file + ': id બે વાર છે, અવગણ્યો: ' + r.question.id); return; }
            seen[r.question.id] = true;
            r.question.bankId = bankId;
            questions.push(r.question);
          });
        });
        return { subjects: subjects, exams: exams, baseQuestions: questions, problems: problems };
      });
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);
