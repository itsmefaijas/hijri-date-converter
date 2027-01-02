# Hijri Date Converter

Convert dates between **Gregorian and Hijri** both ways, with **Umm al-Qura** (the official Saudi calendar) or the arithmetic (tabular) Islamic calendar. English and Arabic, works offline.

**Live demo:** https://itsmefaijas.github.io/hijri-date-converter/

- Today's date in both calendars, in English and Arabic
- Gregorian → Hijri and Hijri → Gregorian, with a check for months that have only 29 days
- Moon-sighting adjustment (−2 to +2 days) for countries such as Oman that start months by local sighting
- Expected dates for Ramadan, Eid al-Fitr, Day of Arafah, Eid al-Adha, Islamic New Year and more, with a countdown
- Month calendar with both dates in every square, in Gregorian or Hijri months, today and holy days marked, printable
- Age and date maths: your age in Gregorian and Hijri years, and the date N days before or after (for example 40 days)
- Expected Ramadan, Eid and other dates for any span of years, with a one-tap .ics file for your phone calendar
- One-tap copy of the Hijri date in five common formats, including Arabic digits
- Uses the browser's built-in `Intl` Umm al-Qura calendar; falls back to the tabular calendar if a browser lacks it

## Library

```js
const Hijri = require('./hijri.js');
Hijri.toHijri({ y: 2026, m: 2, d: 18 });          // { y: 1447, m: 9, d: 1 }
Hijri.toGregorian({ y: 1447, m: 12, d: 10 });     // { y: 2026, m: 5, d: 27 }
```

## Tests

```bash
node --test
```

Tests include known Umm al-Qura dates and a round trip of every day in 2026–2027 for both calendars.

## License

MIT © Faijas · AutoTechServe
