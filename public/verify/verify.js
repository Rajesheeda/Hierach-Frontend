/* Public certificate verification page: /verify/?id=HAI-2026-XXXXXXXX */
(function () {
  'use strict';

  var form = document.getElementById('verify-form');
  var input = document.getElementById('cert-id');
  var result = document.getElementById('result');
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'class') node.className = attrs[k]; else if (k === 'text') node.textContent = attrs[k]; else node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return node;
  }
  function icon(name) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg'); svg.setAttribute('class', 'icon');
    var use = document.createElementNS(ns, 'use'); use.setAttribute('href', '#i-' + name); svg.appendChild(use);
    return svg;
  }
  function fmtDate(s) {
    if (!s) return '';
    var dateOnly = s.length === 10;
    var d = new Date(dateOnly ? s + 'T00:00:00Z' : s);
    if (isNaN(d)) return s;
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: dateOnly ? 'UTC' : 'Asia/Kolkata' });
  }

  function render(kind, title, subtitle, details) {
    result.innerHTML = '';
    var iconName = { valid: 'check', revoked: 'alert', pending: 'logo' }[kind] || 'close';
    var card = el('section', { class: 'card result ' + kind }, [
      el('div', { class: 'result-head' }, [
        el('div', { class: 'result-badge' }, [icon(iconName)]),
        el('div', null, [el('h2', { text: title }), el('p', { text: subtitle })])
      ])
    ]);
    if (details && details.length) {
      var dl = el('dl', { class: 'details' });
      details.forEach(function (row) {
        if (!row[1]) return;
        dl.appendChild(el('dt', { text: row[0] }));
        dl.appendChild(el('dd', { text: row[1] }));
      });
      card.appendChild(dl);
    }
    result.appendChild(card);
  }

  function verify(id) {
    render('pending', 'Checking…', 'Looking up ' + id);
    fetch('/api/verify?id=' + encodeURIComponent(id), { headers: { accept: 'application/json' } })
      .then(function (r) { return r.json().then(function (data) { return { ok: r.ok, data: data }; }); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.data && res.data.error);
        var data = res.data;
        if (!data.found) {
          render('notfound', 'Certificate not found',
            'No HierachAI certificate has the ID ' + (data.id || id) + '. Check the ID for typos. If it is correct, this certificate was not issued by HierachAI.');
          return;
        }
        var c = data.certificate;
        var details = [
          ['Name', c.name],
          [c.type === 'training' ? 'Programme' : 'Role', c.role],
          ['Type', c.type === 'training' ? 'Training completion' : 'Internship'],
          ['Duration', fmtDate(c.startDate) + ' to ' + fmtDate(c.endDate)],
          ['Work & skills', c.skills],
          ['Performance', c.grade],
          ['Issued on', fmtDate(c.issuedAt)],
          ['Certificate ID', c.id]
        ];
        if (c.status === 'revoked') {
          details.push(['Revoked on', fmtDate(c.revokedAt)]);
          render('revoked', 'Certificate revoked', 'This certificate was issued by HierachAI but has since been revoked and is no longer valid.', details);
        } else {
          render('valid', 'Valid certificate', 'Issued by HierachAI. Check that the details below match the printed certificate.', details);
        }
      })
      .catch(function () {
        render('notfound', 'Could not check right now', 'The verification service did not respond. Please try again in a minute.');
      });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var id = input.value.trim().toUpperCase();
    if (!id) return;
    history.replaceState(null, '', '/verify/?id=' + encodeURIComponent(id));
    verify(id);
  });

  var initial = new URLSearchParams(location.search).get('id');
  if (initial) { input.value = initial.toUpperCase(); verify(initial.trim()); }
})();
