#!/usr/bin/env node
/*
 * data/ ની JSON ફાઇલો ચકાસીને data/bundle.js બનાવે છે (file:// થી ખોલવા માટે).
 * ચલાવો:  node tools/build-data.js
 * ફક્ત તપાસ:  node tools/build-data.js --check
 */
'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
require(path.join(root, 'js/utils.js'));
require(path.join(root, 'js/engine.js'));
const { engine } = globalThis.GEP;
globalThis.GEP.GUJARATI_DIGITS = false;

const files = {};
const errors = [];
function read(rel) {
  try {
    files[rel] = JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8').replace(/^﻿/, ''));
    return files[rel];
  } catch (e) { errors.push(rel + ': ' + e.message); return null; }
}

const manifest = read('data/manifest.json');
const subjects = (read('data/subjects.json') || {}).subjects || [];
if (manifest) {
  const examIds = new Set(), qIds = new Set();
  for (const f of manifest.exams) {
    const c = read('data/exams/' + f);
    if (!c) continue;
    engine.validateConfig(c, subjects).errors.forEach(e => errors.push(f + ': ' + e));
    if (examIds.has(c.id)) errors.push(f + ': duplicate exam id ' + c.id);
    examIds.add(c.id);
  }
  for (const f of manifest.questionBanks) {
    const bank = read('data/questions/' + f);
    if (!bank) continue;
    if (!Array.isArray(bank.questions)) { errors.push(f + ': "questions" array missing'); continue; }
    bank.questions.forEach((raw, i) => {
      const r = engine.validateQuestion({ subject: bank.subject, ...raw }, subjects);
      if (!r.ok) errors.push(`${f} #${i + 1}: ${r.errors.join('; ')}`);
      else if (qIds.has(r.question.id)) errors.push(`${f}: duplicate question id ${r.question.id}`);
      else qIds.add(r.question.id);
    });
  }
}

if (errors.length) {
  console.error('ભૂલો મળી:\n - ' + errors.join('\n - '));
  process.exit(1);
}
const output = '/* આપોઆપ બનેલી ફાઇલ — હાથે બદલશો નહીં. ચલાવો: node tools/build-data.js */\n' +
  'window.GEP_BUNDLE = ' + JSON.stringify(files, null, 1) + ';\n';
const target = path.join(root, 'data/bundle.js');
if (process.argv.includes('--check')) {
  const same = fs.existsSync(target) && fs.readFileSync(target, 'utf8') === output;
  console.log(same ? 'bundle.js અદ્યતન છે' : 'bundle.js જૂની છે');
  process.exit(same ? 0 : 1);
}
fs.writeFileSync(target, output);
console.log(`બરાબર: ${Object.keys(files).length} ફાઇલો → data/bundle.js`);
