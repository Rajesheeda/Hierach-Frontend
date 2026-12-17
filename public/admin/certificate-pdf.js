/* Builds the certificate PDF in the browser (jsPDF + QRious).
   window.HAICertificate.download(record) → saves "HierachAI-Certificate-<ID>.pdf"
   Optional: put a transparent PNG signature at /assets/signature.png and it is used automatically. */
(function () {
  'use strict';

  var NAVY = [11, 31, 58];
  var ACCENT = [30, 136, 200];
  var GREY = [96, 105, 122];
  var LIGHT = [214, 220, 230];

  // The QR code always points at the live site, except while testing on localhost
  function verifyUrl(id) {
    var local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    var base = local ? location.origin : 'https://hierachai.com';
    return base + '/verify/?id=' + encodeURIComponent(id);
  }

  // Plain dates (YYYY-MM-DD) are shown as typed; timestamps such as the issue time are
  // shown in Indian time, so a certificate issued at 1 am IST carries that day's date.
  function fmtDate(s) {
    var dateOnly = !!s && s.length === 10;
    var d = new Date(dateOnly ? s + 'T00:00:00Z' : s);
    if (isNaN(d)) return String(s || '');
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric', timeZone: dateOnly ? 'UTC' : 'Asia/Kolkata' });
  }

  // Logo rendered from the same geometry as logo.svg, in navy, as a PNG
  function logoPng() {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="266 98 424 512" width="256" height="309">' +
      '<g fill="none" stroke="#12406e" stroke-width="19" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M478 208V556M332 268H624M332 268V330M624 268V330M478 352 398 430H318M398 430 353 497M478 352 558 430H638M558 430 603 497M478 455 430 488V515L420 530M478 455 526 488V515L536 530"/><circle cx="478" cy="158" r="50"/><circle cx="332" cy="352" r="22"/><circle cx="624" cy="352" r="22"/><circle cx="296" cy="432" r="22"/><circle cx="660" cy="432" r="22"/><circle cx="341" cy="515" r="22"/><circle cx="615" cy="515" r="22"/><circle cx="408" cy="548" r="22"/><circle cx="548" cy="548" r="22"/><circle cx="478" cy="578" r="22"/></g></svg>';
    return loadImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)).then(function (img) {
      var c = document.createElement('canvas'); c.width = 256; c.height = 309;
      c.getContext('2d').drawImage(img, 0, 0, 256, 309);
      return c.toDataURL('image/png');
    });
  }

  function signaturePng() {
    return fetch('/assets/signature.png', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) return null; return r.blob(); })
      .then(function (blob) {
        if (!blob) return null;
        return new Promise(function (resolve) {
          var fr = new FileReader();
          fr.onload = function () { resolve(fr.result); };
          fr.onerror = function () { resolve(null); };
          fr.readAsDataURL(blob);
        });
      })
      .catch(function () { return null; });
  }

  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = reject;
      img.src = src;
    });
  }

  function spacedCenter(doc, text, y, spacing, pageW) {
    doc.setCharSpace(spacing);
    var w = doc.getTextWidth(text) + spacing * (text.length - 1);
    doc.text(text, (pageW - w) / 2, y);
    doc.setCharSpace(0);
  }

  function build(rec) {
    if (!window.jspdf || !window.QRious) return Promise.reject(new Error('PDF libraries did not load. Check your internet connection and reload.'));
    return Promise.all([logoPng(), signaturePng()]).then(function (assets) {
      var logo = assets[0], signature = assets[1];
      var doc = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true });
      var W = 297, H = 210, cx = W / 2;
      var isTraining = rec.type === 'training';

      doc.setProperties({ title: 'HierachAI Certificate ' + rec.id, subject: 'Certificate of ' + (isTraining ? 'Completion' : 'Internship'), author: 'HierachAI', creator: 'hierachai.com' });

      // Frame
      doc.setFillColor(250, 251, 253); doc.rect(0, 0, W, H, 'F');
      doc.setDrawColor.apply(doc, NAVY); doc.setLineWidth(1.4); doc.rect(8, 8, W - 16, H - 16);
      doc.setDrawColor.apply(doc, ACCENT); doc.setLineWidth(0.35); doc.rect(11.5, 11.5, W - 23, H - 23);
      // Corner accents
      doc.setFillColor.apply(doc, ACCENT);
      [[11.5, 11.5], [W - 11.5, 11.5], [11.5, H - 11.5], [W - 11.5, H - 11.5]].forEach(function (p) { doc.circle(p[0], p[1], 1.2, 'F'); });

      // Faint logo watermark behind the text (harder to copy convincingly)
      if (doc.GState) {
        doc.setGState(new doc.GState({ opacity: 0.045 }));
        doc.addImage(logo, 'PNG', cx - 50, 45, 100, 120.8, 'logo', 'FAST');
        doc.setGState(new doc.GState({ opacity: 1 }));
      }

      // Header: logo + wordmark (left), certificate ID (right)
      doc.addImage(logo, 'PNG', 21, 19, 12.8, 15.5, 'logo', 'FAST');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(17); doc.setTextColor.apply(doc, NAVY);
      doc.text('HierachAI', 36, 29.5);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor.apply(doc, GREY);
      doc.text('Empowering Intelligence', 36, 34);
      doc.setFontSize(7.5); doc.text('CERTIFICATE ID', W - 22, 26, { align: 'right' });
      doc.setFont('courier', 'bold'); doc.setFontSize(11); doc.setTextColor.apply(doc, NAVY);
      doc.text(rec.id, W - 22, 31.5, { align: 'right' });

      // Title
      doc.setFont('helvetica', 'bold'); doc.setFontSize(34); doc.setTextColor.apply(doc, NAVY);
      spacedCenter(doc, 'CERTIFICATE', 62, 3, W);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(12.5); doc.setTextColor.apply(doc, ACCENT);
      spacedCenter(doc, isTraining ? 'OF COMPLETION' : 'OF INTERNSHIP', 72, 2.4, W);
      doc.setDrawColor.apply(doc, ACCENT); doc.setLineWidth(0.5); doc.line(cx - 18, 78, cx + 18, 78);

      // Recipient
      doc.setFont('times', 'italic'); doc.setFontSize(13); doc.setTextColor.apply(doc, GREY);
      doc.text('This is to certify that', cx, 92, { align: 'center' });
      var nameSize = rec.name.length > 32 ? 24 : 31;
      doc.setFont('times', 'bolditalic'); doc.setFontSize(nameSize); doc.setTextColor.apply(doc, NAVY);
      doc.text(rec.name, cx, 108, { align: 'center' });
      doc.setDrawColor.apply(doc, LIGHT); doc.setLineWidth(0.3); doc.line(cx - 60, 112.5, cx + 60, 112.5);

      // Body
      var body = isTraining
        ? 'has successfully completed the training programme "' + rec.role + '" conducted by HierachAI from ' + fmtDate(rec.startDate) + ' to ' + fmtDate(rec.endDate) + '.'
        : 'has successfully completed an internship as ' + rec.role + ' at HierachAI from ' + fmtDate(rec.startDate) + ' to ' + fmtDate(rec.endDate) + '.';
      doc.setFont('helvetica', 'normal'); doc.setFontSize(12); doc.setTextColor(40, 48, 62);
      var lines = doc.splitTextToSize(body, 238);
      var y = 123;
      doc.text(lines, cx, y, { align: 'center', lineHeightFactor: 1.5 });
      y += lines.length * 6.4 + 2;
      if (rec.skills) {
        doc.setFontSize(10); doc.setTextColor.apply(doc, GREY);
        var skillLines = doc.splitTextToSize('Work & skills: ' + rec.skills, 200).slice(0, 2);
        doc.text(skillLines, cx, y, { align: 'center', lineHeightFactor: 1.45 });
        y += skillLines.length * 5.2;
      }
      if (rec.grade) {
        doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor.apply(doc, NAVY);
        doc.text('Performance: ' + rec.grade, cx, y + 1, { align: 'center' });
      }

      // Footer: signature (left), issue date (centre), QR (right)
      var baseY = 183;
      if (signature) {
        try { doc.addImage(signature, 'PNG', 30, baseY - 19, 50, 17, 'sig', 'FAST'); } catch (e) { /* ignore a bad image */ }
      }
      doc.setDrawColor.apply(doc, NAVY); doc.setLineWidth(0.35); doc.line(28, baseY, 92, baseY);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor.apply(doc, NAVY);
      doc.text(rec.signatoryName || 'Authorised Signatory', 28, baseY + 5.5);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor.apply(doc, GREY);
      doc.text(rec.signatoryTitle || 'Founder, HierachAI', 28, baseY + 10);

      doc.setFontSize(8); doc.text('DATE OF ISSUE', cx, baseY - 1, { align: 'center' });
      doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor.apply(doc, NAVY);
      doc.text(fmtDate(rec.issuedAt), cx, baseY + 5, { align: 'center' });

      var url = verifyUrl(rec.id);
      var qr = new window.QRious({ value: url, size: 420, level: 'M', foreground: '#0b1f3a', background: '#ffffff', padding: 18 });
      var qrSize = 30, qrX = W - 22 - qrSize, qrY = baseY - 26;
      doc.addImage(qr.toDataURL('image/png'), 'PNG', qrX, qrY, qrSize, qrSize, 'qr', 'FAST');
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor.apply(doc, GREY);
      doc.text('Scan to verify', qrX + qrSize / 2, qrY + qrSize + 3.5, { align: 'center' });
      doc.setFontSize(6.5);
      doc.text('or visit hierachai.com/verify', qrX + qrSize / 2, qrY + qrSize + 7, { align: 'center' });
      doc.link(qrX, qrY, qrSize, qrSize, { url: url });

      return doc;
    });
  }

  window.HAICertificate = {
    verifyUrl: verifyUrl,
    download: function (rec) {
      return build(rec).then(function (doc) {
        var safeName = String(rec.name || '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
        doc.save('HierachAI-Certificate-' + rec.id + (safeName ? '-' + safeName : '') + '.pdf');
      });
    },
    build: build
  };
})();
