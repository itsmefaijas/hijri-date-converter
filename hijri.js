/*
 * Gregorian <-> Hijri conversion.
 * Umm al-Qura via the browser's Intl calendar (islamic-umalqura), with the arithmetic
 * (tabular, "islamic-civil") calendar as a fallback and an option.
 * Browser: window.Hijri. Node: require('./hijri.js').
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Hijri = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var DAY = 86400000;
  var MONTHS_EN = ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', "Sha'ban", 'Ramadan', 'Shawwal', "Dhu al-Qa'dah", 'Dhu al-Hijjah'];
  var MONTHS_AR = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
  var EVENTS = [
    { m: 1, d: 1, en: 'Islamic New Year', ar: 'رأس السنة الهجرية' },
    { m: 3, d: 12, en: "Prophet's Birthday (Mawlid)", ar: 'المولد النبوي' },
    { m: 7, d: 27, en: "Isra' and Mi'raj", ar: 'الإسراء والمعراج' },
    { m: 9, d: 1, en: 'First day of Ramadan', ar: 'أول رمضان' },
    { m: 10, d: 1, en: 'Eid al-Fitr', ar: 'عيد الفطر' },
    { m: 12, d: 9, en: 'Day of Arafah', ar: 'يوم عرفة' },
    { m: 12, d: 10, en: 'Eid al-Adha', ar: 'عيد الأضحى' }
  ];

  var fmt = null;
  function umalquraAvailable() {
    try {
      fmt = fmt || new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' });
      return fmt.resolvedOptions().calendar === 'islamic-umalqura';
    } catch (_) { return false; }
  }

  function utc(y, m, d) { return Date.UTC(y, m - 1, d); }
  function ymd(t) { var x = new Date(t); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() }; }

  // ---- tabular Islamic calendar (epoch 16 July 622 Julian = JD 1948439.5) ----
  function jdFromGreg(y, m, d) { return utc(y, m, d) / DAY + 2440587.5; }
  function gregFromJd(jd) { return ymd((jd - 2440587.5) * DAY); }
  function civilToJd(y, m, d) { return d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 + Math.floor((3 + 11 * y) / 30) + 1948439.5 - 1; }
  function jdToCivil(jd) {
    jd = Math.floor(jd) + 0.5;
    var y = Math.floor((30 * (jd - 1948439.5) + 10646) / 10631);
    var m = Math.min(12, Math.ceil((jd - (29 + civilToJd(y, 1, 1))) / 29.5) + 1);
    var d = jd - civilToJd(y, m, 1) + 1;
    return { y: y, m: m, d: d };
  }

  /** Gregorian {y,m,d} -> Hijri {y,m,d}. calendar: 'umalqura' (default) or 'civil'. adjust: days to add (moon sighting). */
  function toHijri(g, calendar, adjust) {
    var t = utc(g.y, g.m, g.d) + (adjust || 0) * DAY;
    if (calendar !== 'civil' && umalquraAvailable()) {
      var parts = {};
      fmt.formatToParts(new Date(t)).forEach(function (p) { parts[p.type] = p.value; });
      return { y: +parts.year, m: +parts.month, d: +parts.day };
    }
    var g2 = ymd(t);
    return jdToCivil(jdFromGreg(g2.y, g2.m, g2.d));
  }

  /** Hijri {y,m,d} -> Gregorian {y,m,d}. Returns null for a day that does not exist in that month. */
  function toGregorian(h, calendar, adjust) {
    if (h.m < 1 || h.m > 12 || h.d < 1 || h.d > 30) return null;
    // start near the tabular estimate, then search with the chosen calendar
    var est = civilToJd(h.y, h.m, h.d);
    var g0 = gregFromJd(est);
    var t0 = utc(g0.y, g0.m, g0.d);
    for (var off = -3; off <= 3; off++) {
      var g = ymd(t0 + off * DAY);
      var x = toHijri(g, calendar, adjust);
      if (x.y === h.y && x.m === h.m && x.d === h.d) return g;
    }
    return null;
  }

  function monthLength(y, m, calendar, adjust) {
    return toGregorian({ y: y, m: m, d: 30 }, calendar, adjust) ? 30 : 29;
  }

  /** Expected Islamic events from a Gregorian date onwards, for the next `count` events. */
  function upcoming(fromG, count, calendar, adjust) {
    var h = toHijri(fromG, calendar, adjust), out = [];
    var start = utc(fromG.y, fromG.m, fromG.d);
    for (var y = h.y; out.length < count && y <= h.y + 2; y++) {
      EVENTS.forEach(function (e) {
        var g = toGregorian({ y: y, m: e.m, d: e.d }, calendar, adjust);
        if (g && utc(g.y, g.m, g.d) >= start) out.push({ hijri: { y: y, m: e.m, d: e.d }, gregorian: g, en: e.en, ar: e.ar, days: Math.round((utc(g.y, g.m, g.d) - start) / DAY) });
      });
    }
    return out.sort(function (a, b) { return a.days - b.days; }).slice(0, count);
  }

  function weekday(g, lang) {
    return new Intl.DateTimeFormat(lang === 'ar' ? 'ar' : 'en', { weekday: 'long', timeZone: 'UTC' }).format(new Date(utc(g.y, g.m, g.d)));
  }

  return { MONTHS_EN: MONTHS_EN, MONTHS_AR: MONTHS_AR, EVENTS: EVENTS, umalquraAvailable: umalquraAvailable, toHijri: toHijri, toGregorian: toGregorian, monthLength: monthLength, upcoming: upcoming, weekday: weekday, _civil: { toJd: civilToJd, fromJd: jdToCivil } };
});
