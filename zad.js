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
  prayer: ["الصلاة", "clock-3"],
  qibla: ["اتجاه القبلة", "compass"],
  counter: ["المسبحة", "circle-dot"],
  more: ["المزيد", "layout-grid"],
  qiyam: ["قيام الليل","moon-star"],
  daily: ["زادي اليومي", "list-checks"],
  alerts: ["التذكيرات", "bell"],
  install: ["دليل التثبيت", "download"],
  settings: ["الإعدادات", "settings"],
  location: ["الموقع والحساب", "map-pin"],
};

let watch, route, arg, part, day=date(), shown=date(), next;
const tools=["qibla","qiyam","counter","daily","alerts","install"];
function grid(keys) {
  return featureCards(keys);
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
  const today=date(); sceneEvents=times(today);
  return `<section class="hero" data-scene="${sceneAt(new Date(), sceneEvents)}">
 <div class="landscape" aria-hidden="true"></div>
 ${row(link("location", esc(cfg.city), "map-pin", "city") + link("prayer", dateBadge(today, true), null, "homeDate"))}
 <div class="timeLine">${liveTime()}<small>${next?.official ? "جدول الوزارة" : "تقديري"}</small></div>
 <h1>${next ? prayers[next.k] + (date(next.t) !== today ? " غدًا" : "") + " <bdi>" + clock(next.t) + "</bdi>" : "المواقيت غير متاحة"}</h1>
 ${next ? '<div class="remaining">متبقّي <bdi id="left">' + duration(next.t - Date.now()) + "</bdi></div>" : ""}
 ${link("prayer", "مواقيت الصلاة", "clock-3", "prayerLink")}</section>
 ${strip(today)}
 <div class="toolHeading"><h2>أدواتي اليومية</h2></div>${grid(tools)}
 <small>${ministryDay(today) ? "جدول الوزارة" : "الأوقات تقديرية"} • ${esc(cfg.city)} • ${esc(zoneLabel())}. اضغط على اسم الموقع لتغييره.</small>`;
}
function searchList(items) {
  return (
    '<input type="search" id="filter" aria-label="بحث" placeholder="بحث…"><div id="results" class="' + (route==="more"?"specials":"") + '">' +
    items.join("") +
    '</div><p id="emptySearch" role="status" hidden>لا توجد نتائج مطابقة</p>'
  );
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
const calls = {direct:["أذان عادي"]};
function callSettings(a) {
  return `<details ${a.audio?"open":""}><summary>الأذان الصوتي</summary>
  <div class="voice"><strong>أذان عادي</strong>${btn("playCall","استمع","bell")}</div>
  <label class="item"><input type="checkbox" name="audio" ${a.audio?"checked":""}>تشغيل الأذان عند دخول وقت الصلاة</label>
  <small>يُستخدم نفس التسجيل للصلوات الخمس حسب مواقيت ${esc(cfg.city || "الموقع المحدد")}. للأذان وحده، ألغِ إشعار الصلوات. يتوفر الصوت بلا إنترنت بعد اكتمال التنزيل.</small>
  <small><a href="https://commons.wikimedia.org/wiki/File:Beautiful_adhan.ogg" target="_blank" rel="noopener noreferrer">مصدر التسجيل</a> • آدم • <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer">إهداء للملك العام</a></small></details>`;
}

function alerts() {
  const a = get("alerts", {});
  return `<form id="alerts"><label class="item"><input type="checkbox" name="prayer" ${a.prayer ? "checked" : ""}>إشعار بمواقيت الصلوات الخمس</label>
 ${callSettings(a)}
 ${["morning", "evening"].map((k) => `<label>${k==="morning"?"أذكار الصباح":"أذكار المساء"}<input type="time" name="${k}" value="${esc(a[k] || "")}"></label>`).join("")}
 <small>المنطقة • ${esc(zoneLabel())}. اترك الوقت فارغًا لإلغاء التذكير.</small>
 ${row('<button class="primary">حفظ التذكيرات</button>' + btn("mute", "إيقاف الكل", "x"))}</form>
 <p>على آيفون وأندرويد تعمل التذكيرات ما دامت الصفحة نشطة. قد يوقف قفل الشاشة أو توفير البطارية التذكير، وقد يمنع المتصفح الصوت التلقائي. على آيفون افتح التطبيق من الشاشة الرئيسية للسماح بالإشعارات. لا يعمل الأذان أو إرسال إشعارات جديدة بعد إغلاق التطبيق.</p>`;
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
function page() {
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
    case "qiyam": return qiyamView();
    case "alerts":
      return alerts();
    case "daily":
      return daily();
    case "more":
      return searchList(
        [
          "prayer",
          ...tools,
          "settings",
        ].map(featureCard),
      );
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
        link("install", "دليل التثبيت", "download", "item") +
        row(
          link("location", "الموقع والحساب", "map-pin") +
            link("alerts", "التذكيرات", "bell"),
        ) +
        `<label>حجم الخط<input id="size" type="range" min="16" max="26" value="${get("size", 18)}"></label>${btn("dark", "تبديل الوضع الليلي", "moon-star")}<h2>التثبيت والخصوصية</h2><p>على آيفون افتح سفاري ثم مشاركة وإضافة إلى الشاشة الرئيسية. على أندرويد اختر التثبيت من قائمة كروم، وعلى الحاسوب من شريط العنوان. بعد اكتمال التنزيل الأول يمكنك استخدام التطبيق بلا اتصال. البيانات محلية وغير مشفرة، وقد تُفقد عند مسح بيانات الموقع.</p><h2>المصادر</h2><p> الحسابات بواسطة Adhan من Batoul Apps.</p><a href="SOURCES.md">التراخيص والمراجع</a>`
      );
    default:
      return grid(tools);
  }
}
function render() { clearTimeout(watch);

  compassSession++;
  for (const type of ["deviceorientationabsolute", "deviceorientation"])
    window.removeEventListener(type, heading);
  [route, arg, part] = (location.hash.slice(1) || "home").split("/");
  if (!Object.hasOwn(pages, route)) route = "home";
  if (
    route === "prayer" &&
    arg &&
    (!/^\d{4}-\d\d-\d\d$/.test(arg) ||
      !Number.isFinite(Date.parse(arg)) ||
      shift(arg, 0) !== arg)
  )
    arg = undefined;
  next = upcoming();
  if (["home", "prayer", "ramadan", "qiyam"].includes(route)) syncMinistry();
  const title =
      pages[route]?.[0] || "زادنا للآخرة";
  const parent=route==="location"?"prayer":route;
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
      : `<article>${link("home", "الرئيسية", "arrow-right")}<h1>${title}</h1>${page()}</article>`);
  document.title = title + " | زادنا للآخرة";
  main.focus();
  scrollTo(0, 0);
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
    case "gps":
      locate();
      break;
    case "compass":
      compass();
      break;
    case "dark":
      save("dark", !get("dark", false));
      theme();
      break;
    case "mute":
      stopCall();
      save("alerts", {});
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
  }
};
main.oninput = ({ target: t }) => {
  if (t.id === "size") {
    save("size", +t.value);
    theme();
  }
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
  if (t.id === "habous") {
    preferMinistry(t.checked);
    if (t.checked) syncMinistry(true);

    render();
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
    day = shown = date();
    location.hash = "prayer";
  }
  if (f.id === "alerts") {
    stopCall();
    if (!save("alerts", v)) return;
    toast("تم حفظ التذكيرات أثناء تشغيل التطبيق");
    if (window.Notification && (v.prayer || v.audio || v.morning || v.evening)) {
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

    shown = date();
    if (
      [
        "home",
        "prayer",
        "daily",
        "qiyam",
        "ramadan",
        "friday",
        "counter",
        "morning",
        "evening",
      ].includes(route)
    )
      render();
  }
  if (next && next.t <= Date.now() && ["home", "prayer", "qiyam"].includes(route))
    render();
  const hero = $(".hero[data-scene]");
  if (hero) {
    const phase = sceneAt(new Date(), sceneEvents);
    if (hero.dataset.scene !== phase) hero.dataset.scene = phase;
  }
  if ($("#now")) $("#now").textContent = clock(new Date(), true);
  if ($("#left")) $("#left").textContent = duration(next.t - Date.now());
}
async function start() {
  theme();
  migrateCalendar();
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
    try { await verifyStorage(true,showStorage); } catch { /* Retry online launch. */ }
    location.reload();
  };
  main.append(retry);
});
if ("serviceWorker" in navigator) startStorage();
