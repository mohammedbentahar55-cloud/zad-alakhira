# Sources and rights for the review build

## Quran

[Tanzil Project](https://tanzil.net/) • [terms](https://tanzil.net/docs/text_license) • [updates](https://tanzil.net/updates/).

Tanzil Quran Text. Copyright (C) 2007-2021 Tanzil Project. Creative Commons Attribution 3.0.

This copy of the Quran text is carefully produced, highly verified and continuously monitored by a group of specialists at Tanzil Project.

Permission is granted to copy and distribute verbatim copies of this text, but CHANGING IT IS NOT ALLOWED.

This Quran text can be used in any website or application, provided that its source (Tanzil Project) is clearly indicated, and a link is made to tanzil.net to enable users to keep track of changes.

This copyright notice shall be included in all verbatim copies of the text, and shall be reproduced appropriately in all works derived from or containing substantial portion of it.

The Arabic text and Arabic chapter names come via [Risan Bagja Pradana's Quran JSON snapshots](https://github.com/risan/quran-json/tree/main/data/tanzil). The [manifest](https://github.com/risan/quran-json/blob/main/data/meta/sources.json) hashes were compared before importing. The derived JSON arrangement is provided under [CC BY-SA 4.0](assets/cc-by-sa.txt), subject to Tanzil's verbatim terms for the underlying text. Verse strings are unchanged, including the initial basmala where present. Number decorations are separate UI. No translation or recitation is bundled. This section describes the Hafs edition.

- uthmani.json SHA-256 adaebb377c60eba1bab6ef652959c7a0b4ccb4d0ca42145945c14ecdbeb4b761
- chapters.json SHA-256 5b18adae945fcb6f9fbb865dd7dc596f89a63607a4e6617ca9e37f7f10d3386b

## Hisnul Muslim

Said ibn Ali ibn Wahf al-Qahtani, حصن المسلم. Arabic records from [Shariar Kazi / Dua Speed Reader Research Collective, 1.0.3](https://www.npmjs.com/package/@kazishariar/hisnul-muslim-data/v/1.0.3), declared [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Selected section, ID and Arabic fields only. Five introductory records and transliteration omitted. Text preserved as distributed. IDs identify the package records, not hadith numbers. The chapter title is the book reference. The package does not establish individual chain grades or supply complete hadith citations. Before release a qualified reviewer must check the wording, context, attribution, morning vs evening selections, and underlying book permissions. Do not release unverified material based solely on a package license.

The name and emotional situation indexes link directly to bundled Quran passages. They are editorial selections pending review. They do not claim to be an exhaustive list, tafsir, fatwa or clinical advice.

## Software and visual assets

- [Adhan JS 4.4.6](https://github.com/batoulapps/adhan-js), Batoul Apps, [MIT](assets/adhan.txt). Vendored UMD bundle. Spherical Qibla bearing to 21.4225241 N, 39.8261818 E. The custom Morocco calculation uses 19° and 17° as adjustable starting assumptions. No official government calendar is imported.
- Amiri and Tajawal via Fontsource, SIL OFL in assets/amiri.txt and assets/tajawal.txt. Lucide SVG subset under assets/lucide.txt.
- Logo and install icons from the owner's supplied ZIP. Original SVG landscape. No assets from other prayer apps.

## Optional Warsh text and verification status

[Qur'anpedia.net](https://quranpedia.net/) • [dump 4](https://api.quranpedia.net/dumps/mushafs-4.json.gz), version **2026-09-29**, via [Risan's snapshot](https://github.com/risan/quran-json/blob/main/data/quranpedia/warsh.json), SHA-256 f9d98e5089add2626479936ca48b8904508f208a5350855aa00ee8aa7b2b61aa. Arabic strings and Hafs mapping arrays preserved. The source metadata supplies the separate unnumbered opening basmala. The UI adds it before the first verse except in surah 9. No proprietary mushaf fonts, images, recordings or page layouts are bundled.

The [source manifest](https://github.com/risan/quran-json/blob/main/data/meta/sources.json) records permission to use inside apps and requires source credit, link and dump version for redistribution. The [upstream terms](https://api.quranpedia.net/dumps/LICENSE.md) also require keeping copies current via the changes feed. Direct access to these terms failed with HTTP 403 here. **Before release** confirm current terms, dump currency and a compatible updating arrangement. No automated feed runs in this app. Hash agreement proves fidelity to the recorded snapshot only. The 6,214 Warsh verse divisions are independent from Hafs. Direct evidence uses the source crosswalk, including both Warsh 2:253 and 2:254 for Hafs 2:255.

## Review record

- All 6,236 Hafs and 6,214 Warsh strings, 114 chapter names, and the Warsh-to-Hafs correspondence arrays were compared exactly to the checksum-pinned sources. Reproduce with `python3 _review/verify.py DIRECTORY` using the raw files named uthmani, chapters, warsh and hisn.tgz. The first two are in the Tanzil directory of the above repository.
- All 293 Hisn record IDs, section headings and Arabic fields matched the [npm tarball](https://registry.npmjs.org/@kazishariar/hisnul-muslim-data/-/hisnul-muslim-data-1.0.3.tgz), including its npm integrity digest and CC BY 4.0 declaration. This does not verify the publisher's authority over the book or authenticate each report. Both remain release blockers.
- The 71 names are selected directly from Quran passages, with references in data/index.json. This list is not asserted to be exhaustive. The spelling of a name as a heading may differ from its inflected or Uthmani form in context. The seven thematic selections likewise point to verses without generating religious advice. Human review of the selections, mappings, glyph rendering and religious accuracy is required before release.
- Prayer times use local estimates unless a matching Ministry timetable is available through optional lookup. The optional adjusted method uses rounded offsets from the autumn sample. See [the historical comparison](PRAYERS.md) for known differences. No data from that comparison is used as a religious ruling.

## Page reader and navigation data

The original responsive page frame, typography and controls use [Quran-Center quran-meta 7.1.0](https://www.npmjs.com/package/quran-meta/v/7.1.0) under its [MIT license](assets/quran-meta.txt). Each edition has its own one-based start IDs. The shipped arrays use PageList and JuzList excluding sentinels, and every fourth HizbQuarterList entry starting with the first actual quarter. Layout is reflowable. No copyrighted page scans, font packs, or original line art were copied. Line wrapping, ornamentation and number medallions are app-specific. The page mode does not claim to reproduce printed lines or a particular Moroccan print.

**Cross-checks.** The [reference snapshot](https://github.com/quran-center/quran-meta/tree/a7b9fd09792aa290b8c706c1310ff5a02c528842/examples/data-check/data) includes King Fahd Complex Hafs v2.0 and Warsh v2.1 exports. Both agree with the reader on all surah and verse numbers. The reader uses the following division conventions.

- Hafs follows Tanzil chapter metadata (SHA-256 above) for all 604 page starts, 30 juz and 60 hizb starts. The alternative Hafs v2.0 export assigns 56 verses to different pages and two verses to different juz. These conventions were not mixed.
- Warsh follows the King Fahd Complex Warsh v2.1 page ranges and juz assignments. The 60 hizb starts agree with the [published Warsh boundary table](https://github.com/quran-center/quran-meta/issues/56). Four verses span pages. The split offsets in divisions.json indicate where the continuation starts on pages 86, 318, 355 and 356. They were checked against the exact continuation strings in the Warsh export and the corresponding Hafs start references. No added or duplicated verse number appears at a break.
- Run `python3 _review/verify_layout.py DIRECTORY` with the pinned quran-meta checkout at DIRECTORY/qm and Tanzil chapters metadata at DIRECTORY/chapters. Use _review/verify.py to check exact source text including diacritics. The browser reader test reconstructs every verse from the rendered segments, compares it verbatim, and checks every numbered marker. Search uses separate in-memory keys, never substitutes text in the display. These comparisons do not establish scholarly approval or certify particular devices' font shaping.

## Draft review follow-up

The interface update leaves all five religious and division JSON files unchanged. The pinned file comparisons and index checks cover both Arabic editions, every chapter and verse number, page boundaries, crosswalks, 71 name references, 15 emotional guidance links and 293 Hisn records. Index checks establish that the referenced passages exist and are mapped. They do not authenticate a hadith or endorse a theological interpretation. The cached package metadata declares CC-BY-4.0 for the Hisn dataset. The underlying book rights, individual reports and extracted selections still require review. The Warsh dump license endpoint again returned HTTP 403 from the test environment. Confirm its current terms and update obligations before release. The approval record remains empty.
