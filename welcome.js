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
 <h2>القراءة بلا إنترنت</h2><p>افتح التطبيق من أيقونته بعد التثبيت وتحقّق من التخزين هنا داخل التطبيق نفسه. اترك التطبيق مفتوحًا حتى يكتمل التنزيل الأول، ثم أعد فتحه وجرّب وضع الطيران. قد يزيل النظام الملفات عند نقص المساحة. لا يضمن التثبيت عمل التنبيهات عند إغلاق التطبيق.</p>
 <progress id="offlineProgress" aria-label="تقدّم تنزيل الملفات" hidden style="width:100%;accent-color:#79A92C"></progress><small id="offlineDetails" dir="auto" style="display:block;overflow-wrap:anywhere"></small><p role="status" id="offline">جارٍ التحقق من التخزين…</p>${btn("checkOffline", "فحص التخزين", "rotate-ccw")}</div>`;
}
let offlineAttempt, offlineInfo, recovering=false;
function showStorage(info) {
  offlineInfo=info;
  const bar=$("#offlineProgress"), details=$("#offlineDetails");
  if (!bar || !details) return;
  bar.hidden=false;
  if (info.total) {
    bar.max=info.total;
    bar.value=info.done;
  } else bar.removeAttribute("value");
  const count=info.total ? Math.round(100*info.done/info.total)+"% • "+info.done+"/"+info.total : "";
  details.textContent=[count,info.path,info.retry && "إعادة المحاولة "+info.retry,info.failure].filter(Boolean).join(" • ");
}
function storageError(err) {
  return [err.name,err.message].filter(Boolean).join(" • ").slice(0,300);
}
async function connectOffline() {
  let stage="HTTPS";
  try {
    if (!window.isSecureContext) throw Error("يلزم رابط آمن عبر HTTPS");
    stage="Cache Storage";
    if (!window.caches) throw Error("التخزين غير متاح في هذا المتصفح");
    const scope=new URL("./",location.href).href;
    const probe="zad-probe:"+scope;
    const cache=await caches.open(probe);
    await cache.put(scope,new Response("ok"));
    if (await (await cache.match(scope))?.text()!=="ok") throw Error("تعذّرت قراءة التخزين");
    await cache.delete(scope);
    stage="sw.js";
    const sw=navigator.serviceWorker;
    if (!sw) throw Error("خدمة العمل بلا اتصال غير متاحة");
    let reg=await sw.getRegistration(scope);
    if (!reg || reg.scope!==scope || !reg.active)
      reg=await sw.register("./sw.js",{scope,updateViaCache:"none"});
    stage="تفعيل الخدمة";
    const worker=reg.installing || reg.waiting || reg.active;
    if (!worker) throw Error("التنزيل متوقف");
    if (worker.state!=="activated") await new Promise((resolve,reject)=>{
      function change() {
        if (worker.state==="redundant") reject(Error("توقّف تثبيت الخدمة"));
        else if (worker.state!=="activated") return;
        else resolve();
        worker.removeEventListener("statechange",change);
      }
      worker.addEventListener("statechange",change);
      change();
    });
    return worker;
  } catch(err) {
    let failure=storageError(err);
    if (stage==="sw.js" && navigator.onLine) {
      try {
        const res=await fetch("./sw.js",{cache:"no-store"});
        failure+=" • HTTP "+res.status+" • "+(res.headers.get("content-type")||"");
      } catch {failure+=" • تعذّر الوصول إلى الملف";}
    }
    if (stage!=="تفعيل الخدمة" || !offlineInfo?.failure) showStorage({path:stage,failure});
    throw err;
  }
}
function prepareOffline() {
  if (!offlineAttempt) offlineAttempt=connectOffline().catch(error=>{
    offlineAttempt=null;
    return {error};
  });
  return offlineAttempt;
}
async function verifyStorage(repair,report) {
  const worker=await prepareOffline();
  if (worker.error) throw worker.error;
  return new Promise((resolve,reject)=>{
    const port=new MessageChannel();
    let timer;
    function close() {clearTimeout(timer);port.port1.close();}
    function reset() {
      clearTimeout(timer);
      timer=setTimeout(()=>{close();reject(Error("انتهت مهلة رد الخدمة"));},75000);
    }
    port.port1.onmessage=e=>{
      if (typeof e.data==="object") {reset();report(e.data);return;}
      close();
      resolve(e.data===true);
    };
    reset();
    try {worker.postMessage(repair?"offline-repair":"offline-check",[port.port2]);}
    catch(err) {close();reject(err);}
  });
}
async function cacheStatus(repair=false) {
  const el=$("#offline");
  if (!el) return;
  if (location.protocol === "file:") {
    el.textContent="هذه معاينة محلية تعمل بلا اتصال.";
    return;
  }
  const token=Symbol();
  el.attempt=token;
  const set=msg=>{if (el.attempt===token) el.textContent=msg;};
  set("جارٍ التحقق من الملفات وحفظها…");
  if (repair) offlineAttempt=null;
  showStorage(offlineInfo || {path:"فحص التخزين"});
  try {
    if (await verifyStorage(repair,info=>{if(el.attempt===token) showStorage(info);})) {
      set("تم حفظ ملفات التطبيق للقراءة بلا اتصال على هذا المتصفح. يشمل ذلك حفصًا وورشًا والختمة والأذكار.");
      return;
    }
  } catch(err) {
    if (!offlineInfo?.failure) showStorage({path:"الخدمة",failure:storageError(err)});
  }
  const reason=offlineInfo?.failure||"";
  set("لم يكتمل الحفظ. "+(/403|401|تحويل/.test(reason) ?
    "افتح رابط الاختبار في سفاري وتحقّق من تسجيل الدخول، ثم أعد المحاولة من التطبيق." :
    /Quota/.test(reason) ? "وفّر مساحة على الجهاز دون حذف بيانات التطبيق." :
    /Security|NotAllowed/.test(reason) ? "تحقّق من السماح ببيانات الموقع ومن قيود الاستضافة." :
    "تحقّق من الاتصال ثم اضغط على فحص التخزين."));
}
async function recoverStorage() {
  if (recovering || !navigator.onLine || document.hidden) return;
  recovering=true;
  try {
    if ($("#offline")) await cacheStatus(true);
    else await verifyStorage(true,showStorage);
  } catch { /* Retain diagnostics for the installation screen. */ }
  finally {recovering=false;}
}
function startStorage() {
  navigator.serviceWorker?.addEventListener("message",e=>{
    if (e.data?.offline13) showStorage(e.data.offline13);
  });
  navigator.serviceWorker?.addEventListener("controllerchange",()=>{offlineAttempt=null;});
  window.addEventListener("online",recoverStorage);
  document.addEventListener("visibilitychange",()=>{if (offlineInfo?.failure) recoverStorage();});
  prepareOffline().then(worker=>{
    if (!worker.error && !$("#offline") && navigator.onLine) recoverStorage();
  });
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
