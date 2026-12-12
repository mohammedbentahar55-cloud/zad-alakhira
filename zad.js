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
const position = () => get(editionKey("position"), "1:1");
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
          `<div class="${+next?.t === +t ? "highlight" : ""}">${icon(signs[i])}${prayers[k]}<strong dir="ltr">${clock(t)}</strong></div>`,
      )
      .join("") +
    "</div>"
  );
}
function home() {
  const plan = get(editionKey("plan"), null);
  return `<section class="hero">${row(link("location", esc(cfg.city), "map-pin", "city") + "<span>" + hijri(date(), { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + "</span>")}
 <h1>${next ? "صلاة " + prayers[next.k] + " <bdi>" + clock(next.t) + "</bdi>" : "المواقيت غير متاحة"}</h1>
 ${next ? '<div class="remaining">متبقّي <bdi id="left">' + duration(next.t - Date.now()) + "</bdi></div>" : ""}
 ${link("prayer", "مواقيت الصلاة", "clock-3", "primary")}</section>
 ${strip(date())}
 <div class="featured">${[
   [
     "quran",
     "القرآن الكريم",
     chapters.length
       ? "متابعة القراءة • " + label(position())
       : "بانتظار المراجعة",
   ],
   [
     "plan",
     "ختمتي",
     plan
       ? num(plan.done.length) + " من " + num(plan.days) + " وردًا"
       : "حدّد مدة ختم القرآن",
   ],
 ]
   .map(
     ([k, n, sub]) =>
       `<a href="#${k === "quran" && get(editionKey("position"), null) ? resume() : k}"><i>${icon(pages[k][1])}</i><div>${n}<small>${sub}</small></div>${icon("chevron-left")}</a>`,
   )
   .join("")}</div>
 <h2>أدواتي اليومية</h2>${grid(tools)}
 <small>الأوقات تقديرية • ${esc(cfg.city)} • ${esc(cfg.zone)}. اضغط على اسم الموقع لتغييره.</small>`;
}
function searchList(items) {
  return (
    '<input type="search" id="filter" aria-label="بحث" placeholder="بحث…"><div id="results">' +
    items.join("") +
    "</div>"
  );
}
function reader() {
  const s = +arg,
    c = chapters[s - 1];
  const p = get(editionKey("plan")),
    dayIndex = Number(location.hash.split("/")[3]);
  const limited =
    p && Number.isInteger(dayIndex) && dayIndex >= 0 && dayIndex < p.days;
  const [start, end] = limited ? portion(dayIndex, p.days) : ["1:1", "114:6"];
  const [startS, startV] = start.split(":").map(Number),
    [endS, endV] = end.split(":").map(Number);
  const lo = s === startS ? startV : 1,
    hi = s === endS ? endV : c?.verses.length;
  const suffix = limited ? "/" + dayIndex : "";
  if (!c || s < startS || s > endS) return "السورة غير متاحة";
  const marks = get(editionKey("marks"), []);
  return `<div class="toolbar">${link("quran", "السور", "layout-grid")}${link("saved", "العلامات", "bookmark")}<label>الآية <select id="jump">${c.verses.map((_, i) => (i + 1 < lo || i + 1 > hi ? "" : `<option value="${i + 1}" ${i + 1 === +part ? "selected" : ""}>${num(i + 1)}</option>`)).join("")}</select></label></div>
 ${limited ? link("plan/" + dayIndex, "ورد " + shift(p.start, dayIndex) + " • إلى " + label(end), "book-marked") : ""}${source}<small>اضغط على علامة الآية لحفظها. يُحفظ موضع القراءة تلقائيًا.</small>
 ${c.verses.map((v, i) => (i + 1 < lo || i + 1 > hi ? "" : `<section id="a${i + 1}" class="ayah"><p>${edition === "warsh" && i === 0 && s !== 9 ? '<strong class="basmala">' + warsh.bismillah + "</strong>" : ""}${v} ﴿${num(i + 1)}﴾</p><button data-do="mark:${s}:${i + 1}" aria-label="حفظ الآية ${i + 1}" aria-pressed="${marks.includes(s + ":" + (i + 1))}">${icon("bookmark")}</button></section>`)).join("")}
 ${row((s > startS ? link("read/" + (s - 1) + "/" + (s - 1 === startS ? startV : 1) + suffix, "السورة السابقة", "arrow-right") : "") + (s < endS ? link("read/" + (s + 1) + "/1" + suffix, "السورة التالية", "chevron-left") : limited ? link("plan/" + dayIndex, "العودة لإتمام الورد", "check", "primary") : ""))}`;
}
function track() {
  observer?.disconnect();
  const target = $("#a" + (+part || 1)) || $(".ayah");
  if (!target) return;
  if (target === $(".ayah")) $(".readingBar").scrollIntoView();
  else target.scrollIntoView();
  const record = (el) => {
    save(editionKey("position"), arg + ":" + el.id.slice(1));
    save(editionKey("lastPage"), 0);
    $("#jump").value = el.id.slice(1);
  };
  record(target);
  observer = new IntersectionObserver(
    (entries) => {
      const el = entries.find((e) => e.isIntersecting);
      if (el && el.target.isConnected) record(el.target);
    },
    { rootMargin: "-115px 0px -" + Math.max(0, innerHeight - 145) + "px 0px" },
  );
  document.querySelectorAll(".ayah").forEach((e) => observer.observe(e));
}
function portion(i, n) {
  const a = Math.floor((i * all.length) / n),
    b = Math.floor(((i + 1) * all.length) / n);
  return [all[a], all[b - 1], b - a];
}
function planner() {
  const p = get(editionKey("plan"), null);
  let html = `<form id="planner"><label>عدد الأيام<input type="number" required min="1" max="365" name="days" value="${p?.days || 30}"></label>
 <label>تاريخ البداية<input required type="date" name="start" value="${p?.start || date()}" max="9998-12-31"></label><button class="primary">${p ? "بدء خطة جديدة" : "ابدأ الختمة"}</button></form><small>يُقسّم القرآن بحسب عدد الآيات، وقد تختلف مدة القراءة حسب طولها.</small>`;
  if (!p) return source + html;
  const today = (Date.parse(date()) - Date.parse(p.start)) / 86400000;
  const i =
    arg !== undefined
      ? Math.max(0, Math.min(p.days - 1, Math.floor(+arg) || 0))
      : Math.max(0, Math.min(today, p.days - 1));
  const [first, last, count] = portion(i, p.days);
  return (
    source +
    `<progress max="${p.days}" value="${p.done.length}"></progress>
 <p>اكتمل ${num(p.done.length)} من ${num(p.days)} • النهاية ${shift(p.start, p.days - 1)}</p>
 <label>الورد<select id="portion">${Array.from({ length: p.days }, (_, j) => `<option value="${j}" ${i === j ? "selected" : ""}>${p.done.includes(j) ? "✓ " : ""}${j === today ? "اليوم • " : ""}${shift(p.start, j)}</option>`).join("")}</select></label>
 <h2>من ${label(first)}</h2><p>إلى ${label(last)} • ${num(count)} آية</p>
 ${row(link(address(first) + "/" + i, "قراءة الورد", "book-open", "primary") + btn("finish:" + i, p.done.includes(i) ? "إلغاء الإتمام" : "أتممت الورد"))}<details><summary>تعديل الخطة</summary>${html}</details>`
  );
}
const place = () =>
  link("location", esc(cfg.city) + " • " + esc(cfg.zone), "map-pin", "item");
const warning =
  "<p>المواقيت حسابية تقريبية وقد تختلف عن وزارة الأوقاف المغربية. راجع التوقيت الرسمي، خاصة في رمضان وعند تغيير الساعة. أظهرت مقارنة أرشيفية بعشر مدن فرقًا بلغ سبع دقائق في بعض الأوقات. قد لا تتوفر المواقيت قرب القطبين.</p><a class='source' href='https://www.habous.gov.ma/prieres/horaire_hijri_2.php' rel='noreferrer'>مواقيت وزارة الأوقاف • يتطلب الإنترنت</a>";
function locationForm() {
  return (
    btn("gps", "تحديد موقعي الآن", "locate-fixed") +
    `<p>الموقع يُحفظ على هذا الجهاز فقط. أعد تحديده عند السفر وتحقق من المنطقة الزمنية.</p>
 <label>مدينة مغربية<select id="cities"><option value="">اختر مدينة</option>${Object.keys(
   cities,
 )
   .map((c) => "<option>" + c + "</option>")
   .join("")}</select></label>
 <form id="geo"><div class="two">${["lat", "lon"].map((k, i) => `<label>${i ? "خط الطول" : "خط العرض"}<input dir="ltr" type="number" step="any" min="-${i ? 180 : 90}" max="${i ? 180 : 90}" required name="${k}" value="${cfg[k]}"></label>`).join("")}</div>
 <label>المنطقة الزمنية<input dir="ltr" list="zones" name="zone" required value="${esc(cfg.zone)}"></label>
 <datalist id="zones">${[...new Set([morocco, Intl.DateTimeFormat().resolvedOptions().timeZone, ...(Intl.supportedValuesOf?.("timeZone") || [])])].map((z) => "<option>" + z + "</option>").join("")}</datalist>
 <label>طريقة الحساب<select name="method">${Object.entries(methods)
   .map(
     ([k, t]) =>
       `<option value="${k}" ${cfg.method === k ? "selected" : ""}>${t}</option>`,
   )
   .join("")}</select></label>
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
function heading(e) {
  if (route !== "qibla") return;
  const h = Number.isFinite(e.webkitCompassHeading)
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
  try {
    const D = window.DeviceOrientationEvent;
    if (
      !D ||
      (D.requestPermission && (await D.requestPermission()) !== "granted")
    )
      throw Error();
    if (route !== "qibla") return;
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
    toast("البوصلة غير متاحة أو لم يُمنح الإذن");
  }
}
function calendar() {
  const m = (s) => hijri(s, { month: "long", year: "numeric" });
  let start = month;
  for (let i = 0; i < 31 && m(shift(start, -1)) === m(month); i++)
    start = shift(start, -1);
  let end = start,
    cells = "<div></div>".repeat(new Date(start).getUTCDay());
  for (let i = 0; i < 31 && m(end) === m(start); i++) {
    cells += `<a href="#prayer/${end}" class="${end === date() ? "highlight" : ""}" title="${hijri(end)}">${hijri(end, { day: "numeric" })}<small>${end.slice(5).replace("-", "/")}</small></a>`;
    end = shift(end, 1);
  }
  return (
    row(
      btn("month:" + shift(start, -1), "السابق", "chevron-right") +
        btn("month:" + date(), "اليوم", "calendar-days") +
        btn("month:" + end, "التالي", "chevron-left"),
    ) +
    "<h2>" +
    m(start) +
    '</h2><div class="monthgrid">' +
    ["أحد", "إثن", "ثلا", "أرب", "خمي", "جمع", "سبت"]
      .map((t) => "<strong>" + t + "</strong>")
      .join("") +
    cells +
    "</div><p>التقويم حسب أم القرى في المتصفح، ويتغير عند منتصف الليل. قد يختلف عن الرؤية الشرعية والإعلان الرسمي في بلدك. اختر يومًا لعرض مواقيت الصلاة.</p>"
  );
}
function alerts() {
  const a = get("alerts", {});
  return `<form id="alerts"><label class="item"><input type="checkbox" name="prayer" ${a.prayer ? "checked" : ""}>الصّلوات الخمس</label>
 ${["morning", "evening"].map((k) => `<label>${pages[k][0]}<input type="time" name="${k}" value="${a[k] || ""}"></label>`).join("")}
 <small>بتوقيت ${esc(cfg.zone)}. اترك الوقت فارغًا لإلغاء التذكير.</small>
 ${row('<button class="primary">حفظ التذكيرات</button>' + btn("mute", "إيقاف الكل", "x"))}</form>
 <p>يعمل التنبيه داخل التطبيق أثناء تشغيل الصفحة فقط. إغلاقها أو قفل الشاشة أو تقييد البطارية في أندرويد أو آيفون قد يمنع التنبيه. إشعارات النظام تحتاج دعم المتصفح والإذن، وعلى آيفون قد تتطلب تثبيت التطبيق على الشاشة الرئيسية. لا يوجد أذان أو دفع من خادم.</p>`;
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
    `<label>التاريخ<input type="date" id="day" max="${date()}" value="${day}"></label><p role="status">أنجزت ${num(done.length)} من ${num(habits.length)}</p><progress max="6" value="${done.length}"></progress>` +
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
        `<label>مواقيت الصلاة<input id="when" type="date" value="${s}"></label><p>${hijri(s)}</p>` +
        strip(s) +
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
      return grid(["plan", ...tools, "saved", "install", "settings"]);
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
        get(editionKey("marks"), [])
          .map((r) => link(address(r), label(r), "bookmark", "item"))
          .join("") || "لم تحفظ أي علامة بعد."
      );
    case "plan":
      return planner();
    case "counter":
      return (
        `<button id="count" data-do="count"><span aria-live="polite">${num(get("count" + date(), 0))}</span>اضغط للتسبيح</button>` +
        btn("reset", "تصفير عداد اليوم", "rotate-ccw")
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
  observer?.disconnect();
  clearTimeout(watch);
  for (const type of ["deviceorientationabsolute", "deviceorientation"])
    window.removeEventListener(type, heading);
  [route, arg, part] = (location.hash.slice(1) || "home").split("/");
  next = upcoming();
  const title =
    route === "read" && chapters[+arg - 1]
      ? "سورة " + chapters[+arg - 1].name
      : pages[route]?.[0] || "زادنا للآخرة";
  $("nav").innerHTML = Object.keys(pages)
    .slice(0, 5)
    .map((k) => link(k, ...pages[k], route === k ? "active" : ""))
    .join("");
  $("#tools").innerHTML =
    link("alerts", "<span>التذكيرات</span>", "bell") +
    link("settings", "<span>الإعدادات</span>", "settings");
  main.innerHTML =
    (route === "home"
      ? home()
      : `<article class="${route === "read" ? (isPage() ? "reader paged" : "reader") : ""}">${link("home", "الرئيسية", "arrow-right")}<h1>${title}</h1>${page()}</article>`) +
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
function locate() {
  if (!navigator.geolocation)
    return toast("الموقع غير متاح. اختر المدينة يدويًا.");
  toast("جارٍ تحديد الموقع…");
  navigator.geolocation.getCurrentPosition(
    ({ coords: c }) => {
      if (!$("#geo")) return;
      const f = $("#geo").elements;
      f.lat.value = c.latitude.toFixed(5);
      f.lon.value = c.longitude.toFixed(5);
      f.zone.value =
        Intl.DateTimeFormat().resolvedOptions().timeZone || morocco;
      $("#cities").value = "";
      $("#geo").dataset.gps = "yes";
      toast("تحقق من المنطقة الزمنية ثم احفظ");
    },
    () => toast("تعذّر تحديد الموقع. اختر المدينة يدويًا."),
    { timeout: 12000 },
  );
}
main.onclick = (e) => {
  const b = e.target.closest("[data-do]");
  if (!b) return;
  const [k, ...rest] = b.dataset.do.split(":"),
    v = rest.join(":");
  switch (k) {
    case "gps":
      locate();
      break;
    case "compass":
      compass();
      break;
    case "mark": {
      const a = get(editionKey("marks"), []),
        on = !a.includes(v);
      if (save(editionKey("marks"), on ? [...a, v] : a.filter((x) => x !== v)))
        b.setAttribute("aria-pressed", on);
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
      save("alerts", {});
      render();
      toast("تم إيقاف التذكيرات");
      break;
    case "reset":
      if (!confirm("تصفير العداد؟")) return;
    case "count": {
      const key = "count" + date(),
        n = k === "reset" ? 0 : get(key, 0) + 1;
      if (save(key, n)) $("#count span").textContent = num(n);
      break;
    }
    case "dhikr":
    case "clear": {
      const n = k === "clear" ? 0 : get(v, 0) + 1;
      if (save(v, n))
        b.parentElement.querySelector("button").lastChild.textContent =
          "عدد التكرارات • " + num(n);
      break;
    }
    case "finish": {
      const p = get(editionKey("plan"));
      p.done = p.done.includes(+v)
        ? p.done.filter((x) => x !== +v)
        : [...p.done, +v];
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
  if (t.id === "filter")
    for (const el of $("#results").children)
      el.hidden = !normalize(el.textContent).includes(normalize(t.value));
  if (["lat", "lon"].includes(t.name)) {
    $("#cities").value = "";
    $("#geo").dataset.gps = "";
  }
};
main.onchange = ({ target: t }) => {
  if (t.name === "edition") {
    switchEdition(t.value);
    render();
    return;
  }
  if (t.id === "cities" && t.value) {
    const f = $("#geo").elements;
    [f.lat.value, f.lon.value] = cities[t.value];
    f.zone.value = morocco;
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
    save(editionKey("plan"), { days: +v.days, start: v.start, done: [] });
    if (arg !== undefined) location.hash = "plan";
    else render();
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
        ? "موقعي"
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
    save("geo", cfg);
    day = month = shown = date();
    location.hash = "prayer";
  }
  if (f.id === "alerts") {
    save("alerts", v);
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
    if (day === shown) day = date();
    shown = date();
    if (
      [
        "home",
        "prayer",
        "daily",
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
  if (review || (release.reviewer && release.date && release.sha256)) {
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
  switchEdition(edition);
  window.onhashchange = render;
  render();
  welcome();
  setInterval(tick, 1000);
  setInterval(remind, 15000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      tick();
      remind();
    }
  });
}
start().catch((err) => {
  console.error(err);
  main.textContent =
    "تعذّر تحميل البيانات أو التحقق منها. أعد فتح التطبيق مع الاتصال.";
});
if ("serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => toast("تعذّر تفعيل وضع عدم الاتصال"));
