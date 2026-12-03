/* સામાન્ય સહાયક ફંક્શન. બ્રાઉઝર અને Node (ટેસ્ટ) બંનેમાં ચાલે છે. */
(function (root) {
  'use strict';
  var GEP = root.GEP || (root.GEP = {});

  // UI માં અંગ્રેજી અંકો જોઈએ તો આ false કરો.
  GEP.GUJARATI_DIGITS = true;
  var DIGITS = '૦૧૨૩૪૫૬૭૮૯';

  GEP.num = function (value) {
    var s = String(value);
    if (!GEP.GUJARATI_DIGITS) return s;
    return s.replace(/[0-9]/g, function (d) { return DIGITS[+d]; });
  };

  GEP.round = function (n) { return Math.round((n + Number.EPSILON) * 10000) / 10000; };

  GEP.marks = function (n) {
    var v = Math.round((n + (n >= 0 ? 1e-9 : -1e-9)) * 100) / 100;
    if (v === 0) v = 0; // -0 ટાળો
    return GEP.num(v).replace('-', '−');
  };

  GEP.clock = function (totalSeconds) {
    var s = Math.max(0, Math.floor(totalSeconds));
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return GEP.num(p(Math.floor(s / 3600)) + ':' + p(Math.floor((s % 3600) / 60)) + ':' + p(s % 60));
  };

  GEP.durationText = function (totalSeconds) {
    var s = Math.max(0, Math.round(totalSeconds));
    var parts = [];
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    if (h) parts.push(GEP.num(h) + ' કલાક');
    if (m) parts.push(GEP.num(m) + ' મિનિટ');
    if (r || !parts.length) parts.push(GEP.num(r) + ' સેકન્ડ');
    return parts.join(' ');
  };

  GEP.date = function (ms) {
    try {
      return GEP.num(new Date(ms).toLocaleString('gu-IN', {
        day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit'
      }));
    } catch (e) { return GEP.num(new Date(ms).toISOString().slice(0, 16).replace('T', ' ')); }
  };

  GEP.has = function (obj, key) { return Object.prototype.hasOwnProperty.call(obj, key); };

  GEP.uid = function (prefix) {
    return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  };

  /* ---------- DOM (ફક્ત બ્રાઉઝર) ---------- */

  // ડેટા હંમેશાં textContent તરીકે ઉમેરાય છે, innerHTML ક્યાંય વપરાતું નથી.
  GEP.h = function (tag, attrs) {
    var el = document.createElement(tag);
    var value;
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'class') el.className = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'value') value = v;
      else if (k === 'checked') el.checked = true;
      else el.setAttribute(k, v === true ? '' : v);
    });
    var add = function (child) {
      if (child === null || child === undefined || child === false) return;
      if (Array.isArray(child)) child.forEach(add);
      else el.appendChild(typeof child === 'object' ? child : document.createTextNode(String(child)));
    };
    for (var i = 2; i < arguments.length; i++) add(arguments[i]);
    if (value !== undefined) el.value = value; // option ઉમેર્યા પછી જ select ની કિંમત ગોઠવાય
    return el;
  };

  GEP.mount = function (node) {
    var app = document.getElementById('app');
    app.textContent = '';
    app.appendChild(node);
  };

  GEP.modal = function (options) {
    var h = GEP.h;
    return new Promise(function (resolve) {
      var done = false;
      var dialog = h('dialog', { class: 'modal', 'aria-label': options.title });
      function close(value) {
        if (done) return;
        done = true;
        if (dialog.open) dialog.close();
        dialog.remove();
        resolve(value);
      }
      dialog.closeWith = close;
      var actions = (options.actions || [{ label: 'બરાબર', value: true, class: 'primary' }]).map(function (a) {
        return h('button', {
          type: 'button', class: 'btn ' + (a.class || ''), 'data-action': String(a.value),
          autofocus: a.autofocus, onclick: function () { close(a.value); }
        }, a.label);
      });
      dialog.appendChild(h('h2', {}, options.title));
      dialog.appendChild(h('div', { class: 'modal-body' }, options.body || ''));
      dialog.appendChild(h('div', { class: 'modal-actions' }, actions));
      dialog.addEventListener('cancel', function (e) { e.preventDefault(); close(null); });
      dialog.addEventListener('close', function () { close(null); });
      document.body.appendChild(dialog);
      dialog.showModal();
    });
  };

  GEP.closeModals = function () {
    Array.prototype.forEach.call(document.querySelectorAll('dialog.modal'), function (d) {
      if (d.closeWith) d.closeWith(null);
    });
  };

  GEP.toast = function (message) {
    var old = document.querySelector('.toast');
    if (old) old.remove();
    var el = GEP.h('div', { class: 'toast', role: 'status' }, message);
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 3500);
  };
})(typeof window !== 'undefined' ? window : globalThis);
