---
---
{%- assign tel = site.data.business.phone | replace: '(', '' | replace: ')', '' | replace: ' ', '' | replace: '-', '' | replace: '.', '' | prepend: '+1' -%}
(function () {
  'use strict';
  var C = window.HFC || {}, $ = function (s, r) { return (r || document).querySelector(s); },
    $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  /* menu */
  var burger = $('.burger'), nav = $('.top nav');
  function menu(open) { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.textContent = open ? 'Close' : 'Menu'; }
  if (burger) {
    burger.addEventListener('click', function () { menu(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); burger.focus(); } });
  }

  /* cookies + analytics */
  function analytics() {
    if (!C.analyticsId) return;
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(C.analyticsId); document.head.appendChild(s);
    window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date()); window.gtag('config', C.analyticsId);
  }
  var cookie = $('.cookie'), said = store.get('hfc-cookies');
  if (said === 'yes') analytics(); else if (!said && cookie) cookie.hidden = false;
  $$('[data-cookie]').forEach(function (b) {
    b.addEventListener('click', function () { store.set('hfc-cookies', b.dataset.cookie); cookie.hidden = true; if (b.dataset.cookie === 'yes') analytics(); });
  });
  $$('[data-cookie-open]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); cookie.hidden = false; $('button', cookie).focus(); }); });

  /* phone buttons appear once the first screen has scrolled away, and step aside for the form */
  var bar = $('.mbar'), bookEl = $('#book');
  function barCheck() { var r = bookEl && bookEl.getBoundingClientRect(); bar.classList.toggle('on', scrollY > 420 && !(r && r.top < innerHeight * .6 && r.bottom > innerHeight * .5)); }
  addEventListener('scroll', barCheck, { passive: true }); barCheck();

  /* the window you wipe clean */
  var glass = $('.glass');
  if (glass && !calm) {
    var cv = $('canvas', glass), btn = $('.wipe', glass), ctx = cv.getContext('2d'), fog = new Image(), W, H, R, done = false, used = false, last = null, strokes = 0;
    var small = innerWidth < 700;
    var paint = function () {
      W = cv.width = glass.clientWidth; H = cv.height = glass.clientHeight; R = Math.max(44, Math.min(90, H * .17));
      var s = Math.max(W / fog.width, H / fog.height), w = fog.width * s, h = fog.height * s;
      ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(fog, (W - w) / 2, (H - h) * .6, w, h);
      ctx.globalCompositeOperation = 'destination-out';
    };
    var dab = function (x, y) {
      var g = ctx.createRadialGradient(x, y, R * .55, x, y, R); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(x - R, y - R, R * 2, R * 2);
    };
    var line = function (a, b) { var n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (R * .22)) || 1; for (var i = 0; i <= n; i++) dab(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); };
    var finish = function () { done = true; cv.classList.add('done'); btn.hidden = true; };
    var cleared = function () { var d = ctx.getImageData(0, 0, W, H).data, c = 0, n = 0; for (var i = 3; i < d.length; i += 4 * 97) { n++; if (d[i] < 90) c++; } return c / n; };
    var sweep = function (from, to, ms, end) { // zig-zag like a cloth across the glass
      var t0, p = null, turns = (to - from) * W / (R * 1.05);
      requestAnimationFrame(function step(t) {
        if (done) return; t0 = t0 || t; var k = Math.min(1, (t - t0) / ms), e = k * k * (3 - 2 * k);
        var q = [(from + (to - from) * e) * W, H * (.5 + .47 * Math.sin(e * turns * Math.PI / 1.25 - 1.2))];
        line(p || q, q); p = q; if (k < 1) requestAnimationFrame(step); else if (end) end();
      });
    };
    fog.onload = function () {
      paint(); btn.hidden = false; $('img', glass).style.visibility = 'visible';
      setTimeout(function () { if (!used) sweep(-.04, small ? .62 : .56, 1900); }, 500);
      var rw = W; addEventListener('resize', function () { if (!done && glass.clientWidth !== rw) finish(); });
    };
    fog.src = small ? 'img/kitchen-fog-m.webp' : 'img/kitchen-fog.webp';
    var at = function (e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('pointermove', function (e) {
      if (done || !W) return; var p = at(e); used = true; line(last || p, p); last = p;
      if (++strokes % 14 === 0 && cleared() > .86) finish();
    });
    cv.addEventListener('pointerdown', function (e) { if (!done && W) { used = true; last = at(e); dab(last[0], last[1]); } });
    ['pointerleave', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function () { last = null; }); });
    btn.addEventListener('click', function () { btn.hidden = true; sweep(.4, 1.06, 1000, finish); });
  }

  /* request form */
  var form = $('form.req'); if (!form) return;
  var PHONE = '{{ tel }}', days = [], f = form.elements;
  var iso = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  var nice = function (s) { var p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2]).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); };
  var today = new Date(); today = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  var shown = new Date(today.getFullYear(), today.getMonth(), 1), first = +shown, lastM = +new Date(today.getFullYear(), today.getMonth() + (C.monthsAhead || 3), 1);
  var grid = $('.days'), prev = $('[data-m="-1"]'), next = $('[data-m="1"]');
  function calendar() {
    $('.cal-top b').textContent = shown.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    prev.disabled = +shown <= first; next.disabled = +shown >= lastM; grid.textContent = '';
    for (var i = 0; i < shown.getDay(); i++) grid.appendChild(document.createElement('span'));
    for (var d = new Date(shown); d.getMonth() === shown.getMonth(); d.setDate(d.getDate() + 1)) {
      var k = iso(d), b = document.createElement('button'); b.type = 'button'; b.textContent = d.getDate(); b.dataset.d = k;
      var full = (C.bookedDays || []).indexOf(k) > -1 || (C.closedWeekdays || []).indexOf(d.getDay()) > -1;
      b.disabled = d <= today || full; b.setAttribute('aria-pressed', days.indexOf(k) > -1);
      b.setAttribute('aria-label', d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + (full ? ', not available' : ''));
      grid.appendChild(b);
    }
  }
  grid.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.disabled) return; var k = b.dataset.d, i = days.indexOf(k);
    if (i > -1) days.splice(i, 1); else { if (days.length === 3) { $('.picked').textContent = 'That’s three days already. Tap one to remove it first.'; return; } days.push(k); }
    days.sort(); b.setAttribute('aria-pressed', i < 0); update();
  });
  [prev, next].forEach(function (b) { b.addEventListener('click', function () { shown = new Date(shown.getFullYear(), shown.getMonth() + +b.dataset.m, 1); calendar(); }); });
  $$('.num button', form).forEach(function (b) {
    b.addEventListener('click', function () { var i = f[b.dataset.for], v = Math.max(+b.dataset.min, Math.min(9, +i.value + +b.dataset.by)); i.value = v; $('output', b.parentNode).textContent = v; update(); });
  });
  var checked = function (n) { return $$('[name="' + n + '"]:checked', form).map(function (x) { return x.value; }); };
  var sqft = function () { var v = f.sqft.value.replace(/[^0-9]/g, ''); return v && +v > 0 ? (+v).toLocaleString('en-US') : ''; };
  function data() {
    return { clean: checked('clean')[0], home: (f.bedrooms.value === '0' ? 'Studio' : f.bedrooms.value + ' bed') + ', ' + f.bathrooms.value + ' bath' + (sqft() ? ', ' + sqft() + ' sq ft' : ''), extras: checked('extras').join(', ') || 'None', pets: checked('pets')[0], days: days.map(nice).join(', ') || 'Any day', time: checked('time')[0] };
  }
  function message() {
    var d = data(); return 'Hi Stephanie, I’m asking about: ' + d.clean + '\nSpace: ' + d.home + '\nExtras: ' + d.extras + '\nPets: ' + d.pets + '\nDays: ' + d.days + ' (' + d.time.toLowerCase() + ')' +
      (f.address.value.trim() ? '\nWhere: ' + f.address.value.trim() : '') + (f.notes.value.trim() ? '\nNotes: ' + f.notes.value.trim() : '') + (f.name.value.trim() ? '\n' + f.name.value.trim() : '');
  }
  function update() {
    var d = data(); Object.keys(d).forEach(function (k) { var e = $('[data-sum="' + k + '"]'); if (e) e.textContent = d[k]; });
    $('.picked').textContent = days.length ? 'You picked ' + d.days + '.' : 'No day picked yet. That’s fine if you’re flexible.';
  }
  form.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid')) bad(e.target, ''); update(); });
  function bad(el, msg) { el.setAttribute('aria-invalid', !!msg); if (!msg) el.removeAttribute('aria-invalid'); $('#' + el.id + '-e').textContent = msg; return msg ? el : null; }
  function ready() {
    update(); var raw = f.sqft.value.trim();
    var s = bad(f.sqft, raw && !/^[0-9][0-9,\s]*$/.test(raw) ? 'Use numbers only, like 1800.' : raw && +raw.replace(/[^0-9]/g, '') > 500000 ? 'That looks too big. Check the number.' : '');
    var e = bad(f.name, f.name.value.trim() ? '' : 'Add your name so Stephanie knows who’s asking.') || s; if (e) e.focus(); return !e;
  }
  function say(t) { $('.status').textContent = t; }
  form.addEventListener('submit', function (e) {
    e.preventDefault(); if (!ready()) return;
    var a = document.createElement('a'); a.href = 'sms:' + PHONE + '?&body=' + encodeURIComponent(message()); document.body.appendChild(a); a.click(); a.remove();
    say('Your messages should be open now. Hit send there to reach Stephanie. If nothing opened, copy the message and text it to {{ site.data.business.phone }}.');
  });
  $('[data-copy]').addEventListener('click', function () {
    if (!ready()) return; var t = message(), ok = function () { say('Copied. Paste it into a text to {{ site.data.business.phone }}.'); };
    var old = function () { var x = document.createElement('textarea'); x.value = t; x.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(x); x.select(); var k = false; try { k = document.execCommand('copy'); } catch (e) {} x.remove(); if (k) ok(); else say('Copying was blocked. Call or text Stephanie at {{ site.data.business.phone }}.'); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, old); else old();
  });
  function route() { // links like index.html#book-deep choose that clean
    var m = /^#book-(\w+)$/.exec(location.hash); if (!m) return; var r = $('#c-' + m[1]); if (r) r.checked = true; update();
    $('#book').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  }
  addEventListener('hashchange', route);
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href*="#book-"]'); if (a && a.hash === location.hash) route(); });
  calendar(); update(); route();
})();
