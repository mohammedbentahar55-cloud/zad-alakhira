# Morocco prayer time comparison

The Ministry's [timetable endpoint](https://www.habous.gov.ma/prieres/horaire_hijri_2.php?ville=58) returned HTTP 403 in this environment. These are historical comparisons to preserved Ministry output, not live certification. No timetables are redistributed or fetched by the app.

## Ten-city check

Source: [schawki's unofficial transcription of Ministry schedules, pinned revision](https://github.com/schawki/habous-prayer-times-data/tree/5af96d5224661c2cfcdb63d058c012bb8b23d842/data/times). All dates from 6 October through 11 November 2026, inclusive. 370 city-days and 2,220 time comparisons. The app used its default city coordinates, Morocco preset 19°/17°, one-shadow Asr, Africa/Casablanca and zero manual adjustments. Signed minutes are app minus archived time. A negative result means the app was earlier.

| Event | Min | Max | Mean absolute minutes |
|---|---:|---:|---:|
| Fajr | 0 | +1 | 0.41 |
| Sunrise | +2 | +6 | 4.18 |
| Dhuhr | −6 | −4 | 5.06 |
| Asr | −1 | 0 | 0.77 |
| Maghrib | −7 | −3 | 5.13 |
| Isha | −1 | +1 | 0.13 |

| City | ID | Median differences in minutes, same order |
|---|---:|---|
| Rabat | 1 | 0, 3, −5, −1, −4, 0 |
| Casablanca | 58 | 0, 3, −5, −1, −5, 0 |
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

Do not infer a universal correction or guaranteed accuracy, especially for Ramadan. Verify official times locally before relying on them for worship or fasting. Under الموقع والحساب use the per-event adjustments (positive to delay, negative to advance), and verify the timezone. No automatic seasonal correction beyond the device timezone database. Run `node _review/prayer-check.cjs /path/to/pinned-repository` at the app root to repeat the comparison. System timezone database changes may alter results.
