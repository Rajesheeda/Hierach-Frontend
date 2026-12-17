/* HierachAI homepage behaviour. Loaded in <head>; runs on DOMContentLoaded. */
document.documentElement.classList.add('js');

(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Placeholder content (marked "placeholder": true in data/site-content.json)
  // is shown only while developing locally, never on the live site.
  var isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'class') node.className = attrs[k];
      else if (k === 'text') node.textContent = attrs[k];
      else node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return node;
  }
  function icon(name) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'icon');
    var use = document.createElementNS(ns, 'use');
    use.setAttribute('href', '#i-' + name);
    svg.appendChild(use);
    return svg;
  }
  function placeholderBadge(item) { return item.placeholder ? el('span', { class: 'placeholder-badge', text: 'placeholder' }) : null; }

  document.addEventListener('DOMContentLoaded', function () {
    var year = $('#year');
    if (year) year.textContent = new Date().getFullYear();

    setupHeader();
    setupCardGlow();
    setupTicker();
    setupSatellite();
    loadContent().then(setupReveal, setupReveal);
    setupAgentScene();
  });

  /* ------------------------------------------- Expertise ticker: seamless loop */
  function setupTicker() {
    var list = $('.ticker-list');
    if (!list) return;
    var clone = list.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    list.parentNode.appendChild(clone);
  }

  /* ------------------------------------- Satellite panel: synthetic farm plots */
  function setupSatellite() {
    var grid = $('#sat-grid');
    if (!grid) return;
    var seed = 7;
    function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    // vegetation index → colour (bare/stressed → dense healthy crop)
    var stops = [[181, 82, 59], [217, 180, 74], [124, 194, 90], [31, 138, 76]];
    function colour(v) {
      var x = Math.max(0, Math.min(0.999, v)) * (stops.length - 1), i = Math.floor(x), t = x - i;
      var a = stops[i], b = stops[i + 1];
      return 'rgb(' + [0, 1, 2].map(function (k) { return Math.round(a[k] + (b[k] - a[k]) * t); }).join(',') + ')';
    }
    var frag = document.createDocumentFragment();
    for (var n = 0; n < 120; n++) {
      var cell = document.createElement('span');
      var r = rand();
      if (r < 0.22) cell.className = 'w2'; else if (r < 0.32) cell.className = 'h2';
      if (n === 23 || n === 24 || n === 35) cell.className += ' water';
      // mostly healthy fields with a few stressed patches
      var v = rand() < 0.18 ? 0.05 + rand() * 0.35 : 0.55 + rand() * 0.45;
      cell.style.background = colour(v);
      frag.appendChild(cell);
    }
    grid.appendChild(frag);
  }

  /* ---------------------------------------------------------------- Header */
  function setupHeader() {
    var header = $('.site-header');
    var toggle = $('.nav-toggle');
    if (!header) return;
    function onScroll() { header.classList.toggle('scrolled', window.scrollY > 12); }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    if (!toggle) return;
    function setOpen(open) {
      header.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      $('use', toggle).setAttribute('href', open ? '#i-close' : '#i-menu');
    }
    toggle.addEventListener('click', function () { setOpen(!header.classList.contains('menu-open')); });
    $all('.nav a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  }

  /* --------------------------------------------- Cursor-following card glow */
  function setupCardGlow() {
    if (reduceMotion) return;
    var backdrop = $('.backdrop');
    var pending = false, px = 0, py = 0;
    document.addEventListener('pointermove', function (e) {
      // Page-wide spotlight follows the cursor (throttled to one update per frame)
      px = e.clientX; py = e.clientY;
      if (backdrop && !pending) {
        pending = true;
        requestAnimationFrame(function () {
          backdrop.style.setProperty('--cx', px + 'px');
          backdrop.style.setProperty('--cy', py + 'px');
          pending = false;
        });
      }
      var card = e.target.closest && e.target.closest('.card');
      if (!card) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  /* ---------------------------------------------------- Reveal on scroll */
  function setupReveal() {
    var items = $all('[data-reveal]');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (n) { n.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (n, i) {
      // Small stagger for siblings in the same grid
      var idx = Array.prototype.indexOf.call(n.parentNode.children, n);
      n.style.transitionDelay = Math.min(idx, 5) * 60 + 'ms';
      io.observe(n);
    });
  }

  /* ------------------------------------- Dynamic content (data/site-content.json) */
  function loadContent() {
    return fetch('/data/site-content.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('content ' + r.status); return r.json(); })
      .then(renderContent)
      .catch(function (err) { console.warn('Site content not loaded:', err); });
  }

  function visible(list) {
    return (list || []).filter(function (item) { return isLocal || !item.placeholder; });
  }

  function showSection(id, show) {
    var section = document.getElementById(id);
    if (section) section.hidden = !show;
    $all('[data-nav-for="' + id + '"]').forEach(function (a) { a.hidden = !show; });
  }

  function renderContent(data) {
    data = data || {};

    // Hackathon / secondary products
    var products = visible(data.products);
    var grid = $('#product-grid');
    products.forEach(function (p) {
      var foot = el('div', { class: 'card-foot' }, (p.tags || []).map(function (t) { return el('span', { class: 'tag', text: t }); }));
      if (p.link) {
        var external = /^https?:/i.test(p.link);
        var attrs = external ? { class: 'link', href: p.link, target: '_blank', rel: 'noopener' } : { class: 'link', href: p.link };
        var a = el('a', attrs, [external ? 'Learn more' : 'Read the case study']);
        a.appendChild(icon('arrow'));
        foot.appendChild(a);
      }
      grid.appendChild(el('article', { class: 'card product-card', 'data-reveal': '' }, [
        el('div', { class: 'card-top' }, [
          el('div', { class: 'card-icon' }, [icon(p.icon || 'spark')]),
          p.badge ? el('span', { class: 'tag', text: p.badge }) : null
        ]),
        el('h3', null, [p.title || '', placeholderBadge(p)]),
        el('p', { text: p.summary || '' }),
        foot
      ]));
    });

    // Achievements: stats + milestones
    var stats = visible(data.stats);
    var milestones = visible(data.milestones);
    stats.forEach(function (s) {
      var value = el('div', { class: 'stat-value gradient-text', 'data-count': String(s.value), 'data-suffix': s.suffix || '', 'data-prefix': s.prefix || '' }, [String(s.prefix || '') + s.value + (s.suffix || '')]);
      $('#stats').appendChild(el('div', { class: 'card stat', 'data-reveal': '' }, [value, el('div', { class: 'stat-label' }, [s.label || '', placeholderBadge(s)])]));
    });
    milestones.forEach(function (m) {
      $('#timeline').appendChild(el('article', { class: 'card milestone', 'data-reveal': '' }, [
        el('span', { class: 'when', text: m.date || '' }),
        el('h3', null, [m.title || '', placeholderBadge(m)]),
        el('p', { text: m.text || '' })
      ]));
    });
    if (!stats.length) $('#stats').hidden = true;
    showSection('impact', stats.length + milestones.length > 0);
    animateCounters();

    // MoUs / partners: cards + logo strip under the hero
    var mous = visible(data.mous);
    mous.forEach(function (m) {
      var logo = m.logo
        ? el('img', { src: m.logo, alt: m.partner + ' logo', loading: 'lazy' })
        : el('span', { class: 'initials', text: initials(m.partner) });
      var meta = el('div', { class: 'mou-meta' }, [
        el('span', { class: 'tag', text: m.type || 'MoU' }),
        m.date ? el('span', { class: 'tag', text: m.date }) : null
      ]);
      $('#mou-grid').appendChild(el('article', { class: 'card mou-card', 'data-reveal': '' }, [
        el('div', { class: 'mou-logo' }, [logo]),
        el('h3', null, [m.partner || '', placeholderBadge(m)]),
        el('p', { text: m.scope || '' }),
        meta
      ]));
      $('#logo-row').appendChild(m.logo
        ? el('img', { src: m.logo, alt: m.partner, loading: 'lazy' })
        : el('span', { class: 'partner-name', text: m.partner }));
    });
    showSection('partners', mous.length > 0);
    $('#logo-strip').hidden = mous.length === 0;
  }

  function initials(name) {
    return String(name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase();
  }

  function animateCounters() {
    var nodes = $all('[data-count]');
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        var node = entry.target;
        var target = parseFloat(node.getAttribute('data-count'));
        if (!isFinite(target)) return;
        var decimals = (String(target).split('.')[1] || '').length;
        var pre = node.getAttribute('data-prefix'), suf = node.getAttribute('data-suffix');
        var start = performance.now(), dur = 1400;
        (function tick(now) {
          var t = Math.min(1, (now - start) / dur), eased = 1 - Math.pow(1 - t, 3);
          node.textContent = pre + (target * eased).toFixed(decimals) + suf;
          if (t < 1) requestAnimationFrame(tick);
        })(start);
      });
    }, { threshold: 0.5 });
    nodes.forEach(function (n) { io.observe(n); });
  }

  /* ------------------------------------------------- Hero: agent hierarchy */
  function setupAgentScene() {
    var canvas = $('#agent-canvas');
    var logBox = $('#agent-log');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, dpr = 1;

    // Hierarchy: orchestrator -> 3 specialists -> tools (mirrors the logo)
    var spec = [
      { id: 'orc', label: 'orchestrator', level: 0, x: 0.5 },
      { id: 'plan', label: 'planner', level: 1, x: 0.2, parent: 'orc' },
      { id: 'know', label: 'knowledge', level: 1, x: 0.5, parent: 'orc' },
      { id: 'act', label: 'action', level: 1, x: 0.8, parent: 'orc' },
      { id: 't1', label: 'policy', level: 2, x: 0.08, parent: 'plan' },
      { id: 't2', label: 'schedule', level: 2, x: 0.3, parent: 'plan' },
      { id: 't3', label: 'docs', level: 2, x: 0.43, parent: 'know' },
      { id: 't4', label: 'db', level: 2, x: 0.57, parent: 'know' },
      { id: 't5', label: 'erp', level: 2, x: 0.7, parent: 'act' },
      { id: 't6', label: 'notify', level: 2, x: 0.92, parent: 'act' }
    ];
    var nodes = {}, edges = [], pulses = [];
    spec.forEach(function (n) { nodes[n.id] = { spec: n, x: 0, y: 0, glow: 0, phase: Math.random() * 6.28 }; });
    spec.forEach(function (n) { if (n.parent) edges.push({ a: nodes[n.parent], b: nodes[n.id] }); });

    function resize() {
      var rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width; H = rect.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var rows = [0.17, 0.5, 0.83];
      spec.forEach(function (n) {
        nodes[n.id].bx = n.x * W;
        nodes[n.id].by = rows[n.level] * H;
      });
      if (reduceMotion) draw(0);
    }

    function spawnTask() {
      // orchestrator -> specialist -> tool, then the result flows back up
      var specialists = ['plan', 'know', 'act'];
      var s = specialists[Math.floor(Math.random() * 3)];
      var tools = spec.filter(function (n) { return n.parent === s; });
      var t = tools[Math.floor(Math.random() * tools.length)].id;
      var route = [['orc', s, false], [s, t, false], [t, s, true], [s, 'orc', true]];
      pulses.push({ route: route, leg: 0, p: 0, speed: 0.9 + Math.random() * 0.5 });
      log(s, t);
    }

    var tasks = {
      plan: { policy: 'checking eligibility rules', schedule: 'drafting field-visit plan' },
      know: { docs: 'searching 12k policy pages', db: 'querying citizen records' },
      act: { erp: 'updating ERP ticket #4821', notify: 'notifying district officer' }
    };
    function log(s, t) {
      if (!logBox) return;
      var d = new Date();
      var ts = [d.getHours(), d.getMinutes(), d.getSeconds()].map(function (v) { return String(v).padStart(2, '0'); }).join(':');
      var row = el('div', { class: 'row' }, [
        el('span', { class: 't', text: ts }),
        el('span', { class: 'a', text: nodes[s].spec.label }),
        el('span', { text: tasks[s][nodes[t].spec.label] }),
        el('span', { class: 'ok', text: '✓' })
      ]);
      logBox.appendChild(row);
      while (logBox.children.length > 4) logBox.removeChild(logBox.firstChild);
    }

    function draw(time) {
      ctx.clearRect(0, 0, W, H);
      var tt = time / 1000;
      spec.forEach(function (n) {
        var node = nodes[n.id];
        var drift = reduceMotion ? 0 : 3;
        node.x = node.bx + Math.sin(tt * 0.6 + node.phase) * drift;
        node.y = node.by + Math.cos(tt * 0.5 + node.phase) * drift;
        node.glow *= 0.94;
      });

      // edges (curved)
      edges.forEach(function (e) {
        ctx.beginPath();
        var my = (e.a.y + e.b.y) / 2;
        ctx.moveTo(e.a.x, e.a.y);
        ctx.bezierCurveTo(e.a.x, my, e.b.x, my, e.b.x, e.b.y);
        ctx.strokeStyle = 'rgba(140, 170, 220, 0.18)';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // pulses
      pulses = pulses.filter(function (pl) {
        var leg = pl.route[pl.leg];
        var a = nodes[leg[0]], b = nodes[leg[1]];
        pl.p += 0.016 * pl.speed;
        var t = Math.min(pl.p, 1), my = (a.y + b.y) / 2;
        var x = bez(a.x, a.x, b.x, b.x, t), y = bez(a.y, my, my, b.y, t);
        var color = leg[2] ? '63, 224, 176' : '92, 198, 242';
        var g = ctx.createRadialGradient(x, y, 0, x, y, 14);
        g.addColorStop(0, 'rgba(' + color + ', 0.9)');
        g.addColorStop(1, 'rgba(' + color + ', 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgb(' + color + ')';
        ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill();
        if (pl.p >= 1) { b.glow = 1; pl.leg++; pl.p = 0; }
        return pl.leg < pl.route.length;
      });

      // nodes
      spec.forEach(function (n) {
        var node = nodes[n.id];
        var r = n.level === 0 ? 15 : n.level === 1 ? 10 : 6;
        if (node.glow > 0.02) {
          var g = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, r * 3.2);
          g.addColorStop(0, 'rgba(154, 140, 255, ' + 0.45 * node.glow + ')');
          g.addColorStop(1, 'rgba(154, 140, 255, 0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(node.x, node.y, r * 3.2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.beginPath(); ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
        ctx.fillStyle = '#0b111c'; ctx.fill();
        ctx.lineWidth = n.level === 0 ? 2 : 1.5;
        ctx.strokeStyle = n.level === 0 ? '#9a8cff' : n.level === 1 ? '#5cc6f2' : 'rgba(92, 198, 242, 0.6)';
        ctx.stroke();
        if (n.level === 0) { ctx.beginPath(); ctx.arc(node.x, node.y, 4, 0, Math.PI * 2); ctx.fillStyle = '#9a8cff'; ctx.fill(); }
        ctx.font = (n.level === 2 ? '10px ' : '11px ') + '"JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = n.level === 2 ? 'rgba(144, 153, 173, 0.75)' : 'rgba(233, 237, 245, 0.85)';
        ctx.fillText(n.label, node.x, n.level === 0 ? node.y - r - 10 : node.y + r + 16);
      });
    }
    function bez(p0, p1, p2, p3, t) { var u = 1 - t; return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3; }

    resize();
    window.addEventListener('resize', resize);

    if (reduceMotion) {
      ['know', 'act', 'plan', 'know'].forEach(function (s) { var t = spec.filter(function (n) { return n.parent === s; })[0].id; log(s, t); });
      draw(0);
      return;
    }

    // Run only while the panel is on screen and the tab is visible
    var running = false, raf = 0, lastSpawn = 0;
    function frame(now) {
      if (now - lastSpawn > 1500) { spawnTask(); lastSpawn = now; }
      draw(now);
      raf = requestAnimationFrame(frame);
    }
    function setRunning(on) {
      if (on === running) return;
      running = on;
      if (on) raf = requestAnimationFrame(frame); else cancelAnimationFrame(raf);
    }
    var onScreen = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { onScreen = entries[0].isIntersecting; setRunning(onScreen && !document.hidden); }).observe(canvas);
    }
    document.addEventListener('visibilitychange', function () { setRunning(onScreen && !document.hidden); });
    spawnTask();
    setRunning(true);
  }
})();
