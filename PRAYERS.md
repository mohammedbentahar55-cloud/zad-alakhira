# Morocco prayer time comparison

The Ministry's [timetable endpoint](https://www.habous.gov.ma/prieres/horaire_hijri_2.php?ville=58) returned HTTP 403 in this environment. These are historical comparisons to preserved Ministry output, not live certification. The app ships without timetables. Selecting a Moroccan city provides a Ministry link with the matching city ID. Users may enable direct lookup in مصدر المواقيت. This sends the city ID to the Ministry without GPS coordinates, referrer or credentials. Cross-origin access depends on Ministry policy. A blocked request, incompatible table, custom calculation method or manual offset leaves the calculated times labeled as estimates. A successful matching monthly table stays on the device for offline use. Disabling prayer lookup clears city prayer tables. The separate calendar cache is retained. The direct live route remains unconfirmed.

## Local time and Hijri dates

[The IANA 2026e Africa rules](https://github.com/eggert/tz/blob/2026e/africa) supply UTC transitions for Morocco from 2019. These include 15 February and 22 March 2026 at 02:00 UTC and the switch to UTC on 20 September at 01:00 UTC. The latter supersedes older forecasts of annual Ramadan changes. Recheck if legal rules change. Other zones and older dates use browser Intl. GPS near a supported Moroccan city selects Moroccan time even when the device uses another timezone. Elsewhere verify the device zone or choose manually.

The parser checks the city, Gregorian year, month, weekday, day sequence, Hijri ordinal, field order and six increasing times. A row differing from the calculation by more than 20 minutes at any event is excluded from prayer scheduling as a precaution against clock mismatch. This threshold is a software check only. Dates marked pending are excluded. The archived Casablanca table gives 21 Rabi II 1448 for 3 October 2026. The 12 October row awaits observation. Of 30 archived rows, 29 have numbered dates and 22 pass the prayer checks. The grid, date badges and occasion links share one calculation. Outlined numbers have an explicit Ministry table row. All other dates are labelled estimates. A timetable is not proof of an official moon-sighting announcement. No current Moroccan announcement could be verified.

Run `TZ=UTC node _review/clock.cjs` and repeat with Asia/Tokyo and America/Los_Angeles. The checks cover seven transitions, all 365 days of 2026 for 12 cities and summer examples for New York, Paris, Delhi and Sydney. All three runs produced identical timestamps. With the review server on 8772, run `python3 _review/prayers.py /path/to/pinned-repository` for the archive, blocked network, GPS, calendar, audio and offline checks. Playback tests use a silent local WAV in Chromium. Physical mobile delivery remains untested.

## Twelve-city check

Source: [schawki's unofficial transcription of Ministry schedules, pinned revision](https://github.com/schawki/habous-prayer-times-data/tree/5af96d5224661c2cfcdb63d058c012bb8b23d842/data/times). All dates from 6 October through 11 November 2026, inclusive. 444 city-days and 2,664 time comparisons. The app used its default city coordinates, Morocco preset 19°/17°, one-shadow Asr, Africa/Casablanca and zero manual adjustments. Signed minutes are app minus archived time. A negative result means the app was earlier.

| Event | Min | Max | Mean absolute minutes |
|---|---:|---:|---:|
| Fajr | 0 | +1 | 0.43 |
| Sunrise | +2 | +6 | 4.15 |
| Dhuhr | −6 | −4 | 5.05 |
| Asr | −1 | 0 | 0.76 |
| Maghrib | −7 | −3 | 5.09 |
| Isha | −1 | +1 | 0.12 |

| City | ID | Median differences in minutes, same order |
|---|---:|---|
| Rabat | 1 | 0, 3, −5, −1, −4, 0 |
| Casablanca | 58 | 0, 3, −5, −1, −5, 0 |
| Berrechid | 65 | 1, 4, −5, −1, −4, 0 |
| Settat | 61 | 0, 4, −5, −1, −5, 0 |
| Marrakech | 104 | 0, 5, −5, −1, −6, 0 |
| Fes | 81 | 0, 5, −5, −1, −6, 0 |
| Tangier | 14 | 1, 4, −5, −1, −5, 0 |
| Agadir | 117 | 1, 4, −5, −1, −5, 0 |
| Oujda | 31 | 0, 6, −5, −1, −6, 0 |
| Meknes | 99 | 0, 5, −5, −1, −6, 0 |
| Tetouan | 15 | 1, 5, −5, −1, −6, 0 |
| Laayoune | 156 | 0, 3, −5, −1, −4, 0 |

## Separate check against an archived Ministry HTML page

[Casablanca, city 58, captured 3 October 2026](https://github.com/schawki/habous-prayer-times-data/blob/5af96d5224661c2cfcdb63d058c012bb8b23d842/tests/fixtures/habous_58_2026-10-03.html) covers 13 September through 12 October. In the 23 rows from September 20 onward, errors ranged from −6 to +4 minutes. The seven earlier rows differed by **54 to 63 minutes**. The runtime's Casablanca timezone changed from UTC+1 to UTC+0 on September 20. The October capture may render earlier dates on a different clock basis. The archive alone cannot establish the official legal time for each prior day. The two samples overlap and must not be summed.

Do not infer a universal correction or guaranteed accuracy, especially for Ramadan. Verify official times locally before relying on them for worship or fasting. Under الموقع والحساب use the per-event adjustments (positive to delay, negative to advance), and verify the timezone. Run `node _review/prayer-check.cjs /path/to/pinned-repository` at the app root to repeat the comparison. Review new IANA releases when clock rules change.

## Optional adjusted approximation

The existing MA method stays selected for new Moroccan cities. The separate MAAdjusted option uses the same solar calculation with offsets in minutes for Fajr, sunrise, Dhuhr, Asr, Maghrib and Isha of 0, −4, +5, +1, +5 and 0 respectively. These are rounded corrections based on the historical comparison above. User offsets add to method adjustments. A validated Ministry table takes precedence with either Moroccan method when the user enables lookup and has no manual offsets.

Repeat the comparison with `node _review/prayer-check.cjs /path/to/pinned-repository --adjusted`. Across the same 444 city-days the signed ranges in minutes are 0…1, −2…2, −1…1, 0…1, −2…2 and −1…1. This is an in-sample comparison. There is no independent seasonal or Ramadan validation. Do not rely on this option as an official schedule or a guaranteed bound. Other methods now preserve their built-in adjustments when the settings form submits zeroes.

## National Hijri date updates

The app requests the fixed Ministry table for Casablanca (city 58) at startup, after reconnection and local date changes. While open it retries after one hour without a matching record, or six hours when covered. The public request omits cookies, referrer and user location. It requires HTTPS cross-origin read access. No proxy, subscription, scheduled hosting job or background delivery is assumed. An enabled prayer lookup can also supply dates. The browser stores month index, Gregorian start, numbered day count and city ID. The service worker caches the calculation code. A failed or inconsistent response leaves existing dates intact.

The parser uses published weekday and Gregorian day sequences, lunar headings, 29 or 30 numbered rows and a three-day plausibility check against the tabular civil epoch (19 July 622 Gregorian). Month starts must allow 29–30 day intervals. Uncovered months follow the tabular estimate adjusted to nearby recorded starts. Gaps between records are interpolated in whole days. These checks do not authenticate a separate sighting announcement. No live announcement feed has been verified, and a blocked Ministry request on first use leaves only estimated dates.

Run `python3 _review/hijri.py /path/to/pinned-repository` against the local review server on 8772. It replays the archived HTML as a mocked HTTPS response and checks offline display, 1,200 consecutive month lengths, occasion labels and malformed-response retention. This tests the software, not the authority of future dates.
