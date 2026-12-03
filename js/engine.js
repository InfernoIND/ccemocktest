/* પરીક્ષા એન્જિન: ચકાસણી, પ્રશ્નપત્ર, જવાબની સ્થિતિ અને ગુણ ગણતરી. DOM વગરનો શુદ્ધ કોડ. */
(function (root) {
  'use strict';
  var GEP = root.GEP || (root.GEP = {});
  var engine = GEP.engine = {};

  var LETTERS = ['A', 'B', 'C', 'D'];
  var DIFFICULTY = { easy: 'સરળ', medium: 'મધ્યમ', hard: 'કઠિન' };
  engine.LETTERS = LETTERS;
  engine.DIFFICULTY = DIFFICULTY;

  function text(v) {
    if (typeof v === 'number' && isFinite(v)) return String(v);
    return typeof v === 'string' ? v.trim() : '';
  }

  engine.isSafeImage = function (src) {
    if (/^data:image\/(png|jpeg|gif|webp|svg\+xml);/i.test(src)) return true;
    if (/^https?:\/\//i.test(src)) return true;
    return !/^[a-z][a-z0-9+.\-]*:/i.test(src) && src.slice(0, 2) !== '//'; // સાપેક્ષ પાથ
  };

  /* ---------- પ્રશ્ન ચકાસણી ---------- */
  engine.validateQuestion = function (raw, subjects) {
    var errors = [];
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return { ok: false, errors: ['પ્રશ્ન એક JSON object હોવો જોઈએ'] };
    }
    var q = {};
    q.id = text(raw.id);
    if (!q.id) errors.push('id ખાલી છે');
    else if (!/^[A-Za-z0-9_.:\-]{1,80}$/.test(q.id) || q.id in {}) {
      errors.push('id માં ફક્ત અંગ્રેજી અક્ષર, અંક, - _ . : વાપરો (વધુમાં વધુ ૮૦)');
    }
    q.question = text(raw.question);
    if (!q.question) errors.push('પ્રશ્ન (question) ખાલી છે');
    if (text(raw.questionEn)) q.questionEn = text(raw.questionEn);

    if (!Array.isArray(raw.options) || raw.options.length !== 4) {
      errors.push('બરાબર ૪ વિકલ્પો (options) જરૂરી છે');
    } else {
      q.options = raw.options.map(text);
      if (q.options.some(function (o) { return !o; })) errors.push('કોઈ વિકલ્પ ખાલી છે');
      else if (new Set(q.options).size !== 4) errors.push('બે વિકલ્પો એકસરખા છે');
    }

    var letter = text(raw.correctAnswer).toUpperCase();
    if (LETTERS.indexOf(letter) === -1) errors.push('correctAnswer "A", "B", "C" અથવા "D" હોવો જોઈએ');
    q.correctAnswer = letter;

    var subject = text(raw.subject);
    var match = (subjects || []).filter(function (s) { return s.id === subject || s.name === subject; })[0];
    if (!match) errors.push('અજાણ્યો વિષય (subject): "' + subject + '"');
    q.subject = match ? match.id : subject;

    q.topic = text(raw.topic) || 'અન્ય';
    var d = text(raw.difficulty).toLowerCase() || 'medium';
    Object.keys(DIFFICULTY).forEach(function (k) { if (DIFFICULTY[k] === d) d = k; });
    if (!GEP.has(DIFFICULTY, d)) errors.push('difficulty easy, medium અથવા hard હોવી જોઈએ');
    q.difficulty = d;
    q.explanation = text(raw.explanation);
    q.source = text(raw.source);
    if (text(raw.image)) {
      if (engine.isSafeImage(text(raw.image))) q.image = text(raw.image);
      else errors.push('image નું સરનામું માન્ય નથી');
    }
    if (raw.demo === true) q.demo = true;
    return { ok: errors.length === 0, errors: errors, question: q };
  };

  // મૂળ બેંક + બ્રાઉઝરમાં કરેલા ફેરફાર = હાલની પ્રશ્ન બેંક
  engine.mergeQuestions = function (base, overlay) {
    var out = [], seen = {};
    base.forEach(function (q) {
      if (GEP.has(overlay.deleted, q.id)) return;
      var item = GEP.has(overlay.upserts, q.id)
        ? Object.assign({}, overlay.upserts[q.id], { bankId: q.bankId, edited: true })
        : q;
      seen[q.id] = true;
      out.push(item);
    });
    Object.keys(overlay.upserts).forEach(function (id) {
      if (!seen[id] && !GEP.has(overlay.deleted, id)) {
        out.push(Object.assign({}, overlay.upserts[id], { bankId: 'local' }));
      }
    });
    return out;
  };

  engine.analyzeImport = function (data, existing, subjects) {
    var list = Array.isArray(data) ? data : (data && Array.isArray(data.questions) ? data.questions : null);
    if (!list) return { error: 'ફાઇલમાં પ્રશ્નોની યાદી (array) અથવા "questions" array નથી.' };
    var known = {};
    existing.forEach(function (q) { known[q.id] = true; });
    var inFile = {};
    var out = { total: list.length, fresh: [], conflicts: [], invalid: [] };
    list.forEach(function (raw, i) {
      var r = engine.validateQuestion(raw, subjects);
      if (r.ok && GEP.has(inFile, r.question.id)) {
        r = { ok: false, errors: ['ફાઇલમાં આ id બે વાર છે'], question: r.question };
      }
      if (!r.ok) {
        out.invalid.push({ index: i + 1, id: (r.question && r.question.id) || '', errors: r.errors });
        return;
      }
      inFile[r.question.id] = true;
      (GEP.has(known, r.question.id) ? out.conflicts : out.fresh).push(r.question);
    });
    return out;
  };

  /* ---------- પરીક્ષા ગોઠવણી ---------- */
  engine.validateConfig = function (c, subjects) {
    var errors = [], warnings = [];
    if (!c || typeof c !== 'object') return { errors: ['ગોઠવણી ફાઇલ માન્ય નથી'], warnings: warnings };
    var isNum = function (v) { return typeof v === 'number' && isFinite(v); };
    if (!/^[A-Za-z0-9_\-]+$/.test(c.id || '')) errors.push('id જરૂરી છે (અંગ્રેજી અક્ષર, અંક, - _)');
    if (!text(c.name)) errors.push('name જરૂરી છે');
    if (!Number.isInteger(c.totalQuestions) || c.totalQuestions < 1) errors.push('totalQuestions ધન પૂર્ણાંક હોવો જોઈએ');
    if (!isNum(c.durationMinutes) || c.durationMinutes <= 0) errors.push('durationMinutes ૦ થી વધુ હોવો જોઈએ');
    if (!isNum(c.positiveMarks) || c.positiveMarks <= 0) errors.push('positiveMarks ૦ થી વધુ હોવો જોઈએ');
    if (!isNum(c.negativeMarks) || c.negativeMarks < 0) errors.push('negativeMarks ૦ અથવા ધન સંખ્યા હોવી જોઈએ (દા.ત. 0.25)');
    if (c.questionBanks !== undefined && (!Array.isArray(c.questionBanks) || !c.questionBanks.length)) {
      errors.push('questionBanks માં ઓછામાં ઓછી એક બેંક અથવા "*" હોવી જોઈએ');
    }
    if (c.distribution !== undefined) {
      if (!Array.isArray(c.distribution)) errors.push('distribution array હોવો જોઈએ');
      else {
        var used = {};
        c.distribution.forEach(function (d) {
          if (!d || !(subjects || []).some(function (s) { return s.id === d.subject; })) {
            errors.push('distribution માં અજાણ્યો વિષય: "' + (d && d.subject) + '"');
          } else if (used[d.subject]) errors.push('distribution માં વિષય બે વાર: ' + d.subject);
          else used[d.subject] = true;
          if (!d || !Number.isInteger(d.questions) || d.questions < 0) errors.push('distribution ના questions પૂર્ણાંક હોવા જોઈએ');
        });
      }
    }
    if (!errors.length && c.totalMarks !== undefined &&
        Math.abs(c.totalMarks - c.totalQuestions * c.positiveMarks) > 1e-6) {
      warnings.push('totalMarks (' + GEP.marks(c.totalMarks) + ') એ પ્રશ્નો × ગુણ સાથે મેળ ખાતા નથી; ગણતરી પ્રશ્નો × ગુણ મુજબ થશે.');
    }
    return { errors: errors, warnings: warnings };
  };

  // સ્રોતની વિગત વગર કોઈ પેટર્ન "ચકાસાયેલ" ગણાતી નથી.
  engine.isVerified = function (c) {
    var s = c.patternSource;
    return c.patternStatus === 'verified' && !!(s && text(s.title) && /^https?:\/\//i.test(text(s.url)) && text(s.checkedOn));
  };

  // વિષયવાર સંખ્યાનો સરવાળો totalQuestions જેટલો કરે છે (largest remainder).
  engine.allocate = function (distribution, total) {
    var sum = distribution.reduce(function (a, d) { return a + d.questions; }, 0);
    if (!sum) return [];
    var rows = distribution.map(function (d, i) {
      var exact = d.questions * total / sum;
      return { subject: d.subject, questions: Math.floor(exact), rem: exact - Math.floor(exact), i: i };
    });
    var left = total - rows.reduce(function (a, r) { return a + r.questions; }, 0);
    rows.slice().sort(function (a, b) { return b.rem - a.rem || a.i - b.i; })
      .slice(0, left).forEach(function (r) { r.questions++; });
    return rows.map(function (r) { return { subject: r.subject, questions: r.questions }; });
  };

  engine.shuffle = function (list, rng) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor((rng || Math.random)() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };

  // પ્રશ્નપત્ર માટે શું ઉપલબ્ધ છે તેનો હિસાબ
  engine.planPaper = function (config, pool, subjects) {
    var banks = config.questionBanks || ['*'];
    var usable = pool.filter(function (q) { return banks.indexOf('*') !== -1 || banks.indexOf(q.bankId) !== -1; });
    var nameOf = function (id) {
      var s = (subjects || []).filter(function (x) { return x.id === id; })[0];
      return s ? s.name : id;
    };
    var notices = [], rows = [];
    var dist = (config.distribution || []).filter(function (d) { return d.questions > 0; });
    if (dist.length) {
      var sum = dist.reduce(function (a, d) { return a + d.questions; }, 0);
      var wanted = dist;
      if (sum !== config.totalQuestions) {
        wanted = engine.allocate(dist, config.totalQuestions);
        notices.push('વિષયવાર વહેંચણી કુલ ' + GEP.num(config.totalQuestions) + ' પ્રશ્નો મુજબ પ્રમાણસર ગોઠવી છે.');
      }
      wanted.forEach(function (d) {
        var list = usable.filter(function (q) { return q.subject === d.subject; });
        rows.push({ subject: d.subject, name: nameOf(d.subject), wanted: d.questions,
          count: Math.min(d.questions, list.length), list: list });
      });
    } else {
      rows.push({ subject: null, name: 'મિશ્ર', wanted: config.totalQuestions,
        count: Math.min(config.totalQuestions, usable.length), list: usable });
    }
    var count = rows.reduce(function (a, r) { return a + r.count; }, 0);
    var shortage = count < config.totalQuestions;
    if (shortage) {
      notices.push('જરૂરી ' + GEP.num(config.totalQuestions) + ' માંથી ફક્ત ' + GEP.num(count) +
        ' પ્રશ્નો ઉપલબ્ધ છે, તેથી ટેસ્ટ ' + GEP.num(count) + ' પ્રશ્નોની રહેશે.');
    }
    return { rows: rows, count: count, notices: notices, shortage: shortage,
      official: engine.isVerified(config) && !notices.length };
  };

  engine.buildPaper = function (config, pool, subjects, rng) {
    var plan = engine.planPaper(config, pool, subjects);
    var chosen = [];
    plan.rows.forEach(function (row) {
      var picked = config.shuffleQuestions === false
        ? row.list.slice(0, row.count)
        : engine.shuffle(row.list, rng).slice(0, row.count);
      chosen = chosen.concat(picked);
    });
    // મિશ્ર પ્રશ્નપત્રમાં એક વિષયના પ્રશ્નો સાથે રહે
    var order = (subjects || []).map(function (s) { return s.id; });
    if (plan.rows.length === 1 && plan.rows[0].subject === null) {
      chosen.sort(function (a, b) { return order.indexOf(a.subject) - order.indexOf(b.subject); });
    }
    var questions = chosen.map(function (q) {
      var copy = JSON.parse(JSON.stringify(q));
      delete copy.bankId; delete copy.edited;
      var s = (subjects || []).filter(function (x) { return x.id === q.subject; })[0];
      copy.subjectName = s ? s.name : q.subject;
      return copy;
    });
    return { questions: questions, notices: plan.notices, official: plan.official };
  };

  /* ---------- ચાલુ ટેસ્ટની સ્થિતિ ---------- */
  engine.createSession = function (config, paper, now) {
    if (!paper.questions.length) throw new Error('empty paper');
    var s = {
      version: 1,
      attemptId: GEP.uid('att'),
      exam: {
        id: config.id, name: config.name, official: paper.official,
        positiveMarks: config.positiveMarks, negativeMarks: config.negativeMarks
      },
      questions: paper.questions,
      answers: {}, marked: {}, visited: {},
      current: 0,
      startedAt: now,
      durationSec: Math.max(1, Math.round(config.durationMinutes * 60)),
      elapsedSec: 0,
      ownerId: null, heartbeat: now
    };
    s.visited[paper.questions[0].id] = true;
    return s;
  };

  engine.isValidSession = function (s) {
    return !!(s && s.version === 1 && s.attemptId && s.exam && Array.isArray(s.questions) && s.questions.length &&
      s.questions.every(function (q) { return q && q.id && Array.isArray(q.options) && q.options.length === 4; }) &&
      s.answers && s.marked && s.visited && Number.isInteger(s.current) && s.current >= 0 &&
      s.current < s.questions.length && isFinite(s.startedAt) && s.durationSec > 0);
  };

  engine.goTo = function (s, index) {
    if (!Number.isInteger(index) || index < 0 || index >= s.questions.length) return false;
    s.current = index;
    s.visited[s.questions[index].id] = true;
    return true;
  };
  var current = function (s) { return s.questions[s.current].id; };
  engine.select = function (s, option) {
    if (!Number.isInteger(option) || option < 0 || option > 3) return false;
    s.answers[current(s)] = option;
    return true;
  };
  engine.clear = function (s) { delete s.answers[current(s)]; };
  engine.saveAndNext = function (s) { delete s.marked[current(s)]; return engine.goTo(s, s.current + 1); };
  engine.markAndNext = function (s) { s.marked[current(s)] = true; return engine.goTo(s, s.current + 1); };

  engine.statusOf = function (s, id) {
    var answered = GEP.has(s.answers, id), marked = GEP.has(s.marked, id);
    if (answered && marked) return 'answeredMarked';
    if (marked) return 'marked';
    if (answered) return 'answered';
    return GEP.has(s.visited, id) ? 'notAnswered' : 'notVisited';
  };

  engine.counts = function (s) {
    var c = { answered: 0, notAnswered: 0, marked: 0, answeredMarked: 0, notVisited: 0 };
    s.questions.forEach(function (q) { c[engine.statusOf(s, q.id)]++; });
    return c;
  };

  /* ---------- ગુણ ગણતરી ---------- */
  engine.outcome = function (question, answers) {
    if (!GEP.has(answers, question.id)) return 'unattempted';
    return LETTERS[answers[question.id]] === question.correctAnswer ? 'correct' : 'incorrect';
  };

  engine.score = function (questions, answers, positive, negative) {
    var blank = function () { return { total: 0, correct: 0, incorrect: 0, unattempted: 0 }; };
    var total = blank(), subjects = [], index = {};
    questions.forEach(function (q) {
      if (!GEP.has(index, q.subject)) {
        index[q.subject] = subjects.length;
        subjects.push(Object.assign({ subject: q.subject, name: q.subjectName || q.subject }, blank()));
      }
      var o = engine.outcome(q, answers);
      [total, subjects[index[q.subject]]].forEach(function (t) { t.total++; t[o]++; });
    });
    var finish = function (t) {
      t.totalMarks = GEP.round(t.total * positive);
      t.score = GEP.round(t.correct * positive - t.incorrect * negative);
      var tried = t.correct + t.incorrect;
      t.accuracy = tried ? GEP.round(t.correct * 100 / tried) : null;
      return t;
    };
    subjects.forEach(finish);
    return Object.assign(finish(total), { subjects: subjects });
  };

  engine.finalize = function (s, reason, elapsedSec, now) {
    var r = engine.score(s.questions, s.answers, s.exam.positiveMarks, s.exam.negativeMarks);
    var taken = reason === 'timeout' ? s.durationSec : Math.min(s.durationSec, Math.max(0, Math.round(elapsedSec)));
    return Object.assign(r, {
      attemptId: s.attemptId, examId: s.exam.id, examName: s.exam.name, official: s.exam.official,
      positiveMarks: s.exam.positiveMarks, negativeMarks: s.exam.negativeMarks,
      startedAt: s.startedAt,
      submittedAt: reason === 'timeout' ? Math.min(now, s.startedAt + s.durationSec * 1000) : now,
      durationSec: s.durationSec, timeTakenSec: taken, reason: reason,
      questions: s.questions, answers: s.answers, marked: s.marked
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);
