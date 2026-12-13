const $ = (s) => document.querySelector(s);
let toastTimer;
function toast(msg) {
  $("#toast").textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("#toast").textContent = ""), 5000);
}
function get(k, d) {
  try {
    return JSON.parse(localStorage.getItem("zad:" + k)) ?? d;
  } catch {
    return d;
  }
}
function save(k, v) {
  try {
    localStorage.setItem("zad:" + k, JSON.stringify(v));
    return true;
  } catch {
    toast("تعذّر الحفظ على الجهاز");
    return false;
  }
}
const morocco = "Africa/Casablanca";
const cities = {
  الرباط: [34.02, -6.84],
  "الدار البيضاء": [33.57, -7.59],
  برشيد: [33.2677, -7.5811],
  سطات: [33.0024, -7.6199],
  مراكش: [31.63, -8.01],
  فاس: [34.03, -5],
  طنجة: [35.76, -5.83],
  أكادير: [30.43, -9.6],
  وجدة: [34.68, -1.91],
  مكناس: [33.89, -5.55],
  تطوان: [35.57, -5.37],
  العيون: [27.15, -13.2],
};
// Optional local approximation from archived autumn 2026 comparisons.
const localMinutes = {
  fajr: 0,
  sunrise: -4,
  dhuhr: 5,
  asr: 1,
  maghrib: 5,
  isha: 0,
};
const methods = {
  MAAdjusted: "المغرب • تقريب معدّل",
  MA: "المغرب • تقريب ١٩° / ١٧°",
  MuslimWorldLeague: "رابطة العالم الإسلامي",
  Egyptian: "الهيئة المصرية",
  Karachi: "كراتشي",
  UmmAlQura: "مكة المكرمة • العشاء بعد ٩٠ دقيقة",
};
const prayers = {
  fajr: "الفجر",
  sunrise: "الشروق",
  dhuhr: "الظهر",
  asr: "العصر",
  maghrib: "المغرب",
  isha: "العشاء",
};
const signs = [
  "moon-star",
  "sunrise",
  "sun",
  "cloud-sun",
  "sunset",
  "moon-star",
];
const defaultGeo = {
  city: "الرباط",
  lat: 34.02,
  lon: -6.84,
  zone: morocco,
  method: "MA",
  offsets: {},
};
let cfg = get("geo", defaultGeo);
try {
  if (
    !cfg ||
    typeof cfg.city !== "string" ||
    !Number.isFinite(cfg.lat) ||
    Math.abs(cfg.lat) > 90 ||
    !Number.isFinite(cfg.lon) ||
    Math.abs(cfg.lon) > 180 ||
    typeof cfg.zone !== "string" ||
    !Object.hasOwn(methods, cfg.method) ||
    !cfg.offsets ||
    !Object.entries(cfg.offsets).every(
      ([k, v]) =>
        Object.hasOwn(prayers, k) && Number.isInteger(v) && Math.abs(v) <= 60,
    )
  )
    throw Error();
  new Intl.DateTimeFormat("ar", { timeZone: cfg.zone });
} catch {
  cfg = defaultGeo;
}
const coords = () => new adhan.Coordinates(cfg.lat, cfg.lon);
// IANA tzdb 2026e, africa. UTC instants, including the repeated local hour.
// Older ICU builds predict additional Ramadan changes after September 2026.
const maTransitions = [
  "2019-05-05",
  "2019-06-09",
  "2020-04-19",
  "2020-05-31",
  "2021-04-11",
  "2021-05-16",
  "2022-03-27",
  "2022-05-08",
  "2023-03-19",
  "2023-04-23",
  "2024-03-10",
  "2024-04-14",
  "2025-02-23",
  "2025-04-06",
  "2026-02-15",
  "2026-03-22",
].map((s) => Date.parse(s + "T02:00:00Z"));
maTransitions.push(Date.parse("2026-09-20T01:00:00Z"));
function timeZoneAt(d) {
  return cfg.zone === morocco ? timeZoneAtMorocco(d) : cfg.zone;
}
function timeZoneAtMorocco(d) {
  if (+d < Date.UTC(2019, 0, 1)) return morocco;
  return maTransitions.filter((t) => +d >= t).length % 2 ? "UTC" : "Etc/GMT-1";
}
const zoneLabel = (zone = cfg.zone) =>
  zone === morocco ? "توقيت المغرب" : zone;
// Reuse Intl formatters across the one-second clock and calendar cells.
const formatters = new Map();
function formatter(d, kind) {
  const timeZone = timeZoneAt(d),
    key = kind + timeZone;
  if (!formatters.has(key))
    formatters.set(
      key,
      kind === "date"
        ? new Intl.DateTimeFormat("sv-SE", { timeZone })
        : new Intl.DateTimeFormat("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
            second: kind === "seconds" ? "2-digit" : undefined,
            hourCycle: "h23",
            timeZone,
          }),
    );
  return formatters.get(key);
}
const date = (d = new Date()) => formatter(d, "date").format(d);
const shift = (s, n) =>
  new Date(Date.parse(s) + 86400000 * n).toISOString().slice(0, 10);
const clock = (d, seconds = false) =>
  isFinite(+d) ? formatter(d, seconds ? "seconds" : "minutes").format(d) : "—";
function nearestCity(lat, lon) {
  const distance = ([x, y]) =>
    Math.hypot(x - lat, (y - lon) * Math.cos((lat * Math.PI) / 180)) * 111;
  return Object.keys(cities)
    .filter((c) => distance(cities[c]) < 20)
    .sort((a, b) => distance(cities[a]) - distance(cities[b]))[0];
}
function calculated(s = date()) {
  const p = ["MA", "MAAdjusted"].includes(cfg.method)
    ? new adhan.CalculationParameters("Other", 19, 17)
    : adhan.CalculationMethod[cfg.method]();
  // User offsets add to the method defaults, including MWL's Dhuhr adjustment.
  for (const key of Object.keys(prayers)) {
    p.adjustments[key] =
      (p.adjustments[key] || 0) +
      (cfg.method === "MAAdjusted" ? localMinutes[key] : 0) +
      (cfg.offsets[key] || 0);
  }
  const t = new adhan.PrayerTimes(coords(), new Date(s + "T12:00:00"), p);
  return Object.keys(prayers).map((k, i) => ({ k, i, t: t[k] }));
}
function times(s = date()) {
  return ministryDay(s)?.events || calculated(s);
}
function nearby(now) {
  const today = date(now);
  return [-1, 0, 1]
    .flatMap((n) => times(shift(today, n)))
    .filter((x) => x.k !== "sunrise" && isFinite(+x.t));
}
function upcoming(now = new Date()) {
  return nearby(now)
    .filter((x) => x.t > now)
    .sort((a, b) => a.t - b.t)[0];
}
const duration = (ms) =>
  [3600, 60, 1]
    .map((s, i) =>
      String(
        Math.floor(Math.ceil(Math.max(0, ms) / 1000) / s) % (i ? 60 : 100),
      ).padStart(2, "0"),
    )
    .join(":");
function remind(now = new Date()) {
  const prefs = get("alerts", {});
  const notices = [];
  if (
    !prefs.audio &&
    !prefs.prayer &&
    !prefs.morning &&
    !prefs.evening &&
    !notices.length
  )
    return;
  const due =
    prefs.prayer || prefs.audio
      ? nearby(now)
          .filter((x) => Math.floor(+x.t / 60000) === Math.floor(+now / 60000))

      : [];
  const list = due.map(x=>prayers[x.k]);
  const sound = prefs.audio && due.length;
  for (const [k, n] of [
    ["morning", "أذكار الصباح"],
    ["evening", "أذكار المساء"],
  ])
    if (prefs[k] === clock(now)) list.push(n);
  list.push(...notices);
  const id = date(now) + clock(now);
  if (!list.length || get("fired", "") === id) return;
  const deliver = async () => {
    // Multiple open tabs can see the same minute before either has saved it.
    if (get("fired","")===id || lastReminder===id) return;
    lastReminder=id;
    save("fired",id);
    const title="تذكير • "+list.join("، ");
    toast(title);
    let playing=false;
    if (sound) {
      playing=await playCall("direct");
    }
    // Adhan-only mode avoids even platforms that ignore silent notifications.
    if (sound && playing && !prefs.prayer && list.length===due.length) return;
    if (window.Notification?.permission!=="granted" || !navigator.serviceWorker) return;
    try {
      const reg=await navigator.serviceWorker.getRegistration();
      if (reg?.active) await reg.showNotification(title,{
        icon:"assets/192.png",tag:id,...(playing || (player && !player.paused) ? {silent:true} : {})
      });
    } catch { /* The in-app reminder remains available. */ }
  };
  if (navigator.locks?.request)
    return navigator.locks.request("zad:reminder:"+id, {ifAvailable:true},
      lock=>lock ? deliver() : undefined).catch(()=>deliver());
  return deliver();
}
let lastReminder="";

// Only accept a matching table fetched directly from the Ministry with consent.
const cityIds = {
  الرباط: 1,
  "الدار البيضاء": 58,
  برشيد: 65,
  سطات: 61,
  مراكش: 104,
  فاس: 81,
  طنجة: 14,
  أكادير: 117,
  وجدة: 31,
  مكناس: 99,
  تطوان: 15,
  العيون: 156,
};
const ministryUrl = (id) =>
  "https://www.habous.gov.ma/prieres/horaire_hijri_2.php" +
  (id ? "?ville=" + id : "");
const ministryId = () =>
  cfg.zone === morocco && Object.hasOwn(cityIds, cfg.city)
    ? cityIds[cfg.city]
    : null;
function readTable(html, city, day) {
  const template = document.createElement("template");
  template.innerHTML = html;
  const doc = template.content;
  const option = doc.querySelector("select[name=ville] option[selected]");
  if (
    option?.textContent.trim() !== city ||
    !option.value.endsWith("?ville=" + cityIds[city])
  )
    return null;
  const [lunar, solar] = Array.from(
    doc.querySelectorAll(".priere-section-month p"),
    (el) => el.textContent.trim(),
  );
  if (!/^[\u0600-\u06FF ]+ 14\d\d$/.test(lunar) || !solar?.match(/\d{4}$/))
    return null;
  const months =
    "يناير فبراير مارس أبريل ماي يونيو يوليوز غشت شتنبر أكتوبر نونبر دجنبر".split(
      " ",
    );
  const names = solar
    .replace(/\d{4}/g, "")
    .trim()
    .split(/\s*\/\s*/);
  const rows = Array.from(doc.querySelectorAll("#horaire tr"), (r) =>
    Array.from(r.cells, (c) => c.textContent.trim()),
  );
  const header = rows.shift();
  if (rows.length === 30 && rows[29][1] === "حسب نتيجة المراقبة") rows.pop();
  if (
    header?.slice(3).join() !== "الصبح,الشروق,الظهر,العصر,المغرب,العشاء" ||
    ![29, 30].includes(rows.length)
  )
    return null;
  const firstMonth = months.indexOf(names[0]) + 1;
  if (!firstMonth || names.some((n) => !months.includes(n))) return null;
  const startYear =
    Number(day.slice(0, 4)) -
    (firstMonth === 12 && day.slice(5, 7) === "01" ? 1 : 0);
  if (!solar.includes(String(startYear)) && !solar.includes(day.slice(0, 4)))
    return null;
  const first =
    startYear +
    "-" +
    String(months.indexOf(names[0]) + 1).padStart(2, "0") +
    "-" +
    rows[0][2].padStart(2, "0");
  const days = {};
  const weekdays = [
    "الأحد",
    "الإثنين",
    "الثلاثاء",
    "الأربعاء",
    "الخميس",
    "الجمعة",
    "السبت",
  ];
  for (const [i, row] of rows.entries()) {
    const s = shift(first, i);
    if (
      row[0].replace(/[إأ]/g, "ا") !==
        weekdays[new Date(s).getUTCDay()].replace(/[إأ]/g, "ا") ||
      +row[1] !== i + 1 ||
      +row[2] !== +s.slice(-2) ||
      !names.includes(months[+s.slice(5, 7) - 1]) ||
      row.length !== 9 ||
      row
        .slice(3)
        .some(
          (v, j) =>
            !/^([01]\d|2[0-3]):[0-5]\d$/.test(v) || (j && v <= row[j + 2]),
        )
    )
      return null;
    days[s] = { hijri: i + 1 + " " + lunar, values: row.slice(3) };
  }
  return days[day] ? days : null;
}
function ministryDates() {
  const id = ministryId();
  return id && get("habous", false) ? get("table" + id, {}) : {};
}
function ministryDay(s) {
  const id = ministryId();
  if (
    !id ||
    !get("habous", false) ||
    !["MA", "MAAdjusted"].includes(cfg.method) ||
    Object.values(cfg.offsets).some(Boolean)
  )
    return null;
  const row = ministryDates()[s];
  if (!row || !Array.isArray(row.values) || row.values.length !== 6)
    return null;
  const reference = calculated(s);
  const events = reference.map(({ k, i, t }) => ({
    k,
    i,
    t: new Date(
      s +
        "T" +
        row.values[i] +
        ":00" +
        (timeZoneAt(t) === "UTC" ? "Z" : "+01:00"),
    ),
    official: true,
  }));
  if (
    events.some(
      ({ t, i }) =>
        !isFinite(+t) ||
        clock(t) !== row.values[i] ||
        Math.abs(t - reference[i].t) > 20 * 60000,
    )
  )
    return null;
  return { events, hijri: row.hijri };
}
let checking = false,
  lastAttempt = "";
async function syncMinistry(force = false) {
  const id = ministryId(),
    today = date(),
    city = cfg.city,
    key = id + today;
  if (
    !id ||
    !get("habous", false) ||
    checking ||
    !navigator.onLine ||
    (!force && (lastAttempt === key || get("table" + id, {})[today]))
  )
    return;
  checking = true;
  lastAttempt = key;
  const controller = new AbortController(),
    timer = setTimeout(() => controller.abort(), 9000);
  try {
    const response = await fetch(ministryUrl(id), {
      redirect: "error",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      signal: controller.signal,
    });
    if (!response.ok) throw Error();
    const table = readTable(await response.text(), city, today);
    if (!table) throw Error();
    if (get("habous", false)) {
      save("table" + id, table);
      acceptCalendar(table, city);
    }
  } catch {
    if (force) toast("تعذّر جلب جدول مطابق. راجع رابط الوزارة.");
  } finally {
    checking = false;
    clearTimeout(timer);
    if (["prayer", "home", "ramadan", "qiyam"].includes(route)) render();
  }
}

let player;
let callRequest=0;
let priorSession;
function playbackRoute(enable) {
  // Ask iOS for media playback rather than the earpiece or mixed ambient audio.
  try {
    const session=navigator.audioSession;
    if (!session) return;
    if (enable) {
      priorSession=session.type;
      session.type="playback";
    } else if (priorSession && session.type==="playback") {
      session.type=priorSession;
      priorSession=undefined;
    }
  } catch { /* Browser chooses the available output. */ }
}
if (typeof window !== "undefined") window.addEventListener("storage",event=>{
  if (event.key==="zad:callStarted" && event.newValue && player) stopCall();
});
function stopCall() {
  callRequest++;
  if (!player) return;
  player.onended=player.onerror=null;
  player.pause();
  playbackRoute(false);
  if (player.src.startsWith("blob:")) URL.revokeObjectURL(player.src);
  player=null;
  $("#silence")?.remove();
}
async function playCall() {
  stopCall();
  document.querySelector("#recitation")?.pause();
  const request=callRequest;
  try {
    const src="assets/calls/direct.mp3";
    const audio=player=new Audio(src);
    try { localStorage.setItem("zad:callStarted",String(Date.now())); } catch {}
    playbackRoute(true);
    audio.onended=stopCall;
    audio.onerror=()=>{
      if (request!==callRequest) return;
      stopCall();
      toast("تعذّر تشغيل التسجيل. تحقّق من الملف واكتمال التنزيل.");
    };
    const stop=document.createElement("button");
    stop.id="silence";
    stop.textContent="إيقاف الأذان";
    stop.onclick=stopCall;
    document.body.append(stop);
    await audio.play();
    return player===audio && !audio.paused;
  } catch {
    if (request!==callRequest) return;
    stopCall();
    toast("تعذّر التشغيل. اضغط على استمع وتحقّق من إذن الصوت.");
  }
}
