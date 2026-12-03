#!/usr/bin/env node
/* ઉપયોગ:  node tools/set-domain.js https://તમારું-સરનામું.pages.dev
   index.html, robots.txt, sitemap.xml માં YOUR-SITE.pages.dev બદલી નાખે છે. */
'use strict';
const fs = require('fs'), path = require('path');
const url = (process.argv[2] || '').replace(/\/+$/, '');
if (!/^https:\/\/[a-z0-9.-]+$/i.test(url)) { console.error('ઉપયોગ: node tools/set-domain.js https://example.pages.dev'); process.exit(1); }
for (const f of ['index.html', 'robots.txt', 'sitemap.xml']) {
  const p = path.join(__dirname, '..', f);
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8').split('https://YOUR-SITE.pages.dev').join(url));
}
console.log('બદલાયું →', url);
