const $ = (s) => document.querySelector(s),
  main = $("main");
const sections = {
  verse: ["وقفة مع آية", "book-open", "تفسير وتدبّر"],
  hadith: ["وقفة مع حديث", "messages-square", "من السنة النبوية"],
  dua: ["وقفة مع دعاء", "hand-heart", "من القرآن والسنة"],
  names: ["أسماء الله الحسنى", "flower-2", "معانٍ وتأملات"],
  heart: ["دواء القلوب", "heart-pulse", "اختر ما تشعر به"],
  daily: ["زادي اليومي", "circle-check-big", "متابعة أعمال اليوم"],
  journal: ["حاسب نفسك", "notebook-pen", "مساحة خاصة للتأمل"],
  story: ["قصص وعبر", "scroll-text", "من سير الأنبياء والصحابة"],
  quiz: ["اختبر معرفتك بدينك", "brain", "أسئلة مع الشرح"],
  library: ["مكتبة زادنا", "library-big", "فوائد من الكتب"],
  morning: ["أذكار الصباح", "sunrise"],
  evening: ["أذكار المساء", "sunset"],
  counter: ["المسبحة", "circle-dot"],
};
const nav = {
  home: ["الرئيسية", "house"],
  all: ["الأقسام", "layout-grid"],
  daily: sections.daily,
  saved: ["المحفوظات", "bookmark"],
};
const habits = [
  "قراءة القرآن",
  "الصلاة",
  "الأذكار",
  "الصدقة",
  "الاستغفار",
  "صلة الرحم",
];
const icon = (n) =>
  `<svg aria-hidden="true"><use href="assets/icons.svg#${n}"/></svg>`;
const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const link = (k, n, i, c = "") =>
  `<a class="${c}" href="#${k}">${icon(i)}${n}</a>`;
const btn = (a, i, n = "", label = n, on = false) =>
  `<button data-action="${a}" aria-label="${esc(label)}" class="${on ? "on" : ""}">${icon(i)}${n}</button>`;
const date = (d = new Date()) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
let timer;
function toast(t) {
  $("#toast").textContent = t;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").textContent = ""), 3500);
}
const key = (k) =>
  preview && ["bookmark", "heart"].includes(k)
    ? "review:" + k
    : k === "bookmark"
      ? "zad-alakhira-favorites"
      : "zad:" + k;
function get(k, f) {
  try {
    return JSON.parse(localStorage.getItem(key(k))) ?? f;
  } catch {
    return f;
  }
}
function save(k, v) {
  try {
    localStorage.setItem(key(k), JSON.stringify(v));
    return true;
  } catch {
    toast("تعذّر الحفظ على جهازك");
    return false;
  }
}
let data = [],
  channels = {},
  route,
  id,
  day = date();
const preview =
  ["localhost", "127.0.0.1"].includes(location.hostname) &&
  new URLSearchParams(location.search).has("review");
const records = (k) => data.filter((x) => x.sections.includes(k));
const tasks = (d) => get("tasks" + d, []);
const digits = (n) => n.toLocaleString("ar-EG");
const tools = ["morning", "evening", "counter", "journal"];
function grid(keys, small = false) {
  return `<div class="grid ${small ? "quick" : ""}">${keys
    .map((k) => {
      const [n, i, sub] = sections[k];
      return `<a href="#${k}" class="${k}"><i>${icon(i)}</i><div>${n}${small ? "" : "<small>" + sub + "</small>"}</div>${icon("chevron-left")}</a>`;
    })
    .join("")}</div>`;
}
function controls(x) {
  return (
    ["bookmark", "heart"]
      .map((k, j) =>
        btn(
          k + "-" + x.id,
          k,
          "",
          j ? "المفضلة" : "حفظ",
          get(k, []).includes(x.id),
        ),
      )
      .join("") + (preview ? "" : btn("share-" + x.id, "share-2", "", "مشاركة"))
  );
}
const empty = "المحتوى قيد المراجعة العلمية.";
function home() {
  const verses = records("verse").filter((x) => x.body.length < 85);
  const x = verses[Math.floor(Date.parse(date()) / 86400000) % verses.length];
  const today = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format();
  return `<section class="hero"><div class="row"><b>${icon("book-open")} آية اليوم</b><span>${icon("calendar-days")} ${today}</span></div>
 <h1>${x ? "﴿ " + esc(x.body) + " ﴾" : "زادنا للآخرة"}</h1>
 <p>${x ? esc(x.source) : empty}</p><div class="row">${x ? link("read/" + x.id, "تدبّر الآية", "feather", "primary") + controls(x) : link("daily", "زادي اليومي", "circle-check-big", "primary")}</div></section>
 ${grid(tools, true)}<div class="row heading"><h2>أقسام التطبيق</h2>${link("all", "عرض الكل", "chevron-left")}</div>${grid(Object.keys(sections).slice(0, 10))}`;
}
const list = (xs) =>
  xs
    .map((x) => link("read/" + x.id, esc(x.title), "chevron-left", "item"))
    .join("") || `<p>${empty}</p>`;
const normalize = (s) =>
  s
    .normalize("NFD")
    .replace(/[\p{M}ـ]/gu, "")
    .replace(/ٱ/g, "ا")
    .trim();
function search(q) {
  const match = (s) => normalize(s).includes(normalize(q));
  return (
    Object.entries(sections)
      .filter(([, v]) => match(v.join(" ")))
      .map(([k, v]) => link(k, v[0], v[1], "item"))
      .join("") +
      data
        .filter((x) =>
          match(
            [
              x.title,
              x.body,
              x.note,
              x.tags,
              x.source,
              ...(x.choices || []),
            ].join(" "),
          ),
        )
        .map((x) => list([x]))
        .join("") || "لا توجد نتائج"
  );
}
function detail(x) {
  const quiz = x.choices;
  const book = /^media\/[\w-]+\.pdf$/.test(x.book)
    ? `<a href="${x.book}" download>تنزيل الكتاب</a>`
    : "";
  const media =
    book +
    ["audio", "video"]
      .map((m) =>
        /^media\/[\w.-]+$/.test(x[m])
          ? `<${m} controls preload="none" src="${x[m]}"></${m}><a href="${x[m]}" download>تنزيل على الجهاز</a>`
          : "",
      )
      .join("");
  return `<div class="row">${controls(x)}</div>${quiz ? quiz.map((v, i) => btn("answer-" + i, "circle-dot", esc(v))).join("") + '<div hidden id="solution"><strong role="status"></strong>' : ""}
 <blockquote>${esc(x.body)}</blockquote><a class="source" href="${/^https:\/\//.test(x.url) ? esc(x.url) : "#"}" target="_blank" rel="noopener noreferrer">${esc(x.source)}</a>
 <p class="note">${esc(x.note)}</p>${media}${quiz ? "</div>" : ""}
 ${x.sections.map((k) => link(k, sections[k][0], sections[k][1], "item")).join("")}`;
}
function personal() {
  const done = tasks(day);
  return (
    `<label>التاريخ <input type="date" id="day" max="${date()}" value="${day}"></label>
 <p>خاص بهذا المتصفح. يمكن لمن يستخدم الجهاز الاطّلاع عليه.</p>` +
    (route === "journal"
      ? `<label>ما الذي أحمد الله عليه؟ وما الذي أودّ تغييره غدًا؟<textarea id="journal" rows="7">${esc(get("journal" + day, ""))}</textarea></label><small id="state">يُحفظ تلقائيًا على الجهاز</small>${btn("erase", "x", "مسح هذه الصفحة")}`
      : `<p id="progress" role="status">أنجزت ${digits(done.length)} من ${digits(habits.length)}</p><progress max="6" value="${done.length}"></progress>` +
        habits
          .map(
            (n, i) =>
              `<label class="item"><input type="checkbox" value="${i}" ${done.includes(i) ? "checked" : ""}>${n}</label>`,
          )
          .join(""))
  );
}
function settings() {
  return `<label>حجم الخط<input id="size" type="range" min="16" max="26" value="${get("size", 18)}"></label>
 ${btn("dark", "moon-star", "الوضع الليلي", "الوضع الليلي", get("dark", false))}
 <label>تذكير يومي أثناء فتح التطبيق<input id="alarm" type="time" value="${esc(get("alarm", ""))}"></label>
 ${btn("stop", "bell", "إلغاء التذكير")}
 <h2>تثبيت التطبيق</h2><p>على آيفون افتح الموقع في سفاري، ثم اختر مشاركة ← إضافة إلى الشاشة الرئيسية. على أندرويد افتح قائمة كروم واختر تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية. على الحاسوب استخدم رمز التثبيت في شريط العنوان.</p>
 <p>بعد أول تحميل كامل تتوفّر النصوص دون اتصال. الروابط الخارجية تحتاج إلى الإنترنت.</p>
 ${Object.entries(channels)
   .filter(([, url]) => /^https:\/\//.test(url))
   .map(
     ([n, url]) =>
       `<a class="item" href="${esc(url)}" rel="noreferrer">${esc(n)}</a>`,
   )
   .join("")}`;
}
function screen() {
  switch (route) {
    case "search":
      return (
        '<input id="query" type="search" aria-label="البحث" placeholder="ابحث في جميع الأقسام…"><div id="results">' +
        search("") +
        "</div>"
      );
    case "settings":
      return settings();
    case "counter":
      return `<button id="count" data-action="count" aria-label="زيادة العداد"><span aria-live="polite">${digits(get("count" + date(), 0))}</span>اضغط للتسبيح</button>${btn("reset", "rotate-ccw", "تصفير عداد اليوم")}`;
    case "daily":
    case "journal":
      return personal();
    case "saved":
      return ["bookmark", "heart"]
        .map(
          (k, i) =>
            `<h2>${i ? "المفضّلة" : "المحفوظات"}</h2>` +
            list(data.filter((x) => get(k, []).includes(x.id))).replace(
              empty,
              "لا توجد عناصر بعد.",
            ),
        )
        .join("");
    case "heart":
      return (
        "<p>هذه التذكيرات لا تغني عن الدعم الطبي أو النفسي عند الحاجة.</p>" +
        "الحزن القلق الغضب الوحدة الخوف التوبة اليأس"
          .split(" ")
          .map(
            (t) =>
              `<details><summary>${t}</summary>${list(records("heart").filter((x) => x.tags?.includes(t)))}</details>`,
          )
          .join("")
      );
    case "library":
      return (
        '<a class="item" href="https://sunnah.com/bukhari" rel="noreferrer">صحيح البخاري • قراءة عبر الإنترنت</a><a class="item" href="https://quran.ksu.edu.sa/tafseer/katheer/sura1-aya1.html" rel="noreferrer">تفسير ابن كثير • قراءة عبر الإنترنت</a>' +
        ["تفسير ابن كثير", "صحيح البخاري"]
          .map(
            (n, i) =>
              `<h2>مختارات من ${n}</h2>` +
              list(
                records("library").filter((x) =>
                  (i ? x.source : x.note).includes(n),
                ),
              ),
          )
          .join("") +
        list(
          records("library").filter(
            (x) =>
              !x.source.includes("صحيح البخاري") &&
              !x.note.includes("تفسير ابن كثير"),
          ),
        ).replace("<p>" + empty + "</p>", "")
      );
    case "read": {
      const x = data.find((x) => x.id === id);
      return x ? detail(x) : empty;
    }
    default:
      return list(records(route));
  }
}
function theme() {
  document.documentElement.style.fontSize = get("size", 18) + "px";
  document.body.classList.toggle("dark", get("dark", false));
}
function render() {
  [route, id] = (location.hash.slice(1) || "home").split("/");
  const title =
    sections[route]?.[0] ||
    nav[route]?.[0] ||
    {
      settings: "الإعدادات",
      search: "البحث",
      read: data.find((x) => x.id === id)?.title,
    }[route] ||
    "زادنا للآخرة";
  $("nav").innerHTML = Object.entries(nav)
    .map(([k, v]) => link(k, ...v.slice(0, 2), route === k ? "active" : ""))
    .join("");
  $("#tools").innerHTML =
    link("search", "<span>بحث</span>", "search") +
    link("settings", "<span>الإعدادات</span>", "settings");
  main.innerHTML =
    (preview
      ? '<small class="review">معاينة محلية • بانتظار المراجعة والاعتماد</small>'
      : "") +
    (route === "home"
      ? home()
      : `<article><div class="row">${link("home", "الرئيسية", "arrow-right")}</div><h1>${esc(title)}</h1>${route === "all" ? grid(tools, true) + grid(Object.keys(sections).slice(0, 10)) : screen()}</article>`);
  document.title = title + " | زادنا للآخرة";
  main
    .querySelectorAll(
      '[data-action^="bookmark-"],[data-action^="heart-"],[data-action="dark"]',
    )
    .forEach((b) => b.setAttribute("aria-pressed", b.classList.contains("on")));
  main.focus();
  window.scrollTo(0, 0);
  $("#query")?.focus();
}
main.onclick = async (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const [a, k] = b.dataset.action.split("-");
  const x = data.find((v) => v.id === k),
    counter = "count" + date();
  switch (a) {
    case "bookmark":
    case "heart": {
      const v = get(a, []),
        on = !v.includes(k);
      if (save(a, on ? [...v, k] : v.filter((i) => i !== k))) {
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", on);
        toast(on ? "تم الحفظ" : "تمت الإزالة");
      }
      break;
    }
    case "share": {
      if (preview || !x) return;
      const text = [x.title, x.body, x.source, x.url].join("\n");
      try {
        if (navigator.share) await navigator.share({ text });
        else {
          await navigator.clipboard.writeText(text);
          toast("تم النسخ");
        }
      } catch (err) {
        if (err.name !== "AbortError") prompt("انسخ النص", text);
      }
      break;
    }
    case "answer": {
      const q = data.find((v) => v.id === id);
      $("#solution").hidden = false;
      $("#solution strong").textContent =
        (q.answer === +k ? "إجابة صحيحة" : "حاول مرة أخرى") +
        " • الإجابة: " +
        q.choices[q.answer];
      break;
    }
    case "dark":
      save("dark", !get("dark", false));
      theme();
      b.setAttribute("aria-pressed", b.classList.toggle("on"));
      break;
    case "reset":
      if (!confirm("تصفير العداد؟")) return;
    case "count": {
      const n = a === "reset" ? 0 : get(counter, 0) + 1;
      if (save(counter, n)) $("#count span").textContent = digits(n);
      break;
    }
    case "erase":
      if (confirm("مسح مذكّرة هذا اليوم؟") && save("journal" + day, ""))
        $("#journal").value = "";
      break;
    case "stop":
      save("alarm", "");
      $("#alarm").value = "";
      toast("تم إلغاء التذكير");
  }
};
main.oninput = ({ target: t }) => {
  if (t.id === "size") {
    save("size", +t.value);
    theme();
  }
  if (t.id === "journal")
    $("#state").textContent = save("journal" + day, t.value)
      ? "تم الحفظ"
      : "تعذّر الحفظ";
  if (t.id === "query") $("#results").innerHTML = search(t.value);
};
main.onchange = async ({ target: t }) => {
  if (t.id === "day" && t.value && t.validity.valid) {
    day = t.value;
    render();
  }
  if (t.type === "checkbox") {
    const a = [...main.querySelectorAll("input:checked")].map((c) => +c.value);
    if (save("tasks" + day, a)) {
      $("progress").value = a.length;
      $("#progress").textContent =
        "أنجزت " + digits(a.length) + " من " + digits(habits.length);
    }
  }
  if (t.id === "alarm") {
    save("alarm", t.value);
    toast("يعمل التذكير أثناء فتح التطبيق");
    if (t.value && window.Notification)
      await Notification.requestPermission().catch(() => {});
  }
};
let current = date();
setInterval(() => {
  if (current !== date()) {
    if (day === current && route !== "journal") day = date();
    current = date();
    if (["home", "counter", "daily"].includes(route)) render();
  }
  if (
    get("alarm", "") === new Date().toTimeString().slice(0, 5) &&
    get("sent", "") !== date()
  ) {
    save("sent", date());
    toast("حان وقت زادك اليومي");
    if (window.Notification?.permission === "granted")
      navigator.serviceWorker?.ready.then((r) =>
        r.showNotification("زادنا للآخرة", { body: "حان وقت زادك اليومي" }),
      );
  }
}, 10000);
theme();
Promise.all(
  ["catalog", "channels", ...(preview ? ["_review/drafts"] : [])].map((n) =>
    fetch(n + ".json").then((r) => r.json()),
  ),
)
  .then(([items, links, drafts = []]) => {
    data = items
      .concat(drafts)
      .filter(
        (x) =>
          x.source &&
          x.url &&
          (preview ||
            (x.status === "approved" && x.reviewedBy?.trim() && x.reviewedOn)),
      );
    channels = links;
    window.onhashchange = render;
    render();
  })
  .catch((err) => {
    console.error(err);
    main.textContent = "تعذّر تحميل المحتوى. أعد تحميل الصفحة.";
  });
if ("serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => toast("تعذّر تفعيل القراءة دون اتصال"));
