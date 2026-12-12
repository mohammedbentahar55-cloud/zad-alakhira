// Each portion uses whole verified units. Indexes are zero-based, ends exclusive.
function planUnit(days) {
  if (!Number.isInteger(days) || days < 1 || days > 365)
    throw RangeError("duration");
  if (30 % days === 0) return "juz";
  return days <= 60 ? "hizb" : "page";
}
function unitRange(i, days, d) {
  const k = planUnit(days),
    count = d[k].length;
  if (!Number.isInteger(i) || i < 0 || i >= days) throw RangeError("portion");
  return {
    k,
    a: Math.floor((i * count) / days),
    b: Math.floor(((i + 1) * count) / days),
  };
}
function bounds(i, days, d, total) {
  const { k, a, b } = unitRange(i, days, d);
  // A Warsh page can start inside the previous verse. Carry the literal
  // character offsets into both reader modes, without changing stored text.
  const from = k === "page" ? d.split[a + 1] || 0 : 0;
  const until = k === "page" ? d.split[b + 1] || 0 : 0;
  const lo = d[k][a] - (from ? 1 : 0),
    hi = (d[k][b] || total + 1) - 1;
  const pageOf = (id) => d.page.findLastIndex((n) => n <= id) + 1;
  const first = k === "page" ? a + 1 : pageOf(lo);
  const last =
    k === "page"
      ? b
      : pageOf(hi) +
        (d.split[pageOf(hi) + 1] && d.page[pageOf(hi)] === hi + 1 ? 1 : 0);
  return { k, a, b, lo, hi, first, last, from, until };
}
const rangeFor = (i, p) => bounds(i, p.days, divisions[edition], all.length);
function portion(i, n) {
  const r = rangeFor(i, { days: n });
  return [all[r.lo - 1], all[r.hi - 1], r.b - r.a];
}
function activePlan(key = editionKey("plan")) {
  const p = get(key, null);
  return p?.version === 2 ? p : null;
}
function makePlan(days, start) {
  planUnit(days);
  return {
    version: 2,
    days,
    start,
    done: [],
    dates: Array.from({ length: days }, (_, i) => shift(start, i)),
  };
}
function schedule(p, today) {
  const pending = p.dates.flatMap((_, i) => (p.done.includes(i) ? [] : [i]));
  return {
    pending,
    missed: pending.filter((i) => p.dates[i] < today),
    due: pending.filter((i) => p.dates[i] === today),
  };
}
function redistribute(p, today) {
  const { pending, missed } = schedule(p, today);
  if (!missed.length) return p;
  const end = shift(p.start, p.days - 1);
  // A past deadline gets a new end at one portion per day.
  const span =
    end < today
      ? pending.length
      : 1 + (Date.parse(end) - Date.parse(today)) / 86400000;
  const dates = p.dates.slice();
  pending.forEach((index, j) => {
    const offset =
      span <= pending.length
        ? Math.floor((j * span) / pending.length)
        : pending.length === 1
          ? 0
          : Math.round((j * (span - 1)) / (pending.length - 1));
    dates[index] = shift(today, offset);
  });
  return { ...p, dates };
}
function currentPortion(p, day) {
  if (!p || !/^\d+$/.test(day ?? "") || +day >= p.days) return null;
  return rangeFor(+day, p);
}
function clipped(v, id, r) {
  if (!r) return v;
  return v.slice(
    id === r.lo ? r.from : 0,
    id === r.hi && r.until ? r.until : undefined,
  );
}
const planDate = (d) =>
  new Intl.DateTimeFormat("ar-MA-u-nu-arab", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(d));
const presets = [7, 15, 30, 60, 90];
function summary(n) {
  if (!(Number.isInteger(n) && n >= 1 && n <= 365))
    return "اختر من يوم واحد إلى ٣٦٥ يومًا.";
  if (n === 30) return "جزء واحد كل يوم • حزبان";
  if (n === 15) return "جزآن كل يوم • أربعة أحزاب";
  if (n === 60) return "حزب واحد كل يوم";
  const k = planUnit(n),
    count = divisions[edition][k].length;
  const a = Math.floor(count / n),
    b = Math.ceil(count / n);
  return (
    groupNames[k] + " • " + num(a) + (a !== b ? " – " + num(b) : "") + " يوميًا"
  );
}
function planPreview(n, start) {
  if (!Number.isInteger(n) || n < 1 || n > 365 || !start) return "";
  const first = rangeFor(0, { days: n });
  return `<small>أول ورد • ${taskName(first)}</small><strong>الختم المتوقع • ${planDate(shift(start, n - 1))}</strong>`;
}
function updatePreview() {
  const { days, start } = $("#planner").elements;
  $("#unitHint").textContent = summary(+days.value);
  $("#planPreview").innerHTML = start.validity.valid
    ? planPreview(+days.value, start.value)
    : "";
}
function planForm(p) {
  const n = p?.days || 30,
    custom = !presets.includes(n);
  return `<form id="planner"><h2>في كم يومًا تريد أن تختم؟</h2>
 <div class="periods">${[...presets, "custom"].map((x) => `<button type="button" data-period="${x}" aria-pressed="${x === n || (custom && x === "custom")}">${x === "custom" ? "مخصّص" : num(x) + (x === 7 ? " أيام" : " يومًا")}</button>`).join("")}</div>
 <label id="customDays" ${custom ? "" : "hidden"}>عدد الأيام<input type="number" min="1" max="365" name="days" required value="${n}"></label>
 <p class="unitHint" role="status">${icon("book-open")}<span id="unitHint">${summary(n)}</span></p>
 <label>تاريخ البداية<input required type="date" name="start" min="1900-01-01" max="9998-12-31" value="${date()}"></label>
 <div id="planPreview" aria-live="polite">${planPreview(n, date())}</div>
 <button class="primary" type="submit">${p ? "استبدال الخطة" : "ابدأ الختمة"} ${icon("chevron-left")}</button></form>`;
}
function sourceInfo() {
  return `<details class="planSource"><summary>ⓘ المصادر</summary>${source}<p>حدود الأجزاء والأحزاب والصفحات من Quran-Center • Quran Meta 7.1.0، بترخيص MIT. فهرس حفص وفق تنزيل، وصفحات ورش وفق بيانات مجمع الملك فهد. مواعيد الختمة تنظيم شخصي.</p><a href="SOURCES.md">تفاصيل التوثيق والتراخيص</a></details>`;
}
function taskName(r) {
  const range = (a, b) => num(a + 1) + (b > a + 1 ? " – " + num(b) : "");
  return (
    groupNames[r.k] +
    " " +
    range(r.a, r.b) +
    (r.k === "juz" ? " • الحزب " + range(r.a * 2, r.b * 2) : "")
  );
}
function planReminder() {
  const time = get(editionKey("khatmahTime"), "");
  return `<details class="planAlert"><summary>التذكير اليومي ${time ? "• " + esc(time) : ""}</summary>
 <form id="planReminder"><label>وقت التذكير • ${esc(zoneLabel())}<input type="time" required name="time" value="${esc(time)}"></label>
 <p>التذكير اختياري عند وجود ورد مستحق. يجب أن تكون الصفحة قيد التشغيل. قد يمنع قفل الشاشة أو تعليق المتصفح وصوله على آيفون وأندرويد. لا توجد تنبيهات مضمونة في الخلفية.</p>
 ${row('<button class="primary">حفظ التذكير</button>' + (time ? btn("stopPlan", "إيقاف", "x") : ""))}</form></details>`;
}
function planHeader() {
  return `<div class="planTop"><label>الرواية<select name="edition" aria-label="رواية الختمة"><option value="hafs" ${edition === "hafs" ? "selected" : ""}>حفص عن عاصم</option><option value="warsh" ${edition === "warsh" ? "selected" : ""}>ورش عن نافع</option></select></label>${sourceInfo()}</div>`;
}
function planner() {
  const p = activePlan(),
    today = date();
  if (!p) {
    const old = get(editionKey("plan"), null);
    return (
      planHeader() +
      (old
        ? `<p>خطة الآيات السابقة محفوظة • أتممت ${num(old.done.length)} من ${num(old.days)}. تختلف حدود الخطة الجديدة، ولن تُنقل الإنجازات تلقائيًا.</p>`
        : "") +
      planForm()
    );
  }
  const { pending, missed, due } = schedule(p, today);
  const i =
    arg !== undefined && /^\d+$/.test(arg) && +arg < p.days
      ? +arg
      : (due[0] ??
        (p.dates.includes(today)
          ? p.dates.indexOf(today)
          : (missed[0] ?? pending[0] ?? p.days - 1)));
  const done = p.done.includes(i),
    r = rangeFor(i, p),
    start = all[r.lo - 1],
    end = all[r.hi - 1];
  const percent = pending.length
    ? Math.min(99, Math.round((100 * p.done.length) / p.days))
    : 100;
  const final = pending.length
    ? pending.reduce((a, n) => (p.dates[n] > a ? p.dates[n] : a), "")
    : p.completed;
  const href = pageRoute(r.first, r.lo, i);
  const saved = p.positions?.[i];
  const resumeHref =
    !done &&
    saved &&
    saved.id >= r.lo &&
    saved.id <= r.hi &&
    (saved.id !== r.lo || saved.page > r.first)
      ? pageRoute(saved.page, saved.id, i)
      : null;
  const dueLabel =
    p.dates[i] === today
      ? done
        ? "ورد اليوم مكتمل"
        : "ورد اليوم"
      : done
        ? "ورد مكتمل"
        : p.dates[i] < today
          ? "ورد فائت"
          : "ورد قادم";
  const list = (indices) =>
    indices
      .map((j) =>
        link(
          "plan/" + j,
          "الورد " + num(j + 1) + " • " + taskName(rangeFor(j, p)),
          "chevron-left",
          "item",
        ),
      )
      .join("");
  return (
    planHeader() +
    `<section class="progressPanel"><div class="ring" role="progressbar" aria-label="نسبة الأوراد المكتملة" aria-valuenow="${percent}" style="--angle:${(360 * p.done.length) / p.days}deg"><strong>${num(percent)}٪</strong></div>
 <div><h2>${pending.length ? "تقدّم الختمة" : "أتممت الختمة"}</h2><div class="counts"><b>${num(p.done.length)} مكتمل</b><b>${num(pending.length)} متبقٍّ</b></div>
 <small>${!pending.length ? "تاريخ الإتمام" : final < today ? "موعد الختمة الفائت" : "الختم المتوقع"}</small><strong>${planDate(final)}</strong></div></section>
 ${due.length && i !== due[0] ? link("plan/" + due[0], "العودة إلى ورد اليوم", "calendar-days", "item") : ""}
 <section class="portionBox"><div class="row heading"><b>${dueLabel} • ${num(i + 1)} / ${num(p.days)}</b><small>${planDate(p.dates[i])}</small></div>
 <h2>${taskName(r)}</h2>
 ${r.k === "page" ? "" : "<small>الصفحات " + num(r.first) + " – " + num(r.last) + "</small>"}
 <p>من ${r.from ? "تتمة " : ""}${label(start)}<br>إلى ${r.until ? "بداية " : ""}${label(end)}</p>
 ${row(link(resumeHref || href, resumeHref ? "متابعة الورد" : done ? "إعادة القراءة" : "قراءة الورد", "book-open", "primary") + btn("finish:" + i, done ? "إلغاء الإتمام" : "أتممت الورد", done ? "rotate-ccw" : "check"))}
 ${resumeHref ? link(href, "قراءة من البداية", "rotate-ccw", "source") : ""}
 </section>
 ${due.length > 1 ? "<details open><summary>أوراد اليوم المتبقية • " + num(due.length) + "</summary>" + list(due) + "</details>" : ""}
 ${
   missed.length
     ? `<section class="catchup"><h2>أوراد فائتة • ${num(missed.length)}</h2>
 <p>${shift(p.start, p.days - 1) < today ? "يمكنك البدء اليوم من جديد بورد متبقٍّ واحد كل يوم." : "وزّع الأوراد المتبقية على الأيام حتى الموعد الأصلي. قد يجتمع أكثر من ورد في اليوم."}</p>
 ${row(link("plan/" + missed[0], "استدرك الأقدم", "book-open") + btn("rebalance", "إعادة التوزيع", "calendar-days"))}</section>`
     : ""
 }
 <label>جدول الختمة<select id="portion">${p.dates.map((d, j) => `<option value="${j}" ${j === i ? "selected" : ""}>${num(j + 1)} • ${p.done.includes(j) ? "✓ مكتمل" : d === today ? "اليوم" : d < today ? "فائت" : "قادم"} • ${d}</option>`).join("")}</select></label>
 ${planReminder()}<details><summary>خطة جديدة</summary>${planForm(p)}</details>`
  );
}
function planNotice(now) {
  const due = [];
  for (const [prefix, n] of [
    ["", "حفص"],
    ["warsh:", "ورش"],
  ]) {
    if (get(prefix + "khatmahTime", "") !== clock(now)) continue;
    const p = activePlan(prefix + "plan");
    if (p && p.dates.some((d, i) => d <= date(now) && !p.done.includes(i)))
      due.push("ورد الختمة • " + n);
  }
  return due;
}
$("main").addEventListener("click", (e) => {
  const b = e.target.closest("[data-period]");
  if (!b) return;
  for (const el of document.querySelectorAll("[data-period]"))
    el.setAttribute("aria-pressed", el === b);
  const custom = b.dataset.period === "custom",
    input = $("#planner").elements.days;
  $("#customDays").hidden = !custom;
  if (custom) {
    input.focus();
    input.select();
  } else input.value = b.dataset.period;
  updatePreview();
});
$("main").addEventListener("input", (e) => {
  if (e.target.form?.id === "planner") updatePreview();
});
