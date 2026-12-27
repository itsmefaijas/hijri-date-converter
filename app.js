(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var GM = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var GM_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  Hijri.MONTHS_EN.forEach(function (m, i) { var o = document.createElement('option'); o.value = i + 1; o.textContent = (i + 1) + '. ' + m + ' · ' + Hijri.MONTHS_AR[i]; $('hm').appendChild(o); });
  try { var s = JSON.parse(localStorage.getItem('hdc') || '{}'); if (s.cal) $('cal').value = s.cal; if (s.adj != null) $('adj').value = s.adj; } catch (_) {}
  if (!Hijri.umalquraAvailable()) { $('cal').value = 'civil'; $('cal').options[0].disabled = true; $('calNote').textContent += ' This browser has no Umm al-Qura calendar, so the tabular calendar is used.'; }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function today() { var d = new Date(); return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() }; }
  function parseG(s) { var p = (s || '').split('-'); return p.length === 3 ? { y: +p[0], m: +p[1], d: +p[2] } : null; }
  function cal() { return $('cal').value; } function adj() { return +$('adj').value; }
  function hEn(h) { return h.d + ' ' + Hijri.MONTHS_EN[h.m - 1] + ' ' + h.y + ' AH'; }
  function hAr(h) { return h.d + ' ' + Hijri.MONTHS_AR[h.m - 1] + ' ' + h.y + ' هـ'; }
  function gEn(g) { return Hijri.weekday(g, 'en') + ', ' + g.d + ' ' + GM[g.m - 1] + ' ' + g.y; }
  function gAr(g) { return Hijri.weekday(g, 'ar') + '، ' + g.d + ' ' + GM_AR[g.m - 1] + ' ' + g.y; }

  function render() {
    localStorage.setItem('hdc', JSON.stringify({ cal: cal(), adj: adj() }));
    var t = today(), th = Hijri.toHijri(t, cal(), adj());
    $('todayEn').textContent = hEn(th) + ' · ' + gEn(t);
    $('todayAr').textContent = Hijri.weekday(t, 'ar') + '، ' + hAr(th);
    var g = parseG($('g').value);
    if (g) {
      var h = Hijri.toHijri(g, cal(), adj()); $('gOut').textContent = hEn(h); $('gOutAr').textContent = hAr(h);
      var f = Hijri.formats(h), box = $('fmts'); box.innerHTML = '';
      [f.short, f.shortAr, f.long, f.longAr, f.iso].forEach(function (v) { var b = document.createElement('button'); b.type = 'button'; b.textContent = v; b.title = 'Copy'; b.onclick = function () { if (navigator.clipboard) navigator.clipboard.writeText(v); b.classList.add('done'); setTimeout(function () { b.classList.remove('done'); }, 900); }; box.appendChild(b); });
    }
    drawGrid(); maths(); years();
    var hd = { y: +$('hy').value, m: +$('hm').value, d: +$('hd').value };
    if (hd.y && hd.m && hd.d) {
      var r = Hijri.toGregorian(hd, cal(), adj());
      $('hOut').textContent = r ? gEn(r) : 'This month has only ' + Hijri.monthLength(hd.y, hd.m, cal(), adj()) + ' days.';
    }
    var ul = $('events'); ul.innerHTML = '';
    Hijri.upcoming(t, 7, cal(), adj()).forEach(function (e) {
      var li = document.createElement('li');
      var a = document.createElement('span'); a.textContent = e.en + ' · ' + e.ar;
      var b = document.createElement('span'); b.textContent = gEn(e.gregorian) + (e.days ? ' (in ' + e.days + ' days)' : ' (today)');
      li.appendChild(a); li.appendChild(b); ul.appendChild(li);
    });
  }

  var view = null;
  function kind() { return document.querySelector('input[name=kind]:checked').value; }
  function drawGrid() {
    var k = kind(), t = today(), th = Hijri.toHijri(t, cal(), adj());
    if (!view || view.kind !== k) view = k === 'h' ? { kind: 'h', y: th.y, m: th.m } : { kind: 'g', y: t.y, m: t.m };
    $('calTitle').textContent = k === 'h' ? Hijri.MONTHS_EN[view.m - 1] + ' ' + view.y + ' AH · ' + Hijri.MONTHS_AR[view.m - 1] : GM[view.m - 1] + ' ' + view.y;
    var tb = $('gridBody'); tb.innerHTML = '';
    Hijri.monthGrid(view.y, view.m, k, cal(), adj()).forEach(function (wk) {
      var tr = document.createElement('tr');
      wk.forEach(function (c) {
        var td = document.createElement('td'); if (c) {
          var big = document.createElement('b'), sm = document.createElement('small');
          big.textContent = k === 'h' ? c.h.d : c.g.d; sm.textContent = k === 'h' ? c.g.d + ' ' + GM[c.g.m - 1].slice(0, 3) : c.h.d + ' ' + Hijri.MONTHS_EN[c.h.m - 1].split(' ')[0].slice(0, 6);
          td.appendChild(big); td.appendChild(sm);
          if (c.g.y === t.y && c.g.m === t.m && c.g.d === t.d) td.className = 'today';
          var ev = Hijri.EVENTS.filter(function (e) { return e.m === c.h.m && e.d === c.h.d; })[0]; if (ev) { td.classList.add('ev'); td.title = ev.en; }
        }
        tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
  }
  function step(n) { if (!view) return; view.m += n; if (view.m > 12) { view.m = 1; view.y++; } if (view.m < 1) { view.m = 12; view.y--; } drawGrid(); }
  $('prev').onclick = function () { step(-1); }; $('next').onclick = function () { step(1); };
  document.querySelectorAll('input[name=kind]').forEach(function (r) { r.addEventListener('change', drawGrid); });
  $('printCal').onclick = function () { document.body.classList.add('printCal'); window.print(); setTimeout(function () { document.body.classList.remove('printCal'); }, 500); };
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function maths() {
    var b = parseG($('dob').value), t = today();
    if (b) { var g = Hijri.gregAge(b, t), h = Hijri.hijriAge(b, t, cal(), adj()); $('ageOut').textContent = 'Gregorian: ' + plural(g.years, 'year') + ', ' + plural(g.months, 'month') + ', ' + plural(g.days, 'day') + ' · Hijri: ' + plural(h.years, 'year') + ', ' + plural(h.months, 'month') + ', ' + plural(h.days, 'day'); } else $('ageOut').textContent = '';
    var base = b || t, n = parseInt($('plus').value, 10);
    if (!isNaN(n)) { var r = Hijri.addDays(base, n); $('plusOut').textContent = plural(Math.abs(n), 'day') + (n >= 0 ? ' after ' : ' before ') + gEn(base) + ' is ' + gEn(r) + ' · ' + hEn(Hijri.toHijri(r, cal(), adj())); }
  }
  var lastEvents = [];
  function years() {
    var a = +$('y1').value, b = +$('y2').value; if (b < a) { var x = a; a = b; b = x; }
    lastEvents = Hijri.eventsBetween(a, b, cal(), adj()); var tb = $('yearList'); tb.innerHTML = '';
    lastEvents.forEach(function (e) { var tr = document.createElement('tr'); [gEn(e.gregorian), e.en + ' · ' + e.ar, hEn(e.hijri)].forEach(function (v) { var td = document.createElement('td'); td.textContent = v; tr.appendChild(td); }); tb.appendChild(tr); });
  }
  var cy = today().y; for (var yy = cy; yy <= cy + 10; yy++) { [$('y1'), $('y2')].forEach(function (sel) { var o = document.createElement('option'); o.value = o.textContent = yy; sel.appendChild(o); }); }
  $('y1').value = cy; $('y2').value = cy + 1;
  $('icsBtn').onclick = function () { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([Hijri.ics(lastEvents)], { type: 'text/calendar' })); a.download = 'islamic-dates-' + $('y1').value + '-' + $('y2').value + '.ics'; a.click(); };
  ['dob', 'plus', 'y1', 'y2'].forEach(function (id) { $(id).addEventListener('input', render); $(id).addEventListener('change', render); });
  var t0 = today(), h0 = Hijri.toHijri(t0, cal(), adj());
  $('g').value = t0.y + '-' + pad(t0.m) + '-' + pad(t0.d);
  $('hd').value = h0.d; $('hm').value = h0.m; $('hy').value = h0.y;
  ['g', 'hd', 'hm', 'hy', 'cal', 'adj'].forEach(function (id) { $(id).addEventListener('input', function () { view = null; render(); }); $(id).addEventListener('change', function () { view = null; render(); }); });
  render();
})();
