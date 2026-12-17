/* Certificate admin: sign in, issue, list, re-download, revoke/restore, delete. */
(function () {
  'use strict';

  var API = '/api/admin/certificates';
  var KEY_STORE = 'hai-admin-key';        // sessionStorage: cleared when the tab closes
  var SIG_STORE = 'hai-signatory';        // localStorage: signatory name/title convenience

  var $ = function (id) { return document.getElementById(id); };
  var loginPanel = $('login-panel'), app = $('admin-app'), logoutBtn = $('logout');
  var certs = [];

  function getKey() { try { return sessionStorage.getItem(KEY_STORE) || ''; } catch (e) { return memKey; } }
  function setKey(v) { memKey = v; try { v ? sessionStorage.setItem(KEY_STORE, v) : sessionStorage.removeItem(KEY_STORE); } catch (e) { /* private mode */ } }
  var memKey = '';

  function api(method, body, query) {
    return fetch(API + (query || ''), {
      method: method,
      headers: { 'content-type': 'application/json', 'x-admin-key': getKey() },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (data) {
        if (r.status === 401) { showLogin(data.error || 'Please sign in again.'); throw new Error(data.error || 'Unauthorised'); }
        if (!r.ok) throw new Error(data.error || ('Request failed (' + r.status + ')'));
        return data;
      });
    });
  }

  function msg(node, text, kind) {
    node.textContent = text || '';
    node.className = 'notice' + (kind ? ' ' + kind : '');
    node.hidden = !text;
  }

  /* ------------------------------------------------------------ auth */
  function showLogin(error) {
    setKey('');
    loginPanel.hidden = false; app.hidden = true; logoutBtn.hidden = true;
    msg($('login-msg'), error || '', 'error');
  }
  function showApp() {
    loginPanel.hidden = true; app.hidden = false; logoutBtn.hidden = false;
  }

  $('login-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = e.submitter || this.querySelector('button');
    btn.disabled = true;
    msg($('login-msg'), '');
    setKey($('password').value);
    loadList()
      .then(function () { $('password').value = ''; showApp(); })
      .catch(function () { /* showLogin already displayed the error */ })
      .then(function () { btn.disabled = false; });
  });
  logoutBtn.addEventListener('click', function () { showLogin(''); });

  /* ------------------------------------------------------------ list */
  function fmt(s) {
    var d = new Date(s && s.length === 10 ? s + 'T00:00:00Z' : s);
    return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
  }
  function td(text, cls) { var c = document.createElement('td'); if (cls) c.className = cls; c.textContent = text; return c; }
  function button(label, cls, onClick) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-sm ' + cls; b.textContent = label;
    b.addEventListener('click', function () { onClick(b); }); return b;
  }

  function loadList() {
    return api('GET').then(function (data) { certs = data.certificates || []; renderList(); });
  }

  function renderList() {
    var tbody = $('cert-rows');
    tbody.innerHTML = '';
    var thisYear = String(new Date().getFullYear());
    var issuedThisYear = certs.filter(function (c) { return String(c.issuedAt).slice(0, 4) === thisYear; }).length;
    $('count').textContent = certs.length + ' total · ' + issuedThisYear + ' issued in ' + thisYear;
    if (!certs.length) {
      var tr = document.createElement('tr'); var c = td('No certificates yet.'); c.colSpan = 6; tr.appendChild(c); tbody.appendChild(tr);
      return;
    }
    certs.forEach(function (rec) {
      var tr = document.createElement('tr');
      tr.appendChild(td(rec.id, 'mono'));
      tr.appendChild(td(rec.name));
      tr.appendChild(td(rec.role));
      tr.appendChild(td(fmt(rec.startDate) + ' to ' + fmt(rec.endDate)));
      var st = document.createElement('td');
      var badge = document.createElement('span'); badge.className = 'status ' + rec.status; badge.textContent = rec.status === 'revoked' ? 'Revoked' : 'Valid';
      st.appendChild(badge); tr.appendChild(st);

      var actions = document.createElement('div'); actions.className = 'row-actions';
      actions.appendChild(button('PDF', 'btn-ghost', function (b) { withBusy(b, window.HAICertificate.download(rec)); }));
      actions.appendChild(button('Open link', 'btn-ghost', function () { window.open(window.HAICertificate.verifyUrl(rec.id), '_blank', 'noopener'); }));
      if (rec.status === 'revoked') {
        actions.appendChild(button('Restore', 'btn-ghost', function (b) { withBusy(b, patch(rec.id, 'restore')); }));
      } else {
        actions.appendChild(button('Revoke', 'btn-danger', function (b) {
          var reason = prompt('Revoke ' + rec.id + ' (' + rec.name + ')?\nThe verify page will show it as revoked. Optional reason (private):', '');
          if (reason === null) return;
          withBusy(b, patch(rec.id, 'revoke', reason));
        }));
      }
      actions.appendChild(button('Delete', 'btn-danger', function (b) {
        if (!confirm('Permanently delete ' + rec.id + ' (' + rec.name + ')?\nThe QR code will then show "not found". This cannot be undone.\n\nUse this only for test certificates; use Revoke for real ones.')) return;
        withBusy(b, api('DELETE', null, '?id=' + encodeURIComponent(rec.id)).then(loadList));
      }));
      var at = document.createElement('td'); at.appendChild(actions); tr.appendChild(at);
      tbody.appendChild(tr);
    });
  }

  function patch(id, action, reason) {
    return api('PATCH', { id: id, action: action, reason: reason || '' }).then(loadList);
  }
  function withBusy(btn, promise) {
    btn.disabled = true;
    return Promise.resolve(promise).catch(function (err) { alert(err.message); }).then(function () { btn.disabled = false; });
  }
  $('refresh').addEventListener('click', function () { withBusy(this, loadList()); });
  $('export').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), certificates: certs }, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'hierachai-certificates-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });

  /* ------------------------------------------------------------ issue */
  var form = $('issue-form');
  function field(k) { return form.elements.namedItem(k); }
  try {
    var sig = JSON.parse(localStorage.getItem(SIG_STORE) || '{}');
    if (sig.name) field('signatoryName').value = sig.name;
    if (sig.title) field('signatoryTitle').value = sig.title;
  } catch (e) { /* storage unavailable */ }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var out = $('issue-msg');
    var data = {};
    ['type', 'name', 'role', 'email', 'startDate', 'endDate', 'skills', 'grade', 'signatoryName', 'signatoryTitle'].forEach(function (k) { data[k] = field(k).value.trim(); });

    var missing = [];
    if (data.name.length < 2) missing.push('name');
    if (!data.role) missing.push('role');
    if (!data.startDate) missing.push('start date');
    if (!data.endDate) missing.push('end date');
    if (missing.length) return msg(out, 'Please fill in: ' + missing.join(', ') + '.', 'error');
    if (data.endDate < data.startDate) return msg(out, 'End date is before start date.', 'error');

    var check = 'Issue this certificate?\n\n' + data.name + '\n' + data.role + '\n' + fmt(data.startDate) + ' to ' + fmt(data.endDate) +
      '\n\nThe name cannot be edited later (you would revoke and re-issue).';
    if (!confirm(check)) return;

    try { localStorage.setItem(SIG_STORE, JSON.stringify({ name: data.signatoryName, title: data.signatoryTitle })); } catch (err) { /* ignore */ }

    var btn = $('issue-btn'); btn.disabled = true;
    msg(out, 'Saving…');
    api('POST', data)
      .then(function (res) {
        var rec = res.certificate;
        msg(out, 'Issued ' + rec.id + '. Downloading PDF…', 'success');
        return window.HAICertificate.download(rec).then(function () {
          msg(out, 'Issued ' + rec.id + ' and downloaded the PDF.', 'success');
          ['name', 'role', 'email', 'skills', 'grade'].forEach(function (k) { field(k).value = ''; });
          return loadList();
        }, function (err) {
          msg(out, 'Issued ' + rec.id + ', but the PDF failed: ' + err.message + ' Use the PDF button in the list.', 'error');
          return loadList();
        });
      })
      .catch(function (err) { msg(out, err.message, 'error'); })
      .then(function () { btn.disabled = false; });
  });

  /* ------------------------------------------------------------ start */
  if (getKey()) loadList().then(showApp).catch(function () {});
  else showLogin('');
})();
