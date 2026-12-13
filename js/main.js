(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  $('#yr').textContent = new Date().getFullYear();

  /* Theme: follows the system, remembers a manual choice */
  var root = document.documentElement, themeBtn = $('#themeBtn'), icon = $('#themeIcon');
  var moon = '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>';
  var sun = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  function applyTheme(t) {
    root.setAttribute('data-theme', t);
    icon.innerHTML = t === 'dark' ? sun : moon;
    themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = t === 'dark' ? '#101317' : '#F6F7F8';
  }
  var saved = null; try { saved = localStorage.getItem('theme'); } catch (e) {}
  applyTheme(saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  themeBtn.addEventListener('click', function () {
    var t = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(t); try { localStorage.setItem('theme', t); } catch (e) {}
  });

  /* Sticky header border, reading progress, scroll-spy */
  var top = $('#top'), prog = $('#progress');
  var links = $$('.top nav a'), sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  function onScroll() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
    top.classList.toggle('scrolled', y > 8);
    prog.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    var cur = -1;
    sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < 140) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle('active', i === cur); });
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Scroll entrance: content blocks fade up, staggered within each group */
  var groups = [['.job'], ['.card'], ['.skills dt'], ['.edu > div'], ['.mailrow, .elsewhere, .avail'], ['.intro, .filters']];
  groups.forEach(function (g) {
    $$(g[0]).forEach(function (el, i) {
      el.classList.add('rv');
      var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : i;
      el.style.setProperty('--d', Math.min(sib, 6) * 70 + 'ms');
    });
  });
  $$('.skills dd').forEach(function (el, i) { el.classList.add('rv'); el.style.setProperty('--d', (i * 70 + 40) + 'ms'); });
  if ('IntersectionObserver' in window && !reduce) {
    var ro = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }); }, { threshold: .15, rootMargin: '0px 0px -40px 0px' });
    $$('.rv').forEach(function (el) { ro.observe(el); });
  } else { $$('.rv').forEach(function (el) { el.classList.add('in'); }); }

  /* Heading reveal */
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .4 });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else { $$('.reveal').forEach(function (el) { el.classList.add('in'); }); }

  /* Count-up on the stats strip, once */
  var strip = $('.strip');
  if ('IntersectionObserver' in window && !reduce) {
    var so = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; so.disconnect();
      $$('.strip b').forEach(function (b) {
        var end = +b.dataset.count, suf = b.dataset.suffix || (end === 8 ? '+' : ''), t0 = null;
        function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / 900, 1); b.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US') + suf; if (p < 1) requestAnimationFrame(step); }
        requestAnimationFrame(step);
      });
    }, { threshold: .5 });
    so.observe(strip);
  }

  /* Broadcast desk */
  function bump(el, v) { el.textContent = v; if (reduce) return; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
  var tabs = $$('.tabs button'), mode = 'score';
  function setMode(m) {
    mode = m;
    tabs.forEach(function (t) { t.setAttribute('aria-selected', t.dataset.mode === m ? 'true' : 'false'); });
    ['score', 'auction', 'lineup'].forEach(function (k) { $('#g-' + k).classList.toggle('on', k === m); });
    $$('.controls button').forEach(function (b) { b.hidden = b.dataset.c !== m; });
    var g = $('#g-' + m); g.style.setProperty('--gd', '0ms'); var inner = g.firstElementChild; if (inner && !reduce) { inner.style.animation = 'none'; void inner.offsetWidth; inner.style.animation = ''; }
    if (m === 'lineup') revealLineup();
  }
  tabs.forEach(function (t) { t.addEventListener('click', function () { setMode(t.dataset.mode); stopAuto(); }); });

  // Score
  var pts = ['0', '15', '30', '40', 'Ad'], a = 0, b = 0;
  function point(side) {
    if (side === 'A') a++; else b++;
    var win = (a >= 4 || b >= 4) && Math.abs(a - b) >= 2;
    if (win) { a = 0; b = 0; bump($('#sA3'), '0'); bump($('#sB3'), '0'); return; }
    if (a >= 3 && b >= 3) {
      if (a === b) { bump($('#sA3'), '40'); bump($('#sB3'), '40'); return; }
      bump($('#sA3'), a > b ? 'Ad' : '40'); bump($('#sB3'), b > a ? 'Ad' : '40'); return;
    }
    bump(side === 'A' ? $('#sA3') : $('#sB3'), pts[side === 'A' ? a : b]);
  }
  // Clock
  var secs = 4360, clock = $('#clock');
  setInterval(function () { secs++; var h = Math.floor(secs / 3600), m = Math.floor(secs % 3600 / 60), s = secs % 60; clock.textContent = h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); }, 1000);

  // Auction
  var bid = 100000, playerNo = 7, fmt = function (n) { return 'LKR ' + n.toLocaleString('en-US'); };
  function placeBid(team) { bid += 25000; bump($('#aBid'), fmt(bid)); $('#aBy').textContent = 'Highest bid: ' + team; }
  function sold() {
    var by = $('#aBy').textContent.replace('Highest bid: ', '');
    $('#aBy').textContent = by === 'Opening bid' ? 'Unsold' : 'Sold to ' + by + ' for ' + fmt(bid);
    setTimeout(function () { playerNo = playerNo === 15 ? 3 : playerNo + 4; bid = 100000; bump($('#aPlayer'), 'Player ' + String(playerNo).padStart(2, '0')); $('#aBid').textContent = fmt(bid); $('#aBy').textContent = 'Opening bid'; }, 1600);
  }
  // Lineup
  function revealLineup() {
    var items = $$('#lineupList li'); items.forEach(function (li) { li.classList.remove('in'); });
    items.forEach(function (li, i) { setTimeout(function () { li.classList.add('in'); }, reduce ? 0 : 140 * i + 120); });
  }

  $$('.controls button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      stopAuto();
      var act = btn.dataset.act;
      if (act === 'pointA') point('A'); else if (act === 'pointB') point('B');
      else if (act === 'bidA') placeBid('Team A'); else if (act === 'bidB') placeBid('Team B');
      else if (act === 'sold') sold(); else if (act === 'reveal') revealLineup();
    });
  });

  // One short autoplay on load so the desk feels live, stops as soon as someone interacts
  var auto = null, seq = ['A', 'B', 'A', 'A', 'B', 'A'], si = 0;
  var touched = false;
  function stopAuto() { touched = true; if (auto) { clearInterval(auto); auto = null; } }
  if (!reduce) setTimeout(function () { if (!touched) auto = setInterval(tickAuto, 1700); }, 1400);
  function tickAuto() { if (mode !== 'score' || si >= seq.length) { clearInterval(auto); auto = null; return; } point(seq[si++]); }
  if (false) auto = setInterval(function () { if (mode !== 'score' || si >= seq.length) return stopAuto(); point(seq[si++]); }, 1700);

  /* Project filter */
  var fBtns = $$('.filters button'), cards = $$('.grid .card');
  fBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.dataset.f;
      fBtns.forEach(function (x) { x.setAttribute('aria-pressed', x === btn ? 'true' : 'false'); });
      var shown = 0;
      cards.forEach(function (c) {
        var match = f === 'all' || (c.dataset.tags || '').split(' ').indexOf(f) !== -1;
        c.hidden = !match;
        if (match) {
          c.style.setProperty('--d', (shown++ * 70) + 'ms');
          c.classList.remove('in'); void c.offsetWidth;
          requestAnimationFrame(function () { c.classList.add('in'); });
        }
      });
    });
  });

  /* Copy email */
  var copyBtn = $('#copyBtn');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    var done = function () { var c = $('#copied'); if (c) { c.classList.add('show'); setTimeout(function () { c.classList.remove('show'); }, 1800); } };
    if (navigator.clipboard) navigator.clipboard.writeText('pasindhu97@gmail.com').then(done, function () {});
  });

})();
