// Moroccan national calendar. Store only month boundaries, never GPS or prayer times.
const lunarNames = [
  "محرم",
  "صفر",
  "ربيع الأول",
  "ربيع الآخر",
  "جمادى الأولى",
  "جمادى الآخرة",
  "رجب",
  "شعبان",
  "رمضان",
  "شوال",
  "ذو القعدة",
  "ذو الحجة",
];
const lunarAliases = {
  "فاتح محرم": 0,
  "محرم الحرام": 0,
  "ربيع الثاني": 3,
  "جمادى الثانية": 5,
  "جمادى الآخر": 5,
  "رجب الفرد": 6,
  "رمضان المعظم": 8,
  "ذي القعدة": 10,
  "ذي الحجة": 11,
};
const weekdaysMA = [
  "الأحد",
  "الاثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
  "السبت",
];
const estimateLabel = "تاريخ هجري تقديري";
const calendarKey = "moroccoMonths1";
const epochDay = (s) => Date.parse(s) / 86400000;
const isoDay = (d) => new Date(d * 86400000).toISOString().slice(0, 10);
// Tabular civil estimate. Month index zero is Muharram 1 AH.
function civilStart(i) {
  const years = Math.floor(i / 12);
  return (
    epochDay("0622-07-19") +
    354 * years +
    Math.floor((3 + 11 * (years + 1)) / 30) +
    Math.ceil(29.5 * (i - years * 12))
  );
}
function validMonth(m) {
  return (
    m &&
    Number.isInteger(m.index) &&
    Number.isInteger(m.first) &&
    Math.abs(m.first - civilStart(m.index)) <= 3 &&
    [29, 30].includes(m.count) &&
    Object.values(cityIds).includes(m.city)
  );
}
let confirmedMonths = Array.isArray(get(calendarKey, []))
  ? get(calendarKey, []).filter(validMonth)
  : [];
function anchorList(months) {
  const anchors = new Map();
  for (const m of months) {
    anchors.set(m.index, m.first);
    if (m.count === 30) {
      const after = months.find((n) => n.index === m.index + 1);
      if (after && after.first !== m.first + 30) return null;
      anchors.set(m.index + 1, m.first + 30);
    }
  }
  const sorted = [...anchors].sort((a, b) => a[0] - b[0]);
  for (let j = 1; j < sorted.length; j++) {
    const n = sorted[j][0] - sorted[j - 1][0],
      days = sorted[j][1] - sorted[j - 1][1];
    if (days < 29 * n || days > 30 * n) return null;
  }
  return sorted;
}
let anchors = anchorList(confirmedMonths);
if (!anchors) {
  confirmedMonths = [];
  anchors = [];
}
function monthStart(i) {
  if (!anchors.length) return civilStart(i);
  const right = anchors.findIndex(([k]) => k >= i);
  if (right <= 0) {
    const [k, d] = anchors[right === 0 ? 0 : anchors.length - 1];
    return d + civilStart(i) - civilStart(k);
  }
  // Bridge gaps between sightings with estimated 29/30-day months.
  const [a, start] = anchors[right - 1],
    [b, end] = anchors[right];
  return start + Math.round(((i - a) * (end - start)) / (b - a));
}
function lunar(s) {
  const d = epochDay(s);
  if (!Number.isFinite(d)) throw RangeError("date");
  let index = Math.floor(((d - civilStart(0)) * 30) / 886);
  while (monthStart(index) > d) index--;
  while (monthStart(index + 1) <= d) index++;
  const day = d - monthStart(index) + 1,
    year = 1 + Math.floor(index / 12),
    mo = ((index % 12) + 12) % 12;
  const record = confirmedMonths.find(
    (m) => m.index === index && day <= m.count,
  );
  return { index, day, year, mo, record };
}
function acceptCalendar(table, city) {
  const dates = Object.keys(table).sort();
  if (![29, 30].includes(dates.length)) return false;
  const first = dates[0],
    heading = table[first].hijri.slice(2);
  const match = heading.match(/^(.+) (14\d\d)$/);
  if (!match) return false;
  const mo = lunarAliases[match[1]] ?? lunarNames.indexOf(match[1]);
  if (mo < 0) return false;
  const index = (Number(match[2]) - 1) * 12 + mo;
  const record = {
    index,
    first: epochDay(first),
    count: dates.length,
    city: cityIds[city],
  };
  if (
    !validMonth(record) ||
    !dates.every(
      (s, i) =>
        s === shift(first, i) && table[s].hijri === i + 1 + " " + heading,
    )
  )
    return false;
  const old = confirmedMonths.find((m) => m.index === index);
  if (old?.first === record.first && old.count >= record.count) return false;
  const updated = confirmedMonths
    .filter((m) => m.index !== index)
    .concat(record)
    .sort((a, b) => a.index - b.index);
  const boundaries = anchorList(updated);
  if (!boundaries) return false;
  confirmedMonths = updated;
  anchors = boundaries;
  save(calendarKey, updated);
  return true;
}
// Upgrade previously validated, locally saved Ministry rows while offline.
function migrateCalendar() {
  if (confirmedMonths.length || !get("habous", false)) return;
  for (const [city, id] of Object.entries(cityIds)) {
    const table = get("table" + id, null);
    if (
      table &&
      typeof table === "object" &&
      Object.values(table).every((r) => typeof r?.hijri === "string")
    )
      acceptCalendar(table, city);
  }
}
const lunarTitle = (h) => lunarNames[h.mo] + " " + num(h.year) + " هـ";
function hijri(s) {
  const h = lunar(s);
  return (
    weekdaysMA[new Date(s).getUTCDay()] +
    "، " +
    num(h.day) +
    " " +
    lunarTitle(h)
  );
}
function occasion(h) {
  return (
    {
      "0-1": "رأس السنة الهجرية",
      "0-10": "عاشوراء",
      "8-1": "بداية رمضان",
      "9-1": "عيد الفطر",
      "11-9": "يوم عرفة",
      "11-10": "عيد الأضحى",
    }[h.mo + "-" + h.day] || ""
  );
}
function dateBadge(s, showOccasion = false) {
  const h = lunar(s),
    name = showOccasion ? occasion(h) : "";
  return `<span class="lunarDate">${hijri(s)}${name ? " • " + name : ""}<small>${h.record ? "حسب جدول وزارة الأوقاف المغربية" : estimateLabel}</small></span>`;
}
function calendar() {
  const h = lunar(month),
    start = monthStart(h.index),
    end = monthStart(h.index + 1);
  const record = confirmedMonths.find((m) => m.index === h.index);
  const notes = [];
  let cells = "<div></div>".repeat(new Date(isoDay(start)).getUTCDay());
  for (let d = start; d < end; d++) {
    const s = isoDay(d),
      v = lunar(s),
      label = hijri(s),
      name = occasion(v);
    const status = v.record ? "جدول الوزارة" : estimateLabel;
    cells += `<a href="#prayer/${s}" ${s === date() ? 'aria-current="date" class="highlight"' : ""} aria-label="${num(v.day)} ${s.slice(5).replace("-", "/")} • ${label} • ${status}${name ? " • " + name : ""}"><bdi class="${v.record ? "maDay" : "estimatedDay"}">${num(v.day)}</bdi><small>${s.slice(5).replace("-", "/")}</small></a>`;
    if (name && name !== "رمضان")
      notes.push(
        `<a class="item" href="#prayer/${s}"><div>${name}<small>${label} • ${status}</small></div></a>`,
      );
  }
  return (
    row(
      btn("month:" + isoDay(start - 1), "السابق", "chevron-right") +
        btn("month:" + date(), "اليوم", "calendar-days") +
        btn("month:" + isoDay(end), "التالي", "chevron-left"),
    ) +
    `<h2>${lunarTitle(h)}</h2><div class="prayerSource">${dateBadge(month)}</div>
 ${record ? "<small>الأيام المؤطّرة من جدول الوزارة.</small>" : ""}
 ${record && record.count < end - start ? "<small>اليوم غير المؤطّر • تاريخ هجري تقديري</small>" : ""}
 <div class="monthgrid">${["أحد", "إثن", "ثلا", "أرب", "خمي", "جمع", "سبت"].map((t) => "<strong>" + t + "</strong>").join("")}${cells}</div>
 ${notes.join("")}
 <p>يتغيّر التاريخ عند منتصف الليل بالتوقيت المختار. يُرجع إلى بلاغ الوزارة بشأن ثبوت الهلال والصيام والأعياد. اضغط على يوم لعرض مواقيت الصلاة.</p>
 <a class="source" href="${ministryUrl(record?.city || 58)}" target="_blank" rel="noreferrer">جدول وزارة الأوقاف المغربية ↗</a>`
  );
}
// Fixed public Casablanca endpoint, independent of the optional city prayer request.
let syncingCalendar = false,
  calendarRetry = 0;
async function syncCalendar(force = false) {
  if (
    syncingCalendar ||
    !navigator.onLine ||
    (!force && Date.now() < calendarRetry)
  )
    return;
  syncingCalendar = true;
  const controller = new AbortController(),
    timer = setTimeout(() => controller.abort(), 9000);
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: timeZoneAtMorocco(new Date()),
  }).format(new Date());
  try {
    const res = await fetch(ministryUrl(58), {
      mode: "cors",
      credentials: "omit",
      redirect: "error",
      referrerPolicy: "no-referrer",
      cache: "no-store",
      signal: controller.signal,
    });
    if (!res.ok) return;
    const table = readTable(await res.text(), "الدار البيضاء", today);
    if (
      table &&
      acceptCalendar(table, "الدار البيضاء") &&
      ["home", "calendar", "prayer"].includes(route)
    )
      render();
  } catch {
    /* Keep the last validated months when offline or blocked by CORS. */
  } finally {
    clearTimeout(timer);
    syncingCalendar = false;
    calendarRetry = Date.now() + (lunar(today).record ? 6 : 1) * 3600000;
  }
}
