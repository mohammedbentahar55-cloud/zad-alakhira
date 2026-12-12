let edition = get("edition", "hafs") === "warsh" ? "warsh" : "hafs";
let hafs = [],
  warsh = null,
  source = "";
const editionKey = (k) => (edition === "warsh" ? "warsh:" + k : k);
function switchEdition(value) {
  edition = value === "warsh" ? "warsh" : "hafs";
  save("edition", edition);
  const isWarsh = edition === "warsh";
  source = isWarsh
    ? '<a class="source" href="https://quranpedia.net/" rel="noreferrer">ورش عن نافع • موسوعة القرآن • 2026-09-29</a>'
    : '<a class="source" href="https://tanzil.net/" rel="noreferrer">حفص عن عاصم • مشروع تنزيل</a>';
  chapters = isWarsh
    ? hafs.map((c, i) => ({
        name: c.name,
        verses: warsh.surahs[i].map((x) => x.text),
      }))
    : hafs;
  all = chapters.flatMap((c, i) =>
    c.verses.map((_, j) => i + 1 + ":" + (j + 1)),
  );
  verseIds = new Map(all.map((ref, index) => [ref, index + 1]));
}
function editions() {
  return (
    '<fieldset class="editions"><legend>رواية القراءة</legend>' +
    [
      ["hafs", "حفص عن عاصم"],
      ["warsh", "ورش عن نافع"],
    ]
      .map(
        ([id, n]) =>
          `<label><input type="radio" name="edition" value="${id}" ${id === edition ? "checked" : ""}>${n}</label>`,
      )
      .join("") +
    "</fieldset><small>لكل رواية ترقيمها وعلاماتها وخطة ختمها. القراءة نصية دون صوت.</small>"
  );
}
function installation() {
  return `<div class="install"><p>افتح رابط الموقع الآمن في المتصفح مباشرة، خارج تطبيقات المراسلة.</p>
 <h2>آيفون • سفاري</h2><ol><li>افتح الموقع في سفاري ثم اضغط على زر المشاركة (المربع وسهم لأعلى).</li><li>مرّر في القائمة واختر «إضافة إلى الشاشة الرئيسية». إن لم تجدها، جرّب «تعديل الإجراءات».</li><li>فعّل «فتح كتطبيق ويب» إذا ظهر، ثم اضغط «إضافة» وافتح أيقونة زادنا.</li></ol>
 <h2>أندرويد • كروم</h2><ol><li>افتح الموقع في كروم واضغط على قائمة النقاط الثلاث.</li><li>اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»، ثم «تثبيت» إن ظهر الخيار.</li><li>أكّد التثبيت وافتح التطبيق من الأيقونة. قد يعرض المتصفح اختصارًا فقط.</li></ol>
 <h2>القراءة بلا إنترنت</h2><p>اترك التطبيق مفتوحًا حتى يكتمل التنزيل الأول، ثم أعد فتحه وجرّب وضع الطيران. قد يزيل النظام الملفات عند نقص المساحة. لا يضمن التثبيت عمل التنبيهات عند إغلاق التطبيق.</p>
 <p role="status" id="offline">جارٍ التحقق من التخزين…</p>${btn("checkOffline", "فحص التخزين", "rotate-ccw")}</div>`;
}
async function cacheStatus() {
  const el = $("#offline");
  if (!el) return;
  if (location.protocol === "file:") {
    el.textContent =
      "هذه معاينة محلية تعمل بلا اتصال. التثبيت متاح من الموقع الآمن بعد النشر.";
    return;
  }
  el.textContent = "جارٍ التحقق من التخزين…";
  const unavailable = () =>
    (el.textContent =
      "لم يتأكد اكتمال التنزيل بعد. تحقّق من الاتصال وأعد المحاولة.");
  const timer = setTimeout(unavailable, 5000);
  try {
    const r = await navigator.serviceWorker.ready;
    const port = new MessageChannel();
    port.port1.onmessage = (e) => {
      clearTimeout(timer);
      if (e.data !== true) unavailable();
      if (e.data === true)
        el.textContent =
          "تم حفظ ملفات التطبيق للقراءة بلا اتصال على هذا المتصفح.";
      port.port1.close();
    };
    r.active.postMessage("offline-check", [port.port2]);
  } catch {
    clearTimeout(timer);
    unavailable();
  }
}
function welcome() {
  if (get("intro3", false)) return;
  const d = document.createElement("dialog");
  d.className = "welcome";
  d.setAttribute("aria-labelledby", "introTitle");
  document.body.append(d);
  let step = 0,
    choice = edition,
    city = "";
  function draw() {
    d.innerHTML = `<div class="introArt"><img src="assets/logo.webp" alt="زادنا للآخرة" width="86" height="86"></div><div class="introBody"><small>الخطوة ${num(step + 1)} من ٢</small><h2 tabindex="-1" id="introTitle">${step ? "مواقيت تناسب موقعك" : "أهلًا بك في زادنا للآخرة"}</h2>
 ${
   step
     ? `<p>اختر مدينة لحساب المواقيت واتجاه القبلة، أو اسمح بتحديد موقعك ثم راجعه قبل الحفظ.</p>${btn("firstGPS", "تحديد موقعي", "locate-fixed")}<label>المدينة<select id="firstCity"><option value="">${esc(cfg.city)} • الإعداد الحالي</option>${Object.keys(
         cities,
       )
         .map((c) => "<option>" + c + "</option>")
         .join(
           "",
         )}</select></label><small>المواقيت تقريبية. راجع توقيت وزارة الأوقاف المحلية.</small>`
     : "<p>اقرأ القرآن وتابع ختمتك ومواقيت صلاتك. تُحفظ اختياراتك على هذا الجهاز بلا حساب.</p>" +
       editions()
 }
 <div class="row">${btn("advance", step ? "ابدأ الآن" : "التالي", "chevron-left", "primary")}${btn(step ? "back" : "skip", step ? "رجوع" : "تخطّي", step ? "arrow-right" : "x")}</div>
 ${review ? "<small>معاينة للمراجعة • البيانات غير معتمدة بعد</small>" : ""}</div>`;
    if (step) d.querySelector("select").value = city;
    else d.querySelector('[value="' + choice + '"]').checked = true;
    d.querySelector("h2").focus();
  }
  function finish(apply) {
    if (apply) {
      switchEdition(choice);
      if (city) {
        const [lat, lon] = cities[city];
        cfg = { city, lat, lon, zone: morocco, method: "MA", offsets: {} };
        save("geo", cfg);
        day = month = shown = date();
      }
    }
    save("intro3", true);
    d.close();
    d.remove();
    render();
  }
  d.oncancel = (e) => {
    e.preventDefault();
    finish(false);
  };
  d.onchange = (e) => {
    if (e.target.name === "edition") choice = e.target.value;
    else city = e.target.value;
  };
  d.onclick = (e) => {
    const action = e.target.closest("button")?.dataset.do;
    if (action === "firstGPS") {
      city = "";
      history.replaceState(null, "", "#location");
      finish(true);
      locate();
      return;
    }
    if (action === "advance" && step) return finish(true);
    if (action === "skip") return finish(false);
    if (action === "advance" || action === "back") {
      step = 1 - step;
      draw();
    }
  };
  draw();
  d.showModal();
}
