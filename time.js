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
  مراكش: [31.63, -8.01],
  فاس: [34.03, -5],
  طنجة: [35.76, -5.83],
  أكادير: [30.43, -9.6],
  وجدة: [34.68, -1.91],
  مكناس: [33.89, -5.55],
  تطوان: [35.57, -5.37],
  العيون: [27.15, -13.2],
};
const methods = {
  MA: "المغرب • تقريب ١٩° / ١٧°",
  MuslimWorldLeague: "رابطة العالم الإسلامي",
  Egyptian: "الهيئة المصرية",
  Karachi: "كراتشي",
  UmmAlQura: "أم القرى",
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
let cfg = get("geo", {
  city: "الرباط",
  lat: 34.02,
  lon: -6.84,
  zone: morocco,
  method: "MA",
  offsets: {},
});
const coords = () => new adhan.Coordinates(cfg.lat, cfg.lon);
const date = (d = new Date()) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: cfg.zone }).format(d);
const shift = (s, n) =>
  new Date(Date.parse(s) + 86400000 * n).toISOString().slice(0, 10);
const clock = (d) =>
  isFinite(+d)
    ? new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: cfg.zone,
      }).format(d)
    : "—";
function hijri(
  s,
  options = { day: "numeric", month: "long", year: "numeric" },
) {
  return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", {
    ...options,
    timeZone: "UTC",
  }).format(new Date(s));
}
function times(s = date()) {
  const p =
    cfg.method === "MA"
      ? new adhan.CalculationParameters("Other", 19, 17)
      : adhan.CalculationMethod[cfg.method]();
  p.adjustments = { ...p.adjustments, ...cfg.offsets };
  const t = new adhan.PrayerTimes(coords(), new Date(s + "T12:00:00"), p);
  return Object.keys(prayers).map((k, i) => ({ k, i, t: t[k] }));
}
function upcoming() {
  return [...times(), ...times(shift(date(), 1))]
    .filter((x) => x.k !== "sunrise" && x.t > Date.now())
    .sort((a, b) => a.t - b.t)[0];
}
const duration = (ms) =>
  [3600, 60, 1]
    .map((s, i) =>
      String(Math.floor(ms / 1000 / s) % (i ? 60 : 100)).padStart(2, "0"),
    )
    .join(":");
function remind(now = new Date()) {
  const prefs = get("alerts", {});
  const notices = planNotice(now);
  if (!prefs.prayer && !prefs.morning && !prefs.evening && !notices.length)
    return;
  const list = prefs.prayer
    ? times(date(now))
        .filter((x) => x.k !== "sunrise" && clock(x.t) === clock(now))
        .map((x) => prayers[x.k])
    : [];
  for (const [k, n] of [
    ["morning", "أذكار الصباح"],
    ["evening", "أذكار المساء"],
  ])
    if (prefs[k] === clock(now)) list.push(n);
  list.push(...notices);
  const id = date(now) + clock(now);
  if (!list.length || get("fired", "") === id) return;
  save("fired", id);
  const title = "تذكير • " + list.join("، ");
  toast(title);
  if (window.Notification?.permission === "granted")
    navigator.serviceWorker?.ready
      .then((r) =>
        r.showNotification(title, { icon: "assets/192.png", tag: id }),
      )
      .catch(() => {});
}
