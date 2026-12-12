const main = $("main");
const icon = (n) =>
  `<svg aria-hidden="true"><use href="assets/icons.svg#${n}"/></svg>`;
const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const link = (k, n, i, c = "") =>
  `<a class="${c}" href="#${k}">${i ? icon(i) : ""}${n}</a>`;
const btn = (k, n, i = "check", c = "") =>
  `<button type="button" data-do="${k}" class="${c}">${icon(i)}${n}</button>`;
const num = (n) => n.toLocaleString("ar-EG", { useGrouping: false });
const row = (s) => '<div class="row">' + s + "</div>";
const normalize = (t) =>
  t
    .normalize("NFD")
    .replace(/[\p{M}ـ]/gu, "")
    .replaceAll("ٱ", "ا")
    .replaceAll("ى", "ي")
    .trim();
const pages = {
  home: ["الرئيسية", "house"],
  quran: ["القرآن الكريم", "book-open"],
  prayer: ["الصلاة", "clock-3"],
  adhkar: ["الأذكار", "sunrise"],
  more: ["المزيد", "layout-grid"],
  plan: ["ختمتي", "book-marked"],
  qibla: ["اتجاه القبلة", "compass"],
  counter: ["المسبحة", "circle-dot"],
  hisn: ["حصن المسلم", "hand-heart"],
  names: ["أسماء الله الحسنى", "flower-2"],
  heart: ["دواء القلوب", "heart-pulse"],
  calendar: ["التقويم الهجري", "calendar-days"],
  daily: ["زادي اليومي", "list-checks"],
  alerts: ["التذكيرات", "bell"],
  install: ["دليل التثبيت", "download"],
  settings: ["الإعدادات", "settings"],
  saved: ["علامات القراءة", "bookmark"],
  read: ["المصحف", "book-open"],
  location: ["الموقع والحساب", "map-pin"],
  morning: ["أذكار الصباح", "sunrise"],
  evening: ["أذكار المساء", "sunset"],
};
let chapters = [],
  all = [],
  hisn = [],
  guide = {},
  route,
  arg,
  part,
  observer,
  day = date(),
  shown = date(),
  next,
  month = date(),
  watch = 0;
const tools = [
  "morning",
  "evening",
  "qibla",
  "counter",
  "hisn",
  "names",
  "heart",
  "calendar",
  "daily",
  "alerts",
];
function grid(keys) {
  return (
    '<div class="grid">' +
    keys
      .map(
        (k) =>
          `<a href="#${k}" class="${k}"><i>${icon(pages[k][1])}</i>${pages[k][0]}</a>`,
      )
      .join("") +
    "</div>"
  );
}
function position() {
  const ref = get(editionKey("position"), "1:1");
  return globalId(ref) ? ref : "1:1";
}
function bookmarks() {
  const refs = get(editionKey("marks"), []);
  return Array.isArray(refs) ? refs.filter((r) => globalId(r)) : [];
}
const address = (r) => "read/" + r.replace(":", "/");
function label(r) {
  const [s, v] = r.split(":");
  return chapters[s - 1]?.name + " • الآية " + num(+v);
}
function passage(ref) {
  const [s, v] = ref.split(":").map(Number);
  if (edition === "hafs") return excerpt(ref);
  return warsh.surahs[s - 1]
    .flatMap((x, i) => (x.hafs.includes(v) ? [excerpt(s + ":" + (i + 1))] : []))
    .join("");
}
function excerpt(r) {
  const [s, v] = r.split(":");
  return `<blockquote>${chapters[s - 1].verses[v - 1]}</blockquote>${link(address(r), label(r), "book-open", "source")}`;
}
function strip(s) {
  return (
    '<div class="strip">' +
    times(s)
      .map(
        ({ k, t, i }) =>
          `<div class="${+next?.t === +t ? "highlight" : ""}">${icon(signs[i])}${prayers[k]}<strong dir="ltr">${clock(t)}</strong>${isFinite(+t) && date(t) !== s ? "<small>" + (date(t) > s ? "اليوم التالي" : "اليوم السابق") + "</small>" : ""}</div>`,
      )
      .join("") +
    "</div>"
  );
}
// Scene changes are decorative. They never determine prayer times.
function sceneAt(now, events) {
  const [fajr, rise, , , set, isha] = events.map((e) => +e.t);
  if (![fajr, rise, set, isha].every(Number.isFinite)) return "day";
  if (+now < fajr || +now >= isha) return "night";
  if (+now < rise) return "fajr";
  if (+now < rise + 45 * 60000) return "sunrise";
  return +now >= set - 30 * 60000 ? "sunset" : "day";
}
let sceneEvents = [];
function home() {
  const today = date(),
    plan = activePlan(),
    saved = get(editionKey("position"), null);

  sceneEvents = times(today);
  const pending = plan ? schedule(plan, today) : null;
  const percent = plan
    ? pending.pending.length
      ? Math.min(99, Math.round((100 * plan.done.length) / plan.days))
      : 100
    : 0;
  const editionName = edition === "warsh" ? "ورش" : "حفص";
  const start = chapters.length ? (saved ? resume() : address("1:1")) : "quran";
  return `<section class="hero" data-scene="${sceneAt(new Date(), sceneEvents)}">
 <div class="landscape" aria-hidden="true"></div>
 ${row(link("location", esc(cfg.city), "map-pin", "city") + link("calendar", dateBadge(today, true), null, "homeDate"))}
 <div class="timeLine">${liveTime()}<small>${next?.official ? "جدول الوزارة" : "تقديري"}</small></div>
 <h1>${next ? prayers[next.k] + (date(next.t) !== today ? " غدًا" : "") + " <bdi>" + clock(next.t) + "</bdi>" : "المواقيت غير متاحة"}</h1>
 ${next ? '<div class="remaining">متبقّي <bdi id="left">' + duration(next.t - Date.now()) + "</bdi></div>" : ""}
 ${link("prayer", "مواقيت الصلاة", "clock-3", "prayerLink")}</section>
 ${strip(today)}
 <div class="readHub">
 <div class="continue">${link(start, !chapters.length ? "القرآن الكريم" : saved ? "متابعة القراءة" : "ابدأ القراءة", "book-open", "primary")}<small>${chapters.length ? editionName + " • " + label(position()) : "بانتظار المراجعة"}</small></div>
 <a class="planLink" href="#plan"><div class="miniRing" style="--done:${percent}%">${plan ? num(percent) + "٪" : icon("book-marked")}</div>
 <div>ختمتي<small>${plan ? num(plan.done.length) + " من " + num(plan.days) + " وردًا" + (pending.missed.length ? " • " + num(pending.missed.length) + " فائت" : "") : "أنشئ خطة الختم"}</small></div></a>
 </div>
 <div class="toolHeading"><h2>أدواتي اليومية</h2>${link("saved", "علاماتي", "bookmark")}</div>${grid(tools)}
 <small>${ministryDay(today) ? "جدول الوزارة" : "الأوقات تقديرية"} • ${esc(cfg.city)} • ${esc(zoneLabel())}. اضغط على اسم الموقع لتغييره.</small>`;
}
function searchList(items) {
  return (
    '<input type="search" id="filter" aria-label="بحث" placeholder="بحث…"><div id="results">' +
    items.join("") +
    '</div><p id="emptySearch" role="status" hidden>لا توجد نتائج مطابقة</p>'
  );
}
function reader() {
  const s = +arg,
    c = chapters[s - 1];
  const p = activePlan(),
    dayIndex = location.hash.split("/")[3];
  const limited = currentPortion(p, dayIndex);
  const [start, end] = limited ? portion(+dayIndex, p.days) : ["1:1", "114:6"];
  const [startS, startV] = start.split(":").map(Number),
    [endS, endV] = end.split(":").map(Number);
  const lo = s === startS ? startV : 1,
    hi = s === endS ? endV : c?.verses.length;
  const suffix = limited ? "/" + dayIndex : "";
  if (!c || s < startS || s > endS) return "السورة غير متاحة";
  const marks = bookmarks();
  return `<div class="toolbar">${link("quran", "السور", "layout-grid")}${link("saved", "العلامات", "bookmark")}<label>الآية <select id="jump">${c.verses.map((_, i) => (i + 1 < lo || i + 1 > hi ? "" : `<option value="${i + 1}" ${i + 1 === +part ? "selected" : ""}>${num(i + 1)}</option>`)).join("")}</select></label></div>
 ${limited ? link("plan/" + dayIndex, "ورد " + p.dates[+dayIndex] + " • إلى " + label(end), "book-marked") : ""}${source}<small>اضغط على علامة الآية لحفظها. يُحفظ موضع القراءة تلقائيًا.</small>
 ${c.verses.map((v, i) => (i + 1 < lo || i + 1 > hi ? "" : `<section id="a${i + 1}" class="ayah"><p>${edition === "warsh" && i === 0 && s !== 9 ? '<strong class="basmala">' + warsh.bismillah + "</strong>" : ""}${clipped(v, limited ? globalId(s + ":" + (i + 1)) : 0, limited)}${limited?.until && s === endS && i + 1 === endV ? "" : " ﴿" + num(i + 1) + "﴾"}</p><button data-do="mark:${s}:${i + 1}" aria-label="حفظ الآية ${i + 1}" aria-pressed="${marks.includes(s + ":" + (i + 1))}">${icon("bookmark")}</button></section>`)).join("")}
 ${row((s > startS ? link("read/" + (s - 1) + "/" + (s - 1 === startS ? startV : 1) + suffix, "السورة السابقة", "arrow-right") : "") + (s < endS ? link("read/" + (s + 1) + "/1" + suffix, "السورة التالية", "chevron-left") : limited ? link("plan/" + dayIndex, "العودة لإتمام الورد", "check", "primary") : ""))}`;
}
function track() {
  observer?.disconnect();
  const target = $("#a" + (+part || 1)) || $(".ayah");
  if (!target) return;
  if (target === $(".ayah")) $(".readingBar").scrollIntoView();
  else target.scrollIntoView();
  const record = (el) => {
    rememberReading(arg + ":" + el.id.slice(1));
    $("#jump").value = el.id.slice(1);
  };
  record(target);
  // Near the bottom scrollIntoView is clamped. Don't let a neighbouring
  // verse in the initial observer frame replace the requested reference.
  readingY = scrollY;
  observer = new IntersectionObserver(
    (entries) => {
      if (Math.abs(scrollY - readingY) < 5) return;
      readingY = scrollY;
      const el = entries.find((e) => e.isIntersecting);
      if (el && el.target.isConnected) record(el.target);
    },
    { rootMargin: "-115px 0px -" + Math.max(0, innerHeight - 145) + "px 0px" },
  );
  document.querySelectorAll(".ayah").forEach((e) => observer.observe(e));
}
const place = () =>
  link("location", esc(cfg.city) + " • " + esc(zoneLabel()), "map-pin", "item");
const warning =
  "<p>المواقيت المحسوبة تقريبية. راجع الجهة المحلية قبل الصلاة والصيام، خاصة عند تغيير الساعة. قد تتعذر الحسابات قرب القطبين.</p>";
function sourcePanel(s) {
  const id = ministryId(),
    record = ministryDay(s);
  return `<section class="prayerSource"><strong>${record ? "جدول وزارة الأوقاف • نسخة محلية" : "مواقيت تقديرية • " + esc(methods[cfg.method])}</strong>

 ${
   cfg.zone === morocco
     ? `<a class="source" target="_blank" rel="noreferrer" href="${ministryUrl(id)}">المرجع الرسمي • وزارة الأوقاف ${id ? " • " + esc(cfg.city) : ""} ↗</a>
 ${
   id
     ? `<details><summary>مصدر المواقيت</summary><label class="item"><input id="habous" type="checkbox" ${get("habous", false) ? "checked" : ""}>تفضيل جدول الوزارة عند توفره</label>
 <small>عند التفعيل يتصل التطبيق بموقع الوزارة برقم المدينة فقط دون إحداثياتك. يتطلب إحدى طريقتي المغرب دون تعديل يدوي. قد يحجب المتصفح الاتصال فتظهر التقديرات. يمكنك فتح الرابط مباشرة للمقارنة.</small>
 ${get("habous", false) ? btn("sync", "تحديث الجدول", "rotate-ccw") : ""}</details>`
     : "<small>اختر مدينة مغربية لمراجعة جدولها.</small>"
 }`
     : ""
 }</section>`;
}
function liveTime() {
  return `<span>الساعة الآن • <bdi id="now">${clock(new Date(), true)}</bdi></span>`;
}
function prayerHero() {
  return `<section class="prayerHero">${row(liveTime() + "<small>" + esc(zoneLabel()) + "</small>")}
 ${
   next
     ? `<h2>${prayers[next.k]} ${date(next.t) !== date() ? "غدًا" : ""} <bdi>${clock(next.t)}</bdi></h2>
 <div>متبقّي <bdi id="left">${duration(next.t - Date.now())}</bdi> • ${next.official ? "جدول الوزارة" : "تقديري"}</div>`
     : "المواقيت غير متاحة"
 }</section>`;
}
function locationForm() {
  return (
    btn("gps", "تحديد موقعي الآن", "locate-fixed") +
    `<p id="geoNote" role="status">لا يُحفظ الموقع إلا عند التأكيد. أعد تحديده عند السفر أو اختر مدينة يدويًا.</p>
 <label>مدينة مغربية<select id="cities"><option value="">اختر مدينة</option>${Object.keys(
   cities,
 )
   .map(
     (c) =>
       "<option" + (c === cfg.city ? " selected" : "") + ">" + c + "</option>",
   )
   .join("")}</select></label>
 <form id="geo"><label class="item" id="cityOpt" ${ministryId() ? "" : "hidden"}><input name="preferMinistry" type="checkbox" ${get("habous", false) ? "checked" : ""}>تفضيل جدول وزارة الأوقاف عند توفره</label>
 <small id="cityPrivacy" ${ministryId() ? "" : "hidden"}>يتصل بموقع الوزارة برقم المدينة فقط دون إحداثياتك. إذا تعذّر التحقق من الجدول تظهر التقديرات.</small>
 <div class="two">${["lat", "lon"].map((k, i) => `<label>${i ? "خط الطول" : "خط العرض"}<input dir="ltr" type="number" step="any" min="-${i ? 180 : 90}" max="${i ? 180 : 90}" required name="${k}" value="${cfg[k]}"></label>`).join("")}</div>
 <label>المنطقة الزمنية<select name="zone" required>${[...new Set([morocco, cfg.zone, Intl.DateTimeFormat().resolvedOptions().timeZone, "UTC", ...(Intl.supportedValuesOf?.("timeZone") || [])])].map((z) => `<option value="${esc(z)}" ${cfg.zone === z ? "selected" : ""}>${esc(zoneLabel(z))}</option>`).join("")}</select></label>
 <small>يتبع توقيت المغرب تغييرات الساعة تلقائيًا. خارج المغرب اختر المنطقة المطابقة لإحداثياتك.</small>
 <label>طريقة الحساب<select name="method">${Object.entries(methods)
   .map(
     ([k, t]) =>
       `<option value="${k}" ${cfg.method === k ? "selected" : ""}>${t}</option>`,
   )
   .join("")}</select></label>
 <details><summary>كيف تُحسب المواقيت؟</summary><p>يعتمد الخياران المغربيان زاويتي ١٩° للفجر و١٧° للعشاء. التقريب المعدّل اختياري ويقدّم الشروق ٤ دقائق ويؤخّر الظهر والمغرب ٥ دقائق والعصر دقيقة، وفق مقارنة بأرشيف خريف ٢٠٢٦. لم يُختبر في رمضان. تحقّق من الجدول الرسمي قبل الصيام.</p></details>
 <p>التعديل بالدقائق • الموجب للتأخير والسالب للتقديم</p>
 <div class="two">${Object.entries(prayers)
   .map(
     ([k, n]) =>
       `<label>${n}<input type="number" name="${k}" min="-60" max="60" value="${cfg.offsets[k] || 0}" required></label>`,
   )
   .join("")}</div>
 <button class="primary">حفظ المواقيت</button></form>${warning}`
  );
}
function qibla() {
  const angle = adhan.Qibla(coords());
  return (
    place() +
    `<h2>القبلة • ${angle.toFixed(1)}° من الشمال الحقيقي</h2>
 <div class="dial"><div id="north">ش</div><div id="needle" style="transform:rotate(${angle}deg)">↑</div></div>
 <p id="status" role="status">اتجاه ثابت • وجّه أعلى الشاشة شمالًا.</p>
 ${btn("compass", "تشغيل البوصلة", "compass")}
 <p>ضع الهاتف أفقيًا في الوضع الرأسي بعيدًا عن المعادن والمغناطيس. قد يتطلب آيفون إذن الحركة، وقد لا يوفّر أندرويد اتجاهًا مطلقًا. قد يعتمد المستشعر على الشمال المغناطيسي وتتأثر الدقّة بالمعايرة. تحقّق من علامة محلية موثوقة.</p>`
  );
}
let compassSession = 0;
function heading(e) {
  if (route !== "qibla") return;
  const h =
    Number.isFinite(e.webkitCompassHeading) &&
    e.webkitCompassHeading >= 0 &&
    !(e.webkitCompassAccuracy < 0)
      ? e.webkitCompassHeading
      : e.absolute && Number.isFinite(e.alpha)
        ? 360 - e.alpha
        : null;
  if (h === null) return;
  clearTimeout(watch);
  $("#needle").style.transform =
    "rotate(" + (adhan.Qibla(coords()) - h) + "deg)";
  $("#north").style.transform = "rotate(" + -h + "deg)";
  $("#status").textContent =
    "قراءة تقريبية • اتجاه الجهاز " + Math.round(h % 360) + "°";
}
async function compass() {
  const request = ++compassSession;
  try {
    const D = window.DeviceOrientationEvent;
    if (
      !D ||
      (D.requestPermission && (await D.requestPermission()) !== "granted")
    )
      throw Error();
    if (route !== "qibla" || request !== compassSession) return;
    $("#status").textContent = "انتظار قراءة البوصلة…";
    clearTimeout(watch);
    watch = setTimeout(() => {
      if (route === "qibla")
        $("#status").textContent =
          "لا توجد قراءة مطلقة. استخدم الزاوية الثابتة.";
    }, 5000);
    for (const type of ["deviceorientationabsolute", "deviceorientation"])
      window.addEventListener(type, heading);
  } catch {
    if (request === compassSession) toast("البوصلة غير متاحة أو لم يُمنح الإذن");
  }
}
function alerts() {
  const a = get("alerts", {});
  return `<form id="alerts"><label class="item"><input type="checkbox" name="prayer" ${a.prayer ? "checked" : ""}>الصّلوات الخمس</label>
 <details ${a.audio ? "open" : ""}><summary>الأذان الصوتي</summary><label>تسجيل أذان من جهازك<input type="file" id="callFile" accept="audio/*"></label>
 <small>حتى ١٥ ميغابايت • يُحفظ محليًا. جرّب الصوت قبل التفعيل. قد يمنع المتصفح التشغيل التلقائي حتى مع الإذن.</small>
 ${row(btn("playCall", "تجربة الصوت", "bell") + btn("removeCall", "حذف الملف", "x"))}
 <label class="item"><input type="checkbox" name="audio" ${a.audio ? "checked" : ""}>تشغيل الأذان عند الصلوات الخمس مع التذكير</label></details>
 ${["morning", "evening"].map((k) => `<label>${pages[k][0]}<input type="time" name="${k}" value="${esc(a[k] || "")}"></label>`).join("")}
 <small>المنطقة • ${esc(zoneLabel())}. اترك الوقت فارغًا لإلغاء التذكير.</small>
 ${row('<button class="primary">حفظ التذكيرات</button>' + btn("mute", "إيقاف الكل", "x"))}</form>
 <p>يعمل التنبيه داخل التطبيق أثناء تشغيل الصفحة فقط. إغلاقها أو قفل الشاشة أو تقييد البطارية في أندرويد أو آيفون قد يمنع التنبيه. إشعارات النظام تحتاج دعم المتصفح والإذن، وعلى آيفون قد تتطلب تثبيت التطبيق على الشاشة الرئيسية. لا يوجد دفع من خادم أو ضمان للتشغيل في الخلفية.</p>`;
}
const habits = [
  "قراءة القرآن",
  "الصلاة",
  "الأذكار",
  "الصدقة",
  "الاستغفار",
  "صلة الرحم",
];
function daily() {
  const done = get("tasks" + day, []);
  return (
    `<label>التاريخ<input type="date" id="day" max="${date()}" value="${day}"></label><p role="status">أنجزت ${num(done.length)} من ${num(habits.length)}</p><progress aria-label="الأعمال المنجزة" max="6" value="${done.length}"></progress>` +
    habits
      .map(
        (n, i) =>
          `<label class="item"><input type="checkbox" value="${i}" ${done.includes(i) ? "checked" : ""}>${n}</label>`,
      )
      .join("")
  );
}
function adhkar() {
  const ids = guide[route];
  return (
    "<small>مختارات من حصن المسلم • باب أذكار الصباح والمساء</small>" +
    hisn
      .filter((x) => ids.includes(x.id))
      .map((x) => {
        const k = route + date() + x.id;
        return `<section class="dhikr"><blockquote>${esc(x.text)}</blockquote>${btn("dhikr:" + k, "عدد التكرارات • " + num(get(k, 0)), "plus")}${btn("clear:" + k, "تصفير", "rotate-ccw")}</section>`;
      })
      .join("")
  );
}
function page() {
  if (
    !chapters.length &&
    [
      "quran",
      "plan",
      "adhkar",
      "hisn",
      "morning",
      "evening",
      "read",
      "names",
      "heart",
      "saved",
    ].includes(route)
  )
    return "المجموعة قيد المراجعة قبل إصدارها.";
  switch (route) {
    case "prayer": {
      const s =
        /^\d{4}-\d\d-\d\d$/.test(arg) && isFinite(Date.parse(arg))
          ? arg
          : date();
      return (
        place() +
        prayerHero() +
        `<label>جدول الصلاة<input id="when" type="date" value="${s}"></label><div class="hijriSlot">${dateBadge(s, true)}</div>` +
        strip(s) +
        sourcePanel(s) +
        row(
          link("location", "ضبط المواقيت", "settings") +
            link("alerts", "التذكيرات", "bell"),
        ) +
        warning
      );
    }
    case "location":
      return locationForm();
    case "qibla":
      return qibla();
    case "calendar":
      return calendar();
    case "alerts":
      return alerts();
    case "daily":
      return daily();
    case "more":
      return searchList(
        [
          "quran",
          "plan",
          "saved",
          "prayer",
          ...tools,
          "install",
          "settings",
        ].map((k) => link(k, ...pages[k], "item")),
      );
    case "adhkar":
      return grid(["morning", "evening", "hisn", "counter", "names"]);
    case "morning":
    case "evening":
      return adhkar();
    case "hisn":
      return (
        "<p>حصن المسلم • سعيد بن علي بن وهف القحطاني. مرجع كل نص بابه في الكتاب، ولم تُضف أحكام على الأسانيد.</p>" +
        searchList(
          [...new Set(hisn.map((x) => x.section))].map(
            (n) =>
              `<details><summary>${esc(n)}</summary>${hisn
                .filter((x) => x.section === n)
                .map((x) => "<blockquote>" + esc(x.text) + "</blockquote>")
                .join("")}</details>`,
          ),
        )
      );
    case "names":
      return (
        "<p>٧١ اسمًا مع أدلتها من القرآن. اضغط على الاسم لقراءة الدليل.</p>" +
        searchList(
          Object.entries(guide.names).map(
            ([n, r]) =>
              "<details><summary>" +
              n +
              "</summary>" +
              passage(r) +
              "</details>",
          ),
        ) +
        source
      );
    case "heart":
      return (
        "<small>آيات للتدبّر حسب حالتك، ولا تغني عن الرعاية المتخصصة.</small>" +
        Object.entries(guide.heart)
          .map(
            ([n, refs]) =>
              "<details><summary>" +
              n +
              "</summary>" +
              refs.map(passage).join("") +
              "</details>",
          )
          .join("") +
        source
      );
    case "quran":
      return (
        editions() +
        row(
          link(
            resume(),
            "متابعة • " + label(position()),
            "book-open",
            "primary",
          ) +
            link("saved", "العلامات", "bookmark") +
            link("plan", "ختمتي", "book-marked"),
        ) +
        source +
        directory()
      );
    case "read":
      return controls() + (isPage() ? pageReader() : reader());
    case "saved":
      return (
        editions() +
        (bookmarks()
          .map((r) => link(address(r), label(r), "bookmark", "item"))
          .join("") || "لم تحفظ أي علامة بعد.")
      );
    case "plan":
      return planner();
    case "counter":
      return (
        `<button id="count" data-do="count"><span aria-live="polite">${num(get("count" + date(), 0))}</span>اضغط للتسبيح</button>` +
        row(
          btn("undoCount", "تراجع", "arrow-right") +
            btn("reset", "تصفير عداد اليوم", "rotate-ccw"),
        )
      );
    case "install":
      return installation();
    case "settings":
      return (
        editions() +
        link("install", "دليل التثبيت", "download", "item") +
        row(
          link("location", "الموقع والحساب", "map-pin") +
            link("alerts", "التذكيرات", "bell"),
        ) +
        `<label>حجم الخط<input id="size" type="range" min="16" max="26" value="${get("size", 18)}"></label>${btn("dark", "تبديل الوضع الليلي", "moon-star")}<h2>التثبيت والخصوصية</h2><p>على آيفون افتح سفاري ثم مشاركة وإضافة إلى الشاشة الرئيسية. على أندرويد اختر التثبيت من قائمة كروم، وعلى الحاسوب من شريط العنوان. بعد اكتمال التنزيل الأول يمكنك استخدام التطبيق بلا اتصال. البيانات محلية وغير مشفرة، وقد تُفقد عند مسح بيانات الموقع.</p><h2>المصادر</h2>${source}<p>حصن المسلم • بيانات Dua Speed Reader، بترخيص CC BY 4.0. الحسابات بواسطة Adhan من Batoul Apps.</p><a href="SOURCES.md">التراخيص والمراجع</a>`
      );
    default:
      return grid(tools);
  }
}
function render() {
  compassSession++;
  observer?.disconnect();
  clearTimeout(watch);
  for (const type of ["deviceorientationabsolute", "deviceorientation"])
    window.removeEventListener(type, heading);
  [route, arg, part] = (location.hash.slice(1) || "home").split("/");
  // A malformed or stale deep link must not overwrite the saved reading position.
  if (!Object.hasOwn(pages, route)) route = "home";
  if (route === "read" && chapters.length) {
    const index = location.hash.split("/")[3],
      ref = arg + ":" + part,
      id = globalId(ref);
    const r = index ? currentPortion(activePlan(), index) : null;
    if (!id || (index && (!r || id < r.lo || id > r.hi))) {
      route = index ? "plan" : "quran";
      arg = part = undefined;
      history.replaceState(null, "", "#" + route);
    }
  }
  if (
    route === "prayer" &&
    arg &&
    (!/^\d{4}-\d\d-\d\d$/.test(arg) ||
      !Number.isFinite(Date.parse(arg)) ||
      shift(arg, 0) !== arg)
  )
    arg = undefined;
  next = upcoming();
  if (["home", "prayer", "calendar"].includes(route)) syncMinistry();
  const title =
    route === "read" && chapters[+arg - 1]
      ? "سورة " + chapters[+arg - 1].name
      : pages[route]?.[0] || "زادنا للآخرة";
  const parent =
    {
      read: "quran",
      saved: "quran",
      plan: "quran",
      location: "prayer",
      morning: "adhkar",
      evening: "adhkar",
      hisn: "adhkar",
      counter: "adhkar",
    }[route] || route;
  const section = Object.keys(pages).slice(0, 5).includes(parent)
    ? parent
    : "more";
  $("nav").innerHTML = Object.keys(pages)
    .slice(0, 5)
    .map((k) => link(k, ...pages[k], section === k ? "active" : ""))
    .join("");
  $("nav .active")?.setAttribute(
    "aria-current",
    section === route ? "page" : "location",
  );
  $("#tools").innerHTML =
    link("alerts", "<span>التذكيرات</span>", "bell") +
    link("settings", "<span>الإعدادات</span>", "settings");
  main.dataset.route = route;
  main.innerHTML =
    (route === "home"
      ? home()
      : `<article class="${route === "plan" ? "planScreen" : route === "read" ? (isPage() ? "reader paged" : "reader") : ""}">${link("home", "الرئيسية", "arrow-right")}<h1>${title}</h1>${page()}</article>`) +
    (review
      ? '<small class="review">معاينة محلية • البيانات بانتظار المراجعة البشرية</small>'
      : "");
  document.title = title + " | زادنا للآخرة";
  main.focus();
  scrollTo(0, 0);
  if (route === "read" && chapters.length) isPage() ? trackPage() : track();
  else if (document.body.classList.contains("focused")) focusRead(false);
  if (route === "install") cacheStatus();
}
function theme() {
  document.documentElement.style.setProperty(
    "--scriptSize",
    get("readerSize", 31) + "px",
  );
  document.documentElement.style.fontSize = get("size", 18) + "px";
  document.body.classList.toggle("dark", get("dark", false));
}
let geoRequest = 0;
function cityControls() {
  $("#cityOpt").hidden = $("#cityPrivacy").hidden = !$("#cities").value;
}
function preferMinistry(on) {
  save("habous", on);
  if (!on)
    for (const id of Object.values(cityIds))
      localStorage.removeItem("zad:table" + id);
}
function locate() {
  const form = $("#geo"),
    note = $("#geoNote"),
    select = $("#cities"),
    request = ++geoRequest;
  const current = () => form.isConnected && request === geoRequest;
  const fail = (error) => {
    if (!current()) return;
    note.textContent =
      (error?.code === 1 ? "لم يُمنح إذن الموقع." : "تعذّر تحديد الموقع.") +
      " اختر مدينة أو أدخل الإحداثيات يدويًا.";
    select.focus();
  };
  if (!navigator.geolocation) return fail();
  note.textContent = "جارٍ تحديد الموقع… يمكنك اختيار المدينة يدويًا.";
  navigator.geolocation.getCurrentPosition(
    ({ coords: c }) => {
      if (!current()) return;
      const f = form.elements,
        near = nearestCity(c.latitude, c.longitude);
      f.lat.value = c.latitude.toFixed(5);
      f.lon.value = c.longitude.toFixed(5);
      f.zone.value = near
        ? morocco
        : Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
      f.method.value = f.zone.value === morocco ? "MA" : "MuslimWorldLeague";
      form.dataset.near = near || "";
      form.dataset.gps = "yes";
      select.value = "";
      cityControls();
      note.textContent =
        (near ? "بالقرب من " + near + " • " : "") +
        "تحقق من المنطقة الزمنية ثم احفظ الإحداثيات.";
      if (near) {
        note.append(" أو اختر المدينة للاستفادة من جدول الوزارة. ");
        const choose = document.createElement("button");
        choose.type = "button";
        choose.id = "nearCity";
        choose.textContent = "اختيار " + near;
        choose.onclick = () => {
          select.value = near;
          select.dispatchEvent(new Event("change", { bubbles: true }));
        };
        note.append(choose);
      }
    },
    fail,
    { timeout: 12000, maximumAge: 60000, enableHighAccuracy: true },
  );
}
main.onclick = (e) => {
  const b = e.target.closest("[data-do]");
  if (!b) return;
  const [k, ...rest] = b.dataset.do.split(":"),
    v = rest.join(":");
  switch (k) {
    case "checkOffline":
      cacheStatus(true);
      break;
    case "sync":
      syncMinistry(true);
      break;
    case "playCall":
      playCall();
      break;
    case "removeCall":
      stopCall();
      recording(null)
        .then(() => {
          const prefs = get("alerts", {});
          delete prefs.audio;
          save("alerts", prefs);
          render();
          toast("حُذف الملف");
        })
        .catch(() => toast("تعذّر الحذف"));
      break;
    case "gps":
      locate();
      break;
    case "compass":
      compass();
      break;
    case "mark": {
      const a = bookmarks(),
        on = !a.includes(v);
      if (
        save(editionKey("marks"), on ? [...a, v] : a.filter((x) => x !== v))
      ) {
        b.setAttribute("aria-pressed", on);
        if (on) rememberReading(v, isPage() ? pageNumber : 0);
      }
      break;
    }
    case "month":
      month = v;
      render();
      break;
    case "dark":
      save("dark", !get("dark", false));
      theme();
      break;
    case "mute":
      stopCall();
      save("alerts", {});
      save("khatmahTime", "");
      save("warsh:khatmahTime", "");
      render();
      toast("تم إيقاف التذكيرات");
      break;
    case "reset":
      if (!confirm("تصفير العداد؟")) return;
    case "undoCount":
    case "count": {
      const key = "count" + date(),
        n =
          k === "reset"
            ? 0
            : Math.max(0, get(key, 0) + (k === "undoCount" ? -1 : 1));
      if (save(key, n)) $("#count span").textContent = num(n);
      break;
    }
    case "dhikr":
    case "clear": {
      if (k === "clear" && !confirm("تصفير تكرارات هذا الذكر؟")) return;
      const n = k === "clear" ? 0 : get(v, 0) + 1;
      if (save(v, n))
        b.parentElement.querySelector("button").lastChild.textContent =
          "عدد التكرارات • " + num(n);
      break;
    }
    case "stopPlan":
      save(editionKey("khatmahTime"), "");
      render();
      toast("تم إيقاف تذكير الختمة");
      break;
    case "rebalance": {
      const p = activePlan();
      if (save(editionKey("plan"), redistribute(p, date()))) {
        if (arg !== undefined) location.hash = "plan";
        else render();
        toast("تم توزيع المتبقي مع الاحتفاظ بالمكتمل");
      }
      break;
    }
    case "finish": {
      const p = get(editionKey("plan"));
      p.done = p.done.includes(+v)
        ? p.done.filter((x) => x !== +v)
        : [...p.done, +v];
      p.completed = p.done.length === p.days ? date() : null;
      save(editionKey("plan"), p);
      render();
      break;
    }
  }
};
main.oninput = ({ target: t }) => {
  if (t.id === "size") {
    save("size", +t.value);
    theme();
  }
  if (t.id === "filter" && route === "quran") return findText(t.value);
  if (t.id === "filter") {
    for (const el of $("#results").children)
      el.hidden = !normalize(el.textContent).includes(normalize(t.value));
    $("#emptySearch").hidden = !!$("#results > :not([hidden])");
  }
  if (["lat", "lon"].includes(t.name)) {
    geoRequest++;
    $("#geoNote").textContent = "إحداثيات يدوية • تحقّق من المنطقة الزمنية.";
    $("#cities").value = "";
    cityControls();
    $("#geo").dataset.gps = "";
  }
};
main.onchange = ({ target: t }) => {
  if (t.name === "edition") {
    switchEdition(t.value);
    if (route === "plan" && arg !== undefined) {
      location.hash = "plan";
      return;
    }
    render();
    return;
  }
  if (t.id === "habous") {
    preferMinistry(t.checked);
    if (t.checked) syncMinistry(true);

    render();
  }
  if (t.id === "callFile" && t.files.length) {
    const file = t.files[0];
    if (!file.type.startsWith("audio/") || file.size > 15 * 1024 * 1024)
      return toast("اختر ملف صوت حتى ١٥ ميغابايت");
    recording(file)
      .then(() => toast("حُفظ الملف محليًا"))
      .catch(() => toast("تعذّر حفظ الملف"));
  }
  if (t.id === "cities") {
    cityControls();
    geoRequest++;
    $("#geoNote").textContent = t.value
      ? "تم اختيار " + t.value + " • احفظ لتطبيق المواقيت."
      : "أدخل الإحداثيات أو حدّد موقعك.";
  }
  if (t.id === "cities" && t.value) {
    const f = $("#geo").elements;
    [f.lat.value, f.lon.value] = cities[t.value];
    f.zone.value = morocco;
    f.method.value = "MA";
    $("#geo").dataset.gps = "";
  }
  if (t.id === "jump") {
    const a = location.hash.split("/");
    a[2] = t.value;
    if (a.join("/") === location.hash) track();
    else location.hash = a.join("/");
  }
  if (t.id === "portion") location.hash = "plan/" + t.value;
  if (t.id === "when" && t.value) location.hash = "prayer/" + t.value;
  if (t.id === "day" && t.value && t.validity.valid) {
    day = t.value;
    render();
  }
  if (route === "daily" && t.type === "checkbox") {
    const done = [...main.querySelectorAll("input:checked")].map(
      (i) => +i.value,
    );
    if (save("tasks" + day, done)) {
      $("progress").value = done.length;
      $("main [role=status]").textContent =
        "أنجزت " + num(done.length) + " من " + num(habits.length);
    }
  }
};
main.onsubmit = async (e) => {
  e.preventDefault();
  const f = e.target,
    v = Object.fromEntries(new FormData(f));
  if (f.id === "planner") {
    if (get(editionKey("plan")) && !confirm("استبدال الخطة الحالية وتقدمها؟"))
      return;
    const old = get(editionKey("plan"));
    if (old && !old.version && !save(editionKey("legacyPlan"), old)) return;
    if (!save(editionKey("plan"), makePlan(+v.days, v.start))) return;
    if (arg !== undefined) location.hash = "plan";
    else render();
  }
  if (f.id === "planReminder") {
    if (!save(editionKey("khatmahTime"), v.time)) return;
    render();
    toast("تم حفظ التذكير أثناء تشغيل التطبيق");
    if (window.Notification) {
      try {
        if ((await Notification.requestPermission()) !== "granted")
          toast("التذكير داخل الصفحة فقط");
      } catch {
        toast("التذكير داخل الصفحة فقط");
      }
    }
  }
  if (f.id === "geo") {
    try {
      new Intl.DateTimeFormat("ar", { timeZone: v.zone });
    } catch {
      return toast("تحقق من المنطقة الزمنية");
    }
    const city =
      $("#cities").value ||
      (f.dataset.gps
        ? f.dataset.near
          ? "قرب " + f.dataset.near
          : "موقعي"
        : +v.lat === cfg.lat && +v.lon === cfg.lon
          ? cfg.city
          : "موقع مخصص");
    cfg = {
      city,
      lat: +v.lat,
      lon: +v.lon,
      method: v.method,
      zone: v.zone,
      offsets: Object.fromEntries(Object.keys(prayers).map((k) => [k, +v[k]])),
    };
    if (!save("geo", cfg)) {
      cfg = get("geo", defaultGeo);
      return;
    }
    if (ministryId()) preferMinistry(f.elements.preferMinistry.checked);
    day = month = shown = date();
    location.hash = "prayer";
  }
  if (f.id === "alerts") {
    if (v.audio) {
      try {
        if (!(await recording())) return toast("اختر ملف الأذان أولًا");
      } catch {
        return toast("تخزين الصوت غير متاح");
      }
    } else stopCall();
    if (!save("alerts", v)) return;
    toast("تم حفظ التذكيرات أثناء تشغيل التطبيق");
    if (window.Notification && Object.values(v).some(Boolean)) {
      try {
        if ((await Notification.requestPermission()) !== "granted")
          toast("التذكير داخل الصفحة فقط");
      } catch {
        toast("التذكير داخل الصفحة فقط");
      }
    }
  }
};
function tick() {
  if (shown !== date()) {
    syncCalendar(true);
    if (day === shown) day = date();
    if (month === shown) month = date();
    shown = date();
    if (
      [
        "home",
        "prayer",
        "daily",
        "calendar",
        "counter",
        "morning",
        "evening",
        "plan",
      ].includes(route)
    )
      render();
  }
  if (next && next.t <= Date.now() && ["home", "prayer"].includes(route))
    render();
  const hero = $(".hero[data-scene]");
  if (hero) {
    const phase = sceneAt(new Date(), sceneEvents);
    if (hero.dataset.scene !== phase) hero.dataset.scene = phase;
  }
  if ($("#now")) $("#now").textContent = clock(new Date(), true);
  if ($("#left")) $("#left").textContent = duration(next.t - Date.now());
}
const review =
  ["localhost", "127.0.0.1"].includes(location.hostname) &&
  location.search === "?review";
async function json(path) {
  const r = await fetch(path);
  if (!r.ok) throw Error(path);
  return r.json();
}
async function start() {
  theme();
  const release = await json("review.json");
  if (
    review ||
    (typeof release.reviewer === "string" &&
      release.reviewer.trim() &&
      /^\d{4}-\d\d-\d\d$/.test(release.date) &&
      Number.isFinite(Date.parse(release.date)) &&
      shift(release.date, 0) === release.date &&
      release.sha256)
  ) {
    const datasets = await Promise.all(
      ["quran", "hisn", "index", "warsh", "divisions"].map(async (k) => {
        const res = await fetch("data/" + k + ".json"),
          bytes = await res.arrayBuffer();
        const hash = Array.from(
          new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
          (b) => b.toString(16).padStart(2, "0"),
        ).join("");
        if (!review && release.sha256[k] !== hash)
          throw Error("Unreviewed " + k);
        return JSON.parse(new TextDecoder().decode(bytes));
      }),
    );
    hafs = datasets[0].chapters;
    warsh = datasets[3];
    divisions = datasets[4];
    hisn = datasets[1];
    guide = datasets[2];
  }
  migrateCalendar();
  switchEdition(edition);
  window.onhashchange = render;
  render();
  welcome();
  syncCalendar();
  setInterval(() => syncCalendar(), 15 * 60000);
  window.addEventListener("online", () => {
    syncMinistry(true);
    syncCalendar(true);
  });
  setInterval(tick, 1000);
  setInterval(remind, 15000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      tick();
      syncCalendar();
      remind();
    }
  });
}
start().catch((err) => {
  console.error(err);
  main.textContent =
    "تعذّر تحميل البيانات أو التحقق منها. اتصل بالإنترنت ثم أعد المحاولة.";
  const retry = document.createElement("button");
  retry.className = "primary";
  retry.textContent = "إصلاح التنزيل وإعادة المحاولة";
  retry.onclick = async () => {
    retry.disabled = true;
    const worker = await prepareOffline();
    if (!worker.error) {
      const channel = new MessageChannel();
      await new Promise(resolve => {
        const timer = setTimeout(resolve, 60000);
        channel.port1.onmessage = () => { clearTimeout(timer); resolve(); };
        try {
          worker.postMessage("offline-repair", [channel.port2]);
        } catch {
          clearTimeout(timer);
          resolve();
        }
      });
      channel.port1.close();
    }
    location.reload();
  };
  main.append(retry);
});
if ("serviceWorker" in navigator) prepareOffline();
