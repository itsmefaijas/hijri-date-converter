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
    if (g) { var h = Hijri.toHijri(g, cal(), adj()); $('gOut').textContent = hEn(h); $('gOutAr').textContent = hAr(h); }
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

  var t0 = today(), h0 = Hijri.toHijri(t0, cal(), adj());
  $('g').value = t0.y + '-' + pad(t0.m) + '-' + pad(t0.d);
  $('hd').value = h0.d; $('hm').value = h0.m; $('hy').value = h0.y;
  ['g', 'hd', 'hm', 'hy', 'cal', 'adj'].forEach(function (id) { $(id).addEventListener('input', render); $(id).addEventListener('change', render); });
  render();
})();
