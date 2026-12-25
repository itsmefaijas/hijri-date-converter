const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('../hijri.js');

test('Umm al-Qura is available in Node', () => assert.equal(H.umalquraAvailable(), true));

test('known Umm al-Qura dates', () => {
  assert.deepEqual(H.toHijri({ y: 2024, m: 7, d: 7 }), { y: 1446, m: 1, d: 1 });
  assert.deepEqual(H.toHijri({ y: 2026, m: 2, d: 18 }), { y: 1447, m: 9, d: 1 });
  assert.deepEqual(H.toHijri({ y: 2026, m: 12, d: 25 }), { y: 1448, m: 7, d: 16 });
});

test('round trip for every day of 2026-2027', () => {
  let t = Date.UTC(2026, 0, 1);
  for (let i = 0; i < 730; i++, t += 86400000) {
    const x = new Date(t), g = { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() };
    assert.deepEqual(H.toGregorian(H.toHijri(g)), g);
    assert.deepEqual(H.toGregorian(H.toHijri(g, 'civil'), 'civil'), g);
  }
});

test('tabular calendar: 1 Muharram 1 AH is 16 July 622 (Julian) = 19 July 622 proleptic Gregorian', () => {
  assert.deepEqual(H._civil.fromJd(H._civil.toJd(1446, 1, 1)), { y: 1446, m: 1, d: 1 });
  const jd = H._civil.toJd(1, 1, 1);
  assert.equal(jd, 1948439.5);
});

test('moon-sighting adjustment shifts by days', () => {
  assert.deepEqual(H.toHijri({ y: 2026, m: 2, d: 18 }, 'umalqura', -1), { y: 1447, m: 8, d: 29 });
  assert.deepEqual(H.toGregorian({ y: 1447, m: 9, d: 1 }, 'umalqura', -1), { y: 2026, m: 2, d: 19 });
});

test('invalid hijri day returns null, month lengths are 29 or 30', () => {
  assert.equal(H.toGregorian({ y: 1447, m: 13, d: 1 }), null);
  for (let m = 1; m <= 12; m++) assert.ok([29, 30].includes(H.monthLength(1447, m)));
});

test('upcoming events are sorted and in the future', () => {
  const ev = H.upcoming({ y: 2026, m: 12, d: 25 }, 5);
  assert.equal(ev.length, 5);
  assert.equal(ev[0].en, "Isra' and Mi'raj");
  for (let i = 1; i < ev.length; i++) assert.ok(ev[i].days >= ev[i - 1].days);
  assert.ok(ev.some(e => e.en === 'First day of Ramadan'));
});
