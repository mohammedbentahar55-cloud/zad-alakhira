# zad-alakhira
زاد الآخرة - تطبيق إسلامي

## زادنا للآخرة • نسخة المراجعة

لا تنشر هذا الفرع مباشرة. لا يتضمن التطبيق العام حاليًا أي مادة دينية معتمدة. الصور والمواد في مجلد المراجعة للتدقيق فقط.

من داخل المجلد شغّل `python3 -m http.server 8080 --bind 127.0.0.1` ثم افتح:

- [الواجهة العامة المحلية](http://127.0.0.1:8080/)
- [معاينة المسودات المحلية](http://127.0.0.1:8080/?review) — المشاركة معطلة.
- [محرّر المسودات](http://127.0.0.1:8080/editor.html)

على آيفون افتح رابط الموقع الآمن في سفاري، ثم مشاركة ← إضافة إلى الشاشة الرئيسية. على أندرويد اختر تثبيت التطبيق من قائمة كروم. على الحاسوب استخدم زر التثبيت في كروم أو إيدج. افتح التطبيق مرة كاملة مع الاتصال. انتظر اكتمال التخزين قبل فصل الشبكة. قد يحذف النظام الملفات عند نقص المساحة.

## سير العمل من الهاتف

1. افتح editor.html من الموقع بعد اعتماده. اختر القسم، وأدخل النص ومصدره الدقيق، ثم انسخ المسودة. لا يحفظها المحرر بعد إغلاقه.
2. في فرع جديد على GitHub عدّل _review/drafts.json. ألصق المسودة قبل القوس الأخير مع فاصلة بين العناصر. افتح طلب مراجعة. المستودع عام، فلا تضع فيه معلومات خاصة.
3. يطابق مراجع بشري النص بالمصحف أو المصدر المعتمد ويتحقق من التخريج والمعنى والشرح والدليل والترخيص. عند تعذر ذلك تبقى المسودة معلّقة. راجع كل تعديل من جديد.
4. بعد الاعتماد فقط، انقل العنصر إلى catalog.json واضبط status على approved وأضف reviewedBy باسم المراجع و reviewedOn بتاريخ الاعتماد YYYY-MM-DD. لا تعتمد على هذه الحقول وحدها، فهي ليست تحققًا من هوية المراجِع. اطلب موافقة المالك قبل الدمج.
5. ارفع رقم النسخة في sw.js مع كل تغيير. أغلق جميع النوافذ ثم افتح التطبيق لتفعيل التحديث. للنشر بعد الموافقة فقط استخدم GitHub Pages من جذر الفرع الرئيسي. لا حاجة لبناء أو مفاتيح. لا تُفعّل أي خدمة مدفوعة.
6. ضع الروابط الرسمية الآمنة في channels.json. لدعم مادة مرخّصة أضف مسارًا مثل media/story.mp3 أو media/story.mp4 أو media/book.pdf إلى حقل audio أو video أو book. استخدم أسماء لاتينية بلا مسافات. تحقق من الحقوق وخلو الصوت من الموسيقى وأرفق النص في body. التنزيل يحفظ الملف في ملفات الجهاز. لا توجد ملفات وسائط أو كتب مضمّنة الآن.

## الخصوصية

المذكرات والمهام والتفضيلات محلية وغير مشفرة. مسح بيانات الموقع يزيلها. تطبيقات النطاق نفسه تشترك في أصل التخزين على GitHub Pages. تجنّب الأجهزة المشتركة والبيانات الحساسة. لا توجد تحليلات أو حسابات. التذكيرات تعتمد على عمل الصفحة وقد تتأخر في الخلفية. تاريخ أم القرى المعروض تقديري حسب المتصفح.

## Engineering notes

- Static HTML/CSS/JS. Relative paths support /zad-alakhira/. Original app.js, style.css, icon.svg and README.txt remain as legacy references. The old saved IDs are preserved, and only matching approved records can appear. The ZIP supplied the unchanged logo and PNG icons. Local fonts are Amiri and Tajawal via Fontsource. Lucide symbols and licenses are in assets/.
- Draft text was extracted from [quran-json 3.1.2](https://cdn.jsdelivr.net/npm/quran-json@3.1.2/dist/quran.json), [Arabic Sahih al-Bukhari](https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-bukhari.json), and checked against [Ibn Kathir](https://github.com/spa5k/tafsir_api/tree/main/tafsir/ar-tafsir-ibn-kathir) for 94:5–8, 42:19 and 59:23. See each draft for passage IDs. Editorial questions, explanations, labels and selections require independent review. Verify text edition and reuse rights before release. No automatic publication. Keep draft files outside the released catalog. An underscore directory is not a security boundary.
- Use unique alphanumeric IDs, an array of section keys from zad.js, title, body, note, source and HTTPS url. For quizzes supply choices and zero-based answer. For heart supply space-separated tags. For daily rotation use short verses under 85 characters with a reflection. Never include personal notes in content files.
- Test locally from the parent directory at /zad-alakhira/. Check keyboard focus, 320–1370 px widths and largest text. In ?review open a verse, save it, search without diacritics, answer a quiz and increment the counter. Change a checklist and journal entry, reload and test another date. After worker activation reload once online then switch offline and reopen saved items. Verify / without ?review excludes drafts. Check manifest and worker scope, test updates with existing tabs closed and run device install tests before release.
